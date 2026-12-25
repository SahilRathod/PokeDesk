'use client';
import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from './icons';

export function Art({
  id,
  original = false,
  print = false,
  hero = false,
  shiny = false,
  custom = false,
  gif = false,
  name = '',
  sprite,
}: {
  id: number;
  original?: boolean;
  print?: boolean;
  hero?: boolean;
  shiny?: boolean;
  custom?: boolean;
  gif?: boolean;
  name?: string;
  sprite?: number[];
}) {
  const [attempt, setAttempt] = useState(0);
  const [player, setPlayer] = useState<'still' | 'loading' | 'playing' | 'error'>('still');
  const [size, setSize] = useState<number[]>([]);
  const [open, setOpen] = useState(false);
  const mainImage = useRef<HTMLImageElement>(null);
  const num = String(id).padStart(4, '0');
  const local = '/media/' + num + '/';
  const native = hero ? !custom || attempt > 0 : attempt > 0;
  const remote = '/art/' + (hero ? 'poster-' : shiny ? 'shiny-' : 'card-') + id;
  const src =
    print && attempt === 0
      ? '/art/poster-' + id
      : attempt > (hero && !custom ? 0 : 1)
        ? null
        : hero && !native
          ? local + 'poster.png'
          : remote;
  const active = player === 'loading' || player === 'playing';
  const hasRemoteGif = hero && !gif && Boolean(sprite?.length);
  const canPlayGif = gif || hasRemoteGif;
  const gifSrc = gif ? local + 'idle.gif' : '/art/gif-' + id;
  useEffect(() => {
    if (!active) return;
    const stage = mainImage.current?.closest('.stage');
    const stop = () => {
      if (document.hidden) setPlayer('still');
    };
    const observer = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) setPlayer('still');
    });
    if (stage) observer.observe(stage);
    document.addEventListener('visibilitychange', stop);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', stop);
    };
  }, [active]);
  return (
    <>
      {hero && src && !size.length && (
        <span className="artPlaceholder" aria-hidden="true">
          <Icon name="ball" size={74} />
        </span>
      )}
      {src ? (
        <Image
          ref={mainImage}
          key={attempt}
          src={src}
          alt={name}
          width={hero ? 1280 : 475}
          height={hero ? 1280 : 475}
          className={'art' + (player === 'playing' ? ' concealed' : '')}
          sizes={
            hero
              ? '(max-width: 700px) 96vw, 640px'
              : name
                ? '(max-width: 600px) 43vw, 232px'
                : '(max-width: 600px) 38vw, 186px'
          }
          quality={hero ? 92 : 82}
          unoptimized={native || print}
          loading={hero ? 'eager' : 'lazy'}
          fetchPriority={hero ? 'high' : 'auto'}
          onError={() => {
            setAttempt(attempt + 1);
            setSize([]);
          }}
          onLoad={(e) => {
            if (!hero) return;
            const img = e.currentTarget;
            const w = native ? img.naturalWidth : 1280,
              h = native ? img.naturalHeight : 1280;
            if (native)
              img.style.maxWidth = img.style.maxHeight = Math.min(640, Math.min(w, h) / 2) + 'px';
            setSize([w, h]);
          }}
        />
      ) : (
        <span className="noArt">
          <Icon name="ball" size={58} />
          Artwork unavailable
        </span>
      )}
      {active && (
        <img
          alt={name}
          className={
            'art animation' +
            (hasRemoteGif ? ' spriteGif' : '') +
            (player === 'loading' ? ' concealed' : '')
          }
          src={gifSrc}
          onLoad={() => setPlayer('playing')}
          onError={() => setPlayer('error')}
        />
      )}
      {canPlayGif && (
        <button
          type="button"
          className="button playback"
          onClick={() => setPlayer(active ? 'still' : 'loading')}
          aria-pressed={active}
        >
          <Icon name={active ? 'pause' : 'play'} />
          {player === 'loading'
            ? 'Cancel GIF'
            : active
              ? 'Stop'
              : player === 'error'
                ? 'Retry GIF'
                : 'Play GIF'}
        </button>
      )}
      {hero && src && size.length > 0 && (
        <>
          <button
            type="button"
            className="expandArt"
            aria-label="View artwork"
            title="View artwork"
            onClick={() => {
              setPlayer('still');
              setOpen(true);
            }}
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5" />
            </svg>
          </button>
          {open && (
            <Viewer
              name={name}
              id={id}
              sprite={sprite}
              src={original && native ? '/art/full-' + id : src}
              fallback={src}
              close={() => setOpen(false)}
            />
          )}
        </>
      )}
    </>
  );
}

