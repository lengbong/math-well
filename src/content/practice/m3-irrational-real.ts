import type { PracticeSet } from "@/content/types";
import { choice, frac, gcd, josa, need, num, numeric, paren, pickOne, type Rng } from "@/lib/practice";

const NON_SQUARES = [2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24, 26, 27, 28, 29, 30];

interface Item {
  tex: string;
  /** 유리수인 까닭(수식 한 줄). 무리수이면 없다 */
  why?: string;
}
/** 유리수 하나(근호나 순환소수처럼 헷갈리는 모양으로) */
function rational(r: Rng): Item {
  const kind = r.int(0, 6);
  if (kind === 0) {
    const k = r.int(2, 12);
    return { tex: `\\sqrt{${k * k}}`, why: `$\\sqrt{${k * k}} = ${k}$` };
  }
  if (kind === 1) {
    const k = r.int(2, 12);
    return { tex: `-\\sqrt{${k * k}}`, why: `$-\\sqrt{${k * k}} = -${k}$` };
  }
  if (kind === 2) {
    const q = r.int(2, 7);
    const p = r.int(1, 9);
    need(gcd(p, q) === 1);
    const s = r.bool(0.3) ? "-" : "";
    return { tex: `${s}\\sqrt{\\dfrac{${p * p}}{${q * q}}}`, why: `$${s}\\sqrt{\\dfrac{${p * p}}{${q * q}}} = ${s}\\dfrac{${p}}{${q}}$` };
  }
  if (kind === 3) {
    const k = r.int(1, 9);
    return { tex: `\\sqrt{${num((k * k) / 100)}}`, why: `$\\sqrt{${num((k * k) / 100)}} = ${num(k / 10)}$` };
  }
  if (kind === 4) {
    const d = r.int(1, 8);
    return { tex: `0.\\dot{${d}}`, why: `$0.\\dot{${d}} = ${frac(d, 9).replace("frac", "dfrac")}$` };
  }
  if (kind === 5) {
    const x = r.pick(["3.14", "1.414", "0.5", "2.25", "-1.7"]);
    return { tex: x, why: `$${x}$(유한소수)` };
  }
  const q = r.int(2, 9);
  const p = r.int(1, 9);
  need(gcd(p, q) === 1);
  return { tex: `-\\dfrac{${p}}{${q}}`, why: `$-\\dfrac{${p}}{${q}}$(분수)` };
}
/** 무리수 하나 */
function irrational(r: Rng): Item {
  const kind = r.int(0, 5);
  const n = r.pick(NON_SQUARES);
  if (kind === 0 || kind === 1) return { tex: `\\sqrt{${n}}` };
  if (kind === 2) return { tex: `-\\sqrt{${n}}` };
  if (kind === 3) return { tex: r.bool() ? `${r.int(1, 5)} + \\sqrt{${n}}` : `\\sqrt{${n}} - ${r.int(1, 5)}` };
  if (kind === 4) return { tex: `\\sqrt{${r.pick(["0.1", "0.4", "0.9", "1.6", "2.5", "3.6", "4.9"])}}` };
  return { tex: "\\pi" };
}
function items(r: Rng, nRat: number, nIrr: number): { rat: Item[]; irr: Item[]; all: Item[] } {
  const rat = Array.from({ length: nRat }, () => rational(r));
  const irr = Array.from({ length: nIrr }, () => irrational(r));
  const all = r.shuffle([...rat, ...irr]);
  need(new Set(all.map((i) => i.tex)).size === all.length);
  return { rat, irr, all };
}
const listTex = (xs: Item[]) => xs.map((i) => `$${i.tex}$`).join(", ");

