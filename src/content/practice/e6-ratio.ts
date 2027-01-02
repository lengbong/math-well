import type { PracticeSet } from "@/content/types";
import { choice, comma, frac, gcd, josa, josaOnly, lcm, need, num, numeric, pickOne, rawFrac } from "@/lib/practice";

/** [기준으로 삼을 것, 견줄 것, 세는 말] */
const PAIRS: [string, string, string][] = [
  ["물", "원액", "컵"],
  ["남학생", "여학생", "명"],
  ["사과", "귤", "개"],
  ["빨간 구슬", "파란 구슬", "개"],
  ["흰 바둑돌", "검은 바둑돌", "개"],
  ["동화책", "과학책", "권"],
];
const MIXES = [
  { name: "레모네이드", a: "원액", b: "물", unit: "컵" },
  { name: "포도 주스", a: "포도 원액", b: "물", unit: "컵" },
  { name: "매실차", a: "매실청", b: "물", unit: "숟가락" },
  { name: "유자차", a: "유자청", b: "물", unit: "숟가락" },
];
const GROUPS = [
  (t: number, p: number) => [`어느 반 ${t}명 가운데 ${p}명이 강아지를 키워요.`, "반 학생 수에 대한 강아지를 키우는 학생 수"],
  (t: number, p: number) => [`어느 동아리 ${t}명 가운데 ${p}명이 안경을 써요.`, "동아리 학생 수에 대한 안경을 쓴 학생 수"],
  (t: number, p: number) => [`화살 ${t}개를 쏘아 ${p}개를 과녁에 맞혔어요.`, "쏜 화살 수에 대한 맞힌 화살 수"],
  (t: number, p: number) => [`공을 ${t}번 던져 ${p}번 골을 넣었어요.`, "공을 던진 횟수에 대한 골을 넣은 횟수"],
  (t: number, p: number) => [`씨앗 ${t}개를 심었더니 ${p}개에서 싹이 텄어요.`, "심은 씨앗 수에 대한 싹이 튼 씨앗 수"],
];
const SALE = ["티셔츠", "모자", "가방", "운동화", "필통", "우산", "동화책"];

