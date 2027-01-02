import type { PracticeSet } from "@/content/types";
import { choice, divisors, frac, josa, josaOnly, linear, need, num, numeric, paren, reduce, signed, term } from "@/lib/practice";

/** "…$이에요/예요" */
const be = (tex: string) => josa(`$${tex}$`, "이에요/예요");
const lin = (a: number, b: number) => linear([[a, "x"], [b, ""]]);
/** s·√(mx + a) + b (s는 1 또는 −1) */
const radTex = (s: number, m: number, a: number, b: number) => `${s < 0 ? "-" : ""}\\sqrt{${lin(m, a)}} ${signed(b)}`.trim();
const pt = (x: number, y: number) => `$(${num(x)}, ${num(y)})$`;
const root = (a: number) => `\\sqrt{${lin(1, a)}}`;

const set: PracticeSet = {
  conceptId: "h1-irrational-function",
  templates: [
    {
      id: "value",
      title: "곡선 위의 값",
      level: 1,
      make: (r) => {
        const s = r.bool(0.25) ? -1 : 1;
        const m = r.pick([1, 1, 1, 2, 3, -1, -2]);
        const a = r.int(-9, 9);
        const b = r.nonzero(-6, 6);
        const t = r.int(1, 6);
        need((t * t - a) % m === 0);
        const x = (t * t - a) / m;
        need(x !== 0 && Math.abs(x) <= 30 && a !== 0);
        const ans = s * t + b;
        const mx = m === 1 ? paren(x) : m === -1 ? `-${paren(x)}` : `${num(m)} \\times ${paren(x)}`;
        return numeric({
          prompt: `무리함수 $y = ${radTex(s, m, a, b)}$의 그래프에서 $x = ${num(x)}$일 때 $y$의 값을 구하세요.`,
          answer: ans,
          hints: [`근호 안에 ${josa(`$x = ${num(x)}$`, "을/를")} 넣어 먼저 계산해요.`, `근호 안은 $${mx} ${signed(a)} = ${t * t}$`],
          explain: `근호 안은 $${mx} ${signed(a)} = ${t * t}$이고 ${be(`\\sqrt{${t * t}} = ${t}`)}. 그래서 ${be(`y = ${s < 0 ? "-" : ""}${t} ${signed(b)} = ${num(ans)}`)}.`,
        });
      },
    },
    {
      id: "start-point",
      title: "시작점 찾기",
      level: 1,
      make: (r) => {
        const s = r.bool(0.3) ? -1 : 1;
        const m = r.pick([1, 1, 2, 3, -1, -2]);
        const p = r.nonzero(-6, 6);
        const q = r.nonzero(-6, 6);
        need(p !== q && p !== -q);
        const f = radTex(s, m, -m * p, q);
        return choice(r, {
          prompt: `무리함수 $y = ${f}$의 그래프의 시작점은 어디일까요?`,
          correct: pt(p, q),
          wrong: [pt(-p, q), pt(p, -q), pt(-p, -q), pt(q, p), pt(-m * p, q)],
          hints: ["근호 안이 0이 되는 곳이 그래프의 시작점이에요.", `$${lin(m, -m * p)} = 0$인 $x$를 구하고, 그때의 $y$의 값을 구해요.`],
          explain: `근호 안 ${josa(`$${lin(m, -m * p)}$`, "이/가")} 0이 되는 것은 $x = ${num(p)}$일 때이고, 이때 ${be(`y = ${num(q)}`)}. 그래서 시작점은 ${pt(p, q)}${josaOnly(q, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "domain-integers",
      title: "정의역에 속하는 수",
      level: 1,
      make: (r) => {
        const a = r.int(1, 4);
        if (r.bool()) {
          const b = r.int(3, 30);
          const cnt = Math.floor(b / a);
          need(cnt >= 2 && cnt <= 12);
          const inner = linear([[b, ""], [-a, "x"]]);
          return numeric({
            prompt: `무리함수 $y = \\sqrt{${inner}}$의 정의역에 속하는 **자연수**는 모두 몇 개일까요?`,
            answer: cnt,
            unit: "개",
            hints: ["근호 안이 0 이상이어야 해요.", `$${inner} \\ge 0$을 풀어요.`],
            explain: `$${inner} \\ge 0$에서 $x \\le ${frac(b, a)}$${josaOnly(reduce(b, a)[0], "이에요/예요")}. 이 범위의 자연수는 1부터 ${cnt}까지 ${cnt}개예요.`,
          });
        }
        const b = r.int(2, 25) * r.pick([-1, 1]);
        need(a >= 2 && b % a !== 0);
        const least = Math.ceil(b / a);
        const inner = lin(a, -b);
        return numeric({
          prompt: `무리함수 $y = \\sqrt{${inner}}$의 정의역에 속하는 **정수** 가운데 가장 작은 수를 구하세요.`,
          answer: least,
          hints: ["근호 안이 0 이상이어야 해요.", `$${inner} \\ge 0$을 풀어요.`],
          explain: `$${inner} \\ge 0$에서 $x \\ge ${frac(b, a)}$${josaOnly(Math.abs(reduce(b, a)[0]), "이에요/예요")}. 이 범위의 정수 가운데 가장 작은 수는 ${josa(`$${num(least)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "domain-range",
      title: "정의역과 치역",
      level: 2,
      make: (r) => {
        const s = r.pick([-1, 1]);
        const m = r.pick([-2, -1, 1, 2]);
        const p = r.nonzero(-6, 6);
        const q = r.nonzero(-6, 6);
        need(p !== q);
        const f = radTex(s, m, -m * p, q);
        const xo = m > 0 ? "\\ge" : "\\le";
        const yo = s > 0 ? "\\ge" : "\\le";
        const flip = (o: string) => (o === "\\ge" ? "\\le" : "\\ge");
        const t = (a: string, x: number, b: string, y: number) => `정의역 $x ${a} ${num(x)}$, 치역 $y ${b} ${num(y)}$`;
        return choice(r, {
          prompt: `무리함수 $y = ${f}$의 정의역과 치역을 $x$, $y$의 범위로 옳게 나타낸 것은 어느 것일까요?`,
          correct: t(xo, p, yo, q),
          wrong: [t(flip(xo), p, yo, q), t(xo, p, flip(yo), q), t(flip(xo), p, flip(yo), q), t(xo, q, yo, p), t(xo, -p, yo, q)],
          hints: ["정의역: 근호 안이 0 이상이 되는 $x$의 범위예요.", "치역: $\\sqrt{\\ }$의 값은 0 이상이에요. 근호 앞의 부호에 따라 위로 뻗는지 아래로 뻗는지가 정해져요."],
          explain: `근호 안 $${lin(m, -m * p)} \\ge 0$에서 $x ${xo} ${num(p)}$${josaOnly(p, "이에요/예요")}. 근호 부분은 ${s > 0 ? "0 이상" : "앞에 $-$가 붙어 0 이하"}이니 $y ${yo} ${num(q)}$${josaOnly(q, "이에요/예요")}. 그래프는 시작점 ${pt(p, q)}에서 ${m > 0 ? "오른쪽" : "왼쪽"} ${s > 0 ? "위" : "아래"}로 뻗어요.`,
        });
      },
    },
    {
      id: "translation",
      title: "평행이동한 그래프의 식",
      level: 2,
      make: (r) => {
        const a = r.pick([-3, -2, -1, 1, 2, 3]);
        const m = r.nonzero(-5, 5);
        const n = r.nonzero(-5, 5);
        need(m !== n && m !== -n);
        const base = `\\sqrt{${lin(a, 0)}}`;
        const co = a === 1 ? "" : a === -1 ? "-" : num(a);
        const t = (p: number, q: number) => `$y = \\sqrt{${lin(a, -a * p)}} ${signed(q)}$`;
        return choice(r, {
          prompt: `$y = ${base}$의 그래프를 $x$축의 방향으로 $${num(m)}$만큼, $y$축의 방향으로 $${num(n)}$만큼 평행이동한 그래프의 식은 어느 것일까요?`,
          correct: t(m, n),
          wrong: [t(-m, n), t(m, -n), t(-m, -n), `$y = \\sqrt{${lin(a, -m)}} ${signed(n)}$`, `$y = \\sqrt{${lin(a, m)}} ${signed(n)}$`, t(n, m)],
          hints: ["$x$축의 방향으로 $p$만큼 옮기면 $x$ 자리에 $x - p$가 들어가요.", `근호 안은 $${co}(x - ${paren(m)})$${josaOnly(m, "이/가")} 돼요. 괄호를 풀 때 부호와 곱을 조심해요.`],
          explain: `$x$ 자리에 $x - ${paren(m)}$${josaOnly(m, "을/를")} 넣으면 근호 안은 $${a === 1 ? "" : `${co}(${lin(1, -m)}) = `}${lin(a, -a * m)}$${josaOnly(a * m, "이/가")} 되고, 뒤에 $${num(n)}$${josaOnly(n, "을/를")} 더해요. 답은 $y = \\sqrt{${lin(a, -a * m)}} ${signed(n)}$. 시작점은 $(0, 0)$에서 ${pt(m, n)}${josaOnly(n, "으로/로")} 옮겨져요.`,
        });
      },
    },
    {
      id: "rationalize",
      title: "분모의 유리화",
      level: 2,
      make: (r) => {
        const b = r.int(-3, 4);
        const g = r.int(2, 6);
        const a = b + g;
        const m = r.pick([1, 1, 2, 3]);
        const c = m * g;
        const plus = r.bool(0.6);
        const [A, B] = [root(a), root(b)];
        const co = (k: number, body: string) => (k === 1 ? body : `${k}(${body})`);
        const diff = `${A} - ${B}`;
        const sum = `${A} + ${B}`;
        const [right, other] = plus ? [diff, sum] : [sum, diff];
        return choice(r, {
          prompt: `$\\frac{${c}}{${plus ? sum : diff}}$의 분모를 유리화한 것은 어느 것일까요?`,
          correct: `$${co(m, right)}$`,
          wrong: [`$${co(m, other)}$`, `$${co(c, right)}$`, `$\\frac{${right}}{${g}}$`, `$${co(m * g * g, right)}$`, `$${co(m, `${B} - ${A}`)}$`],
          hints: [`분자와 분모에 ${josa(`$${right}$`, "을/를")} 곱해요.`, `분모는 $(${A})^2 - (${B})^2$ 꼴이 되어 근호가 사라져요.`],
          explain: `분자와 분모에 ${josa(`$${right}$`, "을/를")} 곱하면 분모는 $(${A})^2 - (${B})^2 = (${lin(1, a)}) - ${b === 0 ? "x" : `(${lin(1, b)})`} = ${g}$. 분자는 $${c}(${right})$이니 ${josa(g, "으로/로")} 약분하면 $${co(m, right)}$.`,
        });
      },
    },
    {
      id: "inverse-value",
      title: "역함수의 값",
      level: 2,
      make: (r) => {
        const p = r.int(-6, 6);
        const q = r.int(-4, 5);
        const t = r.int(1, 6);
        const K = q + t;
        const ans = t * t + p;
        need(ans !== K && p !== 0);
        const f = `\\sqrt{${lin(1, -p)}} ${signed(q)}`.trim();
        return numeric({
          prompt: `함수 $f(x) = ${f}$ $(x \\ge ${num(p)})$의 역함수를 $g$라 할 때, $g(${num(K)})$의 값을 구하세요.`,
          answer: ans,
          hints: [`$g(${num(K)}) = a$이면 $f(a) = ${num(K)}$${josaOnly(K, "이에요/예요")}.`, `$\\sqrt{${linear([[1, "a"], [-p, ""]])}} = ${t}$의 양변을 제곱해요.`],
          explain: `$g(${num(K)}) = a$라 하면 ${be(`f(a) = ${`\\sqrt{${linear([[1, "a"], [-p, ""]])}} ${signed(q)}`.trim()} = ${num(K)}`)}. $\\sqrt{${linear([[1, "a"], [-p, ""]])}} = ${t}$의 양변을 제곱하면 $${linear([[1, "a"], [-p, ""]])} = ${t * t}$, 곧 ${be(`a = ${num(ans)}`)}.`,
        });
      },
    },
    {
      id: "symmetry",
      title: "대칭이동한 그래프의 식",
      level: 3,
      make: (r) => {
        const a = r.pick([1, 1, 2, 3]);
        const b = r.nonzero(-8, 8);
        const c = r.nonzero(-5, 5);
        const kind = r.int(0, 2);
        const name = ["$x$축", "$y$축", "원점"][kind];
        const t = (s: number, m: number, cc: number) => `$y = ${radTex(s, m, b, cc)}$`;
        const xAxis = t(-1, a, -c);
        const yAxis = t(1, -a, c);
        const origin = t(-1, -a, -c);
        const correct = [xAxis, yAxis, origin][kind];
        const how = ["$y$ 자리에 $-y$를 넣어요", "$x$ 자리에 $-x$를 넣어요", "$x$ 자리에 $-x$, $y$ 자리에 $-y$를 넣어요"][kind];
        return choice(r, {
          prompt: `무리함수 $y = ${radTex(1, a, b, c)}$의 그래프를 ${name}에 대하여 대칭이동한 그래프의 식은 어느 것일까요?`,
          correct,
          wrong: [xAxis, yAxis, origin, t(-1, a, c), t(1, -a, -c), t(-1, -a, c)],
          hints: [`${name}에 대하여 대칭이동하면 ${how}.`, kind === 1 ? "근호 안의 $x$의 부호만 바뀌어요." : "$-y = \\cdots$ 꼴이 되면 양변에 $-1$을 곱해 $y = \\cdots$ 꼴로 고쳐요."],
          explain:
            kind === 1
              ? `${name}에 대하여 대칭이동하면 ${how}. 근호 안이 $${lin(-a, b)}$${josaOnly(b, "으로/로")} 바뀌어 ${yAxis}${josaOnly(c, "이/가")} 돼요. 좌우만 뒤집히니 근호 앞의 부호와 뒤의 수는 그대로예요.`
              : `${name}에 대하여 대칭이동하면 ${how}. $-y = ${radTex(1, kind === 2 ? -a : a, b, c)}$의 양변에 $-1$을 곱하면 ${correct}${josaOnly(c, "이/가")} 돼요. 근호 앞의 부호와 뒤의 수의 부호가 함께 바뀌어요.`,
        });
      },
    },
    {
      id: "boss-abc",
      title: "시작점으로 식 되찾기",
      level: 3,
      make: (r) => {
        const s = r.nonzero(-5, 5);
        const t = r.int(-4, 5);
        const dv = r.int(1, 4);
        const du = r.pick(divisors(dv * dv)) * r.pick([-1, 1]);
        const a = (dv * dv) / du;
        const [u, v] = [s + du, t + dv];
        const [b, c] = [-a * s, t];
        need(a + b + c !== 0 && Math.abs(a) <= 8);
        const shape = `\\sqrt{a(${lin(1, -s)})} ${signed(t)}`.trim();
        return numeric({
          prompt: `무리함수 $y = \\sqrt{ax + b} + c$의 그래프가 점 ${pt(s, t)}에서 시작하고 점 ${pt(u, v)}${josaOnly(v, "을/를")} 지나요. 상수 $a$, $b$, $c$의 합 $a + b + c$의 값을 구하세요.`,
          answer: a + b + c,
          hints: [`시작점이 ${pt(s, t)}이니 $y = ${shape}$ 꼴로 놓을 수 있어요.`, `점 ${pt(u, v)}의 좌표를 넣으면 $\\sqrt{${term(du, "a")}} ${signed(t)} = ${num(v)}$`.replace("  ", " ")],
          explain: `시작점이 ${pt(s, t)}이니 $y = ${shape}$ 꼴이에요. 점 ${pt(u, v)}의 좌표를 넣으면 $\\sqrt{${term(du, "a")}} = ${dv}$, 곧 $${term(du, "a")} = ${dv * dv}$이니 ${be(`a = ${num(a)}`)}. $y = ${`\\sqrt{${lin(a, b)}} ${signed(c)}`.trim()}$이니 $b = ${num(b)}$, $c = ${num(c)}$이고 ${be(`a + b + c = ${num(a + b + c)}`)}.`,
        });
      },
    },
  ],
};
export default set;
