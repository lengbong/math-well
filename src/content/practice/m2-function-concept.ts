import type { PracticeSet } from "@/content/types";
import { comma, divisors, isPrime, josa, linear, need, num, numeric, paren, pickOne, range, signed, type Rng } from "@/lib/practice";

const lin = (a: number, b: number) => linear([[a, "x"], [b, ""]]);
const E = (s: string) => josa(s, "이에요/예요");

interface Relation {
  text: string;
  ok: boolean;
  why: string;
}
/** 함수인지 가리는 문항 풀. 수가 바뀌는 문항은 r로 수를 고른다 */
const RELATIONS: ((r: Rng) => Relation)[] = [
  (r) => {
    const p = r.pick([300, 400, 500, 700, 800, 1200]);
    const thing = r.pick(["지우개", "사탕", "연필", "공책"]);
    return { text: `한 개에 ${comma(p)}원인 ${thing} $x$개의 값을 $y$원이라고 해요.`, ok: true, why: `$y = ${p}x$로, $x$의 값을 정하면 $y$의 값이 하나로 정해져요.` };
  },
  () => ({ text: "자연수 $x$의 배수를 $y$라고 해요.", ok: false, why: "$x = 2$이면 $y$는 2, 4, 6, …으로 여러 개예요. $y$의 값이 하나로 정해지지 않아요." }),
  (r) => {
    const m = r.int(2, 9);
    return { text: `자연수 $x$를 ${josa(m, "으로/로")} 나눈 나머지를 $y$라고 해요.`, ok: true, why: "어떤 자연수든 나머지는 하나로 정해져요. 서로 다른 $x$에서 같은 $y$가 나와도 괜찮아요." };
  },
  () => ({ text: "절댓값이 자연수 $x$인 수를 $y$라고 해요.", ok: false, why: "$x = 2$이면 $y$는 $2$와 $-2$로 두 개예요. $y$의 값이 하나로 정해지지 않아요." }),
  () => ({ text: "자연수 $x$의 약수의 개수를 $y$라고 해요.", ok: true, why: "약수는 여러 개일 수 있지만 약수의 '개수'는 하나로 정해져요. 식으로 쓰기 어려워도 함수예요." }),
  () => ({ text: "자연수 $x$보다 작은 자연수를 $y$라고 해요.", ok: false, why: "$x = 4$이면 $y$는 1, 2, 3으로 여러 개예요. $y$의 값이 하나로 정해지지 않아요." }),
  (r) => {
    const [name, n] = r.pick([["정삼각형", 3], ["정사각형", 4], ["정오각형", 5], ["정육각형", 6]] as const);
    return { text: `한 변의 길이가 $x$ cm인 ${name}의 둘레의 길이를 $y$ cm라고 해요.`, ok: true, why: `$y = ${n}x$로, $x$의 값을 정하면 $y$의 값이 하나로 정해져요.` };
  },
  (r) => {
    const n = r.pick([12, 18, 20, 24, 30, 36, 48]);
    return { text: `넓이가 ${n} cm²인 직사각형의 가로의 길이를 $x$ cm, 세로의 길이를 $y$ cm라고 해요.`, ok: true, why: `$y = \\frac{${n}}{x}$인 반비례 관계예요. $x$의 값을 정하면 $y$의 값이 하나로 정해져요.` };
  },
  () => ({ text: "자연수 $x$와 서로소인 자연수를 $y$라고 해요.", ok: false, why: "$x = 2$이면 $y$는 1, 3, 5, …으로 여러 개예요. $y$의 값이 하나로 정해지지 않아요." }),
  (r) => {
    const v = r.pick([3, 4, 5, 12, 15, 60, 80]);
    return { text: `시속 ${v} km로 $x$시간 동안 간 거리를 $y$ km라고 해요.`, ok: true, why: `$y = ${v}x$인 정비례 관계예요. $x$의 값을 정하면 $y$의 값이 하나로 정해져요.` };
  },
  (r) => {
    const k = r.int(2, 9);
    return { text: `자연수 $x$보다 ${k}만큼 큰 수를 $y$라고 해요.`, ok: true, why: `${josa(`$y = x + ${k}$`, "으로/로")}, $x$의 값을 정하면 $y$의 값이 하나로 정해져요.` };
  },
  () => ({
    text: "둘레의 길이가 $x$ cm인 직사각형의 넓이를 $y$ cm²라고 해요.",
    ok: false,
    why: "둘레가 12 cm여도 가로 1 cm, 세로 5 cm이면 넓이가 5 cm², 가로 2 cm, 세로 4 cm이면 8 cm²예요. $y$의 값이 하나로 정해지지 않아요.",
  }),
  () => ({ text: "키가 $x$ cm인 사람의 몸무게를 $y$ kg이라고 해요.", ok: false, why: "키가 같아도 몸무게는 사람마다 달라요. $y$의 값이 하나로 정해지지 않아요." }),
  () => ({ text: "자연수 $x$의 약수를 $y$라고 해요.", ok: false, why: "$x = 6$이면 $y$는 1, 2, 3, 6으로 여러 개예요. $y$의 값이 하나로 정해지지 않아요." }),
  (r) => {
    const n = r.pick([120, 150, 180, 200, 240, 300]);
    return { text: `${n}쪽인 책을 $x$쪽 읽고 남은 쪽수를 $y$쪽이라고 해요.`, ok: true, why: `$y = ${n} - x$로, $x$의 값을 정하면 $y$의 값이 하나로 정해져요.` };
  },
  (r) => {
    const n = r.pick([10, 20, 30, 50]);
    return { text: `자연수 $x$의 배수 가운데 ${n}보다 작은 수를 $y$라고 해요.`, ok: false, why: `$x = 2$이면 $y$는 2, 4, 6, …으로 여러 개예요. $y$의 값이 하나로 정해지지 않아요.` };
  },
];

