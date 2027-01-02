import type { PracticeSet } from "@/content/types";
import { choice, frac, gcd, josa, josaOnly, need, numeric, reduce, type Rng } from "@/lib/practice";

/** 순환소수: 정수 부분, 순환하지 않는 부분, 순환마디(숫자 글자열) */
interface Rep {
  int: number;
  pre: string;
  rep: string;
}
function dots({ int, pre, rep }: Rep): string {
  const body = rep.length === 1 ? `\\dot{${rep}}` : `\\dot{${rep[0]}}${rep.slice(1, -1)}\\dot{${rep[rep.length - 1]}}`;
  return `${int}.${pre}${body}`;
}
/** 10^k배 한 수를 0.1666⋯ 꼴로(소수점을 k자리 옮긴다) */
function shifted(x: Rep, k: number): string {
  const all = x.pre + x.rep.repeat(8);
  const head = String(Number(`${x.int}${all.slice(0, k)}`));
  const tail = all.slice(k, k + (x.rep.length === 1 ? 3 : x.rep.length * 2));
  return `${head}.${tail}\\cdots`;
}
/** 분수 [분자, 분모] (약분하지 않음): (전체 − 순환하지 않는 부분) / (99…90…0) */
function rawFraction(x: Rep): [number, number] {
  const whole = Number(`${x.int}${x.pre}${x.rep}`);
  const head = Number(`${x.int}${x.pre}`);
  return [whole - head, 10 ** (x.pre.length + x.rep.length) - 10 ** x.pre.length];
}
/** 풀이에 쓰는 "x = 21/90 = 7/30" 꼴(약분할 것이 없으면 한 번만) */
function solved(n: number, d: number): string {
  const [rn, rd] = reduce(n, d);
  const red = rd === 1 ? String(rn) : `\\dfrac{${rn}}{${rd}}`;
  return rn === n ? `x = ${red}` : `x = \\dfrac{${n}}{${d}} = ${red}`;
}
const d0 = (r: Rng) => String(r.int(0, 9));
/** 순환마디(길이 len). 한 숫자만 되풀이되거나 0·9뿐인 것은 버린다 */
function repetend(r: Rng, len: number): string {
  const s = Array.from({ length: len }, () => d0(r)).join("");
  need(len === 1 ? s !== "0" && s !== "9" : new Set(s).size > 1 && s[0] !== s[len - 1]);
  return s;
}
/** 순환하지 않는 부분(길이 len). 끝 숫자가 순환마디의 끝 숫자와 같으면 순환이 더 일찍 시작되므로 버린다 */
function prefix(r: Rng, len: number, rep: string): string {
  const s = Array.from({ length: len }, () => d0(r)).join("");
  need(len === 0 || s[len - 1] !== rep[rep.length - 1]);
  return s;
}
const pow10 = (k: number) => (k === 0 ? "" : String(10 ** k));
const xTimes = (k: number) => `${pow10(k)}x`;

