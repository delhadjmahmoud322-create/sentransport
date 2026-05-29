import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './Carte.css';

// 🐛 Correction du bug des icônes Leaflet avec Webpack/React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cloudflare.com',
    iconUrl: 'https://cloudflare.com',
    shadowUrl: 'https://cloudflare.com',
});

// 📐 Formule de Haversine pour calculer la distance entre 2 points GPS (en km)
function calculerDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Rayon de la Terre en km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) *
        Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

function Carte() {
    const [arrets, setArrets] = useState([]);
    const [positionUtilisateur, setPositionUtilisateur] = useState(null);
    const [arretProche, setArretProche] = useState(null);
    
    // Coordonnées de centrage par défaut : Dakar
    const DAKAR = [14.6928, -17.4467];

    // 1️⃣ Charger les arrêts depuis l'API Flask
    useEffect(() => {
        fetch("http://localhost:5000/arrets")
            .then(r => r.json())
            .then(data => setArrets(data))
            .catch(err => console.error("Erreur chargement arrêts :", err));
    }, []);

    // 2️⃣ Demander la Géolocalisation au navigateur
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                pos => {
                    setPositionUtilisateur([
                        pos.coords.latitude,
                        pos.coords.longitude
                    ]);
                },
                () => console.log("Géolocalisation refusée par l'utilisateur.")
            );
        }
    }, []);

    // 3️⃣ Trouver l'arrêt le plus proche de l'utilisateur
    useEffect(() => {
        if (positionUtilisateur && arrets.length > 0) {
            let proche = null;
            let dMin = Infinity;

            arrets.forEach(a => {
                const d = calculerDistance(
                    positionUtilisateur[0],
                    positionUtilisateur[1],
                    a.lat,
                    a.lon
                );
                if (d < dMin) {
                    dMin = d;
                    proche = { ...a, distance: d };
                }
            });
            setArretProche(proche);
        }
    }, [positionUtilisateur, arrets]);

    return (
        <div className="carte-container">
            <h2 className="carte-titre">Carte des arrêts</h2>
            
            {/* Affichage textuel de l'arrêt le plus proche */}
            {arretProche && (
                <p className="arret-proche">
                    Arrêt le plus proche : <strong>{arretProche.nom}</strong> ({arretProche.distance.toFixed(1)} km)
                </p>
            )}

            {/* Conteneur de la Carte Leaflet */}
            <MapContainer center={DAKAR} zoom={13} className="carte">
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a> contributors'
                />
                
                {/* Marqueurs pour chaque arrêt de bus */}
                {arrets.map(a => (
                    <Marker key={a.id} position={[a.lat, a.lon]}>
                        <Popup>
                            <strong>{a.nom}</strong> <br />
                            Lignes : {a.lignes.join(", ")}
                        </Popup>
                    </Marker>
                ))}

                {/* Marqueur de position de l'utilisateur */}
                {positionUtilisateur && (
                    <Marker position={positionUtilisateur}>
                        <Popup>Vous êtes ici 📍</Popup>
                    </Marker>
                )}
            </MapContainer>
        </div>
    );
}

export default Carte;
