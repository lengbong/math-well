import type { PracticeSet } from "@/content/types";
import { choice, gcd, josa, need, numeric, paren, reduce, signed, type Rng } from "@/lib/practice";

/** 부호와 괄호를 함께 쓴 수: (+3), (-5) */
const sp = (n: number) => `(${n > 0 ? "+" : ""}${n})`;
/** 유리수 n/d를 기약분수로. 음수는 괄호로 감싼다(식 가운데에 쓸 때) */
function q(n: number, d: number, wrap = true): string {
  const [a, b] = reduce(n, d);
  const body = b === 1 ? `${Math.abs(a)}` : `\\frac{${Math.abs(a)}}{${b}}`;
  if (a >= 0) return body;
  if (!wrap) return `-${body}`;
  return b === 1 ? `(-${body})` : `\\left(-${body}\\right)`;
}
/** 0이 아닌 정수 둘. 둘 다 양수인 쉬운 경우는 뺀다 */
function two(r: Rng, hi: number): [number, number] {
  const a = r.nonzero(-hi, hi);
  const b = r.nonzero(-hi, hi);
  need((a < 0 || b < 0) && Math.abs(a) > 1 && Math.abs(b) > 1);
  return [a, b];
}
const parity = (k: number) => (k % 2 === 0 ? "짝수" : "홀수");

