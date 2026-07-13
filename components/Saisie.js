'use client';
import { useState } from 'react';
import { saveCompetition, peutEditer } from '@/lib/store';
import { STATUTS } from '@/lib/scoring';
import ChoixComp from './ChoixComp';

export default function Saisie({ comp, session, competitions, onChoisir }) {
  const [j, setJ] = useState(0);
  const [s, setS] = useState(0);
  const [etat, setEtat] = useState('');

  if (!comp) return <ChoixComp competitions={competitions} onChoisir={onChoisir} titre="Choisir une compétition à saisir" />;
  if (!peutEditer(session))
    return <div className="carte info">Votre compte est en lecture seule. Seuls les rôles Admin et Éditeur peuvent saisir les résultats.</div>;

  const journee = comp.journees[j];
  const secteur = journee?.secteurs[s] || [];

  const majBox = async (bi, champ, valeur) => {
    const c = structuredClone(comp);
    c.journees[j].secteurs[s][bi][champ] = valeur;
    setEtat('…');
    try {
      await saveCompetition(c);
      setEtat('✓ Enregistré');
      setTimeout(() => setEtat(''), 1500);
    } catch (e) {
      setEtat('❌ Échec : ' + (e.message || e));
    }
  };

  return (
    <div>
      <div className="carte">
        <h2>Saisie — {comp.nom}</h2>
        <div className="onglets">
          {comp.journees.map((_, i) => (
            <button key={i} className={i === j ? 'actif' : ''} onClick={() => { setJ(i); setS(0); }}>Journée {i + 1}</button>
          ))}
        </div>
        <div className="onglets">
          {journee.secteurs.map((_, i) => (
            <button key={i} className={i === s ? 'actif' : ''} onClick={() => setS(i)}>Secteur {i + 1}</button>
          ))}
        </div>
        <p className="succes" style={{ minHeight: 20 }}>{etat || ' '}</p>
      </div>

      {secteur.map((b, bi) => (
        <div className="carte" key={bi}>
          <h2 style={{ color: 'var(--cyan)' }}>Box {b.box}</h2>
          <label className="champ"><span>{comp.mode === 'doublette' ? 'Doublette' : 'Athlète'}</span>
            <input value={b.nom} onChange={(e) => majBox(bi, 'nom', e.target.value)}
              placeholder={comp.mode === 'doublette' ? 'Doublette 1' : 'Nom Prénom'} /></label>
          <label className="champ"><span>Équipe / club</span>
            {comp.equipes?.length ? (
              <select value={b.equipe} onChange={(e) => majBox(bi, 'equipe', e.target.value)}>
                <option value="">—</option>
                {comp.equipes.map((eq) => <option key={eq}>{eq}</option>)}
              </select>
            ) : (
              <input value={b.equipe} onChange={(e) => majBox(bi, 'equipe', e.target.value)} />
            )}</label>
          <div className="ligne">
            <label className="champ"><span>Prises</span>
              <input type="number" inputMode="numeric" min="0" value={b.prises}
                onChange={(e) => majBox(bi, 'prises', Number(e.target.value))} /></label>
            <label className="champ"><span>Poids total (g)</span>
              <input type="number" inputMode="numeric" min="0" value={b.poids}
                onChange={(e) => majBox(bi, 'poids', Number(e.target.value))} /></label>
          </div>
          <div className="ligne">
            <label className="champ"><span>Pénalité (g)</span>
              <input type="number" inputMode="numeric" min="0" value={b.penalite}
                onChange={(e) => majBox(bi, 'penalite', Number(e.target.value))} /></label>
            <label className="champ"><span>Top prise (g)</span>
              <input type="number" inputMode="numeric" min="0" value={b.topPrise}
                onChange={(e) => majBox(bi, 'topPrise', Number(e.target.value))} /></label>
          </div>
          <div className="ligne">
            <label className="champ"><span>Espèces</span>
              <input type="number" inputMode="numeric" min="0" value={b.especes}
                onChange={(e) => majBox(bi, 'especes', Number(e.target.value))} /></label>
            <label className="champ"><span>Statut</span>
              <select value={b.statut} onChange={(e) => majBox(bi, 'statut', e.target.value)}>
                {STATUTS.map((st) => <option key={st}>{st}</option>)}
              </select></label>
          </div>
        </div>
      ))}
    </div>
  );
}
