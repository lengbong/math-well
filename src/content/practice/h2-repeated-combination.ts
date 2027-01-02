import type { PracticeSet } from "@/content/types";
import { choice, josa, need, numeric } from "@/lib/practice";

const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
const comb = (n: number, r: number): number => (r < 0 || r > n ? 0 : fact(n) / (fact(r) * fact(n - r)));
/** 합이 total이고 i번째 수가 mins[i] 이상인 정수의 순서쌍을 실제로 센다(검산용) */
function countSolutions(mins: number[], total: number): number {
  if (mins.length === 1) return total >= mins[0] ? 1 : 0;
  let count = 0;
  for (let x = mins[0]; x <= total; x++) count += countSolutions(mins.slice(1), total - x);
  return count;
}
/** 중복조합의 수. 공식 값을 실제로 센 값과 맞춰 본다 */
function H(n: number, r: number): number {
  const formula = comb(n + r - 1, r);
  const counted = countSolutions(Array(n).fill(0) as number[], r);
  if (formula !== counted) throw new Error(`nHr 공식 ${formula} ≠ 실제로 센 값 ${counted}`);
  return formula;
}
const hTex = (n: number | string, r: number | string) => `\\,_{${n}}\\mathrm{H}_{${r}}`;
const cTex = (n: number | string, r: number | string) => `\\,_{${n}}\\mathrm{C}_{${r}}`;
/** nHr = n+r−1 C r = 값 */
const hChain = (n: number, r: number) => `${hTex(n, r)} = ${cTex(n + r - 1, r)} = ${H(n, r)}`;
const VARS = ["x", "y", "z", "w"];
const NAMES3 = ["지우", "민호", "소라"];

