import type { PracticeSet } from "@/content/types";
import { choice, josa, josaOnly, linear, need, num, numeric, paren, reduce, signed } from "@/lib/practice";

type Fn = "sin" | "cos" | "tan";
/** (n/d)π 를 레슨의 표기로: π/2, 2π/3 → \frac{2}{3}\pi, 2π */
function piFrac(n: number, d: number): string {
  const [a, b] = reduce(n, d);
  if (a === 0) return "0";
  const s = a < 0 ? "-" : "";
  const k = Math.abs(a);
  if (b === 1) return `${s}${k === 1 ? "" : k}\\pi`;
  return k === 1 ? `${s}\\frac{\\pi}{${b}}` : `${s}\\frac{${k}}{${b}}\\pi`;
}
/** 도(°)를 라디안 식으로 */
const rad = (deg: number) => piFrac(deg, 180);
/** bx (b = bn/bd) */
const bx = (bn: number, bd: number) => (bd === 1 ? (bn === 1 ? "x" : `${bn}x`) : bn === 1 ? `\\frac{x}{${bd}}` : `\\frac{${bn}}{${bd}}x`);
/** a·fn(bx) + d */
const wave = (a: number, fn: Fn, arg: string, d: number) => `${a === 1 ? "" : a === -1 ? "-" : num(a)}\\${fn} ${arg} ${signed(d)}`.trim();

/** 특수각의 값: [크기, 식, 조사를 고를 때 읽는 마지막 수] */
const TABLE: [number, string, number][] = [
  [0, "0", 0],
  [1 / 2, "\\frac{1}{2}", 1],
  [Math.SQRT2 / 2, "\\frac{\\sqrt{2}}{2}", 2],
  [Math.sqrt(3) / 2, "\\frac{\\sqrt{3}}{2}", 3],
  [1, "1", 1],
  [Math.sqrt(3) / 3, "\\frac{\\sqrt{3}}{3}", 3],
  [Math.sqrt(3), "\\sqrt{3}", 3],
];
const value = (fn: Fn, deg: number) => {
  const t = (deg * Math.PI) / 180;
  return fn === "sin" ? Math.sin(t) : fn === "cos" ? Math.cos(t) : Math.tan(t);
};
interface Exact {
  tex: string;
  read: number;
  value: number;
}
function exact(fn: Fn, deg: number): Exact | null {
  if (fn === "tan" && Math.abs(Math.cos((deg * Math.PI) / 180)) < 1e-9) return null;
  const v = value(fn, deg);
  const hit = TABLE.find(([x]) => Math.abs(Math.abs(v) - x) < 1e-9);
  if (!hit) return null;
  const zero = Math.abs(v) < 1e-9;
  return { tex: `${!zero && v < 0 ? "-" : ""}${hit[1]}`, read: hit[2], value: zero ? 0 : v };
}
/** 값의 식 뒤에 조사를 고를 때 읽는 마지막 수 */
const readOf = (tex: string) => TABLE.find((t) => t[1] === tex.replace(/^-/, ""))?.[2] ?? 0;
const negTex =(t: string) => (t === "0" ? "0" : t.startsWith("-") ? t.slice(1) : `-${t}`);
/** 0° 이상 360° 미만에서 fn(x) = (식 tex)인 각(도, 15° 간격) */
const solve = (fn: Fn, tex: string) => Array.from({ length: 24 }, (_, i) => i * 15).filter((d) => exact(fn, d)?.tex === tex);
const setTex = (degs: number[]) => (degs.length ? `$x = ${[...degs].sort((a, b) => a - b).map(rad).join(",\\ ")}$` : "해가 없어요");
const norm = (d: number) => ((d % 360) + 360) % 360;

