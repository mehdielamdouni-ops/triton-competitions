// ============================================================
// MOTEUR DE CALCUL — Règlement FTPS 2024 (pêche bord de mer)
// ============================================================
// Entrée (par box) :
//   { box, nom, equipe, prises, poids, penalite, topPrise, especes, statut }
//   statut : 'OK' | 'BREDOUILLE' | 'ABSENT' | 'DQ'
//
// T = (N × 50) + Poids_total − Pénalités   (poids en grammes)
// X = T × (N_athlète / N_total_secteur)
// ============================================================

export const STATUTS = ['OK', 'BREDOUILLE', 'ABSENT', 'DQ'];

export function statutEffectif(e) {
  if (e.statut === 'ABSENT' || e.statut === 'DQ') return e.statut;
  const prises = Number(e.prises) || 0;
  if (prises === 0) return 'BREDOUILLE';
  return 'OK';
}

export function calcT(e) {
  const prises = Number(e.prises) || 0;
  const poids = Number(e.poids) || 0;
  const pen = Number(e.penalite) || 0;
  return prises * 50 + poids - pen;
}

// Tri secteur : T décroissant → plus de prises → plus grosse prise
function cmpSecteur(a, b) {
  if (b.T !== a.T) return b.T - a.T;
  if ((b.prises || 0) !== (a.prises || 0)) return (b.prises || 0) - (a.prises || 0);
  return (b.topPrise || 0) - (a.topPrise || 0);
}

/**
 * Calcule une journée complète.
 * @param {Array<Array<Object>>} secteurs - tableau de secteurs, chacun = tableau d'entrées
 * @param {Object} opts - { tailleSecteur: nombre standard de boxes par secteur }
 * @returns {{ entries: Array, secteurs: Array }} entrées enrichies :
 *   T, statutEff, rangSecteur, X, rangGeneral, pointsPlaces, secteurIndex
 */
export function computeJournee(secteurs, opts = {}) {
  // Les boxes sans nom (non attribués / non saisis) sont ignorés des calculs
  secteurs = secteurs.map((sec) => sec.filter((e) => (e.nom || '').trim() !== ''));
  const taille = opts.tailleSecteur || Math.max(...secteurs.map((s) => s.length), 1);

  // 1) Enrichir chaque entrée
  const all = [];
  const secteursEnr = secteurs.map((sec, si) =>
    sec.map((e, bi) => {
      const enr = {
        ...e,
        prises: Number(e.prises) || 0,
        poids: Number(e.poids) || 0,
        penalite: Number(e.penalite) || 0,
        topPrise: Number(e.topPrise) || 0,
        especes: Number(e.especes) || 0,
        secteurIndex: si,
        boxIndex: bi,
        statutEff: statutEffectif(e),
      };
      enr.T = enr.statutEff === 'OK' ? calcT(enr) : 0;
      all.push(enr);
      return enr;
    })
  );

  // 2) Classement par secteur (athlètes OK uniquement)
  secteursEnr.forEach((sec) => {
    const ok = sec.filter((e) => e.statutEff === 'OK').sort(cmpSecteur);
    ok.forEach((e, i) => (e.rangSecteur = i + 1));
  });

  // 3) SECTEUR TECHNIQUE : si le dernier secteur est incomplet,
  //    on emprunte les boxes adjacents du secteur précédent
  //    UNIQUEMENT pour le calcul (rang combiné + N_total combiné).
  //    Les empruntés gardent leur vrai rang dans leur secteur.
  const last = secteursEnr.length - 1;
  const poolParSecteur = secteursEnr.map((sec) => sec.filter((e) => e.statutEff === 'OK'));

  if (
    secteursEnr.length > 1 &&
    secteursEnr[last].length > 0 &&
    secteursEnr[last].length < taille
  ) {
    const manque = taille - secteursEnr[last].length;
    const prev = secteursEnr[last - 1];
    // boxes adjacents = derniers boxes du secteur précédent
    const empruntes = prev.slice(prev.length - manque).filter((e) => e.statutEff === 'OK');
    const combine = [...secteursEnr[last].filter((e) => e.statutEff === 'OK'), ...empruntes];
    const classes = [...combine].sort(cmpSecteur);
    // rang technique appliqué SEULEMENT aux athlètes du dernier secteur
    classes.forEach((e, i) => {
      if (e.secteurIndex === last) e.rangSecteur = i + 1;
    });
    poolParSecteur[last] = combine; // N_total du dernier secteur = pool combiné
  }

  // 4) Coefficient X = T × (N_athlète / N_total_secteur)
  secteursEnr.forEach((sec, si) => {
    const nTotal = poolParSecteur[si].reduce((s, e) => s + e.prises, 0);
    sec.forEach((e) => {
      e.nTotalSecteur = nTotal;
      e.X = e.statutEff === 'OK' && nTotal > 0 ? e.T * (e.prises / nTotal) : 0;
    });
  });

  // 5) Classement général journée : groupe des 1ers, puis des 2èmes, etc.
  //    À rang égal entre secteurs : X le plus élevé gagne.
  const okAll = all.filter((e) => e.statutEff === 'OK');
  const maxRang = Math.max(0, ...okAll.map((e) => e.rangSecteur || 0));
  let rg = 0;
  for (let r = 1; r <= maxRang; r++) {
    const groupe = okAll
      .filter((e) => e.rangSecteur === r)
      .sort((a, b) => (b.X !== a.X ? b.X - a.X : cmpSecteur(a, b)));
    groupe.forEach((e) => {
      rg += 1;
      e.rangGeneral = rg;
    });
  }
  const dernierPecheur = rg;

  // 6) Statuts spéciaux (tous ex-aequo à leur rang)
  all.forEach((e) => {
    if (e.statutEff === 'BREDOUILLE') e.rangGeneral = dernierPecheur + 1;
    if (e.statutEff === 'ABSENT') e.rangGeneral = dernierPecheur + 20;
    if (e.statutEff === 'DQ') e.rangGeneral = dernierPecheur + 30;
    e.pointsPlaces = e.rangGeneral;
  });

  return { entries: all, secteurs: secteursEnr, dernierPecheur };
}

