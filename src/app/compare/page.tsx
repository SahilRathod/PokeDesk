import { dex, validIds } from '@/domain/dex';
import { abilitiesAt, comparisonMoves, versions } from '@/domain/field';
import { Compare } from '../comparison';
import { pageInfo } from '../seo';

export const metadata = pageInfo(
  '/compare',
  'Compare Pokémon',
  'Compare base stats, defenses and shared moves for up to four Pokémon in eight games.',
);
export default async function Comparison({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { ids, game, view } = await searchParams;
  const selected = validIds(
    (typeof ids === 'string' ? ids : '6,9')
      .split(',')
      .filter((n) => /^\d{1,4}$/.test(n))
      .map(Number),
    4,
  );
  const version = versions.find((g) => g.slug === game) ?? versions[0];
  const tab = view === 'moves' || view === 'defenses' ? view : 'stats';
  const traits = selected.map((id) => abilitiesAt(dex[id - 1], version.group) ?? null);
  return (
    <Compare
      ids={selected}
      version={version.slug}
      games={versions.map(({ name, slug }) => ({ name, slug }))}
      tab={tab}
      traits={traits}
      moves={tab === 'moves' ? comparisonMoves(selected, version.group) : null}
    />
  );
}
