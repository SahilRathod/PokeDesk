import Link from 'next/link';
export default function Missing() {
  return (
    <div className="paper page empty">
      <span className="label">404</span>
      <h1>Entry not found</h1>
      <Link className="button" href="/pokedex">
        Browse Pokédex
      </Link>
    </div>
  );
}
