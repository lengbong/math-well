import type { PracticeSet } from "@/content/types";
import { choice, josa, linear, need, num, numeric, paren, sum, type Rng } from "@/lib/practice";

/** 수식에 조사를 붙인다 */
const J = (tex: string | number, pair: `${string}/${string}` = "이에요/예요") => josa(`$${tex}$`, pair);
type M = number[][];
/** 행렬 표기. 성분은 수나 식(글자) */
const mat = (m: (number | string)[][]) => `\\begin{pmatrix} ${m.map((row) => row.map((x) => (typeof x === "number" ? num(x) : x)).join(" & ")).join(" \\\\ ")} \\end{pmatrix}`;
const map2 = (a: M, b: M, f: (x: number, y: number) => number): M => a.map((row, i) => row.map((x, j) => f(x, b[i][j])));
const scale = (k: number, a: M): M => a.map((row) => row.map((x) => k * x));
const same = (a: M, b: M) => a.every((row, i) => row.every((x, j) => x === b[i][j]));
/** 성분이 lo~hi인 행렬 */
const rand = (r: Rng, rows: number, cols: number, lo = -5, hi = 6): M => Array.from({ length: rows }, () => Array.from({ length: cols }, () => r.int(lo, hi)));
const total = (a: M) => sum(a.flat());
/** 정답과 다른 오답 행렬만 남긴다 */
const wrongs = (correct: M, cands: M[]) => cands.filter((c) => !same(c, correct)).map((c) => `$${mat(c)}$`);

