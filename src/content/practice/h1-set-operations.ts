import type { PracticeSet } from "@/content/types";
import { choice, divisors, josa, josaOnly, need, numeric, range, type Rng } from "@/lib/practice";

const sorted = (xs: number[]) => [...new Set(xs)].sort((a, b) => a - b);
const setTex = (xs: number[]) => (xs.length ? `\\{${sorted(xs).join(", ")}\\}` : "\\varnothing");
const S = (xs: number[]) => `$${setTex(xs)}$`;
const union = (a: number[], b: number[]) => sorted([...a, ...b]);
const inter = (a: number[], b: number[]) => a.filter((x) => b.includes(x));
const diff = (a: number[], b: number[]) => a.filter((x) => !b.includes(x));
/** 집합 글자 뒤 조사(마지막 원소로 고른다. 공집합은 '공집합'으로 읽는다) */
const sj = (xs: number[], pair: `${string}/${string}`) => (xs.length ? josaOnly(Math.max(...xs), pair) : josaOnly("공집합", pair));
/** 서로 겹치되 어느 쪽도 다른 쪽에 포함되지 않는 두 집합 */
function twoSets(r: Rng, top: number): [number[], number[]] {
  const pool = r.shuffle(range(1, top));
  const both = pool.slice(0, r.int(1, 2));
  const onlyA = pool.slice(2, 2 + r.int(2, 3));
  const onlyB = pool.slice(5, 5 + r.int(1, 2));
  return [sorted([...both, ...onlyA]), sorted([...both, ...onlyB])];
}

/* 벤 다이어그램의 네 칸(A만 1, 겹친 칸 2, B만 4, 바깥 8)으로 식이 같은지 확인한다 */
const [RA, RB, RU] = [3, 6, 15];
const not = (x: number) => RU & ~x;
const EXPR: Record<string, number> = {
  "A \\cup B": RA | RB,
  "A \\cap B": RA & RB,
  "A^{C}": not(RA),
  "B^{C}": not(RB),
  "A - B": RA & not(RB),
  "B - A": RB & not(RA),
  "(A \\cup B)^{C}": not(RA | RB),
  "(A \\cap B)^{C}": not(RA & RB),
  "A^{C} \\cap B^{C}": not(RA) & not(RB),
  "A^{C} \\cup B^{C}": not(RA) | not(RB),
  "A \\cap B^{C}": RA & not(RB),
  "A^{C} \\cap B": not(RA) & RB,
  "A \\cup B^{C}": RA | not(RB),
  "A^{C} \\cup B": not(RA) | RB,
  U: RU,
  "\\varnothing": 0,
  A: RA,
  B: RB,
};
const SAME: { q: string; v: number; a: string; why: string }[] = [
  { q: "(A \\cup B)^{C}", v: not(RA | RB), a: "A^{C} \\cap B^{C}", why: "두 원의 바깥은 '$A$의 바깥이면서 $B$의 바깥'인 곳이에요. 드모르간의 법칙으로, 여집합을 씌우면 $\\cup$가 $\\cap$로 바뀌어요." },
  { q: "(A \\cap B)^{C}", v: not(RA & RB), a: "A^{C} \\cup B^{C}", why: "겹친 칸만 뺀 나머지는 '$A$의 바깥이거나 $B$의 바깥'인 곳이에요. 드모르간의 법칙으로, 여집합을 씌우면 $\\cap$가 $\\cup$로 바뀌어요." },
  { q: "A^{C} \\cap B^{C}", v: not(RA) & not(RB), a: "(A \\cup B)^{C}", why: "'$A$의 바깥이면서 $B$의 바깥'인 곳은 두 원을 합친 것의 바깥이에요. 드모르간의 법칙이에요." },
  { q: "A^{C} \\cup B^{C}", v: not(RA) | not(RB), a: "(A \\cap B)^{C}", why: "'$A$의 바깥이거나 $B$의 바깥'인 곳은 겹친 칸만 뺀 나머지 전부예요. 드모르간의 법칙이에요." },
  { q: "A - B", v: RA & not(RB), a: "A \\cap B^{C}", why: "$A - B$는 '$A$ 안에 있으면서 $B$의 바깥'인 곳이에요. 그래서 $A \\cap B^{C}$와 칠한 곳이 같아요." },
  { q: "B - A", v: RB & not(RA), a: "A^{C} \\cap B", why: "$B - A$는 '$B$ 안에 있으면서 $A$의 바깥'인 곳이에요. 그래서 $A^{C} \\cap B$와 칠한 곳이 같아요." },
  { q: "A \\cup A^{C}", v: RA | not(RA), a: "U", why: "$A$의 안쪽과 바깥쪽을 모두 합치면 큰 상자 전체, 곧 전체집합 $U$예요." },
  { q: "A \\cap A^{C}", v: RA & not(RA), a: "\\varnothing", why: "$A$ 안에 있으면서 동시에 $A$의 바깥에 있는 원소는 없어요. 그래서 공집합이에요." },
  { q: "(A^{C})^{C}", v: not(not(RA)), a: "A", why: "$A$의 바깥의 바깥은 다시 $A$의 안쪽이에요." },
  { q: "(A \\cup B) \\cap B^{C}", v: (RA | RB) & not(RB), a: "A - B", why: "두 원을 합친 곳 가운데 $B$의 바깥인 칸은 '$A$에만 있는 칸'이에요. 곧 $A - B$예요." },
  { q: "A - (A \\cap B)", v: RA & not(RA & RB), a: "A - B", why: "$A$에서 겹친 칸을 빼면 '$A$에만 있는 칸'이 남아요. 곧 $A - B$예요." },
  { q: "(A - B) \\cup (A \\cap B)", v: (RA & not(RB)) | (RA & RB), a: "A", why: "'$A$에만 있는 칸'과 겹친 칸을 합치면 $A$ 원 전체예요." },
  { q: "U - A", v: RU & not(RA), a: "A^{C}", why: "전체에서 $A$를 빼면 $A$의 바깥이 남아요. 곧 $A$의 여집합이에요." },
  { q: "(A \\cup B) - B", v: (RA | RB) & not(RB), a: "A - B", why: "두 원을 합친 곳에서 $B$ 원을 통째로 빼면 '$A$에만 있는 칸'이 남아요. 곧 $A - B$예요." },
];
const PAIRS: [string, string, string, string][] = [
  ["축구", "농구", "좋아하는", "좋아하지 않는"],
  ["강아지", "고양이", "좋아하는", "좋아하지 않는"],
  ["수학", "과학", "좋아하는", "좋아하지 않는"],
  ["피아노", "기타", "배운", "배우지 않은"],
  ["버스", "지하철", "타 본", "타 보지 않은"],
  ["떡볶이", "김밥", "좋아하는", "좋아하지 않는"],
  ["바둑", "장기", "둘 줄 아는", "둘 줄 모르는"],
];

