import { forms } from '@/domain/field';
import sharp from 'sharp';
import { dex } from '@/domain/dex';
import mediaSizes from '@/domain/media-sizes.json' with { type: 'json' };
import { previewOptions, portraitRoot } from '@/domain/previews';

const showdownRoot =
  'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/';

const limit = 12 * 1024 * 1024;
const capacity = 32 * 1024 * 1024;
type Asset = { bytes: ArrayBuffer; size: number };
const pending = new Map<string, Promise<Asset | undefined>>();
const cache = new Map<string, Asset & { expires: number }>();
let used = 0;

type Rendition = 'poster' | 'card' | 'shiny' | 'proof' | 'full' | 'gif' | 'shinygif';
async function artwork(sources: string[], kind: Rendition): Promise<Asset | undefined> {
  const animated = kind === 'gif' || kind === 'shinygif';
  for (const url of sources) {
    try {
      const res = await fetch(url, {
        signal: AbortSignal.timeout(7500),
        redirect: 'error',
        cache: 'no-store',
      });
      if (
        !res.ok ||
        !res.headers.get('content-type')?.startsWith(animated ? 'image/gif' : 'image/png') ||
        Number(res.headers.get('content-length')) > limit
      ) {
        await res.body?.cancel();
        continue;
      }
      if (!res.body) continue;
      const reader = res.body.getReader();
      let bytesRead = 0;
      const chunks: Uint8Array[] = [];
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        bytesRead += value.byteLength;
        if (bytesRead > limit) {
          await reader.cancel();
          break;
        }
        chunks.push(value);
      }
      if (bytesRead > limit) continue;
      const data = Buffer.concat(chunks, bytesRead);
      if (data.byteLength > limit || data.byteLength < (animated ? 14 : 24)) continue;
      const header = new DataView(data.buffer, data.byteOffset, data.byteLength);
      if (animated) {
        const isGif =
          header.getUint32(0) === 0x47494638 &&
          (header.getUint8(4) === 0x37 || header.getUint8(4) === 0x39) &&
          header.getUint8(5) === 0x61;
        if (!isGif) continue;
        const size = Math.min(header.getUint16(6, true), header.getUint16(8, true));
        return { bytes: new Uint8Array(data).buffer, size };
      }
      if (header.getUint32(0) !== 0x89504e47 || header.getUint32(4) !== 0x0d0a1a0a) continue;
      const size = Math.min(header.getUint32(16), header.getUint32(20));
      if (size < 372 || Math.max(header.getUint32(16), header.getUint32(20)) > 4096) continue;
      if ((kind === 'full' || kind === 'proof') && size < 1280) continue;
      const hero = kind === 'poster' || kind === 'proof';
      const cap = kind === 'proof' ? 640 : 1280;
      const bytes = hero
        ? new Uint8Array(
            await sharp(data)
              .resize(cap, cap, { fit: 'inside', withoutEnlargement: true })
              .webp({ quality: 93 })
              .toBuffer(),
          ).buffer
        : new Uint8Array(data).buffer;
      return { bytes, size };
    } catch {
      // A failed source may be temporary. Never substitute regular art for a shiny.
    }
  }
}

// Coalesce concurrent requests. Bound the hot cache per worker even without an edge CDN.
function load(key: string, sources: string[], kind: Rendition) {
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
  const job = artwork(sources, kind)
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
  const match = /^(poster|card|shiny|proof|full|gif|shinygif)-([1-9]\d{0,4})$/.exec(key);
  if (!match) return new Response(null, { status: 404 });
  const id = Number(match[2]),
    kind = match[1] as Rendition;
  const animated = kind === 'gif' || kind === 'shinygif';
  const form = match[1] === 'card' && forms.some((f) => f.id === id);
  if (!form && !dex[id - 1]) return new Response(null, { status: 404 });
  if (animated && mediaSizes[id - 1].length < 4) return new Response(null, { status: 404 });
  const card = portraitRoot + id + '.png';
  const high =
    kind === 'full' || kind === 'proof'
      ? previewOptions(id)
          .filter((o) => Math.min(...o.size) >= 1280)
          .map((o) => o.url)
      : undefined;
  if (high && !high.length) return new Response(null, { status: 404 });
  const sources = animated
    ? [showdownRoot + (kind === 'shinygif' ? 'shiny/' : '') + id + '.gif']
    : high
      ? high
      : form
        ? [card]
        : match[1] === 'shiny'
          ? [portraitRoot + 'shiny/' + id + '.png']
          : kind === 'poster'
            ? previewOptions(id).map((o) => o.url)
            : [...new Set([card, previewOptions(id)[0].url])];
  const asset = await load(key, sources, kind);
  if (!asset) return new Response(null, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  return new Response(asset.bytes, {
    headers: {
      'Content-Type': animated
        ? 'image/gif'
        : kind === 'poster' || kind === 'proof'
          ? 'image/webp'
          : 'image/png',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800',
      'X-Content-Type-Options': 'nosniff',
      'X-Source-Size': String(asset.size),
    },
  });
}
