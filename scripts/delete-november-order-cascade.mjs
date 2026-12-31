// Guarded, exact-record cleanup. Default is DRY RUN. No original jaya access,
// no filesystem attachment deletion, no master/user/key-vault writes.
import nextEnv from '@next/env';
import { readFile, stat, realpath } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { createGunzip } from 'node:zlib';
import { createHash, timingSafeEqual } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import mongoose from 'mongoose';
import { BSON, ClientEncryption, MongoClient, ObjectId, UUID } from 'mongodb';
import { applicationEncryptionSettings } from '../src/lib/encryption/applicationRuntime.mjs';
import { loadSelectedEncryptionModels } from '../src/lib/encryption/scopedModels.js';
import { applicationPolicyResolver } from '../src/lib/encryption/applicationPolicies.mjs';
import { createFieldCodec } from '../src/lib/encryption/fieldCodec.mjs';
import { reviewNumbers, reviewNovemberOrderCascade } from '../src/lib/deletion/orderCutoffReview.mjs';
import { cascadeCleanupPlan } from '../src/lib/deletion/cascadeCleanupPlan.mjs';

nextEnv.loadEnvConfig(process.cwd(),false);
let client,key,committed=false,transactionStarted=false,backupPath;
const hashDoc=doc=>createHash('sha256').update(BSON.serialize(doc)).digest('hex');
async function outsideCheckout(file){
  if(!file || !path.isAbsolute(file))throw new Error('Use absolute paths for review, backup and keys.');
  const resolved=await realpath(file), relative=path.relative(await realpath(process.cwd()),resolved);
  if(!relative || (!relative.startsWith(`..${path.sep}`)&&relative!=='..'&&!path.isAbsolute(relative)))throw new Error('Review, backup and keys must be outside the checkout.');
  return resolved;
}
try{
  const values={}, flags=new Set();
  for(const arg of process.argv.slice(2)){
    if(arg==='--apply'){if(flags.has(arg))throw new Error('Duplicate flag.');flags.add(arg);continue;}
    const match=arg.match(/^--(review|backup|key-backup|confirm-db|confirm-count)=(.+)$/);
    if(!match || values[match[1]])throw new Error('Invalid or duplicate flag. Required: --review=PATH --backup=PATH --key-backup=PATH --confirm-db=jaya_encrypted. Optional --apply --confirm-count=COUNT.');
    values[match[1]]=match[2];
  }
  if(values['confirm-db']!=='jaya_encrypted')throw new Error('Explicit --confirm-db=jaya_encrypted is required.');
  const apply=flags.has('--apply');
  const settings=applicationEncryptionSettings();
  if(settings?.database!=='jaya_encrypted')throw new Error('Only jaya_encrypted is accepted.');
  const reviewPath=await outsideCheckout(values.review);
  backupPath=await outsideCheckout(values.backup);
  const keyBackupPath=await outsideCheckout(values['key-backup']);
  const liveKeyPath=await outsideCheckout(settings.masterKeyFile);
  if(!backupPath.endsWith('.archive.gz'))throw new Error('Backup must be a mongodump .archive.gz file.');
  const backupStat=await stat(backupPath);
  if(!backupStat.isFile() || backupStat.size===0)throw new Error('Backup file is empty or invalid.');
  const backupHash=createHash('sha256');let archiveBytes=0;
  const rawStream=createReadStream(backupPath);
  const unzip=createGunzip();
  rawStream.on('data',chunk=>backupHash.update(chunk));
  rawStream.on('error',error=>unzip.destroy(error));
  rawStream.pipe(unzip);
  for await(const chunk of unzip){archiveBytes+=chunk.length;if(archiveBytes>100*1024**3)throw new Error('Backup exceeds validation budget.');}
  if(!archiveBytes)throw new Error('Backup has no decompressed content.');
  console.log('Backup gzip stream integrity passed (this is not a restore rehearsal).');
  console.log('Backup SHA256: '+backupHash.digest('hex'));
  key=await readFile(liveKeyPath);const savedKey=await readFile(keyBackupPath);
  try{if(key.length!==96 || savedKey.length!==96 || !timingSafeEqual(key,savedKey))throw new Error('Backup master key does not match the live production key.');}
  finally{savedKey.fill(0);}
  const review=JSON.parse(await readFile(reviewPath,'utf8'));
  await loadSelectedEncryptionModels();
  client=new MongoClient(settings.uri,{serverSelectionTimeoutMS:15000,readPreference:'primary'});
  await client.connect();
  const db=client.db('jaya_encrypted');
  const hello=await db.command({hello:1});
  if(!hello.setName || !hello.isWritablePrimary)throw new Error('Cleanup requires the writable primary of a replica set.');
  const encryption=new ClientEncryption(client,{keyVaultNamespace:settings.keyVaultNamespace,kmsProviders:{local:{key}}});
  const resolve=applicationPolicyResolver(mongoose.models), keyId=new UUID(settings.keyId);
  const entries=[], records=[];let bytes=0;
  for(const modelName of Object.keys(reviewNumbers)){
    const model=mongoose.models[modelName];
    if(!model){if(['ERPNotification','ReapprovalAudit','MobileOperationalAlert'].includes(modelName))continue;throw new Error('Missing review model: '+modelName);}
    const name=model.collection.name, policy=resolve(name);
    if(!policy?.fields?.length)throw new Error('No protected read policy for '+modelName);
    const codec=createFieldCodec({clientEncryption:encryption,keyId,fields:policy.fields});
    const hashes=new Map(), ids=new Map();
    for await(const raw of db.collection(name).find({}).batchSize(50)){
      bytes+=BSON.calculateObjectSize(raw);
      if(records.length>=100000 || bytes>256*1024*1024)throw new Error('Cleanup exceeds its review dataset budget.');
      const id=String(raw._id);hashes.set(id,hashDoc(raw));ids.set(id,raw._id);
      const document=await codec.decryptForApplication(raw);
      records.push({model:modelName,collection:name,document});
    }
    entries.push({model:modelName,name,hashes,ids});
  }
  const fresh=reviewNovemberOrderCascade(records),plan=cascadeCleanupPlan(review,fresh);
  const selectedIds=new Map();
  for(const row of plan.records){
    if(!selectedIds.has(row.collection))selectedIds.set(row.collection,[]);
    selectedIds.get(row.collection).push(new ObjectId(row.id));
  }
  // Require a backup at least as recent as known selected-record timestamps.
  const selectedTags=new Set(plan.records.map(row=>row.model+':'+row.id));
  for(const row of records)if(selectedTags.has(row.model+':'+String(row.document._id))){
    for(const field of ['createdAt','updatedAt'])if(row.document[field] instanceof Date && row.document[field].getTime()>backupStat.mtimeMs)throw new Error('Selected data changed after this backup. Pause all writers and take a fresh backup.');
  }
  console.log(`Mode: ${apply?'APPLY':'DRY RUN'}; database: jaya_encrypted; orders: ${plan.orderCount}; exact records: ${plan.recordCount}`);
  console.table([...selectedIds].map(([collection,ids])=>({collection,deleteCount:ids.length})));
  if(!apply)console.log('No records deleted. Before apply, stop all app/worker/integration writers. No original jaya, masters, users, key vault, counters or attachment files are cleanup targets.');
  else{
    if(values['confirm-count']!==String(plan.recordCount))throw new Error('Apply requires --confirm-count='+plan.recordCount);
    if(process.platform==='win32'){
      try{
        execFileSync(path.join(process.env.WINDIR||'C:\\Windows','System32','WindowsPowerShell','v1.0','powershell.exe'),[
          '-NoProfile','-NonInteractive','-Command',
          "$ErrorActionPreference='Stop'; $services=@(Get-Service -Name JayaProduction,JayaNotifications -ErrorAction Stop); if(@($services | Where-Object Status -ne 'Stopped').Count -gt 0){exit 2}; exit 0",
        ],{stdio:'ignore',windowsHide:true,timeout:15000});
      }catch{throw new Error('Apply requires JayaProduction and JayaNotifications to be stopped. Pause other database writers too.');}
    }
    const latestBackup=await stat(backupPath);
    if(latestBackup.size!==backupStat.size || latestBackup.mtimeMs!==backupStat.mtimeMs)throw new Error('Backup changed during preflight. Stop and verify it.');
    const session=client.startSession();
    try{
      transactionStarted=true;
      await session.withTransaction(async()=>{
        // Recheck the complete operational graph in the transaction snapshot.
        // This includes retained records, not only the selected IDs.
        for(const entry of entries){
          let count=0;
          for await(const raw of db.collection(entry.name).find({},{session}).batchSize(100)){
            if(entry.hashes.get(String(raw._id))!==hashDoc(raw))throw new Error('Live records changed during preflight. Nothing will be committed.');
            count++;
          }
          if(count!==entry.hashes.size)throw new Error('Live record set changed during preflight. Nothing will be committed.');
        }
        // Children before order roots. Transaction failure rolls back all deletes.
        for(const entry of [...entries].reverse()){
          const ids=selectedIds.get(entry.name)||[];
          for(let offset=0;offset<ids.length;offset+=500){
            const batch=ids.slice(offset,offset+500);
            const result=await db.collection(entry.name).deleteMany({_id:{$in:batch}},{session});
            if(result.deletedCount!==batch.length)throw new Error('Unexpected delete count; transaction will roll back.');
          }
        }
      },{readConcern:{level:'snapshot'},writeConcern:{w:'majority'}});
      committed=true;
    }finally{await session.endSession();}
    for(const entry of entries){
      const selected=selectedIds.get(entry.name)||[];
      if(await db.collection(entry.name).countDocuments({})!==entry.hashes.size-selected.length)throw new Error('Post-commit collection count changed. Inspect before resuming writes.');
      if(selected.length && await db.collection(entry.name).countDocuments({_id:{$in:selected}})!==0)throw new Error('Post-commit selected-record verification failed.');
    }
    console.log(`COMMITTED AND VERIFIED: deleted ${plan.recordCount} records rooted in ${plan.orderCount} November orders. Retained operational record counts match the plan.`);
  }
}catch(error){
  const outcome=committed?'Deletion COMMITTED but final verification failed. Do not rerun blindly.':transactionStarted?'Commit not confirmed. Check database state before rerunning.':'Preflight stopped before deletion; no deletion commands were run.';
  console.error(`${outcome} (${error.name}${error.code?`, code ${error.code}`:''})`);
  if(error.name==='Error')console.error(error.message.replace(/mongodb(?:\+srv)?:\/\/[^\s]+/gi,'[URI redacted]'));
  process.exitCode=1;
}finally{key?.fill(0);await client?.close();await mongoose.disconnect();}
