const fs = require('fs');
const path = require('path');
const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'page-ids.json')));

const NAV_ORDER = ['vueEnsemble', 'reseauAgences', 'portefeuilleClients', 'produitsEncours', 'operationsCanaux', 'marketingObjectifs', 'qualiteReclamations'];
const NAV_LABELS = {
  vueEnsemble: "Vue d'Ensemble",
  reseauAgences: "Réseau d'Agences",
  portefeuilleClients: "Portefeuille Clients",
  produitsEncours: "Produits & Encours",
  operationsCanaux: "Opérations & Canaux",
  marketingObjectifs: "Marketing & Objectifs",
  qualiteReclamations: "Qualité & Réclamations",
};
const NAV_IDS = {};
for (const k of NAV_ORDER) NAV_IDS[k] = ids[k];

module.exports = { ids, NAV_ORDER, NAV_LABELS, NAV_IDS };
