# unit-converter

A general unit converter across **length, mass, temperature, area, speed,
and data size** — including Japanese traditional units (尺/里/坪/畳/匁/貫)
and the KB-vs-KiB distinction. Vanilla JavaScript, no build, fully in-browser.

## What it does

- 6 categories, ~45 units
- Convert any pair within a category, plus a "convert to all units at once" table
- Swap button, live recompute

## Run

```sh
npm test       # node --test, 40 tests
npm run serve  # static server
```

## The conversion engine hinge

**Linear units** (length, mass, area, speed, data) are each expressed as a
single number — the **factor** = how many base units one equals. Conversion
goes through the shared base, so there's no N×N table:

```js
baseValue = value * fromFactor;   // → base unit
result    = baseValue / toFactor; // base → target
```

**Temperature is the exception.** Celsius / Fahrenheit / Kelvin are
**affine** (`y = a·x + b`), not purely multiplicative — 0°C is not 0°F, it's
32°F. So the temperature category carries explicit `toBase`/`fromBase`
functions per unit instead of a factor:

```js
{ id: "F", toBase: (f) => (f - 32) * 5/9 + 273.15,
           fromBase: (k) => (k - 273.15) * 9/5 + 32 }
```

That special case is the interesting part. The famous `-40°C = -40°F`
crossover is a test:

```js
test("-40°C = -40°F (the crossover)", () =>
  approx(convert("temperature", "C", "F", -40), -40));
test("affine is NOT a simple ratio: 0°C→F is 32, not 0", () =>
  assert.notEqual(convert("temperature", "C", "F", 0), 0));
```

The catalog is also self-checked: every linear category's base unit must
have factor 1, and affine units' `toBase`/`fromBase` must round-trip.

## Architecture

```
units.js   ← unit catalog (factors + affine functions) (DOM-free)
convert.js ← conversion engine + number formatting (DOM-free, 40 tests)
app.js     ← UI glue
```

## License

MIT

<!-- sen-publish:links -->
## Links

- 🌐 Demo: https://sen.ltd/portfolio/unit-converter/
- 📝 記事: https://qiita.com/sen-ltd/items/4add2a47c3d3a5b785d6
- 📝 dev.to: https://dev.to/sendotltd/building-a-unit-converter-taught-me-why-temperature-is-special-linear-factors-vs-affine-2m7o
<!-- /sen-publish:links -->
