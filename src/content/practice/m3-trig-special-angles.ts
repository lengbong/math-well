import type { PracticeSet } from "@/content/types";
import { choice, gcd, josaOnly, need, numeric, pickOne, type Rng } from "@/lib/practice";

/** (n/d)·√r 꼴의 수. r은 1, 2, 3, 6 가운데 하나(제곱 인수 없음) */
interface Rad {
  n: number;
  d: number;
  r: number;
}
function mk(n: number, d: number, r = 1): Rad {
  for (let k = 5; k >= 2; k--) {
    while (r % (k * k) === 0) {
      n *= k;
      r /= k * k;
    }
  }
  const g = gcd(n, d) || 1;
  const s = d < 0 ? -1 : 1;
  return { n: (s * n) / g, d: (s * d) / g, r };
}
const mul = (a: Rad, b: Rad) => mk(a.n * b.n, a.d * b.d, a.r * b.r);
const div = (a: Rad, b: Rad) => mk(a.n * b.d, a.d * b.n * b.r, a.r * b.r);
const val = (a: Rad) => (a.n / a.d) * Math.sqrt(a.r);
const int = (k: number) => mk(k, 1);
function tex(a: Rad): string {
  const sign = a.n < 0 ? "-" : "";
  const n = Math.abs(a.n);
  const top = a.r === 1 ? String(n) : `${n === 1 ? "" : n}\\sqrt{${a.r}}`;
  return a.d === 1 ? `${sign}${top}` : `${sign}\\dfrac{${top}}{${a.d}}`;
}

type Fn = "sin" | "cos" | "tan";
type Deg = 30 | 45 | 60;
interface Entry {
  fn: Fn;
  deg: Deg;
  v: Rad;
}
const TABLE: Entry[] = [
  { fn: "sin", deg: 30, v: mk(1, 2) },
  { fn: "sin", deg: 45, v: mk(1, 2, 2) },
  { fn: "sin", deg: 60, v: mk(1, 2, 3) },
  { fn: "cos", deg: 30, v: mk(1, 2, 3) },
  { fn: "cos", deg: 45, v: mk(1, 2, 2) },
  { fn: "cos", deg: 60, v: mk(1, 2) },
  { fn: "tan", deg: 30, v: mk(1, 3, 3) },
  { fn: "tan", deg: 45, v: mk(1, 1) },
  { fn: "tan", deg: 60, v: mk(1, 1, 3) },
];
const name = (e: Entry) => `\\${e.fn} ${e.deg}°`;
const VALUES = [mk(1, 2), mk(1, 2, 2), mk(1, 2, 3), mk(1, 3, 3), mk(1, 1), mk(1, 1, 3)];
const look = (fn: Fn, deg: Deg) => TABLE.find((e) => e.fn === fn && e.deg === deg)!;
const seg = (s: string) => `\\overline{${s}}`;
const RIGHT = "$\\angle C = 90°$인 직각삼각형 ABC";
/** ∠A의 크기에 따른 세 변 BC : CA : AB */
const SIDES: Record<Deg, Record<"BC" | "CA" | "AB", Rad>> = {
  30: { BC: int(1), CA: mk(1, 1, 3), AB: int(2) },
  45: { BC: int(1), CA: int(1), AB: mk(1, 1, 2) },
  60: { BC: mk(1, 1, 3), CA: int(1), AB: int(2) },
};
type SideName = "BC" | "CA" | "AB";
/** 두 변을 잇는 삼각비: (위 변) ÷ (아래 변) */
function link(x: SideName, y: SideName): { fn: Fn; top: SideName; bottom: SideName } {
  const has = (s: SideName) => x === s || y === s;
  if (has("BC") && has("AB")) return { fn: "sin", top: "BC", bottom: "AB" };
  if (has("CA") && has("AB")) return { fn: "cos", top: "CA", bottom: "AB" };
  return { fn: "tan", top: "BC", bottom: "CA" };
}
/** 아는 변 x(길이 len)에서 변 y를 구하는 풀이 글 */
function sideExplain(deg: Deg, x: SideName, len: Rad, y: SideName, ans: Rad): string {
  const l = link(x, y);
  const e = look(l.fn, deg);
  const relation = `$${name(e)} = \\dfrac{${seg(l.top)}}{${seg(l.bottom)}}$이고 $${name(e)} = ${tex(e.v)}$${josaOnly(e.v.r !== 1 ? e.v.r : e.v.n, "이에요/예요")}.`;
  const work = y === l.top ? `${tex(len)} \\times ${tex(e.v)}` : `${tex(len)} \\div ${tex(e.v)}`;
  return `${relation} 그래서 $${seg(y)} = ${work} = ${tex(ans)}$${josaOnly(ans.r !== 1 ? ans.r : Math.abs(ans.n), "이에요/예요")}.`;
}
const pickSides = (r: Rng): [SideName, SideName] => {
  const [x, y] = r.sample(["BC", "CA", "AB"] as SideName[], 2);
  return [x, y];
};
/** 값이 정답과 다른 오답만 남긴다 */
const others = (correct: Rad, cands: Rad[]) => cands.filter((c) => Math.abs(val(c) - val(correct)) > 1e-9).map((c) => `$${tex(c)}$`);

