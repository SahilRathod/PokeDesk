'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { evolutionMethods } from '@/domain/field';
import { Art } from './art';
import { Icon } from './icons';

const anchors = [
  ['profile', 'Overview'],
  ['stats', 'Stats'],
  ['colors', 'Colors'],
  ['field', 'Guide'],
  ['evolutions', 'Evolution'],
];
export function Chapters() {
  const [active, setActive] = useState('profile');
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const sections = anchors.map(([id]) => document.getElementById(id)!);
    const track = () => {
      const index = sections.findLastIndex(
        (el) => el.getBoundingClientRect().top <= Math.max(86, window.innerHeight * 0.24),
      );
      setActive(anchors[Math.max(0, index)][0]);
    };
    track();
    window.addEventListener('scroll', track, { passive: true });
    window.addEventListener('resize', track);
    return () => {
      window.removeEventListener('scroll', track);
      window.removeEventListener('resize', track);
    };
  }, []);
  useEffect(() => {
    const bar = nav.current!;
    const link = bar.querySelector<HTMLElement>('a[aria-current]')!;
    if (
      link.offsetLeft < bar.scrollLeft ||
      link.offsetLeft + link.offsetWidth > bar.scrollLeft + bar.clientWidth
    )
      bar.scrollLeft = link.offsetLeft - (bar.clientWidth - link.offsetWidth) / 2;
  }, [active]);
  return (
    <nav ref={nav} aria-label="Pokémon profile" className="chapters">
      {anchors.map(([id, label], index) => (
        <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}>
          <small>0{index + 1}</small>
          {label}
        </a>
      ))}
    </nav>
  );
}

export function Appearance({
  id,
  name,
  sprite,
}: {
  id: number;
  name: string;
  sprite?: number[];
}) {
  const [split, setSplit] = useState(false);
  const [percent, setPercent] = useState(50);
  const [playGif, setPlayGif] = useState(true);
  const [gifError, setGifError] = useState<{ regular?: boolean; shiny?: boolean }>({});
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPlayGif(false);
    }
  }, []);
  return (
    <section className="block colors" id="colors" aria-labelledby="colorHeading">
      <div className="colorText">
        <span className="label accent">Color study　/　{String(id).padStart(4, '0')}</span>
        <h2 id="colorHeading">Regular &amp; shiny</h2>
        <div className="colorSwitch" role="group" aria-label="Artwork layout">
          <button aria-pressed={!split} onClick={() => setSplit(false)}>
            Side by side
          </button>
          <button aria-pressed={split} onClick={() => setSplit(true)}>
            Split view
          </button>
        </div>
        <p className="hint">
          Shiny artwork by @DevMike123, @JoseBaGra and Pokétwo via{' '}
          <a href="https://github.com/PokeAPI/sprites" className="inlineLink">
            PokéAPI
          </a>
          .
        </p>
      </div>
      <div className={'plates' + (split ? ' split' : '')}>
        <div className="plate">
          <Art id={id} name={'Regular ' + name} />
        </div>
        <div
          className="plate"
          style={split ? { clipPath: 'inset(0 0 0 ' + percent + '%)' } : undefined}
        >
          <Art id={id} name={'Shiny ' + name} shiny />
        </div>
        {split && (
          <div className="wipe">
            <span style={{ left: percent + '%' }} aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4" />
              </svg>
            </span>
            <input
              type="range"
              value={percent}
              aria-label="Regular artwork percentage"
              aria-valuetext={percent + '% regular, ' + (100 - percent) + '% shiny'}
              onChange={(e) => setPercent(+e.target.value)}
            />
          </div>
        )}
        <div className="label">
          <Icon name="ball" size={15} /> Regular
        </div>
        <div className="label">
          <Icon name="star" size={15} /> Shiny
        </div>
      </div>
      {sprite && sprite.length >= 2 && (
        <div className="spriteStudy">
          <div className="row spriteHead">
            <span className="label">
              <Icon name="play" size={13} /> Animated sprites · {sprite[0]} × {sprite[1]} px
            </span>
            <button
              type="button"
              className="button outline spriteToggle"
              aria-pressed={playGif}
              onClick={() => {
                if (!playGif) setGifError({});
                setPlayGif(!playGif);
              }}
            >
              <Icon name={playGif ? 'pause' : 'play'} size={14} />
              {playGif ? 'Pause GIFs' : 'Play GIFs'}
            </button>
          </div>
          {playGif && (
            <div className="spriteGrid">
              <figure className="spriteCard">
                <div className="spriteStage">
                  {gifError.regular ? (
                    <span className="hint">GIF unavailable</span>
                  ) : (
                    <img
                      src={'/art/gif-' + id}
                      alt={'Animated ' + name}
                      loading="lazy"
                      onError={() => setGifError((prev) => ({ ...prev, regular: true }))}
                    />
                  )}
                </div>
                <figcaption className="label">
                  <Icon name="ball" size={14} /> Regular
                </figcaption>
              </figure>
              <figure className="spriteCard">
                <div className="spriteStage">
                  {gifError.shiny ? (
                    <span className="hint">Shiny GIF unavailable</span>
                  ) : (
                    <img
                      src={'/art/shinygif-' + id}
                      alt={'Animated shiny ' + name}
                      loading="lazy"
                      onError={() => setGifError((prev) => ({ ...prev, shiny: true }))}
                    />
                  )}
                </div>
                <figcaption className="label spriteShiny">
                  <Icon name="star" size={14} /> Shiny
                </figcaption>
              </figure>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

type Route = {
  id: number;
  name: string;
  slug: string;
  from: string;
  methods: ReturnType<typeof evolutionMethods>;
};
export function Routes({ choices, current }: { choices: Route[]; current: number }) {
  const [selected, setSelected] = useState(current);
  const [filter, setFilter] = useState('');
  const target = choices.find((c) => c.id === selected) ?? choices[0];
  const methods = target.methods.filter((m) =>
    [m.game, m.action, ...m.details].join(' ').toLowerCase().includes(filter.trim().toLowerCase()),
  );
  return (
    <div className="paths">
      <div className="pathSelector" role="group" aria-label="Evolution requirements">
        {choices.map((c) => (
          <button
            key={c.id}
            aria-pressed={target === c}
            onClick={() => {
              setSelected(c.id);
              setFilter('');
            }}
          >
            {c.name}
          </button>
        ))}
      </div>
      <div className="pathContent" aria-live="polite">
        <div className="row">
          <h3>
            {target.from} <Icon name="right" size={20} /> {target.name}
          </h3>
          <Link className="textlink" href={'/pokemon/' + target.slug}>
            View {target.name} <Icon name="right" />
          </Link>
        </div>
        {target.methods.length > 6 && (
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            aria-label="Filter evolution methods"
            placeholder="Find a form, item or condition"
          />
        )}
        <ul className="pathList">
          {methods.map((m, i) => (
            <li key={i}>
              <strong>{m.action}</strong>
              <span>{m.details.join(' · ')}</span>
              {m.slug && (
                <Link className="inlineLink" prefetch={false} href={'/guide/games/' + m.slug}>
                  {m.game}
                </Link>
              )}
            </li>
          ))}
        </ul>
        {!methods.length && <p>No matching method.</p>}
      </div>
      <p className="hint">
        Each row is a separate route. The listed games are references. Other versions may share the
        same requirements.
      </p>
    </div>
  );
}
