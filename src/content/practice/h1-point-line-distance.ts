import type { PracticeSet } from "@/content/types";
import { choice, frac, josa, linear, need, num, numeric, paren, reduce, type Rng } from "@/lib/practice";

const pt = (x: number, y: number) => `$(${num(x)}, ${num(y)})$`;
const sg = (x: number) => (x < 0 ? `- ${num(-x)}` : `+ ${num(x)}`);
const general = (a: number, b: number, c: number) => `${linear([[a, "x"], [b, "y"], [c, ""]])} = 0`;
/** 피타고라스 수 (a, b, 빗변) */
const TRIPLES: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [8, 6, 10], [8, 15, 17]];
const PRIMITIVE = TRIPLES.filter((t) => t[2] !== 10);
function normal(r: Rng, from = TRIPLES): [number, number, number] {
  const [a, b, h] = r.pick(from);
  return [a, r.bool() ? b : -b, h];
}
/** 공식에 넣은 모습: |a·x1 + b·y1 + c| / √(a² + b²) */
const plug = (a: number, b: number, c: number, x: number, y: number) =>
  `\\frac{|${num(a)} \\times ${paren(x)} ${b < 0 ? "-" : "+"} ${Math.abs(b)} \\times ${paren(y)} ${sg(c)}|}{\\sqrt{${a * a} + ${b * b}}}`;
/** (n/d)√rad */
function radFrac(n: number, d: number, rad: number): string {
  const [p, q] = reduce(n, d);
  const top = `${p === 1 ? "" : p}\\sqrt{${rad}}`;
  return q === 1 ? top : `\\frac{${top}}{${q}}`;
}

