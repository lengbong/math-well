import type { PracticeSet } from "@/content/types";
import { choice, frac, josa, linear, need, num, numeric, paren, signed, sqrtTex, type Rng } from "@/lib/practice";

type V3 = [number, number, number];
/** a² + b² + c² = d² */
const QUAD: [number, number, number, number][] = [
  [1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [3, 4, 12, 13], [2, 4, 4, 6], [3, 6, 6, 9], [2, 10, 11, 15], [4, 6, 12, 14],
];
/** 길이가 정수인 차이 벡터(순서·부호를 섞는다)와 그 길이 */
function quad(r: Rng): [V3, number] {
  const q = r.pick(QUAD);
  const v = r.shuffle(q.slice(0, 3)).map((x) => (r.bool() ? x : -x)) as V3;
  return [v, q[3]];
}
const pt = (v: number[]) => `(${v.map(num).join(", ")})`;
const fpt = (v: number[], d: number) => `\\left(${v.map((x) => frac(x, d)).join(", ")}\\right)`;
const point = (r: Rng, lo = -5, hi = 5): V3 => [r.int(lo, hi), r.int(lo, hi), r.int(lo, hi)];
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
const E = (s: string) => josa(s, "이에요/예요");
/** (x − a)² 꼴 */
const sq = (v: string, a: number) => (a === 0 ? `${v}^2` : `(${v} ${signed(-a)})^2`);
const sphere = (c: V3, rhs: number | string) => `${sq("x", c[0])} + ${sq("y", c[1])} + ${sq("z", c[2])} = ${rhs}`;
/** 펼친 꼴: x² + y² + z² − 2ax − 2by − 2cz + k = 0 (k를 글자로 둘 수도 있다) */
const expanded = (c: V3, k: number | null) =>
  `${linear([[1, "x^2"], [1, "y^2"], [1, "z^2"], [-2 * c[0], "x"], [-2 * c[1], "y"], [-2 * c[2], "z"], [k ?? 0, ""]])}${k === null ? " + k" : ""} = 0`;
const PLANES = [
  { name: "xy평면", i: 2, v: "z" },
  { name: "yz평면", i: 0, v: "x" },
  { name: "zx평면", i: 1, v: "y" },
];

const set: PracticeSet = {
  conceptId: "h3-space-coordinates",
  templates: [
    {
      id: "foot-on-plane",
      title: "좌표평면에 내린 수선의 발",
      level: 1,
      make: (r) => {
        const p: V3 = [r.nonzero(-9, 9), r.nonzero(-9, 9), r.nonzero(-9, 9)];
        const pl = r.pick(PLANES);
        const zero = (i: number) => p.map((x, j) => (j === i ? 0 : x));
        return choice(r, {
          prompt: `점 P$${pt(p)}$에서 ${pl.name}에 내린 수선의 발의 좌표는 무엇일까요?`,
          correct: `$${pt(zero(pl.i))}$`,
          wrong: [
            `$${pt(zero((pl.i + 1) % 3))}$`,
            `$${pt(zero((pl.i + 2) % 3))}$`,
            `$${pt(p.map((x, j) => (j === pl.i ? -x : x)))}$`,
            `$${pt(p.map((x, j) => (j === pl.i ? x : 0)))}$`,
          ],
          hints: [`${pl.name} 위의 점은 $${pl.v}$좌표가 0이에요.`, "수직으로 내려가면 나머지 두 좌표는 그대로예요."],
          explain: `${pl.name}에 수직으로 내리면 $${pl.v}$좌표만 0이 되고 나머지 두 좌표는 그대로예요. 그래서 ${E(`$${pt(zero(pl.i))}$`)}.`,
        });
      },
    },
    {
      id: "distance",
      title: "두 점 사이의 거리",
      level: 1,
      make: (r) => {
        const [d, len] = quad(r);
        const a = point(r);
        const b = add(a, d);
        return numeric({
          prompt: `두 점 A$${pt(a)}$, B$${pt(b)}$ 사이의 거리는 얼마일까요?`,
          answer: len,
          hints: ["좌표마다 차를 구해요. 그 세 수가 상자의 가로·세로·높이예요.", "(거리)$^2$ = 가로$^2$ + 세로$^2$ + 높이$^2$이에요."],
          explain: `좌표의 차는 $${num(d[0])}$, $${num(d[1])}$, ${E(`$${num(d[2])}$`)}. ${E(`$\\sqrt{${d.map((x) => x * x).join(" + ")}} = \\sqrt{${len * len}} = ${len}$`)}.`,
        });
      },
    },
    {
      id: "sphere-read",
      title: "구의 중심과 반지름 읽기",
      level: 1,
      make: (r) => {
        const c = point(r, -6, 6);
        const rad = r.int(2, 9);
        need(c.filter((x) => x !== 0).length >= 2);
        const neg = c.map((x) => -x);
        const opt = (v: number[], k: number | string) => `중심 $${pt(v)}$, 반지름 $${k}$`;
        return choice(r, {
          prompt: `구 $${sphere(c, rad * rad)}$의 중심과 반지름은 무엇일까요?`,
          correct: opt(c, rad),
          wrong: [opt(neg, rad), opt(c, rad * rad), opt(neg, rad * rad), opt([c[0], c[1], -c[2]], rad), opt([-c[0], c[1], c[2]], rad)],
          hints: ["$(x - a)^2 + (y - b)^2 + (z - c)^2 = r^2$과 견주어요.", "괄호 안이 $+$이면 중심의 좌표는 음수예요. 우변은 반지름의 제곱이에요."],
          explain: `$(x - a)^2 + (y - b)^2 + (z - c)^2 = r^2$ 꼴로 보면 중심은 $${pt(c)}$이고, $r^2 = ${rad * rad}$이므로 반지름은 ${E(`$${rad}$`)}.`,
        });
      },
    },
    {
      id: "section-point",
      title: "선분의 내분점",
      level: 2,
      make: (r) => {
        const [m, n] = r.pick([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [1, 4], [4, 1]]);
        const s = m + n;
        const a = point(r);
        const d: V3 = [s * r.nonzero(-2, 2), s * r.nonzero(-2, 2), s * r.int(-2, 2)];
        const b = add(a, d);
        const p = a.map((x, i) => (m * b[i] + n * a[i]) / s);
        return choice(r, {
          prompt: `두 점 A$${pt(a)}$, B$${pt(b)}$에 대하여 선분 AB를 ${josa(`$${m} : ${n}$`, "으로/로")} 내분하는 점의 좌표는 무엇일까요?`,
          correct: `$${pt(p)}$`,
          wrong: [
            `$${pt(a.map((x, i) => (n * b[i] + m * a[i]) / s))}$`,
            `$${fpt(a.map((x, i) => x + b[i]), 2)}$`,
            `$${fpt(a.map((x, i) => m * b[i] - n * a[i]), s)}$`,
            `$${fpt(a.map((x, i) => m * b[i] + n * a[i]), m * n)}$`,
          ],
          hints: [`좌표마다 따로 계산해요. $x = \\frac{${linear([[m, "x_2"], [n, "x_1"]])}}{${m} + ${n}}$ 꼴이에요.`, `${josa(`$${m}$`, "은/는")} B의 좌표에, ${josa(`$${n}$`, "은/는")} A의 좌표에 곱해요.`],
          explain: `$x = \\frac{${m} \\times ${paren(b[0])} + ${n} \\times ${paren(a[0])}}{${s}} = ${num(p[0])}$이고, 같은 방법으로 $y = ${num(p[1])}$, ${E(`$z = ${num(p[2])}$`)}. 그래서 ${E(`$${pt(p)}$`)}.`,
        });
      },
    },
    {
      id: "sphere-through-point",
      title: "중심과 지나는 점으로 구 쓰기",
      level: 2,
      make: (r) => {
        const c = point(r, -4, 4);
        const [d, rad] = quad(r);
        const a = add(c, d);
        need(c.filter((x) => x !== 0).length >= 2 && a.some((x, i) => x !== -c[i]));
        const neg = c.map((x) => -x) as V3;
        return choice(r, {
          prompt: `중심이 C$${pt(c)}$이고 점 A${josa(`$${pt(a)}$`, "을/를")} 지나는 구의 방정식은 무엇일까요?`,
          correct: `$${sphere(c, rad * rad)}$`,
          wrong: [`$${sphere(c, rad)}$`, `$${sphere(neg, rad * rad)}$`, `$${sphere(a, rad * rad)}$`, `$${sphere(neg, rad)}$`],
          hints: ["반지름은 중심 C와 점 A 사이의 거리예요.", "중심 $(a, b, c)$, 반지름 $r$인 구는 $(x - a)^2 + (y - b)^2 + (z - c)^2 = r^2$이에요."],
          explain: `반지름은 ${E(`$\\overline{CA} = \\sqrt{${d.map((x) => x * x).join(" + ")}} = ${rad}$`)}. 중심이 $${pt(c)}$이므로 구의 방정식은 ${E(`$${sphere(c, rad * rad)}$`)}.`,
        });
      },
    },
    {
      id: "hidden-sphere",
      title: "펼쳐진 식에서 반지름 찾기",
      level: 2,
      make: (r) => {
        const c: V3 = [r.nonzero(-4, 4), r.nonzero(-4, 4), r.nonzero(-4, 4)];
        const rad = r.int(2, 7);
        const ss = c[0] ** 2 + c[1] ** 2 + c[2] ** 2;
        const k = ss - rad * rad;
        need(k !== 0);
        return numeric({
          prompt: `방정식 $${expanded(c, k)}$이 나타내는 구의 반지름은 얼마일까요?`,
          answer: rad,
          hints: ["$x$끼리, $y$끼리, $z$끼리 모아 완전제곱식으로 묶어요.", `$x^2 ${signed(-2 * c[0])}x = ${sq("x", c[0])} - ${c[0] ** 2}$처럼 묶으면 뺀 수들이 우변으로 넘어가요.`],
          explain: `완전제곱식으로 묶으면 $${sphere(c, `${ss} ${signed(-k)}`)}$, 곧 우변이 ${E(`$${rad * rad}$`)}. 중심은 $${pt(c)}$, 반지름은 ${E(`$${rad}$`)}.`,
        });
      },
    },
    {
      id: "cut-circle",
      title: "구가 좌표평면과 만나서 생기는 원",
      level: 3,
      make: (r) => {
        const c: V3 = [r.nonzero(-5, 5), r.nonzero(-5, 5), r.nonzero(-5, 5)];
        const pl = r.pick(PLANES);
        const h = Math.abs(c[pl.i]);
        const rad = h + r.int(1, 4);
        const q = rad * rad - h * h;
        return choice(r, {
          prompt: `구 ${josa(`$${sphere(c, rad * rad)}$`, "이/가")} ${pl.name}과 만나서 생기는 원의 반지름은 무엇일까요?`,
          correct: `$${sqrtTex(q)}$`,
          wrong: [`$${sqrtTex(rad * rad + h * h)}$`, `$${rad}$`, `$${q}$`, `$${rad - h}$`, `$${sqrtTex(rad * rad - h)}$`],
          hints: [`${pl.name} 위의 점은 $${pl.v} = 0$이에요. 구의 방정식에 넣어 봐요.`, `중심에서 ${pl.name}까지의 거리는 ${E(`$${h}$`)}. 이 거리, 원의 반지름, 구의 반지름이 직각삼각형을 만들어요.`],
          explain: `$${pl.v} = 0$을 넣으면 $${sq(pl.v, c[pl.i])}$ 자리가 ${josa(`$${h * h}$`, "이/가")} 되어, 남는 두 제곱의 합이 ${E(`$${rad * rad} - ${h * h} = ${q}$`)}. 그래서 원의 반지름은 ${E(`$${sqrtTex(q)}$`)}.`,
        });
      },
    },
    {
      id: "diameter-sphere",
      title: "지름의 양 끝으로 구 쓰기",
      level: 3,
      make: (r) => {
        const [d, rad] = quad(r);
        const a = point(r, -4, 4);
        const c = add(a, d);
        const b = add(a, d, 2);
        need(c.filter((x) => x !== 0).length >= 2 && c.some((x, i) => x !== d[i]));
        return choice(r, {
          prompt: `두 점 A$${pt(a)}$, B${josa(`$${pt(b)}$`, "을/를")} 지름의 양 끝으로 하는 구의 방정식은 무엇일까요?`,
          correct: `$${sphere(c, rad * rad)}$`,
          wrong: [`$${sphere(c, 4 * rad * rad)}$`, `$${sphere(c, rad)}$`, `$${sphere(d, rad * rad)}$`, `$${sphere(c.map((x) => -x) as V3, rad * rad)}$`, `$${sphere(c, 2 * rad)}$`],
          hints: ["구의 중심은 지름의 중점이에요.", "반지름은 선분 AB의 길이의 절반이에요."],
          explain: `중심은 선분 AB의 중점 ${E(`$${pt(c)}$`)}. $\\overline{AB} = \\sqrt{${d.map((x) => 4 * x * x).join(" + ")}} = ${2 * rad}$이므로 반지름은 $${rad}$, 구의 방정식은 ${E(`$${sphere(c, rad * rad)}$`)}.`,
        });
      },
    },
    {
      id: "tangent-constant",
      title: "좌표평면에 접하는 구",
      level: 3,
      make: (r) => {
        const c: V3 = [r.nonzero(-5, 5), r.nonzero(-5, 5), r.nonzero(-5, 5)];
        const pl = r.pick(PLANES);
        const h = Math.abs(c[pl.i]);
        const ss = c[0] ** 2 + c[1] ** 2 + c[2] ** 2;
        const k = ss - h * h;
        return numeric({
          prompt: `구 $${expanded(c, null)}$이 ${pl.name}에 접할 때, 상수 $k$의 값은 얼마일까요?`,
          answer: k,
          hints: ["완전제곱식으로 묶어 중심과 (반지름)$^2$을 $k$로 나타내요.", `${pl.name}에 접하면 반지름은 중심의 $${pl.v}$좌표의 절댓값과 같아요.`],
          explain: `완전제곱식으로 묶으면 $${sphere(c, `${ss} - k`)}$이에요. 중심 $${pt(c)}$에서 ${pl.name}까지의 거리는 $${h}$이므로 $${ss} - k = ${h * h}$, ${E(`$k = ${k}$`)}.`,
        });
      },
    },
  ],
};
export default set;
