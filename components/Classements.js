'use client';
import { useMemo, useState } from 'react';
import { computeJournee, computeCumul, computeEquipes } from '@/lib/scoring';
import ChoixComp from './ChoixComp';

export function Podium({ trio, cle }) {
  if (!trio.length) return null;
  const ordre = [trio[1], trio[0], trio[2]].filter(Boolean);
  const classes = { [trio[0]?.nom]: 'p1', [trio[1]?.nom]: 'p2', [trio[2]?.nom]: 'p3' };
  return (
    <div className="podium">
      {ordre.map((a) => (
        <div key={a.nom} className={`marche ${classes[a.nom]}`}>
          <div className="nom">{a.nom}</div>
          <div className="score">{cle(a)}</div>
          <div className="bloc">{classes[a.nom][1]}</div>
        </div>
      ))}
    </div>
  );
}

export default function Classements({ comp, competitions, onChoisir }) {
  const [vue, setVue] = useState('cumul');
  const [jSel, setJSel] = useState(0);

  const calcs = useMemo(
    () => (comp ? comp.journees.map((j) => computeJournee(j.secteurs, { tailleSecteur: comp.tailleSecteur })) : []),
    [comp]
  );
  const cumul = useMemo(() => computeCumul(calcs), [calcs]);
  const equipes = useMemo(
    () => (comp?.type === 'Inter-clubs' ? computeEquipes(cumul, { jumelages: comp.jumelages, nMeilleurs: comp.nMeilleurs }) : []),
    [cumul, comp]
  );

  if (!comp) return <ChoixComp competitions={competitions} onChoisir={onChoisir} titre="Choisir une compétition" />;

  const jc = calcs[jSel];
  const genJournee = [...jc.entries].sort((a, b) => (a.rangGeneral || 999) - (b.rangGeneral || 999));

  return (
    <div>
      <div className="carte">
        <h2>{comp.nom}</h2>
        <div className="onglets">
          <button className={vue === 'cumul' ? 'actif' : ''} onClick={() => setVue('cumul')}>Général cumulé</button>
          {comp.type === 'Inter-clubs' && (
            <button className={vue === 'equipes' ? 'actif' : ''} onClick={() => setVue('equipes')}>Équipes</button>
          )}
          {comp.journees.map((_, i) => (
            <button key={i} className={vue === 'j' && jSel === i ? 'actif' : ''} onClick={() => { setVue('j'); setJSel(i); }}>
              Journée {i + 1}
            </button>
          ))}
        </div>
      </div>

      {vue === 'cumul' && (
        <div className="carte">
          <h2>Classement général — {comp.journees.length} journée(s)</h2>
          <Podium trio={cumul.slice(0, 3)} cle={(a) => `${a.total} pts`} />
          <div className="vague" />
          <table className="tableau">
            <thead><tr><th>Rg</th><th>Nom</th><th>Équipe</th>{comp.journees.map((_, i) => <th key={i} className="num">J{i + 1}</th>)}<th className="num">Total</th></tr></thead>
            <tbody>
              {cumul.map((a) => (
                <tr key={a.nom}>
                  <td className="rang">{a.rang}</td><td>{a.nom}</td><td className="info">{a.equipe}</td>
                  {comp.journees.map((_, i) => <td key={i} className="num">{a.points[i] ?? '—'}</td>)}
                  <td className="num" style={{ color: 'var(--or)', fontWeight: 700 }}>{a.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="info" style={{ marginTop: 10 }}>Points-places : le plus petit total gagne. Départage FTPS : meilleur classement journée → prises cumulées → top prise → espèces.</p>
        </div>
      )}

      {vue === 'equipes' && (
        <div className="carte">
          <h2>Classement équipes</h2>
          <Podium trio={equipes.slice(0, 3).map((t) => ({ nom: t.equipe, total: t.total }))} cle={(t) => `${t.total} pts`} />
          <div className="vague" />
          <table className="tableau">
            <thead><tr><th>Rg</th><th>Équipe</th><th className="num">Total</th></tr></thead>
            <tbody>
              {equipes.map((t) => (
                <tr key={t.equipe}>
                  <td className="rang">{t.rang}</td>
                  <td>{t.equipe}<div className="info" style={{ fontSize: 12 }}>{t.retenus.map((m) => m.nom).join(', ')}</div></td>
                  <td className="num" style={{ color: 'var(--or)', fontWeight: 700 }}>{t.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="info" style={{ marginTop: 10 }}>Somme des {comp.nMeilleurs} meilleurs points-places par équipe{comp.jumelages?.length ? ` — jumelage : ${comp.jumelages.map((j) => j.join(' + ')).join(' ; ')}` : ''}.</p>
        </div>
      )}

      {vue === 'j' && (
        <>
          <div className="carte">
            <h2>Général journée {jSel + 1}</h2>
            <Podium trio={genJournee.filter((e) => e.statutEff === 'OK').slice(0, 3)} cle={(e) => `T ${e.T}`} />
            <div className="vague" />
            <table className="tableau">
              <thead><tr><th>Rg</th><th>Nom</th><th className="num">Prises</th><th className="num">T</th><th className="num">X</th><th>Statut</th></tr></thead>
              <tbody>
                {genJournee.map((e, i) => (
                  <tr key={i}>
                    <td className="rang">{e.rangGeneral}</td>
                    <td>{e.nom || <span className="info">Box {e.box}</span>}</td>
                    <td className="num">{e.prises}</td>
                    <td className="num">{e.T}</td>
                    <td className="num">{e.X ? e.X.toFixed(1) : '—'}</td>
                    <td><span className={`badge ${e.statutEff}`}>{e.statutEff}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {jc.secteurs.map((sec, si) => (
            <div className="carte" key={si}>
              <h2 style={{ color: 'var(--cyan)' }}>
                Secteur {si + 1}
                {si === jc.secteurs.length - 1 && sec.length < comp.tailleSecteur && ' — technique'}
              </h2>
              <table className="tableau">
                <thead><tr><th>Rg</th><th>Box</th><th>Nom</th><th className="num">Prises</th><th className="num">T</th><th className="num">X</th></tr></thead>
                <tbody>
                  {[...sec].sort((a, b) => (a.rangSecteur || 999) - (b.rangSecteur || 999)).map((e, i) => (
                    <tr key={i}>
                      <td className="rang">{e.rangSecteur || '—'}</td>
                      <td className="info">{e.box}</td>
                      <td>{e.nom}</td>
                      <td className="num">{e.prises}</td>
                      <td className="num">{e.T}</td>
                      <td className="num">{e.X ? e.X.toFixed(1) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
