import type { PracticeSet } from "@/content/types";
import { choice, gcd, josa, josaOnly, need, numeric, pickOne, reduce, type Rng } from "@/lib/practice";

const TAIL = " (자연수가 아니면 분수로 답하세요.)";
/** 약분하지 않은 분수 그대로 */
const raw = (n: number, d: number) => `\\frac{${n}}{${d}}`;
/** 대분수 꼴(기약). 자연수면 자연수로 */
function mixed(n: number, d: number): string {
  const [a, b] = reduce(n, d);
  if (b === 1) return String(a);
  return a < b ? raw(a, b) : `${Math.floor(a / b)}${raw(a % b, b)}`;
}
/** 조사를 고를 때 보는 수: 분수는 분자("b분의 a"), 자연수는 그 수 */
function key(n: number, d: number): number {
  const [a, b] = reduce(n, d);
  return b === 1 ? a : a % b;
}
/** 계산 결과를 차례로: 계산한 그대로 → 약분한 분수 → 대분수(같은 것은 한 번만) */
function steps(n: number, d: number): string {
  const [a, b] = reduce(n, d);
  const parts = [d === 1 ? String(n) : raw(n, d), b === 1 ? String(a) : raw(a, b), mixed(n, d)];
  return parts.filter((x, i) => parts.indexOf(x) === i).join(" = ");
}
/** 기약인 진분수 [분자, 분모] */
function proper(r: Rng, dLo: number, dHi: number): [number, number] {
  const d = r.int(dLo, dHi);
  const n = r.int(1, d - 1);
  need(gcd(n, d) === 1);
  return [n, d];
}
/** 1보다 큰 기약분수(대분수로 쓸 수) [분자, 분모] */
function bigger(r: Rng, dHi: number, wHi: number): [number, number] {
  const [n, d] = proper(r, 2, dHi);
  return [r.int(1, wHi) * d + n, d];
}
/** 가분수·자연수를 그대로 분수 꼴로(자연수는 자연수로) */
const imp = (n: number, d: number) => (d === 1 ? String(n) : raw(n, d));
/** (p/q) ÷ (u/v)를 역수의 곱셈으로 바꾼 풀이 */
function byReciprocal(p: number, q: number, u: number, v: number) {
  const tex = `${imp(p, q)} \\div ${imp(u, v)} = ${imp(p, q)} \\times ${imp(v, u)} = ${steps(p * v, q * u)}`;
  return { tex, value: (p * v) / (q * u), end: josaOnly(key(p * v, q * u), "이에요/예요") };
}

/** 단위 뒤의 조사: kg(킬로그램)은 받침이 있고, L·m·km·m² 들은 받침이 없다 */
const uj = (unit: string, pair: `${string}/${string}`) => josaOnly(/^k?g$/.test(unit) ? "램" : /[A-Za-z²]$/.test(unit) ? "터" : unit, pair);

