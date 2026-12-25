import { abilities, stages, shapes, typeOptions, type Filters } from '@/domain/explore';
import { rankings, metrics } from '@/domain/recommend';
import { numerals } from '@/domain/dex';

function Options({ items }: { items: string[] }) {
  return items.map((t) => <option key={t}>{t}</option>);
}
function Metrics() {
  return rankings.map((key, i) => (
    <option key={key} value={key}>
      {metrics[i]}
    </option>
  ));
}

export function FiltersForm({ values: f }: { values: Filters }) {
  const active = [f.also, f.shape, f.stage, f.ability, f.resists, f.min, f.max, f.sort].filter(
    Boolean,
  ).length;
  return (
    <>
      <div className="filters">
        <input
          type="search"
          name="q"
          maxLength={100}
          defaultValue={f.q}
          placeholder="Name or number"
          aria-label="Name or number"
        />
        <select name="type" defaultValue={f.type} aria-label="Type">
          <option value="">All types</option>
          <Options items={typeOptions} />
        </select>
        <select name="gen" defaultValue={f.gen} aria-label="Generation">
          <option value="">All generations</option>
          {numerals.map((_, i) => (
            <option key={i} value={i + 1}>
              Gen {i + 1}
            </option>
          ))}
        </select>
        <button className="button">Filter</button>
      </div>
      <details className="extraFilters" open={!!active}>
        <summary>Advanced filters {active ? ' · ' + active : ''}</summary>
        <div>
          <label>
            Also has type
            <select name="also" defaultValue={f.also}>
              <option value="">Any type</option>
              <Options items={typeOptions} />
            </select>
          </label>
          <label>
            Type count
            <select name="shape" defaultValue={f.shape}>
              <option value="">Single or dual</option>
              <Options items={shapes} />
            </select>
          </label>
          <label>
            Evolution stage
            <select name="stage" defaultValue={f.stage}>
              <option value="">All stages</option>
              <Options items={stages} />
            </select>
          </label>
          <label>
            Ability, including hidden
            <select name="ability" defaultValue={f.ability}>
              <option value="">Any ability</option>
              <Options items={abilities} />
            </select>
          </label>
          <label>
            Resists or avoids
            <select name="resists" defaultValue={f.resists}>
              <option value="">Any attack type</option>
              <Options items={typeOptions} />
            </select>
          </label>
          <label>
            Stat range
            <select name="stat" defaultValue={f.stat}>
              <Metrics />
            </select>
          </label>
          <fieldset>
            <legend>Inclusive limits</legend>
            <input
              type="number"
              name="min"
              min="0"
              max="999"
              defaultValue={f.min}
              placeholder="Min"
              aria-label="Minimum stat"
            />
            <input
              type="number"
              name="max"
              min="0"
              max="999"
              defaultValue={f.max}
              placeholder="Max"
              aria-label="Maximum stat"
            />
          </fieldset>
          <label>
            Order by
            <select name="sort" defaultValue={f.sort}>
              <option value="">National number</option>
              <option value="name">Name A–Z</option>
              <optgroup label="Highest first">
                <Metrics />
              </optgroup>
            </select>
          </label>
        </div>
        <div className="row">
          <p className="hint">
            Type matchups use base typing. Abilities and alternate forms can change the result.
          </p>
          <button className="button outline">Apply filters</button>
        </div>
      </details>
    </>
  );
}