const TRUE_FALSE: { s: string; ok: boolean; why: string }[] = [
  { s: "무한소수는 모두 무리수예요.", ok: false, why: "순환소수는 무한소수이지만 분수로 나타낼 수 있어서 유리수예요. 무리수는 **순환하지 않는** 무한소수예요." },
  { s: "유리수와 무리수를 통틀어 실수라고 해요.", ok: true, why: "실수는 유리수와 무리수로 이루어져 있어요." },
  { s: "근호가 있는 수는 모두 무리수예요.", ok: false, why: "$\\sqrt{4} = 2$처럼 근호를 벗길 수 있으면 유리수예요. 분수로 나타낼 수 있는지로 판단해요." },
  { s: "순환소수는 모두 유리수예요.", ok: true, why: "순환소수는 언제나 분수로 고칠 수 있어서 유리수예요." },
  { s: "$\\sqrt{2}$는 수직선 위의 점으로 나타낼 수 없어요.", ok: false, why: "한 변이 $1$인 정사각형의 대각선을 수직선에 내려놓으면 $\\sqrt{2}$에 대응하는 점을 찍을 수 있어요." },
  { s: "서로 다른 두 실수 사이에는 무수히 많은 실수가 있어요.", ok: true, why: "두 실수 사이에는 유리수도 무리수도 무수히 많아요." },
  { s: "무리수를 소수로 나타내면 순환하지 않는 무한소수가 돼요.", ok: true, why: "유한소수와 순환소수는 모두 유리수이니, 무리수는 순환하지 않는 무한소수예요." },
  { s: "원주율 $\\pi$는 $3.14$와 같은 유리수예요.", ok: false, why: "$3.14$는 어림값이에요. $\\pi = 3.14159\\cdots$는 순환하지 않는 무한소수, 곧 무리수예요." },
  { s: "유리수만으로 수직선을 빈틈없이 채울 수 있어요.", ok: false, why: "유리수만으로는 $\\sqrt{2}$ 같은 자리가 비어요. 실수 전체로 채워야 수직선이 빈틈없이 채워져요." },
  { s: "실수 가운데 유리수가 아닌 수는 모두 무리수예요.", ok: true, why: "실수는 유리수와 무리수로 나뉘어요. 유리수가 아닌 실수가 곧 무리수예요." },
  { s: "$0$은 유리수도 무리수도 아니에요.", ok: false, why: "$0 = \\dfrac{0}{1}$으로 나타낼 수 있으니 $0$은 유리수예요." },
  { s: "$1 + \\sqrt{2}$는 무리수예요.", ok: true, why: "$1 + \\sqrt{2}$가 유리수라면 거기서 $1$을 뺀 $\\sqrt{2}$도 유리수여야 하는데, $\\sqrt{2}$는 유리수가 아니에요." },
  { s: "자연수 $n$이 제곱수가 아니면 $\\sqrt{n}$은 무리수예요.", ok: true, why: "$\\sqrt{2}$가 분수가 될 수 없는 것과 같은 까닭으로, 제곱수가 아닌 자연수의 양의 제곱근은 무리수예요." },
  { s: "무리수는 $\\dfrac{(\\text{정수})}{(0\\text{이 아닌 정수})}$ 꼴로 나타낼 수 있어요.", ok: false, why: "그런 꼴로 나타낼 수 있는 수가 유리수예요. 무리수는 그렇게 나타낼 수 없는 수예요." },
  { s: "수직선 위의 모든 점에는 실수가 하나씩 대응해요.", ok: true, why: "수직선 위의 모든 점은 실수 하나에 대응하고, 모든 실수는 수직선 위의 점 하나에 대응해요." },
  { s: "$\\sqrt{2}$를 소수로 나타내면 언젠가는 같은 숫자 토막이 되풀이돼요.", ok: false, why: "되풀이된다면 순환소수라서 분수가 되어야 해요. $\\sqrt{2}$는 분수로 나타낼 수 없으니 끝까지 순환하지 않아요." },
];

