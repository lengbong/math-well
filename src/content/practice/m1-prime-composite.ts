import type { PracticeSet } from "@/content/types";
import { divisors, isPrime, josa, need, numeric, pickOne, range } from "@/lib/practice";

/** 1이 아닌 가장 작은 약수 */
const smallFactor = (n: number) => {
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return i;
  return n;
};
/** 합성수를 두 수의 곱으로: "$21 = 3 \times 7$" */
const split = (n: number) => `$${n} = ${smallFactor(n)} \\times ${n / smallFactor(n)}$`;
const primesBetween = (a: number, b: number) => range(a + 1, b - 1).filter(isPrime);

/** 글로 된 문항: 옳은 설명인지 가리기 */
const STATEMENTS: { s: string; ok: boolean; why: string }[] = [
  { s: "모든 소수는 홀수예요.", ok: false, why: "2는 약수가 1과 2뿐인 소수인데 짝수예요. 그래서 옳지 않아요." },
  { s: "가장 작은 소수는 2예요.", ok: true, why: "1은 소수가 아니고, 2는 약수가 1과 2뿐이라 소수예요. 그래서 가장 작은 소수는 2가 맞아요." },
  { s: "1은 소수도 아니고 합성수도 아니에요.", ok: true, why: "1의 약수는 1 하나뿐이에요. 약수가 2개도 아니고 3개 이상도 아니라서 어느 쪽도 아니에요." },
  { s: "합성수의 약수는 3개 이상이에요.", ok: true, why: "합성수는 1과 자기 자신 말고도 약수가 더 있어요. 그래서 약수가 3개 이상이에요." },
  { s: "두 소수를 더하면 항상 짝수가 돼요.", ok: false, why: "$2 + 3 = 5$처럼 2를 더하면 홀수가 될 수 있어요. 그래서 옳지 않아요." },
  { s: "서로 다른 두 소수를 곱한 수는 항상 합성수예요.", ok: true, why: "두 소수를 곱한 수는 1과 자기 자신 말고도 그 두 소수를 약수로 가져요. 약수가 4개라서 합성수예요." },
  { s: "홀수는 모두 소수예요.", ok: false, why: "$9 = 3 \\times 3$, $15 = 3 \\times 5$처럼 홀수인 합성수가 있어요. 그래서 옳지 않아요." },
  { s: "짝수인 소수는 2 하나뿐이에요.", ok: true, why: "2가 아닌 짝수는 1과 자기 자신 말고도 2를 약수로 가져서 합성수예요." },
  { s: "소수의 약수는 언제나 2개예요.", ok: true, why: "소수는 약수가 1과 자기 자신뿐인 수예요. 그래서 약수는 꼭 2개예요." },
  { s: "자연수는 소수와 합성수, 두 무리로만 나뉘어요.", ok: false, why: "1은 소수도 합성수도 아니에요. 자연수는 1, 소수, 합성수 세 무리로 나뉘어요." },
  { s: "10보다 작은 소수는 모두 4개예요.", ok: true, why: "10보다 작은 소수는 2, 3, 5, 7로 4개예요. 9는 $3 \\times 3$이라 합성수예요." },
  { s: "합성수는 모두 짝수예요.", ok: false, why: "$9 = 3 \\times 3$, $15 = 3 \\times 5$는 홀수인 합성수예요. 그래서 옳지 않아요." },
  { s: "두 합성수를 더하면 항상 합성수가 돼요.", ok: false, why: "$4 + 9 = 13$처럼 합성수끼리 더해 소수가 될 수 있어요. 그래서 옳지 않아요." },
  { s: "일의 자리 숫자가 3인 자연수는 모두 소수예요.", ok: false, why: "$33 = 3 \\times 11$, $63 = 7 \\times 9$는 일의 자리가 3이지만 합성수예요." },
];

