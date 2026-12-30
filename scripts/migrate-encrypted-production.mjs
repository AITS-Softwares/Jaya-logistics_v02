// Same field policies/copy engine as the rehearsed test migration. This wrapper
// selects a fixed production destination and primary reads; it never loads .env.
if (!process.argv.includes('--production')) process.argv.push('--production');
await import('./migrate-encrypted-test.mjs');
