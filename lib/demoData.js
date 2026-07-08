// ============================================================
// DONNÉES DE DÉMONSTRATION (visibles au premier lancement)
// Inter-clubs Hammamet — Avril 2025
// 15 doublettes Triton + 7 CPSS + 5 Étoile Bleue = 27 boxes
// 2 journées, secteurs de 10 boxes (le 3e secteur, incomplet,
// illustre le SECTEUR TECHNIQUE). CPSS + Étoile Bleue jumelés.
// ============================================================

// Générateur pseudo-aléatoire déterministe (mêmes chiffres à chaque lancement)
function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

const doublettes = [];
for (let i = 1; i <= 15; i++) doublettes.push({ nom: `Doublette Triton ${i}`, equipe: 'Team Triton Surfcasters' });
for (let i = 1; i <= 7; i++) doublettes.push({ nom: `Doublette CPSS ${i}`, equipe: 'CPSS' });
for (let i = 1; i <= 5; i++) doublettes.push({ nom: `Doublette Étoile ${i}`, equipe: 'Étoile Bleue' });

function genJournee(seed) {
  const rand = rng(seed);
  // tirage au sort des boxes
  const ordre = [...doublettes].sort(() => rand() - 0.5);
  const secteurs = [[], [], []];
  ordre.forEach((d, i) => {
    const si = Math.floor(i / 10);
    const r = rand();
    let prises = Math.floor(rand() * 9); // 0 à 8 prises
    let statut = 'OK';
    if (r > 0.97) { statut = 'ABSENT'; prises = 0; }
    else if (r > 0.94) { statut = 'DQ'; prises = 0; }
    const poids = prises === 0 ? 0 : Math.floor(150 + rand() * 400) * prises;
    const topPrise = prises === 0 ? 0 : Math.floor(poids / prises + rand() * 200);
    const penalite = rand() > 0.9 ? 50 : 0;
    const especes = prises === 0 ? 0 : 1 + Math.floor(rand() * Math.min(prises, 4));
    secteurs[si].push({
      box: `${['A', 'B', 'C'][si]}${(i % 10) + 1}`,
      nom: d.nom,
      equipe: d.equipe,
      prises, poids, penalite, topPrise, especes, statut,
    });
  });
  return { secteurs };
}

export const DEMO_COMPETITION = {
  id: 'demo-hammamet-2025',
  nom: 'Inter-clubs Hammamet — Avril 2025',
  lieu: 'Plage de Hammamet',
  date: '2025-04-12',
  type: 'Inter-clubs',
  mode: 'doublette',
  nbJournees: 2,
  nbSecteurs: 3,
  tailleSecteur: 10,
  nMeilleurs: 5,
  jumelages: [['CPSS', 'Étoile Bleue']],
  equipes: ['Team Triton Surfcasters', 'CPSS', 'Étoile Bleue'],
  journees: [genJournee(42), genJournee(2025)],
  demo: true,
};

export const DEMO_USERS = [
  { id: 'admin', mdp: 'triton2024', role: 'admin', nom: 'Administrateur' },
  { id: 'editeur', mdp: 'triton2024', role: 'editeur', nom: 'Éditeur' },
  { id: 'viewer', mdp: 'triton2024', role: 'viewer', nom: 'Spectateur' },
];

export const TYPES_COMPETITION = [
  'Championnat FTPS officiel',
  'Inter-clubs',
  'Intra-club Championnat',
  'Intra-club Coupe',
  'Intra-club Doublette',
];