const set: PracticeSet = {
  conceptId: "h2-repeated-combination",
  templates: [
    {
      id: "value",
      title: "nHr의 값 구하기",
      level: 1,
      make: (r) => {
        const n = r.int(2, 5);
        const k = r.int(2, 6);
        return numeric({
          prompt: `$${hTex(n, k)}$의 값을 구하세요.`,
          answer: H(n, k),
          hints: [`$${hTex("n", "r")} = ${cTex("n+r-1", "r")}$로 바꿔 계산해요.`, `${josa(`$${cTex(n + k - 1, k)}$`, "을/를")} 계산해요.`],
          explain: `${josa(`$${hChain(n, k)}$`, "이에요/예요")}. 사탕 ${k}개와 칸막이 ${n - 1}개가 놓일 자리 ${n + k - 1}개 중 사탕 자리 ${k}개를 고르는 수예요.`,
        });
      },
    },
    {
      id: "as-combination",
      title: "중복조합을 조합으로 바꾸기",
      level: 1,
      make: (r) => {
        const n = r.int(2, 6);
        const k = r.int(2, 7);
        need(n !== k);
        const ans = H(n, k);
        const options: [string, number][] = [
          [cTex(n + k, k), comb(n + k, k)],
          [cTex(n + k - 1, n), comb(n + k - 1, n)],
          n >= k ? [cTex(n, k), comb(n, k)] : [cTex(k, n), comb(k, n)],
          [cTex(n + k - 1, k - 1), comb(n + k - 1, k - 1)],
          [cTex(n + k, n - 1), comb(n + k, n - 1)],
        ];
        const wrong = options.filter(([, v]) => v !== ans).map(([t]) => `$${t}$`);
        return choice(r, {
          prompt: `${josa(`$${hTex(n, k)}$`, "과/와")} 값이 같은 것은?`,
          correct: `$${cTex(n + k - 1, k)}$`,
          wrong,
          hints: [`고르는 것 ${k}개와 칸막이 ${n - 1}개를 한 줄로 늘어놓는다고 생각해요.`, "자리 수는 (고르는 개수) + (칸막이 수)예요."],
          explain: `${n}종류에서 ${k}개를 고르는 것은 ● ${k}개와 칸막이 ${n - 1}개를 한 줄로 늘어놓는 것과 같아요. 자리 ${n + k - 1}개 중 ● 자리 ${k}개를 고르면 되니 ${josa(`$${hTex(n, k)} = ${cTex(n + k - 1, k)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "choose-or-share",
      title: "여러 번 골라도 될 때 고르는 방법",
      level: 1,
      make: (r) => {
        const n = r.int(2, 5);
        const k = r.int(2, 6);
        const kind = r.int(0, 3);
        const fruits = ["사과", "배", "귤", "감", "자두"].slice(0, n).join(", ");
        const colors = ["빨강", "파랑", "노랑", "초록", "보라"].slice(0, n).join(", ");
        const prompt =
          kind === 0
            ? `${fruits} 중에서 중복을 허락하여 과일 ${k}개를 고르는 방법은 몇 가지일까요?`
            : kind === 1
              ? `똑같은 사탕 ${k}개를 ${n}명에게 나누어 주는 방법은 몇 가지일까요? (한 개도 못 받는 사람이 있어도 돼요.)`
              : kind === 2
                ? `똑같은 공 ${k}개를 서로 다른 상자 ${n}개에 넣는 방법은 몇 가지일까요? (빈 상자가 있어도 돼요.)`
                : `${colors} 구슬이 아주 많이 있어요. 이 중에서 구슬 ${k}개를 고르는 방법(같은 색을 여러 개 골라도 돼요)은 몇 가지일까요?`;
        return numeric({
          prompt,
          answer: H(n, k),
          unit: "가지",
          hints: [kind === 1 || kind === 2 ? `똑같은 것을 나누는 방법은 '${kind === 1 ? "사람" : "상자"}마다 몇 개'인지로 정해져요.` : "종류마다 몇 개를 고르는지만 정하면 돼요.", `종류(받는 쪽)의 수가 $n = ${n}$, 고르는(나누는) 개수가 $r = ${k}$인 중복조합이에요.`],
          explain: `종류(받는 쪽)의 수가 ${n}, 고르는(나누는) 개수가 ${k}인 중복조합이에요. $${hChain(n, k)}$(가지)예요.`,
        });
      },
    },
    {
      id: "read-bars",
      title: "사탕과 칸막이 줄 읽기",
      level: 2,
      make: (r) => {
        const k = r.int(4, 8);
        const a = r.int(0, k);
        const b = r.int(0, k - a);
        const c = k - a - b;
        need(!(a === b && b === c) && [a, b, c].filter((x) => x === 0).length <= 1);
        const line = `${"●".repeat(a)}|${"●".repeat(b)}|${"●".repeat(c)}`;
        const t = (x: number, y: number, z: number) => `$(${x}, ${y}, ${z})$`;
        return choice(r, {
          prompt: `사탕(●) ${k}개와 칸막이(|) 2개를 **${line}** 순서로 늘어놓았어요. 이 줄에서 (${NAMES3.join(", ")})가 받는 사탕의 개수를 차례로 쓴 것은?`,
          correct: t(a, b, c),
          wrong: [t(c, b, a), t(b, a, c), t(a, c, b), t(b, c, a), t(a + 1, b, c - 1 >= 0 ? c - 1 : c + 1), t(a, b + 1, c + 1)],
          hints: ["첫째 칸막이 왼쪽이 첫 사람, 두 칸막이 사이가 둘째 사람, 둘째 칸막이 오른쪽이 셋째 사람의 몫이에요.", "칸막이 사이에 사탕이 없으면 그 사람은 0개를 받은 거예요."],
          explain: `첫째 칸막이 왼쪽에 ${a}개(${NAMES3[0]}), 두 칸막이 사이에 ${b}개(${NAMES3[1]}), 둘째 칸막이 오른쪽에 ${c}개(${NAMES3[2]})가 있어요. 그래서 $(${a}, ${b}, ${c})$처럼 나눈 것이에요.`,
        });
      },
    },
    {
      id: "at-least-one",
      title: "적어도 하나씩 받아야 할 때",
      level: 2,
      make: (r) => {
        const n = r.int(2, 4);
        const k = n + r.int(1, 6);
        const rest = k - n;
        const kind = r.int(0, 2);
        const flowers = ["장미", "튤립", "백합", "국화"].slice(0, n).join(", ");
        const prompt =
          kind === 0
            ? `똑같은 사탕 ${k}개를 ${n}명에게 적어도 1개씩 나누어 주는 방법은 몇 가지일까요?`
            : kind === 1
              ? `똑같은 연필 ${k}자루를 서로 다른 필통 ${n}개에 넣어요. 빈 필통이 없도록 넣는 방법은 몇 가지일까요?`
              : `${flowers} ${n}종류로 꽃 ${k}송이짜리 꽃다발을 만들어요. 종류마다 적어도 한 송이는 넣는다면 꽃다발은 몇 가지일까요?`;
        const ans = H(n, rest);
        if (ans !== countSolutions(Array(n).fill(1) as number[], k)) throw new Error("적어도 하나씩: 검산 실패");
        return numeric({
          prompt,
          answer: ans,
          unit: "가지",
          hints: ["먼저 하나씩 나누어 주고 시작해요.", `남은 ${rest}개는 아무에게나 줘도 조건을 지켜요. 이것을 중복조합으로 나눠요.`],
          explain: `먼저 1개씩 주면 $${k} - ${n} = ${rest}$(개)가 남아요. 남은 ${rest}개를 ${n}곳에 자유롭게 나누면 되니 $${hChain(n, rest)}$(가지)예요.`,
        });
      },
    },
    {
      id: "integer-solutions",
      title: "방정식의 정수해의 개수",
      level: 2,
      make: (r) => {
        const n = r.pick([3, 3, 4]);
        const natural = r.bool();
        const k = natural ? n + r.int(1, 5) : r.int(3, 8);
        const vars = VARS.slice(0, n);
        const eq = `${vars.join(" + ")} = ${k}`;
        const ans = natural ? H(n, k - n) : H(n, k);
        if (ans !== countSolutions(Array(n).fill(natural ? 1 : 0) as number[], k)) throw new Error("정수해: 검산 실패");
        return numeric({
          prompt: `${josa(`방정식 $${eq}$`, "을/를")} 만족하는 ${natural ? "자연수" : "음이 아닌 정수"} $${vars.join(", ")}$의 순서쌍 $(${vars.join(", ")})$는 몇 개일까요?`,
          answer: ans,
          unit: "개",
          hints: natural
            ? ["자연수는 1 이상이에요. 문자마다 1씩 먼저 주고 시작해요.", `남은 ${josa(k - n, "을/를")} 문자 ${n}개에 나누는 방법을 세요.`]
            : [`${k}개의 사탕을 ${n}명에게 나누는 방법의 수와 같아요.`, `문자의 수가 $n = ${n}$, 나누는 수가 $r = ${k}$인 중복조합이에요.`],
          explain: natural
            ? `모두 1 이상이니 1씩 먼저 주면 ${josa(`$${k} - ${n} = ${k - n}$`, "이/가")} 남아요. 이것을 문자 ${n}개에 나누면 되니 $${hChain(n, k - n)}$(개)예요.`
            : `${josa(k, "을/를")} 문자 ${n}개에 나누는 방법의 수와 같아요. $${hChain(n, k)}$(개)예요.`,
        });
      },
    },
    {
      id: "same-or-different",
      title: "똑같은 것과 서로 다른 것",
      level: 2,
      make: (r) => {
        const n = r.int(2, 5);
        const k = r.int(2, 5);
        need(n ** k <= 1100);
        const same = H(n, k);
        const diff = n ** k;
        const pair = (x: number, y: number) => `(가) ${x}가지, (나) ${y}가지`;
        return choice(r, {
          prompt: `상자 ${n}개에 공 ${k}개를 넣어요(빈 상자가 있어도 돼요). (가) 공이 모두 똑같을 때와 (나) 공이 모두 서로 다를 때, 넣는 방법의 수를 차례로 구한 것은? (상자는 서로 달라요.)`,
          correct: pair(same, diff),
          wrong: [pair(diff, same), pair(same, k ** n), pair(comb(n + k, k), diff), pair(H(k, n), diff), pair(same, n * k), pair(diff, diff)],
          hints: ["공이 똑같으면 '상자마다 몇 개'만 따져요(중복조합).", "공이 서로 다르면 공마다 들어갈 상자를 정해요(중복순열)."],
          explain: `(가) 똑같은 공은 상자마다 들어가는 개수만 정하면 되니 $${hChain(n, k)}$(가지)예요. (나) 서로 다른 공은 공 ${k}개가 각각 상자 ${n}개 중 하나를 고르니 $${n}^{${k}} = ${diff}$(가지)예요.`,
        });
      },
    },
    {
      id: "expansion-terms",
      title: "전개식의 서로 다른 항의 개수",
      level: 2,
      make: (r) => {
        const n = r.pick([3, 3, 4]);
        const k = n === 3 ? r.int(2, 9) : r.int(2, 6);
        const letters = ["a", "b", "c", "d"].slice(0, n);
        const exps = ["p", "q", "s", "t"].slice(0, n);
        return numeric({
          prompt: `$(${letters.join(" + ")})^{${k}}$을 전개하여 정리했을 때 서로 다른 항은 몇 개일까요?`,
          answer: H(n, k),
          unit: "개",
          hints: [`항은 $${letters.map((l, i) => `${l}^{${exps[i]}}`).join("")}$ 꼴이고 지수의 합이 ${josa(k, "이에요/예요")}.`, `지수 ${josa(k, "을/를")} 문자 ${n}개에 나누는 방법의 수를 세요.`],
          explain: `항은 $${letters.map((l, i) => `${l}^{${exps[i]}}`).join("")}$ ($${exps.join(" + ")} = ${k}$) 꼴이에요. $${exps.join(" + ")} = ${k}$의 음이 아닌 정수해의 개수와 같으니 $${hChain(n, k)}$(개)예요.`,
        });
      },
    },
    {
      id: "lower-bounds",
      title: "조건이 붙은 정수해",
      level: 3,
      make: (r) => {
        const n = r.pick([3, 4, 4]);
        const vars = VARS.slice(0, n);
        const a = r.int(1, 3);
        const b = r.bool() ? r.int(1, 3) : 0;
        const k = a + b + r.int(2, 6);
        const mins = [a, b, ...(Array(n - 2).fill(0) as number[])];
        const rest = k - a - b;
        const ans = H(n, rest);
        if (ans !== countSolutions(mins, k)) throw new Error("조건이 붙은 정수해: 검산 실패");
        const cond = b > 0 ? `$x \\ge ${a}$, $y \\ge ${b}$인` : `$x \\ge ${a}$인`;
        const sub = b > 0 ? `$x$에 ${a}, $y$에 ${josa(b, "을/를")} 먼저 주면` : `$x$에 ${josa(a, "을/를")} 먼저 주면`;
        return numeric({
          prompt: `${josa(`방정식 $${vars.join(" + ")} = ${k}$`, "을/를")} 만족하는 음이 아닌 정수 $${vars.join(", ")}$ 중에서 ${cond} 순서쌍 $(${vars.join(", ")})$는 몇 개일까요?`,
          answer: ans,
          unit: "개",
          hints: ["'얼마 이상'이라는 조건이 붙은 문자에는 그만큼을 먼저 줘요.", "남은 수를 모든 문자에 자유롭게 나누는 방법을 세요."],
          explain: `${sub} 남은 수는 ${josa(`$${k} - ${a + b} = ${rest}$`, "이에요/예요")}. 이것을 문자 ${n}개에 자유롭게 나누면 되니 $${hChain(n, rest)}$(개)예요.`,
        });
      },
    },
    {
      id: "two-kinds",
      title: "두 가지를 함께 나누기",
      level: 3,
      make: (r) => {
        const n = r.int(2, 3);
        const a = r.int(2, 5);
        const b = r.int(2, 5);
        need(a !== b);
        const [ha, hb] = [H(n, a), H(n, b)];
        return numeric({
          prompt: `똑같은 사탕 ${a}개와 똑같은 초콜릿 ${b}개를 ${n}명에게 모두 나누어 주는 방법은 몇 가지일까요? (아무것도 못 받는 사람이 있어도 돼요.)`,
          answer: ha * hb,
          unit: "가지",
          hints: ["사탕을 나누는 방법과 초콜릿을 나누는 방법을 따로 세요.", "두 가지는 서로 영향을 주지 않으니 곱해요(곱의 법칙)."],
          explain: `사탕을 나누는 방법은 $${hChain(n, a)}$(가지), 초콜릿을 나누는 방법은 $${hChain(n, b)}$(가지)예요. 곱의 법칙으로 $${ha} \\times ${hb} = ${ha * hb}$(가지)예요.`,
        });
      },
    },
  ],
};
export default set;