const set: PracticeSet = {
  conceptId: "h1-point-line-distance",
  templates: [
    {
      id: "axis-parallel",
      title: "가로선·세로선까지의 거리",
      level: 1,
      make: (r) => {
        const x = r.int(-7, 7);
        const y = r.int(-7, 7);
        const k = r.int(-6, 6);
        const vertical = r.bool();
        const d = Math.abs((vertical ? x : y) - k);
        need(d > 0 && x !== y);
        const v = vertical ? x : y;
        return numeric({
          prompt: `점 ${pt(x, y)}${josa(y, "과/와").slice(String(y).length)} 직선 $${vertical ? "x" : "y"} = ${num(k)}$ 사이의 거리를 구하세요.`,
          answer: d,
          hints: [vertical ? "세로선까지의 수선은 가로로 뻗어요. 가로 칸 수를 세요." : "가로선까지의 수선은 세로로 뻗어요. 세로 칸 수를 세요.", `점의 $${vertical ? "x" : "y"}$좌표와 $${num(k)}$의 차를 구해요.`],
          explain: `${vertical ? "세로선" : "가로선"}까지의 거리는 $${vertical ? "x" : "y"}$좌표의 차예요. ${josa(`$|${num(v)} - ${paren(k)}| = ${d}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "value-to-distance",
      title: "식에 넣은 값으로 거리 구하기",
      level: 1,
      make: (r) => {
        const [a, b, h] = normal(r);
        const c = r.nonzero(-20, 20);
        const d = r.int(1, 6);
        const v = (r.bool() ? 1 : -1) * d * h;
        return numeric({
          prompt: `점 P의 좌표를 식 $${linear([[a, "x"], [b, "y"], [c, ""]])}$에 넣었더니 값이 $${num(v)}$이었어요. 점 P와 직선 $${general(a, b, c)}$ 사이의 거리를 구하세요.`,
          answer: d,
          hints: ["거리 = (점을 넣은 값의 크기) ÷ $\\sqrt{a^2 + b^2}$이에요.", `$\\sqrt{${a * a} + ${b * b}}$의 값을 먼저 구해요.`],
          explain: `$\\sqrt{${a * a} + ${b * b}} = ${h}$이므로 거리가 1 늘 때마다 값은 ${h}씩 커져요. 값의 크기가 ${d * h}이니 거리는 ${josa(`$${d * h} \\div ${h} = ${d}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "formula",
      title: "거리 공식 쓰기",
      level: 1,
      make: (r) => {
        const [a, b, h] = normal(r);
        const x = r.int(-5, 5);
        const y = r.int(-5, 5);
        const d = r.int(1, 5);
        const v = (r.bool() ? 1 : -1) * d * h;
        const c = v - a * x - b * y;
        need(c !== 0 && Math.abs(c) <= 60 && (x !== 0 || y !== 0));
        return numeric({
          prompt: `점 ${pt(x, y)}${josa(y, "과/와").slice(String(y).length)} 직선 $${general(a, b, c)}$ 사이의 거리를 구하세요.`,
          answer: d,
          hints: ["점 $(x_1, y_1)$과 직선 $ax + by + c = 0$ 사이의 거리는 $\\frac{|ax_1 + by_1 + c|}{\\sqrt{a^2 + b^2}}$이에요.", "분자는 점의 좌표를 식에 넣은 값의 크기예요."],
          explain: `공식에 넣으면 ${josa(`$${plug(a, b, c, x, y)} = \\frac{${Math.abs(v)}}{${h}} = ${d}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "slope-form-irrational",
      title: "y = mx + n 꼴 직선까지의 거리",
      level: 2,
      make: (r) => {
        const m = r.pick([-3, -2, -1, 1, 2, 3]);
        const n = r.nonzero(-6, 6);
        const x = r.nonzero(-4, 4);
        const y = r.int(-5, 5);
        const D = m * m + 1;
        const v = Math.abs(m * x - y + n);
        const v2 = Math.abs(m * x + y + n);
        need(v !== 0 && v % D !== 0 && v <= 14);
        return choice(r, {
          prompt: `점 ${pt(x, y)}${josa(y, "과/와").slice(String(y).length)} 직선 $y = ${linear([[m, "x"], [n, ""]])}$ 사이의 거리는 얼마일까요?`,
          correct: `$${radFrac(v, D, D)}$`,
          wrong: [`$${v}$`, ...(v2 !== 0 ? [`$${radFrac(v2, D, D)}$`] : []), `$${frac(v, D)}$`, `$${radFrac(v, 1, D)}$`, `$${radFrac(v + 1, D, D)}$`],
          hints: [`먼저 직선을 $${general(m, -1, n)}$ 꼴로 바꿔요.`, "공식에 넣은 다음 분모를 유리화해요."],
          explain: `직선은 $${general(m, -1, n)}$이에요. 공식에 넣으면 $${plug(m, -1, n, x, y)} = \\frac{${v}}{\\sqrt{${D}}}$이고, 분모를 유리화하면 $${radFrac(v, D, D)}$예요.`.replace(/\$예요\.$/, "$가 돼요.").replace(`$${general(m, -1, n)}$이에요. 공식`, `${josa(`$${general(m, -1, n)}$`, "이에요/예요")}. 공식`),
        });
      },
    },
    {
      id: "parallel-lines",
      title: "평행한 두 직선 사이의 거리",
      level: 2,
      make: (r) => {
        const [a, b, h] = normal(r);
        const x0 = r.int(-4, 4);
        const y0 = r.int(-4, 4);
        const c1 = -(a * x0 + b * y0);
        const d = r.int(1, 5);
        const c2 = c1 + (r.bool() ? 1 : -1) * d * h;
        need(c1 !== 0 && c2 !== 0 && Math.abs(c2) <= 70 && (x0 === 0 || y0 === 0 || r.bool(0.4)));
        return numeric({
          prompt: `평행한 두 직선 $${general(a, b, c1)}$${josa(0, "과/와").slice(1)} $${general(a, b, c2)}$ 사이의 거리를 구하세요.`,
          answer: d,
          hints: ["평행한 두 직선 사이의 거리는 어디서 재도 같아요.", "한 직선 위의 점 하나를 골라 다른 직선까지의 거리를 구해요."],
          explain: `점 ${josa(pt(x0, y0), "은/는")} 첫째 직선 위에 있어요($${num(a * x0)} ${sg(b * y0)} ${sg(c1)} = 0$). 이 점에서 둘째 직선까지의 거리는 ${josa(`$\\frac{|${num(a * x0)} ${sg(b * y0)} ${sg(c2)}|}{${h}} = \\frac{${d * h}}{${h}} = ${d}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "closer-point",
      title: "더 가까운 점",
      level: 2,
      make: (r) => {
        const [a, b, h] = normal(r, PRIMITIVE);
        const [dA, dB] = r.sample([1, 2, 3, 4, 5], 2);
        const xa = r.int(-4, 4);
        const ya = r.int(-4, 4);
        const c = h * dA - a * xa - b * ya;
        // B는 반대편: a·x + b·y + c = −h·dB
        const xs = r.shuffle([-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6]);
        const xb = xs.find((x) => (-h * dB - c - a * x) % b === 0 && Math.abs((-h * dB - c - a * x) / b) <= 8);
        need(xb !== undefined && c !== 0 && Math.abs(c) <= 60);
        const yb = (-h * dB - c - a * xb) / b;
        const near = dA < dB ? "A" : "B";
        return numeric({
          prompt: `두 점 A${pt(xa, ya)}, B${pt(xb, yb)} 가운데 직선 $${general(a, b, c)}$에 더 가까운 점과 이 직선 사이의 거리를 구하세요.`,
          answer: Math.min(dA, dB),
          hints: ["두 점에서 직선까지의 거리를 각각 구해 비교해요.", "점을 넣은 값이 음수여도 거리는 그 크기(절댓값)예요."],
          explain: `A에서의 거리는 $${plug(a, b, c, xa, ya)} = \\frac{${h * dA}}{${h}} = ${dA}$, B에서의 거리는 $${plug(a, b, c, xb, yb)} = \\frac{${h * dB}}{${h}} = ${dB}$예요. 더 가까운 점은 ${near}이고 거리는 ${josa(`$${Math.min(dA, dB)}$`, "이에요/예요")}.`.replace(`= ${dB}$예요.`, `= ${dB}$${josa(dB, "이에요/예요").slice(String(dB).length)}.`),
        });
      },
    },
    {
      id: "find-k",
      title: "거리가 주어질 때 k 구하기",
      level: 3,
      make: (r) => {
        const [a, b, h] = normal(r);
        const x = r.int(-4, 4);
        const y = r.int(-4, 4);
        const d = r.int(1, 4);
        const s = a * x + b * y;
        const k1 = -s + d * h;
        const k2 = -s - d * h;
        need(k1 > 0 && k2 < 0 && s !== 0 && k1 <= 60);
        return numeric({
          prompt: `점 ${pt(x, y)}${josa(y, "과/와").slice(String(y).length)} 직선 $${linear([[a, "x"], [b, "y"]])} + k = 0$ 사이의 거리가 $${d}$일 때, 양수 $k$의 값을 구하세요.`,
          answer: k1,
          hints: ["공식에 넣으면 분자는 $k$가 들어 있는 절댓값이 돼요.", "$|\\square| = p$이면 $\\square = p$ 또는 $\\square = -p$예요."],
          explain: `$\\frac{|${num(s)} + k|}{${h}} = ${d}$에서 $|k ${sg(s)}| = ${d * h}$예요. $k ${sg(s)} = ${d * h}$ 또는 $k ${sg(s)} = ${-d * h}$이니 $k = ${num(k1)}$ 또는 $k = ${num(k2)}$이고, 양수는 ${josa(`$${num(k1)}$`, "이에요/예요")}.`.replace(`= ${d * h}$예요.`, `= ${d * h}$${josa(d * h, "이에요/예요").slice(String(d * h).length)}.`),
        });
      },
    },
    {
      id: "triangle-area",
      title: "좌표로 삼각형의 넓이 구하기",
      level: 3,
      make: (r) => {
        const [p, q, h] = normal(r, PRIMITIVE);
        const xa = r.int(-4, 4);
        const ya = r.int(-4, 4);
        const [xb, yb] = [xa + p, ya + q];
        const xc = r.int(-6, 8);
        const yc = r.int(-6, 8);
        // 직선 AB: q·x − p·y + c = 0
        const c = -(q * xa - p * ya);
        const v = q * xc - p * yc + c;
        const cross = (xb - xa) * (yc - ya) - (yb - ya) * (xc - xa);
        need(v !== 0 && v % 2 === 0 && Math.abs(v) <= 60 && Math.abs(cross) === Math.abs(v) && Math.abs(xb) <= 12 && Math.abs(yb) <= 12);
        const area = Math.abs(v) / 2;
        return numeric({
          prompt: `세 점 A${pt(xa, ya)}, B${pt(xb, yb)}, C${josa(pt(xc, yc), "을/를")} 꼭짓점으로 하는 삼각형 ABC의 넓이를 구하세요.`,
          answer: area,
          hints: ["선분 AB를 밑변으로 보면, 높이는 점 C와 직선 AB 사이의 거리예요.", "직선 AB의 방정식을 $ax + by + c = 0$ 꼴로 구해요."],
          explain: `$\\overline{AB} = \\sqrt{${p * p} + ${q * q}} = ${h}$이고, 직선 AB는 $${general(q, -p, c)}$이에요. 높이는 점 C와 이 직선 사이의 거리 $\\frac{${Math.abs(v)}}{${h}}$이므로 넓이는 ${josa(`$\\frac{1}{2} \\times ${h} \\times \\frac{${Math.abs(v)}}{${h}} = ${area}$`, "이에요/예요")}.`.replace(`$${general(q, -p, c)}$이에요.`, `${josa(`$${general(q, -p, c)}$`, "이에요/예요")}.`),
        });
      },
    },
  ],
};
export default set;
