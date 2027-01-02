import type { PracticeSet } from "@/content/types";
import { choice, comma, josa, josaOnly, need, numeric, sum } from "@/lib/practice";

const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
const comb = (n: number, r: number): number => fact(n) / (fact(r) * fact(n - r));
const perm = (n: number, r: number): number => fact(n) / fact(n - r);
/** 같은 것이 있는 순열의 수: 개수 목록 → n! / (a! b! …) */
const multi = (counts: number[]) => fact(sum(counts)) / counts.reduce((p, c) => p * fact(c), 1);
/** n! / (a! b! …) 식. 1!은 쓰지 않는다 */
function multiTex(counts: number[]): string {
  const den = counts.filter((c) => c > 1).map((c) => `${c}!`);
  return den.length ? `\\dfrac{${sum(counts)}!}{${den.join("\\,")}}` : `${sum(counts)}!`;
}
/** 같은 것이 있는 것들을 늘어놓는 서로 다른 줄을 실제로 모두 만든다(검산용) */
function arrangements<T extends string | number>(items: T[]): T[][] {
  if (items.length === 0) return [[]];
  const out: T[][] = [];
  const used = new Set<T>();
  items.forEach((x, i) => {
    if (used.has(x)) return;
    used.add(x);
    for (const rest of arrangements([...items.slice(0, i), ...items.slice(i + 1)])) out.push([x, ...rest]);
  });
  return out;
}
/** 공식으로 구한 값이 실제로 센 값과 다르면 틀을 잘못 쓴 것이다 */
function same(formula: number, counted: number): number {
  if (formula !== counted) throw new Error(`공식 ${formula} ≠ 실제로 센 값 ${counted}`);
  return formula;
}
/** 0부터 k까지의 숫자로(중복 허락) 만든 r자리 자연수 가운데 조건에 맞는 것을 실제로 센다 */
function countNumbers(k: number, r: number, ok: (n: number) => boolean): number {
  let count = 0;
  for (let n = 10 ** (r - 1); n < 10 ** r; n++) {
    if (String(n).split("").every((d) => Number(d) <= k) && ok(n)) count++;
  }
  return count;
}
const digitList = (k: number) => Array.from({ length: k + 1 }, (_, i) => i).join(", ");
const PLACE = ["일", "십", "백", "천"];

