import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { CATEGORIES, getCategory, getUnit } from "../units.js";
import { convert, convertToAll, formatValue } from "../convert.js";

const approx = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} ≈ ${b}`);

describe("catalog integrity", () => {
  test("every category has a base that exists among its units", () => {
    for (const cat of CATEGORIES) {
      assert.ok(cat.units.some((u) => u.id === cat.base),
        `${cat.id}: base "${cat.base}" not in units`);
    }
  });
  test("unit ids unique within each category", () => {
    for (const cat of CATEGORIES) {
      const ids = cat.units.map((u) => u.id);
      assert.equal(new Set(ids).size, ids.length, `${cat.id} has dup unit ids`);
    }
  });
  test("linear base unit has factor 1", () => {
    for (const cat of CATEGORIES) {
      if (cat.affine) continue;
      const base = getUnit(cat, cat.base);
      assert.equal(base.factor, 1, `${cat.id} base factor should be 1`);
    }
  });
  test("affine units have toBase/fromBase that round-trip", () => {
    const temp = getCategory("temperature");
    for (const u of temp.units) {
      for (const v of [-40, 0, 37, 100]) {
        approx(u.fromBase(u.toBase(v)), v);
      }
    }
  });
});

describe("length conversions", () => {
  test("1 km = 1000 m", () => approx(convert("length", "km", "m", 1), 1000));
  test("1 m = 100 cm", () => approx(convert("length", "m", "cm", 1), 100));
  test("1 in = 2.54 cm", () => approx(convert("length", "in", "cm", 1), 2.54));
  test("1 mi = 1609.344 m", () => approx(convert("length", "mi", "m", 1), 1609.344));
  test("12 in = 1 ft", () => approx(convert("length", "in", "ft", 12), 1));
  test("round trip km→mi→km", () => {
    approx(convert("length", "mi", "km", convert("length", "km", "mi", 42)), 42);
  });
});

describe("mass conversions", () => {
  test("1 kg = 1000 g", () => approx(convert("mass", "kg", "g", 1), 1000));
  test("1 lb ≈ 453.592 g", () => approx(convert("mass", "lb", "g", 1), 453.592, 1e-3));
  test("1 kan = 1000 monme", () => approx(convert("mass", "kan", "monme", 1), 1000, 1e-3));
});

describe("temperature (affine) conversions", () => {
  test("0°C = 32°F", () => approx(convert("temperature", "C", "F", 0), 32));
  test("100°C = 212°F", () => approx(convert("temperature", "C", "F", 100), 212));
  test("0°C = 273.15 K", () => approx(convert("temperature", "C", "K", 0), 273.15));
  test("-40°C = -40°F (the crossover)", () => approx(convert("temperature", "C", "F", -40), -40));
  test("32°F = 0°C", () => approx(convert("temperature", "F", "C", 32), 0));
  test("310.15 K = 37°C", () => approx(convert("temperature", "K", "C", 310.15), 37));
  test("affine is NOT a simple ratio: 0°C→F is 32, not 0", () => {
    assert.notEqual(convert("temperature", "C", "F", 0), 0);
  });
});

describe("area conversions", () => {
  test("1 ha = 10000 m²", () => approx(convert("area", "ha", "m2", 1), 10000));
  test("2 tatami ≈ 1 tsubo", () => approx(convert("area", "tatami", "tsubo", 2), 1, 1e-3));
  test("1 km² = 100 ha", () => approx(convert("area", "km2", "ha", 1), 100));
});

describe("speed conversions", () => {
  test("100 km/h ≈ 27.78 m/s", () => approx(convert("speed", "kmph", "mps", 100), 27.7778, 1e-3));
  test("1 knot ≈ 1.852 km/h", () => approx(convert("speed", "knot", "kmph", 1), 1.852, 1e-3));
});

describe("data conversions", () => {
  test("1 byte = 8 bit", () => approx(convert("data", "byte", "bit", 1), 8));
  test("1 KiB = 1024 byte", () => approx(convert("data", "kib", "byte", 1), 1024));
  test("1 MiB = 1024 KiB", () => approx(convert("data", "mib", "kib", 1), 1024));
  test("1 KB (10³) ≠ 1 KiB (2¹⁰)", () => {
    assert.notEqual(convert("data", "kb", "byte", 1), convert("data", "kib", "byte", 1));
  });
});

describe("convertToAll", () => {
  test("returns one entry per unit in category", () => {
    const all = convertToAll("length", "m", 1);
    assert.equal(all.length, getCategory("length").units.length);
  });
  test("the source unit maps to the input value", () => {
    const all = convertToAll("length", "m", 5);
    assert.equal(all.find((x) => x.id === "m").value, 5);
  });
});

describe("errors", () => {
  test("unknown category throws", () => assert.throws(() => convert("bogus", "a", "b", 1)));
  test("unknown unit throws", () => assert.throws(() => convert("length", "xx", "m", 1)));
  test("non-finite value throws", () => assert.throws(() => convert("length", "m", "km", NaN)));
});

describe("formatValue", () => {
  test("integer stays clean", () => assert.equal(formatValue(1000), "1000"));
  test("trailing zeros trimmed", () => assert.equal(formatValue(2.5400000), "2.54"));
  test("zero", () => assert.equal(formatValue(0), "0"));
  test("very large → exponential", () => assert.match(formatValue(1e16), /e/));
  test("very small → exponential", () => assert.match(formatValue(1e-12), /e/));
  test("non-finite → dash", () => assert.equal(formatValue(Infinity), "—"));
});
