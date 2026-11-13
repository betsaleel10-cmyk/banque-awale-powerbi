"""
Recalibrage de la feuille Campagnes_Marketing de BanqueAwaleCI_Base_Donnees.xlsx.

Problème corrigé
----------------
Dans la base d'origine, les campagnes étaient générées sans lien avec la taille de la banque :
  - budget marketing total ~7,7 Md FCFA, soit ~10x la marge totale de la banque (0,75 Md) ;
  - encours attribué aux campagnes ~321 Md FCFA, soit ~140x l'encours total réalisé (2,26 Md) ;
  - ROI = Encours / Budget - 1, c.-à-d. un encours (un stock) comparé à une dépense : jusqu'à 2 700x.

Méthode
-------
1. Budget : chaque année, le budget marketing total est ramené à BUDGET_PCT_MARGE de la marge réalisée
   (feuille KPI_Annuel). La répartition relative entre campagnes est conservée.
2. ROI : tiré aléatoirement selon l'objectif de la campagne (moyennes réalistes, quelques campagnes
   déficitaires), avec ROI = (Encours généré x marge nette - Budget) / Budget.
   La marge nette est celle de la banque (KPI_Global, « Marge nette moyenne (%) »).
3. Entonnoir : Encours généré -> Conversions (encours moyen par conversion selon l'objectif)
   -> Clics (via Taux_Conversion_%) -> Impressions (via Taux_Clic_%). Les taux d'origine sont conservés.
4. ROAS = revenu généré / budget = ROI + 1.

Le script est reproductible (graine 42) et ne s'exécute qu'une fois : s'il trouve la ligne
« Formule ROI campagnes » dans Paramètres, il s'arrête sans rien modifier. Il met aussi à jour
les feuilles Paramètres et Dictionnaire_Données.

Usage : python scripts/recalibrer_campagnes.py [chemin_du_fichier.xlsx]
Dépendances : openpyxl, numpy
"""
import sys
from pathlib import Path

import numpy as np
from openpyxl import load_workbook

FICHIER = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / "BanqueAwaleCI_Base_Donnees.xlsx"
GRAINE = 42
BUDGET_PCT_MARGE = 0.10  # budget marketing annuel = 10 % de la marge réalisée

# ROI moyen visé par objectif (1.0 = 100 % : chaque FCFA investi en rapporte 2)
ROI_MOYEN = {
    "Souscription Crédit": 1.6,
    "Souscription Produit Épargne": 1.2,
    "Fidélisation": 1.0,
    "Acquisition de Nouveaux Clients": 0.8,
    "Adoption Mobile Banking": 0.5,
    "Notoriété de Marque": 0.1,
}
DISPERSION_ROI = 0.45  # écart-type du log-multiplicateur

# Encours moyen apporté par conversion, selon l'objectif (FCFA)
ENCOURS_PAR_CONVERSION = {
    "Souscription Crédit": 400_000,
    "Souscription Produit Épargne": 200_000,
    "Fidélisation": 150_000,
    "Acquisition de Nouveaux Clients": 100_000,
    "Adoption Mobile Banking": 30_000,
    "Notoriété de Marque": 50_000,
}

DESCRIPTIONS = {
    "Nom_Campagne": "Nom commercial de la campagne marketing",
    "Canal": "Canal de diffusion de la campagne (TV, radio, réseaux sociaux, SMS…)",
    "Objectif": "Objectif commercial visé par la campagne",
    "Public_Cible": "Segment de clientèle ciblé (Particulier, PME, Entreprise…)",
    "Année": "Année de lancement de la campagne",
    "Budget_FCFA": "Budget dépensé pour la campagne, en Francs CFA (XOF)",
    "Impressions": "Nombre d'affichages / expositions de la campagne",
    "Clics": "Nombre d'interactions (clics, appels, visites) générées",
    "Conversions": "Nombre de souscriptions ou ouvertures attribuées à la campagne",
    "Taux_Clic_%": "Clics / Impressions, en pourcentage",
    "Taux_Conversion_%": "Conversions / Clics, en pourcentage",
    "Encours_Généré_FCFA": "Encours (dépôts, crédits, placements) attribué à la campagne, en FCFA",
    "ROI": "Retour sur investissement : (Encours généré x marge nette - Budget) / Budget. 1,0 = +100 %",
    "ROAS": "Revenu généré / Budget (= ROI + 1)",
}


def lire_feuille(ws):
    entetes = [c.value for c in ws[1]]
    return entetes, {nom: i for i, nom in enumerate(entetes)}


