# PokeDesk

A searchable National Pokédex built with Next.js App Router and TypeScript. This is the first development milestone of a multi-page field guide.

## Run locally

Use Node.js 24 and npm. No API key or database is required for this snapshot.

```sh
npm ci
npm run dev
```

Open [the local guide](http://localhost:3000). Browse all 1,025 species at [the index](http://localhost:3000/pokedex), or try [Charizard](http://localhost:3000/pokemon/charizard). Search by English name, Japanese name or National number and filter by type or generation.

## Verification

```sh
npm test
npm run typecheck
npm run build
npm start
```

The package is marked private to prevent accidental npm publication. This flag has no effect on GitHub visibility.

## Current scope

- The server renders a paginated index and per-species profiles with abilities, stats, type effectiveness and family links.
- Six pilot profiles are generated during the build. Other valid species are resolved on demand.
- The interface uses typography and type-specific colors. Character artwork, animated media, account data and credentials are excluded. Media approval and visual quality checks precede integration.

## Sources

The species snapshot and type chart are derived from [PokéAPI data](https://github.com/PokeAPI/pokeapi/tree/master/data/v2/csv). The snapshot covers default varieties only. Matchups exclude abilities, items and version-specific exceptions.

The self-hosted subsets of Anton, Archivo and Mochiy Pop One include their SIL Open Font License notices in [public/fonts](public/fonts).

This is an independent fan project. Pokémon and related marks belong to their respective owners. See [the roadmap](docs/roadmap.md) for the next milestones.
