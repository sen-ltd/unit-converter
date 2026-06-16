import { CATEGORIES, getCategory } from "./units.js";
import { convert, convertToAll, formatValue } from "./convert.js";

const $ = (s) => document.querySelector(s);
const tabsEl = $("#cat-tabs");
const fromValueEl = $("#from-value");
const fromUnitEl = $("#from-unit");
const toValueEl = $("#to-value");
const toUnitEl = $("#to-unit");

let current = "length";

// ── category tabs ──
for (const cat of CATEGORIES) {
  const btn = document.createElement("button");
  btn.textContent = cat.label;
  btn.dataset.id = cat.id;
  btn.addEventListener("click", () => selectCategory(cat.id));
  tabsEl.appendChild(btn);
}

function selectCategory(id) {
  current = id;
  const cat = getCategory(id);
  for (const btn of tabsEl.children) {
    btn.classList.toggle("active", btn.dataset.id === id);
  }
  // populate unit dropdowns
  for (const sel of [fromUnitEl, toUnitEl]) {
    sel.innerHTML = "";
    for (const u of cat.units) {
      const opt = document.createElement("option");
      opt.value = u.id;
      opt.textContent = u.label;
      sel.appendChild(opt);
    }
  }
  // sensible defaults: first unit → second unit
  fromUnitEl.value = cat.units[0].id;
  toUnitEl.value = (cat.units[1] || cat.units[0]).id;
  recompute();
}

function recompute() {
  const value = parseFloat(fromValueEl.value);
  if (!Number.isFinite(value)) {
    toValueEl.value = "—";
    $("#all-rows").innerHTML = "";
    return;
  }
  const result = convert(current, fromUnitEl.value, toUnitEl.value, value);
  toValueEl.value = formatValue(result);

  // all-units table
  const all = convertToAll(current, fromUnitEl.value, value);
  $("#all-rows").innerHTML = all.map((row) => `
    <tr class="${row.id === toUnitEl.value ? "current" : ""}">
      <td class="label">${row.label}</td>
      <td class="value">${formatValue(row.value)}</td>
    </tr>
  `).join("");
}

$("#swap").addEventListener("click", () => {
  const f = fromUnitEl.value;
  fromUnitEl.value = toUnitEl.value;
  toUnitEl.value = f;
  // also move the computed value into the input for a natural swap
  const cur = parseFloat(toValueEl.value);
  if (Number.isFinite(cur)) fromValueEl.value = cur;
  recompute();
});

fromValueEl.addEventListener("input", recompute);
fromUnitEl.addEventListener("change", recompute);
toUnitEl.addEventListener("change", recompute);

selectCategory("length");
