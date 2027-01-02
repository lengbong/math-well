import type { PracticeSet } from "@/content/types";
import { choice, frac, gcd, isPrime, josa, josaOnly, need, num, numeric, pickOne, term } from "@/lib/practice";

/** 소인수분해를 수식으로. 예: 12 → "2^2 \\times 3" */
function factorTex(n: number): string {
  const parts: string[] = [];
  for (let p = 2; n > 1; p++) {
    if (!isPrime(p) || n % p !== 0) continue;
    let e = 0;
    while (n % p === 0) {
      n /= p;
      e++;
    }
    parts.push(e === 1 ? `${p}` : `${p}^${e}`);
  }
  return parts.join(" \\times ");
}
const isSquare = (n: number) => Number.isInteger(Math.sqrt(n));

const TRUE_FALSE: { s: string; ok: boolean; why: string }[] = [
  { s: "$0$의 제곱근은 없어요.", ok: false, why: "$0^2 = 0$이니 $0$의 제곱근은 $0$ 하나예요. 제곱근이 없는 것은 음수예요." },
  { s: "음수의 제곱근은 없어요.", ok: true, why: "양수도 음수도 제곱하면 양수가 되고 $0^2 = 0$이에요. 제곱해서 음수가 되는 수는 없어요." },
  { s: "양수의 제곱근은 두 개이고, 두 수의 절댓값은 같아요.", ok: true, why: "양수 $a$의 제곱근은 $\\sqrt{a}$와 $-\\sqrt{a}$로, 부호만 다르고 절댓값이 같아요." },
  { s: "$\\sqrt{16}$의 제곱근은 $\\pm 2$예요.", ok: true, why: "$\\sqrt{16} = 4$예요. $4$의 제곱근은 $\\pm 2$이니 옳아요." },
  { s: "제곱근 $9$는 $\\pm 3$이에요.", ok: false, why: "'제곱근 $9$'는 $\\sqrt{9}$, 곧 양수인 $3$ 하나예요. $\\pm 3$은 '$9$의 제곱근'이에요." },
  { s: "$(-5)^2$의 제곱근은 $\\pm 5$예요.", ok: true, why: "$(-5)^2 = 25$이고, $25$의 제곱근은 $\\pm 5$예요." },
  { s: "$\\sqrt{(-3)^2}$은 $-3$과 같아요.", ok: false, why: "$(-3)^2 = 9$이고 $\\sqrt{9} = 3$이에요. 근호가 붙은 수는 음수가 될 수 없어요." },
  { s: "$-4$는 $16$의 제곱근이에요.", ok: true, why: "$(-4)^2 = 16$이니 $-4$도 $16$의 제곱근이에요." },
  { s: "$\\sqrt{25} = \\pm 5$예요.", ok: false, why: "$\\sqrt{25}$는 $25$의 양의 제곱근 하나만 가리켜서 $5$예요." },
  { s: "넓이가 $7$인 정사각형의 한 변의 길이는 $\\sqrt{7}$이에요.", ok: true, why: "한 변을 제곱하면 넓이 $7$이 되어야 하고 길이는 양수이니 $\\sqrt{7}$이에요." },
  { s: "$0.1$은 $0.01$의 제곱근이에요.", ok: true, why: "$0.1^2 = 0.01$이니 $0.1$은 $0.01$의 제곱근이에요." },
  { s: "$a > 0$일 때 $(-\\sqrt{a})^2 = -a$예요.", ok: false, why: "$-\\sqrt{a}$도 $a$의 제곱근이라 제곱하면 $a$예요. 음수를 제곱하면 양수가 돼요." },
  { s: "$-9$의 제곱근은 $-3$이에요.", ok: false, why: "$(-3)^2 = 9$라서 $-3$은 $9$의 제곱근이에요. 음수 $-9$의 제곱근은 없어요." },
  { s: "제곱해서 $5$가 되는 수는 $\\sqrt{5}$ 하나뿐이에요.", ok: false, why: "$(-\\sqrt{5})^2 = 5$이니 $-\\sqrt{5}$도 있어요. 모두 두 개예요." },
  { s: "$\\sqrt{36}$은 $36$의 양의 제곱근이에요.", ok: true, why: "기호 $\\sqrt{a}$는 $a$의 제곱근 가운데 양수인 것을 가리켜요. $\\sqrt{36} = 6$이에요." },
  { s: "$a < 0$일 때 $\\sqrt{a^2} = a$예요.", ok: false, why: "근호가 붙은 수는 $0$ 이상이어야 해요. $a$가 음수이면 $\\sqrt{a^2} = -a$예요." },
];

