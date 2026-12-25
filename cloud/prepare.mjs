// Run from a separate, initialized Vinext project. The source tree stays untouched.
import { cpSync, existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { verifiedMedia } from './media.mjs';
import { publicOrigin } from '../src/domain/origin.ts';
const root = fileURLToPath(new URL('../', import.meta.url));
if (
  resolve(root) === process.cwd() ||
  !existsSync('worker/index.ts') ||
  !existsSync('vite.config.ts')
)
  throw Error('Run this adapter inside the dedicated Vinext staging checkout.');
const approved = await verifiedMedia('public/media', root);
const sync = publicOrigin(process.env.POKEDESK_SYNC_ORIGIN);
const copy = (from, to) => cpSync(resolve(root, from), to, { recursive: true });
const patch = (file, before, after) => {
  const raw = readFileSync(file, 'utf8');
  if (!raw.includes(before)) throw Error('Unexpected source in ' + file);
  writeFileSync(file, raw.replace(before, after));
};
copy('src/app', 'app');
copy('src/domain', 'domain');
for (const name of ['fonts', 'flecks.gif', 'halo.gif', 'explorer-sw.js'])
  copy('public/' + name, 'public/' + name);
copy('cloud/art.ts', 'app/art/[id]/route.ts');
copy('cloud/health.ts', 'app/health/route.ts');
copy('cloud/trainer-store.ts', 'domain/trainer-store.ts');
copy('cloud/d1.ts', 'domain/d1.ts');
copy('cloud/schema.ts', 'db/schema.ts');
copy('cloud/verify.mjs', 'verify-cloud.mjs');
const images = existsSync('public/prints') ? readdirSync('public/prints') : [];
const ids = (re) =>
  images
    .filter((n) => re.test(n))
    .map((n) => parseInt(n, 10))
    .sort((a, b) => a - b);
const posters = ids(/^\d+\.webp$/);
const cards = ids(/^\d+-small\.webp$/);
const edges = {};
for (const name of images.filter((n) => /^\d+(-full)?\.webp$/.test(n))) {
  const { width, height, format } = await sharp('public/prints/' + name).metadata();
  if (format !== 'webp') throw Error('Invalid print ' + name);
  edges[name.slice(0, -5)] = Math.min(width, height);
}
writeFileSync('domain/prints.json', JSON.stringify({ posters, cards, edges }));
writeFileSync(
  'domain/media.ts',
  `const pairs = new Set<string>(${JSON.stringify(approved)});
export async function stageMedia(id: string) {
  const enabled = pairs.has(id);
  return { custom: enabled, gif: enabled };
}
`,
);
patch('app/explore/offline.tsx', 'link[as=script]', 'link[as=script],link[rel=modulepreload]');
patch('app/poster.tsx', "process.cwd() + '/public/media/' + number(s.id)", 'number(s.id)');
patch('domain/trainer-store.ts', 'process.env.POKEDESK_SYNC_ORIGIN', JSON.stringify(sync ?? ''));
writeFileSync(
  'next.config.ts',
  'export default {images:{unoptimized:true},poweredByHeader:false};\n',
);
const tsconfig = JSON.parse(readFileSync('tsconfig.json', 'utf8'));
Object.assign(tsconfig.compilerOptions, { target: 'ES2022', allowImportingTsExtensions: true });
writeFileSync('tsconfig.json', JSON.stringify(tsconfig, null, 2) + '\n');
