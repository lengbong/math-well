import type { PracticeSet } from "@/content/types";
import { choice, gcd, josa, need, num, numeric, pickOne, type Rng } from "@/lib/practice";

/** a ÷ b의 몫이 나누어떨어지지 않고 끝없이 이어지는가 */
function endless(a: number, b: number): boolean {
  let m = b / gcd(a, b);
  while (m % 2 === 0) m /= 2;
  while (m % 5 === 0) m /= 5;
  return m !== 1;
}
/** a ÷ b의 몫을 반올림하여 소수 p째 자리까지(정수 계산이라 오차가 없다) */
const roundDiv = (a: number, b: number, p: number) => Math.floor((2 * a * 10 ** p + b) / (2 * b)) / 10 ** p;
/** a ÷ b의 몫의 소수점 아래 숫자 n개 */
function decimals(a: number, b: number, n: number): number[] {
  const out: number[] = [];
  let rem = a % b;
  for (let i = 0; i < n; i++) {
    rem *= 10;
    out.push(Math.floor(rem / b));
    rem %= b;
  }
  return out;
}
/** 몫을 소수 n째 자리까지 쓰고 뒤를 ⋯로 이은 글(KaTeX) */
const dots = (a: number, b: number, n: number) => `${Math.floor(a / b)}.${decimals(a, b, n).join("")}\\cdots`;
/** 끝없이 이어지는 나눗셈 하나 */
function endlessPair(r: Rng, hi: number): [number, number] {
  const b = r.pick([3, 6, 7, 9, 11, 12, 13]);
  const a = r.int(1, hi);
  need(a % b !== 0 && endless(a, b) && a !== b);
  return [a, b];
}
const PLACE = ["", "첫째", "둘째", "셋째", "넷째"];
const PACK = [
  { thing: "쌀", obj: "쌀을", unit: "kg", left: "kg이", each: "한 봉지에", box: "봉지", act: "담" },
  { thing: "밀가루", obj: "밀가루를", unit: "kg", left: "kg이", each: "한 봉지에", box: "봉지", act: "담" },
  { thing: "주스", obj: "주스를", unit: "L", left: "L가", each: "한 통에", box: "통", act: "담" },
  { thing: "식혜", obj: "식혜를", unit: "L", left: "L가", each: "한 병에", box: "병", act: "담" },
  { thing: "끈", obj: "끈을", unit: "m", left: "m가", each: "한 도막에", box: "도막", act: "자르" },
];
/** "쌀 15.7 kg을 한 봉지에 3 kg씩 담으려고 해요." */
const packLine = (p: (typeof PACK)[number], T: string, d: number) =>
  p.act === "담" ? `${p.thing} ${T} ${p.unit}${p.unit === "kg" ? "을" : "를"} ${p.each} ${d} ${p.unit}씩 담으려고 해요.` : `${p.thing} ${T} m를 ${d} m씩 자르려고 해요.`;

