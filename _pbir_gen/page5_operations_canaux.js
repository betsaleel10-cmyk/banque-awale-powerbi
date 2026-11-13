const { ids, NAV_LABELS, NAV_IDS } = require('./nav_config');
const { writeVisual, clearPageVisuals } = require('./write_visual');
const V = require('./visuals');

const PAGE = ids.operationsCanaux;
clearPageVisuals(PAGE);
const visuals = [];

visuals.push(...V.navBar(NAV_IDS, NAV_LABELS, 'operationsCanaux', 20));
visuals.push(V.titleTextbox(24, 70, 1300, 36, 'Opérations & Canaux'));
visuals.push(V.subtitleTextbox(24, 108, 1300, 20, "Volumes d'opérations par canal, mode de règlement et statut"));

visuals.push(V.slicer(1548, 62, 172, 76, 'Calendrier', 'Année', { header: 'Année', mode: 'Dropdown' }));
visuals.push(V.slicer(1728, 62, 168, 76, 'Opérations', 'Canal_Opération', { header: 'Canal', mode: 'Dropdown' }));

visuals.push(V.divider(24, 148, 1872, 1));

const kpiY = 160, kpiW = 361, kpiH = 110, kpiGap = 16;
const kx = i => 24 + i * (kpiW + kpiGap);
visuals.push(V.kpiCard(kx(0), kpiY, kpiW, kpiH, 'Opérations', 'Nombre Opérations', "Nombre d'Opérations", V.COLORS.navy));
visuals.push(V.kpiCard(kx(1), kpiY, kpiW, kpiH, 'Opérations', 'Montant Net Total', 'Montant Net Total (FCFA)', V.COLORS.navy));
visuals.push(V.kpiCard(kx(2), kpiY, kpiW, kpiH, 'Opérations', 'Opération Moyenne', 'Opération Moyenne (FCFA)', V.COLORS.gold));
visuals.push(V.kpiCard(kx(3), kpiY, kpiW, kpiH, 'Opérations', 'Taux Annulation', "Taux d'Annulation (%)", V.COLORS.red));
visuals.push(V.kpiCard(kx(4), kpiY, kpiW, kpiH, 'Opérations', 'Nombre Opérations Évol. %', 'Évolution Opérations vs N-1', V.COLORS.gold));

visuals.push(V.lineChart(24, 286, 1872, 280, 'Opérations', 'Calendrier', 'AnnéeMois',
  [{ table: 'Opérations', name: 'Nombre Opérations' }, { table: 'Opérations', name: 'Nombre Opérations N-1' }],
  { title: "Volume Mensuel d'Opérations — Année N vs N-1" }));

const gY1 = 582, gY2 = 828, gH1 = 230, gH2 = 210, gW = 924, gGap = 24;
visuals.push(V.columnChart(24, gY1, gW, gH1, 'Opérations', 'Canal_Opération', 'Opérations', 'Nombre Opérations',
  { title: 'Volume par Canal', color: V.COLORS.navy }));
visuals.push(V.columnChart(24 + gW + gGap, gY1, gW, gH1, 'Opérations', 'Mode_Règlement', 'Opérations', 'Montant Net Total',
  { title: 'Montant Net par Mode de Règlement (FCFA)', color: V.COLORS.gold }));
visuals.push(V.columnChart(24, gY2, gW, gH2, 'Opérations', 'Statut_Opération', 'Opérations', 'Nombre Opérations',
  { title: 'Opérations par Statut', color: V.COLORS.steel }));
visuals.push(V.columnChart(24 + gW + gGap, gY2, gW, gH2, 'Opérations', 'Période_Journée', 'Opérations', 'Nombre Opérations',
  { title: 'Opérations par Période de la Journée', color: V.COLORS.purple }));

visuals.push(V.subtitleTextbox(24, 1050, 1200, 20, 'Source : Banque Awalé CI — Base de données consolidée 2021-2025 · FCFA (XOF)'));

for (const v of visuals) writeVisual(PAGE, v);
console.log(`Page 5 (Opérations & Canaux) : ${visuals.length} visuels écrits.`);
