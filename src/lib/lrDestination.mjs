const normalized = (value) => String(value || '').trim().toLowerCase();

// Enrich response data only; keep the original route for matching and IDs.
export function applyLrLocationRemarks(note, orders) {
  const resolve = (row, rowId) => {
    const order = orders.find((entry) => normalized(entry.orderPanelNo) === normalized(row.orderNo));
    const rows = order?.reapprovalState && order.reapprovalState !== 'none'
      ? order.approvedSnapshot?.plantRows || []
      : ['Approved', 'Completed', 'Partially on hold'].includes(order?.panelStatus) ? order.plantRows || [] : [];
    const matches = rows.filter((entry) => rowId
      ? String(entry._id) === String(rowId)
      : normalized(entry.toName || entry.to) === normalized(row.toName || row.to)
        && (!row.from || normalized(entry.fromName || entry.from) === normalized(row.from)));
    return matches.length === 1 && matches[0].locationRemark !== undefined
      ? { ...row, locationRemark: matches[0].locationRemark } : row;
  };
  return {
    ...note,
    header: resolve(note.header || {}, note.orderRowId),
    ...(note.consignmentBreakdown?.length ? {
      consignmentBreakdown: note.consignmentBreakdown.map((row) => resolve(row,
        row.orderRowId || (normalized(row.orderNo) === normalized(note.header?.orderNo) ? note.orderRowId : undefined))),
    } : {}),
  };
}
