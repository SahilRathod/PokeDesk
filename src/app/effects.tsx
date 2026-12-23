'use client';
import { useEffect, useState } from 'react';
import { Icon } from './icons';

export function Effects() {
  const [motion, setMotion] = useState(false);
  useEffect(() => {
    const m = matchMedia('(prefers-reduced-motion: reduce)');
    const check = () =>
      setMotion(
        !m.matches &&
          !(navigator as Navigator & { connection?: { saveData: boolean } }).connection?.saveData,
      );
    check();
    m.addEventListener('change', check);
    return () => m.removeEventListener('change', check);
  }, []);
  const label = motion ? 'Pause background effects' : 'Play background effects';
  return (
    <>
      {motion && (
        <img
          className="flecks"
          src="/flecks.gif"
          alt=""
          width="1920"
          height="1080"
          fetchPriority="low"
        />
      )}
      <button
        onClick={() => setMotion(!motion)}
        className="toggleMotion"
        title={label}
        aria-label={label}
      >
        <Icon name={motion ? 'pause' : 'play'} size={14} />
      </button>
    </>
  );
}
