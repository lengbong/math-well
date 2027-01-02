import type { PracticeSet } from "@/content/types";
import { frac, josaOnly, need, numeric, rawFrac, reduce } from "@/lib/practice";

/** 분수로 끝나는 문장의 끝말(분자로 고른다) */
const E = (n: number, d: number) => josaOnly(reduce(n, d)[0], "이에요/예요");
/** 약분 전 분수에서 기약분수로 가는 꼬리: " = \frac{1}{6}" (이미 기약이면 빈 글자) */
const R = (n: number, d: number) => josaOnly(reduce(n, d)[0], "으로/로");
const tail = (n: number, d: number) => (reduce(n, d)[1] === d ? "" : ` = ${frac(n, d)}`);
const comb = (n: number, k: number) => {
  let v = 1;
  for (let i = 0; i < k; i++) v = (v * (n - i)) / (i + 1);
  return Math.round(v);
};
const C = (n: number, k: number) => `\\,_{${n}}\\mathrm{C}_{${k}}`;
/** 분수의 거듭제곱 표기(지수 0이면 빈 글자, 1이면 그대로) */
const pw = (n: number, d: number, e: number) => (e === 0 ? "" : e === 1 ? rawFrac(n, d) : `\\left(${rawFrac(n, d)}\\right)^{${e}}`);
const times = (parts: string[]) => parts.filter(Boolean).join(" \\times ");
const NAMES = ["준우", "서아", "지유", "민재", "시후", "지호", "서우", "도아"];
/** 성공 확률이 u/v인 독립시행의 이야기 */
const TRIALS = [
  { u: 1, v: 2, run: (n: number) => `동전 한 개를 ${n}번 던질 때`, hit: "앞면이", one: "한 번 던질 때 앞면이 나올 확률" },
  { u: 1, v: 3, run: (n: number) => `주사위 한 개를 ${n}번 던질 때`, hit: "3의 배수의 눈이", one: "한 번 던질 때 3의 배수의 눈이 나올 확률" },
  { u: 2, v: 3, run: (n: number) => `주사위 한 개를 ${n}번 던질 때`, hit: "4 이하의 눈이", one: "한 번 던질 때 4 이하의 눈이 나올 확률" },
  { u: 1, v: 4, run: (n: number) => `사지선다형 문제 ${n}개를 모두 아무렇게나 찍을 때`, hit: "정답이", one: "한 문제를 찍어서 맞힐 확률" },
  { u: 3, v: 4, run: (n: number) => `자유투 성공률이 $\\frac{3}{4}$인 선수가 자유투를 ${n}번 던질 때(매번의 결과는 서로 독립)`, hit: "성공이", one: "한 번 던져 성공할 확률" },
  { u: 2, v: 3, run: (n: number) => `자유투 성공률이 $\\frac{2}{3}$인 선수가 자유투를 ${n}번 던질 때(매번의 결과는 서로 독립)`, hit: "성공이", one: "한 번 던져 성공할 확률" },
  { u: 1, v: 3, run: (n: number) => `가위바위보를 ${n}판 할 때(한 판에서 이길 확률은 $\\frac{1}{3}$)`, hit: "이기는 판이", one: "한 판에서 이길 확률" },
  { u: 2, v: 5, run: (n: number) => `안타를 칠 확률이 $\\frac{2}{5}$인 타자가 타석에 ${n}번 설 때(매번의 결과는 서로 독립)`, hit: "안타가", one: "한 타석에서 안타를 칠 확률" },
];
/** n번 중 정확히 r번 일어날 확률의 분자(분모는 v^n) */
const exact = (n: number, r: number, u: number, v: number) => comb(n, r) * u ** r * (v - u) ** (n - r);
const exactTex = (n: number, r: number, u: number, v: number) => times([r === 0 || r === n ? "" : C(n, r), pw(u, v, r), pw(v - u, v, n - r)]);