const set: PracticeSet = {
  conceptId: "m3-square-root",
  templates: [
    {
      id: "roots-of",
      title: "제곱근 구하기",
      level: 1,
      make: (r) => {
        const k = r.int(2, 15);
        const a = k * k;
        const kind = r.pick(["all", "pos", "neg"] as const);
        const forms = { all: `$\\pm ${k}$`, pos: `$${k}$`, neg: `$-${k}$` };
        const ask = { all: `$${a}$의 제곱근은`, pos: josa(`제곱근 $${a}$`, "은/는"), neg: `$${a}$의 음의 제곱근은` }[kind];
        const why = {
          all: `'$${a}$의 제곱근'은 제곱해서 ${josa(`$${a}$`, "이/가")} 되는 수 모두라서 ${josa(`$\\pm ${k}$`, "이에요/예요")}.`,
          pos: `'제곱근 $${a}$'${josaOnly(a, "은/는")}$\\sqrt{${a}}$, 곧 양수인 것 하나라서 ${josa(`$${k}$`, "이에요/예요")}.`,
          neg: `그 가운데 음수인 것은 ${josa(`$-${k}$`, "이에요/예요")}.`,
        }[kind];
        return choice(r, {
          prompt: `${ask} 어느 것일까요?`,
          correct: forms[kind],
          wrong: [forms.all, forms.pos, forms.neg, `$\\pm ${a % 2 === 0 ? a / 2 : a * 2}$`],
          hints: [`제곱해서 ${josa(`$${a}$`, "이/가")} 되는 수를 찾아요.`, "'$a$의 제곱근'은 두 개, '제곱근 $a$'는 양수 하나예요."],
          explain: `$${k}^2 = ${a}$, ${josa(`$(-${k})^2 = ${a}$`, "이에요/예요")}. ${why}`,
        });
      },
    },
    {
      id: "root-of-decimal-fraction",
      title: "소수·분수의 제곱근",
      level: 1,
      make: (r) => {
        const neg = r.bool();
        const s = neg ? -1 : 1;
        const signWord = neg ? "음수" : "양수";
        if (r.bool()) {
          const k = r.pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 15]);
          const x = k / 10;
          const a = num((k * k) / 100);
          return numeric({
            prompt: `$${a}$의 제곱근 가운데 **${signWord}**인 것을 소수로 답하세요.`,
            answer: s * x,
            hints: [`제곱해서 ${josa(`$${a}$`, "이/가")} 되는 수는 두 개예요.`, `${josa(`$${k}^2 = ${k * k}$`, "을/를")} 이용해요.`],
            explain: `$${num(x)}^2 = ${a}$이고 ${josa(`$(-${num(x)})^2 = ${a}$`, "이에요/예요")}. 그래서 $${a}$의 제곱근은 $${num(x)}$, $-${num(x)}$이고, ${signWord}인 것은 ${josa(`$${num(s * x)}$`, "이에요/예요")}.`,
          });
        }
        const q = r.int(2, 9);
        const p = r.int(1, 11);
        need(gcd(p, q) === 1 && p !== q);
        const big = frac(p * p, q * q).replace("frac", "dfrac");
        return numeric({
          prompt: `$${big}$의 제곱근 가운데 **${signWord}**인 것을 분수로 답하세요.`,
          answer: (s * p) / q,
          hints: ["분자와 분모가 각각 어떤 수의 제곱인지 봐요.", `$${p}^2 = ${p * p}$, ${josa(`$${q}^2 = ${q * q}$`, "이에요/예요")}.`],
          explain: `$\\left(${frac(p, q)}\\right)^2 = ${big}$이고 $\\left(-${frac(p, q)}\\right)^2 = ${big}$예요. 두 제곱근 가운데 ${signWord}인 것은 $${frac(s * p, q)}$${josaOnly(p, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "square-props",
      title: "제곱근의 성질로 계산하기",
      level: 1,
      make: (r) => {
        const mk = (type: number) => {
          if (type < 2) {
            const a = r.pick([2, 3, 5, 6, 7, 10, 11, 13]);
            return { tex: type === 0 ? `(\\sqrt{${a}})^2` : `(-\\sqrt{${a}})^2`, v: a, step: "" };
          }
          const b = r.int(2, 12);
          return type === 2
            ? { tex: `\\sqrt{${b}^2}`, v: b, step: "" }
            : { tex: `\\sqrt{(-${b})^2}`, v: b, step: ` = \\sqrt{${b * b}}` };
        };
        const [t1, t2] = r.sample([0, 1, 2, 3], 2);
        const [x, y] = [mk(t1), mk(t2)];
        const plus = r.bool();
        const ans = plus ? x.v + y.v : x.v - y.v;
        need(x.v !== y.v && ans !== 0);
        return numeric({
          prompt: `$${x.tex} ${plus ? "+" : "-"} ${y.tex}$의 값을 구해 보세요.`,
          answer: ans,
          hints: ["$\\sqrt{a}$와 $-\\sqrt{a}$는 제곱하면 모두 $a$예요.", "$\\sqrt{(-3)^2} = \\sqrt{9} = 3$처럼, 근호가 붙은 수는 음수가 되지 않아요."],
          explain: `$${x.tex}${x.step} = ${x.v}$이고 ${josa(`$${y.tex}${y.step} = ${y.v}$`, "이에요/예요")}. 그래서 ${josa(`$${x.v} ${plus ? "+" : "-"} ${y.v} = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "true-false",
      title: "제곱근의 뜻 바로 알기",
      level: 2,
      make: (r) => {
        const t = r.pick(TRUE_FALSE);
        return pickOne({
          prompt: `다음 설명은 옳을까요, 틀릴까요?\n\n${t.s}`,
          choices: ["옳아요", "틀려요"],
          correct: t.ok ? "옳아요" : "틀려요",
          hints: ["'$a$의 제곱근'과 기호 $\\sqrt{a}$가 가리키는 것이 어떻게 다른지 떠올려요."],
          explain: t.why,
        });
      },
    },
    {
      id: "count-below",
      title: "제곱근보다 작은 자연수",
      level: 2,
      make: (r) => {
        const n = r.int(5, 200);
        need(!isSquare(n));
        const k = Math.floor(Math.sqrt(n));
        return numeric({
          prompt: `$\\sqrt{${n}}$보다 작은 자연수는 모두 몇 개일까요?`,
          answer: k,
          unit: "개",
          hints: [`${josa(`$${n}$`, "이/가")} 어느 두 제곱수 사이에 있는지 찾아요.`, `$${k}^2 = ${k * k}$, ${josa(`$${k + 1}^2 = ${(k + 1) * (k + 1)}$`, "이에요/예요")}.`],
          explain: `${josa(`$${k * k} < ${n} < ${(k + 1) * (k + 1)}$`, "이라서/라서")} ${josa(`$${k} < \\sqrt{${n}} < ${k + 1}$`, "이에요/예요")}. $\\sqrt{${n}}$보다 작은 자연수는 $1$부터 $${k}$까지 $${k}$개예요.`,
        });
      },
    },
    {
      id: "largest-smallest",
      title: "크기 비교",
      level: 2,
      make: (r) => {
        const k = r.int(3, 9);
        const neg = r.bool(0.4);
        const big = r.bool();
        const up = r.int(1, 2 * k);
        const down = r.int(1, 2 * k - 2);
        const s = neg ? "-" : "";
        const items = [
          { tex: `${s}${k}`, sq: k * k, show: `${k}^2 = ${k * k}` },
          { tex: `${s}\\sqrt{${k * k + up}}`, sq: k * k + up, show: `(\\sqrt{${k * k + up}})^2 = ${k * k + up}` },
          { tex: `${s}\\sqrt{${k * k - down}}`, sq: k * k - down, show: `(\\sqrt{${k * k - down}})^2 = ${k * k - down}` },
          { tex: `${s}\\dfrac{${2 * k + 1}}{2}`, sq: k * k + k + 0.25, show: `\\left(\\dfrac{${2 * k + 1}}{2}\\right)^2 = ${num(k * k + k + 0.25)}` },
        ];
        // 양수끼리는 제곱이 큰 수가 크고, 음수끼리는 절댓값(제곱)이 큰 수가 작다
        const sorted = [...items].sort((a, b) => a.sq - b.sq);
        const wantBigSquare = big !== neg;
        const ans = wantBigSquare ? sorted[3] : sorted[0];
        return choice(r, {
          prompt: `다음 가운데 가장 ${big ? "큰" : "작은"} 수는 어느 것일까요?\n\n${r.shuffle(items).map((i) => `$${i.tex}$`).join(", ")}`,
          correct: `$${ans.tex}$`,
          wrong: items.filter((i) => i !== ans).map((i) => `$${i.tex}$`),
          hints: [neg ? "먼저 절댓값끼리 비교해요. 음수는 절댓값이 클수록 작아요." : "양수끼리는 제곱한 값이 큰 수가 더 커요.", `$${k} = \\sqrt{${k * k}}$처럼 근호를 씌운 꼴로 바꿔 근호 안을 비교해요.`],
          explain:
            `${neg ? "절댓값을 " : ""}제곱하면 ${items.map((i) => `$${i.show}$`).join(", ")}예요. ` +
            (neg ? `음수끼리는 절댓값이 ${big ? "작을수록 커요" : "클수록 작아요"}. ` : `양수끼리는 제곱이 클수록 커요. `) +
            `그래서 가장 ${big ? "큰" : "작은"} 수는 ${neg ? "절댓값의 " : ""}제곱이 $${num(ans.sq)}$인 $${ans.tex}$ 쪽이에요.`,
        });
      },
    },
    {
      id: "sqrt-of-square",
      title: "√(a²) 간단히 하기",
      level: 2,
      make: (r) => {
        if (r.bool()) {
          const c = r.pick([-7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7]);
          const pos = r.bool();
          const res = pos ? Math.abs(c) : -Math.abs(c);
          const inner = term(c, "a");
          return choice(r, {
            prompt: `$a ${pos ? ">" : "<"} 0$일 때 $\\sqrt{(${inner})^2}$을 간단히 하면 어느 것일까요?`,
            correct: `$${term(res, "a")}$`,
            wrong: [`$${term(-res, "a")}$`, `$${c * c}a^2$`, `$${term(c * c, "a")}$`, `$${term(-c * c, "a")}$`],
            hints: [`먼저 $${inner}$가 양수인지 음수인지 따져요.`, "$\\sqrt{A^2}$은 $A \\ge 0$이면 $A$, $A < 0$이면 $-A$예요."],
            explain: `$a ${pos ? ">" : "<"} 0$이면 $${inner}$는 ${c > 0 === pos ? "양수" : "음수"}예요. 근호가 붙은 수는 $0$ 이상이어야 하므로 $\\sqrt{(${inner})^2} = ${c > 0 === pos ? inner : `-(${inner}) = ${term(res, "a")}`}$예요.`,
          });
        }
        const k = r.int(1, 9);
        const gt = r.bool();
        return choice(r, {
          prompt: `$a ${gt ? ">" : "<"} ${k}$일 때 $\\sqrt{(a - ${k})^2}$을 간단히 하면 어느 것일까요?`,
          correct: gt ? `$a - ${k}$` : `$-a + ${k}$`,
          wrong: [`$a - ${k}$`, `$-a + ${k}$`, `$a + ${k}$`, `$-a - ${k}$`],
          hints: [`${josa(`$a - ${k}$`, "이/가")} 양수인지 음수인지 따져요.`, "$\\sqrt{A^2}$은 $A \\ge 0$이면 $A$, $A < 0$이면 $-A$예요."],
          explain: gt
            ? `$a > ${k}$이면 $a - ${k} > 0$이에요. 그래서 ${josa(`$\\sqrt{(a - ${k})^2} = a - ${k}$`, "이에요/예요")}.`
            : `$a < ${k}$이면 $a - ${k} < 0$이에요. 근호가 붙은 수는 $0$ 이상이어야 하므로 ${josa(`$\\sqrt{(a - ${k})^2} = -(a - ${k}) = -a + ${k}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "make-natural-mul",
      title: "곱해서 자연수 만들기",
      level: 3,
      make: (r) => {
        const s = r.int(2, 6);
        const f = r.pick([2, 3, 5, 6, 7, 10, 11, 13, 14, 15]);
        const n = s * s * f;
        need(n <= 200);
        const odd = [2, 3, 5, 7, 11, 13].filter((p) => f % p === 0);
        return numeric({
          prompt: `$\\sqrt{${n}x}$가 자연수가 되도록 하는 가장 작은 자연수 $x$를 구해 보세요.`,
          answer: f,
          hints: [`${josa(`$${n}$`, "을/를")} 소인수분해해요.`, `$${n}x$가 제곱수가 되려면 소인수의 지수가 모두 짝수여야 해요.`],
          explain: `소인수분해하면 $${n} = ${factorTex(n)}$. 지수가 홀수인 소인수 ${odd.map((p) => `$${p}$`).join(", ")}${josaOnly(odd[odd.length - 1], "을/를")} ${odd.length > 1 ? "하나씩" : "하나"} 더 곱하면 지수가 모두 짝수가 돼요. ${josa(`$x = ${f}$`, "이면/면")} $${n} \\times ${f} = ${n * f} = ${s * f}^2$이라 ${josa(`$\\sqrt{${n * f}} = ${s * f}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "make-natural-sub",
      title: "빼서 자연수 만들기",
      level: 3,
      make: (r) => {
        const n = r.int(20, 150);
        const m = Math.floor(Math.sqrt(n - 1));
        const squares = Array.from({ length: m }, (_, i) => (i + 1) * (i + 1));
        const list = m <= 5 ? squares.join(", ") : `${squares.slice(0, 3).join(", ")}, \\cdots, ${squares[m - 1]}`;
        if (r.bool()) {
          return numeric({
            prompt: `$\\sqrt{${n} - x}$가 자연수가 되도록 하는 자연수 $x$는 모두 몇 개일까요?`,
            answer: m,
            unit: "개",
            hints: [`$${n} - x$가 제곱수여야 해요.`, `$${n}$보다 작은 제곱수를 모두 세어요.`],
            explain: `$${n} - x$는 $${n}$보다 작은 제곱수여야 해요. 그런 제곱수는 ${josa(`$${list}$`, "으로/로")} $${m}$개이고, 제곱수마다 $x$가 하나씩 정해지니 $x$도 $${m}$개예요.`,
          });
        }
        return numeric({
          prompt: `$\\sqrt{${n} - x}$가 자연수가 되도록 하는 자연수 $x$ 가운데 가장 작은 수를 구해 보세요.`,
          answer: n - m * m,
          hints: [`$${n} - x$가 제곱수여야 해요.`, `$x$가 가장 작으려면 $${n} - x$가 $${n}$보다 작은 제곱수 가운데 가장 커야 해요.`],
          explain: `$${n} - x$는 $${n}$보다 작은 제곱수여야 해요. 그 가운데 가장 큰 것은 ${josa(`$${m}^2 = ${m * m}$`, "이에요/예요")}.${josa(`$${n} - x = ${m * m}$`, "이면/면")} ${josa(`$x = ${n - m * m}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
