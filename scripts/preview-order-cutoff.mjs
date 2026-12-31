import nextEnv from '@next/env';
import { writeFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import { MongoClient } from 'mongodb';
import { applicationEncryptionSettings, initializeApplicationEncryption } from '../src/lib/encryption/applicationRuntime.mjs';
import { applicationPolicyResolver } from '../src/lib/encryption/applicationPolicies.mjs';
import { loadSelectedEncryptionModels } from '../src/lib/encryption/scopedModels.js';
import { reviewNumbers, reviewOrderChains, reviewNovemberSeries, reviewNovemberOrderCascade } from '../src/lib/deletion/orderCutoffReview.mjs';

nextEnv.loadEnvConfig(process.cwd(),false);
let client,runtime;
try {
  const seriesMode = process.argv.includes('--november-series');
  const cascadeMode = process.argv.includes('--november-orders');
  if (seriesMode && cascadeMode) throw new Error('Choose only one preview selection mode.');
  const args = process.argv.slice(2).filter(arg => !['--november-series','--november-orders'].includes(arg));
  if (args.length !== 1 || !args[0].startsWith('--out=')) throw new Error('Use --out=ABSOLUTE_REPORT_PATH.json. This script has no delete/apply mode.');
  const out = args[0].slice(6);
  if (!path.isAbsolute(out)) throw new Error('Use an absolute report path in a protected administrator-only folder.');
  const directory = await realpath(path.dirname(out));
  const relative = path.relative(await realpath(process.cwd()),directory);
  if (!relative || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative))) throw new Error('Save this business-data report outside the code checkout.');
  const settings = applicationEncryptionSettings();
  if (settings?.database !== 'jaya_encrypted') throw new Error('This review only accepts jaya_encrypted.');
  await loadSelectedEncryptionModels();
  client = new MongoClient(settings.uri,{serverSelectionTimeoutMS:15000,readPreference:'primary'});
  await client.connect();
  runtime = await initializeApplicationEncryption({settings,client,database:client.db(),resolvePolicy:applicationPolicyResolver(mongoose.models)});
  const records = [];
  let bytes = 0;
  for (const modelName of Object.keys(reviewNumbers)) {
    const model = mongoose.models[modelName];
    if (!model) { if (['ERPNotification','ReapprovalAudit','MobileOperationalAlert'].includes(modelName)) continue; throw new Error(`Missing model: ${modelName}`); }
    for await (const document of runtime.database.collection(model.collection.name).find({}).batchSize(50)) {
      bytes += Buffer.byteLength(JSON.stringify(document));
      if (records.length >= 100000 || bytes > 256*1024*1024) throw new Error('Review exceeds the supported dataset budget. Nothing was deleted.');
      records.push({model:modelName,collection:model.collection.name,document});
    }
  }
  const result = cascadeMode ? reviewNovemberOrderCascade(records) : seriesMode ? reviewNovemberSeries(records) : reviewOrderChains(records);
  await writeFile(out,JSON.stringify(result,null,2),{flag:'wx',mode:0o600});
  console.table(result.summary);
  if (cascadeMode) console.log('Selection: NOVEMBER 2026 ORDER series and complete linked downstream chains, including December panels and linked notifications/history.');
  else if (seriesMode) console.log('Selection: NOVEMBER 2026 series in every panel, with linked notifications/history. Dates are not the selection criterion.');
  else console.log(`Old orders and orders needing date/series review: ${result.orders.length}`);
  console.log(`Detailed order-chain report saved: ${out}`);
  console.log('No database records were inserted, updated or deleted. Masters/users were not changed.');
  console.log(result.note);
} catch(error) {
  console.error(`Order-chain preview failed (${error.name}${error.code ? `, code ${error.code}` : ''}). No records were deleted.`);
  if(error.name === 'Error') console.error(error.message.replace(/mongodb(?:\+srv)?:\/\/[^\s]+/gi,'[URI redacted]'));
  process.exitCode=1;
} finally {
  await client?.close(); runtime?.dispose(); await mongoose.disconnect();
}
