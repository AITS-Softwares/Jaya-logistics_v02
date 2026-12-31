import { parentReferences } from '../branchOwnership.mjs';

export const reviewNumbers = {
  OrderPanel: 'orderPanelNo', PdiPanel: '', VehicleNegotiation: 'vnnNo',
  PricingPanel: 'pricingSerialNo', LoadingPanel: 'vehicleArrivalNo', PurchasePanel: 'purchaseNo',
  ConsignmentNote: 'lrNo', AdvancePayment: 'paymentNo', POD: 'podNo', BalancePayment: 'balancePaymentNo',
  SavedReport: 'reportId', DriverTrip: '', TrackingSession: '', LocationPoint: '', StopEpisode: '', TripEvent: '',
  ERPNotification: '', ReapprovalAudit: '', MobileOperationalAlert: '',
};
const aliases = {
  orderId: 'OrderPanel', orderPanelId: 'OrderPanel', orderNo: 'OrderPanel', orderPanelNo: 'OrderPanel',
  selectedOrderPanels: 'OrderPanel',
  vehicleNegotiationId: 'VehicleNegotiation', vehicleNegotiationRef: 'VehicleNegotiation',
  vehicleNegotiationNo: 'VehicleNegotiation', vnnNo: 'VehicleNegotiation', vnnNumber: 'VehicleNegotiation',
  pricingId: 'PricingPanel', pricingPanelId: 'PricingPanel', pricingSerialNo: 'PricingPanel',
  loadingId: 'LoadingPanel', loadingPanelId: 'LoadingPanel', loadingInfoNo: 'LoadingPanel', loadingReference: 'LoadingPanel',
  vehicleArrivalNo: 'LoadingPanel', purchaseId: 'PurchasePanel', purchaseNo: 'PurchasePanel',
  lrId: 'ConsignmentNote', lrIds: 'ConsignmentNote', lrNo: 'ConsignmentNote', lrNumbers: 'ConsignmentNote',
  podId: 'POD', podNo: 'POD', tripId: 'DriverTrip',
};
const text = value => String(value?._id || value || '').trim();
export function reviewDate(value) {
  if (value instanceof Date) return Number.isFinite(+value) ? value : null;
  if (typeof value !== 'string') return null;
  value = value.trim();
  const regional = value.match(/^(\d{1,2})([.\/-])(\d{1,2})\2(\d{4})$/);
  if (regional) value = `${regional[4]}-${regional[3].padStart(2,'0')}-${regional[1].padStart(2,'0')}`;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const result = new Date(value+'T00:00:00+05:30');
    return Number.isFinite(+result) && new Date(+result+19800000).toISOString().slice(0,10) === value ? result : null;
  }
  if (/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/.test(value)) {
    const result = new Date(value); return Number.isFinite(+result) ? result : null;
  }
  return null;
}
export function seriesMonth(number) {
  const match = text(number).match(/-(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)-(\d{2})-(\d{2})-/i);
  if (!match) return null;
  const month = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'].indexOf(match[1].toUpperCase())+1;
  const start = 2000+Number(match[2]), end = 2000+Number(match[3]);
  if (end !== start+1) return null;
  const year = month < 4 ? end : start;
  return `${year}-${String(month).padStart(2,'0')}`;
}

