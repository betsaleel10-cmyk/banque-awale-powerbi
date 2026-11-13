const { ids, NAV_LABELS, NAV_IDS } = require('./nav_config');
const { writeVisual, clearPageVisuals } = require('./write_visual');
const V = require('./visuals');

const PAGE = ids.portefeuilleClients;
clearPageVisuals(PAGE);
const visuals = [];

visuals.push(...V.navBar(NAV_IDS, NAV_LABELS, 'portefeuilleClients', 20));
visuals.push(V.titleTextbox(24, 70, 1300, 36, 'Portefeuille Clients'));
visuals.push(V.subtitleTextbox(24, 108, 1300, 20, 'Segmentation, valeur vie client et comportement des clients de la banque'));

visuals.push(V.slicer(1368, 62, 168, 76, 'Clients', 'Canal_Acquisition', { header: 'Canal', mode: 'Dropdown' }));
visuals.push(V.slicer(1548, 62, 168, 76, 'Clients', 'Segment_Client', { header: 'Segment', mode: 'Dropdown' }));
visuals.push(V.slicer(1728, 62, 168, 76, 'Clients', 'Statut', { header: 'Statut', mode: 'Dropdown' }));

visuals.push(V.divider(24, 148, 1872, 1));

const kpiY = 160, kpiW = 450, kpiH = 110, kpiGap = 16;
const kx = i => 24 + i * (kpiW + kpiGap);
visuals.push(V.kpiCard(kx(0), kpiY, kpiW, kpiH, 'Clients', 'Nombre de Clients', 'Nombre de Clients', V.COLORS.navy));
visuals.push(V.kpiCard(kx(1), kpiY, kpiW, kpiH, 'Clients', 'Nombre de Clients Actifs', 'Clients Actifs', V.COLORS.green));
visuals.push(V.kpiCard(kx(2), kpiY, kpiW, kpiH, 'Clients', 'Nombre de Clients Premium', 'Clients Premium', V.COLORS.gold));
visuals.push(V.kpiCard(kx(3), kpiY, kpiW, kpiH, 'Clients', 'Valeur Vie Client Totale', 'Valeur Vie Client Totale (FCFA)', V.COLORS.navy));

visuals.push(V.barChart(24, 286, 1872, 320, 'Clients', 'Segment_RFM', 'Clients', 'Valeur Vie Client Totale',
  { title: 'Valeur Vie Client Totale par Segment RFM (FCFA)', color: V.COLORS.navy }));

const supY = 622, supH = 220, supW = 612, supGap = 16;
visuals.push(V.columnChart(24, supY, supW, supH, 'Clients', 'Canal_Acquisition', 'Clients', 'Nombre de Clients',
  { title: "Clients par Canal d'Acquisition", color: V.COLORS.steel }));
visuals.push(V.columnChart(24 + supW + supGap, supY, supW, supH, 'Clients', 'Catégorie_Socioprofessionnelle', 'Clients', 'Revenu Mensuel Moyen',
  { title: 'Revenu Mensuel Moyen par CSP (FCFA)', color: V.COLORS.gold }));
visuals.push(V.columnChart(24 + 2 * (supW + supGap), supY, supW, supH, 'Clients', 'Segment_Client', 'Clients', 'Nombre de Clients',
  { title: 'Clients par Segment (Particulier / PME / Entreprise)', color: V.COLORS.purple }));

visuals.push(V.tableEx(24, 858, 1872, 182, [
  { table: 'Clients', name: 'Segment_RFM' },
  { table: 'Clients', name: 'Nombre de Clients', isMeasure: true },
  { table: 'Clients', name: 'Nombre de Clients Actifs', isMeasure: true },
  { table: 'Clients', name: 'Nombre de Clients Premium', isMeasure: true },
  { table: 'Clients', name: 'Revenu Mensuel Moyen', isMeasure: true },
  { table: 'Clients', name: 'Valeur Vie Client Totale', isMeasure: true },
], { title: 'Synthèse par Segment RFM', sortMeasure: { table: 'Clients', name: 'Valeur Vie Client Totale' } }));

visuals.push(V.subtitleTextbox(24, 1050, 1200, 20, 'Source : Banque Awalé CI — Base de données consolidée 2021-2025 · FCFA (XOF)'));

for (const v of visuals) writeVisual(PAGE, v);
console.log(`Page 3 (Portefeuille Clients) : ${visuals.length} visuels écrits.`);
