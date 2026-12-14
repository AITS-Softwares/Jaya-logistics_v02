import { isVnnCorrectionOpen } from './vnn-correction.mjs';

export function isVnnPlacementEditable(record) {
  if (record?.upstreamPending?.length || ['cancelled', 'review'].includes(record?.cancellation?.state) || record?.panelStatus === 'Cancelled') return false;
  if (isVnnCorrectionOpen(record)) return true;
  return (!record?.reapprovalState || record.reapprovalState === 'none') &&
    record?.workflow?.part1Locked === true && record?.approval?.part3Status === 'Approved';
}

export function vnnPlacementInputError(data) {
  if (!String(data?.vehicleNo || '').trim() || !String(data?.mobile || '').trim()) return 'Vehicle Number and Mobile are required.';
  if (!/^\d{10}$/.test(String(data.mobile).trim())) return 'Mobile number must contain exactly 10 digits.';
  return null;
}
