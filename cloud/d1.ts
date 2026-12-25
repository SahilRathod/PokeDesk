// Copied next to trainer-core.ts by the Cloudflare build adapter.
import {
  digest,
  newToken,
  ttl,
  stepLifetime,
  type Account,
  type Registration,
  type Ceremony,
} from './trainer-core.ts';
import { encode, decode, blank } from './progress.ts';
import { learnset } from './learnset.ts';

export class D1Trainers {
  private db: D1Database;
  constructor(database: D1Database) {
    this.db = database;
  }
  async start(action: Ceremony, challenge: string, handle: string) {
    const now = Date.now(),
      token = newToken();
    const results = await this.db.batch([
      this.db.prepare('DELETE FROM ceremonies WHERE expires<=?').bind(now),
      this.db.prepare('DELETE FROM sessions WHERE expires<=?').bind(now),
      this.db
        .prepare(
          'INSERT INTO ceremonies(token,action,challenge,handle,expires) SELECT ?,?,?,?,? WHERE (SELECT COUNT(*) FROM ceremonies)<1000',
        )
        .bind(digest(token), action, challenge, handle, now + stepLifetime * 1000),
    ]);
    if (results[2].meta.changes === 1) return token;
  }
  take(token: string) {
    return this.db
      .prepare(
        'DELETE FROM ceremonies WHERE token=? AND expires>? RETURNING action,challenge,handle',
      )
      .bind(digest(token), Date.now())
      .first<{ action: Ceremony; challenge: string; handle: string }>();
  }
  async create(handle: string, credential: Registration) {
    return (
      (
        await this.db
          .prepare(
            'INSERT OR IGNORE INTO trainers(handle,credential,key,counter,data,revision,updated) VALUES(?,?,?,?,?,0,0)',
          )
          .bind(
            handle,
            credential.id,
            Buffer.from(credential.publicKey).toString('base64url'),
            credential.counter,
            encode(blank),
          )
          .run()
      ).meta.changes === 1
    );
  }
  async credential(id: string) {
    const row = await this.db
      .prepare('SELECT handle,key,counter FROM trainers WHERE credential=?')
      .bind(id)
      .first<{ handle: string; key: string; counter: number }>();
    return row ? { ...row, key: new Uint8Array(Buffer.from(row.key, 'base64url')) } : undefined;
  }
  async advance(id: string, handle: string, previous: number, next: number) {
    return (
      (
        await this.db
          .prepare('UPDATE trainers SET counter=? WHERE credential=? AND handle=? AND counter=?')
          .bind(next, id, handle, previous)
          .run()
      ).meta.changes === 1
    );
  }
  async login(handle: string) {
    const token = newToken();
    await this.db
      .prepare('INSERT INTO sessions(token,handle,expires) VALUES(?,?,?)')
      .bind(digest(token), handle, Date.now() + ttl * 1000)
      .run();
    return token;
  }
  async account(token: string) {
    if (!token) return;
    return this.db
      .prepare(
        'SELECT handle,data,revision,updated FROM trainers JOIN sessions USING(handle) WHERE token=? AND expires>?',
      )
      .bind(digest(token), Date.now())
      .first<Account>();
  }
  async save(handle: string, revision: number, input: string) {
    const data = encode(decode(input, learnset));
    return this.db
      .prepare(
        'UPDATE trainers SET data=?,revision=revision+1,updated=? WHERE handle=? AND revision=? RETURNING handle,data,revision,updated',
      )
      .bind(data, Date.now(), handle, revision)
      .first<Account>();
  }
  async logout(token: string) {
    await this.db.prepare('DELETE FROM sessions WHERE token=?').bind(digest(token)).run();
  }
  async remove(handle: string, revision: number) {
    // D1 counts cascaded session deletions too. Read the deleted account instead.
    const row = await this.db
      .prepare('DELETE FROM trainers WHERE handle=? AND revision=? RETURNING handle')
      .bind(handle, revision)
      .first<{ handle: string }>();
    return row?.handle === handle;
  }
}