export function Viewer({
  name,
  id,
  src,
  fallback,
  close,
  sprite,
  sidebar,
  turn,
  ink,
}: {
  name: string;
  id: number;
  src: string;
  fallback?: string;
  close: () => void;
  sprite?: number[];
  sidebar?: ReactNode;
  turn?: (direction: number) => void;
  ink?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const [dark, setDark] = useState(false);
  const [item, changeItem] = useState(id);
  const [zoom, setZoom] = useState(false);
  const [showGif, setShowGif] = useState(false);
  const [size, setSize] = useState<number[]>([]);
  const [failed, setFailed] = useState(0);
  if (item !== id) {
    changeItem(id);
    setZoom(false);
    setShowGif(false);
    setSize([]);
    setFailed(0);
  }
  const activeSrc = showGif && sprite?.length ? '/art/gif-' + id : src;
  const asset =
    failed === 0 ? activeSrc : failed === 1 && fallback !== activeSrc ? fallback : undefined;
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      className={'viewer' + (dark ? ' night' : '') + (sidebar ? ' exhibition' : '')}
      data-type={ink}
      onKeyDown={(e) => {
        if (!turn || zoom || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          turn(e.key === 'ArrowRight' ? 1 : -1);
        }
      }}
      ref={dialog}
      aria-label={name + ' artwork'}
      onClose={(e) => {
        if (!e.currentTarget.open) close();
      }}
    >
      <div className="viewerHead">
        <span className="label">Nº {String(id).padStart(4, '0')}</span>
        <strong aria-live="polite">{name}</strong>
        <button
          className="round"
          aria-label="Close artwork"
          onClick={() => dialog.current?.close()}
        >
          <Icon name="cross" />
        </button>
      </div>
      <div
        key={id}
        className={'viewerCanvas' + (zoom ? ' fullPixels' : '')}
        onTouchStart={(e) => {
          const t = e.touches[0];
          swipe.current =
            turn && !zoom && e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
        }}
        onTouchCancel={() => {
          swipe.current = null;
        }}
        onTouchEnd={(e) => {
          const start = swipe.current;
          swipe.current = null;
          if (!start || !turn || zoom || e.touches.length || !e.changedTouches.length) return;
          const end = e.changedTouches[0];
          const dx = end.clientX - start.x;
          if (Math.abs(dx) > 55 && Math.abs(dx) > 1.8 * Math.abs(end.clientY - start.y))
            turn(dx < 0 ? 1 : -1);
        }}
      >
        {sidebar && !zoom && (
          <span className="editionNumber" aria-hidden="true">
            {String(id).padStart(3, '0')}
          </span>
        )}
        {asset ? (
          <img
            alt={name}
            src={asset}
            className={showGif && !zoom ? 'viewerGif' : undefined}
            onError={() => {
              setSize([]);
              setFailed((n) => n + 1);
            }}
            onLoad={(e) => {
              const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
              if (sidebar && !showGif && Math.min(w, h) < 1280) {
                setFailed(2);
                return;
              }
              setSize([w, h]);
            }}
          />
        ) : (
          <p role="alert">
            Original artwork is unavailable.{' '}
            <button className="button outline" onClick={() => setFailed(0)}>
              Retry
            </button>
          </p>
        )}
      </div>
      {sidebar}
      <div className="viewerActions">
        <span aria-live="polite">
          {!asset
            ? 'Unavailable'
            : size.length
              ? size.join(' × ') + ' px' + (failed ? ' · preview' : '')
              : 'Loading artwork…'}
        </span>
        <button
          disabled={!size.length}
          onClick={() => {
            const canvas = dialog.current?.querySelector('.viewerCanvas');
            setZoom(!zoom);
            if (canvas && !zoom)
              requestAnimationFrame(() =>
                canvas.scrollTo(
                  (canvas.scrollWidth - canvas.clientWidth) / 2,
                  (canvas.scrollHeight - canvas.clientHeight) / 2,
                ),
              );
          }}
          aria-pressed={zoom}
        >
          {zoom ? 'Fit' : 'Actual size'}
        </button>
        {sprite && (
          <button
            type="button"
            onClick={() => {
              setShowGif(!showGif);
              setZoom(false);
              setSize([]);
              setFailed(0);
            }}
            aria-pressed={showGif}
          >
            {showGif ? 'Show still' : 'Play GIF'}
          </button>
        )}
        <button onClick={() => setDark(!dark)} aria-pressed={dark}>
          {dark ? 'Light background' : 'Dark background'}
        </button>
        {sprite && (
          <a
            href={
              'https://github.com/PokeAPI/sprites/blob/master/sprites/pokemon/other/showdown/' +
              id +
              '.gif'
            }
            target="_blank"
            rel="noopener noreferrer"
          >
            View GIF source · {sprite.join(' × ')} ↗
          </a>
        )}
      </div>
    </dialog>
  );
}
