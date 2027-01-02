import type { PracticeSet } from "@/content/types";
import { choice, josa, need, num, numeric, pickOne, sum, type Rng } from "@/lib/practice";

const asc = (xs: number[]) => [...xs].sort((a, b) => a - b);
const tex = (xs: (number | string)[]) => `$${xs.join(", ")}$`;
/** 중앙값 */
function median(xs: number[]): number {
  const s = asc(xs);
  const n = s.length;
  return n % 2 === 1 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}
/** 값마다 나온 횟수 */
function counts(xs: number[]): Map<number, number> {
  const m = new Map<number, number>();
  for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1);
  return m;
}
/** 최빈값 목록(오름차순). 모든 값의 횟수가 같으면 빈 배열 */
function modes(xs: number[]): number[] {
  const m = counts(xs);
  const top = Math.max(...m.values());
  if ([...m.values()].every((c) => c === top)) return [];
  return asc([...m.keys()].filter((k) => m.get(k) === top));
}
const ints = (r: Rng, n: number, lo: number, hi: number) => Array.from({ length: n }, () => r.int(lo, hi));
/** 크기순으로 놓여 있지 않은지 */
const unsorted = (xs: number[]) => xs.some((x, i) => i > 0 && x < xs[i - 1]) && xs.some((x, i) => i > 0 && x > xs[i - 1]);

