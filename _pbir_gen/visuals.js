const { uid, position, visualContainer, L, prop, propSel, colExpr, measureExpr, colProj, measureProj } = require('./helpers');

const COLORS = {
  navy: '#0F2A4A', gold: '#C9A24D', steel: '#4C7093', slate: '#8C97A8',
  green: '#2E7D5B', red: '#B0463E', purple: '#6E5A7D', ink: '#232B36',
  ink2: '#14213D', body: '#3B4657', border: '#E2E8F0', surface: '#FFFFFF', page: '#F4F6F9',
};

// ---------------- Title / subtitle / footer textboxes ----------------
function titleTextbox(x, y, w, h, text, opts = {}) {
  const id = uid();
  return visualContainer(id, position(x, y, w, h), {
    visualType: 'textbox',
    objects: {
      general: [prop({
        paragraphs: [{
          textRuns: [{ value: text, textStyle: { fontFamily: 'Segoe UI Semibold', fontSize: `${opts.fontSize ?? 22}px`, color: opts.color ?? COLORS.ink2 } }],
          horizontalTextAlignment: 'left',
        }],
      })],
    },
    visualContainerObjects: {
      background: [prop({ show: L.bool(false) })],
      border: [prop({ show: L.bool(false) })],
      padding: [prop({ top: L.num(0), bottom: L.num(0), left: L.num(0), right: L.num(0) })],
    },
  });
}

function subtitleTextbox(x, y, w, h, text) {
  const id = uid();
  return visualContainer(id, position(x, y, w, h), {
    visualType: 'textbox',
    objects: {
      general: [prop({
        paragraphs: [{
          textRuns: [{ value: text, textStyle: { fontFamily: 'Segoe UI', fontSize: '12px', color: COLORS.body } }],
          horizontalTextAlignment: 'left',
        }],
      })],
    },
    visualContainerObjects: {
      background: [prop({ show: L.bool(false) })],
      border: [prop({ show: L.bool(false) })],
      padding: [prop({ top: L.num(0), bottom: L.num(0), left: L.num(0), right: L.num(0) })],
    },
  });
}

function sectionLabel(x, y, w, h, text) {
  const id = uid();
  return visualContainer(id, position(x, y, w, h), {
    visualType: 'textbox',
    objects: {
      general: [prop({
        paragraphs: [{
          textRuns: [{ value: text.toUpperCase(), textStyle: { fontFamily: 'Segoe UI Semibold', fontSize: '11px', color: COLORS.gold } }],
          horizontalTextAlignment: 'left',
        }],
      })],
    },
    visualContainerObjects: {
      background: [prop({ show: L.bool(false) })],
      border: [prop({ show: L.bool(false) })],
      padding: [prop({ top: L.num(0), bottom: L.num(0), left: L.num(0), right: L.num(0) })],
    },
  });
}

// actionButton / pageNavigator / bookmarkNavigator exigent deux entrées :
// une statique (sans sélecteur) et une avec le sélecteur { id: 'default' }
function dualEntry(properties) {
  return [prop(properties), propSel(properties, 'default')];
}

// ---------------- Navigation button ----------------
function navButton(x, y, w, h, label, targetPageId, active = false) {
  const id = uid();
  return visualContainer(id, position(x, y, w, h), {
    visualType: 'actionButton',
    objects: {
      shape: [prop({ tileShape: L.str('rectangleRounded'), rectangleRoundedCurve: L.int(6) })],
      // actionButton exige le motif "double entrée" : une entrée statique + une avec sélecteur
      fill: dualEntry({ show: L.bool(true), fillColor: L.color(active ? COLORS.gold : COLORS.navy) }),
      text: dualEntry({
        show: L.bool(true), text: L.str(label),
        fontColor: L.color(active ? COLORS.ink2 : '#FFFFFF'), bold: L.bool(true), fontSize: L.num(9),
      }),
      outline: dualEntry({ show: L.bool(false) }),
    },
    visualContainerObjects: {
      visualLink: [prop({ show: L.bool(true), type: L.str('PageNavigation'), navigationSection: L.str(targetPageId) })],
      padding: [prop({ top: L.num(0), bottom: L.num(0), left: L.num(0), right: L.num(0) })],
      border: [prop({ show: L.bool(false) })],
    },
  });
}

