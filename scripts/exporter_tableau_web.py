"""
Exporte les agrégats du tableau de bord web (version consultable sans Power BI).

Lit BanqueAwaleCI_Base_Donnees.xlsx et écrit dans web/data/ un fichier JSON par source,
au format {rows, meta}. Chaque fichier embarque le code de ce script dans meta, pour que
les chiffres du tableau de bord restent vérifiables.

Usage : python scripts/exporter_tableau_web.py
Dépendances : pandas, openpyxl
"""
import json
from pathlib import Path

import pandas as pd

RACINE = Path(__file__).resolve().parent.parent
EXCEL = RACINE / "BanqueAwaleCI_Base_Donnees.xlsx"
SORTIE = RACINE / "web" / "data"
CODE = Path(__file__).read_text(encoding="utf-8")


def ecrire(nom, df, entree):
    SORTIE.mkdir(parents=True, exist_ok=True)
    rows = json.loads(df.to_json(orient="records", force_ascii=False))
    meta = [
        {"label": "exporter_tableau_web.py", "value": CODE, "type": "code", "lang": "python"},
        {"label": "Entrée", "value": f"BanqueAwaleCI_Base_Donnees.xlsx, feuille(s) {entree}"},
    ]
    (SORTIE / f"{nom}.json").write_text(json.dumps({"rows": rows, "meta": meta}, ensure_ascii=False), encoding="utf-8")
    print(f"{nom}.json : {len(rows)} lignes")


def main():
    ops = pd.read_excel(EXCEL, "Opérations")
    ag = pd.read_excel(EXCEL, "Agences")
    rec = pd.read_excel(EXCEL, "Réclamations")
    camp = pd.read_excel(EXCEL, "Campagnes_Marketing")

    ops["annee"] = ops["Date_Opération"].dt.year
    ops["mois"] = ops["Date_Opération"].dt.month
    rec["annee"] = rec["Date_Réclamation"].dt.year
    rec["mois"] = rec["Date_Réclamation"].dt.month
    # Période couverte 2021-2025 (feuille Paramètres) : quelques réclamations de janvier 2026
    # portent sur des opérations de décembre 2025 et sortent du périmètre.
    rec = rec[rec["annee"].between(2021, 2025)]

    # 1. Activité mensuelle : opérations + réclamations
    m = ops.groupby(["annee", "mois"]).agg(
        montant_net=("Montant_Net_FCFA", "sum"),
        marge=("Marge_FCFA", "sum"),
        nb_operations=("ID_Opération", "count"),
        nb_annulees=("Statut_Opération", lambda s: int((s == "Annulée").sum())),
    )
    r = rec.groupby(["annee", "mois"]).agg(
        nb_reclamations=("ID_Réclamation", "count"),
        nb_resolues=("Statut_Réclamation", lambda s: int((s == "Résolue").sum())),
        montant_rembourse=("Montant_Remboursé_FCFA", "sum"),
    )
    mensuel = m.join(r, how="outer").fillna(0).reset_index()
    mensuel["periode"] = mensuel["annee"].astype(str) + "-" + mensuel["mois"].astype(str).str.zfill(2)
    mensuel = mensuel[["periode", "annee", "mois", "montant_net", "marge", "nb_operations", "nb_annulees",
                       "nb_reclamations", "nb_resolues", "montant_rembourse"]].astype(
        {c: "int64" for c in ["annee", "mois", "montant_net", "marge", "nb_operations", "nb_annulees",
                              "nb_reclamations", "nb_resolues", "montant_rembourse"]})
    ecrire("activite_mensuelle", mensuel, "Opérations, Réclamations")

    # 2. Agences par année
    a = ops.merge(ag[["ID_Agence", "Nom_Agence", "Ville", "Type_Agence"]], on="ID_Agence", how="left")
    agences = a.groupby(["annee", "Nom_Agence", "Ville", "Type_Agence"]).agg(
        montant_net=("Montant_Net_FCFA", "sum"),
        marge=("Marge_FCFA", "sum"),
        nb_operations=("ID_Opération", "count"),
    ).reset_index().rename(columns={"Nom_Agence": "agence", "Ville": "ville", "Type_Agence": "type_agence"})
    agences["agence"] = agences["agence"].str.replace("Banque Awalé CI ", "", regex=False)
    agences[["montant_net", "marge"]] = agences[["montant_net", "marge"]].round().astype("int64")
    ecrire("agences_annuel", agences, "Opérations, Agences")

    # 3. Canaux par année
    canaux = ops.groupby(["annee", "Canal_Opération"]).agg(
        nb_operations=("ID_Opération", "count"),
        montant_net=("Montant_Net_FCFA", "sum"),
    ).reset_index().rename(columns={"Canal_Opération": "canal"})
    canaux["montant_net"] = canaux["montant_net"].round().astype("int64")
    ecrire("canaux_annuel", canaux, "Opérations")

    # 4. Campagnes marketing par année et objectif (revenu = budget x ROAS)
    camp["revenu"] = camp["Budget_FCFA"] * camp["ROAS"]
    campagnes = camp.groupby(["Année", "Objectif"]).agg(
        nb_campagnes=("ID_Campagne", "count"),
        budget=("Budget_FCFA", "sum"),
        revenu=("revenu", "sum"),
        encours_genere=("Encours_Généré_FCFA", "sum"),
    ).reset_index().rename(columns={"Année": "annee", "Objectif": "objectif"})
    campagnes["revenu"] = campagnes["revenu"].round().astype("int64")
    ecrire("campagnes_objectif", campagnes, "Campagnes_Marketing")

    # 5. Réclamations par motif et par année
    # (L'encours par catégorie n'est pas exporté : Produits_Financiers.Encours_Actuel_FCFA contient
    #  des valeurs de 11 à 1 867, qui ressemblent à des nombres de souscriptions plutôt qu'à des FCFA.)
    motifs = rec.groupby(["annee", "Motif_Réclamation"]).agg(
        nb_reclamations=("ID_Réclamation", "count"),
        nb_resolues=("Statut_Réclamation", lambda s: int((s == "Résolue").sum())),
        montant_rembourse=("Montant_Remboursé_FCFA", "sum"),
    ).reset_index().rename(columns={"Motif_Réclamation": "motif"})
    motifs["montant_rembourse"] = motifs["montant_rembourse"].round().astype("int64")
    ecrire("reclamations_motif", motifs, "Réclamations")


if __name__ == "__main__":
    main()
