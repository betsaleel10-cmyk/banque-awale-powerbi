const { ids, NAV_LABELS, NAV_IDS } = require('./nav_config');
const { writeVisual, clearPageVisuals } = require('./write_visual');
const V = require('./visuals');

const PAGE = ids.produitsEncours;
clearPageVisuals(PAGE);
const visuals = [];

visuals.push(...V.navBar(NAV_IDS, NAV_LABELS, 'produitsEncours', 20));
visuals.push(V.titleTextbox(24, 70, 1300, 36, 'Produits Financiers & Encours'));
visuals.push(V.subtitleTextbox(24, 108, 1300, 20, 'Catalogue de produits, encours actifs et souscriptions par catégorie et par agence'));

visuals.push(V.slicer(1548, 62, 172, 76, 'Calendrier', 'Année', { header: 'Année', mode: 'Dropdown' }));
visuals.push(V.slicer(1728, 62, 168, 76, 'Produits_Financiers', 'Catégorie', { header: 'Catégorie', mode: 'Dropdown' }));

visuals.push(V.divider(24, 148, 1872, 1));

const kpiY = 160, kpiW = 450, kpiH = 110, kpiGap = 16;
const kx = i => 24 + i * (kpiW + kpiGap);
visuals.push(V.kpiCard(kx(0), kpiY, kpiW, kpiH, 'Produits_Financiers', 'Nombre de Produits Financiers', 'Produits au Catalogue', V.COLORS.navy));
visuals.push(V.kpiCard(kx(1), kpiY, kpiW, kpiH, 'Produits_Financiers', 'Nombre de Produits Actifs', 'Produits Actifs', V.COLORS.green));
visuals.push(V.kpiCard(kx(2), kpiY, kpiW, kpiH, 'Produits_Financiers', 'Encours Actuel Total', 'Encours Actuel Total (FCFA)', V.COLORS.gold));
visuals.push(V.kpiCard(kx(3), kpiY, kpiW, kpiH, 'Encours', 'Nombre de Souscriptions Actives', 'Souscriptions Actives', V.COLORS.steel));

const row1Y = 310, row1H = 420;
visuals.push(V.barChart(24, row1Y, 1080, row1H, 'Produits_Financiers', 'Catégorie', 'Produits_Financiers', 'Encours Actuel Total',
  { title: 'Encours Actuel par Catégorie de Produit (FCFA)', color: V.COLORS.navy }));

visuals.push(V.tableEx(1120, row1Y, 776, row1H, [
  { table: 'Produits_Financiers', name: 'Sous_Catégorie' },
  { table: 'Produits_Financiers', name: 'Nombre de Produits Financiers', isMeasure: true },
  { table: 'Produits_Financiers', name: 'Nombre de Produits Actifs', isMeasure: true },
  { table: 'Produits_Financiers', name: 'Encours Actuel Total', isMeasure: true },
], { title: 'Encours par Sous-Catégorie', sortMeasure: { table: 'Produits_Financiers', name: 'Encours Actuel Total' } }));

const row2Y = 750, row2H = 290;
visuals.push(V.columnChart(24, row2Y, 916, row2H, 'Agences', 'Nom_Agence', 'Encours', 'Encours Total',
  { title: 'Encours Total par Agence (FCFA)', color: V.COLORS.steel }));
visuals.push(V.columnChart(964, row2Y, 932, row2H, 'Produits_Financiers', 'Catégorie', 'Encours', 'Nombre de Souscriptions Actives',
  { title: 'Souscriptions Actives par Catégorie de Produit', color: V.COLORS.purple }));

visuals.push(V.subtitleTextbox(24, 1050, 1200, 20, 'Source : Banque Awalé CI — Base de données consolidée 2021-2025 · FCFA (XOF)'));

for (const v of visuals) writeVisual(PAGE, v);
console.log(`Page 4 (Produits & Encours) : ${visuals.length} visuels écrits.`);