/**
 * Classement cumulé multi-journées (championnat).
 * @param {Array} journeesCalc - résultats de computeJournee() pour chaque journée jouée
 * @returns {Array} [{ nom, equipe, total, journees:{...}, prisesCum, topPriseMax, rang }]
 */
export function computeCumul(journeesCalc) {
  const map = new Map();
  journeesCalc.forEach((jc, ji) => {
    jc.entries.forEach((e) => {
      const key = e.nom.trim();
      if (!map.has(key))
        map.set(key, {
          nom: e.nom,
          equipe: e.equipe || '',
          total: 0,
          points: [],
          rangs: [],
          prisesCum: 0,
          topPriseMax: 0,
          especesParJournee: [],
        });
      const a = map.get(key);
      a.total += e.pointsPlaces;
      a.points[ji] = e.pointsPlaces;
      a.rangs[ji] = e.rangGeneral;
      a.prisesCum += e.prises;
      a.topPriseMax = Math.max(a.topPriseMax, e.topPrise);
      a.especesParJournee[ji] = e.especes;
    });
  });

  const arr = [...map.values()];
  // Départage FTPS, dans l'ordre strict :
  // 1. Meilleur classement lors d'une journée antérieure
  // 2. Plus grand nombre de prises cumulées
  // 3. Plus grosse prise individuelle cumulée
  // 4. Plus d'espèces sur la journée comparée
  arr.sort((a, b) => {
    if (a.total !== b.total) return a.total - b.total;
    const nJ = Math.max(a.rangs.length, b.rangs.length);
    for (let j = 0; j < nJ; j++) {
      const ra = a.rangs[j] ?? Infinity;
      const rb = b.rangs[j] ?? Infinity;
      if (ra !== rb) return ra - rb;
    }
    if (a.prisesCum !== b.prisesCum) return b.prisesCum - a.prisesCum;
    if (a.topPriseMax !== b.topPriseMax) return b.topPriseMax - a.topPriseMax;
    for (let j = 0; j < nJ; j++) {
      const ea = a.especesParJournee[j] ?? 0;
      const eb = b.especesParJournee[j] ?? 0;
      if (ea !== eb) return eb - ea;
    }
    return 0;
  });
  arr.forEach((a, i) => (a.rang = i + 1));
  return arr;
}

/**
 * Classement équipes avec jumelage.
 * @param {Array} cumul - sortie de computeCumul()
 * @param {Object} config - { jumelages: [['CPSS','Étoile Bleue'], ...], nMeilleurs: 5 }
 * @returns {Array} [{ equipe, membres, retenus, total, rang }]
 */
export function computeEquipes(cumul, config = {}) {
  const n = config.nMeilleurs || 5;
  const alias = new Map();
  (config.jumelages || []).forEach((groupe) => {
    const nomFusion = groupe.join(' + ');
    groupe.forEach((eq) => alias.set(eq.trim().toLowerCase(), nomFusion));
  });

  const map = new Map();
  cumul.forEach((a) => {
    if (!a.equipe) return;
    const key = alias.get(a.equipe.trim().toLowerCase()) || a.equipe.trim();
    if (!map.has(key)) map.set(key, { equipe: key, membres: [] });
    map.get(key).membres.push(a);
  });

  const arr = [...map.values()].map((t) => {
    const tri = [...t.membres].sort((x, y) => x.total - y.total);
    const retenus = tri.slice(0, n);
    return {
      equipe: t.equipe,
      membres: t.membres,
      retenus,
      total: retenus.reduce((s, m) => s + m.total, 0),
    };
  });
  arr.sort((a, b) => a.total - b.total);
  arr.forEach((t, i) => (t.rang = i + 1));
  return arr;
}
