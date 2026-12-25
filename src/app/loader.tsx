'use client';
import { Suspense, useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

type Phase = 'idle' | 'loading' | 'stopping' | 'splitting';

const MIN_SPIN_MS = 450;
const SETTLE_MS = 260;
const HOLD_MS = 90;
const SPLIT_MS = 560;
const NAV_SAFETY_MS = 6000;
const LOAD_SAFETY_MS = 4000;
const STATIC_EXT = /\.(?:png|jpe?g|webp|gif|svg|avif|ico|woff2?|css|m?js|map)$/i;

const listeners = new Set<(count: number) => void>();
let activeCount = 0;
let navDone: (() => void) | null = null;
let navTimer = 0;

function notify() {
  for (const fn of listeners) fn(activeCount);
}

export function startApiLoader() {
  activeCount += 1;
  notify();
  let ended = false;
  return () => {
    if (ended) return;
    ended = true;
    activeCount = Math.max(0, activeCount - 1);
    notify();
  };
}

export function startNavigationLoader() {
  if (typeof window === 'undefined') return;
  window.clearTimeout(navTimer);
  if (!navDone) navDone = startApiLoader();
  navTimer = window.setTimeout(finishNavigationLoader, NAV_SAFETY_MS);
}

export function finishNavigationLoader() {
  if (typeof window !== 'undefined') window.clearTimeout(navTimer);
  navTimer = 0;
  if (navDone) {
    const done = navDone;
    navDone = null;
    done();
  }
}

function getHeaders(input: RequestInfo | URL, init?: RequestInit): Headers {
  const headers = new Headers(input instanceof Request ? input.headers : undefined);
  if (init?.headers) {
    new Headers(init.headers).forEach((value, key) => headers.set(key, value));
  }
  return headers;
}

function shouldTrackFetch(input: RequestInfo | URL, init?: RequestInit): boolean {
  const raw =
    input instanceof Request ? input.url : input instanceof URL ? input.href : String(input);
  let url: URL;
  try {
    url = new URL(raw, window.location.href);
  } catch {
    return false;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;

  const headers = getHeaders(input, init);
  if (headers.has('x-pokedesk-silent')) return false;

  const sameOrigin = url.origin === window.location.origin;
  if (sameOrigin && url.pathname.startsWith('/api/')) return true;

  if (
    headers.has('next-router-prefetch') ||
    headers.has('next-router-segment-prefetch') ||
    headers.get('purpose') === 'prefetch'
  ) {
    return false;
  }

  if (sameOrigin) {
    if (
      url.pathname.startsWith('/_next/') ||
      url.pathname.startsWith('/fonts/') ||
      url.pathname.startsWith('/art/') ||
      url.pathname.startsWith('/media/') ||
      url.pathname === '/explorer-sw.js'
    ) {
      return false;
    }
    const method = (init?.method ?? (input instanceof Request ? input.method : 'GET')).toUpperCase();
    if (method !== 'GET' && method !== 'HEAD') return true;
    if (url.searchParams.has('_rsc') || headers.get('rsc') === '1') return false;
  }

  return !STATIC_EXT.test(url.pathname);
}

function currentAngleDeg(el: HTMLElement | null): number {
  if (!el) return 0;
  const transform = getComputedStyle(el).transform;
  if (!transform || transform === 'none') return 0;
  const match = transform.match(/^matrix\(([^)]+)\)$/);
  if (!match) return 0;
  const [a, b] = match[1].split(',').map(Number);
  const raw = (Math.atan2(b, a) * 180) / Math.PI;
  return (raw + 360) % 360;
}

function RouteDoneListener() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const key = pathname + '?' + searchParams.toString();
  const lastKeyRef = useRef(key);

  useEffect(() => {
    if (lastKeyRef.current !== key) {
      lastKeyRef.current = key;
      finishNavigationLoader();
    }
  }, [key]);

  return null;
}

function PokeballArtwork({ half }: { half?: 'top' | 'bottom' }) {
  const clipStyle =
    half === 'top'
      ? { clipPath: 'inset(0 0 50% 0)' }
      : half === 'bottom'
        ? { clipPath: 'inset(50% 0 0 0)' }
        : undefined;
  return (
    <svg
      className={`pdBallSvg${half ? ' pdBallSvg--' + half : ''}`}
      style={clipStyle}
      viewBox="0 0 40 40"
      width="112"
      height="112"
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="20" fill="#e42b19" />
      <g fill="#fff4dc">
        <path d="M4 18a16.1 16.1 0 0 1 32 0H27a7.3 7.3 0 0 0-14 0zm0 4a16.1 16.1 0 0 0 32 0H27a7.3 7.3 0 0 1-14 0z" />
        <circle cx="20" cy="20" r="4" />
      </g>
    </svg>
  );
}

