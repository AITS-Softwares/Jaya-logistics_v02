import PricingPanel from '@/app/api/pricing-panel/PricingPanel';
import LoadingPanel from '@/app/api/loading-panel/LoadingPanel';
import PurchasePanel from '@/app/api/purchase-panel/PurchasePanel';
import ConsignmentNote from '@/app/api/consignment-note/ConsignmentNote';
import { companyScopeFilter } from '@/lib/companyScope';

// Count saved drafts and direct LR/Purchase links as well as Pricing/Loading.
// Later payment and POD documents inherit the VNN through these records.
export async function hasVnnPlacementUsage(record, user) {
  const dependency = { sourceDependencies: { $elemMatch: { panel: 'vnn', recordId: { $in: [record._id, String(record._id)] } } } };
  const number = String(record.vnnNo || '').trim();
  const find = (Model, links) => Model.findOne(companyScopeFilter(user, { isDeleted: { $ne: true }, $or: links }))
    .select('_id').setOptions({ includeDeleted: false }).lean();
  const matches = await Promise.all([
    find(PricingPanel, [
      { 'orders.vehicleNegotiationId': record._id },
      { 'orders.vehicleNegotiationId': String(record._id) },
      dependency,
      ...(number ? [{ 'orders.vnnNumber': number }, { vnnNo: number }] : []),
    ]),
    find(LoadingPanel, [dependency, ...(number ? [{ vehicleNegotiationNo: number }] : [])]),
    find(PurchasePanel, [dependency, ...(number ? [{ vnnNo: number }] : [])]),
    find(ConsignmentNote, [dependency, { vehicleNegotiationRef: record._id }, ...(number ? [{ vnnNo: number }] : [])]),
  ]);
  return matches.some(Boolean);
}
