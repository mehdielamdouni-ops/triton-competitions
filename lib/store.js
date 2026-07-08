// ============================================================
// COUCHE DE DONNÉES
// - Si Firebase est configuré (lib/firebaseConfig.js rempli) :
//   synchronisation temps réel via Firestore.
// - Sinon : MODE DÉMO local (localStorage) pour tester tout de
//   suite, sans aucun compte.
// ============================================================
'use client';

import { firebaseConfig } from './firebaseConfig';
import { DEMO_COMPETITION, DEMO_USERS } from './demoData';

export const firebaseActif = Boolean(firebaseConfig && firebaseConfig.apiKey);

let db = null;
let fs = null; // module firestore

async function initFirebase() {
  if (!firebaseActif || db) return db;
  const { initializeApp, getApps } = await import('firebase/app');
  fs = await import('firebase/firestore');
  const appFb = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  db = fs.getFirestore(appFb);
  return db;
}

// ---------- MODE LOCAL (démo) ----------
const LS_KEY = 'triton_competitions_v1';

function localLoad() {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  const init = { [DEMO_COMPETITION.id]: DEMO_COMPETITION };
  localStorage.setItem(LS_KEY, JSON.stringify(init));
  return init;
}

function localSave(all) {
  localStorage.setItem(LS_KEY, JSON.stringify(all));
  window.dispatchEvent(new Event('triton-local-update'));
}

// ---------- API UNIFIÉE ----------

/** Abonnement temps réel à la liste des compétitions. Retourne unsubscribe(). */
export function subscribeCompetitions(callback) {
  if (!firebaseActif) {
    const emit = () => callback(Object.values(localLoad()));
    emit();
    window.addEventListener('triton-local-update', emit);
    return () => window.removeEventListener('triton-local-update', emit);
  }
  let unsub = () => {};
  initFirebase().then(() => {
    unsub = fs.onSnapshot(fs.collection(db, 'competitions'), (snap) => {
      callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
  });
  return () => unsub();
}

export async function saveCompetition(comp) {
  if (!firebaseActif) {
    const all = localLoad();
    all[comp.id] = comp;
    localSave(all);
    return;
  }
  await initFirebase();
  await fs.setDoc(fs.doc(db, 'competitions', comp.id), comp);
}

export async function deleteCompetition(id) {
  if (!firebaseActif) {
    const all = localLoad();
    delete all[id];
    localSave(all);
    return;
  }
  await initFirebase();
  await fs.deleteDoc(fs.doc(db, 'competitions', id));
}

// ---------- AUTHENTIFICATION ----------
// Firebase Auth utilise des e-mails : on transforme l'identifiant
// en pseudo-e-mail identifiant@triton.app (voir guide, étape 2).
const AUTH_LS = 'triton_session_v1';

export async function login(identifiant, motDePasse) {
  if (!firebaseActif) {
    const u = DEMO_USERS.find(
      (u) => u.id === identifiant.trim().toLowerCase() && u.mdp === motDePasse
    );
    if (!u) throw new Error('Identifiant ou mot de passe incorrect.');
    const session = { id: u.id, role: u.role, nom: u.nom };
    localStorage.setItem(AUTH_LS, JSON.stringify(session));
    return session;
  }
  const { initializeApp, getApps } = await import('firebase/app');
  const auth = await import('firebase/auth');
  const appFb = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  const a = auth.getAuth(appFb);
  const email = identifiant.includes('@') ? identifiant : `${identifiant.trim().toLowerCase()}@triton.app`;
  const cred = await auth.signInWithEmailAndPassword(a, email, motDePasse);
  await initFirebase();
  const roleDoc = await fs.getDoc(fs.doc(db, 'roles', cred.user.uid));
  const role = roleDoc.exists() ? roleDoc.data().role : 'viewer';
  const session = { id: identifiant, role, nom: roleDoc.exists() ? roleDoc.data().nom || identifiant : identifiant };
  localStorage.setItem(AUTH_LS, JSON.stringify(session));
  return session;
}

export function getSession() {
  if (typeof window === 'undefined') return null;
  try {
    return JSON.parse(localStorage.getItem(AUTH_LS));
  } catch (_) {
    return null;
  }
}

export function logout() {
  localStorage.removeItem(AUTH_LS);
  if (firebaseActif) {
    import('firebase/auth').then(async (auth) => {
      const { getApps } = await import('firebase/app');
      if (getApps().length) auth.signOut(auth.getAuth(getApps()[0]));
    });
  }
}

export const peutEditer = (s) => s && (s.role === 'admin' || s.role === 'editeur');
export const estAdmin = (s) => s && s.role === 'admin';
