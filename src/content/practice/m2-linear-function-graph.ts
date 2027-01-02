import type { PracticeSet } from "@/content/types";
import { choice, josa, linear, need, num, numeric, paren, pickOne, reduce, signed, term, type Rng } from "@/lib/practice";

const lin = (a: number, b: number) => linear([[a, "x"], [b, ""]]);
const E = (s: string) => josa(s, "이에요/예요");
const pt = (x: number, y: number) => `(${num(x)}, ${num(y)})`;
/** 기울기가 분수 n/d인 일차식 (n/d)x + b */
function fracLin(n: number, d: number, b: number): string {
  const [p, q] = reduce(n, d);
  if (q === 1) return lin(p, b);
  return `${p < 0 ? "-" : ""}\\frac{${Math.abs(p)}}{${q}}x${b === 0 ? "" : ` ${signed(b)}`}`;
}

const YES = "일차함수예요";
const NO_TERM = "아니에요. $x$의 일차항이 없어요";
const NO_DENOM = "아니에요. $x$가 분모에 있어요";
const NO_QUAD = "아니에요. $x$에 대한 이차식이에요";
/** 일차함수인지 가리는 식: [식, 정답, 풀이] */
const FORMS: ((r: Rng) => [string, string, string])[] = [
  (r) => {
    const a = r.nonzero(-7, 7);
    const b = r.nonzero(-9, 9);
    return [lin(a, b), YES, `$y = ax + b$ 꼴이고 ${josa(`$a = ${num(a)}$`, "으로/로")} 0이 아니에요.`];
  },
  (r) => {
    const a = r.int(1, 7);
    const b = r.int(1, 9);
    return [`${b} - ${term(a, "x")}`, YES, `순서를 바꾸면 ${josa(`$y = ${lin(-a, b)}$`, "으로/로")}, $y = ax + b$ 꼴이에요.`];
  },
  (r) => {
    const a = r.pick([2, 3, 4, 5, -2, -3]);
    const c = r.nonzero(-6, 6);
    return [`${num(a)}(x ${signed(c)})`, YES, `괄호를 풀면 ${josa(`$y = ${lin(a, a * c)}$`, "으로/로")}, $y = ax + b$ 꼴이에요.`];
  },
  (r) => {
    const k = r.int(2, 7);
    const b = r.nonzero(-8, 8);
    return [`\\frac{x}{${k}} ${signed(b)}`, YES, `$\\frac{x}{${k}} = \\frac{1}{${k}}x$이니 $x$의 계수가 $\\frac{1}{${k}}$인 일차식이에요. $x$가 분모에 있는 것이 아니에요.`];
  },
  (r) => {
    const a = r.int(2, 6);
    return [linear([[1, "x^2"], [a, "x"], [-1, "x^2"]]), YES, `정리하면 $x^2$이 사라져 $y = ${term(a, "x")}$가 돼요. 정비례 관계도 $b = 0$인 일차함수예요.`];
  },
  (r) => {
    const k = r.nonzero(-9, 9);
    return [num(k), NO_TERM, `$y = ${num(k)}$에는 $x$가 없어요. $y = ax + b$에서 $a = 0$인 경우라 일차함수가 아니에요.`];
  },
  (r) => {
    const a = r.int(2, 7);
    const b = r.nonzero(-9, 9);
    return [`${term(a, "x")} ${signed(b)} - ${term(a, "x")}`, NO_TERM, `정리하면 $${term(a, "x")}$가 사라져 $y = ${num(b)}$만 남아요. $x$의 일차항이 없으니 일차함수가 아니에요.`];
  },
  (r) => {
    const k = r.nonzero(-12, 12);
    return [`${k < 0 ? "-" : ""}\\frac{${Math.abs(k)}}{x}`, NO_DENOM, "$x$가 분모에 있는 반비례 관계예요. $x$에 대한 일차식이 아니에요."];
  },
  (r) => {
    const k = r.int(2, 9);
    const b = r.nonzero(-6, 6);
    return [`\\frac{${k}}{x} ${signed(b)}`, NO_DENOM, "$x$가 분모에 있어서 $x$에 대한 일차식이 아니에요."];
  },
  (r) => {
    const k = r.nonzero(-9, 9);
    return [`x^2 ${signed(k)}`, NO_QUAD, "$x^2$이 있어서 $x$에 대한 이차식이에요."];
  },
  (r) => {
    const k = r.nonzero(-7, 7);
    return [`x(x ${signed(k)})`, NO_QUAD, `괄호를 풀면 $y = ${linear([[1, "x^2"], [k, "x"]])}$로, $x$에 대한 이차식이에요.`];
  },
];

