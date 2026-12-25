import { forms } from '@/domain/field';
import { dex } from '@/domain/dex';
import { portraitRoot, previewOptions } from '@/domain/previews';
import packed from '@/domain/prints.json';

export const dynamic = 'force-dynamic';
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const match = /^(poster|card|shiny|proof|full)-([1-9]\d{0,4})$/.exec((await params).id);
  if (!match) return new Response(null, { status: 404 });
  const id = Number(match[2]),
    kind = match[1];
  const form = kind === 'card' && forms.some((f) => f.id === id);
  if (!form && !dex[id - 1]) return new Response(null, { status: 404 });
  const print = kind === 'full' || kind === 'proof';
  const candidates = form
    ? []
    : previewOptions(id).filter((p) => !print || Math.min(...p.size) >= 1280);
  if (print && !candidates.length) return new Response(null, { status: 404 });
  const local = (key: string) =>
    Response.redirect(new URL('/prints/' + key + '.webp', request.url), 302);
  if (kind === 'card' && (packed.cards as number[]).includes(id)) return local(id + '-small');
  if (kind === 'poster' && (packed.posters as number[]).includes(id)) return local(String(id));
  if (print) {
    const edges: Record<string, number> = packed.edges;
    const required = kind === 'proof' ? 1280 : Math.min(...candidates[0].size);
    if (edges[id] >= required) return local(String(id));
    if (edges[id + '-full'] >= required) return local(id + '-full');
  }
  const card = portraitRoot + id + '.png';
  const sources =
    kind === 'shiny'
      ? [portraitRoot + 'shiny/' + id + '.png']
      : kind === 'card'
        ? [card]
        : candidates.map((c) => c.url);
  // Let the browser reuse provider images when the runtime has no egress.
  for (const url of sources) {
    try {
      const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(6000) });
      const length = Number(response.headers.get('content-length'));
      if (
        !response.ok ||
        !response.headers.get('content-type')?.startsWith('image/png') ||
        length > 12582912
      ) {
        await response.body?.cancel();
        continue;
      }
      const bytes = await response.arrayBuffer();
      if (bytes.byteLength < 24 || bytes.byteLength > 12582912) continue;
      const view = new DataView(bytes);
      const w = view.getUint32(16),
        h = view.getUint32(20);
      if (
        view.getUint32(0) !== 0x89504e47 ||
        view.getUint32(4) !== 0x0d0a1a0a ||
        Math.min(w, h) < (print ? 1280 : 372) ||
        Math.max(w, h) > 4096
      )
        continue;
      return new Response(bytes, {
        headers: {
          'Content-Type': 'image/png',
          'Cache-Control': 'public, max-age=86400',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    } catch {
      /* Try another measured source. */
    }
  }
  return Response.redirect(sources[0], 302);
}
