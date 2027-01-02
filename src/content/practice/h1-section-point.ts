import type { PracticeSet } from "@/content/types";
import { choice, frac, gcd, josa, need, num, numeric, paren, type Rng } from "@/lib/practice";

/** 수식에 조사를 붙인다 */
const J = (tex: string | number, pair: `${string}/${string}` = "이에요/예요") => josa(`$${tex}$`, pair);
type Pt = [number, number];
const pt = (p: Pt) => `$(${num(p[0])}, ${num(p[1])})$`;
const same = (p: Pt, q: Pt) => p[0] === q[0] && p[1] === q[1];
/** 정답과 다른 점만 보기로 남긴다 */
const wrongs = (correct: Pt, cands: Pt[]) => cands.filter((c) => !same(c, correct) && Number.isInteger(c[0]) && Number.isInteger(c[1])).map(pt);
/** 서로소인 비 m : n (m ≠ n) */
function ratio(r: Rng, max = 4): [number, number] {
  const m = r.int(1, max);
  const n = r.int(1, max);
  need(m !== n && gcd(m, n) === 1);
  return [m, n];
}
/** A에서 B까지를 m : n으로 내분하는 점(좌표가 정수가 되도록 B를 만든다) */
function segment(r: Rng, m: number, n: number, span = 3): { A: Pt; B: Pt; P: Pt } {
  const A: Pt = [r.int(-6, 6), r.int(-6, 6)];
  const step: Pt = [r.nonzero(-span, span), r.nonzero(-span, span)];
  const B: Pt = [A[0] + (m + n) * step[0], A[1] + (m + n) * step[1]];
  const P: Pt = [A[0] + m * step[0], A[1] + m * step[1]];
  need(Math.abs(B[0]) <= 15 && Math.abs(B[1]) <= 15);
  return { A, B, P };
}
/** (m·b + n·a)/(m + n) = 값 */
const formula = (m: number, n: number, a: number, b: number) =>
  `\\frac{${m} \\times ${paren(b)} + ${n} \\times ${paren(a)}}{${m} + ${n}} = ${num((m * b + n * a) / (m + n))}`;

