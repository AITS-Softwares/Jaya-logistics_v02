import { recordPaymentSettlement } from '../src/lib/paymentConfirmationRules.mjs';
import { unwrapBranchHandlers } from './route-business-source.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { getIciciEnvironment, isIciciInquiryEnabled, isIciciQueueApiSkipped, generateLocalPaymentQueue } from '../src/lib/paymentQueueConfig.mjs';
import { iciciPaymentEnvironment, refreshPendingIciciBatch } from '../src/lib/iciciPendingStatus.mjs';
import { inquireCibPayment as realInquiry, submitCibPayment as realSubmission } from '../src/lib/iciciCib.js';

const previousSkip = process.env.ICICI_CIB_SKIP_QUEUE_API;
process.env.ICICI_CIB_ENVIRONMENT = 'uat';
process.env.ICICI_CIB_UAT_SUBMISSIONS_ENABLED = 'true';
process.env.ICICI_CIB_UAT_INQUIRY_ENABLED = 'true';
process.env.ICICI_CIB_SKIP_QUEUE_API = 'false';
let payment;
let bankCalls = 0;
let authorized = true;
const deps = {
  recordPaymentSettlement, maybeSendPaymentConfirmation: async () => null,
  NextResponse: { json: (body, options = {}) => ({ ...body, httpStatus: options.status || 200 }) },
  hasPermission: () => true,
  connectDb: async () => {}, validateUser: async (_req, action) => { assert.equal(action, 'approve'); return authorized ? { user: { companyId: 'company' } } : { error: 'Permission denied', status: 403 }; },
  isValidObjectId: () => true, companyScopeFilter: (_user, query) => query,
  AdvancePayment: { findOne: async () => payment }, BalancePayment: { findOne: async () => payment },
  PurchasePanel: { findOne: () => ({ lean: async () => ({ memoFile: { filePath: '/memo.pdf' } }) }) },
  ADVANCE_STATUSES: ['Pending', 'Approved', 'Rejected', 'Paid', 'Completed'],
  BALANCE_STATUSES: ['Pending', 'Approved', 'Queued', 'Rejected', 'Paid', 'Completed'],
  stableIciciUniqueId: () => 'REFERENCE',
  getIciciEnvironment, iciciPaymentEnvironment, isIciciInquiryEnabled, isIciciQueueApiSkipped, generateLocalPaymentQueue,
  refreshPendingIciciBatch,
  syncPodAdvanceForPurchase: async () => {},
  submitCibPayment: async () => { bankCalls++; throw new Error('ICICI CIB sandbox configuration is incomplete'); },
};
function load(path) {
  const source = unwrapBranchHandlers(fs.readFileSync(path, 'utf8'));
  const patch = source.slice(source.indexOf('\nexport async function PATCH')).replace('export async function PATCH', 'async function PATCH');
  return new Function(...Object.keys(deps), `${patch}\nreturn PATCH;`)(...Object.values(deps));
}
const request = (action = 'generate-queue') => ({ url: `http://localhost/api/payment?id=payment&action=${action}`, json: async () => ({}) });
function seed(status) {
  payment = { _id: 'payment', status, paymentStatus: status, paymentDetails: { paymentStatus: status, finalAmount: 23850 }, vendorDetails: {}, finalAmount: 23850,
    queueGenerated: false, memoFile: { filePath: '/memo.pdf' },
    toObject() { return JSON.parse(JSON.stringify(this)); }, async save() {},
  };
}
for (const path of ['src/app/api/Advance-Payment/route.js', 'src/app/api/balance-payment/route.js']) {
  const patch = load(path);
  for (const status of ['Pending', 'Queued', 'Rejected', 'Paid', 'Completed']) {
    seed(status);
    const beforeCalls = bankCalls;
    const result = await patch(request());
    assert.equal(result.httpStatus, 409, `${path}: ${status} must not generate a queue`);
    assert.equal(bankCalls, beforeCalls);
    assert.equal(payment.queueGenerated, false);
  }
  seed('Approved');
  const callsBeforeApproval = bankCalls;
  assert.equal((await patch(request())).httpStatus, 503, 'Approved payments reach the real ICICI path and still require credentials');
  assert.equal(bankCalls, callsBeforeApproval + 1);
  seed('Approved'); payment.isDraft = true;
  assert.equal((await patch(request())).httpStatus, 400);
  seed('Approved'); payment.queueGenerated = true;
  assert.equal((await patch(request())).httpStatus, 409);
  seed('Approved'); authorized = false;
  assert.equal((await patch(request())).httpStatus, 403);
  authorized = true;
  if (path.includes('Advance-Payment')) {
    seed('Approved'); payment.paymentDetails.paymentStatus = 'Pending';
    const before = bankCalls;
    assert.equal((await patch(request())).httpStatus, 409, 'A stale root Approved status cannot override Pending payment details');
    assert.equal(bankCalls, before);
  } else {
    seed('Pending');
    assert.equal((await patch(request('queue'))).httpStatus, 409, 'The legacy queue action also requires prior approval');
    seed('Approved');
    assert.equal((await patch(request('queue'))).httpStatus, 200);
  }
}
console.log('PASS: both payment queues require saved Approved status, with draft, permission, duplicate and stale-status guards; bank integration remains required.');

