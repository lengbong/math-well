import type { PracticeSet } from "@/content/types";
import { choice, frac, gcd, josa, linear, need, num, numeric, paren, reduce, term } from "@/lib/practice";

const pt = (x: number, y: number) => `$(${num(x)}, ${num(y)})$`;
/** v − a를 부호에 맞게: sub("x", -2) → "x + 2" */
const sub = (v: string, a: number) => (a === 0 ? v : a > 0 ? `${v} - ${num(a)}` : `${v} + ${num(-a)}`);
/** m(x − x1) 꼴 */
const times = (m: number, inner: string) => (inner.length === 1 ? term(m, inner) : `${m === 1 ? "" : m === -1 ? "-" : num(m)}(${inner})`);
const pointSlope = (m: number, x1: number, y1: number) => `${sub("y", y1)} = ${times(m, sub("x", x1))}`;
/** 분수 계수 항 */
function fterm(n: number, d: number, v: string): string {
  const [a, b] = reduce(n, d);
  if (b === 1) return term(a, v);
  return `${a < 0 ? "-" : ""}\\frac{${Math.abs(a)}}{${b}}${v}`;
}
function joinTerms(ts: string[]): string {
  const xs = ts.filter((t) => t !== "0");
  if (!xs.length) return "0";
  return xs.map((t, i) => (i === 0 ? t : t.startsWith("-") ? `- ${t.slice(1)}` : `+ ${t}`)).join(" ");
}
/** y = (mn/md)x + (bn/bd) */
const yEq = (mn: number, md: number, bn: number, bd = 1) => `y = ${joinTerms([fterm(mn, md, "x"), fterm(bn, bd, "")])}`;
const general = (a: number, b: number, c: number) => `${linear([[a, "x"], [b, "y"], [c, ""]])} = 0`;
/** ax + by = c를 가장 간단한 정수 계수로(같은 직선은 같은 글자가 된다) */
function std(a: number, b: number, c: number): string {
  const g = gcd(gcd(a, b), c) || 1;
  const s = a < 0 || (a === 0 && b < 0) ? -1 : 1;
  return `${linear([[(s * a) / g, "x"], [(s * b) / g, "y"]])} = ${num((s * c) / g)}`;
}

