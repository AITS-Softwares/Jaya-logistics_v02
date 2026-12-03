/** Build live work from the same inspection views shown on the PDI list. */
export function pdiWorkRecords(inspections) {
  return inspections.filter(order => order.status !== 'Completed').map(order => ({
    type: 'pdi-inspection', id: `pdi:${order.orderId}`, module: 'PDI Panel',
    no: order.orderNo, partyName: order.partyName, branchName: order.branchName,
    pdiStatus: order.status, reapprovalState: 'pendingInspection',
    actionable: order.editable === true,
    path: `/admin/pdi-panel/${order.orderId}`,
  }));
}
