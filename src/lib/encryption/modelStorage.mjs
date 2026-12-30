import { createFieldCodec } from './fieldCodec.mjs';
import { createEncryptedCollection } from './encryptedCollection.mjs';
import { buildSchemaEncryptionPolicy } from './schemaPolicy.mjs';

// Explicit opt-in composition for each reviewed model/worker collection.
// Does not patch global Mongoose, open a client, migrate data or read .env.
export function createModelEncryptedStorage({ modelName, schema, area, collection,
  clientEncryption, keyId, readMode = 'encrypted-only', plaintextPaths = [], passwordHashPaths = [] }) {
  const policy = buildSchemaEncryptionPolicy({ schema, modelName, area, plaintextPaths, passwordHashPaths });
  const codec = createFieldCodec({ clientEncryption, keyId, fields: policy.fields, readMode });
  const storage = createEncryptedCollection({ collection, codec, fields: policy.fields });
  return Object.freeze({ policy, codec, storage });
}
