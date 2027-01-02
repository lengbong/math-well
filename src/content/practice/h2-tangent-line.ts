import type { PracticeSet } from "@/content/types";
import { choice, evalPoly, josa, linear, need, num, numeric, paren, poly, signed, term, type Rng } from "@/lib/practice";

/** 다항식(높은 차수부터의 계수)의 도함수 계수 */
const diff = (c: number[]) => c.slice(0, -1).map((a, i) => a * (c.length - 1 - i));
const pt = (x: number, y: number) => `(${num(x)}, ${num(y)})`;
/** 인수 (x − a). a가 0이면 x */
const fac = (a: number, v = "x") => (a === 0 ? v : `(${v} ${signed(-a)})`);
/** y − b (b가 0이면 y) */
const yOff = (b: number) => (b === 0 ? "y" : `y ${signed(-b)}`);
/** y = mx + n 꼴 */
const line = (m: number, n: number) => `y = ${linear([[m, "x"], [n, ""]])}`;
/** 이차 또는 삼차 다항식의 계수(항이 둘 이상) */
function curve(r: Rng): number[] {
  const c = r.bool() ? [r.nonzero(-3, 3), r.int(-5, 5), r.int(-5, 5)] : [r.pick([1, 1, -1, 2]), r.int(-3, 3), r.int(-4, 4), r.int(-5, 5)];
  need(c.filter((x) => x !== 0).length >= 2);
  return c;
}

