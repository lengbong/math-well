import type { PracticeSet } from "@/content/types";
import { choice, evalPoly, josa, linear, need, num, numeric, paren, poly, reduce, signed, type Rng } from "@/lib/practice";

/** 다항식(높은 차수부터의 계수)의 도함수 계수 */
const diff = (c: number[]) => c.slice(0, -1).map((a, i) => a * (c.length - 1 - i));
/** 문장 끝: …이에요/예요 */
const E = (s: string) => josa(s, "이에요/예요");
/** (n/d)x^deg 꼴의 항. 계수는 기약분수로 */
function mono(n: number, d: number, deg: number): string {
  const [a, b] = reduce(n, d);
  const v = deg === 0 ? "" : deg === 1 ? "x" : `x^{${deg}}`;
  if (b === 1) return a === 1 && v ? v : a === -1 && v ? `-${v}` : `${a}${v}`;
  return `${a < 0 ? "-" : ""}\\frac{${Math.abs(a)}}{${b}}${v}`;
}
/** 3px² + 2qx + s 꼴(부정적분의 계수가 정수) */
function niceQuadratic(r: Rng) {
  const [p, q, s] = [r.pick([1, 1, 2, -1, 3]), r.int(-4, 4), r.int(-5, 6)];
  need(q !== 0 || s !== 0);
  return { f: [3 * p, 2 * q, s], F: [p, q, s, 0] };
}

