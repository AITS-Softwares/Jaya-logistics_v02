import { isDeepStrictEqual } from 'node:util';
import { readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import { ClientEncryption, MongoClient, UUID } from 'mongodb';
import { loadSelectedEncryptionModels } from '../src/lib/encryption/scopedModels.js';
import { resolveApplicationCollectionPolicy, selectedEncryptionModelNames } from '../src/lib/encryption/applicationPolicies.mjs';
import { configuredMongoDatabase } from '../src/lib/encryption/developmentClient.mjs';
import { createFieldCodec } from '../src/lib/encryption/fieldCodec.mjs';
import { createQueryGuard } from '../src/lib/encryption/queryGuard.mjs';

const args = new Set(process.argv.slice(2));
const productionMigration = args.has('--production');
const targetName = productionMigration ? 'jaya_encrypted' : 'jaya_encryption_test_dev';
const apply = args.has('--apply');
if ([...args].some(arg => arg !== '--apply' && arg !== '--production' && arg !== `--confirm-target=${targetName}`)) {
  throw new Error(`Usage: node --import ./scripts/register-alias-loader.mjs ./scripts/migrate-encrypted-test.mjs [--apply --confirm-target=${targetName}]`);
}
if (apply && !args.has(`--confirm-target=${targetName}`)) {
  throw new Error('Apply requires explicit confirmation of the destination database.');
}

const sourceUri = process.env.JAYA_SOURCE_URI;
const targetUri = productionMigration ? process.env.MONGODB_URI : process.env.JAYA_ENCRYPTION_TEST_URI;
const targetDatabase = productionMigration ? targetName : process.env.JAYA_ENCRYPTION_TEST_DATABASE;
const keyIdText = productionMigration ? process.env.JAYA_ENCRYPTION_KEY_ID : process.env.JAYA_ENCRYPTION_TEST_KEY_ID;
const keyFile = productionMigration ? process.env.JAYA_ENCRYPTION_MASTER_KEY_FILE : process.env.JAYA_ENCRYPTION_TEST_MASTER_KEY_FILE;
if (!sourceUri || !targetUri || !keyFile || targetDatabase !== targetName) {
  throw new Error('Set the source URI, destination URI, master-key file and key UUID for the selected migration.');
}
const sourceDatabaseName = configuredMongoDatabase(sourceUri);
if (sourceDatabaseName !== 'jaya') throw new Error('Source URI must explicitly select the original jaya database.');
if (configuredMongoDatabase(targetUri) !== targetName) throw new Error(`Destination URI must select ${targetName}.`);
if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(keyIdText || '')) {
  throw new Error('A valid existing data-key UUID is required.');
}