export function ApiLoader() {
  const [phase, setPhase] = useState<Phase>('loading');
  const [angles, setAngles] = useState<{ from: number; to: number }>({ from: 0, to: 0 });
  const phaseRef = useRef<Phase>('loading');
  const startedAtRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  const ballRef = useRef<HTMLDivElement>(null);

  phaseRef.current = phase;

  function clearTimers() {
    for (const t of timersRef.current) window.clearTimeout(t);
    timersRef.current = [];
  }

  useEffect(() => {
    startedAtRef.current = performance.now();
    const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function handleCount(count: number) {
      if (count > 0) {
        clearTimers();
        if (phaseRef.current !== 'loading') {
          startedAtRef.current = performance.now();
          setPhase('loading');
        }
        return;
      }

      if (phaseRef.current !== 'loading') return;

      const elapsed = performance.now() - startedAtRef.current;
      const waitMs = Math.max(0, MIN_SPIN_MS - elapsed);

      const startFinish = () => {
        if (activeCount > 0) return;
        if (reduced()) {
          setPhase('splitting');
          timersRef.current.push(
            window.setTimeout(() => {
              if (activeCount === 0) setPhase('idle');
            }, 180),
          );
          return;
        }
        const deg = currentAngleDeg(ballRef.current);
        setAngles({ from: deg, to: deg > 180 ? 360 : 0 });
        setPhase('stopping');
        timersRef.current.push(
          window.setTimeout(() => {
            if (activeCount > 0) return;
            setPhase('splitting');
            timersRef.current.push(
              window.setTimeout(() => {
                if (activeCount === 0) setPhase('idle');
              }, SPLIT_MS + 30),
            );
          }, SETTLE_MS + HOLD_MS),
        );
      };

      if (waitMs > 0) {
        timersRef.current.push(window.setTimeout(startFinish, waitMs));
      } else {
        startFinish();
      }
    }

    listeners.add(handleCount);

    // Hold loader through initial screen load, then stop & split cleanly.
    const releaseInitial = startApiLoader();
    let rafId = 0;
    const finishInitial = () => {
      window.clearTimeout(initialSafetyTimer);
      rafId = window.requestAnimationFrame(() => releaseInitial());
    };
    const initialSafetyTimer = window.setTimeout(releaseInitial, LOAD_SAFETY_MS);
    if (document.readyState === 'complete') {
      finishInitial();
    } else {
      window.addEventListener('load', finishInitial, { once: true });
    }

    // Intercept API and non-prefetch fetch calls.
    const originalFetch = window.fetch;
    const wrappedFetch: typeof window.fetch = async (input, init) => {
      if (!shouldTrackFetch(input, init)) {
        return originalFetch(input, init);
      }
      const done = startApiLoader();
      try {
        return await originalFetch(input, init);
      } finally {
        done();
      }
    };
    window.fetch = wrappedFetch;

    // Trigger loader on internal link clicks and GET form submissions.
    const onDocClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const target = e.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest('a[href]');
      if (!anchor || anchor.hasAttribute('download') || anchor.hasAttribute('data-no-loader')) {
        return;
      }
      const targetAttr = anchor.getAttribute('target');
      if (targetAttr && targetAttr !== '_self') return;
      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
        return;
      }
      let nextUrl: URL;
      try {
        nextUrl = new URL(href, window.location.href);
      } catch {
        return;
      }
      if (nextUrl.origin !== window.location.origin) return;
      if (
        nextUrl.pathname === window.location.pathname &&
        nextUrl.search === window.location.search
      ) {
        return;
      }
      startNavigationLoader();
    };

    const onDocSubmit = (e: SubmitEvent) => {
      if (e.defaultPrevented) return;
      const form = e.target;
      if (!(form instanceof HTMLFormElement)) return;
      if (form.target && form.target !== '_self') return;
      if (form.method && form.method.toLowerCase() !== 'get') return;
      const actionAttr = form.getAttribute('action') || window.location.pathname;
      let dest: URL;
      try {
        dest = new URL(actionAttr, window.location.href);
      } catch {
        return;
      }
      if (dest.origin !== window.location.origin) return;
      const params = new URLSearchParams();
      for (const [k, v] of new FormData(form)) {
        if (typeof v === 'string') params.append(k, v);
      }
      const nextSearch = params.toString();
      const nextFull = dest.pathname + (nextSearch ? '?' + nextSearch : '');
      const curFull = window.location.pathname + window.location.search;
      if (nextFull === curFull) return;
      startNavigationLoader();
    };

    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) finishNavigationLoader();
    };

    document.addEventListener('click', onDocClick);
    document.addEventListener('submit', onDocSubmit);
    window.addEventListener('pageshow', onPageShow);

    return () => {
      listeners.delete(handleCount);
      clearTimers();
      window.clearTimeout(initialSafetyTimer);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('load', finishInitial);
      releaseInitial();
      finishNavigationLoader();
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('submit', onDocSubmit);
      window.removeEventListener('pageshow', onPageShow);
      if (window.fetch === wrappedFetch) {
        window.fetch = originalFetch;
      }
    };
  }, []);

  return (
    <>
      <Suspense fallback={null}>
        <RouteDoneListener />
      </Suspense>
      <noscript>
        <style>{'.pdLoader{display:none!important}'}</style>
      </noscript>
      {phase !== 'idle' && (
        <div
          className={`pdLoader pdLoader--${phase}`}
          role="status"
          aria-live="polite"
          aria-label="Loading"
        >
          <div className="pdLoaderHalf pdLoaderHalf--top" aria-hidden="true">
            {phase === 'splitting' && (
              <div className="pdLoaderBallHalf pdLoaderBallHalf--top">
                <PokeballArtwork half="top" />
              </div>
            )}
          </div>
          <div className="pdLoaderHalf pdLoaderHalf--bottom" aria-hidden="true">
            {phase === 'splitting' && (
              <div className="pdLoaderBallHalf pdLoaderBallHalf--bottom">
                <PokeballArtwork half="bottom" />
              </div>
            )}
          </div>
          {(phase === 'loading' || phase === 'stopping') && (
            <div
              ref={ballRef}
              className={`pdLoaderBall pdLoaderBall--${phase}`}
              style={
                phase === 'stopping'
                  ? ({
                      '--ball-from': `${angles.from}deg`,
                      '--ball-to': `${angles.to}deg`,
                    } as React.CSSProperties)
                  : undefined
              }
              aria-hidden="true"
            >
              <PokeballArtwork />
            </div>
          )}
          <span className="pdLoaderSr">Loading…</span>
        </div>
      )}
    </>
  );
}