const set: PracticeSet = {
  conceptId: "m2-function-concept",
  templates: [
    {
      id: "value-linear",
      title: "함숫값 구하기",
      level: 1,
      make: (r) => {
        const a = r.nonzero(-6, 6);
        const b = r.nonzero(-9, 9);
        const k = r.nonzero(-5, 6);
        const ans = a * k + b;
        need(ans !== 0 && Math.abs(a) !== 1);
        return numeric({
          prompt: `함수 $f(x) = ${lin(a, b)}$에 대하여 $f(${num(k)})$의 값은 얼마일까요?`,
          answer: ans,
          hints: [`$x$ 자리에 ${josa(num(k), "을/를")} 넣어 계산해요.`],
          explain: `${E(`$f(${num(k)}) = ${paren(a)} \\times ${paren(k)} ${signed(b)} = ${num(a * k)} ${signed(b)} = ${num(ans)}$`)}.`,
        });
      },
    },
    {
      id: "count-outputs",
      title: "y의 값이 몇 개일까",
      level: 1,
      make: (r) => {
        const kind = r.pick(["divisors", "less", "primes"] as const);
        let n: number;
        let rule: string;
        let ys: number[];
        if (kind === "divisors") {
          n = r.int(4, 36);
          need(!isPrime(n));
          rule = "자연수 $x$의 약수를 $y$라고 해요.";
          ys = divisors(n);
        } else if (kind === "less") {
          n = r.int(3, 9);
          rule = "자연수 $x$보다 작은 자연수를 $y$라고 해요.";
          ys = range(1, n - 1);
        } else {
          n = r.int(5, 30);
          rule = "자연수 $x$ 이하의 소수를 $y$라고 해요.";
          ys = range(2, n).filter(isPrime);
        }
        return numeric({
          prompt: `${rule} $x = ${n}$일 때 $y$의 값은 모두 몇 개일까요?`,
          answer: ys.length,
          unit: "개",
          hints: [`$x = ${n}$일 때 조건에 맞는 $y$를 빠짐없이 써 봐요.`],
          explain: `$x = ${n}$일 때 $y$는 ${josa(ys.join(", "), "으로/로")} ${ys.length}개예요. $x$의 값 하나에 $y$의 값이 여러 개이니, 이 관계에서 $y$는 $x$의 함수가 아니에요.`,
        });
      },
    },
    {
      id: "is-function",
      title: "함수인지 가려내기",
      level: 1,
      make: (r) => {
        const q = r.pick(RELATIONS)(r);
        return pickOne({
          prompt: `${q.text} 이때 $y$는 $x$의 함수일까요?`,
          choices: ["함수예요", "함수가 아니에요"],
          correct: q.ok ? "함수예요" : "함수가 아니에요",
          hints: ["$x$에 수를 하나 넣었을 때 $y$가 하나로 정해지는지 따져 봐요."],
          explain: `${q.why} 그래서 $y$는 $x$의 ${q.ok ? "함수예요" : "함수가 아니에요"}.`,
        });
      },
    },
    {
      id: "value-inverse",
      title: "반비례 함수의 함숫값의 합",
      level: 2,
      make: (r) => {
        const n = r.pick([6, 8, 10, 12, 15, 16, 18, 20, 24, 30, 36]);
        const s = r.pick([1, -1]);
        const ds = divisors(n).filter((d) => d > 1);
        const p = r.pick(ds) * r.pick([1, -1]);
        const q = r.pick(ds) * r.pick([1, -1]);
        need(Math.abs(p) !== Math.abs(q));
        const f = `${s < 0 ? "-" : ""}\\frac{${n}}`;
        const fp = (s * n) / p;
        const fq = (s * n) / q;
        need(fp + fq !== 0);
        return numeric({
          prompt: `함수 $f(x) = ${f}{x}$에 대하여 $f(${num(p)}) + f(${num(q)})$의 값은 얼마일까요?`,
          answer: fp + fq,
          hints: [`${josa(`$f(${num(p)})$`, "과/와")} ${josa(`$f(${num(q)})$`, "을/를")} 따로 구해요. 부호에 주의해요.`],
          explain: `$f(${num(p)}) = ${f}{${num(p)}} = ${num(fp)}$, ${E(`$f(${num(q)}) = ${f}{${num(q)}} = ${num(fq)}$`)}. 따라서 ${E(`$${num(fp)} + ${paren(fq)} = ${num(fp + fq)}$`)}.`,
        });
      },
    },
    {
      id: "find-input",
      title: "함숫값에서 x 찾기",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-6, 6);
        const k = r.nonzero(-6, 8);
        const b = r.nonzero(-9, 9);
        need(Math.abs(a) !== 1);
        const m = a * k + b;
        return numeric({
          prompt: `함수 $f(x) = ${lin(a, b)}$에 대하여 $f(k) = ${num(m)}$일 때, $k$의 값은 얼마일까요?`,
          answer: k,
          hints: [`$x$ 자리에 $k$를 넣으면 ${E(`$${linear([[a, "k"], [b, ""]])} = ${num(m)}$`)}.`, "이 일차방정식을 풀어요."],
          explain: `$${linear([[a, "k"], [b, ""]])} = ${num(m)}$에서 $${num(a)}k = ${num(m - b)}$, ${E(`$k = ${num(k)}$`)}. 실제로 ${E(`$f(${num(k)}) = ${num(m)}$`)}.`,
        });
      },
    },
    {
      id: "real-life",
      title: "생활 속 함숫값",
      level: 2,
      make: (r) => {
        const kind = r.pick(["fee", "rect", "candle"] as const);
        if (kind === "fee") {
          const p = r.pick([500, 1000, 1500, 2000]);
          const q = r.pick([50, 100, 150, 200]);
          const k = r.pick([10, 15, 20, 30, 40]);
          return numeric({
            prompt: `어느 자전거 대여소의 요금은 기본요금 ${comma(p)}원에 1분마다 ${q}원씩 더해져요. $x$분 빌렸을 때의 요금을 $y$원이라 하고 $y = f(x)$로 나타낼 때, $f(${k})$의 값은 얼마일까요?`,
            answer: p + q * k,
            hints: ["$y$를 $x$에 대한 식으로 먼저 써 봐요.", `${josa(`$f(${k})$`, "은/는")} ${k}분 빌렸을 때의 요금이에요.`],
            explain: `${E(`$f(x) = ${q}x + ${p}$`)}. ${E(`$f(${k}) = ${q} \\times ${k} + ${p} = ${p + q * k}$`)}. ${k}분 빌리면 ${comma(p + q * k)}원이라는 뜻이에요.`,
          });
        }
        if (kind === "rect") {
          const n = r.pick([24, 30, 36, 40, 48, 60, 72]);
          const k = r.pick(divisors(n).filter((d) => d >= 3 && d <= 12));
          return numeric({
            prompt: `넓이가 ${n} cm²인 직사각형의 가로의 길이를 $x$ cm, 세로의 길이를 $y$ cm라 하고 $y = f(x)$로 나타낼 때, $f(${k})$의 값은 얼마일까요?`,
            answer: n / k,
            hints: [`가로와 세로를 곱하면 ${josa(n, "이에요/예요")}.`, `${josa(`$f(${k})$`, "은/는")} 가로가 ${k} cm일 때의 세로의 길이예요.`],
            explain: `$xy = ${n}$이니 $f(x) = \\frac{${n}}{x}$예요. ${E(`$f(${k}) = \\frac{${n}}{${k}} = ${n / k}$`)}.`,
          });
        }
        const len = r.int(18, 30);
        const k = r.int(3, 9);
        const v = r.pick([1, 2]);
        need(len - v * k >= 4);
        return numeric({
          prompt: `길이가 ${len} cm인 양초에 불을 붙이면 1분에 ${v} cm씩 일정하게 짧아져요. 불을 붙인 지 $x$분 뒤의 양초의 길이를 $y$ cm라 하고 $y = f(x)$로 나타낼 때, $f(${k})$의 값은 얼마일까요?`,
          answer: len - v * k,
          hints: [`$x$분 동안 줄어든 길이는 $${v === 1 ? "x" : `${v}x`}$ cm예요.`, `${josa(`$f(${k})$`, "은/는")} ${k}분 뒤의 길이예요.`],
          explain: `${E(`$f(x) = ${lin(-v, len)}$`)}. ${E(`$f(${k}) = ${len} - ${v * k} = ${len - v * k}$`)}.`,
        });
      },
    },
    {
      id: "find-a-inverse",
      title: "함숫값으로 a 정하기",
      level: 2,
      make: (r) => {
        const k = r.nonzero(-7, 7);
        const m = r.nonzero(-9, 9);
        need(Math.abs(k) !== 1 && Math.abs(m) !== 1);
        return numeric({
          prompt: `함수 $f(x) = \\frac{a}{x}$에 대하여 $f(${num(k)}) = ${num(m)}$일 때, 수 $a$의 값은 얼마일까요?`,
          answer: k * m,
          hints: [`$x$ 자리에 ${josa(num(k), "을/를")} 넣으면 ${E(`$\\frac{a}{${num(k)}} = ${num(m)}$`)}.`],
          explain: `$\\frac{a}{${num(k)}} = ${num(m)}$의 양변에 ${josa(num(k), "을/를")} 곱하면 ${E(`$a = ${num(m)} \\times ${paren(k)} = ${num(k * m)}$`)}.`,
        });
      },
    },
    {
      id: "find-a-then-value",
      title: "숨은 수 a를 찾아 함숫값 구하기",
      level: 3,
      make: (r) => {
        const a = r.nonzero(-5, 5);
        const b = r.nonzero(-8, 8);
        const p = r.nonzero(-5, 5);
        const q = r.nonzero(-4, 5);
        need(p !== q && Math.abs(p) !== 1 && Math.abs(a) !== 1 && a * q + b !== 0);
        const fp = a * p + b;
        const ans = a * q + b;
        return numeric({
          prompt: `함수 $f(x) = ax ${signed(b)}$에 대하여 ${E(`$f(${num(p)}) = ${num(fp)}$`)}. $f(${num(q)})$의 값은 얼마일까요?`,
          answer: ans,
          hints: [`${josa(`$f(${num(p)}) = ${num(fp)}$`, "을/를")} 식으로 쓰면 ${E(`$${linear([[p, "a"], [b, ""]])} = ${num(fp)}$`)}.`, `$a$를 구한 뒤 $x$ 자리에 ${josa(num(q), "을/를")} 넣어요.`],
          explain: `$${linear([[p, "a"], [b, ""]])} = ${num(fp)}$에서 $${linear([[p, "a"]])} = ${num(fp - b)}$, ${E(`$a = ${num(a)}$`)}. $f(x) = ${lin(a, b)}$이니 ${E(`$f(${num(q)}) = ${paren(a)} \\times ${paren(q)} ${signed(b)} = ${num(ans)}$`)}.`,
        });
      },
    },
    {
      id: "two-functions",
      title: "두 함수의 함숫값이 같을 때",
      level: 3,
      make: (r) => {
        const a = r.nonzero(-5, 6);
        const c = r.nonzero(-5, 6);
        const k = r.nonzero(-6, 7);
        const b = r.nonzero(-9, 9);
        const d = b + k * (a - c);
        need(a !== c && Math.abs(a - c) !== 1 && d !== 0 && Math.abs(d) <= 20);
        const v = a * k + b;
        return numeric({
          prompt: `두 함수 $f(x) = ${lin(a, b)}$, $g(x) = ${lin(c, d)}$에 대하여 $f(k) = g(k)$일 때, $k$의 값은 얼마일까요?`,
          answer: k,
          hints: ["두 식의 $x$ 자리에 똑같이 $k$를 넣어요.", `${josa(`$${linear([[a, "k"], [b, ""]])} = ${linear([[c, "k"], [d, ""]])}$`, "을/를")} 풀어요.`],
          explain: `$${linear([[a, "k"], [b, ""]])} = ${linear([[c, "k"], [d, ""]])}$에서 $${linear([[a - c, "k"]])} = ${num(d - b)}$, ${E(`$k = ${num(k)}$`)}. 이때 ${E(`$f(${num(k)}) = g(${num(k)}) = ${num(v)}$`)}.`,
        });
      },
    },
  ],
};
export default set;
