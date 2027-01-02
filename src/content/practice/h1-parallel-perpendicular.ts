import type { PracticeSet } from "@/content/types";
import { choice, frac, josa, linear, need, num, numeric, paren, pickOne, reduce, term } from "@/lib/practice";

const pt = (x: number, y: number) => `$(${num(x)}, ${num(y)})$`;
const sub = (v: string, a: number) => (a === 0 ? v : a > 0 ? `${v} - ${num(a)}` : `${v} + ${num(-a)}`);
const sg = (x: number) => (x < 0 ? `- ${num(-x)}` : `+ ${num(x)}`);
function fterm(n: number, d: number, v: string): string {
  const [a, b] = reduce(n, d);
  if (b === 1) return term(a, v);
  return `${a < 0 ? "-" : ""}\\frac{${Math.abs(a)}}{${b}}${v}`;
}
function joinTerms(ts: string[]): string {
  const xs = ts.filter((t) => t !== "0");
  if (!xs.length) return "0";
  return xs.map((t, i) => (i === 0 ? t : t.startsWith("-") ? `- ${t.slice(1)}` : `+ ${t}`)).join(" ");
}
const yEq = (mn: number, md: number, bn: number, bd = 1) => `y = ${joinTerms([fterm(mn, md, "x"), fterm(bn, bd, "")])}`;
const general = (a: number, b: number, c: number) => `${linear([[a, "x"], [b, "y"], [c, ""]])} = 0`;
/** 기울기 p/q (|p| ≠ q) */
const SLOPES: [number, number][] = [[2, 1], [3, 1], [4, 1], [-2, 1], [-3, 1], [-4, 1], [1, 2], [-1, 2], [3, 2], [-3, 2], [1, 3], [-1, 3], [2, 3], [-2, 3], [1, 4], [-3, 4]];
const REL = ["평행해요", "일치해요", "수직으로 만나요", "한 점에서 만나지만 수직은 아니에요"];

