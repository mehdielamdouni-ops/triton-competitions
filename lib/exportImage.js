'use client';

// Capture un élément HTML en image PNG (1080×1080 ou 1080×1920)
// puis ouvre le partage natif du téléphone (WhatsApp, Messenger…)
// ou télécharge le fichier si le partage n'est pas disponible.

export async function capturerElement(el, largeur = 1080) {
  const html2canvas = (await import('html2canvas')).default;
  const scale = largeur / el.offsetWidth;
  const canvas = await html2canvas(el, {
    scale,
    backgroundColor: '#0a1628',
    useCORS: true,
  });
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

export async function partagerImage(blob, nomFichier, titre) {
  const file = new File([blob], nomFichier, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: titre });
      return 'partage';
    } catch (e) {
      if (e.name === 'AbortError') return 'annule';
    }
  }
  // Repli : téléchargement direct
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nomFichier;
  a.click();
  URL.revokeObjectURL(url);
  return 'telecharge';
}
