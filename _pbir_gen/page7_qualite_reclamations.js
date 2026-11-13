const { ids, NAV_LABELS, NAV_IDS } = require('./nav_config');
const { writeVisual, clearPageVisuals } = require('./write_visual');
const V = require('./visuals');

const PAGE = ids.qualiteReclamations;
clearPageVisuals(PAGE);
const visuals = [];

visuals.push(...V.navBar(NAV_IDS, NAV_LABELS, 'qualiteReclamations', 20));
visuals.push(V.titleTextbox(24, 70, 1300, 36, 'Qualité de Service & Réclamations'));
visuals.push(V.subtitleTextbox(24, 108, 1300, 20, 'Suivi des réclamations clients, motifs, résolution et indicateurs de risque opérationnel'));

visuals.push(V.slicer(1548, 62, 172, 76, 'Calendrier', 'Année', { header: 'Année', mode: 'Dropdown' }));
visuals.push(V.slicer(1728, 62, 168, 76, 'Réclamations', 'Statut_Réclamation', { header: 'Statut', mode: 'Dropdown' }));

visuals.push(V.divider(24, 148, 1872, 1));

const kpiY = 160, kpiW = 361, kpiH = 110, kpiGap = 16;
const kx = i => 24 + i * (kpiW + kpiGap);
visuals.push(V.kpiCard(kx(0), kpiY, kpiW, kpiH, 'Réclamations', 'Nombre de Réclamations', 'Réclamations Enregistrées', V.COLORS.red));
visuals.push(V.kpiCard(kx(1), kpiY, kpiW, kpiH, 'Réclamations', 'Montant Remboursé Total', 'Montant Remboursé Total (FCFA)', V.COLORS.gold));
visuals.push(V.kpiCard(kx(2), kpiY, kpiW, kpiH, 'Réclamations', 'Taux de Réclamations Résolues', 'Réclamations Résolues (%)', V.COLORS.green));
visuals.push(V.kpiCard(kx(3), kpiY, kpiW, kpiH, 'Règlements', 'Taux de Règlements Réglés', 'Règlements Aboutis (%)', V.COLORS.navy));
visuals.push(V.kpiCard(kx(4), kpiY, kpiW, kpiH, 'Réclamations', 'Nombre de Réclamations Évol. %', 'Évolution Réclamations vs N-1', V.COLORS.red));

const row1Y = 310, row1H = 420;
visuals.push(V.barChart(24, row1Y, 1000, row1H, 'Réclamations', 'Motif_Réclamation', 'Réclamations', 'Nombre de Réclamations',
  { title: 'Réclamations par Motif', color: V.COLORS.red }));

visuals.push(V.tableEx(1040, row1Y, 856, row1H, [
  { table: 'Réclamations', name: 'Motif_Réclamation' },
  { table: 'Réclamations', name: 'Nombre de Réclamations', isMeasure: true },
  { table: 'Réclamations', name: 'Montant Remboursé Total', isMeasure: true },
  { table: 'Réclamations', name: 'Taux de Réclamations Résolues', isMeasure: true },
], { title: 'Détail par Motif de Réclamation', sortMeasure: { table: 'Réclamations', name: 'Nombre de Réclamations' } }));

const row2Y = 750, row2H = 290;
visuals.push(V.columnChart(24, row2Y, 916, row2H, 'Réclamations', 'Statut_Réclamation', 'Réclamations', 'Nombre de Réclamations',
  { title: 'Réclamations par Statut', color: V.COLORS.steel }));
visuals.push(V.columnChart(964, row2Y, 932, row2H, 'Opérations', 'Canal_Opération', 'Opérations', 'Taux Annulation',
  { title: "Taux d'Annulation par Canal d'Opération (%)", color: V.COLORS.purple }));

visuals.push(V.subtitleTextbox(24, 1050, 1200, 20, 'Source : Banque Awalé CI — Base de données consolidée 2021-2025 · FCFA (XOF)'));

for (const v of visuals) writeVisual(PAGE, v);
console.log(`Page 7 (Qualité & Réclamations) : ${visuals.length} visuels écrits.`);
