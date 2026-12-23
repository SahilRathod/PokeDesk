import { notFound, permanentRedirect } from 'next/navigation';
import { pilot, getSpecies, number } from '@/domain/dex';
import { Poster, Details } from '../../poster';
type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => pilot.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props) {
  const s = getSpecies((await params).slug);
  return { title: s ? s.name + ' #' + number(s.id) : 'Species unavailable' };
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
