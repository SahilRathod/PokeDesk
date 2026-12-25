import type { Metadata } from 'next';
import { DeskProvider, Header } from './desk';
import { ApiLoader } from './loader';
import './style.css';
import './guide.css';
import './studio.css';
import './profiles.css';
import './planning.css';
import './edition.css';
import './select.css';
import './loader.css';
import { origin } from './seo';

const setTheme =
  "try{if(localStorage.getItem('pokedesk.theme.v1')==='dark')document.documentElement.dataset.theme='dark'}catch{}";

export const metadata: Metadata = {
  ...(origin ? { metadataBase: new URL(origin) } : { robots: { index: false, follow: false } }),
  title: { default: 'PokeDesk · National Pokédex', template: '%s · PokeDesk' },
  description:
    'Explore Pokémon by name, number and type. Compare stats, check evolution paths and plan your team.',
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: setTheme }} />
      </head>
      <body>
        <DeskProvider>
          <a className="skip" href="#main">
            Skip to content
          </a>
          <ApiLoader />
          <Header />
          <main id="main">{children}</main>
          <footer>
            Unofficial field guide <span>✦</span> Data and artwork via{' '}
            <a href="https://pokeapi.co/">PokéAPI</a> &amp;{' '}
            <a href="https://github.com/HybridShivam/Pokemon">HybridShivam</a> ·{' '}
            <a href="https://github.com/cristobalmitchell/pokedex/blob/main/DATA_LICENSE.md">
              Artwork credits
            </a>{' '}
            · <a href="https://www.wikidex.net/">WikiDex</a>
          </footer>
        </DeskProvider>
      </body>
    </html>
  );
}