try {
  process.env.ICICI_CIB_SKIP_QUEUE_API = 'true';
  for (const path of ['src/app/api/Advance-Payment/route.js', 'src/app/api/balance-payment/route.js']) {
    const patch = load(path);
    const callsBefore = bankCalls;
    for (const status of ['Pending', 'Queued', 'Rejected', 'Paid', 'Completed']) {
      seed(status);
      assert.equal((await patch(request())).httpStatus, 409);
    }
    seed('Approved');
    let result = await patch(request());
    assert.equal(result.httpStatus, 200);
    assert.equal(result.data.bankStatus, 'Generated');
    assert.equal(result.data.amount, 23850);
    assert.equal(result.data.provider, 'ERP_QUEUE');
    assert.equal(payment.queueGenerated, true);
    assert(!['Paid', 'Completed'].includes(result.data.paymentStatus));
    assert(!payment.bankIntegration.utrNumber && !payment.bankIntegration.submittedAt);
    assert.equal(payment.bankIntegration.events[0].event, 'QUEUE_GENERATED_API_SKIPPED');
    assert.equal((await patch(request())).httpStatus, 409);
    assert.equal((await patch(request('check-status'))).httpStatus, 409);
    assert.equal(bankCalls, callsBefore, 'Skipping the API must not make submission or inquiry requests');
    process.env.ICICI_CIB_SKIP_QUEUE_API = 'false';
    payment.queueGenerated = false;
    assert.equal((await patch(request())).httpStatus, 409, 'Previously generated local queues must not be submitted when API calling resumes');
    process.env.ICICI_CIB_SKIP_QUEUE_API = 'true';
    seed('Approved'); payment.bankIntegration = { provider: 'ICICI_CIB', bankStatus: 'UNCERTAIN' };
    assert.equal((await patch(request())).httpStatus, 409, 'Never bypass an existing bank submission');
    seed('Approved'); payment.paymentDetails.finalAmount = 0; payment.finalAmount = 0;
    assert.equal((await patch(request())).httpStatus, 409);
    assert.equal(payment.queueGenerated, false);
  }
  console.log('PASS: temporary skip creates Generated queues for both payments with zero bank calls, preserves amount/approval/duplicate checks, and protects existing queues when API calling resumes.');
} finally {
  if (previousSkip === undefined) delete process.env.ICICI_CIB_SKIP_QUEUE_API;
  else process.env.ICICI_CIB_SKIP_QUEUE_API = previousSkip;
}

