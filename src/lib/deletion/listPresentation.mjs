// Explicit display fields only: never expose bank details, documents or action data.
const rowFields = ['orderNo', 'partyName', 'plantName', 'plantCode', 'plantCodeValue', 'fromName', 'toName', 'locationRemark', 'weight', 'vnnNumber', 'orderType', 'pinCode', 'state', 'stateName', 'district'];
const pathsForRows = (name) => rowFields.map((field) => `${name}.${field}`);
const common = ['date', 'createdAt', 'branchName', 'branchCode', 'subCompanyName', 'subCompanyCode'];
const fields = {
  order: ['orderPanelNo', 'partyName', 'customerName', 'totalWeight', ...pathsForRows('plantRows')],
  purchase: ['purchaseNo', 'pricingSerialNo', 'header.date', 'header.branchName', ...pathsForRows('orderRows'), 'purchaseDetails.vendorName', 'purchaseDetails.vehicleNo', 'purchaseDetails.amount', 'balance'],
  advance: ['paymentNo', 'purchaseNo', 'header.date', 'header.branchName', ...pathsForRows('orderRows'), 'vendorDetails.vendorName', 'vendorDetails.vehicleNo', 'vendorDetails.amount', 'vendorDetails.advance', 'balance', 'paymentDetails.finalAmount', 'paymentDetails.transactionId'],
  vnn: ['vnnNo', 'customerName', 'totalWeight', ...pathsForRows('orders'), 'approval.vendorName', 'approval.vehicleNo', 'approval.memoStatus'],
  pricing: ['pricingSerialNo', 'partyName', 'totalWeight', ...pathsForRows('orders')],
  loading: ['vehicleArrivalNo', 'vehicleNegotiationNo', 'selectedVehicleNegotiation.vnnNo', 'totalWeight', ...pathsForRows('orderRows'), 'vehicleInfo.vehicleNo', 'vehicleInfo.driverName', 'vehicleInfo.driverMobileNo'],
  lr: ['lrNo', 'header.lrDate', 'header.partyName', 'header.orderNo', 'header.from', 'header.to', 'header.locationRemark', 'header.vehicleNo', 'header.unit', 'lcStatus', 'lrType', 'totalWeight', ...pathsForRows('consignmentBreakdown')],
  pod: ['podNo', 'purchaseNo', 'header.date', ...pathsForRows('purchaseOrders'), 'vehicleUnloadedDate'],
  balance: ['balancePaymentNo', 'date', 'branch', 'podNo', 'purchaseNo', 'vendorName', 'vendorNamePayment', 'vendorCode', ...pathsForRows('orderRows'), 'weight', 'amount', 'advance', 'poAddition', 'poDeduction', 'podDeduction', 'balance', 'dueDate', 'transactionId', 'paymentDate'],
};

export const DELETED_LIST_COLUMNS = {
  order: ['blank', 'index', 'record', 'date', 'branch', 'subCompany', 'party', 'plant', 'route', 'weight', 'status', 'blank', 'blank', 'blank', 'actions'],
  purchase: ['index', 'date', 'record', 'orders', 'pricing', 'vendor', 'vehicle', 'amount', 'balance', 'blank', 'status', 'actions'],
  advance: ['index', 'date', 'record', 'purchase', 'orders', 'vendor', 'vehicle', 'amount', 'advance', 'balance', 'final', 'transaction', 'blank', 'actions'],
  vnn: ['index', 'date', 'record', 'orders', 'blank', 'party', 'vendor', 'vehicle', 'route', 'weight', 'status', 'actions'],
  pricing: ['index', 'date', 'record', 'vnns', 'party', 'route', 'weight', 'orders', 'status', 'blank', 'actions'],
  loading: ['index', 'date', 'record', 'vnns', 'orders', 'branch', 'vehicle', 'driver', 'weight', 'blank', 'blank', 'blank', 'blank', 'actions'],
  lr: ['index', 'date', 'record', 'party', 'orders', 'lcStatus', 'lrType', 'route', 'vehicle', 'orders', 'weight', 'status', 'actions'],
  pod: ['index', 'date', 'record', 'purchase', 'orders', 'party', 'plant', 'orderType', 'pinCode', 'state', 'district', 'from', 'to', 'weight', 'unloading', 'blank', 'blank', 'actions'],
  balance: ['index', 'record', 'date', 'branch', 'pod', 'purchase', 'orders', 'vendor', 'vendorCode', 'from', 'to', 'weight', 'amount', 'advance', 'poAddition', 'poDeduction', 'podDeduction', 'balance', 'dueDate', 'transaction', 'paymentDate', 'blank', 'blank', 'actions'],
};