const set: PracticeSet = {
  conceptId: "h1-section-point",
  templates: [
    {
      id: "midpoint",
      title: "중점",
      level: 1,
      make: (r) => {
        const A: Pt = [r.int(-8, 8), r.int(-8, 8)];
        const h: Pt = [r.nonzero(-5, 5), r.nonzero(-5, 5)];
        const B: Pt = [A[0] + 2 * h[0], A[1] + 2 * h[1]];
        const M: Pt = [A[0] + h[0], A[1] + h[1]];
        need(Math.abs(h[0]) !== Math.abs(h[1]) || A[0] !== A[1]);
        return choice(r, {
          prompt: `두 점 A${pt(A)}, B${pt(B)}에 대하여 선분 AB의 중점은?`,
          correct: pt(M),
          wrong: wrongs(M, [[A[0] + B[0], A[1] + B[1]], [h[0], h[1]], [2 * h[0], 2 * h[1]], [M[1], M[0]], [M[0] + 1, M[1]], [M[0], M[1] - 1]]),
          hints: ["중점의 좌표는 두 끝점 좌표의 평균이에요.", "$x$좌표끼리, $y$좌표끼리 더해서 2로 나눠요."],
          explain: `$x$좌표는 $\\frac{${num(A[0])} + ${paren(B[0])}}{2} = ${num(M[0])}$, $y$좌표는 ${J(`\\frac{${num(A[1])} + ${paren(B[1])}}{2} = ${num(M[1])}`)}. 그래서 중점은 ${pt(M)} 점이에요.`,
        });
      },
    },
    {
      id: "fraction-of-segment",
      title: "전체의 몇 분의 몇",
      level: 1,
      make: (r) => {
        const [m, n] = ratio(r, 6);
        const fromA = r.bool();
        const k = fromA ? m : n;
        return numeric({
          prompt: `선분 AB를 ${J(`${m} : ${n}`, "으로/로")} 내분하는 점 P는 ${fromA ? "A" : "B"}에서 출발해 선분 전체의 얼마만큼 간 곳일까요? 분수로 답하세요.`,
          answer: k / (m + n),
          hints: [`${J(`${m} : ${n}`, "은/는")} '부분 : 부분'이에요. 전체는 몇 칸일까요?`, `$\\overline{AP} : \\overline{PB} = ${m} : ${n}$에서 ${fromA ? "A" : "B"}부터 P까지는 몇 칸인지 보세요.`],
          explain: `전체가 $${m} + ${n} = ${m + n}$칸이고 A에서 P까지 ${m}칸, P에서 B까지 ${n}칸이에요. ${fromA ? "A" : "B"}에서 ${k}칸 갔으니 전체의 $${frac(k, m + n)}$ 지점이에요.`,
        });
      },
    },
    {
      id: "x-coordinate",
      title: "그림자로 좌표 하나 구하기",
      level: 1,
      make: (r) => {
        const [m, n] = ratio(r);
        const { A, B, P } = segment(r, m, n);
        const isX = r.bool();
        const i = isX ? 0 : 1;
        const total = B[i] - A[i];
        return numeric({
          prompt: `두 점 A${pt(A)}, B${pt(B)}에 대하여 선분 AB를 ${J(`${m} : ${n}`, "으로/로")} 내분하는 점의 $${isX ? "x" : "y"}$좌표를 구하세요.`,
          answer: P[i],
          hints: [`$${isX ? "x" : "y"}$좌표만 떼어 수직선 문제로 생각해요. $${num(A[i])}$에서 $${num(B[i])}$까지 가는 길이에요.`, `A 쪽에서 출발해 전체의 $${frac(m, m + n)}$만큼 가요.`],
          explain: `$${num(A[i])}$에서 $${num(B[i])}$까지는 $${num(total)}$만큼이에요. A 쪽에서 그 $${frac(m, m + n)}$만큼 가면 ${J(`${num(A[i])} + ${paren((total * m) / (m + n))} = ${num(P[i])}`)}. 공식으로도 ${J(formula(m, n, A[i], B[i]))}.`,
        });
      },
    },
    {
      id: "section-point",
      title: "내분점의 좌표",
      level: 2,
      make: (r) => {
        const [m, n] = ratio(r);
        const { A, B, P } = segment(r, m, n);
        const Q: Pt = [B[0] - (P[0] - A[0]), B[1] - (P[1] - A[1])]; // n : m 내분점
        const mid: Pt = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
        return choice(r, {
          prompt: `두 점 A${pt(A)}, B${pt(B)}에 대하여 선분 AB를 ${J(`${m} : ${n}`, "으로/로")} 내분하는 점은?`,
          correct: pt(P),
          wrong: wrongs(P, [Q, mid, [P[0], Q[1]], [Q[0], P[1]], [P[1], P[0]], [P[0] + 1, P[1] - 1]]),
          hints: [`$x$좌표와 $y$좌표를 따로 구해요. 비의 앞의 수 ${J(m, "은/는")} B의 좌표와, 뒤의 수 ${J(n, "은/는")} A의 좌표와 엇갈려 곱해요.`, m > n ? "비의 앞의 수가 더 크니 점은 B에 더 가까워요." : "비의 앞의 수가 더 작으니 점은 A에 더 가까워요."],
          explain: `$x$좌표는 $${formula(m, n, A[0], B[0])}$, $y$좌표는 ${J(formula(m, n, A[1], B[1]))}. 그래서 내분점은 ${pt(P)} 점이에요. 엇갈리지 않게 곱하면 $${n} : ${m}$ 내분점 ${pt(Q)} 점이 나와요.`,
        });
      },
    },
    {
      id: "centroid",
      title: "삼각형의 무게중심",
      level: 2,
      make: (r) => {
        const G: Pt = [r.int(-4, 4), r.int(-4, 4)];
        const A: Pt = [r.int(-8, 8), r.int(-8, 8)];
        const B: Pt = [r.int(-8, 8), r.int(-8, 8)];
        const C: Pt = [3 * G[0] - A[0] - B[0], 3 * G[1] - A[1] - B[1]];
        need(Math.abs(C[0]) <= 9 && Math.abs(C[1]) <= 9);
        // 세 점이 한 직선 위에 있으면 안 된다
        need((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) !== 0);
        need(G[0] !== 0 || G[1] !== 0);
        const sx = 3 * G[0];
        const sy = 3 * G[1];
        return choice(r, {
          prompt: `세 점 A${pt(A)}, B${pt(B)}, C${pt(C)}에 대하여 삼각형 ABC의 무게중심은?`,
          correct: pt(G),
          wrong: wrongs(G, [[sx, sy], [sx / 2, sy / 2], [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], [G[1], G[0]], [G[0] + 1, G[1]], [G[0], G[1] + 1]]),
          hints: ["무게중심의 좌표는 세 꼭짓점 좌표의 평균이에요.", "$x$좌표 셋을 더해 3으로, $y$좌표 셋을 더해 3으로 나눠요."],
          explain: `$x$좌표는 $\\frac{${num(A[0])} + ${paren(B[0])} + ${paren(C[0])}}{3} = ${num(G[0])}$, $y$좌표는 ${J(`\\frac{${num(A[1])} + ${paren(B[1])} + ${paren(C[1])}}{3} = ${num(G[1])}`)}. 그래서 무게중심은 ${pt(G)} 점이에요.`,
        });
      },
    },
    {
      id: "find-ratio",
      title: "어떤 비로 나눌까",
      level: 2,
      make: (r) => {
        const [m, n] = ratio(r, 5);
        const { A, B, P } = segment(r, m, n, 2);
        const rt = (a: number, b: number) => `$${a} : ${b}$`;
        return choice(r, {
          prompt: `세 점 A${pt(A)}, B${pt(B)}, P${pt(P)}에 대하여 점 P는 선분 AB를 어떤 비로 내분할까요?`,
          correct: rt(m, n),
          wrong: [rt(n, m), rt(m, m + n), rt(n, m + n), rt(m + n, m), rt(1, 1)],
          hints: [`$x$좌표만 봐요. $${num(A[0])}$에서 $${num(P[0])}$까지와 $${num(P[0])}$에서 $${num(B[0])}$까지의 칸 수를 세요.`, "$\\overline{AP} : \\overline{PB}$를 가장 간단한 자연수의 비로 나타내요."],
          explain: `$x$좌표에서 A부터 P까지는 $${Math.abs(P[0] - A[0])}$칸, P부터 B까지는 $${Math.abs(B[0] - P[0])}$칸이에요. 그림자도 선분과 같은 비로 나뉘니 $\\overline{AP} : \\overline{PB} = ${Math.abs(P[0] - A[0])} : ${Math.abs(B[0] - P[0])}$, 곧 ${rt(m, n)} 내분점이에요. $y$좌표로 세어도 같은 비가 나와요.`,
        });
      },
    },
    {
      id: "centroid-reverse",
      title: "무게중심에서 꼭짓점 찾기",
      level: 2,
      make: (r) => {
        const G: Pt = [r.int(-4, 4), r.int(-4, 4)];
        const A: Pt = [r.int(-7, 7), r.int(-7, 7)];
        const B: Pt = [r.int(-7, 7), r.int(-7, 7)];
        const C: Pt = [3 * G[0] - A[0] - B[0], 3 * G[1] - A[1] - B[1]];
        need(Math.abs(C[0]) <= 12 && Math.abs(C[1]) <= 12 && C[0] + C[1] !== 0);
        need((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) !== 0);
        return numeric({
          prompt: `세 점 A${pt(A)}, B${pt(B)}, C$(p, q)$를 꼭짓점으로 하는 삼각형의 무게중심이 G${pt(G)}일 때, $p + q$의 값을 구하세요.`,
          answer: C[0] + C[1],
          hints: [`세 $x$좌표의 합은 무게중심의 $x$좌표의 3배인 ${J(num(3 * G[0]), "이어야/여야")} 해요.`, "$y$좌표도 같은 방법으로 식을 세워요."],
          explain: `$x$좌표의 식 $${num(A[0])} + ${paren(B[0])} + p = 3 \\times ${paren(G[0])}$에서 $p = ${num(C[0])}$, $y$좌표의 식 $${num(A[1])} + ${paren(B[1])} + q = 3 \\times ${paren(G[1])}$에서 ${J(`q = ${num(C[1])}`)}. 그래서 ${J(`p + q = ${num(C[0] + C[1])}`)}.`,
        });
      },
    },
    {
      id: "endpoint-reverse",
      title: "내분점에서 끝점 찾기",
      level: 3,
      make: (r) => {
        const [m, n] = ratio(r);
        const { A, B, P } = segment(r, m, n);
        need(B[0] + B[1] !== 0);
        return numeric({
          prompt: `두 점 A${pt(A)}, B$(p, q)$에 대하여 선분 AB를 ${J(`${m} : ${n}`, "으로/로")} 내분하는 점이 P${pt(P)}일 때, $p + q$의 값을 구하세요.`,
          answer: B[0] + B[1],
          hints: [`내분점 공식에 넣어 식을 세워요: $\\frac{${m === 1 ? "" : m}p + ${n} \\times ${paren(A[0])}}{${m + n}} = ${num(P[0])}$`, "$y$좌표도 같은 방법으로 식을 세워 $q$를 구해요."],
          explain: `$x$좌표의 식 $${m === 1 ? "" : m}p + ${n} \\times ${paren(A[0])} = ${m + n} \\times ${paren(P[0])}$에서 $p = ${num(B[0])}$, $y$좌표의 식 $${m === 1 ? "" : m}q + ${n} \\times ${paren(A[1])} = ${m + n} \\times ${paren(P[1])}$에서 ${J(`q = ${num(B[1])}`)}. 그래서 ${J(`p + q = ${num(B[0] + B[1])}`)}.`,
        });
      },
    },
    {
      id: "on-axis",
      title: "축 위에 놓이는 내분점",
      level: 3,
      make: (r) => {
        const [m, n] = ratio(r);
        const onX = r.bool();
        // 내분점이 x축 위: m·k + n·y₁ = 0 (y축 문제는 좌표를 맞바꾼다)
        const t = r.nonzero(-3, 3);
        const y1 = m * t;
        const k = -n * t;
        const x1 = r.int(-6, 6);
        const x2 = x1 + (m + n) * r.nonzero(-2, 2);
        const flip = (p: Pt): Pt => (onX ? p : [p[1], p[0]]);
        const A = flip([x1, y1]);
        const Bshow = onX ? `$(${num(x2)}, k)$` : `$(k, ${num(x2)})$`;
        const axis = onX ? "$x$축" : "$y$축";
        const coord = onX ? "$y$좌표" : "$x$좌표";
        return numeric({
          prompt: `두 점 A${pt(A)}, B${Bshow}에 대하여 선분 AB를 ${J(`${m} : ${n}`, "으로/로")} 내분하는 점이 ${axis} 위에 있을 때, $k$의 값을 구하세요.`,
          answer: k,
          hints: [`${axis} 위의 점은 ${coord}가 0이에요.`, `내분점의 ${coord}를 $k$로 나타내 0과 같다고 놓아요.`],
          explain: `내분점의 ${coord}는 $\\frac{${m === 1 ? "" : m}k + ${n} \\times ${paren(y1)}}{${m + n}}$ 꼴이에요. ${axis} 위에 있으려면 이 값이 0이어야 하니 $${m === 1 ? "" : m}k ${n * y1 < 0 ? "-" : "+"} ${Math.abs(n * y1)} = 0$에서 ${J(`k = ${num(k)}`)}.`,
        });
      },
    },
  ],
};
export default set;
