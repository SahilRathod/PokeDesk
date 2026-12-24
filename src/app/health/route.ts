import { syncOrigin, storeFile } from '@/domain/trainer-store';
import { DatabaseSync } from 'node:sqlite';
export const dynamic = 'force-dynamic';
export function GET() {
  const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };
  try {
    if (syncOrigin(process.env.POKEDESK_SYNC_ORIGIN)) {
      const db = new DatabaseSync(storeFile(process.env.POKEDESK_DATA_DIR || 'private/sync'));
      try {
        db.exec('BEGIN IMMEDIATE; ROLLBACK;');
      } finally {
        db.close();
      }
    }
    return Response.json({ ok: true }, { headers });
  } catch {
    return Response.json({ ok: false }, { status: 503, headers });
  }
}