const set: PracticeSet = {
  conceptId: "e6-ratio",
  templates: [
    {
      id: "write-ratio",
      title: "비로 나타내기",
      level: 1,
      make: (r) => {
        const [A, B, u] = r.pick(PAIRS);
        const x = r.int(2, 12);
        const y = r.int(2, 12);
        need(x !== y);
        const form = r.int(0, 2);
        const said = [`${A} ${y}${u}에 대한 ${B} ${x}${u}의 비`, `${B} ${x}${u}의 ${A} ${y}${u}에 대한 비`, `${B} ${josa(`${x}${u}`, "과/와")} ${A} ${y}${u}의 비`][form];
        return choice(r, {
          prompt: `${said}를 바르게 쓴 것은 무엇일까요?`,
          correct: `$${x} : ${y}$`,
          wrong: [`$${y} : ${x}$`, `$${x} : ${x + y}$`, `$${x + y} : ${x}$`, `$${y} : ${x + y}$`],
          hints: [form === 2 ? "'■와 ▲의 비'는 말한 순서대로 ■ : ▲로 써요." : "'~에 대한'이 붙은 쪽이 기준량이에요.", "기준량은 기호 : 의 오른쪽에 써요."],
          explain:
            form === 2
              ? `'■와 ▲의 비'는 ■ : ▲예요. ${B} ${josa(`${x}${u}`, "이/가")} 먼저 나왔으니 ${josa(`$${x} : ${y}$`, "으로/로")} 써요. 기준량은 오른쪽의 ${josa(`${y}${u}`, "이에요/예요")}.`
              : `'~에 대한'이 붙은 ${A} ${y}${u}${josaOnly(u, "이/가")} 기준량이라 기호 : 의 오른쪽에 써요. 비교하는 양 ${josa(x, "을/를")} 왼쪽에 써서 ${josa(`$${x} : ${y}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "base-quantity",
      title: "기준량과 비교하는 양",
      level: 1,
      make: (r) => {
        const [A, B] = r.pick(PAIRS.slice(1));
        const x = r.int(2, 15);
        const y = r.int(2, 15);
        need(x !== y);
        const askBase = r.bool();
        return numeric({
          prompt: `${A} 수에 대한 ${B} 수의 비가 ${josa(`$${x} : ${y}$`, "이에요/예요")}. 이 비에서 ${askBase ? "기준량" : "비교하는 양"}은 얼마일까요?`,
          answer: askBase ? y : x,
          hints: ["기호 : 의 오른쪽 수가 기준량, 왼쪽 수가 비교하는 양이에요."],
          explain: `비 $${x} : ${y}$에서 오른쪽의 ${josa(y, "이/가")} 기준량(${A} 수), 왼쪽의 ${josa(x, "이/가")} 비교하는 양(${B} 수)이에요. 그래서 ${askBase ? "기준량" : "비교하는 양"}은 ${josa(askBase ? y : x, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "ratio-value",
      title: "비율을 분수로",
      level: 1,
      make: (r) => {
        const a = r.int(1, 12);
        const b = r.int(2, 12);
        need(a !== b && a % b !== 0);
        const g = gcd(a, b);
        return numeric({
          prompt: `비 $${a} : ${b}$의 비율을 분수로 답하세요.`,
          answer: a / b,
          hints: ["(비율) = (비교하는 양) ÷ (기준량)이에요.", `기준량은 오른쪽의 ${josa(b, "이에요/예요")}.`],
          explain: `(비율) = (비교하는 양) ÷ (기준량) = $${a} \\div ${b} = ${rawFrac(a, b)}$${g > 1 ? `이고, 약분하면 $${frac(a, b)}$${josaOnly(a / g, "이에요/예요")}.` : `${josaOnly(a, "이에요/예요")}.`}`,
        });
      },
    },
    {
      id: "ratio-decimal",
      title: "비율을 소수로",
      level: 2,
      make: (r) => {
        const t = r.pick([10, 20, 25, 40, 50]);
        const p = r.int(1, t - 1);
        need((p * 100) % t === 0);
        const [line, what] = r.pick(GROUPS)(t, p);
        return numeric({
          prompt: `${line} ${what}의 비율을 소수로 나타내세요.`,
          answer: p / t,
          hints: [`기준량은 '~에 대한'이 붙은 쪽, 곧 ${josa(t, "이에요/예요")}.`, `$${p} \\div ${t}$의 몫을 구해요.`],
          explain: `기준량은 ${t}, 비교하는 양은 ${josa(p, "이에요/예요")}. 비율은 ${josa(`$${p} \\div ${t} = ${rawFrac(p, t)} = ${num(p / t)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "part-of-whole",
      title: "전체에 대한 비율",
      level: 2,
      make: (r) => {
        const m = r.pick(MIXES);
        const a = r.int(1, 9);
        const b = r.int(1, 9);
        need(a !== b);
        const askA = r.bool(0.7);
        const part = askA ? a : b;
        const g = gcd(part, a + b);
        return numeric({
          prompt: `${m.a} ${a}${josa(m.unit, "과/와")} ${m.b} ${b}${josa(m.unit, "을/를")} 섞어 ${josa(m.name, "을/를")} 만들었어요. ${m.name} 전체의 양에 대한 ${askA ? m.a : m.b}의 양의 비율을 분수로 답하세요.`,
          answer: part / (a + b),
          hints: [`기준량은 ${m.name} 전체의 양이에요. 전체는 몇 ${m.unit}일까요?`, "(비율) = (비교하는 양) ÷ (기준량)이에요."],
          explain: `전체의 양은 $${a} + ${b} = ${a + b}$(${m.unit})이고 이것이 기준량이에요. 비율은 $${part} \\div ${a + b} = ${rawFrac(part, a + b)}$${g > 1 ? `이고, 약분하면 $${frac(part, a + b)}$${josaOnly(part / g, "이에요/예요")}.` : `${josaOnly(part, "이에요/예요")}.`} 기준량을 ${askA ? m.b : m.a}의 양으로 잡으면 다른 비율이 되니 조심해요.`,
        });
      },
    },
    {
      id: "same-ratio",
      title: "비율이 같은 비",
      level: 2,
      make: (r) => {
        const a = r.int(1, 7);
        const b = r.int(2, 8);
        const k = r.int(2, 5);
        need(a !== b && gcd(a, b) === 1);
        return choice(r, {
          prompt: `비 ${josa(`$${a} : ${b}$`, "과/와")} 비율이 같은 비는 어느 것일까요?`,
          correct: `$${k * a} : ${k * b}$`,
          wrong: [`$${a + k} : ${b + k}$`, `$${k * b} : ${k * a}$`, `$${k * a} : ${k * b + 1}$`, `$${k * a + a} : ${k * b}$`],
          hints: ["비의 두 수에 0이 아닌 같은 수를 곱해도 비율은 같아요.", "두 수에 같은 수를 더하면 비율이 달라져요."],
          explain: `$${a} : ${b}$의 두 수에 똑같이 ${josa(k, "을/를")} 곱하면 ${josa(`$${k * a} : ${k * b}$`, "이에요/예요")}. 비율은 $${rawFrac(k * a, k * b)} = ${rawFrac(a, b)}$${josaOnly(a, "으로/로")} 같아요. 같은 수를 더하거나 앞뒤를 바꾸면 비율이 달라져요.`,
        });
      },
    },
    {
      id: "missing-term",
      title: "맛이 같게 만들기",
      level: 2,
      make: (r) => {
        const m = r.pick(MIXES);
        const a = r.int(1, 7);
        const b = r.int(2, 8);
        const k = r.int(2, 4);
        need(a !== b && gcd(a, b) === 1);
        const askA = r.bool();
        const [known, knownN, want, ans] = askA ? [m.b, k * b, m.a, k * a] : [m.a, k * a, m.b, k * b];
        return numeric({
          prompt: `견본 ${josa(m.name, "은/는")} ${m.a} : ${m.b} = ${josa(`$${a} : ${b}$`, "으로/로")} 섞었어요. ${josa(known, "을/를")} ${knownN}${m.unit} 넣을 때, 견본과 비율이 같게 하려면 ${josa(want, "을/를")} 몇 ${m.unit} 넣어야 할까요?`,
          answer: ans,
          unit: m.unit,
          hints: [`${josa(known, "이/가")} 견본의 몇 배인지 구해요.`, "비의 두 수에 같은 수를 곱하면 비율이 같아요."],
          explain: `${josa(known, "은/는")} 견본의 $${knownN} \\div ${askA ? b : a} = ${k}$(배)예요. ${want}도 ${k}배로 하면 $${askA ? a : b} \\times ${k} = ${ans}$(${m.unit})이에요. $${k * a} : ${k * b}$의 비율은 $${a} : ${b}$의 비율과 같아요.`,
        });
      },
    },
    {
      id: "discount-percent",
      title: "비율을 백분율로",
      level: 2,
      make: (r) => {
        const price = r.int(2, 40) * 1000;
        const rate = r.pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 50]);
        const off = (price * rate) / 100;
        need(off % 100 === 0);
        const item = r.pick(SALE);
        return numeric({
          prompt: `${comma(price)}원짜리 ${josa(item, "을/를")} ${comma(off)}원 깎아 준대요. 원래 가격에 대한 깎아 준 금액의 비율, 곧 할인율은 몇 %일까요?`,
          answer: rate,
          unit: "%",
          hints: ["기준량은 원래 가격, 비교하는 양은 깎아 준 금액이에요.", "비율을 구한 다음 100을 곱하면 백분율이에요."],
          explain: `비율은 ${josa(`$${off} \\div ${price} = ${num(rate / 100)}$`, "이에요/예요")}. 100을 곱하면 $${num(rate / 100)} \\times 100 = ${rate}$이니 할인율은 ${rate}%예요.`,
        });
      },
    },
    {
      id: "stronger",
      title: "어느 쪽이 더 진할까?",
      level: 3,
      make: (r) => {
        const m = r.pick(MIXES);
        const [a1, a2] = [r.int(1, 6), r.int(1, 6)];
        const [b1, b2] = [r.int(2, 9), r.int(2, 9)];
        need(a1 < b1 && a2 < b2 && !(a1 === a2 && b1 === b2) && a1 !== a2 && b1 !== b2);
        const L = lcm(b1, b2);
        const [n1, n2] = [(a1 * L) / b1, (a2 * L) / b2];
        const choices = ["(가)가 더 진해요", "(나)가 더 진해요", "진하기가 같아요", "양이 달라서 비교할 수 없어요"];
        return pickOne({
          prompt: `(가)는 ${m.a} ${a1}${josa(m.unit, "과/와")} ${m.b} ${b1}${m.unit}, (나)는 ${m.a} ${a2}${josa(m.unit, "과/와")} ${m.b} ${b2}${josa(m.unit, "을/를")} 섞었어요. 어느 쪽이 더 진할까요?`,
          choices,
          correct: choices[n1 > n2 ? 0 : n1 < n2 ? 1 : 2],
          hints: [`${m.b}의 양에 대한 ${m.a}의 양의 비율을 각각 구해요.`, "두 비율을 분모가 같은 분수로 바꾸어 견줘요."],
          explain: `${m.b}에 대한 ${m.a}의 비율은 (가)가 $${rawFrac(a1, b1)} = ${rawFrac(n1, L)}$, (나)가 $${rawFrac(a2, b2)} = ${rawFrac(n2, L)}$${josaOnly(n2, "이에요/예요")}. ${n1 === n2 ? "두 비율이 같으니 진하기가 같아요." : `비율이 더 큰 ${n1 > n2 ? "(가)" : "(나)"}가 더 진해요.`} 양이 달라도 비율로 견줄 수 있어요.`,
        });
      },
    },
    {
      id: "split-total",
      title: "전체를 비로 나누기",
      level: 3,
      make: (r) => {
        const m = r.pick(MIXES);
        const a = r.int(1, 7);
        const b = r.int(2, 8);
        const k = r.int(2, 6);
        need(a !== b && gcd(a, b) === 1);
        const askA = r.bool();
        const total = k * (a + b);
        return numeric({
          prompt: `${josa(m.a, "과/와")} ${josa(m.b, "을/를")} $${a} : ${b}$의 비로 섞어 ${josa(m.name, "을/를")} 모두 ${total}${m.unit} 만들려고 해요. ${josa(askA ? m.a : m.b, "은/는")} 몇 ${m.unit} 넣어야 할까요?`,
          answer: k * (askA ? a : b),
          unit: m.unit,
          hints: [`${m.a} ${a}${josa(m.unit, "과/와")} ${m.b} ${b}${josa(m.unit, "을/를")} 한 묶음으로 보면 한 묶음은 ${josa(`${a + b}${m.unit}`, "이에요/예요")}.`, `${total}${josa(m.unit, "은/는")} 그 묶음 몇 개일까요?`],
          explain: `${m.a} ${a}${m.unit}, ${m.b} ${josa(`${b}${m.unit}`, "을/를")} 한 묶음으로 보면 한 묶음은 $${a} + ${b} = ${a + b}$(${m.unit})이에요. $${total} \\div ${a + b} = ${k}$(묶음)이니 ${josa(askA ? m.a : m.b, "은/는")} $${askA ? a : b} \\times ${k} = ${k * (askA ? a : b)}$(${m.unit})이에요.`,
        });
      },
    },
  ],
};
export default set;
