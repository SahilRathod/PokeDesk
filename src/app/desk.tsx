'use client';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { dex, search, number, validIds, getSpecies, type Species } from '@/domain/dex';
import { Icon, type IconName } from './icons';
import { Art } from './art';
import { blank, decode, encode, progressKey, type Progress } from '@/domain/progress';
import { useFileSync } from './file-sync';

type Lists = { caught: number[]; favorites: number[]; team: number[]; recent: number[] };
type Selection = { title: string; omit?: number[]; onPick?: (s: Species) => void };
type Desk = Lists & {
  progress: Progress;
  restore: (data: Progress) => void;
  sync: ReturnType<typeof useFileSync>;
  ready: boolean;
  persistent: boolean;
  update: (key: keyof Lists, ids: number[]) => void;
  pick: (options: Selection) => void;
  say: (message: string) => void;
};
const keys = {
  caught: 'pokedesk.caught.v1',
  favorites: 'pokedesk.favorites.v2',
  team: 'pokedesk.team.v1',
  recent: 'pokedesk.recent.v1',
};

const Context = createContext<Desk | null>(null);
export function useDesk() {
  return useContext(Context)!;
}

export function DeskProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState(blank);
  const [recent, setRecent] = useState<number[]>([]);
  const sync = useFileSync(progress);
  const lists = {
    caught: progress.caught,
    favorites: progress.favorites,
    team: progress.team,
    recent,
  };
  const [ready, setReady] = useState(false);
  const [persistent, setPersistent] = useState(true);
  const [picker, pick] = useState<Selection | null>(null);
  const [message, say] = useState('');
  const path = usePathname();
  const router = useRouter();
  useEffect(() => {
    const read = (event?: StorageEvent) => {
      if (event && event.key !== null && event.key !== progressKey && event.key !== keys.recent)
        return;
      if (event?.key === keys.recent) {
        setRecent(load('recent', 8));
        return;
      }
      function load(key: keyof Lists, limit?: number) {
        try {
          const existing = localStorage.getItem(keys[key]);
          const old =
            key === 'favorites' && existing === null
              ? localStorage.getItem('pokedesk.favorites.v1')
              : null;
          const ids = validIds(JSON.parse(existing ?? old ?? '[]'), limit);
          if (old !== null)
            try {
              localStorage.setItem(keys[key], JSON.stringify(ids));
            } catch {
              setPersistent(false);
            }
          return ids;
        } catch {
          setPersistent(false);
          return [];
        }
      }
      setRecent(load('recent', 8));
      try {
        const stored = localStorage.getItem(progressKey);
        if (stored !== null) setProgress(decode(stored));
        else {
          let attacks: Progress['attacks'] = {};
          try {
            const old = JSON.parse(localStorage.getItem('pokedesk.attack.v1') ?? '{}');
            attacks = decode(encode({ ...blank, attacks: old })).attacks;
          } catch {
            /* Preserve other lists even if legacy moves are invalid. */
          }
          setProgress({
            caught: load('caught'),
            favorites: load('favorites'),
            team: load('team', 6),
            attacks,
          });
        }
      } catch {
        setPersistent(false);
      }
      setReady(true);
    };
    const keydown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        !document.querySelector('dialog[open]') &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !(e.target as HTMLElement)?.closest('input,textarea,select,[contenteditable=true],dialog')
      ) {
        e.preventDefault();
        pick({ title: 'Search Pokémon' });
      }
    };
    read();
    window.addEventListener('storage', read);
    window.addEventListener('keydown', keydown);
    return () => {
      window.removeEventListener('storage', read);
      window.removeEventListener('keydown', keydown);
    };
  }, []);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => say(''), 2300);
    return () => clearTimeout(timer);
  }, [message]);
  function restore(data: Progress) {
    setProgress(data);
    try {
      localStorage.setItem(progressKey, encode(data));
      setPersistent(true);
    } catch {
      setPersistent(false);
    }
  }
  function update(key: keyof Lists, values: number[]) {
    const ids = validIds(values, key === 'team' ? 6 : key === 'recent' ? 8 : undefined);
    if (key !== 'recent') return restore({ ...progress, [key]: ids });
    setRecent(ids);
    try {
      localStorage.setItem(keys.recent, JSON.stringify(ids));
    } catch {
      setPersistent(false);
    }
  }
  useEffect(() => {
    if (!ready) return;
    const selected = getSpecies(path.split('/')[2] ?? '');
    if (path.startsWith('/pokemon/') && selected && lists.recent[0] !== selected.id)
      update('recent', [selected.id, ...lists.recent]);
    if (path !== '/') return;
    function migrate() {
      const s = getSpecies(window.location.hash.slice(1));
      if (s) router.replace('/pokemon/' + s.slug);
    }
    migrate();
    window.addEventListener('hashchange', migrate);
    return () => window.removeEventListener('hashchange', migrate);
  }, [path, ready, router]);
  return (
    <Context.Provider
      value={{ ...lists, sync, progress, restore, ready, persistent, update, pick, say }}
    >
      {sync.issue && (
        <div role="alert" className="syncWarning">
          <Link href="/guide/collection">{sync.issue}</Link>
        </div>
      )}
      {children}
      {picker && <Picker options={picker} close={() => pick(null)} />}
      <div className="toast" role="status">
        {message ? message + (persistent ? '' : ' · This session only') : ''}
      </div>
    </Context.Provider>
  );
}