// Produces a conservative review graph, never a deletion manifest. Number
// collisions, missing links and cross-period shared records remain flagged.
function buildReviewGraph(records, cutoff, propagateFlags = true) {
  const nodes = new Map(), index = new Map();
  const indexKey = (company, model, identifier) => `${company}|${model}|${identifier}`;
  function addIndex(company, model, identifier, tag) {
    if (!identifier) return;
    const key = indexKey(company, model, identifier);
    if (!index.has(key)) index.set(key, new Set());
    index.get(key).add(tag);
  }
  for (const { model, collection, document: doc } of records) {
    const tag = `${model}:${text(doc._id)}`, company = text(doc.companyId || doc.company);
    const number = text(doc[reviewNumbers[model]]);
    const date = model === 'OrderPanel' ? reviewDate(doc.date) : null;
    const period = seriesMonth(number);
    const month = date ? new Date(+date+19800000).toISOString().slice(0,7) : '';
    const flags = new Set();
    if (!company) flags.add('missing-company');
    if (model === 'OrderPanel' && !date) flags.add('missing-order-date');
    if (model === 'OrderPanel' && month && period && month !== period) flags.add('order-date-series-mismatch');
    const node = { tag, model, collection, company, operating: text(doc.subCompanyId), id: text(doc._id), number,
      date: date?.toISOString() || null, seriesMonth: period, oldOrder: model === 'OrderPanel' && Boolean(date && date < cutoff),
      roots: new Set(model === 'OrderPanel' ? [tag] : []), parents: new Set(), flags, referenceIssues: [], rowHints: new Map(), doc };
    nodes.set(tag,node);
    addIndex(company,model,node.id,tag); addIndex(company,model,number,tag);
    addIndex(company,'DocumentReference',node.id,tag); addIndex(company,'DocumentReference',number,tag);
    if (model === 'OrderPanel') for (const row of doc.plantRows || []) addIndex(company,'OrderRow',text(row._id),tag);
  }
  for (const node of nodes.values()) {
    if (node.model === 'OrderPanel') continue;
    const references = parentReferences(node.model,node.doc);
    const auditModels = {order:'OrderPanel',vnn:'VehicleNegotiation',pricing:'PricingPanel',loading:'LoadingPanel',purchase:'PurchasePanel',advance:'AdvancePayment',lr:'ConsignmentNote',pod:'POD',balance:'BalancePayment',pdi:'PdiPanel'};
    if (node.model === 'ReapprovalAudit' && auditModels[node.doc.panel] && node.doc.recordId) references.push([auditModels[node.doc.panel],text(node.doc.recordId)]);
    if (node.model === 'ERPNotification' && !node.doc.sourceRecordId && node.doc.reference) references.push(['DocumentReference',text(node.doc.reference)]);
    function gather(value, depth = 0) {
      if (depth > 80) throw new Error('Reference nesting limit exceeded.');
      if (Array.isArray(value)) { value.forEach(item => gather(item,depth+1)); return; }
      if (!value || Object.getPrototypeOf(value) !== Object.prototype) return;
      if (value.orderNo) for (const rowField of ['orderRowId','sourceRowId']) if (value[rowField]) {
        const identifier = text(value[rowField]);
        if (!node.rowHints.has(identifier)) node.rowHints.set(identifier,new Set());
        node.rowHints.get(identifier).add(text(value.orderNo));
      }
      if (reviewNumbers[value.sourceModel] !== undefined && value.sourceRecordId) references.push([value.sourceModel,text(value.sourceRecordId)]);
      for (const [field,item] of Object.entries(value)) {
        const target = ['orderRowId','sourceRowId'].includes(field) ? 'OrderRow' : aliases[field];
        if (target) {
          const identifiers = Array.isArray(item) ? item : [item];
          for (const identifier of identifiers) if (text(identifier)) references.push([target,text(identifier)]);
        }
        if (item && typeof item === 'object' && !item._bsontype && !(item instanceof Date)) gather(item,depth+1);
      }
    }
    gather(node.doc);
    for (const [model,identifier] of new Map(references.map(ref => [ref.join('|'),ref])).values()) {
      if (!Object.hasOwn(reviewNumbers,model) && !['OrderRow','DocumentReference'].includes(model)) continue;
      const matches = [...(index.get(indexKey(node.company,model,identifier)) || [])];
      if (matches.length === 1 && matches[0] === node.tag) continue;
      const found = matches
        .filter(tag => tag !== node.tag && (!node.operating || !nodes.get(tag).operating || node.operating === nodes.get(tag).operating));
      if (!found.length) {
        node.flags.add('unresolved-reference');
        node.referenceIssues.push({reason:'unresolved-reference',targetModel:model,identifier});
        continue;
      }
      if (found.length > 1) {
        node.flags.add('ambiguous-reference');
        node.referenceIssues.push({reason:'ambiguous-reference',targetModel:model,identifier,matches:found});
      }
      for (const tag of found) node.parents.add(tag);
    }
  }
  let changed = true;
  while (changed) {
    changed = false;
    for (const node of nodes.values()) if (node.model !== 'OrderPanel') for (const parent of node.parents) {
      for (const root of nodes.get(parent).roots) if (!node.roots.has(root)) { node.roots.add(root); changed = true; }
    }
  }
  // Purchase creation historically falls back to the incoming row._id. It
  // cannot be treated as a strict OrderPanel.plantRows foreign key. Resolve
  // such hints only through an actual loading/purchase parent and matching
  // order numbers; never ignore an arbitrary missing document reference.
  for (const node of nodes.values()) {
    const parentType = node.model === 'PurchasePanel' ? 'LoadingPanel' : node.model === 'ReapprovalAudit' ? 'PurchasePanel' : null;
    if (!parentType) continue;
    const sources = [...node.parents].map(tag => nodes.get(tag)).filter(parent => parent.model === parentType && parent.roots.size);
    for (const issue of node.referenceIssues) {
      if (issue.reason !== 'unresolved-reference' || issue.targetModel !== 'OrderRow') continue;
      const orderNumbers = [...(node.rowHints.get(issue.identifier) || [])];
      if (!orderNumbers.length) continue;
      const matchingSource = sources.find(parent => orderNumbers.every(number => {
        const orders = [...(index.get(indexKey(node.company,'OrderPanel',number)) || [])]
          .filter(tag => !node.operating || !nodes.get(tag).operating || node.operating === nodes.get(tag).operating);
        return orders.length === 1 && parent.roots.has(orders[0]);
      }));
      if (matchingSource) {
        issue.reason = 'legacy-row-hint-resolved';
        issue.resolvedVia = matchingSource.tag;
        issue.orderNumbers = orderNumbers;
      }
    }
    if (!node.referenceIssues.some(issue => issue.reason === 'unresolved-reference')) node.flags.delete('unresolved-reference');
  }
  if (propagateFlags) {
    changed = true;
    while (changed) {
      changed = false;
      for (const node of nodes.values()) if (node.model !== 'OrderPanel') for (const parent of node.parents) {
        for (const flag of nodes.get(parent).flags) if (!node.flags.has(flag)) { node.flags.add(flag); changed = true; }
      }
    }
  }
  return nodes;
}

