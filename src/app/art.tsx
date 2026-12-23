'use client';
import Image from 'next/image';
import { useState } from 'react';
import { Icon } from './icons';

export function Art({
  id,
  hero = false,
  custom = false,
  gif = false,
}: {
  id: number;
  hero?: boolean;
  custom?: boolean;
  gif?: boolean;
}) {
  const [attempt, setAttempt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const num = String(id).padStart(4, '0');
  const local = '/media/' + num + '/';
  const native = hero ? !custom || attempt > 0 : attempt > 0;
  const remote = '/art/' + (hero ? 'poster-' : 'card-') + id;
  const src =
    attempt > (hero && !custom ? 0 : 1) ? null : hero && !native ? local + 'poster.png' : remote;
  return (
    <>
      {src ? (
        <Image
          key={attempt}
          src={src}
          alt=""
          width={hero ? 1280 : 475}
          height={hero ? 1280 : 475}
          className={'art' + (playing ? ' concealed' : '')}
          sizes={hero ? '(max-width: 700px) 96vw, 640px' : '(max-width: 600px) 38vw, 186px'}
          quality={hero ? 92 : 82}
          unoptimized={native}
          loading={hero ? 'eager' : 'lazy'}
          fetchPriority={hero ? 'high' : 'auto'}
          onError={() => setAttempt(attempt + 1)}
          onLoad={(e) => {
            if (hero && native) {
              const img = e.currentTarget;
              img.style.maxWidth = img.style.maxHeight =
                Math.min(640, Math.min(img.naturalWidth, img.naturalHeight) / 2) + 'px';
            }
          }}
        />
      ) : (
        <span className="noArt">
          <Icon name="ball" size={58} />
          Artwork unavailable
        </span>
      )}
      {playing && (
        <img
          alt=""
          className="art animation"
          src={local + 'idle.gif'}
          onError={() => {
            setFailed(true);
            setPlaying(false);
          }}
        />
      )}
      {gif && (
        <button
          type="button"
          className="button playback"
          onClick={() => {
            setPlaying(!playing);
            setFailed(false);
          }}
          aria-pressed={playing}
        >
          <Icon name={playing ? 'pause' : 'play'} />
          {playing ? 'Stop' : failed ? 'Retry GIF' : 'Play GIF'}
        </button>
      )}
    </>
  );
}
