import Link from 'next/link';
import { number, total, statNames, types as typeList, type Species } from '@/domain/dex';
import { Art } from './art';
import { TypeIcon } from './icons';
import { Save } from './desk';

export function Badges({ types }: { types: string[] }) {
  return (
    <span className="badges">
      {types.map((t) => (
        <span className="badge" key={t} data-type={t}>
          <TypeIcon index={typeList.indexOf(t)} />
          {t}
        </span>
      ))}
    </span>
  );
}
export function Entries({ items, stat = -1 }: { items: Species[]; stat?: number }) {
  return (
    <ul className="entries">
      {items.map((s) => (
        <li key={s.id} data-type={s.types[0]}>
          <Link href={'/pokemon/' + s.slug} prefetch={false}>
            <span className="label">Nº {number(s.id)}</span>
            <div className="portrait">
              <Art id={s.id} />
            </div>
            <strong>{s.name}</strong>
            <Badges types={s.types} />
            <small>{stat >= 0 ? statNames[stat] + ' · ' + s.stats[stat] : total(s) + ' BST'}</small>
          </Link>
          <Save s={s} />
        </li>
      ))}
    </ul>
  );
}
