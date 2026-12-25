'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { dex, search, number, validIds, type Species } from '@/domain/dex';
import { Icon } from './icons';
import { Art } from './art';
import { useDesk, type Selection } from './desk';
import { startNavigationLoader } from './loader';
export default function Picker({ options, close }: { options: Selection; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const router = useRouter();
  const { favorites, recent } = useDesk();
  const list = query.trim()
    ? search(query)
    : validIds([
        ...recent,
        ...favorites,
        6,
        25,
        94,
        9,
        384,
        ...dex.slice(0, 28).map((s) => s.id),
      ]).map((id) => dex[id - 1]);
  const matches = list.filter((s) => !options.omit?.includes(s.id)).slice(0, 24);
  function choose(s: Species) {
    close();
    if (options.onPick) options.onPick(s);
    else {
      if (window.location.pathname !== '/pokemon/' + s.slug) startNavigationLoader();
      router.push('/pokemon/' + s.slug);
    }
  }
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    el.querySelector('input')?.focus();
    return () => el.close();
  }, []);
  return (
    <dialog
      className="picker"
      ref={ref}
      aria-label={options.title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div>
        <div className="row">
          <h2>{options.title}</h2>
          <button className="round" aria-label="Close" onClick={close}>
            <Icon name="cross" />
          </button>
        </div>
        <form
          className="lookup"
          onSubmit={(e) => {
            e.preventDefault();
            if (matches[0]) choose(matches[0]);
          }}
        >
          <Icon name="search" />
          <input
            aria-label="Search by name or number"
            placeholder="Name or National number"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>
        <div className="choices" key={query}>
          {matches.map((s) => (
            <button key={s.id} onClick={() => choose(s)}>
              <Art id={s.id} />
              <span className="label">#{number(s.id)}</span>
              {s.name}
              <Icon name="right" />
            </button>
          ))}
          {matches.length === 0 && <p>No available Pokémon match that search.</p>}
        </div>
        {!options.onPick && (
          <Link
            className="textlink"
            href={'/pokedex?q=' + encodeURIComponent(query)}
            onClick={close}
          >
            View all results <Icon name="right" />
          </Link>
        )}
      </div>
    </dialog>
  );
}
