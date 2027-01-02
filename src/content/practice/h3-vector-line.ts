import type { PracticeSet } from "@/content/types";
import { choice, josa, linear, need, num, numeric, paren, signed, type Rng } from "@/lib/practice";

const E = (s: string | number) => josa(s, "이에요/예요");
const pt = (v: (number | string)[]) => `(${v.map((x) => (typeof x === "number" ? num(x) : x)).join(", ")})`;
const VU = "\\vec{u}";
const VARS = ["x", "y", "z"];
const vec = (r: Rng, n: number, k = 5) => Array.from({ length: n }, () => r.nonzero(-k, k));
const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);
const parallel = (a: number[], b: number[]) => a.every((_, i) => a.every((__, j) => a[i] * b[j] === a[j] * b[i]));
const sub = (a: number[], b: number[]) => a.map((x, i) => x - b[i]);
/** 점 q가 점 p를 지나고 방향벡터가 u인 직선 위에 있는가 */
const onLine = (q: number[], p: number[], u: number[]) => parallel(sub(q, p), u);
const sameLine = (p1: number[], u1: number[], p2: number[], u2: number[]) => parallel(u1, u2) && onLine(p2, p1, u1);
/** (x − x₁)/u₁ 한 덩어리. 분모가 1이면 분자만, 분모는 글자(k)일 수도 있다 */
function part(v: string, x0: number, u: number | string): string {
  const top = x0 === 0 ? v : `${v} ${signed(-x0)}`;
  return u === 1 ? top : `\\frac{${top}}{${typeof u === "number" ? num(u) : u}}`;
}
/** 점 p를 지나고 방향벡터가 u인 직선: (x − x₁)/u₁ = (y − y₁)/u₂ (= (z − z₁)/u₃) */
const sym = (p: number[], u: (number | string)[]) => p.map((x, i) => part(VARS[i], x, u[i])).join(" = ");
/** ax + by + c = 0 */
const general = (a: number, b: number, c: number) => `${linear([[a, "x"], [b, "y"], [c, ""]])} = 0`;
/** x₁ + u₁t 꼴 */
const walk = (x0: number, u: number) => linear([[x0, ""], [u, "t"]]);

