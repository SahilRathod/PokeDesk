// Only the file names go into the Worker bundle. Reviews stay with the source owner.
import { lstat, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { approvedPair } from '../media-review.mjs';
import { dex, number } from '../src/domain/dex.ts';

export async function verifiedMedia(directory, reviewRoot) {
  const info = await lstat(directory).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
  });
  if (!info) return [];
  if (!info.isDirectory()) throw Error('Expected a local media directory');
  const verified = [];
  for (const item of await readdir(directory, { withFileTypes: true })) {
    const id = Number(item.name);
    if (
      !item.isDirectory() ||
      !dex[id - 1] ||
      number(id) !== item.name ||
      !(await approvedPair(join(directory, item.name), id, reviewRoot))
    )
      throw Error('Unverified Worker media for ' + item.name);
    verified.push(item.name);
  }
  return verified.sort();
}
