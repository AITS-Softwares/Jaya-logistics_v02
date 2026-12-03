import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { inspectionView } from '../src/lib/pdiRules.mjs';
const require = createRequire(import.meta.url);
const React = require('react');
const { transformSync } = require('next/dist/build/swc');
const rules = await import('../src/lib/pdiRules.mjs');
function compile(filename, imports) {
  const { code } = transformSync(fs.readFileSync(filename, 'utf8'), {
    filename, jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } }, target: 'es2022' }, module: { type: 'commonjs' },
  });
  const module = { exports: {} };
  new Function('require', 'module', 'exports', 'document', code)(name => imports[name] || require(name), module, module.exports, { body: {} });
  return module.exports;
}
const ui = compile('src/components/PdiUi.jsx', {});
const data = inspectionView({ _id: 'order', orderPanelNo: 'OP-WEIGHT', panelStatus: 'Approved', packData: {
  'UNIFORM - BAGS/BOXES': [{ _id: 'bags', productName: 'Bags', totalPkgs: 100, actualWt: 4, chargedWt: 20 }],
} });
function harness(filename) {
  const states = [structuredClone(data)];
  let cursor = 0;
  const mockReact = { ...React, use: value => value, useEffect() {}, useRef: () => ({ current: null }),
    useState(initial) {
      const i = cursor++;
      if (!(i in states)) states[i] = initial;
      return [states[i], value => { states[i] = typeof value === 'function' ? value(states[i]) : value; }];
    },
  };
  const Component = compile(filename, {
    react: mockReact, 'react-dom': { createPortal: node => node },
    'next/link': () => null, 'next/navigation': { useRouter: () => ({ push() {} }) },
    '@/components/PdiUi': ui, '@/lib/pdiRules.mjs': rules,
    '../../hooks/usePermission': { usePermission: () => ({ loading: false, canView: () => true, canEdit: () => true }) },
  }).default;
  return { render() { cursor = 0; return Component({ params: { id: 'order' }, order: { orderPanelId: 'order' }, onClose() {} }); } };
}
function nodes(root) {
  if (Array.isArray(root)) return root.flatMap(nodes);
  if (!root || typeof root !== 'object') return [];
  return [root, ...nodes(root.props?.children)];
}
const text = value => Array.isArray(value) ? value.map(text).join('') : value && typeof value === 'object' ? text(value.props?.children) : String(value ?? '');
const page = harness('src/app/(dashboard)/admin/pdi-panel/[id]/page.jsx');
let tree = page.render();
const headings = nodes(tree).filter(node => node.type === 'th').map(text);
assert(headings.includes('Available Qty (MT)'));
assert(headings.includes('Shortfall (MT)'));
nodes(tree).find(node => node.type === 'select').props.onChange({ target: { value: 'Fully Packed' } });
tree = page.render();
assert.equal(nodes(tree).find(node => node.type === 'input').props.value, 4, 'Fully Packed prefills actual MT, never 100 packages or 20 chargeable MT');
nodes(tree).find(node => node.type === 'input').props.onChange({ target: { value: '2.375' } });
tree = page.render();
assert.equal(nodes(tree).find(node => node.type === 'input').props.value, '2.375');
assert(nodes(tree).some(node => node.type === 'b' && text(node) === '1.625'), 'Shortfall is calculated from actual weight in MT');
nodes(tree).find(node => node.type === 'select').props.onChange({ target: { value: 'Not Packed' } });
assert.equal(nodes(page.render()).find(node => node.type === 'input').props.value, 0);
nodes(page.render()).find(node => node.type === 'select').props.onChange({ target: { value: 'Partially Packed' } });
assert.equal(nodes(page.render()).find(node => node.type === 'input').props.value, '');
const preview = harness('src/components/PdiInspectionPreview.jsx').render();
assert(nodes(preview).some(node => node.type === 'th' && text(node) === 'Order Weight (MT)'));
assert(nodes(preview).some(node => node.type === 'th' && text(node) === 'Available Qty (MT)'));
assert.equal(ui.weightLabel(0.3 - 0.1), '0.200');
console.log('PASS: actual PDI JSX handlers prefill MT, retain decimal edits, calculate weight shortfall and label preview columns in MT.');
