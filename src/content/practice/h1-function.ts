import type { PracticeSet } from "@/content/types";
import { choice, josa, josaOnly, linear, need, num, numeric, paren, pickOne, poly, range, signed, term, type Rng } from "@/lib/practice";

/** "…$이에요/예요" */
const be = (tex: string) => josa(`$${tex}$`, "이에요/예요");
const setTex = (xs: (number | string)[]) => `\\{${xs.map((x) => (typeof x === "number" ? num(x) : x)).join(", ")}\\}`;
const sorted = (xs: number[]) => [...xs].sort((a, b) => a - b);
const interval = (v: string, lo: number, hi: number) => `\\{${v} \\mid ${num(lo)} \\le ${v} \\le ${num(hi)}\\}`;

/** 치역 세기에 쓰는 함수들: 값이 겹치기 쉬운 것 */
function collide(r: Rng): { tex: string; f: (x: number) => number } {
  const c = r.int(-3, 5);
  const t = r.int(0, 3);
  if (t === 0) return { tex: `x^2 ${signed(c)}`.trim(), f: (x) => x * x + c };
  if (t === 1) return { tex: `|x| ${signed(c)}`.trim(), f: (x) => Math.abs(x) + c };
  if (t === 2) {
    const d = r.pick([-1, 1]);
    return { tex: `|${linear([[1, "x"], [-d, ""]])}|`, f: (x) => Math.abs(x - d) };
  }
  const d = r.pick([-1, 1]);
  return { tex: `(${linear([[1, "x"], [-d, ""]])})^2`, f: (x) => (x - d) ** 2 };
}

const ONE_KINDS = ["일대일대응이에요", "일대일함수이지만 일대일대응은 아니에요", "함수이지만 일대일함수가 아니에요", "함수가 아니에요"];

