/**
 * 작은 TeX 조판기 — MathLabel이 쓴다. KaTeX 글꼴과 글자 치수로 수식을 **SVG 글자·선만으로** 짠다.
 * (foreignObject 없이 그려서 서버 렌더·정지 그림·모든 브라우저에서 같은 모습이 나온다.)
 *
 * 되는 것: 글자(변수는 기울임, 수·연산은 바로), ^ _ ' , \frac \dfrac, \sqrt, \sqrt[n], \overline, \left( \right),
 * 벡터 \vec{a}(작은 화살표) \overrightarrow{AB}(글자 전체를 덮는 화살표),
 * 그리스 문자, \sin \cos \tan \log …, \times \div \cdot \pm \le \ge \ne \approx \to \infty \emptyset \angle \triangle \circ …,
 * 빈칸·도형 \square(□) \bigcirc(○), 비스듬한 화살표 \nearrow \searrow,
 * \text{…}(한글 가능), \textcolor{팔레트 이름}{…}, 띄우기 \, \: \; \! \quad.
 * 모르는 명령은 개발 중에 오류를 낸다(npm run validate·sheet가 잡는다). 한글 옆의 공백은 남긴다.
 */
import { C, type PaletteKey } from "./palette";
import { MAIN, MATH } from "./texMetrics";

export type TexFont = "main" | "math" | "sans";
/** 글자 하나. y는 기준선에서 아래로(화면 좌표). sy가 있으면 수식 축(cy) 둘레로 세로로 늘린다(큰 괄호) */
export interface TexGlyph {
  k: "g";
  font: TexFont;
  ch: string;
  x: number;
  y: number;
  size: number;
  color?: string;
  sy?: number;
  cy?: number;
}
/** 가로선(분수 막대·윗줄) */
export interface TexRule {
  k: "rule";
  x1: number;
  x2: number;
  y: number;
  w: number;
  color?: string;
}
/** 꺾은선(근호·벡터 화살표) */
export interface TexPoly {
  k: "poly";
  points: [number, number][];
  w: number;
  color?: string;
}
export type TexItem = TexGlyph | TexRule | TexPoly;
/** 짜인 수식. w 너비, h 기준선 위 높이, d 기준선 아래 깊이(모두 논리 단위) */
export interface TexBox {
  w: number;
  h: number;
  d: number;
  items: TexItem[];
  /** 위첨자를 오른쪽으로 미는 양: 마지막 글자의 기울임 보정, 또는 글자 밖으로 나온 벡터 화살표 끝까지 */
  ic?: number;
}

/** 수식 축 높이(em) — 분수 막대·+·= 의 가운데 */
export const AXIS = 0.25;
/** 첨자 크기 비율 */
const SCRIPT = 0.75;
const SCRIPT2 = 0.62;
/** 한글 한 글자 너비 어림(em) — 글자마다 자리를 정해 그리므로 글꼴이 조금 달라도 겹치지 않는다 */
export const HANGUL_EM = 0.95;
const SPACE_EM = 0.3;

type Cls = "ord" | "op" | "bin" | "rel" | "open" | "close" | "punct" | "inner";

type Node =
  | { k: "sym"; ch: string; font: "main" | "math"; cls: Cls }
  | { k: "text"; s: string }
  | { k: "op"; name: string }
  | { k: "list"; items: Node[] }
  | { k: "frac"; num: Node; den: Node }
  | { k: "sqrt"; body: Node; index?: Node }
  | { k: "over"; body: Node }
  | { k: "vec"; body: Node }
  | { k: "arrow"; body: Node }
  | { k: "scripts"; base: Node | null; sup?: Node; sub?: Node }
  | { k: "color"; color: string; body: Node }
  | { k: "space"; em: number }
  | { k: "lr"; left: string; right: string; body: Node }
  | { k: "neq" };

/* ───────── 기호표 ───────── */

const S = (ch: string, font: "main" | "math", cls: Cls) => ({ ch, font, cls });

const GREEK_LOWER: Record<string, string> = {
  alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ϵ", varepsilon: "ε", zeta: "ζ", eta: "η", theta: "θ",
  vartheta: "ϑ", iota: "ι", kappa: "κ", lambda: "λ", mu: "μ", nu: "ν", xi: "ξ", pi: "π", varpi: "ϖ", rho: "ρ",
  varrho: "ϱ", sigma: "σ", varsigma: "ς", tau: "τ", upsilon: "υ", phi: "ϕ", varphi: "φ", chi: "χ", psi: "ψ", omega: "ω",
};
const GREEK_UPPER: Record<string, string> = {
  Gamma: "Γ", Delta: "Δ", Theta: "Θ", Lambda: "Λ", Xi: "Ξ", Pi: "Π", Sigma: "Σ", Upsilon: "Υ", Phi: "Φ", Psi: "Ψ", Omega: "Ω",
};