const SITUATIONS: { s: string; a: "평균" | "중앙값" | "최빈값"; why: string }[] = [
  { s: "운동화 가게에서 다음 달에 가장 많이 준비할 치수를 정하려고 해요. 지난달에 팔린 운동화 치수 자료에서 어떤 대푯값을 보는 것이 가장 알맞을까요?", a: "최빈값", why: "가장 많이 팔린 치수를 알아야 하니 **최빈값**을 봐요. 치수의 평균이나 중앙값은 실제로 잘 팔리는 치수와 다를 수 있어요." },
  { s: "반 티셔츠의 색을 정하려고 반 친구들이 좋아하는 색을 조사했어요. 이 자료의 대푯값으로 알맞은 것은 무엇일까요?", a: "최빈값", why: "색은 수가 아니라서 평균이나 중앙값을 구할 수 없어요. 가장 많은 친구가 고른 색, 곧 **최빈값**을 봐요." },
  { s: "직원 9명의 월급이 8명은 250만 원 안팎이고 사장 1명만 3000만 원이에요. 이 회사 직원의 '보통' 월급을 나타내기에 가장 알맞은 대푯값은 무엇일까요?", a: "중앙값", why: "3000만 원이라는 극단값이 평균을 크게 끌어올려요. 극단값에 흔들리지 않는 **중앙값**이 '보통'에 더 가까워요." },
  { s: "쪽지 시험을 다섯 번 봐서 82점, 85점, 88점, 84점, 86점을 받았어요. 이 학생의 실력을 수 하나로 나타내기에 가장 알맞은 대푯값은 무엇일까요?", a: "평균", why: "점수가 고르게 모여 있고 극단값이 없어요. 이럴 때는 모든 값을 다 쓰는 **평균**이 알맞아요." },
  { s: "모둠 6명이 한 달 동안 읽은 책이 2권, 3권, 3권, 4권, 5권, 25권이에요. '모둠 친구들은 보통 몇 권쯤 읽었나'를 나타내기에 가장 알맞은 대푯값은 무엇일까요?", a: "중앙값", why: "25권이라는 극단값 때문에 평균은 7권이나 돼요. 6명 중 5명이 2~5권을 읽었으니 **중앙값**(3.5권)이 '보통'에 더 가까워요." },
  { s: "급식실에서 학생들이 가장 좋아하는 메뉴를 알아보려고 설문 조사를 했어요. 이 자료의 대푯값으로 알맞은 것은 무엇일까요?", a: "최빈값", why: "메뉴는 수가 아닌 자료예요. 가장 많이 나온 것, 곧 **최빈값**만 구할 수 있어요." },
  { s: "어느 마을 10가구의 재산을 조사했더니 9가구는 비슷한데 한 가구만 수백 배 많았어요. 이 마을의 '보통' 가구의 재산을 나타내기에 가장 알맞은 대푯값은 무엇일까요?", a: "중앙값", why: "한 가구의 재산이 극단값이라 평균은 '보통'보다 훨씬 커져요. 순서만 보는 **중앙값**이 알맞아요." },
  { s: "일주일 동안 낮 최고 기온이 24℃, 25℃, 23℃, 26℃, 25℃, 24℃, 27℃였어요. 이번 주 낮 기온을 수 하나로 나타내기에 가장 알맞은 대푯값은 무엇일까요?", a: "평균", why: "값들이 고르게 모여 있고 극단값이 없으니, 모든 값을 평평하게 고른 **평균**이 알맞아요." },
  { s: "편의점 사장님이 어떤 맛 삼각김밥을 가장 많이 들여놓을지 정하려고 해요. 지난주 판매 기록에서 어떤 대푯값을 보면 될까요?", a: "최빈값", why: "맛은 수가 아니에요. 가장 많이 팔린 맛, 곧 **최빈값**을 보면 돼요." },
  { s: "다섯 명의 100 m 달리기 기록이 15초, 16초, 16초, 17초, 38초예요(한 명은 넘어졌어요). 이 모둠의 '보통' 기록을 나타내기에 가장 알맞은 대푯값은 무엇일까요?", a: "중앙값", why: "넘어진 친구의 38초가 극단값이라 평균(20.4초)은 다섯 명 중 네 명의 기록보다 느려요. **중앙값**(16초)이 '보통'에 더 가까워요." },
  { s: "헌혈의 집에서 어떤 혈액형의 사람이 가장 많이 왔는지 알아보려고 해요. 방문자의 혈액형 자료에서 어떤 대푯값을 보면 될까요?", a: "최빈값", why: "혈액형은 수가 아닌 자료라서 평균과 중앙값은 구할 수 없어요. 가장 많이 나온 **최빈값**을 봐요." },
  { s: "반 친구들의 통학 시간이 대부분 10~20분인데, 멀리서 오는 한 명만 95분이에요. 반 친구들의 '보통' 통학 시간을 나타내기에 가장 알맞은 대푯값은 무엇일까요?", a: "중앙값", why: "95분이라는 극단값이 평균을 끌어올려요. 극단값에 흔들리지 않는 **중앙값**이 알맞아요." },
  { s: "모둠 5명의 키가 152 cm, 155 cm, 157 cm, 158 cm, 153 cm예요. 이 모둠의 키를 수 하나로 나타내기에 가장 알맞은 대푯값은 무엇일까요?", a: "평균", why: "키가 고르게 모여 있고 극단값이 없어요. 이럴 때는 **평균**이 자료 전체를 잘 대표해요." },
  { s: "옷 가게에서 티셔츠를 S, M, L, XL 가운데 어느 크기로 가장 많이 주문할지 정하려고 해요. 지난달 판매 자료에서 어떤 대푯값을 보면 될까요?", a: "최빈값", why: "가장 많이 팔린 크기를 알아야 하니 **최빈값**을 봐요. S, M, L은 수가 아니라 평균도 구할 수 없어요." },
];