function navBar(pageIdsInOrder, labels, activeKey, yPos = 20) {
  const gap = 8;
  const w = 216;
  const h = 34;
  let x = 24;
  const out = [];
  for (const key of Object.keys(pageIdsInOrder)) {
    out.push(navButton(x, yPos, w, h, labels[key], pageIdsInOrder[key], key === activeKey));
    x += w + gap;
  }
  return out;
}

// ---------------- Divider shape ----------------
function divider(x, y, w, h = 1, color = COLORS.border) {
  const id = uid();
  return visualContainer(id, position(x, y, w, h), {
    visualType: 'shape',
    objects: {
      shape: [prop({ tileShape: L.str('rectangle') })],
      fill: [prop({ show: L.bool(true), fillColor: L.color(color) })],
      outline: [prop({ show: L.bool(false) })],
    },
    visualContainerObjects: {
      background: [prop({ show: L.bool(false) })],
      border: [prop({ show: L.bool(false) })],
      visualHeader: [prop({ show: L.bool(false) })],
    },
  });
}

// ---------------- KPI card (single value, accent bar) ----------------
function kpiCard(x, y, w, h, table, measure, label, accentColor, opts = {}) {
  const id = uid();
  const valueFontSize = opts.valueFontSize ?? 24;
  return visualContainer(id, position(x, y, w, h), {
    visualType: 'cardVisual',
    query: {
      queryState: {
        Data: { projections: [measureProj(table, measure)] },
      },
    },
    objects: {
      value: [propSel({ bold: L.bool(true), fontSize: L.num(valueFontSize), fontColor: L.color(COLORS.ink2) }, 'default')],
      label: [propSel({ show: L.bool(true), text: L.str(label), fontSize: L.num(11), fontColor: L.color(COLORS.body) }, 'default')],
      outline: [propSel({ show: L.bool(false) }, 'default')],
      accentBar: [propSel({ show: L.bool(true), position: L.str('Left'), width: L.num(4), color: L.color(accentColor) }, 'default')],
      padding: [propSel({ paddingUniform: L.int(8) }, 'default')],
      layout: [propSel({ paddingUniform: L.int(4) }, 'default')],
      spacing: [propSel({ verticalSpacing: L.int(4) }, 'default')],
    },
    visualContainerObjects: {
      title: [prop({ show: L.bool(false) })],
      background: [prop({ show: L.bool(true), color: L.color(COLORS.surface) })],
      border: [prop({ show: L.bool(true), color: L.color(COLORS.border), radius: L.num(8) })],
      padding: [prop({ top: L.num(8), bottom: L.num(8), left: L.num(8), right: L.num(8) })],
      dropShadow: [prop({ show: L.bool(false) })],
    },
  });
}

// ---------------- Line chart (trend) ----------------
function lineChart(x, y, w, h, table, categoryTable, categoryCol, measures, opts = {}) {
  const id = uid();
  const yProjections = measures.map(m => measureProj(m.table, m.name));
  return visualContainer(id, position(x, y, w, h), {
    visualType: 'lineChart',
    query: {
      queryState: {
        Category: { projections: [colProj(categoryTable, categoryCol)] },
        Y: { projections: yProjections },
      },
      sortDefinition: {
        sort: [{ field: colExpr(categoryTable, categoryCol), direction: 'Ascending' }],
        isDefaultSort: false,
      },
    },
    objects: {
      categoryAxis: [prop({ show: L.bool(true), fontSize: L.num(9), labelColor: L.color(COLORS.body) })],
      valueAxis: [prop({ show: L.bool(opts.showValueAxis ?? true), fontSize: L.num(9), labelColor: L.color(COLORS.body) })],
      legend: [prop({ show: L.bool(measures.length > 1), position: L.str('Top') })],
      dataPoint: opts.colors ? [prop({})] : undefined,
    },
    visualContainerObjects: {
      title: [prop({ show: L.bool(true), text: L.str(opts.title ?? ''), fontSize: L.num(12), bold: L.bool(true), fontColor: L.color(COLORS.ink2) })],
      background: [prop({ show: L.bool(true), color: L.color(COLORS.surface) })],
      border: [prop({ show: L.bool(true), color: L.color(COLORS.border), radius: L.num(8) })],
      visualHeader: [prop({ show: L.bool(false) })],
      padding: [prop({ top: L.num(8), bottom: L.num(8), left: L.num(8), right: L.num(8) })],
    },
  });
}

