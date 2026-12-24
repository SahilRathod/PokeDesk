'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { Icon } from './icons';

export function Art({
  id,
  hero = false,
  shiny = false,
  custom = false,
  gif = false,
  name = '',
  sprite,
}: {
  id: number;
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
  const [dark, setDark] = useState(false);
  const [zoom, setZoom] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const num = String(id).padStart(4, '0');
  const local = '/media/' + num + '/';
  const native = hero ? !custom || attempt > 0 : attempt > 0;
  const remote = '/art/' + (hero ? 'poster-' : shiny ? 'shiny-' : 'card-') + id;
  const src =
    attempt > (hero && !custom ? 0 : 1) ? null : hero && !native ? local + 'poster.png' : remote;
  const active = player === 'loading' || player === 'playing';
  useEffect(() => {
    if (!active) return;
    const stage = dialog.current?.closest('.stage');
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
          unoptimized={native}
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
          className={'art animation' + (player === 'loading' ? ' concealed' : '')}
          src={local + 'idle.gif'}
          onLoad={() => setPlayer('playing')}
          onError={() => setPlayer('error')}
        />
      )}
      {gif && (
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
              setZoom(false);
              dialog.current?.showModal();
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
          <dialog
            className={'viewer' + (dark ? ' night' : '')}
            ref={dialog}
            aria-label={name + ' artwork'}
            onClose={() => setOpen(false)}
          >
            {open && (
              <>
                <div className="viewerHead">
                  <span className="label">Nº {num}</span>
                  <strong>{name}</strong>
                  <button
                    className="round"
                    aria-label="Close artwork"
                    onClick={() => dialog.current?.close()}
                  >
                    <Icon name="cross" />
                  </button>
                </div>
                <div className={'viewerCanvas' + (zoom ? ' fullPixels' : '')} key={String(zoom)}>
                  <img
                    alt={name}
                    src={src}
                    width={size[0]}
                    height={size[1]}
                    onLoad={(e) => {
                      const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
                      if (w !== size[0] || h !== size[1]) setSize([w, h]);
                    }}
                  />
                </div>
                <div className="viewerActions">
                  <span>{size.join(' × ')} px</span>
                  <button onClick={() => setZoom(!zoom)} aria-pressed={zoom}>
                    {zoom ? 'Fit' : 'Actual size'}
                  </button>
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
              </>
            )}
          </dialog>
        </>
      )}
    </>
  );
}
