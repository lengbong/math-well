/**
 * 이야기 kit의 색. 앱의 토큰(globals.css)은 `T`로 부르고,
 * 그림에만 쓰는 색(피부·머리·옷·나무·하늘 …)은 이 파일에만 둔다. 다른 파일에 색 값을 새로 적지 않는다.
 */

/** 앱 토큰(CSS 변수) — 선·잉크·브랜드는 늘 이것으로 */
export const T = {
  ink: "var(--color-ink)",
  inkSoft: "var(--color-ink-soft)",
  inkFaint: "var(--color-ink-faint)",
  line: "var(--color-line)",
  paper: "var(--color-paper)",
  surface: "var(--color-surface)",
  sunken: "var(--color-sunken)",
  brand: "var(--color-brand)",
  brandDeep: "var(--color-brand-deep)",
  brandSoft: "var(--color-brand-soft)",
  gold: "var(--color-gold)",
  goldSoft: "var(--color-gold-soft)",
  good: "var(--color-good)",
  bad: "var(--color-bad)",
} as const;

/** 반짝임·빛 받은 자리에 얹는 흰색(눈동자 빛, 유리·금속의 반사) */
export const GLINT = "#ffffff";

/* ───────── 색 다루기 ───────── */

const clamp255 = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
const hex2 = (n: number) => clamp255(n).toString(16).padStart(2, "0");

/** #rrggbb 색을 k만큼 어둡게(k<0) 또는 밝게(k>0). -1 = 검정, 1 = 흰색 */
export function shade(hex: string, k: number): string {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const v = parseInt(m[1], 16);
  const ch = [(v >> 16) & 255, (v >> 8) & 255, v & 255].map((c) => (k < 0 ? c * (1 + k) : c + (255 - c) * k));
  return `#${ch.map(hex2).join("")}`;
}

/* ───────── 사람 ───────── */

export const SKIN = {
  fair: "#f7dcc8",
  light: "#f6d8c2",
  warm: "#f1cfb4",
  tan: "#e8bf9c",
  deep: "#c9946f",
  olive: "#e2b98f",
} as const;

export const HAIR = {
  black: "#24201d",
  darkBrown: "#3b2a20",
  brown: "#5a3a28",
  espresso: "#2b2421",
  chestnut: "#6b4630",
  grey: "#a9a39b",
  silver: "#d6d2cb",
  white: "#ece9e3",
} as const;

/** 볼·입·혀 */
export const FACE = {
  blush: "#f19a9a",
  mouth: "#7a3b3b",
  tongue: "#e98585",
  sweat: "#9fd3e6",
  sparkle: "#f6c453",
} as const;

/** 옷과 장신구 */
export const CLOTH = {
  // 친구들의 사복(초6) — 친구마다 고유색
  minseo: "#2a9d8f",
  junho: "#33507a",
  harin: "#e76f51",
  doyun: "#4d8b55",
  // 친구들의 표지(학년이 바뀌어도 그대로)
  hairTie: "#f4a261",
  hairPin: "#f2c14e",
  wristband: "#e0822f",
  cap: "#d97706",
  capBrim: "#b45f06",
  // 교복
  middleBlazer: "#33466c",
  middleTie: "#c0504d",
  highBlazer: "#4a505c",
  highTie: "#7f3446",
  shirt: "#f7f6f2",
  shirtShade: "#e4e2dc",
  white: "#ffffff",
  // 손님
  cardigan: "#7d9a7a",
  sweater: "#d99a7e",
  vest: "#8a6f99",
  apron: "#3f7f69",
  stripe: "#dfe7f0",
  chefWhite: "#fbfaf7",
  scarf: "#d9534f",
  hardHat: "#f2b630",
  safetyVest: "#ef7d32",
  reflect: "#f6f3d4",
  workShirt: "#4f6f9a",
  jersey: "#2f6db5",
  headband: "#e0483e",
  labCoat: "#fbfbf9",
  labShirt: "#3c8f95",
  goggles: "#7fc4d8",
  tunic: "#efe4cc",
  himation: "#fbf8f1",
  dopo: "#eef2ec",
  gat: "#1f1c1a",
  kidTee: "#f2c14e",
  pocket: "#ffffff",
} as const;

/* ───────── 길잡이 두더지 ───────── */

export const MOLE = {
  fur: "#8a6a52",
  furDark: "#6f533f",
  belly: "#efe0cd",
  muzzle: "#c9a487",
  nose: "#e07a7a",
  paw: "#e7a596",
  claw: "#b97f71",
  brow: "#5c4636",
  helmetShine: "#3aa6c0",
  lampGlow: "#fbbf24",
  lampLens: "#fff7e0",
  shovelHandle: "#8b94a0",
  shovelGrip: "#55606e",
  shovelBlade: "#cfd6dd",
} as const;

/* ───────── 배경(옅고 대비가 낮게) ───────── */

