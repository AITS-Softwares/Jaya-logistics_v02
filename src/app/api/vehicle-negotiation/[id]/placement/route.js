import { withBranchAccess } from '@/lib/branchAccess';
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import dbConnect from '@/lib/db';
import VehicleNegotiation from '@/app/api/vehicle-negotiation/VehicleNegotiation';
import { getTokenFromHeader, verifyJWT } from '@/lib/auth';
import { activeOperatingCompanyId, companyScopeFilter } from '@/lib/companyScope';
import { isVnnReadyForDownstream } from '@/lib/vehicleNegotiationWorkflow';
import { notifyModuleCreateUsers, notifyModuleApprovers } from '@/lib/workflowNotifications';
import { recordApprovedRevision } from '@/lib/reapprovalService';
import { syncOperationalDriverProfile } from '@/lib/driverOperationalSync';
import { isVnnCorrectionOpen } from '@/lib/vnn-correction.mjs';
import { vnnPlacementInputError } from '@/lib/vnn-placement.mjs';
import { hasVnnPlacementUsage } from '@/lib/vnnPlacementUsage';

const MODULE = 'Vehicle Negotiation Placement';

function authorize(req) {
  const token = getTokenFromHeader(req);
  if (!token) return { error: 'Authentication required.', status: 401 };
  try {
    const user = verifyJWT(token);
    if (!user) return { error: 'Invalid session.', status: 401 };
    activeOperatingCompanyId(user);
    if (user.type === 'company' || user.roles?.includes('Admin')) return { user };
    const module = user.modules?.[MODULE];
    if (!module?.selected || module.permissions?.edit !== true) {
      return { error: `${MODULE} edit permission is required.`, status: 403 };
    }
    return { user };
  } catch {
    return { error: 'Invalid session.', status: 401 };
  }
}

async function branchHandlerPATCH(req, { params }) {
  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ success: false, message: 'Invalid record id.' }, { status: 400 });
  const auth = authorize(req);
  if (auth.error) return NextResponse.json({ success: false, message: auth.error }, { status: auth.status });

  const body = await req.json();
  const data = body.approval || {};
  const inputError = vnnPlacementInputError(data);
  if (inputError) return NextResponse.json({ success: false, message: inputError }, { status: 422 });

  await dbConnect();
  const record = await VehicleNegotiation.findOne(companyScopeFilter(auth.user, { _id: id }));
  if (!record) return NextResponse.json({ success: false, message: 'Vehicle Negotiation not found.' }, { status: 404 });
  if (['cancelled', 'review'].includes(record.cancellation?.state) || record.panelStatus === 'Cancelled') return NextResponse.json({ success: false, message: 'Vehicle placement cannot be changed while this VNN is cancelled or under cancellation review.' }, { status: 409 });
  if (record.upstreamPending?.length || record.reapprovalState === 'blockedByUpstream') return NextResponse.json({ success: false, message: 'This Vehicle Negotiation is blocked by an upstream correction.' }, { status: 409 });
  if (['pendingApproval', 'pendingReapproval', 'syncFailed'].includes(record.reapprovalState)) return NextResponse.json({ success: false, message: 'This Vehicle Negotiation is waiting for approval or admin sync recovery.' }, { status: 409 });
  const wasReadyForDownstream = isVnnReadyForDownstream(record);
  const correctionOpen = isVnnCorrectionOpen(record);
  if (record.reapprovalState === 'unlocked' && !correctionOpen) return NextResponse.json({ success: false, message: 'Vehicle placement cannot be changed during a cancelled-order-only correction.' }, { status: 409 });
  if (!correctionOpen && await hasVnnPlacementUsage(record, auth.user)) return NextResponse.json({ success: false, message: 'This VNN is used in downstream documents. Ask an admin to unlock it before changing vehicle placement.' }, { status: 409 });
  if (record.approval?.part3Status !== 'Approved' && !correctionOpen) {
    return NextResponse.json({ success: false, message: 'Vehicle placement becomes available only after Part 3 approval.' }, { status: 409 });
  }

  record.approval.vehicleNo = String(data.vehicleNo).trim();
  // Optional driver details must not erase existing values when omitted.
  if (data.driverName !== undefined) record.approval.driverName = String(data.driverName || '').trim();
  if (data.drivingLicense !== undefined) record.approval.drivingLicense = String(data.drivingLicense || '').trim().toUpperCase();
  record.approval.mobile = String(data.mobile).trim();
  // Purchase type and payment terms belong to approved Commercial Part 3.
  // Placement must neither require resubmitting them nor overwrite them.
  record.workflow = record.workflow || { audit: [] };
  record.workflow.audit = record.workflow.audit || [];
  record.workflow.placementCompletedAt = new Date();
  record.workflow.placementCompletedBy = auth.user.id || null;
  record.workflow.audit.push({ action: 'vehicle-placement-saved', by: auth.user.id || null, at: new Date() });
  if (correctionOpen) {
    record.approval.part1Status = 'Pending';
    record.approval.part3Status = 'Pending';
    record.panelStatus = 'Submitted';
    record.reapprovalState = 'pendingApproval';
    record.workflow.part1Locked = true;
    record.workflow.part1LockedAt = new Date();
    record.workflow.part1LockedBy = auth.user.id || null;
  }
  await record.save();
  await syncOperationalDriverProfile({
    companyId: auth.user.companyId,
    driverName: record.approval.driverName,
    mobile: record.approval.mobile,
    licenceNumber: record.approval.drivingLicense,
    source: 'vnn',
    sourceReference: record.vnnNo,
    createdBy: auth.user.id,
  });

  if (isVnnReadyForDownstream(record)) {
    try { await recordApprovedRevision('vnn', record._id, auth.user); }
    catch (syncError) { return NextResponse.json({ success: false, message: `Placement saved, but downstream sync failed and is blocked for admin retry: ${syncError.message}` }, { status: 503 }); }
  }

  if (correctionOpen) await notifyModuleApprovers({ user: auth.user, module: 'Vehicle Negotiation', panelLabel: 'Vehicle Negotiation', reference: record.vnnNo, url: `/admin/vehicle-negotiation/${id}` });

  if (!wasReadyForDownstream && isVnnReadyForDownstream(record)) {
    await Promise.all([
      notifyModuleCreateUsers({
        user: auth.user, module: 'Pricing Panel', panelLabel: 'Vehicle Negotiation',
        reference: record.vnnNo, url: '/admin/pricing-panel/create',
      }),
      notifyModuleCreateUsers({
        user: auth.user, module: 'Loading Info', panelLabel: 'Vehicle Negotiation',
        reference: record.vnnNo, url: '/admin/Loading-Info/create',
      }),
    ]);
  }

  return NextResponse.json({ success: true, data: { approval: record.approval, workflow: record.workflow } });
}

export const PATCH = withBranchAccess(branchHandlerPATCH);
