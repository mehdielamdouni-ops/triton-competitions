'use client';
import { useState } from 'react';
import { saveCompetition, deleteCompetition, estAdmin, peutEditer } from '@/lib/store';
import { TYPES_COMPETITION } from '@/lib/demoData';

function nouvelleComp() {
  return {
    id: 'comp-' + Date.now(),
    nom: '', lieu: '', date: new Date().toISOString().slice(0, 10),
    type: TYPES_COMPETITION[0], mode: 'individuel',
    nbJournees: 1, nbSecteurs: 2, tailleSecteur: 10,
    nMeilleurs: 5, equipes: [], jumelages: [], journees: [],
  };
}

function initJournees(c) {
  const journees = [];
  for (let j = 0; j < c.nbJournees; j++) {
    const secteurs = [];
    for (let s = 0; s < c.nbSecteurs; s++) {
      const boxes = [];
      for (let b = 0; b < c.tailleSecteur; b++) {
        boxes.push({
          box: String.fromCharCode(65 + s) + (b + 1),
          nom: '', equipe: '', prises: 0, poids: 0, penalite: 0, topPrise: 0, especes: 0, statut: 'OK',
        });
      }
      secteurs.push(boxes);
    }
    journees.push({ secteurs });
  }
  return journees;
}

export default function Competitions({ competitions, session, onOuvrir, compId }) {
  const [form, setForm] = useState(null);
  const maj = (k, v) => setForm({ ...form, [k]: v });

  const enregistrer = async () => {
    const c = { ...form };
    c.nbJournees = Math.min(10, Math.max(1, Number(c.nbJournees) || 1));
    c.nbSecteurs = Math.min(20, Math.max(1, Number(c.nbSecteurs) || 1));
    c.tailleSecteur = Math.max(2, Number(c.tailleSecteur) || 10);
    c.equipes = (c.equipesTxt ?? c.equipes.join(', ')).split(',').map((s) => s.trim()).filter(Boolean);
    c.jumelages = (c.jumelagesTxt ?? c.jumelages.map((j) => j.join(' + ')).join('; '))
      .split(';').map((g) => g.split('+').map((s) => s.trim()).filter(Boolean)).filter((g) => g.length > 1);
    delete c.equipesTxt; delete c.jumelagesTxt;
    if (!c.journees.length) c.journees = initJournees(c);
    try {
      await saveCompetition(c);
      setForm(null);
    } catch (e) {
      alert("Échec de l'enregistrement sur Firebase :\n\n" + (e.message || e) +
        "\n\nVérifiez les règles Firestore et votre rôle (admin/éditeur).");
    }
  };

  if (form) {
    return (
      <div>
        <div className="carte">
          <h2>{form.journees.length ? 'Modifier' : 'Nouvelle'} compétition</h2>
          <label className="champ"><span>Nom</span>
            <input value={form.nom} onChange={(e) => maj('nom', e.target.value)} placeholder="Championnat FTPS — Manche 1" /></label>
          <div className="ligne">
            <label className="champ"><span>Date</span>
              <input type="date" value={form.date} onChange={(e) => maj('date', e.target.value)} /></label>
            <label className="champ"><span>Lieu</span>
              <input value={form.lieu} onChange={(e) => maj('lieu', e.target.value)} placeholder="Plage de…" /></label>
          </div>
          <label className="champ"><span>Type</span>
            <select value={form.type} onChange={(e) => maj('type', e.target.value)}>
              {TYPES_COMPETITION.map((t) => <option key={t}>{t}</option>)}
            </select></label>
          <label className="champ"><span>Mode</span>
            <select value={form.mode} onChange={(e) => maj('mode', e.target.value)}>
              <option value="individuel">Individuel</option>
              <option value="doublette">Doublette (1 box = 2 athlètes)</option>
            </select></label>
          <div className="ligne">
            <label className="champ"><span>Journées (1–10)</span>
              <input type="number" min="1" max="10" value={form.nbJournees} onChange={(e) => maj('nbJournees', e.target.value)} /></label>
            <label className="champ"><span>Secteurs (1–20)</span>
              <input type="number" min="1" max="20" value={form.nbSecteurs} onChange={(e) => maj('nbSecteurs', e.target.value)} /></label>
            <label className="champ"><span>Boxes / secteur</span>
              <input type="number" min="2" value={form.tailleSecteur} onChange={(e) => maj('tailleSecteur', e.target.value)} /></label>
          </div>
          {form.type === 'Inter-clubs' && (
            <>
              <label className="champ"><span>Équipes (séparées par des virgules)</span>
                <input value={form.equipesTxt ?? form.equipes.join(', ')} onChange={(e) => maj('equipesTxt', e.target.value)} placeholder="Team Triton Surfcasters, CPSS, Étoile Bleue" /></label>
              <label className="champ"><span>Jumelages (ex : CPSS + Étoile Bleue ; …)</span>
                <input value={form.jumelagesTxt ?? form.jumelages.map((j) => j.join(' + ')).join('; ')} onChange={(e) => maj('jumelagesTxt', e.target.value)} placeholder="CPSS + Étoile Bleue" /></label>
              <label className="champ"><span>N meilleurs pour le classement équipe</span>
                <input type="number" min="1" value={form.nMeilleurs} onChange={(e) => maj('nMeilleurs', e.target.value)} /></label>
            </>
          )}
          {form.journees.length > 0 && (
            <p className="info">⚠️ Modifier journées/secteurs ne réinitialise pas les résultats déjà saisis.</p>
          )}
          <div className="ligne" style={{ marginTop: 10 }}>
            <button className="btn" onClick={enregistrer} disabled={!form.nom}>Enregistrer</button>
            <button className="btn secondaire" onClick={() => setForm(null)}>Annuler</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {peutEditer(session) && (
        <button className="btn" style={{ margin: '14px 0 4px' }} onClick={() => setForm(nouvelleComp())}>
          ＋ Nouvelle compétition
        </button>
      )}
      {competitions.length === 0 && (
        <div className="carte info">Aucune compétition. Créez la première avec le bouton ci-dessus.</div>
      )}
      {competitions.map((c) => (
        <div className="carte" key={c.id} style={compId === c.id ? { borderColor: 'var(--or)' } : {}}>
          <h2>{c.nom} {c.demo && <span className="badge ABSENT">démo</span>}</h2>
          <p className="info">
            {c.type} — {c.mode} — {c.date} — {c.lieu}<br />
            {c.nbJournees} journée(s), {c.nbSecteurs} secteur(s) de {c.tailleSecteur} boxes
            {c.jumelages?.length > 0 && <> — Jumelage : {c.jumelages.map((j) => j.join(' + ')).join(' ; ')}</>}
          </p>
          <div className="ligne" style={{ marginTop: 12 }}>
            <button className="btn petit" onClick={() => onOuvrir(c.id)}>Ouvrir</button>
            {peutEditer(session) && (
              <button className="btn petit secondaire" onClick={() => setForm({ ...c })}>Paramètres</button>
            )}
            {estAdmin(session) && (
              <button className="btn petit danger" onClick={() => confirm(`Supprimer « ${c.nom} » ?`) && deleteCompetition(c.id)}>
                Supprimer
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
