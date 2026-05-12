import './StatReseau.css';

function StatReseau({ lignes }) {
  const totalArrets = lignes.reduce((sum, l) => sum + l.arrets, 0);
  const maxArrets = lignes.reduce((max, l) => l.arrets > max.arrets ? l : max, lignes[0]);

  return (
    <div className="stat-reseau">
      <div className="stat-item">
        <span className="stat-chiffre">{lignes.length}</span>
        <span className="stat-label">lignes</span>
      </div>
      <div className="stat-item">
        <span className="stat-chiffre">{totalArrets}</span>
        <span className="stat-label">arrêts total</span>
      </div>
      <div className="stat-item">
        <span className="stat-chiffre">{maxArrets.numero}</span>
        <span className="stat-label">ligne avec le plus d'arrêts ({maxArrets.arrets})</span>
      </div>
    </div>
  );
}

export default StatReseau;  