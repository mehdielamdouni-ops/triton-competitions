'use client';
import { useMemo, useRef, useState } from 'react';
import { computeJournee, computeCumul, computeEquipes } from '@/lib/scoring';
import { exporterExcel } from '@/lib/exportExcel';
import { capturerElement, partagerImage } from '@/lib/exportImage';
import ChoixComp from './ChoixComp';

export default function Exports({ comp, competitions, onChoisir }) {
  const refCarre = useRef(null);
  const refStory = useRef(null);
  const [etat, setEtat] = useState('');

  const cumul = useMemo(() => {
    if (!comp) return [];
    return computeCumul(comp.journees.map((j) => computeJournee(j.secteurs, { tailleSecteur: comp.tailleSecteur })));
  }, [comp]);
  const equipes = useMemo(
    () => (comp?.type === 'Inter-clubs' ? computeEquipes(cumul, { jumelages: comp.jumelages, nMeilleurs: comp.nMeilleurs }) : []),
    [cumul, comp]
  );

  if (!comp) return <ChoixComp competitions={competitions} onChoisir={onChoisir} titre="Choisir une compétition à exporter" />;

  const exporterImg = async (ref, largeur, format) => {
    setEtat('Génération de l’image…');
    try {
      const blob = await capturerElement(ref.current, largeur);
      const res = await partagerImage(blob, `${comp.nom} ${format}.png`, comp.nom);
      setEtat(res === 'partage' ? '✓ Partagé' : res === 'telecharge' ? '✓ Image téléchargée' : '');
    } catch (e) {
      setEtat('Erreur : ' + e.message);
    }
  };

  const Affiche = ({ story, innerRef }) => (
    <div ref={innerRef} className={`affiche ${story ? 'story' : 'carre'}`}>
      <div className="a-tete">
        <img src="/logo.png" alt="" className="a-logo" style={{ objectFit: 'cover' }} />
        <h2>{comp.nom}</h2>
        <div className="a-sous">{comp.lieu} — {comp.date} — FTPS</div>
      </div>
      <div className="podium">
        {[cumul[1], cumul[0], cumul[2]].filter(Boolean).map((a, i) => {
          const p = ['p2', 'p1', 'p3'][i];
          return (
            <div key={a.nom} className={`marche ${p}`} style={{ animation: 'none' }}>
              <div className="nom">{a.nom}</div>
              <div className="score">{a.total} pts</div>
              <div className="bloc">{p[1]}</div>
            </div>
          );
        })}
      </div>
      <div className="vague" />
      <table className="tableau" style={{ fontSize: 13 }}>
        <tbody>
          {cumul.slice(0, story ? 20 : 10).map((a) => (
            <tr key={a.nom}>
              <td className="rang">{a.rang}</td><td>{a.nom}</td>
              <td className="info" style={{ fontSize: 11 }}>{a.equipe}</td>
              <td className="num" style={{ color: 'var(--or)', fontWeight: 700 }}>{a.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {equipes.length > 0 && (
        <>
          <div className="vague" style={{ marginTop: 16 }} />
          <table className="tableau" style={{ fontSize: 13 }}>
            <tbody>
              {equipes.map((t) => (
                <tr key={t.equipe}>
                  <td className="rang">{t.rang}</td><td>ÉQUIPE — {t.equipe}</td>
                  <td className="num" style={{ color: 'var(--or)', fontWeight: 700 }}>{t.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      <p style={{ textAlign: 'center', marginTop: 18, color: 'var(--cyan)', fontSize: 12, letterSpacing: '0.14em', textTransform: 'uppercase' }}>
        Team Triton Surfcasters — Tunisie
      </p>
    </div>
  );

  return (
    <div>
      <div className="carte">
        <h2>Exporter — {comp.nom}</h2>
        <button className="btn" onClick={() => exporterExcel(comp)}>📗 Télécharger Excel (.xlsx)</button>
        <div style={{ height: 10 }} />
        <button className="btn secondaire" onClick={() => exporterImg(refCarre, 1080, 'carré')}>🖼️ Partager l’affiche 1080×1080</button>
        <div style={{ height: 10 }} />
        <button className="btn secondaire" onClick={() => exporterImg(refStory, 1080, 'story')}>📱 Partager la story 1080×1920</button>
        {etat && <p className="succes">{etat}</p>}
        <p className="info" style={{ marginTop: 10 }}>
          Le bouton Partager ouvre le menu natif du téléphone (WhatsApp, Messenger, Facebook…). Sur ordinateur, l’image est téléchargée.
        </p>
      </div>

      <div className="carte">
        <h2>Aperçu de l’affiche</h2>
        <div style={{ overflow: 'auto' }}>
          <div style={{ transform: 'scale(0.62)', transformOrigin: 'top left', width: 540, height: 'auto' }}>
            <Affiche innerRef={refCarre} />
          </div>
        </div>
      </div>

      {/* Story rendue hors écran pour la capture */}
      <div style={{ position: 'fixed', left: -9999, top: 0 }}>
        <Affiche story innerRef={refStory} />
      </div>
    </div>
  );
}