const set: PracticeSet = {
  conceptId: "e6-reciprocal-division",
  templates: [
    {
      id: "reciprocal",
      title: "역수 찾기",
      level: 1,
      make: (r) => {
        const kind = r.int(0, 3);
        if (kind === 0) {
          const n = r.int(2, 12);
          return choice(r, {
            prompt: `자연수 ${n}의 역수는 무엇일까요?`,
            correct: `$${raw(1, n)}$`,
            wrong: [`$${n}$`, `$${raw(1, n + 1)}$`, `$${raw(n - 1, n)}$`, "$0$", `$${raw(n, n + 1)}$`],
            hints: ["곱해서 1이 되는 두 수가 서로의 역수예요.", `${josa(n, "을/를")} 분수 $${raw(n, 1)}$로 생각하고 분자와 분모를 바꿔요.`],
            explain: `${josa(n, "은/는")} $${raw(n, 1)}$${josaOnly(n, "과/와")} 같으니 분자와 분모를 바꾼 $${raw(1, n)}$${josaOnly(1, "이/가")} 역수예요. $${n} \\times ${raw(1, n)} = 1$로 확인할 수 있어요.`,
          });
        }
        if (kind === 1) {
          const n = r.int(2, 12);
          return choice(r, {
            prompt: `$${raw(1, n)}$의 역수는 무엇일까요?`,
            correct: `$${n}$`,
            wrong: [`$${raw(1, n)}$`, `$${n - 1}$`, `$${n + 1}$`, `$${raw(n - 1, n)}$`, `$${raw(1, n + 1)}$`],
            hints: ["곱해서 1이 되는 두 수가 서로의 역수예요.", `$${raw(1, n)}$에 어떤 수를 곱하면 1이 될까요?`],
            explain: `분자와 분모를 바꾸면 $${raw(n, 1)} = ${n}$${josaOnly(n, "이에요/예요")}. $${raw(1, n)} \\times ${n} = 1$이니 ${josa(n, "이/가")} 역수예요.`,
          });
        }
        const [a, b] = kind === 2 ? proper(r, 3, 12) : bigger(r, 9, 1);
        need(a >= 2);
        return choice(r, {
          prompt: `$${raw(a, b)}$의 역수는 무엇일까요?`,
          correct: `$${raw(b, a)}$`,
          wrong: [`$${raw(a, b)}$`, `$${raw(Math.abs(b - a), b)}$`, `$${raw(1, a)}$`, `$${raw(b + 1, a)}$`, `$${raw(b, a + 1)}$`],
          hints: ["곱해서 1이 되는 두 수가 서로의 역수예요.", "분자와 분모를 서로 바꿔요."],
          explain: `분자와 분모를 바꾸면 $${raw(b, a)}$${josaOnly(b, "이에요/예요")}. $${raw(a, b)} \\times ${raw(b, a)} = ${raw(a * b, a * b)} = 1$이니 서로 역수예요.`,
        });
      },
    },
    {
      id: "rewrite-as-multiplication",
      title: "나눗셈을 곱셈으로 바꾸기",
      level: 1,
      make: (r) => {
        const [a, b] = proper(r, 3, 12);
        const [c, d] = proper(r, 3, 12);
        need(a >= 2 && c >= 2 && !(a === c && b === d));
        const ex = (p: number, q: number, u: number, v: number) => `$${raw(p, q)} \\times ${raw(u, v)}$`;
        return choice(r, {
          prompt: `$${raw(a, b)} \\div ${raw(c, d)}$${josaOnly(c, "을/를")} 곱셈식으로 바르게 바꾼 것은 무엇일까요?`,
          correct: ex(a, b, d, c),
          wrong: [ex(b, a, c, d), ex(b, a, d, c), ex(a, b, c, d)],
          hints: ["나누는 수의 역수를 곱해요.", "뒤집는 것은 ÷ 뒤의 수뿐이에요. 앞의 수는 그대로 둬요."],
          explain: `나누는 수 $${raw(c, d)}$의 역수는 $${raw(d, c)}$${josaOnly(d, "이에요/예요")}. 앞의 수는 그대로 두고 $${raw(a, b)} \\div ${raw(c, d)} = ${raw(a, b)} \\times ${raw(d, c)}$${josaOnly(d, "으로/로")} 바꿔요.`,
        });
      },
    },
    {
      id: "fraction-div-fraction",
      title: "역수를 곱해 계산하기",
      level: 1,
      make: (r) => {
        const [a, b] = proper(r, 2, 12);
        const [c, d] = proper(r, 2, 12);
        need(c >= 2 && !(a === c && b === d) && reduce(a * d, b * c)[1] <= 30);
        const s = byReciprocal(a, b, c, d);
        return numeric({
          prompt: `$${raw(a, b)} \\div ${raw(c, d)}$${josaOnly(c, "을/를")} 계산해 보세요.${TAIL}`,
          answer: s.value,
          hints: [`나누는 수 $${raw(c, d)}$의 역수를 곱해요.`, "곱하기 전에 약분할 수 있으면 약분해요."],
          explain: `나누는 수의 역수를 곱해요. $${s.tex}$${s.end}.`,
        });
      },
    },
    {
      id: "mixed-reciprocal",
      title: "대분수의 역수",
      level: 2,
      make: (r) => {
        const [n, d] = proper(r, 3, 9);
        const w = r.int(1, 5);
        const p = w * d + n;
        need(n >= 2);
        return choice(r, {
          prompt: `$${w}${raw(n, d)}$의 역수는 무엇일까요?`,
          correct: `$${raw(d, p)}$`,
          wrong: [`$${w}${raw(d, n)}$`, `$${raw(p, d)}$`, `$${raw(n, p)}$`, `$${raw(d, p + 1)}$`, `$${raw(d, w * n + d)}$`],
          hints: ["대분수는 그대로 뒤집을 수 없어요. 먼저 가분수로 바꿔요.", "가분수의 분자와 분모를 바꿔요."],
          explain: `$${w}${raw(n, d)} = ${raw(p, d)}$이니 역수는 $${raw(d, p)}$${josaOnly(d, "이에요/예요")}. 분수 부분만 뒤집으면 안 돼요. $${raw(p, d)} \\times ${raw(d, p)} = 1$로 확인할 수 있어요.`,
        });
      },
    },
    {
      id: "mixed-or-natural",
      title: "자연수·대분수의 나눗셈",
      level: 2,
      make: (r) => {
        const natural = r.bool(0.35);
        const [p, q] = natural ? [r.int(2, 9), 1] : bigger(r, 6, 3);
        const [u, v] = r.bool(0.4) ? bigger(r, 5, 2) : proper(r, 3, 9);
        need(u >= 2 && reduce(p * v, q * u)[1] <= 15 && reduce(p * v, q * u)[1] > 1);
        const first = natural ? String(p) : `${Math.floor(p / q)}${raw(p % q, q)}`;
        const second = u > v ? `${Math.floor(u / v)}${raw(u % v, v)}` : raw(u, v);
        const s = byReciprocal(p, q, u, v);
        const conv = [natural ? "" : `$${first} = ${raw(p, q)}$`, u > v ? `$${second} = ${raw(u, v)}$` : ""].filter(Boolean).join(", ");
        return numeric({
          prompt: `$${first} \\div ${second}$${josaOnly(u % v, "을/를")} 계산해 보세요. 분수로 답하세요.`,
          answer: s.value,
          hints: [natural ? "자연수도 나누는 수의 역수를 곱하면 돼요." : "대분수는 먼저 가분수로 바꿔요.", "나누는 수만 뒤집어서 곱해요."],
          explain: `${conv ? `가분수로 바꾸면 ${conv}${josaOnly(u > v ? u : p, "이에요/예요")}. ` : ""}나누는 수의 역수를 곱하면 $${s.tex}$${s.end}.`,
        });
      },
    },
    {
      id: "amount-for-one",
      title: "1만큼에는 얼마일까",
      level: 2,
      make: (r) => {
        const [p, q] = r.bool() ? bigger(r, 5, 2) : proper(r, 2, 8);
        const [c, d] = proper(r, 3, 9);
        need(c >= 2 && reduce(p * d, q * c)[1] <= 12);
        const A = `$${mixed(p, q)}$`;
        const B = `$${raw(c, d)}$`;
        const t = r.pick([
          { text: `설탕 ${A} kg을 통에 부었더니 통의 ${B}${josaOnly(c, "을/를")} 채웠어요. 이 통을 가득 채우려면 설탕은 모두 몇 kg이 필요할까요?`, unit: "kg" },
          { text: `페인트 ${B} L로 벽 ${A} m²를 칠했어요. 페인트 1 L로 칠할 수 있는 벽은 몇 m²일까요?`, unit: "m²" },
          { text: `굵기가 같은 철근 ${B} m의 무게가 ${A} kg이에요. 이 철근 1 m의 무게는 몇 kg일까요?`, unit: "kg" },
          { text: `${B}시간 동안 ${A} km를 걸었어요. 같은 빠르기로 1시간 동안 걷는 거리는 몇 km일까요?`, unit: "km", lo: 2.5, hi: 6 },
          { text: `물 ${A} L를 병에 부었더니 병의 ${B}${josaOnly(c, "을/를")} 채웠어요. 이 병 하나를 가득 채우는 물은 몇 L일까요?`, unit: "L" },
        ]);
        const s = byReciprocal(p, q, c, d);
        need(s.value >= (t.lo ?? 0) && s.value <= (t.hi ?? 99));
        return numeric({
          prompt: `${t.text}${TAIL}`,
          answer: s.value,
          unit: t.unit,
          hints: [`'${B}만큼에 ${A}이면 1만큼에는 얼마?'를 묻고 있어요.`, `${A}${josaOnly(key(p, q), "을/를")} ${B}${josaOnly(c, "으로/로")} 나눠요. 나누는 수의 역수를 곱하면 돼요.`],
          explain: `${B}만큼이 ${A}${josaOnly(key(p, q), "이니/니")} 1만큼은 $${mixed(p, q)} \\div ${raw(c, d)}$${josaOnly(c, "이에요/예요")}. $${s.tex}$이니 $${mixed(p * d, q * c)}$ ${t.unit}${uj(t.unit, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "bigger-or-smaller-quotient",
      title: "몫이 커질까 작아질까",
      level: 2,
      make: (r) => {
        const [a, b] = proper(r, 3, 9);
        const askBig = r.bool();
        const smalls = r.sample(["\\frac{1}{2}", "\\frac{2}{3}", "\\frac{3}{4}", "\\frac{5}{6}", "\\frac{7}{8}", "\\frac{3}{5}", "\\frac{4}{7}", "\\frac{8}{9}"], 2);
        const bigs = r.sample(["\\frac{4}{3}", "\\frac{5}{4}", "\\frac{9}{8}", "\\frac{7}{6}", "1\\frac{1}{2}", "1\\frac{1}{5}", "1\\frac{2}{7}", "\\frac{11}{10}"], 2);
        const choices = r.shuffle(askBig ? [smalls[0], bigs[0], bigs[1], "1"] : [bigs[0], smalls[0], smalls[1], "1"]).map((x) => `$${x}$`);
        const correct = `$${askBig ? smalls[0] : bigs[0]}$`;
        const me = `$${raw(a, b)}$`;
        return pickOne({
          prompt: `$${raw(a, b)} \\div \\square$의 몫이 ${me}보다 **${askBig ? "커지는" : "작아지는"}** □는 무엇일까요?`,
          choices,
          correct,
          hints: ["계산하지 않아도 알 수 있어요. 나누는 수를 1과 견줘요.", "1보다 작은 수로 나누면 몫이 커지고, 1보다 큰 수로 나누면 몫이 작아져요."],
          explain: askBig
            ? `1보다 작은 수로 나누는 것은 1보다 큰 역수를 곱하는 것이라 몫이 ${me}보다 커져요. 보기 가운데 1보다 작은 수는 ${correct}뿐이에요. 1로 나누면 그대로예요.`
            : `1보다 큰 수로 나누는 것은 1보다 작은 역수를 곱하는 것이라 몫이 ${me}보다 작아져요. 보기 가운데 1보다 큰 수는 ${correct}뿐이에요. 1로 나누면 그대로예요.`,
        });
      },
    },
    {
      id: "find-box",
      title: "□ 구하기",
      level: 2,
      make: (r) => {
        const [a, b] = proper(r, 3, 9);
        const [c, d] = r.bool(0.3) ? bigger(r, 5, 2) : proper(r, 2, 10);
        need(a >= 2 && !(a === c && b === d) && reduce(c * b, d * a)[1] <= 20);
        const s = byReciprocal(c, d, a, b);
        return numeric({
          prompt: `$\\square \\times ${raw(a, b)} = ${mixed(c, d)}$일 때, □에 알맞은 수는 얼마일까요?${TAIL}`,
          answer: s.value,
          hints: [`곱해서 나온 값을 곱한 수 $${raw(a, b)}$${josaOnly(a, "으로/로")} 나누면 □가 나와요.`, `$\\square = ${mixed(c, d)} \\div ${raw(a, b)}$`],
          explain: `$\\square = ${mixed(c, d)} \\div ${raw(a, b)}$${josaOnly(a, "이에요/예요")}. $${s.tex}$${s.end}.`,
        });
      },
    },
    {
      id: "wrong-calculation",
      title: "잘못 계산한 수 바로잡기",
      level: 3,
      make: (r) => {
        const [a, b] = proper(r, 3, 6);
        const [p, q] = r.bool() ? bigger(r, 4, 2) : proper(r, 2, 6);
        need(a >= 2 && reduce(p * b, q * a)[1] <= 12 && reduce(p * a, q * b)[1] <= 24 && !(p === a && q === b));
        const f = `$${raw(a, b)}$`;
        const wrongVal = mixed(p * b, q * a);
        const [wn, wd] = reduce(p * b, q * a);
        return numeric({
          prompt: `어떤 수에 ${f}${josaOnly(a, "을/를")} 곱해야 할 것을 잘못하여 ${f}${josaOnly(a, "으로/로")} 나누었더니 $${wrongVal}$${josaOnly(key(p * b, q * a), "이/가")} 되었어요. 바르게 계산한 값은 얼마일까요?${TAIL}`,
          answer: (p * a) / (q * b),
          hints: [`먼저 어떤 수를 구해요. ${f}${josaOnly(a, "으로/로")} 나눈 값에 다시 ${f}${josaOnly(a, "을/를")} 곱하면 돼요.`, `구한 어떤 수에 ${f}${josaOnly(a, "을/를")} 곱해요.`],
          explain: `어떤 수는 $${imp(wn, wd)} \\times ${raw(a, b)} = ${steps(wn * a, wd * b)}$${josaOnly(key(p, q), "이에요/예요")}. 바르게 계산하면 $${imp(...reduce(p, q))} \\times ${raw(a, b)} = ${steps(p * a, q * b)}$${josaOnly(key(p * a, q * b), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "rate-then-scale",
      title: "1만큼을 구해 여러 배 하기",
      level: 3,
      make: (r) => {
        const q = r.int(1, 4);
        const p = r.int(2 * q + 1, 12 * q);
        const [c, d] = proper(r, 3, 8);
        const n = r.int(2, 6);
        need(gcd(p, q) === 1 && c >= 2 && reduce(p * c, q * d)[1] > 1 && reduce(p * c, q * d)[1] <= 12);
        const A = `$${mixed(p * c, q * d)}$`;
        const B = `$${raw(c, d)}$`;
        const t = r.pick([
          { text: `페인트 ${B} L로 벽 ${A} m²를 칠했어요. 같은 벽을 페인트 ${n} L로는 몇 m² 칠할 수 있을까요?`, unit: "m²", one: "페인트 1 L로 칠하는 넓이" },
          { text: `수도에서 ${B}분 동안 물이 ${A} L 나와요. 같은 빠르기로 ${n}분 동안 나오는 물은 몇 L일까요?`, unit: "L", one: "1분 동안 나오는 물" },
          { text: `${B}시간 동안 ${A} km를 가는 자전거가 있어요. 같은 빠르기로 ${n}시간 동안 가는 거리는 몇 km일까요?`, unit: "km", one: "1시간 동안 가는 거리", lo: 8 },
          { text: `굵기가 같은 철근 ${B} m의 무게가 ${A} kg이에요. 이 철근 ${n} m의 무게는 몇 kg일까요?`, unit: "kg", one: "철근 1 m의 무게" },
        ]);
        const [an, ad] = reduce(p * c, q * d);
        need(p / q >= (t.lo ?? 0));
        const s = byReciprocal(an, ad, c, d);
        return numeric({
          prompt: `${t.text}${TAIL}`,
          answer: (p * n) / q,
          unit: t.unit,
          hints: [`먼저 ${josa(t.one, "을/를")} 구해요. ${A}${josaOnly(key(an, ad), "을/를")} ${B}${josaOnly(c, "으로/로")} 나눠요.`, `구한 값에 ${josa(n, "을/를")} 곱해요.`],
          explain: `${josa(t.one, "은/는")} $${s.tex}$(${t.unit})${uj(t.unit, "이에요/예요")}. 여기에 ${josa(n, "을/를")} 곱하면 $${imp(p, q)} \\times ${n} = ${steps(p * n, q)}$(${t.unit})${uj(t.unit, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