const set: PracticeSet = {
  conceptId: "h2-antiderivative",
  templates: [
    {
      id: "power-rule",
      title: "xⁿ의 부정적분",
      level: 1,
      make: (r) => {
        const n = r.int(1, 6);
        const a = r.bool(0.6) ? (n + 1) * r.pick([1, 1, 2, 3, -1, -2]) : r.pick([1, 1, 2, -1]);
        need(a !== n + 1 || n > 1);
        const f = mono(a, 1, n);
        const fIn = a < 0 ? `(${f})` : f;
        const ans = mono(a, n + 1, n + 1);
        return choice(r, {
          prompt: `$\\displaystyle\\int ${fIn}\\,dx$는 무엇일까요?`,
          correct: `$${ans} + C$`,
          wrong: [`$${mono(a, 1, n + 1)} + C$`, `$${mono(a * n, 1, n - 1)} + C$`, `$${mono(a, n, n + 1)} + C$`, `$${mono(a * (n + 1), 1, n + 1)} + C$`, `$${mono(a, n + 1, n)} + C$`],
          hints: ["지수를 하나 올리고, 올린 지수로 나눠요.", "구한 식을 미분해서 원래 식이 나오는지 확인해 보세요."],
          explain: `${a === 1 ? "" : `$\\int x^{${n}}\\,dx = \\frac{1}{${n + 1}}x^{${n + 1}} + C$이니 `}$\\int ${fIn}\\,dx = ${ans} + C$예요. 확인: $(${ans})' = ${f}$.`,
        });
      },
    },
    {
      id: "not-antiderivative",
      title: "부정적분이 아닌 것 찾기",
      level: 1,
      make: (r) => {
        const n = r.pick([1, 1, 2, 3]);
        const k = r.pick([1, 2, 3, -1, -2, 4]);
        const f = mono(k * (n + 1), 1, n);
        const F = mono(k, 1, n + 1);
        const cs = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3);
        const real = r.shuffle([F, `${F} + ${cs[0]}`, `${F} - ${cs[1]}`, `${F} + \\frac{1}{${cs[2] + 1}}`]).slice(0, 3);
        const fakes = [
          { tex: `${mono(k * (n + 1), 1, n + 1)} + ${cs[0]}`, d: mono(k * (n + 1) * (n + 1), 1, n) },
          { tex: `${mono(k, 1, n + 2)} - ${cs[1]}`, d: mono(k * (n + 2), 1, n + 1) },
          { tex: `${mono(2 * k, 1, n + 1)} + ${cs[2]}`, d: mono(2 * k * (n + 1), 1, n) },
        ];
        const fake = r.pick(fakes);
        return choice(r, {
          prompt: `다음 중 $${f}$의 부정적분이 **아닌** 것은 무엇일까요?`,
          correct: `$${fake.tex}$`,
          wrong: real.map((x) => `$${x}$`),
          hints: ["보기를 하나씩 미분해 보세요.", "상수는 미분하면 0이라, 상수만 다른 함수는 모두 부정적분이에요."],
          explain: `$(${F})' = ${f}$이고 상수는 미분하면 0이니, $${F}$에 상수를 더하거나 뺀 것은 모두 $${f}$의 부정적분이에요. 그런데 $(${fake.tex})' = ${fake.d}$라서 이것은 부정적분이 아니에요.`,
        });
      },
    },
    {
      id: "term-by-term",
      title: "항마다 따로 적분하기",
      level: 1,
      make: (r) => {
        const cubic = r.bool(0.35);
        const [p, q, s, u] = [r.pick([1, 2, -1, 3]), r.int(-4, 4), r.int(-5, 6), r.nonzero(-6, 7)];
        need(q !== 0 && s !== 0);
        const f = cubic ? [4 * p, 3 * q, 2 * s, u] : [3 * p, 2 * q, s];
        const F = cubic ? [p, q, s, u] : [p, q, s];
        const ans = F.reduce((x, y) => x + y, 0);
        need(ans !== 0);
        const shape = cubic ? "ax^4 + bx^3 + cx^2 + dx + C" : "ax^3 + bx^2 + cx + C";
        const ask = cubic ? "a + b + c + d" : "a + b + c";
        return numeric({
          prompt: `$\\displaystyle\\int (${poly(f)})\\,dx = ${shape}$일 때, $${ask}$의 값을 구하세요.`,
          answer: ans,
          hints: ["항마다 따로 적분해요. 지수를 하나 올리고, 올린 지수로 나눠요.", "적분상수는 맨 끝에 $C$ 하나로 모아 써요."],
          explain: `$\\int (${poly(f)})\\,dx = ${poly([...F, 0])} + C$예요. 그래서 ${E(`$${ask} = ${F.map((x, i) => (i === 0 ? num(x) : paren(x))).join(" + ")} = ${num(ans)}$`)}.`,
        });
      },
    },
    {
      id: "fix-constant",
      title: "한 점으로 C 정하기",
      level: 2,
      make: (r) => {
        const { f, F } = niceQuadratic(r);
        const x0 = r.int(-2, 2);
        const x1 = r.int(-2, 3);
        need(x0 !== x1);
        const v0 = r.int(-6, 9);
        const C = v0 - evalPoly(F, x0);
        const ans = evalPoly(F, x1) + C;
        need(C !== 0);
        const asSlope = r.bool(0.4);
        return numeric({
          prompt: asSlope
            ? `곡선 $y = F(x)$ 위의 점 $(x, F(x))$에서의 접선의 기울기가 $${poly(f)}$이고, 이 곡선이 ${josa(`점 $(${num(x0)}, ${num(v0)})$`, "을/를")} 지나요. $F(${num(x1)})$의 값을 구하세요.`
            : `함수 $F(x)$가 $F'(x) = ${poly(f)}$, ${josa(`$F(${num(x0)}) = ${num(v0)}$`, "을/를")} 만족할 때, $F(${num(x1)})$의 값을 구하세요.`,
          answer: ans,
          hints: [`$F(x) = \\int (${poly(f)})\\,dx$를 구해요. 적분상수 $C$가 남아요.`, `${josa(`$F(${num(x0)}) = ${num(v0)}$`, "을/를")} 넣어 $C$를 구해요.`],
          explain: `$F(x) = ${poly(F)} + C$예요. $F(${num(x0)}) = ${num(evalPoly(F, x0))} + C = ${num(v0)}$에서 $C = ${num(C)}$이고, ${E(`$F(${num(x1)}) = ${num(evalPoly(F, x1))} ${signed(C)} = ${num(ans)}$`)}.`,
        });
      },
    },
    {
      id: "differentiate-and-integrate",
      title: "미분과 적분의 순서",
      level: 2,
      make: (r) => {
        const deg = r.pick([2, 3]);
        const g = [r.pick([1, 1, 2, -1, 3]), ...Array.from({ length: deg - 1 }, () => r.int(-5, 5)), 0];
        need(g.filter((x) => x !== 0).length >= 2);
        const d = diff(g);
        const intFirst = r.bool();
        if (intFirst) {
          const k = r.nonzero(-6, 6);
          const h = [...g.slice(0, -1), k];
          return choice(r, {
            prompt: `$\\dfrac{d}{dx}\\displaystyle\\int (${poly(h)})\\,dx$는 무엇일까요?`,
            correct: `$${poly(h)}$`,
            wrong: [`$${poly(h)} + C$`, `$${poly(d)}$`, `$${poly(d)} + C$`, `$${poly(g)}$`],
            hints: ["적분한 다음 미분하면 원래 함수로 돌아와요.", "적분상수 $C$는 미분하면 어떻게 될까요?"],
            explain: `부정적분 $\\int (${poly(h)})\\,dx$는 미분하면 ${josa(`$${poly(h)}$`, "이/가")} 되는 함수예요. 그러니 이것을 미분하면 그대로 $${poly(h)}$이고, $C$는 미분하면 사라져서 남지 않아요.`,
          });
        }
        return choice(r, {
          prompt: `$\\displaystyle\\int \\left\\{ \\dfrac{d}{dx}(${poly(g)}) \\right\\} dx$는 무엇일까요?`,
          correct: `$${poly(g)} + C$`,
          wrong: [`$${poly(g)}$`, `$${poly(d)} + C$`, `$${poly(d)}$`, `$${poly(diff(d))} + C$`],
          hints: ["미분한 다음 적분하면 원래 함수에 적분상수가 붙어요.", "미분할 때 사라진 상수가 무엇이었는지는 되돌릴 수 없어요."],
          explain: `$\\dfrac{d}{dx}(${poly(g)}) = ${poly(d)}$이고, 이것을 적분하면 $${poly(g)} + C$예요. 미분한 다음 적분하면 $+ C$가 생겨요.`,
        });
      },
    },
    {
      id: "position-from-velocity",
      title: "속도로 위치 구하기",
      level: 2,
      make: (r) => {
        const quad = r.bool();
        const [p, q, s] = [r.pick([1, 1, 2]), r.int(-4, 4), r.int(-5, 6)];
        need(q !== 0 && s !== 0);
        const v = quad ? [3 * p, 2 * q, s] : [2 * q, s];
        const X = quad ? [p, q, s, 0] : [q, s, 0];
        const x0 = r.nonzero(-5, 8);
        const t1 = r.int(1, 4);
        const ans = evalPoly(X, t1) + x0;
        need(ans !== 0);
        return numeric({
          prompt: `수직선 위를 움직이는 점 P의 시각 $t$에서의 속도가 $v(t) = ${poly(v, "t")}$이고, $t = 0$일 때의 위치가 ${E(`$${num(x0)}$`)}. $t = ${t1}$일 때 점 P의 위치를 구하세요.`,
          answer: ans,
          hints: ["위치는 속도의 부정적분이에요.", "$t = 0$일 때의 위치로 적분상수 $C$를 정해요."],
          explain: `위치는 $x(t) = \\int v(t)\\,dt = ${poly(X, "t")} + C$예요. $x(0) = C = ${num(x0)}$이니 ${E(`$x(${t1}) = ${num(evalPoly(X, t1))} ${signed(x0)} = ${num(ans)}$`)}.`,
        });
      },
    },
    {
      id: "expand-first",
      title: "전개한 다음 적분하기",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-5, 5);
        const b = r.nonzero(-5, 5);
        need((a + b) % 2 === 0 && a !== -3 * b);
        const f = [3, a + 3 * b, a * b];
        const [p, q] = [(a + 3 * b) / 2, a * b];
        const ans = p + q;
        need(ans !== 0);
        return numeric({
          prompt: `$\\displaystyle\\int (${linear([[3, "x"], [a, ""]])})(${linear([[1, "x"], [b, ""]])})\\,dx = x^3 + px^2 + qx + C$일 때, $p + q$의 값을 구하세요.`,
          answer: ans,
          hints: ["곱해진 채로는 적분할 수 없어요. 먼저 전개해요.", `전개하면 ${E(`$${poly(f)}$`)}. 항마다 따로 적분해요.`],
          explain: `전개하면 $(${linear([[3, "x"], [a, ""]])})(${linear([[1, "x"], [b, ""]])}) = ${poly(f)}$이고, 항마다 적분하면 $${poly([1, p, q, 0])} + C$이니 $p = ${num(p)}$, $q = ${num(q)}$이고 ${E(`$p + q = ${num(ans)}$`)}.`,
        });
      },
    },
    {
      id: "two-points",
      title: "두 점을 지나는 곡선",
      level: 3,
      make: (r) => {
        const [q, k, C] = [r.int(-4, 4), r.nonzero(-5, 5), r.nonzero(-5, 6)];
        need(q !== 0);
        const F = [1, q, k, C];
        const x1 = r.pick([-2, -1, 1, 2]);
        const x2 = r.pick([-2, -1, 1, 2, 3]);
        need(x1 !== x2);
        const y1 = evalPoly(F, x1);
        const ans = evalPoly(F, x2);
        need(ans !== 0);
        const known = x1 * x1 * x1 + q * x1 * x1 + C;
        return numeric({
          prompt: `곡선 $y = F(x)$ 위의 점 $(x, F(x))$에서의 접선의 기울기가 $${poly([3, 2 * q, 0])} + k$이고, 이 곡선이 두 점 $(0, ${num(C)})$, ${josa(`$(${num(x1)}, ${num(y1)})$`, "을/를")} 지나요. $F(${num(x2)})$의 값을 구하세요. (단, $k$는 상수)`,
          answer: ans,
          hints: [`$F(x) = ${poly([1, q, 0, 0])} + kx + C$예요.`, `점 $(0, ${num(C)})$에서 $C$를, 다른 한 점에서 $k$를 구해요.`],
          explain: `$F(x) = ${poly([1, q, 0, 0])} + kx + C$예요. $F(0) = C = ${num(C)}$이고, $F(${num(x1)}) = ${num(known)} ${x1 === 1 ? "+ " : x1 === -1 ? "- " : signed(x1)}k = ${num(y1)}$에서 $k = ${num(k)}$이고, ${E(`$F(${num(x2)}) = ${num(ans)}$`)}.`,
        });
      },
    },
    {
      id: "integral-of-derivative",
      title: "미분한 것을 적분한 함수",
      level: 3,
      make: (r) => {
        const g = [r.pick([1, 1, 2, -1]), r.int(-4, 4), r.nonzero(-6, 6), r.int(-5, 5)];
        const g0 = [...g.slice(0, 3), 0];
        const x0 = r.int(-1, 2);
        const x1 = r.int(-2, 3);
        need(x0 !== x1 && x1 !== 0);
        const v0 = r.int(-5, 8);
        const C = v0 - evalPoly(g0, x0);
        const ans = evalPoly(g0, x1) + C;
        need(C !== g[3] && C !== 0 && ans !== 0);
        return numeric({
          prompt: `함수 $f(x)$가 $f(x) = \\displaystyle\\int \\left\\{ \\dfrac{d}{dx}(${poly(g)}) \\right\\} dx$이고 $f(${num(x0)}) = ${num(v0)}$일 때, $f(${num(x1)})$의 값을 구하세요.`,
          answer: ans,
          hints: ["미분한 다음 적분하면 원래 함수에 적분상수가 붙어요. 원래 있던 상수항은 되돌아오지 않아요.", `$f(x) = ${poly(g0)} + C$로 놓고 $f(${num(x0)}) = ${num(v0)}$에서 $C$를 구해요.`],
          explain: `$\\dfrac{d}{dx}(${poly(g)}) = ${poly(diff(g))}$이고, 이것을 적분하면 $f(x) = ${poly(g0)} + C$예요. $f(${num(x0)}) = ${num(evalPoly(g0, x0))} + C = ${num(v0)}$에서 $C = ${num(C)}$이니 ${E(`$f(${num(x1)}) = ${num(evalPoly(g0, x1))} ${signed(C)} = ${num(ans)}$`)}.`,
        });
      },
    },
    {
      id: "recover-integrand",
      title: "부정적분에서 원래 함수 찾기",
      level: 3,
      make: (r) => {
        const [a, b] = [r.nonzero(-4, 4), r.int(-5, 5)];
        const x0 = r.pick([-2, -1, 1, 2]);
        const x1 = r.pick([-3, -2, -1, 1, 2, 3]);
        need(x0 !== x1);
        const f = [3, 2 * a, b];
        const v0 = evalPoly(f, x0);
        const ans = evalPoly(f, x1);
        need(ans !== 0);
        const bx = b === 0 ? "" : b === 1 ? "+ x " : b === -1 ? "- x " : `${signed(b)}x `;
        const rhs = `x^3 + ax^2 ${bx}+ C`;
        const fx = `3x^2 + 2ax${b === 0 ? "" : ` ${signed(b)}`}`;
        return numeric({
          prompt: `함수 $f(x)$가 $\\displaystyle\\int f(x)\\,dx = ${rhs}$이고 $f(${num(x0)}) = ${num(v0)}$일 때, $f(${num(x1)})$의 값을 구하세요. (단, $a$는 상수)`,
          answer: ans,
          hints: ["부정적분을 미분하면 원래 함수 $f(x)$가 나와요.", `$f(x) = ${fx}$에 ${josa(`$x = ${num(x0)}$`, "을/를")} 넣어 $a$를 구해요.`],
          explain: `양변을 미분하면 $f(x) = ${fx}$이고, $f(${num(x0)}) = ${num(3 * x0 * x0 + b)} ${signed(2 * x0)}a = ${num(v0)}$에서 $a = ${num(a)}$이니 $f(x) = ${poly(f)}$이고, ${E(`$f(${num(x1)}) = ${num(ans)}$`)}.`,
        });
      },
    },
  ],
};
export default set;
