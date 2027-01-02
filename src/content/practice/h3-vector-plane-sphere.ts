import type { PracticeSet } from "@/content/types";
import { choice, josa, linear, need, num, numeric, paren, signed, type Rng } from "@/lib/practice";

/** a² + b² + c² = d² */
const QUAD: [number, number, number, number][] = [
  [1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [3, 4, 12, 13], [2, 4, 4, 6], [3, 6, 6, 9],
];
const E = (s: string | number) => josa(s, "이에요/예요");
const pt = (v: (number | string)[]) => `(${v.map((x) => (typeof x === "number" ? num(x) : x)).join(", ")})`;
const vec = (r: Rng, k = 5) => [r.nonzero(-k, k), r.nonzero(-k, k), r.nonzero(-k, k)];
const point = (r: Rng, k = 4) => [r.int(-k, k), r.int(-k, k), r.int(-k, k)];
const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);
const parallel = (a: number[], b: number[]) => a.every((_, i) => a.every((__, j) => a[i] * b[j] === a[j] * b[i]));
function quad(r: Rng): [number[], number] {
  const q = r.pick(QUAD);
  return [r.shuffle(q.slice(0, 3)).map((x) => (r.bool() ? x : -x)), q[3]];
}
/** 평면 ax + by + cz + d = 0 */
const plane = (n: number[], d: number) => `${linear([[n[0], "x"], [n[1], "y"], [n[2], "z"], [d, ""]])} = 0`;
/** 점 p를 지나고 법선벡터가 n인 평면의 [n, d] */
const through = (n: number[], p: number[]): [number[], number] => [n, -dot(n, p)];
/** 두 식이 같은 평면인가(계수 넷이 비례) */
const samePlane = (a: [number[], number], b: [number[], number]) => parallel([...a[0], a[1]], [...b[0], b[1]]);
const sq = (v: string, a: number) => (a === 0 ? `${v}^2` : `(${v} ${signed(-a)})^2`);
const sphere = (c: number[], rhs: number | string) => `${sq("x", c[0])} + ${sq("y", c[1])} + ${sq("z", c[2])} = ${rhs}`;
const expanded = (c: number[], k: number | null) =>
  `${linear([[1, "x^2"], [1, "y^2"], [1, "z^2"], [-2 * c[0], "x"], [-2 * c[1], "y"], [-2 * c[2], "z"], [k ?? 0, ""]])}${k === null ? " + k" : ""} = 0`;
const sqs = (v: number[]) => v.map((x) => x * x).join(" + ");