const set: PracticeSet = {
  conceptId: "m2-linear-function-graph",
  templates: [
    {
      id: "is-linear",
      title: "일차함수인지 가려내기",
      level: 1,
      make: (r) => {
        const [expr, correct, why] = r.pick(FORMS)(r);
        return pickOne({
          prompt: `식 $y = ${expr}$에서 $y$는 $x$에 대한 일차함수일까요?`,
          choices: [YES, NO_TERM, NO_DENOM, NO_QUAD],
          correct,
          hints: ["식을 정리했을 때 $y = ax + b$ ($a \\neq 0$) 꼴이 되는지 봐요."],
          explain: `${why} 그래서 답은 '${correct.replace(/\$/g, "")}'예요.`,
        });
      },
    },
    {
      id: "translate-expr",
      title: "평행이동한 그래프의 식",
      level: 1,
      make: (r) => {
        const a = r.nonzero(-6, 6);
        const b = r.nonzero(-9, 9);
        need(a !== b && a + b !== 0);
        return choice(r, {
          prompt: `일차함수 $y = ${term(a, "x")}$의 그래프를 $y$축의 방향으로 $${num(b)}$만큼 평행이동한 그래프의 식은 무엇일까요?`,
          correct: `$y = ${lin(a, b)}$`,
          wrong: [`$y = ${lin(a, -b)}$`, `$y = ${term(a + b, "x")}$`, `$y = ${lin(b, a)}$`, `$y = ${lin(-a, b)}$`],
          hints: ["$y = ax$의 그래프를 $y$축의 방향으로 $b$만큼 평행이동하면 $y = ax + b$의 그래프가 돼요."],
          explain: `$y$축의 방향으로 $${num(b)}$만큼 평행이동하면 같은 $x$에서 $y$의 값이 ${Math.abs(b)}만큼 ${b > 0 ? "커져요" : "작아져요"}. 기울어진 정도는 그대로이니 식은 ${E(`$y = ${lin(a, b)}$`)}.`,
        });
      },
    },
    {
      id: "x-intercept",
      title: "x절편 구하기",
      level: 1,
      make: (r) => {
        const a = r.nonzero(-6, 6);
        const x0 = r.nonzero(-7, 7);
        const b = -a * x0;
        need(Math.abs(a) !== 1 && b !== x0);
        return numeric({
          prompt: `일차함수 $y = ${lin(a, b)}$의 그래프의 $x$절편은 얼마일까요?`,
          answer: x0,
          hints: ["$x$절편은 그래프가 $x$축과 만나는 점의 $x$좌표예요. $y = 0$일 때의 $x$의 값을 구해요."],
          explain: `$y = 0$을 넣으면 $0 = ${lin(a, b)}$, $${term(a, "x")} = ${num(-b)}$, ${E(`$x = ${num(x0)}$`)}. 그래프는 $x$축과 점 $${pt(x0, 0)}$에서 만나요. ($y$절편은 ${E(`$${num(b)}$`)}.)`,
        });
      },
    },
    {
      id: "point-on-graph",
      title: "그래프가 지나는 점",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-5, 5);
        const b = r.nonzero(-9, 9);
        const k = r.nonzero(-6, 6);
        const q = a * k + b;
        need(Math.abs(a) !== 1 && q !== 0);
        return numeric({
          prompt: `일차함수 $y = ${lin(a, b)}$의 그래프가 점 ${josa(`$(k, ${num(q)})$`, "을/를")} 지날 때, $k$의 값은 얼마일까요?`,
          answer: k,
          hints: ["그래프가 어떤 점을 지나면, 그 점의 좌표를 식에 넣었을 때 식이 참이 돼요.", `$x = k$, ${josa(`$y = ${num(q)}$`, "을/를")} 넣어요.`],
          explain: `$x = k$, ${josa(`$y = ${num(q)}$`, "을/를")} 넣으면 $${num(q)} = ${linear([[a, "k"], [b, ""]])}$, $${term(a, "k")} = ${num(q - b)}$, ${E(`$k = ${num(k)}$`)}.`,
        });
      },
    },
    {
      id: "b-from-x-intercept",
      title: "x절편에서 b 찾기",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-6, 6);
        const m = r.nonzero(-6, 7);
        need(Math.abs(a) !== 1);
        const b = -a * m;
        return numeric({
          prompt: `일차함수 $y = ${term(a, "x")} + b$의 그래프의 $x$절편이 $${num(m)}$일 때, $b$의 값은 얼마일까요?`,
          answer: b,
          hints: [`$x$절편이 $${num(m)}$이면 그래프가 점 $${pt(m, 0)}$을 지나요.`],
          explain: `${josa(`$x = ${num(m)}$`, "과/와")} $y = 0$을 넣으면 $0 = ${paren(a)} \\times ${paren(m)} + b$, ${E(`$b = ${num(b)}$`)}.`,
        });
      },
    },
    {
      id: "shift-then-intercept",
      title: "평행이동한 그래프의 x절편",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-5, 5);
        const x0 = r.nonzero(-6, 6);
        const b = r.nonzero(-9, 9);
        const k = -a * x0 - b;
        need(Math.abs(a) !== 1 && k !== 0 && Math.abs(k) <= 12 && b % a !== 0);
        return numeric({
          prompt: `일차함수 $y = ${lin(a, b)}$의 그래프를 $y$축의 방향으로 $${num(k)}$만큼 평행이동한 그래프의 $x$절편은 얼마일까요?`,
          answer: x0,
          hints: ["먼저 평행이동한 그래프의 식을 구해요. $y$절편만 바뀌어요.", "그 식에 $y = 0$을 넣어요."],
          explain: `평행이동한 그래프의 식은 ${E(`$y = ${term(a, "x")} ${signed(b)} ${signed(k)} = ${lin(a, b + k)}$`)}. $y = 0$을 넣으면 $${term(a, "x")} = ${num(-(b + k))}$, ${josa(`$x = ${num(x0)}$`, "이/가")} 나오므로 $x$절편은 ${E(`$${num(x0)}$`)}.`,
        });
      },
    },
    {
      id: "shift-to-point",
      title: "점을 지나도록 평행이동하기",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-5, 5);
        const p = r.nonzero(-5, 5);
        const b = r.nonzero(-9, 9);
        const q = a * p + b;
        need(q !== 0);
        return numeric({
          prompt: `일차함수 $y = ${term(a, "x")}$의 그래프를 $y$축의 방향으로 $b$만큼 평행이동하였더니 점 ${josa(`$${pt(p, q)}$`, "을/를")} 지났어요. $b$의 값은 얼마일까요?`,
          answer: b,
          hints: [`평행이동한 그래프의 식은 ${E(`$y = ${term(a, "x")} + b$`)}.`, "지나는 점의 좌표를 식에 넣어요."],
          explain: `$y = ${term(a, "x")} + b$에 $x = ${num(p)}$, ${josa(`$y = ${num(q)}$`, "을/를")} 넣으면 $${num(q)} = ${num(a * p)} + b$, ${E(`$b = ${num(b)}$`)}. $y$축의 방향으로 $${num(b)}$만큼 평행이동한 거예요.`,
        });
      },
    },
    {
      id: "triangle-area",
      title: "축과 만드는 삼각형의 넓이",
      level: 3,
      make: (r) => {
        const m = r.int(2, 9) * r.pick([1, -1]);
        const n = r.int(2, 12) * r.pick([1, -1]);
        need((m * n) % 2 === 0 && Math.abs(m) !== Math.abs(n));
        const area = Math.abs(m * n) / 2;
        return numeric({
          prompt: `일차함수 $y = ${fracLin(-n, m, n)}$의 그래프와 $x$축, $y$축으로 둘러싸인 삼각형의 넓이는 얼마일까요?`,
          answer: area,
          hints: ["$x$절편과 $y$절편을 구해요.", "두 절편의 절댓값이 직각삼각형의 밑변의 길이와 높이예요."],
          explain: `$y$절편은 $${num(n)}$이고, $y = 0$을 넣으면 ${josa(`$x = ${num(m)}$`, "이/가")} 나오므로 $x$절편은 ${E(`$${num(m)}$`)}. 그래프는 두 축과 점 $${pt(m, 0)}$, $${pt(0, n)}$에서 만나요. 밑변의 길이가 ${Math.abs(m)}, 높이가 ${Math.abs(n)}인 직각삼각형이니 넓이는 ${E(`$\\frac{1}{2} \\times ${Math.abs(m)} \\times ${Math.abs(n)} = ${area}$`)}.`,
        });
      },
    },
    {
      id: "shift-pass-find-a",
      title: "평행이동한 뒤 지나는 점으로 a 찾기",
      level: 3,
      make: (r) => {
        const a = r.nonzero(-5, 5);
        const b = r.nonzero(-8, 8);
        const k = r.nonzero(-8, 8);
        const p = r.nonzero(-4, 5);
        const q = a * p + b + k;
        need(b + k !== 0 && Math.abs(p) !== 1 && Math.abs(a) !== 1 && q !== 0);
        return numeric({
          prompt: `일차함수 $y = ax ${signed(b)}$의 그래프를 $y$축의 방향으로 $${num(k)}$만큼 평행이동하였더니 점 ${josa(`$${pt(p, q)}$`, "을/를")} 지났어요. $a$의 값은 얼마일까요?`,
          answer: a,
          hints: ["평행이동한 그래프의 식을 먼저 써요. $y$절편만 바뀌어요.", "그 식에 지나는 점의 좌표를 넣어요."],
          explain: `평행이동한 그래프의 식은 ${E(`$y = ax ${signed(b)} ${signed(k)} = ax ${signed(b + k)}$`)}. 점 $${pt(p, q)}$의 좌표를 넣으면 $${num(q)} = ${linear([[p, "a"], [b + k, ""]])}$, $${term(p, "a")} = ${num(q - b - k)}$, ${E(`$a = ${num(a)}$`)}.`,
        });
      },
    },
  ],
};
export default set;
