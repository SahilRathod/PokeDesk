import { env } from 'cloudflare:workers';
export const dynamic = 'force-dynamic';
export async function GET() {
  const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };
  try {
    await env.DB.prepare('SELECT COUNT(*) FROM trainers WHERE 0').first();
    return Response.json({ ok: true }, { headers });
  } catch {
    return Response.json({ ok: false }, { headers, status: 503 });
  }
}