const SYMBOLS: Record<string, ReturnType<typeof S>> = {
  times: S("×", "main", "bin"),
  div: S("÷", "main", "bin"),
  cdot: S("⋅", "main", "bin"),
  pm: S("±", "main", "bin"),
  circ: S("∘", "main", "bin"),
  cup: S("∪", "main", "bin"),
  cap: S("∩", "main", "bin"),
  land: S("∧", "main", "bin"),
  lor: S("∨", "main", "bin"),
  le: S("≤", "main", "rel"),
  leq: S("≤", "main", "rel"),
  ge: S("≥", "main", "rel"),
  geq: S("≥", "main", "rel"),
  approx: S("≈", "main", "rel"),
  equiv: S("≡", "main", "rel"),
  sim: S("∼", "main", "rel"),
  propto: S("∝", "main", "rel"),
  to: S("→", "main", "rel"),
  rightarrow: S("→", "main", "rel"),
  leftarrow: S("←", "main", "rel"),
  leftrightarrow: S("↔", "main", "rel"),
  nearrow: S("↗", "main", "rel"),
  searrow: S("↘", "main", "rel"),
  nwarrow: S("↖", "main", "rel"),
  swarrow: S("↙", "main", "rel"),
  Rightarrow: S("⇒", "main", "rel"),
  Leftrightarrow: S("⇔", "main", "rel"),
  iff: S("⇔", "main", "rel"),
  implies: S("⇒", "main", "rel"),
  in: S("∈", "main", "rel"),
  subset: S("⊂", "main", "rel"),
  subseteq: S("⊆", "main", "rel"),
  supset: S("⊃", "main", "rel"),
  supseteq: S("⊇", "main", "rel"),
  perp: S("⊥", "main", "rel"),
  parallel: S("∥", "main", "rel"),
  mid: S("|", "main", "rel"),
  infty: S("∞", "main", "ord"),
  emptyset: S("∅", "main", "ord"),
  varnothing: S("∅", "main", "ord"),
  angle: S("∠", "main", "ord"),
  triangle: S("△", "main", "ord"),
  square: S("□", "main", "ord"),
  Box: S("□", "main", "ord"),
  bigcirc: S("○", "main", "ord"),
  degree: S("°", "main", "ord"),
  prime: S("′", "main", "ord"),
  partial: S("∂", "main", "ord"),
  nabla: S("∇", "main", "ord"),
  forall: S("∀", "main", "ord"),
  exists: S("∃", "main", "ord"),
  vert: S("|", "main", "ord"),
  "|": S("∥", "main", "ord"),
  cdots: S("⋯", "main", "inner"),
  ldots: S("…", "main", "inner"),
  dots: S("…", "main", "inner"),
  int: S("∫", "main", "op"),
  colon: S(":", "main", "punct"),
  "{": S("{", "main", "open"),
  "}": S("}", "main", "close"),
  lbrace: S("{", "main", "open"),
  rbrace: S("}", "main", "close"),
  "%": S("%", "main", "ord"),
  "&": S("&", "main", "ord"),
  "#": S("#", "main", "ord"),
  _: S("_", "main", "ord"),
};
for (const [k, v] of Object.entries(GREEK_LOWER)) SYMBOLS[k] = S(v, "math", "ord");
for (const [k, v] of Object.entries(GREEK_UPPER)) SYMBOLS[k] = S(v, "main", "ord");

/** 유니코드로 바로 쓴 기호도 같은 대접 */
const CHAR_SYMBOLS: Record<string, ReturnType<typeof S>> = {};
for (const v of Object.values(SYMBOLS)) if (v.ch !== "|" && v.ch !== ":") CHAR_SYMBOLS[v.ch] ??= v;
CHAR_SYMBOLS["·"] = SYMBOLS.cdot;
CHAR_SYMBOLS["−"] = S("−", "main", "bin");

const FUNCTIONS = new Set(["sin", "cos", "tan", "cot", "sec", "csc", "log", "ln", "exp", "lim", "max", "min", "det", "arcsin", "arccos", "arctan"]);

