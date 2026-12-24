import type { Metadata } from 'next';
import { DeskProvider, Header } from './desk';
import './style.css';
import './guide.css';
import './studio.css';

export const metadata: Metadata = {
  title: { default: 'PokeDesk · National Pokédex', template: '%s · PokeDesk' },
  description:
    'Explore Pokémon by name, number and type. Compare stats, check evolution paths and plan your team.',
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <DeskProvider>
          <a className="skip" href="#main">
            Skip to content
          </a>
          <Header />
          <main id="main">{children}</main>
          <footer>
            Unofficial field guide <span>✦</span> Data and artwork via{' '}
            <a href="https://pokeapi.co/">PokéAPI</a> &amp;{' '}
            <a href="https://github.com/HybridShivam/Pokemon">HybridShivam</a>
          </footer>
        </DeskProvider>
      </body>
    </html>
  );
}