export function deletedListProjection(type) {
  return Object.fromEntries(['_id', 'deletedAt', 'deleteReason', 'deleteRootType', 'deleteRootNo', ...common, ...(fields[type] || [])].map((path) => [path, 1]));
}

export function deletedListQuery(type, params) {
  const query = {};
  const search = (params.get('search') || '').trim().slice(0, 200);
  if (search) {
    const pattern = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.$or = Object.keys(deletedListProjection(type)).filter((path) => !['_id', 'deleteRootType'].includes(path)).map((path) => ({ [path]: { $regex: pattern, $options: 'i' } }));
  }
  const dateField = type === 'lr' ? '$header.lrDate' : { $ifNull: ['$date', '$header.date'] };
  const date = { $convert: { input: dateField, to: 'date', onError: null, onNull: null } };
  const bounds = [];
  for (const [name, operator] of [['fromDate', '$gte'], ['toDate', '$lt']]) {
    const input = params.get(name);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input || '')) continue;
    const bound = new Date(`${input}T00:00:00.000Z`);
    if (!Number.isFinite(bound.getTime())) continue;
    if (name === 'toDate') bound.setUTCDate(bound.getUTCDate() + 1);
    bounds.push({ [operator]: [date, bound] });
  }
  if (bounds.length) query.$expr = { $and: [{ $ne: [date, null] }, ...bounds] };
  const positiveInt = (value, fallback, max) => /^\d+$/.test(value || '') ? Math.min(max, Math.max(1, Number(value))) : fallback;
  return { query, page: positiveInt(params.get('page'), 1, 1000000), pageSize: positiveInt(params.get('pageSize'), 25, 100) };
}

const text = (value) => typeof value === 'string' || typeof value === 'number' ? String(value) : '';
const unique = (values) => [...new Set(values.map(text).filter(Boolean))].join(', ');

export function presentDeletedRecord(type, doc, numberField) {
  const rows = doc.plantRows || doc.orderRows || doc.orders || doc.purchaseOrders || doc.consignmentBreakdown || [];
  const join = (field) => unique(rows.map((row) => row[field]));
  const header = doc.header || {};
  const vendor = doc.purchaseDetails || doc.vendorDetails || doc.approval || {};
  const from = join('fromName') || text(header.from);
  const to = unique(rows.map((row) => row.locationRemark || row.toName)) || text(header.locationRemark || header.to);
  const weight = doc.totalWeight ?? doc.weight ?? rows.reduce((sum, row) => sum + (Number(row.weight) || 0), 0);
  return {
    _id: String(doc._id), recordNo: text(doc[numberField]) || String(doc._id),
    date: doc.date || header.date || header.lrDate || null,
    deletedAt: doc.deletedAt || null, deleteReason: text(doc.deleteReason),
    deleteRootType: doc.deleteRootType, deleteRootNo: text(doc.deleteRootNo),
    cells: {
      branch: text(doc.branchName || header.branchName || doc.branchCode || doc.branch),
      subCompany: text(doc.subCompanyName), party: text(doc.partyName || doc.customerName || header.partyName) || join('partyName'),
      plant: join('plantName') || join('plantCodeValue') || join('plantCode'),
      orders: join('orderNo') || text(header.orderNo),
      vnns: unique([doc.selectedVehicleNegotiation?.vnnNo || doc.vehicleNegotiationNo, ...rows.map((row) => row.vnnNumber)]),
      pricing: text(doc.pricingSerialNo), purchase: text(doc.purchaseNo), pod: text(doc.podNo),
      vendor: text(vendor.vendorName || doc.vendorNamePayment || doc.vendorName), vendorCode: text(doc.vendorCode),
      vehicle: text(doc.vehicleInfo?.vehicleNo || vendor.vehicleNo || header.vehicleNo),
      driver: unique([doc.vehicleInfo?.driverName, doc.vehicleInfo?.driverMobileNo]),
      from, to, route: from || to ? `${from || '—'} → ${to || '—'}` : '',
      weight: `${weight} ${type === 'lr' ? text(header.unit) || 'MT' : 'MT'}`,
      amount: vendor.amount ?? doc.amount, advance: vendor.advance ?? doc.advance,
      balance: doc.balance, final: doc.paymentDetails?.finalAmount,
      transaction: doc.paymentDetails?.transactionId || doc.transactionId,
      poAddition: doc.poAddition, poDeduction: doc.poDeduction, podDeduction: doc.podDeduction,
      dueDate: doc.dueDate, paymentDate: doc.paymentDate, lcStatus: doc.lcStatus, lrType: doc.lrType,
      orderType: join('orderType'), pinCode: join('pinCode'), state: join('stateName') || join('state'), district: join('district'), unloading: doc.vehicleUnloadedDate,
    },
  };
}