const set: PracticeSet = {
  conceptId: "m2-repeating-decimal-to-fraction",
  templates: [
    {
      id: "pure-repeating",
      title: "바로 순환하는 소수를 분수로",
      level: 1,
      make: (r) => {
        const rep = repetend(r, r.pick([1, 1, 2]));
        const x: Rep = { int: 0, pre: "", rep };
        const [n, d] = rawFraction(x);
        const k = rep.length;
        return numeric({
          prompt: `$${dots(x)}$${josaOnly(rep, "을/를")} 분수로 나타내 보세요. (예: 2/3)`,
          answer: n / d,
          hints: [`${josa(`$x = ${dots(x)}$`, "으로/로")} 놓고 $${xTimes(k)}$를 만들어요.`, `$${xTimes(k)} - x$를 하면 끝없는 꼬리가 사라져요.`],
          explain: `${josa(`$x = ${dots(x)}$`, "으로/로")} 놓으면 $${xTimes(k)} = ${shifted(x, k)}$이에요. $${xTimes(k)} - x$를 하면 ${josa(`$${d}x = ${n}$`, "이라서/라서")} ${josa(`$${solved(n, d)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "which-subtraction",
      title: "어떤 식을 뺄까",
      level: 1,
      make: (r) => {
        const rep = repetend(r, r.pick([1, 2, 2, 3]));
        const pre = prefix(r, r.pick([0, 1, 1, 2]), rep);
        const x: Rep = { int: 0, pre, rep };
        const a = pre.length + rep.length;
        const b = pre.length;
        const form = (p: number, q: number) => `$${xTimes(p)} - ${xTimes(q)}$`;
        const cands: [number, number][] = [
          [a, 0],
          [rep.length, 0],
          [a + 1, b + 1],
          [a, b + 1],
          [a + 1, b],
          [a - 1, b],
          [a, b - 1],
          [1, 0],
        ];
        return choice(r, {
          prompt: `$x = ${dots(x)}$${josaOnly(rep, "을/를")} 분수로 나타낼 때 가장 편리한 식은 어느 것일까요?`,
          correct: form(a, b),
          wrong: cands.filter(([p, q]) => p > q && q >= 0 && p <= 4 && !(p === a && q === b) && !(p === a + 1 && q === b + 1)).map(([p, q]) => form(p, q)),
          hints: ["두 식 모두 소수점 바로 뒤에서 순환마디가 시작되어야 꼬리가 같아져요.", b > 0 ? `순환하지 않는 부분이 ${b}자리이니, 먼저 $${xTimes(b)}$로 그 부분을 소수점 앞으로 보내요.` : `순환마디가 ${rep.length}자리이니 소수점을 ${rep.length}자리 옮겨요.`],
          explain: `$${xTimes(a)} = ${shifted(x, a)}$, $${xTimes(b)} = ${shifted(x, b)}$${josaOnly(rep, "으로/로")} 두 수의 소수점 아래가 똑같아요. 그래서 $${xTimes(a)} - ${xTimes(b)}$를 하면 꼬리가 사라져요.`,
        });
      },
    },
    {
      id: "after-subtraction",
      title: "빼면 남는 정수",
      level: 1,
      make: (r) => {
        const rep = repetend(r, r.pick([1, 2]));
        const pre = prefix(r, r.pick([0, 1, 1]), rep);
        const x: Rep = { int: r.pick([0, 0, 1, 2]), pre, rep };
        const a = pre.length + rep.length;
        const b = pre.length;
        const [n] = rawFraction(x);
        const big = Number(`${x.int}${pre}${rep}`);
        const small = Number(`${x.int}${pre}`);
        return numeric({
          prompt: `$x = ${dots(x)}$일 때, $${xTimes(a)} - ${xTimes(b)}$의 값을 구하세요.`,
          answer: n,
          hints: [`$${xTimes(a)}$와 $${xTimes(b)}$를 각각 소수로 써 보세요.`, "두 수의 소수점 아래가 똑같으니, 빼면 정수 부분의 차만 남아요."],
          explain: `$${xTimes(a)} = ${shifted(x, a)}$, $${xTimes(b)} = ${shifted(x, b)}$이에요. 소수점 아래가 같으니 빼면 ${josa(`$${big} - ${small} = ${n}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "mixed-repeating",
      title: "바로 순환하지 않는 소수를 분수로",
      level: 2,
      make: (r) => {
        const rep = repetend(r, r.pick([1, 1, 1, 2]));
        const pre = prefix(r, 1, rep);
        const x: Rep = { int: 0, pre, rep };
        const [n, d] = rawFraction(x);
        need(n > 0);
        const a = 1 + rep.length;
        return numeric({
          prompt: `$${dots(x)}$${josaOnly(rep, "을/를")} 분수로 나타내 보세요. (예: 7/30)`,
          answer: n / d,
          hints: [`$10x$를 만들어 순환하지 않는 ${pre}${josaOnly(pre, "을/를")} 소수점 앞으로 보내요.`, `$${xTimes(a)} - 10x$를 하면 꼬리가 사라져요.`],
          explain: `${josa(`$x = ${dots(x)}$`, "으로/로")} 놓으면 $${xTimes(a)} = ${shifted(x, a)}$, $10x = ${shifted(x, 1)}$이에요. 빼면 ${josa(`$${d}x = ${n}$`, "이라서/라서")} ${josa(`$${solved(n, d)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "with-integer-part",
      title: "정수 부분이 있는 순환소수",
      level: 2,
      make: (r) => {
        const rep = repetend(r, 1);
        const pre = prefix(r, r.pick([0, 1, 1]), rep);
        const x: Rep = { int: r.int(1, 4), pre, rep };
        const [n, d] = rawFraction(x);
        const a = pre.length + 1;
        const b = pre.length;
        need(n % d !== 0);
        return numeric({
          prompt: `$${dots(x)}$${josaOnly(rep, "을/를")} 분수로 나타내 보세요. (예: 7/3)`,
          answer: n / d,
          hints: [`정수 부분이 있어도 방법은 같아요. ${josa(`$x = ${dots(x)}$`, "으로/로")} 놓아요.`, `$${xTimes(a)} - ${xTimes(b)}$를 계산해요.`],
          explain: `${josa(`$x = ${dots(x)}$`, "으로/로")} 놓으면 $${xTimes(a)} = ${shifted(x, a)}$, $${xTimes(b)} = ${shifted(x, b)}$이에요. 빼면 ${josa(`$${d}x = ${n}$`, "이라서/라서")} ${josa(`$${solved(n, d)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "repeating-nines",
      title: "9가 되풀이되는 소수",
      level: 2,
      make: (r) => {
        const int = r.pick([0, 0, 0, 1, 2, 3]);
        const pre = r.pick(["", d0(r), d0(r), d0(r) + d0(r)]);
        need(pre === "" || pre[pre.length - 1] !== "9");
        need(pre !== "" || r.bool(0.4));
        const x: Rep = { int, pre, rep: "9" };
        const [n, d] = rawFraction(x);
        const v = n / d;
        const k = pre.length;
        const fmt = (y: number) => String(Math.round(y * 1000) / 1000);
        const step = 10 ** -k;
        return choice(r, {
          prompt: `$${dots(x)}$${josaOnly(9, "과/와")} 같은 수는 어느 것일까요?`,
          correct: `$${fmt(v)}$`,
          wrong: [`$${int}.${pre}9$`, `$${int}.${pre}99$`, `$${fmt(v - step)}$`, `$${fmt(v + step)}$`, `$${int}.${pre}5$`].filter((w) => w !== `$${int}.$`),
          hints: ["$0.\\dot{9} = 1$이었어요. 같은 방법으로 분수로 고쳐 보세요.", `${josa(`$x = ${dots(x)}$`, "으로/로")} 놓고 $${xTimes(k + 1)} - ${xTimes(k)}$를 계산해요.`],
          explain: `${josa(`$x = ${dots(x)}$`, "으로/로")} 놓으면 $${xTimes(k + 1)} - ${xTimes(k)}$에서 ${josa(`$${d}x = ${n}$`, "이에요/예요")}. 그래서 ${josa(`$x = \\dfrac{${n}}{${d}} = ${fmt(v)}$`, "이에요/예요")}. '조금 작은 수'가 아니라 정확히 같은 수예요.`,
        });
      },
    },
    {
      id: "sum-of-two",
      title: "순환소수의 덧셈과 뺄셈",
      level: 2,
      make: (r) => {
        const a = r.int(1, 8);
        const b = r.int(1, 8);
        const plus = r.bool(0.6);
        need(a !== b && (plus ? a + b !== 9 : a > b));
        const n = plus ? a + b : a - b;
        const [rn, rd] = reduce(n, 9);
        const op = plus ? "+" : "-";
        return numeric({
          prompt: `$0.\\dot{${a}} ${op} 0.\\dot{${b}}$의 값을 분수로 나타내 보세요. (예: 2/3)`,
          answer: n / 9,
          hints: ["두 순환소수를 각각 분수로 고쳐요.", `$0.\\dot{${a}} = \\dfrac{${a}}{9}$, $0.\\dot{${b}} = \\dfrac{${b}}{9}$예요.`],
          explain: `$0.\\dot{${a}} = \\dfrac{${a}}{9}$, $0.\\dot{${b}} = \\dfrac{${b}}{9}$이므로 ${josa(`$\\dfrac{${a}}{9} ${op} \\dfrac{${b}}{9} = ${rn === n ? "" : `\\dfrac{${n}}{9} = `}${frac(rn, rd)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "make-natural",
      title: "곱해서 자연수 만들기",
      level: 3,
      make: (r) => {
        const rep = repetend(r, r.pick([1, 1, 2]));
        const pre = prefix(r, r.pick([0, 1, 1]), rep);
        const x: Rep = { int: r.pick([0, 0, 1]), pre, rep };
        const [n, d] = rawFraction(x);
        const g = gcd(n, d);
        need(n > 0 && g > 1 && d / g > 1 && d / g <= 150, "약분이 되는 것만");
        return numeric({
          prompt: `$${dots(x)} \\times a$가 자연수가 되게 하는 **가장 작은 자연수** $a$를 구하세요.`,
          answer: d / g,
          hints: ["순환소수를 먼저 기약분수로 고쳐요.", "기약분수에 분모의 배수를 곱해야 자연수가 돼요."],
          explain: `${josa(`$${dots(x)} = \\dfrac{${n}}{${d}} = \\dfrac{${n / g}}{${d / g}}$`, "이에요/예요")}. 기약분수의 분모가 ${josa(d / g, "이니/니")} $a$는 ${d / g}의 배수여야 해요. 가장 작은 자연수는 ${josa(d / g, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "misread",
      title: "잘못 곱한 수",
      level: 3,
      make: (r) => {
        const a = r.pick([2, 3, 4, 5, 6, 7, 8]);
        // 0.\dot{a} − 0.a = a/9 − a/10 = a/90
        const unit = 90 / gcd(a, 90);
        const x = unit * r.int(1, 6);
        const diff = (x * a) / 90;
        need(x <= 180);
        const who = r.pick(["하린이", "준우", "서아", "도윤이", "지유", "민재"]);
        return numeric({
          prompt: `${who}는 어떤 자연수에 $0.\\dot{${a}}$${josaOnly(a, "을/를")} 곱해야 하는데 잘못하여 $0.${a}$${josaOnly(a, "을/를")} 곱했더니, 바른 답보다 ${diff}만큼 작아졌어요. 어떤 자연수를 구하세요.`,
          answer: x,
          hints: [`$0.\\dot{${a}}$${josaOnly(a, "을/를")} 분수로 고치면 $\\dfrac{${a}}{9}$, $0.${a}$${josaOnly(a, "은/는")} $\\dfrac{${a}}{10}$이에요.`, `어떤 자연수를 $x$라 하면 $\\dfrac{${a}}{9}x - \\dfrac{${a}}{10}x = ${diff}$에서 시작해요.`],
          explain: `어떤 자연수를 $x$라 하고 식을 세우면 $\\dfrac{${a}}{9}x - \\dfrac{${a}}{10}x = ${diff}$, 좌변을 정리하면 ${josa(`$${frac(a, 90).replace("\\frac", "\\dfrac")}x = ${diff}$`, "이므로/므로")} ${josa(`$x = ${x}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
