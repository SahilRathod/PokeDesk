import { evolutionMethods } from '@/domain/field';
import { dex } from '@/domain/dex';
import { pageInfo } from '../seo';
import { Explorer } from './explorer';
import '../search.css';
import './explore.css';

export const metadata = pageInfo(
  '/explore',
  'Evolution explorer',
  'Trace Pokémon evolution paths, check requirements, search base stats and find your next team member.',
);
export default function Explore() {
  // Serialize just the evolution records. Move and encounter tables stay on the server.
  const methods = Object.fromEntries(
    dex.filter((s) => s.parent).map((s) => [s.id, evolutionMethods(s.id)]),
  );
  return <Explorer methods={methods} />;
}
