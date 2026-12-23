import type { Metadata } from 'next';
import Link from 'next/link';
import './style.css';

export const metadata: Metadata = {
  title: { default: 'PokeDesk', template: '%s · PokeDesk' },
  description: 'Explore the National Pokédex by name, number, generation and type.'
};
export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="en"><body>
    <header><Link href="/" className="logo">PokeDesk</Link><nav>
      <Link href="/pokedex">Pokédex</Link>
      <Link href="/pokemon/charizard">Charizard</Link>
    </nav></header>
    <main>{children}</main>
    <footer>Unofficial field guide · Data via <a href="https://pokeapi.co/">PokéAPI</a></footer>
  </body></html>;
}
