import type { PracticeSet } from "@/content/types";
import { choice, josa, need, numeric, type Rng } from "@/lib/practice";

type Fac = [number, number][]; // [소인수, 지수]
const valueOf = (f: Fac) => f.reduce((acc, [p, e]) => acc * p ** e, 1);
const powTex = (p: number, e: number | string) => (e === 1 ? `${p}` : `${p}^{${e}}`);
/** 소인수분해 꼴: "2^{3} \times 3^{2}" (지수 0은 뺀다) */
const facTex = (f: Fac) => f.filter(([, e]) => e > 0).map(([p, e]) => powTex(p, e)).join(" \\times ") || "1";
/** 거듭제곱을 풀어 쓴 꼴: "2 \times 2 \times 3" */
const longTex = (f: Fac) => f.flatMap(([p, e]) => Array(e).fill(p)).join(" \\times ");
function factorize(n: number): Fac {
  const out: Fac = [];
  for (let p = 2; n > 1; p++) {
    let e = 0;
    while (n % p === 0) {
      n /= p;
      e++;
    }
    if (e) out.push([p, e]);
  }
  return out;
}
/** 소인수가 k개인 수. 지수는 1~maxE, 값은 lo~hi */
function pickFac(r: Rng, k: number, maxE: number, lo: number, hi: number, primes = [2, 3, 5, 7]): Fac {
  const ps = r.sample(primes, k).sort((a, b) => a - b);
  const f: Fac = ps.map((p) => [p, r.int(1, maxE)]);
  const n = valueOf(f);
  need(n >= lo && n <= hi);
  return f;
}
const divisorCountTex = (f: Fac) => f.map(([, e]) => `(${e} + 1)`).join(" \\times ");
const divisorCount = (f: Fac) => f.reduce((acc, [, e]) => acc * (e + 1), 1);