const set: PracticeSet = {
  conceptId: "h2-trig-graph",
  templates: [
    {
      id: "max-min",
      title: "최댓값과 최솟값",
      level: 1,
      make: (r) => {
        const fn = r.pick<Fn>(["sin", "cos"]);
        const a = r.nonzero(-6, 6);
        const d = r.nonzero(-6, 6);
        const [bn, bd] = r.pick([[1, 1], [2, 1], [3, 1], [1, 2], [4, 1]]);
        const askMax = r.bool();
        need(Math.abs(a) !== 1 || r.bool(0.3));
        const ans = (askMax ? 1 : -1) * Math.abs(a) + d;
        const inner = `\\${fn} ${bx(bn, bd)}`;
        return numeric({
          prompt: `함수 $y = ${wave(a, fn, bx(bn, bd), d)}$의 ${askMax ? "최댓값" : "최솟값"}을 구하세요.`,
          answer: ans,
          hints: [`$${inner}$의 값은 $-1$ 이상 $1$ 이하예요.`, "최댓값은 $|a| + d$, 최솟값은 $-|a| + d$예요."],
          explain:
            `$-1 \\le ${inner} \\le 1$이에요. ` +
            (a > 0
              ? `$${inner} = ${askMax ? 1 : -1}$일 때 ${askMax ? "가장 커서" : "가장 작아서"} ${josa(`$${num(a)} \\times ${paren(askMax ? 1 : -1)} ${signed(d)} = ${num(ans)}$`, "이에요/예요")}.`
              : `앞의 수가 음수라 $${inner} = ${askMax ? -1 : 1}$일 때 ${askMax ? "가장 커서" : "가장 작아서"} ${josa(`$${paren(a)} \\times ${paren(askMax ? -1 : 1)} ${signed(d)} = ${num(ans)}$`, "이에요/예요")}.`) +
            ` ${askMax ? "최댓값 $|a| + d$" : "최솟값 $-|a| + d$"}로도 확인돼요.`,
        });
      },
    },
    {
      id: "period",
      title: "사인·코사인 함수의 주기",
      level: 1,
      make: (r) => {
        const fn = r.pick<Fn>(["sin", "cos"]);
        const [bn, bd] = r.pick([[2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [8, 1], [1, 2], [1, 3], [1, 4], [2, 3], [3, 2], [3, 4]]);
        const a = r.pick([1, 2, 3, -2, 4]);
        const d = r.int(-3, 3);
        return choice(r, {
          prompt: `함수 $y = ${wave(a, fn, bx(bn, bd), d)}$의 주기는?`,
          correct: `$${piFrac(2 * bd, bn)}$`,
          wrong: [`$${piFrac(bd, bn)}$`, `$${piFrac(2 * bn, bd)}$`, `$${piFrac(bn, bd)}$`, `$${piFrac(4 * bd, bn)}$`, "$2\\pi$"],
          hints: [`$y = \\${fn} x$의 주기는 $2\\pi$예요.`, "$x$ 앞에 $b$가 곱해지면 주기는 $\\dfrac{2\\pi}{|b|}$가 돼요."],
          explain: `$x$ 앞의 수는 $b = ${bd === 1 ? bn : `\\frac{${bn}}{${bd}}`}$이고, 주기는 $\\dfrac{2\\pi}{|b|} = ${piFrac(2 * bd, bn)}$예요. 앞에 곱한 수와 뒤에 더한 수는 주기를 바꾸지 않아요.`,
        });
      },
    },
    {
      id: "function-value",
      title: "함숫값 구하기",
      level: 1,
      make: (r) => {
        const fn = r.pick<Fn>(["sin", "cos"]);
        const deg = r.int(1, 11) * 30;
        const v = exact(fn, deg);
        need(v !== null && v.read !== 3);
        const half = Math.abs(Math.abs(v.value) - 0.5) < 1e-9;
        const a = half ? r.pick([2, 4, 6, -2, -4]) : r.nonzero(-5, 5);
        const d = r.nonzero(-5, 5);
        need(Math.abs(a) !== 1);
        const ans = Math.round(a * v.value) + d;
        return numeric({
          prompt: `함수 $f(x) = ${wave(a, fn, "x", d)}$에 대하여 $f\\left(${rad(deg)}\\right)$의 값을 구하세요.`,
          answer: ans,
          hints: [`$\\${fn} ${rad(deg)}$의 값부터 구해요.`, `$${rad(deg)}$는 $${deg}^\\circ$예요.`],
          explain: `$\\${fn} ${rad(deg)} = ${v.tex}$이므로 ${josa(`$f\\left(${rad(deg)}\\right) = ${num(a)} \\times ${v.tex.startsWith("-") ? `\\left(${v.tex}\\right)` : v.tex} ${signed(d)} = ${num(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "find-coefficients",
      title: "최대·최소·주기로 식 정하기",
      level: 2,
      make: (r) => {
        const fn = r.pick<Fn>(["sin", "cos"]);
        const a = r.int(1, 6);
        const d = r.int(-5, 7);
        const b = r.pick([1, 2, 3, 4, 6]);
        need(d !== 0);
        const [M, m] = [a + d, -a + d];
        return numeric({
          prompt: `$a > 0$, $b > 0$일 때 함수 $y = a\\${fn} bx + d$의 최댓값이 $${num(M)}$, 최솟값이 $${num(m)}$, 주기가 $${piFrac(2, b)}$예요. $a + b + d$의 값을 구하세요.`,
          answer: a + b + d,
          hints: ["최댓값은 $a + d$, 최솟값은 $-a + d$예요. 두 식을 더하고 빼 보세요.", "주기는 $\\dfrac{2\\pi}{b}$예요."],
          explain: `$a + d = ${num(M)}$, ${josa(`$-a + d = ${num(m)}$`, "을/를")} 더하면 $2d = ${num(2 * d)}$, 빼면 $2a = ${2 * a}$이니 $d = ${num(d)}$, ${josa(`$a = ${a}$`, "이에요/예요")}. $\\dfrac{2\\pi}{b} = ${piFrac(2, b)}$에서 $b = ${b}$이고, ${josa(`$a + b + d = ${a} + ${b} + ${paren(d)} = ${num(a + b + d)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "periodicity",
      title: "주기를 써서 값 구하기",
      level: 2,
      make: (r) => {
        const fn = r.pick<Fn>(["sin", "cos", "tan"]);
        const base = r.pick([30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330]);
        const k = r.pick([1, 1, 2, -1]);
        const shown = base + 360 * k;
        const v = exact(fn, base);
        need(v !== null);
        const co = exact(fn === "sin" ? "cos" : fn === "cos" ? "sin" : "tan", fn === "tan" ? 90 - (base % 180) : base);
        const wrong = [negTex(v.tex), ...(co ? [co.tex, negTex(co.tex)] : []), "\\frac{1}{2}", "-\\frac{1}{2}", "1", "-1"].map((t) => `$${t}$`);
        const turn = piFrac(2 * Math.abs(k), 1);
        return choice(r, {
          prompt: `$\\${fn} ${shown < 0 ? `\\left(${rad(shown)}\\right)` : rad(shown)}$의 값은?`,
          correct: `$${v.tex}$`,
          wrong,
          hints: [`$y = \\${fn} x$는 $2\\pi$마다 같은 값이 되풀이돼요.`, `각에서 $2\\pi$를 ${k > 0 ? "빼" : "더해"} $0$과 $2\\pi$ 사이의 각으로 바꿔요.`],
          explain: `$${rad(shown)} = ${rad(base)} ${k > 0 ? "+" : "-"} ${turn}$예요. 한 바퀴($2\\pi$)를 더하거나 빼도 값은 같으니 $\\${fn} ${shown < 0 ? `\\left(${rad(shown)}\\right)` : rad(shown)} = \\${fn} ${rad(base)} = ${v.tex}$${josaOnly(v.read, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "basic-equation",
      title: "삼각방정식",
      level: 2,
      make: (r) => {
        const fn = r.pick<Fn>(["sin", "cos", "tan"]);
        const mag = fn === "tan" ? r.pick(["1", "\\sqrt{3}", "\\frac{\\sqrt{3}}{3}"]) : r.pick(["\\frac{1}{2}", "\\frac{\\sqrt{2}}{2}", "\\frac{\\sqrt{3}}{2}"]);
        const tex = r.bool() ? mag : `-${mag}`;
        const sols = solve(fn, tex);
        need(sols.length === 2);
        const first = sols[0];
        const mirror = fn === "cos" ? [first, norm(180 - first)] : [first, norm(360 - first)];
        const wrong = [solve(fn, negTex(tex)), fn === "tan" ? sols.map((d) => norm(d + 90)) : solve(fn === "sin" ? "cos" : "sin", tex), mirror, [first, norm(first + (fn === "tan" ? 90 : 180))]]
          .filter((s) => new Set(s).size === 2)
          .map(setTex);
        const line = `y = ${tex}`;
        return choice(r, {
          prompt: `$0 \\le x < 2\\pi$에서 방정식 $\\${fn} x = ${tex}$의 해는?`,
          correct: setTex(sols),
          wrong,
          hints: [`그래프 $y = \\${fn} x$와 가로선 $${line}$${josaOnly(readOf(tex), "이/가")} 만나는 점의 $x$좌표를 찾아요.`, "범위 안에 해가 두 개 있어요."],
          explain: `그래프 $y = \\${fn} x$와 가로선 $${line}$${josaOnly(readOf(tex), "은/는")} $0 \\le x < 2\\pi$에서 두 점에서 만나요. ${sols.map((d) => `$\\${fn} ${rad(d)} = ${tex}$`).join(", ")}이니 해는 ${setTex(sols)}예요.`,
        });
      },
    },
    {
      id: "tan-graph",
      title: "탄젠트 함수의 주기와 점근선",
      level: 2,
      make: (r) => {
        const [bn, bd] = r.pick([[1, 1], [2, 1], [3, 1], [4, 1], [1, 2], [1, 3]]);
        const a = r.pick([1, 1, 2, 3]);
        const fnTex = `y = ${a === 1 ? "" : a}\\tan ${bx(bn, bd)}`;
        if (r.bool(0.45))
          return choice(r, {
            prompt: `함수 $${fnTex}$의 주기는?`,
            correct: `$${piFrac(bd, bn)}$`,
            wrong: [`$${piFrac(2 * bd, bn)}$`, `$${piFrac(bn, bd)}$`, `$${piFrac(bd, 2 * bn)}$`, `$${piFrac(2 * bn, bd)}$`, `$${piFrac(4 * bd, bn)}$`],
            hints: ["$y = \\tan x$의 주기는 $2\\pi$가 아니라 $\\pi$예요.", "$y = \\tan bx$의 주기는 $\\dfrac{\\pi}{|b|}$예요."],
            explain: `$y = \\tan x$의 주기는 $\\pi$예요. $x$ 앞에 $b = ${bd === 1 ? bn : `\\frac{${bn}}{${bd}}`}$${josaOnly(bn, "이/가")} 곱해졌으니 주기는 $\\dfrac{\\pi}{|b|} = ${piFrac(bd, bn)}$예요.`,
          });
        const n = r.pick([0, 0, 1, -1]);
        // 점근선: bx = π/2 + nπ → x = (2n + 1)π·bd / (2bn)
        const asym = piFrac((2 * n + 1) * bd, 2 * bn);
        return choice(r, {
          prompt: `다음 중 함수 $${fnTex}$의 그래프의 점근선인 것은?`,
          correct: `직선 $x = ${asym}$`,
          wrong: [`직선 $x = ${piFrac(bd, bn)}$`, `직선 $x = ${piFrac(2 * bd, bn)}$`, `직선 $x = ${piFrac(bd, 4 * bn)}$`, `직선 $x = ${piFrac(bd, 3 * bn)}$`, "직선 $x = 0$"],
          hints: ["$y = \\tan x$의 점근선은 $x = \\dfrac{\\pi}{2}$, $x = \\dfrac{3}{2}\\pi$처럼 $\\cos x = 0$인 곳이에요.", `$${bx(bn, bd)} = \\dfrac{\\pi}{2} + n\\pi$ ($n$은 정수)가 되는 $x$를 찾아요.`],
          explain: `$\\tan$는 각이 $\\dfrac{\\pi}{2} + n\\pi$ ($n$은 정수)일 때 정의되지 않아요. ${bn === 1 && bd === 1 ? `$n = ${n}$일 때가 $x = ${asym}$이니` : `$${bx(bn, bd)} = ${piFrac(2 * n + 1, 2)}$이면 $x = ${asym}$이니`} 직선 $x = ${asym}$가 점근선이에요.`,
        });
      },
    },
    {
      id: "quadratic-type",
      title: "이차방정식 꼴의 삼각방정식",
      level: 3,
      make: (r) => {
        const fn = r.pick<Fn>(["sin", "cos"]);
        const ROOTS: [number, number][] = [[-2, 1], [-1, 1], [-1, 2], [0, 1], [1, 2], [1, 1], [2, 1], [3, 2]];
        const [[n1, d1], [n2, d2]] = r.sample(ROOTS, 2);
        const [A, B, C] = [d1 * d2, -(d1 * n2 + d2 * n1), n1 * n2];
        const count = (n: number, d: number) => (Math.abs(n / d) > 1 ? 0 : Math.abs(n / d) === 1 ? 1 : 2);
        const total = count(n1, d1) + count(n2, d2);
        need(total > 0);
        const factor = (n: number, d: number) => (n === 0 ? "t" : `(${linear([[d, "t"], [-n, ""]])})`);
        const rootTex = (n: number, d: number) => (d === 1 ? num(n) : `${n < 0 ? "-" : ""}\\frac{${Math.abs(n)}}{${d}}`);
        const say = (n: number, d: number) => {
          const c = count(n, d);
          const eq = `$\\${fn} x = ${rootTex(n, d)}$`;
          return c === 0
            ? `${eq}인 $x$는 없어요($-1 \\le \\${fn} x \\le 1$).`
            : c === 1
              ? `${eq}인 $x$는 그래프의 ${n > 0 ? "꼭대기" : "바닥"} 한 곳뿐이라 1개예요.`
              : `${eq}인 $x$는 가로선이 그래프와 두 점에서 만나서 2개예요.`;
        };
        return numeric({
          prompt: `$0 \\le x < 2\\pi$에서 방정식 $${linear([[A, `\\${fn}^{2} x`], [B, `\\${fn} x`], [C, ""]])} = 0$의 해는 모두 몇 개일까요?`,
          answer: total,
          unit: "개",
          hints: [`$\\${fn} x = t$로 놓고 $t$에 대한 이차방정식을 인수분해해요.`, `$-1 \\le \\${fn} x \\le 1$이에요. $t$의 값마다 $x$가 몇 개인지 그래프에서 세어요.`],
          explain: `$\\${fn} x = t$로 놓으면 $${factor(n1, d1)}${factor(n2, d2)} = 0$이에요. ${say(n1, d1)} ${say(n2, d2)} 모두 ${total}개예요.`,
        });
      },
    },
    {
      id: "inequality",
      title: "삼각부등식",
      level: 3,
      make: (r) => {
        const fn = r.pick<Fn>(["sin", "cos"]);
        const mag = r.pick(["\\frac{1}{2}", "\\frac{\\sqrt{2}}{2}", "\\frac{\\sqrt{3}}{2}"]);
        const tex = r.bool() ? mag : `-${mag}`;
        const op = r.pick(["<", ">", "\\le", "\\ge"] as const);
        const strict = op === "<" || op === ">";
        const greater = op === ">" || op === "\\ge";
        const [x1, x2] = solve(fn, tex);
        const [y1, y2] = solve(fn, negTex(tex));
        const c = value(fn, x1);
        // 두 해 사이에서 부등식이 성립하는가
        const insideOk = (a: number, b: number, target: number) => (greater ? value(fn, (a + b) / 2) > target : value(fn, (a + b) / 2) < target);
        const lt = strict ? "<" : "\\le";
        const inside = (a: number, b: number) => `$${rad(a)} ${lt} x ${lt} ${rad(b)}$`;
        const outside = (a: number, b: number) => `$0 \\le x ${lt} ${rad(a)}$ 또는 $${rad(b)} ${lt} x < 2\\pi$`;
        const ok = insideOk(x1, x2, c);
        const correct = ok ? inside(x1, x2) : outside(x1, x2);
        return choice(r, {
          prompt: `$0 \\le x < 2\\pi$에서 부등식 $\\${fn} x ${op} ${tex}$의 해는?`,
          correct,
          wrong: [ok ? outside(x1, x2) : inside(x1, x2), ok ? inside(y1, y2) : outside(y1, y2), ok ? outside(y1, y2) : inside(y1, y2)],
          hints: [`먼저 방정식 $\\${fn} x = ${tex}$의 해를 구해 가로선과 만나는 점을 찾아요.`, `그래프가 가로선 $y = ${tex}$보다 ${greater ? "위" : "아래"}에 있는 $x$의 범위를 읽어요.`],
          explain: `$\\${fn} x = ${tex}$의 해는 $x = ${rad(x1)}$, $${rad(x2)}$예요. 그래프 $y = \\${fn} x$가 가로선 $y = ${tex}$보다 ${greater ? "위" : "아래"}에 있는 곳은 이 두 점의 ${ok ? "사이" : "바깥쪽"}이에요. 그래서 해는 ${correct}예요.${strict ? "" : " 등호가 있으니 만나는 점도 해에 들어가요."}`,
        });
      },
    },
  ],
};
export default set;
