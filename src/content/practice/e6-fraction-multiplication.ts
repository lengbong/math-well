import type { PracticeSet } from "@/content/types";
import { choice, gcd, josa, josaOnly, need, numeric, pickOne, reduce, type Rng } from "@/lib/practice";

const NAMES = ["하린", "준우", "서아", "도윤", "지유", "민재", "나은", "시후"];
const TAIL = " (자연수가 아니면 분수로 답하세요.)";
/** 약분하지 않은 분수 그대로 */
const raw = (n: number, d: number) => `\\frac{${n}}{${d}}`;
/** 대분수 꼴(기약). 자연수면 자연수로 */
function mixed(n: number, d: number): string {
  const [a, b] = reduce(n, d);
  if (b === 1) return String(a);
  return a < b ? raw(a, b) : `${Math.floor(a / b)}${raw(a % b, b)}`;
}
/** 조사를 고를 때 보는 수: 분수는 분자("b분의 a"), 자연수는 그 수 */
function key(n: number, d: number): number {
  const [a, b] = reduce(n, d);
  return b === 1 ? a : a % b;
}
/** 계산 결과를 차례로: 곱한 그대로 → 약분한 분수 → 대분수(같은 것은 한 번만) */
function steps(n: number, d: number): string {
  const [a, b] = reduce(n, d);
  const parts = [raw(n, d), b === 1 ? String(a) : raw(a, b), mixed(n, d)];
  return parts.filter((x, i) => parts.indexOf(x) === i).join(" = ");
}
/** 기약인 진분수 [분자, 분모] */
function proper(r: Rng, dLo: number, dHi: number): [number, number] {
  const d = r.int(dLo, dHi);
  const n = r.int(1, d - 1);
  need(gcd(n, d) === 1);
  return [n, d];
}
/** 대분수 [자연수, 분자, 분모] */
function mixedNum(r: Rng, wHi: number, dHi: number): [number, number, number] {
  const [n, d] = proper(r, 2, dHi);
  return [r.int(1, wHi), n, d];
}