// ---------------- Bar chart (ranked) ----------------
function barChart(x, y, w, h, categoryTable, categoryCol, measureTable, measureName, opts = {}) {
  const id = uid();
  return visualContainer(id, position(x, y, w, h), {
    visualType: opts.clustered ? 'clusteredBarChart' : 'barChart',
    query: {
      queryState: {
        Category: { projections: [colProj(categoryTable, categoryCol)] },
        Y: { projections: [measureProj(measureTable, measureName)] },
      },
      sortDefinition: {
        sort: [{ field: measureExpr(measureTable, measureName), direction: 'Descending' }],
        isDefaultSort: false,
      },
    },
    objects: {
      categoryAxis: [prop({ show: L.bool(true), fontSize: L.num(9), labelColor: L.color(COLORS.body) })],
      valueAxis: [prop({ show: L.bool(false) })],
      labels: [prop({ show: L.bool(true), fontSize: L.num(9), color: L.color(COLORS.ink2) })],
      dataPoint: [prop({ fill: { solid: { color: { expr: { Literal: { Value: `'${opts.color ?? COLORS.navy}'` } } } } } })],
    },
    visualContainerObjects: {
      title: [prop({ show: L.bool(true), text: L.str(opts.title ?? ''), fontSize: L.num(12), bold: L.bool(true), fontColor: L.color(COLORS.ink2) })],
      background: [prop({ show: L.bool(true), color: L.color(COLORS.surface) })],
      border: [prop({ show: L.bool(true), color: L.color(COLORS.border), radius: L.num(8) })],
      visualHeader: [prop({ show: L.bool(false) })],
      padding: [prop({ top: L.num(8), bottom: L.num(8), left: L.num(8), right: L.num(8) })],
    },
  });
}

// ---------------- Column chart ----------------
function columnChart(x, y, w, h, categoryTable, categoryCol, measureTable, measureName, opts = {}) {
  const id = uid();
  return visualContainer(id, position(x, y, w, h), {
    visualType: opts.clustered ? 'clusteredColumnChart' : 'columnChart',
    query: {
      queryState: {
        Category: { projections: [colProj(categoryTable, categoryCol)] },
        Y: { projections: [measureProj(measureTable, measureName)] },
      },
      sortDefinition: {
        sort: [{ field: measureExpr(measureTable, measureName), direction: 'Descending' }],
        isDefaultSort: false,
      },
    },
    objects: {
      categoryAxis: [prop({ show: L.bool(true), fontSize: L.num(9), labelColor: L.color(COLORS.body) })],
      valueAxis: [prop({ show: L.bool(false) })],
      labels: [prop({ show: L.bool(true), fontSize: L.num(9), color: L.color(COLORS.ink2) })],
      dataPoint: [prop({ fill: { solid: { color: { expr: { Literal: { Value: `'${opts.color ?? COLORS.navy}'` } } } } } })],
    },
    visualContainerObjects: {
      title: [prop({ show: L.bool(true), text: L.str(opts.title ?? ''), fontSize: L.num(12), bold: L.bool(true), fontColor: L.color(COLORS.ink2) })],
      background: [prop({ show: L.bool(true), color: L.color(COLORS.surface) })],
      border: [prop({ show: L.bool(true), color: L.color(COLORS.border), radius: L.num(8) })],
      visualHeader: [prop({ show: L.bool(false) })],
      padding: [prop({ top: L.num(8), bottom: L.num(8), left: L.num(8), right: L.num(8) })],
    },
  });
}