const set: PracticeSet = {
  conceptId: "h1-line-equation",
  templates: [
    {
      id: "slope-two-points",
      title: "두 점으로 기울기 구하기",
      level: 1,
      make: (r) => {
        const m = r.nonzero(-4, 4);
        const x1 = r.int(-5, 5);
        const y1 = r.int(-5, 5);
        const dx = r.nonzero(-4, 4);
        const x2 = x1 + dx;
        const y2 = y1 + m * dx;
        need(Math.abs(y2) <= 12 && Math.abs(dx) !== 1);
        return numeric({
          prompt: `두 점 ${pt(x1, y1)}, ${josa(pt(x2, y2), "을/를")} 지나는 직선의 기울기를 구하세요.`,
          answer: m,
          hints: ["기울기는 (세로 걸음) ÷ (가로 걸음)이에요.", `가로 걸음은 $${num(x2)} - ${paren(x1)}$, 세로 걸음은 $${num(y2)} - ${paren(y1)}$에서 구해요.`],
          explain: `기울기는 ${josa(`$\\frac{${num(y2)} - ${paren(y1)}}{${num(x2)} - ${paren(x1)}} = \\frac{${num(y2 - y1)}}{${num(x2 - x1)}} = ${num(m)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "point-slope-intercept",
      title: "한 점과 기울기로 y절편 구하기",
      level: 1,
      make: (r) => {
        const m = r.nonzero(-4, 4);
        const x1 = r.nonzero(-4, 4);
        const y1 = r.int(-6, 6);
        const n = y1 - m * x1;
        need(n !== 0);
        return numeric({
          prompt: `점 ${josa(pt(x1, y1), "을/를")} 지나고 기울기가 $${num(m)}$인 직선의 $y$절편을 구하세요.`,
          answer: n,
          hints: [`$${pointSlope(m, x1, y1)}$로 세워요.`, "괄호를 풀고 $y = \\square x + \\square$ 꼴로 정리해요."],
          explain: `$${pointSlope(m, x1, y1)}$에서 $${yEq(m, 1, n)}$이니 $y$절편은 ${josa(`$${num(n)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "point-on-line",
      title: "직선 위의 점 고르기",
      level: 1,
      make: (r) => {
        const m = r.nonzero(-4, 4);
        const n = r.nonzero(-6, 6);
        const x0 = r.nonzero(-4, 4);
        const y0 = m * x0 + n;
        const cands: [number, number][] = [
          [x0, m * x0 - n],
          [y0, x0],
          [-x0, y0],
          [x0, -m * x0 + n],
          [x0 + 1, y0],
          [x0, y0 + 1],
        ];
        const wrong = r.shuffle(cands.filter(([x, y]) => y !== m * x + n)).map(([x, y]) => pt(x, y));
        return choice(r, {
          prompt: `다음 가운데 직선 $${yEq(m, 1, n)}$ 위에 있는 점은 어느 것일까요?`,
          correct: pt(x0, y0),
          wrong,
          hints: ["직선 위의 점은 식에 넣으면 등호가 맞아요.", "보기마다 $x$좌표를 식에 넣어 $y$좌표와 같은지 확인해요."],
          explain: `${josa(`$x = ${num(x0)}$`, "을/를")} 넣으면 $y = ${num(m)} \\times ${paren(x0)} ${n < 0 ? "-" : "+"} ${Math.abs(n)} = ${num(y0)}$이니 점 ${josa(pt(x0, y0), "이/가")} 직선 위에 있어요. 나머지 점은 식에 넣으면 등호가 맞지 않아요.`,
        });
      },
    },
    {
      id: "two-points-equation",
      title: "두 점을 지나는 직선의 방정식",
      level: 2,
      make: (r) => {
        const [p, q] = r.pick<[number, number]>([[1, 1], [2, 1], [3, 1], [-1, 1], [-2, 1], [-3, 1], [1, 2], [-1, 2], [3, 2], [-3, 2], [1, 3], [-1, 3], [2, 3], [-2, 3]]);
        const x1 = q * r.int(-2, 2);
        const n = r.nonzero(-5, 5);
        const y1 = (p * x1) / q + n;
        const x2 = x1 + q * r.nonzero(-2, 2);
        const y2 = (p * x2) / q + n;
        need(x1 !== 0 && x2 !== 0);
        return choice(r, {
          prompt: `두 점 ${pt(x1, y1)}, ${josa(pt(x2, y2), "을/를")} 지나는 직선의 방정식은 무엇일까요?`,
          correct: `$${yEq(p, q, n)}$`,
          wrong: [
            `$${yEq(q, p, p * y1 - q * x1, p)}$`,
            `$${yEq(-p, q, q * y1 + p * x1, q)}$`,
            `$${yEq(p, q, y1)}$`,
            `$${yEq(p, q, -n)}$`,
            `$${yEq(p, q, y2)}$`,
          ],
          hints: ["먼저 두 점 사이의 가로·세로 걸음으로 기울기를 구해요.", "두 점 가운데 하나와 기울기로 $y - y_1 = m(x - x_1)$을 세워요."],
          explain: `기울기는 $\\frac{${num(y2)} - ${paren(y1)}}{${num(x2)} - ${paren(x1)}} = ${frac(p, q)}$이고, 점 ${josa(pt(x1, y1), "을/를")} 지나므로 ${josa(`$${sub("y", y1)} = ${fterm(p, q, "#").replace("#", "")}(${sub("x", x1)})$`, "이에요/예요")}. 정리하면 ${josa(`$${yEq(p, q, n)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "x-intercept",
      title: "두 점을 지나는 직선의 x절편",
      level: 2,
      make: (r) => {
        const p = r.nonzero(-5, 5);
        const m = r.nonzero(-3, 3);
        const [d1, d2] = r.sample([-3, -2, -1, 1, 2, 3], 2);
        const [x1, y1, x2, y2] = [p + d1, m * d1, p + d2, m * d2];
        return numeric({
          prompt: `두 점 ${pt(x1, y1)}, ${josa(pt(x2, y2), "을/를")} 지나는 직선의 $x$절편을 구하세요.`,
          answer: p,
          hints: ["기울기를 구해 직선의 방정식을 먼저 세워요.", "$x$절편은 $y = 0$일 때의 $x$의 값이에요."],
          explain: `기울기는 $\\frac{${num(y2)} - ${paren(y1)}}{${num(x2)} - ${paren(x1)}} = ${num(m)}$이고, 직선의 방정식은 ${josa(`$${yEq(m, 1, -m * p)}$`, "이에요/예요")}. $y = 0$을 넣으면 ${josa(`$x = ${num(p)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "vertical-horizontal",
      title: "세로선과 가로선",
      level: 2,
      make: (r) => {
        const vertical = r.bool();
        const a = r.nonzero(-6, 6);
        const [u, v] = r.sample([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7], 2);
        need(u !== a && v !== a);
        const [p1, p2] = vertical ? [pt(a, u), pt(a, v)] : [pt(u, a), pt(v, a)];
        const [X, Y] = vertical ? ["x", "y"] : ["y", "x"];
        return choice(r, {
          prompt: `두 점 ${p1}, ${josa(p2, "을/를")} 지나는 직선의 방정식은 무엇일까요?`,
          correct: `$${X} = ${num(a)}$`,
          wrong: [`$${Y} = ${num(a)}$`, `$${X} = ${num(u)}$`, `$${Y} = ${num(u)}$`, `$y = ${term(a, "x")}$`],
          hints: ["두 점의 좌표에서 똑같은 것이 무엇인지 찾아요.", vertical ? "$x$좌표가 같은 점들은 세로선 위에 있어요." : "$y$좌표가 같은 점들은 가로선 위에 있어요."],
          explain: vertical
            ? `두 점의 $x$좌표가 모두 $${num(a)}$로 같아요. 그래서 이 직선은 세로선 ${josa(`$x = ${num(a)}$`, "이에요/예요")}. 세로선은 기울기를 정할 수 없어요.`.replace(`$${num(a)}$로 같아요`, `${josa(`$${num(a)}$`, "으로/로")} 같아요`)
            : `두 점의 $y$좌표가 모두 ${josa(`$${num(a)}$`, "으로/로")} 같아요. 그래서 이 직선은 기울기가 0인 가로선 ${josa(`$y = ${num(a)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "general-to-slope-form",
      title: "일반형을 y = mx + n 꼴로",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-5, 5);
        const b = r.pick([-5, -4, -3, -2, 2, 3, 4, 5]);
        const c = r.nonzero(-9, 9);
        need(gcd(gcd(a, b), c) === 1);
        return choice(r, {
          prompt: `직선 $${general(a, b, c)}$을 $y = mx + n$ 꼴로 나타낸 것은 무엇일까요?`,
          correct: `$${yEq(-a, b, -c, b)}$`,
          wrong: [`$${yEq(a, b, c, b)}$`, `$${yEq(a, b, -c, b)}$`, `$${yEq(-a, b, c, b)}$`, `$${yEq(-b, a, -c, a)}$`, `$${yEq(-a, 1, -c)}$`],
          hints: ["$y$가 있는 항만 왼쪽에 남기고 나머지를 오른쪽으로 옮겨요.", "그다음 양변을 $y$의 계수로 나눠요."],
          explain: `$${term(b, "y")} = ${linear([[-a, "x"], [-c, ""]])}$이고, 양변을 ${josa(`$${num(b)}$`, "으로/로")} 나누면 ${josa(`$${yEq(-a, b, -c, b)}$`, "이에요/예요")}. 기울기는 $${frac(-a, b)}$, $y$절편은 $${frac(-c, b)}$인 직선이에요.`,
        });
      },
    },
    {
      id: "intercept-form",
      title: "두 절편으로 직선의 방정식 세우기",
      level: 2,
      make: (r) => {
        const p = r.nonzero(-6, 6);
        const q = r.nonzero(-6, 6);
        need(Math.abs(p) !== Math.abs(q) && Math.abs(p) !== 1 && Math.abs(q) !== 1);
        return choice(r, {
          prompt: `$x$절편이 $${num(p)}$, $y$절편이 $${num(q)}$인 직선의 방정식은 무엇일까요?`,
          correct: `$${std(q, p, p * q)}$`,
          wrong: [`$${std(p, q, p * q)}$`, `$${std(q, -p, p * q)}$`, `$${std(q, p, -p * q)}$`, `$${std(p, q, 1)}$`, `$${std(q, p, 1)}$`],
          hints: ["$x$절편이 $p$, $y$절편이 $q$인 직선은 $\\frac{x}{p} + \\frac{y}{q} = 1$이에요.", "분모를 없애도록 양변에 같은 수를 곱해요."],
          explain: `두 절편을 알면 $\\frac{x}{${num(p)}} + \\frac{y}{${num(q)}} = 1$로 쓸 수 있어요. 분모를 없애고 정리하면 ${josa(`$${std(q, p, p * q)}$`, "이에요/예요")}. 두 점 ${pt(p, 0)}, ${josa(pt(0, q), "을/를")} 넣으면 등호가 맞아요.`,
        });
      },
    },
    {
      id: "collinear",
      title: "한 직선 위의 세 점",
      level: 3,
      make: (r) => {
        const m = r.nonzero(-3, 3);
        const x1 = r.int(-4, 4);
        const y1 = r.int(-5, 5);
        const x2 = x1 + r.nonzero(-3, 3);
        const y2 = y1 + m * (x2 - x1);
        const k = r.nonzero(-6, 6);
        const yc = y1 + m * (k - x1);
        const n = y1 - m * x1;
        need(k !== x1 && k !== x2 && Math.abs(yc) <= 15 && Math.abs(y2) <= 12);
        return numeric({
          prompt: `세 점 A${pt(x1, y1)}, B${pt(x2, y2)}, C$(k, ${num(yc)})$가 한 직선 위에 있을 때, $k$의 값을 구하세요.`.replace(`C$(k, ${num(yc)})$가`, josa(`C$(k, ${num(yc)})$`, "이/가")),
          answer: k,
          hints: ["먼저 두 점 A, B를 지나는 직선의 방정식을 구해요.", "점 C의 좌표를 그 식에 넣어요."],
          explain: `직선 AB의 기울기는 $\\frac{${num(y2)} - ${paren(y1)}}{${num(x2)} - ${paren(x1)}} = ${num(m)}$이고, 방정식은 ${josa(`$${yEq(m, 1, n)}$`, "이에요/예요")}. 점 C를 넣으면 $${num(yc)} = ${linear([[m, "k"], [n, ""]])}$이니 ${josa(`$k = ${num(k)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "axes-triangle",
      title: "직선과 두 축이 만드는 삼각형",
      level: 3,
      make: (r) => {
        const p = r.nonzero(-8, 8);
        const q = r.nonzero(-8, 8);
        need((p * q) % 2 === 0 && Math.abs(p) !== 1 && Math.abs(q) !== 1);
        const g = gcd(gcd(q, p), p * q);
        const s = q < 0 ? -1 : 1;
        const area = Math.abs(p * q) / 2;
        return numeric({
          prompt: `직선 $${general((s * q) / g, (s * p) / g, (-s * p * q) / g)}$과 $x$축, $y$축으로 둘러싸인 삼각형의 넓이를 구하세요.`,
          answer: area,
          hints: ["$y = 0$을 넣어 $x$절편을, $x = 0$을 넣어 $y$절편을 구해요.", "원점과 두 절편이 직각삼각형을 만들어요."],
          explain: `$y = 0$을 넣으면 $x = ${num(p)}$, $x = 0$을 넣으면 $y = ${num(q)}$이니 $x$절편은 $${num(p)}$, $y$절편은 $${num(q)}$예요. 밑변 ${Math.abs(p)}, 높이 ${Math.abs(q)}인 직각삼각형이므로 넓이는 ${josa(`$\\frac{1}{2} \\times ${Math.abs(p)} \\times ${Math.abs(q)} = ${area}$`, "이에요/예요")}.`.replace(`$y$절편은 $${num(q)}$예요`, `$y$절편은 ${josa(`$${num(q)}$`, "이에요/예요")}`),
        });
      },
    },
  ],
};
export default set;
