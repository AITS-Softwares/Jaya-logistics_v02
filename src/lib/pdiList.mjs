export function filterPdiOrders(orders, { search = '', status = '' } = {}) {
  const term = search.trim().toLowerCase();
  return orders.filter(order => (!status || order.status === status) && (!term || [
    order.orderNo, order.partyName, order.branchName, order.branchCode,
    order.subCompanyName, order.subCompanyCode,
    ...(order.routes || []).flatMap(route => [route.plantName, route.plantCode, route.from, route.to, route.district, route.state, route.pin]),
  ].join(' ').toLowerCase().includes(term)));
}