export function reviewOrderChains(records, cutoff = new Date('2026-12-01T00:00:00+05:30')) {
  const nodes = buildReviewGraph(records,cutoff);
  const summary = new Map(), orders = [];
  for (const node of nodes.values()) {
    if (!summary.has(node.collection)) summary.set(node.collection, { collection: node.collection,total:0,oldOnly:0,shared:0,retainedOnly:0,unlinked:0,needsReview:0 });
    const stat = summary.get(node.collection); stat.total++;
    const old = [...node.roots].filter(root => nodes.get(root).oldOrder);
    const retained = [...node.roots].filter(root => !nodes.get(root).oldOrder);
    const kind = old.length && retained.length ? 'shared' : old.length ? 'oldOnly' : retained.length ? 'retainedOnly' : 'unlinked';
    if (kind === 'unlinked') node.flags.add('no-resolved-order');
    stat[kind]++;
    if (node.flags.size) stat.needsReview++;
    node.kind = kind;
  }
  for (const order of nodes.values()) if (order.oldOrder || (order.model === 'OrderPanel' && order.flags.size)) {
    const linked = [...nodes.values()].filter(node => node.roots.has(order.tag));
    orders.push({ id:order.id,orderNo:order.number,companyId:order.company,subCompanyId:order.operating,
      date:order.date,seriesMonth:order.seriesMonth,flags:[...order.flags],
      shared:linked.filter(node => node.kind === 'shared').length,
      needsReview:linked.filter(node => node.flags.size).length,
      counts:Object.fromEntries([...new Set(linked.map(node => node.collection))].map(name => [name,linked.filter(node => node.collection === name).length])),
      linked:linked.map(node => ({ model:node.model,id:node.id,number:node.number,seriesMonth:node.seriesMonth,kind:node.kind,flags:[...node.flags] })) });
  }
  return { cutoff:cutoff.toISOString(),dateBasis:'OrderPanel.date; series is cross-check only',summary:[...summary.values()],orders,
    note:'READ-ONLY REVIEW. Shared, ambiguous, missing-link and date/series-conflict chains require manual review. This graph is not authorization or proof that any record can be deleted.' };
}

