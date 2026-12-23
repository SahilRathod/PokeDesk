import { validIds } from '@/domain/dex';
import { commonMoves } from '@/domain/learnset';
import { Compare } from '../tools';

export const metadata = { title: 'Compare Pokémon' };
export default async function Comparison({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string | string[] }>;
}) {
  const { ids } = await searchParams;
  const selected = validIds(
    (typeof ids === 'string' ? ids : '6,9')
      .split(',')
      .filter((n) => /^\d{1,4}$/.test(n))
      .map(Number),
    4,
  );
  return <Compare ids={selected} moves={commonMoves(selected)} />;
}
