'use client';
import { useEffect, useState } from 'react';
import { subscribeCompetitions, getSession, logout, firebaseActif } from '@/lib/store';
import Login from '@/components/Login';
import Competitions from '@/components/Competitions';
import Saisie from '@/components/Saisie';
import Classements from '@/components/Classements';
import Exports from '@/components/Exports';

const ONGLETS = [
  { id: 'competitions', label: 'Compét.', ic: '🏆' },
  { id: 'saisie', label: 'Saisie', ic: '✏️' },
  { id: 'classements', label: 'Classem.', ic: '📊' },
  { id: 'exports', label: 'Partage', ic: '📤' },
];

export default function App() {
  const [session, setSession] = useState(undefined); // undefined = chargement
  const [competitions, setCompetitions] = useState([]);
  const [compId, setCompId] = useState(null);
  const [onglet, setOnglet] = useState('competitions');

  useEffect(() => setSession(getSession()), []);
  useEffect(() => subscribeCompetitions(setCompetitions), []);

  if (session === undefined) return null;
  if (!session) return <Login onConnecte={setSession} />;

  const comp = competitions.find((c) => c.id === compId) || null;

  return (
    <div className="app">
      <header className="topbar">
        <img src="/logo.png" alt="Team Triton Surfcasters" className="logo" />
        <div style={{ flex: 1 }}>
          <h1>Triton Compétitions</h1>
          <div className="sub">
            FTPS — {session.nom} ({session.role}){!firebaseActif && ' — mode démo local'}
          </div>
        </div>
        <button
          className="btn petit secondaire"
          onClick={() => { logout(); setSession(null); }}
        >
          Quitter
        </button>
      </header>

      {onglet === 'competitions' && (
        <Competitions
          competitions={competitions}
          session={session}
          compId={compId}
          onOuvrir={(id) => { setCompId(id); setOnglet('classements'); }}
        />
      )}
      {onglet === 'saisie' && <Saisie comp={comp} session={session} onChoisir={setCompId} competitions={competitions} />}
      {onglet === 'classements' && <Classements comp={comp} onChoisir={setCompId} competitions={competitions} />}
      {onglet === 'exports' && <Exports comp={comp} onChoisir={setCompId} competitions={competitions} />}

      <nav className="navbas">
        {ONGLETS.map((o) => (
          <button key={o.id} className={onglet === o.id ? 'actif' : ''} onClick={() => setOnglet(o.id)}>
            <span className="ic">{o.ic}</span>
            {o.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
