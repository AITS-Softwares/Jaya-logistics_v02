import test from 'node:test';
import assert from 'node:assert/strict';
import {cascadeCleanupPlan} from '../src/lib/deletion/cascadeCleanupPlan.mjs';
const orderId='000000000000000000000001';
const row={model:'OrderPanel',collection:'orderpanels',id:orderId,number:'JGL-OP-NOV-26-27-001',seriesMonth:'2026-11',
 companyId:'c',subCompanyId:'op',selection:'cascade',parents:[],orderRoots:['OrderPanel:'+orderId],flags:[],blockedBy:[]};
const report=(records=[row])=>({basis:'Orders with -NOV-26-27- series and all resolved downstream records',records});
test('cleanup plan accepts the exact clean November-order cascade',()=>{
 assert.equal(cascadeCleanupPlan(report(),report()).recordCount,1);
});
test('changed records, dependencies or selection invalidate saved review',()=>{
 for(const changed of [{...row,id:'000000000000000000000002'},{...row,parents:['VehicleNegotiation:missing']},{...row,selection:'retained'}])
  assert.throws(()=>cascadeCleanupPlan(report(),report([changed])),/differs/);
});
test('unresolved flags and blockers cannot be bypassed by editing both reports',()=>{
 for(const changed of [{...row,flags:['unresolved-reference']},{...row,blockedBy:['POD:kept']}])
  assert.throws(()=>cascadeCleanupPlan(report([changed]),report([changed])),/flags or blockers/);
});
test('December roots, duplicates, wrong modes and master/user/key-vault collections are rejected',()=>{
 const december={...row,seriesMonth:'2026-12'};
 assert.throws(()=>cascadeCleanupPlan(report([december]),report([december])),/November/);
 assert.throws(()=>cascadeCleanupPlan(report([row,row]),report([row,row])),/Duplicate/);
 assert.throws(()=>cascadeCleanupPlan({...report(),basis:'Dates before December'},report()),/November ORDER/);
 for(const collection of ['companies','companyusers','users','__keyVault']){
  const changed={...row,collection};assert.throws(()=>cascadeCleanupPlan(report([changed]),report([changed])),/Protected collection/);
 }
});
