# Banque Awalé CI — Base de données & Tableau de bord Power BI

> 🤖 **Réalisé avec l'IA.** Je ne suis pas développeur : les mesures DAX et une partie du rapport Power BI de ce projet ont été écrites avec un assistant IA (Claude), sous ma direction. Les questions métier, les choix d'analyse, la vérification des résultats et les recommandations sont les miens.

Projet d'analyse décisionnelle pour **Banque Awalé CI**, un établissement bancaire fictif implanté en Côte d'Ivoire.
Il comprend une base de données synthétique complète (Excel) et un rapport Power BI multipages destiné à la direction générale.

> ⚠️ Toutes les données sont **synthétiques et générées aléatoirement**. Aucun client, employé, agence ou montant
> ne correspond à une personne ou à un établissement réel. La banque « Awalé CI » est une entité fictive.

**▶ [Voir la démo interactive en ligne](https://betsaleel10-cmyk.github.io/banque-awale-powerbi/)** — version web du tableau de bord,
consultable dans le navigateur sans Power BI (sélecteur d'année, comparaison N vs N-1, infobulles).

---

![Vue d'Ensemble Direction](docs/images/01-vue-ensemble-direction.png)

## Sommaire

- [Aperçu du tableau de bord](#aperçu-du-tableau-de-bord)
- [Contenu du projet](#contenu-du-projet)
- [Démarrage rapide](#démarrage-rapide)
- [La base de données](#la-base-de-données)
- [Le modèle sémantique](#le-modèle-sémantique)
- [Le rapport Power BI](#le-rapport-power-bi)
- [Conventions & choix techniques](#conventions--choix-techniques)
- [Maintenance & régénération](#maintenance--régénération)
- [Dépannage](#dépannage)

---

## Aperçu du tableau de bord

### 1. Vue d'Ensemble Direction

Page d'atterrissage : six KPI stratégiques, évolution mensuelle de l'encours net, classement des agences,
répartition de l'encours par catégorie de produit et performance comparée du réseau.

![Vue d'Ensemble Direction](docs/images/01-vue-ensemble-direction.png)

### 2. Performance Réseau d'Agences

Classement des 12 agences par encours net, détail chiffré par agence, atteinte trimestrielle des objectifs
commerciaux et volume d'opérations par type d'agence.

![Performance Réseau d'Agences](docs/images/02-performance-reseau-agences.png)

### 3. Portefeuille Clients

Valeur vie client par segment RFM, canaux d'acquisition, revenu moyen par catégorie socioprofessionnelle,
répartition Particulier / PME / Entreprise et synthèse chiffrée par segment.

![Portefeuille Clients](docs/images/03-portefeuille-clients.png)

### 4. Produits Financiers & Encours

Encours par catégorie et sous-catégorie de produit, répartition par agence et souscriptions actives.

![Produits Financiers & Encours](docs/images/04-produits-financiers-encours.png)

### 5. Opérations & Canaux

Volume mensuel d'opérations et ventilation par canal, mode de règlement, statut et période de la journée.

![Opérations & Canaux](docs/images/05-operations-canaux.png)

### 6. Marketing & Objectifs Commerciaux

Comparaison Objectif vs Réalisé par année, détail annuel des objectifs, budget marketing par canal
et retour sur investissement moyen par type de campagne.

![Marketing & Objectifs Commerciaux](docs/images/06-marketing-objectifs.png)

### 7. Qualité de Service & Réclamations

Réclamations par motif et par statut, montants remboursés, taux de résolution et taux d'annulation par canal.

![Qualité de Service & Réclamations](docs/images/07-qualite-reclamations.png)

### 8. Détail Agence (drill-through)

Page masquée, atteinte par clic droit sur un nom d'agence depuis les pages 1, 2 ou 4 : fiche d'identité,
KPI de l'agence, tendance mensuelle, effectif affecté et activité par canal.

> La capture ci-dessous montre la page hors contexte de drill-through : elle affiche donc les totaux
> du réseau. Au clic depuis une agence, tous les visuels se filtrent sur celle-ci.

![Détail Agence](docs/images/08-detail-agence.png)

---

## Contenu du projet

```
Projet Banques/
├── BanqueAwaleCI_Base_Donnees.xlsx        # Base de données source (24 feuilles, ~100 000 lignes)
├── Projet Banque Base Donnees.pbip        # Point d'entrée du projet Power BI
├── Projet Banque Base Donnees.SemanticModel/
│   └── definition/                        # Modèle sémantique au format TMDL
│       ├── model.tmdl                     # Propriétés du modèle, références de tables
│       ├── relationships.tmdl             # Relations entre tables
│       ├── expressions.tmdl               # Paramètre CheminSource (chemin du fichier Excel)
│       └── tables/*.tmdl                  # Une définition par table (colonnes, mesures, requête M)
├── Projet Banque Base Donnees.Report/
│   ├── definition/pages/                  # Une définition par page du rapport (format PBIR)
│   └── StaticResources/RegisteredResources/
│       └── BanqueAwaleTheme-*.json        # Thème personnalisé (bleu marine / or)
├── _pbir_gen/                             # Scripts Node.js de génération du rapport (outil de dev)
├── scripts/                               # Scripts Python (correction des données, export web)
├── web/                                   # Tableau de bord web : page (index.html) et données exportées (data/)
├── docs/images/                           # Captures d'écran des pages du rapport
└── README.md
```

## Démarrage rapide

**Prérequis** : Power BI Desktop (version récente supportant le format PBIP/PBIR).

1. Ouvrir `Projet Banque Base Donnees.pbip` dans Power BI Desktop
2. Cliquer sur **Actualiser** pour charger les données depuis le fichier Excel
3. Naviguer entre les pages via les onglets en bas, ou via la barre de boutons en haut de chaque page

> **Chemin du fichier source** : toutes les requêtes lisent le paramètre Power Query **`CheminSource`**
> (défini dans `definition/expressions.tmdl`). Si le projet est déplacé, modifier uniquement ce paramètre :
> **Accueil → Transformer les données → Modifier les paramètres → CheminSource**, puis **Actualiser**.

---

## La base de données

`BanqueAwaleCI_Base_Donnees.xlsx` — 24 feuilles, période couverte **2021-2025**, devise **FCFA (XOF)**, TVA **18 %**.

### Tables de faits (événements)

| Feuille | Lignes | Description |
|---|---:|---|
| `Opérations` | 15 000 | Opérations bancaires (canal, agence, conseiller, montants, marge) |
| `Détails_Opérations` | 45 000 | Lignes de détail : produits souscrits par opération |
| `Règlements` | 15 000 | Règlements associés aux opérations (mode, statut, référence) |
| `Émissions_Instruments` | 15 000 | Remise des instruments (cartes, chéquiers) : délais, satisfaction |
| `Encours` | 6 000 | Encours par produit et par agence (souscriptions, résiliations) |
| `Commandes_Partenaires` | 2 500 | Commandes auprès des prestataires (cartes, consommables, matériel) |
| `Réclamations` | 2 000 | Réclamations clients (motif, statut, montant remboursé) |
| `Objectifs_Commerciaux` | 500 | Objectifs trimestriels par agence et par employé |
| `Contrôles_Agences` | 500 | Contrôles de conformité et écarts constatés |

### Tables de dimensions (référentiels)

| Feuille | Lignes | Description |
|---|---:|---|
| `Clients` | 2 000 | Clients (KYC, segment RFM, score crédit, CLV, statut) |
| `Produits_Financiers` | 700 | Catalogue : comptes, crédits, cartes, assurance, placements |
| `Offres_Promotionnelles` | 600 | Offres commerciales (taux bonifiés, exonérations, cashback) |
| `Campagnes_Marketing` | 300 | Campagnes (canal, budget, conversions, ROI/ROAS) |
| `Employés` | 120 | Personnel (poste, agence, contrat, salaire) |
| `Partenaires_Prestataires` | 60 | Prestataires techniques et banques correspondantes |
| `Partenaires_Émetteurs` | 44 | Réseaux monétiques, opérateurs mobile money, assureurs |
| `Sous_Catégories` | 44 | Sous-catégories de produits financiers |
| `Agences` | 12 | Réseau d'agences (Abidjan + régions) |
| `Catégories_Produits` | 11 | Catégories de produits financiers |

### Tables de documentation

| Feuille | Lignes | Description |
|---|---:|---|
| `Dictionnaire_Données` | 298 | Description de chaque colonne de chaque table |
| `Relations` | 27 | Cardinalités documentées entre les tables |
| `Paramètres` | 24 | Paramètres métier (TVA, inflation, seuils RFM, régulateur…) |
| `KPI_Global` | 13 | Indicateurs consolidés 2021-2025 |
| `KPI_Annuel` | 5 | Indicateurs par année |

### Périmètre géographique

Réseau de **12 agences** : Abidjan (Plateau, Cocody, Marcory, Yopougon, Treichville, Koumassi, Adjamé)
puis Bouaké, Yamoussoukro, San-Pédro, Korhogo et Daloa. Les clients sont répartis sur l'ensemble du territoire ivoirien.

---

## Le modèle sémantique

- **Mode de stockage** : Import (depuis Excel via Power Query)
- **Culture** : `fr-FR`
- **25 tables** : 24 issues d'Excel + `Calendrier` (générée en M, marquée comme table de dates)
- **1 paramètre** : `CheminSource` (chemin du fichier Excel)
- **34 relations**, dont 9 vers le calendrier partagé
- **51 mesures DAX explicites**, avec description et format d'affichage

### Table Calendrier

Table de dates générée en Power Query (pas de dépendance Excel), couvrant **2015-01-01 → 2026-12-31**.
Colonnes : `Date`, `Année`, `Trimestre`, `NuméroMois`, `Mois` (trié par `NuméroMois`), `Jour`, `JourSemaine`, `Semaine`, `AnnéeMois`.

Elle est reliée à **9 tables d'événements uniquement** : `Opérations`, `Réclamations`, `Règlements`, `Encours`,
`Contrôles_Agences`, `Commandes_Partenaires`, `Campagnes_Marketing`, `Offres_Promotionnelles`, `Employés`.

> **Pourquoi pas toutes les tables ?** Relier le calendrier à des tables de dimension (Agences, Clients,
> Produits_Financiers…) créait des **chemins de filtrage ambigus** : Power BI pouvait atteindre une même table de faits
> par deux chemins différents (par ex. `Commandes_Partenaires` via `Partenaires_Prestataires` *et* via `Produits_Financiers`),
> ce que le moteur refuse. Voir [Dépannage](#dépannage).

### Mesures principales

| Table | Mesures |
|---|---|
| `Opérations` | Nombre Opérations · Montant Net Total · Montant Brut Total · Marge Totale · Marge Nette % · Opération Moyenne · Taux Annulation · Encours Généré Total |
| `Clients` | Nombre de Clients · Clients Actifs · Clients Premium · Revenu Mensuel Moyen · Valeur Vie Client Totale |
| `Produits_Financiers` | Nombre de Produits · Produits Actifs · Encours Actuel Total |
| `Encours` | Encours Total · Nombre de Souscriptions Actives |
| `Réclamations` | Nombre de Réclamations · Montant Remboursé Total · Taux de Réclamations Résolues |
| `Règlements` | Nombre de Règlements · Montant Réglé Total · Taux de Règlements Réglés |
| `Objectifs_Commerciaux` | Objectif Total · Réalisé Total · Taux de Réalisation Moyen |
| `Campagnes_Marketing` | Nombre de Campagnes · Budget Marketing Total · Encours Généré · ROI Moyen |
| `Agences` / `Employés` / `Détails_Opérations` | Nombre Agences · Objectif Encours Mensuel · Nombre Employés · Masse Salariale · Nombre de Lignes · Montant/Marge Ligne · Quantité Totale |

### Comparaisons temporelles

Dossier d'affichage **« Comparaisons temporelles »** (tables `Opérations` et `Réclamations`), basé sur la table `Calendrier` :

| Mesure de base | N-1 | Évol. % | Cumul Annuel |
|---|:-:|:-:|:-:|
| Montant Net Total | ✓ | ✓ | ✓ |
| Marge Totale | ✓ | ✓ | ✓ |
| Nombre Opérations | ✓ | ✓ | ✓ |
| Nombre de Réclamations | ✓ | ✓ | ✓ |

- **N-1** : même période l'année précédente (`SAMEPERIODLASTYEAR`) ; **Évol. %** : (N − N-1) / N-1 ; **Cumul Annuel** : depuis le 1er janvier (`TOTALYTD`).
- Ces mesures ne s'affichent que si **une seule année** est dans le contexte (segment, filtre ou axe `Calendrier[Année]`,
  ou axe mensuel) : sans filtre, « N-1 » couvrirait toute la période et l'évolution serait trompeuse.
- Utiliser les colonnes de `Calendrier` (et non les dates des tables de faits) dans les axes et segments.
- Valeurs de contrôle — Montant Net Total, évolution annuelle : 2022 **+3,5 %** · 2023 **−0,7 %** · 2024 **−0,9 %** · 2025 **+2,1 %**.

---

## Le rapport Power BI

**8 pages** (canevas 1920 × 1080), navigation par boutons présente en haut de chaque page.

| # | Page | Contenu |
|---|---|---|
| 1 | **Vue d'Ensemble Direction** | 6 KPI stratégiques, évolution mensuelle de l'encours, classement des agences, encours par catégorie, performance par agence |
| 2 | **Performance Réseau d'Agences** | Classement par encours, détail par agence, taux de réalisation des objectifs, volume par type d'agence |
| 3 | **Portefeuille Clients** | CLV par segment RFM, canaux d'acquisition, revenu par CSP, répartition par segment, top clients |
| 4 | **Produits Financiers & Encours** | Encours par catégorie, top produits, encours par agence, souscriptions actives |
| 5 | **Opérations & Canaux** | Volume mensuel, répartition par canal / mode de règlement / statut / période de la journée |
| 6 | **Marketing & Objectifs Commerciaux** | Objectif vs Réalisé par année, détail des objectifs, budget par canal, ROI par objectif |
| 7 | **Qualité de Service & Réclamations** | Réclamations par motif et statut, réclamations récentes, taux d'annulation par canal |
| 8 | **Détail Agence** *(masquée)* | Page de **drill-through** : fiche agence, KPI, tendance, employés, opérations récentes |

**Drill-through** : clic droit sur un nom d'agence (pages 1, 2 ou 4) → *Explorer* → *Détail Agence*.

### Charte graphique

Thème personnalisé `BanqueAwaleTheme-*.json` — identité bancaire corporate :

| Rôle | Couleur |
|---|---|
| Primaire (volumes) | `#0F2A4A` bleu marine |
| Accent (performance) | `#C9A24D` or |
| Secondaire | `#4C7093` bleu acier · `#8C97A8` ardoise |
| Positif / Négatif | `#2E7D5B` vert · `#B0463E` brique |

Typographie Segoe UI, cartes et visuels sur fond blanc avec bordure `#E2E8F0` et coins arrondis 8 px.

---

## Version web

Un tableau de bord web, consultable sans Power BI (Mac, téléphone), reprend l'essentiel du rapport :
indicateurs de l'année avec évolution vs N-1, montant net mensuel N vs N-1 (ou cumulé), performance des 12 agences,
opérations par canal, ROI des campagnes par objectif et réclamations par motif, avec un sélecteur d'année.

- **Démo en ligne : https://betsaleel10-cmyk.github.io/banque-awale-powerbi/**
- Page : `web/index.html` · Données : `web/data/*.json`, produites par `scripts/exporter_tableau_web.py`
- La démo publique est assemblée par `scripts/construire_demo.py` (thème et moteur autonomes dans `web/autonome/`)
  et publiée automatiquement sur GitHub Pages par le workflow `.github/workflows/demo-pages.yml` à chaque modification de `web/`.
  Pour la tester en local : `python scripts/construire_demo.py` puis `python -m http.server --directory _site`.
- Les données sont **figées** : après une modification de l'Excel, relancer l'export (`exporter_tableau_web.py`) puis pousser les nouveaux fichiers JSON.
- L'encours par catégorie de produit n'y figure pas (voir Limites connues).

## Conventions & choix techniques

- **Nommage** : colonnes en `Snake_Case` (issues d'Excel), mesures en langage naturel (`Montant Net Total`)
- **Colonnes masquées** : toutes les clés techniques `ID_*` et les colonnes numériques portées par une mesure
- **Mesures explicites** : `discourageImplicitMeasures` est activé — toujours passer par une mesure, jamais par une agrégation implicite
- **Format** : montants en `#,##0" FCFA"`, taux en `0.0%`, comptages en `#,##0`

### Limites connues

- `Objectifs_Commerciaux.ID_Cible` référence soit une agence, soit un employé selon `Type_Cible` : il n'existe donc
  pas de relation directe vers `Agences`. Les analyses d'objectifs se font par `Type_Cible`, `Année` et `Trimestre`.
- **Encours incohérents** : `Produits_Financiers.Encours_Actuel_FCFA` contient des valeurs de 11 à 1 867 (plutôt des nombres
  de souscriptions que des FCFA), alors que la feuille `Encours` totalise ~188 Md FCFA et `KPI_Global` 2,26 Md. Les visuels
  « Encours Actuel par Catégorie » sont donc à interpréter avec prudence tant que ces colonnes ne sont pas clarifiées.
- `Détails_Opérations` n'a pas de relation directe vers `Opérations` (elle transite par `Émissions_Instruments`).
- Sur la page *Produits & Encours*, le filtre `Année` n'agit que sur les visuels basés sur `Encours` :
  l'« Encours Actuel » de `Produits_Financiers` est une photo à l'instant T, non historisée.
- **Auto date/heure désactivée** : les tables cachées `LocalDateTable_*` ont été supprimées et `Calendrier` est marquée
  comme table de dates. Si elles réapparaissent : *Fichier → Options → Fichier actuel → Chargement des données →
  décocher « Date/heure automatique »*.
- **ROI des campagnes** : recalibré par [`scripts/recalibrer_campagnes.py`](scripts/recalibrer_campagnes.py).
  ROI = (Encours généré × marge nette 33,05 % − Budget) / Budget, affiché en % et pondéré par le budget
  (100 % = chaque FCFA investi en rapporte 2). Le budget marketing annuel représente 10 % de la marge réalisée,
  et l'encours attribué aux campagnes environ 18 % de l'encours total de la banque.

---

## Maintenance & régénération

### Régénérer la base de données Excel

Les données ont été générées par un script Python (pandas / numpy, graine aléatoire `42` pour la reproductibilité).
Le script n'est pas conservé dans le dépôt ; les paramètres de génération sont documentés dans la feuille `Paramètres`.

Les corrections apportées depuis sont scriptées dans [`scripts/`](scripts/) (Python, dépendances `openpyxl` et `numpy`) :

| Script | Rôle |
|---|---|
| `exporter_tableau_web.py` | Exporte les agrégats du tableau de bord web dans `web/data/` (5 fichiers JSON). |
| `construire_demo.py` | Assemble la démo web autonome dans `_site/` (publiée sur GitHub Pages). |
| `recalibrer_campagnes.py` | Remet budgets, entonnoir (impressions → conversions), encours généré et ROI des campagnes à l'échelle de la banque. S'exécute une seule fois (garde-fou dans `Paramètres`). |

### Modifier le rapport

Deux approches possibles :

1. **Dans Power BI Desktop** (recommandé pour des retouches ponctuelles) — les modifications sont écrites
   directement dans les fichiers PBIR à l'enregistrement.
2. **Par script** — le dossier `_pbir_gen/` contient les générateurs Node.js utilisés pour construire le rapport :

   ```bash
   cd _pbir_gen
   node page1_vue_ensemble.js      # régénère la page 1
   node page2_reseau_agences.js    # etc.
   ```

   ⚠️ Chaque script **efface et recrée** tous les visuels de sa page : toute retouche faite dans Desktop sur cette page sera perdue.

   | Fichier | Rôle |
   |---|---|
   | `helpers.js` | Encodage des expressions PBIR (littéraux, colonnes, mesures, filtres) |
   | `visuals.js` | Constructeurs de visuels (cartes, graphiques, tables, slicers, boutons) |
   | `nav_config.js` / `page-ids.json` | Identifiants et libellés des pages |
   | `pageN_*.js` | Composition de chaque page |

### Valider les fichiers du rapport

```bash
npm install -g @microsoft/powerbi-report-authoring-cli
powerbi-report-author validate "Projet Banque Base Donnees.Report"
```

### Régénérer les captures d'écran

Les images de la section [Aperçu du tableau de bord](#aperçu-du-tableau-de-bord) sont produites
automatiquement depuis Power BI Desktop via le pont CLI :

```bash
npm install -g @microsoft/powerbi-desktop-bridge-cli

# Power BI Desktop installé depuis le Microsoft Store : indiquer l'exécutable
export PBI_DESKTOP_PATH="C:\Program Files\WindowsApps\Microsoft.MicrosoftPowerBIDesktop_<version>_x64__8wekyb3d8bbwe\bin\PBIDesktop.exe"

powerbi-desktop open "Projet Banque Base Donnees.pbip"
powerbi-desktop status                                    # récupérer le PID
powerbi-desktop reload --pid <pid>                        # après modification des fichiers PBIR
powerbi-desktop screenshot-all --pid <pid> --output-dir docs/images
```

Les fichiers sont ensuite renommés en `01-…` à `08-…` (noms ASCII, sans accent ni espace) pour que
les liens Markdown fonctionnent quel que soit le visualiseur.

> À noter : cet outil valide la structure du **rapport** (PBIR) uniquement.
> Il ne vérifie **ni le modèle sémantique (TMDL) ni le DAX** — seul Power BI Desktop détecte ces erreurs au chargement.

---

## Dépannage

### « Il existe des chemins ambigus entre X et Y »

Le calendrier (ou une autre dimension) est relié à plusieurs tables qui convergent vers une même table de faits.
**Solution** : ne relier le calendrier qu'aux tables d'événements terminales, jamais aux dimensions déjà référencées
par d'autres tables. Vérifier dans `relationships.tmdl` qu'aucune boucle ne se forme.

### « Missing_References » sur toutes les mesures d'une table

Cause fréquente : un **nom de table accentué non échappé** dans le DAX.
En DAX, un nom contenant `é`, `è`, `ô`, un espace ou un caractère spécial **doit être entre guillemets simples** :

```dax
-- ❌ Échoue
COUNTROWS(Opérations)
SUM(Réclamations[Montant_Remboursé_FCFA])

-- ✅ Correct
COUNTROWS('Opérations')
SUM('Réclamations'[Montant_Remboursé_FCFA])
```

Les références **entre mesures** utilisent les crochets seuls, sans nom de table : `[Nombre Opérations]`.

### Les modifications de fichiers n'apparaissent pas dans Desktop

Cliquer sur **« Apply external changes »** dans le bandeau. Après des changements importants
(relations, mesures, thème), fermer complètement Desktop et rouvrir le `.pbip` pour forcer un rechargement à froid.

### Les visuels affichent « Sélectionner ou faire glisser les champs »

Les mesures référencées sont en erreur ; les liaisons restent intactes sur le disque.
**Ne pas enregistrer** dans cet état — corriger le modèle puis rouvrir le fichier.
