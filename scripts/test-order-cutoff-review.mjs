import test from 'node:test';
import assert from 'node:assert/strict';
import { reviewOrderChains, reviewDate, seriesMonth, reviewNovemberSeries, reviewNovemberOrderCascade } from '../src/lib/deletion/orderCutoffReview.mjs';
const item=(model,id,fields={})=>({model,collection:model.toLowerCase(),document:{_id:id,companyId:'c',subCompanyId:'op',...fields}});
const order=(id,date,number)=>item('OrderPanel',id,{date,orderPanelNo:number});
test('old order drives PDI, negotiation, loading, LR, trip and tracking regardless of downstream dates',()=>{
 const result=reviewOrderChains([
  order('o','2026-11-30','JGL-OP-NOV-26-27-0001'),
  item('PdiPanel','p',{orderId:'o',inspectedAt:'2026-12-10'}),
  item('VehicleNegotiation','v',{vnnNo:'V1',orders:[{orderPanelId:'o'}]}),
  item('LoadingPanel','l',{vehicleArrivalNo:'L1',vehicleNegotiationNo:'V1'}),
  item('ConsignmentNote','lr',{lrNo:'LR1',loadingInfoNo:'L1',header:{lrDate:'15.12.2026'}}),
  item('DriverTrip','t',{loadingId:'l',lrIds:['lr']}),item('LocationPoint','point',{tripId:'t'}),
 ]);
 assert.equal(result.orders[0].linked.length,7);
 assert.ok(result.orders[0].linked.every(node=>node.kind==='oldOnly'));
 assert.ok(result.orders[0].linked.every(node=>!node.flags.length));
});
test('records combining old and retained orders are shared',()=>{
 const result=reviewOrderChains([order('old','2026-11-30','OLD'),order('new','2026-12-01','NEW'),item('VehicleNegotiation','v',{orders:[{orderPanelId:'old'},{orderPanelId:'new'}]})]);
 assert.equal(result.orders.find(row=>row.id==='old').shared,1);
});
test('December series with a November date is flagged and never silently treated as December',()=>{
 const result=reviewOrderChains([order('o','2026-11-30','JGL-OP-DEC-26-27-0062')]);
 assert.equal(result.orders.length,1);assert.ok(result.orders[0].flags.includes('order-date-series-mismatch'));
});
test('number matching is tenant scoped and duplicate order numbers are ambiguous',()=>{
 const result=reviewOrderChains([order('a','2026-11-30','SAME'),order('b','2026-12-02','SAME'),item('PdiPanel','p',{orderNo:'SAME'}),{...item('PdiPanel','other',{orderNo:'SAME'}),document:{_id:'other',companyId:'other',orderNo:'SAME'}}]);
 const p=result.orders[0].linked.find(row=>row.id==='p');assert.ok(p.flags.includes('ambiguous-reference'));assert.equal(p.kind,'shared');
 assert.equal(result.summary.find(row=>row.collection==='pdipanel').unlinked,1);
});
test('unknown order dates are retained and India cutoff/financial-year series are parsed explicitly',()=>{
 const result=reviewOrderChains([order('o','','JGL-OP-NOV-26-27-0001')]);
 assert.ok(result.orders[0].flags.includes('missing-order-date'));assert.equal(result.summary[0].retainedOnly,1);
 assert.equal(seriesMonth('JGL-OP-JAN-26-27-001'),'2027-01');
 assert.equal(seriesMonth('JGL-OP-DEC-26-27-001'),'2026-12');
 assert.equal(reviewDate('31.11.2026'),null);assert.ok(reviewDate('30.11.2026')<reviewDate('01.12.2026'));
});

test('November series is selected independently of entered dates and December series retained',()=>{
 const result=reviewNovemberSeries([order('nov','2026-12-03','JGL-OP-NOV-26-27-001'),order('dec','2026-11-30','JGL-OP-DEC-26-27-002')]);
 assert.equal(result.records.find(row=>row.id==='nov').selection,'november');
 assert.equal(result.records.find(row=>row.id==='dec').selection,'retained');
 assert.deepEqual(result.records.find(row=>row.id==='dec').flags,[]);
});
test('retained December panels block removal of their November parents',()=>{
 const result=reviewNovemberSeries([order('o','2026-11-30','JGL-OP-NOV-26-27-001'),item('VehicleNegotiation','v',{vnnNo:'JGL-VNN-DEC-26-27-001',orders:[{orderPanelId:'o'}]})]);
 assert.equal(result.records.find(row=>row.id==='v').selection,'retained');
 assert.ok(result.records.find(row=>row.id==='o').blockedBy.includes('VehicleNegotiation:v'));
});
test('linked notifications follow November records while unrelated ones remain unresolved',()=>{
 const result=reviewNovemberSeries([order('o','2026-11-30','JGL-OP-NOV-26-27-001'),
  item('ERPNotification','a',{sourceModel:'OrderPanel',sourceRecordId:'o'}),
  item('ERPNotification','b',{reference:'JGL-OP-NOV-26-27-001'}),item('ERPNotification','c',{message:'Unrelated'})]);
 assert.equal(result.records.find(row=>row.id==='a').selection,'november');
 assert.equal(result.records.find(row=>row.id==='b').selection,'november');
 assert.equal(result.records.find(row=>row.id==='c').selection,'unresolved');
});
test('no-series child shared by November and December is retained for review',()=>{
 const result=reviewNovemberSeries([order('old','2026-11-30','JGL-OP-NOV-26-27-001'),order('new','2026-12-01','JGL-OP-DEC-26-27-002'),
  item('ERPNotification','n',{items:[{orderId:'old'},{orderId:'new'}]})]);
 assert.equal(result.records.find(row=>row.id==='n').selection,'shared');
 assert.ok(result.records.find(row=>row.id==='old').blockedBy.length);
});