export const SCENE = {
  plainWall: "#f6f3ec",
  plainFloor: "#ece7dc",

  homeWall: "#f5eee3",
  homeFloor: "#eadfcf",
  homeTrim: "#ebe1d1",
  window: "#e4f0f3",
  windowFrame: "#e3d8c6",
  curtain: "#f1e0cf",
  sofa: "#e7d9c7",
  frame: "#e2d3bd",
  frameArt: "#e4ece0",

  tile: "#eef3f0",
  tileLine: "#e1e9e5",
  cabinet: "#ebe4d8",
  cabinetLine: "#e0d6c6",
  counter: "#e2d8c8",

  classWall: "#f2f0e7",
  board: "#d8e5db",
  boardFrame: "#d9cbb2",
  chalk: "#f2f7f2",
  classFloor: "#e9e1d1",

  sky: "#e6f1f5",
  skyLow: "#eef6f8",
  cloud: "#f7fbfc",
  buildingA: "#dde6ea",
  buildingB: "#e8e3da",
  buildingC: "#e2e8e3",
  windowDim: "#d0dce2",
  sidewalk: "#ebe6dd",
  curb: "#dcd6cb",
  lamp: "#cfd6dc",

  shopWall: "#f4efe5",
  shelf: "#e5dccb",
  goodsA: "#f2d9cb",
  goodsB: "#d9e8d3",
  goodsC: "#d9e6f1",
  goodsD: "#f3e7c6",
  shopCounter: "#e7ddcc",

  hillFar: "#e1eedb",
  hillNear: "#d8e9d1",
  treeTop: "#d2e5cc",
  treeTop2: "#c9dfc2",
  trunk: "#ddcdb8",
  path: "#efe8db",
  bench: "#e2d3be",

  field: "#d9ead3",
  fieldLine: "#f3f8f0",
  stand: "#e4e7ea",
  standLine: "#d8dde2",
  track: "#f0dccd",

  sun: "#fbf1d2",
  mountainFar: "#e0e8ed",
  mountainNear: "#d6e2e7",
  grass: "#e0ecd8",

  nightTop: "#33405f",
  nightLow: "#43507a",
  star: "#e8ecf7",
  moon: "#f3ecd2",
  city: "#2c3752",
  cityLit: "#e8d9a6",

  labWall: "#eef2f4",
  labShelf: "#dfe6ea",
  glass: "#cfdbe0",
  liquidA: "#d4ece6",
  liquidB: "#efe0ee",
  liquidC: "#f3ecce",
  bench2: "#e1e7ea",
  poster: "#e5ecf0",

  peg: "#efe6d6",
  pegHole: "#e2d5c0",
  tool: "#dccdb5",
  workbench: "#dfccb0",
  workFloor: "#e8ddcb",
} as const;

/* ───────── 소품 ───────── */

export const PROP = {
  juice: "#f2a541",
  water: "#9cc3f2",
  glass: "#eef6fb",
  bottle: "#8fcfc0",
  label: "#fff7e8",
  crust: "#e8b86a",
  sauce: "#e46a4f",
  cheese: "#f6d56e",
  pepperoni: "#c8473b",
  sponge: "#f3dcb1",
  cream: "#fffaf2",
  berry: "#e0475a",
  candle: "#8ec5e8",
  flame: "#f6b13c",
  apple: "#e2574c",
  leaf: "#69a85a",
  stem: "#7a5a3c",
  coin: "#f2c14e",
  coinRim: "#d9a13a",
  bill: "#bfe0c2",
  billInk: "#7fb488",
  screen: "#d8eef5",
  device: "#3b4655",
  key: "#eef1f4",
  keyHot: "#f2a541",
  wood: "#e9c98f",
  woodDark: "#cfa86a",
  steel: "#c9d1d8",
  steelDark: "#8b94a0",
  paperC: "#fffdf7",
  paperLine: "#dbe4ec",
  mapLand: "#d8eccf",
  mapWater: "#cfe6f3",
  mapRoad: "#f2c14e",
  pin: "#e0483e",
  clockFace: "#fffdf7",
  calRed: "#e46a4f",
  dice: "#fffdf7",
  cardBack: "#3f78c4",
  cardRed: "#d64545",
  ballA: "#f28b3c",
  ballLine: "#8b4a1f",
  frame: "#3f78c4",
  tire: "#3b4655",
  car: "#e46a4f",
  carGlass: "#d8eef5",
  bus: "#f2c14e",
  building: "#c9d6e3",
  buildingWin: "#eef6fb",
  treeLeaf: "#7cb36c",
  treeLeafDark: "#5f9a52",
  trunk: "#9a7350",
  box: "#d9b07c",
  boxDark: "#c39762",
  tape: "#ecd3a8",
  bookA: "#3f78c4",
  bookB: "#e46a4f",
  bookC: "#4d9a6a",
  pages: "#fffaf0",
  barA: "#2563eb",
  barB: "#d97706",
  barC: "#059669",
  pieA: "#2563eb",
  pieB: "#d97706",
  pieC: "#db2777",
  pieD: "#059669",
  graphLine: "#7c3aed",
  scalePan: "#c9d1d8",
  mercury: "#e0483e",
  trophy: "#f2c14e",
  trophyDark: "#d9a13a",
  flagA: "#e0483e",
  flagPole: "#8b94a0",
  pencil: "#f2c14e",
  pencilTip: "#f3d9b5",
  eraser: "#f29ba0",
  ferrule: "#c9d1d8",
} as const;
