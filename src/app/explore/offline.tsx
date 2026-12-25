'use client';
import { useState, useEffect } from 'react';
import { Icon } from '../icons';

const shell = 'pokedesk-guide-v1';
const pictures = 'pokedesk-prints-v1';
export const preview = process.env.NEXT_PUBLIC_EXPLORER_PREVIEW === '1';
const path = preview ? '/' : '/explore';

async function install() {
  // Use a fresh, static document, never the current personalized DOM or an RSC response.
  const response = await fetch(path, { cache: 'no-store', redirect: 'error' });
  if (!response.ok) throw Error();
  const doc = new DOMParser().parseFromString(await response.clone().text(), 'text/html');
  if (!doc.querySelector('[data-explorer]')) throw Error();
  const urls = new Set(['/fonts/anton.woff2', '/fonts/archivo.woff2', '/fonts/mochiy.woff2']);
  for (const tag of doc.querySelectorAll('script[src],link[rel=stylesheet],link[as=script]')) {
    const url = new URL(tag.getAttribute('src') || tag.getAttribute('href') || '', location.origin);
    if (url.origin === location.origin && url.pathname.startsWith('/_next/static/'))
      urls.add(url.href);
  }
  const other = await navigator.serviceWorker.getRegistration();
  if (other?.active && other.active.scriptURL !== location.origin + '/explorer-sw.js')
    throw Error();
  const registration = await navigator.serviceWorker.register('/explorer-sw.js', {
    updateViaCache: 'none',
  });
  await navigator.serviceWorker.ready;
  if (!registration.active) throw Error();
  const cache = await caches.open(shell);
  await cache.addAll([...urls].map((url) => new Request(url, { redirect: 'error' })));
  await cache.put(path, response);
  for (const request of await cache.keys()) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/_next/static/') && !urls.has(url.href))
      await cache.delete(request);
  }
  // Warm only the current illustrations. Failures never block the text guide.
  for (const image of document.querySelectorAll<HTMLImageElement>('[data-explorer] img')) {
    if (image.complete && image.naturalWidth && new URL(image.src).origin === location.origin)
      void fetch(image.src).catch(() => {});
  }
}
export function Offline({ online }: { online: boolean }) {
  const [status, set] = useState<'checking' | 'ready' | 'empty' | 'disabled' | 'busy'>('checking');
  const [message, report] = useState('');
  useEffect(() => {
    if (
      process.env.NODE_ENV !== 'production' ||
      !('serviceWorker' in navigator) ||
      !('caches' in window)
    )
      return set('disabled');
    Promise.all([
      caches.match(path, { cacheName: shell }),
      navigator.serviceWorker.getRegistration(),
    ])
      .then(([r, reg]) =>
        set(
          r && reg?.active?.scriptURL === location.origin + '/explorer-sw.js' ? 'ready' : 'empty',
        ),
      )
      .catch(() => set('disabled'));
  }, []);
  async function change(remove: boolean) {
    const previous = status;
    set('busy');
    report('');
    try {
      if (remove) {
        const registration = await navigator.serviceWorker.getRegistration();
        if (registration?.active?.scriptURL === location.origin + '/explorer-sw.js')
          await registration.unregister();
        await caches.delete(shell);
        await caches.delete(pictures);
        set('empty');
        report('Removed the offline copy. Your progress is unchanged.');
      } else {
        await install();
        set('ready');
        report('Saved. Reopen this page on this device without a connection.');
      }
    } catch {
      set(previous);
      report('Could not update the copy. Check your connection and browser storage, then retry.');
    }
  }
  return (
    <details className="travel">
      <summary>
        <Icon name="book" size={17} />
        {status === 'ready' ? 'Saved offline' : 'Offline access'}
      </summary>
      <div>
        <p>
          Keep all 1,025 entries, evolution paths and filters on this device. Recent illustrations
          are kept when space allows. Full profiles and account sync need a connection.
        </p>
        {status === 'disabled' ? (
          <p>
            Offline saving requires a supported browser on HTTPS or localhost in production mode.
          </p>
        ) : (
          <div className="actions">
            <button
              className="button"
              disabled={!online || status === 'checking' || status === 'busy'}
              onClick={() => change(false)}
            >
              {status === 'busy'
                ? 'Updating…'
                : status === 'ready'
                  ? 'Refresh copy'
                  : 'Save offline'}
            </button>
            {status === 'ready' && (
              <button className="textlink" onClick={() => change(true)}>
                Remove copy
              </button>
            )}
          </div>
        )}
        <span role="status">{message}</span>
      </div>
    </details>
  );
}
