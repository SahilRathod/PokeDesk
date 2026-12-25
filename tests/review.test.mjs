import { verifiedMedia } from '../cloud/media.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  mkdir,
  mkdtemp,
  readFile,
  writeFile,
  symlink,
  unlink,
  rm,
  readdir,
} from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import sharp from 'sharp';
import { importQueue, approvedPair } from '../media-review.mjs';

test('private media intake checks every pair before moving anything and never replaces files', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'desk-review-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const media = join(root, 'public', 'media');
  assert.deepEqual(await verifiedMedia(media, root), []);
  const dir = join(root, 'private', 'submissions', '0006');
  const record = join(root, 'private', 'reviews', '0006.json');
  const output = join(root, 'public', 'media', '0006');
  for (const f of [dir, join(root, 'private', 'reviews'), join(root, 'public')])
    await mkdir(f, { recursive: true });
  const still = join(dir, 'poster.png'),
    animation = join(dir, 'idle.gif');
  const pixels = 1280 * 1280 * 3;
  const flat = Buffer.alloc(pixels, 127);
  await sharp(flat, { raw: { width: 1280, height: 1280, channels: 3 } })
    .png()
    .toFile(still);
  async function makeGif(second) {
    await sharp(Buffer.concat([flat, second]), {
      raw: { width: 1280, height: 2560, pageHeight: 1280, channels: 3 },
    })
      .gif({ delay: [250, 250], keepDuplicateFrames: true })
      .toFile(animation);
  }
  async function approval(path) {
    return {
      source: 'test data',
      approvedForWeb: true,
      permissionReference: 'test only',
      sha256: createHash('sha256')
        .update(await readFile(path))
        .digest('hex'),
    };
  }
  await makeGif(flat);
  const review = {
    speciesId: 6,
    varietyId: 6,
    reviewedOn: '2026-02-28',
    reviewedBy: 'test',
    visualApproved: true,
    poster: await approval(still),
    idle: await approval(animation),
  };
  const save = () => writeFile(record, JSON.stringify(review));
  await save();
  assert.equal(await approvedPair(dir, 6, root), false);
  await makeGif(Buffer.alloc(pixels, 55));
  await assert.rejects(importQueue(root), /validation failed/);
  review.idle = await approval(animation);
  await save();
  const link = join(dir, '..', '0025');
  await symlink(dir, link, 'dir');
  await assert.rejects(importQueue(root), /Check 0025/);
  assert.deepEqual(await readdir(join(root, 'public')), []);
  await unlink(link);
  assert.deepEqual(await importQueue(root), { checked: 1, imported: 1 });
  assert.deepEqual(await importQueue(root), { checked: 1, imported: 0 });
  assert.equal(await approvedPair(output, 6, root), true);
  assert.deepEqual(await verifiedMedia(media, root), ['0006']);
  await writeFile(join(output, 'poster.png'), 'different');
  await assert.rejects(verifiedMedia(media, root), /Unverified Worker media/);
  await assert.rejects(importQueue(root), /Existing media differs/);
  assert.equal(await readFile(join(output, 'poster.png'), 'utf8'), 'different');
});
