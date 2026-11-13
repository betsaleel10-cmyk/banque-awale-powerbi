const { ids, NAV_ORDER, NAV_LABELS, NAV_IDS } = require('./nav_config');
const { writeVisual, clearPageVisuals } = require('./write_visual');
const V = require('./visuals');

const PAGE = ids.vueEnsemble;
clearPageVisuals(PAGE);

const visuals = [];

// Nav bar
visuals.push(...V.navBar(NAV_IDS, NAV_LABELS, 'vueEnsemble', 20));

// Title + subtitle
visuals.push(V.titleTextbox(24, 70, 1200, 36, "Vue d'Ensemble Direction — Banque Awalé CI"));
visuals.push(V.subtitleTextbox(24, 108, 1200, 20, "Performance consolidée du réseau, des encours et de la qualité de service — Côte d'Ivoire · Choisir une année pour afficher les évolutions vs N-1"));

// Slicers
visuals.push(V.slicer(1548, 62, 172, 76, 'Calendrier', 'Année', { header: 'Année', mode: 'Dropdown' }));
visuals.push(V.slicer(1728, 62, 168, 76, 'Clients', 'Segment_Client', { header: 'Segment', mode: 'Dropdown' }));

visuals.push(V.divider(24, 148, 1872, 1));

// KPI strip
const kpiY = 160;
const kpiW = 296, kpiH = 130, kpiGap = 16;
const kx = i => 24 + i * (kpiW + kpiGap);
visuals.push(V.kpiCard(kx(0), kpiY, kpiW, kpiH, 'Opérations', 'Montant Net Total', 'Montant Net Total (FCFA)', V.COLORS.navy));
visuals.push(V.kpiCard(kx(1), kpiY, kpiW, kpiH, 'Opérations', 'Marge Nette %', 'Marge Nette (%)', V.COLORS.gold));
visuals.push(V.kpiCard(kx(2), kpiY, kpiW, kpiH, 'Clients', 'Nombre de Clients Actifs', 'Clients Actifs', V.COLORS.navy));
visuals.push(V.kpiCard(kx(3), kpiY, kpiW, kpiH, 'Opérations', 'Montant Net Total Évol. %', 'Évolution Montant Net vs N-1', V.COLORS.slate));
visuals.push(V.kpiCard(kx(4), kpiY, kpiW, kpiH, 'Opérations', 'Taux Annulation', "Taux d'Annulation (%)", V.COLORS.red));
visuals.push(V.kpiCard(kx(5), kpiY, kpiW, kpiH, 'Réclamations', 'Taux de Réclamations Résolues', 'Réclamations Résolues (%)', V.COLORS.green));

// Analysis row 1: trend + ranked agences
const row1Y = 310, row1H = 420;
visuals.push(V.lineChart(24, row1Y, 1120, row1H, 'Opérations', 'Calendrier', 'AnnéeMois',
  [{ table: 'Opérations', name: 'Montant Net Total' }, { table: 'Opérations', name: 'Montant Net Total N-1' }],
  { title: 'Montant Net Mensuel — Année N vs N-1 (FCFA)' }));

visuals.push(V.barChart(1160, row1Y, 736, row1H, 'Agences', 'Nom_Agence', 'Opérations', 'Montant Net Total',
  { title: 'Agences Classées par Encours Net (FCFA)', color: V.COLORS.navy }));

// Analysis row 2: category encours + agency performance table
const row2Y = 750, row2H = 290;
visuals.push(V.columnChart(24, row2Y, 900, row2H, 'Produits_Financiers', 'Catégorie', 'Produits_Financiers', 'Encours Actuel Total',
  { title: 'Encours Actuel par Catégorie de Produit (FCFA)', color: V.COLORS.steel }));

visuals.push(V.tableEx(944, row2Y, 952, row2H, [
  { table: 'Agences', name: 'Nom_Agence' },
  { table: 'Opérations', name: 'Nombre Opérations', isMeasure: true },
  { table: 'Opérations', name: 'Montant Net Total', isMeasure: true },
  { table: 'Opérations', name: 'Marge Nette %', isMeasure: true },
  { table: 'Opérations', name: 'Montant Net Total Évol. %', isMeasure: true },
], { title: 'Performance par Agence', sortMeasure: { table: 'Opérations', name: 'Montant Net Total' } }));

// Footer
visuals.push(V.subtitleTextbox(24, 1050, 1200, 20, 'Source : Banque Awalé CI — Base de données consolidée 2021-2025 · FCFA (XOF)'));

for (const v of visuals) writeVisual(PAGE, v);
console.log(`Page 1 (Vue d'Ensemble) : ${visuals.length} visuels écrits.`);