const set: PracticeSet = {
  conceptId: "h2-repeated-permutation",
  templates: [
    {
      id: "slots",
      title: "칸마다 가짓수가 그대로",
      level: 1,
      make: (r) => {
        const kind = r.int(0, 4);
        const [n, k, prompt, why] =
          kind === 0
            ? (() => {
                const [nn, kk] = [r.int(3, 9), r.int(2, 4)];
                return [nn, kk, `칸마다 1부터 ${nn}까지의 숫자가 적힌 다이얼이 ${kk}칸 있는 자물쇠가 있어요. 만들 수 있는 번호는 모두 몇 가지일까요?`, `칸 ${kk}개마다 ${nn}가지`] as const;
              })()
            : kind === 1
              ? (() => {
                  const kk = r.int(3, 10);
                  return [2, kk, `동전 한 개를 ${kk}번 던질 때 앞면·뒷면이 나오는 순서는 모두 몇 가지일까요?`, `던질 때마다 앞·뒤 2가지`] as const;
                })()
              : kind === 2
                ? (() => {
                    const kk = r.int(2, 4);
                    return [6, kk, `주사위 한 개를 ${kk}번 던질 때 나오는 눈의 수를 차례로 적는 방법은 모두 몇 가지일까요?`, `던질 때마다 6가지`] as const;
                  })()
                : kind === 3
                  ? (() => {
                      const kk = r.int(4, 10);
                      return [2, kk, `○ 또는 ×로 답하는 문제가 ${kk}개 있어요. 답을 적어 내는 방법은 모두 몇 가지일까요?`, `문제마다 ○, ×의 2가지`] as const;
                    })()
                  : (() => {
                      const [nn, kk] = [r.int(3, 5), r.int(3, 5)];
                      return [nn, kk, `한 줄로 놓인 깃발 ${kk}개에 ${nn}가지 색 중 하나씩을 칠해요. 같은 색을 여러 번 써도 될 때, 칠하는 방법은 모두 몇 가지일까요?`, `깃발마다 ${nn}가지`] as const;
                    })();
        const ans = n ** k;
        return numeric({
          prompt,
          answer: ans,
          unit: "가지",
          hints: ["앞에서 쓴 것을 다시 쓸 수 있으니 칸마다 가짓수가 줄지 않아요.", "칸마다의 가짓수를 모두 곱해요."],
          explain: `${why}이니 $\\,_{${n}}\\Pi_{${k}} = ${k <= 5 ? `${Array(k).fill(n).join(" \\times ")} = ` : ""}${n}^{${k}} = ${comma(ans)}$(가지)예요.`,
        });
      },
    },
    {
      id: "which-is-the-slot",
      title: "무엇이 칸일까",
      level: 1,
      make: (r) => {
        const n = r.int(2, 6);
        const k = r.int(2, 5);
        need(n !== k && n ** k <= 5000);
        const kind = r.int(0, 2);
        const [prompt, slot, pick] =
          kind === 0
            ? [`학생 ${k}명이 각자 동아리 ${n}개 중 하나에 들어가요. 들어가는 방법은 모두 몇 가지일까요?`, `학생 ${k}명`, `동아리 ${n}개`]
            : kind === 1
              ? [`서로 다른 편지 ${k}통을 우체통 ${n}개 중 하나에 각각 넣어요. 넣는 방법은 모두 몇 가지일까요?`, `편지 ${k}통`, `우체통 ${n}개`]
              : [`여행객 ${k}명이 각자 숙소 ${n}곳 중 하나를 골라 묵어요. 숙소를 정하는 방법은 모두 몇 가지일까요?`, `여행객 ${k}명`, `숙소 ${n}곳`];
        const options: [string, number][] = [
          [`$${n}^{${k}} = ${n ** k}$`, n ** k],
          [`$${k}^{${n}} = ${k ** n}$`, k ** n],
          [`$${n} \\times ${k} = ${n * k}$`, n * k],
          n >= k ? [`$\\,_{${n}}\\mathrm{P}_{${k}} = ${perm(n, k)}$`, perm(n, k)] : [`$\\,_{${k}}\\mathrm{P}_{${n}} = ${perm(k, n)}$`, perm(k, n)],
          [`$${n} + ${k} = ${n + k}$`, n + k],
        ];
        const wrong = options.slice(1).filter(([, v], i, arr) => v !== n ** k && arr.findIndex(([, w]) => w === v) === i);
        return choice(r, {
          prompt,
          correct: options[0][0],
          wrong: wrong.map(([t]) => t),
          hints: ["빠짐없이 하나씩 정해지는 쪽이 '칸'이에요.", `${slot} 한 사람(하나)마다 고를 수 있는 것이 몇 가지인지 생각해요.`],
          explain: `하나씩 꼭 정해야 하는 것은 ${slot}이고, 그때마다 ${pick} 중 하나를 골라요. 칸 ${k}개마다 ${n}가지이니 $${n}^{${k}} = ${n ** k}$(가지)예요. $${k}^{${n}}$으로 거꾸로 쓰지 않게 조심해요.`,
        });
      },
    },
    {
      id: "same-letters",
      title: "같은 것이 있는 순열",
      level: 1,
      make: (r) => {
        const counts = r.pick([
          [2, 1],
          [2, 2],
          [3, 1],
          [3, 2],
          [2, 1, 1],
          [2, 2, 1],
          [3, 1, 1],
          [3, 2, 1],
          [2, 2, 2],
          [4, 2],
          [4, 1, 1],
          [3, 3],
          [3, 2, 2],
          [4, 2, 1],
        ]);
        const names = r.sample(["a", "b", "c", "d"], counts.length).sort();
        const shuffled = r.shuffle(counts);
        const letters = names.flatMap((ch, i) => Array(shuffled[i]).fill(ch) as string[]);
        const ans = same(multi(shuffled), arrangements(letters).length);
        const n = letters.length;
        const repeats = names.filter((_, i) => shuffled[i] > 1).map((ch) => `${ch}가 ${shuffled[names.indexOf(ch)]}개`);
        return numeric({
          prompt: `문자 ${letters.join(", ")}를 모두 한 줄로 늘어놓는 방법은 몇 가지일까요?`,
          answer: ans,
          unit: "가지",
          hints: [`${n}개가 모두 다르다고 보면 $${n}!$가지예요.`, "같은 문자끼리 자리를 바꾸는 것은 새 줄이 아니에요. 겹친 만큼 나눠요."],
          explain: `모두 다르다고 보면 $${n}! = ${fact(n)}$가지예요. 그런데 ${repeats.join(", ")} 있어서 같은 줄이 겹치니 $${multiTex(shuffled)} = ${ans}$(가지)예요.`,
        });
      },
    },
    {
      id: "repeat-or-not",
      title: "다시 쓸 수 있을 때와 없을 때",
      level: 2,
      make: (r) => {
        const n = r.int(3, 6);
        const k = r.int(2, Math.min(4, n));
        const ans = n ** k - perm(n, k);
        const kind = r.bool();
        return numeric({
          prompt: kind
            ? `1부터 ${n}까지의 숫자로 ${["두", "세", "네"][k - 2]} 자리 자연수를 만들어요. 같은 숫자를 여러 번 써도 될 때 만들 수 있는 수는, 같은 숫자를 한 번씩만 쓸 수 있을 때보다 몇 개 더 많을까요?`
            : `1부터 ${n}까지의 숫자로 ${["두", "세", "네"][k - 2]} 자리 자연수를 만들어요. 같은 숫자를 여러 번 써도 될 때, 같은 숫자가 두 번 이상 들어 있는 수는 몇 개일까요?`,
          answer: ans,
          unit: "개",
          hints: [`다시 써도 되면 자리마다 ${n}가지 그대로예요(중복순열).`, "한 번씩만 쓰면 자리를 채울 때마다 가짓수가 하나씩 줄어요(순열)."],
          explain: `다시 써도 되면 $${n}^{${k}} = ${n ** k}$개, 모두 다른 숫자만 쓰면 $\\,_{${n}}\\mathrm{P}_{${k}} = ${Array.from({ length: k }, (_, i) => n - i).join(" \\times ")} = ${perm(n, k)}$개예요. ${kind ? "그 차는" : "같은 숫자가 두 번 이상 들어 있는 수는 전체에서 이것을 뺀"} $${n ** k} - ${perm(n, k)} = ${ans}$(개)예요.`,
        });
      },
    },
    {
      id: "numbers-with-zero",
      title: "0이 있는 숫자로 만드는 수",
      level: 2,
      make: (r) => {
        const k = r.int(2, 6);
        const d = r.int(2, 4);
        const ans = same(k * (k + 1) ** (d - 1), countNumbers(k, d, () => true));
        return numeric({
          prompt: `${digitList(k)} 중에서 같은 숫자를 여러 번 써도 될 때, 만들 수 있는 ${["두", "세", "네"][d - 2]} 자리 자연수는 몇 개일까요?`,
          answer: ans,
          unit: "개",
          hints: ["맨 앞자리에는 0이 올 수 없어요.", `나머지 자리에는 0을 포함해 ${k + 1}가지가 모두 올 수 있어요.`],
          explain: `맨 앞자리는 0을 뺀 ${k}가지, 나머지 ${["한", "두", "세"][d - 2]} 자리는 ${k + 1}가지${d > 2 ? "씩이" : ""}예요. $${[k, ...Array(d - 1).fill(k + 1)].join(" \\times ")} = ${ans}$(개)예요.`,
        });
      },
    },
    {
      id: "grid-paths",
      title: "바둑판 길의 지름길",
      level: 2,
      make: (r) => {
        const a = r.int(2, 6);
        const b = r.int(2, 5);
        const ans = same(multi([a, b]), comb(a + b, a));
        return numeric({
          prompt: `가로로 ${a}칸, 세로로 ${b}칸인 바둑판 모양의 길이 있어요. 왼쪽 아래 모퉁이에서 오른쪽 위 모퉁이까지 가장 짧게 가는 방법은 몇 가지일까요?`,
          answer: ans,
          unit: "가지",
          hints: [`가장 짧은 길은 오른쪽(→)으로 ${a}번, 위(↑)로 ${b}번 가요.`, `→ ${a}개와 ↑ ${b}개를 한 줄로 늘어놓는 방법의 수와 같아요.`],
          explain: `길 하나는 → ${a}개, ↑ ${b}개를 한 줄로 늘어놓은 것과 같아요. 같은 것이 있는 순열이니 $${multiTex([a, b])} = ${ans}$(가지)예요.`,
        });
      },
    },
    {
      id: "enough-length",
      title: "필요한 칸 수 거꾸로 찾기",
      level: 2,
      make: (r) => {
        const n = r.pick([2, 2, 3, 4]);
        const k = n === 2 ? r.int(4, 9) : n === 3 ? r.int(3, 6) : r.int(2, 5);
        const N = r.int(n ** (k - 1) + 1, n ** k);
        const what = n === 2 ? "짧은 신호(·)와 긴 신호(−) 두 가지" : n === 3 ? "빨강, 노랑, 초록 세 가지 색 전구" : "♠, ♥, ◆, ♣ 네 가지 무늬";
        return numeric({
          prompt: `${what}를 한 줄로 늘어놓아 암호를 만들어요(같은 것을 여러 번 써도 돼요). 길이가 같은 암호로 서로 다른 것 ${comma(N)}가지를 나타내려면, 암호의 길이는 적어도 몇 칸이어야 할까요?`,
          answer: k,
          unit: "칸",
          hints: [`길이가 $r$칸이면 만들 수 있는 암호는 $${n}^r$가지예요.`, `$${n}^r$의 값이 ${comma(N)} 이상이 되는 가장 짧은 길이를 찾아요.`],
          explain: `길이가 $r$칸인 암호는 $\\,_{${n}}\\Pi_{r} = ${n}^r$가지예요. ${josa(`$${n}^{${k - 1}} = ${n ** (k - 1)}$`, "은/는")} ${comma(N)}보다 작고 ${josa(`$${n}^{${k}} = ${n ** k}$`, "은/는")} ${comma(N)} 이상이니, 적어도 ${k}칸이어야 해요.`,
        });
      },
    },
    {
      id: "numbers-with-condition",
      title: "조건이 붙은 수 만들기",
      level: 3,
      make: (r) => {
        const k = r.int(3, 6);
        const d = r.pick([3, 4]);
        const cond = r.pick(["짝수", "홀수", "5의 배수"] as const);
        const last = Array.from({ length: k + 1 }, (_, i) => i).filter((x) => (cond === "짝수" ? x % 2 === 0 : cond === "홀수" ? x % 2 === 1 : x % 5 === 0));
        const ok = (x: number) => (cond === "짝수" ? x % 2 === 0 : cond === "홀수" ? x % 2 === 1 : x % 5 === 0);
        const ans = same(k * (k + 1) ** (d - 2) * last.length, countNumbers(k, d, ok));
        const mid = d - 2;
        return numeric({
          prompt: `${digitList(k)} 중에서 같은 숫자를 여러 번 써도 될 때, 만들 수 있는 ${d === 3 ? "세" : "네"} 자리 자연수 중 ${cond}는 몇 개일까요?`,
          answer: ans,
          unit: "개",
          hints: ["조건이 붙은 자리부터 가짓수를 세요. 맨 앞자리에는 0이 올 수 없어요.", `${cond}가 되려면 일의 자리에 ${last.join(", ")}만 올 수 있어요.`],
          explain: `${PLACE[d - 1]}의 자리는 0을 뺀 ${k}가지, ${mid === 1 ? "십의 자리는" : "백의 자리와 십의 자리는"} ${k + 1}가지${mid === 1 ? "" : "씩"}, 일의 자리는 ${last.join(", ")}의 ${last.length}가지예요. $${[k, ...Array(mid).fill(k + 1), last.length].join(" \\times ")} = ${ans}$(개)예요.`,
        });
      },
    },
    {
      id: "cards-with-condition",
      title: "같은 카드가 섞인 수 만들기",
      level: 3,
      make: (r) => {
        const counts = r.pick([
          [2, 3, 1],
          [2, 2, 1],
          [1, 2, 2],
          [3, 2, 1],
          [2, 2, 2],
          [1, 3, 1],
          [2, 1, 2],
          [1, 2, 3],
          [3, 1, 2],
          [2, 1, 3],
          [1, 1, 3],
          [3, 1, 1],
          [1, 3, 2],
        ]);
        const cards = [1, 2, 3].flatMap((dgt, i) => Array(counts[i]).fill(dgt) as number[]);
        const odd = r.bool();
        const lastDigits = odd ? [1, 3] : [2];
        const n = cards.length;
        const cases = lastDigits.map((dgt) => {
          const rest = counts.map((c, i) => (i === dgt - 1 ? c - 1 : c));
          return { dgt, rest, count: multi(rest), left: [1, 2, 3].flatMap((x, i) => Array(rest[i]).fill(x) as number[]) };
        });
        const ans = same(sum(cases.map((c) => c.count)), arrangements(cards).filter((a) => (a[n - 1] % 2 === 1) === odd).length);
        const word = n === 5 ? "다섯" : "여섯";
        return numeric({
          prompt: `숫자 카드 ${cards.join(", ")}${josaOnly(cards[n - 1], "을/를")} 모두 한 번씩 써서 ${word} 자리 수를 만들어요. 만들 수 있는 ${odd ? "홀수" : "짝수"}는 몇 개일까요?`,
          answer: ans,
          unit: "개",
          hints: [`${odd ? "홀수" : "짝수"}가 되려면 일의 자리에 ${lastDigits.join(" 또는 ")}${josaOnly(lastDigits[lastDigits.length - 1], "이/가")} 와야 해요.`, "일의 자리를 정한 다음, 남은 카드를 늘어놓는 방법(같은 것이 있는 순열)을 세요."],
          explain:
            cases.map((c) => `일의 자리가 ${c.dgt}이면 남은 카드 ${c.left.join(", ")}${josaOnly(c.left[c.left.length - 1], "을/를")} 늘어놓아 $${multiTex(c.rest.filter((x) => x > 0))} = ${c.count}$개`).join(", ") +
            (cases.length > 1 ? `예요. 합의 법칙으로 $${cases.map((c) => c.count).join(" + ")} = ${ans}$(개)예요.` : "예요."),
        });
      },
    },
    {
      id: "grid-through-point",
      title: "한 지점을 거쳐 가는 지름길",
      level: 3,
      make: (r) => {
        const a = r.int(3, 6);
        const b = r.int(2, 5);
        const p = r.int(1, a - 1);
        const q = r.int(1, b - 1);
        const [first, second] = [comb(p + q, p), comb(a - p + b - q, a - p)];
        // 검산: 칸마다 길의 수를 더해 가며 센다
        const ways = (w: number, h: number) => {
          const g = Array.from({ length: h + 1 }, () => Array(w + 1).fill(1) as number[]);
          for (let y = 1; y <= h; y++) for (let x = 1; x <= w; x++) g[y][x] = g[y - 1][x] + g[y][x - 1];
          return g[h][w];
        };
        const ans = same(first * second, ways(p, q) * ways(a - p, b - q));
        return numeric({
          prompt: `가로로 ${a}칸, 세로로 ${b}칸인 바둑판 모양의 길이 있어요. 왼쪽 아래 모퉁이 A에서 오른쪽으로 ${p}칸, 위로 ${q}칸 간 곳에 지점 P가 있어요. A에서 P를 거쳐 오른쪽 위 모퉁이 B까지 가장 짧게 가는 방법은 몇 가지일까요?`,
          answer: ans,
          unit: "가지",
          hints: ["A에서 P까지 가는 방법과 P에서 B까지 가는 방법을 따로 세요.", "두 방법의 수를 곱해요(곱의 법칙)."],
          explain: `A에서 P까지는 → ${p}개, ↑ ${q}개를 늘어놓아 $${multiTex([p, q])} = ${first}$가지, P에서 B까지는 → ${a - p}개, ↑ ${b - q}개를 늘어놓아 $${multiTex([a - p, b - q])} = ${second}$가지예요. 곱의 법칙으로 $${first} \\times ${second} = ${ans}$(가지)예요.`,
        });
      },
    },
  ],
};
export default set;
