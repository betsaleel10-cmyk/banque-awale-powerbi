const { ids, NAV_LABELS, NAV_IDS } = require('./nav_config');
const { writeVisual, clearPageVisuals } = require('./write_visual');
const V = require('./visuals');

const PAGE = ids.marketingObjectifs;
clearPageVisuals(PAGE);
const visuals = [];

visuals.push(...V.navBar(NAV_IDS, NAV_LABELS, 'marketingObjectifs', 20));
visuals.push(V.titleTextbox(24, 70, 1300, 36, 'Marketing & Objectifs Commerciaux'));
visuals.push(V.subtitleTextbox(24, 108, 1300, 20, 'Performance des campagnes marketing et atteinte des objectifs commerciaux'));

visuals.push(V.slicer(1548, 62, 172, 76, 'Campagnes_Marketing', 'Année', { header: 'Année', mode: 'Dropdown' }));
visuals.push(V.slicer(1728, 62, 168, 76, 'Objectifs_Commerciaux', 'Type_Cible', { header: 'Cible', mode: 'Dropdown' }));

visuals.push(V.divider(24, 148, 1872, 1));

const kpiY = 160, kpiW = 450, kpiH = 110, kpiGap = 16;
const kx = i => 24 + i * (kpiW + kpiGap);
visuals.push(V.kpiCard(kx(0), kpiY, kpiW, kpiH, 'Campagnes_Marketing', 'Nombre de Campagnes', 'Campagnes Menées', V.COLORS.navy));
visuals.push(V.kpiCard(kx(1), kpiY, kpiW, kpiH, 'Campagnes_Marketing', 'Budget Marketing Total', 'Budget Marketing Total (FCFA)', V.COLORS.gold));
visuals.push(V.kpiCard(kx(2), kpiY, kpiW, kpiH, 'Campagnes_Marketing', 'ROI Moyen Campagnes', 'ROI Moyen des Campagnes', V.COLORS.green));
visuals.push(V.kpiCard(kx(3), kpiY, kpiW, kpiH, 'Objectifs_Commerciaux', 'Taux de Réalisation Moyen', 'Taux de Réalisation Moyen des Objectifs', V.COLORS.steel));

const row1Y = 310, row1H = 420;
visuals.push(V.multiMeasureColumnChart(24, row1Y, 1080, row1H, 'Objectifs_Commerciaux', 'Année',
  [{ table: 'Objectifs_Commerciaux', name: 'Objectif Total' }, { table: 'Objectifs_Commerciaux', name: 'Réalisé Total' }],
  { title: 'Objectif vs Réalisé par Année (FCFA)' }));

visuals.push(V.tableEx(1120, row1Y, 776, row1H, [
  { table: 'Objectifs_Commerciaux', name: 'Année' },
  { table: 'Objectifs_Commerciaux', name: 'Objectif Total', isMeasure: true },
  { table: 'Objectifs_Commerciaux', name: 'Réalisé Total', isMeasure: true },
  { table: 'Objectifs_Commerciaux', name: 'Taux de Réalisation Moyen', isMeasure: true },
], { title: 'Objectifs par Année', sortColumn: { table: 'Objectifs_Commerciaux', name: 'Année' }, sortDirection: 'Ascending' }));

const row2Y = 750, row2H = 290;
visuals.push(V.barChart(24, row2Y, 916, row2H, 'Campagnes_Marketing', 'Canal', 'Campagnes_Marketing', 'Budget Marketing Total',
  { title: 'Budget Marketing par Canal (FCFA)', color: V.COLORS.gold }));
visuals.push(V.barChart(964, row2Y, 932, row2H, 'Campagnes_Marketing', 'Objectif', 'Campagnes_Marketing', 'ROI Moyen Campagnes',
  { title: 'ROI Moyen par Objectif de Campagne', color: V.COLORS.green }));

visuals.push(V.subtitleTextbox(24, 1050, 1200, 20, 'Source : Banque Awalé CI — Base de données consolidée 2021-2025 · FCFA (XOF)'));

for (const v of visuals) writeVisual(PAGE, v);
console.log(`Page 6 (Marketing & Objectifs) : ${visuals.length} visuels écrits.`);
