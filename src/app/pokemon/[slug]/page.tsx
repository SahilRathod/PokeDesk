import { notFound, permanentRedirect } from 'next/navigation';
import { pilot, getSpecies, number } from '@/domain/dex';
import { pageInfo } from '../../seo';
import { Poster, Details } from '../../poster';
type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => pilot.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props) {
  const s = getSpecies((await params).slug);
  if (!s) return { title: 'Species unavailable', robots: { index: false } };
  return pageInfo(
    '/pokemon/' + s.slug,
    s.name + ' #' + number(s.id),
    'Explore ' +
      s.name +
      ', the ' +
      s.category +
      '. Compare ' +
      s.types.join(' and ') +
      ' matchups, base stats, shiny artwork, evolution requirements and moves by game.',
    false,
    s.id,
  );
}
export default async function Profile({ params }: Props) {
  const { slug } = await params;
  const s = getSpecies(slug);
  if (!s) notFound();
  if (s.slug !== slug) permanentRedirect('/pokemon/' + s.slug);
  return (
    <>
      <Poster s={s} />
      <Details s={s} />
    </>
  );
}
