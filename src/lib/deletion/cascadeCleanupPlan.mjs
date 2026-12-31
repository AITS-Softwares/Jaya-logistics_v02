import { createHash } from 'node:crypto';

function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonical(value[key])]));
  return value;
}
export function reviewFingerprint(report) {
  if (!report?.basis?.startsWith('Orders with -NOV-26-27-') || !Array.isArray(report.records)) throw new Error('Use a November ORDER cascade report, not a date or per-panel series report.');
  const rows = report.records.map(row=>({
    model:row.model,collection:row.collection,id:row.id,number:row.number,seriesMonth:row.seriesMonth,
    companyId:row.companyId,subCompanyId:row.subCompanyId,selection:row.selection,
    parents:[...(row.parents||[])].sort(),orderRoots:[...(row.orderRoots||[])].sort(),
    flags:[...(row.flags||[])].sort(),blockedBy:[...(row.blockedBy||[])].sort(),
  })).sort((a,b)=>(a.model+':'+a.id).localeCompare(b.model+':'+b.id));
  const seen=new Set();
  for(const row of rows){
    if(!/^[a-f0-9]{24}$/i.test(row.id||'') || !row.model || !row.collection)throw new Error('Invalid record identity in review.');
    const tag=row.model+':'+row.id;if(seen.has(tag))throw new Error('Duplicate record identity in review.');seen.add(tag);
  }
  return createHash('sha256').update(JSON.stringify(canonical(rows))).digest('hex');
}
export function cascadeCleanupPlan(review, fresh) {
  if(reviewFingerprint(review)!==reviewFingerprint(fresh)) throw new Error('Live review differs from the saved report. Generate and review a new preview.');
  const selected=fresh.records.filter(row=>row.selection==='cascade');
  if(!selected.length)throw new Error('No cascade records selected.');
  if(selected.some(row=>row.flags.length || row.blockedBy.length))throw new Error('Selected records have unresolved flags or blockers.');
  if(selected.some(row=>['companies','companyusers','customerusers','users','accounts','__keyVault'].includes(row.collection)))throw new Error('Protected collection in cleanup plan.');
  const orders=selected.filter(row=>row.model==='OrderPanel');
  if(!orders.length || orders.some(row=>row.seriesMonth!=='2026-11'))throw new Error('Cleanup roots must be November 2026 orders.');
  return {records:selected,orderCount:orders.length,recordCount:selected.length};
}
