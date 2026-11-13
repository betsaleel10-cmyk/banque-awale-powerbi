// Helpers to generate PBIR JSON (visual.json / page.json fragments)
const crypto = require('crypto');

const VC_SCHEMA = "https://developer.microsoft.com/json-schemas/fabric/item/report/definition/visualContainer/2.9.0/schema.json";
const PAGE_SCHEMA = "https://developer.microsoft.com/json-schemas/fabric/item/report/definition/page/2.1.0/schema.json";

function uid() { return crypto.randomBytes(10).toString('hex'); }
function pageId() { return 'ReportSection' + crypto.randomBytes(12).toString('hex'); }
function filterId() { return 'Filter' + crypto.randomBytes(12).toString('hex'); }

// ---- literal encoders ----
const L = {
  str: (s) => ({ expr: { Literal: { Value: `'${s.replace(/'/g, "''")}'` } } }),
  num: (n) => ({ expr: { Literal: { Value: `${n}D` } } }),
  int: (n) => ({ expr: { Literal: { Value: `${n}L` } } }),
  bool: (b) => ({ expr: { Literal: { Value: b ? 'true' : 'false' } } }),
  color: (hex) => ({ solid: { color: { expr: { Literal: { Value: `'${hex}'` } } } } }),
  themeColor: (colorId, percent = 0) => ({ solid: { color: { expr: { ThemeDataColor: { ColorId: colorId, Percent: percent } } } } }),
};

function prop(obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj)) out[k] = v;
  return { properties: out };
}
function propSel(obj, selectorId = 'default') {
  return { properties: obj, selector: { id: selectorId } };
}

// ---- expressions ----
function colExpr(entity, property) {
  return { Column: { Expression: { SourceRef: { Entity: entity } }, Property: property } };
}
function measureExpr(entity, property) {
  return { Measure: { Expression: { SourceRef: { Entity: entity } }, Property: property } };
}
function colProj(entity, property, extra = {}) {
  return { field: colExpr(entity, property), queryRef: `${entity}.${property}`, nativeQueryRef: property, active: true, ...extra };
}
function measureProj(entity, property, extra = {}) {
  return { field: measureExpr(entity, property), queryRef: `${entity}.${property}`, nativeQueryRef: property, ...extra };
}

function position(x, y, w, h, z = 1000, tabOrder = null) {
  return { x, y, z, height: h, width: w, tabOrder: tabOrder ?? z };
}

// ---- visual container objects (common) ----
function vcoTitle(text, opts = {}) {
  return { title: [prop({
    show: L.bool(true),
    text: L.str(text),
    fontSize: L.num(opts.fontSize ?? 12),
    fontColor: L.color(opts.color ?? '#14213D'),
    bold: L.bool(opts.bold ?? true),
    alignment: L.str('Left'),
  })] };
}
function vcoNoTitle() { return { title: [prop({ show: L.bool(false) })] }; }
function vcoBackground(hex = '#FFFFFF', transparency = 0) {
  return { background: [prop({ show: L.bool(true), color: L.color(hex), transparency: L.num(transparency) })] };
}
function vcoNoBackground() { return { background: [prop({ show: L.bool(false) })] }; }
function vcoBorder(hex = '#E2E8F0', radius = 8, show = true) {
  return { border: [prop({ show: L.bool(show), color: L.color(hex), radius: L.num(radius) })] };
}
function vcoPadding(t, b, l, r) {
  return { padding: [prop({ top: L.num(t), bottom: L.num(b), left: L.num(l), right: L.num(r) })] };
}
function vcoNoHeader() { return { visualHeader: [prop({ show: L.bool(false) })] }; }
function vcoDropShadowOff() { return { dropShadow: [prop({ show: L.bool(false) })] }; }

function mergeVCO(...objs) {
  const out = {};
  for (const o of objs) for (const [k, v] of Object.entries(o)) out[k] = v;
  return out;
}

// ---- visual container wrapper ----
function visualContainer(name, pos, visualBody) {
  return {
    "$schema": VC_SCHEMA,
    name,
    position: pos,
    visual: visualBody,
  };
}

function categoricalFilterInList(entity, column, values, alias) {
  const src = alias || entity;
  return {
    name: filterId(),
    field: { Column: { Expression: { SourceRef: { Entity: entity } }, Property: column } },
    type: "Categorical",
    filter: {
      Version: 2,
      From: [{ Name: src, Entity: entity, Type: 0 }],
      Where: [{
        Condition: {
          In: {
            Expressions: [{ Column: { Expression: { SourceRef: { Source: src } }, Property: column } }],
            Values: values.map(v => [{ Literal: { Value: `'${v}'` } }]),
          },
        },
      }],
    },
    howCreated: "User",
  };
}

function withFilters(container, ...filters) {
  // filterConfig is a root-level sibling of "visual" in visual.json (same pattern as page.json)
  container.filterConfig = { filters };
  return container;
}

module.exports = {
  uid, pageId, filterId, L, prop, propSel, colExpr, measureExpr, colProj, measureProj,
  position, vcoTitle, vcoNoTitle, vcoBackground, vcoNoBackground, vcoBorder, vcoPadding,
  vcoNoHeader, vcoDropShadowOff, mergeVCO, visualContainer, VC_SCHEMA, PAGE_SCHEMA,
  categoricalFilterInList, withFilters,
};