const set: PracticeSet = {
  conceptId: "h1-set-operations",
  templates: [
    {
      id: "union-intersection",
      title: "합집합과 교집합",
      level: 1,
      make: (r) => {
        const [A, B] = twoSets(r, 9);
        const isUnion = r.bool();
        const ans = isUnion ? union(A, B) : inter(A, B);
        return choice(r, {
          prompt: `$A = ${setTex(A)}$, $B = ${setTex(B)}$일 때, $A ${isUnion ? "\\cup" : "\\cap"} B$에 해당하는 집합은 어느 것일까요?`,
          correct: S(ans),
          wrong: [S(isUnion ? inter(A, B) : union(A, B)), ...r.shuffle([S(diff(A, B)), S(diff(B, A)), S(union(diff(A, B), diff(B, A)))])],
          hints: [isUnion ? "합집합은 $A$ 또는 $B$에 속하는 원소를 모두 모은 집합이에요." : "교집합은 $A$에도 속하고 $B$에도 속하는 원소의 집합이에요.", isUnion ? "양쪽에 다 있는 원소는 한 번만 써요." : "두 집합에 모두 들어 있는 수만 골라요."],
          explain: isUnion
            ? `두 집합의 원소를 모두 모으고 겹치는 것은 한 번만 쓰면 $A \\cup B = ${setTex(ans)}$${sj(ans, "이에요/예요")}.`
            : `두 집합에 모두 들어 있는 원소만 고르면 $A \\cap B = ${setTex(ans)}$${sj(ans, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "complement",
      title: "여집합",
      level: 1,
      make: (r) => {
        const n = r.int(6, 10);
        const U = range(1, n);
        const A = sorted(r.sample(U, r.int(3, n - 3)));
        const ans = diff(U, A);
        return choice(r, {
          prompt: `$U = ${setTex(U)}$, $A = ${setTex(A)}$일 때, $A^{C}$에 해당하는 집합은 어느 것일까요?`,
          correct: S(ans),
          wrong: [S(A), ...r.shuffle([S(ans.slice(1)), S([...ans, A[0]]), S(U), S(ans.slice(0, -1))])],
          hints: ["여집합 $A^{C}$는 전체집합 $U$의 원소 가운데 $A$에 속하지 않는 것의 집합이에요.", "$U$의 원소를 하나씩 보며 $A$에 없는 것만 골라요."],
          explain: `$U$의 원소 가운데 $A$에 없는 것은 ${ans.join(", ")}${sj(ans, "이에요/예요")}. 그래서 $A^{C} = ${setTex(ans)}$${sj(ans, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "difference",
      title: "차집합",
      level: 1,
      make: (r) => {
        const [A, B] = twoSets(r, 9);
        const ab = r.bool();
        const [X, Y, x, y] = ab ? [A, B, "A", "B"] : [B, A, "B", "A"];
        const ans = diff(X, Y);
        return choice(r, {
          prompt: `$A = ${setTex(A)}$, $B = ${setTex(B)}$일 때, $${x} - ${y}$에 해당하는 집합은 어느 것일까요?`,
          correct: S(ans),
          wrong: [S(diff(Y, X)), ...r.shuffle([S(inter(A, B)), S(union(A, B)), S(union(diff(A, B), diff(B, A)))])],
          hints: [`$${x} - ${y}$는 $${x}$에는 속하지만 $${y}$에는 속하지 않는 원소의 집합이에요.`, `$${x}$의 원소 가운데 $${y}$에도 있는 것을 지워요.`],
          explain: `$${x}$의 원소 ${X.join(", ")} 가운데 $${y}$에도 있는 ${inter(X, Y).join(", ")}${sj(inter(X, Y), "을/를")} 빼면 $${x} - ${y} = ${setTex(ans)}$${sj(ans, "이에요/예요")}. 순서를 바꾸면 $${y} - ${x} = ${setTex(diff(Y, X))}$${sj(diff(Y, X), "이/가")} 되어 다른 집합이에요.`,
        });
      },
    },
    {
      id: "condition-count",
      title: "조건으로 주어진 집합의 원소 세기",
      level: 2,
      make: (r) => {
        const op = r.pick([
          { tex: "A \\cap B", f: inter, word: "두 집합에 모두 들어 있는 원소의 집합" },
          { tex: "A \\cup B", f: union, word: "두 집합의 원소를 겹치지 않게 모두 모은 집합" },
          { tex: "A - B", f: diff, word: "$A$의 원소 가운데 $B$에 없는 것의 집합" },
        ]);
        let intro: string, A: number[], B: number[];
        if (r.bool()) {
          const [a, b] = r.sample([8, 12, 16, 18, 20, 24, 27, 28, 30, 36, 40], 2);
          [A, B] = [divisors(a), divisors(b)];
          intro = `$A$는 ${a}의 약수의 집합, $B$는 ${b}의 약수의 집합이에요.`;
        } else {
          const [p, q] = r.sample([2, 3, 4, 5, 6], 2);
          const top = r.int(12, 30);
          [A, B] = [range(1, top).filter((x) => x % p === 0), range(1, top).filter((x) => x % q === 0)];
          intro = `전체집합 $U$는 ${top} 이하의 자연수의 집합이고, $A$는 ${p}의 배수의 집합, $B$는 ${q}의 배수의 집합이에요.`;
        }
        const ans = op.f(A, B);
        need(ans.length >= 2 && ans.length <= 12 && inter(A, B).length >= 1 && diff(A, B).length >= 1 && diff(B, A).length >= 1);
        return numeric({
          prompt: `${intro} $n(${op.tex})$를 구하세요.`,
          answer: ans.length,
          unit: "개",
          hints: ["먼저 두 집합을 원소나열법으로 써요.", `$${op.tex}$는 ${op.word}이에요.`],
          explain: `$A = ${setTex(A)}$, $B = ${setTex(B)}$이므로 $${op.tex} = ${setTex(ans)}$${sj(ans, "이에요/예요")}. 원소가 ${ans.length}개이니 $n(${op.tex}) = ${ans.length}$${josaOnly(ans.length, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "complement-operations",
      title: "여집합이 섞인 연산",
      level: 2,
      make: (r) => {
        const n = r.int(7, 10);
        const U = range(1, n);
        const [A, B] = twoSets(r, n);
        const c = (x: number[]) => diff(U, x);
        const items: { tex: string; v: number[]; how: string }[] = [
          { tex: "(A \\cup B)^{C}", v: c(union(A, B)), how: `$A \\cup B = ${setTex(union(A, B))}$의 바깥을 찾아요.` },
          { tex: "(A \\cap B)^{C}", v: c(inter(A, B)), how: `$A \\cap B = ${setTex(inter(A, B))}$의 바깥을 찾아요.` },
          { tex: "A^{C} \\cap B^{C}", v: inter(c(A), c(B)), how: `$A^{C} = ${setTex(c(A))}$, $B^{C} = ${setTex(c(B))}$에 모두 들어 있는 원소를 찾아요.` },
          { tex: "A^{C} \\cup B^{C}", v: union(c(A), c(B)), how: `$A^{C} = ${setTex(c(A))}$, $B^{C} = ${setTex(c(B))}$의 원소를 모두 모아요.` },
          { tex: "A \\cap B^{C}", v: inter(A, c(B)), how: `$B^{C} = ${setTex(c(B))}$ 가운데 $A$에도 있는 원소를 찾아요.` },
          { tex: "A^{C} \\cap B", v: inter(c(A), B), how: `$A^{C} = ${setTex(c(A))}$ 가운데 $B$에도 있는 원소를 찾아요.` },
        ];
        const it = r.pick(items);
        need(it.v.length >= 1 && union(A, B).length < n);
        return choice(r, {
          prompt: `$U = ${setTex(U)}$, $A = ${setTex(A)}$, $B = ${setTex(B)}$일 때, $${it.tex}$에 해당하는 집합은 어느 것일까요?`,
          correct: S(it.v),
          wrong: r.shuffle([S(c(union(A, B))), S(c(inter(A, B))), S(union(A, B)), S(inter(A, B)), S(diff(A, B)), S(diff(B, A)), S(c(A)), S(c(B))]),
          hints: ["여집합은 전체집합 $U$에서 그 집합의 원소를 뺀 나머지예요.", "괄호가 있으면 괄호 안부터 구해요."],
          explain: `${it.how} 그래서 $${it.tex} = ${setTex(it.v)}$${sj(it.v, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "union-count",
      title: "적어도 하나에 속하는 수",
      level: 2,
      make: (r) => {
        const [x, y, verb] = r.pick(PAIRS);
        const both = r.int(3, 9);
        const a = both + r.int(4, 12);
        const b = both + r.int(4, 12);
        need(a !== b);
        const ans = a + b - both;
        return numeric({
          prompt: `어느 반 학생 가운데 ${josa(x, "을/를")} ${verb} 학생이 ${a}명, ${josa(y, "을/를")} ${verb} 학생이 ${b}명, 둘 다 ${verb} 학생이 ${both}명이에요. ${x}${josaOnly(x, "이나/나")} ${y} 가운데 적어도 하나를 ${verb} 학생은 몇 명일까요?`,
          answer: ans,
          unit: "명",
          hints: ["$n(A \\cup B) = n(A) + n(B) - n(A \\cap B)$를 써요.", "그냥 더하면 둘 다에 해당하는 학생을 두 번 세게 돼요."],
          explain: `$n(A \\cup B) = ${a} + ${b} - ${both} = ${ans}$(명)이에요. 둘 다 ${verb} ${both}명을 두 번 세지 않도록 한 번 뺐어요.`,
        });
      },
    },
    {
      id: "disjoint",
      title: "서로소인 집합",
      level: 2,
      make: (r) => {
        const pool = r.shuffle(range(1, 10));
        const A = sorted(pool.slice(0, 4));
        const rest = pool.slice(4);
        const good = sorted(rest.slice(0, 3));
        const bad = A.slice(0, 3).map((x, i) => sorted([x, rest[3 + i], rest[(4 + i) % 6]]));
        need(inter(A, good).length === 0 && bad.every((b) => inter(A, b).length === 1 && b.length === 3));
        return choice(r, {
          prompt: `다음 가운데 $A = ${setTex(A)}$${sj(A, "과/와")} 서로소인 집합은 어느 것일까요?`,
          correct: S(good),
          wrong: bad.map(S),
          hints: ["두 집합의 교집합이 공집합이면 서로소예요.", "$A$와 겹치는 원소가 하나도 없는 집합을 찾아요."],
          explain: `$${setTex(good)}$에는 $A$의 원소가 하나도 없어서 교집합이 $\\varnothing$이에요. 나머지 보기는 저마다 ${bad.map((b) => inter(A, b)[0]).join(", ")}${josaOnly(inter(A, bad[2])[0], "이/가")} $A$와 겹쳐요.`,
        });
      },
    },
    {
      id: "same-region",
      title: "언제나 같은 집합",
      level: 2,
      make: (r) => {
        const it = r.pick(SAME);
        if (EXPR[it.a] !== it.v) throw new Error(`same-region: ${it.q} ≠ ${it.a}`);
        const wrong = r.shuffle(Object.keys(EXPR).filter((k) => EXPR[k] !== it.v && k !== it.q)).slice(0, 4);
        return choice(r, {
          prompt: `전체집합 $U$의 두 부분집합 $A$, $B$에 대하여, 벤 다이어그램에서 $${it.q}$에 해당하는 곳과 칠한 곳이 언제나 같은 집합은 어느 것일까요?`,
          correct: `$${it.a}$`,
          wrong: wrong.map((w) => `$${w}$`),
          hints: ["벤 다이어그램에 두 식을 칠해 보세요. 칠한 곳이 같으면 같은 집합이에요.", "$A - B = A \\cap B^{C}$이고, 여집합을 씌우면 $\\cup$와 $\\cap$가 서로 바뀌어요."],
          explain: it.why,
        });
      },
    },
    {
      id: "count-from-complement",
      title: "원소의 개수 거꾸로 구하기",
      level: 3,
      make: (r) => {
        const [a, b, c, d] = [r.int(5, 15), r.int(3, 12), r.int(5, 15), r.int(2, 10)];
        need(a !== c);
        const [nU, nA, nB] = [a + b + c + d, a + b, b + c];
        const outside = r.bool() ? "A^{C} \\cap B^{C}" : "(A \\cup B)^{C}";
        return numeric({
          prompt: `전체집합 $U$의 두 부분집합 $A$, $B$에 대하여 $n(U) = ${nU}$, $n(A) = ${nA}$, $n(B) = ${nB}$, $n(${outside}) = ${d}$일 때, $n(A \\cap B)$를 구하세요.`,
          answer: b,
          hints: [outside.startsWith("A") ? "드모르간의 법칙으로 $A^{C} \\cap B^{C} = (A \\cup B)^{C}$예요." : "$(A \\cup B)^{C}$는 두 원의 바깥이에요.", "$n(A \\cup B)$를 먼저 구한 다음 $n(A \\cup B) = n(A) + n(B) - n(A \\cap B)$를 써요."],
          explain: `${outside.startsWith("A") ? "$A^{C} \\cap B^{C} = (A \\cup B)^{C}$라서 " : ""}$n(A \\cup B) = ${nU} - ${d} = ${nU - d}$${josaOnly(nU - d, "이에요/예요")}. $${nU - d} = ${nA} + ${nB} - n(A \\cap B)$에서 ${josa(`$n(A \\cap B) = ${b}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "only-one",
      title: "하나에만 속하는 수",
      level: 3,
      make: (r) => {
        const [x, y, verb, neg] = r.pick(PAIRS);
        const [a, b, c, d] = [r.int(4, 12), r.int(3, 9), r.int(4, 12), r.int(2, 8)];
        need(a !== b && a !== c);
        const [total, nA, nB] = [a + b + c + d, a + b, b + c];
        return numeric({
          prompt: `${total}명인 반에서 ${josa(x, "을/를")} ${verb} 학생은 ${nA}명, ${josa(y, "을/를")} ${verb} 학생은 ${nB}명이고, 둘 가운데 어느 것도 ${neg} 학생은 ${d}명이에요. ${x}만 ${verb} 학생은 몇 명일까요?`,
          answer: a,
          unit: "명",
          hints: ["먼저 적어도 하나에 해당하는 학생 수를 구해요. 전체에서 둘 다 아닌 학생을 빼요.", `그다음 둘 다에 해당하는 학생 수를 구하고, ${josa(x, "을/를")} ${verb} 학생 수에서 빼요.`],
          explain: `적어도 하나에 해당하는 학생은 $${total} - ${d} = ${total - d}$(명)이에요. 둘 다에 해당하는 학생은 $${nA} + ${nB} - ${total - d} = ${b}$(명)이니, ${x}만 ${verb} 학생은 $${nA} - ${b} = ${a}$(명)이에요.`,
        });
      },
    },
  ],
};
export default set;