// ---------------- Clustered column, multi-measure (AC vs Plan comparisons) ----------------
function multiMeasureColumnChart(x, y, w, h, categoryTable, categoryCol, measures, opts = {}) {
  const id = uid();
  const yProjections = measures.map(m => measureProj(m.table, m.name));
  return visualContainer(id, position(x, y, w, h), {
    visualType: 'clusteredColumnChart',
    query: {
      queryState: {
        Category: { projections: [colProj(categoryTable, categoryCol)] },
        Y: { projections: yProjections },
      },
    },
    objects: {
      categoryAxis: [prop({ show: L.bool(true), fontSize: L.num(9), labelColor: L.color(COLORS.body) })],
      valueAxis: [prop({ show: L.bool(false) })],
      labels: [prop({ show: L.bool(true), fontSize: L.num(9), color: L.color(COLORS.ink2) })],
      legend: [prop({ show: L.bool(true), fontSize: L.num(9), labelColor: L.color(COLORS.body) })],
    },
    visualContainerObjects: {
      title: [prop({ show: L.bool(true), text: L.str(opts.title ?? ''), fontSize: L.num(12), bold: L.bool(true), fontColor: L.color(COLORS.ink2) })],
      background: [prop({ show: L.bool(true), color: L.color(COLORS.surface) })],
      border: [prop({ show: L.bool(true), color: L.color(COLORS.border), radius: L.num(8) })],
      visualHeader: [prop({ show: L.bool(false) })],
      padding: [prop({ top: L.num(8), bottom: L.num(8), left: L.num(8), right: L.num(8) })],
    },
  });
}

// ---------------- Donut / pie removed per design guidance; use bar instead ----------------

