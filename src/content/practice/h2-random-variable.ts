import type { PracticeSet } from "@/content/types";
import { comma, frac, josa, josaOnly, linear, need, num, numeric, paren, rawFrac, reduce, sum, type Rng } from "@/lib/practice";

/** 분수(또는 정수)로 끝나는 문장의 끝말 */
const E = (n: number, d: number) => josaOnly(reduce(n, d)[0], "이에요/예요");
const comb = (n: number, k: number) => {
  let v = 1;
  for (let i = 0; i < k; i++) v = (v * (n - i)) / (i + 1);
  return Math.round(v);
};
/** 합이 d인 자연수 k개(확률의 분자들) */
function weights(r: Rng, k: number, d: number): number[] {
  const cuts = r.sample(Array.from({ length: d - 1 }, (_, i) => i + 1), k - 1).sort((a, b) => a - b);
  return [...cuts, d].map((c, i) => c - (i === 0 ? 0 : cuts[i - 1]));
}
/** 확률분포를 글로: P(X = 0) = 1/4, P(X = 1) = a, … (hide번째는 문자로) */
const distText = (xs: number[], ws: number[], d: number, hide: Record<number, string> = {}) =>
  xs.map((x, i) => `$\\mathrm{P}(X = ${num(x)}) = ${hide[i] ?? frac(ws[i], d)}$`).join(", ");
const VALUE_SETS = [[0, 1, 2], [1, 2, 3], [0, 1, 2, 3], [1, 2, 3, 4], [2, 4, 6], [1, 3, 5], [0, 2, 4], [-1, 0, 1], [-1, 0, 1, 2], [0, 1, 3], [1, 2, 4]];
/** (값 × 분자)의 합을 식으로: "0 \times 1 + 1 \times 3 + 2 \times 4" */
const dotTex = (xs: number[], ws: number[]) => xs.map((x, i) => `${paren(x)} \\times ${ws[i]}`).join(" + ");
const FORM = " (답이 정수가 아니면 분수로 답하세요.)";
/** 분포의 E(X), E(X²), V(X)를 분수로 */
function stats(xs: number[], ws: number[], d: number) {
  const s1 = sum(xs.map((x, i) => x * ws[i]));
  const s2 = sum(xs.map((x, i) => x * x * ws[i]));
  return { s1, s2, vn: s2 * d - s1 * s1, vd: d * d };
}
/** V(X) 풀이 글 */
function varExplain(xs: number[], ws: number[], d: number) {
  const { s1, s2, vn, vd } = stats(xs, ws, d);
  return (
    `$\\mathrm{E}(X) = \\frac{${dotTex(xs, ws)}}{${d}} = ${frac(s1, d)}$, ` +
    `$\\mathrm{E}(X^2) = \\frac{${dotTex(xs.map((x) => x * x), ws)}}{${d}} = ${frac(s2, d)}$${E(s2, d)}. ` +
    `그래서 $\\mathrm{V}(X) = \\mathrm{E}(X^2) - \\{\\mathrm{E}(X)\\}^2 = ${frac(s2, d)} - ${reduce(s1, d)[1] === 1 && s1 >= 0 ? `${s1 / d}^2` : `\\left(${frac(s1, d)}\\right)^2`} = ${frac(vn, vd)}$${E(vn, vd)}.`
  );
}