// Bank outcomes must refresh advances on existing PODs, just like manual status updates.
let bankOutcome='SUCCESS',podSyncs=0,savedBeforeSync=false;
Object.assign(deps,{
  inquireCibPayment:async()=>{bankCalls++;return {status:bankOutcome,message:'Bank result',utr:'TEST-UTR'};},
  normalizeCibStatus:status=>status,
  syncPodAdvanceForPurchase:async(_user,purchaseNo)=>{assert.equal(purchaseNo,'PUR-0013');assert(savedBeforeSync);podSyncs++;},
});
const bankPatch=load('src/app/api/Advance-Payment/route.js');
// Pausing new submissions must leave independently enabled inquiries available.
process.env.ICICI_CIB_UAT_SUBMISSIONS_ENABLED = 'false';
process.env.ICICI_CIB_SKIP_QUEUE_API = 'true';
for(const outcome of ['SUCCESS','PENDING FOR PROCESSING','REVERSED']){
  seed('Pending');payment.purchaseNo='PUR-0013';payment.bankIntegration={provider:'ICICI_CIB',uniqueId:'TEST-9',transactionType:'NEF'};
  savedBeforeSync=false;payment.save=async()=>{savedBeforeSync=true;};bankOutcome=outcome;
  assert.equal((await bankPatch(request('check-status'))).httpStatus,200);
  assert.equal(payment.paymentDetails.paymentStatus,outcome==='SUCCESS'?'Completed':outcome==='REVERSED'?'Rejected':'Pending');
}
assert.equal(podSyncs,3);
seed('Pending');payment.bankIntegration={provider:'ICICI_CIB',environment:'production',uniqueId:'OTHER-STAGE'};
const beforeWrongEnvironment = bankCalls;
assert.equal((await bankPatch(request('check-status'))).httpStatus,409);
assert.equal(bankCalls,beforeWrongEnvironment);
seed('Approved');payment.bankIntegration={provider:'ERP_QUEUE'};
assert.equal((await bankPatch(request('check-status'))).httpStatus,409);assert.equal(podSyncs,3,'A local queue cannot become paid through bank inquiry');
console.log('PASS: actual bank inquiry saves success/pending/reversal before syncing existing POD advances; generated local queues remain unpaid. Mocked bank responses; no bank or database calls.');

assert.equal(isIciciQueueApiSkipped({ ICICI_CIB_ENABLED: 'true' }), true, 'Legacy settings must never enable submission');
const switches = {
  ICICI_CIB_ENVIRONMENT: 'uat',
  ICICI_CIB_UAT_SUBMISSIONS_ENABLED: 'true',
  ICICI_CIB_PRODUCTION_SUBMISSIONS_ENABLED: 'false',
  ICICI_CIB_UAT_INQUIRY_ENABLED: 'true',
};
assert.equal(isIciciQueueApiSkipped(switches), false);
assert.equal(isIciciInquiryEnabled(switches), true);
assert.equal(isIciciQueueApiSkipped({ ...switches, ICICI_CIB_ENVIRONMENT: 'production' }), true);
assert.equal(isIciciInquiryEnabled({ ...switches, ICICI_CIB_ENVIRONMENT: 'production' }), false);
await assert.rejects(realSubmission({ kind: 'advance', payment: {}, uniqueId: 'NOT-SENT' }), /submission is not enabled/);
process.env.ICICI_CIB_ENVIRONMENT = 'production';
delete process.env.ICICI_CIB_PRODUCTION_INQUIRY_ENABLED;
await assert.rejects(realInquiry({ uniqueId: 'NOT-CHECKED' }), /inquiry is not enabled/);
process.env.ICICI_CIB_PRODUCTION_INQUIRY_ENABLED = 'true';
for (const name of ['AGGRID', 'CORPID', 'USERID', 'URN', 'SERVICE_NAME', 'BANK_CERTIFICATE_PEM', 'CLIENT_PRIVATE_KEY_PEM']) {
  process.env[`ICICI_CIB_PRODUCTION_${name}`] = 'TEST-ONLY';
}
process.env.ICICI_CIB_PRODUCTION_TXNTYPE = 'RGS';
process.env.ICICI_CIB_PRODUCTION_ALLOWED_HOSTS = 'apibankingonesandbox.icicibank.com';
process.env.ICICI_CIB_PRODUCTION_INQUIRY_URL = 'https://apibankingonesandbox.icicibank.com/example';
await assert.rejects(realInquiry({ uniqueId: 'NOT-CHECKED' }), /must use an approved production bank host/);
process.env.ICICI_CIB_ENVIRONMENT = 'uat';
console.log('PASS: UAT and production switches are independent, disabled by default, and enforced by the adapter.');

