// Inspect public runtime files and private approval records without exposing the records to Next.js.
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import sizes from './src/domain/media-sizes.json' with { type: 'json' };
import { previewOptions } from './src/domain/previews.ts';
import { dex, number, pilot } from './src/domain/dex.ts';
import { stageMedia, meetsStageSize } from './src/domain/media.ts';

const target = process.argv[2] ?? 'report';
if (!['report', 'pilot', 'all'].includes(target)) throw Error('Choose report, pilot or all');
const selected = target === 'pilot' ? pilot : dex;
const result = [];
const extra = [];
async function list(dir) {
  try {
    return await readdir(dir, { withFileTypes: true });
  } catch (e) {
    if (e.code === 'ENOENT') return [];
    throw e;
  }
}
async function digest(file) {
  const h = createHash('sha256');
  for await (const data of createReadStream(file)) h.update(data);
  return h.digest('hex');
}
for (const item of await list('public/media')) {
  const id = +item.name;
  if (!item.isDirectory() || !dex[id - 1] || number(id) !== item.name) {
    extra.push(item.name);
    continue;
  }
  for (const child of await list(join('public/media', item.name)))
    if (!child.isFile() || !['poster.png', 'idle.gif'].includes(child.name))
      extra.push(item.name + '/' + child.name);
}
if (extra.length) {
  console.error(
    'Unexpected public files or links. Keep review records and originals private.',
    extra,
  );
  process.exitCode = 1;
}
for (const { id, slug } of selected) {
  const key = number(id),
    dir = join('public/media', key);
  const [, , gw, gh] = sizes[id - 1];
  const best = previewOptions(id)[0];
  const local = extra.length ? { custom: false, gif: false } : await stageMedia(dir);
  let approved = false;
  if (local.gif) {
    try {
      const record = JSON.parse(await readFile(join('private', 'reviews', key + '.json'), 'utf8'));
      const check = async (part, name) =>
        part?.approvedForWeb === true &&
        !!part.source?.trim() &&
        !!part.permissionReference?.trim() &&
        part.sha256 === (await digest(join(dir, name)));
      approved =
        record.speciesId === id &&
        record.varietyId === id &&
        record.visualApproved === true &&
        !!record.reviewedBy?.trim() &&
        !!record.reviewedOn?.trim() &&
        (await check(record.poster, 'poster.png')) &&
        (await check(record.idle, 'idle.gif'));
    } catch {
      /* A missing or incomplete record cannot pass. */
    }
  }
  result.push({
    id,
    slug,
    preview: best.size,
    source: best.source,
    sprite: gw ? [gw, gh] : null,
    poster: local.custom,
    animation: local.gif,
    approved,
  });
}
const summary = {
  scope: target,
  entries: result.length,
  previewAtTarget: result.filter((r) => meetsStageSize(...r.preview)).length,
  linkedSprites: result.filter((r) => r.sprite).length,
  spritesAtTarget: result.filter((r) => r.sprite && meetsStageSize(...r.sprite)).length,
  localPosters: result.filter((r) => r.poster).length,
  localPairs: result.filter((r) => r.animation).length,
  approvedPairs: result.filter((r) => r.approved).length,
};
console.log(
  JSON.stringify(process.argv.includes('--details') ? { summary, result } : summary, null, 2),
);
if (target !== 'report' && summary.approvedPairs < selected.length) process.exitCode = 1;