const set: PracticeSet = {
  conceptId: "h2-tangent-line",
  templates: [
    {
      id: "slope-at-point",
      title: "접선의 기울기",
      level: 1,
      make: (r) => {
        const c = curve(r);
        const d = diff(c);
        const a = r.nonzero(-3, 3);
        const m = evalPoly(d, a);
        need(m !== 0);
        return numeric({
          prompt: `곡선 $y = ${poly(c)}$ 위의 점 $${pt(a, evalPoly(c, a))}$에서의 접선의 기울기를 구하세요.`,
          answer: m,
          hints: ["접선의 기울기는 그 점에서의 미분계수예요.", `$y' = ${poly(d)}$에 접점의 $x$좌표를 넣어요.`],
          explain: `$y' = ${poly(d)}$에 ${josa(`$x = ${num(a)}$`, "을/를")} 넣으면 접선의 기울기는 ${josa(`$${num(m)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "average-rate",
      title: "두 점을 잇는 직선의 기울기(평균변화율)",
      level: 1,
      make: (r) => {
        const c = curve(r);
        const a = r.int(-3, 2);
        const b = a + r.int(1, 4);
        const [fa, fb] = [evalPoly(c, a), evalPoly(c, b)];
        const ans = (fb - fa) / (b - a);
        need(ans !== 0);
        return numeric({
          prompt: `함수 $f(x) = ${poly(c)}$에서 $x$의 값이 $${num(a)}$에서 $${num(b)}$까지 변할 때의 평균변화율을 구하세요.`,
          answer: ans,
          hints: [`평균변화율은 $\\dfrac{f(${num(b)}) - f(${num(a)})}{${num(b)} - ${paren(a)}}$예요.`, "곡선 위의 두 점을 잇는 직선의 기울기와 같아요."],
          explain: `$f(${num(a)}) = ${num(fa)}$, $f(${num(b)}) = ${num(fb)}$이니 평균변화율은 ${josa(`$\\dfrac{${num(fb)} - ${paren(fa)}}{${num(b)} - ${paren(a)}} = ${num(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "tangent-equation",
      title: "접선의 방정식 고르기",
      level: 1,
      make: (r) => {
        const c = r.bool(0.7) ? [r.nonzero(-2, 3), r.int(-4, 4), r.int(-4, 4)] : [1, 0, r.int(-4, 4), r.int(-4, 4)];
        const d = diff(c);
        const a = r.nonzero(-2, 3);
        const fa = evalPoly(c, a);
        const m = evalPoly(d, a);
        need(m !== 0 && m !== -1);
        const n = fa - m * a;
        return choice(r, {
          prompt: `곡선 $y = ${poly(c)}$ 위의 점 $${pt(a, fa)}$에서의 접선의 방정식은?`,
          correct: `$${line(m, n)}$`,
          wrong: [`$${line(m, fa)}$`, `$${line(m, fa + m * a)}$`, `$${line(m + 1, fa - (m + 1) * a)}$`, `$${line(-m, fa + m * a)}$`, `$${line(m, -n)}$`, `$${line(m, n + 1)}$`],
          hints: [`기울기는 $f'(${num(a)})$, 지나는 점은 $${pt(a, fa)}$예요.`, "$y - f(a) = f'(a)(x - a)$에 넣고 정리해요."],
          explain: `$y' = ${poly(d)}$이니 기울기는 ${josa(`$${num(m)}$`, "이에요/예요")}. ${josa(`점 $${pt(a, fa)}$`, "을/를")} 지나므로 $${yOff(fa)} = ${term(m, fac(a))}$, 정리하면 ${josa(`$${line(m, n)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "slope-given",
      title: "기울기가 주어진 접선",
      level: 2,
      make: (r) => {
        const p = r.pick([1, 1, 2, -1, -2, 3]);
        const q = r.int(-6, 6);
        const k = r.int(-5, 6);
        const x0 = r.nonzero(-3, 3);
        const c = [p, q, k];
        const m = 2 * p * x0 + q;
        const y0 = evalPoly(c, x0);
        const n = y0 - m * x0;
        need(m !== 0 && n !== 0);
        return numeric({
          prompt: `곡선 $y = ${poly(c)}$에 접하고 기울기가 $${num(m)}$인 직선의 $y$절편을 구하세요.`,
          answer: n,
          hints: [`$y' = ${poly([2 * p, q])}$의 값이 ${josa(`$${num(m)}$`, "이/가")} 되는 $x$가 접점의 $x$좌표예요.`, "접점의 $y$좌표를 구해 접선의 방정식을 세워요."],
          explain: `$${poly([2 * p, q])} = ${num(m)}$에서 $x = ${num(x0)}$이고, 이때 $y = ${num(y0)}$이니 접선은 $${yOff(y0)} = ${term(m, fac(x0))}$, 즉 $${line(m, n)}$이니 $y$절편은 ${josa(`$${num(n)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "rolle",
      title: "롤의 정리를 만족시키는 c",
      level: 2,
      make: (r) => {
        const k = r.int(-5, 5);
        if (r.bool()) {
          // f(x) = p(x − a)(x − b) + k
          const p = r.pick([1, 1, 2, -1, -2, 3]);
          const a = r.int(-4, 3);
          const b = a + r.pick([2, 4, 6]);
          const c = [p, -p * (a + b), p * a * b + k];
          const ans = (a + b) / 2;
          need(ans !== 0);
          return numeric({
            prompt: `함수 $f(x) = ${poly(c)}$에 대해 닫힌구간 $[${num(a)}, ${num(b)}]$에서 롤의 정리를 만족시키는 $c$의 값을 구하세요.`,
            answer: ans,
            hints: [`$f(${num(a)})$, $f(${num(b)})$의 값이 같은지 먼저 확인해요.`, `$f'(c) = 0$인 $c$를 ${josa(`$${num(a)}$`, "과/와")} $${num(b)}$ 사이에서 찾아요.`],
            explain: `$f(${num(a)}) = f(${num(b)}) = ${num(k)}$, 곧 양 끝의 함숫값이 같아요. $f'(x) = ${poly(diff(c))}$이니 $f'(c) = 0$에서 $c = ${num(ans)}$이고, 이 값은 ${josa(`$${num(a)}$`, "과/와")} $${num(b)}$ 사이에 있어요.`,
          });
        }
        // f(x) = (x − a)²(x − b) + k, f'(x) = (x − a)(3x − a − 2b)
        const a = r.int(-3, 3);
        const b = a + r.pick([-3, 3, 3, 6]);
        const c = [1, -(b + 2 * a), a * a + 2 * a * b, -a * a * b + k];
        const ans = (a + 2 * b) / 3;
        const [lo, hi] = [Math.min(a, b), Math.max(a, b)];
        need(ans !== 0 && a !== 0);
        return numeric({
          prompt: `함수 $f(x) = ${poly(c)}$에 대해 닫힌구간 $[${num(lo)}, ${num(hi)}]$에서 롤의 정리를 만족시키는 $c$의 값을 구하세요.`,
          answer: ans,
          hints: [`$f(${num(lo)})$, $f(${num(hi)})$의 값이 같은지 먼저 확인해요.`, `$f'(c) = 0$인 $c$ 가운데 ${josa(`$${num(lo)}$`, "과/와")} $${num(hi)}$ 사이에 있는 것을 골라요. 끝점은 빼요.`],
          explain: `$f(${num(lo)}) = f(${num(hi)}) = ${num(k)}$, 곧 양 끝의 함숫값이 같아요. $f'(x) = ${poly(diff(c))} = ${fac(a)}(${linear([[3, "x"], [-(a + 2 * b), ""]])})$이니 $f'(x) = 0$인 $x$는 $${num(a)}$ 또는 $${num(ans)}$일 때예요. $x = ${num(a)}$일 때는 구간의 끝이므로 ${josa(`$c = ${num(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "mean-value",
      title: "평균값 정리를 만족시키는 c",
      level: 2,
      make: (r) => {
        if (r.bool()) {
          const p = r.pick([1, 1, 2, -1, -2, 3]);
          const q = r.int(-5, 5);
          const k = r.int(-4, 4);
          const a = r.int(-4, 3);
          const b = a + r.pick([2, 4, 6]);
          const c = [p, q, k];
          const ans = (a + b) / 2;
          const rate = p * (a + b) + q;
          need(ans !== 0 && rate !== 0);
          return numeric({
            prompt: `함수 $f(x) = ${poly(c)}$에 대해 닫힌구간 $[${num(a)}, ${num(b)}]$에서 평균값 정리를 만족시키는 $c$의 값을 구하세요.`,
            answer: ans,
            hints: [`평균변화율 $\\dfrac{f(${num(b)}) - f(${num(a)})}{${num(b)} - ${paren(a)}}$를 먼저 구해요.`, `$f'(c) = ${poly([2 * p, q], "c")}$의 값이 그 평균변화율과 같아지는 $c$를 찾아요.`],
            explain: `평균변화율은 $\\dfrac{${num(evalPoly(c, b))} - ${paren(evalPoly(c, a))}}{${num(b)} - ${paren(a)}} = ${num(rate)}$이고, $f'(c) = ${poly([2 * p, q], "c")} = ${num(rate)}$에서 $c = ${num(ans)}$이고, 이 값은 ${josa(`$${num(a)}$`, "과/와")} $${num(b)}$ 사이에 있어요.`,
          });
        }
        // f(x) = x³ + px + q: 3c² = a² + ab + b²
        const [a, b, ans] = r.pick([
          [-1, 2, 1],
          [-2, 1, -1],
          [-2, 4, 2],
          [-4, 2, -2],
          [-3, 6, 3],
          [-6, 3, -3],
        ]);
        const p = r.int(-6, 6);
        const q = r.int(-5, 5);
        const c = [1, 0, p, q];
        const rate = a * a + a * b + b * b + p;
        return numeric({
          prompt: `함수 $f(x) = ${poly(c)}$에 대해 닫힌구간 $[${num(a)}, ${num(b)}]$에서 평균값 정리를 만족시키는 $c$의 값을 구하세요.`,
          answer: ans,
          hints: [`평균변화율 $\\dfrac{f(${num(b)}) - f(${num(a)})}{${num(b)} - ${paren(a)}}$를 먼저 구해요.`, `$f'(c) = ${poly([3, 0, p], "c")}$의 값이 그 평균변화율과 같아지는 $c$ 가운데 구간 안에 있는 것을 골라요.`],
          explain: `평균변화율은 $\\dfrac{${num(evalPoly(c, b))} - ${paren(evalPoly(c, a))}}{${num(b)} - ${paren(a)}} = ${num(rate)}$이고, $f'(c) = ${poly([3, 0, p], "c")} = ${num(rate)}$에서 $c^2 = ${ans * ans}$, $c = \\pm ${Math.abs(ans)}$인데, ${josa(`$${num(a)}$`, "과/와")} $${num(b)}$ 사이에 있는 것은 ${josa(`$c = ${num(ans)}$`, "이에요/예요")}. ($c = ${num(-ans)}$일 때는 구간의 끝이에요.)`,
        });
      },
    },
    {
      id: "meets-again",
      title: "접선이 곡선과 다시 만나는 점",
      level: 3,
      make: (r) => {
        const c = [1, r.int(-3, 3), r.int(-4, 4), r.int(-4, 4)];
        const a = r.nonzero(-2, 2);
        const s = -c[1] - 2 * a;
        need(s !== a && s !== 0);
        const m = evalPoly(diff(c), a);
        const fa = evalPoly(c, a);
        const n = fa - m * a;
        const rest = [1, c[1], c[2] - m, c[3] - n];
        return numeric({
          prompt: `곡선 $y = ${poly(c)}$ 위의 점 $${pt(a, fa)}$에서의 접선이 이 곡선과 다시 만나는 점의 $x$좌표를 구하세요.`,
          answer: s,
          hints: ["먼저 접선의 방정식을 구하고, 곡선의 식과 같다고 놓아요.", `접점의 $x$좌표는 그 방정식의 중근이에요. $${fac(a)}^2$으로 묶어 보세요.`],
          explain: `기울기는 $f'(${num(a)}) = ${num(m)}$이니 접선은 ${josa(`$${line(m, n)}$`, "이에요/예요")}. 곡선의 식과 같다고 놓고 정리하면 $${poly(rest)} = 0$, 즉 $${fac(a)}^2${fac(s)} = 0$이에요. 접점이 아닌 교점의 $x$좌표는 ${josa(`$${num(s)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "outside-point",
      title: "곡선 밖의 점에서 그은 접선",
      level: 3,
      make: (r) => {
        const k = r.int(-3, 4);
        const t1 = r.int(-4, 3);
        const t2 = t1 + r.pick([2, 4, 6]);
        const p = (t1 + t2) / 2;
        const q = t1 * t2 + k;
        const big = r.bool();
        const ans = 2 * (big ? t2 : t1);
        need(ans !== 0);
        const c = [1, 0, k];
        const ySide = k === 0 ? "t^2" : `t^2 ${signed(k)}`;
        return numeric({
          prompt: `점 $${pt(p, q)}$에서 곡선 $y = ${poly(c)}$에 그은 두 접선 중 기울기가 더 ${big ? "큰" : "작은"} 것의 기울기를 구하세요.`,
          answer: ans,
          hints: [`주어진 점은 곡선 위에 있지 않아요. 접점의 $x$좌표를 $t$로 두면 접점은 $(t, ${ySide})$예요.`, `접선 $y - (${ySide}) = 2t(x - t)$가 ${josa(`점 $${pt(p, q)}$`, "을/를")} 지난다는 식을 세워 $t$를 구해요.`],
          explain: `접점의 $x$좌표를 $t$로 두면 접점은 $(t, ${ySide})$이고, 접선은 $y - (${ySide}) = 2t(x - t)$예요. ${josa(`점 $${pt(p, q)}$`, "을/를")} 넣어 정리하면 $${poly([1, -2 * p, t1 * t2], "t")} = 0$이니 $t = ${num(t1)}$ 또는 ${josa(`$t = ${num(t2)}$`, "이에요/예요")}. 기울기 $2t$는 $${num(2 * t1)}$ 또는 $${num(2 * t2)}$이고, 더 ${big ? "큰" : "작은"} 것은 ${josa(`$${num(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "mean-value-bound",
      title: "평균값 정리로 함숫값 어림하기",
      level: 3,
      make: (r) => {
        const a = r.int(-2, 3);
        const w = r.int(2, 5);
        const b = a + w;
        const fa = r.int(-5, 8);
        const m = r.nonzero(-3, 5);
        const upper = r.bool();
        const ans = fa + m * w;
        const sign = upper ? "\\le" : "\\ge";
        return numeric({
          prompt: `다항함수 $f(x)$가 $f(${num(a)}) = ${num(fa)}$이고, 모든 실수 $x$에 대해 ${josa(`$f'(x) ${sign} ${num(m)}$`, "을/를")} 만족시켜요. $f(${num(b)})$의 값이 될 수 있는 가장 ${upper ? "큰" : "작은"} 수를 구하세요.`,
          answer: ans,
          hints: [`평균값 정리로 $\\dfrac{f(${num(b)}) - f(${num(a)})}{${num(b)} - ${paren(a)}} = f'(c)$인 $c$가 있어요.`, `${josa(`$f'(c) ${sign} ${num(m)}$`, "을/를")} 이용해 $f(${num(b)}) ${signed(-fa)}$의 범위를 구해요.`],
          explain: `평균값 정리에 따라 $f(${num(b)}) - f(${num(a)}) = ${w}f'(c)$인 $c$가 ${josa(`$${num(a)}$`, "과/와")} $${num(b)}$ 사이에 있어요. $f'(c) ${sign} ${num(m)}$이니 $f(${num(b)}) ${sign} ${num(fa)} + ${w} \\times ${paren(m)} = ${num(ans)}$. 기울기가 늘 $${num(m)}$인 일차함수라면 딱 이 값이 되니, 가장 ${upper ? "큰" : "작은"} 값은 ${josa(`$${num(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
