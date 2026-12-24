import { forms } from '@/domain/field';
import sharp from 'sharp';
import { dex, number } from '@/domain/dex';

const limit = 12 * 1024 * 1024;
// Expose only known artwork IDs, never a caller-supplied origin or path.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const match = /^(poster|card)-([1-9]\d{0,4})$/.exec((await params).id);
  if (!match) return new Response(null, { status: 404 });
  const form = match[1] === 'card' && forms.some((f) => f.id === Number(match[2]));
  if (!form && !dex[Number(match[2]) - 1]) return new Response(null, { status: 404 });
  const id = Number(match[2]);
  const root = 'https://raw.githubusercontent.com/';
  const poster = root + 'HybridShivam/Pokemon/master/assets/imagesHQ/' + number(id) + '.png';
  const card = root + 'PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/' + id + '.png';
  const sources = form ? [card] : match[1] === 'poster' ? [poster, card] : [card, poster];
  for (const url of sources) {
    try {
      const res = await fetch(url, {
        signal: AbortSignal.timeout(7500),
        redirect: 'error',
        cache: 'no-store',
      });
      if (
        !res.ok ||
        !res.headers.get('content-type')?.startsWith('image/png') ||
        Number(res.headers.get('content-length')) > limit
      )
        continue;
      const data = await res.arrayBuffer();
      if (data.byteLength > limit || data.byteLength < 24) continue;
      const header = new DataView(data);
      if (header.getUint32(0) !== 0x89504e47 || header.getUint32(4) !== 0x0d0a1a0a) continue;
      const size = Math.min(header.getUint32(16), header.getUint32(20));
      if (size < 372) continue;
      // Render posters once at up to 2× the largest stage. Preserve native size for smaller previews.
      const hero = match[1] === 'poster';
      const body = hero
        ? new Uint8Array(
            await sharp(data)
              .resize(1280, 1280, { fit: 'inside', withoutEnlargement: true })
              .webp({ quality: 93 })
              .toBuffer(),
          )
        : data;
      return new Response(body, {
        headers: {
          'Content-Type': hero ? 'image/webp' : 'image/png',
          'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
          'X-Content-Type-Options': 'nosniff',
          'X-Source-Size': String(size),
        },
      });
    } catch {
      /* Try the secondary artwork source on a timeout or network error. */
    }
  }
  return new Response(null, { status: 502, headers: { 'Cache-Control': 'no-store' } });
}