const set: PracticeSet = {
  conceptId: "h3-vector-line",
  templates: [
    {
      id: "walk",
      title: "방향벡터로 t걸음 걷기",
      level: 1,
      make: (r) => {
        const a = [r.int(-5, 5), r.int(-5, 5)];
        const u = vec(r, 2, 4);
        const t = r.pick([-4, -3, -2, 2, 3, 4]);
        need(a[0] !== 0 || a[1] !== 0);
        const f = (k: number, s: number) => [k * a[0] + s * u[0], k * a[1] + s * u[1]];
        const p = f(1, t);
        return choice(r, {
          prompt: `점 A$${pt(a)}$에서 방향벡터 ${josa(`$${VU} = ${pt(u)}$`, "으로/로")} $t = ${num(t)}$만큼 걸은 점 P의 좌표는 무엇일까요?`,
          correct: `$${pt(p)}$`,
          wrong: [`$${pt(f(1, 1))}$`, `$${pt(f(0, t))}$`, `$${pt(f(1, -t))}$`, `$${pt(f(t, 1))}$`, `$${pt([p[0], a[1] + u[1]])}$`],
          hints: ["$\\vec{p} = \\vec{a} + t\\vec{u}$예요.", `먼저 $${num(t)}${VU}$를 구하고 A의 좌표에 더해요.${t < 0 ? " $t$가 음수이면 뒤로 걸어요." : ""}`],
          explain: `$${num(t)}${VU} = ${pt([t * u[0], t * u[1]])}$이므로 P의 좌표는 ${E(`$(${num(a[0])} ${signed(t * u[0])},\\ ${num(a[1])} ${signed(t * u[1])}) = ${pt(p)}$`)}.`,
        });
      },
    },
    {
      id: "direction-equation",
      title: "한 점과 방향벡터로 직선 쓰기",
      level: 1,
      make: (r) => {
        const p = vec(r, 2, 7);
        const u = vec(r, 2, 6);
        need(!parallel(p, u) && Math.abs(u[0]) !== Math.abs(u[1]) && u[0] !== 1 && u[1] !== 1 && p[0] !== 1 && p[1] !== 1);
        return choice(r, {
          prompt: `점 ${josa(`$${pt(p)}$`, "을/를")} 지나고 방향벡터가 $${pt(u)}$인 직선의 방정식은 무엇일까요?`,
          correct: `$${sym(p, u)}$`,
          wrong: [`$${sym([-p[0], -p[1]], u)}$`, `$${sym(u, p)}$`, `$${sym(p, [u[1], u[0]])}$`, `$${sym([-p[0], p[1]], u)}$`],
          hints: ["$\\frac{x - x_1}{u_1} = \\frac{y - y_1}{u_2}$ 꼴이에요.", "분자에는 지나는 점, 분모에는 방향벡터가 들어가요."],
          explain: `분자는 $x - ${paren(p[0])}$, $y - ${paren(p[1])}$이고 분모는 방향벡터의 성분 $${num(u[0])}$, ${E(`$${num(u[1])}$`)}. 그래서 ${E(`$${sym(p, u)}$`)}.`,
        });
      },
    },
    {
      id: "normal-read",
      title: "직선의 법선벡터 읽기",
      level: 1,
      make: (r) => {
        const [a, b] = vec(r, 2, 7);
        const c = r.nonzero(-9, 9);
        need(Math.abs(a) !== Math.abs(b) && c !== b && c !== a);
        return choice(r, {
          prompt: `직선 $${general(a, b, c)}$의 법선벡터는 어느 것일까요?`,
          correct: `$${pt([a, b])}$`,
          wrong: [`$${pt([b, -a])}$`, `$${pt([a, -b])}$`, `$${pt([b, a])}$`, `$${pt([a, c])}$`],
          hints: ["직선 $ax + by + c = 0$의 법선벡터는 $(a, b)$예요.", "$x$와 $y$의 계수를 차례로 읽어요."],
          explain: `$x$의 계수 $${num(a)}$, $y$의 계수 ${josa(`$${num(b)}$`, "을/를")} 차례로 읽으면 ${E(`$${pt([a, b])}$`)}. ${josa(`$${pt([b, -a])}$`, "은/는")} 이 직선의 방향벡터예요.`,
        });
      },
    },
    {
      id: "point-on-line",
      title: "직선이 지나는 점의 좌표",
      level: 2,
      make: (r) => {
        const a = [r.int(-5, 5), r.int(-5, 5)];
        const u = vec(r, 2, 4);
        const t = r.pick([-3, -2, 2, 3, 4, 5]);
        const q = [a[0] + t * u[0], a[1] + t * u[1]];
        const i = r.int(0, 1);
        const shown = q.map((x, j) => (j === i ? "k" : x));
        const v = VARS[1 - i];
        return numeric({
          prompt: `점 A${josa(`$${pt(a)}$`, "을/를")} 지나고 방향벡터가 $${VU} = ${pt(u)}$인 직선이 점 ${josa(`$${pt(shown)}$`, "을/를")} 지날 때, $k$의 값은 얼마일까요?`,
          answer: q[i],
          hints: [`직선 위의 점은 $(${walk(a[0], u[0])},\\ ${walk(a[1], u[1])})$ 꼴이에요.`, `$${v}$좌표를 보고 $t$부터 구해요.`],
          explain: `$${v}$좌표에서 $${walk(a[1 - i], u[1 - i])} = ${num(q[1 - i])}$이므로 $t = ${num(t)}$, 그래서 ${E(`$k = ${num(a[i])} + ${paren(t)} \\times ${paren(u[i])} = ${num(q[i])}$`)}.`,
        });
      },
    },
    {
      id: "normal-equation",
      title: "한 점과 법선벡터로 직선 쓰기",
      level: 2,
      make: (r) => {
        const p = vec(r, 2, 6);
        const [a, b] = vec(r, 2, 5);
        const c = -(a * p[0] + b * p[1]);
        need(c !== 0 && !parallel(p, [a, b]) && Math.abs(a) !== Math.abs(b));
        return choice(r, {
          prompt: `점 ${josa(`$${pt(p)}$`, "을/를")} 지나고 법선벡터가 $\\vec{n} = ${pt([a, b])}$인 직선의 방정식은 무엇일까요?`,
          correct: `$${general(a, b, c)}$`,
          wrong: [`$${general(a, b, -c)}$`, `$${general(p[0], p[1], c)}$`, `$${general(b, -a, -(b * p[0] - a * p[1]))}$`, `$${general(a, b, 0)}$`, `$${general(a, -b, -(a * p[0] - b * p[1]))}$`],
          hints: ["$a(x - x_1) + b(y - y_1) = 0$에 넣어요.", "계수 자리에는 법선벡터, 괄호 안에는 지나는 점이 들어가요."],
          explain: `$${paren(a)} \\times (x ${signed(-p[0])}) + ${paren(b)} \\times (y ${signed(-p[1])}) = 0$을 정리하면 ${E(`$${general(a, b, c)}$`)}.`,
        });
      },
    },
    {
      id: "direction-from-general",
      title: "일반형에서 방향벡터 찾기",
      level: 2,
      make: (r) => {
        const [a, b] = vec(r, 2, 7);
        const c = r.int(-9, 9);
        need(Math.abs(a) !== Math.abs(b));
        const s = r.pick([1, -1]);
        const d = [s * b, -s * a];
        return choice(r, {
          prompt: `직선 $${general(a, b, c)}$의 방향벡터가 될 수 있는 것은 어느 것일까요?`,
          correct: `$${pt(d)}$`,
          wrong: [`$${pt([a, b])}$`, `$${pt([a, -b])}$`, `$${pt([b, a])}$`, `$${pt([-a, -b])}$`],
          hints: ["$x$, $y$의 계수를 차례로 읽으면 법선벡터예요.", "방향벡터는 법선벡터와 수직이에요. 내적이 0인 것을 찾아요."],
          explain: `법선벡터 ${josa(`$\\vec{n} = ${pt([a, b])}$`, "과/와")} 수직인 벡터를 찾아요. ${E(`$${paren(a)} \\times ${paren(d[0])} + ${paren(b)} \\times ${paren(d[1])} = 0$`)}. 그래서 ${E(`$${pt(d)}$`)}.`,
        });
      },
    },
    {
      id: "space-point-on-line",
      title: "공간의 직선 위에 있는 점",
      level: 2,
      make: (r) => {
        const a = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)];
        const u = vec(r, 3, 4);
        const t = r.pick([-2, -1, 1, 2, 3]);
        const p = a.map((x, i) => x + t * u[i]);
        need(a.filter((x) => x !== 0).length >= 2);
        const cands = [u, [p[0], p[1], p[2] + 1], a.map((x) => -x), [p[0], p[1], a[2] - t * u[2]], [p[0] + u[0], p[1], p[2]]].filter((q) => !onLine(q, a, u));
        return choice(r, {
          prompt: `직선 $${sym(a, u)}$ 위에 있는 점은 어느 것일까요?`,
          correct: `$${pt(p)}$`,
          wrong: cands.map((q) => `$${pt(q)}$`),
          hints: ["점의 좌표를 넣었을 때 세 식의 값이 모두 같아야 해요.", `이 직선은 점 $${pt(a)}$에서 방향벡터 $${pt(u)}$ 쪽으로 뻗어요.`],
          explain: `${josa(`$${pt(p)}$`, "을/를")} 넣으면 세 식의 값이 모두 ${josa(`$${num(t)}$`, "으로/로")} 같아요. 점 $${pt(a)}$에서 방향벡터 $${pt(u)}$ 쪽으로 $t = ${num(t)}$만큼 간 점이에요.`,
        });
      },
    },
    {
      id: "two-point-line",
      title: "두 점을 지나는 공간의 직선",
      level: 3,
      make: (r) => {
        const a = vec(r, 3, 5);
        const d = vec(r, 3, 4);
        const b = a.map((x, i) => x + d[i]);
        const cands: [number[], number[]][] = [
          [a, a.map((x, i) => x + b[i])],
          [d, a],
          [a.map((x) => -x), d],
          [a, b],
          [b, a],
        ];
        const wrong = cands.filter(([p, u]) => u.every((x) => x !== 0) && !sameLine(a, d, p, u)).map(([p, u]) => `$${sym(p, u)}$`);
        return choice(r, {
          prompt: `두 점 A$${pt(a)}$, B${josa(`$${pt(b)}$`, "을/를")} 지나는 직선의 방정식은 무엇일까요?`,
          correct: `$${sym(a, d)}$`,
          wrong,
          hints: ["방향벡터로 $\\overrightarrow{AB}$를 쓸 수 있어요. 끝점 − 시작점이에요.", "분자에는 지나는 점 A, 분모에는 방향벡터의 성분을 써요."],
          explain: `방향벡터는 ${E(`$\\overrightarrow{AB} = ${pt(d)}$`)}. 점 A$${pt(a)}$에서 출발하므로 ${E(`$${sym(a, d)}$`)}.`,
        });
      },
    },
    {
      id: "perpendicular-lines",
      title: "두 직선이 수직일 때",
      level: 3,
      make: (r) => {
        const slot = r.int(0, 2);
        let u: number[] = [];
        let v: number[] = [];
        let ok = false;
        for (let i = 0; i < 300 && !ok; i++) {
          u = vec(r, 3, 4);
          v = vec(r, 3, 4);
          const rest0 = dot(u, v) - u[slot] * v[slot];
          if (rest0 % v[slot] !== 0 || rest0 === 0) continue;
          u[slot] = -rest0 / v[slot];
          ok = Math.abs(u[slot]) <= 9;
        }
        need(ok && dot(u, v) === 0);
        const k = u[slot];
        const p = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)];
        const q = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)];
        const shown = u.map((x, i) => (i === slot ? "k" : x));
        const rest = dot(u, v) - k * v[slot];
        return numeric({
          prompt: `두 직선 $${sym(p, shown)}$, ${josa(`$${sym(q, v)}$`, "이/가")} 서로 수직일 때 $k$의 값은 얼마일까요?`,
          answer: k,
          hints: ["두 직선이 수직이면 방향벡터끼리 수직이에요.", `방향벡터 $${pt(shown)}$, $${pt(v)}$의 내적을 0으로 놓아요.`],
          explain: `방향벡터 $${pt(shown)}$, $${pt(v)}$의 내적이 0이어야 해요. $${linear([[v[slot], "k"], [rest, ""]])} = 0$에서 ${E(`$k = ${num(k)}$`)}.`,
        });
      },
    },
  ],
};
export default set;