const set: PracticeSet = {
  conceptId: "h1-function",
  templates: [
    {
      id: "range-count",
      title: "치역의 원소 세기",
      level: 1,
      make: (r) => {
        const lo = r.int(-3, -1);
        const X = range(lo, lo + r.int(3, 5));
        const g = collide(r);
        const vals = X.map(g.f);
        const R = sorted([...new Set(vals)]);
        need(R.length < X.length);
        return numeric({
          prompt: `정의역이 $X = ${setTex(X)}$인 함수 $f(x) = ${g.tex}$의 치역의 원소는 모두 몇 개일까요?`,
          answer: R.length,
          unit: "개",
          hints: ["정의역의 원소를 하나씩 넣어 함숫값을 구해요.", "함숫값이 같은 것은 한 번만 세요."],
          explain: `함숫값을 차례로 구하면 ${be(vals.map(num).join(", "))}. 겹치는 값을 한 번씩만 쓰면 치역은 $${setTex(R)}$이고, 원소는 ${R.length}개예요.`,
        });
      },
    },
    {
      id: "is-function",
      title: "함수인 대응 찾기",
      level: 1,
      make: (r) => {
        const X = sorted(r.sample(range(1, 9), 3));
        const Y = r.pick([["a", "b"], ["a", "b", "c"], ["p", "q"], ["p", "q", "r"]]);
        const arrows = (pairs: [number, string][]) => pairs.map(([x, y]) => `${x}→${y}`).join(", ");
        const one = r.bool(0.4) ? r.pick(Y) : null;
        const good: [number, string][] = X.map((x) => [x, one ?? r.pick(Y)]);
        const twice = (i: number): [number, string][] => {
          const other = Y.find((y) => y !== good[i][1])!;
          return [...good.slice(0, i + 1), [X[i], other] as [number, string], ...good.slice(i + 1)];
        };
        const [i, j] = r.sample([0, 1, 2], 2);
        const fresh: [number, string][] = X.map((x) => [x, r.pick(Y)]);
        const missing = fresh.filter((_, k) => k !== i);
        const both = twice(j).filter(([x]) => x !== X[i]);
        return choice(r, {
          prompt: `$X = ${setTex(X)}$에서 $Y = ${setTex(Y)}$로의 대응 가운데 **함수인 것**은 어느 것일까요?`,
          correct: arrows(good),
          wrong: [arrows(twice(i)), arrows(missing), arrows(both), arrows(twice(j))],
          hints: ["$X$의 원소마다 화살이 딱 하나씩 나가는지 봐요.", "$Y$의 원소는 화살을 못 받아도, 여러 개 받아도 괜찮아요."],
          explain: `'${arrows(good)}'만 $X$의 원소 ${X.join(", ")}에서 화살이 하나씩 나가요. 나머지는 화살이 두 개 나가는 원소가 있거나, 화살이 나가지 않는 원소가 있어서 함수가 아니에요.`,
        });
      },
    },
    {
      id: "identity-constant",
      title: "항등함수와 상수함수",
      level: 1,
      make: (r) => {
        const n = r.int(4, 7);
        const X = range(1, n);
        const [a, q] = r.sample(X, 2);
        const c = r.pick(X);
        const p = r.pick(X);
        need(p !== c && p !== q);
        return numeric({
          prompt: `$X = ${setTex(X)}$에서 $X$로의 함수 $f$는 항등함수이고, $g$는 $g(${a}) = ${c}$인 상수함수예요. $f(${p}) + g(${q})$의 값을 구하세요.`,
          answer: p + c,
          hints: ["항등함수는 넣은 수가 그대로 나와요.", "상수함수는 무엇을 넣어도 같은 값이 나와요."],
          explain: `항등함수이니 ${be(`f(${p}) = ${p}`)}. 상수함수 $g$는 모든 함숫값이 ${josa(`$g(${a}) = ${c}$`, "과/와")} 같으니 ${be(`g(${q}) = ${c}`)}. 그래서 ${be(`f(${p}) + g(${q}) = ${p} + ${c} = ${p + c}`)}.`,
        });
      },
    },
    {
      id: "one-to-one-kind",
      title: "일대일함수와 일대일대응 가리기",
      level: 2,
      make: (r) => {
        const c = r.nonzero(-5, 6);
        const kind = r.int(0, 5);
        const R = "실수 전체의 집합";
        let dom: string;
        let cod: string;
        let f: string;
        let k: number;
        let why: string;
        if (kind === 0) {
          const a = r.pick([-4, -3, -2, -1, 2, 3, 4]);
          [dom, cod, f, k] = [R, R, linear([[a, "x"], [c, ""]]), 0];
          why = `일차함수는 $x$가 다르면 함숫값도 달라요(가로선과 한 번만 만나요). 치역도 실수 전체라서 공역과 같아요.`;
        } else if (kind === 1) {
          const t = r.int(0, 2);
          f = t === 0 ? `x^2 ${signed(c)}` : t === 1 ? `|x| ${signed(c)}` : `-x^2 ${signed(c)}`;
          [dom, cod, k] = [R, R, 2];
          why = `$f(1) = f(-1) = ${num(t === 2 ? c - 1 : c + 1)}$처럼 서로 다른 두 수의 함숫값이 같아요. 가로선과 두 번 만나는 그래프예요.`;
        } else if (kind === 2) {
          [dom, cod, f, k] = [R, R, num(c), 2];
          why = `상수함수라서 모든 $x$의 함숫값이 ${josa(`$${num(c)}$`, "으로/로")} 같아요. 서로 다른 원소의 함숫값이 같으니 일대일함수가 아니에요.`;
        } else if (kind === 3) {
          [dom, cod, f, k] = ["$\\{x \\mid x \\ge 0\\}$", R, `x^2 ${signed(c)}`, 1];
          why = `$x \\ge 0$에서는 $x$가 커지면 함숫값도 커져서 일대일함수예요. 하지만 치역이 $y \\ge ${num(c)}$인 범위뿐이라서 공역(실수 전체)과 달라요.`;
        } else if (kind === 4) {
          [dom, cod, f, k] = ["$\\{x \\mid x \\ge 0\\}$", `$\\{y \\mid y \\ge ${num(c)}\\}$`, `x^2 ${signed(c)}`, 0];
          why = `$x \\ge 0$에서는 $x$가 커지면 함숫값도 커져서 일대일함수예요. 치역도 $y \\ge ${num(c)}$인 범위 전체라서 공역과 같아요.`;
        } else {
          const s = r.int(1, 4);
          const X = [s, s + 1, s + 2];
          const d = r.int(1, 5);
          const extra = r.bool();
          const Y = extra ? [s + d - 1, s + d, s + d + 1, s + d + 2] : [s + d, s + d + 1, s + d + 2];
          [dom, cod, f, k] = [`$${setTex(X)}$`, `$${setTex(Y)}$`, `x + ${d}`, extra ? 1 : 0];
          why = extra
            ? `함숫값이 ${josa(X.map((x) => x + d).join(", "), "으로/로")} 모두 달라서 일대일함수예요. 하지만 공역의 ${s + d - 1}에는 대응하는 원소가 없어서 치역과 공역이 달라요.`
            : `함숫값이 ${josa(X.map((x) => x + d).join(", "), "으로/로")} 모두 다르고, 치역이 공역과 같아요.`;
        }
        return pickOne({
          prompt: `정의역이 ${dom}, 공역이 ${cod}인 대응 $f(x) = ${f}$에 대한 설명으로 옳은 것은 어느 것일까요?`,
          choices: ONE_KINDS,
          correct: ONE_KINDS[k],
          hints: ["서로 다른 두 원소의 함숫값이 같아지는 일이 있는지부터 봐요.", "일대일함수라면, 치역이 공역과 같은지 확인해요."],
          explain: `${why} 그래서 $f$는 ${k === 0 ? "일대일대응이에요" : k === 1 ? "일대일함수이지만 일대일대응은 아니에요" : "일대일함수가 아니에요"}.`,
        });
      },
    },
    {
      id: "bijection-deduce",
      title: "일대일대응 추리",
      level: 2,
      make: (r) => {
        const n = r.pick([4, 5]);
        const X = range(1, n);
        const perm = r.shuffle(X);
        const order = r.shuffle(X);
        const known = sorted(order.slice(0, n - 2));
        const [u, w] = order.slice(n - 2);
        const fu = perm[u - 1];
        const fw = perm[w - 1];
        need(X.some((x) => perm[x - 1] !== x));
        return numeric({
          prompt: `$X = ${setTex(X)}$에서 $X$로의 함수 $f$가 일대일대응이고 ${known.map((x) => `$f(${x}) = ${perm[x - 1]}$`).join(", ")}, ${be(`f(${u}) \\ne ${fw}`)}. $f(${u}) - f(${w})$의 값을 구하세요.`,
          answer: fu - fw,
          hints: ["일대일대응이면 함숫값이 서로 겹치지 않고, $X$의 원소가 하나도 남지 않아요.", "아직 쓰이지 않은 함숫값 두 개를 먼저 찾아요."],
          explain: `이미 쓰인 함숫값은 ${known.map((x) => perm[x - 1]).join(", ")}이니 남은 값은 ${josa(sorted([fu, fw]).join(", "), "이에요/예요")}. $f(${u}) \\ne ${fw}$이니 $f(${u}) = ${fu}$, $f(${w}) = ${fw}$이고 ${be(`f(${u}) - f(${w}) = ${num(fu - fw)}`)}.`,
        });
      },
    },
    {
      id: "equal-functions",
      title: "서로 같은 함수",
      level: 2,
      make: (r) => {
        const [s, t] = sorted(r.sample(range(-3, 4), 2));
        const c = r.int(-5, 6);
        const a = s + t;
        const b = c - s * t;
        need(a !== 0 && b !== 0 && a + b !== 0);
        const fT = `x^2 ${signed(c)}`.trim();
        const fs = s * s + c;
        const ft = t * t + c;
        return numeric({
          prompt: `정의역이 $X = ${setTex([s, t])}$인 두 함수 $f(x) = ${fT}$, $g(x) = ax + b$가 서로 같은 함수일 때, 상수 $a$, $b$의 합 $a + b$의 값을 구하세요.`,
          answer: a + b,
          hints: ["두 함수가 같으면 정의역의 모든 원소에서 함숫값이 같아요.", `$f(${num(s)}) = g(${num(s)})$, ${josa(`$f(${num(t)}) = g(${num(t)})$`, "을/를")} 식으로 써요.`],
          explain: `$f(${num(s)}) = ${num(fs)}$, $f(${num(t)}) = ${num(ft)}$이니 $${linear([[s, "a"], [1, "b"]])} = ${num(fs)}$, $${linear([[t, "a"], [1, "b"]])} = ${num(ft)}$이어야 해요. 두 식을 풀면 $a = ${num(a)}$, $b = ${num(b)}$이고 ${be(`a + b = ${num(a + b)}`)}.`,
        });
      },
    },
    {
      id: "range-interval",
      title: "범위로 주어진 정의역의 치역",
      level: 2,
      make: (r) => {
        const a = r.pick([-3, -2, -1, 2, 3]);
        const b = r.nonzero(-5, 5);
        const m = r.int(-4, 2);
        const n = m + r.int(2, 5);
        const [lo, hi] = sorted([a * m + b, a * n + b]);
        const iv = (p: number, q: number) => `$${interval("y", Math.min(p, q), Math.max(p, q))}$`;
        const fT = linear([[a, "x"], [b, ""]]);
        return choice(r, {
          prompt: `정의역이 $${interval("x", m, n)}$인 함수 $f(x) = ${fT}$의 치역은 어느 것일까요?`,
          correct: iv(lo, hi),
          wrong: [iv(a * m, a * n), iv(m + b, n + b), iv(Math.abs(a) * m + b, Math.abs(a) * n + b), iv(lo, hi + Math.abs(a)), iv(lo - Math.abs(a), hi), iv(-hi, -lo)],
          hints: ["일차함수는 정의역의 두 끝에서 가장 큰 값과 가장 작은 값을 가져요.", `${josa(`$f(${num(m)})$`, "과/와")} ${josa(`$f(${num(n)})$`, "을/를")} 구해요.${a < 0 ? " 기울기가 음수라 크기 순서가 뒤집혀요." : ""}`],
          explain: `$f(${num(m)}) = ${num(a * m + b)}$, ${be(`f(${num(n)}) = ${num(a * n + b)}`)}. 일차함수의 그래프는 끊어지지 않는 직선이라 함숫값은 두 값 사이를 모두 지나요. 그래서 치역은 $${interval("y", lo, hi)}$${josaOnly(hi, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "linear-bijection",
      title: "상자를 꽉 채우는 직선",
      level: 3,
      make: (r) => {
        const a = r.pick([-4, -3, -2, -1, 2, 3, 4]);
        const b = r.nonzero(-6, 6);
        const x1 = r.int(-3, 2);
        const x2 = x1 + r.int(1, 4);
        const [y1, y2] = sorted([a * x1 + b, a * x2 + b]);
        const pos = a > 0;
        return numeric({
          prompt: `$X = ${interval("x", x1, x2)}$에서 $Y = ${interval("y", y1, y2)}$${josaOnly(y2, "으로/로")}의 함수 $f(x) = ax + b$가 일대일대응일 때, 상수 $a$, $b$의 곱 $ab$의 값을 구하세요. (단, $a ${pos ? ">" : "<"} 0$)`,
          answer: a * b,
          hints: [
            "일대일대응이면 치역이 공역과 같아요. 직선의 두 끝이 상자의 모서리에 닿아야 해요.",
            pos ? `$a > 0$이면 $x$가 커질 때 함숫값도 커져요. $f(${num(x1)}) = ${num(y1)}$, $f(${num(x2)}) = ${num(y2)}$` : `$a < 0$이면 $x$가 커질 때 함숫값은 작아져요. $f(${num(x1)}) = ${num(y2)}$, $f(${num(x2)}) = ${num(y1)}$`,
          ],
          explain: `$a ${pos ? ">" : "<"} 0$이니 $f(${num(x1)}) = ${num(pos ? y1 : y2)}$, $f(${num(x2)}) = ${num(pos ? y2 : y1)}$이어야 치역이 공역과 같아요. 두 식을 빼면 $${term(x2 - x1, "a")} = ${num(a * (x2 - x1))}$이니 $a = ${num(a)}$이고, $b = ${num(pos ? y1 : y2)} - ${paren(a)} \\times ${paren(x1)} = ${num(b)}$. 그래서 ${be(`ab = ${num(a * b)}`)}.`,
        });
      },
    },
    {
      id: "half-parabola",
      title: "반쪽 포물선의 일대일대응",
      level: 3,
      make: (r) => {
        const p = r.nonzero(-4, 5);
        const q = r.int(-6, 9);
        const k = q + p * p;
        need(k !== q);
        const dom = `\\{x \\mid x \\ge ${num(p)}\\}`;
        const cod = `\\{y \\mid y \\ge ${num(q)}\\}`;
        const sq = `(${linear([[1, "x"], [-p, ""]])})^2`;
        return numeric({
          prompt: `$X = ${dom}$에서 $Y = ${cod}$${josaOnly(q, "으로/로")}의 함수 $f(x) = ${poly([1, -2 * p, 0]).replace(/ *$/, "")} + k$가 일대일대응일 때, 상수 $k$의 값을 구하세요.`,
          answer: k,
          hints: [`${josa(`$f(x) = ${sq} + k - ${p * p}$`, "으로/로")} 고쳐요. 꼭짓점의 $x$좌표가 정의역의 왼쪽 끝이에요.`, `$x \\ge ${num(p)}$에서 함숫값은 $f(${num(p)})$부터 시작해 끝없이 커져요. 이 값이 공역의 시작과 같아야 해요.`],
          explain: `$f(x) = ${sq} + k - ${p * p}$이니 $x \\ge ${num(p)}$에서 $x$가 커지면 함숫값도 커지는 일대일함수예요. 치역은 $\\{y \\mid y \\ge k - ${p * p}\\}$이고 이것이 공역과 같아야 하니 $k - ${p * p} = ${num(q)}$, 곧 ${be(`k = ${num(k)}`)}.`,
        });
      },
    },
  ],
};
export default set;
