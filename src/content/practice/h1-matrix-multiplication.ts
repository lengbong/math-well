import type { PracticeSet } from "@/content/types";
import { choice, comma, josa, josaOnly, need, num, numeric, paren, type Rng } from "@/lib/practice";

/** 수식에 조사를 붙인다 */
const J = (tex: string | number, pair: `${string}/${string}` = "이에요/예요") => josa(`$${tex}$`, pair);
type M = number[][];
/** 행렬 표기. 성분은 수나 글자 */
const mat = (m: (number | string)[][]) => `\\begin{pmatrix} ${m.map((row) => row.map((x) => (typeof x === "number" ? num(x) : x)).join(" & ")).join(" \\\\ ")} \\end{pmatrix}`;
/** 행렬의 곱 */
const mul = (a: M, b: M): M => a.map((row) => b[0].map((_, j) => row.reduce((acc, x, k) => acc + x * b[k][j], 0)));
const sub = (a: M, b: M): M => a.map((row, i) => row.map((x, j) => x - b[i][j]));
const same = (a: M, b: M) => a.length === b.length && a.every((row, i) => row.every((x, j) => x === b[i][j]));
const rand = (r: Rng, rows: number, cols: number, lo = -3, hi = 4): M => Array.from({ length: rows }, () => Array.from({ length: cols }, () => r.int(lo, hi)));
const zeros = (a: M) => a.flat().filter((x) => x === 0).length;
const wrongs = (correct: M, cands: M[]) => cands.filter((c) => !same(c, correct)).map((c) => `$${mat(c)}$`);
/** (A의 제i행)·(B의 제j열)을 풀어 쓴 식과 값 */
const dot = (a: M, b: M, i: number, j: number) =>
  `${a[i].map((x, k) => `${k === 0 ? num(x) : paren(x)} \\times ${paren(b[k][j])}`).join(" + ")} = ${num(mul(a, b)[i][j])}`;
const transpose = (a: M): M => a[0].map((_, j) => a.map((row) => row[j]));

const SHOP = [
  { a: "연필", ua: "자루", b: "공책", ub: "권", c: "지우개", uc: "개" },
  { a: "떡볶이", ua: "인분", b: "김밥", ub: "줄", c: "순대", uc: "인분" },
  { a: "사과", ua: "개", b: "배", ub: "개", c: "감", uc: "개" },
  { a: "볼펜", ua: "자루", b: "색연필", ub: "자루", c: "가위", uc: "개" },
];

