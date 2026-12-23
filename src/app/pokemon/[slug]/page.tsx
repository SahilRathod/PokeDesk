import Link from 'next/link';
import {notFound, permanentRedirect} from 'next/navigation';
import {dex, pilot, getSpecies, number, total, defense} from '@/domain/dex';
import {Entries} from '../../entries';

type Props = {params: Promise<{slug:string}>};
export const generateStaticParams = () => pilot.map(({slug}) => ({slug}));
export async function generateMetadata({params}:Props) {
  const s = getSpecies((await params).slug);
  return {title:s ? s.name + ' #' + number(s.id) : 'Species unavailable'};
}
const stats = ['HP','Attack','Defense','Sp. Attack','Sp. Defense','Speed'];
export default async function Profile({params}:Props) {
  const {slug}=await params;
  const s=getSpecies(slug);
  if(!s) notFound();
  if(s.slug!==slug) permanentRedirect('/pokemon/'+s.slug);
  const family=dex.filter(m=>m.family===s.family&&m.id!==s.id);
  return <>
    <section className="hero profile" data-type={s.types[0]}>
      <div className="eyebrow">№ {number(s.id)} · Generation {s.generation} · {s.types.join(' / ')}</div>
      <h1 style={{fontSize:'min(16vw, '+(126/s.name.length)+'vw, 11rem)'}}>{s.name}</h1>
      <div className="japanese" lang="ja">{s.japanese}</div>
    </section>
    <section className="content">
      <h2>{s.category}</h2>
      <dl>{[
        ['Height',s.heightDm/10+' m'],['Weight',s.weightHg/10+' kg'],
        ['Abilities',s.abilities.join(', ')],['Hidden ability',s.hidden.join(', ')||'None']
      ].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <div className="columns">
        <article><h2>Base stats · {total(s)}</h2>
          {s.stats.map((n,i)=><div className="stat" key={i}>
            <span>{stats[i]}</span><b>{n}</b>
            <span className="track"><i style={{width:n/255*100+'%'}}/></span>
          </div>)}
        </article>
        <article><h2>Incoming damage</h2>
          <p>Before abilities or items. Neutral types are omitted.</p>
          {defense(s).map(d=><span key={d.name} className="chip">{d.name} <b>{d.multiplier}×</b></span>)}
        </article>
      </div>
      {family.length>0 && <><h2>In the same family</h2><Entries items={family}/></>}
      <nav className="pages" aria-label="Adjacent species">
        <Link href={'/pokemon/'+dex[(s.id+dex.length-2)%dex.length].slug}>Previous</Link>
        <Link href="/pokedex">Index</Link>
        <Link href={'/pokemon/'+dex[s.id%dex.length].slug}>Next</Link>
      </nav>
    </section>
  </>;
}
