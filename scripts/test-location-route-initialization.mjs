import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const parser = require('@babel/parser');
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
const files = ['general', 'product-wise', 'other', 'detention', 'cancellation', 'register']
  .map(type => `src/app/api/billing/${type}/route.js`);
files.push('src/app/api/loading-panel/route.js', 'src/app/api/loading-panel/[id]/lr/route.js',
  'src/app/api/consignment-note/route.js', 'src/app/api/pod-panel/route.js',
  'src/app/api/Advance-Payment/route.js', 'src/app/api/balance-payment/route.js');

for (const filename of files) {
  const source = fs.readFileSync(filename, 'utf8');
  const ast = parser.parse(source, { sourceType: 'module' });
  const imports = ast.program.body.filter(node => node.type === 'ImportDeclaration');
  const names = imports.flatMap(node => node.specifiers.map(specifier => specifier.local.name));
  let code = source;
  for (const node of [...imports].reverse()) code = code.slice(0, node.start) + code.slice(node.end);
  code = code.replace(/^export /gm, '');
  // External services are inert. This exercises module initialization without
  // requests, credentials, database calls, or transaction writes.
  const inert = new Proxy(function () {}, { get: () => inert, apply: () => inert });
  await new AsyncFunction(...names, code)(...names.map(name => ['dbConnect', 'connectDb'].includes(name) ? () => { throw new Error(filename + ': database access during module initialization'); } : inert));
}
const loading = fs.readFileSync('src/app/api/loading-panel/route.js', 'utf8');
const start = loading.indexOf('    // Default format (simple list)', loading.indexOf('async function branchHandlerGET'));
const end = loading.indexOf('\n  } catch (error)', start);
const result = new Function('loadingPanels', 'NextResponse', loading.slice(start, end))([], { json: value => value });
assert.deepEqual(result, { success: true, data: [] }, 'Default Loading Info lookup must return an empty list without a ReferenceError');
console.log('PASS: all 12 LR/downstream API modules initialize without runtime reference errors; default Loading Info lookup returns successfully.');
