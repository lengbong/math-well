import type { PracticeSet } from "@/content/types";
import { choice, divisors, gcd, josa, josaOnly, lcm, need, numeric, type Rng } from "@/lib/practice";

const NAMES = ["하린", "준우", "서아", "도윤", "지유", "민재", "나은", "시후"];
/** 곱해서 n이 되는 두 수의 짝을 수식으로: 1 × 12 = 2 × 6 = 3 × 4 */
const pairsTex = (n: number) =>
  divisors(n)
    .filter((d) => d * d <= n)
    .map((d) => `${d} \\times ${n / d}`)
    .join(" = ");
const listOf = (xs: number[]) => xs.join(", ");
/** 최대공약수가 g인 서로 다른 두 수(작은 수 먼저) */
function pairWithGcd(r: Rng, gLo: number, gHi: number, max: number): [number, number, number] {
  const g = r.int(gLo, gHi);
  const m = r.int(2, 7);
  const n = r.int(m + 1, 9);
  need(gcd(m, n) === 1 && g * n <= max);
  return [g * m, g * n, g];
}

const set: PracticeSet = {
  conceptId: "e6-divisors-multiples",
  templates: [
    {
      id: "count-divisors",
      title: "약수의 개수",
      level: 1,
      make: (r) => {
        const n = r.int(12, 64);
        const ds = divisors(n);
        need(ds.length >= 4);
        return numeric({
          prompt: `${n}의 약수는 모두 몇 개일까요?`,
          answer: ds.length,
          unit: "개",
          hints: [`곱해서 ${josa(n, "이/가")} 되는 두 수의 짝을 1부터 차례로 찾아요.`, "1과 자기 자신도 약수예요."],
          explain: `$${n} = ${pairsTex(n)}$이에요. 약수는 ${listOf(ds)}${josaOnly(n, "으로/로")} 모두 ${ds.length}개예요.`,
        });
      },
    },
    {
      id: "not-a-divisor",
      title: "약수가 아닌 수 찾기",
      level: 1,
      make: (r) => {
        const n = r.pick([18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 54, 56, 60, 63, 72]);
        const ds = divisors(n).filter((d) => d > 1 && d < n);
        const non = r.pick([3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 16].filter((d) => n % d !== 0 && d < n));
        const wrong = r.sample(ds, 3);
        return choice(r, {
          prompt: `${n}의 약수가 **아닌** 것은 무엇일까요?`,
          correct: non,
          wrong,
          hints: [`${josa(n, "을/를")} 각 수로 나누어 보세요.`, "나머지가 생기는 수가 약수가 아닌 수예요."],
          explain: `$${n} \\div ${non} = ${Math.floor(n / non)} \\cdots ${n % non}$${josaOnly(n % non, "으로/로")} 나머지가 생겨서 ${josa(non, "은/는")} ${n}의 약수가 아니에요. ${wrong
            .slice()
            .sort((a, b) => a - b)
            .map((d) => `$${n} \\div ${d} = ${n / d}$`)
            .join(", ")}처럼 나머지 수로는 나누어떨어져요.`,
        });
      },
    },
    {
      id: "nearest-multiple",
      title: "가장 가까운 배수",
      level: 1,
      make: (r) => {
        const k = r.int(6, 13);
        const target = r.pick([50, 60, 70, 80, 90, 100, 110, 120, 150]);
        const lo = Math.floor(target / k) * k;
        const hi = lo + k;
        need(target % k !== 0 && target - lo !== hi - target);
        const ans = target - lo < hi - target ? lo : hi;
        return numeric({
          prompt: `${k}의 배수 가운데 ${target}에 가장 가까운 수는 무엇일까요?`,
          answer: ans,
          hints: [`${josa(k, "을/를")} 몇 배 하면 ${target}쯤이 되는지 찾아요.`, `${target}보다 작은 배수와 큰 배수를 하나씩 구해 어느 쪽이 더 가까운지 견줘요.`],
          explain: `$${k} \\times ${lo / k} = ${lo}$, $${k} \\times ${hi / k} = ${hi}$${josaOnly(hi, "이에요/예요")}. ${target}${josaOnly(target, "과/와")}의 차이는 ${target - lo}${josaOnly(target - lo, "과/와")} ${hi - target}이니 ${josa(ans, "이/가")} 가장 가까워요.`,
        });
      },
    },
    {
      id: "gcd",
      title: "최대공약수 구하기",
      level: 2,
      make: (r) => {
        const [a, b, g] = pairWithGcd(r, 2, 12, 96);
        const common = divisors(g);
        return numeric({
          prompt: `${a}${josaOnly(a, "과/와")} ${b}의 최대공약수는 얼마일까요?`,
          answer: g,
          hints: ["두 수의 약수를 각각 찾아 공통인 것을 골라요.", "공약수 가운데 가장 큰 수가 최대공약수예요."],
          explain: `${a}의 약수는 ${listOf(divisors(a))}이고, ${b}의 약수는 ${listOf(divisors(b))}${josaOnly(b, "이에요/예요")}. 공약수는 ${listOf(common)}이고 그중 가장 큰 ${josa(g, "이/가")} 최대공약수예요.`,
        });
      },
    },
    {
      id: "lcm",
      title: "최소공배수 구하기",
      level: 2,
      make: (r) => {
        const a = r.int(4, 15);
        const b = r.int(a + 1, 18);
        const l = lcm(a, b);
        need(b % a !== 0 && l <= 90);
        const big = Array.from({ length: l / b }, (_, i) => b * (i + 1));
        return numeric({
          prompt: `${a}${josaOnly(a, "과/와")} ${b}의 최소공배수는 얼마일까요?`,
          answer: l,
          hints: [`큰 수 ${b}의 배수를 차례로 써 보세요.`, `그 가운데 ${a}의 배수가 처음 나오는 수를 찾아요.`],
          explain: `${b}의 배수 ${listOf(big)} 가운데 ${a}의 배수가 처음 나오는 것은 ${josa(l, "이에요/예요")}($${a} \\times ${l / a} = ${l}$). 그래서 최소공배수는 ${josa(l, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "count-common-divisors",
      title: "공약수의 개수",
      level: 2,
      make: (r) => {
        const [a, b, g] = pairWithGcd(r, 4, 24, 120);
        const common = divisors(g);
        need(common.length >= 3);
        return numeric({
          prompt: `${a}${josaOnly(a, "과/와")} ${b}의 공약수는 모두 몇 개일까요?`,
          answer: common.length,
          unit: "개",
          hints: ["두 수의 최대공약수부터 구해요.", "두 수의 공약수는 최대공약수의 약수와 같아요."],
          explain: `${a}${josaOnly(a, "과/와")} ${b}의 최대공약수는 ${josa(g, "이에요/예요")}. 공약수는 ${g}의 약수와 같으니 ${listOf(common)}${josaOnly(g, "으로/로")} 모두 ${common.length}개예요.`,
        });
      },
    },
    {
      id: "count-common-multiples",
      title: "공배수의 개수",
      level: 2,
      make: (r) => {
        const a = r.int(3, 10);
        const b = r.int(a + 1, 12);
        const l = lcm(a, b);
        const top = r.pick([100, 150, 200]);
        const cnt = Math.floor(top / l);
        need(b % a !== 0 && cnt >= 2 && cnt <= 8 && top % l !== 0);
        const ms = Array.from({ length: cnt }, (_, i) => l * (i + 1));
        return numeric({
          prompt: `1부터 ${top}까지의 수 가운데 ${a}${josaOnly(a, "과/와")} ${b}의 공배수는 모두 몇 개일까요?`,
          answer: cnt,
          unit: "개",
          hints: ["두 수의 최소공배수부터 구해요.", "공배수는 최소공배수의 배수예요."],
          explain: `${a}${josaOnly(a, "과/와")} ${b}의 최소공배수는 ${josa(l, "이에요/예요")}. 공배수는 ${l}의 배수이니 ${top}까지에는 ${listOf(ms)}${josaOnly(ms[ms.length - 1], "으로/로")} 모두 ${cnt}개예요.`,
        });
      },
    },
    {
      id: "share-most-people",
      title: "최대한 많은 사람에게 나누기",
      level: 3,
      make: (r) => {
        const [a, b, g] = pairWithGcd(r, 4, 16, 96);
        const t = r.pick([
          { x: "연필", xu: "자루", y: "지우개", yu: "개" },
          { x: "사탕", xu: "개", y: "초콜릿", yu: "개" },
          { x: "공책", xu: "권", y: "볼펜", yu: "자루" },
          { x: "귤", xu: "개", y: "딸기", yu: "개" },
        ]);
        const swap = r.bool();
        const [p, q] = swap ? [b, a] : [a, b];
        return numeric({
          prompt: `${t.x} ${p}${josa(t.xu, "과/와")} ${t.y} ${q}${t.yu}를 남김없이 똑같이 나누어 주려고 해요. 최대 몇 명에게 나누어 줄 수 있을까요?`,
          answer: g,
          unit: "명",
          hints: [`사람 수는 ${p}도 ${q}도 나누어떨어지게 해야 해요.`, "그런 수 가운데 가장 큰 수, 곧 최대공약수를 구해요."],
          explain: `사람 수는 ${p}${josaOnly(p, "과/와")} ${q}의 공약수여야 하고, 가장 큰 공약수는 ${josa(g, "이에요/예요")}. ${g}명에게 ${t.x} ${p / g}${t.xu}, ${t.y} ${q / g}${t.yu}씩 줄 수 있어요.`,
        });
      },
    },
    {
      id: "meet-again",
      title: "다시 함께 만나는 때",
      level: 3,
      make: (r) => {
        const a = r.int(4, 15);
        const b = r.int(a + 1, 20);
        const l = lcm(a, b);
        need(b % a !== 0 && l <= 90 && l !== a * b);
        const t = r.pick([
          { what: `${a}분마다 오는 버스와 ${b}분마다 오는 버스가 지금 함께 떠났어요`, ask: "두 버스는 몇 분 뒤에 처음으로 다시 함께 떠날까요?", unit: "분", end: "분 뒤에 다시 함께 떠나요" },
          { what: `${a}초마다 깜빡이는 전구와 ${b}초마다 깜빡이는 전구가 지금 함께 깜빡였어요`, ask: "두 전구는 몇 초 뒤에 처음으로 다시 함께 깜빡일까요?", unit: "초", end: "초 뒤에 다시 함께 깜빡여요" },
          { what: `${josa(r.pick(NAMES), "은/는")} ${a}일마다, ${josa(r.pick(["동생", "언니", "형", "친구"]), "은/는")} ${b}일마다 도서관에 가요. 오늘 둘이 함께 도서관에 갔어요`, ask: "두 사람은 며칠 뒤에 처음으로 다시 함께 도서관에 갈까요?", unit: "일", end: "일 뒤에 다시 함께 가요" },
        ]);
        return numeric({
          prompt: `${t.what}. ${t.ask}`,
          answer: l,
          unit: t.unit,
          hints: [`함께 만나는 때는 ${a}의 배수이면서 ${b}의 배수예요.`, "그런 수 가운데 가장 작은 수, 곧 최소공배수를 구해요."],
          explain: `함께 만나는 때는 ${a}${josaOnly(a, "과/와")} ${b}의 공배수예요. 최소공배수는 ${l}이니($${a} \\times ${l / a} = ${l}$, $${b} \\times ${l / b} = ${l}$) ${l}${t.end}.`,
        });
      },
    },
    {
      id: "biggest-square",
      title: "가장 큰 정사각형으로 자르기",
      level: 3,
      make: (r) => {
        const [a, b, g] = pairWithGcd(r, 3, 15, 90);
        const count = (a / g) * (b / g);
        need(g >= 3);
        return numeric({
          prompt: `가로 ${b} cm, 세로 ${a} cm인 직사각형 종이를 남김없이 똑같은 정사각형으로 자르려고 해요. 가장 큰 정사각형으로 자르면 정사각형은 모두 몇 장 나올까요?`,
          answer: count,
          unit: "장",
          hints: [`정사각형의 한 변은 ${b}도 ${a}도 나누어떨어지게 해야 해요.`, "가장 큰 정사각형의 한 변은 두 수의 최대공약수예요. 가로와 세로에 몇 장씩 놓이는지 세어요."],
          explain: `${b}${josaOnly(b, "과/와")} ${a}의 최대공약수는 ${g}이니 한 변이 ${g} cm인 정사각형으로 잘라요. 가로로 $${b} \\div ${g} = ${b / g}$(장), 세로로 $${a} \\div ${g} = ${a / g}$(줄)이니 $${b / g} \\times ${a / g} = ${count}$(장)이에요.`,
        });
      },
    },
  ],
};
export default set;
