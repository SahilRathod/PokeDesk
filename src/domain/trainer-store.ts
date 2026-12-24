import { randomBytes, createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { resolve, relative, isAbsolute, sep } from 'node:path';
import { mkdirSync, realpathSync } from 'node:fs';
import { decode, encode, blank } from './progress.ts';
import { learnset } from './learnset.ts';
import { publicOrigin } from './origin.ts';

export const ttl = 7 * 86400;
export const stepLifetime = 180;

export function syncOrigin(value?: string) {
  if (!value) return;
  const url = new URL(value);
  if (url.hostname === 'localhost' && url.protocol === 'http:' && url.href === url.origin + '/')
    return url.origin;
  return publicOrigin(value);
}

export const newToken = () => randomBytes(32).toString('base64url');
const digest = (token: string) => createHash('sha256').update(token).digest('hex');

export function storeFile(dir: string) {
  const folder = resolve(dir);
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  const rel = relative(realpathSync('public'), realpathSync(folder));
  if (!(rel === '..' || rel.startsWith('..' + sep) || isAbsolute(rel)))
    throw Error('Choose a private data directory');
  return resolve(folder, 'trainers.sqlite');
}
type Registration = { id: string; publicKey: Uint8Array; counter: number };
type Account = { handle: string; revision: number; data: string; updated: number };
export type Ceremony = 'register' | 'login' | 'remove';

export class Trainers {
  db: DatabaseSync;
  constructor(path: string) {
    const db = (this.db = new DatabaseSync(path));
    db.exec(`
      PRAGMA foreign_keys = ON;
      PRAGMA busy_timeout = 3000;
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS trainers(
        handle TEXT PRIMARY KEY, credential TEXT UNIQUE NOT NULL, key BLOB NOT NULL,
        counter INTEGER NOT NULL, data TEXT NOT NULL, revision INTEGER NOT NULL, updated INTEGER NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS ceremonies(
        token TEXT PRIMARY KEY, action TEXT NOT NULL, challenge TEXT NOT NULL, handle TEXT NOT NULL, expires INTEGER NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS sessions(
        token TEXT PRIMARY KEY, handle TEXT NOT NULL REFERENCES trainers(handle) ON DELETE CASCADE, expires INTEGER NOT NULL
      ) STRICT;
      CREATE INDEX IF NOT EXISTS session_expiry ON sessions(expires);
      CREATE INDEX IF NOT EXISTS ceremony_expiry ON ceremonies(expires);
    `);
  }
  start(action: Ceremony, challenge: string, handle: string) {
    const now = Date.now();
    this.db.prepare('DELETE FROM ceremonies WHERE expires<=?').run(now);
    this.db.prepare('DELETE FROM sessions WHERE expires<=?').run(now);
    // Bound abandoned challenges even during a registration spike.
    const { n } = this.db.prepare('SELECT COUNT(*) n FROM ceremonies').get()!;
    if (Number(n) >= 1000) return;
    const token = newToken();
    this.db
      .prepare('INSERT INTO ceremonies VALUES(?,?,?,?,?)')
      .run(digest(token), action, challenge, handle, now + stepLifetime * 1000);
    return token;
  }
  take(token: string) {
    return this.db
      .prepare(
        'DELETE FROM ceremonies WHERE token=? AND expires>? RETURNING action,challenge,handle',
      )
      .get(digest(token), Date.now()) as
      { action: Ceremony; challenge: string; handle: string } | undefined;
  }
  create(handle: string, credential: Registration) {
    return (
      this.db
        .prepare('INSERT OR IGNORE INTO trainers VALUES(?,?,?,?,?,0,0)')
        .run(handle, credential.id, credential.publicKey, credential.counter, encode(blank))
        .changes === 1
    );
  }
  credential(id: string) {
    return this.db.prepare('SELECT handle,key,counter FROM trainers WHERE credential=?').get(id) as
      { handle: string; key: Uint8Array<ArrayBuffer>; counter: number } | undefined;
  }
  advance(id: string, handle: string, previous: number, next: number) {
    return (
      this.db
        .prepare('UPDATE trainers SET counter=? WHERE credential=? AND handle=? AND counter=?')
        .run(next, id, handle, previous).changes === 1
    );
  }
  login(handle: string) {
    const token = newToken();
    this.db
      .prepare('INSERT INTO sessions VALUES(?,?,?)')
      .run(digest(token), handle, Date.now() + ttl * 1000);
    return token;
  }
  account(token: string) {
    if (!token) return;
    return this.db
      .prepare(
        'SELECT handle,data,revision,updated FROM trainers JOIN sessions USING(handle) WHERE token=? AND expires>?',
      )
      .get(digest(token), Date.now()) as Account | undefined;
  }
  save(handle: string, revision: number, input: string) {
    // Reject the entire write if any team member or move fails validation.
    const data = encode(decode(input, learnset));
    return this.db
      .prepare(
        'UPDATE trainers SET data=?,revision=revision+1,updated=? WHERE handle=? AND revision=? RETURNING handle,data,revision,updated',
      )
      .get(data, Date.now(), handle, revision) as Account | undefined;
  }
  logout(token: string) {
    this.db.prepare('DELETE FROM sessions WHERE token=?').run(digest(token));
  }
  remove(handle: string, revision: number) {
    return (
      this.db.prepare('DELETE FROM trainers WHERE handle=? AND revision=?').run(handle, revision)
        .changes === 1
    );
  }
}
