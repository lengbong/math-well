import type { PracticeSet } from "@/content/types";
import { gcd, josa, josaOnly, lcm, need, num, numeric, pickOne, range, type Rng } from "@/lib/practice";

/** 문제에 보이는 수 하나. j는 조사를 고를 때 읽는 수(분수는 분자), 분수면 n(분자의 절댓값)·d를 함께 둔다 */
interface V {
  tex: string;
  val: number;
  j: string | number;
  n?: number;
  d?: number;
}
const sign = (x: number, plus: boolean) => (x < 0 ? "-" : plus ? "+" : "");
const int = (n: number, plus = false): V => ({ tex: `${sign(n, plus)}${Math.abs(n)}`, val: n, j: Math.abs(n) });
const dec = (x: number, plus = false): V => ({ tex: `${sign(x, plus)}${num(Math.abs(x))}`, val: x, j: num(Math.abs(x)) });
const fr = (n: number, d: number, plus = false): V => ({ tex: `${sign(n, plus)}\\frac{${Math.abs(n)}}{${d}}`, val: n / d, j: Math.abs(n), n: Math.abs(n), d });
const jo = (v: V, pair: `${string}/${string}`) => `$${v.tex}$${josaOnly(v.j, pair)}`;
const absTex = (v: V) => v.tex.replace(/^[+-]/, "");
const DECIMALS = [0.5, 1.5, 2.5, 3.5, 4.5, 0.2, 0.8, 1.2, 1.8, 2.4, 3.6, 0.25, 0.75, 1.25, 2.75, 0.3, 1.7, 2.1];
/** 정수가 아닌 기약분수. 분모는 소수로 고치기 쉬운 2, 4, 5 (또는 3) */
function frac(r: Rng, s: number, dens = [2, 4, 5], hi = 5): V {
  const d = r.pick(dens);
  const n = r.int(1, hi * d);
  need(gcd(n, d) === 1);
  return fr(s * n, d);
}
const list = (vs: V[]) => `$${vs.map((v) => v.tex).join(",\\ \\ ")}$`;
/** 분수를 소수로 고친 것을 보여 주는 글: "$-\frac{7}{4} = -1.75$" */
const asDecimal = (v: V) => `$${v.tex} = ${num(v.val)}$`;