// Exercise cursor paging and partial failure through each real PATCH handler.
const records = [1, 2, 3].map(index => {
  seed('Pending');
  return {
    ...payment, _id: String(index), purchaseNo: 'PUR-0013',
    bankIntegration: { provider: 'ICICI_CIB', uniqueId: `BATCH-${index}`, transactionType: 'NEF' },
    async save() { savedBeforeSync = true; },
  };
});
const checkIds = [];
deps.inquireCibPayment = async ({ uniqueId }) => {
  checkIds.push(uniqueId);
  if (uniqueId === 'BATCH-2') throw new Error('Mock inquiry timeout');
  return { status: uniqueId === 'BATCH-1' ? 'SUCCESS' : 'PENDING FOR PROCESSING' };
};
for (const [path, modelName, statusField] of [
  ['src/app/api/Advance-Payment/route.js', 'AdvancePayment', 'paymentDetails.paymentStatus'],
  ['src/app/api/balance-payment/route.js', 'BalancePayment', 'paymentStatus'],
]) {
  deps.companyScopeFilter = (user, filter) => ({ companyId: user.companyId, ...filter });
  deps[modelName].find = query => {
    assert.equal(query.companyId, 'company');
    assert.equal(query['bankIntegration.provider'], 'ICICI_CIB');
    assert.equal(query['bankIntegration.uniqueId'].$ne, '');
    assert.deepEqual(query['bankIntegration.environment'].$in, ['uat', '', null]);
    assert(query['bankIntegration.bankStatus'].$nin.includes('SUCCESS'));
    assert(query[statusField].$nin.includes('Paid'));
    return { sort: () => ({ limit: async limit => records
      .filter(record => record._id > (query._id?.$gt || '')).slice(0, limit) }) };
  };
  const patch = load(path);
  const batchRequest = cursor => request('check-pending-status' + (cursor ? '&cursor=' + cursor : ''));
  const startCalls = checkIds.length;
  authorized = false;
  assert.equal((await patch(batchRequest())).httpStatus, 403);
  authorized = true;
  const first = await patch(batchRequest());
  assert.equal(first.httpStatus, 200);
  assert.deepEqual(first.data, {
    counts: { checked: 1, completed: 1, pending: 0, resolved: 0, failed: 1 }, nextCursor: '2',
  });
  const last = await patch(batchRequest(first.data.nextCursor));
  assert.deepEqual(last.data, {
    counts: { checked: 1, completed: 0, pending: 1, resolved: 0, failed: 0 }, nextCursor: null,
  });
  assert.deepEqual(checkIds.slice(startCalls), ['BATCH-1', 'BATCH-2', 'BATCH-3']);
  process.env.ICICI_CIB_UAT_INQUIRY_ENABLED = 'false';
  assert.equal((await patch(batchRequest())).httpStatus, 409);
  assert.equal(checkIds.length, startCalls + 3);
  process.env.ICICI_CIB_UAT_INQUIRY_ENABLED = 'true';
}
console.log('PASS: both batch actions enforce approval access, scope pending inquiries, page beyond visible rows and continue after a failed check.');