const set: PracticeSet = {
  conceptId: "m3-trig-special-angles",
  templates: [
    {
      id: "table-value",
      title: "특수한 각의 삼각비 값",
      level: 1,
      make: (r) => {
        const e = r.pick(TABLE);
        const from = e.deg === 45 ? "직각이등변삼각형(변의 비 $1 : 1 : \\sqrt{2}$)" : "정삼각형을 반으로 자른 직각삼각형(변의 비 $1 : \\sqrt{3} : 2$)";
        return choice(r, {
          prompt: `$${name(e)}$의 값은 무엇일까요?`,
          correct: `$${tex(e.v)}$`,
          wrong: others(e.v, r.shuffle(VALUES)),
          hints: [`${from}을 떠올려요.`, `${e.deg}°를 기준각으로 놓고 마주 보는 변, 낀 변, 빗변을 찾아요.`],
          explain: `${from}에서 ${e.deg}°를 기준각으로 보면 $${name(e)} = ${tex(e.v)}$${josaOnly(e.v.r !== 1 ? e.v.r : e.v.n, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "angle-from-value",
      title: "삼각비의 값으로 각 찾기",
      level: 1,
      make: (r) => {
        const e = r.pick(TABLE);
        const choices = ["$30°$", "$45°$", "$60°$"];
        return pickOne({
          prompt: `${RIGHT}에서 $\\${e.fn} A = ${tex(e.v)}$일 때, $\\angle A$의 크기는 얼마일까요?`,
          choices,
          correct: `$${e.deg}°$`,
          hints: [`30°, 45°, 60°의 $\\${e.fn}$ 값을 차례로 떠올려요.`, "예각에서는 삼각비의 값이 같으면 각의 크기도 같아요."],
          explain: `$${name(e)} = ${tex(e.v)}$${josaOnly(e.v.r !== 1 ? e.v.r : e.v.n, "이고/이고")}, 예각에서 $\\${e.fn}$의 값이 같으면 각도 같으므로 $\\angle A = ${e.deg}°$예요.`,
        });
      },
    },
    {
      id: "rational-calculation",
      title: "표에서 꺼내 계산하기",
      level: 1,
      make: (r) => {
        const [p, q] = r.sample(TABLE, 2);
        const op = r.pick(["\\times", "\\times", "+", "-"]);
        let res: Rad;
        if (op === "\\times") {
          need(p.v.r === q.v.r);
          res = mul(p.v, q.v);
        } else {
          need(p.v.r === 1 && q.v.r === 1);
          res = op === "+" ? mk(p.v.n * q.v.d + q.v.n * p.v.d, p.v.d * q.v.d) : mk(p.v.n * q.v.d - q.v.n * p.v.d, p.v.d * q.v.d);
        }
        need(res.r === 1 && res.n > 0);
        return numeric({
          prompt: `$${name(p)} ${op} ${name(q)}$의 값을 구하세요. (정수가 아니면 분수로 답하세요.)`,
          answer: res.n / res.d,
          hints: ["두 삼각비의 값을 각각 표에서 떠올려요.", "근호끼리 곱하면 $\\sqrt{2} \\times \\sqrt{2} = 2$, $\\sqrt{3} \\times \\sqrt{3} = 3$처럼 근호가 사라져요."],
          explain: `$${name(p)} = ${tex(p.v)}$, $${name(q)} = ${tex(q.v)}$에서 $${tex(p.v)} ${op} ${tex(q.v)} = ${tex(res)}$${josaOnly(res.n, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "irrational-calculation",
      title: "근호가 남는 계산",
      level: 2,
      make: (r) => {
        const [p, q] = r.sample(TABLE, 2);
        const op = r.pick(["\\times", "\\times", "+", "-"]);
        let res: Rad;
        if (op === "\\times") {
          need(val(p.v) !== 1 && val(q.v) !== 1);
          res = mul(p.v, q.v);
        } else {
          need(p.v.r === q.v.r && p.v.r !== 1);
          res = op === "+" ? mk(p.v.n * q.v.d + q.v.n * p.v.d, p.v.d * q.v.d, p.v.r) : mk(p.v.n * q.v.d - q.v.n * p.v.d, p.v.d * q.v.d, p.v.r);
        }
        need(res.r !== 1 && res.n > 0);
        const cands = r.shuffle([mk(2 * res.n, res.d, res.r), mk(res.n, 2 * res.d, res.r), mk(res.n, res.d), ...[2, 3, 6].filter((x) => x !== res.r).map((x) => mk(res.n, res.d, x))]);
        return choice(r, {
          prompt: `$${name(p)} ${op} ${name(q)}$의 값은 무엇일까요?`,
          correct: `$${tex(res)}$`,
          wrong: others(res, cands),
          hints: ["두 삼각비의 값을 각각 표에서 떠올려요.", op === "\\times" ? "분자는 분자끼리, 분모는 분모끼리 곱해요. $\\sqrt{2} \\times \\sqrt{3} = \\sqrt{6}$이에요." : "근호 안의 수가 같으면 분모를 통분해서 더하거나 뺄 수 있어요."],
          explain: `$${name(p)} = ${tex(p.v)}$, $${name(q)} = ${tex(q.v)}$에서 $${tex(p.v)} ${op} ${tex(q.v)} = ${tex(res)}$${josaOnly(res.r, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "compare-values",
      title: "삼각비의 크기 비교",
      level: 2,
      make: (r) => {
        const picks = r.sample(TABLE, 4);
        need(new Set(picks.map((e) => tex(e.v))).size === 4);
        const big = r.bool();
        const vals = picks.map((e) => val(e.v));
        const win = picks[vals.indexOf(big ? Math.max(...vals) : Math.min(...vals))];
        const list = picks.map((e) => `$${name(e)}$`);
        return pickOne({
          prompt: `${list.join(", ")} 가운데 값이 가장 ${big ? "큰" : "작은"} 것은 무엇일까요?`,
          choices: list,
          correct: `$${name(win)}$`,
          hints: ["네 값을 각각 표에서 떠올려요.", "$\\sqrt{2}$는 약 1.41, $\\sqrt{3}$은 약 1.73이에요."],
          explain: `값은 차례로 ${picks.map((e) => `$${tex(e.v)}$`).join(", ")} 순서예요. 어림하면 ${vals.map((v) => (v === 1 || v === 0.5 ? String(v) : `약 ${v.toFixed(2)}`)).join(", ")} 순서라서 가장 ${big ? "큰" : "작은"} 것은 $${name(win)}$예요.`,
        });
      },
    },
    {
      id: "side-with-root",
      title: "변의 길이 구하기(근호가 남는 답)",
      level: 2,
      make: (r) => {
        const deg = r.pick([30, 45, 60] as Deg[]);
        const [x, y] = pickSides(r);
        const len = int(r.int(2, 12));
        const ans = mul(len, div(SIDES[deg][y], SIDES[deg][x]));
        need(ans.r !== 1);
        const third = (["BC", "CA", "AB"] as SideName[]).find((s) => s !== x && s !== y)!;
        const cands = [
          mul(len, div(SIDES[deg][third], SIDES[deg][x])),
          mul(len, div(SIDES[deg][x], SIDES[deg][y])),
          mk(ans.n, ans.d, ans.r === 3 ? 2 : 3),
          mk(2 * ans.n, ans.d, ans.r),
          mk(ans.n, 2 * ans.d, ans.r),
        ];
        return choice(r, {
          prompt: `${RIGHT}에서 $\\angle A = ${deg}°$, $${seg(x)} = ${tex(len)}$일 때, $${seg(y)}$의 길이는 무엇일까요?`,
          correct: `$${tex(ans)}$`,
          wrong: others(ans, cands),
          hints: [`$${seg(x)}$, $${seg(y)}$ 두 변을 잇는 삼각비가 sin, cos, tan 가운데 무엇인지 찾아요.`, "분모에 근호가 남으면 유리화해요."],
          explain: sideExplain(deg, x, len, y, ans),
        });
      },
    },
    {
      id: "side-integer",
      title: "변의 길이 구하기(정수인 답)",
      level: 2,
      make: (r) => {
        const deg = r.pick([30, 45, 60] as Deg[]);
        const [x, y] = pickSides(r);
        const k = r.int(2, 12);
        const len = mul(int(k), div(SIDES[deg][x], SIDES[deg][y]));
        need(len.d === 1 && !(len.r === 1 && len.n === k));
        return numeric({
          prompt: `${RIGHT}에서 $\\angle A = ${deg}°$, $${seg(x)} = ${tex(len)}$일 때, $${seg(y)}$의 길이를 구하세요.`,
          answer: k,
          hints: [`$${seg(x)}$, $${seg(y)}$ 두 변을 잇는 삼각비가 sin, cos, tan 가운데 무엇인지 찾아요.`, `그 삼각비의 ${deg}° 값을 넣어 식을 세워요.`],
          explain: sideExplain(deg, x, len, y, int(k)),
        });
      },
    },
    {
      id: "two-triangles",
      title: "붙어 있는 두 직각삼각형",
      level: 3,
      make: (r) => {
        const [b, d] = r.pick([[30, 45], [30, 60], [45, 60]] as [Deg, Deg][]);
        const h = d === 60 ? r.pick([3, 6, 9, 12]) : r.int(2, 9);
        const bc = div(int(h), look("tan", b).v);
        const dc = div(int(h), look("tan", d).v);
        // BD = BC − DC. 근호 안의 수가 같으면 한 항으로, 다르면 두 항으로 쓴다
        const two = (p: Rad, q: Rad, sign: "+" | "-") => ({ t: `${tex(p)} ${sign} ${tex(q)}`, v: sign === "+" ? val(p) + val(q) : val(p) - val(q) });
        const one = (p: Rad) => ({ t: tex(p), v: val(p) });
        const same = bc.r === dc.r;
        const correct = same ? one(mk(bc.n * dc.d - dc.n * bc.d, bc.d * dc.d, bc.r)) : two(bc, dc, "-");
        const cands = [one(bc), one(dc), same ? one(mk(bc.n * dc.d + dc.n * bc.d, bc.d * dc.d, bc.r)) : two(bc, dc, "+"), one(mul(int(h), look("tan", b).v)), one(int(2 * h))];
        const wrong = cands.filter((c) => Math.abs(c.v - correct.v) > 1e-9 && c.v > 0).map((c) => `$${c.t}$`);
        return choice(r, {
          prompt: `${RIGHT}에서 $\\angle B = ${b}°$, $${seg("AC")} = ${h}$${josaOnly(h, "이에요/예요")}. 변 BC 위의 점 D에 대하여 $\\angle ADC = ${d}°$일 때, $${seg("BD")}$의 길이는 무엇일까요?`,
          correct: `$${correct.t}$`,
          wrong,
          hints: ["직각삼각형 ABC와 직각삼각형 ADC에서 tan을 써서 $\\overline{BC}$와 $\\overline{DC}$를 각각 구해요.", "$\\overline{BD} = \\overline{BC} - \\overline{DC}$예요."],
          explain: `삼각형 ABC에서 $${seg("BC")} = ${h} \\div \\tan ${b}° = ${tex(bc)}$, 삼각형 ADC에서 $${seg("DC")} = ${h} \\div \\tan ${d}° = ${tex(dc)}$${josaOnly(dc.r !== 1 ? dc.r : dc.n, "이에요/예요")}. 그래서 $${seg("BD")} = ${tex(bc)} - ${tex(dc)}${same ? ` = ${correct.t}` : ""}$ 꼴이에요.`,
        });
      },
    },
    {
      id: "area-with-root",
      title: "특수한 각과 넓이·높이",
      level: 3,
      make: (r) => {
        const kind = r.pick(["eq-area", "eq-height", "right-area"] as const);
        const s = 2 * r.int(1, 7);
        let prompt: string, ans: Rad, explain: string, hint: string;
        if (kind === "eq-height") {
          ans = mk(s, 2, 3);
          prompt = `한 변의 길이가 ${s}인 정삼각형의 높이는 얼마일까요?`;
          hint = "꼭짓점에서 밑변에 수선을 그으면 60°가 있는 직각삼각형이 생겨요.";
          explain = `높이는 빗변이 ${s}이고 한 각이 60°인 직각삼각형에서 60°와 마주 보는 변이에요. $${s} \\times \\sin 60° = ${s} \\times \\dfrac{\\sqrt{3}}{2} = ${tex(ans)}$${josaOnly(3, "이에요/예요")}.`;
        } else if (kind === "eq-area") {
          const ht = mk(s, 2, 3);
          ans = mk(s * s, 4, 3);
          prompt = `한 변의 길이가 ${s}인 정삼각형의 넓이는 얼마일까요?`;
          hint = "먼저 높이를 구해요. 높이는 (한 변) × sin 60°예요.";
          explain = `높이는 $${s} \\times \\sin 60° = ${tex(ht)}$${josaOnly(3, "이에요/예요")}. 넓이는 $\\dfrac{1}{2} \\times ${s} \\times ${tex(ht)} = ${tex(ans)}$${josaOnly(3, "이에요/예요")}.`;
        } else {
          const deg = r.pick([30, 60] as Deg[]);
          const [bc, ca] = [mul(int(s), look("sin", deg).v), mul(int(s), look("cos", deg).v)];
          ans = mk(s * s, 8, 3);
          prompt = `${RIGHT}에서 $\\angle A = ${deg}°$, $${seg("AB")} = ${s}$일 때, 삼각형 ABC의 넓이는 얼마일까요?`;
          hint = "빗변에 sin과 cos을 곱해 직각을 낀 두 변을 구해요.";
          explain = `$${seg("BC")} = ${s} \\sin ${deg}° = ${tex(bc)}$, $${seg("CA")} = ${s} \\cos ${deg}° = ${tex(ca)}$${josaOnly(ca.r !== 1 ? ca.r : ca.n, "이에요/예요")}. 넓이는 $\\dfrac{1}{2} \\times ${tex(bc)} \\times ${tex(ca)} = ${tex(ans)}$${josaOnly(3, "이에요/예요")}.`;
        }
        const cands = r.shuffle([mk(2 * ans.n, ans.d, 3), mk(ans.n, 2 * ans.d, 3), mk(ans.n, ans.d), mk(ans.n, ans.d, 2), mk(4 * ans.n, ans.d, 3)]);
        return choice(r, {
          prompt,
          correct: `$${tex(ans)}$`,
          wrong: others(ans, cands),
          hints: [hint, "$\\sin 60° = \\cos 30° = \\dfrac{\\sqrt{3}}{2}$이에요."],
          explain,
        });
      },
    },
  ],
};
export default set;