const set: PracticeSet = {
  conceptId: "m1-absolute-value",
  templates: [
    {
      id: "abs-calc",
      title: "절댓값 계산",
      level: 1,
      make: (r) => {
        const a = int(r.nonzero(-15, 15), true);
        const b = int(r.nonzero(-15, 15), true);
        const plus = r.bool(0.6);
        const [x, y] = [Math.abs(a.val), Math.abs(b.val)];
        need((a.val < 0 || b.val < 0) && x !== y && (plus || x > y));
        const ans = plus ? x + y : x - y;
        const op = plus ? "+" : "-";
        return numeric({
          prompt: `$|${a.tex}| ${op} |${b.tex}|$의 값을 구하세요.`,
          answer: ans,
          hints: ["절댓값은 수직선에서 0까지의 거리예요.", "양수와 음수의 절댓값은 부호를 뗀 수와 같아요."],
          explain: `$|${a.tex}| = ${x}$, $|${b.tex}| = ${y}$${josaOnly(y, "이니/니")} ${josa(`$${x} ${op} ${y} = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "same-abs-distance",
      title: "절댓값이 같은 두 수 사이의 거리",
      level: 1,
      make: (r) => {
        const v = r.bool(0.7) ? int(r.int(2, 40)) : dec(r.int(1, 12) + 0.5);
        const d = v.val * 2;
        return numeric({
          prompt: `수직선에서 절댓값이 $${v.tex}$인 두 수를 나타내는 두 점 사이의 거리는 얼마일까요?`,
          answer: d,
          hints: [`절댓값이 $${v.tex}$인 수는 0의 오른쪽에 하나, 왼쪽에 하나 있어요.`, "두 점은 0에서 서로 반대쪽으로 같은 거리만큼 떨어져 있어요."],
          explain: `절댓값이 $${v.tex}$인 수는 ${josa(`$+${v.tex}$`, "과/와")} $-${v.tex}$예요. 두 점이 0에서 양쪽으로 $${v.tex}$만큼씩 떨어져 있으니 거리는 ${josa(`$${v.tex} + ${v.tex} = ${num(d)}$`, "이에요/예요")}.`.replace(`$-${v.tex}$예요`, josa(`$-${v.tex}$`, "이에요/예요")),
        });
      },
    },
    {
      id: "compare-two",
      title: "두 수의 대소",
      level: 1,
      make: (r) => {
        const kind = r.int(0, 5);
        let a: V;
        let b: V;
        if (kind === 0) [a, b] = [int(-r.int(1, 20)), int(-r.int(1, 20))];
        else if (kind === 1) [a, b] = [int(-r.int(1, 5)), dec(-r.pick(DECIMALS))];
        else if (kind === 2) [a, b] = [frac(r, -1, [2, 3, 4, 5, 6], 3), frac(r, -1, [2, 3, 4, 5, 6], 3)];
        else if (kind === 3) [a, b] = [frac(r, -1), dec(-r.pick(DECIMALS))];
        else if (kind === 4) [a, b] = [int(-r.int(1, 20)), r.bool() ? int(0) : int(r.int(1, 9), true)];
        else [a, b] = [dec(-r.pick(DECIMALS)), dec(-r.pick(DECIMALS))];
        if (r.bool()) [a, b] = [b, a];
        need(Math.abs(a.val - b.val) > 1e-9);
        if (kind === 2) need(a.d !== b.d && Math.abs(a.val - b.val) < 1);
        const correct = a.val < b.val ? "<" : ">";
        const show = (v: V, other: V) => {
          if (v.d && other.d) {
            const l = lcm(v.d, other.d);
            return `$|${v.tex}| = \\frac{${v.n}}{${v.d}} = \\frac{${(v.n! * l) / v.d}}{${l}}$`;
          }
          if (v.d) return `$|${v.tex}| = \\frac{${v.n}}{${v.d}} = ${num(Math.abs(v.val))}$`;
          return `$|${v.tex}| = ${absTex(v)}$`;
        };
        const bothNeg = a.val < 0 && b.val < 0;
        return pickOne({
          prompt: `${jo(a, "과/와")} $${b.tex}$의 대소를 바르게 나타낸 것은 어느 것일까요?`,
          choices: [`$${a.tex} > ${b.tex}$`, `$${a.tex} < ${b.tex}$`, `$${a.tex} = ${b.tex}$`],
          correct: `$${a.tex} ${correct} ${b.tex}$`,
          hints: bothNeg ? ["두 수 모두 음수예요. 먼저 절댓값을 견주어요.", "음수끼리는 절댓값이 큰 수가 더 작아요."] : ["(음수) < 0 < (양수)예요.", "수직선에서 오른쪽에 있는 수가 더 커요."],
          explain: bothNeg
            ? `두 수 모두 음수예요. 절댓값은 ${show(a, b)}, ${show(b, a)}인데, 음수끼리는 절댓값이 큰 수가 더 작아요. 그래서 $${a.tex} ${correct} ${b.tex}$${josaOnly(b.j, "이에요/예요")}.`
            : `음수는 0보다 작고, 양수는 0보다 커요. 수직선에서 ${jo(a.val > b.val ? a : b, "이/가")} 더 오른쪽에 있으니 $${a.tex} ${correct} ${b.tex}$${josaOnly(b.j, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "pick-extreme",
      title: "가장 큰 수, 가장 작은 수",
      level: 2,
      make: (r) => {
        const askMax = r.bool(0.6);
        const extra = r.pick([int(-r.int(1, 9)), int(-r.int(1, 9)), int(0), int(r.int(1, 5), true), dec(r.pick(DECIMALS), true)]);
        const all = r.shuffle([int(-r.int(1, 9)), dec(-r.pick(DECIMALS)), frac(r, -1), extra]);
        need(new Set(all.map((v) => num(v.val))).size === 4);
        const sorted = [...all].sort((x, y) => x.val - y.val);
        const ok = askMax ? sorted[3] : sorted[0];
        const fracs = all.filter((v) => v.d);
        return pickOne({
          prompt: `${list(all)} 가운데 가장 ${askMax ? "큰" : "작은"} 수는 어느 것일까요?`,
          choices: all.map((v) => `$${v.tex}$`),
          correct: `$${ok.tex}$`,
          hints: ["분수는 소수로 고치면 견주기 쉬워요.", "음수끼리는 절댓값이 큰 수가 더 작아요. 수직선에서 더 왼쪽에 있어요."],
          explain: `${fracs.map(asDecimal).join(", ")}${josaOnly(num(fracs[fracs.length - 1].val), "이에요/예요")}. 음수끼리는 절댓값이 클수록 작으니, 작은 수부터 늘어놓으면 $${sorted.map((v) => v.tex).join(",\\ ")}$${josaOnly(sorted[3].j, "이에요/예요")}. 가장 ${askMax ? "큰" : "작은"} 수는 ${jo(ok, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "abs-extreme",
      title: "절댓값이 가장 큰 수, 작은 수",
      level: 2,
      make: (r) => {
        const askMax = r.bool();
        const s = () => (r.bool(0.6) ? -1 : 1);
        const all = r.shuffle([int(s() * r.int(1, 9), true), int(s() * r.int(1, 9), true), dec(s() * r.pick(DECIMALS), true), frac(r, s())]);
        const abs = all.map((v) => Math.abs(v.val));
        need(new Set(abs.map((x) => num(x))).size === 4 && all.some((v) => v.val < 0) && all.some((v) => v.val > 0));
        const ok = all[abs.indexOf(askMax ? Math.max(...abs) : Math.min(...abs))];
        // 부호를 떼지 않고 크기만 견주면 나오는 답과 달라야 재미있다
        const naive = [...all].sort((x, y) => x.val - y.val)[askMax ? 3 : 0];
        need(naive !== ok || r.bool(0.3));
        const f = all.find((v) => v.d)!;
        return pickOne({
          prompt: `${list(all)} 가운데 절댓값이 가장 ${askMax ? "큰" : "작은"} 수는 어느 것일까요?`,
          choices: all.map((v) => `$${v.tex}$`),
          correct: `$${ok.tex}$`,
          hints: ["절댓값은 0까지의 거리라서 부호를 떼고 견주어요.", askMax ? "0에서 가장 멀리 떨어진 수를 찾아요." : "0에 가장 가까운 수를 찾아요."],
          explain: `절댓값은 차례로 ${all.map((v) => `$${absTex(v)}$`).join(", ")}${josaOnly(all[3].j, "이에요/예요")}. ${josa(`$${absTex(f)} = ${num(Math.abs(f.val))}$`, "이니/니")} 절댓값이 가장 ${askMax ? "큰" : "작은"} 수, 곧 0에서 가장 ${askMax ? "먼" : "가까운"} 수는 ${jo(ok, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "count-by-abs",
      title: "절댓값 조건에 맞는 정수",
      level: 2,
      make: (r) => {
        const kind = r.int(0, 3);
        const n = r.int(2, 9);
        let cond: string;
        let xs: number[];
        if (kind === 0) [cond, xs] = [`절댓값이 ${n} 이하인`, range(-n, n)];
        else if (kind === 1) [cond, xs] = [`절댓값이 ${n} 미만인`, range(-n + 1, n - 1)];
        else if (kind === 2) {
          const m = n + r.int(1, 3);
          [cond, xs] = [`절댓값이 ${n} 이상 ${m} 이하인`, range(-m, m).filter((x) => Math.abs(x) >= n)];
        } else [cond, xs] = [`절댓값이 $\\frac{${2 * n + 1}}{2}$보다 작은`, range(-n, n)];
        return numeric({
          prompt: `${cond} 정수는 모두 몇 개일까요?`,
          answer: xs.length,
          unit: "개",
          hints: ["조건에 맞는 양의 정수를 먼저 찾아요.", "부호가 반대인 음의 정수도 함께 세요. 0이 조건에 맞는지도 확인해요."],
          explain:
            kind === 2
              ? `절댓값이 될 수 있는 수는 ${range(n, xs[xs.length - 1]).join(", ")}${josaOnly(xs[xs.length - 1], "이에요/예요")}. 절댓값마다 양수와 음수가 하나씩 있으니 조건에 맞는 정수는 ${josa(`$${xs.join(", ")}$`, "으로/로")} ${xs.length}개예요.`
              : `${kind === 3 ? `$\\frac{${2 * n + 1}}{2} = ${n}.5$이니 절댓값이 ${n} 이하인 정수를 찾으면 돼요. ` : ""}조건에 맞는 정수는 $${xs[0]}$부터 $${xs[xs.length - 1]}$까지예요. 음의 정수 ${xs[xs.length - 1]}개, 0, 양의 정수 ${xs[xs.length - 1]}개를 더해 모두 ${xs.length}개예요.`,
        });
      },
    },
    {
      id: "inequality-words",
      title: "부등호로 나타내기",
      level: 2,
      make: (r) => {
        const a = r.int(-9, 4);
        const b = a + r.int(2, 9);
        const L = r.pick([
          { t: (x: string) => `${x} 이상이고`, eq: true, why: " 이상" },
          { t: (x: string) => `${x}보다 크고`, eq: false, why: "보다 크다" },
          { t: (x: string) => `${x}보다 작지 않고`, eq: true, why: "보다 작지 않다" },
          { t: (x: string) => `${x} 초과이고`, eq: false, why: " 초과" },
        ]);
        const R = r.pick([
          { t: (x: string) => `${x} 이하예요`, eq: true, why: " 이하" },
          { t: (x: string) => `${x} 미만이에요`, eq: false, why: " 미만" },
          { t: (x: string) => `${x}보다 크지 않아요`, eq: true, why: "보다 크지 않다" },
          { t: (x: string) => `${x}보다 작아요`, eq: false, why: "보다 작다" },
        ]);
        const sym = (eq: boolean) => (eq ? "\\le" : "<");
        const form = (l: boolean, rr: boolean) => `$${a} ${sym(l)} x ${sym(rr)} ${b}$`;
        return pickOne({
          prompt: `‘$x$는 ${L.t(`$${a}$`)} ${R.t(`$${b}$`)}.’를 부등호로 바르게 나타낸 것은 어느 것일까요?`,
          choices: [form(false, false), form(true, false), form(false, true), form(true, true)],
          correct: form(L.eq, R.eq),
          hints: ["‘이상·이하’, ‘작지 않다·크지 않다’는 경계의 수를 포함해요.", "‘초과·미만’, ‘크다·작다’는 경계의 수를 포함하지 않아요."],
          explain: `‘$${a}$${L.why}’는 $${a}$${L.eq ? "와 같아도 되니" : "와 같으면 안 되니"} $${a} ${sym(L.eq)} x$, ‘$${b}$${R.why}’는 $${b}$${R.eq ? "와 같아도 되니" : "와 같으면 안 되니"} $x ${sym(R.eq)} ${b}$로 써요. 합치면 ${form(L.eq, R.eq)} 꼴이에요.`
            .replace(`$${a}$와 같`, `${josa(`$${a}$`, "과/와")} 같`)
            .replace(`$${b}$와 같`, `${josa(`$${b}$`, "과/와")} 같`)
            .replace(`x ${sym(R.eq)} ${b}$로 써요`, `x ${sym(R.eq)} ${b}$${josaOnly(b, "으로/로")} 써요`),
        });
      },
    },
    {
      id: "midpoint",
      title: "두 점의 한가운데",
      level: 3,
      make: (r) => {
        const a = -r.int(1, 12);
        const b = r.int(1, 12);
        const dist = b - a;
        need(dist % 2 === 0 && a + b !== 0);
        const mid = (a + b) / 2;
        return numeric({
          prompt: `수직선에서 ${josa(`$${a}$`, "과/와")} ${josa(`$${b}$`, "을/를")} 나타내는 두 점으로부터 같은 거리에 있는 점이 나타내는 수는 무엇일까요?`,
          answer: mid,
          hints: [`먼저 두 점 사이의 거리를 구해요. $${a}$에서 0까지, 0에서 $${b}$까지를 더해요.`, "한 점에서 그 거리의 절반만큼 가요."],
          explain: `$${a}$에서 0까지 ${-a}, 0에서 $${b}$까지 ${josa(b, "이라/라")} 두 점 사이의 거리는 ${josa(`$${-a} + ${b} = ${dist}$`, "이에요/예요")}. 한가운데 점은 $${a}$에서 오른쪽으로 $${dist} \\div 2 = ${dist / 2}$만큼 간 곳이니 ${josa(`$${mid}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "same-abs-from-distance",
      title: "거리로 두 수 찾기",
      level: 3,
      make: (r) => {
        const half = r.int(2, 24);
        const d = half * 2;
        const askSmall = r.bool(0.7);
        const kind = r.int(0, 1);
        return numeric({
          prompt:
            kind === 0
              ? `절댓값이 같고 부호가 서로 다른 두 수가 있어요. 수직선에서 두 수를 나타내는 점 사이의 거리가 ${d}일 때, 두 수 가운데 ${askSmall ? "작은" : "큰"} 수는 무엇일까요?`
              : `수직선에서 0으로부터 같은 거리에 있는 서로 다른 두 점 사이의 거리가 ${josa(d, "이에요/예요")}. 두 점이 나타내는 수 가운데 ${askSmall ? "작은" : "큰"} 수는 무엇일까요?`,
          answer: askSmall ? -half : half,
          hints: ["절댓값이 같고 부호가 다른 두 수는 0에서 양쪽으로 같은 거리만큼 떨어져 있어요.", `두 점 사이의 거리 ${d}의 절반이 절댓값이에요.`],
          explain: `두 수는 0에서 서로 반대쪽으로 같은 거리만큼 떨어져 있으니, 절댓값은 ${josa(`$${d} \\div 2 = ${half}$`, "이에요/예요")}. 두 수는 ${josa(`$-${half}$`, "과/와")} $${half}$이고, 이 가운데 ${askSmall ? "작은" : "큰"} 수는 ${josa(`$${askSmall ? -half : half}$`, "이에요/예요")}.`.replace(`$${half}$이고`, josa(`$${half}$`, "이고/고")),
        });
      },
    },
  ],
};
export default set;
