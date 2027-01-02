import type { PracticeSet } from "@/content/types";
import { choice, gcd, josa, linear, need, num, numeric, paren, range, signed, sqrtTex, type Rng } from "@/lib/practice";

/** 수식에 조사를 붙인다 */
const J = (tex: string | number, pair: `${string}/${string}` = "이에요/예요") => josa(`$${tex}$`, pair);
type Pt = [number, number];
const pt = (p: Pt) => `$(${num(p[0])}, ${num(p[1])})$`;
const d2 = (p: Pt, q: Pt) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
/** (v - c)² 꼴. c가 0이면 v² */
const sq = (v: string, c: number) => (c === 0 ? `${v}^{2}` : `(${v} ${signed(-c)})^{2}`);
const seg = (s: string) => `\\overline{${s}}`;
/** (x₂ - x₁)² + (y₂ - y₁)²에 수를 넣은 식 */
const sumSq = (p: Pt, q: Pt) => `(${num(q[0])} - ${paren(p[0])})^{2} + (${num(q[1])} - ${paren(p[1])})^{2}`;
const TRIPLES: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]];
/** 피타고라스 수로 가로·세로·빗변을 정한다(가로세로 바꾸기, 부호 포함) */
function legs(r: Rng, small = false): { dx: number; dy: number; d: number } {
  const [a, b, d] = r.pick(small ? TRIPLES.slice(0, 3) : TRIPLES);
  const [x, y] = r.bool() ? [a, b] : [b, a];
  return { dx: r.bool() ? x : -x, dy: r.bool() ? y : -y, d };
}
/** 원점이 중심이고 반지름의 제곱이 n인 원 위의 격자점 */
const onCircle = (n: number): Pt[] => range(-9, 9).flatMap((x) => range(-9, 9).filter((y) => x * x + y * y === n).map((y): Pt => [x, y]));
const LABEL = ["A", "B", "C"];
const iso = (k: number) => {
  const [p, q] = LABEL.filter((_, i) => i !== k);
  return `$${seg(LABEL[k] + p)} = ${seg(LABEL[k] + q)}$인 이등변삼각형`;
};
const right = (k: number) => `$\\angle ${LABEL[k]} = 90^\\circ$인 직각삼각형`;

