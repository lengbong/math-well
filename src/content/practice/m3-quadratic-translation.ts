import type { PracticeSet } from "@/content/types";
import { choice, josa, josaOnly, need, num, numeric, paren, signed, type Rng } from "@/lib/practice";

/** a(x − p)² + q */
const vf = (a: number, p: number, q: number) =>
  `${a === 1 ? "" : a === -1 ? "-" : num(a)}${p === 0 ? "x^2" : `(x ${signed(-p)})^2`}${q === 0 ? "" : ` ${signed(q)}`}`;
const fn = (a: number, p: number, q: number) => `$y = ${vf(a, p, q)}$`;
const pt = (x: number | string, y: number | string) => `$(${typeof x === "number" ? num(x) : x}, ${typeof y === "number" ? num(y) : y})$`;
/** 점 뒤에 조사를 붙인다(마지막 좌표를 읽는 소리에 맞춘다) */
const ptJ = (x: number | string, y: number | string, pair: `${string}/${string}`) => pt(x, y) + josaOnly(String(y), pair);
const lead = (r: Rng) => r.pick([-3, -2, -1, 1, 2, 3]);
/** a × (d)² 계산 과정 */
const calc = (a: number, d: number) => `${a === 1 ? "" : a === -1 ? "-" : `${num(a)} \\times `}${paren(d)}^2`;
const amount = (v: number) => `$${num(v)}$만큼`;

