import { access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const sourceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'src');

async function firstExisting(candidates) {
  for (const candidate of candidates) {
    try { await access(candidate); return candidate; } catch {}
  }
  return null;
}

export async function resolve(specifier, context, nextResolve) {
  const aliasImport = specifier.startsWith('@/');
  const relativeImport = (specifier.startsWith('./') || specifier.startsWith('../')) && context.parentURL?.startsWith('file:');
  if (!aliasImport && !relativeImport) return nextResolve(specifier, context);
  const base = aliasImport
    ? path.resolve(sourceRoot, specifier.slice(2))
    : path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier);
  const resolved = await firstExisting([
    base, `${base}.js`, `${base}.mjs`, `${base}.cjs`, `${base}.json`,
    path.join(base, 'index.js'), path.join(base, 'index.mjs'),
  ]);
  if (!resolved) return nextResolve(specifier, context);
  return { url: pathToFileURL(resolved).href, shortCircuit: true };
}
