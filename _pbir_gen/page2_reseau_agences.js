const { ids, NAV_LABELS, NAV_IDS } = require('./nav_config');
const { writeVisual, clearPageVisuals } = require('./write_visual');
const { categoricalFilterInList, withFilters } = require('./helpers');
const V = require('./visuals');

const PAGE = ids.reseauAgences;
clearPageVisuals(PAGE);
const visuals = [];

visuals.push(...V.navBar(NAV_IDS, NAV_LABELS, 'reseauAgences', 20));
visuals.push(V.titleTextbox(24, 70, 1300, 36, "Performance du Réseau d'Agences"));
visuals.push(V.subtitleTextbox(24, 108, 1300, 20, 'Classement des agences, encours généré et atteinte des objectifs commerciaux'));

visuals.push(V.slicer(1548, 62, 172, 76, 'Calendrier', 'Année', { header: 'Année', mode: 'Dropdown' }));
visuals.push(V.slicer(1728, 62, 168, 76, 'Agences', 'Ville', { header: 'Ville', mode: 'Dropdown' }));

visuals.push(V.divider(24, 148, 1872, 1));

const kpiY = 160, kpiW = 296, kpiH = 130, kpiGap = 16;
const kx = i => 24 + i * (kpiW + kpiGap);
visuals.push(V.kpiCard(kx(0), kpiY, kpiW, kpiH, 'Agences', 'Nombre Agences', "Agences du Réseau", V.COLORS.slate));
visuals.push(V.kpiCard(kx(1), kpiY, kpiW, kpiH, 'Agences', 'Objectif Encours Mensuel Total', 'Objectif Encours Mensuel (FCFA)', V.COLORS.gold));
visuals.push(V.kpiCard(kx(2), kpiY, kpiW, kpiH, 'Opérations', 'Montant Net Total', 'Encours Net Généré (FCFA)', V.COLORS.navy));
visuals.push(V.kpiCard(kx(3), kpiY, kpiW, kpiH, 'Opérations', 'Marge Nette %', 'Marge Nette (%)', V.COLORS.green));

const row1Y = 310, row1H = 430;
visuals.push(V.barChart(24, row1Y, 1120, row1H, 'Agences', 'Nom_Agence', 'Opérations', 'Montant Net Total',
  { title: 'Classement des Agences par Encours Net (FCFA)', color: V.COLORS.navy }));

visuals.push(V.tableEx(1160, row1Y, 736, row1H, [
  { table: 'Agences', name: 'Nom_Agence' },
  { table: 'Opérations', name: 'Nombre Opérations', isMeasure: true },
  { table: 'Opérations', name: 'Montant Net Total', isMeasure: true },
  { table: 'Opérations', name: 'Marge Nette %', isMeasure: true },
], { title: 'Détail par Agence', sortMeasure: { table: 'Opérations', name: 'Montant Net Total' } }));

const row2Y = 760, row2H = 280;
const objChart = V.columnChart(24, row2Y, 916, row2H, 'Objectifs_Commerciaux', 'Trimestre', 'Objectifs_Commerciaux', 'Taux de Réalisation Moyen',
  { title: "Taux de Réalisation Moyen des Objectifs d'Agence par Trimestre", color: V.COLORS.gold });
withFilters(objChart, categoricalFilterInList('Objectifs_Commerciaux', 'Type_Cible', ['Agence']));
visuals.push(objChart);

visuals.push(V.columnChart(964, row2Y, 932, row2H, 'Agences', 'Type_Agence', 'Opérations', 'Nombre Opérations',
  { title: "Volume d'Opérations par Type d'Agence", color: V.COLORS.steel }));

visuals.push(V.subtitleTextbox(24, 1050, 1200, 20, 'Source : Banque Awalé CI — Base de données consolidée 2021-2025 · FCFA (XOF)'));

for (const v of visuals) writeVisual(PAGE, v);
console.log(`Page 2 (Réseau d'Agences) : ${visuals.length} visuels écrits.`);
