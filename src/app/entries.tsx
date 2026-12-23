import Link from 'next/link';
import {number, total, type Species} from '@/domain/dex';

export function Entries({items}: {items: Species[]}) {
  return <ul className="entries">{items.map(s => <li key={s.id}>
    <Link href={'/pokemon/' + s.slug} prefetch={false}>
      <span>№ {number(s.id)}</span><strong>{s.name}</strong>
      <span>{s.types.join(' / ')}</span><span>{total(s)} <small>BST</small></span>
    </Link>
  </li>)}</ul>;
}