const SPACES: Record<string, number> = { ",": 3 / 18, ":": 4 / 18, ">": 4 / 18, ";": 5 / 18, "!": -3 / 18, " ": 0.333, quad: 1, qquad: 2, enspace: 0.5 };

/** 아무것도 하지 않는 명령(조판 크기·한계 위치) */
const IGNORED = new Set(["displaystyle", "textstyle", "limits", "nolimits", "mathit", "mathnormal"]);

const isHangul = (ch: string | undefined) => !!ch && /[ᄀ-ᇿ㄰-㆏가-힣]/.test(ch);
/** 본문 글꼴에서 한글만큼 넓은 글자: 한글, 화살표(↗), 동그라미 숫자(①), 도형(□ ○ ◇), 전각 기호 */
const isWide = (ch: string) => isHangul(ch) || /[\u2190-\u21ff\u2460-\u24ff\u25a0-\u25ff\u2600-\u26ff\u3000-\u303f\uff00-\uffef]/.test(ch);

/* ───────── 오류 ───────── */

const STRICT = process.env.NODE_ENV !== "production";

class TexError extends Error {}

/* ───────── 읽기 ───────── */

class Parser {
  i = 0;
  constructor(readonly s: string) {}

  fail(msg: string): never {
    throw new TexError(msg);
  }

  /** until: "}"(묶음 끝) | "eof" | "right"(\right 앞) */
  list(until: "}" | "eof" | "right"): Node[] {
    const out: Node[] = [];
    const s = this.s;
    while (this.i < s.length) {
      const ch = s[this.i];
      if (ch === "}") {
        if (until === "}") return out;
        this.fail("짝이 없는 } 가 있어요");
      }
      if (until === "right" && s.startsWith("\\right", this.i)) return out;
      if (/\s/.test(ch)) {
        const start = this.i;
        while (this.i < s.length && /\s/.test(s[this.i])) this.i++;
        if (isHangul(s[start - 1]) || isHangul(s[this.i])) out.push({ k: "space", em: SPACE_EM });
        continue;
      }
      if (ch === "^" || ch === "_") {
        this.i++;
        const arg = this.arg();
        this.attach(out, ch === "^" ? "sup" : "sub", arg);
        continue;
      }
      if (ch === "'") {
        let n = 0;
        while (s[this.i] === "'") {
          n++;
          this.i++;
        }
        const primes: Node = { k: "list", items: Array.from({ length: n }, () => ({ k: "sym", ch: "′", font: "main", cls: "ord" }) as Node) };
        this.attach(out, "sup", primes);
        continue;
      }
      if (s.startsWith("\\color", this.i) && !/[a-zA-Z]/.test(s[this.i + 6] ?? "")) {
        // \color{이름} — 이 묶음의 나머지에 색
        this.i += 6;
        const color = colorOf(this.raw(), this);
        const rest = this.list(until);
        out.push({ k: "color", color, body: { k: "list", items: rest } });
        return out;
      }
      const atom = this.atom();
      if (atom) out.push(atom);
    }
    if (until === "}") this.fail("닫는 } 가 없어요");
    if (until === "right") this.fail("\\left 와 짝인 \\right 가 없어요");
    return out;
  }

  attach(out: Node[], slot: "sup" | "sub", arg: Node) {
    const last = out[out.length - 1];
    if (last && last.k === "scripts" && !last[slot]) {
      last[slot] = arg;
      return;
    }
    const base = last && last.k !== "space" ? out.pop()! : null;
    out.push({ k: "scripts", base, [slot]: arg });
  }

  /** 명령의 인자 하나: {묶음} 또는 글자·명령 하나 */
  arg(): Node {
    while (this.i < this.s.length && /\s/.test(this.s[this.i])) this.i++;
    if (this.i >= this.s.length) this.fail("인자가 빠졌어요");
    if (this.s[this.i] === "{") {
      this.i++;
      const items = this.list("}");
      this.i++;
      return { k: "list", items };
    }
    const a = this.atom();
    if (!a) this.fail("인자가 빠졌어요");
    return a;
  }