const set: PracticeSet = {
  conceptId: "m1-prime-factorization",
  templates: [
    {
      id: "power-value",
      title: "거듭제곱의 값",
      level: 1,
      make: (r) => {
        const a = r.pick([2, 2, 3, 3, 4, 5, 6, 7, 10]);
        const n = r.int(2, 10);
        const v = a ** n;
        need(v <= 1024 && !(a === 10 && n === 2));
        return numeric({
          prompt: `$${a}^{${n}}$의 값을 구하세요.`,
          answer: v,
          hints: [`${josa(a, "을/를")} ${n}번 곱한 수예요.`, `${josa(`$${a} \\times ${n}$`, "이/가")} 아니에요. 지수는 곱하는 횟수예요.`],
          explain: `$${a}^{${n}} = ${Array(n).fill(a).join(" \\times ")} = ${v}$이에요. 밑 ${josa(a, "을/를")} 지수 ${n}번만큼 곱해요.`.replace(`= ${v}$이에요`, josa(`= ${v}$`, "이에요/예요")),
        });
      },
    },
    {
      id: "factorize",
      title: "소인수분해하기",
      level: 1,
      make: (r) => {
        const f = pickFac(r, r.pick([2, 2, 3]), 4, 24, 600);
        const total = f.reduce((s, [, e]) => s + e, 0);
        need(total >= 3 && f.some(([, e]) => e >= 2));
        const n = valueOf(f);
        const [p0] = f[0];
        const [pk] = f.find(([, e]) => e >= 2)!;
        const rest = f.map(([p, e]): [number, number] => (p === pk ? [p, e - 2] : [p, e]));
        const swapped: Fac = f[0][1] !== f[1][1] ? [[f[0][0], f[1][1]], [f[1][0], f[0][1]], ...f.slice(2)] : [[f[0][0], f[0][1] + 1], ...f.slice(1)];
        return choice(r, {
          prompt: `${josa(n, "을/를")} 소인수분해한 것으로 옳은 것은 어느 것일까요?`,
          correct: `$${facTex(f)}$`,
          wrong: [
            `$${p0} \\times ${n / p0}$`,
            valueOf(rest) > 1 ? `$${facTex(rest)} \\times ${pk * pk}$` : `$${pk} \\times ${n / pk}$`,
            `$${facTex(swapped)}$`,
            `$1 \\times ${facTex(f)}$`,
          ],
          hints: ["곱해진 수가 모두 소수여야 해요. 1과 합성수가 남아 있으면 안 돼요.", `${josa(n, "을/를")} 나누어떨어지는 가장 작은 소수로 거듭 나누어 보세요.`],
          explain: `${josa(n, "을/를")} 소수만의 곱으로 쪼개면 $${n} = ${longTex(f)}$이고, 같은 소인수를 거듭제곱으로 묶으면 $${facTex(f)}$ 꼴이 돼요. 1이나 합성수가 곱에 남아 있으면 값이 ${n}이어도 소인수분해가 아니에요.`.replace(`${n}이어도`, josa(n, "이어도/여도")),
        });
      },
    },
    {
      id: "prime-factor-sum",
      title: "소인수의 합",
      level: 1,
      make: (r) => {
        const f = pickFac(r, r.pick([2, 2, 3]), 3, 20, 500, [2, 3, 5, 7, 11, 13]);
        need(f.some(([, e]) => e >= 2));
        const n = valueOf(f);
        const ps = f.map(([p]) => p);
        const ans = ps.reduce((a, b) => a + b, 0);
        return numeric({
          prompt: `${n}의 소인수를 모두 더하면 얼마일까요?`,
          answer: ans,
          hints: [`먼저 ${josa(n, "을/를")} 소인수분해해요.`, "같은 소인수가 여러 번 곱해져 있어도 소인수는 한 번만 세요."],
          explain: `$${n} = ${facTex(f)}$ 꼴이라 소인수는 ${josa(ps.join(", "), "이에요/예요")}. 모두 더하면 ${josa(`$${ps.join(" + ")} = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "missing-exponent",
      title: "빈칸에 알맞은 지수",
      level: 2,
      make: (r) => {
        const f = pickFac(r, r.pick([2, 2, 3]), 5, 24, 1000);
        const i = r.int(0, f.length - 1);
        const [p, e] = f[i];
        need(e >= 2);
        const n = valueOf(f);
        const holed = f.map(([q, k], j) => (j === i ? `${q}^{\\square}` : powTex(q, k))).join(" \\times ");
        return numeric({
          prompt: `$${n} = ${holed}$일 때, □에 알맞은 수를 구하세요.`,
          answer: e,
          hints: [`${josa(n, "을/를")} ${josa(p, "으로/로")} 나누어떨어지지 않을 때까지 거듭 나누어 보세요.`, `${josa(p, "으로/로")} 나눈 횟수가 □예요.`],
          explain: `${josa(n, "을/를")} 소인수분해하면 $${n} = ${longTex(f)}$이에요. ${josa(p, "이/가")} ${e}번 곱해져 있으니 □에 알맞은 수는 ${josa(e, "이에요/예요")}.`.replace(/(\d+)\$이에요\. /, (_, d) => `${josa(`${d}$`, "이에요/예요")}. `),
        });
      },
    },
    {
      id: "divisor-count",
      title: "약수의 개수",
      level: 2,
      make: (r) => {
        const f = pickFac(r, r.pick([2, 2, 2, 3]), 4, 30, 800);
        need(f.some(([, e]) => e >= 2));
        const n = valueOf(f);
        const cnt = divisorCount(f);
        return numeric({
          prompt: `${n}의 약수는 모두 몇 개일까요?`,
          answer: cnt,
          unit: "개",
          hints: [`먼저 ${josa(n, "을/를")} 소인수분해해요.`, "소인수마다 (지수 + 1)을 구해 모두 곱해요."],
          explain: `$${n} = ${facTex(f)}$ 꼴이에요. 소인수마다 0번부터 지수만큼까지 골라 쓸 수 있으니 약수는 $${divisorCountTex(f)} = ${cnt}$(개)예요.`,
        });
      },
    },
    {
      id: "not-a-divisor",
      title: "약수가 아닌 것",
      level: 2,
      make: (r) => {
        const f = pickFac(r, r.pick([2, 2, 3]), 3, 24, 3000);
        need(f.some(([, e]) => e >= 2));
        const i = r.int(0, f.length - 1);
        const [p, e] = f[i];
        const bad: Fac = f.map(([q, k], j) => [q, j === i ? k + 1 : r.int(0, k)]);
        const good = () => `$${facTex(f.map(([q, k]) => [q, r.int(0, k)]))}$`;
        const wrong = Array.from({ length: 8 }, good).filter((t) => t !== "$1$" && t !== `$${facTex(f)}$`);
        return choice(r, {
          prompt: `다음 가운데 $${facTex(f)}$의 약수가 **아닌** 것은 어느 것일까요?`,
          correct: `$${facTex(bad)}$`,
          wrong,
          hints: ["약수는 원래 수의 소인수 가운데 몇 개를 골라 곱한 수예요.", "보기마다 소인수의 지수가 원래 수의 지수보다 커지지 않았는지 살펴봐요."],
          explain: `약수는 소인수마다 지수가 원래 수의 지수보다 크지 않아야 해요. $${facTex(bad)}$ 꼴에는 ${josa(p, "이/가")} ${e + 1}번 곱해져 있는데, 원래 수에는 ${e}번뿐이라 약수가 아니에요.`,
        });
      },
    },
    {
      id: "make-square",
      title: "곱해서 제곱수 만들기",
      level: 2,
      make: (r) => {
        const s = r.pick([2, 3, 4, 5, 6, 7, 9, 10]);
        const ks = r.sample([2, 3, 5, 7], r.pick([1, 1, 2])).sort((a, b) => a - b);
        const k = ks.reduce((a, b) => a * b, 1);
        const n = s * s * k;
        need(n <= 900);
        const f = factorize(n);
        return numeric({
          prompt: `${n}에 가장 작은 자연수를 곱해 어떤 자연수의 제곱이 되게 하려고 해요. 곱해야 하는 수는 무엇일까요?`,
          answer: k,
          hints: [`${josa(n, "을/를")} 소인수분해해서 지수가 홀수인 소인수를 찾아요.`, "모든 소인수의 지수가 짝수이면 제곱수예요."],
          explain: `$${n} = ${facTex(f)}$ 꼴에서 지수가 홀수인 소인수는 ${josa(ks.join(", "), "이에요/예요")}. 이 소인수를 한 번씩 더 곱하면 지수가 모두 짝수가 되니, 곱해야 하는 수는 ${josa(ks.length > 1 ? `$${ks.join(" \\times ")} = ${k}$` : k, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "square-root-of-result",
      title: "만들어진 제곱수의 정체",
      level: 3,
      make: (r) => {
        const s = r.pick([2, 3, 4, 5, 6, 7, 9, 10]);
        const ks = r.sample([2, 3, 5, 7], r.pick([1, 1, 2])).sort((a, b) => a - b);
        const k = ks.reduce((a, b) => a * b, 1);
        const n = s * s * k;
        need(n <= 900);
        const f = factorize(n);
        const sq = factorize(n * k);
        const root = s * k;
        return numeric({
          prompt: `${n}에 가장 작은 자연수를 곱해 제곱수를 만들었어요. 이 제곱수는 어떤 자연수를 두 번 곱한 수일까요?`,
          answer: root,
          hints: [`${josa(n, "을/를")} 소인수분해해서 지수가 홀수인 소인수를 한 번씩 더 곱해요.`, "만들어진 수의 지수를 모두 반으로 나누면 두 번 곱한 수가 보여요."],
          explain: `$${n} = ${facTex(f)}$ 꼴이라 ${josa(k, "을/를")} 곱하면 $${facTex(sq)}$ 꼴의 제곱수 ${josa(n * k, "이/가")} 돼요. 지수를 반씩 나누면 $${facTex(sq.map(([p, e]) => [p, e / 2]))} = ${root}$이므로 ${josa(root, "을/를")} 두 번 곱한 수예요.`,
        });
      },
    },
    {
      id: "exponent-from-divisor-count",
      title: "약수의 개수로 지수 찾기",
      level: 3,
      make: (r) => {
        const [p, q] = r.pick([[2, 3], [2, 5], [3, 5], [2, 7], [3, 7], [5, 7]]);
        const a = r.int(1, 5);
        const b = r.int(1, 4);
        const cnt = (a + 1) * (b + 1);
        const hideFirst = r.bool();
        const tex = hideFirst ? `${p}^{\\square} \\times ${powTex(q, b)}` : `${powTex(p, b)} \\times ${q}^{\\square}`;
        return numeric({
          prompt: `$${tex}$의 약수가 ${cnt}개일 때, □에 알맞은 자연수를 구하세요.`,
          answer: a,
          hints: ["약수의 개수는 (지수 + 1)을 모두 곱한 수예요.", `$(\\square + 1) \\times (${b} + 1) = ${cnt}$가 되는 □를 찾아요.`.replace(`${cnt}$가`, josa(`${cnt}$`, "이/가"))],
          explain: `약수의 개수는 $(\\square + 1) \\times (${b} + 1) = ${cnt}$(개)예요. $${cnt} \\div ${b + 1} = ${a + 1}$이므로 □에 1을 더한 수가 ${a + 1}, 곧 □는 ${josa(a, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
