// Build an isolated Node server bundle. No host or provider credentials are needed.
import { spawnSync } from 'node:child_process';
import { access, cp, readdir, rm } from 'node:fs/promises';
import { publicOrigin } from './src/domain/origin.ts';
const origin = publicOrigin(process.env.POKEDESK_ORIGIN);
if (process.argv.includes('--require-origin')) {
  if (!origin) {
    console.error('Set POKEDESK_ORIGIN to the public HTTPS origin before a release.');
    process.exit(1);
  }
  console.log('Production origin', origin);
} else {
  const build = spawnSync(process.execPath, ['node_modules/next/dist/bin/next', 'build'], {
    env: { ...process.env, POKEDESK_STANDALONE: '1' },
    stdio: 'inherit',
  });
  if (build.status !== 0) process.exit(build.status ?? 1);
  const root = '.next/standalone';
  await access(root + '/server.js');
  // Pass runtime configuration at startup. No environment files belong in the image.
  for (const entry of await readdir(root)) {
    if (entry.startsWith('.env')) await rm(root + '/' + entry, { force: true });
    if (entry === 'private') throw Error('Private data must be outside the bundle.');
  }
  await cp('public', root + '/public', { recursive: true });
  await cp('.next/static', root + '/.next/static', { recursive: true });
  console.log('Node bundle ready in .next/standalone for', origin ?? 'a non-indexed preview');
}