test('November-order cascade includes December downstream panels and notifications',()=>{
 const result=reviewNovemberOrderCascade([order('o','2026-11-30','JGL-OP-NOV-26-27-001'),
  item('VehicleNegotiation','v',{vnnNo:'JGL-VNN-DEC-26-27-001',orders:[{orderPanelId:'o'}]}),
  item('LoadingPanel','l',{vehicleArrivalNo:'JGL-LD-DEC-26-27-001',vehicleNegotiationNo:'JGL-VNN-DEC-26-27-001'}),
  item('ERPNotification','n',{sourceModel:'LoadingPanel',sourceRecordId:'l'})]);
 assert.ok(result.records.every(row=>row.selection==='cascade'));
 assert.ok(result.records.every(row=>row.blockedBy.length===0 && row.flags.length===0));
});
test('November-order cascade does not absorb December orders or shared records',()=>{
 const result=reviewNovemberOrderCascade([order('nov','2026-11-30','JGL-OP-NOV-26-27-001'),order('dec','2026-11-30','JGL-OP-DEC-26-27-002'),
  item('VehicleNegotiation','v',{vnnNo:'JGL-VNN-DEC-26-27-001',orders:[{orderPanelId:'nov'},{orderPanelId:'dec'}]})]);
 assert.equal(result.records.find(row=>row.id==='dec').selection,'retained');
 assert.equal(result.records.find(row=>row.id==='v').selection,'shared');
 assert.ok(result.records.find(row=>row.id==='nov').blockedBy.length);
});
test('cascade report identifies exact unresolved references without removing valid parent links',()=>{
 const result=reviewNovemberOrderCascade([order('nov','2026-11-30','JGL-OP-NOV-26-27-001'),
  item('PurchasePanel','p',{purchaseNo:'JGL-PUR-NOV-26-27-001',header:{orderNo:'JGL-OP-NOV-26-27-001'},orderRows:[{orderRowId:'missing-row'}]})]);
 const purchase=result.records.find(row=>row.id==='p');
 assert.equal(purchase.selection,'cascade');
 assert.ok(purchase.parents.includes('OrderPanel:nov'));
 assert.deepEqual(purchase.referenceIssues,[{reason:'unresolved-reference',targetModel:'OrderRow',identifier:'missing-row'}]);
});
test('legacy purchase row IDs resolve only when linked loading and row order number agree',()=>{
 const result=reviewNovemberOrderCascade([order('o','2026-11-30','JGL-OP-NOV-26-27-001'),
  item('LoadingPanel','l',{vehicleArrivalNo:'JGL-LD-DEC-26-27-001',orderRows:[{orderPanelId:'o'}]}),
  item('PurchasePanel','p',{purchaseNo:'JGL-PUR-DEC-26-27-001',loadingInfoNo:'JGL-LD-DEC-26-27-001',orderRows:[{orderNo:'JGL-OP-NOV-26-27-001',orderRowId:'legacy-purchase-row'}]}),
  item('ReapprovalAudit','audit',{panel:'purchase',recordId:'p',before:{orderRows:[{orderNo:'JGL-OP-NOV-26-27-001',orderRowId:'legacy-purchase-row'}]}})]);
 for(const id of ['p','audit']) {
  const row=result.records.find(row=>row.id===id);
  assert.equal(row.referenceIssues[0].reason,'legacy-row-hint-resolved');
  assert.equal(row.selection,'cascade');assert.deepEqual(row.flags,[]);
 }
});
test('missing row remains flagged if its order disagrees with the linked loading',()=>{
 const result=reviewNovemberOrderCascade([order('o','2026-11-30','JGL-OP-NOV-26-27-001'),order('other','2026-12-02','JGL-OP-DEC-26-27-002'),
  item('LoadingPanel','l',{vehicleArrivalNo:'L1',orderRows:[{orderPanelId:'o'}]}),
  item('PurchasePanel','p',{purchaseNo:'P1',loadingInfoNo:'L1',orderRows:[{orderNo:'JGL-OP-DEC-26-27-002',orderRowId:'missing'}]})]);
 const row=result.records.find(row=>row.id==='p');
 assert.ok(row.flags.includes('unresolved-reference'));assert.equal(row.selection,'shared');
});
