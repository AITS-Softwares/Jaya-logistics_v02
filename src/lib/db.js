// lib/mongoose.js
import mongoose from 'mongoose';
import { applicationEncryptionSettings, initializeApplicationEncryption, attachEncryptedMongooseDatabase } from './encryption/applicationRuntime.mjs';
import { applicationPolicyResolver, prepareApplicationEncryptionIndexes } from './encryption/applicationPolicies.mjs';

const encryptionSettings = applicationEncryptionSettings();
const MONGODB_URI = process.env.MONGODB_URI;
const encryptionIdentity = encryptionSettings ? JSON.stringify(encryptionSettings) : null;

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable in .env.local');
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function dbConnect() {
  if ((cached.conn || cached.promise) && encryptionSettings && cached.encryptionIdentity !== encryptionIdentity) {
    throw new Error('Restart the application after changing encryption connection or key settings.');
  }
  const mode = encryptionSettings ? 'isolated-encryption' : 'original';
  if ((cached.conn || cached.promise) && cached.connectionMode !== mode) {
    // Never reuse an already-open original connection after changing modes.
    if (encryptionSettings || cached.connectionMode) throw new Error('Restart the application after changing database encryption mode.');
  }
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = { bufferCommands: false, ...(encryptionSettings ? { autoIndex: false, autoCreate: false } : {}) };
    cached.connectionMode = mode;
    cached.encryptionIdentity = encryptionIdentity;
    cached.promise = (async () => {
      const startupAt = Date.now();
      if (encryptionSettings) {
        const { loadSelectedEncryptionModels } = await import('./encryption/scopedModels.js');
        await loadSelectedEncryptionModels();
      }
      await mongoose.connect(MONGODB_URI, opts);
      if (encryptionSettings) console.log(`[Encryption startup] Connected to encrypted database after ${Date.now() - startupAt}ms`);
      if (encryptionSettings) {
        const runtime = await initializeApplicationEncryption({
          settings: encryptionSettings,
          client: mongoose.connection.getClient(),
          database: mongoose.connection.db,
          resolvePolicy: applicationPolicyResolver(() => mongoose.models),
        });
        try {
          const indexStart = Date.now();
          await prepareApplicationEncryptionIndexes(mongoose.connection.db, mongoose.models);
          console.log(`[Encryption startup] Index preparation took ${Date.now() - indexStart}ms`);
          attachEncryptedMongooseDatabase(mongoose.connection, runtime.database);
          mongoose.connection.once('disconnected', () => runtime.dispose());
          cached.encryptionRuntime = runtime;
        } catch (error) { runtime.dispose(); throw error; }
      }
      console.log('MongoDB Connected');
      return mongoose;
    })().catch(async error => {
      cached.promise = null;
      if (encryptionSettings) await mongoose.disconnect();
      throw error;
    });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}

export default dbConnect;
// import mongoose from 'mongoose';

// const connectDb = async () => {
//   if (mongoose.connections[0].readyState) {
//     console.log('Already connected to MongoDB');
//     return;
//   }

//   try {
//     await mongoose.connect(process.env.MONGO_URI, {
//       useNewUrlParser: true,
//       useUnifiedTopology: true,
//     });
//     console.log('MongoDB Connected');
//   } catch (error) {
//     console.error('Database Connection Error:', error.message);

//     // Provide additional information
//     if (error.name === 'MongoServerError') {
//       console.error('Ensure that your MongoDB URI, username, and password are correct.');
//     }

//     throw new Error('Database connection failed');
//   }
// };

// export default connectDb;

