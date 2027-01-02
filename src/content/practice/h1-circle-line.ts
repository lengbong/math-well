import type { PracticeSet } from "@/content/types";
import { choice, josa, linear, need, num, numeric, paren, pickOne, poly, sqrtTex, term, type Rng } from "@/lib/practice";

const pt = (x: number, y: number) => `$(${num(x)}, ${num(y)})$`;
const sub = (v: string, a: number) => (a === 0 ? v : a > 0 ? `${v} - ${num(a)}` : `${v} + ${num(-a)}`);
const sq = (v: string, a: number) => (a === 0 ? `${v}^2` : `(${sub(v, a)})^2`);
const sg = (x: number) => (x < 0 ? `- ${num(-x)}` : `+ ${num(x)}`);
const circle = (a: number, b: number, k: number) => `${sq("x", a)} + ${sq("y", b)} = ${num(k)}`;
const general = (a: number, b: number, c: number) => `${linear([[a, "x"], [b, "y"], [c, ""]])} = 0`;
const TRIPLES: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17]];
function normal(r: Rng): [number, number, number] {
  const [a, b, h] = r.pick(TRIPLES);
  return [a, r.bool() ? b : -b, h];
}
function lattice(n: number): [number, number][] {
  const out: [number, number][] = [];
  for (let x = -12; x <= 12; x++) for (let y = -12; y <= 12; y++) if (x * x + y * y === n) out.push([x, y]);
  return out;
}
const REL = ["서로 다른 두 점에서 만나요", "한 점에서 만나요(접해요)", "만나지 않아요"];
const relOf = (d: number, rad: number) => (d < rad ? 0 : d === rad ? 1 : 2);
const relWhy = (d: number, rad: number) =>
  d < rad ? `$d = ${d} < r = ${rad}$이니 서로 다른 두 점에서 만나요` : d === rad ? `$d = r = ${rad}$이니 한 점에서 만나요(접해요)` : `$d = ${d} > r = ${rad}$이니 만나지 않아요`;