const set: PracticeSet = {
  conceptId: "e6-fraction-multiplication",
  templates: [
    {
      id: "fraction-times-natural",
      title: "(분수) × (자연수)",
      level: 1,
      make: (r) => {
        const [a, b] = proper(r, 3, 12);
        const n = r.int(2, 9);
        need(n !== b);
        return numeric({
          prompt: `$${raw(a, b)} \\times ${n}$${josaOnly(n, "을/를")} 계산해 보세요.${TAIL}`,
          answer: (a * n) / b,
          hints: ["분모는 그대로 두고 분자에 자연수를 곱해요.", "약분할 수 있으면 약분해요."],
          explain: `분자에 ${josa(n, "을/를")} 곱해요. $${raw(a, b)} \\times ${n} = \\frac{${a} \\times ${n}}{${b}} = ${steps(a * n, b)}$${josaOnly(key(a * n, b), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "part-of-amount",
      title: "자연수의 몇 분의 몇",
      level: 1,
      make: (r) => {
        const [a, b] = proper(r, 3, 9);
        const k = r.int(2, 9);
        const total = b * k;
        const who = r.pick(NAMES);
        const t = r.pick([
          { text: `길이가 ${total} m인 끈의 $${raw(a, b)}$${josaOnly(a, "을/를")} 썼어요. 쓴 끈은 몇 m일까요?`, unit: "m" },
          { text: `${who}네 반 학생 ${total}명의 $${raw(a, b)}$${josaOnly(a, "이/가")} 안경을 썼어요. 안경을 쓴 학생은 몇 명일까요?`, unit: "명", max: 36 },
          { text: `밭 ${total} m² 가운데 $${raw(a, b)}$${josaOnly(a, "이/가")} 고구마밭이에요. 고구마밭은 몇 m²일까요?`, unit: "m²" },
          { text: `색종이 ${total}장의 $${raw(a, b)}$${josaOnly(a, "을/를")} 썼어요. 쓴 색종이는 몇 장일까요?`, unit: "장" },
          { text: `귤 ${total}개의 $${raw(a, b)}$${josaOnly(a, "을/를")} 이웃에게 나누어 주었어요. 나누어 준 귤은 몇 개일까요?`, unit: "개" },
        ]);
        need((a > 1 || r.bool(0.3)) && total >= 12 && total <= (t.max ?? 99));
        return numeric({
          prompt: t.text,
          answer: a * k,
          unit: t.unit,
          hints: ["'~의 몇 분의 몇'은 곱셈이에요.", `먼저 ${total}의 $${raw(1, b)}$${josaOnly(1, "을/를")} 구해요. ${josa(total, "을/를")} ${josa(b, "으로/로")} 나누면 돼요.`],
          explain:
            a === 1
              ? `${total}의 $${raw(1, b)}$${josaOnly(1, "은/는")} $${total} \\div ${b} = ${k}$${josaOnly(k, "이에요/예요")}. 식으로는 $${total} \\times ${raw(1, b)} = ${k}$${josaOnly(k, "이에요/예요")}.`
              : `${total}의 $${raw(1, b)}$${josaOnly(1, "은/는")} $${total} \\div ${b} = ${k}$이고, $${raw(a, b)}$${josaOnly(a, "은/는")} 그 ${a}배인 ${josa(a * k, "이에요/예요")}. 식으로는 $${total} \\times ${raw(a, b)} = ${raw(total * a, b)} = ${a * k}$${josaOnly(a * k, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "fraction-times-fraction",
      title: "(분수) × (분수)",
      level: 1,
      make: (r) => {
        const [a, b] = proper(r, 2, 9);
        const [c, d] = proper(r, 3, 10);
        need(b !== d && !(a === 1 && c === 1) && a * d !== b * c);
        const show = (n: number, m: number) => `$${mixed(n, m)}$`;
        return choice(r, {
          prompt: `$${raw(a, b)} \\times ${raw(c, d)}$${josaOnly(c, "을/를")} 계산해 기약분수로 나타낸 것은 무엇일까요?`,
          correct: show(a * c, b * d),
          wrong: [show(a * d, b * c), show(a + c, b + d), show(a * c, b + d), show(a + c, b * d), show(a * d + b * c, b * d)],
          hints: ["분자는 분자끼리, 분모는 분모끼리 곱해요.", "곱한 뒤(또는 곱하기 전에) 약분할 수 있는지 살펴봐요."],
          explain: `$${raw(a, b)} \\times ${raw(c, d)} = \\frac{${a} \\times ${c}}{${b} \\times ${d}} = ${steps(a * c, b * d)}$${josaOnly(key(a * c, b * d), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "the-rest-of-group",
      title: "전체의 몇 분의 몇과 나머지",
      level: 2,
      make: (r) => {
        const [a, b] = proper(r, 3, 9);
        const k = r.int(2, 8);
        const total = b * k;
        const part = a * k;
        const who = r.pick(NAMES);
        const t = r.pick([
          { text: `${who}네 반 학생은 ${total}명이고, 그중 $${raw(a, b)}$${josaOnly(a, "이/가")} 여학생이에요. 남학생은 몇 명일까요?`, unit: "명", a: "여학생", b: "남학생", max: 36 },
          { text: `구슬 ${total}개 가운데 $${raw(a, b)}$${josaOnly(a, "이/가")} 빨간 구슬이고 나머지는 파란 구슬이에요. 파란 구슬은 몇 개일까요?`, unit: "개", a: "빨간 구슬", b: "파란 구슬" },
          { text: `${josa(who, "은/는")} 용돈 ${total * 100}원의 $${raw(a, b)}$${josaOnly(a, "을/를")} 저금하고 나머지를 썼어요. 쓴 돈은 몇 원일까요?`, unit: "원", a: "저금한 돈", b: "쓴 돈", m: 100 },
          { text: `${total * 10}쪽짜리 책의 $${raw(a, b)}$${josaOnly(a, "을/를")} 읽었어요. 남은 쪽수는 몇 쪽일까요?`, unit: "쪽", a: "읽은 쪽수", b: "남은 쪽수", m: 10 },
        ]);
        const m = t.m ?? 1;
        need(total >= 12 && total <= (t.max ?? 99));
        return numeric({
          prompt: t.text,
          answer: (total - part) * m,
          unit: t.unit,
          hints: [`먼저 ${t.a}부터 구해요. 전체에 $${raw(a, b)}$${josaOnly(a, "을/를")} 곱해요.`, `전체에서 ${josa(t.a, "을/를")} 빼면 ${josa(t.b, "이에요/예요")}.`],
          explain: `${josa(t.a, "은/는")} $${total * m} \\times ${raw(a, b)} = ${part * m}$(${t.unit})${josaOnly(t.unit, "이에요/예요")}. ${josa(t.b, "은/는")} $${total * m} - ${part * m} = ${(total - part) * m}$(${t.unit})${josaOnly(t.unit, "이에요/예요")}. 나머지가 전체의 $${raw(b - a, b)}$${josaOnly(b - a, "이/가")} 되는 것을 써서 $${total * m} \\times ${raw(b - a, b)}$${josaOnly(b - a, "으로/로")} 구해도 같아요.`,
        });
      },
    },
    {
      id: "mixed-times-mixed",
      title: "대분수의 곱셈",
      level: 2,
      make: (r) => {
        const [w1, n1, d1] = mixedNum(r, 3, 6);
        const [w2, n2, d2] = mixedNum(r, 3, 6);
        const [p, q] = [w1 * d1 + n1, w2 * d2 + n2];
        need(gcd(p, d2) > 1 || gcd(q, d1) > 1);
        const show = (n: number, m: number) => `$${mixed(n, m)}$`;
        const [cn, cd] = [p * q, d1 * d2];
        return choice(r, {
          prompt: `$${w1}${raw(n1, d1)} \\times ${w2}${raw(n2, d2)}$${josaOnly(n2, "을/를")} 계산한 것은 무엇일까요?`,
          correct: show(cn, cd),
          wrong: [
            show(w1 * w2 * d1 * d2 + n1 * n2, d1 * d2),
            show(w1 * q, d2),
            show(cn + cd, cd),
            show(cn - cd, cd),
            show(w1 * w2 * d1 * d2 + n1 * d2 + n2 * d1, d1 * d2),
          ],
          hints: ["대분수를 가분수로 바꿔요.", "자연수는 자연수끼리, 분수는 분수끼리 따로 곱하면 틀려요."],
          explain: `가분수로 바꾸면 $${w1}${raw(n1, d1)} = ${raw(p, d1)}$, $${w2}${raw(n2, d2)} = ${raw(q, d2)}$예요. $${raw(p, d1)} \\times ${raw(q, d2)} = ${steps(cn, cd)}$${josaOnly(key(cn, cd), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "three-fractions",
      title: "세 분수의 곱셈",
      level: 2,
      make: (r) => {
        const [a, b] = proper(r, 2, 7);
        const [c, d] = proper(r, 3, 8);
        const [e, g] = proper(r, 3, 9);
        const [n, m] = [a * c * e, b * d * g];
        need(new Set([b, d, g]).size === 3 && gcd(n, m) > 1 && reduce(n, m)[1] <= 60);
        return numeric({
          prompt: `$${raw(a, b)} \\times ${raw(c, d)} \\times ${raw(e, g)}$${josaOnly(e, "을/를")} 계산해 보세요. 분수로 답하세요.`,
          answer: n / m,
          hints: ["세 분수도 분자는 분자끼리, 분모는 분모끼리 곱해요.", "분자 쪽 수와 분모 쪽 수를 먼저 약분하면 계산이 쉬워요."],
          explain: `$\\frac{${a} \\times ${c} \\times ${e}}{${b} \\times ${d} \\times ${g}} = ${steps(n, m)}$${josaOnly(key(n, m), "이에요/예요")}. 곱하기 전에 분자와 분모의 수를 약분해도 같은 답이 나와요.`,
        });
      },
    },
    {
      id: "bigger-or-smaller",
      title: "곱하면 커질까 작아질까",
      level: 2,
      make: (r) => {
        const base = r.int(5, 24);
        const askBig = r.bool();
        const props = r.sample(
          [
            [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [7, 8], [3, 5], [5, 8], [8, 9], [9, 10],
          ] as [number, number][],
          3,
        );
        const bigs = r.sample(["\\frac{4}{3}", "\\frac{5}{4}", "\\frac{9}{8}", "\\frac{7}{6}", "1\\frac{1}{2}", "1\\frac{1}{5}", "1\\frac{2}{7}", "\\frac{11}{10}"], 2);
        const ex = (m: string) => `$${base} \\times ${m}$`;
        const smalls = props.map(([n, d]) => ex(raw(n, d)));
        const choices = askBig ? r.shuffle([ex(bigs[0]), smalls[0], smalls[1], ex("1")]) : r.shuffle([smalls[0], ex(bigs[0]), ex(bigs[1]), ex("1")]);
        const correct = askBig ? ex(bigs[0]) : smalls[0];
        return pickOne({
          prompt: `계산 결과가 ${base}보다 **${askBig ? "큰" : "작은"}** 것은 무엇일까요?`,
          choices,
          correct,
          hints: ["계산하지 않아도 알 수 있어요. 곱하는 수를 1과 견줘요.", "1보다 큰 수를 곱하면 커지고, 1보다 작은 수를 곱하면 작아지고, 1을 곱하면 그대로예요."],
          explain: askBig
            ? `곱하는 수가 1보다 커야 결과가 ${base}보다 커져요. 보기 가운데 곱하는 수가 1보다 큰 것은 ${correct}뿐이에요. 진분수를 곱하면 ${base}보다 작아지고, 1을 곱하면 ${base} 그대로예요.`
            : `곱하는 수가 1보다 작아야 결과가 ${base}보다 작아져요. 보기 가운데 진분수를 곱한 것은 ${correct}뿐이에요. 1보다 큰 수를 곱하면 ${base}보다 커지고, 1을 곱하면 ${base} 그대로예요.`,
        });
      },
    },
    {
      id: "largest-box",
      title: "□에 들어갈 가장 큰 수",
      level: 3,
      make: (r) => {
        const a = r.int(2, 7);
        const lim = r.int(14, 60);
        const q = Math.floor((lim - 1) / a);
        need(q >= 3 && q <= 15);
        const next = (q + 1) * a;
        return numeric({
          prompt: `$\\frac{1}{\\square} \\times ${raw(1, a)} > ${raw(1, lim)}$이 되도록 □ 안에 들어갈 수 있는 자연수 가운데 가장 큰 수는 무엇일까요?`,
          answer: q,
          hints: [`$\\frac{1}{\\square} \\times ${raw(1, a)} = \\frac{1}{\\square \\times ${a}}$이에요.`, `분자가 1인 분수는 분모가 작을수록 커요. $\\square \\times ${a}$${josaOnly(a, "이/가")} ${lim}보다 작아야 해요.`],
          explain: `$\\frac{1}{\\square} \\times ${raw(1, a)} = \\frac{1}{\\square \\times ${a}}$이고, 이것이 $${raw(1, lim)}$보다 크려면 $\\square \\times ${a} < ${lim}$이어야 해요. $${q} \\times ${a} = ${q * a}$${josaOnly(q * a, "은/는")} 되고 $${q + 1} \\times ${a} = ${next}$${josaOnly(next, "은/는")} ${next === lim ? `${josa(lim, "과/와")} 같아서` : `${lim}보다 커서`} 안 되니 가장 큰 수는 ${josa(q, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "left-after-eating",
      title: "남은 것의 일부를 쓰고 남은 양",
      level: 3,
      make: (r) => {
        const [a, b] = proper(r, 2, 8);
        const [c, d] = proper(r, 2, 7);
        need(b !== d && a * (d - c) !== b * d);
        const t = r.pick([
          { thing: "케이크", did: "먹었다면", whole: "처음 케이크" },
          { thing: "피자", did: "먹었다면", whole: "처음 피자" },
          { thing: "주스", did: "마셨다면", whole: "처음 주스" },
          { thing: "색 테이프", did: "썼다면", whole: "처음 색 테이프" },
          { thing: "찰흙", did: "썼다면", whole: "처음 찰흙" },
        ]);
        const [n, m] = [a * (d - c), b * d];
        return numeric({
          prompt: `${josa(t.thing, "이/가")} 처음의 $${raw(a, b)}$만큼 남아 있어요. 남은 것의 $${raw(c, d)}$${josaOnly(c, "을/를")} ${t.did}, 지금 남은 양은 ${t.whole}의 얼마일까요? 분수로 답하세요.`,
          answer: n / m,
          hints: [`남은 것의 $${raw(c, d)}$${josaOnly(c, "을/를")} 없앴으니, 남은 것의 $${raw(d - c, d)}$${josaOnly(d - c, "이/가")} 아직 있어요.`, `'$${raw(a, b)}$의 $${raw(d - c, d)}$'${josaOnly(d - c, "을/를")} 곱셈으로 구해요.`],
          explain: `남은 것의 $1 - ${raw(c, d)} = ${raw(d - c, d)}$${josaOnly(d - c, "이/가")} 아직 있어요. $${raw(a, b)} \\times ${raw(d - c, d)} = ${steps(n, m)}$이니 ${t.whole}의 $${mixed(n, m)}$${josaOnly(key(n, m), "이/가")} 남았어요.`,
        });
      },
    },
  ],
};
export default set;
