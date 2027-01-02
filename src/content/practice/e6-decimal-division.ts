import type { PracticeSet } from "@/content/types";
import { choice, comma, josa, need, num, numeric } from "@/lib/practice";

/** 잘라 내거나 나누어 담는 상황 */
const CUTS = [
  { ask: (t: string, d: string) => `끈 ${t} m를 ${d} m씩 자르면 몇 도막이 될까요?`, unit: "도막", u: "m" },
  { ask: (t: string, d: string) => `주스 ${t} L를 컵 하나에 ${d} L씩 담으면 몇 컵이 될까요?`, unit: "컵", u: "L" },
  { ask: (t: string, d: string) => `쌀 ${t} kg을 한 봉지에 ${d} kg씩 나누어 담으면 몇 봉지가 될까요?`, unit: "봉지", u: "kg" },
  { ask: (t: string, d: string) => `철사 ${t} m를 ${d} m씩 자르면 몇 도막이 될까요?`, unit: "도막", u: "m" },
  { ask: (t: string, d: string) => `식용유 ${t} L를 병 하나에 ${d} L씩 담으면 몇 병이 될까요?`, unit: "병", u: "L" },
];
const GOODS = ["리본", "색 테이프", "철사", "끈", "천"];

const set: PracticeSet = {
  conceptId: "e6-decimal-division",
  templates: [
    {
      id: "how-many-fit",
      title: "몇 번 들어갈까?",
      level: 1,
      make: (r) => {
        const d = r.int(2, 9);
        const n = r.int(3, 12);
        need((d * n) % 10 !== 0);
        const c = r.pick(CUTS);
        const T = num((d * n) / 10);
        const D = num(d / 10);
        return numeric({
          prompt: c.ask(T, D),
          answer: n,
          unit: c.unit,
          hints: [`${T} ${c.u} 안에 ${D} ${c.u}짜리가 몇 번 들어가는지 구해요.`, `두 수를 0.1이 몇 개인지로 바꾸어 세면 $${d * n} \\div ${d}$의 몫과 같아요.`],
          explain: `$${T} \\div ${D}$의 몫을 구해요. 두 수에 똑같이 10을 곱하면 $${d * n} \\div ${d} = ${n}$이니 ${n}${c.unit}이에요.`,
        });
      },
    },
    {
      id: "same-quotient",
      title: "몫이 같은 나눗셈",
      level: 1,
      make: (r) => {
        const two = r.bool();
        const d = two ? r.int(2, 9) : r.int(2, 25);
        const q = r.int(12, 68);
        need(d % 10 !== 0 && (d * q) % 10 !== 0);
        // two: 2.56 ÷ 0.08 (둘 다 소수 두 자리), 아니면 3.12 ÷ 1.2
        const A = num((d * q) / 100);
        const B = num(d / (two ? 100 : 10));
        const k = two ? 100 : 10;
        const a10 = num((d * q) / 10);
        return choice(r, {
          prompt: `$${A} \\div ${B}$의 몫과 몫이 같은 식은 어느 것일까요?`,
          correct: two ? `$${d * q} \\div ${d}$` : `$${a10} \\div ${d}$`,
          wrong: two
            ? [`$${a10} \\div ${d}$`, `$${A} \\div ${d}$`, `$${d * q} \\div ${num(d / 10)}$`, `$${d * q} \\div ${d * 10}$`]
            : [`$${d * q} \\div ${d}$`, `$${A} \\div ${d}$`, `$${a10} \\div ${B}$`, `$${a10} \\div ${d * 10}$`],
          hints: ["나누어지는 수와 나누는 수에 **똑같은 수**를 곱해야 몫이 같아요.", `나누는 수 ${josa(B, "이/가")} 자연수가 되려면 얼마를 곱해야 할까요?`],
          explain: `두 수에 똑같이 ${josa(k, "을/를")} 곱하면 $${A} \\times ${k} = ${num(((d * q) / 100) * k)}$, $${B} \\times ${k} = ${d}$ 꼴이 돼요. 그래서 $${A} \\div ${B}$의 몫은 $${num(((d * q) / 100) * k)} \\div ${d}$의 몫과 같아요.`,
        });
      },
    },
    {
      id: "same-places",
      title: "자릿수가 같은 소수의 나눗셈",
      level: 1,
      make: (r) => {
        const two = r.bool(0.4);
        const k = two ? 100 : 10;
        const d = two ? r.int(3, 48) : r.int(2, 19);
        const q = r.int(3, 24);
        need(d % 10 !== 0 && (d * q) % 10 !== 0 && d !== q);
        const A = num((d * q) / k);
        const B = num(d / k);
        return numeric({
          prompt: `$${A} \\div ${B}$의 몫을 구하세요.`,
          answer: q,
          hints: [`두 수에 똑같이 ${josa(k, "을/를")} 곱해서 자연수의 나눗셈으로 바꿔요.`],
          explain: `두 수에 똑같이 ${josa(k, "을/를")} 곱해도 몫은 같아요. ${josa(`$${A} \\div ${B} = ${d * q} \\div ${d} = ${q}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "make-divisor-natural",
      title: "나누는 수를 자연수로",
      level: 2,
      make: (r) => {
        const d = r.int(2, 25);
        const q = r.int(12, 98);
        need(d % 10 !== 0 && q % 10 !== 0 && (d * q) % 10 !== 0);
        const A = num((d * q) / 100);
        const B = num(d / 10);
        const a10 = num((d * q) / 10);
        return numeric({
          prompt: `$${A} \\div ${B}$의 몫을 소수로 구하세요.`,
          answer: q / 10,
          hints: [`나누는 수 ${josa(B, "이/가")} 자연수가 되도록 두 수에 똑같이 10을 곱해요.`, `$${a10} \\div ${d}$의 몫을 계산해요. 소수점은 두 수 모두 같은 칸만큼 옮겨야 해요.`],
          explain: `두 수에 똑같이 10을 곱하면 $${a10} \\div ${d}$ 꼴이 돼요. $${d * q} \\div ${d} = ${q}$이니 ${josa(`$${a10} \\div ${d} = ${num(q / 10)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "natural-by-decimal",
      title: "자연수를 소수로 나누기",
      level: 2,
      make: (r) => {
        const d = r.pick([25, 50, 75, 125, 150, 225, 250, 40, 80, 120, 160, 60, 375]);
        const n = r.int(2, 24);
        need((d * n) % 100 === 0 && (d * n) / 100 <= 30);
        const T = (d * n) / 100;
        const D = num(d / 100);
        const k = d % 10 === 0 ? 10 : 100;
        const c = r.pick(CUTS);
        return numeric({
          prompt: c.ask(String(T), D),
          answer: n,
          unit: c.unit,
          hints: [`$${T} \\div ${D}$의 몫을 구해요.`, `나누는 수가 자연수가 되도록 두 수에 똑같이 ${josa(k, "을/를")} 곱해요.`],
          explain: `두 수에 똑같이 ${josa(k, "을/를")} 곱하면 ${josa(`$${T} \\div ${D} = ${T * k} \\div ${(d * k) / 100} = ${n}$`, "이에요/예요")}. 그래서 ${n}${c.unit}이에요.`,
        });
      },
    },
    {
      id: "bigger-quotient",
      title: "몫이 더 커지는 나눗셈",
      level: 2,
      make: (r) => {
        const N = r.int(3, 48);
        const small = num(r.pick([2, 3, 4, 5, 6, 7, 8, 9, 25, 75, 95].map((x) => (x < 10 ? x / 10 : x / 100))));
        const bigs = r.sample(["1.2", "1.5", "2", "1.05", "2.5", "4", "1.25", "3"], 2);
        return choice(r, {
          prompt: `몫이 ${N}보다 **큰** 것은 어느 것일까요?`,
          correct: `$${N} \\div ${small}$`,
          wrong: [`$${N} \\div 1$`, `$${N} \\div ${bigs[0]}$`, `$${N} \\div ${bigs[1]}$`],
          hints: [`${josa(N, "을/를")} 1로 나누면 몫은 ${N} 그대로예요.`, "나누는 수가 1보다 작으면 몫은 어떻게 될까요?"],
          explain: `1보다 작은 수로 나누면 몫은 나누어지는 수보다 커요. ${josa(small, "은/는")} 1보다 작으니 $${N} \\div ${small}$의 몫은 ${N}보다 커요. 1로 나누면 ${N} 그대로이고, 1보다 큰 수로 나누면 ${N}보다 작아져요.`,
        });
      },
    },
    {
      id: "price-per-one",
      title: "1만큼의 값 구하기",
      level: 2,
      make: (r) => {
        const len = r.pick([5, 8, 12, 15, 24, 25, 35, 16, 45]);
        const per = r.int(4, 20) * 200;
        const total = (per * len) / 10;
        need(total % 100 === 0);
        const g = r.pick(GOODS);
        const L = num(len / 10);
        return numeric({
          prompt: `${g} ${L} m의 값이 ${comma(total)}원이에요. 이 ${g} 1 m의 값은 얼마일까요?`,
          answer: per,
          unit: "원",
          hints: [`전체 값을 길이 ${josa(L, "으로/로")} 나누면 1 m의 값이 돼요.`, "나누는 수가 자연수가 되도록 두 수에 똑같이 10을 곱해요."],
          explain: `$${total} \\div ${L}$의 몫을 구해요. 두 수에 똑같이 10을 곱하면 $${total * 10} \\div ${len} = ${per}$이니 1 m의 값은 ${comma(per)}원이에요.`,
        });
      },
    },
    {
      id: "rectangle-side",
      title: "넓이로 한 변 구하기",
      level: 3,
      make: (r) => {
        const a = r.int(12, 48);
        const b = r.int(12, 65);
        need(a % 10 !== 0 && b % 10 !== 0 && (a * b) % 10 !== 0 && a !== b);
        const S = num((a * b) / 100);
        const A = num(a / 10);
        const place = r.pick(["텃밭", "꽃밭", "잔디밭", "마당", "주차장"]);
        const [known, ask] = r.pick([
          ["세로", "가로"],
          ["가로", "세로"],
        ]);
        return numeric({
          prompt: `넓이가 $${S}\\,\\text{m}^2$인 직사각형 모양 ${place}이 있어요. ${known}가 ${A} m라면 ${ask}는 몇 m인지 소수로 답하세요.`,
          answer: b / 10,
          unit: "m",
          hints: ["(직사각형의 넓이) = (가로) × (세로)이니, 넓이를 아는 변의 길이로 나눠요.", `$${S} \\div ${A}$의 몫은 두 수에 똑같이 10을 곱한 $${num((a * b) / 10)} \\div ${a}$의 몫과 같아요.`],
          explain: `(${ask}) = (넓이) ÷ (${known})예요. ${josa(`$${S} \\div ${A} = ${num((a * b) / 10)} \\div ${a} = ${num(b / 10)}$`, "이에요/예요")}. 그래서 ${ask}는 ${num(b / 10)} m예요.`,
        });
      },
    },
    {
      id: "wrong-multiply",
      title: "잘못 곱한 수 바로잡기",
      level: 3,
      make: (r) => {
        const d = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 12, 15]);
        const q = r.int(2, 15);
        const D = num(d / 10);
        const x = num((q * d) / 10);
        const W = num((q * d * d) / 100);
        return numeric({
          prompt: `어떤 수를 ${josa(D, "으로/로")} 나누어야 할 것을 잘못하여 ${josa(D, "을/를")} 곱했더니 ${josa(W, "이/가")} 되었어요. 바르게 계산한 몫은 얼마일까요?`,
          answer: q,
          hints: [`먼저 어떤 수를 구해요. 어떤 수에 ${josa(D, "을/를")} 곱해서 ${josa(W, "이/가")} 되었으니, ${josa(W, "을/를")} ${josa(D, "으로/로")} 나눠요.`, `구한 어떤 수를 ${josa(D, "으로/로")} 나눠요.`],
          explain: `어떤 수는 ${josa(`$${W} \\div ${D} = ${x}$`, "이에요/예요")}. 바르게 계산하면 ${josa(`$${x} \\div ${D} = ${q}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
