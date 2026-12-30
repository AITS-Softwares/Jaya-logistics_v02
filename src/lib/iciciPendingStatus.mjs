const BATCH_SIZE = 2;
const FINAL_BANK_STATUSES = ['SUCCESS', 'COMPLETED', 'FAILURE', 'REJECTED', 'REVERSED', 'NOT_FOUND'];

// The previous integration could only send to the sandbox.
export function iciciPaymentEnvironment(payment) {
  return payment.bankIntegration?.environment || 'uat';
}

export async function refreshPendingIciciBatch({ model, scope, environment, cursor, statusField, check }) {
  const filter = {
    isDraft: { $ne: true },
    'bankIntegration.provider': 'ICICI_CIB',
    'bankIntegration.uniqueId': { $type: 'string', $ne: '' },
    'bankIntegration.environment': environment === 'uat' ? { $in: ['uat', '', null] } : environment,
    'bankIntegration.bankStatus': { $nin: FINAL_BANK_STATUSES },
    [statusField]: { $nin: ['Completed', 'Paid', 'Rejected'] },
    ...(cursor ? { _id: { $gt: cursor } } : {}),
  };
  const rows = await model.find(scope(filter)).sort({ _id: 1 }).limit(BATCH_SIZE + 1);
  const batch = rows.slice(0, BATCH_SIZE);
  const counts = { checked: 0, completed: 0, pending: 0, resolved: 0, failed: 0 };
  for (const payment of batch) {
    try {
      const { bankStatus } = await check(payment);
      counts.checked++;
      if (bankStatus === 'SUCCESS') counts.completed++;
      else if (FINAL_BANK_STATUSES.includes(bankStatus)) counts.resolved++;
      else counts.pending++;
    } catch {
      counts.failed++;
    }
  }
  return {
    counts,
    nextCursor: rows.length > BATCH_SIZE ? String(batch.at(-1)._id) : null,
  };
}