const set: PracticeSet = {
  conceptId: "h2-conditional-probability",
  templates: [
    {
      id: "table-conditional",
      title: "조건에 맞는 쪽만 남기기",
      level: 1,
      make: (r) => {
        const a = r.int(10, 18);
        const b = r.int(10, 18);
        const c = r.int(2, a - 3);
        const d = r.int(2, b - 3);
        need(a !== b && c !== d);
        const t = r.pick([
          { has: "안경을 쓴 학생은", is: "안경을 썼을", group: "안경을 쓴 학생" },
          { has: "자전거로 통학하는 학생은", is: "자전거로 통학할", group: "자전거로 통학하는 학생" },
          { has: "동아리에 든 학생은", is: "동아리에 들었을", group: "동아리에 든 학생" },
        ]);
        const boy = r.bool(0.5);
        const byRow = r.bool(0.5);
        const [who, n, k] = boy ? ["남학생", a, c] : ["여학생", b, d];
        const base = `어느 반에 남학생 ${a}명과 여학생 ${b}명이 있고, ${t.has} 남학생 ${c}명, 여학생 ${d}명이에요.`;
        if (byRow) {
          return numeric({
            prompt: `${base} ${who} 중에서 한 명을 뽑았을 때 그 학생이 ${t.is} 확률을 분수로 답하세요.`,
            answer: k / n,
            hints: [`뽑힌 학생은 ${who} ${n}명 중 하나예요. 이 ${n}명이 새 전체예요.`],
            explain: `${who} ${n}명만 남기면 그중 ${t.group}은 ${k}명이에요. 확률은 $${rawFrac(k, n)}${tail(k, n)}$${E(k, n)}.`,
          });
        }
        return numeric({
          prompt: `${base} ${t.group} 중에서 한 명을 뽑았을 때 그 학생이 ${who}일 확률을 분수로 답하세요.`,
          answer: k / (c + d),
          hints: [`새 전체는 ${t.group} $${c} + ${d} = ${c + d}$(명)이에요.`],
          explain: `${t.group} ${c + d}명만 남기면 그중 ${who}은 ${k}명이에요. 확률은 $${rawFrac(k, c + d)}${tail(k, c + d)}$${E(k, c + d)}. 분모가 ${who} ${n}명이 아니라는 점에 주의해요.`,
        });
      },
    },
    {
      id: "formula",
      title: "조건부확률의 식",
      level: 1,
      make: (r) => {
        const d = r.pick([10, 12, 15, 18, 20, 24]);
        const a = r.int(3, d - 2);
        const b = r.int(3, d - 2);
        const c = r.int(1, Math.min(a, b) - 1);
        need(a !== b && a + b - c <= d);
        const givenB = r.bool(0.5);
        const base = givenB ? b : a;
        return numeric({
          prompt: `두 사건 $A$, $B$에 대하여 $P(A) = ${frac(a, d)}$, $P(B) = ${frac(b, d)}$, $P(A \\cap B) = ${frac(c, d)}$일 때, $P(${givenB ? "A \\mid B" : "B \\mid A"})$를 분수로 답하세요.`,
          answer: c / base,
          hints: [
            givenB ? "$P(A \\mid B) = \\dfrac{P(A \\cap B)}{P(B)}$예요." : "$P(B \\mid A) = \\dfrac{P(A \\cap B)}{P(A)}$예요.",
            "세로 막대 뒤에 쓴 사건의 확률로 나눠요.",
          ],
          explain: `세로 막대 뒤의 사건 $${givenB ? "B" : "A"}$가 새 전체예요. $P(A \\cap B) \\div P(${givenB ? "B" : "A"}) = ${frac(c, d)} \\div ${frac(base, d)} = ${frac(c, base)}$${E(c, base)}.`,
        });
      },
    },
    {
      id: "multiplication",
      title: "확률의 곱셈정리",
      level: 1,
      make: (r) => {
        const q1 = r.int(2, 7);
        const p1 = r.int(1, q1 - 1);
        const q2 = r.int(2, 7);
        const p2 = r.int(1, q2 - 1);
        need(reduce(p1, q1)[1] === q1 && reduce(p2, q2)[1] === q2 && !(p1 === p2 && q1 === q2));
        const firstB = r.bool(0.5);
        const [x, y] = firstB ? ["B", "A"] : ["A", "B"];
        return numeric({
          prompt: `두 사건 $A$, $B$에 대하여 $P(${x}) = ${frac(p1, q1)}$, $P(${y} \\mid ${x}) = ${frac(p2, q2)}$일 때, $P(A \\cap B)$를 분수로 답하세요.`,
          answer: (p1 * p2) / (q1 * q2),
          hints: [`$P(A \\cap B) = P(${x}) \\times P(${y} \\mid ${x})$예요.`],
          explain: `먼저 $${x}$가 일어나고, 그 안에서 $${y}$가 일어나는 비율을 곱해요. $${frac(p1, q1)} \\times ${frac(p2, q2)} = ${frac(p1 * p2, q1 * q2)}$${E(p1 * p2, q1 * q2)}.`,
        });
      },
    },
    {
      id: "no-replacement",
      title: "다시 넣지 않고 두 번 꺼내기",
      level: 2,
      make: (r) => {
        const a = r.int(2, 7);
        const b = r.int(2, 7);
        need(a !== b);
        const n = a + b;
        const kind = r.pick(["rr", "ww", "rw", "wr"] as const);
        const [n1, n2, what] = {
          rr: [a, a - 1, "두 번 모두 빨간 공일"],
          ww: [b, b - 1, "두 번 모두 흰 공일"],
          rw: [a, b, "첫째는 빨간 공, 둘째는 흰 공일"],
          wr: [b, a, "첫째는 흰 공, 둘째는 빨간 공일"],
        }[kind] as [number, number, string];
        return numeric({
          prompt: `빨간 공 ${a}개와 흰 공 ${b}개가 든 주머니에서 공을 하나씩 두 번 꺼내요(꺼낸 공은 다시 넣지 않아요). ${what} 확률을 분수로 답하세요.`,
          answer: (n1 * n2) / (n * (n - 1)),
          hints: ["(첫째에 그 색이 나올 확률) × (그 뒤에 둘째에 그 색이 나올 확률)", `첫째 공을 꺼내고 나면 주머니에는 ${n - 1}개가 남아요.`],
          explain: `첫째는 ${n}개 중 ${n1}개, 둘째는 남은 ${n - 1}개 중 ${n2}개예요. $${rawFrac(n1, n)} \\times ${rawFrac(n2, n - 1)} = ${rawFrac(n1 * n2, n * (n - 1))}${tail(n1 * n2, n * (n - 1))}$${E(n1 * n2, n * (n - 1))}.`,
        });
      },
    },
    {
      id: "independent-fill",
      title: "독립이 되는 수",
      level: 2,
      make: (r) => {
        const q = r.pick([2, 3, 4, 5, 6]);
        const p = r.int(1, q - 1);
        need(reduce(p, q)[1] === q);
        const i = r.int(2, 6);
        const j = r.int(2, 6);
        need(i !== j && q * i >= 8 && q * i <= 30 && q * j >= 8 && q * j <= 30);
        const [a, b, c, x] = [q * i, q * j, p * i, p * j];
        const t = r.pick(["안경을 썼", "자전거로 통학했", "아침을 먹었", "반려동물을 키웠"]);
        return numeric({
          prompt: `1반 학생 ${a}명 중 ${c}명이 ${t}어요. 두 반 학생 중 한 명을 뽑을 때 '1반 학생이다'와 '${t}다'가 서로 독립이 되려면, 2반 학생 ${b}명 중 몇 명이 ${t}어야 할까요?`,
          answer: x,
          unit: "명",
          hints: ["독립이면 어느 반만 남겨도 비율이 그대로예요.", `1반에서의 비율은 $${rawFrac(c, a)}${tail(c, a)}$${E(c, a)}. 2반에서도 이 비율이어야 해요.`],
          explain: `1반에서의 비율은 $${rawFrac(c, a)}${tail(c, a)}$${E(c, a)}. 2반에서도 같아야 하니 $${b} \\times ${frac(p, q)} = ${x}$(명)이에요. 그러면 전체에서의 비율도 $${rawFrac(c + x, a + b)} = ${frac(p, q)}$${R(p, q)} 같아요.`,
        });
      },
    },
    {
      id: "independent-two",
      title: "독립인 두 사건",
      level: 2,
      make: (r) => {
        const FR: [number, number][] = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5]];
        const [[u1, v1], [u2, v2]] = r.sample(FR, 2);
        const [n1, n2] = r.sample(NAMES, 2);
        const kind = r.pick(["both", "one", "any", "none"] as const);
        const v = v1 * v2;
        const both = u1 * u2;
        const none = (v1 - u1) * (v2 - u2);
        const one = u1 * (v2 - u2) + (v1 - u1) * u2;
        const base = `${n1}와 ${n2}가 어떤 문제를 풀 확률은 각각 $${frac(u1, v1)}$, $${frac(u2, v2)}$이고, 두 사람이 문제를 푸는 사건은 서로 독립이에요.`;
        const ask = { both: "두 사람 모두 이 문제를 풀", one: "두 사람 중 한 사람만 이 문제를 풀", any: "적어도 한 사람이 이 문제를 풀", none: "두 사람 모두 이 문제를 풀지 못할" }[kind];
        const ans = { both, one, any: v - none, none }[kind];
        const explain = {
          both: `독립이니 두 확률을 곱해요. $${frac(u1, v1)} \\times ${frac(u2, v2)} = ${frac(both, v)}$${E(both, v)}.`,
          none: `못 풀 확률은 각각 $${frac(v1 - u1, v1)}$, $${frac(v2 - u2, v2)}$이고, 이 둘도 독립이에요. $${frac(v1 - u1, v1)} \\times ${frac(v2 - u2, v2)} = ${frac(none, v)}$${E(none, v)}.`,
          any: `여사건은 '둘 다 못 푼다'이고 그 확률은 $${frac(v1 - u1, v1)} \\times ${frac(v2 - u2, v2)} = ${frac(none, v)}$${E(none, v)}. 그래서 $1 - ${frac(none, v)} = ${frac(v - none, v)}$${E(v - none, v)}.`,
          one: `${n1}만 풀 확률은 $${frac(u1, v1)} \\times ${frac(v2 - u2, v2)} = ${frac(u1 * (v2 - u2), v)}$, ${n2}만 풀 확률은 $${frac(v1 - u1, v1)} \\times ${frac(u2, v2)} = ${frac((v1 - u1) * u2, v)}$${E((v1 - u1) * u2, v)}. 두 경우는 배반사건이라 더하면 $${frac(one, v)}$${E(one, v)}.`,
        }[kind];
        return numeric({
          prompt: `${base} ${ask} 확률을 분수로 답하세요.`,
          answer: ans / v,
          hints: [
            "두 사건이 독립이면 $P(A \\cap B) = P(A)P(B)$예요.",
            kind === "any" ? "'적어도 한 사람'의 여사건은 '둘 다 못 푼다'예요." : kind === "one" ? "'앞사람만 푼다'와 '뒷사람만 푼다'로 나눠 더해요." : "풀지 못할 확률은 1에서 풀 확률을 뺀 값이에요.",
          ],
          explain,
        });
      },
    },
    {
      id: "independent-trials",
      title: "독립시행에서 정확히 r번",
      level: 2,
      make: (r) => {
        const t = r.pick(TRIALS);
        const n = r.int(3, 5);
        const k = r.int(1, n - 1);
        const top = exact(n, k, t.u, t.v);
        const bottom = t.v ** n;
        need(reduce(top, bottom)[1] <= 1000);
        return numeric({
          prompt: `${t.run(n)}, ${t.hit} 정확히 ${k}번 나올 확률을 분수로 답하세요.`,
          answer: top / bottom,
          hints: [`${t.one}은 $${frac(t.u, t.v)}$${E(t.u, t.v)}.`, `${n}번 중 어느 ${k}번인지 고르는 방법은 $${C(n, k)} = ${comb(n, k)}$가지예요.`],
          explain: `$${exactTex(n, k, t.u, t.v)} = ${comb(n, k)} \\times ${rawFrac(t.u ** k * (t.v - t.u) ** (n - k), bottom)} = ${rawFrac(top, bottom)}${tail(top, bottom)}$${E(top, bottom)}.`,
        });
      },
    },
    {
      id: "second-draw",
      title: "둘째에 나올 확률",
      level: 3,
      make: (r) => {
        const a = r.int(2, 7);
        const b = r.int(2, 7);
        need(a !== b);
        const n = a + b;
        const red = r.bool(0.5);
        const [same, other, sameName, otherName] = red ? [a, b, "빨강", "파랑"] : [b, a, "파랑", "빨강"];
        const d = n * (n - 1);
        return numeric({
          prompt: `빨간 공 ${a}개와 파란 공 ${b}개가 든 주머니에서 공을 하나씩 두 번 꺼내요(꺼낸 공은 다시 넣지 않아요). 둘째에 꺼낸 공이 ${sameName}일 확률을 분수로 답하세요.`,
          answer: same / n,
          hints: [`첫째가 ${sameName}인 경우와 ${otherName}인 경우로 나눠요.`, "경우마다 곱셈정리로 확률을 구해 더해요."],
          explain: `첫째 ${sameName}·둘째 ${sameName}: $${rawFrac(same, n)} \\times ${rawFrac(same - 1, n - 1)} = ${rawFrac(same * (same - 1), d)}$, 첫째 ${otherName}·둘째 ${sameName}: $${rawFrac(other, n)} \\times ${rawFrac(same, n - 1)} = ${rawFrac(other * same, d)}$${E(other * same, d)}. 합은 $${rawFrac(same * (n - 1), d)}${tail(same * (n - 1), d)}$${R(same, n)}, 첫째에 ${sameName}이 나올 확률과 같아요.`,
        });
      },
    },
    {
      id: "at-least-trials",
      title: "독립시행에서 몇 번 이상",
      level: 3,
      make: (r) => {
        const t = r.pick(TRIALS);
        const n = r.pick([3, 4]);
        const k = r.pick(n === 3 ? [1, 2] : [1, 2, 3]);
        const bottom = t.v ** n;
        const ks = Array.from({ length: n - k + 1 }, (_, i) => k + i);
        const top = ks.reduce((s, j) => s + exact(n, j, t.u, t.v), 0);
        const useComplement = k <= n / 2;
        const rest = Array.from({ length: k }, (_, i) => i);
        const list = (js: number[]) => js.map((j) => `${j}번: $${exactTex(n, j, t.u, t.v)} = ${rawFrac(exact(n, j, t.u, t.v), bottom)}$`).join(", ");
        return numeric({
          prompt: `${t.run(n)}, ${t.hit} ${k === 1 ? "적어도 한 번" : `${k}번 이상`} 나올 확률을 분수로 답하세요.`,
          answer: top / bottom,
          hints: [
            useComplement ? `1에서 ${rest.map((j) => `${j}번`).join(", ")} 나올 확률을 빼는 쪽이 빨라요.` : `${ks.map((j) => `${j}번`).join(", ")} 나올 확률을 각각 구해 더해요.`,
            `${n}번 중 정확히 $r$번 나올 확률은 $\\,_{${n}}\\mathrm{C}_{r}\\left(${rawFrac(t.u, t.v)}\\right)^{r}\\left(${rawFrac(t.v - t.u, t.v)}\\right)^{${n} - r}$이에요.`,
          ],
          explain: useComplement
            ? `여사건을 써요. ${list(rest)}. 그래서 $1 - ${rawFrac(bottom - top, bottom)} = ${rawFrac(top, bottom)}${tail(top, bottom)}$${E(top, bottom)}.`
            : `${list(ks)}. 더하면 $${rawFrac(top, bottom)}${tail(top, bottom)}$${E(top, bottom)}.`,
        });
      },
    },
    {
      id: "positive-test",
      title: "양성일 때 병일 확률",
      level: 3,
      make: (r) => {
        const a = r.pick([1, 2, 4, 5, 10, 20]);
        const s = r.pick([80, 90, 95]);
        const f = r.pick([2, 5, 10, 20]);
        const sick = 100 * a;
        const sickPos = a * s;
        const wellPos = (100 - a) * f;
        need(reduce(sickPos, sickPos + wellPos)[1] <= 1000);
        return numeric({
          prompt: `어떤 병에 걸린 사람은 전체의 ${a}%예요. 이 병의 검사는 병에 걸린 사람의 ${s}%를 양성으로, 병에 걸리지 않은 사람의 ${f}%를 양성으로 판정해요. 검사 결과가 양성인 사람이 실제로 병에 걸렸을 확률을 분수로 답하세요.`,
          answer: sickPos / (sickPos + wellPos),
          hints: ["10000명이 검사를 받았다고 생각하고 사람 수로 바꿔 보세요.", "양성이 나온 사람만 남기고, 그중 실제로 병에 걸린 사람의 비율을 구해요."],
          explain: `10000명 중 병에 걸린 사람은 ${sick}명이고 그중 양성은 $${sick} \\times ${s / 100} = ${sickPos}$(명)이에요. 병에 걸리지 않은 ${10000 - sick}명 중 양성은 $${10000 - sick} \\times ${f / 100} = ${wellPos}$(명)이에요. 양성인 ${sickPos + wellPos}명만 남기면 $${rawFrac(sickPos, sickPos + wellPos)}${tail(sickPos, sickPos + wellPos)}$${E(sickPos, sickPos + wellPos)}.`,
        });
      },
    },
  ],
};
export default set;
