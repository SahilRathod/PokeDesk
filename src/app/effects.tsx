'use client';
import { useEffect, useRef, useState } from 'react';
import { Atmosphere } from './atmosphere';
import { Icon } from './icons';

const motionKey = 'pokedesk.motion.v1';

export function Effects({ type }: { type: string }) {
  const button = useRef<HTMLButtonElement>(null);
  const [ready, setReady] = useState(false);
  const [motion, setMotion] = useState(false);
  const [visible, setVisible] = useState(false);
  const [foreground, setForeground] = useState(false);
  useEffect(() => {
    const stage = button.current!.parentElement!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const check = () => {
      const saveData = (navigator as Navigator & { connection?: { saveData: boolean } }).connection
        ?.saveData;
      let paused = false;
      try {
        paused = localStorage.getItem(motionKey) === 'off';
      } catch {}
      setMotion(!reduce.matches && !saveData && !paused);
    };
    const changes = () => setForeground(!document.hidden);
    check();
    changes();
    setReady(true);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(stage);
    document.addEventListener('visibilitychange', changes);
    reduce.addEventListener('change', check);
    const go = (next: boolean) =>
      stage.querySelector<HTMLAnchorElement>(next ? '.next' : '.prev')?.click();
    const arrows = (e: KeyboardEvent) => {
      if (
        e.defaultPrevented ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.repeat ||
        !['ArrowLeft', 'ArrowRight'].includes(e.key) ||
        (e.target as Element)?.closest('input,textarea,select,[contenteditable],dialog') ||
        document.querySelector('dialog[open],header .open') ||
        stage.getBoundingClientRect().bottom < innerHeight * 0.45
      )
        return;
      e.preventDefault();
      go(e.key === 'ArrowRight');
    };
    let start: Touch | undefined;
    const begin = (e: TouchEvent) => {
      start = undefined;
      if (e.touches.length !== 1 || (e.target as Element)?.closest('a,button,dialog')) return;
      const t = e.touches[0];
      if (t.clientX > 26 && t.clientX < innerWidth - 26) start = t;
    };
    const end = (e: TouchEvent) => {
      if (!start || e.touches.length) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      start = undefined;
      if (Math.abs(dx) > 64 && Math.abs(dx) > 2.2 * Math.abs(dy)) go(dx < 0);
    };
    stage.addEventListener('touchstart', begin, { passive: true });
    stage.addEventListener('touchend', end, { passive: true });
    window.addEventListener('keydown', arrows);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', changes);
      reduce.removeEventListener('change', check);
      stage.removeEventListener('touchstart', begin);
      stage.removeEventListener('touchend', end);
      window.removeEventListener('keydown', arrows);
    };
  }, []);
  const label = motion ? 'Pause background effects' : 'Play background effects';
  return (
    <>
      {motion && visible && foreground && (
        <>
          <Atmosphere type={type} />
          <img
            className="flecks"
            src="/flecks.gif"
            alt=""
            width="1920"
            height="1080"
            fetchPriority="low"
          />
          <img
            className="halo"
            src="/halo.gif"
            alt=""
            width="1440"
            height="1440"
            fetchPriority="low"
          />
        </>
      )}
      <button
        ref={button}
        disabled={!ready}
        className="toggleMotion"
        title={label}
        aria-label={label}
        onClick={() => {
          try {
            localStorage.setItem(motionKey, motion ? 'off' : 'on');
          } catch {}
          setMotion(!motion);
        }}
      >
        <Icon name={motion ? 'pause' : 'play'} size={15} />
      </button>
    </>
  );
}
