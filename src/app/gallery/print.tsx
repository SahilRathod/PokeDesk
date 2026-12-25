'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Icon } from '../icons';
import dynamic from 'next/dynamic';
const Album = dynamic(() => import('./album'), {
  ssr: false,
  loading: () => (
    <div className="toast" role="status">
      Opening artwork…
    </div>
  ),
});

type Props = {
  id: number;
  name: string;
  slug: string;
  japanese: string;
  type: string;
  width: number;
  height: number;
};
export function Wall({ ids, entries, page }: { ids: number[]; entries: Props[]; page: number }) {
  const [selected, select] = useState<number | null>(null);
  return (
    <>
      <div className="prints">
        {entries.map((item, i) => (
          <Print key={item.id} {...item} eager={i < 3} open={() => select((page - 1) * 12 + i)} />
        ))}
      </div>
      {selected !== null && (
        <Album ids={ids} index={selected} choose={select} close={() => select(null)} />
      )}
    </>
  );
}
function Print({
  id,
  name,
  japanese,
  type,
  width,
  height,
  slug,
  eager,
  open,
}: Props & { eager: boolean; open: () => void }) {
  const [unavailable, setUnavailable] = useState(false);
  return (
    <article className="printCard" data-type={type}>
      <button className="printPanel" aria-label={'View ' + name + ' artwork'} onClick={open}>
        <span className="printRays" aria-hidden="true" />
        <span className="printLegend">
          Nº {String(id).padStart(4, '0')} <Icon name="star" size={14} />
        </span>
        <span className="printNumber" aria-hidden="true">
          {String(id).padStart(3, '0')}
        </span>
        {unavailable ? (
          <span className="printFallback">Open original</span>
        ) : (
          <img
            loading={eager ? 'eager' : 'lazy'}
            alt=""
            src={'/art/proof-' + id}
            width="640"
            height="640"
            onError={() => setUnavailable(true)}
          />
        )}
        <span className="printBase">
          <span lang="ja">{japanese}</span>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5" />
          </svg>
        </span>
      </button>
      <Link className="printCaption" prefetch={false} href={'/pokemon/' + slug}>
        <div>
          <strong>{name}</strong>
          <span>
            {width} × {height} px
          </span>
        </div>
        <Icon name="right" />
      </Link>
    </article>
  );
}
