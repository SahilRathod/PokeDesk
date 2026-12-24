import Link from 'next/link';
import { notFound } from 'next/navigation';
import { types } from '@/domain/dex';
import { Chart, Collection } from '../../field-controls';
import { Directory, RecordDetail } from '../../catalog';
import { pageInfo } from '../../seo';
import { Places } from '../../places';

const sections = [
  'types',
  'forms',
  'moves',
  'abilities',
  'items',
  'regions',
  'games',
  'encounters',
  'collection',
];
const title = (key: string) =>
  key === 'types' ? 'Type chart' : key[0].toUpperCase() + key.slice(1);
type Props = {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
export async function generateMetadata({ params }: Props) {
  const { path = [] } = await params;
  const label = (path.at(-1) ?? 'types').split('-').filter(Boolean).map(title).join(' ');
  const url = !path.length || path[0] === 'types' ? '/guide' : '/guide/' + path.join('/');
  return pageInfo(
    url,
    label + ' · Field guide',
    'Explore ' + label + ' and related Pokémon in the PokeDesk field guide.',
    path[0] === 'collection',
  );
}
export default async function Guide({ params, searchParams }: Props) {
  const { path = [] } = await params;
  const [kind = 'types', slug] = path;
  if (
    !sections.includes(kind) ||
    path.length > 2 ||
    (slug && ['collection', 'types', 'encounters'].includes(kind))
  )
    notFound();
  const query = await searchParams;
  const args = Object.fromEntries(
    Object.entries(query)
      .filter(
        ([k, v]) =>
          [
            'q',
            'game',
            'learn',
            'learnPage',
            'page',
            'filter',
            'gen',
            'species',
            'attack',
            'defense',
            'second',
          ].includes(k) && typeof v === 'string',
      )
      .map(([k, v]) => [k, String(v).slice(0, 90)]),
  );
  const find = (s: string) => types.find((t) => t.toLowerCase() === s?.toLowerCase());
  const b = find(args.defense) ?? 'Fire';
  const c = find(args.second) ?? (args.defense ? '' : 'Flying');
  const initial = [find(args.attack) ?? 'Rock', b, b === c ? '' : c];
  return (
    <section className="paper page guide">
      <nav className="guideNav" aria-label="Field guide">
        {sections.map((key) => (
          <Link
            key={key}
            prefetch={false}
            aria-current={key === kind ? 'page' : undefined}
            href={key === 'types' ? '/guide' : '/guide/' + key}
          >
            {title(key)}
          </Link>
        ))}
      </nav>
      {slug && (
        <Link className="textlink backIndex" href={'/guide/' + kind}>
          ← All {kind}
        </Link>
      )}
      {kind === 'types' ? (
        <Chart initial={initial} key={initial.join('-')} />
      ) : kind === 'collection' ? (
        <Collection key={args.gen} initialGen={/^[1-9]$/.test(args.gen) ? args.gen : ''} />
      ) : ['regions', 'games', 'encounters'].includes(kind) ? (
        <Places kind={kind} slug={slug} args={args} />
      ) : slug ? (
        <RecordDetail kind={kind} slug={slug} args={args} />
      ) : (
        <Directory kind={kind} args={args} />
      )}
    </section>
  );
}
