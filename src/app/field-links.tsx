import Link from 'next/link';
import { type Species, types } from '@/domain/dex';
import { byAbility, forms, type Form } from '@/domain/field';
import { Art } from './art';
import { TypeIcon, Icon } from './icons';
import { Catch } from './desk';

export function AbilityLinks({ names }: { names: string[] }) {
  return names.length ? (
    <>
      {names.map((n, i) => (
        <span key={n}>
          {i ? ', ' : ''}
          {byAbility.has(n) ? (
            <Link
              prefetch={false}
              className="inlineLink"
              href={'/guide/abilities/' + byAbility.get(n)!.slug}
            >
              {n}
            </Link>
          ) : (
            n
          )}
        </span>
      ))}
    </>
  ) : (
    'None'
  );
}
export function ChartLink({ pair }: { pair: string[] }) {
  return (
    <Link
      className="textlink"
      href={'/guide?attack=Rock&defense=' + pair[0] + (pair[1] ? '&second=' + pair[1] : '')}
    >
      Test a matchup <Icon name="right" />
    </Link>
  );
}
export function FormCards({ entries }: { entries: Form[] }) {
  return (
    <div className="formGrid">
      {entries.map((f) => (
        <Link key={f.slug} data-type={f.types[0]} href={'/guide/forms/' + f.slug} prefetch={false}>
          <div>
            <Art id={f.id} />
          </div>
          <span className="label">
            {f.types.map((t) => (
              <TypeIcon key={t} index={types.indexOf(t)} />
            ))}{' '}
            {f.types.join(' / ')}
          </span>
          <strong>{f.name}</strong>
        </Link>
      ))}
    </div>
  );
}
export function ProfileLinks({ s }: { s: Species }) {
  const list = forms.filter((f) => f.base === s.id);
  return (
    <section className="block profileGuide" id="field">
      <div className="row toolTitle">
        <h2>{list.length ? 'Alternate forms' : 'Field guide'}</h2>
        <div className="actions">
          <Catch s={s} />
          <Link className="button outline" href={'/guide/encounters?species=' + s.slug}>
            Where to find <Icon name="right" />
          </Link>
        </div>
      </div>
      {list.length > 0 && <FormCards entries={list} />}
      <div className="actions">
        <ChartLink pair={s.types} />
        <Link className="textlink" href="/guide/collection">
          My collection <Icon name="right" />
        </Link>
      </div>
    </section>
  );
}
