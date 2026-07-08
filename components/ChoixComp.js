'use client';
export default function ChoixComp({ competitions, onChoisir, titre }) {
  return (
    <div className="carte">
      <h2>{titre}</h2>
      {competitions.length === 0 && <p className="info">Aucune compétition disponible.</p>}
      {competitions.map((c) => (
        <button key={c.id} className="btn secondaire" style={{ margin: '6px 0' }} onClick={() => onChoisir(c.id)}>
          {c.nom}
        </button>
      ))}
    </div>
  );
}
