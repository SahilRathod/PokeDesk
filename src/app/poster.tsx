import Link from 'next/link';
import { previewOptions } from '@/domain/previews';
import { stageMedia } from '@/domain/media';
import mediaSizes from '@/domain/media-sizes.json';
import {
  dex,
  number,
  homeRegion,
  numerals,
  statNames,
  total,
  defense,
  familyStages,
  type Species,
} from '@/domain/dex';
import { evolutionMethods } from '@/domain/field';
import { Appearance, Chapters, Routes } from './profile-tools';
import notes from '@/domain/notes.json';
import conditions from '@/domain/evolution.json';
import { Icon } from './icons';
import { Badges } from './entries';
import { Art } from './art';
import { AbilityLinks, ProfileLinks } from './field-links';
import { Save, TeamToggle } from './desk';
import { Scenery } from './scenery';
import { Effects } from './effects';

const fieldNotes: Record<string, string> = notes;
const steps: Record<string, string> = conditions;
function Neighbor({ s, prev = false }: { s: Species; prev?: boolean }) {
  return (
    <Link
      className={'neighbor ' + (prev ? 'prev' : 'next')}
      href={'/pokemon/' + s.slug}
      prefetch={false}
      aria-label={(prev ? 'Previous' : 'Next') + ' Pokémon, ' + s.name}
    >
      <span>
        <Icon name="right" size={30} />
      </span>
      <b>{s.name}</b>
    </Link>
  );
}
export function posterMedia(s: Species) {
  const folder = process.cwd() + '/public/media/' + number(s.id);
  return stageMedia(folder);
}
export async function Poster({ s }: { s: Species }) {
  const { custom, gif } = await posterMedia(s);
  const sprite = mediaSizes[s.id - 1].slice(2);
  const width = Math.min(1000, Math.max(460, s.name.length * 133));
  return (
    <section aria-label={s.name + ' poster'} className="poster" data-type={s.types[0]}>
      <div className="stage">
        <div className="sun" />
        <Scenery />
        <div className="rail leftRail">National Pokédex</div>
        <div className="rail rightRail">
          Gen {numerals[s.generation - 1]}　/　{homeRegion(s)}
        </div>
        <div className="frame">
          <div className="jp" lang="ja">
            <i />
            <Icon name="star" size={14} />
            {s.japanese}
            <Icon name="star" size={14} />
            <i />
          </div>
          <h1 aria-label={s.name}>
            <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
              <text
                x="500"
                y="95"
                textAnchor="middle"
                textLength={width - 9}
                lengthAdjust="spacingAndGlyphs"
              >
                {s.name.toUpperCase()}
              </text>
            </svg>
          </h1>
          <div className="subject">
            <Art
              hero
              original={Math.min(...previewOptions(s.id)[0].size) > 1280}
              name={s.name}
              sprite={sprite.length ? sprite : undefined}
              id={s.id}
              key={s.id}
              custom={custom}
              gif={gif}
            />
          </div>
          <Neighbor prev s={dex[(s.id + dex.length - 2) % dex.length]} />
          <Neighbor s={dex[s.id % dex.length]} />
          <div className="identity">
            <span className="number">
              <small>Nº</small>
              {number(s.id)}
            </span>
            <Badges types={s.types} />
          </div>
          <Save s={s} stamp />
          <a className="scroll" href="#profile">
            <span className="mouse" />
            <span>Scroll for details</span>
            <Icon name="down" size={16} />
          </a>
        </div>
        <Effects type={s.types[0]} />
      </div>
    </section>
  );
}

