import type { PracticeSet } from "@/content/types";
import { choice, gcd, josa, linear, need, num, numeric, paren, signed, term } from "@/lib/practice";

const lin = (a: number, b: number) => linear([[a, "x"], [b, ""]]);
const E = (s: string) => josa(s, "이에요/예요");
const pt = (x: number, y: number) => `(${num(x)}, ${num(y)})`;
const ptJ = (x: number, y: number) => josa(`$${pt(x, y)}$`, "을/를");
/** ax + by + c = 0 */
const eq0 = (a: number, b: number, c: number) => `${linear([[a, "x"], [b, "y"], [c, ""]])} = 0`;

const set: PracticeSet = {
  conceptId: "m2-linear-function-equation",
  templates: [
    {
      id: "solution-y",
      title: "일차방정식의 해 구하기",
      level: 1,
      make: (r) => {
        const a = r.nonzero(-5, 5);
        const b = r.pick([1, -1, 2, -2, 3]);
        const k = r.nonzero(-5, 6);
        const y0 = r.nonzero(-6, 6);
        const c = a * k + b * y0;
        need(c !== 0);
        return numeric({
          prompt: `일차방정식 $${linear([[a, "x"], [b, "y"]])} = ${num(c)}$의 해 가운데 $x = ${num(k)}$인 것의 $y$의 값은 얼마일까요?`,
          answer: y0,
          hints: [`식의 $x$ 자리에 ${josa(num(k), "을/를")} 넣고 $y$에 대한 방정식을 풀어요.`],
          explain: `${josa(`$x = ${num(k)}$`, "을/를")} 넣으면 $${num(a * k)} ${b > 0 ? "+" : "-"} ${term(Math.abs(b), "y")} = ${num(c)}$에서 $${term(b, "y")} = ${num(c - a * k)}$, ${E(`$y = ${num(y0)}$`)}. 점 $${pt(k, y0)}$도 이 방정식의 그래프 위에 있어요.`,
        });
      },
    },
    {
      id: "point-on-graph",
      title: "그래프 위의 점 고르기",
      level: 1,
      make: (r) => {
        const a = r.nonzero(-4, 4);
        const b = r.nonzero(-3, 3);
        const p = r.nonzero(-4, 5);
        const q = r.nonzero(-5, 5);
        const c = -(a * p + b * q);
        need(c !== 0 && p !== q);
        const val = (x: number, y: number) => a * x + b * y + c;
        const wrong = ([[q, p], [p, -q], [-p, q], [p + 1, q], [p, q + 1]] as [number, number][]).filter(([x, y]) => val(x, y) !== 0);
        need(wrong.length >= 3);
        const shown = wrong.slice(0, 3);
        return choice(r, {
          prompt: `다음 중 일차방정식 $${eq0(a, b, c)}$의 그래프 위에 있는 점은 무엇일까요?`,
          correct: `$${pt(p, q)}$`,
          wrong: shown.map(([x, y]) => `$${pt(x, y)}$`),
          hints: ["그래프 위의 점은 방정식의 해예요. 좌표를 식에 넣어 0이 되는지 확인해요."],
          explain: `$${pt(p, q)}$의 좌표를 넣으면 $${paren(a)} \\times ${paren(p)} + ${paren(b)} \\times ${paren(q)} ${signed(c)} = 0$으로 참이에요. 다른 점들은 좌표를 넣으면 0이 되지 않아요. 예를 들어 ${ptJ(shown[0][0], shown[0][1])} 넣으면 좌변의 값이 ${E(`$${num(val(shown[0][0], shown[0][1]))}$`)}.`,
        });
      },
    },
    {
      id: "axis-parallel",
      title: "축에 평행한 직선의 방정식",
      level: 1,
      make: (r) => {
        const p = r.nonzero(-7, 7);
        const q = r.nonzero(-7, 7);
        need(p !== q);
        const xAxis = r.bool();
        return choice(r, {
          prompt: `점 ${ptJ(p, q)} 지나고 $${xAxis ? "x" : "y"}$축에 평행한 직선의 방정식은 무엇일까요?`,
          correct: xAxis ? `$y = ${num(q)}$` : `$x = ${num(p)}$`,
          wrong: [`$x = ${num(p)}$`, `$y = ${num(q)}$`, `$x = ${num(q)}$`, `$y = ${num(p)}$`],
          hints: [xAxis ? "$x$축에 평행한 직선 위의 점은 $y$좌표가 모두 같아요." : "$y$축에 평행한 직선 위의 점은 $x$좌표가 모두 같아요."],
          explain: xAxis
            ? `$x$축에 평행한 직선 위의 점은 $y$좌표가 모두 같아요. 점 ${ptJ(p, q)} 지나니 $y$좌표가 늘 $${num(q)}$인 ${E(`$y = ${num(q)}$`)}.`
            : `$y$축에 평행한 직선 위의 점은 $x$좌표가 모두 같아요. 점 ${ptJ(p, q)} 지나니 $x$좌표가 늘 $${num(p)}$인 ${E(`$x = ${num(p)}$`)}.`,
        });
      },
    },
    {
      id: "slope-from-eq",
      title: "방정식에서 기울기와 y절편 읽기",
      level: 2,
      make: (r) => {
        const b = r.pick([1, -1, 2, -2, 3, -3]);
        const m = r.nonzero(-5, 5);
        const n = r.nonzero(-6, 6);
        const askSlope = r.bool(0.6);
        need(m !== n);
        const [a, c] = [-m * b, -n * b];
        return numeric({
          prompt: `일차방정식 $${eq0(a, b, c)}$의 그래프의 ${askSlope ? "기울기는" : "$y$절편은"} 얼마일까요?`,
          answer: askSlope ? m : n,
          hints: ["방정식을 $y$에 대하여 풀어 $y = ax + b$ 꼴로 고쳐요."],
          explain: `$y$에 대하여 풀면 $${term(-b, "y")} = ${lin(a, c)}$에서 ${E(`$y = ${lin(m, n)}$`)}. 기울기는 $${num(m)}$, $y$절편은 ${E(`$${num(n)}$`)}.`,
        });
      },
    },
    {
      id: "intercepts-pair",
      title: "방정식에서 두 절편 구하기",
      level: 2,
      make: (r) => {
        const X = r.nonzero(-8, 8);
        const Y = r.nonzero(-8, 8);
        need(Math.abs(X) % Math.abs(Y) !== 0 && Math.abs(Y) % Math.abs(X) !== 0);
        const g = gcd(X, Y);
        const [a, b, c] = [Y / g, X / g, (-X * Y) / g];
        const pair = (x: number, y: number) => `$x$절편 $${num(x)}$, $y$절편 $${num(y)}$`;
        return choice(r, {
          prompt: `일차방정식 $${eq0(a, b, c)}$의 그래프의 $x$절편과 $y$절편을 바르게 짝 지은 것은 무엇일까요?`,
          correct: pair(X, Y),
          wrong: [pair(Y, X), pair(-X, -Y), pair(X, -Y), pair(-X, Y)],
          hints: ["$y = 0$을 넣으면 $x$절편이, $x = 0$을 넣으면 $y$절편이 나와요."],
          explain: `$y = 0$을 넣으면 $${term(a, "x")} = ${num(-c)}$, ${josa(`$x = ${num(X)}$`, "이/가")} 나오므로 $x$절편은 ${E(`$${num(X)}$`)}. $x = 0$을 넣으면 $${term(b, "y")} = ${num(-c)}$, ${josa(`$y = ${num(Y)}$`, "이/가")} 나오므로 $y$절편은 ${E(`$${num(Y)}$`)}.`,
        });
      },
    },
    {
      id: "two-points-axis",
      title: "두 점을 지나는 축에 평행한 직선",
      level: 2,
      make: (r) => {
        const p = r.nonzero(-7, 7);
        const q1 = r.int(-6, 6);
        const q2 = r.int(-6, 6);
        need(q1 !== q2 && q1 !== p && q2 !== p && Math.abs(p) !== 1);
        const vertical = r.bool();
        const [A, B] = vertical ? [pt(p, q1), pt(p, q2)] : [pt(q1, p), pt(q2, p)];
        const v = vertical ? "x" : "y";
        const o = vertical ? "y" : "x";
        return choice(r, {
          prompt: `두 점 $${A}$, ${josa(`$${B}$`, "을/를")} 지나는 직선의 방정식은 무엇일까요?`,
          correct: `$${v} = ${num(p)}$`,
          wrong: [`$${o} = ${num(p)}$`, `$y = ${term(p, "x")}$`, `$x + y = ${num(p)}$`, `$${v} = ${num(-p)}$`],
          hints: ["두 점의 좌표에서 똑같은 것을 찾아요."],
          explain: `두 점의 $${v}$좌표가 모두 ${E(`$${num(p)}$`)}. $${v}$좌표가 늘 $${num(p)}$인 점들의 모임은 $${v} = ${num(p)}$이고, $${o}$축에 평행한 직선이에요.`,
        });
      },
    },
    {
      id: "find-coef-point",
      title: "지나는 점으로 계수 찾기",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-5, 5);
        const b = r.nonzero(-4, 4);
        const p = r.nonzero(-4, 4);
        const q = r.nonzero(-5, 5);
        const c = -(a * p + b * q);
        need(c !== 0 && Math.abs(p) !== 1 && Math.abs(c) <= 20);
        const rest = b * q + c;
        return numeric({
          prompt: `일차방정식 $ax ${b > 0 ? "+" : "-"} ${term(Math.abs(b), "y")} ${signed(c)} = 0$의 그래프가 점 ${ptJ(p, q)} 지날 때, $a$의 값은 얼마일까요?`,
          answer: a,
          hints: ["그래프가 지나는 점의 좌표를 넣으면 식이 참이 돼요.", `$x = ${num(p)}$, ${josa(`$y = ${num(q)}$`, "을/를")} 넣어요.`],
          explain: `$x = ${num(p)}$, ${josa(`$y = ${num(q)}$`, "을/를")} 넣으면 $${linear([[p, "a"], [b * q, ""], [c, ""]])} = 0$, 곧 $${linear([[p, "a"], [rest, ""]])} = 0$에서 ${E(`$a = ${num(a)}$`)}.`,
        });
      },
    },
    {
      id: "coef-then-intercept",
      title: "숨은 계수를 찾아 x절편 구하기",
      level: 3,
      make: (r) => {
        const a = r.pick([2, 3, 4, -2, -3]);
        const X = r.nonzero(-6, 6);
        const b = r.nonzero(-4, 4);
        const q = r.nonzero(-6, 6);
        need((b * q) % a === 0);
        const c = -a * X;
        const p = X - (b * q) / a;
        need(p !== 0 && Math.abs(p) !== 1 && Math.abs(p) <= 8);
        return numeric({
          prompt: `일차방정식 $ax ${b > 0 ? "+" : "-"} ${term(Math.abs(b), "y")} ${signed(c)} = 0$의 그래프가 점 ${ptJ(p, q)} 지나요. 이 그래프의 $x$절편은 얼마일까요?`,
          answer: X,
          hints: ["먼저 지나는 점의 좌표를 넣어 $a$를 구해요.", "그다음 $y = 0$을 넣어 $x$절편을 구해요."],
          explain: `점 $${pt(p, q)}$의 좌표를 넣으면 $${linear([[p, "a"], [b * q + c, ""]])} = 0$에서 ${E(`$a = ${num(a)}$`)}. $${eq0(a, b, c)}$에 $y = 0$을 넣으면 $${term(a, "x")} = ${num(-c)}$, ${josa(`$x = ${num(X)}$`, "이/가")} 나오므로 $x$절편은 ${E(`$${num(X)}$`)}.`,
        });
      },
    },
    {
      id: "same-line",
      title: "방정식과 일차함수가 같은 직선일 때",
      level: 3,
      make: (r) => {
        const B = r.pick([2, 3, -2, -3, -1]);
        const m = r.nonzero(-4, 4);
        const n = r.nonzero(-5, 5);
        const [a, b] = [-m * B, -n * B];
        need(a + b !== 0);
        const by = `${B > 0 ? "+" : "-"} ${term(Math.abs(B), "y")}`;
        return numeric({
          prompt: `일차방정식 $ax ${by} + b = 0$의 그래프가 일차함수 $y = ${lin(m, n)}$의 그래프와 같을 때, $a + b$의 값은 얼마일까요?`,
          answer: a + b,
          hints: ["일차함수의 식을 한쪽으로 모아 (식) $= 0$ 꼴로 고쳐요.", `$y$의 계수가 ${josa(`$${num(B)}$`, "이/가")} 되도록 양변에 알맞은 수를 곱해요.`],
          explain: `$y = ${lin(m, n)}$의 모든 항을 한쪽으로 모으면 ${E(`$${eq0(-m, 1, -n)}$`)}. 양변에 ${josa(`$${num(B)}$`, "을/를")} 곱하면 $${eq0(a, B, b)}$이에요. 그래서 $a = ${num(a)}$, $b = ${num(b)}$이고 ${E(`$a + b = ${num(a + b)}$`)}.`,
        });
      },
    },
  ],
};
export default set;
