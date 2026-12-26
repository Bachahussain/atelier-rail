import { cpSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

// Both Actions and branch-based Pages use the exact production build.
const items = ['index.html', 'assets', 'garments', 'store-config.json'];
const check = process.argv.includes('--check');
const compare = (source, target) => {
  const a = readdirSync(source, { withFileTypes: true });
  const b = readdirSync(target, { withFileTypes: true });
  if (a.map(x => x.name).sort().join() !== b.map(x => x.name).sort().join()) throw new Error('Static snapshot has missing or stale files: ' + target);
  for (const entry of a) {
    const src = join(source, entry.name), dst = join(target, entry.name);
    if (entry.isDirectory()) compare(src, dst);
    else if (!readFileSync(src).equals(readFileSync(dst))) throw new Error('Static snapshot is stale: ' + dst);
  }
};
for (const item of items) {
  const source = join('dist', item);
  if (check) {
    if (item === 'index.html' || item === 'store-config.json') {
      if (!readFileSync(source).equals(readFileSync(item))) throw new Error('Static index is stale');
    } else compare(source, item);
  } else {
    rmSync(item, { recursive: true, force: true });
    cpSync(source, item, { recursive: true });
  }
}
console.log(check ? 'Static GitHub Pages snapshot matches the production build.' : 'Static GitHub Pages snapshot synchronized.');