function Evolution({ s }: { s: Species }) {
  const stages = familyStages(s);
  const choices = stages
    .slice(1)
    .flat()
    .map((m) => ({
      id: m.id,
      name: m.name,
      slug: m.slug,
      from: dex[m.parent - 1].name,
      methods: evolutionMethods(m.id),
    }))
    .filter((c) => c.methods.length);
  return (
    <section className="block" id="evolutions">
      <div className="row">
        <h2>Evolution chain</h2>
        <a className="textlink" href={'/explore?species=' + s.slug}>
          Evolution explorer
        </a>
        <span className="label">
          {stages.length} {stages.length === 1 ? 'stage' : 'stages'}
        </span>
      </div>
      {stages.length === 1 ? (
        <p>{s.name} has no recorded evolutions.</p>
      ) : (
        <>
          <div className="evolution">
            {stages.map((stage, i) => (
              <div className="stageColumn" key={i}>
                {stage.map((member) => (
                  <Link
                    key={member.id}
                    className="evolutionCard"
                    data-type={member.types[0]}
                    href={'/pokemon/' + member.slug}
                    prefetch={false}
                    aria-current={member.id === s.id ? 'page' : undefined}
                  >
                    <div>
                      <Art id={member.id} />
                    </div>
                    <span className="label">Nº {number(member.id)}</span>
                    <strong>{member.name}</strong>
                    <span>
                      {i
                        ? (stages[i - 1].length > 1
                            ? 'From ' + dex[member.parent - 1].name + ' · '
                            : '') + steps[member.id]
                        : 'Base form'}
                    </span>
                  </Link>
                ))}
              </div>
            ))}
          </div>
          {choices.length > 0 && <Routes key={s.id} choices={choices} current={s.id} />}
        </>
      )}
    </section>
  );
}
export function Details({ s }: { s: Species }) {
  const best = s.stats.indexOf(Math.max(...s.stats));
  const sprite = mediaSizes[s.id - 1].slice(2);
  return (
    <div id="profile" className="paper" data-type={s.types[0]}>
      <Chapters />
      <div className="block heading">
        <div>
          <span className="label accent">
            {s.category}　/　#{number(s.id)}
          </span>
          <h2>{s.name}</h2>
        </div>
        <div className="actions">
          <Link className="button" href={'/pokemon/' + s.slug + '/moves'}>
            Moves <Icon name="right" />
          </Link>
          <Link className="button outline" href={'/compare?ids=' + s.id}>
            <Icon name="compare" /> Compare
          </Link>
          <TeamToggle s={s} />
        </div>
      </div>
      <dl className="bio">
        {[
          ['Height', s.heightDm / 10 + ' m'],
          ['Weight', s.weightHg / 10 + ' kg'],
          ['Abilities', s.abilities.join(', ')],
          ['Hidden ability', s.hidden.join(', ') || 'None'],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="label">{label}</dt>
            <dd>
              {label === 'Abilities' ? (
                <AbilityLinks names={s.abilities} />
              ) : label === 'Hidden ability' ? (
                <AbilityLinks names={s.hidden} />
              ) : (
                value
              )}
            </dd>
          </div>
        ))}
      </dl>
      <div className="block facts" id="stats">
        <article>
          <div className="row">
            <h2>Base stats</h2>
            <strong className="label">Total　{total(s)}</strong>
          </div>
          {s.stats.map((n, i) => (
            <div className="stat" key={statNames[i]}>
              <span>{statNames[i]}</span>
              <b>{n}</b>
              <span className="track">
                <i style={{ width: (n / 255) * 100 + '%' }} />
              </span>
            </div>
          ))}
        </article>
        <article>
          <h2>Type matchups</h2>
          {['Weak to', 'Resists', 'Immune to'].map((label, i) => {
            const matches = defense(s).filter((d) =>
              i === 0
                ? d.multiplier > 1
                : i === 1
                  ? d.multiplier < 1 && d.multiplier > 0
                  : d.multiplier === 0,
            );
            return (
              matches.length > 0 && (
                <div className="match" key={label}>
                  <span className="label">{label}</span>
                  <span>
                    {matches.map((d) => (
                      <span className="typeTag" key={d.name} data-type={d.name}>
                        {d.name} <b>{d.multiplier}×</b>
                      </span>
                    ))}
                  </span>
                </div>
              )
            );
          })}
          <p className="hint">Incoming damage before abilities and held items.</p>
        </article>
      </div>
      <Appearance
        key={s.id}
        id={s.id}
        name={s.name}
        sprite={sprite.length ? sprite : undefined}
      />
      <ProfileLinks s={s} />
      <div className="exploreSibling">
        <Link className="textlink" href={'/discover?like=' + s.slug} prefetch={false}>
          <Icon name="star" /> Find Pokémon like {s.name}
          <Icon name="right" />
        </Link>
      </div>
      <Evolution s={s} />
      <aside className="note">
        <Icon name="ball" size={44} />
        <p>
          {fieldNotes[s.id] ??
            s.name +
              ' reaches its highest base stat in ' +
              statNames[best] +
              ', with a score of ' +
              s.stats[best] +
              '.'}
        </p>
        <span className="label">
          {fieldNotes[s.id] ? 'Field note' : 'Stat insight'}　/　{number(s.id)}
        </span>
      </aside>
      <div className="row endNav">
        <Link className="textlink" href="/pokedex">
          <Icon name="grid" /> Explore the Pokédex
        </Link>
        <Link className="textlink" href={'/pokemon/' + dex[s.id % dex.length].slug}>
          {dex[s.id % dex.length].name} <Icon name="right" />
        </Link>
      </div>
    </div>
  );
}
