import json
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# Charger les données depuis le fichier JSON
with open("lignes_ddd.json", "r", encoding="utf-8") as f:
    lignes = json.load(f)

# Charger les arrêts depuis le fichier JSON (Nécessaire pour le Lab 6)
try:
    with open("arrets.json", "r", encoding="utf-8") as f:
        arrets = json.load(f)   
except (json.JSONDecodeError, FileNotFoundError):
    arrets = []

@app.route("/arrets")
def get_arrets():
    return jsonify(arrets)    

# ----------------------------
# ROUTE ACCUEIL
# ----------------------------
@app.route("/")
def accueil():
    return jsonify({
        "message": "Bienvenue sur l'API SenTransport !",
        "endpoints": ["/lignes", "/lignes/<id>", "/arrets", "/stats", "/lignes/recherche?q="]
    })

# ----------------------------
# LISTE DES LIGNES
# ----------------------------
@app.route("/lignes")
def get_lignes():
    return jsonify(lignes)

# ----------------------------
# UNE LIGNE PAR ID
# ----------------------------
@app.route("/lignes/<int:ligne_id>")
def get_ligne(ligne_id):
    ligne = next((l for l in lignes if l["id"] == ligne_id), None)

    if ligne is None:
        return jsonify({"erreur": "Ligne non trouvée"}), 404

    return jsonify(ligne)

# =========================================================
# EXERCICE 1 : TOUS LES ARRETS SANS DOUBLONS (Renommé pour éviter le conflit)
# =========================================================
@app.route("/arrets/liste")
def get_arrets_liste():
    tous_arrets = set()  # set = supprime automatiquement les doublons

    for ligne in lignes:
        for arret in ligne["listeArrets"]:
            tous_arrets.add(arret)

    return jsonify(list(tous_arrets))


# =========================================================
# EXERCICE 2 : STATISTIQUES
# =========================================================
@app.route("/stats")
def get_stats():
    total_lignes = len(lignes)

    total_arrets = sum(ligne["arrets"] for ligne in lignes)

    ligne_max = max(lignes, key=lambda l: l["arrets"])

    return jsonify({
        "total_lignes": total_lignes,
        "total_arrets": total_arrets,
        "ligne_max_arrets": {
            "numero": ligne_max["numero"],
            "arrets": ligne_max["arrets"]
        }
    })


# =========================================================
# EXERCICE 3 : RECHERCHE DE LIGNES
# =========================================================
@app.route("/lignes/recherche")
def rechercher_lignes():
    q = request.args.get("q", "").lower()

    resultats = [
        ligne for ligne in lignes
        if q in ligne["depart"].lower() or q in ligne["arrivee"].lower()
    ]

    return jsonify(resultats)


# ----------------------------
# LANCEMENT DU SERVEUR
# ----------------------------
if __name__ == "__main__":
    app.run(debug=True, port=5000)
