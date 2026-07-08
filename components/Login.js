'use client';
import { useState } from 'react';
import { login, firebaseActif } from '@/lib/store';

export default function Login({ onConnecte }) {
  const [id, setId] = useState('');
  const [mdp, setMdp] = useState('');
  const [erreur, setErreur] = useState('');
  const [enCours, setEnCours] = useState(false);

  const valider = async () => {
    setErreur('');
    setEnCours(true);
    try {
      onConnecte(await login(id, mdp));
    } catch (e) {
      setErreur(e.message || 'Connexion impossible.');
    } finally {
      setEnCours(false);
    }
  };

  return (
    <div className="app" style={{ paddingTop: 60 }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <img src="/logo.png" alt="Team Triton Surfcasters" style={{ width: 130, height: 130, borderRadius: '50%', margin: '0 auto 14px', display: 'block', boxShadow: '0 0 0 3px var(--or)' }} />
        <h1 style={{ fontSize: 28 }}>Team Triton Surfcasters</h1>
        <div className="sub" style={{ color: 'var(--cyan)', fontSize: 12, letterSpacing: '0.14em', textTransform: 'uppercase' }}>Tunisie — Affilié FTPS</div>
      </div>
      <div className="vague" />
      <div className="carte">
        <h2>Connexion</h2>
        <label className="champ">
          <span>Identifiant</span>
          <input value={id} onChange={(e) => setId(e.target.value)} autoCapitalize="none" placeholder="admin" />
        </label>
        <label className="champ">
          <span>Mot de passe</span>
          <input type="password" value={mdp} onChange={(e) => setMdp(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && valider()} placeholder="••••••••" />
        </label>
        <button className="btn" onClick={valider} disabled={enCours}>
          {enCours ? 'Connexion…' : 'Se connecter'}
        </button>
        {erreur && <p className="erreur">{erreur}</p>}
        {!firebaseActif && (
          <p className="info" style={{ marginTop: 12 }}>
            Mode démo local — comptes : <b>admin</b>, <b>editeur</b> ou <b>viewer</b>, mot de passe <b>triton2024</b>.
          </p>
        )}
      </div>
    </div>
  );
}