function Picker({ options, close }: { options: Selection; close: () => void }) {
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
    else router.push('/pokemon/' + s.slug);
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

const links: [string, string, IconName][] = [
  ['/pokedex', 'Pokédex', 'grid'],
  ['/guide', 'Field guide', 'book'],
  ['/compare', 'Compare', 'compare'],
  ['/team', 'My team', 'team'],
  ['/me/favorites', 'Favorites', 'heart'],
];
function ThemeSwitch() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.dataset.theme === 'dark');
  }, []);
  return (
    <button
      className="themeSwitch"
      title={dark ? 'Use light theme' : 'Use dark theme'}
      aria-label="Dark theme"
      aria-pressed={dark}
      onClick={() => {
        const next = dark ? 'light' : 'dark';
        document.documentElement.dataset.theme = next;
        setDark(!dark);
        try {
          localStorage.setItem('pokedesk.theme.v1', next);
        } catch {}
      }}
    >
      <svg
        viewBox="0 0 24 24"
        width="21"
        height="21"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {dark ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
          </>
        ) : (
          <path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z" />
        )}
      </svg>
    </button>
  );
}
export function Header() {
  const path = usePathname();
  const { pick } = useDesk();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const poster = path === '/' || /^\/pokemon\/[^/]+$/.test(path);
  useEffect(() => setOpen(false), [path]);
  return (
    <header
      className={poster ? 'overlay' : ''}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false);
      }}
    >
      <Link className="brand" aria-label="PokeDesk home" href="/" onClick={() => setOpen(false)}>
        <Icon name="ball" size={35} />
        PokeDesk
      </Link>
      <nav className={open ? 'open' : ''} aria-label="Main" id="primary">
        {links.map(([url, label, icon]) => (
          <Link
            key={url}
            href={url}
            aria-current={
              path === url || (url === '/guide' && path.startsWith('/guide/')) ? 'page' : undefined
            }
            onClick={() => setOpen(false)}
          >
            <Icon name={icon} size={18} />
            {label}
          </Link>
        ))}
      </nav>
      <div className="utilities">
        <ThemeSwitch />
        <button
          className="random"
          title="Random Pokémon"
          aria-label="Random Pokémon"
          onClick={() => {
            setOpen(false);
            const current = getSpecies(path.split('/')[2] ?? '6')?.id ?? 6;
            router.push(
              '/pokemon/' +
                dex[(current + Math.floor(Math.random() * (dex.length - 1))) % dex.length].slug,
            );
          }}
        >
          <Icon name="shuffle" size={21} />
        </button>
        <button
          className="searchButton"
          aria-label="Search Pokémon"
          onClick={() => {
            setOpen(false);
            pick({ title: 'Search Pokémon' });
          }}
        >
          <Icon name="search" />
          <span>Search Pokémon</span>
          <kbd>/</kbd>
        </button>
        <button
          className="menu"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-controls="primary"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <Icon name={open ? 'cross' : 'menu'} size={24} />
        </button>
      </div>
    </header>
  );
}

export function Save({ s, stamp = false }: { s: Species; stamp?: boolean }) {
  const { favorites, update, say, ready } = useDesk();
  const saved = favorites.includes(s.id);
  return (
    <button
      disabled={!ready}
      className={stamp ? 'seal' : 'round save'}
      aria-pressed={saved}
      aria-label={
        saved ? 'Remove ' + s.name + ' from favorites' : 'Add ' + s.name + ' to favorites'
      }
      onClick={() => {
        update('favorites', saved ? favorites.filter((n) => n !== s.id) : [s.id, ...favorites]);
        say(s.name + (saved ? ' removed from favorites' : ' added to favorites'));
      }}
    >
      {stamp && (
        <svg aria-hidden="true" className="ring" viewBox="0 0 120 120">
          <defs>
            <path id="top" d="M15 60a45 45 0 1 1 90 0" />
            <path id="bottom" d="M7 60a53 53 0 1 0 106 0" />
          </defs>
          <circle cx="60" cy="60" r="59" />
          <circle cx="60" cy="60" r="38" />
          <text>
            <textPath href="#top" startOffset="50%">
              {saved ? 'SAVED IN' : 'ADD TO'}
            </textPath>
          </text>
          <text>
            <textPath href="#bottom" startOffset="50%">
              FAVORITES
            </textPath>
          </text>
          <path
            fill="currentColor"
            stroke="none"
            d="m11 53 2 5 5 2-5 2-2 5-2-5-5-2 5-2zm98 0 2 5 5 2-5 2-2 5-2-5-5-2 5-2z"
          />
        </svg>
      )}
      <Icon name="heart" size={stamp ? 39 : 19} fill={saved} />
    </button>
  );
}

export function TeamToggle({ s }: { s: Species }) {
  const { team, ready, update, say } = useDesk();
  const has = team.includes(s.id);
  return (
    <button
      className="button outline"
      disabled={!ready}
      onClick={() => {
        if (!has && team.length >= 6) {
          say('Your team is full. Remove a member in My team.');
          return;
        }
        update('team', has ? team.filter((id) => id !== s.id) : [...team, s.id]);
        say(s.name + (has ? ' removed from team' : ' added to team'));
      }}
    >
      <Icon name={has ? 'check' : 'add'} />
      {has ? 'Remove from team' : 'Add to team'}
    </button>
  );
}

export function Catch({ s, compact = false }: { s: Species; compact?: boolean }) {
  const { caught, ready, update, say } = useDesk();
  const found = caught.includes(s.id);
  return (
    <button
      type="button"
      className={'button catch ' + (found ? '' : 'outline')}
      disabled={!ready}
      aria-label={(found ? 'Unmark ' : 'Mark ') + s.name + ' as caught'}
      aria-pressed={found}
      onClick={() => {
        update('caught', found ? caught.filter((id) => id !== s.id) : [s.id, ...caught]);
        say(s.name + (found ? ' removed from collection' : ' marked as caught'));
      }}
    >
      <Icon name={found ? 'check' : 'ball'} size={17} />
      {found ? 'Caught' : compact ? 'Catch' : 'Mark caught'}
    </button>
  );
}