const set: PracticeSet = {
  conceptId: "m1-prime-composite",
  templates: [
    {
      id: "pick-prime",
      title: "소수 고르기",
      level: 1,
      make: (r) => {
        const lo = r.pick([10, 20, 30, 40, 50, 60, 70, 80]);
        const pool = range(lo + 1, lo + 29).filter((n) => n % 2 !== 0 && n % 5 !== 0);
        const p = r.pick(pool.filter(isPrime));
        const comps = r.sample(pool.filter((n) => !isPrime(n)), 3);
        const all = [p, ...comps].sort((a, b) => a - b);
        return pickOne({
          prompt: `${all.join(", ")} 가운데 소수는 어느 것일까요?`,
          choices: all.map(String),
          correct: String(p),
          hints: ["2, 3, 5, 7로 차례로 나누어 보세요.", "하나라도 나누어떨어지면 소수가 아니에요."],
          explain: `${comps.sort((a, b) => a - b).map(split).join(", ")}처럼 나머지 세 수는 더 작은 수의 곱으로 쪼개져서 합성수예요. ${josa(p, "은/는")} 2, 3, 5, 7 어느 것으로도 나누어떨어지지 않으니 소수예요.`,
        });
      },
    },
    {
      id: "count-primes",
      title: "범위 안의 소수 세기",
      level: 1,
      make: (r) => {
        const a = r.int(1, 75);
        const b = a + r.int(9, 22);
        const ps = primesBetween(a, b);
        need(ps.length >= 2);
        return numeric({
          prompt: `${a}보다 크고 ${b}보다 작은 소수는 모두 몇 개일까요?`,
          answer: ps.length,
          unit: "개",
          hints: ["2가 아닌 짝수와 5가 아닌 5의 배수는 먼저 빼요.", "남은 수를 3과 7로 나누어 보세요."],
          explain: `${a}보다 크고 ${b}보다 작은 수 가운데 약수가 1과 자기 자신뿐인 수를 찾아요. ${josa(ps.join(", "), "으로/로")} ${ps.length}개예요.`,
        });
      },
    },
    {
      id: "classify",
      title: "소수일까, 합성수일까",
      level: 1,
      make: (r) => {
        const n = r.pick([1, 2, 23, 27, 29, 31, 33, 37, 39, 41, 43, 47, 49, 51, 53, 57, 59, 61, 63, 67, 69, 71, 73, 77, 79, 81, 83, 87, 89, 91, 93, 97, 99, 101, 103, 107, 111, 113, 117, 119]);
        const kind = n === 1 ? "소수도 합성수도 아니에요" : isPrime(n) ? "소수" : "합성수";
        const explain =
          n === 1
            ? "1의 약수는 1 하나뿐이에요. 약수가 2개가 아니니 소수가 아니고, 3개 이상도 아니니 합성수도 아니에요."
            : n === 2
              ? "2의 약수는 1과 2뿐이에요. 짝수이지만 약수가 2개뿐이라 소수예요."
              : isPrime(n)
                ? `${josa(n, "은/는")} 2, 3, 5, 7 어느 것으로도 나누어떨어지지 않아요. $11 \\times 11 = 121$은 ${n}보다 크니 더 나누어 볼 필요가 없어요. 그래서 소수예요.`
                : `${josa(split(n), "이라/라")} 1과 자기 자신 말고도 약수가 있어요. 그래서 합성수예요.`;
        return pickOne({
          prompt: `${josa(n, "은/는")} 소수일까요, 합성수일까요?`,
          choices: ["소수", "합성수", "소수도 합성수도 아니에요"],
          correct: kind,
          hints: ["약수가 1과 자기 자신뿐인지 알아봐요.", "2, 3, 5, 7로 차례로 나누어 보세요."],
          explain,
        });
      },
    },
    {
      id: "tile-shapes",
      title: "타일로 만드는 직사각형",
      level: 2,
      make: (r) => {
        const n = r.int(8, 80);
        const ds = divisors(n);
        need(ds.length >= 4);
        const pairs = ds.filter((d) => d * d <= n).map((d) => `$${d} \\times ${n / d}$`);
        return numeric({
          prompt: `정사각형 타일 ${n}장을 남김없이 써서 직사각형 모양으로 놓으려고 해요. 만들 수 있는 모양은 모두 몇 가지일까요? (정사각형도 세고, 돌려서 같아지는 모양은 한 가지로 봐요.)`,
          answer: pairs.length,
          unit: "가지",
          hints: [`줄 수와 한 줄의 칸 수는 모두 ${n}의 약수예요.`, `곱해서 ${josa(n, "이/가")} 되는 두 수의 짝을 모두 찾아요.`],
          explain: `곱해서 ${josa(n, "이/가")} 되는 두 수의 짝은 ${pairs.join(", ")}의 ${pairs.length}개예요. 짝 하나가 모양 하나이니 모두 ${pairs.length}가지예요.`,
        });
      },
    },
    {
      id: "true-false",
      title: "옳은 설명 가려내기",
      level: 2,
      make: (r) => {
        const q = r.pick(STATEMENTS);
        return pickOne({
          prompt: `다음 설명은 옳을까요?\n\n“${q.s}”`,
          choices: ["옳아요", "옳지 않아요"],
          correct: q.ok ? "옳아요" : "옳지 않아요",
          hints: ["2, 9, 1 같은 수를 넣어 보며 맞지 않는 예가 있는지 찾아보세요."],
          explain: q.why,
        });
      },
    },
    {
      id: "how-far-to-check",
      title: "어디까지 나누어 볼까",
      level: 2,
      make: (r) => {
        const n = r.pick(range(29, 199).filter(isPrime));
        const ps = [3, 5, 7, 11, 13];
        const last = ps.filter((p) => p * p <= n).pop()!;
        const next = [5, 7, 11, 13, 17][ps.indexOf(last)];
        return pickOne({
          prompt: `${josa(n, "이/가")} 소수인지 알아보려고 2, 3, 5, …처럼 작은 소수부터 차례로 나누어 보고 있어요. 적어도 어느 소수까지 나누어 보아야 소수라고 말할 수 있을까요?`,
          choices: ps.map((p) => `${p}까지`),
          correct: `${last}까지`,
          hints: ["나누는 수를 두 번 곱한 값을 살펴봐요.", `두 번 곱한 값이 ${n}보다 커지면 더 나누어 볼 필요가 없어요.`],
          explain: `${josa(`$${last} \\times ${last} = ${last * last}$`, "은/는")} ${n}보다 작고, ${josa(`$${next} \\times ${next} = ${next * next}$`, "은/는")} ${n}보다 커요. 합성수라면 두 번 곱해 ${n} 이하인 약수가 꼭 있으니 ${last}까지만 나누어 보면 돼요.`,
        });
      },
    },
    {
      id: "smallest-plus-largest",
      title: "가장 작은 소수와 가장 큰 소수",
      level: 3,
      make: (r) => {
        const a = r.int(8, 75);
        const b = a + r.int(12, 24);
        const ps = primesBetween(a, b);
        need(ps.length >= 3);
        const [s, l] = [ps[0], ps[ps.length - 1]];
        return numeric({
          prompt: `${a}보다 크고 ${b}보다 작은 소수 가운데 가장 작은 수와 가장 큰 수를 더하면 얼마일까요?`,
          answer: s + l,
          hints: [`${a}보다 큰 수부터 차례로 소수인지 알아봐요.`, `가장 큰 소수는 ${b}보다 작은 수부터 거꾸로 찾아요.`],
          explain: `${a}보다 크고 ${b}보다 작은 소수는 ${josa(ps.join(", "), "이에요/예요")}. 가장 작은 수 ${josa(s, "과/와")} 가장 큰 수 ${josa(l, "을/를")} 더하면 ${josa(`$${s} + ${l} = ${s + l}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "two-primes-odd-sum",
      title: "합이 홀수인 두 소수",
      level: 3,
      make: (r) => {
        const q = r.pick(range(5, 99).filter(isPrime));
        const n = q + 2;
        return numeric({
          prompt: `어떤 두 소수를 더했더니 ${josa(n, "이/가")} 되었어요. 두 소수 가운데 큰 수는 무엇일까요?`,
          answer: q,
          hints: ["홀수끼리 더하면 짝수가 돼요. 합이 홀수이려면 한 수는 짝수여야 해요.", "짝수인 소수는 하나뿐이에요."],
          explain: `합 ${josa(n, "이/가")} 홀수이니 두 소수 가운데 하나는 짝수예요. 짝수인 소수는 2뿐이라 다른 하나는 ${josa(`$${n} - 2 = ${q}$`, "이에요/예요")}. ${josa(q, "은/는")} 소수가 맞아요.`,
        });
      },
    },
    {
      id: "three-divisors",
      title: "약수가 3개인 수",
      level: 3,
      make: (r) => {
        const n = r.int(10, 200);
        const sq = [2, 3, 5, 7, 11, 13].map((p) => p * p).filter((x) => x <= n);
        need(![4, 9, 25, 49, 121, 169].includes(n));
        return numeric({
          prompt: `${n} 이하의 자연수 가운데 약수가 정확히 3개인 수는 모두 몇 개일까요?`,
          answer: sq.length,
          unit: "개",
          hints: ["약수는 보통 둘씩 짝을 지어요. 약수가 홀수 개이려면 같은 수를 두 번 곱한 수여야 해요.", "4의 약수는 1, 2, 4예요. 이런 수를 더 찾아보세요."],
          explain: `약수가 3개인 수는 4(약수 1, 2, 4)나 9(약수 1, 3, 9)처럼 소수를 두 번 곱한 수예요. 소수가 아닌 수를 두 번 곱하면 16(약수 1, 2, 4, 8, 16)처럼 약수가 더 생겨요. ${n} 이하에서 소수를 두 번 곱한 수는 ${josa(sq.join(", "), "으로/로")} ${sq.length}개예요.`,
        });
      },
    },
  ],
};
export default set;
