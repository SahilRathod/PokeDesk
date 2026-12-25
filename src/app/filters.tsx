import { abilities, stages, shapes, typeOptions, type Filters } from '@/domain/explore';
import { rankings, metrics } from '@/domain/recommend';
import { numerals } from '@/domain/dex';
import { Select, type SelectOption } from './select';

const typeItems: SelectOption[] = typeOptions.map((t) => ({ value: t, label: t, type: t }));
const metricItems: SelectOption[] = rankings.map((key, i) => ({ value: key, label: metrics[i] }));
const genItems: SelectOption[] = [
  { value: '', label: 'All generations' },
  ...numerals.map((_, i) => ({ value: String(i + 1), label: 'Gen ' + (i + 1) })),
];
const shapeItems: SelectOption[] = [
  { value: '', label: 'Single or dual' },
  ...shapes.map((t) => ({ value: t, label: t })),
];
const stageItems: SelectOption[] = [
  { value: '', label: 'All stages' },
  ...stages.map((t) => ({ value: t, label: t })),
];
const abilityItems: SelectOption[] = [
  { value: '', label: 'Any ability' },
  ...abilities.map((t) => ({ value: t, label: t })),
];
const sortItems: SelectOption[] = [
  { value: '', label: 'National number' },
  { value: 'name', label: 'Name A–Z' },
  ...rankings.map((key, i) => ({ value: key, label: metrics[i], group: 'Highest first' })),
];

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
        <Select
          name="type"
          defaultValue={f.type}
          ariaLabel="Type"
          options={[{ value: '', label: 'All types' }, ...typeItems]}
        />
        <Select name="gen" defaultValue={f.gen} ariaLabel="Generation" options={genItems} />
        <button className="button">Filter</button>
      </div>
      <details className="extraFilters" open={!!active}>
        <summary>Advanced filters {active ? ' · ' + active : ''}</summary>
        <div>
          <label>
            Also has type
            <Select
              name="also"
              variant="field"
              ariaLabel="Also has type"
              defaultValue={f.also}
              options={[{ value: '', label: 'Any type' }, ...typeItems]}
            />
          </label>
          <label>
            Type count
            <Select
              name="shape"
              variant="field"
              ariaLabel="Type count"
              defaultValue={f.shape}
              options={shapeItems}
            />
          </label>
          <label>
            Evolution stage
            <Select
              name="stage"
              variant="field"
              ariaLabel="Evolution stage"
              defaultValue={f.stage}
              options={stageItems}
            />
          </label>
          <label>
            Ability, including hidden
            <Select
              name="ability"
              variant="field"
              ariaLabel="Ability, including hidden"
              defaultValue={f.ability}
              options={abilityItems}
            />
          </label>
          <label>
            Resists or avoids
            <Select
              name="resists"
              variant="field"
              ariaLabel="Resists or avoids"
              defaultValue={f.resists}
              options={[{ value: '', label: 'Any attack type' }, ...typeItems]}
            />
          </label>
          <label>
            Stat range
            <Select
              name="stat"
              variant="field"
              ariaLabel="Stat range"
              defaultValue={f.stat}
              options={metricItems}
            />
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
            <Select
              name="sort"
              variant="field"
              ariaLabel="Order by"
              defaultValue={f.sort}
              options={sortItems}
            />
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