def main():
    wb = load_workbook(FICHIER)
    rng = np.random.default_rng(GRAINE)

    # Garde-fou : le recalibrage s'applique aux données brutes, une seule fois
    deja_fait = any(r[0] == "Formule ROI campagnes" for r in wb["Paramètres"].iter_rows(values_only=True))
    if deja_fait:
        print("Fichier déjà recalibré (voir feuille Paramètres) : aucune modification.")
        return

    # --- Référentiels de la banque
    _, kg = lire_feuille(wb["KPI_Global"])
    marge_nette = next(r[kg["Valeur"]] for r in wb["KPI_Global"].iter_rows(min_row=2, values_only=True)
                       if r[kg["Indicateur"]] == "Marge nette moyenne (%)") / 100
    _, ka = lire_feuille(wb["KPI_Annuel"])
    marge_annuelle = {r[ka["Année"]]: r[ka["Marge_Réalisée_FCFA"]]
                      for r in wb["KPI_Annuel"].iter_rows(min_row=2, values_only=True)}

    # --- Campagnes
    ws = wb["Campagnes_Marketing"]
    _, col = lire_feuille(ws)
    lignes = list(ws.iter_rows(min_row=2))

    budget_par_annee = {}
    for r in lignes:
        a = r[col["Année"]].value
        budget_par_annee[a] = budget_par_annee.get(a, 0) + r[col["Budget_FCFA"]].value

    for r in lignes:
        annee = r[col["Année"]].value
        objectif = r[col["Objectif"]].value
        taux_clic = r[col["Taux_Clic_%"]].value / 100
        taux_conv = r[col["Taux_Conversion_%"]].value / 100

        # 1. Budget remis à l'échelle de la banque (arrondi au millier)
        facteur = BUDGET_PCT_MARGE * marge_annuelle[annee] / budget_par_annee[annee]
        budget = max(50_000, round(r[col["Budget_FCFA"]].value * facteur, -3))

        # 2. ROI tiré selon l'objectif (moyenne conservée, plancher -90 %)
        m = ROI_MOYEN[objectif]
        mult = rng.lognormal(-DISPERSION_ROI ** 2 / 2, DISPERSION_ROI)
        roi_cible = min(max((1 + m) * mult - 1, -0.9), 5.0)

        # 3. Entonnoir
        encours = round(budget * (1 + roi_cible) / marge_nette, -3)
        epc = ENCOURS_PAR_CONVERSION[objectif] * rng.lognormal(-0.3 ** 2 / 2, 0.3)
        conversions = max(1, round(encours / epc))
        clics = max(conversions, round(conversions / taux_conv))
        impressions = max(clics, round(clics / taux_clic))

        roi = round(encours * marge_nette / budget - 1, 2)

        r[col["Budget_FCFA"]].value = int(budget)
        r[col["Encours_Généré_FCFA"]].value = int(encours)
        r[col["Conversions"]].value = int(conversions)
        r[col["Clics"]].value = int(clics)
        r[col["Impressions"]].value = int(impressions)
        r[col["ROI"]].value = roi
        r[col["ROAS"]].value = round(roi + 1, 2)

    # --- Paramètres (ajout ou mise à jour)
    wp = wb["Paramètres"]
    params = {
        "Budget marketing annuel (% de la marge réalisée)": f"{BUDGET_PCT_MARGE:.0%}",
        "Marge nette appliquée à l'encours généré (ROI campagnes)": f"{marge_nette:.2%}".replace(".", ","),
        "Formule ROI campagnes": "(Encours_Généré x Marge nette - Budget) / Budget",
    }
    existants = {wp.cell(i, 1).value: i for i in range(2, wp.max_row + 1)}
    for nom, val in params.items():
        i = existants.get(nom, wp.max_row + 1)
        wp.cell(i, 1).value, wp.cell(i, 2).value = nom, val

    # --- Dictionnaire de données
    wd = wb["Dictionnaire_Données"]
    for i in range(2, wd.max_row + 1):
        if wd.cell(i, 1).value == "Campagnes_Marketing" and wd.cell(i, 2).value in DESCRIPTIONS:
            wd.cell(i, 4).value = DESCRIPTIONS[wd.cell(i, 2).value]

    wb.save(FICHIER)
    print(f"Recalibrage terminé : {len(lignes)} campagnes, marge nette {marge_nette:.2%}")


if __name__ == "__main__":
    main()
