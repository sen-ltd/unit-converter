// Conversion engine. DOM-free.

import { getCategory, getUnit } from "./units.js";

// Convert `value` from one unit to another within a category.
// Linear units go through the shared base via factor; affine categories
// (temperature) use the units' toBase/fromBase functions.
export function convert(categoryId, fromId, toId, value) {
  const cat = getCategory(categoryId);
  if (!cat) throw new Error(`unknown category: ${categoryId}`);
  const from = getUnit(cat, fromId);
  const to = getUnit(cat, toId);
  if (!from) throw new Error(`unknown unit: ${fromId}`);
  if (!to) throw new Error(`unknown unit: ${toId}`);
  if (!Number.isFinite(value)) throw new Error("value must be finite");

  if (cat.affine) {
    const base = from.toBase(value);
    return to.fromBase(base);
  }
  const base = value * from.factor;
  return base / to.factor;
}

// Convert one value to ALL units in its category. Returns
// [{ id, label, value }] for building a "see everything at once" table.
export function convertToAll(categoryId, fromId, value) {
  const cat = getCategory(categoryId);
  if (!cat) throw new Error(`unknown category: ${categoryId}`);
  return cat.units.map((u) => ({
    id: u.id,
    label: u.label,
    value: convert(categoryId, fromId, u.id, value),
  }));
}

// Format a number for display: trims to a sensible precision and avoids
// scientific notation for "normal" magnitudes while keeping it for extremes.
export function formatValue(n) {
  if (!Number.isFinite(n)) return "—";
  if (n === 0) return "0";
  const abs = Math.abs(n);
  if (abs >= 1e15 || abs < 1e-9) return n.toExponential(4);
  // Up to 6 significant digits, then strip trailing zeros.
  let s = n.toPrecision(7);
  if (s.includes(".") && !s.includes("e")) {
    s = s.replace(/\.?0+$/, "");
  }
  return s;
}