const set: PracticeSet = {
  conceptId: "h1-matrix-multiplication",
  templates: [
    {
      id: "row-times-column",
      title: "행 × 열",
      level: 1,
      make: (r) => {
        const t = r.pick(SHOP);
        const k = r.pick([2, 2, 3]);
        const qty = Array.from({ length: k }, () => r.int(1, 5));
        const price = Array.from({ length: k }, () => r.int(2, 30) * 100);
        need(new Set(price).size === k && new Set(qty).size >= 2);
        const ans = qty.reduce((acc, q, i) => acc + q * price[i], 0);
        const names = [t.a, t.b, t.c].slice(0, k);
        const units = [t.ua, t.ub, t.uc].slice(0, k);
        return numeric({
          prompt: `곱 $${mat([qty])}${mat(price.map((p) => [p]))}$의 값을 구하세요. (${names.map((n, i) => `${n} ${qty[i]}${units[i]}`).join(", ")}${josaOnly(units[k - 1], "을/를")} 사고, 값이 차례로 ${price.map((p) => `${comma(p)}원`).join(", ")}일 때 낼 돈이에요.)`,
          answer: ans,
          unit: "원",
          hints: ["행과 열에서 짝이 되는 성분끼리(첫째끼리, 둘째끼리 …) 곱해요.", "곱한 값을 모두 더해요."],
          explain: `짝이 되는 성분끼리 곱해서 모두 더해요. $${qty.map((q, i) => `${q} \\times ${price[i]}`).join(" + ")} = ${ans}$(원)이에요.`,
        });
      },
    },
    {
      id: "product-shape",
      title: "곱할 수 있는 꼴",
      level: 1,
      make: (r) => {
        const [m, n, q] = [r.int(1, 4), r.int(1, 4), r.int(1, 4)];
        const ok = r.bool(0.7);
        const p = ok ? n : r.int(1, 4);
        need(ok || p !== n);
        need(m !== q && !(m === n && p === q));
        const NO = "곱할 수 없어요";
        const shape = (a: number, b: number) => `${a}×${b} 행렬`;
        return choice(r, {
          prompt: `$A$가 ${shape(m, n)}, $B$가 ${shape(p, q)}일 때, 곱 $AB$는 어떤 꼴일까요?`,
          correct: ok ? shape(m, q) : NO,
          wrong: [ok ? NO : shape(m, q), shape(q, m), shape(n, p), shape(p, n), shape(m, n), shape(p, q)],
          hints: ["앞 행렬의 열의 수와 뒤 행렬의 행의 수가 같아야 곱할 수 있어요.", "$(m \\times n)$ 행렬과 $(n \\times l)$ 행렬의 곱은 $(m \\times l)$ 행렬이에요."],
          explain: ok
            ? `$A$의 열의 수와 $B$의 행의 수가 ${josa(n, "으로/로")} 같으니 곱할 수 있어요. 안쪽의 ${josa(n, "은/는")} 짝짓는 데 쓰이고, 바깥쪽의 두 수가 남아 $AB$는 ${shape(m, q)}이에요.`
            : `$A$의 열의 수는 ${n}, $B$의 행의 수는 ${josa(p, "이에요/예요")}. 두 수가 달라 행과 열의 짝이 맞지 않으니 곱할 수 없어요.`,
        });
      },
    },
    {
      id: "matrix-times-column",
      title: "행렬 × 열",
      level: 1,
      make: (r) => {
        const A = rand(r, 2, 2, -3, 5);
        const B = rand(r, 2, 1, -3, 5);
        need(zeros(A) === 0 && zeros(B) === 0 && B[0][0] !== B[1][0]);
        const ans = mul(A, B);
        const byCol = mul(transpose(A), B);
        const diag = [[A[0][0] * B[0][0]], [A[1][1] * B[1][0]]];
        const swapped = [ans[1], ans[0]];
        const added = [[A[0][0] + A[0][1] + B[0][0]], [A[1][0] + A[1][1] + B[1][0]]];
        return choice(r, {
          prompt: `$A = ${mat(A)}$, $B = ${mat(B)}$일 때, 행렬 $AB$는?`,
          correct: `$${mat(ans)}$`,
          wrong: wrongs(ans, [byCol, diag, swapped, added]),
          hints: ["$AB$의 첫째 성분은 $A$의 제1행과 $B$의 열을 짝지어 곱해 더한 값이에요.", "둘째 성분은 $A$의 제2행과 $B$의 열로 같은 계산을 해요."],
          explain: `$A$의 행과 $B$의 열을 짝지어요. 제1행으로 $${dot(A, B, 0, 0)}$, 제2행으로 ${J(dot(A, B, 1, 0))}.`,
        });
      },
    },
    {
      id: "ab-full",
      title: "행렬 × 행렬",
      level: 2,
      make: (r) => {
        const A = rand(r, 2, 2);
        const B = rand(r, 2, 2);
        need(zeros(A) <= 1 && zeros(B) <= 1);
        const ans = mul(A, B);
        const ba = mul(B, A);
        const entry = A.map((row, i) => row.map((x, j) => x * B[i][j]));
        const tr = mul(transpose(A), B);
        const tr2 = transpose(ans);
        need(!same(ans, ba));
        return choice(r, {
          prompt: `$A = ${mat(A)}$, $B = ${mat(B)}$일 때, 행렬 $AB$는?`,
          correct: `$${mat(ans)}$`,
          wrong: wrongs(ans, [ba, entry, tr, tr2]),
          hints: ["$AB$의 $(i, j)$ 성분은 $A$의 제$i$행과 $B$의 제$j$열을 짝지어 곱해 더한 값이에요.", `$(1, 1)$ 성분부터: $${dot(A, B, 0, 0)}$`],
          explain: `$(1, 1)$ 성분은 $${dot(A, B, 0, 0)}$, $(1, 2)$ 성분은 $${dot(A, B, 0, 1)}$, $(2, 1)$ 성분은 $${dot(A, B, 1, 0)}$, $(2, 2)$ 성분은 ${J(dot(A, B, 1, 1))}. 같은 자리끼리 곱하거나 순서를 바꿔 $BA$를 구하면 다른 행렬이 나와요.`,
        });
      },
    },
    {
      id: "ab-minus-ba",
      title: "AB와 BA는 달라요",
      level: 2,
      make: (r) => {
        const A = rand(r, 2, 2);
        const B = rand(r, 2, 2);
        need(zeros(A) <= 1 && zeros(B) <= 1);
        const [i, j] = [r.int(0, 1), r.int(0, 1)];
        const [ab, ba] = [mul(A, B), mul(B, A)];
        const ans = sub(ab, ba)[i][j];
        need(ans !== 0);
        return numeric({
          prompt: `$A = ${mat(A)}$, $B = ${mat(B)}$일 때, $AB - BA$의 $(${i + 1}, ${j + 1})$ 성분을 구하세요.`,
          answer: ans,
          hints: [`행렬 전체를 다 구하지 않아도 돼요. $AB$와 $BA$의 $(${i + 1}, ${j + 1})$ 성분만 구해요.`, `$BA$는 $B$의 행과 $A$의 열을 짝지어요.`],
          explain: `$AB$의 $(${i + 1}, ${j + 1})$ 성분은 $${dot(A, B, i, j)}$, $BA$의 $(${i + 1}, ${j + 1})$ 성분은 ${J(dot(B, A, i, j))}. 그래서 ${J(`${num(ab[i][j])} - ${paren(ba[i][j])} = ${num(ans)}`)}. 0이 아니니 $AB \\ne BA$예요.`,
        });
      },
    },
    {
      id: "square",
      title: "행렬의 제곱",
      level: 2,
      make: (r) => {
        const A = rand(r, 2, 2);
        need(zeros(A) <= 1 && A[0][1] !== 0 && A[1][0] !== 0);
        const ans = mul(A, A);
        const entry = A.map((row) => row.map((x) => x * x));
        const dbl = A.map((row) => row.map((x) => 2 * x));
        const mixed = [[ans[0][0], entry[0][1]], [entry[1][0], ans[1][1]]];
        const aat = mul(A, transpose(A));
        return choice(r, {
          prompt: `$A = ${mat(A)}$일 때, 행렬 $A^{2}$은?`,
          correct: `$${mat(ans)}$`,
          wrong: wrongs(ans, [entry, mixed, dbl, aat]),
          hints: ["$A^{2} = AA$예요. 성분을 하나씩 제곱하는 것이 아니에요.", `행 × 열로 곱해요. $(1, 1)$ 성분: $${dot(A, A, 0, 0)}$`],
          explain: `$A^{2} = AA$를 행 × 열로 계산해요. $(1, 1)$ 성분은 $${dot(A, A, 0, 0)}$, $(1, 2)$ 성분은 $${dot(A, A, 0, 1)}$, $(2, 1)$ 성분은 $${dot(A, A, 1, 0)}$, $(2, 2)$ 성분은 ${J(dot(A, A, 1, 1))}.`,
        });
      },
    },
    {
      id: "find-unknown",
      title: "성분에서 미지수 구하기",
      level: 2,
      make: (r) => {
        const A = rand(r, 2, 2, -3, 5);
        const B = rand(r, 2, 2, -4, 5);
        need(zeros(A) === 0 && zeros(B) === 0);
        const i = r.int(0, 1);
        const row = r.int(0, 1); // x가 놓이는 B의 행(제1열)
        const x = B[row][0];
        const shown: (number | string)[][] = B.map((rw) => [...rw]);
        shown[row][0] = "x";
        const v = mul(A, B)[i][0];
        const coef = A[i][row];
        const rest = A[i][1 - row] * B[1 - row][0];
        need(Math.abs(coef) !== 1 && x !== v);
        const lhs = row === 0 ? `${num(coef)}x ${rest < 0 ? "-" : "+"} ${Math.abs(rest)}` : `${num(rest)} ${coef < 0 ? "-" : "+"} ${Math.abs(coef)}x`;
        return numeric({
          prompt: `$A = ${mat(A)}$, $B = ${mat(shown)}$에 대하여 $AB$의 $(${i + 1}, 1)$ 성분이 $${num(v)}$일 때, $x$의 값을 구하세요.`,
          answer: x,
          hints: [`$AB$의 $(${i + 1}, 1)$ 성분은 $A$의 제${i + 1}행과 $B$의 제1열을 짝지어 곱해 더한 값이에요.`, `$x$가 들어간 식을 세워 ${J(num(v), "과/와")} 같다고 놓아요.`],
          explain: `$A$의 제${i + 1}행 $(${num(A[i][0])}, ${num(A[i][1])})$, $B$의 제1열 $(${shown[0][0] === "x" ? "x" : num(B[0][0])}, ${shown[1][0] === "x" ? "x" : num(B[1][0])})$ 두 줄을 짝지으면 $${lhs} = ${num(v)}$ 꼴의 식이 나와요. 그래서 $${num(coef)}x = ${num(v - rest)}$, 곧 ${J(`x = ${num(x)}`)}.`,
        });
      },
    },
    {
      id: "power-pattern",
      title: "거듭제곱의 규칙",
      level: 3,
      make: (r) => {
        const a = r.nonzero(-4, 5);
        const n = r.int(4, 12);
        const upper = r.bool();
        need(Math.abs(a) !== 1 || n !== 4);
        const pow = (k: number | string): (number | string)[][] => {
          const v = typeof k === "number" ? k * a : k;
          return upper ? [[1, v], [0, 1]] : [[1, 0], [v, 1]];
        };
        const pos = upper ? "(1, 2)" : "(2, 1)";
        // 확인: 실제로 n번 곱한다
        let An: M = [[1, 0], [0, 1]];
        const A = pow(1) as M;
        for (let k = 0; k < n; k++) An = mul(An, A);
        const ans = upper ? An[0][1] : An[1][0];
        if (ans !== n * a) throw new Error("거듭제곱 규칙이 다름");
        return numeric({
          prompt: `$A = ${mat(A)}$일 때, $A^{${n}}$의 $${pos}$ 성분을 구하세요.`,
          answer: ans,
          hints: ["$A^{2}$, $A^{3}$을 차례로 구해 규칙을 찾아요.", `$A$를 한 번 곱할 때마다 $${pos}$ 성분이 얼마씩 달라지나요?`],
          explain: `$A^{2} = ${mat(pow(2))}$, $A^{3} = A^{2}A = ${mat(pow(3))}$처럼 $A$를 한 번 곱할 때마다 $${pos}$ 성분이 $${num(a)}$씩 더해져요. 그래서 $A^{${n}}$의 $${pos}$ 성분은 ${J(`${n} \\times ${paren(a)} = ${num(ans)}`)}.`,
        });
      },
    },
    {
      id: "commute-condition",
      title: "바꿔 곱해도 같으려면",
      level: 3,
      make: (r) => {
        const a = r.int(-3, 4);
        const d = r.int(-3, 4);
        const p = r.nonzero(-3, 3);
        const s = r.int(-4, 5);
        const t = r.nonzero(-4, 4);
        need(a !== d && (t * (a - d)) % p === 0 && a !== 0 && d !== 0);
        const x = s - (t * (a - d)) / p;
        const A: M = [[a, p], [0, d]];
        const B: M = [[s, t], [0, x]];
        if (!same(mul(A, B), mul(B, A))) throw new Error("AB ≠ BA");
        need(x !== 0 && Math.abs(x) <= 12 && s !== 0 && !(s === a && t === p));
        const abTex = `${num(a)} \\times ${paren(t)} + ${paren(p)} \\times x`;
        const baV = s * p + t * d;
        return numeric({
          prompt: `$A = ${mat(A)}$, $B = ${mat([[s, t], [0, "x"]])}$에 대하여 $AB = BA$가 성립할 때, $x$의 값을 구하세요.`,
          answer: x,
          hints: ["$AB$와 $BA$를 $x$가 들어간 채로 각각 구해요.", "두 행렬이 같으려면 같은 자리의 성분이 모두 같아야 해요. $(1, 2)$ 성분끼리 견줘요."],
          explain: `$(1, 2)$ 성분을 견줘요. $AB$에서는 $${abTex} = ${num(a * t)} ${p < 0 ? "-" : "+"} ${Math.abs(p) === 1 ? "" : Math.abs(p)}x$, $BA$에서는 ${J(`${num(s)} \\times ${paren(p)} + ${paren(t)} \\times ${paren(d)} = ${num(baV)}`)}. 두 값이 같아야 하니 ${J(`x = ${num(x)}`)}. 나머지 자리는 $x$의 값에 관계없이 서로 같아요.`,
        });
      },
    },
  ],
};
export default set;
