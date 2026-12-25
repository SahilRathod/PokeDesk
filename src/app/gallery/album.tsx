'use client';
import Link from 'next/link';
import { dex, homeRegion, numerals, number } from '@/domain/dex';
import { Viewer } from '../art';
import { Save } from '../desk';
import { Badges } from '../entries';
import { Icon } from '../icons';
export default function Album({
  ids,
  index,
  choose,
  close,
}: {
  ids: number[];
  index: number;
  choose: (index: number) => void;
  close: () => void;
}) {
  const s = dex[ids[index] - 1];
  const turn = (d: number) => choose((index + d + ids.length) % ids.length);
  const side = (
    <aside className="exhibitInfo">
      <div className="row">
        <span className="label">
          Print {index + 1} / {ids.length}
        </span>
        <Save s={s} />
      </div>
      <div className="plateTitle">
        <span lang="ja">{s.japanese}</span>
        <strong>{s.name}</strong>
        <Badges types={s.types} />
      </div>
      <dl>
        {Object.entries({
          'National number': '#' + number(s.id),
          Category: s.category,
          Origin: homeRegion(s) + ' · Gen ' + numerals[s.generation - 1],
        }).map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <Link className="button" prefetch={false} href={'/pokemon/' + s.slug}>
        View profile
      </Link>
      {ids.length > 1 && (
        <div className="turnPages">
          <button className="round" aria-label="Previous artwork" onClick={() => turn(-1)}>
            <Icon name="right" />
          </button>
          <span className="label">Browse prints</span>
          <button className="round" aria-label="Next artwork" onClick={() => turn(1)}>
            <Icon name="right" />
          </button>
        </div>
      )}
    </aside>
  );
  return (
    <Viewer
      id={s.id}
      name={s.name}
      src={'/art/full-' + s.id}
      close={close}
      ink={s.types[0]}
      sidebar={side}
      turn={ids.length > 1 ? turn : undefined}
    />
  );
}
