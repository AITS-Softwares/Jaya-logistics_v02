import mongoose from 'mongoose';
import VehicleNegotiation from '@/app/api/vehicle-negotiation/VehicleNegotiation';
import PricingPanel from '@/app/api/pricing-panel/PricingPanel';
import LoadingPanel from '@/app/api/loading-panel/LoadingPanel';
import PurchasePanel from '@/app/api/purchase-panel/PurchasePanel';
import AdvancePayment from '@/app/api/Advance-Payment/AdvancePayment';
import ConsignmentNote from '@/app/api/consignment-note/ConsignmentNote';
import POD from '@/app/api/pod-panel/POD';
import BalancePayment from '@/app/api/balance-payment/BalancePayment';
import { companyScopeFilter } from '@/lib/companyScope';

const text = (value) => String(value?._id || value?.id || value || '').trim();
const unique = (values) => [...new Set(values.map(text).filter(Boolean))].sort();
const rules = {
  pricing: {
    Source: VehicleNegotiation, sourceNo: 'vnnNo', Target: PricingPanel, number: 'pricingSerialNo', label: 'Pricing Panel',
    references: (record) => ({ ids: (record.orders || []).map((row) => row.vehicleNegotiationId), numbers: (record.orders || []).map((row) => row.vnnNumber) }),
    idPaths: ['orders.vehicleNegotiationId'], numberPaths: ['orders.vnnNumber'],
  },
  loading: {
    Source: VehicleNegotiation, sourceNo: 'vnnNo', Target: LoadingPanel, number: 'vehicleArrivalNo', label: 'Loading Info',
    references: (record) => ({ ids: [record.selectedVehicleNegotiation?.id, record.selectedVehicleNegotiation?._id], numbers: [record.vehicleNegotiationNo, record.selectedVehicleNegotiation?.vnnNo] }),
    idPaths: ['selectedVehicleNegotiation.id'], numberPaths: ['vehicleNegotiationNo', 'selectedVehicleNegotiation.vnnNo'],
  },
  purchase: {
    Source: LoadingPanel, sourceNo: 'vehicleArrivalNo', Target: PurchasePanel, number: 'purchaseNo', label: 'Purchase',
    references: (record) => ({ numbers: [record.loadingInfoNo] }),
    idPaths: [], numberPaths: ['loadingInfoNo'],
  },
  advance: {
    Source: PurchasePanel, sourceNo: 'purchaseNo', Target: AdvancePayment, number: 'paymentNo', label: 'Advance Payment',
    references: (record) => ({ ids: [record.purchaseId], numbers: [record.purchaseNo || record.header?.purchaseNo] }),
    idPaths: ['purchaseId'], numberPaths: ['purchaseNo', 'header.purchaseNo'],
  },
  pod: {
    Source: PurchasePanel, sourceNo: 'purchaseNo', Target: POD, number: 'podNo', label: 'POD',
    references: (record) => ({ numbers: [record.purchaseNo || record.header?.purchaseNo] }),
    idPaths: [], numberPaths: ['purchaseNo', 'header.purchaseNo'],
    // Preserve the existing rule permitting a replacement for a rejected POD.
    filter: { podStatus: { $ne: 'Rejected' } },
  },
  balance: {
    Source: POD, sourceNo: 'podNo', Target: BalancePayment, number: 'balancePaymentNo', label: 'Balance Payment',
    references: (record) => ({ numbers: [record.podNo] }),
    idPaths: [], numberPaths: ['podNo'],
  },
  lr: {
    Source: LoadingPanel, sourceNo: 'vehicleArrivalNo', Target: ConsignmentNote, number: 'lrNo', label: 'Consignment Note',
    references: (record) => ({ numbers: [record.loadingInfoNo] }),
    idPaths: [], numberPaths: ['loadingInfoNo'], filter: { isDraft: { $ne: true } },
  },
};

function referencesFor(type, record, options) {
  if ((type === 'pod' && options.allowMultiple) || (type === 'lr' && !options.exclusiveLoading)) return { ids: [], numbers: [] };
  const references = rules[type].references(record);
  return { ids: unique(references.ids || []).filter((id) => mongoose.isValidObjectId(id)), numbers: unique(references.numbers || []) };
}

// Must run in the SAME transaction as the target insert/update. Contenders
// write the common source before reading conflicts, so MongoDB retries a stale
// transaction instead of allowing two successful check-then-insert requests.
// No new indexes or data migration are required.
export async function assertPanelSourceAvailable(user, type, record, session, options = {}) {
  if (!session) throw new Error('Source duplicate checks require a save transaction.');
  const rule = rules[type];
  if (!rule) throw new Error('Unsupported source duplicate check.');
  const references = referencesFor(type, record, options);
  const sourceClauses = [];
  if (references.ids.length) sourceClauses.push({ _id: { $in: references.ids } });
  if (references.numbers.length) sourceClauses.push({ [rule.sourceNo]: { $in: references.numbers } });
  // Empty, unlinked drafts do not reserve a source.
  if (!sourceClauses.length) return;
  const sources = await rule.Source.find(companyScopeFilter(user, { $or: sourceClauses }))
    .select(`_id ${rule.sourceNo}`).session(session).lean();
  const resolvedIds = new Set(sources.map((source) => text(source._id)));
  const resolvedNumbers = new Set(sources.map((source) => text(source[rule.sourceNo])));
  if (!sources.length || references.ids.some((id) => !resolvedIds.has(id)) || references.numbers.some((number) => !resolvedNumbers.has(number))) {
    throw Object.assign(new Error('The linked source is unavailable. Refresh and select a valid source before saving.'), { status: 409 });
  }
  // Stable lock order also covers Pricing documents combining multiple VNNs.
  for (const source of sources.sort((left, right) => text(left._id).localeCompare(text(right._id)))) {
    const locked = await rule.Source.updateOne(companyScopeFilter(user, { _id: source._id }), { $inc: { __v: 1 } }, { session, timestamps: false });
    if (locked.matchedCount !== 1) throw Object.assign(new Error('The linked source changed. Refresh and try again.'), { status: 409 });
  }
  const ids = unique([...references.ids, ...sources.map((source) => source._id)]);
  const numbers = unique([...references.numbers, ...sources.map((source) => source[rule.sourceNo])]);
  const clauses = [
    ...rule.idPaths.map((path) => ({ [path]: { $in: ids } })),
    ...rule.numberPaths.map((path) => ({ [path]: { $in: numbers } })),
  ];
  const conflict = await rule.Target.findOne(companyScopeFilter(user, {
    _id: { $ne: record._id }, isDeleted: { $ne: true }, ...rule.filter, $or: clauses,
  })).select(rule.number).session(session).lean();
  if (conflict) throw Object.assign(new Error(`This source is already linked to ${rule.label} ${conflict[rule.number]}. Open the existing record instead.`), { status: 409 });
}

// Existing records can still be edited even if legacy duplicate links already
// exist. Only a new/changed source reservation requires this guard.
export async function withPanelSourceGuard(user, type, record, previous, write, options = {}) {
  if (previous && JSON.stringify(referencesFor(type, record, options)) === JSON.stringify(referencesFor(type, previous, options))) return write(null);
  const result = await mongoose.connection.transaction(async (session) => {
    await assertPanelSourceAvailable(user, type, record, session, options);
    return write(session);
  });
  result?.$session?.(null);
  return result;
}
