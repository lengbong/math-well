import type { PracticeSet } from "@/content/types";
import { choice, frac, josa, linear, need, num, numeric, paren, type Rng } from "@/lib/practice";

const TRI: [number, number, number][] = [
  [3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [20, 21, 29],
];
const QUAD: [number, number, number, number][] = [
  [1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [3, 4, 12, 13], [2, 4, 4, 6], [3, 6, 6, 9], [2, 10, 11, 15], [4, 6, 12, 14],
];
const E = (s: string | number) => josa(s, "이에요/예요");
const ar = (s: string) => `\\overrightarrow{${s}}`;
const pt = (v: number[]) => `(${v.map(num).join(", ")})`;
const fpt = (v: number[], d: number) => `\\left(${v.map((x) => frac(x, d)).join(", ")}\\right)`;
const VA = "\\vec{a}";
const VB = "\\vec{b}";
const sgn = (r: Rng, x: number) => (r.bool() ? x : -x);
const vec2 = (r: Rng, k = 6): [number, number] => [r.nonzero(-k, k), r.nonzero(-k, k)];
/** 크기가 정수인 평면벡터(순서·부호를 섞는다)와 그 크기 */
function tri2(r: Rng): [[number, number], number] {
  const [a, b, c] = r.pick(TRI);
  const v: [number, number] = r.bool() ? [sgn(r, a), sgn(r, b)] : [sgn(r, b), sgn(r, a)];
  return [v, c];
}
function quad3(r: Rng): [number[], number] {
  const q = r.pick(QUAD);
  return [r.shuffle(q.slice(0, 3)).map((x) => sgn(r, x)), q[3]];
}
const sqs = (v: number[]) => v.map((x) => x * x).join(" + ");

const set: PracticeSet = {
  conceptId: "h3-vector-components",
  templates: [
    {
      id: "magnitude",
      title: "평면벡터의 크기",
      level: 1,
      make: (r) => {
        const [v, c] = tri2(r);
        const pos = r.bool();
        return numeric({
          prompt: pos ? `점 P$${pt(v)}$의 위치벡터 $${ar("OP")}$의 크기는 얼마일까요?` : `$${VA} = ${pt(v)}$의 크기 $|${VA}|$는 얼마일까요?`,
          answer: c,
          hints: [pos ? "위치벡터의 성분은 끝점 P의 좌표와 같아요." : "가로 계단과 세로 계단이 직각으로 만나요.", "크기는 $\\sqrt{(x\\text{성분})^2 + (y\\text{성분})^2}$이에요."],
          explain: `${E(`$\\sqrt{${sqs(v)}} = \\sqrt{${c * c}} = ${c}$`)}. 성분이 음수여도 제곱하면 양수예요.`,
        });
      },
    },
    {
      id: "two-point-vector",
      title: "두 점 사이의 벡터",
      level: 1,
      make: (r) => {
        const a = vec2(r, 7);
        const b = vec2(r, 7);
        const d = [b[0] - a[0], b[1] - a[1]];
        need(d[0] !== 0 && d[1] !== 0 && Math.abs(d[0]) !== Math.abs(d[1]));
        return choice(r, {
          prompt: `두 점 A$${pt(a)}$, B$${pt(b)}$에 대하여 $${ar("AB")}$를 성분으로 나타내면 무엇일까요?`,
          correct: `$${pt(d)}$`,
          wrong: [`$${pt([-d[0], -d[1]])}$`, `$${pt([a[0] + b[0], a[1] + b[1]])}$`, `$${pt([d[0], -d[1]])}$`, `$${pt([d[1], d[0]])}$`, `$${pt([-d[0], d[1]])}$`],
          hints: ["끝점의 좌표에서 시작점의 좌표를 빼요.", `$${ar("AB")}$의 끝점은 B, 시작점은 A예요.`],
          explain: `${E(`$${ar("AB")} = (${num(b[0])} - ${paren(a[0])},\\ ${num(b[1])} - ${paren(a[1])}) = ${pt(d)}$`)}. A − B로 계산하면 반대 방향인 $${ar("BA")}$가 나와요.`,
        });
      },
    },
    {
      id: "linear-combination",
      title: "성분으로 더하고 빼고 늘이기",
      level: 1,
      make: (r) => {
        const a = vec2(r, 5);
        const b = vec2(r, 5);
        const m = r.pick([1, 2, 3, -2]);
        const n = r.pick([-3, -2, -1, 1, 2]);
        need(m !== 1 || n !== 1);
        const f = (p: number, q: number) => [p * a[0] + q * b[0], p * a[1] + q * b[1]];
        const res = f(m, n);
        const expr = linear([[m, VA], [n, VB]]);
        return choice(r, {
          prompt: `$${VA} = ${pt(a)}$, $${VB} = ${pt(b)}$일 때 $${expr}$는 무엇일까요?`,
          correct: `$${pt(res)}$`,
          wrong: [`$${pt(f(m, -n))}$`, `$${pt(f(1, n))}$`, `$${pt(f(m, n > 0 ? 1 : -1))}$`, `$${pt([res[0], m * a[1] - n * b[1]])}$`, `$${pt(f(-m, n))}$`],
          hints: ["$x$성분은 $x$성분끼리, $y$성분은 $y$성분끼리 계산해요.", "실수배는 두 성분에 모두 곱해요."],
          explain: `$x$성분은 $${m} \\times ${paren(a[0])} ${n > 0 ? "+" : "-"} ${Math.abs(n)} \\times ${paren(b[0])} = ${num(res[0])}$, $y$성분은 $${m} \\times ${paren(a[1])} ${n > 0 ? "+" : "-"} ${Math.abs(n)} \\times ${paren(b[1])} = ${num(res[1])}$, 그래서 ${E(`$${pt(res)}$`)}.`,
        });
      },
    },
    {
      id: "find-endpoint",
      title: "벡터에서 점의 좌표 찾기",
      level: 2,
      make: (r) => {
        const a = vec2(r, 7);
        const d = vec2(r, 6);
        const b = [a[0] + d[0], a[1] + d[1]];
        need(Math.abs(d[0]) !== Math.abs(d[1]));
        const askB = r.bool();
        const known = askB ? a : b;
        const ans = askB ? b : a;
        const other = askB ? [a[0] - d[0], a[1] - d[1]] : [b[0] + d[0], b[1] + d[1]];
        return choice(r, {
          prompt: `$${ar("AB")} = ${pt(d)}$이고 점 ${askB ? "A" : "B"}의 좌표가 $${pt(known)}$일 때, 점 ${askB ? "B" : "A"}의 좌표는 무엇일까요?`,
          correct: `$${pt(ans)}$`,
          wrong: [`$${pt(other)}$`, `$${pt([known[0] + d[1], known[1] + d[0]])}$`, `$${pt([ans[0], other[1]])}$`, `$${pt([other[0], ans[1]])}$`, `$${pt(d)}$`],
          hints: [`$${ar("AB")}$는 (B의 좌표) − (A의 좌표)예요.`, askB ? "A에서 벡터만큼 움직이면 B예요." : "B에서 벡터를 거꾸로 되돌아가면 A예요."],
          explain: askB
            ? `B는 A에서 $${pt(d)}$만큼 움직인 점이에요. ${E(`$(${num(a[0])} + ${paren(d[0])},\\ ${num(a[1])} + ${paren(d[1])}) = ${pt(b)}$`)}.`
            : `(B의 좌표) − (A의 좌표) $= ${pt(d)}$이니 A는 B에서 벡터를 뺀 점이에요. ${E(`$(${num(b[0])} - ${paren(d[0])},\\ ${num(b[1])} - ${paren(d[1])}) = ${pt(a)}$`)}.`,
        });
      },
    },
    {
      id: "unknown-component",
      title: "크기에서 성분 찾기",
      level: 2,
      make: (r) => {
        const space = r.bool();
        if (!space) {
          const [a, b, c] = r.pick(TRI);
          const [k, other] = r.bool() ? [a, sgn(r, b)] : [b, sgn(r, a)];
          const first = r.bool();
          return numeric({
            prompt: `$${VA} = ${first ? `(k, ${num(other)})` : `(${num(other)}, k)`}$의 크기가 ${c}일 때, 양수 $k$의 값은 얼마일까요?`,
            answer: k,
            hints: ["크기의 제곱은 성분의 제곱의 합이에요.", `${E(`$k^2 + ${other * other} = ${c * c}$`)}.`],
            explain: `$k^2 + ${paren(other)}^2 = ${c}^2$에서 ${E(`$k^2 = ${c * c} - ${other * other} = ${k * k}$`)}. $k$는 양수이므로 ${E(`$k = ${k}$`)}.`,
          });
        }
        const [v, c] = quad3(r);
        const k = Math.abs(v[0]);
        return numeric({
          prompt: `공간벡터 $${VA} = (k, ${num(v[1])}, ${num(v[2])})$의 크기가 ${c}일 때, 양수 $k$의 값은 얼마일까요?`,
          answer: k,
          hints: ["공간벡터의 크기의 제곱은 세 성분의 제곱의 합이에요.", `${E(`$k^2 + ${v[1] * v[1]} + ${v[2] * v[2]} = ${c * c}$`)}.`],
          explain: `$k^2 + ${v[1] * v[1]} + ${v[2] * v[2]} = ${c * c}$에서 ${E(`$k^2 = ${k * k}$`)}. $k$는 양수이므로 ${E(`$k = ${k}$`)}.`,
        });
      },
    },
    {
      id: "section-point",
      title: "내분점의 위치벡터",
      level: 2,
      make: (r) => {
        const [m, n] = r.pick([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [1, 4], [4, 1]]);
        const s = m + n;
        const a: [number, number] = [r.int(-6, 6), r.int(-6, 6)];
        const d = [s * r.nonzero(-2, 2), s * r.nonzero(-2, 2)];
        const b = [a[0] + d[0], a[1] + d[1]];
        const p = [(m * b[0] + n * a[0]) / s, (m * b[1] + n * a[1]) / s];
        return choice(r, {
          prompt: `두 점 A$${pt(a)}$, B$${pt(b)}$에 대하여 선분 AB를 ${josa(`$${m} : ${n}$`, "으로/로")} 내분하는 점 P의 좌표는 무엇일까요?`,
          correct: `$${pt(p)}$`,
          wrong: [
            `$${pt([(n * b[0] + m * a[0]) / s, (n * b[1] + m * a[1]) / s])}$`,
            `$${fpt([a[0] + b[0], a[1] + b[1]], 2)}$`,
            `$${fpt([m * b[0] - n * a[0], m * b[1] - n * a[1]], s)}$`,
            `$${fpt([m * b[0] + n * a[0], m * b[1] + n * a[1]], m * n)}$`,
          ],
          hints: [`$\\vec{p} = \\frac{${linear([[m, VB], [n, VA]])}}{${m} + ${n}}$ 꼴로 계산해요.`, `${josa(`$${m}$`, "은/는")} B의 좌표에, ${josa(`$${n}$`, "은/는")} A의 좌표에 곱해요.`],
          explain: `$x = \\frac{${m} \\times ${paren(b[0])} + ${n} \\times ${paren(a[0])}}{${s}} = ${num(p[0])}$, $y = \\frac{${m} \\times ${paren(b[1])} + ${n} \\times ${paren(a[1])}}{${s}} = ${num(p[1])}$, 그래서 P${E(`$${pt(p)}$`)}.`,
        });
      },
    },
    {
      id: "centroid",
      title: "삼각형의 무게중심",
      level: 2,
      make: (r) => {
        const a = vec2(r, 7);
        const b = vec2(r, 7);
        const g0 = [r.int(-4, 4), r.int(-4, 4)];
        const c = [3 * g0[0] - a[0] - b[0], 3 * g0[1] - a[1] - b[1]];
        const s = [a[0] + b[0] + c[0], a[1] + b[1] + c[1]];
        need(Math.abs(c[0]) <= 9 && Math.abs(c[1]) <= 9 && (s[0] !== 0 || s[1] !== 0));
        need((b[0] - a[0]) * (c[1] - a[1]) !== (b[1] - a[1]) * (c[0] - a[0]));
        const g = [s[0] / 3, s[1] / 3];
        return choice(r, {
          prompt: `세 점 A$${pt(a)}$, B$${pt(b)}$, C${josa(`$${pt(c)}$`, "을/를")} 꼭짓점으로 하는 삼각형 ABC의 무게중심의 좌표는 무엇일까요?`,
          correct: `$${pt(g)}$`,
          wrong: [`$${fpt(s, 2)}$`, `$${pt(s)}$`, `$${fpt([a[0] + b[0], a[1] + b[1]], 2)}$`, `$${pt([g[0], -g[1]])}$`, `$${pt([g[0] + 1, g[1]])}$`],
          hints: ["무게중심의 위치벡터는 $\\frac{\\vec{a} + \\vec{b} + \\vec{c}}{3}$이에요.", "$x$좌표끼리, $y$좌표끼리 세 개를 더해 3으로 나눠요."],
          explain: `$x = \\frac{${num(a[0])} + ${paren(b[0])} + ${paren(c[0])}}{3} = ${num(g[0])}$, $y = \\frac{${num(a[1])} + ${paren(b[1])} + ${paren(c[1])}}{3} = ${num(g[1])}$, 그래서 ${E(`$${pt(g)}$`)}.`,
        });
      },
    },
    {
      id: "space-distance",
      title: "공간의 두 점 사이의 벡터의 크기",
      level: 3,
      make: (r) => {
        const [d, len] = quad3(r);
        const a = [r.int(-5, 5), r.int(-5, 5), r.int(-5, 5)];
        const b = a.map((x, i) => x + d[i]);
        return numeric({
          prompt: `좌표공간의 두 점 A$${pt(a)}$, B$${pt(b)}$에 대하여 $|${ar("AB")}|$는 얼마일까요?`,
          answer: len,
          hints: [`먼저 $${ar("AB")}$를 성분으로 나타내요. 끝점 − 시작점이에요.`, "공간벡터의 크기는 세 성분의 제곱의 합의 제곱근이에요."],
          explain: `$${ar("AB")} = ${pt(d)}$이고 ${E(`$|${ar("AB")}| = \\sqrt{${sqs(d)}} = \\sqrt{${len * len}} = ${len}$`)}.`,
        });
      },
    },
    {
      id: "decompose",
      title: "두 벡터로 나타내기",
      level: 3,
      make: (r) => {
        const a = vec2(r, 4);
        const b = vec2(r, 4);
        const m = r.nonzero(-3, 3);
        const n = r.nonzero(-3, 3);
        const c = [m * a[0] + n * b[0], m * a[1] + n * b[1]];
        need(a[0] * b[1] !== a[1] * b[0] && m + n !== 0 && m !== n && (c[0] !== 0 || c[1] !== 0));
        return numeric({
          prompt: `$${VA} = ${pt(a)}$, $${VB} = ${pt(b)}$, $\\vec{c} = ${pt(c)}$일 때, $\\vec{c} = m${VA} + n${VB}$를 만족시키는 실수 $m$, $n$에 대하여 $m + n$의 값은 얼마일까요?`,
          answer: m + n,
          hints: ["두 벡터가 같으면 $x$성분끼리, $y$성분끼리 같아요.", `$${linear([[a[0], "m"], [b[0], "n"]])} = ${num(c[0])}$, ${josa(`$${linear([[a[1], "m"], [b[1], "n"]])} = ${num(c[1])}$`, "을/를")} 연립해요.`],
          explain: `$x$성분에서 $${linear([[a[0], "m"], [b[0], "n"]])} = ${num(c[0])}$, $y$성분에서 ${E(`$${linear([[a[1], "m"], [b[1], "n"]])} = ${num(c[1])}$`)}. 연립해서 풀면 $m = ${num(m)}$, $n = ${num(n)}$이므로 ${E(`$m + n = ${num(m + n)}$`)}.`,
        });
      },
    },
  ],
};
export default set;