const set: PracticeSet = {
  conceptId: "h3-vector-plane-sphere",
  templates: [
    {
      id: "normal-read",
      title: "평면의 법선벡터 읽기",
      level: 1,
      make: (r) => {
        const n = vec(r, 7);
        const d = r.nonzero(-9, 9);
        const cands = [[n[1], n[2], d], [n[0], n[1], d], [n[2], n[1], n[0]], [n[0], -n[1], n[2]], [n[0], n[1], -n[2]]].filter((v) => !parallel(v, n));
        return choice(r, {
          prompt: `평면 $${plane(n, d)}$의 법선벡터는 어느 것일까요?`,
          correct: `$${pt(n)}$`,
          wrong: cands.map((v) => `$${pt(v)}$`),
          hints: ["평면 $ax + by + cz + d = 0$의 법선벡터는 $(a, b, c)$예요.", "$x$, $y$, $z$의 계수를 차례로 읽어요. 상수항은 넣지 않아요."],
          explain: `$x$, $y$, $z$의 계수를 차례로 읽으면 ${E(`$${pt(n)}$`)}. 상수항 ${josa(`$${num(d)}$`, "은/는")} 법선벡터와 상관없어요.`,
        });
      },
    },
    {
      id: "radius-through-point",
      title: "중심과 지나는 점으로 반지름 구하기",
      level: 1,
      make: (r) => {
        const origin = r.bool(0.3);
        const c = origin ? [0, 0, 0] : point(r);
        const [d, rad] = quad(r);
        const p = c.map((x, i) => x + d[i]);
        return numeric({
          prompt: `${origin ? "중심이 원점" : `중심이 C$${pt(c)}$`}이고 점 ${josa(`$${pt(p)}$`, "을/를")} 지나는 구의 반지름은 얼마일까요?`,
          answer: rad,
          hints: ["반지름은 중심에서 구 위의 점까지 가는 벡터의 크기예요.", origin ? "원점에서 그 점까지의 거리를 구해요." : "중심에서 그 점까지 가는 벡터의 성분부터 구해요."],
          explain: `중심에서 그 점까지 가는 벡터는 $${pt(d)}$이고 크기는 ${E(`$\\sqrt{${sqs(d)}} = \\sqrt{${rad * rad}} = ${rad}$`)}. 이 값이 반지름이에요.`,
        });
      },
    },
    {
      id: "point-on-plane",
      title: "평면 위에 있는 점 고르기",
      level: 1,
      make: (r) => {
        const n = vec(r, 4);
        const p = point(r, 5);
        const d = -dot(n, p);
        const val = (q: number[]) => dot(n, q) + d;
        const cands = [
          [p[0] + 1, p[1], p[2]],
          [p[0], p[1] - 1, p[2]],
          p.map((x) => -x),
          n,
          [p[0], p[1], p[2] + 2],
          [p[1], p[0], p[2]],
        ].filter((q) => val(q) !== 0);
        need(p.filter((x) => x !== 0).length >= 2);
        return choice(r, {
          prompt: `평면 $${plane(n, d)}$ 위에 있는 점은 어느 것일까요?`,
          correct: `$${pt(p)}$`,
          wrong: cands.map((q) => `$${pt(q)}$`),
          hints: ["점의 좌표를 식에 넣어 0이 되는지 확인해요.", "좌표 하나만 달라도 값이 달라져요. 보기를 하나씩 넣어 봐요."],
          explain: `${josa(`$${pt(p)}$`, "을/를")} 넣으면 ${E(`$${n.map((x, i) => `${paren(x)} \\times ${paren(p[i])}`).join(" + ")} ${signed(d)} = 0$`)}. 다른 점들은 넣었을 때 0이 되지 않아요.`,
        });
      },
    },
    {
      id: "plane-equation",
      title: "한 점과 법선벡터로 평면 쓰기",
      level: 2,
      make: (r) => {
        const n = vec(r, 4);
        const p = vec(r, 5);
        const right = through(n, p);
        need(right[1] !== 0);
        const cands: [number[], number][] = [
          [n, -right[1]],
          [p, right[1]],
          [n, 0],
          [p, -dot(p, p)],
          [n, -(n[0] * p[0] - n[1] * p[1] + n[2] * p[2])],
        ];
        const wrong = cands.filter((c) => !samePlane(c, right)).map(([m, d]) => `$${plane(m, d)}$`);
        return choice(r, {
          prompt: `점 ${josa(`$${pt(p)}$`, "을/를")} 지나고 법선벡터가 $${pt(n)}$인 평면의 방정식은 무엇일까요?`,
          correct: `$${plane(n, right[1])}$`,
          wrong,
          hints: ["$a(x - x_1) + b(y - y_1) + c(z - z_1) = 0$에 넣어요.", "계수 자리에는 법선벡터, 괄호 안에는 지나는 점이 들어가요."],
          explain: `$${paren(n[0])} \\times (x ${signed(-p[0])}) + ${paren(n[1])} \\times (y ${signed(-p[1])}) + ${paren(n[2])} \\times (z ${signed(-p[2])}) = 0$을 정리하면 ${E(`$${plane(n, right[1])}$`)}.`,
        });
      },
    },
    {
      id: "plane-unknown",
      title: "평면이 지나는 점의 좌표",
      level: 2,
      make: (r) => {
        const slot = r.int(0, 2);
        let n: number[] = [];
        let a: number[] = [];
        let q: number[] = [];
        let ok = false;
        for (let i = 0; i < 300 && !ok; i++) {
          n = vec(r, 3);
          a = point(r);
          q = point(r, 5);
          const rest = dot(n, q.map((x, j) => (j === slot ? 0 : x - a[j])));
          if (rest % n[slot] !== 0) continue;
          q[slot] = a[slot] - rest / n[slot];
          ok = Math.abs(q[slot]) <= 12 && a.some((x) => x !== 0) && q.some((x, j) => j !== slot && x !== a[j]);
        }
        need(ok && dot(n, q.map((x, j) => x - a[j])) === 0);
        const shown = q.map((x, j) => (j === slot ? "k" : x));
        const diff = q.map((x, j) => (j === slot ? `k ${signed(-a[j])}`.trim() : num(x - a[j])));
        return numeric({
          prompt: `점 A${josa(`$${pt(a)}$`, "을/를")} 지나고 법선벡터가 $${pt(n)}$인 평면이 점 ${josa(`$${pt(shown)}$`, "을/를")} 지날 때, $k$의 값은 얼마일까요?`,
          answer: q[slot],
          hints: ["평면 위의 점 P에 대하여 $\\overrightarrow{AP}$는 법선벡터와 수직이에요.", "A에서 그 점까지 가는 벡터를 성분으로 쓰고, 법선벡터와의 내적을 0으로 놓아요."],
          explain: `A에서 그 점까지 가는 벡터는 $${pt(diff)}$ 꼴이에요. 법선벡터와의 내적이 0이어야 하므로 $${linear([[n[slot], "k"], [dot(n, q.map((x, j) => (j === slot ? -a[j] : x - a[j]))), ""]])} = 0$, 그래서 ${E(`$k = ${num(q[slot])}$`)}.`,
        });
      },
    },
    {
      id: "sphere-center-expanded",
      title: "펼쳐진 식에서 중심과 반지름 찾기",
      level: 2,
      make: (r) => {
        const c = vec(r, 4);
        const rad = r.int(2, 6);
        const ss = dot(c, c);
        const k = ss - rad * rad;
        need(k !== 0);
        const neg = c.map((x) => -x);
        const opt = (v: number[], x: number) => `중심 $${pt(v)}$, 반지름 $${x}$`;
        return choice(r, {
          prompt: `구 $${expanded(c, k)}$의 중심과 반지름은 무엇일까요?`,
          correct: opt(c, rad),
          wrong: [opt(neg, rad), opt(c, rad * rad), opt(c.map((x) => -2 * x), rad), opt(neg, rad * rad), opt(c.map((x) => 2 * x), rad)],
          hints: ["$x$끼리, $y$끼리, $z$끼리 모아 완전제곱식으로 묶어요.", "괄호 안이 $+$이면 중심의 좌표는 음수예요. 우변은 반지름의 제곱이에요."],
          explain: `완전제곱식으로 묶으면 ${E(`$${sphere(c, `${ss} ${signed(-k)}`)} = ${rad * rad}$`)}. 그래서 중심은 $${pt(c)}$, 반지름은 ${E(`$${rad}$`)}.`,
        });
      },
    },
    {
      id: "vector-sphere",
      title: "벡터로 쓴 구의 방정식",
      level: 2,
      make: (r) => {
        const c = point(r, 6);
        const rad = r.int(2, 9);
        need(c.filter((x) => x !== 0).length >= 2);
        const neg = c.map((x) => -x);
        return choice(r, {
          prompt: `점 C$${pt(c)}$의 위치벡터를 $\\vec{c}$, 점 P$(x, y, z)$의 위치벡터를 $\\vec{p}$라 해요. ${josa(`$|\\vec{p} - \\vec{c}| = ${rad}$`, "을/를")} 만족시키는 점 P 전체가 나타내는 도형의 방정식은 무엇일까요?`,
          correct: `$${sphere(c, rad * rad)}$`,
          wrong: [`$${sphere(c, rad)}$`, `$${sphere(neg, rad * rad)}$`, `$${sphere(neg, rad)}$`, `$${sphere(c, 2 * rad)}$`],
          hints: ["$|\\vec{p} - \\vec{c}|$는 C에서 P까지의 거리예요. 이 거리가 일정한 점들의 모임은 구예요.", "양변을 제곱하고 성분으로 풀어 써요."],
          explain: `C에서 거리가 ${rad}인 점들의 모임이니 중심이 C, 반지름이 ${rad}인 구예요. 양변을 제곱해 성분으로 쓰면 ${E(`$${sphere(c, rad * rad)}$`)}.`,
        });
      },
    },
    {
      id: "sphere-constant",
      title: "반지름에서 상수 찾기",
      level: 3,
      make: (r) => {
        const c = vec(r, 4);
        const rad = r.int(2, 7);
        const ss = dot(c, c);
        const k = ss - rad * rad;
        need(k !== 0);
        return numeric({
          prompt: `구 $${expanded(c, null)}$의 반지름이 ${rad}일 때, 상수 $k$의 값은 얼마일까요?`,
          answer: k,
          hints: ["완전제곱식으로 묶어 우변을 $k$로 나타내요.", "우변은 반지름이 아니라 반지름의 제곱이에요."],
          explain: `완전제곱식으로 묶으면 $${sphere(c, `${ss} - k`)}$ 꼴이 돼요. 우변이 $${rad}^2 = ${rad * rad}$이어야 하므로 $${ss} - k = ${rad * rad}$, ${E(`$k = ${num(k)}$`)}.`,
        });
      },
    },
    {
      id: "tangent-plane",
      title: "구에 접하는 평면",
      level: 3,
      make: (r) => {
        const origin = r.bool(0.35);
        const c = origin ? [0, 0, 0] : point(r, 3);
        const [d, rad] = quad(r);
        const a = c.map((x, i) => x + d[i]);
        const right = through(d, a);
        need(right[1] !== 0 && a.every((x) => x !== 0));
        const cands: [number[], number][] = [
          through(a, a),
          through(d, c),
          [d, -right[1]],
          through(a, c),
          [d, -rad * rad],
          [d, rad],
          [d, -rad],
        ];
        const wrong = cands.filter((p) => p[0].some((x) => x !== 0) && !samePlane(p, right)).map(([n, k]) => `$${plane(n, k)}$`);
        return choice(r, {
          prompt: `구 $${sphere(c, rad * rad)}$ 위의 점 A$${pt(a)}$에서 이 구에 접하는 평면의 방정식은 무엇일까요?`,
          correct: `$${plane(d, right[1])}$`,
          wrong,
          hints: ["접하는 평면의 법선벡터는 중심 C에서 접점 A로 가는 벡터 $\\overrightarrow{CA}$예요.", "법선벡터를 구한 다음, 점 A를 지나는 평면의 방정식을 써요."],
          explain: `중심은 $${pt(c)}$이므로 법선벡터는 ${E(`$\\overrightarrow{CA} = ${pt(d)}$`)}. 점 A를 지나므로 $${paren(d[0])} \\times (x ${signed(-a[0])}) + ${paren(d[1])} \\times (y ${signed(-a[1])}) + ${paren(d[2])} \\times (z ${signed(-a[2])}) = 0$, 정리하면 ${E(`$${plane(d, right[1])}$`)}.`,
        });
      },
    },
  ],
};
export default set;
