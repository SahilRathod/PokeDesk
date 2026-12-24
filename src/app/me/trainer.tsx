'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { dex, regions, numerals, number } from '@/domain/dex';
import { useDesk } from '../desk';
import { Icon } from '../icons';
import { Backup } from '../backup';
import { Art } from '../art';
import { Cloud } from './cloud';

const key = 'pokedesk.partner.v1';
const starters = [1, 155, 258, 387, 498, 656, 722, 813, 912];
export function Trainer() {
  const { caught, team, favorites, persistent, ready, pick, say } = useDesk();
  const [partner, setPartner] = useState(0);
  useEffect(() => {
    try {
      setPartner(Number(localStorage.getItem(key)));
    } catch {}
  }, []);
  const s = dex[partner - 1] ?? dex[(team[0] ?? favorites[0] ?? 25) - 1];
  const seen = new Set(caught);
  return (
    <section className="paper page trainer">
      <span className="label accent">
        {ready && !persistent ? 'Session only' : 'My PokeDesk'}　/　National record
      </span>
      <div className="row toolTitle">
        <h1>Trainer card</h1>
        <Backup />
      </div>
      <div className="trainerGrid">
        <div className="trainerTicket" data-type={s.types[0]}>
          <div className="partnerPrint">
            <div className="printHalo" aria-hidden="true">
              <Icon name="ball" size={260} />
            </div>
            <div className="partnerCopy">
              <span>
                <Icon name="star" size={14} /> Partner　/　Nº {number(s.id)}
              </span>
              <Link href={'/pokemon/' + s.slug} prefetch={false}>
                <strong
                  style={{ fontSize: 'min(11cqw,' + Math.min(11, 77 / s.name.length) + 'cqw)' }}
                >
                  {s.name}
                </strong>
                <span lang="ja">{s.japanese}</span>
              </Link>
              <button
                className="button"
                onClick={() =>
                  pick({
                    title: 'Choose a partner',
                    onPick: (entry) => {
                      setPartner(entry.id);
                      try {
                        localStorage.setItem(key, String(entry.id));
                        say(entry.name + ' is your partner on this device');
                      } catch {
                        say('Partner selected for this session');
                      }
                    },
                  })
                }
              >
                Change partner <Icon name="shuffle" size={16} />
              </button>
            </div>
            <div className="partnerArt">
              <Art id={s.id} key={s.id} name={s.name} print />
            </div>
          </div>
          <div className="ticketTotals">
            {(
              [
                ['Caught', caught.length, '/guide/collection'],
                ['Favorites', favorites.length, '/me/favorites'],
                ['Team', team.length, '/team'],
              ] as const
            ).map(([title, value, href]) => (
              <Link key={title} prefetch={false} href={href}>
                <span>
                  {title} <Icon name="right" size={15} />
                </span>
                <b>
                  {ready ? value : '—'}
                  {title !== 'Favorites' && <small> / {title === 'Caught' ? dex.length : 6}</small>}
                </b>
              </Link>
            ))}
          </div>
        </div>
        <Cloud />
      </div>
      <div className="row trainerHeading">
        <h2>My team</h2>
        <Link className="textlink" href="/team">
          Edit team <Icon name="right" size={18} />
        </Link>
      </div>
      <div className="bench">
        {Array.from({ length: 6 }, (_, i) => {
          const member = dex[team[i] - 1];
          return member ? (
            <Link
              prefetch={false}
              key={i}
              data-type={member.types[0]}
              href={'/pokemon/' + member.slug}
            >
              <Art id={member.id} key={member.id} />
              <b>{member.name}</b>
            </Link>
          ) : (
            <Link key={i} href="/team" aria-label={'Choose member for slot ' + (i + 1)}>
              <Icon name="add" size={26} />
              <span>Slot 0{i + 1}</span>
            </Link>
          );
        })}
      </div>
      <div className="row trainerHeading">
        <h2>Regional progress</h2>
        <Link className="textlink" href="/guide/collection">
          Collection <Icon name="right" size={18} />
        </Link>
      </div>
      <div className="regionMeter">
        {regions.map((region, i) => {
          const pool = dex.filter((m) => m.generation === i + 1),
            n = pool.filter((m) => seen.has(m.id)).length;
          return (
            <Link
              key={region}
              prefetch={false}
              href={'/guide/collection?gen=' + (i + 1)}
              data-type={dex[starters[i] - 1].types[0]}
            >
              <Art id={starters[i]} />
              <div>
                <span className="label">Gen {numerals[i]}</span>
                <strong>{region}</strong>
                <progress aria-label={region + ' caught'} value={n} max={pool.length} />
                <span>
                  {n} / {pool.length} caught
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