const set: PracticeSet = {
  conceptId: "m3-quadratic-translation",
  templates: [
    {
      id: "read-vertex",
      title: "꼭짓점 읽기",
      level: 1,
      make: (r) => {
        const a = lead(r);
        const p = r.nonzero(-7, 7);
        const q = r.nonzero(-7, 7);
        need(Math.abs(p) !== Math.abs(q));
        return choice(r, {
          prompt: `이차함수 ${fn(a, p, q)}의 그래프의 꼭짓점의 좌표는 무엇일까요?`,
          correct: pt(p, q),
          wrong: [pt(-p, q), pt(p, -q), pt(q, p), pt(-p, -q)],
          hints: ["$y = a(x - p)^2 + q$의 꼭짓점은 $(p, q)$예요.", "괄호 안이 0이 되는 $x$가 꼭짓점의 $x$좌표예요."],
          explain: `괄호 안 $x ${signed(-p)}$의 값이 0이 되는 것은 $x = ${num(p)}$일 때이니 $p = ${num(p)}$, ${josa(`$q = ${num(q)}$`, "이에요/예요")}. 꼭짓점은 ${ptJ(p, q, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "read-axis",
      title: "축의 방정식",
      level: 1,
      make: (r) => {
        const a = lead(r);
        const p = r.nonzero(-9, 9);
        const q = r.int(-9, 9);
        need(Math.abs(p) !== Math.abs(q));
        const wrong = [`$x = ${num(-p)}$`, `$y = ${num(q)}$`, `$x = ${num(q)}$`, `$y = ${num(p)}$`, "$x = 0$"];
        return choice(r, {
          prompt: `이차함수 ${fn(a, p, q)}의 그래프의 축의 방정식은 무엇일까요?`,
          correct: `$x = ${num(p)}$`,
          wrong,
          hints: ["축은 꼭짓점을 지나고 $y$축에 평행한 직선이에요.", "$y = a(x - p)^2 + q$의 축의 방정식은 $x = p$예요."],
          explain: `꼭짓점이 ${ptJ(p, q, "이니/이니")} 축의 방정식은 ${josa(`$x = ${num(p)}$`, "이에요/예요")}. 괄호 안의 부호와 반대인 것에 주의해요.`,
        });
      },
    },
    {
      id: "translated-equation",
      title: "평행이동한 그래프의 식",
      level: 1,
      make: (r) => {
        const a = lead(r);
        const p = r.nonzero(-7, 7);
        const q = r.nonzero(-7, 7);
        need(Math.abs(p) !== Math.abs(q));
        return choice(r, {
          prompt: `이차함수 ${fn(a, 0, 0)}의 그래프를 $x$축의 방향으로 ${amount(p)}, $y$축의 방향으로 ${amount(q)} 평행이동한 그래프의 식은 무엇일까요?`,
          correct: fn(a, p, q),
          wrong: [fn(a, -p, q), fn(a, q, p), fn(a, p, -q), fn(a, -p, -q)],
          hints: ["$x$축의 방향으로 $p$만큼, $y$축의 방향으로 $q$만큼 옮기면 $y = a(x - p)^2 + q$예요.", "$x$축 방향으로 옮긴 만큼은 괄호 안에서 **빼요**."],
          explain: `$p = ${num(p)}$, $q = ${num(q)}$이니 $y = a(x - p)^2 + q$에 넣으면 식은 ${fn(a, p, q)} 꼴이에요. 꼭짓점이 원점에서 ${ptJ(p, q, "으로/로")} 옮겨 가요.`,
        });
      },
    },
    {
      id: "find-q",
      title: "지나는 점으로 q 구하기",
      level: 2,
      make: (r) => {
        const a = lead(r);
        const p = r.nonzero(-5, 5);
        const q = r.nonzero(-9, 9);
        const s = p + r.nonzero(-3, 3);
        const t = a * (s - p) ** 2 + q;
        return numeric({
          prompt: `이차함수 $y = ${vf(a, p, 0)} + q$의 그래프가 점 ${ptJ(s, t, "을/를")} 지날 때, $q$의 값을 구하세요.`,
          answer: q,
          hints: [`$x = ${num(s)}$, $y = ${num(t)}$${josaOnly(t, "을/를")} 식에 넣어요.`, "괄호 안을 먼저 계산하고 제곱해요."],
          explain: `$${num(t)} = ${calc(a, s - p)} + q = ${num(a * (s - p) ** 2)} + q$이니 ${josa(`$q = ${num(q)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "y-intercept",
      title: "y축과 만나는 점",
      level: 2,
      make: (r) => {
        const a = lead(r);
        const p = r.nonzero(-4, 4);
        const q = r.int(-9, 9);
        const y = a * p * p + q;
        need(y !== q && y !== 0);
        return numeric({
          prompt: `${fn(a, 0, 0)}의 그래프를 평행이동하였더니 꼭짓점이 ${ptJ(p, q, "이/가")} 되었어요. 이 그래프가 $y$축과 만나는 점의 $y$좌표를 구하세요.`,
          answer: y,
          hints: ["먼저 평행이동한 그래프의 식을 $y = a(x - p)^2 + q$ 꼴로 써요.", "$y$축 위의 점은 $x$좌표가 0이에요."],
          explain: `식은 ${josa(fn(a, p, q), "이에요/예요")}. $x = 0$을 넣으면 ${josa(`$y = ${calc(a, -p)} ${signed(q)} = ${num(y)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "axis-from-two-points",
      title: "높이가 같은 두 점과 축",
      level: 2,
      make: (r) => {
        const a = lead(r);
        const p = r.nonzero(-6, 6);
        const d = r.int(1, 5);
        const t = r.int(-9, 9);
        need(p - d !== 0 || p + d !== 0);
        return numeric({
          prompt: `이차함수 $y = ${vf(a, 0, 0).replace("x^2", "(x - p)^2")} + q$의 그래프가 두 점 ${pt(p - d, t)}, ${ptJ(p + d, t, "을/를")} 지날 때, $p$의 값을 구하세요.`,
          answer: p,
          hints: ["두 점의 $y$좌표가 같아요. 포물선은 축에 대칭이에요.", "축은 두 점의 한가운데를 지나요."],
          explain: `높이가 같은 두 점은 축 $x = p$에 대칭이니, 축은 두 점의 $x$좌표 $${num(p - d)}$, $${num(p + d)}$의 한가운데를 지나요. ${josa(`$p = \\frac{${num(p - d)} + ${paren(p + d)}}{2} = ${num(p)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "vertex-to-vertex",
      title: "꼭짓점에서 꼭짓점으로",
      level: 2,
      make: (r) => {
        const a = lead(r);
        const [p1, q1, p2, q2] = [r.int(-6, 6), r.int(-6, 6), r.int(-6, 6), r.int(-6, 6)];
        const [m, n] = [p2 - p1, q2 - q1];
        need(m !== 0 && n !== 0 && p1 !== 0 && p2 !== 0 && m + n !== 0);
        return numeric({
          prompt: `${fn(a, p1, q1)}의 그래프를 $x$축의 방향으로 $m$만큼, $y$축의 방향으로 $n$만큼 평행이동하였더니 ${fn(a, p2, q2)}의 그래프가 되었어요. $m + n$의 값을 구하세요.`,
          answer: m + n,
          hints: ["두 그래프의 꼭짓점을 각각 구해요.", "꼭짓점이 얼마만큼 옮겨 갔는지 좌표를 빼서 구해요."],
          explain: `꼭짓점이 ${pt(p1, q1)}에서 ${ptJ(p2, q2, "으로/로")} 옮겨 갔으니 $m = ${num(p2)} - ${paren(p1)} = ${num(m)}$, ${josa(`$n = ${num(q2)} - ${paren(q1)} = ${num(n)}$`, "이에요/예요")}. ${josa(`$m + n = ${num(m + n)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "find-a-from-vertex",
      title: "꼭짓점과 한 점으로 a 구하기",
      level: 3,
      make: (r) => {
        const a = r.pick([-4, -3, -2, 2, 3, 4]);
        const p = r.nonzero(-5, 5);
        const q = r.nonzero(-8, 8);
        const s = p + r.pick([-3, -2, 2, 3]);
        const t = a * (s - p) ** 2 + q;
        return numeric({
          prompt: `꼭짓점이 ${pt(p, q)}인 포물선 $y = a(x - p)^2 + q$가 점 ${ptJ(s, t, "을/를")} 지날 때, $a$의 값을 구하세요.`,
          answer: a,
          hints: [`꼭짓점으로 $p$, $q$를 먼저 정하면 식은 $y = a${vf(1, p, q)}$ 꼴이에요.`, `이 식에 $x = ${num(s)}$, $y = ${num(t)}$${josaOnly(t, "을/를")} 넣어요.`],
          explain: `식은 $y = a${vf(1, p, q)}$ 꼴이에요. 점 ${ptJ(s, t, "을/를")} 넣으면 $${num(t)} = a \\times ${paren(s - p)}^2 ${signed(q)} = ${(s - p) ** 2}a ${signed(q)}$이니 $${(s - p) ** 2}a = ${num(t - q)}$, ${josa(`$a = ${num(a)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "translate-then-point",
      title: "옮긴 그래프 위의 점",
      level: 3,
      make: (r) => {
        const a = lead(r);
        const [p1, q1] = [r.nonzero(-4, 4), r.nonzero(-5, 5)];
        const [m, n] = [r.nonzero(-4, 4), r.nonzero(-5, 5)];
        const [p2, q2] = [p1 + m, q1 + n];
        const s = p2 + r.nonzero(-3, 3);
        const k = a * (s - p2) ** 2 + q2;
        need(p2 !== 0);
        return numeric({
          prompt: `${fn(a, p1, q1)}의 그래프를 $x$축의 방향으로 ${amount(m)}, $y$축의 방향으로 ${amount(n)} 평행이동한 그래프가 점 ${ptJ(s, "k", "을/를")} 지날 때, $k$의 값을 구하세요.`,
          answer: k,
          hints: ["꼭짓점을 먼저 옮겨요. 모양($a$)은 그대로예요.", "옮긴 그래프의 식에 점의 $x$좌표를 넣어요."],
          explain: `꼭짓점 ${ptJ(p1, q1, "이/가")} ${ptJ(p2, q2, "으로/로")} 옮겨 가니 옮긴 그래프의 식은 ${fn(a, p2, q2)} 꼴이에요. ${josa(`$x = ${num(s)}$`, "을/를")} 넣으면 ${josa(`$k = ${calc(a, s - p2)} ${signed(q2)} = ${num(k)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "wrong-statement",
      title: "옳지 않은 설명 찾기",
      level: 3,
      make: (r) => {
        const a = lead(r);
        const p = r.nonzero(-5, 5);
        const q = r.nonzero(-6, 6);
        need(Math.abs(p) !== Math.abs(q));
        const up = a > 0;
        const y0 = a * p * p + q;
        need(y0 !== q && y0 !== 0);
        const truths: [string, string][] = [
          ["vertex", `꼭짓점의 좌표는 ${ptJ(p, q, "이에요/예요")}.`],
          ["axis", `축의 방정식은 ${josa(`$x = ${num(p)}$`, "이에요/예요")}.`],
          ["convex", `${up ? "아래로" : "위로"} 볼록한 포물선이에요.`],
          ["move", `${fn(a, 0, 0)}의 그래프를 평행이동한 것이에요.`],
          ["yint", `$y$축과 점 ${pt(0, y0)}에서 만나요.`],
        ];
        const lies: [string, string, string][] = [
          ["vertex", `꼭짓점의 좌표는 ${ptJ(-p, q, "이에요/예요")}.`, `꼭짓점은 ${ptJ(p, q, "이에요/예요")}. 괄호 안이 0이 되는 $x$는 ${josa(`$${num(p)}$`, "이에요/예요")}.`],
          ["axis", `축의 방정식은 ${josa(`$x = ${num(-p)}$`, "이에요/예요")}.`, `축의 방정식은 ${josa(`$x = ${num(p)}$`, "이에요/예요")}. 괄호 안이 0이 되는 $x$를 찾아요.`],
          ["convex", `${up ? "위로" : "아래로"} 볼록한 포물선이에요.`, `$a = ${num(a)}$의 부호가 ${up ? "양" : "음"}이라 ${up ? "아래로" : "위로"} 볼록해요. 평행이동해도 모양은 그대로예요.`],
          ["move", `${fn(-a, 0, 0)}의 그래프를 평행이동한 것이에요.`, `평행이동해도 $a$는 바뀌지 않으니 ${fn(a, 0, 0)}의 그래프를 옮긴 것이에요.`],
          ["yint", `$y$축과 점 ${pt(0, q)}에서 만나요.`, `$x = 0$을 넣으면 ${josa(`$y = ${calc(a, -p)} ${signed(q)} = ${num(y0)}$`, "이니/이니")} $y$축과 점 ${pt(0, y0)}에서 만나요.`],
        ];
        const [key, lie, why] = r.pick(lies);
        const kept = r.sample(truths.filter(([k]) => k !== key), 3).map(([, t]) => t);
        return choice(r, {
          prompt: `이차함수 ${fn(a, p, q)}의 그래프에 대한 설명으로 옳지 **않은** 것은 무엇일까요?`,
          correct: lie,
          wrong: kept,
          hints: ["꼭짓점 $(p, q)$와 축 $x = p$를 먼저 읽어요.", "볼록한 방향과 폭은 $a$가 정하고, 평행이동해도 바뀌지 않아요."],
          explain: `${why} 나머지 설명은 모두 맞아요.`,
        });
      },
    },
  ],
};
export default set;
