import type { PracticeSet } from "@/content/types";
import { choice, josa, need, num, numeric, pickOne } from "@/lib/practice";

/** 나누어 담는 상황(자연수 ÷ 자연수의 몫이 소수) */
const SHARES = [
  { ask: (n: number, d: number) => `물 ${n} L를 ${d}병에 똑같이 나누어 담으려고 해요. 한 병에 몇 L씩 담아야 할까요?`, unit: "L" },
  { ask: (n: number, d: number) => `밀가루 ${n} kg을 ${d}봉지에 똑같이 나누어 담으려고 해요. 한 봉지에 몇 kg씩 담아야 할까요?`, unit: "kg" },
  { ask: (n: number, d: number) => `리본 ${n} m를 ${d}도막으로 똑같이 자르려고 해요. 한 도막은 몇 m일까요?`, unit: "m" },
  { ask: (n: number, d: number) => `주스 ${n} L를 ${d}명이 똑같이 나누어 마시려고 해요. 한 사람이 몇 L씩 마실 수 있을까요?`, unit: "L" },
  { ask: (n: number, d: number) => `찰흙 ${n} kg을 ${d}모둠이 똑같이 나누어 가지려고 해요. 한 모둠이 몇 kg씩 가질까요?`, unit: "kg" },
];

const set: PracticeSet = {
  conceptId: "e6-decimal-div-natural",
  templates: [
    {
      id: "one-decimal",
      title: "0.1이 몇 개인지로 나누기",
      level: 1,
      make: (r) => {
        const d = r.int(2, 9);
        const q = r.int(11, 98);
        need(q % 10 !== 0 && (q * d) % 10 !== 0);
        const D = num((q * d) / 10);
        return numeric({
          prompt: `$${D} \\div ${d}$의 몫을 소수로 구하세요.`,
          answer: q / 10,
          hints: [`${josa(D, "은/는")} 0.1이 몇 개인 수인가요?`, `$${q * d} \\div ${d}$의 몫을 먼저 계산해요.`],
          explain: `${josa(D, "은/는")} 0.1이 ${q * d}개예요. $${q * d} \\div ${d} = ${q}$이니 몫은 0.1이 ${q}개인 ${josa(num(q / 10), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "less-than-one",
      title: "몫이 1보다 작은 나눗셈",
      level: 1,
      make: (r) => {
        const d = r.int(2, 9);
        const q = r.int(12, 98);
        need(q % 10 !== 0 && (q * d) % 10 !== 0 && q * d >= 100);
        const D = num((q * d) / 100);
        return numeric({
          prompt: `$${D} \\div ${d}$의 몫을 소수로 구하세요.`,
          answer: q / 100,
          hints: [`${josa(D, "은/는")} 0.01이 몇 개인 수인가요?`, `$${q * d} \\div ${d}$의 몫을 계산한 다음, 0.01이 그만큼인 수로 써요. 일의 자리에는 0을 써요.`],
          explain: `${josa(D, "은/는")} 0.01이 ${q * d}개예요. $${q * d} \\div ${d} = ${q}$이니 몫은 0.01이 ${q}개인 ${josa(num(q / 100), "이에요/예요")}. 1보다 작으니 일의 자리에 0을 써요.`,
        });
      },
    },
    {
      id: "estimate-point",
      title: "어림으로 소수점 찾기",
      level: 1,
      make: (r) => {
        const d = r.int(2, 9);
        const q = r.int(12, 98);
        const two = r.bool(0.4);
        const scale = two ? 100 : 10;
        need(q % 10 !== 0 && (q * d) % 10 !== 0);
        const D = num((q * d) / scale);
        const ans = q / scale;
        const lo = Math.floor(ans);
        return pickOne({
          prompt: `${josa(`$${q * d} \\div ${d} = ${q}$`, "이에요/예요")}. $${D} \\div ${d}$의 몫은 다음 가운데 어느 수일까요? 어림해서 골라 보세요.`,
          choices: [q / 100, q / 10, q, q * 10].map(num),
          correct: num(ans),
          hints: [`${d}에 어떤 수를 곱하면 ${D}쯤 되는지 어림해 봐요.`],
          explain: `$${d} \\times ${lo} = ${d * lo}$, $${d} \\times ${lo + 1} = ${d * (lo + 1)}$이니 몫은 ${josa(lo, "과/와")} ${lo + 1} 사이여야 해요. 그런 수는 ${num(ans)}뿐이에요.`,
        });
      },
    },
    {
      id: "fraction-method",
      title: "분수로 바꾸어 나누기",
      level: 2,
      make: (r) => {
        const d = r.int(2, 9);
        const q = r.int(2, 29);
        const N = q * d;
        need(q % 10 !== 0 && N % 10 !== 0);
        const D = num(N / 10);
        const head = `\\frac{${N}}{10} \\div ${d}`;
        return choice(r, {
          prompt: `$${D} \\div ${d}$의 계산을 분수로 바꾸어 바르게 한 것은 어느 것일까요?`,
          correct: `$${head} = \\frac{${N} \\div ${d}}{10} = \\frac{${q}}{10} = ${num(q / 10)}$`,
          wrong: [
            `$\\frac{${N}}{100} \\div ${d} = \\frac{${N} \\div ${d}}{100} = \\frac{${q}}{100} = ${num(q / 100)}$`,
            `$${head} = \\frac{${N} \\times ${d}}{10} = \\frac{${N * d}}{10} = ${num((N * d) / 10)}$`,
            `$${head} = \\frac{${N} \\div ${d}}{10} = \\frac{${q}}{10} = ${q}$`,
          ],
          hints: [`${josa(D, "을/를")} 분모가 10인 분수로 바꾸면 분자는 얼마인가요?`, "분수를 자연수로 나눌 때는 분자를 그 자연수로 나눠요."],
          explain: `${josa(D, "은/는")} 0.1이 ${N}개이니 $\\frac{${N}}{10}$이에요. 분자 ${josa(N, "을/를")} ${josa(d, "으로/로")} 나누면 ${josa(`$\\frac{${q}}{10} = ${num(q / 10)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "bring-down-zero",
      title: "0을 내려 끝까지 나누기",
      level: 2,
      make: (r) => {
        const d = r.pick([2, 4, 5, 6, 8]);
        const q = r.int(12, 295);
        need(q % 10 !== 0 && (q * d) % 10 === 0 && (q * d) % 100 !== 0);
        const D = num((q * d) / 100);
        return numeric({
          prompt: `$${D} \\div ${d}$의 몫을 나누어떨어질 때까지 계산해서 소수로 구하세요.`,
          answer: q / 100,
          hints: ["0.1끼리 나누고 남으면, 남은 것을 0.01로 쪼개서(0을 내려 써서) 계속 나눠요.", `${josa(D, "은/는")} 0.01이 ${q * d}개인 수예요.`],
          explain: `${josa(D, "은/는")} 0.01이 ${q * d}개예요. $${q * d} \\div ${d} = ${q}$이니 몫은 0.01이 ${q}개인 ${josa(num(q / 100), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "zero-in-quotient",
      title: "몫 가운데에 0이 있는 나눗셈",
      level: 2,
      make: (r) => {
        const d = r.int(2, 9);
        const a = r.int(1, 9);
        const b = r.int(1, 9);
        const q = a * 100 + b;
        need((b * d) % 10 !== 0);
        const D = num((q * d) / 100);
        return choice(r, {
          prompt: `$${D} \\div ${d}$의 몫은 어느 것일까요?`,
          correct: num(q / 100),
          wrong: [`${a}.${b}`, num(q / 10), `0.${a}${b}`, `${a}.00${b}`],
          hints: ["소수 첫째 자리(0.1)를 나눠 줄 수 없으면 그 자리에 0을 써요.", `어림해 봐요. $${a * d} \\div ${d} = ${a}$이니 몫은 ${a}보다 조금 커요.`],
          explain: `일의 자리는 $${a * d} \\div ${d} = ${a}$이고, 남은 0.01 ${b * d}개를 나누면 ${b}개씩이에요. 0.1은 하나도 못 받으니 소수 첫째 자리에 0을 써서 몫은 ${josa(num(q / 100), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "natural-share",
      title: "자연수끼리 나누어 소수로",
      level: 2,
      make: (r) => {
        const d = r.pick([4, 5, 8]);
        const n = r.int(1, 14);
        need(n % d !== 0 && n < d * 2);
        const s = r.pick(SHARES);
        const ans = n / d;
        return numeric({
          prompt: `${s.ask(n, d)} 소수로 답하세요.`,
          answer: ans,
          unit: s.unit,
          hints: [`$${n} \\div ${d}$의 몫을 계산해요.`, "나머지가 생기면 0을 내려 써서 한 자리 아래까지 계속 나눠요."],
          explain: `$${n} \\div ${d}$에서 나머지가 생기면 0을 내려 쓰며 계속 나눠요. ${josa(`$${n} \\div ${d} = ${num(ans)}$`, "이에요/예요")}. $${num(ans)} \\times ${d} = ${n}$ 식으로 확인할 수 있어요.`,
        });
      },
    },
    {
      id: "wrong-multiply",
      title: "잘못 곱한 수 바로잡기",
      level: 3,
      make: (r) => {
        const d = r.int(2, 9);
        const k = r.int(3, 39);
        need(k % 10 !== 0);
        const x = num((k * d) / 10);
        const W = num((k * d * d) / 10);
        return numeric({
          prompt: `어떤 수를 ${josa(d, "으로/로")} 나누어야 할 것을 잘못하여 ${josa(d, "을/를")} 곱했더니 ${josa(W, "이/가")} 되었어요. 바르게 계산한 몫을 소수로 구하세요.`,
          answer: k / 10,
          hints: [`먼저 어떤 수를 구해요. 어떤 수에 ${josa(d, "을/를")} 곱해서 ${josa(W, "이/가")} 되었어요.`, `구한 어떤 수를 ${josa(d, "으로/로")} 나눠요.`],
          explain: `어떤 수는 ${josa(`$${W} \\div ${d} = ${x}$`, "이에요/예요")}. 바르게 계산하면 ${josa(`$${x} \\div ${d} = ${num(k / 10)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "box-of-cans",
      title: "상자 무게를 빼고 나누기",
      level: 3,
      make: (r) => {
        const n = r.int(3, 9);
        const q = r.int(3, 19) * 5;
        const b = r.int(3, 15);
        need(q % 10 !== 0 || r.bool(0.5));
        const total = num((n * q + b * 10) / 100);
        const inside = num((n * q) / 100);
        return numeric({
          prompt: `무게가 같은 통조림 ${n}개를 상자에 담아 무게를 재었더니 ${total} kg이었어요. 빈 상자의 무게가 ${num(b / 10)} kg일 때, 통조림 한 개의 무게는 몇 kg인지 소수로 답하세요.`,
          answer: q / 100,
          unit: "kg",
          hints: ["먼저 통조림만의 무게를 구해요. 전체 무게에서 빈 상자의 무게를 빼요.", `통조림만의 무게를 ${josa(n, "으로/로")} 나눠요.`],
          explain: `통조림 ${n}개의 무게는 $${total} - ${num(b / 10)} = ${inside}$(kg)이에요. $${inside} \\div ${n} = ${num(q / 100)}$이니 한 개는 ${num(q / 100)} kg이에요.`,
        });
      },
    },
  ],
};
export default set;