export function reviewNovemberSeries(records) {
  const nodes = buildReviewGraph(records,new Date('2026-12-01T00:00:00+05:30'),false);
  for (const node of nodes.values()) {
    node.flags.delete('missing-order-date');
    node.flags.delete('order-date-series-mismatch');
    node.periods = new Set(node.seriesMonth ? [node.seriesMonth === '2026-11' ? 'november' : 'retained'] : []);
    if (!node.seriesMonth && (!node.parents.size || node.flags.has('unresolved-reference'))) node.periods.add('unknown');
  }
  let changed = true;
  while (changed) {
    changed = false;
    for (const node of nodes.values()) if (!node.seriesMonth) for (const parent of node.parents) {
      for (const period of nodes.get(parent).periods) if (!node.periods.has(period)) { node.periods.add(period); changed = true; }
    }
  }
  for (const node of nodes.values()) {
    const selected = node.periods.has('november'), retained = node.periods.has('retained');
    node.selection = selected && retained ? 'shared' : selected && !node.periods.has('unknown') ? 'november' : retained && !selected ? 'retained' : 'unresolved';
    if (!node.periods.size || node.periods.has('unknown')) node.flags.add('unresolved-series-link');
    if (node.selection === 'shared') node.flags.add('shared-with-retained-series');
    node.blockedBy = new Set();
  }
  // A retained December panel must not be stranded by removing its November
  // parent. Propagate holds back through the selected dependency chain.
  changed = true;
  while (changed) {
    changed = false;
    for (const node of nodes.values()) if (node.selection !== 'november' || node.flags.size || node.blockedBy.size) {
      for (const parentTag of node.parents) {
        const parent = nodes.get(parentTag);
        if (parent.selection === 'november' && !parent.blockedBy.has(node.tag)) { parent.blockedBy.add(node.tag); changed = true; }
      }
    }
  }
  const summary = new Map(), details = [];
  for (const node of nodes.values()) {
    if (!summary.has(node.collection)) summary.set(node.collection,{collection:node.collection,total:0,november:0,retained:0,shared:0,unresolved:0,needsReview:0,blocked:0});
    const stat = summary.get(node.collection); stat.total++; stat[node.selection]++;
    if (node.flags.size) stat.needsReview++;
    if (node.blockedBy.size) stat.blocked++;
    details.push({model:node.model,collection:node.collection,id:node.id,number:node.number,seriesMonth:node.seriesMonth,
      companyId:node.company,subCompanyId:node.operating,selection:node.selection,flags:[...node.flags],
      parents:[...node.parents],blockedBy:[...node.blockedBy]});
  }
  return {basis:'November 2026 series (-NOV-26-27-) in each panel; entered dates are not selection criteria',
    summary:[...summary.values()],records:details,
    note:'READ-ONLY PREVIEW. Includes linked notifications/history without their own series. Retained/shared/unresolved records are not selected. Flagged or blocked November records need review before deletion. No deletion/apply mode exists.'};
}

export function reviewNovemberOrderCascade(records) {
  const nodes = buildReviewGraph(records,new Date('2026-12-01T00:00:00+05:30'),false);
  for (const node of nodes.values()) {
    node.flags.delete('missing-order-date'); node.flags.delete('order-date-series-mismatch');
    if (node.model === 'OrderPanel' && !node.seriesMonth) node.flags.add('missing-order-series');
    const roots = [...node.roots];
    const selected = roots.filter(tag => nodes.get(tag).seriesMonth === '2026-11');
    const retained = roots.filter(tag => nodes.get(tag).seriesMonth !== '2026-11');
    node.selection = selected.length && retained.length ? 'shared' : selected.length ? 'cascade' : retained.length ? 'retained' : 'unlinked';
    if (node.selection === 'shared') node.flags.add('shared-with-retained-order');
    if (node.selection === 'unlinked') node.flags.add('no-resolved-order');
    node.blockedBy = new Set();
  }
  let changed = true;
  while (changed) {
    changed = false;
    for (const node of nodes.values()) {
      for (const tag of node.parents) {
        const parent = nodes.get(tag);
        // Propagate unresolved parent metadata down the chain, then propagate
        // retention holds back up. A December-series child linked exclusively
        // to November orders is in the cascade and is not a retention blocker.
        for (const flag of parent.flags) if (!node.flags.has(flag)) { node.flags.add(flag); changed = true; }
        if (parent.selection === 'cascade' && (node.selection !== 'cascade' || node.flags.size || node.blockedBy.size) && !parent.blockedBy.has(node.tag)) {
          parent.blockedBy.add(node.tag); changed = true;
        }
      }
    }
  }
  const summary = new Map();
  const details = [...nodes.values()].map(node => {
    if (!summary.has(node.collection)) summary.set(node.collection,{collection:node.collection,total:0,cascade:0,retained:0,shared:0,unlinked:0,needsReview:0,blocked:0});
    const stat = summary.get(node.collection); stat.total++; stat[node.selection]++;
    if (node.flags.size) stat.needsReview++;
    if (node.blockedBy.size) stat.blocked++;
    return {model:node.model,collection:node.collection,id:node.id,number:node.number,seriesMonth:node.seriesMonth,
      companyId:node.company,subCompanyId:node.operating,selection:node.selection,
      orderRoots:[...node.roots],parents:[...node.parents],flags:[...node.flags],referenceIssues:node.referenceIssues,blockedBy:[...node.blockedBy]};
  });
  return {basis:'Orders with -NOV-26-27- series and all resolved downstream records, including December-series records, linked notifications and history',
    summary:[...summary.values()],records:details,
    note:'READ-ONLY CASCADE REVIEW. December-order roots are retained. Shared-order, unresolved-link and blocked records need review. No database writes or deletion mode.'};
}