let sourceClient;
let targetClient;
let localKey;
try {
  // Register the same application schemas used by the isolated encryption runtime.
  await loadSelectedEncryptionModels();
  const models = mongoose.models;
  sourceClient = new MongoClient(sourceUri, { readPreference: productionMigration ? 'primary' : 'secondaryPreferred', serverSelectionTimeoutMS: 15000 });
  targetClient = new MongoClient(targetUri, { serverSelectionTimeoutMS: 15000 });
  await Promise.all([sourceClient.connect(), targetClient.connect()]);
  const source = sourceClient.db(sourceDatabaseName);
  const target = targetClient.db(targetName);
  const resolvedKeyFile = await realpath(keyFile);
  const relativeKeyPath = path.relative(process.cwd(), resolvedKeyFile);
  if (!relativeKeyPath || (!relativeKeyPath.startsWith(`..${path.sep}`) && relativeKeyPath !== '..' && !path.isAbsolute(relativeKeyPath))) {
    throw new Error('Keep the encryption master key outside the application checkout.');
  }
  localKey = await readFile(resolvedKeyFile);
  if (localKey.length !== 96) throw new Error('The existing local master key must contain exactly 96 raw bytes.');
  const encryption = new ClientEncryption(targetClient, {
    keyVaultNamespace: `${targetName}.__keyVault`,
    kmsProviders: { local: { key: localKey } },
  });
  const keyId = new UUID(keyIdText);
  const keyProbe = await encryption.encrypt('migration-key-check', {
    keyId, algorithm: 'AEAD_AES_256_CBC_HMAC_SHA_512-Random',
  });
  if (await encryption.decrypt(keyProbe) !== 'migration-key-check') throw new Error('The configured key could not be verified.');

  const sourceCollections = await source.listCollections({}, { nameOnly: false }).toArray();
  const views = sourceCollections.filter(item => item.type === 'view').map(item => item.name);
  if (views.length) throw new Error(`Source contains views that need a separate reviewed migration: ${views.join(', ')}`);
  if (productionMigration && sourceCollections.some(item => item.type === 'timeseries' || item.options?.capped || item.options?.validator)) {
    throw new Error('Special collection types or validators require a separate migration review before production writes.');
  }
  const plans = [];
  for (const info of sourceCollections) {
    const name = info.name;
    if (name.startsWith('system.') || name === '__keyVault') continue;
    const policy = resolveApplicationCollectionPolicy(name, models);
    const encryptFields = policy && !policy.technicalOnly && !policy.passthrough &&
      Array.isArray(policy.fields) && policy.fields.length &&
      (!policy.modelName || selectedEncryptionModelNames.includes(policy.modelName))
      ? policy.fields : null;
    const count = await source.collection(name).countDocuments({});
    plans.push({ name, count, info, encryptFields });
  }
  if (!plans.length) throw new Error('The original database contains no ordinary collections to migrate.');

  console.log(`Mode: ${apply ? 'APPLY' : 'DRY RUN'}`);
  console.log(`Source database: ${sourceDatabaseName} (read only)`);
  console.log(`Destination database: ${targetName}`);
  console.log('All ordinary source collections (policy-protected collections are encrypted; other collections are copied unchanged):');
  for (const plan of plans) {
    const existing = await target.collection(plan.name).countDocuments({});
    console.log(`  ${plan.name}: source=${plan.count}, destination=${existing}, mode=${plan.encryptFields ? `encrypted (${plan.encryptFields.length} paths)` : 'copy unchanged'}`);
    if (existing) {
      const sourceCollection = source.collection(plan.name);
      const targetCollection = target.collection(plan.name);
      const codec = plan.encryptFields
        ? createFieldCodec({ clientEncryption: encryption, keyId, fields: plan.encryptFields }) : null;
      let refreshCount = 0;
      for await (const current of targetCollection.find({}).batchSize(100)) {
        const original = await sourceCollection.findOne({ _id: current._id });
        if (!original) throw new Error(`Destination collection ${plan.name} contains records outside the source snapshot.`);
        let decoded;
        try { decoded = codec ? await codec.decryptForApplication(current) : current; }
        catch { decoded = undefined; }
        if (!isDeepStrictEqual(decoded, original)) refreshCount++;
      }
      if (refreshCount) console.log(`    ${plan.name}: ${refreshCount} existing source records need refresh from the original.`);
    }
  }
  if (!apply) {
    let validated = 0;
    let encryptedValidated = 0;
    for (const plan of plans) {
      if (!plan.encryptFields) { validated += plan.count; continue; }
      const codec = createFieldCodec({ clientEncryption: encryption, keyId, fields: plan.encryptFields });
      let collectionValidated = 0;
      for await (const document of source.collection(plan.name).find({}).batchSize(100)) {
        // Exercise the real field policy and BSON encryption without writing
        // anything. This catches unsupported shapes and already-encrypted
        // values before the apply pass can partially populate the test DB.
        await codec.encryptForStorage(document);
        collectionValidated++;
      }
      if (collectionValidated !== plan.count) throw new Error(`Source count changed during dry-run validation for ${plan.name}.`);
      validated += collectionValidated;
      encryptedValidated += collectionValidated;
    }
    console.log(`Dry run only. Validated encryption for ${encryptedValidated} documents; ${validated - encryptedValidated} documents will be copied unchanged; no business documents were written.`);
    process.exitCode = 0;
  } else {
    for (const plan of plans) {
      const sourceCollection = source.collection(plan.name);
      const targetCollection = target.collection(plan.name);
      try {
        const options = plan.info.options?.collation ? { collation: plan.info.options.collation } : {};
        await target.createCollection(plan.name, options);
      } catch (error) {
        if (error.code !== 48) throw error;
      }
      const codec = plan.encryptFields
        ? createFieldCodec({ clientEncryption: encryption, keyId, fields: plan.encryptFields }) : null;
      let inserted = 0;
      let alreadyPresent = 0;
      let refreshed = 0;
      for await (const original of sourceCollection.find({}).batchSize(100)) {
        const existing = await targetCollection.findOne({ _id: original._id });
        if (existing) {
          let decoded;
          try { decoded = codec ? await codec.decryptForApplication(existing) : existing; }
          catch { decoded = undefined; }
          if (isDeepStrictEqual(decoded, original)) {
            alreadyPresent++;
            continue;
          }
          const destinationDocument = codec ? await codec.encryptForStorage(original) : original;
          await targetCollection.replaceOne({ _id: original._id }, destinationDocument, { upsert: false });
          refreshed++;
          continue;
        }
        const destinationDocument = codec ? await codec.encryptForStorage(original) : original;
        await targetCollection.insertOne(destinationDocument);
        inserted++;
      }
      const destinationCount = await targetCollection.countDocuments({});
      if (destinationCount !== plan.count) throw new Error(`Destination count check failed for ${plan.name}.`);
      const indexes = await sourceCollection.listIndexes().toArray();
      let copiedIndexes = 0;
      let skippedProtectedIndexes = 0;
      const guard = plan.encryptFields ? createQueryGuard(plan.encryptFields) : null;
      for (const index of indexes) {
        if (index.name === '_id_') continue;
        const { key, name, v, ns, background, ...options } = index;
        if (guard) {
          let protectedIndex = false;
          for (const field of Object.keys(key || {})) {
            try { guard.assertFilter({ [field]: null }); } catch { protectedIndex = true; break; }
          }
          if (!protectedIndex && options.partialFilterExpression) {
            try { guard.assertFilter(options.partialFilterExpression); } catch { protectedIndex = true; }
          }
          if (protectedIndex) { skippedProtectedIndexes++; continue; }
        }
        await targetCollection.createIndex(key, { ...options, name });
        copiedIndexes++;
      }
      // Read back every written record; decrypt and compare with the source.
      // Counts alone cannot establish that the destination key can recover it.
      if (productionMigration) {
        let verified = 0;
        for await (const original of sourceCollection.find({}).batchSize(100)) {
          const stored = await targetCollection.findOne({ _id: original._id });
          const decoded = stored && (codec ? await codec.decryptForApplication(stored) : stored);
          if (!stored || !isDeepStrictEqual(decoded, original)) throw new Error(`Read-back verification failed in ${plan.name}. Keep the original app configuration.`);
          verified++;
        }
        if (verified !== plan.count || await sourceCollection.countDocuments({}) !== plan.count) throw new Error(`Source changed during migration in ${plan.name}. Keep all writers stopped and rerun.`);
      }
      console.log(`Copied ${plan.name}: inserted=${inserted}, refreshed=${refreshed}, verified-existing=${alreadyPresent}, destination=${destinationCount}, indexes=${copiedIndexes}, skipped-protected-indexes=${skippedProtectedIndexes}`);
    }
    console.log(`Migration finished. The source was only read; destination is ${targetName}. ${productionMigration ? 'Every destination record was read back and compared after decryption.' : 'Configured encrypted fields were migrated.'}`);
  }
} catch (error) {
  const safeMessage = String(error.message || 'No diagnostic message available.')
    .replace(/mongodb(?:\+srv)?:\/\/[^\s"'<>]+/gi, 'mongodb://[redacted]')
    .replace(/((?:password|passwd|pwd)=)[^&\s]+/gi, '$1[redacted]');
  const detail = error.name === 'Error' || error.code === 'ERR_MODULE_NOT_FOUND'
    ? `: ${safeMessage}` : '';
  console.error(`Migration stopped (${error.name}${error.code ? `, code ${error.code}` : ''})${detail}.`);
  console.error('The source database was not written to.');
  process.exitCode = 1;
} finally {
  if (localKey) localKey.fill(0);
  await Promise.allSettled([sourceClient?.close(), targetClient?.close()]);
  await mongoose.disconnect();
}
