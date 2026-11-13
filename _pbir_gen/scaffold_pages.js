const fs = require('fs');
const path = require('path');
const { PAGE_SCHEMA } = require('./helpers');

const REPORT_DIR = path.resolve(__dirname, '..', 'Projet Banque Base Donnees.Report');
const PAGES_DIR = path.join(REPORT_DIR, 'definition', 'pages');
const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'page-ids.json')));

const PAGE_META = [
  { key: 'vueEnsemble', displayName: "Vue d'Ensemble Direction" },
  { key: 'reseauAgences', displayName: "Performance Réseau d'Agences" },
  { key: 'portefeuilleClients', displayName: "Portefeuille Clients" },
  { key: 'produitsEncours', displayName: "Produits Financiers & Encours" },
  { key: 'operationsCanaux', displayName: "Opérations & Canaux" },
  { key: 'marketingObjectifs', displayName: "Marketing & Objectifs Commerciaux" },
  { key: 'qualiteReclamations', displayName: "Qualité de Service & Réclamations" },
];
const DRILLTHROUGH_META = { key: 'detailAgence', displayName: "Détail Agence" };

function ensurePage(key, displayName, extra = {}) {
  const id = ids[key];
  const dir = path.join(PAGES_DIR, id);
  const visualsDir = path.join(dir, 'visuals');
  fs.mkdirSync(visualsDir, { recursive: true });
  const pagePath = path.join(dir, 'page.json');
  let existing = {};
  if (fs.existsSync(pagePath)) {
    existing = JSON.parse(fs.readFileSync(pagePath, 'utf-8'));
  }
  const page = {
    "$schema": PAGE_SCHEMA,
    name: id,
    displayName,
    displayOption: "FitToPage",
    height: 1080,
    width: 1920,
    ...extra,
  };
  fs.writeFileSync(pagePath, JSON.stringify(page, null, 2));
  return id;
}

for (const p of PAGE_META) ensurePage(p.key, p.displayName);
ensurePage(DRILLTHROUGH_META.key, DRILLTHROUGH_META.displayName);

const pageOrder = [...PAGE_META.map(p => ids[p.key]), ids[DRILLTHROUGH_META.key]];
const pagesJson = {
  "$schema": "https://developer.microsoft.com/json-schemas/fabric/item/report/definition/pagesMetadata/1.1.0/schema.json",
  pageOrder,
  activePageName: ids.vueEnsemble,
};
fs.writeFileSync(path.join(PAGES_DIR, 'pages.json'), JSON.stringify(pagesJson, null, 2));

console.log('Pages scaffolded:', pageOrder);
