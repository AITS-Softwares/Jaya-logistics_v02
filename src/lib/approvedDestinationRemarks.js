import OrderPanel from '@/app/api/order-panel/OrderPanel';
import { companyScopeFilter } from '@/lib/companyScope';
import { applyLrLocationRemarks } from '@/lib/lrDestination.mjs';

async function approvedOrders(user, numbers) {
  const orderNumbers = [...new Set(numbers.filter(Boolean))];
  return orderNumbers.length ? OrderPanel.find(companyScopeFilter(user, { orderPanelNo: { $in: orderNumbers } }))
    .select('orderPanelNo plantRows panelStatus reapprovalState approvedSnapshot.plantRows').lean() : [];
}

// Response enrichment only: no writes to transaction or billing snapshots.
export async function enrichLrDestinationRemarks(user, notes) {
  const orders = await approvedOrders(user, notes.flatMap(note => [note.header?.orderNo,
    ...(note.consignmentBreakdown || []).map(row => row.orderNo)]));
  notes.forEach(note => Object.assign(note, applyLrLocationRemarks(note, orders)));
}

export async function enrichOrderDestinationRemarks(user, records, rowKey) {
  const orders = await approvedOrders(user, records.flatMap(record => (record[rowKey] || []).map(row => row.orderNo)));
  records.forEach(record => {
    record[rowKey] = (record[rowKey] || []).map(row => ({ ...row,
      locationRemark: applyLrLocationRemarks({ orderRowId: row.orderRowId, header: {
        orderNo: row.orderNo, from: row.fromName || row.from, to: row.toName || row.to, locationRemark: row.locationRemark,
      } }, orders).header.locationRemark || '',
    }));
  });
}
