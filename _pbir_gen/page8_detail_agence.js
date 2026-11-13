const fs = require('fs');
const path = require('path');
const { ids } = require('./nav_config');
const { writeVisual, clearPageVisuals, REPORT_DIR } = require('./write_visual');
const { filterId, colExpr, position, visualContainer, L, prop, propSel } = require('./helpers');
const V = require('./visuals');

const PAGE = ids.detailAgence;
clearPageVisuals(PAGE);

// ---- Configure page.json for drillthrough ----
const pagePath = path.join(REPORT_DIR, 'definition', 'pages', PAGE, 'page.json');
const pageJson = JSON.parse(fs.readFileSync(pagePath, 'utf-8'));
const fId = filterId();
pageJson.filterConfig = {
  filters: [{
    name: fId,
    field: { Column: { Expression: { SourceRef: { Entity: 'Agences' } }, Property: 'Nom_Agence' } },
    type: 'Categorical',
    howCreated: 'Drillthrough',
  }],
};
pageJson.pageBinding = {
  name: 'Pod',
  type: 'Drillthrough',
  parameters: [{
    name: `Param_${fId}`,
    boundFilter: fId,
    fieldExpr: { Column: { Expression: { SourceRef: { Entity: 'Agences' } }, Property: 'Nom_Agence' } },
  }],
};
fs.writeFileSync(pagePath, JSON.stringify(pageJson, null, 2));

// ---- Visuals ----
const dual = (properties) => [prop(properties), propSel(properties, 'default')];
const visuals = [];

// Back button
const backId = require('./helpers').uid();
visuals.push(visualContainer(backId, position(24, 20, 100, 36), {
  visualType: 'actionButton',
  objects: {
    shape: [prop({ tileShape: L.str('rectangleRounded'), rectangleRoundedCurve: L.int(6) })],
    // motif "double entrée" requis par actionButton
    fill: dual({ show: L.bool(true), fillColor: L.color(V.COLORS.slate) }),
    text: dual({ show: L.bool(true), text: L.str('← Retour'), fontColor: L.color('#FFFFFF'), bold: L.bool(true), fontSize: L.num(9) }),
    outline: dual({ show: L.bool(false) }),
  },
  visualContainerObjects: {
    visualLink: [prop({ show: L.bool(true), type: L.str('Back') })],
    padding: [prop({ top: L.num(0), bottom: L.num(0), left: L.num(0), right: L.num(0) })],
    border: [prop({ show: L.bool(false) })],
  },
}));

visuals.push(V.titleTextbox(140, 20, 700, 36, 'Détail Agence'));

visuals.push(V.tableEx(24, 66, 1200, 108, [
  { table: 'Agences', name: 'Nom_Agence' },
  { table: 'Agences', name: 'Type_Agence' },
  { table: 'Agences', name: 'Ville' },
  { table: 'Agences', name: 'Région' },
  { table: 'Agences', name: 'Date_Ouverture' },
  { table: 'Agences', name: 'Statut' },
], { title: "Fiche d'Identité de l'Agence" }));

const kpiY = 186, kpiW = 296, kpiH = 130, kpiGap = 16;
const kx = i => 24 + i * (kpiW + kpiGap);
visuals.push(V.kpiCard(kx(0), kpiY, kpiW, kpiH, 'Opérations', 'Nombre Opérations', "Nombre d'Opérations", V.COLORS.navy));
visuals.push(V.kpiCard(kx(1), kpiY, kpiW, kpiH, 'Opérations', 'Montant Net Total', 'Montant Net Total (FCFA)', V.COLORS.navy));
visuals.push(V.kpiCard(kx(2), kpiY, kpiW, kpiH, 'Opérations', 'Marge Nette %', 'Marge Nette (%)', V.COLORS.gold));
visuals.push(V.kpiCard(kx(3), kpiY, kpiW, kpiH, 'Employés', 'Nombre Employés', 'Employés Affectés', V.COLORS.steel));

const row1Y = 330, row1H = 380;
visuals.push(V.lineChart(24, row1Y, 1120, row1H, 'Opérations', 'Calendrier', 'AnnéeMois',
  [{ table: 'Opérations', name: 'Montant Net Total' }],
  { title: 'Encours Net Mensuel de cette Agence (FCFA)' }));

visuals.push(V.tableEx(1160, row1Y, 736, row1H, [
  { table: 'Employés', name: 'Nom' },
  { table: 'Employés', name: 'Prénom' },
  { table: 'Employés', name: 'Poste' },
  { table: 'Employés', name: 'Statut' },
], { title: "Employés de l'Agence" }));

visuals.push(V.tableEx(24, 726, 1872, 300, [
  { table: 'Opérations', name: 'Canal_Opération' },
  { table: 'Opérations', name: 'Nombre Opérations', isMeasure: true },
  { table: 'Opérations', name: 'Montant Net Total', isMeasure: true },
  { table: 'Opérations', name: 'Marge Nette %', isMeasure: true },
], { title: 'Activité par Canal', sortMeasure: { table: 'Opérations', name: 'Montant Net Total' } }));

visuals.push(V.subtitleTextbox(24, 1050, 1200, 20, 'Source : Banque Awalé CI — Base de données consolidée 2021-2025 · FCFA (XOF)'));

for (const v of visuals) writeVisual(PAGE, v);
console.log(`Page 8 (Détail Agence - drillthrough) : ${visuals.length} visuels écrits.`);