const set: PracticeSet = {
  conceptId: "h1-parallel-perpendicular",
  templates: [
    {
      id: "parallel-pick",
      title: "평행한 직선 고르기",
      level: 1,
      make: (r) => {
        const [p, q] = r.pick(SLOPES);
        const n = r.nonzero(-6, 6);
        const n2 = r.nonzero(-6, 6);
        need(n !== n2);
        return choice(r, {
          prompt: `직선 $${yEq(p, q, n)}$과 평행한 직선은 어느 것일까요?`.replace(`$과 평행한`, `$${josa(n, "과/와").slice(String(n).length)} 평행한`),
          correct: `$${yEq(p, q, n2)}$`,
          wrong: [`$${yEq(p, q, n)}$`, ...r.shuffle([`$${yEq(-p, q, n2)}$`, `$${yEq(-q, p, n2)}$`, `$${yEq(q, p, n2)}$`])],
          hints: ["평행한 두 직선은 기울기가 같아요.", "기울기도 $y$절편도 같으면 평행이 아니라 같은 직선(일치)이에요."],
          explain: `기울기가 $${frac(p, q)}$로 같고 $y$절편이 다른 $${yEq(p, q, n2)}$${josa(n2, "이/가").slice(String(n2).length)} 평행해요. $${yEq(p, q, n)}$${josa(n, "은/는").slice(String(n).length)} 기울기와 $y$절편이 모두 같아서 일치하는 직선이에요.`.replace(`$${frac(p, q)}$로 같고`, `$${frac(p, q)}$${josa(reduce(p, q)[1] === 1 ? p : Math.abs(reduce(p, q)[0]), "으로/로").replace(/^-?\d+/, "")} 같고`),
        });
      },
    },
    {
      id: "perpendicular-slope",
      title: "수직인 직선의 기울기",
      level: 1,
      make: (r) => {
        const [p, q] = r.pick(SLOPES);
        const n = r.nonzero(-7, 7);
        return choice(r, {
          prompt: `직선 $${yEq(p, q, n)}$에 수직인 직선의 기울기는 얼마일까요?`,
          correct: `$${frac(-q, p)}$`,
          wrong: [`$${frac(q, p)}$`, `$${frac(-p, q)}$`, `$${frac(p, q)}$`],
          hints: ["수직인 두 직선은 기울기의 곱이 $-1$이에요.", "기울기의 역수를 구한 다음 부호를 바꿔요."],
          explain: `기울기 $${frac(p, q)}$의 역수는 $${frac(q, p)}$이고, 부호를 바꾸면 $${frac(-q, p)}$예요. 확인하면 $${frac(p, q)} \\times ${reduce(-q, p)[0] < 0 ? `\\left(${frac(-q, p)}\\right)` : frac(-q, p)} = -1$이에요.`.replace(`$${frac(-q, p)}$예요.`, `$${frac(-q, p)}$${josa(reduce(-q, p)[1] === 1 ? reduce(-q, p)[0] : Math.abs(reduce(-q, p)[0]), "이에요/예요").replace(/^-?\d+/, "")}.`),
        });
      },
    },
    {
      id: "find-a",
      title: "평행·수직이 되는 a",
      level: 1,
      make: (r) => {
        const m = r.nonzero(-5, 5);
        const n = r.nonzero(-5, 5);
        if (r.bool()) {
          const B = r.pick([1, -1, 2, -2, 3]);
          const C = r.nonzero(-8, 8);
          need(-C / B !== n && Math.abs(m) !== 1);
          return numeric({
            prompt: `두 직선 $y = ax ${sg(n)}$${josa(n, "과/와").slice(String(n).length)} $${general(-m * B, B, C)}$이 서로 평행할 때, $a$의 값을 구하세요.`,
            answer: m,
            hints: ["둘째 직선을 $y = \\square x + \\square$ 꼴로 바꿔 기울기를 읽어요.", "평행한 두 직선은 기울기가 같아요."],
            explain: `$${general(-m * B, B, C)}$을 정리하면 $${yEq(m, 1, -C, B)}$이라 기울기가 $${num(m)}$이에요. 평행하려면 기울기가 같아야 하므로 ${josa(`$a = ${num(m)}$`, "이에요/예요")}. $y$절편이 달라서 일치하지 않아요.`.replace(`기울기가 $${num(m)}$이에요.`, `기울기가 ${josa(`$${num(m)}$`, "이에요/예요")}.`),
          });
        }
        const n2 = r.nonzero(-5, 5);
        return numeric({
          prompt: `두 직선 $y = ax ${sg(n)}$${josa(n, "과/와").slice(String(n).length)} $${yEq(-1, m, n2)}$${josa(n2, "이/가").slice(String(n2).length)} 서로 수직일 때, $a$의 값을 구하세요.`,
          answer: m,
          hints: ["수직인 두 직선은 기울기의 곱이 $-1$이에요.", `$a \\times ${m > 0 ? `\\left(${frac(-1, m)}\\right)` : frac(-1, m)} = -1$을 풀어요.`],
          explain: `기울기의 곱이 $-1$이어야 하므로 $a \\times ${m > 0 ? `\\left(${frac(-1, m)}\\right)` : frac(-1, m)} = -1$이에요. 그래서 ${josa(`$a = ${num(m)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "relation",
      title: "두 직선의 위치 관계",
      level: 2,
      make: (r) => {
        const [p, q] = r.pick(SLOPES);
        const n = r.nonzero(-4, 4);
        const kind = r.int(0, 3);
        const k = r.pick([1, -1, 2, -2, 3]);
        let a: number, b: number, c: number;
        if (kind === 0) [a, b, c] = [k * p, -k * q, k * q * n + r.nonzero(-5, 5)];
        else if (kind === 1) [a, b, c] = [k * p, -k * q, k * q * n];
        else if (kind === 2) [a, b, c] = [k * q, k * p, k * p * r.nonzero(-3, 3)];
        else [a, b, c] = [k * p, k * q, k * q * r.nonzero(-3, 3)];
        need(!(kind === 1 && k === 1) && Math.abs(c) <= 40);
        // 실제 계수로 관계를 다시 계산: 직선 1은 px − qy + qn = 0
        const cross = p * b - -q * a;
        const same = cross === 0 && p * c - q * n * a === 0;
        const rel = cross === 0 ? (same ? 1 : 0) : p * a + -q * b === 0 ? 2 : 3;
        need(rel === kind);
        const why = [
          "기울기가 같고 $y$절편이 달라서 두 직선은 평행해요.",
          "기울기도 $y$절편도 같아서 두 직선은 일치해요.",
          "기울기의 곱이 $-1$이라서 두 직선은 수직으로 만나요.",
          "기울기가 다르니 한 점에서 만나고, 기울기의 곱이 $-1$이 아니니 수직은 아니에요.",
        ][rel];
        return pickOne({
          prompt: `두 직선 $${yEq(p, q, n)}$, $${general(a, b, c)}$의 위치 관계로 옳은 것은 어느 것일까요?`,
          choices: REL,
          correct: REL[rel],
          hints: ["둘째 직선을 $y = \\square x + \\square$ 꼴로 바꿔요.", "기울기가 같은지, 기울기의 곱이 $-1$인지 확인해요."],
          explain: `$${general(a, b, c)}$을 정리하면 $${yEq(-a, b, -c, b)}$이므로 둘째 직선은 기울기가 $${frac(-a, b)}$, $y$절편이 $${frac(-c, b)}$인 직선이에요. 첫째 직선은 기울기가 $${frac(p, q)}$, $y$절편이 $${num(n)}$인 직선이에요. ${why}`,
        });
      },
    },
    {
      id: "parallel-through-point",
      title: "한 점을 지나는 평행선",
      level: 2,
      make: (r) => {
        const m = r.nonzero(-4, 4);
        const n = r.nonzero(-6, 6);
        const x1 = r.nonzero(-4, 4);
        const y1 = r.int(-6, 6);
        const ans = y1 - m * x1;
        need(ans !== n && ans !== 0 && Math.abs(m) !== 1);
        return numeric({
          prompt: `점 ${josa(pt(x1, y1), "을/를")} 지나고 직선 $${yEq(m, 1, n)}$에 평행한 직선의 $y$절편을 구하세요.`,
          answer: ans,
          hints: ["① 기울기를 정하고 ② 한 점을 넣어요.", `평행한 직선의 기울기는 $${num(m)}$로 같아요.`.replace(`$${num(m)}$로`, josa(`$${num(m)}$`, "으로/로"))],
          explain: `평행하므로 기울기는 $${num(m)}$이에요. $${sub("y", y1)} = ${num(m)}(${sub("x", x1)})$에서 $${yEq(m, 1, ans)}$이니 $y$절편은 ${josa(`$${num(ans)}$`, "이에요/예요")}.`.replace(`기울기는 $${num(m)}$이에요.`, `기울기는 ${josa(`$${num(m)}$`, "이에요/예요")}.`),
        });
      },
    },
    {
      id: "perpendicular-through-point",
      title: "한 점을 지나는 수선의 방정식",
      level: 2,
      make: (r) => {
        const m = r.pick([-4, -3, -2, 2, 3, 4]);
        const c = r.nonzero(-8, 8);
        const x1 = r.nonzero(-4, 4);
        const y1 = r.int(-5, 5);
        const n = y1 - m * x1;
        need(n !== 0 && x1 + m * y1 + c !== 0);
        return choice(r, {
          prompt: `점 ${josa(pt(x1, y1), "을/를")} 지나고 직선 $${general(1, m, c)}$에 수직인 직선의 방정식은 무엇일까요?`,
          correct: `$${yEq(m, 1, n)}$`,
          wrong: [`$${yEq(-1, m, m * y1 + x1, m)}$`, `$${yEq(-m, 1, y1 + m * x1)}$`, `$${yEq(m, 1, y1 + m * x1)}$`, `$${yEq(m, 1, y1)}$`, `$${yEq(1, m, m * y1 - x1, m)}$`],
          hints: ["주어진 직선을 $y = \\square x + \\square$ 꼴로 바꿔 기울기를 읽어요.", "그 기울기의 역수에 부호를 바꾼 것이 수직인 직선의 기울기예요."],
          explain: `$${general(1, m, c)}$은 $${yEq(-1, m, -c, m)}$이라 기울기가 $${frac(-1, m)}$이에요. 수직인 직선의 기울기는 $${num(m)}$이므로 $${sub("y", y1)} = ${num(m)}(${sub("x", x1)})$, 곧 ${josa(`$${yEq(m, 1, n)}$`, "이에요/예요")}.`.replace(`$${frac(-1, m)}$이에요.`, `$${frac(-1, m)}$이고,`).replace("이고, 수직인", "이고, 여기에 수직인"),
        });
      },
    },
    {
      id: "right-angle-point",
      title: "직각이 되는 점",
      level: 2,
      make: (r) => {
        const x2 = r.int(-3, 3);
        const y2 = r.int(-3, 3);
        const a = r.nonzero(-4, 4);
        const b = r.nonzero(-4, 4);
        const t = r.pick([1, -1, 2, -2]);
        const [ax, ay] = [x2 + a, y2 + b];
        const [cx, k] = [x2 - b * t, y2 + a * t];
        need(Math.abs(a) !== Math.abs(b) && k !== 0 && Math.abs(k) <= 10 && Math.abs(cx) <= 10);
        return numeric({
          prompt: `세 점 A${pt(ax, ay)}, B${pt(x2, y2)}, C$(${num(cx)}, k)$에 대하여 두 직선 AB와 BC가 서로 수직일 때, $k$의 값을 구하세요.`,
          answer: k,
          hints: ["직선 AB의 기울기를 먼저 구해요.", "직선 BC의 기울기는 그 역수에 부호를 바꾼 것이어야 해요."],
          explain: `직선 AB의 기울기는 $\\frac{${num(ay)} - ${paren(y2)}}{${num(ax)} - ${paren(x2)}} = ${frac(b, a)}$이니 직선 BC의 기울기는 $${frac(-a, b)}$이어야 해요. $\\frac{k - ${paren(y2)}}{${num(cx)} - ${paren(x2)}} = ${frac(-a, b)}$에서 $k - ${paren(y2)} = ${num(a * t)}$이므로 ${josa(`$k = ${num(k)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "perpendicular-bisector",
      title: "수직이등분선",
      level: 3,
      make: (r) => {
        const mx = r.nonzero(-4, 4);
        const my = r.int(-4, 4);
        const k = r.pick([-3, -2, 2, 3]);
        const t = r.pick([1, -1, 2, -2]);
        const [ax, ay, bx, by] = [mx - k * t, my + t, mx + k * t, my - t];
        const ans = my - k * mx;
        need(ans !== 0);
        return numeric({
          prompt: `두 점 A${pt(ax, ay)}, B${josa(pt(bx, by), "을/를")} 잇는 선분 AB의 수직이등분선(AB의 중점을 지나고 AB에 수직인 직선)의 $y$절편을 구하세요.`,
          answer: ans,
          hints: ["AB의 중점은 두 점의 좌표를 각각 더해 2로 나눈 점이에요.", "AB의 기울기를 구하고, 그 역수에 부호를 바꿔요."],
          explain: `중점은 ${pt(mx, my)}, AB의 기울기는 $\\frac{${num(by)} - ${paren(ay)}}{${num(bx)} - ${paren(ax)}} = ${frac(-1, k)}$이니 수직이등분선의 기울기는 $${num(k)}$예요. $${sub("y", my)} = ${num(k)}(${sub("x", mx)})$에서 $${yEq(k, 1, ans)}$이고 $y$절편은 ${josa(`$${num(ans)}$`, "이에요/예요")}.`.replace(`기울기는 $${num(k)}$예요.`, `기울기는 ${josa(`$${num(k)}$`, "이에요/예요")}.`),
        });
      },
    },
    {
      id: "perpendicular-general-a",
      title: "일반형에서 수직이 되는 a",
      level: 3,
      make: (r) => {
        const b = r.pick([-3, -2, -1, 1, 2, 3]);
        const s = r.pick([-2, -1, 2, 3]);
        const a = r.nonzero(-4, 4);
        const a2 = b * (s - 1);
        const d = -a * s;
        const c1 = r.nonzero(-6, 6);
        const c2 = r.nonzero(-6, 6);
        const l1 = `ax ${b < 0 ? "-" : "+"} ${term(Math.abs(b), "y")} ${sg(c1)} = 0`;
        const l2 = `${term(a2, "x")} + (a ${sg(d)})y ${sg(c2)} = 0`;
        return numeric({
          prompt: `두 직선 $${l1}$과 $${l2}$이 서로 수직일 때, $a$의 값을 구하세요.`,
          answer: a,
          hints: ["두 직선 $ax + by + c = 0$, $a'x + b'y + c' = 0$이 수직이면 $aa' + bb' = 0$이에요.", `$a \\times ${paren(a2)} + ${paren(b)} \\times (a ${sg(d)}) = 0$을 풀어요.`],
          explain: `수직 조건 $aa' + bb' = 0$에 넣으면 $a \\times ${paren(a2)} + ${paren(b)} \\times (a ${sg(d)}) = 0$이에요. 정리하면 $${linear([[a2 + b, "a"], [b * d, ""]])} = 0$이니 ${josa(`$a = ${num(a)}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