const set: PracticeSet = {
  conceptId: "h1-distance-points",
  templates: [
    {
      id: "same-line",
      title: "같은 줄 위의 두 점",
      level: 1,
      make: (r) => {
        const horizontal = r.bool();
        const c = r.int(-6, 7);
        const u = r.int(-9, 4);
        const v = u + r.int(2, 12);
        need(u !== 0 && v !== 0);
        const [s, t] = r.bool() ? [u, v] : [v, u];
        const A: Pt = horizontal ? [s, c] : [c, s];
        const B: Pt = horizontal ? [t, c] : [c, t];
        return numeric({
          prompt: `두 점 A${pt(A)}, B${pt(B)} 사이의 거리를 구하세요.`,
          answer: v - u,
          hints: [horizontal ? "두 점의 $y$좌표가 같아요. 같은 가로줄 위에 있어요." : "두 점의 $x$좌표가 같아요. 같은 세로줄 위에 있어요.", "칸 수는 큰 좌표에서 작은 좌표를 빼면 나와요."],
          explain: `${horizontal ? "$y$좌표가 같으니 같은 가로줄 위에 있어요. 가로 칸만 세면" : "$x$좌표가 같으니 같은 세로줄 위에 있어요. 세로 칸만 세면"} ${J(`|${num(t)} - ${paren(s)}| = ${v - u}`)}.`,
        });
      },
    },
    {
      id: "triple",
      title: "계단으로 거리 구하기",
      level: 1,
      make: (r) => {
        const { dx, dy, d } = legs(r);
        const origin = r.bool(0.25);
        const A: Pt = origin ? [0, 0] : [r.int(-6, 6), r.int(-6, 6)];
        const B: Pt = [A[0] + dx, A[1] + dy];
        need(Math.abs(B[0]) <= 15 && Math.abs(B[1]) <= 15);
        const [ax, ay] = [Math.abs(dx), Math.abs(dy)];
        return numeric({
          prompt: origin ? `원점 O와 점 P${pt(B)} 사이의 거리를 구하세요.` : `두 점 A${pt(A)}, B${pt(B)} 사이의 거리를 구하세요.`,
          answer: d,
          hints: ["가로로 몇 칸, 세로로 몇 칸 떨어져 있는지 먼저 세요.", "(거리)$^{2}$ = (가로 칸)$^{2}$ + (세로 칸)$^{2}$이에요."],
          explain: `가로 $${ax}$칸, 세로 $${ay}$칸이에요. $${ax}^{2} + ${ay}^{2} = ${ax * ax} + ${ay * ay} = ${d * d} = ${d}^{2}$이므로 거리는 ${J(d)}.`,
        });
      },
    },
    {
      id: "irrational",
      title: "거리 공식",
      level: 1,
      make: (r) => {
        const A: Pt = [r.int(-5, 5), r.int(-5, 5)];
        const B: Pt = [r.int(-5, 5), r.int(-5, 5)];
        const [dx, dy] = [Math.abs(B[0] - A[0]), Math.abs(B[1] - A[1])];
        const n = dx * dx + dy * dy;
        need(dx >= 1 && dy >= 1 && dx !== dy && !Number.isInteger(Math.sqrt(n)));
        // 보기는 모두 √(수) 꼴로 맞춘다: 값이 같으면 글자도 같아져 저절로 걸러진다
        const cands = [(dx + dy) ** 2, dx + dy, Math.abs(dx * dx - dy * dy), (A[0] + B[0]) ** 2 + (A[1] + B[1]) ** 2, n * n].filter((m) => m > 0);
        return choice(r, {
          prompt: `두 점 A${pt(A)}, B${pt(B)} 사이의 거리는?`,
          correct: `$${sqrtTex(n)}$`,
          wrong: cands.map((m) => `$${sqrtTex(m)}$`),
          hints: [`$${seg("AB")} = \\sqrt{(x_2 - x_1)^{2} + (y_2 - y_1)^{2}}$`, "가로 칸과 세로 칸을 각각 제곱해 먼저 더하고, 나중에 제곱근을 씌워요."],
          explain: `$${seg("AB")} = \\sqrt{${sumSq(A, B)}} = \\sqrt{${dx * dx} + ${dy * dy}} = \\sqrt{${n}}${sqrtTex(n) === `\\sqrt{${n}}` ? "" : ` = ${sqrtTex(n)}`}$ 꼴이 돼요. 가로와 세로를 그냥 더한 ${J(dx + dy, "은/는")} 길을 따라 걸어간 거리예요.`,
        });
      },
    },
    {
      id: "reverse-coordinate",
      title: "거리에서 좌표 구하기",
      level: 2,
      make: (r) => {
        const { dx, dy, d } = legs(r);
        const A: Pt = [r.int(-5, 5), r.int(-5, 5)];
        const B: Pt = [A[0] + dx, A[1] + dy];
        const bigger = dx > 0;
        return numeric({
          prompt: `두 점 A${pt(A)}, B$(k, ${num(B[1])})$ 사이의 거리가 $${d}$일 때, $k$의 값을 구하세요. (단, $k ${bigger ? ">" : "<"} ${num(A[0])}$)`,
          answer: B[0],
          hints: [`거리의 제곱으로 식을 세워요: $${sq("k", A[0])} + ${dy * dy} = ${d * d}$`, `제곱해서 ${J(dx * dx, "이/가")} 되는 수는 두 개예요. 조건에 맞는 것을 골라요.`],
          explain: `세로로 $${Math.abs(dy)}$칸 떨어져 있으니 $${sq("k", A[0])} + ${dy * dy} = ${d * d}$에서 $${sq("k", A[0])} = ${dx * dx}$, 곧 $${A[0] === 0 ? "k" : `k ${signed(-A[0])}`} = \\pm ${Math.abs(dx)}$ 꼴이 돼요. 조건에서 ${J(`k ${bigger ? ">" : "<"} ${num(A[0])}`, "이라고/라고")} 했으니 ${J(`k = ${num(B[0])}`)}.`,
        });
      },
    },
    {
      id: "walk-vs-straight",
      title: "걸어가는 길과 지름길",
      level: 2,
      make: (r) => {
        const { dx, dy, d } = legs(r, true);
        const A: Pt = [r.int(-4, 4), r.int(-4, 4)];
        const B: Pt = [A[0] + dx, A[1] + dy];
        const [from, to] = r.pick([["집", "학교"], ["집", "도서관"], ["학교", "공원"], ["서점", "놀이터"]]);
        const walk = Math.abs(dx) + Math.abs(dy);
        return numeric({
          prompt: `바둑판처럼 길이 난 동네를 좌표평면에 옮겼더니 ${josa(from, "은/는")} ${pt(A)}, ${josa(to, "은/는")} ${pt(B)}에 있어요. 길을 따라 가로·세로로만 걸어가는 가장 짧은 길은 두 곳 사이의 직선거리보다 몇 칸 더 길까요?`,
          answer: walk - d,
          unit: "칸",
          hints: ["길을 따라 걸으면 (가로 칸) + (세로 칸)만큼 걸어요.", "직선거리는 계단을 가로지르는 빗변의 길이예요."],
          explain: `가로 $${Math.abs(dx)}$칸, 세로 $${Math.abs(dy)}$칸이라 걸어가는 길은 $${Math.abs(dx)} + ${Math.abs(dy)} = ${walk}$(칸)이에요. 직선거리는 $\\sqrt{${dx * dx} + ${dy * dy}} = \\sqrt{${d * d}} = ${d}$(칸)이니 $${walk} - ${d} = ${walk - d}$(칸) 더 길어요.`,
        });
      },
    },
    {
      id: "equidistant-axis",
      title: "축 위의 같은 거리",
      level: 2,
      make: (r) => {
        const a = r.int(-4, 5);
        const onX = r.bool();
        // x축 위의 점 (a, 0)으로 만들고, y축 문제는 좌표를 맞바꾼다
        const A: Pt = [r.int(-6, 7), r.nonzero(-6, 6)];
        const R = d2(A, [a, 0]);
        const cands = range(-7, 8).flatMap((x) => range(-7, 7).filter((y) => y !== 0 && y * y !== A[1] * A[1] && x !== A[0] && (x - a) ** 2 + y * y === R).map((y): Pt => [x, y]));
        need(cands.length > 0 && a !== 0);
        const B = r.pick(cands);
        const flip = (p: Pt): Pt => (onX ? p : [p[1], p[0]]);
        const [u, v] = onX ? [0, 1] : [1, 0];
        const eq = `${sq("a", A[0])} + ${A[1] * A[1]} = ${sq("a", B[0])} + ${B[1] * B[1]}`;
        return numeric({
          prompt: `${onX ? "$x$축" : "$y$축"} 위의 점 P$${onX ? "(a, 0)" : "(0, a)"}$에서 두 점 A${pt(flip(A))}, B${pt(flip(B))}까지의 거리가 같아요. $a$의 값을 구하세요.`,
          answer: a,
          hints: [`$${seg("PA")} = ${seg("PB")}$ 대신 $${seg("PA")}^{2} = ${seg("PB")}^{2}$으로 식을 세우면 제곱근이 사라져요.`, `$${seg("PA")}^{2} = ${sq("a", flip(A)[u])} + ${flip(A)[v] ** 2}$`],
          explain: `$${seg("PA")}^{2} = ${seg("PB")}^{2}$에서 $${eq}$ 꼴의 식이 나와요. 양변을 펼치면 $a^{2}$이 사라지고 ${J(`a = ${num(a)}`)}. 확인하면 $${seg("PA")}^{2}$과 $${seg("PB")}^{2}$이 모두 ${J(R, "으로/로")} 같아요.`,
        });
      },
    },
    {
      id: "triangle-shape",
      title: "거리로 삼각형의 모양 알기",
      level: 2,
      make: (r) => {
        const k = r.int(0, 2); // 특별한 꼭짓점
        const P: Pt = [r.int(-4, 4), r.int(-4, 4)];
        const u: Pt = [r.nonzero(-4, 4), r.nonzero(-4, 4)];
        const isRight = r.bool();
        let v: Pt;
        if (isRight) {
          const t = r.pick([-2, 2, -3, 3]);
          v = [-u[1] * t, u[0] * t];
          need(Math.abs(v[0]) <= 8 && Math.abs(v[1]) <= 8);
        } else {
          v = r.pick<Pt>([[-u[0], u[1]], [u[0], -u[1]], [u[1], u[0]], [-u[1], -u[0]]]);
          need(u[0] * v[0] + u[1] * v[1] !== 0 && !(v[0] === u[0] && v[1] === u[1]) && !(v[0] === -u[0] && v[1] === -u[1]));
        }
        const others: Pt[] = [[P[0] + u[0], P[1] + u[1]], [P[0] + v[0], P[1] + v[1]]];
        const pts: Pt[] = [];
        pts[k] = P;
        LABEL.forEach((_, i) => {
          if (i !== k) pts[i] = others.shift() as Pt;
        });
        const [ab, bc, ca] = [d2(pts[0], pts[1]), d2(pts[1], pts[2]), d2(pts[2], pts[0])];
        const sides = [ab, bc, ca];
        const equalPairs = (ab === bc ? 1 : 0) + (bc === ca ? 1 : 0) + (ca === ab ? 1 : 0);
        const big = Math.max(...sides);
        const pyth = 2 * big === ab + bc + ca;
        need(isRight ? pyth && equalPairs === 0 : !pyth && equalPairs === 1);
        const [o1, o2] = [0, 1, 2].filter((i) => i !== k);
        const list = `$${seg("AB")}^{2} = ${ab}$, $${seg("BC")}^{2} = ${bc}$, $${seg("CA")}^{2} = ${ca}$`;
        return choice(r, {
          prompt: `세 점 A${pt(pts[0])}, B${pt(pts[1])}, C${pt(pts[2])}에 대하여 삼각형 ABC는 어떤 삼각형일까요?`,
          correct: isRight ? right(k) : iso(k),
          wrong: isRight ? [right(o1), right(o2), iso(k), "정삼각형"] : [iso(o1), iso(o2), right(k), "정삼각형"],
          hints: ["세 변의 길이의 제곱을 각각 구해요.", "길이가 같은 변이 있는지, 가장 긴 변의 제곱이 나머지 두 변의 제곱의 합과 같은지 살펴요."],
          explain: isRight
            ? `세 변의 길이의 제곱은 ${list} 순서로 나와요. 가장 긴 변의 제곱 ${J(big, "이/가")} 나머지 둘의 합 $${sides.filter((x) => x !== big).join(" + ")}$ 값과 같으니 ${right(k)}이에요. 길이가 같은 변은 없어요.`
            : `세 변의 길이의 제곱은 ${list} 순서로 나와요. 두 변의 길이만 같으니 ${iso(k)}이에요. 가장 긴 변의 제곱이 나머지 둘의 합과 다르니 직각삼각형은 아니에요.`,
        });
      },
    },
    {
      id: "right-angle-unknown",
      title: "직각을 만드는 점",
      level: 3,
      make: (r) => {
        const B: Pt = [r.int(-4, 5), r.int(-4, 5)];
        const u: Pt = [r.nonzero(-4, 4), r.nonzero(-3, 3)];
        const t = r.pick([-2, -1, 1, 2]);
        const A: Pt = [B[0] + u[0], B[1] + u[1]];
        const C: Pt = [B[0] - t * u[1], B[1] + t * u[0]];
        need(Math.abs(C[0]) <= 9 && Math.abs(C[1]) <= 9 && C[0] !== A[0]);
        const [ab, bc, ac] = [d2(A, B), d2(B, C), d2(A, C)];
        if (ab + bc !== ac) throw new Error("직각이 아님");
        const h = (C[1] - B[1]) ** 2;
        const g = (C[1] - A[1]) ** 2;
        return numeric({
          prompt: `세 점 A${pt(A)}, B${pt(B)}, C$(a, ${num(C[1])})$에 대하여 삼각형 ABC가 $\\angle B = 90^\\circ$인 직각삼각형이 되도록 하는 $a$의 값을 구하세요.`,
          answer: C[0],
          hints: [`$\\angle B$가 직각이면 마주 보는 변 AC가 빗변이에요: $${seg("AB")}^{2} + ${seg("BC")}^{2} = ${seg("AC")}^{2}$`, `$${seg("AB")}^{2} = ${ab}$, $${seg("BC")}^{2} = ${sq("a", B[0])} + ${h}$, $${seg("AC")}^{2} = ${sq("a", A[0])} + ${g}$`],
          explain: `$${seg("AB")}^{2} + ${seg("BC")}^{2} = ${seg("AC")}^{2}$에 넣으면 $${ab} + ${sq("a", B[0])} + ${h} = ${sq("a", A[0])} + ${g}$ 꼴의 식이 나와요. 양변을 펼치면 $a^{2}$이 사라지고 ${J(`a = ${num(C[0])}`)}. 확인하면 $${seg("BC")}^{2} = ${bc}$, $${seg("AC")}^{2} = ${ac} = ${ab} + ${bc}$ 관계가 성립해요.`,
        });
      },
    },
    {
      id: "equidistant-three",
      title: "세 점에서 같은 거리",
      level: 3,
      make: (r) => {
        const n = r.pick([5, 10, 13, 25, 50]);
        const c: Pt = [r.int(-3, 4), r.int(-3, 4)];
        const [A, B, C] = r.sample(onCircle(n), 3).map((p): Pt => [p[0] + c[0], p[1] + c[1]]);
        need(c[0] + c[1] !== 0 && (c[0] !== 0 || c[1] !== 0));
        need([A, B, C].every((p) => Math.abs(p[0]) <= 9 && Math.abs(p[1]) <= 9));
        // PA² = PB² 를 정리한 일차식
        const line = (p: Pt, q: Pt) => {
          const [ka, kb, rhs] = [2 * (q[0] - p[0]), 2 * (q[1] - p[1]), q[0] ** 2 + q[1] ** 2 - p[0] ** 2 - p[1] ** 2];
          const g = (gcd(gcd(ka, kb), rhs) || 1) * (ka < 0 || (ka === 0 && kb < 0) ? -1 : 1);
          return `${linear([[ka / g, "a"], [kb / g, "b"]])} = ${num(rhs / g)}`;
        };
        return numeric({
          prompt: `세 점 A${pt(A)}, B${pt(B)}, C${pt(C)}에서 같은 거리에 있는 점 P$(a, b)$에 대하여 $a + b$의 값을 구하세요.`,
          answer: c[0] + c[1],
          hints: [`$${seg("PA")}^{2} = ${seg("PB")}^{2}$, $${seg("PB")}^{2} = ${seg("PC")}^{2}$ 두 식을 세워요.`, "양변을 펼치면 $a^{2}$, $b^{2}$이 사라지고 일차식 두 개가 남아요. 연립해서 풀어요."],
          explain: `$${seg("PA")}^{2} = ${seg("PB")}^{2}$을 정리하면 $${line(A, B)}$, $${seg("PB")}^{2} = ${seg("PC")}^{2}$을 정리하면 $${line(B, C)}$ 꼴이 돼요. 연립해서 풀면 $a = ${num(c[0])}$, $b = ${num(c[1])}$이고, 세 점까지의 거리의 제곱이 모두 ${J(n, "으로/로")} 같아요. 그래서 ${J(`a + b = ${num(c[0] + c[1])}`)}.`,
        });
      },
    },
  ],
};
export default set;