// ---------------- Table (tableEx) ----------------
function tableEx(x, y, w, h, columns, opts = {}) {
  // columns: [{table, name, isMeasure}]
  // Un tableEx qui mélange colonnes de dimension et mesures dans "Values" n'affiche pas
  // les mesures : dans ce cas on bascule sur un pivotTable (dimensions -> Rows, mesures -> Values).
  const dims = columns.filter(c => !c.isMeasure);
  const measures = columns.filter(c => c.isMeasure);
  const id = uid();

  if (!opts.forceTable && measures.length && dims.length) {
    return visualContainer(id, position(x, y, w, h), {
      visualType: 'pivotTable',
      query: {
        queryState: {
          Rows: { projections: dims.map(c => colProj(c.table, c.name)) },
          Values: { projections: measures.map(c => measureProj(c.table, c.name)) },
        },
        sortDefinition: opts.sortMeasure ? {
          sort: [{ field: measureExpr(opts.sortMeasure.table, opts.sortMeasure.name), direction: opts.sortDirection ?? 'Descending' }],
          isDefaultSort: false,
        } : opts.sortColumn ? {
          sort: [{ field: colExpr(opts.sortColumn.table, opts.sortColumn.name), direction: opts.sortDirection ?? 'Descending' }],
          isDefaultSort: false,
        } : undefined,
      },
      objects: {
        columnHeaders: [prop({
          columnAdjustment: L.str('growToFit'), autoSizeColumnWidth: L.bool(true),
          backColor: L.color(COLORS.navy), fontColor: L.color('#FFFFFF'), bold: L.bool(true), fontSize: L.num(9.5),
        })],
        rowHeaders: [prop({ fontSize: L.num(9.5), fontColor: L.color(COLORS.ink2), stepped: L.bool(false) })],
        values: [prop({
          backColorPrimary: L.color(COLORS.surface), backColorSecondary: L.color(COLORS.page),
          fontColorPrimary: L.color(COLORS.ink2), fontColorSecondary: L.color(COLORS.ink2), fontSize: L.num(9.5),
        })],
        subTotals: [prop({ rowSubtotals: L.bool(false), columnSubtotals: L.bool(false) })],
      },
      visualContainerObjects: {
        title: [prop({ show: L.bool(true), text: L.str(opts.title ?? ''), fontSize: L.num(12), bold: L.bool(true), fontColor: L.color(COLORS.ink2) })],
        background: [prop({ show: L.bool(true), color: L.color(COLORS.surface) })],
        border: [prop({ show: L.bool(true), color: L.color(COLORS.border), radius: L.num(8) })],
        visualHeader: [prop({ show: L.bool(false) })],
        padding: [prop({ top: L.num(8), bottom: L.num(8), left: L.num(8), right: L.num(8) })],
        stylePreset: [prop({ name: L.str('None') })],
      },
    });
  }

  const projections = columns.map(c => c.isMeasure ? measureProj(c.table, c.name) : colProj(c.table, c.name));
  return visualContainer(id, position(x, y, w, h), {
    visualType: 'tableEx',
    query: {
      queryState: { Values: { projections } },
      sortDefinition: opts.sortMeasure ? {
        sort: [{ field: measureExpr(opts.sortMeasure.table, opts.sortMeasure.name), direction: opts.sortDirection ?? 'Descending' }],
        isDefaultSort: false,
      } : opts.sortColumn ? {
        sort: [{ field: colExpr(opts.sortColumn.table, opts.sortColumn.name), direction: opts.sortDirection ?? 'Descending' }],
        isDefaultSort: false,
      } : undefined,
    },
    objects: {
      columnHeaders: [prop({
        columnAdjustment: L.str('growToFit'), autoSizeColumnWidth: L.bool(true),
        backColor: L.color(COLORS.navy), fontColor: L.color('#FFFFFF'), bold: L.bool(true), fontSize: L.num(9.5),
      })],
      values: [prop({
        backColorPrimary: L.color(COLORS.surface), backColorSecondary: L.color(COLORS.page),
        fontColorPrimary: L.color(COLORS.ink2), fontColorSecondary: L.color(COLORS.ink2), fontSize: L.num(9.5),
      })],
      grid: [prop({ rowPadding: L.int(4) })],
    },
    visualContainerObjects: {
      title: [prop({ show: L.bool(true), text: L.str(opts.title ?? ''), fontSize: L.num(12), bold: L.bool(true), fontColor: L.color(COLORS.ink2) })],
      background: [prop({ show: L.bool(true), color: L.color(COLORS.surface) })],
      border: [prop({ show: L.bool(true), color: L.color(COLORS.border), radius: L.num(8) })],
      visualHeader: [prop({ show: L.bool(false) })],
      padding: [prop({ top: L.num(8), bottom: L.num(8), left: L.num(8), right: L.num(8) })],
      stylePreset: [prop({ name: L.str('None') })],
    },
  });
}

// ---------------- Slicer ----------------
function slicer(x, y, w, h, table, column, opts = {}) {
  const id = uid();
  return visualContainer(id, position(x, y, w, h), {
    visualType: 'slicer',
    query: {
      queryState: { Values: { projections: [colProj(table, column)] } },
    },
    objects: {
      data: [prop({ mode: L.str(opts.mode ?? 'Dropdown') })],
      header: [prop({ show: L.bool(true), text: L.str(opts.header ?? column) })],
    },
    visualContainerObjects: {
      padding: [prop({ top: L.num(8), bottom: L.num(8), left: L.num(8), right: L.num(8) })],
      background: [prop({ show: L.bool(true), color: L.color(COLORS.surface) })],
      border: [prop({ show: L.bool(true), color: L.color(COLORS.border), radius: L.num(8) })],
    },
  });
}

module.exports = {
  COLORS, titleTextbox, subtitleTextbox, sectionLabel, navButton, navBar, divider,
  kpiCard, lineChart, barChart, columnChart, multiMeasureColumnChart, tableEx, slicer,
};
