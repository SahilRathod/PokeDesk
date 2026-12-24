import { forms } from '@/domain/field';
import sharp from 'sharp';
import { dex } from '@/domain/dex';
import { previewOptions, portraitRoot } from '@/domain/previews';

const limit = 12 * 1024 * 1024;
const capacity = 32 * 1024 * 1024;
type Asset = { bytes: ArrayBuffer; size: number };
const pending = new Map<string, Promise<Asset | undefined>>();
const cache = new Map<string, Asset & { expires: number }>();
let used = 0;

async function artwork(sources: string[], hero: boolean): Promise<Asset | undefined> {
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
      ) {
        await res.body?.cancel();
        continue;
      }
      const data = await res.arrayBuffer();
      if (data.byteLength > limit || data.byteLength < 24) continue;
      const header = new DataView(data);
      if (header.getUint32(0) !== 0x89504e47 || header.getUint32(4) !== 0x0d0a1a0a) continue;
      const size = Math.min(header.getUint32(16), header.getUint32(20));
      if (size < 372) continue;
      const bytes = hero
        ? new Uint8Array(
            await sharp(data)
              .resize(1280, 1280, { fit: 'inside', withoutEnlargement: true })
              .webp({ quality: 93 })
              .toBuffer(),
          ).buffer
        : data;
      return { bytes, size };
    } catch {
      // A failed source may be temporary. Never substitute regular art for a shiny.
    }
  }
}

// Coalesce concurrent requests. Bound the hot cache per worker even without an edge CDN.
function load(key: string, sources: string[], hero: boolean) {
  const hit = cache.get(key);
  if (hit) {
    cache.delete(key);
    if (hit.expires > Date.now()) {
      cache.set(key, hit);
      return hit;
    }
    used -= hit.bytes.byteLength;
  }
  const request = pending.get(key);
  if (request) return request;
  const job = artwork(sources, hero)
    .then((asset) => {
      if (asset && asset.bytes.byteLength <= capacity) {
        while (used + asset.bytes.byteLength > capacity) {
          const oldest = cache.keys().next().value!;
          used -= cache.get(oldest)!.bytes.byteLength;
          cache.delete(oldest);
        }
        cache.set(key, { ...asset, expires: Date.now() + 3600000 });
        used += asset.bytes.byteLength;
      }
      return asset;
    })
    .finally(() => pending.delete(key));
  pending.set(key, job);
  return job;
}

// Expose only known artwork IDs, never a caller-supplied origin or path.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const key = (await params).id;
  const match = /^(poster|card|shiny)-([1-9]\d{0,4})$/.exec(key);
  if (!match) return new Response(null, { status: 404 });
  const id = Number(match[2]),
    hero = match[1] === 'poster';
  const form = match[1] === 'card' && forms.some((f) => f.id === id);
  if (!form && !dex[id - 1]) return new Response(null, { status: 404 });
  const card = portraitRoot + id + '.png';
  const sources = form
    ? [card]
    : match[1] === 'shiny'
      ? [portraitRoot + 'shiny/' + id + '.png']
      : hero
        ? previewOptions(id).map((o) => o.url)
        : [...new Set([card, previewOptions(id)[0].url])];
  const asset = await load(key, sources, hero);
  if (!asset) return new Response(null, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  return new Response(asset.bytes, {
    headers: {
      'Content-Type': hero ? 'image/webp' : 'image/png',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800',
      'X-Content-Type-Options': 'nosniff',
      'X-Source-Size': String(asset.size),
    },
  });
}
