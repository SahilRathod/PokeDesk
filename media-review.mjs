// Keep the review record and the unapproved queue out of the public tree.
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { copyFile, lstat, mkdir, mkdtemp, readdir, readFile, rename, rm } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { dex, number } from './src/domain/dex.ts';
import { stageMedia } from './src/domain/media.ts';

const names = ['idle.gif', 'poster.png'];
const inspect = (file) =>
  lstat(file).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
  });
const text = (value) => typeof value === 'string' && value.trim().length > 0;

async function digest(file) {
  const h = createHash('sha256');
  for await (const data of createReadStream(file)) h.update(data);
  return h.digest('hex');
}

async function pair(dir) {
  const files = await readdir(dir, { withFileTypes: true });
  return files.length === names.length && files.every((f) => f.isFile() && names.includes(f.name));
}

export async function approvedPair(dir, id, root = '.') {
  const record = join(root, 'private', 'reviews', number(id) + '.json');
  if (!(await inspect(record))?.isFile() || !(await pair(dir))) return false;
  const review = JSON.parse(await readFile(record, 'utf8'));
  const check = async (part, name) =>
    part?.approvedForWeb === true &&
    text(part.source) &&
    text(part.permissionReference) &&
    part.sha256 === (await digest(join(dir, name)));
  if (
    review.speciesId !== id ||
    review.varietyId !== id ||
    review.visualApproved !== true ||
    !text(review.reviewedBy) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(review.reviewedOn) ||
    !Number.isFinite(Date.parse(review.reviewedOn)) ||
    new Date(review.reviewedOn).toISOString().slice(0, 10) !== review.reviewedOn ||
    !(await check(review.poster, 'poster.png')) ||
    !(await check(review.idle, 'idle.gif')) ||
    !(await stageMedia(dir)).gif
  )
    return false;

  // Decode separately so a long animation never has to fit in memory all at once.
  await sharp(join(dir, 'poster.png'), { failOn: 'warning' }).stats();
  const gif = join(dir, 'idle.gif');
  const { pages, delay } = await sharp(gif).metadata();
  if (!delay || delay.length !== pages || !delay.some((ms) => ms > 0)) return false;
  let first,
    changed = false;
  for (let page = 0; page < pages; page++) {
    const pixels = await sharp(gif, { page, failOn: 'warning' }).ensureAlpha().raw().toBuffer();
    const hash = createHash('sha256').update(pixels).digest('hex');
    first ??= hash;
    if (first !== hash) changed = true;
  }
  return changed;
}

export async function importQueue(root = '.') {
  const privateDir = join(root, 'private');
  const queue = join(privateDir, 'submissions');
  const output = join(root, 'public', 'media');
  for (const folder of [privateDir, queue, join(privateDir, 'reviews'), join(root, 'public')]) {
    if (!(await inspect(folder))?.isDirectory())
      throw Error('Expected a directory without symlinks at ' + folder);
  }
  const current = await inspect(output);
  if (current && !current.isDirectory()) throw Error('Invalid public media directory');
  const entries = await readdir(queue, { withFileTypes: true });
  if (!entries.length) throw Error('No submissions to import');
  const staging = await mkdtemp(join(privateDir, 'staging-'));
  const pending = [];
  try {
    for (const entry of entries) {
      const key = entry.name,
        id = Number(key),
        src = join(queue, key);
      if (!entry.isDirectory() || !dex[id - 1] || number(id) !== key || !(await pair(src)))
        throw Error('Expected only NNNN/poster.png and NNNN/idle.gif. Check ' + key);
      const temp = join(staging, key);
      await mkdir(temp);
      for (const name of names) await copyFile(join(src, name), join(temp, name));
      if (!(await approvedPair(temp, id, root)))
        throw Error('Review or file validation failed for ' + key);
      const dest = join(output, key);
      const found = await inspect(dest);
      if (found) {
        if (!found.isDirectory() || !(await approvedPair(dest, id, root)))
          throw Error('Existing media differs for ' + key + '. No files replaced.');
      } else pending.push(key);
    }
    // Validate the entire queue first, then publish each complete directory in one rename.
    if (!current) await mkdir(output);
    for (const key of pending) await rename(join(staging, key), join(output, key));
    return { checked: entries.length, imported: pending.length };
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}
