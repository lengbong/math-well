import type { PracticeSet } from "@/content/types";
import { choice, evalPoly, josa, need, num, numeric, paren, poly, signed } from "@/lib/practice";

/** 다항식(높은 차수부터의 계수)의 도함수 계수 */
const diff = (c: number[]) => c.slice(0, -1).map((a, i) => a * (c.length - 1 - i));
/** 문장 끝: …이에요/예요 */
const E = (s: string) => josa(s, "이에요/예요");
/** 정적분 기호 */
const integral = (a: number | string, b: number | string, body: string, v = "x") => `\\displaystyle\\int_{${a}}^{${b}} ${body}\\,d${v}`;
const small = (a: number | string, b: number | string, body: string, v = "x") => `\\int_{${a}}^{${b}} ${body}\\,d${v}`;
/** [F(x)]_a^b */
const bracket = (F: string, a: number, b: number) => `\\Big[${F}\\Big]_{${a}}^{${b}}`;
/** c × 문자(계수 ±1은 숨김)를 이어 붙이는 항: "+ 2k", "- k" */
const joinTerm = (c: number, v: string) => (c === 1 ? `+ ${v}` : c === -1 ? `- ${v}` : `${signed(c)}${v}`);

const set: PracticeSet = {
  conceptId: "h2-definite-integral",
  templates: [
    {
      id: "area-under-line",
      title: "직선 아래 넓이로 보는 정적분",
      level: 1,
      make: (r) => {
        const m = r.pick([0, 1, 1, 2, 2, 3]);
        const n = r.int(1, 6);
        const a = r.int(0, 3);
        const b = a + r.int(2, 5);
        const [fa, fb] = [m * a + n, m * b + n];
        need(((fa + fb) * (b - a)) % 2 === 0);
        const ans = ((fa + fb) * (b - a)) / 2;
        const f = poly([m, n]);
        return numeric({
          prompt: `$${integral(a, b, m === 0 ? f : `(${f})`)}$의 값을 구하세요. (직선 $y = ${f}$ 아래, $x = ${a}$부터 $x = ${b}$까지의 넓이예요.)`,
          answer: ans,
          hints: m === 0 ? ["그래프 $y = " + f + "$ 아래는 직사각형이에요.", "가로는 구간의 길이, 세로는 함숫값이에요."] : ["직선 아래는 사다리꼴이에요.", `두 밑변은 $x = ${a}$, $x = ${b}$에서의 높이예요.`],
          explain:
            m === 0
              ? `가로 ${b - a}, 세로 ${n}인 직사각형이라 넓이는 ${E(`$${b - a} \\times ${n} = ${ans}$`)}.`
              : `$x = ${a}$에서의 높이는 ${fa}, $x = ${b}$에서의 높이는 ${fb}이고 폭은 ${b - a}인 사다리꼴이에요. 넓이는 ${E(`$\\dfrac{(${fa} + ${fb}) \\times ${b - a}}{2} = ${ans}$`)}.`,
        });
      },
    },
    {
      id: "derivative-of-area-function",
      title: "넓이 함수를 미분하면",
      level: 1,
      make: (r) => {
        const c = r.bool() ? [r.pick([1, 2, 3, -1]), r.int(-4, 4), r.nonzero(-6, 6)] : [r.pick([1, 2, -1]), r.int(-3, 3), r.int(-4, 4), r.nonzero(-6, 6)];
        const a = r.int(0, 3);
        const fa = evalPoly(c, a);
        need(fa !== 0);
        const shifted = [...c.slice(0, -1), c[c.length - 1] - fa];
        return choice(r, {
          prompt: `$\\dfrac{d}{dx}${integral(a, "x", `(${poly(c, "t")})`, "t")}$는 무엇일까요?`,
          correct: `$${poly(c)}$`,
          wrong: [`$${poly(shifted)}$`, `$${poly(diff(c))}$`, `$${poly(c, "t")}$`, `$${poly(c)} + C$`],
          hints: ["왼쪽 끝을 고정하고 오른쪽 끝 $x$를 밀 때 쌓이는 넓이 함수예요.", "넓이 함수가 쌓이는 빠르기는 그 자리의 높이 $f(x)$예요."],
          explain: `넓이 함수 $\\int_a^x f(t)\\,dt$를 미분하면 $f(x)$예요. 그래서 $${poly(c, "t")}$의 $t$를 $x$로 바꾼 ${josa(`$${poly(c)}$`, "이/가")} 답이에요.`,
        });
      },
    },
    {
      id: "evaluate",
      title: "다항함수의 정적분",
      level: 1,
      make: (r) => {
        const [p, q, s] = [r.pick([1, 1, 2, -1]), r.int(-4, 4), r.int(-5, 6)];
        need(q !== 0 || s !== 0);
        const f = [3 * p, 2 * q, s];
        const F = [p, q, s, 0];
        const a = r.int(-1, 1);
        const b = a + r.int(1, 3);
        const [Fa, Fb] = [evalPoly(F, a), evalPoly(F, b)];
        const ans = Fb - Fa;
        need(ans !== 0);
        return numeric({
          prompt: `$${integral(a, b, `(${poly(f)})`)}$의 값을 구하세요.`,
          answer: ans,
          hints: [`$${poly(f)}$의 부정적분 하나를 $F(x)$라 하면 값은 $F(${num(b)}) - F(${num(a)})$예요.`, `$F(x) = ${poly(F)}$`],
          explain: `${E(`$${small(a, b, `(${poly(f)})`)} = ${bracket(poly(F), a, b)} = ${num(Fb)} - ${paren(Fa)} = ${num(ans)}$`)}.`,
        });
      },
    },
    {
      id: "interval-properties",
      title: "구간을 잇고 뒤집기",
      level: 2,
      make: (r) => {
        const a = r.int(-2, 2);
        const b = a + r.int(1, 3);
        const c = b + r.int(1, 3);
        const P = r.nonzero(-9, 12);
        const Q = r.nonzero(-9, 12);
        need(P !== Q && P + Q !== 0);
        const I = (x: number, y: number) => small(x, y, "f(x)");
        const kind = r.int(0, 3);
        const [given1, given2, ask, ans, why] =
          kind === 0
            ? [`${I(a, b)} = ${num(P)}`, `${I(b, c)} = ${num(Q)}`, I(a, c), P + Q, `$${I(a, c)} = ${I(a, b)} + ${I(b, c)} = ${num(P)} + ${paren(Q)} = ${num(P + Q)}$`]
            : kind === 1
              ? [`${I(a, c)} = ${num(P)}`, `${I(a, b)} = ${num(Q)}`, I(b, c), P - Q, `$${I(a, c)} = ${I(a, b)} + ${I(b, c)}$이니 $${I(b, c)} = ${num(P)} - ${paren(Q)} = ${num(P - Q)}$`]
              : kind === 2
                ? [`${I(a, b)} = ${num(P)}`, `${I(c, b)} = ${num(Q)}`, I(a, c), P - Q, `위끝과 아래끝을 바꾸면 부호가 바뀌니 $${I(b, c)} = ${num(-Q)}$이고, $${I(a, c)} = ${num(P)} + ${paren(-Q)} = ${num(P - Q)}$`]
                : [`${I(a, b)} = ${num(P)}`, `${I(b, c)} = ${num(Q)}`, I(c, a), -(P + Q), `$${I(a, c)} = ${num(P)} + ${paren(Q)} = ${num(P + Q)}$이고, 위끝과 아래끝을 바꾸면 부호가 바뀌니 $${I(c, a)} = ${num(-(P + Q))}$`];
        const answer = ans;
        need(answer !== 0);
        return numeric({
          prompt: `함수 $f(x)$에 대하여 $${given1}$, $${given2}$일 때, $${ask}$의 값을 구하세요.`,
          answer,
          hints: ["$\\int_a^c f(x)\\,dx = \\int_a^b f(x)\\,dx + \\int_b^c f(x)\\,dx$", "$\\int_b^a f(x)\\,dx = -\\int_a^b f(x)\\,dx$"],
          explain: `${E(why)}.`,
        });
      },
    },
    {
      id: "signed-area",
      title: "x축 아래는 빼요",
      level: 2,
      make: (r) => {
        const a = r.int(-3, 1);
        const c = a + r.int(1, 3);
        const b = c + r.int(1, 3);
        const A = r.int(1, 12);
        const B = r.int(1, 12);
        need(A !== B);
        const upFirst = r.bool();
        const ans = upFirst ? A - B : B - A;
        const [first, second] = upFirst ? ["위쪽", "아래쪽"] : ["아래쪽", "위쪽"];
        return numeric({
          prompt: `함수 $y = f(x)$의 그래프는 $${num(a)} \\le x \\le ${num(c)}$에서 $x$축 ${first}에 있고 이 부분과 $x$축 사이의 넓이는 ${josa(A, "이에요/예요")}. 또 $${num(c)} \\le x \\le ${num(b)}$에서는 $x$축 ${second}에 있고 이 부분과 $x$축 사이의 넓이는 ${josa(B, "이에요/예요")}. $${small(a, b, "f(x)")}$의 값을 구하세요.`,
          answer: ans,
          hints: ["정적분은 '부호 있는 넓이'예요.", "$x$축 위의 넓이는 더하고, 아래의 넓이는 빼요."],
          explain: `$x$축 위쪽 넓이는 더하고 아래쪽 넓이는 빼요. 그래서 ${E(`$${small(a, b, "f(x)")} = ${upFirst ? `${A} - ${B}` : `-${A} + ${B}`} = ${num(ans)}$`)}. (실제로 칠해진 넓이는 $${A} + ${B} = ${A + B}$이라서 정적분 값과 달라요.)`,
        });
      },
    },
    {
      id: "find-constant",
      title: "정적분 값으로 상수 정하기",
      level: 2,
      make: (r) => {
        const k = r.nonzero(-6, 7);
        if (r.bool()) {
          const p = r.pick([1, 1, 2]);
          const a = r.int(-1, 1);
          const b = a + r.int(1, 3);
          const cube = p * (b * b * b - a * a * a);
          const M = cube + k * (b - a);
          return numeric({
            prompt: `$${integral(a, b, `(${poly([3 * p, 0, 0])} + k)`)} = ${num(M)}$일 때, 상수 $k$의 값을 구하세요.`,
            answer: k,
            hints: [`$${poly([3 * p, 0, 0])} + k$의 부정적분은 $${poly([p, 0, 0, 0])} + kx$예요.`, "위끝을 넣은 값에서 아래끝을 넣은 값을 빼면 $k$에 대한 일차방정식이 돼요."],
            explain: `$${small(a, b, `(${poly([3 * p, 0, 0])} + k)`)} = ${bracket(`${poly([p, 0, 0, 0])} + kx`, a, b)} = ${num(cube)} ${joinTerm(b - a, "k")}$예요. 이 값이 $${num(M)}$이니 ${E(`$k = ${num(k)}$`)}.`,
          });
        }
        const b = r.int(1, 3);
        const M = b * b * b + k * b * b;
        need(M !== 0);
        return numeric({
          prompt: `$${integral(0, b, "(3x^2 + 2kx)")} = ${num(M)}$일 때, 상수 $k$의 값을 구하세요.`,
          answer: k,
          hints: ["$3x^2 + 2kx$의 부정적분은 $x^3 + kx^2$이에요.", "위끝을 넣은 값에서 아래끝을 넣은 값을 빼면 $k$에 대한 일차방정식이 돼요."],
          explain: `$${small(0, b, "(3x^2 + 2kx)")} = ${bracket("x^3 + kx^2", 0, b)} = ${b * b * b} ${joinTerm(b * b, "k")}$예요. 이 값이 $${num(M)}$이니 ${E(`$k = ${num(k)}$`)}.`,
        });
      },
    },
    {
      id: "cancel-out",
      title: "정적분이 0이 되는 위끝",
      level: 2,
      make: (r) => {
        const p = r.int(1, 6);
        const kind = r.int(0, 4);
        const [f, Fb, ans, solve] =
          kind === 0
            ? [`x - ${p}`, `\\frac{1}{2}b^2 - ${p}b`, 2 * p, `\\frac{1}{2}b(b - ${2 * p}) = 0`]
            : kind === 1
              ? [`3x^2 - ${2 * p}x`, `b^3 - ${p}b^2`, p, `b^2(b - ${p}) = 0`]
              : kind === 2
                ? [`x^2 - ${2 * p}x`, `\\frac{1}{3}b^3 - ${p}b^2`, 3 * p, `\\frac{1}{3}b^2(b - ${3 * p}) = 0`]
                : kind === 3
                  ? [`2x - ${p}`, `b^2 - ${p}b`, p, `b(b - ${p}) = 0`]
                  : [`3x^2 - ${p * p}`, `b^3 - ${p * p}b`, p, `b(b + ${p})(b - ${p}) = 0`];
        return numeric({
          prompt: `$${integral(0, "b", `(${f})`)} = 0$을 만족시키는 양수 $b$의 값을 구하세요.`,
          answer: ans,
          hints: ["먼저 정적분을 $b$에 대한 식으로 계산해요.", "그 식이 0이 되는 $b$ 가운데 양수를 골라요."],
          explain: `$${small(0, "b", `(${f})`)} = ${Fb}$예요. $${solve}$에서 양수인 것은 ${E(`$b = ${ans}$`)}. $x$축 아래의 넓이와 위의 넓이가 같아져 서로 지워지는 곳이에요.`,
        });
      },
    },
    {
      id: "area-function-identity",
      title: "넓이 함수 식에서 거꾸로",
      level: 3,
      make: (r) => {
        const [p, q] = [r.int(-4, 4), r.int(-5, 5)];
        need(p !== 0 || q !== 0);
        const c = r.pick([-2, -1, 1, 2]);
        const G = [1, p, q, 0];
        const a = -evalPoly(G, c);
        const f = diff(G);
        const m = r.pick([-2, -1, 1, 2, 3]);
        need(m !== c && a !== 0);
        const ans = a + evalPoly(f, m);
        need(ans !== 0);
        return numeric({
          prompt: `다항함수 $f(x)$와 상수 $a$가 모든 실수 $x$에 대하여 $${integral(c, "x", "f(t)", "t")} = ${poly(G)} + a$를 만족할 때, $a + f(${num(m)})$의 값을 구하세요.`,
          answer: ans,
          hints: [`${josa(`$x = ${num(c)}$`, "을/를")} 넣으면 왼쪽은 위끝과 아래끝이 같아 0이에요.`, "양변을 $x$로 미분하면 왼쪽은 $f(x)$가 돼요."],
          explain: `${josa(`$x = ${num(c)}$`, "을/를")} 넣으면 $0 = ${num(evalPoly(G, c))} + a$라서 $a = ${num(a)}$이고, 양변을 미분하면 $f(x) = ${poly(f)}$라서 $f(${num(m)}) = ${num(evalPoly(f, m))}$이고, ${E(`$a + f(${num(m)}) = ${num(ans)}$`)}.`,
        });
      },
    },
    {
      id: "hidden-integral",
      title: "식 안에 숨은 정적분",
      level: 3,
      make: (r) => {
        const [a, b] = [r.pick([1, 1, 2, 3]), r.int(-4, 4)];
        const c = r.pick([-2, -1, 2, 3]);
        need((a + b) % (1 - c) === 0 && a + b !== 0);
        const K = (a + b) / (1 - c);
        const m = r.pick([-1, 1, 2]);
        const g = [3 * a, 2 * b, 0];
        const ans = evalPoly(g, m) + c * K;
        need(ans !== 0 && b !== 0);
        const hidden = small(0, 1, "f(t)", "t");
        return numeric({
          prompt: `다항함수 $f(x)$가 모든 실수 $x$에 대하여 $f(x) = ${poly(g)} ${joinTerm(c, `\\displaystyle${hidden}`)}$를 만족할 때, $f(${num(m)})$의 값을 구하세요.`,
          answer: ans,
          hints: [`$${hidden}$는 계산하면 수 하나예요. 이 값을 $k$로 놓아요.`, `$f(x) = ${poly(g)} ${joinTerm(c, "k")}$를 0부터 1까지 적분한 값이 다시 $k$예요.`],
          explain: `$k = ${hidden}$라 하면 $f(x) = ${poly(g)} ${joinTerm(c, "k")}$예요. $k = ${small(0, 1, `(${poly(g, "t")} ${joinTerm(c, "k")})`, "t")} = ${num(a + b)} ${joinTerm(c, "k")}$에서 $k = ${num(K)}$이니 $f(x) = ${poly([3 * a, 2 * b, c * K])}$이고, ${E(`$f(${num(m)}) = ${num(ans)}$`)}.`,
        });
      },
    },
  ],
};
export default set;