  /** {…} 안의 글을 그대로(\text 등) */
  raw(): string {
    while (this.i < this.s.length && /\s/.test(this.s[this.i])) this.i++;
    if (this.s[this.i] !== "{") this.fail("{ 가 필요해요");
    let depth = 0;
    const start = this.i + 1;
    for (; this.i < this.s.length; this.i++) {
      const c = this.s[this.i];
      if (c === "\\") {
        this.i++;
        continue;
      }
      if (c === "{") depth++;
      else if (c === "}" && --depth === 0) {
        const out = this.s.slice(start, this.i).replace(/\\([{}%&#_ ])/g, "$1");
        this.i++;
        if (out.includes("\\")) this.fail("\\text{…} 안에는 명령을 쓰지 않아요 — 수식 부분은 \\text 밖에 써요");
        return out;
      }
    }
    this.fail("닫는 } 가 없어요");
  }

  delim(): string {
    while (this.i < this.s.length && /\s/.test(this.s[this.i])) this.i++;
    const c = this.s[this.i];
    if (c === "\\") {
      const m = /^\\([a-zA-Z]+|.)/.exec(this.s.slice(this.i));
      if (!m) this.fail("괄호가 빠졌어요");
      this.i += m[0].length;
      const name = m[1];
      if (name === "{" || name === "lbrace") return "{";
      if (name === "}" || name === "rbrace") return "}";
      if (name === "|") return "∥";
      if (name === "vert") return "|";
      this.fail(`\\left/\\right 에 쓸 수 없는 괄호 \\${name}`);
    }
    this.i++;
    if (c === "." || c === "(" || c === ")" || c === "[" || c === "]" || c === "|") return c;
    this.fail(`\\left/\\right 에 쓸 수 없는 괄호 ${c}`);
  }

  atom(): Node | null {
    const s = this.s;
    const ch = s[this.i];
    if (ch === "{") {
      this.i++;
      const items = this.list("}");
      this.i++;
      return { k: "list", items };
    }
    if (ch === "\\") return this.command();
    if (isHangul(ch)) {
      let j = this.i;
      while (j < s.length && isHangul(s[j])) j++;
      const text = s.slice(this.i, j);
      this.i = j;
      return { k: "text", s: text };
    }
    this.i++;
    if (ch === "~") return { k: "space", em: 0.333 };
    if (ch === "$") this.fail("수식 안에 $ 를 쓰지 않아요(MathLabel의 tex에는 $ 없이 수식만)");
    if (ch === "^" || ch === "_") this.fail("첨자 기호(^ _)가 겹쳤어요 — x^{2} 처럼 써요");
    if (/[0-9.]/.test(ch)) return { k: "sym", ch, font: "main", cls: "ord" };
    if (/[a-zA-Z]/.test(ch)) return { k: "sym", ch, font: "math", cls: "ord" };
    if (ch === "≠") return { k: "neq" };
    if (ch === "-") return { k: "sym", ch: "−", font: "main", cls: "bin" };
    if (ch === "+" || ch === "*") return { k: "sym", ch, font: "main", cls: "bin" };
    if (ch === "=" || ch === "<" || ch === ">" || ch === ":") return { k: "sym", ch, font: "main", cls: "rel" };
    if (ch === "," || ch === ";") return { k: "sym", ch, font: "main", cls: "punct" };
    if (ch === "(" || ch === "[") return { k: "sym", ch, font: "main", cls: "open" };
    if (ch === ")" || ch === "]" || ch === "!" || ch === "?") return { k: "sym", ch, font: "main", cls: "close" };
    if (ch === "|" || ch === "/" || ch === "@" || ch === '"') return { k: "sym", ch, font: "main", cls: "ord" };
    if (ch === "π" || ch === "θ" || ch === "α" || ch === "β") return { k: "sym", ch, font: "math", cls: "ord" };
    const known = CHAR_SYMBOLS[ch];
    if (known) return { k: "sym", ...known };
    // 그 밖의 글자(①, ★ …)는 글자 그대로
    return { k: "text", s: ch };
  }

  command(): Node | null {
    const m = /^\\([a-zA-Z]+|.)/.exec(this.s.slice(this.i));
    if (!m) this.fail("\\ 뒤에 명령이 없어요");
    this.i += m[0].length;
    const name = m[1];
    if (name in SPACES) return { k: "space", em: SPACES[name] };
    if (name === "$") this.fail("달러 기호(\\$)는 쓰지 않아요 — '달러'로 적어요");
    const sym = SYMBOLS[name];
    if (sym) return { k: "sym", ...sym };
    if (FUNCTIONS.has(name)) return { k: "op", name };
    if (IGNORED.has(name)) return null;
    switch (name) {
      case "frac":
      case "dfrac":
      case "tfrac": {
        const num = this.arg();
        const den = this.arg();
        return { k: "frac", num, den };
      }
      case "sqrt": {
        // 거듭제곱근 \sqrt[n]{…}: [ ] 안은 작은 지수로
        let index: Node | undefined;
        if (this.s[this.i] === "[") {
          const end = this.s.indexOf("]", this.i);
          if (end < 0) this.fail("\\sqrt[ 의 ] 가 없어요");
          index = { k: "list", items: new Parser(this.s.slice(this.i + 1, end)).list("eof") };
          this.i = end + 1;
        }
        return { k: "sqrt", body: this.arg(), index };
      }
      case "overline":
      case "bar":
        return { k: "over", body: this.arg() };
      case "vec":
        return { k: "vec", body: this.arg() };
      case "overrightarrow":
        return { k: "arrow", body: this.arg() };
      case "ne":
      case "neq":
        return { k: "neq" };
      case "text":
      case "textrm":
      case "mathrm":
      case "textup":
        return { k: "text", s: this.raw() };
      case "operatorname":
        return { k: "op", name: this.raw() };
      case "textcolor": {
        const color = colorOf(this.raw(), this);
        return { k: "color", color, body: this.arg() };
      }
      case "left": {
        const left = this.delim();
        const items = this.list("right");
        this.i += "\\right".length;
        const right = this.delim();
        return { k: "lr", left, right, body: { k: "list", items } };
      }
      case "right":
        this.fail("\\left 없이 \\right 가 나왔어요");
    }
    this.fail(`모르는 명령 \\${name} (src/anims/kit/README.md의 '수식 글자' 목록을 보세요)`);
  }
}

function colorOf(key: string, p: Parser): string {
  const k = key.trim();
  if (k in C) return C[k as PaletteKey];
  p.fail(`\\textcolor 에는 팔레트 이름(${Object.keys(C).join(", ")})만 써요 — "${k}"`);
}

/* ───────── 짜기 ───────── */

/** TeX 원자 사이 띄우기(mu = em/18). 괄호 안 값은 첨자 크기에서 0 */
const SPACING: Record<Cls, Partial<Record<Cls, [number, boolean]>>> = {
  ord: { op: [3, true], bin: [4, false], rel: [5, false], inner: [3, false] },
  op: { ord: [3, true], op: [3, true], rel: [5, false], inner: [3, false] },
  bin: { ord: [4, false], op: [4, false], open: [4, false], inner: [4, false] },
  rel: { ord: [5, false], op: [5, false], open: [5, false], inner: [5, false] },
  open: {},
  close: { op: [3, true], bin: [4, false], rel: [5, false], inner: [3, false] },
  punct: { ord: [3, false], op: [3, false], rel: [3, false], open: [3, false], close: [3, false], punct: [3, false], inner: [3, false] },
  inner: { ord: [3, false], op: [3, true], bin: [4, false], rel: [5, false], open: [3, false], punct: [3, false], inner: [3, false] },
};
function spacing(a: Cls, b: Cls, level: number): number {
  const v = SPACING[a][b];
  if (!v) return 0;
  if (level > 0 && !v[1]) return 0;
  return v[0] / 18;
}

function clsOf(n: Node): Cls {
  switch (n.k) {
    case "sym":
      return n.cls;
    case "op":
      return "op";
    case "neq":
      return "rel";
    case "frac":
    case "lr":
      return "inner";
    case "scripts":
      return n.base ? clsOf(n.base) : "ord";
    case "color":
      return n.body.k === "list" && n.body.items.length === 1 ? clsOf(n.body.items[0]) : n.body.k === "list" ? "ord" : clsOf(n.body);
    default:
      return "ord";
  }
}

/** 하나만 든 묶음({a})과 색을 벗긴 마디 */
function bare(n: Node): Node {
  if (n.k === "color") return bare(n.body);
  return n.k === "list" && n.items.length === 1 ? bare(n.items[0]) : n;
}
/** 글자 하나 위의 \vec인지 */
const isVecChar = (n: Node) => n.k === "vec" && bare(n.body).k === "sym";

/**
 * 위에 얹는 화살표 — 비율(em)은 자막의 KaTeX와 같다. 선만 조금 굵다(휴대폰에서 흐려지지 않게).
 * barb: 끝에서 위 날개까지 [뒤로, 위·아래로], [휜 가운데 점]. 아래 날개는 lower만큼 더 뒤로 간다.
 */
const ARROW_W = 0.05;
const VEC_HEAD = { barb: [[0.075, 0.075], [0.052, 0.027]], lower: 0.04 } as const;
const OVER_HEAD = { barb: [[0.225, 0.236], [0.14, 0.09]], lower: 0 } as const;
function arrowItem(x1: number, x2: number, up: number, head: typeof VEC_HEAD | typeof OVER_HEAD, size: number, color?: string): TexPoly {
  const at = (back: number, dy: number): [number, number] => [x2 - back * size, -up - dy * size];
  const [[bx, by], [mx, my]] = head.barb;
  // 위 날개 → 끝 → 몸통 → 끝 → 아래 날개를 한 붓으로(요소 하나)
  return { k: "poly", w: ARROW_W * size, color, points: [at(bx, by), at(mx, my), [x2, -up], [x1, -up], [x2, -up], at(mx + head.lower / 2, -my), at(bx + head.lower, -by)] };
}

const empty = (): TexBox => ({ w: 0, h: 0, d: 0, items: [] });

function shifted(items: TexItem[], dx: number, dy: number): TexItem[] {
  if (!dx && !dy) return items;
  return items.map((it) => {
    if (it.k === "g") return { ...it, x: it.x + dx, y: it.y + dy, cy: it.cy == null ? undefined : it.cy + dy };
    if (it.k === "rule") return { ...it, x1: it.x1 + dx, x2: it.x2 + dx, y: it.y + dy };
    return { ...it, points: it.points.map(([x, y]) => [x + dx, y + dy] as [number, number]) };
  });
}

function glyph(ch: string, font: "main" | "math", size: number, color?: string): TexBox {
  const m = font === "math" ? MATH[ch] : MAIN[ch];
  if (!m) return textRun(ch, size, color);
  const ic = font === "math" ? (m as readonly number[])[3] * size : 0;
  return { w: m[0] * size, h: Math.max(0, m[1]) * size, d: Math.max(0, m[2]) * size, ic, items: [{ k: "g", font, ch, x: 0, y: 0, size, color }] };
}

/** 바로 선 글(\text, 한글, 함수 이름) — ASCII는 KaTeX 보통체, 나머지는 본문 글꼴 */
function textRun(s: string, size: number, color?: string): TexBox {
  const items: TexItem[] = [];
  let x = 0;
  let h = 0;
  let d = 0;
  for (const ch of s) {
    if (/\s/.test(ch)) {
      x += SPACE_EM * size;
      continue;
    }
    const m = ch.charCodeAt(0) < 128 ? MAIN[ch] : undefined;
    if (m) {
      items.push({ k: "g", font: "main", ch, x, y: 0, size, color });
      x += m[0] * size;
      h = Math.max(h, m[1] * size);
      d = Math.max(d, m[2] * size);
    } else {
      items.push({ k: "g", font: "sans", ch, x, y: 0, size, color });
      x += (isWide(ch) ? HANGUL_EM : 0.62) * size;
      h = Math.max(h, 0.8 * size);
      d = Math.max(d, 0.12 * size);
    }
  }
  return { w: x, h, d, items };
}

function layList(nodes: Node[], size: number, level: number, color?: string): TexBox {
  const atoms = nodes.map((n) => ({ n, cls: clsOf(n) }));
  // 앞에 짝이 없는 이항 연산은 부호(−3)로
  let prev: Cls | null = null;
  for (const a of atoms) {
    if (a.n.k === "space") continue;
    if (a.cls === "bin" && (prev === null || prev === "bin" || prev === "op" || prev === "rel" || prev === "open" || prev === "punct")) a.cls = "ord";
    prev = a.cls;
  }
  // 뒤에 짝이 없는 이항 연산도
  for (let i = atoms.length - 1, next: Cls | null = null; i >= 0; i--) {
    const a = atoms[i];
    if (a.n.k === "space") continue;
    if (a.cls === "bin" && (next === null || next === "rel" || next === "close" || next === "punct")) a.cls = "ord";
    next = a.cls;
  }
  const box = empty();
  let last: Cls | null = null;
  for (const a of atoms) {
    if (a.n.k === "space") {
      box.w += a.n.em * size;
      continue;
    }
    if (last) box.w += spacing(last, a.cls, level) * size;
    const b = lay(a.n, size, level, color);
    box.items.push(...shifted(b.items, box.w, 0));
    box.w += b.w;
    box.h = Math.max(box.h, b.h);
    box.d = Math.max(box.d, b.d);
    box.ic = b.ic;
    last = a.cls;
  }
  return box;
}

function lay(n: Node, size: number, level: number, color?: string): TexBox {
  switch (n.k) {
    case "sym":
      return glyph(n.ch, n.font, size, color);
    case "text":
      return textRun(n.s, size, color);
    case "op":
      return textRun(n.name, size, color);
    case "space":
      return { ...empty(), w: n.em * size };
    case "list":
      return layList(n.items, size, level, color);
    case "color":
      return lay(n.body, size, level, n.color);
    case "neq": {
      const eq = glyph("=", "main", size, color);
      const sl = glyph("/", "main", size, color);
      return { w: eq.w, h: Math.max(eq.h, sl.h), d: Math.max(eq.d, sl.d), items: [...eq.items, ...shifted(sl.items, (eq.w - sl.w) / 2, 0)] };
    }
    case "frac": {
      const num = lay(n.num, size, level, color);
      const den = lay(n.den, size, level, color);
      const rule = 0.06 * size;
      const axis = AXIS * size;
      const clr = 0.13 * size;
      let u = 0.677 * size;
      let v = 0.686 * size;
      if (u - num.d < axis + rule / 2 + clr) u = axis + rule / 2 + clr + num.d;
      if (den.h - v > axis - rule / 2 - clr) v = den.h - (axis - rule / 2 - clr);
      const pad = 0.1 * size;
      const w = Math.max(num.w, den.w) + 2 * pad;
      return {
        w,
        h: u + num.h,
        d: v + den.d,
        items: [
          ...shifted(num.items, (w - num.w) / 2, -u),
          { k: "rule", x1: pad * 0.4, x2: w - pad * 0.4, y: -axis, w: rule, color },
          ...shifted(den.items, (w - den.w) / 2, v),
        ],
      };
    }
    case "sqrt": {
      const body = lay(n.body, size, level, color);
      const sw = 0.06 * size;
      const top = Math.max(body.h, 0.62 * size) + 0.14 * size; // 윗줄 높이(기준선 위)
      const bottom = Math.max(body.d, 0) + 0.06 * size; // 근호 아래 끝(기준선 아래)
      const span = top + bottom;
      const tickUp = -bottom + Math.min(0.46 * size, span * 0.45);
      // 거듭제곱근의 지수: 첨자 크기로 근호 왼쪽 위에 — 기준선은 근호 높이의 0.6(TeX와 같다),
      // 오른쪽 끝은 올라가는 획 바로 앞. 지수가 넓으면 근호를 그만큼 오른쪽으로 민다.
      let dx = 0;
      let idxTop = 0;
      let idxItems: TexItem[] = [];
      if (n.index) {
        const idx = lay(n.index, size * (level === 0 ? SCRIPT : SCRIPT2 / SCRIPT), level + 1, color);
        const right = 0.42 * size;
        dx = Math.max(0, idx.w - right + 0.04 * size);
        const lift = Math.max(0.6 * span - bottom, tickUp + 0.08 * size + idx.d);
        idxItems = shifted(idx.items, dx + right - idx.w, -lift);
        idxTop = lift + idx.h;
      }
      const foot = (x: number, yUp: number): [number, number] => [dx + x * size, -yUp];
      const bx = dx + 0.66 * size;
      const w = bx + body.w + 0.08 * size;
      return {
        w,
        h: Math.max(top + sw / 2, idxTop),
        d: bottom + sw / 2,
        items: [
          {
            k: "poly",
            w: sw,
            color,
            points: [foot(0.04, tickUp - 0.06 * size), foot(0.15, tickUp), foot(0.3, -bottom), [dx + 0.58 * size, -top], [w, -top]],
          },
          ...shifted(body.items, bx, 0),
          ...idxItems,
        ],
      };
    }
    case "over": {
      const body = lay(n.body, size, level, color);
      const sw = 0.055 * size;
      const y = body.h + 0.12 * size;
      return { w: body.w, h: y + sw, d: body.d, items: [{ k: "rule", x1: 0, x2: body.w, y: -y, w: sw, color }, ...body.items] };
    }
    case "vec": {
      const body = lay(n.body, size, level, color);
      const ch = bare(n.body);
      const skew = ch.k === "sym" && ch.font === "math" ? (MATH[ch.ch]?.[4] ?? 0) : 0;
      const mid = body.w / 2 + skew * size;
      const half = 0.21 * size;
      const up = Math.max(0, body.h - 0.431 * size) + 0.615 * size; // 소문자 높이(0.431)보다 큰 만큼 올린다
      const tip = mid + half;
      return {
        w: body.w,
        h: up + (0.075 + ARROW_W / 2) * size,
        d: body.d,
        ic: Math.max(body.ic ?? 0, tip + 0.06 * size - body.w),
        items: [arrowItem(mid - half, tip, up, VEC_HEAD, size, color), ...body.items],
      };
    }
    case "arrow": {
      const body = lay(n.body, size, level, color);
      const w = Math.max(body.w, 0.888 * size);
      const up = body.h + 0.261 * size;
      const end = (ARROW_W / 2) * size;
      return {
        w,
        h: up + 0.261 * size,
        d: body.d,
        items: [arrowItem(end, w - end, up, OVER_HEAD, size, color), ...shifted(body.items, (w - body.w) / 2, 0)],
      };
    }
    case "lr": {
      const body = lay(n.body, size, level, color);
      const axis = AXIS * size;
      const half = Math.max(body.h - axis, body.d + axis) + 0.08 * size;
      const k = Math.max(1, half / (0.5 * size));
      const side = (ch: string): TexBox => {
        if (ch === ".") return { ...empty(), w: 0.12 * size };
        const g = glyph(ch, "main", size, color);
        if (k === 1) return g;
        const it = g.items[0] as TexGlyph;
        return { w: g.w, h: axis + (g.h - axis) * k, d: (g.d + axis) * k - axis, items: [{ ...it, sy: k, cy: -axis }] };
      };
      const l = side(n.left);
      const r = side(n.right);
      return {
        w: l.w + body.w + r.w,
        h: Math.max(l.h, body.h, r.h),
        d: Math.max(l.d, body.d, r.d),
        items: [...l.items, ...shifted(body.items, l.w, 0), ...shifted(r.items, l.w + body.w, 0)],
      };
    }
    case "scripts": {
      const base = n.base ? lay(n.base, size, level, color) : empty();
      const ss = size * (level === 0 ? SCRIPT : SCRIPT2 / SCRIPT);
      const sup = n.sup ? lay(n.sup, ss, level + 1, color) : null;
      const sub = n.sub ? lay(n.sub, ss, level + 1, color) : null;
      // \vec{a}의 첨자는 화살표가 없는 a에 붙인 자리 그대로(화살표 높이만큼 올라가지 않게)
      const isChar = !!n.base && (n.base.k === "sym" || isVecChar(bare(n.base)));
      let u = 0;
      let v = 0;
      if (sup) u = Math.max(0.413 * size, isChar ? 0 : base.h - 0.386 * ss, sup.d + 0.108 * size);
      if (sub) v = Math.max(sup ? 0.247 * size : 0.15 * size, sub.h - 0.345 * size, isChar ? 0 : base.d - 0.05 * ss);
      if (sup && sub) {
        const gap = u - sup.d - (sub.h - v);
        if (gap < 0.16 * size) v += 0.16 * size - gap;
      }
      const items = [...base.items];
      let w = base.w;
      if (sup) items.push(...shifted(sup.items, base.w + (base.ic ?? 0), -u));
      if (sub) items.push(...shifted(sub.items, base.w, v));
      w += Math.max(sup ? sup.w + (base.ic ?? 0) : 0, sub ? sub.w : 0) + 0.05 * size;
      return {
        w,
        h: Math.max(base.h, sup ? u + sup.h : 0),
        d: Math.max(base.d, sub ? v + sub.d : 0),
        items,
      };
    }
  }
}

/* ───────── 바깥 ───────── */

const cache = new Map<string, TexBox>();

/**
 * 수식을 짠다(크기 size = 글자 크기, 논리 단위). 같은 수식·크기는 한 번만 짠다.
 * 개발 중에는 잘못된 수식이 오류를 낸다. 배포판에서는 글자 그대로 보여 준다.
 */
export function layoutTex(src: string, size: number): TexBox {
  const key = `${size}|${src}`;
  const hit = cache.get(key);
  if (hit) return hit;
  let box: TexBox;
  try {
    const p = new Parser(src);
    box = layList(p.list("eof"), size, 0);
  } catch (e) {
    if (STRICT || !(e instanceof TexError)) throw new Error(`MathLabel 수식 "${src}": ${(e as Error).message}`);
    box = textRun(src.replace(/\\/g, ""), size);
  }
  if (cache.size > 400) cache.delete(cache.keys().next().value!);
  cache.set(key, box);
  return box;
}

/** 수식의 크기 { width, height(기준선 위), depth(기준선 아래) } — 상자·자리 맞추기에 */
export function measureTex(src: string, size: number) {
  const b = layoutTex(src, size);
  return { width: b.w, height: b.h, depth: b.d };
}