const set: PracticeSet = {
  conceptId: "m1-integer-mul-div",
  templates: [
    {
      id: "mul-two",
      title: "두 수의 곱셈",
      level: 1,
      make: (r) => {
        const [a, b] = two(r, 12);
        const same = a * b > 0;
        return numeric({
          prompt: `${josa(`$${sp(a)} \\times ${sp(b)}$`, "을/를")} 계산해 보세요.`,
          answer: a * b,
          hints: ["먼저 부호를 정해요. 부호가 같으면 +, 다르면 −예요.", "그다음 절댓값끼리 곱해요."],
          explain: `두 수의 부호가 ${same ? "같으니 곱의 부호는 +" : "다르니 곱의 부호는 −"}예요. 절댓값의 곱은 $${Math.abs(a)} \\times ${Math.abs(b)} = ${Math.abs(a * b)}$이니 답은 ${josa(`$${a * b}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "div-two",
      title: "두 수의 나눗셈",
      level: 1,
      make: (r) => {
        const [quo, d] = two(r, 12);
        const a = quo * d;
        const same = a * d > 0;
        return numeric({
          prompt: `${josa(`$${sp(a)} \\div ${sp(d)}$`, "을/를")} 계산해 보세요.`,
          answer: quo,
          hints: ["나눗셈의 부호도 곱셈과 똑같이 정해요. 부호가 같으면 +, 다르면 −예요.", "그다음 절댓값끼리 나눠요."],
          explain: `두 수의 부호가 ${same ? "같으니 몫의 부호는 +" : "다르니 몫의 부호는 −"}예요. $${Math.abs(a)} \\div ${Math.abs(d)} = ${Math.abs(quo)}$이니 답은 ${josa(`$${quo}$`, "이에요/예요")}. 확인: $${sp(quo)} \\times ${sp(d)} = ${a}$`,
        });
      },
    },
    {
      id: "multi-product",
      title: "여러 수의 곱",
      level: 1,
      make: (r) => {
        const fs = Array.from({ length: r.pick([3, 4]) }, () => r.nonzero(-5, 5));
        const negs = fs.filter((f) => f < 0).length;
        const prod = fs.reduce((a, b) => a * b, 1);
        need(negs >= 2 && Math.abs(prod) >= 8 && Math.abs(prod) <= 240 && fs.filter((f) => Math.abs(f) === 1).length <= 1);
        return numeric({
          prompt: `${josa(`$${fs.map(sp).join(" \\times ")}$`, "을/를")} 계산해 보세요.`,
          answer: prod,
          hints: ["음수가 몇 개인지 세어 부호부터 정해요.", "음수가 짝수 개이면 +, 홀수 개이면 −예요."],
          explain: `음수가 ${negs}개(${parity(negs)})라 곱의 부호는 ${negs % 2 === 0 ? "+" : "−"}예요. 절댓값의 곱은 $${fs.map((f) => Math.abs(f)).join(" \\times ")} = ${Math.abs(prod)}$이니 답은 ${josa(`$${prod}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "negative-power",
      title: "음수의 거듭제곱",
      level: 2,
      make: (r) => {
        const a = r.pick([2, 3, 4, 5]);
        const n = r.int(2, 5);
        const v = a ** n;
        need(v <= 256);
        const inParen = r.bool();
        const ans = inParen ? (-a) ** n : -v;
        const mult = Array(n).fill(a).join(" \\times ");
        return numeric({
          prompt: inParen ? `$(-${a})^{${n}}$의 값을 구하세요.` : `$-${a}^{${n}}$의 값을 구하세요.`,
          answer: ans,
          hints: ["거듭제곱이 어디까지 붙는지 봐요. 괄호가 있으면 괄호 전체, 없으면 바로 앞의 수에만 붙어요.", inParen ? "음수를 곱한 횟수가 짝수인지 홀수인지로 부호를 정해요." : "먼저 거듭제곱을 계산하고, 그 앞에 −를 붙여요."],
          explain: inParen
            ? `$(-${a})^{${n}}$은 ${josa(`$-${a}$`, "을/를")} ${n}번 곱한 수예요. 음수를 ${n}번(${parity(n)}) 곱하니 부호는 ${n % 2 === 0 ? "+" : "−"}이고, 절댓값은 $${mult} = ${v}$이니 답은 ${josa(`$${ans}$`, "이에요/예요")}.`
            : `괄호가 없으니 거듭제곱은 ${a}에만 붙어요. $${a}^{${n}} = ${mult} = ${v}$이고 그 앞에 −를 붙여 ${josa(`$${ans}$`, "이에요/예요")}. $(-${a})^{${n}}$과는 다른 식이에요.`,
        });
      },
    },
    {
      id: "reciprocal",
      title: "역수 찾기",
      level: 2,
      make: (r) => {
        const n = r.int(1, 9);
        const d = r.int(1, 9);
        const s = r.bool(0.7) ? -1 : 1;
        need(n !== d && gcd(n, d) === 1);
        const t = (a: number, b: number) => `$${q(a, b, false)}$`;
        return choice(r, {
          prompt: `$${q(s * n, d, false)}$의 역수는 어느 것일까요?`,
          correct: t(s * d, n),
          wrong: [t(-s * d, n), t(-s * n, d), t(s * n, d)],
          hints: ["두 수의 곱이 1이 될 때, 한 수를 다른 수의 역수라고 해요.", "분모와 분자를 바꾸고, 부호는 그대로 둬요."],
          explain: `역수는 곱해서 1이 되는 수예요. 분모와 분자를 바꾸고 부호는 그대로 두면 $${q(s * n, d)} \\times ${q(s * d, n)} = 1$이 돼요. 부호까지 바꾸면 곱이 $-1$이 되어 버려요.`,
        });
      },
    },
    {
      id: "divide-by-fraction",
      title: "분수로 나누기",
      level: 2,
      make: (r) => {
        const k = r.nonzero(-12, 12);
        const c = r.int(1, 9);
        const d = r.int(2, 9);
        const s = r.bool(0.6) ? -1 : 1;
        need(c !== d && gcd(c, d) === 1 && Math.abs(k) > 1);
        // (나누어지는 수) = k × (s·c/d)
        const [an, ad] = reduce(k * s * c, d);
        need(an < 0 || s < 0);
        const first = q(an, ad);
        return numeric({
          prompt: `$${first} \\div ${q(s * c, d)}$의 값을 구하세요.`,
          answer: k,
          hints: ["나눗셈은 나누는 수의 역수를 곱하는 것으로 고쳐요.", "역수를 구할 때 부호는 바꾸지 않아요."],
          explain: `나누는 수의 역수를 곱하는 식으로 고치면 $${first} \\times ${q(s * d, c)}$ 꼴이 돼요. 두 수의 부호가 ${k > 0 ? "같으니 +" : "다르니 −"}이고, 절댓값끼리 곱하면 ${Math.abs(k)}이니 답은 ${josa(`$${k}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "rate-and-time",
      title: "변하는 빠르기와 시간",
      level: 2,
      make: (r) => {
        const kind = r.int(0, 2);
        const down = r.bool(0.7);
        const before = down ? r.bool(0.6) : true;
        const t = r.int(2, 9);
        const [rate, what, unit, timeUnit, verb, short] =
          kind === 0
            ? [r.int(2, 9), "수조의 물 높이", "cm", "분", down ? "낮아지고" : "높아지고", "물 높이"]
            : kind === 1
              ? [r.int(1, 4), "기온", "℃", "시간", down ? "내려가고" : "올라가고", "기온"]
              : [r.int(3, 15) * 2, "잠수함의 높이", "m", "분", down ? "낮아지고" : "높아지고", "높이"];
        const rv = down ? -rate : rate;
        const tv = before ? -t : t;
        const ans = rv * tv;
        return numeric({
          prompt: `${josa(what, "이/가")} 1${timeUnit}에 ${rate} ${unit}씩 ${verb} 있어요. 지금의 ${josa(short, "을/를")} 0 ${unit}라 할 때, ${t}${timeUnit} ${before ? "전" : "뒤"}의 ${josa(short, "을/를")} 부호가 있는 수로 나타내 보세요.`,
          answer: ans,
          unit,
          hints: [`1${timeUnit}마다 변하는 양을 부호가 있는 수로 쓰면 ${josa(`$${rv}$`, "이에요/예요")}.`, `${t}${timeUnit} ${before ? "전은" : "뒤는"} 시간으로 ${josa(`$${tv > 0 ? "+" : ""}${tv}$`, "이에요/예요")}. 두 수를 곱해요.`],
          explain: `1${timeUnit}마다 $${rv}$ ${unit}씩 변하고, ${t}${timeUnit} ${before ? "전은" : "뒤는"} $${tv > 0 ? "+" : ""}${tv}$${timeUnit}이에요. ${josa(`$${sp(rv)} \\times ${sp(tv)} = ${ans}$`, "이니/니")} 지금보다 ${Math.abs(ans)} ${unit} ${ans > 0 ? "높았어요" : before ? "낮았어요" : "낮아져요"}.`,
        });
      },
    },
    {
      id: "distributive",
      title: "분배법칙으로 쉽게 계산하기",
      level: 2,
      make: (r) => {
        const a = (r.bool(0.75) ? -1 : 1) * r.int(2, 12);
        const total = r.pick([10, 20, 50, 100]);
        const b = r.bool(0.6) ? r.int(2, total - 2) : total + r.int(1, 9);
        const c = total - b;
        need(a !== 10 && b !== c);
        const aFirst = r.bool();
        const term = (x: number) => (aFirst ? `${paren(a)} \\times ${paren(x)}` : `${paren(x)} \\times ${paren(a)}`);
        return numeric({
          prompt: `${josa(`$${term(b)} + ${term(c)}$`, "을/를")} 계산해 보세요.`,
          answer: a * total,
          hints: [`두 곱셈에 똑같이 곱해진 수 ${josa(`$${a}$`, "을/를")} 찾아요.`, `분배법칙을 거꾸로 써서 ${josa(`$${a}$`, "으로/로")} 묶으면 괄호 안이 간단해져요.`],
          explain: `두 곱셈에 모두 ${josa(`$${a}$`, "이/가")} 곱해져 있으니 분배법칙으로 묶어요. ${josa(`$${paren(a)} \\times (${b} ${signed(c)}) = ${paren(a)} \\times ${total} = ${a * total}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "mixed-order",
      title: "계산 순서 지키기",
      level: 3,
      make: (r) => {
        const kind = r.int(0, 3);
        const a = r.nonzero(-9, 9);
        let tex: string;
        let ans: number;
        let steps: string;
        if (kind === 0) {
          const b = r.int(2, 6);
          const c = r.nonzero(-9, 9);
          need(Math.abs(c) > 1 && (b * b) % c === 0 && Math.abs(c) !== b * b);
          const quo = (b * b) / c;
          ans = a - quo;
          tex = `${a} - (-${b})^{2} \\div ${paren(c)}`;
          steps = `거듭제곱부터 $(-${b})^{2} = ${b * b}$, 그다음 나눗셈 $${b * b} \\div ${paren(c)} = ${quo}$, 마지막으로 $${a} - ${paren(quo)} = ${ans}$`;
        } else if (kind === 1) {
          const b = r.pick([2, 3]);
          const c = r.nonzero(-4, 4);
          need(Math.abs(c) > 1);
          const p = -(b ** 3) * c;
          ans = a + p;
          tex = `${a} + (-${b})^{3} \\times ${paren(c)}`;
          steps = `거듭제곱부터 $(-${b})^{3} = ${-(b ** 3)}$, 그다음 곱셈 $(${-(b ** 3)}) \\times ${paren(c)} = ${p}$, 마지막으로 $${a} + ${paren(p)} = ${ans}$`;
        } else if (kind === 2) {
          const b = r.int(1, 8);
          const c = r.int(b + 1, 9);
          const d = r.int(2, 4);
          need(Math.abs(a) > 1);
          const p = a * (b - c);
          ans = p - d * d;
          tex = `${paren(a)} \\times (${b} - ${c}) - (-${d})^{2}`;
          steps = `거듭제곱 $(-${d})^{2} = ${d * d}$, 괄호 안 $${b} - ${c} = ${b - c}$, 그다음 곱셈 $${paren(a)} \\times (${b - c}) = ${p}$, 마지막으로 $${p} - ${d * d} = ${ans}$`;
        } else {
          const b = r.int(2, 5);
          const c = r.nonzero(-9, 9);
          const inner = a - b * b;
          need(Math.abs(c) > 1 && inner % c === 0 && inner !== 0);
          ans = inner / c;
          tex = `\\{${a} - (-${b})^{2}\\} \\div ${paren(c)}`;
          steps = `거듭제곱부터 $(-${b})^{2} = ${b * b}$, 중괄호 안 $${a} - ${b * b} = ${inner}$, 마지막으로 $${paren(inner)} \\div ${paren(c)} = ${ans}$`;
        }
        need(ans !== 0);
        return numeric({
          prompt: `${josa(`$${tex}$`, "을/를")} 계산해 보세요.`,
          answer: ans,
          hints: ["거듭제곱 → 괄호 안 → 곱셈과 나눗셈 → 덧셈과 뺄셈의 순서로 계산해요.", "음수를 빼거나 곱할 때는 괄호를 쳐서 부호를 놓치지 않게 해요."],
          explain: `${josa(steps, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "minus-one-powers",
      title: "−1의 거듭제곱",
      level: 3,
      make: (r) => {
        const ns = Array.from({ length: 3 }, () => r.int(2, 200));
        const ops = [1, r.bool() ? 1 : -1, r.bool() ? 1 : -1];
        need(new Set(ns).size === 3 && ops.includes(-1) && ns.some((n) => n % 2 === 1) && ns.some((n) => n % 2 === 0));
        const vals = ns.map((n) => (n % 2 === 0 ? 1 : -1));
        const ans = vals.reduce((acc, v, i) => acc + ops[i] * v, 0);
        const tex = ns.map((n, i) => `${i === 0 ? "" : ops[i] > 0 ? "+ " : "- "}(-1)^{${n}}`).join(" ");
        const sub = vals.map((v, i) => `${i === 0 ? "" : ops[i] > 0 ? "+ " : "- "}${sp(v)}`).join(" ");
        return numeric({
          prompt: `$${tex}$의 값을 구해 보세요.`,
          answer: ans,
          hints: ["$-1$을 짝수 번 곱하면 $1$, 홀수 번 곱하면 $-1$이에요.", "지수가 짝수인지 홀수인지만 보면 돼요."],
          explain: `$-1$을 짝수 번 곱하면 $1$, 홀수 번 곱하면 $-1$이에요. ${ns.map((n, i) => `$(-1)^{${n}} = ${vals[i]}$`).join(", ")}이니 ${josa(`$${sub} = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