const set: PracticeSet = {
  conceptId: "m1-representative-values",
  templates: [
    {
      id: "mean",
      title: "평균 구하기",
      level: 1,
      make: (r) => {
        const n = r.pick([5, 6]);
        const xs = ints(r, n, 2, 20);
        need(sum(xs) % n === 0 && new Set(xs).size >= n - 1);
        return numeric({
          prompt: `자료 ${tex(xs)}의 평균을 구하세요.`,
          answer: sum(xs) / n,
          hints: ["변량을 모두 더해요.", `합계를 변량의 개수 ${josa(n, "으로/로")} 나눠요.`],
          explain: `총합은 $${xs.join(" + ")} = ${sum(xs)}$이고 변량이 ${n}개이니 평균은 ${josa(`$${sum(xs)} \\div ${n} = ${sum(xs) / n}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "median-odd",
      title: "중앙값 구하기(홀수 개)",
      level: 1,
      make: (r) => {
        const n = r.pick([5, 7]);
        const xs = r.sample(Array.from({ length: 30 }, (_, i) => i + 1), n);
        const med = median(xs);
        need(unsorted(xs) && xs[(n - 1) / 2] !== med);
        return numeric({
          prompt: `자료 ${tex(xs)}의 중앙값을 구하세요.`,
          answer: med,
          hints: ["먼저 작은 값부터 크기순으로 늘어놓아요.", `변량이 ${n}개이니 ${(n + 1) / 2}번째 값이 한가운데예요.`],
          explain: `크기순으로 늘어놓으면 ${josa(tex(asc(xs)), "이에요/예요")}. 변량이 ${n}개(홀수)이니 한가운데인 ${(n + 1) / 2}번째 값 ${josa(med, "이/가")} 중앙값이에요. 적힌 순서 그대로 가운데를 고르면 안 돼요.`,
        });
      },
    },
    {
      id: "mode",
      title: "최빈값 구하기",
      level: 1,
      make: (r) => {
        const n = r.int(7, 9);
        const lo = r.int(1, 12);
        const xs = ints(r, n, lo, lo + 6);
        const ms = modes(xs);
        need(ms.length === 1);
        const m = ms[0];
        const c = counts(xs).get(m)!;
        return numeric({
          prompt: `자료 ${tex(xs)}의 최빈값을 구하세요.`,
          answer: m,
          hints: ["값마다 몇 번씩 나왔는지 세어요.", "가장 많이 나온 값이 최빈값이에요."],
          explain: `${josa(m, "이/가")} ${c}번으로 가장 많이 나왔어요. 그래서 최빈값은 ${josa(m, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "median-even",
      title: "중앙값 구하기(짝수 개)",
      level: 2,
      make: (r) => {
        const n = r.pick([6, 8]);
        const xs = r.sample(Array.from({ length: 30 }, (_, i) => i + 1), n);
        const s = asc(xs);
        const [p, q] = [s[n / 2 - 1], s[n / 2]];
        const med = (p + q) / 2;
        need(unsorted(xs) && (xs[n / 2 - 1] + xs[n / 2]) / 2 !== med);
        return numeric({
          prompt: `자료 ${tex(xs)}의 중앙값을 구하세요. (정수가 아니면 소수로 답하세요.)`,
          answer: med,
          hints: ["먼저 작은 값부터 크기순으로 늘어놓아요.", `변량이 ${n}개(짝수)이니 한가운데 있는 두 값의 평균을 구해요.`],
          explain: `크기순으로 늘어놓으면 ${josa(tex(s), "이에요/예요")}. 한가운데 두 값은 ${n / 2}번째 ${josa(p, "과/와")} ${n / 2 + 1}번째 ${q}이니 중앙값은 ${josa(`$\\frac{${p} + ${q}}{2} = ${num(med)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "mode-cases",
      title: "최빈값이 둘이거나 없을 때",
      level: 2,
      make: (r) => {
        const kind = r.pick(["two", "two", "none", "one"] as const);
        const vs = asc(r.sample(Array.from({ length: 12 }, (_, i) => i + 1), 4));
        const [a, b] = asc(r.sample(vs, 2));
        const rest = vs.filter((v) => v !== a && v !== b);
        const rep = (v: number, k: number) => Array.from({ length: k }, () => v);
        let xs: number[];
        let correct: string;
        let wrong: string[];
        let explain: string;
        const none = "최빈값이 없어요";
        if (kind === "two") {
          const k = r.pick([2, 3]);
          xs = asc([...rep(a, k), ...rep(b, k), ...rest]);
          correct = `${josa(a, "과/와")} ${b}`;
          wrong = [`${a}`, `${b}`, none, num((a + b) / 2)];
          explain = `${josa(a, "과/와")} ${josa(b, "이/가")} ${k}번씩으로 가장 많이 나왔어요. 가장 많이 나온 값이 둘이면 최빈값도 두 개라서 ${josa(a, "과/와")} ${josa(b, "이에요/예요")}. 두 값의 평균을 최빈값이라고 하면 안 돼요.`;
        } else if (kind === "none") {
          const k = r.pick([1, 2]);
          const use = k === 1 ? [...vs, vs[3] + r.int(1, 3), vs[3] + r.int(4, 6)] : [a, b, rest[0]];
          xs = asc(use.flatMap((v) => rep(v, k)));
          const s = asc([...new Set(xs)]);
          correct = none;
          wrong = [`${s[0]}`, `${s[s.length - 1]}`, `${s[1]}`, `${josa(s[0], "과/와")} ${s[s.length - 1]}`];
          explain = `모든 값이 ${k}번씩 똑같이 나왔어요. 가장 많이 나온 값을 정할 수 없으니 최빈값은 없어요.`;
        } else {
          xs = asc([...rep(a, 3), ...rep(b, 2), ...rest]);
          correct = `${a}`;
          wrong = [`${b}`, `${josa(Math.min(a, b), "과/와")} ${Math.max(a, b)}`, none, `${rest[0]}`];
          explain = `${josa(a, "은/는")} 3번, ${josa(b, "은/는")} 2번 나왔어요. 가장 많이 나온 값은 ${a} 하나뿐이니 최빈값은 ${josa(a, "이에요/예요")}.`;
        }
        xs = r.bool() ? xs : r.shuffle(xs);
        return choice(r, {
          prompt: `자료 ${tex(xs)}의 최빈값은 무엇일까요?`,
          correct,
          wrong,
          hints: ["값마다 나온 횟수를 세어요.", "가장 많이 나온 값이 둘이면 최빈값도 둘, 모든 값의 횟수가 같으면 최빈값은 없어요."],
          explain,
        });
      },
    },
    {
      id: "added-value",
      title: "변량을 하나 더했을 때",
      level: 2,
      make: (r) => {
        const n = r.int(4, 9);
        const m = r.int(5, 20);
        const m2 = m + r.pick([-2, -1, 1, 2, 3]);
        const x = m2 * (n + 1) - m * n;
        need(x > 0);
        return numeric({
          prompt: `변량 ${n}개의 평균이 ${josa(m, "이었어요/였어요")}. 변량 하나를 더했더니 ${n + 1}개의 평균이 ${josa(m2, "이/가")} 되었어요. 더한 변량은 얼마일까요?`,
          answer: x,
          hints: ["(총합) = (평균) × (변량의 개수)예요.", "나중 총합에서 처음 총합을 빼요."],
          explain: `처음 총합은 $${m} \\times ${n} = ${m * n}$, 나중 총합은 ${josa(`$${m2} \\times ${n + 1} = ${m2 * (n + 1)}$`, "이에요/예요")}. 더한 변량은 ${josa(`$${m2 * (n + 1)} - ${m * n} = ${x}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "median-unknown",
      title: "중앙값으로 변량 구하기",
      level: 2,
      make: (r) => {
        const n = r.pick([6, 8]);
        const s = asc(r.sample(Array.from({ length: 30 }, (_, i) => i + 1), n));
        const pos = r.pick([n / 2 - 1, n / 2]);
        const other = pos === n / 2 - 1 ? n / 2 : n / 2 - 1;
        const x = s[pos];
        const med = (s[n / 2 - 1] + s[n / 2]) / 2;
        const shown = s.map((v, i) => (i === pos ? "x" : v));
        return numeric({
          prompt: `작은 값부터 크기순으로 늘어놓은 자료 ${tex(shown)}의 중앙값이 ${num(med)}일 때, $x$의 값을 구하세요.`,
          answer: x,
          hints: [`변량이 ${n}개(짝수)이니 중앙값은 ${n / 2}번째와 ${n / 2 + 1}번째 값의 평균이에요.`, `한가운데 두 값은 $x$와 ${josa(s[other], "이에요/예요")}. 두 값의 합은 중앙값의 2배예요.`],
          explain: `한가운데 두 값은 $x$와 ${s[other]}이고, 두 값의 평균이 중앙값이에요. $\\frac{x + ${s[other]}}{2} = ${num(med)}$에서 $x + ${s[other]} = ${num(med * 2)}$이니 ${josa(`$x = ${x}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "which-value",
      title: "알맞은 대푯값 고르기",
      level: 2,
      make: (r) => {
        const q = r.pick(SITUATIONS);
        return pickOne({
          prompt: q.s,
          choices: ["평균", "중앙값", "최빈값"],
          correct: q.a,
          hints: ["극단값이 있는지, 수로 된 자료인지부터 살펴봐요.", "고르게 모인 수 자료는 평균, 극단값이 있으면 중앙값, 가장 많은 것이 궁금하거나 수가 아닌 자료는 최빈값이에요."],
          explain: q.why,
        });
      },
    },
    {
      id: "extreme-value",
      title: "극단값이 생기면",
      level: 3,
      make: (r) => {
        const n = r.pick([5, 7]);
        const xs = r.sample(Array.from({ length: 19 }, (_, i) => i + 2), n);
        const big = Math.max(...xs);
        const k = r.int(2, 9);
        const to = big + n * k;
        need(unsorted(xs));
        const med = median(xs);
        const same = "그대로예요";
        return choice(r, {
          prompt: `자료 ${tex(xs)}에서 가장 큰 값 ${josa(big, "을/를")} ${josa(to, "으로/로")} 바꾸면 평균과 중앙값은 각각 어떻게 될까요?`,
          correct: `평균은 ${k}만큼 커지고, 중앙값은 ${same}`,
          wrong: [
            `평균과 중앙값 모두 ${k}만큼 커져요`,
            `평균은 ${to - big}만큼 커지고, 중앙값은 ${same}`,
            `평균은 그대로이고, 중앙값은 ${k}만큼 커져요`,
            `평균과 중앙값 모두 ${same}`,
            `평균과 중앙값 모두 ${to - big}만큼 커져요`,
          ],
          hints: [`총합이 $${to} - ${big} = ${to - big}$만큼 늘어나요. 평균은 얼마나 달라질까요?`, "중앙값은 크기순으로 줄 세웠을 때 한가운데 값이에요. 맨 끝 값이 더 커지면 가운데 자리가 바뀔까요?"],
          explain: `총합이 $${to} - ${big} = ${to - big}$만큼 늘어나니 평균은 $${to - big} \\div ${n} = ${k}$만큼 커져요. 가장 큰 값은 더 커져도 여전히 맨 끝이라 한가운데 값(${med})은 바뀌지 않아요. 곧 중앙값은 그대로예요. 평균은 극단값에 끌려가지만 중앙값은 흔들리지 않아요.`,
        });
      },
    },
    {
      id: "mean-then-median",
      title: "평균으로 변량을 찾아 중앙값 구하기",
      level: 3,
      make: (r) => {
        const n = r.pick([5, 7]);
        const known = r.sample(Array.from({ length: 24 }, (_, i) => i + 1), n - 1);
        const m = r.int(6, 18);
        const x = m * n - sum(known);
        need(x >= 1 && x <= 30 && !known.includes(x));
        const pos = r.int(1, n - 2);
        const shown: (number | string)[] = [...known.slice(0, pos), "x", ...known.slice(pos)];
        const all = [...known, x];
        const med = median(all);
        need(med !== m);
        return numeric({
          prompt: `자료 ${tex(shown)}의 평균이 ${m}일 때, 이 자료의 중앙값을 구하세요.`,
          answer: med,
          hints: [`총합은 (평균) × (변량의 개수)이니 ${josa(`$${m} \\times ${n}$`, "을/를")} 계산해요. 여기서 $x$를 먼저 구해요.`, "$x$의 값을 넣은 다음 크기순으로 늘어놓고 한가운데 값을 찾아요."],
          explain: `총합이 $${m} \\times ${n} = ${m * n}$이고 나머지 변량의 합이 ${sum(known)}이니 ${josa(`$x = ${m * n} - ${sum(known)} = ${x}$`, "이에요/예요")}. 크기순으로 늘어놓으면 ${tex(asc(all))}이고, 한가운데인 ${(n + 1) / 2}번째 값 ${josa(med, "이/가")} 중앙값이에요.`,
        });
      },
    },
  ],
};
export default set;
