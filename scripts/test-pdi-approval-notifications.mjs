import assert from 'node:assert/strict';
import { makeHarness } from './workflow-role-harness.mjs';
import { describeActivity } from '../src/lib/notificationCenter.mjs';
import { adminPushCategory, allowAdminPush } from '../src/lib/adminNotificationPolicy.mjs';
import { canReceiveWorkflowPush } from '../src/lib/pushPolicy.mjs';

const h = makeHarness();
const inspector = h.actor('PDI Panel', 'edit');
const viewer = h.actor('PDI Panel', 'view');
const route = h.compile('src/app/api/order-panel/route.js', ['PATCH']);
const notices = () => h.notifications.filter(item => item.type === 'pdi-inspection-ready');
const act = (action, actor = h.users.order.approver) => route.PATCH(h.request(actor, { id: h.fixtures.order._id, action }));
const submitted = () => { h.reset(); h.fixtures.order.panelStatus = 'Submitted'; };
submitted();
assert.equal((await act('approve')).status, 200);
assert.equal(h.fixtures.order.panelStatus, 'Approved');
assert(notices().some(item => item.assignedTo === inspector.id));
assert(notices().some(item => item.assignedTo === viewer.id), 'All staff who can view PDI receive the approved-order update');
assert(!notices().some(item => item.assignedTo === h.users.order.approver.id), 'Order approval does not grant PDI access');
const notice = notices().find(item => item.assignedTo === inspector.id);
assert.equal(notice.requiredAction, 'view');
assert.equal(notice.moduleName, 'PDI Panel');
assert.equal(notice.reference, h.fixtures.order.orderPanelNo);
assert.equal(notice.url, `/admin/pdi-panel/${h.fixtures.order._id}`);
assert.match(notice.message, /approved \/ punched.*PDI Panel.*PDI inspection/);
assert.equal(describeActivity(notice).title, 'PDI inspection ready');
assert.equal(describeActivity(notice).url, notice.url);
assert.equal(adminPushCategory(notice.type), 'approvals');
assert.equal(allowAdminPush(notice), false);
assert.equal(allowAdminPush(notice, { approvals: true }), true);
assert.equal(canReceiveWorkflowPush(inspector, notice), true);
assert.equal(canReceiveWorkflowPush(viewer, notices().find(item => item.assignedTo === viewer.id)), true, 'View-only PDI recipients remain eligible for push');
assert.equal(canReceiveWorkflowPush(h.users.order.approver, notice), false, 'Order approval alone does not grant PDI notification access');

// Exercise the real inbox permission filter with a view-only PDI recipient.
const viewerNotices = notices().filter(item => item.assignedTo === viewer.id);
const query = result => ({ sort() { return this; }, limit() { return this; }, lean: async () => result });
const inbox = h.compile('src/lib/notificationInbox.js', ['visibleInbox'], {
  Notification: { find: filter => { assert.equal(filter.company, h.tenant); assert.equal(filter.assignedTo, viewer.id); return query(viewerNotices); } },
  NotificationRead: { find: () => query([]) },
  visibleBranchNotifications: async rows => rows,
  usesOverview: () => false, canOverview: () => false,
  activitySettings: { scanLimit: 100, historyLimit: 100, scanBatch: 100 },
  activityEventKey: item => String(item.assignedTo), uniqueActivity: rows => rows,
});
assert.equal((await inbox.visibleInbox(viewer)).length, 1, 'The PDI approval update appears in the view-only user inbox');
assert.equal((await inbox.visibleInbox({ ...viewer, modules: {} })).length, 0, 'Revoked PDI access hides the update');
const count = notices().length;
assert.equal((await act('approve')).status, 400);
assert.equal(notices().length, count, 'A repeated approval request creates no extra handoff');
submitted();
assert.equal((await act('approve', viewer)).status, 403);
assert.equal(notices().length, 0);
assert.equal((await act('reject')).status, 200);
assert.equal(notices().length, 0, 'Rejecting an order never creates PDI work');
h.reset();
assert.equal((await act('complete')).status, 200);
assert.equal(notices().length, 0, 'Completing an order never creates an approval handoff');
submitted(); h.fixtures.order.isDraft = true;
assert.equal((await act('approve')).status, 400);
assert.equal(notices().length, 0);
submitted(); h.fixtures.order.panelStatus = 'Cancelled';
assert.equal((await act('approve')).status, 409);
assert.equal(notices().length, 0);
submitted(); h.fixtures.order.upstreamPending = ['source'];
assert.equal((await act('approve')).status, 409);
assert.equal(notices().length, 0);
submitted(); h.fixtures.order.panelStatus = 'Approved'; h.fixtures.order.reapprovalState = 'pendingReapproval';
assert.equal((await act('approve')).status, 200);
assert(notices().some(item => item.assignedTo === inspector.id), 'Reapproved corrections notify inspectors to review the order again');
submitted();
const insertMany = h.env.Notification.insertMany;
const logError = h.env.console.error;
try {
  h.env.Notification.insertMany = async () => { throw new Error('Notification storage unavailable'); };
  h.env.console.error = () => {};
  assert.equal((await act('approve')).status, 200, 'Notification failure must not turn a saved approval into a failed request');
  assert.equal(h.fixtures.order.panelStatus, 'Approved');
} finally {
  h.env.Notification.insertMany = insertMany;
  h.env.console.error = logError;
}
console.log('PASS: actual order approval handler sends PDI handoff, direct record link, inspector permission targeting, reapproval and rejected/invalid action guards.');
