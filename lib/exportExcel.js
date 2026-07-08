'use client';
import { computeJournee, computeCumul, computeEquipes } from './scoring';

export async function exporterExcel(comp) {
  const XLSX = await import('xlsx');
  const wb = XLSX.utils.book_new();

  const calcs = comp.journees.map((j) =>
    computeJournee(j.secteurs, { tailleSecteur: comp.tailleSecteur })
  );
  const cumul = computeCumul(calcs);

  // ---- Feuille 1 : Classement général ----
  const gen = [
    ['CLASSEMENT GÉNÉRAL — ' + comp.nom],
    [comp.lieu + ' — ' + comp.date],
    [],
    ['Rang', 'Nom', 'Équipe', ...comp.journees.map((_, i) => `Pts J${i + 1}`), 'Total pts-places', 'Prises cumulées', 'Top prise (g)'],
    ...cumul.map((a) => [
      a.rang, a.nom, a.equipe,
      ...comp.journees.map((_, i) => a.points[i] ?? '—'),
      a.total, a.prisesCum, a.topPriseMax,
    ]),
  ];
  const wsGen = XLSX.utils.aoa_to_sheet(gen);
  wsGen['!cols'] = [{ wch: 6 }, { wch: 28 }, { wch: 24 }, ...comp.journees.map(() => ({ wch: 8 })), { wch: 16 }, { wch: 16 }, { wch: 14 }];
  XLSX.utils.book_append_sheet(wb, wsGen, 'Classement général');

  // ---- Feuille équipes (si inter-clubs) ----
  if (comp.type === 'Inter-clubs') {
    const eq = computeEquipes(cumul, { jumelages: comp.jumelages, nMeilleurs: comp.nMeilleurs });
    const rows = [
      ['CLASSEMENT ÉQUIPES — ' + comp.nom],
      [`Somme des ${comp.nMeilleurs} meilleurs points-places` +
        (comp.jumelages?.length ? ' — Jumelages : ' + comp.jumelages.map((j) => j.join(' + ')).join(' ; ') : '')],
      [],
      ['Rang', 'Équipe', 'Total points', 'Athlètes retenus'],
      ...eq.map((t) => [t.rang, t.equipe, t.total, t.retenus.map((m) => `${m.nom} (${m.total})`).join(', ')]),
    ];
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws['!cols'] = [{ wch: 6 }, { wch: 30 }, { wch: 12 }, { wch: 80 }];
    XLSX.utils.book_append_sheet(wb, ws, 'Équipes');
  }

  // ---- Une feuille par journée ----
  calcs.forEach((jc, ji) => {
    const rows = [
      [`JOURNÉE ${ji + 1} — ` + comp.nom],
      [],
      ['Rang gén.', 'Box', 'Nom', 'Équipe', 'Prises', 'Poids brut (g)', 'Pénalité (g)', 'Poids net (g)', 'T', 'X', 'Rang secteur', 'Statut'],
      ...[...jc.entries]
        .sort((a, b) => (a.rangGeneral || 999) - (b.rangGeneral || 999))
        .map((e) => [
          e.rangGeneral, e.box, e.nom, e.equipe, e.prises, e.poids, e.penalite,
          e.poids - e.penalite, e.T, Math.round(e.X * 100) / 100,
          e.rangSecteur || '—', e.statutEff,
        ]),
      [],
      ['— DÉTAIL PAR SECTEUR —'],
    ];
    jc.secteurs.forEach((sec, si) => {
      rows.push([]);
      rows.push([`Secteur ${si + 1}` + (si === jc.secteurs.length - 1 && sec.length < comp.tailleSecteur ? ' (secteur technique)' : '')]);
      rows.push(['Box', 'Nom', 'Prises', 'Poids net (g)', 'T', 'X', 'Rang secteur', 'Statut']);
      [...sec]
        .sort((a, b) => (a.rangSecteur || 999) - (b.rangSecteur || 999))
        .forEach((e) =>
          rows.push([e.box, e.nom, e.prises, e.poids - e.penalite, e.T, Math.round(e.X * 100) / 100, e.rangSecteur || '—', e.statutEff])
        );
    });
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws['!cols'] = [{ wch: 9 }, { wch: 7 }, { wch: 28 }, { wch: 24 }, { wch: 7 }, { wch: 13 }, { wch: 11 }, { wch: 12 }, { wch: 8 }, { wch: 9 }, { wch: 12 }, { wch: 12 }];
    XLSX.utils.book_append_sheet(wb, ws, `Journée ${ji + 1}`);
  });

  // ---- Feuille formules ----
  const formules = [
    ['RÉCAPITULATIF DES FORMULES — Règlement FTPS 2024'],
    [],
    ['T (points secteur)', 'T = (Nombre de prises × 50) + Poids total (g) − Pénalités (g)'],
    ['Classement secteur', 'T décroissant. Égalité : plus de prises, puis plus grosse prise.'],
    ['Coefficient X', 'X = T × (N athlète ÷ N total du secteur). Départage des rangs égaux entre secteurs.'],
    ['Classement général journée', 'Les 1ers de chaque secteur ensemble, puis les 2èmes, etc. À rang égal : X le plus élevé.'],
    ['Bredouille (0 prise)', 'Rang = dernier pêcheur classé + 1 (ex-aequo)'],
    ['Absent', 'Rang = dernier pêcheur classé + 20'],
    ['Disqualifié', 'Rang = dernier pêcheur classé + 30'],
    ['Points-places', 'Rang général journée = points-places (le moins est le meilleur)'],
    ['Championnat', 'Cumul des points-places. Départage : meilleur classement journée, prises cumulées, top prise, espèces.'],
    ['Secteur technique', 'Secteur incomplet : emprunt des boxes adjacents du secteur précédent, pour le calcul uniquement.'],
    ['Classement équipes', `Somme des ${comp.nMeilleurs || 5} meilleurs points-places (jumelages fusionnés).`],
  ];
  const wsF = XLSX.utils.aoa_to_sheet(formules);
  wsF['!cols'] = [{ wch: 28 }, { wch: 100 }];
  XLSX.utils.book_append_sheet(wb, wsF, 'Formules FTPS');

  XLSX.writeFile(wb, `${comp.nom.replace(/[^\w\dàâéèêëîïôùûüç -]/gi, '')}.xlsx`);
}