const set: PracticeSet = {
  conceptId: "h2-random-variable",
  templates: [
    {
      id: "count-prob",
      title: "확률변수의 값과 확률",
      level: 1,
      make: (r) => {
        if (r.bool(0.45)) {
          const n = r.int(2, 4);
          const k = r.int(0, n);
          const c = comb(n, k);
          return numeric({
            prompt: `동전 ${n}개를 던질 때 앞면의 개수를 확률변수 $X$라 해요. ${josa(`$\\mathrm{P}(X = ${k})$`, "을/를")} 분수로 답하세요.`,
            answer: c / 2 ** n,
            hints: [`동전 ${n}개를 던진 결과는 모두 $2^{${n}} = ${2 ** n}$가지이고, 같은 정도로 나와요.`, `그중 앞면이 ${k}개인 결과를 세요.`],
            explain: `${2 ** n}가지 결과 중 앞면이 ${k}개인 것은 ${c}가지예요. 그래서 $\\mathrm{P}(X = ${k}) = ${rawFrac(c, 2 ** n)}${reduce(c, 2 ** n)[1] === 2 ** n ? "" : ` = ${frac(c, 2 ** n)}`}$${E(c, 2 ** n)}.`,
          });
        }
        const a = r.int(2, 5);
        const b = r.int(2, 5);
        const k = r.int(0, 2);
        const total = comb(a + b, 2);
        const c = comb(a, k) * comb(b, 2 - k);
        return numeric({
          prompt: `빨간 공 ${a}개와 흰 공 ${b}개가 든 주머니에서 공 2개를 동시에 꺼낼 때, 나온 빨간 공의 개수를 확률변수 $X$라 해요. ${josa(`$\\mathrm{P}(X = ${k})$`, "을/를")} 분수로 답하세요.`,
          answer: c / total,
          hints: [`${a + b}개 중 2개를 꺼내는 경우는 모두 ${total}가지예요.`, `${josa(`$X = ${k}$`, "은/는")} 빨간 공 ${k}개, 흰 공 ${2 - k}개를 꺼내는 경우예요.`],
          explain: `빨간 공 ${k}개와 흰 공 ${2 - k}개를 꺼내는 경우는 $${comb(a, k)} \\times ${comb(b, 2 - k)} = ${c}$가지이고, 전체는 ${total}가지예요. 그래서 $\\mathrm{P}(X = ${k}) = ${rawFrac(c, total)}${reduce(c, total)[1] === total ? "" : ` = ${frac(c, total)}`}$${E(c, total)}.`,
        });
      },
    },
    {
      id: "missing-prob",
      title: "빠진 확률 찾기",
      level: 1,
      make: (r) => {
        const xs = r.pick(VALUE_SETS.filter((v) => v[0] >= 0));
        const d = r.pick([6, 8, 9, 10, 12, 15]);
        const ws = weights(r, xs.length, d);
        const hide = r.int(0, xs.length - 1);
        const known = ws.filter((_, i) => i !== hide);
        return numeric({
          prompt: `확률변수 $X$의 확률분포가 ${distText(xs, ws, d, { [hide]: "a" })}일 때, 상수 $a$의 값을 분수로 답하세요.`,
          answer: ws[hide] / d,
          hints: ["확률분포에서 확률을 모두 더하면 1이에요."],
          explain: `확률의 합이 1이니 $a = 1 - ${known.map((w) => `${rawFrac(w, d)}`).join(" - ")} = ${rawFrac(ws[hide], d)}${reduce(ws[hide], d)[1] === d ? "" : ` = ${frac(ws[hide], d)}`}$${E(ws[hide], d)}.`,
        });
      },
    },
    {
      id: "expectation",
      title: "기댓값 E(X)",
      level: 1,
      make: (r) => {
        const xs = r.pick(VALUE_SETS);
        const d = r.pick([4, 5, 6, 8, 10]);
        const ws = weights(r, xs.length, d);
        const { s1 } = stats(xs, ws, d);
        need(s1 !== 0 && new Set(ws).size > 1);
        return numeric({
          prompt: `확률변수 $X$의 확률분포가 ${distText(xs, ws, d)}일 때, $\\mathrm{E}(X)$를 구하세요.${FORM}`,
          answer: s1 / d,
          hints: ["기댓값은 '값 × 확률'을 모두 더한 값이에요."],
          explain: `분모를 ${josa(d, "으로/로")} 맞춰 값과 확률을 곱해 더하면 $\\mathrm{E}(X) = \\frac{${dotTex(xs, ws)}}{${d}} = ${rawFrac(s1, d)}${reduce(s1, d)[1] === d ? "" : ` = ${frac(s1, d)}`}$${E(s1, d)}.`,
        });
      },
    },
    {
      id: "prize",
      title: "상금의 기댓값",
      level: 2,
      make: (r) => {
        const p2 = r.pick([1, 2]);
        const p1 = r.pick([2, 3, 4]);
        const p0 = 10 - p1 - p2;
        const x1 = r.pick([500, 1000, 2000]);
        const x2 = r.pick([3000, 5000, 10000]);
        const t = r.pick(["복권 한 장", "뽑기 한 번", "룰렛 한 판", "즉석 경품 한 장"]);
        const ev = (x1 * p1 + x2 * p2) / 10;
        return numeric({
          prompt: `${t}의 상금은 0원(확률 ${p0 / 10}), ${comma(x1)}원(확률 ${p1 / 10}), ${comma(x2)}원(확률 ${p2 / 10})이에요. 상금의 기댓값은 몇 원일까요?`,
          answer: ev,
          unit: "원",
          hints: ["상금마다 확률을 곱해서 모두 더해요.", "0원에 곱한 것은 0이에요."],
          explain: `$0 \\times ${p0 / 10} + ${x1} \\times ${p1 / 10} + ${x2} \\times ${p2 / 10} = ${(x1 * p1) / 10} + ${(x2 * p2) / 10} = ${ev}$(원)이에요. 한 번 하는 값이 ${comma(ev)}원보다 비싸면 여러 번 할수록 손해를 봐요.`,
        });
      },
    },
    {
      id: "variance",
      title: "분산 V(X)",
      level: 2,
      make: (r) => {
        const xs = r.pick(VALUE_SETS.filter((v) => v.length === 3));
        const d = r.pick([4, 5, 6, 8, 10]);
        const ws = weights(r, 3, d);
        const { vn, vd } = stats(xs, ws, d);
        need(reduce(vn, vd)[1] <= 36);
        return numeric({
          prompt: `확률변수 $X$의 확률분포가 ${distText(xs, ws, d)}일 때, $\\mathrm{V}(X)$를 구하세요.${FORM}`,
          answer: vn / vd,
          hints: ["먼저 $\\mathrm{E}(X)$를 구해요.", "$\\mathrm{V}(X) = \\mathrm{E}(X^2) - \\{\\mathrm{E}(X)\\}^2$을 쓰면 편해요."],
          explain: varExplain(xs, ws, d),
        });
      },
    },
    {
      id: "linear-transform",
      title: "aX + b의 평균·분산·표준편차",
      level: 2,
      make: (r) => {
        const m = r.int(2, 12);
        const s = r.int(2, 6);
        const a = r.pick([-5, -4, -3, -2, 2, 3, 4, 5]);
        const b = r.nonzero(-9, 9);
        const y = linear([[a, "X"], [b, ""]]);
        const ask = r.pick(["E", "V", "S"] as const);
        const ans = { E: a * m + b, V: a * a * s * s, S: Math.abs(a) * s }[ask];
        const sym = { E: `\\mathrm{E}(${y})`, V: `\\mathrm{V}(${y})`, S: `\\sigma(${y})` }[ask];
        need(ans !== 0);
        const explain = {
          E: `$\\mathrm{E}(aX + b) = a\\mathrm{E}(X) + b$라서 $${paren(a)} \\times ${m} ${b > 0 ? "+" : "-"} ${Math.abs(b)} = ${ans}$${josaOnly(ans, "이에요/예요")}.`,
          V: `$\\mathrm{V}(X) = ${s}^2 = ${s * s}$이고 $\\mathrm{V}(aX + b) = a^2\\mathrm{V}(X)$라서 $${paren(a)}^2 \\times ${s * s} = ${ans}$${josaOnly(ans, "이에요/예요")}. 더한 ${josa(`$${num(b)}$`, "은/는")} 퍼짐을 바꾸지 않아요.`,
          S: `$\\sigma(aX + b) = |a|\\sigma(X)$라서 $|${num(a)}| \\times ${s} = ${ans}$${josaOnly(ans, "이에요/예요")}. 더한 ${josa(`$${num(b)}$`, "은/는")} 퍼짐을 바꾸지 않고, 표준편차는 음수가 될 수 없어요.`,
        }[ask];
        return numeric({
          prompt: `확률변수 $X$에 대하여 $\\mathrm{E}(X) = ${m}$, $\\sigma(X) = ${s}$일 때, $${sym}$의 값을 구하세요.`,
          answer: ans,
          hints: [
            "$\\mathrm{E}(aX + b) = a\\mathrm{E}(X) + b$, $\\mathrm{V}(aX + b) = a^2\\mathrm{V}(X)$, $\\sigma(aX + b) = |a|\\sigma(X)$",
            ask === "E" ? "평균은 곱하고 더한 그대로 따라가요." : "더하는 수는 퍼짐에 영향을 주지 않아요.",
          ],
          explain,
        });
      },
    },
    {
      id: "probs-from-mean",
      title: "기댓값으로 확률 정하기",
      level: 2,
      make: (r) => {
        const d = r.pick([6, 8, 10, 12]);
        const ws = weights(r, 3, d);
        const [w1, w2, w3] = ws;
        need(w1 !== w3);
        const s1 = w1 + 2 * w2 + 3 * w3;
        const askA = r.bool(0.5);
        const target = askA ? w1 : w3;
        return numeric({
          prompt: `확률변수 $X$의 확률분포가 ${distText([1, 2, 3], ws, d, { 0: "a", 2: "b" })}이고 $\\mathrm{E}(X) = ${frac(s1, d)}$일 때, 상수 $${askA ? "a" : "b"}$의 값을 분수로 답하세요.`,
          answer: target / d,
          hints: ["식이 두 개 나와요. 하나는 '확률의 합은 1', 다른 하나는 기댓값이에요.", `$a + ${frac(w2, d)} + b = 1$, $a + 2 \\times ${frac(w2, d)} + 3b = ${frac(s1, d)}$`],
          explain: `확률의 합에서 $a + b = ${frac(w1 + w3, d)}$, 기댓값에서 $a + 3b = ${frac(s1, d)} - ${frac(2 * w2, d)} = ${frac(w1 + 3 * w3, d)}$${E(w1 + 3 * w3, d)}. 두 식을 빼면 $2b = ${frac(2 * w3, d)}$이므로 $b = ${frac(w3, d)}$, $a = ${frac(w1, d)}$${E(w1, d)}.`,
        });
      },
    },
    {
      id: "variance-of-linear",
      title: "분포에서 V(aX + b)까지",
      level: 3,
      make: (r) => {
        const xs = r.pick(VALUE_SETS.filter((v) => v.length === 3 && v[0] >= 0));
        const d = r.pick([4, 5, 6, 8, 10]);
        const ws = weights(r, 3, d);
        const a = r.pick([-3, -2, 2, 3, 4]);
        const b = r.nonzero(-5, 5);
        const { vn, vd } = stats(xs, ws, d);
        need(reduce(a * a * vn, vd)[1] <= 36);
        return numeric({
          prompt: `확률변수 $X$의 확률분포가 ${distText(xs, ws, d)}이에요. $Y = ${linear([[a, "X"], [b, ""]])}$일 때 $\\mathrm{V}(Y)$를 구하세요.${FORM}`,
          answer: (a * a * vn) / vd,
          hints: ["먼저 $\\mathrm{V}(X)$를 구해요.", `$\\mathrm{V}(aX + b) = a^2\\mathrm{V}(X)$예요. 더한 ${josa(`$${num(b)}$`, "은/는")} 분산을 바꾸지 않아요.`],
          explain: `${varExplain(xs, ws, d)} 따라서 $\\mathrm{V}(Y) = ${paren(a)}^2 \\times ${frac(vn, vd)} = ${frac(a * a * vn, vd)}$${E(a * a * vn, vd)}.`,
        });
      },
    },
    {
      id: "game-profit",
      title: "게임에서 남는 돈의 기댓값",
      level: 3,
      make: (r) => {
        const n = r.int(2, 4);
        const c = r.pick([200, 300, 400, 500, 600, 800, 1000]);
        const ex = (c * n) / 2;
        const fee = ex + r.pick([-300, -200, -100, 100, 200, 300]);
        need(fee >= 200);
        const ans = ex - fee;
        return numeric({
          prompt: `동전 ${n}개를 던져 앞면이 나온 개수 $X$에 ${c}원을 곱한 만큼 상금을 받는 게임이 있어요. 참가비가 ${comma(fee)}원일 때, 한 번 해서 남는 돈 $Y = ${c}X - ${fee}$(원)의 기댓값은 몇 원일까요? (손해이면 음수로 답하세요.)`,
          answer: ans,
          unit: "원",
          hints: [`먼저 앞면의 개수 $X$의 확률분포를 만들어 $\\mathrm{E}(X)$를 구해요.`, "$\\mathrm{E}(aX + b) = a\\mathrm{E}(X) + b$를 써요."],
          explain: `앞면의 개수의 기댓값은 $\\mathrm{E}(X) = ${frac(n, 2)}$${E(n, 2)}. 그래서 $\\mathrm{E}(Y) = ${c} \\times ${frac(n, 2)} - ${fee} = ${num(ans)}$(원)이에요. 한 번 할 때마다 평균 ${Math.abs(ans)}원씩 ${ans > 0 ? "이득" : "손해"}를 보는 게임이에요.`,
        });
      },
    },
  ],
};
export default set;
