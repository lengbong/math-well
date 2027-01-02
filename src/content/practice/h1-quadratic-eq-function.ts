import type { PracticeSet } from "@/content/types";
import { josa, linear, need, num, numeric, paren, pickOne, poly, signed } from "@/lib/practice";

/** 수식에 조사를 붙인다: J("x = 3", "을/를") → "$x = 3$을" */
const J = (tex: string, pair: `${string}/${string}` = "이에요/예요") => josa(`$${tex}$`, pair);
const eq = (c: number[]) => `${poly(c)} = 0`;
/** 인수분해 꼴 (x − p)(x − q) */
const fac = (p: number, q: number) => [p, q].map((a) => (a === 0 ? "x" : `(${poly([1, -a])})`)).join("");
const COUNTS = ["0개", "1개", "2개"];
const RELATIONS = ["서로 다른 두 점에서 만나요", "한 점에서 만나요(접해요)", "만나지 않아요"];

const set: PracticeSet = {
  conceptId: "h1-quadratic-eq-function",
  templates: [
    {
      id: "other-intercept",
      title: "x축과 만나는 다른 한 점",
      level: 1,
      make: (r) => {
        const p = r.nonzero(-6, 7);
        const q = r.nonzero(-6, 7);
        need(p !== q && p + q !== 0);
        const c = [1, -(p + q), p * q];
        return numeric({
          prompt: `이차함수 $y = ${poly(c)}$의 그래프는 $x$축과 두 점에서 만나요. 한 점의 $x$좌표가 $${num(p)}$일 때, 다른 한 점의 $x$좌표를 구하세요.`,
          answer: q,
          hints: ["$x$축과 만나는 점의 $x$좌표는 $y = 0$으로 놓은 이차방정식의 해예요.", `${J(eq(c), "을/를")} 풀어요.`],
          explain: `$y = 0$으로 놓으면 $${eq(c)}$, 곧 $${fac(p, q)} = 0$. 해는 $x = ${num(p)}$ 또는 $x = ${num(q)}$. 다른 한 점의 $x$좌표는 ${J(num(q))}.`,
        });
      },
    },
    {
      id: "count-x-axis",
      title: "x축과 만나는 점의 개수",
      level: 1,
      make: (r) => {
        const kind = r.int(0, 2);
        let c: number[];
        if (kind === 1) {
          const a = r.pick([1, 1, -1, 4]);
          const m = r.nonzero(-6, 6);
          c = a === 4 ? [4, -4 * m, m * m] : [a, -2 * a * m, a * m * m];
          need(a !== 4 || m % 2 !== 0);
        } else {
          c = [r.pick([1, 1, 2, -1]), r.int(-7, 7), r.nonzero(-8, 8)];
        }
        const D = c[1] * c[1] - 4 * c[0] * c[2];
        need(kind === 0 ? D < 0 : kind === 1 ? D === 0 : D > 0);
        return pickOne({
          prompt: `이차함수 $y = ${poly(c)}$의 그래프와 $x$축이 만나는 점은 몇 개일까요?`,
          choices: COUNTS,
          correct: COUNTS[kind],
          hints: [`$y = 0$으로 놓은 이차방정식 $${eq(c)}$의 실근의 개수와 같아요.`, "판별식 $D = b^{2} - 4ac$의 부호를 봐요."],
          explain: `$${eq(c)}$의 판별식은 $D = ${paren(c[1])}^{2} - 4 \\times ${paren(c[0])} \\times ${paren(c[2])} = ${num(D)}$. ${D > 0 ? "$D > 0$이라 서로 다른 두 실근이 있으니 두 점에서 만나요." : D === 0 ? "$D = 0$이라 중근이니 한 점에서 만나요(접해요)." : "$D < 0$이라 실근이 없으니 만나지 않아요."}`,
        });
      },
    },
    {
      id: "intercept-distance",
      title: "x축과 만나는 두 점 사이의 거리",
      level: 1,
      make: (r) => {
        const p = r.int(-7, 6);
        const q = r.int(-5, 8);
        const a = r.pick([1, 1, 1, 2, -1]);
        need(p < q && p !== 0 && q !== 0 && q - p >= 2);
        const c = [a, -a * (p + q), a * p * q];
        return numeric({
          prompt: `이차함수 $y = ${poly(c)}$의 그래프가 $x$축과 만나는 두 점 사이의 거리를 구하세요.`,
          answer: q - p,
          hints: ["$y = 0$으로 놓고 이차방정식을 풀어 두 점의 $x$좌표를 구해요.", "거리는 큰 $x$좌표에서 작은 $x$좌표를 뺀 값이에요."],
          explain: `${J(eq(c), "을/를")} ${a === 1 ? "" : `${J(num(a), "으로/로")} 나누고 `}인수분해하면 $${fac(p, q)} = 0$. 두 점의 $x$좌표는 $${num(p)}$, $${num(q)}$. 거리는 ${J(`${num(q)} - ${paren(p)} = ${q - p}`)}.`,
        });
      },
    },
    {
      id: "line-intersection",
      title: "포물선과 직선이 만나는 점",
      level: 2,
      make: (r) => {
        const u = r.int(-4, 4);
        const v = r.int(-3, 5);
        const m = r.nonzero(-3, 3);
        const n = r.int(-5, 5);
        need(u < v);
        const [b, c] = [m - (u + v), n + u * v];
        need(Math.abs(b) <= 8 && Math.abs(c) <= 12);
        const big = r.bool(0.6);
        const x0 = big ? v : u;
        const ans = m * x0 + n;
        const line = linear([[m, "x"], [n, ""]]);
        return numeric({
          prompt: `포물선 ${J(`y = ${poly([1, b, c])}`, "과/와")} 직선 ${J(`y = ${line}`, "이/가")} 만나는 두 점 중 $x$좌표가 더 ${big ? "큰" : "작은"} 점의 $y$좌표를 구하세요.`,
          answer: ans,
          hints: ["만나는 점에서는 두 식의 $y$값이 같아요. 두 식을 같다고 놓아요.", "$x$를 구한 다음 직선의 식에 넣어 $y$를 구해요."],
          explain: `$${poly([1, b, c])} = ${line}$, 이 식을 정리하면 $${eq([1, -(u + v), u * v])}$, 곧 $${fac(u, v)} = 0$. $x$좌표가 더 ${big ? "큰" : "작은"} 점은 $x = ${num(x0)}$. 직선의 식에 넣으면 ${J(`y = ${num(m)} \\times ${paren(x0)} ${signed(n)} = ${num(ans)}`)}.`,
        });
      },
    },
    {
      id: "relation",
      title: "포물선과 직선의 위치 관계",
      level: 2,
      make: (r) => {
        const kind = r.int(0, 2);
        const m = r.nonzero(-4, 4);
        const n = r.int(-6, 6);
        let B: number;
        let C: number;
        if (kind === 1) {
          const h = r.nonzero(-4, 4);
          [B, C] = [-2 * h, h * h];
        } else {
          [B, C] = [r.int(-6, 6), r.nonzero(-9, 9)];
        }
        const D = B * B - 4 * C;
        need(kind === 0 ? D > 0 : kind === 1 ? D === 0 : D < 0);
        const [b, c] = [B + m, C + n];
        need(Math.abs(b) <= 8 && Math.abs(c) <= 14);
        const par = poly([1, b, c]);
        const line = linear([[m, "x"], [n, ""]]);
        return pickOne({
          prompt: `포물선 $y = ${par}$, 직선 $y = ${line}$. 이 둘은 어떤 관계일까요?`,
          choices: RELATIONS,
          correct: RELATIONS[kind],
          hints: ["두 식을 같다고 놓고 한쪽으로 모아 이차방정식을 만들어요.", "그 이차방정식의 판별식의 부호로 만나는 점의 개수를 알 수 있어요."],
          explain: `$${par} = ${line}$에서 한쪽으로 모으면 $${eq([1, B, C])}$. 판별식은 $D = ${paren(B)}^{2} - 4 \\times ${paren(C)} = ${num(D)}$. ${D > 0 ? "$D > 0$이라 서로 다른 두 점에서 만나요." : D === 0 ? "$D = 0$이라 한 점에서 만나요(접해요)." : "$D < 0$이라 만나지 않아요."}`,
        });
      },
    },
    {
      id: "tangent-n",
      title: "접하게 하는 y절편",
      level: 2,
      make: (r) => {
        const e = r.nonzero(-4, 4);
        const m = r.nonzero(-4, 4);
        const c = r.int(-6, 6);
        const b = m + 2 * e;
        const n = c - e * e;
        need(Math.abs(b) <= 9 && n !== 0);
        const par = poly([1, b, c]);
        const line = linear([[m, "x"], [1, "n"]]);
        const cst = linear([[c, ""], [-1, "n"]]);
        return numeric({
          prompt: `직선 ${J(`y = ${line}`, "이/가")} 포물선 $y = ${par}$에 접할 때, 상수 $n$의 값을 구하세요.`,
          answer: n,
          hints: ["두 식을 같다고 놓고 한쪽으로 모아 이차방정식을 만들어요.", "접하면 만나는 점이 하나이니 판별식이 0이에요."],
          explain: `$${par} = ${line}$에서 $${linear([[1, "x^{2}"], [2 * e, "x"]])} + (${cst}) = 0$. 접하려면 $\\dfrac{D}{4} = ${paren(e)}^{2} - (${cst}) = 0$이어야 해요. $${linear([[e * e - c, ""], [1, "n"]])} = 0$에서 ${J(`n = ${num(n)}`)}.`,
        });
      },
    },
    {
      id: "integer-k",
      title: "만나거나 만나지 않게 하는 정수",
      level: 2,
      make: (r) => {
        const d = r.nonzero(-7, 7);
        const m = r.nonzero(-3, 3);
        const c = r.int(-5, 5);
        const b = m + d;
        need(b !== 0 && Math.abs(b) <= 8);
        const apart = r.bool();
        // D = d² − 4(c − k). 만나지 않음: k < c − d²/4, 두 점: k > c − d²/4
        const lim = c - (d * d) / 4;
        const ans = apart ? Math.ceil(lim) - 1 : Math.floor(lim) + 1;
        const par = poly([1, b, c]);
        const line = linear([[m, "x"], [1, "k"]]);
        const limTex = Number.isInteger(lim) ? num(lim) : `${lim < 0 ? "-" : ""}\\dfrac{${Math.abs(4 * c - d * d)}}{4}`;
        return numeric({
          prompt: `포물선 ${J(`y = ${par}`, "과/와")} 직선 ${J(`y = ${line}`, "이/가")} ${apart ? "만나지 않도록" : "서로 다른 두 점에서 만나도록"} 하는 정수 $k$ 중 가장 ${apart ? "큰" : "작은"} 값을 구하세요.`,
          answer: ans,
          hints: ["두 식을 같다고 놓고 한쪽으로 모아 이차방정식을 만들어요.", apart ? "만나지 않으려면 판별식이 음수여야 해요." : "서로 다른 두 점에서 만나려면 판별식이 양수여야 해요."],
          explain: `$${par} = ${line}$에서 $${linear([[1, "x^{2}"], [d, "x"], [c, ""], [-1, "k"]])} = 0$. 판별식은 $D = ${d * d} - 4(${linear([[c, ""], [-1, "k"]])}) = ${linear([[4, "k"], [d * d - 4 * c, ""]])}$. ${apart ? "$D < 0$" : "$D > 0$"}이어야 하므로 $k ${apart ? "<" : ">"} ${limTex}$${Number.isInteger(lim) ? "" : ` $(= ${num(lim)})$`}. 이를 만족하는 정수 중 가장 ${apart ? "큰" : "작은"} 값은 ${J(num(ans))}.`,
        });
      },
    },
    {
      id: "tangent-point",
      title: "접점 찾기",
      level: 3,
      make: (r) => {
        const p = r.nonzero(-4, 4);
        const m = r.nonzero(-4, 4);
        const c = r.int(-5, 6);
        const b = m - 2 * p;
        need(b !== 0 && Math.abs(b) <= 9);
        const q = p * p + b * p + c;
        const k = q - m * p;
        const par = poly([1, b, c]);
        const line = linear([[m, "x"], [1, "k"]]);
        return numeric({
          prompt: `직선 ${J(`y = ${line}`, "이/가")} 포물선 $y = ${par}$에 접하고, 그 접점이 $(p, q)$예요. $k + p + q$의 값을 구하세요.`,
          answer: k + p + q,
          hints: ["두 식을 같다고 놓은 이차방정식의 판별식이 0이 되는 $k$를 먼저 구해요.", "그때의 중근이 접점의 $x$좌표 $p$예요. $q$는 직선이나 포물선의 식에 넣어 구해요."],
          explain: `$${par} = ${line}$에서 $${linear([[1, "x^{2}"], [-2 * p, "x"], [c, ""], [-1, "k"]])} = 0$. $\\dfrac{D}{4} = ${p * p} - (${linear([[c, ""], [-1, "k"]])}) = 0$에서 $k = ${num(k)}$. 이때 방정식은 $(${poly([1, -p])})^{2} = 0$이라 $p = ${num(p)}$, $q = ${num(m)} \\times ${paren(p)} ${signed(k)} = ${num(q)}$. 그래서 ${J(`k + p + q = ${num(k + p + q)}`)}.`,
        });
      },
    },
    {
      id: "distance-to-k",
      title: "두 점 사이의 거리로 상수 찾기",
      level: 3,
      make: (r) => {
        const h = r.nonzero(-5, 5);
        const e = r.int(1, 5);
        const k = h * h - e * e;
        need(k !== 0);
        const par = linear([[1, "x^{2}"], [-2 * h, "x"], [1, "k"]]);
        return numeric({
          prompt: `이차함수 $y = ${par}$의 그래프가 $x$축과 만나는 두 점 사이의 거리가 ${2 * e}일 때, 상수 $k$의 값을 구하세요.`,
          answer: k,
          hints: [`두 점의 $x$좌표는 이차방정식 $${par} = 0$의 두 근이에요. 두 근의 합은 ${J(num(2 * h))}.`, `합이 $${num(2 * h)}$, 차가 ${2 * e}인 두 수를 찾아요. $k$는 두 근의 곱이에요.`],
          explain: `두 근을 $\\alpha$, $\\beta$ $(\\alpha < \\beta)$라 하면 $\\alpha + \\beta = ${num(2 * h)}$, $\\beta - \\alpha = ${2 * e}$. 연립하면 $\\alpha = ${num(h - e)}$, $\\beta = ${num(h + e)}$. $k$는 두 근의 곱이므로 ${J(`k = ${paren(h - e)} \\times ${paren(h + e)} = ${num(k)}`)}.`,
        });
      },
    },
  ],
};
export default set;