const set: PracticeSet = {
  conceptId: "e6-quotient-rounding",
  templates: [
    {
      id: "round-first",
      title: "소수 첫째 자리까지 반올림",
      level: 1,
      make: (r) => {
        const [a, b] = endlessPair(r, 50);
        const ans = roundDiv(a, b, 1);
        const d2 = decimals(a, b, 2)[1];
        need(!Number.isInteger(ans));
        return numeric({
          prompt: `$${a} \\div ${b}$의 몫을 반올림하여 소수 첫째 자리까지 나타내세요.`,
          answer: ans,
          hints: ["몫을 소수 둘째 자리까지 구해요.", "소수 둘째 자리 숫자가 5, 6, 7, 8, 9이면 올리고, 0, 1, 2, 3, 4이면 버려요."],
          explain: `$${a} \\div ${b} = ${dots(a, b, 3)}$이에요. 소수 둘째 자리 숫자가 ${d2}${d2 >= 5 ? "이니 올려서" : "이니 버려서"} ${josa(num(ans), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "round-second",
      title: "소수 둘째 자리까지 반올림",
      level: 1,
      make: (r) => {
        const b = r.pick([3, 6, 7, 9]);
        const a = r.int(1, 12);
        need(a % b !== 0 && endless(a, b));
        const ans = roundDiv(a, b, 2);
        const d3 = decimals(a, b, 3)[2];
        need(!Number.isInteger(ans * 10));
        const [line, unit] = r.pick([
          [`물 ${a} L를 컵 ${b}개에 똑같이 나누어 부으려고 해요. 한 컵에 몇 L씩 부으면 될까요?`, "L"],
          [`리본 ${a} m를 ${b}명이 똑같이 나누어 가지려고 해요. 한 사람이 몇 m씩 가질까요?`, "m"],
          [`찰흙 ${a} kg을 ${b}모둠이 똑같이 나누어 쓰려고 해요. 한 모둠이 몇 kg씩 쓸까요?`, "kg"],
          [`주스 ${a} L를 병 ${b}개에 똑같이 나누어 담으려고 해요. 한 병에 몇 L씩 담으면 될까요?`, "L"],
        ]);
        return numeric({
          prompt: `${line} 몫을 반올림하여 소수 둘째 자리까지 나타내세요.`,
          answer: ans,
          unit,
          hints: [`$${a} \\div ${b}$의 몫을 소수 셋째 자리까지 구해요.`, "소수 셋째 자리 숫자를 보고 올릴지 버릴지 정해요."],
          explain: `$${a} \\div ${b} = ${dots(a, b, 4)}$이에요. 소수 셋째 자리 숫자가 ${d3}${d3 >= 5 ? "이니 올려서" : "이니 버려서"} ${num(ans)} ${unit}예요.`.replace(/(kg)예요\.$/, "$1이에요."),
        });
      },
    },
    {
      id: "needed-place",
      title: "어느 자리까지 구해야 할까?",
      level: 1,
      make: (r) => {
        const [a, b] = endlessPair(r, 40);
        const p = r.int(1, 3);
        const ds = decimals(a, b, p + 1);
        return pickOne({
          prompt: `$${a} \\div ${b}$의 몫을 반올림하여 소수 ${PLACE[p]} 자리까지 나타내려고 해요. 몫을 적어도 어느 자리까지 구해야 할까요?`,
          choices: [1, 2, 3, 4].map((k) => `소수 ${PLACE[k]} 자리`),
          correct: `소수 ${PLACE[p + 1]} 자리`,
          hints: ["반올림할 때는 어느 자리 숫자를 보고 올릴지 버릴지 정하나요?"],
          explain: `반올림하려면 구하려는 자리보다 한 자리 아래 숫자를 알아야 해요. $${a} \\div ${b} = ${dots(a, b, p + 1)}$에서 소수 ${PLACE[p + 1]} 자리 숫자 ${josa(ds[p], "을/를")} 보고 올릴지 버릴지 정하니, 소수 ${PLACE[p + 1]} 자리까지 구해야 해요.`,
        });
      },
    },
    {
      id: "leftover",
      title: "나누어 담고 남는 양",
      level: 2,
      make: (r) => {
        const p = r.pick(PACK);
        const d = r.int(2, 8);
        const n = r.int(3, 9);
        const rem = r.int(1, d * 10 - 1);
        need(rem % 10 !== 0);
        const T = num(d * n + rem / 10);
        return numeric({
          prompt: `${packLine(p, T, d)} ${p.act === "담" ? `${p.box}에 담고 남는 ${p.thing}의 양은` : "자르고 남는 끈의 길이는"} 몇 ${p.unit}인지 소수로 답하세요.`,
          answer: rem / 10,
          unit: p.unit,
          hints: [`${d} ${p.unit}씩 몇 ${p.box}까지 만들 수 있는지 먼저 구해요. ${p.box} 수는 자연수예요.`, `전체에서 그만큼을 빼요. 남는 양은 ${d} ${p.unit}보다 작아야 해요.`],
          explain: `${d} ${p.unit}씩 ${n}${p.box}이면 $${d} \\times ${n} = ${d * n}$(${p.unit})이에요. 남는 양은 $${T} - ${d * n} = ${num(rem / 10)}$(${p.unit})이에요. $${d} \\times ${n} + ${num(rem / 10)} = ${T}$ 식으로 확인할 수 있어요.`,
        });
      },
    },
    {
      id: "nth-digit",
      title: "되풀이되는 몫의 숫자",
      level: 2,
      make: (r) => {
        const b = r.pick([3, 9, 11, 11, 33, 33, 37, 27]);
        const a = r.int(1, 40);
        need(a % b !== 0 && a < b * 3);
        // 되풀이 마디의 길이
        let period = 0;
        let rem = a % b;
        do {
          rem = (rem * 10) % b;
          period++;
        } while (rem !== a % b);
        const block = decimals(a, b, period);
        const n = r.int(period === 1 ? 6 : 7, 30);
        const ans = decimals(a, b, n)[n - 1];
        const k = n % period;
        return numeric({
          prompt: `$${a} \\div ${b} = ${dots(a, b, Math.max(4, period * 2))}$처럼 몫이 끝없이 이어져요. 이 몫의 소수점 아래 ${n}번째 자리 숫자는 무엇일까요?`,
          answer: ans,
          hints: ["소수점 아래에서 어떤 숫자들이 되풀이되는지 찾아봐요.", period === 1 ? "같은 숫자 하나만 되풀이돼요." : `숫자 ${period}개가 한 묶음으로 되풀이돼요. ${josa(n, "을/를")} ${josa(period, "으로/로")} 나눈 나머지를 봐요.`],
          explain:
            period === 1
              ? `나머지가 늘 같아서 소수점 아래에 숫자 ${block[0]}만 되풀이돼요. 그래서 ${n}번째 자리 숫자도 ${josa(ans, "이에요/예요")}.`
              : `소수점 아래에서 숫자 ${block.join(", ")}${period === 2 ? " 두" : " 세"} 개가 이 순서로 되풀이돼요. $${n} \\div ${period}$의 나머지가 ${k}이니 ${n}번째 자리 숫자는 묶음의 ${k === 0 ? "마지막" : `${k}번째`} 숫자인 ${josa(ans, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "original-amount",
      title: "처음 양 구하기",
      level: 2,
      make: (r) => {
        const p = r.pick(PACK);
        const d = r.int(2, 8);
        const n = r.int(3, 12);
        const rem = r.int(1, d * 10 - 1);
        need(rem % 10 !== 0);
        const R = num(rem / 10);
        const T = d * n + rem / 10;
        const did = p.act === "담" ? `${p.obj} ${p.each} ${d} ${p.unit}씩 담았더니 ${n}${p.box}${p.box === "통" || p.box === "병" ? "이" : "가"} 되고` : `끈을 ${d} m씩 잘랐더니 ${n}도막이 되고`;
        return numeric({
          prompt: `${did} ${R} ${p.left} 남았어요. 처음에 있던 ${p.thing}${p.thing === "끈" ? "의 길이는" : "의 양은"} 몇 ${p.unit}인지 소수로 답하세요.`,
          answer: T,
          unit: p.unit,
          hints: ["(나누는 수) × (몫) + (남는 양) = (나누어지는 수)예요.", `${d} ${p.unit}씩 ${n}${p.box}의 양을 구한 다음 남은 양을 더해요.`],
          explain: `${d} ${p.unit}씩 ${n}${p.box}의 양은 $${d} \\times ${n} = ${d * n}$(${p.unit})이에요. 남은 ${R} ${p.unit}까지 더하면 $${d * n} + ${R} = ${num(T)}$(${p.unit})이에요.`,
        });
      },
    },
    {
      id: "full-or-needed",
      title: "가득 채운 수와 필요한 수",
      level: 2,
      make: (r) => {
        const d = r.int(2, 8);
        const n = r.int(3, 9);
        const rem = r.int(1, d * 10 - 1);
        need(rem % 10 !== 0);
        const T = num(d * n + rem / 10);
        const all = r.bool();
        const [thing, box] = r.pick([
          ["주스", "통"],
          ["간장", "병"],
          ["식혜", "병"],
          ["물", "통"],
          ["매실청", "병"],
        ]);
        const R = num(rem / 10);
        return numeric({
          prompt: all
            ? `${thing} ${T} L를 ${d} L들이 ${box}에 나누어 담으려고 해요. ${thing}${thing === "주스" || thing === "식혜" ? "를" : "을"} 남김없이 모두 담으려면 ${box}이 적어도 몇 개 필요할까요?`
            : `${thing} ${T} L를 ${d} L들이 ${box}에 가득가득 나누어 담으려고 해요. 가득 채울 수 있는 ${box}은 몇 개일까요?`,
          answer: all ? n + 1 : n,
          unit: "개",
          hints: [`${d} L씩 담으면 몇 개를 가득 채우고 얼마가 남는지 구해요.`, all ? `남은 양도 담아야 하니 ${box}이 하나 더 있어야 해요.` : "남은 양으로는 하나를 가득 채울 수 없어요."],
          explain: `$${d} \\times ${n} = ${d * n}$이니 ${n}개를 가득 채우면 $${T} - ${d * n} = ${R}$(L)가 남아요. ${all ? `남은 ${R} L도 담아야 하니 ${box}이 ${n + 1}개 필요해요.` : `남은 ${R} L로는 하나를 가득 채울 수 없으니 가득 채운 ${box}은 ${n}개예요.`}`,
        });
      },
    },
    {
      id: "two-rounding-diff",
      title: "두 어림값의 차",
      level: 3,
      make: (r) => {
        const [a, b] = endlessPair(r, 40);
        const r1 = roundDiv(a, b, 1);
        const r2 = roundDiv(a, b, 2);
        const diff = Math.round(Math.abs(r1 - r2) * 100) / 100;
        need(diff > 0);
        const [hi, lo] = r1 > r2 ? [r1, r2] : [r2, r1];
        return numeric({
          prompt: `$${a} \\div ${b}$의 몫을 반올림하여 소수 첫째 자리까지 나타낸 수와, 반올림하여 소수 둘째 자리까지 나타낸 수의 차를 소수로 구하세요.`,
          answer: diff,
          hints: ["몫을 소수 셋째 자리까지 구해 두면 두 수를 모두 구할 수 있어요.", "두 수 가운데 큰 수에서 작은 수를 빼요."],
          explain: `$${a} \\div ${b} = ${dots(a, b, 3)}$이에요. 소수 첫째 자리까지 나타내면 ${num(r1)}, 소수 둘째 자리까지 나타내면 ${josa(num(r2), "이에요/예요")}. 두 수의 차는 ${josa(`$${num(hi)} - ${num(lo)} = ${num(diff)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "rounded-vs-actual",
      title: "반올림한 수와 실제 몫",
      level: 3,
      make: (r) => {
        const [a, b] = endlessPair(r, 50);
        const r1 = roundDiv(a, b, 1);
        const cut = Math.floor((a * 10) / b) / 10;
        const up = r1 > cut;
        const other = up ? cut : Math.round(cut * 10 + 1) / 10;
        const d2 = decimals(a, b, 2)[1];
        return choice(r, {
          prompt: `$${a} \\div ${b}$의 몫을 반올림하여 소수 첫째 자리까지 나타낸 수는 얼마이고, 그 수는 실제 몫보다 클까요, 작을까요?`,
          correct: `${num(r1)}, 실제 몫보다 ${up ? "커요" : "작아요"}`,
          wrong: [`${num(r1)}, 실제 몫보다 ${up ? "작아요" : "커요"}`, `${num(other)}, 실제 몫보다 커요`, `${num(other)}, 실제 몫보다 작아요`],
          hints: ["몫을 소수 둘째 자리까지 구해서 반올림해요.", "올렸으면 실제 몫보다 커지고, 버렸으면 실제 몫보다 작아져요."],
          explain: `$${a} \\div ${b} = ${dots(a, b, 3)}$이에요. 소수 둘째 자리 숫자가 ${d2}${d2 >= 5 ? `이니 올려서 ${josa(num(r1), "이에요/예요")}. 올렸으니 실제 몫보다 커요.` : `이니 버려서 ${josa(num(r1), "이에요/예요")}. 뒤를 버렸으니 실제 몫보다 작아요.`}`,
        });
      },
    },
  ],
};
export default set;
