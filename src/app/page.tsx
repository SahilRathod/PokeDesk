import Link from 'next/link';
import {dex,pilot} from '@/domain/dex';
import {Entries} from './entries';

export default function Home() {
  return <>
    <section className="hero">
      <div className="eyebrow">National Pokédex · Generations I–IX</div>
      <h1>PokeDesk</h1>
      <form action="/pokedex">
        <input aria-label="Name or number" name="q" placeholder="Search by name or number"/>
        <button>Search</button>
      </form>
    </section>
    <section className="content">
      <div className="row"><h2>Featured Pokémon</h2>
        <Link href="/pokedex">All {dex.length.toLocaleString('en-US')}</Link></div>
      <Entries items={pilot}/>
    </section>
  </>;
}