const set: PracticeSet = {
  conceptId: "h1-circle-line",
  templates: [
    {
      id: "axis-line-relation",
      title: "가로선·세로선과 원",
      level: 1,
      make: (r) => {
        const rad = r.int(2, 7);
        const kind = r.int(0, 2);
        const d = kind === 0 ? r.int(1, rad - 1) : kind === 1 ? rad : r.int(rad + 1, rad + 3);
        const k = r.bool() ? d : -d;
        need(relOf(d, rad) === kind);
        const v = r.bool() ? "x" : "y";
        return pickOne({
          prompt: `원 $x^2 + y^2 = ${rad * rad}$${josa(rad * rad, "과/와").slice(String(rad * rad).length)} 직선 $${v} = ${num(k)}$의 위치 관계로 옳은 것은 어느 것일까요?`,
          choices: REL,
          correct: REL[kind],
          hints: ["원의 중심과 직선 사이의 거리 $d$를 반지름 $r$과 비교해요.", `$r^2 = ${rad * rad}$이니 반지름은 ${rad}예요. 원점에서 직선 $${v} = ${num(k)}$까지는 몇 칸인가요?`.replace(`반지름은 ${rad}예요.`, `반지름은 ${josa(rad, "이에요/예요")}.`)],
          explain: `반지름은 $r = ${rad}$이고, 중심인 원점과 직선 $${v} = ${num(k)}$ 사이의 거리는 $d = ${d}$예요. ${relWhy(d, rad)}.`.replace(`$d = ${d}$예요.`, `${josa(`$d = ${d}$`, "이에요/예요")}.`),
        });
      },
    },
    {
      id: "tangent-radius",
      title: "직선에 접하는 원의 반지름",
      level: 1,
      make: (r) => {
        const [a, b, h] = normal(r);
        const d = r.int(1, 6);
        const c = (r.bool() ? 1 : -1) * d * h;
        return numeric({
          prompt: `중심이 원점이고 직선 $${general(a, b, c)}$에 접하는 원의 반지름을 구하세요.`,
          answer: d,
          hints: ["원과 직선이 접하면 중심과 직선 사이의 거리가 반지름과 같아요.", "원점과 직선 사이의 거리를 공식으로 구해요."],
          explain: `원점과 직선 사이의 거리는 $\\frac{|${num(c)}|}{\\sqrt{${a * a} + ${b * b}}} = \\frac{${Math.abs(c)}}{${h}} = ${d}$예요. 접하려면 이 거리가 반지름과 같아야 하니 반지름은 ${josa(d, "이에요/예요")}.`.replace(`= ${d}$예요.`, `= ${d}$${josa(d, "이에요/예요").slice(String(d).length)}.`),
        });
      },
    },
    {
      id: "tangent-at-point",
      title: "원 위의 점에서 그은 접선",
      level: 1,
      make: (r) => {
        const n = r.pick([5, 10, 13, 17, 20, 25, 26, 29, 34, 40]);
        const [x, y] = r.pick(lattice(n));
        need(x !== 0 && y !== 0 && Math.abs(x) !== Math.abs(y));
        const eq = (a: number, b: number, c: number) => `$${linear([[a, "x"], [b, "y"]])} = ${num(c)}$`;
        return choice(r, {
          prompt: `원 $x^2 + y^2 = ${n}$ 위의 점 ${pt(x, y)}에서 그은 접선의 방정식은 무엇일까요?`,
          correct: eq(x, y, n),
          wrong: [eq(y, x, n), eq(x, -y, n), eq(x, y, 1), eq(-y, x, n)],
          hints: ["원 $x^2 + y^2 = r^2$ 위의 점 $(x_1, y_1)$에서의 접선은 $x_1 x + y_1 y = r^2$이에요.", "접점의 $x$좌표는 $x$ 앞에, $y$좌표는 $y$ 앞에 붙여요."],
          explain: `$x_1 = ${num(x)}$, $y_1 = ${num(y)}$, $r^2 = ${n}$이니 접선은 ${josa(eq(x, y, n), "이에요/예요")}. 점 ${josa(pt(x, y), "을/를")} 넣으면 $${x * x} + ${y * y} = ${n}$으로 맞아요.`.replace(`= ${n}$으로 맞아요`, `= ${n}$${josa(n, "으로/로").slice(String(n).length)} 맞아요`),
        });
      },
    },
    {
      id: "relation-by-distance",
      title: "거리로 위치 관계 알아보기",
      level: 2,
      make: (r) => {
        const [a, b, h] = normal(r);
        const rad = r.int(2, 6);
        const kind = r.int(0, 2);
        const d = kind === 0 ? r.int(1, rad - 1) : kind === 1 ? rad : r.int(rad + 1, rad + 3);
        const cx = r.int(-3, 3);
        const cy = r.int(-3, 3);
        const v = (r.bool() ? 1 : -1) * d * h;
        const c = v - a * cx - b * cy;
        need(c !== 0 && Math.abs(c) <= 90 && (cx !== 0 || cy !== 0));
        return pickOne({
          prompt: `원 $${circle(cx, cy, rad * rad)}$${josa(rad * rad, "과/와").slice(String(rad * rad).length)} 직선 $${general(a, b, c)}$의 위치 관계로 옳은 것은 어느 것일까요?`,
          choices: REL,
          correct: REL[kind],
          hints: ["원의 중심과 반지름을 먼저 읽어요.", "중심과 직선 사이의 거리 $d$를 공식으로 구해 반지름 $r$과 비교해요."],
          explain: `중심은 ${pt(cx, cy)}, 반지름은 $r = ${rad}$예요. 중심과 직선 사이의 거리는 $d = \\frac{|${num(a)} \\times ${paren(cx)} ${b < 0 ? "-" : "+"} ${Math.abs(b)} \\times ${paren(cy)} ${sg(c)}|}{\\sqrt{${a * a} + ${b * b}}} = \\frac{${Math.abs(v)}}{${h}} = ${d}$이고, ${relWhy(d, rad)}.`.replace(`$r = ${rad}$예요.`, `${josa(`$r = ${rad}$`, "이에요/예요")}.`),
        });
      },
    },
    {
      id: "intersection-points",
      title: "원과 직선이 만나는 점",
      level: 2,
      make: (r) => {
        const n = r.pick([5, 10, 13, 17, 20, 25, 26, 29, 34, 37, 41, 50]);
        const [[x1, y1], [x2, y2]] = r.sample(lattice(n), 2).sort((p, q) => p[0] - q[0]);
        need(x1 !== x2 && (y2 - y1) % (x2 - x1) === 0 && y1 !== y2);
        const m = (y2 - y1) / (x2 - x1);
        const k = y1 - m * x1;
        need(k !== 0);
        const show = (ps: [number, number][]) =>
          [...ps]
            .sort((p, q) => p[0] - q[0] || p[1] - q[1])
            .map(([x, y]) => pt(x, y))
            .join(", ");
        const correct = show([[x1, y1], [x2, y2]]);
        const cands: [number, number][][] = [
          [[y1, x1], [y2, x2]],
          [[-x1, y1], [-x2, y2]],
          [[x1, -y1], [x2, -y2]],
          [[-x1, -y1], [-x2, -y2]],
          [[x1, y1], [x2 + 1, y2 + m]],
          [[x1 - 1, y1 - m], [x2, y2]],
        ];
        const line = `y = ${linear([[m, "x"], [k, ""]])}`;
        return choice(r, {
          prompt: `원 $x^2 + y^2 = ${n}$${josa(n, "과/와").slice(String(n).length)} 직선 $${line}$${josa(k, "이/가").slice(String(k).length)} 만나는 두 점은 무엇일까요?`,
          correct,
          wrong: r.shuffle(cands.map(show)),
          hints: ["만나는 점은 원 위에도, 직선 위에도 있어요. 직선의 식을 원의 식의 $y$ 자리에 넣어요.", "나온 이차방정식의 해가 만나는 점의 $x$좌표예요."],
          explain: `$${line}$${josa(k, "을/를").slice(String(k).length)} 원의 식에 넣으면 $x^2 + (${linear([[m, "x"], [k, ""]])})^2 = ${n}$, 정리하면 $${poly([1 + m * m, 2 * m * k, k * k - n])} = 0$이에요. 해는 $x = ${num(x1)}$ 또는 $x = ${num(x2)}$이고, 직선의 식에 넣으면 $y = ${num(y1)}$, $y = ${num(y2)}$이니 만나는 점은 ${josa(correct, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "tangent-with-slope",
      title: "기울기가 주어진 접선",
      level: 2,
      make: (r) => {
        const n = r.pick([2, 3, 4, 5, 6, 8, 9, 10, 12, 16, 18, 20]);
        const m = r.pick([-3, -2, -1, 1, 2, 3]);
        const S = n * (m * m + 1);
        const opt = (v: number) => `$y = ${term(m, "x")} \\pm ${sqrtTex(v)}$`;
        return choice(r, {
          prompt: `원 $x^2 + y^2 = ${n}$에 접하고 기울기가 $${num(m)}$인 두 직선의 방정식은 무엇일까요?`,
          correct: opt(S),
          wrong: [opt(n), opt(m * m + 1), opt(n * S), opt(n * m * m)],
          hints: ["원 $x^2 + y^2 = r^2$에 접하고 기울기가 $m$인 직선은 $y = mx \\pm r\\sqrt{m^2 + 1}$이에요.", `$r^2 = ${n}$에서 반지름 $r$의 값을 먼저 구해요.`],
          explain: `$r = ${sqrtTex(n)}$, $m = ${num(m)}$이니 ${josa(`$r\\sqrt{m^2 + 1} = ${sqrtTex(n)} \\times \\sqrt{${m * m + 1}} = ${sqrtTex(S)}$`, "이에요/예요")}. 그래서 접선은 $y = ${term(m, "x")} \\pm ${sqrtTex(S)}$, 두 개예요. 원점과 이 직선 사이의 거리를 구해 보면 반지름과 같아요.`,
        });
      },
    },
    {
      id: "count-integer-k",
      title: "두 점에서 만나는 정수 k의 개수",
      level: 2,
      make: (r) => {
        const n = r.pick([1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 16]);
        const m = r.pick([-3, -2, -1, 1, 2, 3]);
        const S = n * (m * m + 1);
        const ks: number[] = [];
        for (let k = -60; k <= 60; k++) if (k * k < S) ks.push(k);
        const K = ks[ks.length - 1];
        const root = Math.round(Math.sqrt(S));
        const exact = root * root === S;
        need(K >= 1 && K <= 12);
        return numeric({
          prompt: `원 $x^2 + y^2 = ${n}$${josa(n, "과/와").slice(String(n).length)} 직선 $y = ${term(m, "x")} + k$가 서로 다른 두 점에서 만나도록 하는 정수 $k$는 모두 몇 개일까요?`,
          answer: ks.length,
          unit: "개",
          hints: [`직선을 $${term(m, "x")} - y + k = 0$으로 쓰고 원점과의 거리 $d$를 $k$로 나타내요.`, "두 점에서 만나려면 $d < r$이어야 해요."],
          explain: `원점과 직선 사이의 거리는 $\\frac{|k|}{\\sqrt{${m * m + 1}}}$이고 반지름은 $${sqrtTex(n)}$이에요. $\\frac{|k|}{\\sqrt{${m * m + 1}}} < ${sqrtTex(n)}$에서 $|k| < ${sqrtTex(S)}$${exact ? "" : `(약 ${Math.sqrt(S).toFixed(2)})`}이므로 정수 $k$는 $${-K}$부터 $${K}$까지 모두 ${ks.length}개예요.`.replace(`반지름은 $${sqrtTex(n)}$이에요.`, `반지름은 ${josa(`$${sqrtTex(n)}$`, "이에요/예요")}.`),
        });
      },
    },
    {
      id: "chord-length",
      title: "직선이 자른 현의 길이",
      level: 3,
      make: (r) => {
        const [rad, d] = r.pick<[number, number]>([[5, 3], [5, 4], [10, 6], [10, 8], [13, 5], [13, 12], [17, 8], [17, 15]]);
        const [a, b, h] = normal(r);
        const c = (r.bool() ? 1 : -1) * d * h;
        const half = Math.round(Math.sqrt(rad * rad - d * d));
        need(half * half === rad * rad - d * d);
        return numeric({
          prompt: `원 $x^2 + y^2 = ${rad * rad}$${josa(rad * rad, "과/와").slice(String(rad * rad).length)} 직선 $${general(a, b, c)}$이 두 점 A, B에서 만나요. 선분 AB의 길이를 구하세요.`,
          answer: 2 * half,
          hints: ["먼저 중심과 직선 사이의 거리 $d$를 구해요.", "중심, 수선의 발, 점 A가 직각삼각형을 만들어요. 빗변은 반지름이에요."],
          explain: `$d = \\frac{|${num(c)}|}{\\sqrt{${a * a} + ${b * b}}} = ${d}$이고 반지름은 ${rad}예요. 수선의 발에서 A까지는 $\\sqrt{${rad}^2 - ${d}^2} = ${half}$이고, 중심에서 내린 수선은 현을 이등분하니 ${josa(`$\\overline{AB} = 2 \\times ${half} = ${2 * half}$`, "이에요/예요")}.`.replace(`반지름은 ${rad}예요.`, `반지름은 ${josa(rad, "이에요/예요")}.`),
        });
      },
    },
    {
      id: "external-tangent-slopes",
      title: "원 밖의 점에서 그은 두 접선",
      level: 3,
      make: (r) => {
        const [n, p0] = r.pick<[number, number]>([[1, 2], [1, 3], [1, 4], [2, 2], [2, 4], [2, 6], [3, 3], [3, 6], [4, 4], [4, 6], [4, 8], [5, 5], [5, 10], [8, 4], [8, 8], [9, 6], [9, 9], [10, 10], [16, 8], [16, 12], [18, 6], [18, 12]]);
        const p = r.bool() ? p0 : -p0;
        need((p * p) % n === 0 && p * p > n);
        const t = (p * p) / n; // m² + 1
        const ans = 1 - t;
        return numeric({
          prompt: `점 $(0, ${num(p)})$에서 원 $x^2 + y^2 = ${n}$에 그은 두 접선의 기울기를 곱한 값을 구하세요.`,
          answer: ans,
          hints: [`점 $(0, ${num(p)})$${josa(p, "을/를").slice(String(p).length)} 지나는 직선을 $y = mx ${sg(p)}$, 곧 $mx - y ${sg(p)} = 0$으로 놓아요.`, "원점과 이 직선 사이의 거리가 반지름과 같아야 접해요."],
          explain: `접선을 $mx - y ${sg(p)} = 0$이라 하면 원점까지의 거리 $\\frac{${p0}}{\\sqrt{m^2 + 1}}$이 반지름 $${sqrtTex(n)}$${josa(`$${sqrtTex(n)}$`, "과/와").slice(sqrtTex(n).length + 2)} 같아야 해요. 양변을 제곱하면 $\\frac{${p0 * p0}}{m^2 + 1} = ${n}$이니 $m^2 + 1 = ${t}$, $m^2 = ${t - 1}$이에요. 두 기울기는 $${sqrtTex(t - 1)}$, $-${sqrtTex(t - 1)}$이고 곱은 ${josa(`$${num(ans)}$`, "이에요/예요")}.`.replace(`$m^2 = ${t - 1}$이에요.`, `${josa(`$m^2 = ${t - 1}$`, "이에요/예요")}.`),
        });
      },
    },
  ],
};
export default set;