const set: PracticeSet = {
  conceptId: "m3-irrational-real",
  templates: [
    {
      id: "pick-irrational",
      title: "무리수·유리수 고르기",
      level: 1,
      make: (r) => {
        const askIrr = r.bool(0.6);
        const { rat, irr, all } = askIrr ? items(r, 3, 1) : items(r, 1, 3);
        const ans = askIrr ? irr[0] : rat[0];
        return choice(r, {
          prompt: `다음 가운데 ${askIrr ? "무리수" : "유리수"}는 어느 것일까요?\n\n${listTex(all)}`,
          correct: `$${ans.tex}$`,
          wrong: (askIrr ? rat : irr).map((i) => `$${i.tex}$`),
          hints: ["근호가 붙었는지가 아니라, 분수로 나타낼 수 있는지로 판단해요.", "근호 안이 어떤 유리수의 제곱이면 근호를 벗길 수 있어요."],
          explain: askIrr
            ? `${rat.map((i) => i.why).join(", ")} — 이 셋은 유리수예요. 남은 $${irr[0].tex}$ 하나만 분수로 나타낼 수 없는 무리수예요.`
            : `${rat[0].why} — 이 수는 유리수예요. 나머지 ${listTex(irr)} 셋은 분수로 나타낼 수 없는 무리수예요.`,
        });
      },
    },
    {
      id: "count-irrational",
      title: "무리수의 개수",
      level: 1,
      make: (r) => {
        const m = r.int(1, 4);
        const { rat, irr, all } = items(r, 6 - m, m);
        return numeric({
          prompt: `다음 수 가운데 무리수는 모두 몇 개일까요?\n\n${listTex(all)}`,
          answer: m,
          unit: "개",
          hints: ["근호를 벗길 수 있는 수부터 골라내요.", "순환소수와 유한소수는 분수로 나타낼 수 있어요."],
          explain: `유리수부터 골라내요: ${rat.map((i) => i.why).join(", ")}. 남은 ${listTex(irr)} — 이렇게 $${m}$개가 무리수예요.`,
        });
      },
    },
    {
      id: "true-false",
      title: "실수의 성질 바로 알기",
      level: 1,
      make: (r) => {
        const t = r.pick(TRUE_FALSE);
        return pickOne({
          prompt: `다음 설명은 옳을까요, 틀릴까요?\n\n${t.s}`,
          choices: ["옳아요", "틀려요"],
          correct: t.ok ? "옳아요" : "틀려요",
          hints: ["유리수는 분수로 나타낼 수 있는 수, 무리수는 순환하지 않는 무한소수예요."],
          explain: t.why,
        });
      },
    },
    {
      id: "number-line-point",
      title: "수직선 위의 무리수",
      level: 2,
      make: (r) => {
        const [w, h] = r.pick([[1, 1], [2, 1], [3, 1], [3, 2]]);
        const d = w * w + h * h;
        const c = r.nonzero(-5, 5);
        const right = r.bool();
        const shape = w === 1 ? "한 변의 길이가 $1$인 정사각형" : `가로가 $${w}$, 세로가 $${h}$인 직사각형`;
        const pt = (sign: string, inner: number) => `$${c} ${sign} \\sqrt{${inner}}$`;
        return choice(r, {
          prompt: `수직선에서 $${c}$에 대응하는 점을 중심으로 하고, ${shape}의 대각선을 반지름으로 하는 원을 그렸어요. 이 원이 수직선과 만나는 두 점 가운데 **${right ? "오른쪽" : "왼쪽"}** 점에 대응하는 수는 어느 것일까요?`,
          correct: pt(right ? "+" : "-", d),
          wrong: [pt(right ? "-" : "+", d), `$${c + (right ? d : -d)}$`, pt(right ? "+" : "-", w + h), `$${right ? "" : "-"}\\sqrt{${d}}$`],
          hints: ["먼저 대각선의 길이를 피타고라스 정리로 구해요.", "중심에서 오른쪽으로 가면 반지름을 더하고, 왼쪽으로 가면 빼요."],
          explain: `대각선의 길이는 ${josa(`$\\sqrt{${w}^2 + ${h}^2} = \\sqrt{${d}}$`, "이에요/예요")}. 중심 $${c}$에서 ${right ? "오른쪽" : "왼쪽"}으로 그만큼 간 점이니 ${josa(pt(right ? "+" : "-", d), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "first-decimal",
      title: "소수 첫째 자리 숫자",
      level: 2,
      make: (r) => {
        const n = r.pick(NON_SQUARES);
        const t = Math.floor(Math.sqrt(100 * n));
        const k = Math.floor(t / 10);
        const digit = t % 10;
        need(digit !== 0);
        const [lo, hi] = [t / 10, (t + 1) / 10];
        return numeric({
          prompt: `$\\sqrt{${n}}$의 소수 첫째 자리 숫자를 구해 보세요.`,
          answer: digit,
          hints: [
            `$${k}^2 = ${k * k} < ${n} < ${(k + 1) * (k + 1)} = ${k + 1}^2$이니 ${josa(`$\\sqrt{${n}}$`, "은/는")} ${josa(`$${k}$`, "과/와")} $${k + 1}$ 사이에 있어요.`,
            `$${k}.1^2$, $${k}.2^2$, …을 차례로 계산해 ${josa(`$${n}$`, "을/를")} 넘기 직전의 수를 찾아요.`,
          ],
          explain: `$${num(lo)}^2 = ${num(lo * lo)} < ${n}$이고 $${num(hi)}^2 = ${num(hi * hi)} > ${n}$이니 ${josa(`$${num(lo)} < \\sqrt{${n}} < ${num(hi)}$`, "이에요/예요")}. 소수 첫째 자리 숫자는 ${josa(`$${digit}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "compare-by-difference",
      title: "두 실수의 대소 비교",
      level: 2,
      make: (r) => {
        const n = r.pick(NON_SQUARES);
        const k = Math.floor(Math.sqrt(n));
        const m = r.bool() ? k : k + 1;
        const a = r.int(1, 6);
        let A: string, b: number, diff: string, positive: boolean;
        if (r.bool()) {
          // (√n ± a) 와 b: 차는 √n − m
          const plus = r.bool();
          A = `\\sqrt{${n}} ${plus ? "+" : "-"} ${a}`;
          b = plus ? m + a : m - a;
          diff = `\\sqrt{${n}} - ${m} = \\sqrt{${n}} - \\sqrt{${m * m}}`;
          positive = n > m * m;
        } else {
          // (a − √n) 와 b: 차는 m − √n
          A = `${a} - \\sqrt{${n}}`;
          b = a - m;
          diff = `${m} - \\sqrt{${n}} = \\sqrt{${m * m}} - \\sqrt{${n}}`;
          positive = m * m > n;
        }
        need(b !== 0);
        const form = (op: string) => `$${A} ${op} ${b}$`;
        return pickOne({
          prompt: `두 수 $${A}$, $${b}$의 크기를 바르게 비교한 것은 어느 것일까요?`,
          choices: [form(">"), form("="), form("<")],
          correct: form(positive ? ">" : "<"),
          hints: ["두 수의 차를 구해 부호를 봐요.", `${josa(`$${m} = \\sqrt{${m * m}}$`, "으로/로")} 바꿔 ${josa(`$\\sqrt{${n}}$`, "과/와")} 비교해요.`],
          explain: `두 수의 차는 ${josa(`$(${A}) - ${paren(b)} = ${diff}$`, "이에요/예요")}.$${n} ${n > m * m ? ">" : "<"} ${m * m}$이므로 차는 ${positive ? "양수" : "음수"}예요. 그래서 ${josa(form(positive ? ">" : "<"), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "count-in-range",
      title: "√n이 무리수인 n의 개수",
      level: 3,
      make: (r) => {
        const a = r.int(1, 40);
        const b = a + r.int(20, 60);
        const squares: number[] = [];
        for (let k = 1; k * k <= b; k++) if (k * k >= a) squares.push(k * k);
        const total = b - a + 1;
        return numeric({
          prompt: `$${a}$부터 $${b}$까지의 자연수 $n$ 가운데 $\\sqrt{n}$이 무리수가 되는 것은 모두 몇 개일까요?`,
          answer: total - squares.length,
          unit: "개",
          hints: ["$\\sqrt{n}$이 유리수가 되는 $n$은 제곱수뿐이에요.", "전체 개수에서 제곱수의 개수를 빼요."],
          explain: `$${a}$부터 $${b}$까지의 자연수는 $${b} - ${a} + 1 = ${total}$(개)예요. 이 가운데 제곱수는 $${squares.join(", ")}$의 $${squares.length}$개이고, 이때만 $\\sqrt{n}$이 유리수예요. 그래서 무리수가 되는 것은 $${total} - ${squares.length} = ${total - squares.length}$(개)예요.`,
        });
      },
    },
    {
      id: "between-integers",
      title: "어느 두 정수 사이일까",
      level: 3,
      make: (r) => {
        const n = r.pick(NON_SQUARES);
        const k = Math.floor(Math.sqrt(n));
        const c = r.nonzero(-6, 6);
        const plus = r.bool();
        const lo = plus ? c + k : c - k - 1;
        const between = (p: number) => `${josa(`$${p}$`, "과/와")} $${p + 1}$ 사이`;
        const mirror = plus ? c - k - 1 : c + k;
        const expr = `${c} ${plus ? "+" : "-"} \\sqrt{${n}}`;
        return choice(r, {
          prompt: `수직선에서 $${expr}$에 대응하는 점은 어느 두 정수 사이에 있을까요?`,
          correct: between(lo),
          wrong: r.shuffle([between(lo - 1), between(lo + 1), between(mirror), between(plus ? c + k * k : c - k * k)]),
          hints: [`먼저 ${josa(`$\\sqrt{${n}}$`, "이/가")} 어느 두 자연수 사이에 있는지 찾아요.`, plus ? "부등식의 세 변에 같은 수를 더해도 부등호는 그대로예요." : "$-1$을 곱하면 부등호의 방향이 바뀌어요."],
          explain: plus
            ? `$${k * k} < ${n} < ${(k + 1) * (k + 1)}$이니 ${josa(`$${k} < \\sqrt{${n}} < ${k + 1}$`, "이에요/예요")}. 세 변에 ${josa(`$${c}$`, "을/를")} 더하면 ${josa(`$${lo} < ${expr} < ${lo + 1}$`, "이에요/예요")}.`
            : `$${k * k} < ${n} < ${(k + 1) * (k + 1)}$이니 ${josa(`$${k} < \\sqrt{${n}} < ${k + 1}$`, "이에요/예요")}. 부호를 바꾸면 $-${k + 1} < -\\sqrt{${n}} < -${k}$이고, 세 변에 ${josa(`$${c}$`, "을/를")} 더하면 ${josa(`$${lo} < ${expr} < ${lo + 1}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
