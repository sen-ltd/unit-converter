// Unit catalog. DOM-free.
//
// The conversion engine hinge: every linear unit is expressed as a single
// number — its "factor" = how many base units one of it equals. Convert by
//   baseValue = value * fromFactor          // → base unit
//   result    = baseValue / toFactor        // base → target
// so any pair in a category converts through the shared base, no N×N table.
//
// Temperature breaks this: Celsius/Fahrenheit/Kelvin are AFFINE
// (y = a·x + b), not purely multiplicative — 0°C is not 0°F. So the
// temperature category carries explicit toBase/fromBase functions instead
// of a factor. That special-case is the interesting part of the design.

export const CATEGORIES = [
  {
    id: "length",
    label: "長さ",
    base: "m",
    units: [
      { id: "mm", label: "ミリメートル (mm)", factor: 0.001 },
      { id: "cm", label: "センチメートル (cm)", factor: 0.01 },
      { id: "m", label: "メートル (m)", factor: 1 },
      { id: "km", label: "キロメートル (km)", factor: 1000 },
      { id: "in", label: "インチ (in)", factor: 0.0254 },
      { id: "ft", label: "フィート (ft)", factor: 0.3048 },
      { id: "yd", label: "ヤード (yd)", factor: 0.9144 },
      { id: "mi", label: "マイル (mi)", factor: 1609.344 },
      { id: "nmi", label: "海里 (nmi)", factor: 1852 },
      { id: "shaku", label: "尺", factor: 0.303030303 },
      { id: "ri", label: "里", factor: 3927.27 },
    ],
  },
  {
    id: "mass",
    label: "質量",
    base: "kg",
    units: [
      { id: "mg", label: "ミリグラム (mg)", factor: 0.000001 },
      { id: "g", label: "グラム (g)", factor: 0.001 },
      { id: "kg", label: "キログラム (kg)", factor: 1 },
      { id: "t", label: "トン (t)", factor: 1000 },
      { id: "oz", label: "オンス (oz)", factor: 0.0283495 },
      { id: "lb", label: "ポンド (lb)", factor: 0.453592 },
      { id: "monme", label: "匁 (もんめ)", factor: 0.00375 },
      { id: "kan", label: "貫", factor: 3.75 },
    ],
  },
  {
    id: "temperature",
    label: "温度",
    base: "K",
    affine: true,
    units: [
      { id: "C", label: "摂氏 (°C)", toBase: (c) => c + 273.15, fromBase: (k) => k - 273.15 },
      { id: "F", label: "華氏 (°F)", toBase: (f) => (f - 32) * 5 / 9 + 273.15, fromBase: (k) => (k - 273.15) * 9 / 5 + 32 },
      { id: "K", label: "ケルビン (K)", toBase: (k) => k, fromBase: (k) => k },
    ],
  },
  {
    id: "area",
    label: "面積",
    base: "m2",
    units: [
      { id: "cm2", label: "平方センチ (cm²)", factor: 0.0001 },
      { id: "m2", label: "平方メートル (m²)", factor: 1 },
      { id: "ha", label: "ヘクタール (ha)", factor: 10000 },
      { id: "km2", label: "平方キロ (km²)", factor: 1000000 },
      { id: "tsubo", label: "坪", factor: 3.305785 },
      { id: "tatami", label: "畳 (帖)", factor: 1.6528926 },
      { id: "acre", label: "エーカー (acre)", factor: 4046.856 },
    ],
  },
  {
    id: "speed",
    label: "速度",
    base: "mps",
    units: [
      { id: "mps", label: "メートル毎秒 (m/s)", factor: 1 },
      { id: "kmph", label: "キロメートル毎時 (km/h)", factor: 0.277778 },
      { id: "mph", label: "マイル毎時 (mph)", factor: 0.44704 },
      { id: "knot", label: "ノット (kn)", factor: 0.514444 },
      { id: "mach", label: "マッハ (海面・15℃)", factor: 340.29 },
    ],
  },
  {
    id: "data",
    label: "データ量",
    base: "byte",
    units: [
      { id: "bit", label: "ビット (bit)", factor: 0.125 },
      { id: "byte", label: "バイト (B)", factor: 1 },
      { id: "kb", label: "キロバイト (KB, 10³)", factor: 1000 },
      { id: "kib", label: "キビバイト (KiB, 2¹⁰)", factor: 1024 },
      { id: "mb", label: "メガバイト (MB, 10⁶)", factor: 1000000 },
      { id: "mib", label: "メビバイト (MiB, 2²⁰)", factor: 1048576 },
      { id: "gb", label: "ギガバイト (GB, 10⁹)", factor: 1000000000 },
      { id: "gib", label: "ギビバイト (GiB, 2³⁰)", factor: 1073741824 },
    ],
  },
];

export function getCategory(id) {
  return CATEGORIES.find((c) => c.id === id) || null;
}

export function getUnit(category, unitId) {
  const cat = typeof category === "string" ? getCategory(category) : category;
  return cat ? cat.units.find((u) => u.id === unitId) || null : null;
}
