'use client';
import Link from 'next/link';
import { useState } from 'react';
import {
  dex,
  number,
  total,
  regions,
  homeRegion,
  numerals,
  statNames,
  type Species,
} from '@/domain/dex';
import { Art } from './art';
import { Effects } from './effects';
import { Badges } from './entries';
import { Save, TeamToggle, Catch, useDesk } from './desk';
import { Icon } from './icons';
import { Panorama } from './panorama';

type Feature = {
  s: Species;
  note?: string;
  media: { custom: boolean; gif: boolean };
  original: boolean;
  sprite: number[];
};

function Adjacent({ id, previous = false }: { id: number; previous?: boolean }) {
  const target = dex[(id - 1 + (previous ? -1 : 1) + dex.length) % dex.length];
  return (
    <Link
      className={'neighbor ' + (previous ? 'prev' : 'next')}
      href={'/pokemon/' + target.slug}
      prefetch={false}
      aria-label={(previous ? 'Previous' : 'Next') + ' Pokémon, ' + target.name}
    >
      <span>
        <Icon name="right" size={27} />
      </span>
      <b>{target.name}</b>
    </Link>
  );
}

export function Spotlight({ features }: { features: Feature[] }) {
  const [index, setIndex] = useState(0);
  const { s, media, original, sprite, note } = features[index];
  const profile = '/pokemon/' + s.slug;
  const type = s.types[0];
  const width = Math.min(996, s.name.length * 131);
  return (
    <>
      <section className="cover poster" data-type={type} aria-label={s.name + ' poster'}>
        <div className="stage">
          <div className="sun" aria-hidden="true" />
          <Panorama type={type} />
          <div className="rail leftRail">National Pokédex</div>
          <div className="rail rightRail">
            Gen {numerals[s.generation - 1]}　/　{homeRegion(s)}
          </div>
          <div className="frame">
            <div className="jp" lang="ja" key={s.slug}>
              <i />
              <Icon name="star" size={15} />
              {s.japanese}
              <Icon name="star" size={15} />
              <i />
            </div>
            <h1 key={s.id} aria-label={s.name}>
              <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
                <text
                  x="500"
                  y="95"
                  textAnchor="middle"
                  textLength={width}
                  lengthAdjust="spacingAndGlyphs"
                >
                  {s.name.toUpperCase()}
                </text>
              </svg>
            </h1>
            <div className="subject">
              <Art
                key={s.id}
                hero
                {...media}
                name={s.name}
                id={s.id}
                original={original}
                sprite={sprite.length ? sprite : undefined}
              />
            </div>
            <Adjacent previous id={s.id} />
            <Adjacent id={s.id} />
            <div className="identity">
              <span className="number">
                <small>Nº</small>
                {number(s.id)}
              </span>
              <Badges types={s.types} />
            </div>
            <div className="viewEntry">
              <Save s={s} />
              <Link href={profile} prefetch={false}>
                <Icon name="ball" size={21} />
                View profile
              </Link>
            </div>
          </div>
          <Effects type={type} />
        </div>
      </section>
      <div className="stripBorder">
        <div className="paper coverStrip" role="group" aria-label="Featured Pokémon">
          {features.map(({ s: item }, i) => (
            <button
              type="button"
              key={item.id}
              data-type={item.types[0]}
              aria-label={'Show ' + item.name}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            >
              <span className="miniPrint">
                <Art id={item.id} />
              </span>
              <span className="miniLabel">
                <small>Nº {number(item.id)}</small>
                <strong>{item.name}</strong>
              </span>
            </button>
          ))}
        </div>
      </div>
      <section
        className="paper coverNotes"
        id="profile"
        data-type={type}
        aria-label={s.name + ' overview'}
      >
        <div className="coverBio">
          <span className="label accent">
            <Icon name="star" size={15} /> {s.category}
          </span>
          <h2 aria-live="polite">{s.name}</h2>
          <p>
            {note || s.name + ' first appeared in Generation ' + numerals[s.generation - 1] + '.'}
          </p>
          <div className="actions">
            <TeamToggle s={s} />
            <Catch s={s} />
            <Link className="textlink" href={'/compare?ids=' + s.id}>
              <Icon name="compare" size={17} /> Compare
            </Link>
          </div>
        </div>
        <div className="coverStats">
          <div className="row">
            <h3>Base stats</h3>
            <span className="label">Total {total(s)}</span>
          </div>
          <dl>
            {s.stats.map((stat, i) => (
              <div key={statNames[i]}>
                <dt>{statNames[i]}</dt>
                <dd>
                  <strong>{stat}</strong>
                  <span className="track">
                    <i style={{ width: (stat / 255) * 100 + '%' }} />
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}

const generations = regions.map((region, index) => {
  const entries = dex.filter((s) => s.generation === index + 1);
  return { region, entries, first: entries[0].id, last: entries.at(-1)!.id };
});
const trios = [
  [1, 4, 7],
  [152, 155, 158],
  [252, 255, 258],
  [387, 390, 393],
  [495, 498, 501],
  [650, 653, 656],
  [722, 725, 728],
  [810, 813, 816],
  [906, 909, 912],
];
export function Atlas() {
  const [active, choose] = useState(0);
  const { region, entries, first, last } = generations[active];
  const { caught } = useDesk();
  const caughtHere = entries.filter((s) => caught.includes(s.id)).length;
  return (
    <div className="block atlas">
      <div className="row atlasTitle">
        <h2>Browse by generation</h2>
        <Link className="button outline" href="/pokedex">
          <Icon name="grid" size={16} /> All 1,025 Pokémon
        </Link>
      </div>
      <div className="regionChooser" role="group" aria-label="Select generation">
        {regions.map((region, i) => (
          <button
            key={region}
            aria-pressed={i === active}
            aria-label={'Generation ' + numerals[i] + ', ' + region}
            onClick={() => choose(i)}
          >
            <span>Gen {numerals[i]}</span>
            <strong>{region}</strong>
          </button>
        ))}
      </div>
      <div className="atlasPage">
        <div>
          <span className="label accent">
            Gen {numerals[active]}　/　Nº {number(first)} – {number(last)}
          </span>
          <h3 aria-live="polite">{region}</h3>
          <Link className="catchTotal" href={'/guide/collection?gen=' + (active + 1)}>
            <Icon name="ball" size={19} /> {caughtHere} of {entries.length} caught
          </Link>
          <Link className="button" href={'/pokedex?gen=' + (active + 1)} prefetch={false}>
            Explore Gen {numerals[active]}
          </Link>
        </div>
        <div className="starterList">
          {trios[active].map((id) => {
            const s = dex[id - 1];
            return (
              <Link key={id} href={'/pokemon/' + s.slug} prefetch={false} data-type={s.types[0]}>
                <span>
                  <Art id={id} />
                </span>
                <strong>{s.name}</strong>
                <Badges types={[s.types[0]]} />
              </Link>
            );
          })}
        </div>
      </div>
      <div className="atlasLinks">
        <Link href="/explore">
          <Icon name="book" />
          Evolution explorer
        </Link>
        <Link href="/discover">
          <Icon name="star" />
          Discover Pokémon
        </Link>
        <Link href="/gallery">
          <Icon name="gallery" />
          Art gallery
        </Link>
      </div>
    </div>
  );
}