const set: PracticeSet = {
  conceptId: "h1-matrix",
  templates: [
    {
      id: "read-entries",
      title: "행과 열로 성분 읽기",
      level: 1,
      make: (r) => {
        const [rows, cols] = r.pick([[2, 3], [3, 2], [2, 2], [3, 3]]);
        const A = rand(r, rows, cols, -6, 9);
        need(new Set(A.flat()).size === rows * cols);
        const [i, j] = [r.int(1, rows), r.int(1, cols)];
        const [k, l] = [r.int(1, rows), r.int(1, cols)];
        need((i !== j || k !== l) && (i !== k || j !== l));
        // 행과 열을 거꾸로 읽은 값과 달라야 한다
        const at = (a: number, b: number) => (a <= rows && b <= cols ? A[a - 1][b - 1] : null);
        const [s1, s2] = [at(j, i), at(l, k)];
        need(s1 === null || s2 === null || s1 + s2 !== A[i - 1][j - 1] + A[k - 1][l - 1]);
        const ans = A[i - 1][j - 1] + A[k - 1][l - 1];
        return numeric({
          prompt: `행렬 $A = ${mat(A)}$의 $(${i}, ${j})$ 성분과 $(${k}, ${l})$ 성분의 합을 구하세요.`,
          answer: ans,
          hints: ["$(i, j)$ 성분은 제$i$행(가로줄) 제$j$열(세로줄)에 있는 수예요.", "행을 먼저, 열을 나중에 세요."],
          explain: `$(${i}, ${j})$ 성분은 제${i}행 제${j}열의 수 $${num(A[i - 1][j - 1])}$, $(${k}, ${l})$ 성분은 제${k}행 제${l}열의 수 ${J(num(A[k - 1][l - 1]))}. 합은 ${J(`${num(A[i - 1][j - 1])} + ${paren(A[k - 1][l - 1])} = ${num(ans)}`)}.`,
        });
      },
    },
    {
      id: "add-sub",
      title: "같은 자리끼리 더하고 빼기",
      level: 1,
      make: (r) => {
        const A = rand(r, 2, 2);
        const B = rand(r, 2, 2);
        const plus = r.bool();
        need(B.flat().every((x) => x !== 0) && !same(A, B));
        const ans = map2(A, B, (x, y) => (plus ? x + y : x - y));
        const other = map2(A, B, (x, y) => (plus ? x - y : x + y));
        const rev = map2(A, B, (x, y) => (plus ? x * y : y - x));
        const half = ans.map((row, i) => (i === 0 ? row : other[i]));
        const swap = map2(A, [B[1], B[0]], (x, y) => (plus ? x + y : x - y));
        return choice(r, {
          prompt: `$A = ${mat(A)}$, $B = ${mat(B)}$일 때, 행렬 $A ${plus ? "+" : "-"} B$는?`,
          correct: `$${mat(ans)}$`,
          wrong: wrongs(ans, [other, rev, half, swap]),
          hints: ["같은 자리의 성분끼리 계산해요.", `$(1, 1)$ 성분부터: $${num(A[0][0])} ${plus ? "+" : "-"} ${paren(B[0][0])}$`],
          explain: `같은 자리끼리 ${plus ? "더해요" : "빼요"}. $(1, 1)$ 성분은 $${num(A[0][0])} ${plus ? "+" : "-"} ${paren(B[0][0])} = ${num(ans[0][0])}$, $(1, 2)$ 성분은 $${num(A[0][1])} ${plus ? "+" : "-"} ${paren(B[0][1])} = ${num(ans[0][1])}$이고, 둘째 행도 같은 방법으로 $${num(ans[1][0])}$, $${num(ans[1][1])}$ 차례로 나와요.`,
        });
      },
    },
    {
      id: "scalar",
      title: "실수배",
      level: 1,
      make: (r) => {
        const A = rand(r, 2, 2);
        const k = r.pick([2, 3, 4, 5, -1, -2, -3]);
        need(A.flat().filter((x) => x !== 0).length >= 3 && new Set(A.flat()).size >= 3);
        const ans = scale(k, A);
        const rowOnly = [ans[0], A[1]];
        const diag = [[ans[0][0], A[0][1]], [A[1][0], ans[1][1]]];
        const added = A.map((row) => row.map((x) => x + k));
        const signErr = scale(-k, A);
        const kA = k === -1 ? "-A" : `${num(k)}A`;
        return choice(r, {
          prompt: `$A = ${mat(A)}$일 때, 행렬 $${kA}$는?`,
          correct: `$${mat(ans)}$`,
          wrong: wrongs(ans, [rowOnly, diag, added, signErr]),
          hints: [`$${kA}$의 성분은 $A$의 모든 성분에 ${J(num(k), "을/를")} 곱한 값이에요.`, "한 행이나 대각선만 곱하지 않도록 네 칸을 모두 확인해요."],
          explain: `모든 성분에 ${J(num(k), "을/를")} 곱해요. 첫째 행은 $${paren(k)} \\times ${paren(A[0][0])} = ${num(ans[0][0])}$, $${paren(k)} \\times ${paren(A[0][1])} = ${num(ans[0][1])}$, 둘째 행은 $${paren(k)} \\times ${paren(A[1][0])} = ${num(ans[1][0])}$, $${paren(k)} \\times ${paren(A[1][1])} = ${num(ans[1][1])}$ 차례로 나와요.`,
        });
      },
    },
    {
      id: "combination-entry",
      title: "kA + lB의 한 성분",
      level: 2,
      make: (r) => {
        const A = rand(r, 2, 2);
        const B = rand(r, 2, 2);
        const k = r.pick([2, 3, 4]);
        const l = r.pick([-3, -2, 2, 3]);
        const [i, j] = [r.int(1, 2), r.int(1, 2)];
        const [a, b] = [A[i - 1][j - 1], B[i - 1][j - 1]];
        need(a !== 0 && b !== 0 && k * a + l * b !== 0);
        const ans = k * a + l * b;
        const expr = linear([[k, "A"], [l, "B"]]);
        return numeric({
          prompt: `$A = ${mat(A)}$, $B = ${mat(B)}$일 때, $${expr}$의 $(${i}, ${j})$ 성분을 구하세요.`,
          answer: ans,
          hints: [`행렬 전체를 다 구하지 않아도 돼요. 두 행렬의 $(${i}, ${j})$ 성분만 보면 돼요.`, `$A$의 $(${i}, ${j})$ 성분은 $${num(a)}$, $B$의 $(${i}, ${j})$ 성분은 ${J(num(b))}.`],
          explain: `실수배와 덧셈·뺄셈은 모두 같은 자리끼리 계산해요. $(${i}, ${j})$ 성분만 보면 ${J(`${k} \\times ${paren(a)} ${l < 0 ? "-" : "+"} ${Math.abs(l)} \\times ${paren(b)} = ${num(ans)}`)}.`,
        });
      },
    },
    {
      id: "equal-matrices",
      title: "서로 같은 두 행렬",
      level: 2,
      make: (r) => {
        const x = r.nonzero(-6, 7);
        const y = r.nonzero(-6, 7);
        const p = r.nonzero(-5, 5);
        const c = r.pick([2, 3]);
        const q = r.nonzero(-6, 6);
        const [u, v] = [r.int(-4, 6), r.int(-4, 6)];
        need(x !== y && x + y !== 0 && (c - 1) * y + q !== 0);
        // x + p = (수),  c·y = y + (수)
        const left = mat([[linear([[1, "x"], [p, ""]]), u], [v, `${c}y`]]);
        const right = mat([[x + p, u], [v, linear([[1, "y"], [(c - 1) * y, ""]])]]);
        return numeric({
          prompt: `$${left} = ${right}$일 때, $x + y$의 값을 구하세요.`,
          answer: x + y,
          hints: ["두 행렬이 같으면 같은 자리의 성분이 모두 같아요.", "$(1, 1)$ 성분끼리, $(2, 2)$ 성분끼리 등식을 세워요."],
          explain: `$(1, 1)$ 성분에서 $${linear([[1, "x"], [p, ""]])} = ${num(x + p)}$이니 $x = ${num(x)}$, $(2, 2)$ 성분에서 $${c}y = ${linear([[1, "y"], [(c - 1) * y, ""]])}$이니 ${J(`y = ${num(y)}`)}. 그래서 ${J(`x + y = ${num(x + y)}`)}.`,
        });
      },
    },
    {
      id: "solve-x",
      title: "행렬의 방정식",
      level: 2,
      make: (r) => {
        const A = rand(r, 2, 2);
        const X = rand(r, 2, 2);
        const plus = r.bool();
        need(X.flat().every((x) => x !== 0) && A.flat().filter((x) => x !== 0).length >= 3);
        // A + X = B  또는  A - X = B
        const B = map2(A, X, (a, x) => (plus ? a + x : a - x));
        need(!same(B, X));
        const negX = scale(-1, X);
        const sumAB = map2(A, B, (a, b) => a + b);
        const half = [X[0], negX[1]];
        const mixed = [[X[0][0], negX[0][1]], [negX[1][0], X[1][1]]];
        return choice(r, {
          prompt: `$A = ${mat(A)}$, $B = ${mat(B)}$일 때, $A ${plus ? "+" : "-"} X = B$를 만족시키는 행렬 $X$는?`,
          correct: `$${mat(X)}$`,
          wrong: wrongs(X, [negX, sumAB, half, mixed]),
          hints: [plus ? "수의 방정식처럼 $A$를 옮기면 $X = B - A$예요." : "수의 방정식처럼 정리하면 $X = A - B$예요.", "같은 자리의 성분끼리 빼요. 빼는 순서에 주의해요."],
          explain: `${plus ? "$A + X = B$에서 $X = B - A$" : "$A - X = B$에서 $X = A - B$"}예요. 같은 자리끼리 빼면 $(1, 1)$ 성분은 $${plus ? `${num(B[0][0])} - ${paren(A[0][0])}` : `${num(A[0][0])} - ${paren(B[0][0])}`} = ${num(X[0][0])}$, $(1, 2)$ 성분은 $${plus ? `${num(B[0][1])} - ${paren(A[0][1])}` : `${num(A[0][1])} - ${paren(B[0][1])}`} = ${num(X[0][1])}$이고, 둘째 행은 $${num(X[1][0])}$, $${num(X[1][1])}$ 차례로 나와요.`,
        });
      },
    },
    {
      id: "rule-entries",
      title: "규칙으로 정해지는 성분",
      level: 2,
      make: (r) => {
        const p = r.pick([1, 2, 3]);
        const q = r.pick([-2, -1, 1, 2, 3]);
        const [rows, cols] = r.pick([[2, 2], [2, 3], [3, 2]]);
        need(p !== q);
        const rule = linear([[p, "i"], [q, "j"]]);
        const A: M = Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => p * (i + 1) + q * (j + 1)));
        need(total(A) !== 0);
        return numeric({
          prompt: `${rows}×${cols} 행렬 $A$의 $(i, j)$ 성분 $a_{ij}$가 $a_{ij} = ${rule}$일 때, $A$의 모든 성분의 합을 구하세요.`,
          answer: total(A),
          hints: ["$i$는 행의 번호, $j$는 열의 번호예요.", `$a_{11}$부터 차례로 구해요. $a_{12}$는 $i = 1$, $j = 2$를 넣은 값이에요.`],
          explain: `$i$에 행의 번호, $j$에 열의 번호를 넣으면 $A = ${mat(A)}$ 꼴이 돼요. 성분을 모두 더하면 ${J(num(total(A)))}.`,
        });
      },
    },
    {
      id: "sum-and-difference",
      title: "합과 차를 알 때",
      level: 3,
      make: (r) => {
        const A = rand(r, 2, 2);
        const B = rand(r, 2, 2);
        const S = map2(A, B, (x, y) => x + y);
        const D = map2(A, B, (x, y) => x - y);
        const askA = r.bool();
        const ans = askA ? A : B;
        need(!same(A, B) && ans.flat().filter((x) => x !== 0).length >= 3 && B.flat().filter((x) => x !== 0).length >= 3);
        const other = askA ? B : A;
        return choice(r, {
          prompt: `두 행렬 $A$, $B$에 대하여 $A + B = ${mat(S)}$, $A - B = ${mat(D)}$일 때, 행렬 $${askA ? "A" : "B"}$는?`,
          correct: `$${mat(ans)}$`,
          wrong: wrongs(ans, [scale(2, ans), other, scale(2, other), scale(-1, ans)]),
          hints: [askA ? "두 식을 변끼리 더하면 $B$가 사라져요." : "두 식을 변끼리 빼면 $A$가 사라져요.", askA ? "$2A$를 구한 다음 모든 성분을 2로 나눠요." : "$2B$를 구한 다음 모든 성분을 2로 나눠요."],
          explain: askA
            ? `두 식을 변끼리 더하면 $2A = ${mat(map2(S, D, (s, d) => s + d))}$ 꼴이 돼요. 모든 성분을 2로 나누면 $A = ${mat(A)}$ 행렬이 나와요.`
            : `첫째 식에서 둘째 식을 변끼리 빼면 $2B = ${mat(map2(S, D, (s, d) => s - d))}$ 꼴이 돼요. 모든 성분을 2로 나누면 $B = ${mat(B)}$ 행렬이 나와요.`,
        });
      },
    },
    {
      id: "solve-scaled-x",
      title: "실수배가 섞인 방정식",
      level: 3,
      make: (r) => {
        const X = rand(r, 2, 2, -4, 5);
        const B = rand(r, 2, 2, -3, 4);
        const p = r.pick([2, 3]);
        const q = r.pick([2, 3, -2]);
        const plus = r.bool();
        // pX - A = qB  또는  pX + A = qB
        const A = map2(scale(p, X), scale(q, B), (x, b) => (plus ? b - x : x - b));
        need(A.flat().filter((x) => x !== 0).length >= 3 && B.flat().filter((x) => x !== 0).length >= 3 && total(X) !== 0);
        need(A.flat().every((x) => Math.abs(x) <= 12));
        const rhs = map2(scale(q, B), A, (b, a) => (plus ? b - a : b + a));
        return numeric({
          prompt: `$A = ${mat(A)}$, $B = ${mat(B)}$일 때, $${p}X ${plus ? "+" : "-"} A = ${num(q)}B$를 만족시키는 행렬 $X$의 모든 성분의 합을 구하세요.`,
          answer: total(X),
          hints: [`수의 방정식처럼 정리하면 $${p}X = ${num(q)}B ${plus ? "-" : "+"} A$예요.`, `오른쪽 행렬을 구한 다음 모든 성분을 ${josa(p, "으로/로")} 나눠요.`],
          explain: `$${p}X = ${num(q)}B ${plus ? "-" : "+"} A = ${mat(rhs)}$이고, 모든 성분을 ${josa(p, "으로/로")} 나누면 $X = ${mat(X)}$ 꼴이 돼요. 성분을 모두 더하면 ${J(num(total(X)))}.`,
        });
      },
    },
  ],
};
export default set;
