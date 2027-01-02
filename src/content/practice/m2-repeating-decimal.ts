import type { PracticeSet } from "@/content/types";
import { choice, gcd, josa, josaOnly, need, numeric, pickOne, type Rng } from "@/lib/practice";

/** 순환소수: 정수 부분, 순환하지 않는 부분, 순환마디(숫자 글자열) */
interface Rep {
  int: number;
  pre: string;
  rep: string;
}
/** 점 찍은 표기. 예: { int: 0, pre: "2", rep: "53" } → 0.2\dot{5}\dot{3} */
function dots({ int, pre, rep }: Rep): string {
  const body = rep.length === 1 ? `\\dot{${rep}}` : `\\dot{${rep[0]}}${rep.slice(1, -1)}\\dot{${rep[rep.length - 1]}}`;
  return `${int}.${pre}${body}`;
}
/** 소수점 아래 n자리까지 늘어놓은 글자열 */
const digitsOf = ({ pre, rep }: Rep, n: number) => (pre + rep.repeat(Math.ceil(n / rep.length) + 1)).slice(0, n);
/** 0.2535353⋯ 꼴 */
const spelled = (x: Rep) => `${x.int}.${x.pre}${x.rep.repeat(x.rep.length === 1 ? 4 : 3)}\\cdots`;
const sameValue = (a: Rep, b: Rep) => a.int === b.int && digitsOf(a, 40) === digitsOf(b, 40);
/** n ÷ d를 나눠 순환소수로(나누어떨어지면 rep는 빈 글자) */
function divide(n: number, d: number): Rep {
  const int = Math.floor(n / d);
  let rem = n % d;
  const seen = new Map<number, number>();
  let out = "";
  while (rem !== 0 && !seen.has(rem)) {
    seen.set(rem, out.length);
    rem *= 10;
    out += Math.floor(rem / d);
    rem %= d;
  }
  if (rem === 0) return { int, pre: out, rep: "" };
  const at = seen.get(rem)!;
  return { int, pre: out.slice(0, at), rep: out.slice(at) };
}
/** 2와 5를 모두 걷어 낸 나머지(1이면 유한소수가 되는 분모) */
function strip25(d: number): number {
  while (d % 2 === 0) d /= 2;
  while (d % 5 === 0) d /= 5;
  return d;
}
const isFinite = (n: number, d: number) => strip25(d / gcd(n, d)) === 1;
/** 소인수분해 표기. 예: 40 → 2^{3} \times 5 */
function factorTex(n: number): string {
  const parts: string[] = [];
  for (let p = 2; n > 1; p++) {
    let k = 0;
    while (n % p === 0) {
      n /= p;
      k++;
    }
    if (k) parts.push(k === 1 ? `${p}` : `${p}^{${k}}`);
  }
  return parts.join(" \\times ");
}
const primesOf = (n: number) => [2, 3, 5, 7, 11, 13].filter((p) => n % p === 0);
/** "40 = 2^3 × 5" (소수면 수만) */
const factored = (n: number) => (factorTex(n) === String(n) ? String(n) : `${n} = ${factorTex(n)}`);
const dfrac = (n: number, d: number) => `\\dfrac{${n}}{${d}}`;
/** d와 서로소인 분자(1 이상 d 미만) */
function coprimeNum(r: Rng, d: number): number {
  for (;;) {
    const n = r.int(1, d - 1);
    if (gcd(n, d) === 1) return n;
  }
}
const digit = (r: Rng) => String(r.int(0, 9));

const FINITE_DENS = [4, 8, 16, 20, 25, 32, 40, 50, 80, 125];
const INFINITE_DENS = [6, 12, 14, 15, 18, 22, 24, 28, 30, 35, 36, 45, 55, 60, 75];

const OX: { s: string; ok: boolean; why: string }[] = [
  { s: "모든 유한소수는 유리수예요.", ok: true, why: "유한소수는 분모가 10, 100, 1000… 인 분수로 고칠 수 있으니 유리수예요." },
  { s: "모든 순환소수는 유리수예요.", ok: true, why: "순환소수는 분수로 나타낼 수 있는 수라서 유리수예요." },
  { s: "모든 무한소수는 순환소수예요.", ok: false, why: "순환하지 않는 무한소수도 있어요. 순환소수는 무한소수 가운데 일부예요." },
  { s: "분수를 소수로 나타내면 유한소수 아니면 순환소수가 돼요.", ok: true, why: "나머지의 종류가 유한해서, 0이 나오지 않으면 언젠가 같은 나머지가 다시 나와 순환해요." },
  { s: "순환소수는 무한소수예요.", ok: true, why: "순환소수는 같은 숫자 배열이 끝없이 되풀이되는 무한소수예요." },
  { s: "기약분수의 분모에 소인수 3이 있으면 유한소수로 나타낼 수 없어요.", ok: true, why: "기약분수의 분모에 2나 5가 아닌 소인수가 있으면 분모를 10의 거듭제곱으로 만들 수 없어요." },
  { s: "분모에 소인수 3이 있는 분수는 언제나 순환소수가 돼요.", ok: false, why: "$\\dfrac{6}{15} = \\dfrac{2}{5} = 0.4$처럼 약분하면 3이 사라지는 분수도 있어요. 기약분수로 고친 다음 분모를 봐요." },
  { s: "기약분수의 분모의 소인수가 2뿐이면 유한소수로 나타낼 수 있어요.", ok: true, why: "분모의 소인수가 2나 5뿐이면 분자와 분모에 알맞은 수를 곱해 분모를 10의 거듭제곱으로 만들 수 있어요." },
  { s: "$0.3555\\cdots$의 순환마디는 35예요.", ok: false, why: "되풀이되는 것은 5뿐이에요. 3은 한 번만 나오니 순환마디는 5예요." },
  { s: "$2.132132\\cdots$의 순환마디는 213이에요.", ok: false, why: "순환마디는 소수점 아래에서 찾아요. 소수점 아래 132가 되풀이되니 순환마디는 132예요." },
  { s: "7로 나누는 나눗셈이 나누어떨어지지 않을 때, 나올 수 있는 나머지는 6가지뿐이에요.", ok: true, why: "7로 나눈 나머지는 0부터 6까지인데 0은 나오지 않으니 1부터 6까지 6가지예요." },
  { s: "나눗셈에서 나머지가 0이 되면 몫은 유한소수예요.", ok: true, why: "나머지가 0이 되면 나눗셈이 끝나서 소수점 아래 숫자가 유한 번만 나와요." },
  { s: "유한소수로 나타낼 수 없는 분수는 유리수가 아니에요.", ok: false, why: "분수로 나타낼 수 있으면 유리수예요. $\\dfrac{1}{3}$은 순환소수가 되지만 유리수예요." },
  { s: "$0.1666\\cdots$을 점을 찍어 나타내면 $0.\\dot{1}\\dot{6}$이에요.", ok: false, why: "되풀이되는 것은 6뿐이니 $0.1\\dot{6}$이에요. $0.\\dot{1}\\dot{6}$은 $0.161616\\cdots$이에요." },
];

const set: PracticeSet = {
  conceptId: "m2-repeating-decimal",
  templates: [
    {
      id: "dot-notation",
      title: "순환소수에 점 찍기",
      level: 1,
      make: (r) => {
        const int = r.pick([0, 0, 0, 1, 2, 3]);
        const pre = Array.from({ length: r.pick([0, 1, 1, 2]) }, () => digit(r)).join("");
        const rep = Array.from({ length: r.pick([1, 2, 2, 3]) }, () => digit(r)).join("");
        need(new Set(rep).size > 1 || rep.length === 1, "순환마디가 더 짧아짐");
        need(rep !== "0" && rep !== "9");
        need(pre === "" || pre[pre.length - 1] !== rep[rep.length - 1], "순환이 더 일찍 시작됨");
        const x: Rep = { int, pre, rep };
        const all = pre + rep;
        const cands: Rep[] = [
          { int, pre: "", rep: all },
          { int, pre: all.slice(0, -1), rep: all.slice(-1) },
          { int, pre: pre + rep[0], rep: rep.slice(1) + rep[0] },
          { int, pre, rep: rep + rep[0] },
          { int, pre: "", rep: all + rep[0] },
          { int, pre: all, rep: rep[0] },
        ].filter((c) => c.rep.length >= 1 && c.rep.length <= 4 && !sameValue(c, x));
        const wrong = cands.map((c) => `$${dots(c)}$`);
        if (int > 0 && pre === "" && rep.length > 1) wrong.unshift(`$\\dot{${int}}.${rep.slice(0, -2)}\\dot{${rep[rep.length - 2]}}$`);
        return choice(r, {
          prompt: `순환소수 $${spelled(x)}$을 점을 찍어 바르게 나타낸 것은 어느 것일까요?`,
          correct: `$${dots(x)}$`,
          wrong,
          hints: ["소수점 아래에서 되풀이되는 가장 짧은 토막(순환마디)을 찾아요.", "순환마디의 양 끝 숫자 위에만 점을 찍어요."],
          explain: `소수점 아래에서 ${pre ? `${pre} 다음부터 ` : ""}${josa(rep, "이/가")} 되풀이되니 순환마디는 ${josa(rep, "이에요/예요")}. 순환마디의 ${rep.length === 1 ? "숫자" : "양 끝 숫자"} 위에 점을 찍으면 ${josa(`$${dots(x)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "finite-or-infinite",
      title: "유한소수일까, 순환소수일까",
      level: 1,
      make: (r) => {
        const finite = r.bool();
        const d = r.pick(finite ? FINITE_DENS : INFINITE_DENS);
        const n = coprimeNum(r, d);
        const bad = strip25(d);
        return pickOne({
          prompt: `기약분수 $${dfrac(n, d)}$${josaOnly(n, "을/를")} 소수로 나타내면 유한소수일까요, 순환소수일까요?`,
          choices: ["유한소수", "순환소수"],
          correct: finite ? "유한소수" : "순환소수",
          hints: [`분모 ${josa(d, "을/를")} 소인수분해해 보세요.`, "기약분수의 분모의 소인수가 2나 5뿐이면 유한소수가 돼요."],
          explain: finite
            ? `${josa(`$${d} = ${factorTex(d)}$`, "이라서/라서")} 분모의 소인수가 2나 5뿐이에요. 분모를 10의 거듭제곱으로 만들 수 있으니 유한소수예요.`
            : `${josa(`$${d} = ${factorTex(d)}$`, "이라서/라서")} 분모에 2나 5가 아닌 소인수 ${josa(primesOf(bad).join(", "), "이/가")} 있어요. 분모를 10의 거듭제곱으로 만들 수 없으니 순환소수예요.`,
        });
      },
    },
    {
      id: "remainder-count",
      title: "나머지의 가짓수",
      level: 1,
      make: (r) => {
        const d = r.pick([7, 11, 13, 17, 19, 21, 23, 27, 29, 31, 37, 41, 43, 47, 49]);
        const askPeriod = r.bool();
        return numeric({
          prompt: askPeriod
            ? `분모가 ${d}인 기약분수를 소수로 나타내었더니 순환소수가 되었어요. 이 순환소수의 순환마디는 **최대** 몇 자리일까요?`
            : `어떤 자연수를 ${josa(d, "으로/로")} 나누는 나눗셈이 나누어떨어지지 않아요. 이 나눗셈을 계속할 때 나올 수 있는 **서로 다른 나머지**는 최대 몇 가지일까요?`,
          answer: d - 1,
          unit: askPeriod ? "자리" : "가지",
          hints: [`${josa(d, "으로/로")} 나눈 나머지는 ${d}보다 작아요.`, "나누어떨어지지 않으니 나머지 0은 나오지 않아요."],
          explain: `${josa(d, "으로/로")} 나눈 나머지는 0부터 ${d - 1}까지인데, 0은 나오지 않으니 최대 ${d - 1}가지예요.${
            askPeriod ? ` 같은 나머지가 다시 나오면 몫도 되풀이되니 순환마디는 ${d - 1}자리를 넘을 수 없어요.` : ""
          }`,
        });
      },
    },
    {
      id: "nth-digit",
      title: "소수점 아래 n번째 자리",
      level: 2,
      make: (r) => {
        const d = r.pick([7, 7, 13, 13, 37, 27, 41, 11]);
        const n = coprimeNum(r, d);
        const x = divide(n, d);
        const L = x.rep.length;
        const k = r.int(20, 99);
        need(k % 10 !== 0 || r.bool(0.3));
        const pos = k % L === 0 ? L : k % L;
        const q = (k - (k % L === 0 ? L : k % L)) / L;
        return numeric({
          prompt: `${josa(`$${dfrac(n, d)} = ${dots(x)}$`, "이에요/예요")}. 소수점 아래 **${k}번째 자리**의 숫자는 무엇일까요?`,
          answer: Number(x.rep[pos - 1]),
          hints: ["순환마디는 몇 자리인가요?", `${josa(k, "을/를")} 순환마디의 길이 ${josa(L, "으로/로")} 나눈 나머지를 구해 보세요.`],
          explain:
            `순환마디 ${josa(x.rep, "은/는")} ${L}자리예요. ` +
            (k % L === 0
              ? `$${k} = ${L} \\times ${k / L}$로 나누어떨어지니 ${k}번째 자리는 순환마디의 마지막 숫자인 ${josa(x.rep[pos - 1], "이에요/예요")}.`
              : `$${k} = ${L} \\times ${q} + ${pos}$이므로 ${k}번째 자리는 순환마디의 ${pos}번째 숫자인 ${josa(x.rep[pos - 1], "이에요/예요")}.`),
        });
      },
    },
    {
      id: "fraction-to-decimal",
      title: "분수를 순환소수로",
      level: 2,
      make: (r) => {
        const d = r.pick([3, 6, 9, 11, 12, 15, 18, 22, 30, 33, 45]);
        const n = coprimeNum(r, d);
        const x = divide(n, d);
        const all = x.pre + x.rep;
        const cands: Rep[] = [
          { int: 0, pre: "", rep: all },
          { int: 0, pre: all.slice(0, -1), rep: all.slice(-1) },
          { int: 0, pre: x.pre + x.rep[0], rep: x.rep.slice(1) + x.rep[0] },
          { int: 0, pre: x.pre, rep: x.rep + x.rep[0] },
          { int: 0, pre: all, rep: x.rep[0] },
          { int: 0, pre: x.pre + "0", rep: x.rep },
          { int: 0, pre: x.pre.slice(0, -1), rep: x.rep },
        ].filter((c) => !sameValue(c, x) && c.rep !== "0" && c.rep !== "9");
        return choice(r, {
          prompt: `$${dfrac(n, d)}$${josaOnly(n, "을/를")} 순환소수로 바르게 나타낸 것은 어느 것일까요?`,
          correct: `$${dots(x)}$`,
          wrong: cands.map((c) => `$${dots(c)}$`),
          hints: [`${josa(`$${n} \\div ${d}$`, "을/를")} 직접 나눠 보세요.`, "같은 나머지가 다시 나오면 그 사이의 몫이 순환마디예요."],
          explain: `$${n} \\div ${d} = ${spelled(x)}$이에요. ${x.pre ? `${x.pre} 다음부터 ` : "소수점 바로 아래부터 "}${josa(x.rep, "이/가")} 되풀이되니 ${josa(`$${dots(x)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "reduce-first",
      title: "약분하고 판단하기",
      level: 2,
      make: (r) => {
        const mk = () => {
          for (;;) {
            const finite = r.bool();
            const d = r.pick([4, 5, 8, 10, 20, 25, 40]) * r.pick([3, 7, 9, 11, 13]);
            const n = finite ? strip25(d) * r.int(1, 6) : r.int(2, 30);
            if (n < d && d <= 150 && isFinite(n, d) === finite) return { n, d };
          }
        };
        const fs = [mk(), mk(), mk(), mk()];
        need(new Set(fs.map((f) => `${f.n}/${f.d}`)).size === 4);
        const cnt = fs.filter((f) => isFinite(f.n, f.d)).length;
        need(cnt >= 1 && cnt <= 3);
        const why = (f: { n: number; d: number }) => {
          const g = gcd(f.n, f.d);
          const rd = f.d / g;
          return `$${dfrac(f.n, f.d)}${g > 1 ? ` = ${dfrac(f.n / g, rd)}` : ""}$의 분모는 $${factored(rd)}$`;
        };
        const fin = fs.filter((f) => isFinite(f.n, f.d));
        const inf = fs.filter((f) => !isFinite(f.n, f.d));
        return numeric({
          prompt: `분수 ${fs.map((f) => `$${dfrac(f.n, f.d)}$`).join(", ")} 가운데 유한소수로 나타낼 수 있는 것은 모두 몇 개일까요?`,
          answer: cnt,
          unit: "개",
          hints: ["분모만 보고 바로 판단하면 안 돼요. 먼저 기약분수로 고쳐요.", "약분한 다음 분모의 소인수가 2나 5뿐인지 봐요."],
          explain: `${josa(fin.map(why).join(", "), "이라서/라서")} 유한소수가 돼요. ${josa(inf.map(why).join(", "), "이라서/라서")} 2나 5가 아닌 소인수가 남아 유한소수가 될 수 없어요. 그래서 ${cnt}개예요.`,
        });
      },
    },
    {
      id: "smallest-numerator",
      title: "유한소수로 만드는 가장 작은 분자",
      level: 2,
      make: (r) => {
        const base = r.pick([2, 4, 5, 8, 10, 20, 25, 40, 50]);
        const m = r.pick([3, 7, 9, 11, 13, 21, 33]);
        const d = base * m;
        const shown = r.bool() ? factorTex(d) : String(d);
        const v = r.pick(["a", "x"]);
        return numeric({
          prompt: `$\\dfrac{${v}}{${shown}}$${josaOnly(v, "을/를")} 유한소수로 나타낼 수 있게 하는 **가장 작은 자연수** $${v}$를 구하세요.`,
          answer: m,
          hints: [shown === String(d) ? `분모 ${josa(d, "을/를")} 소인수분해해 보세요.` : "분모의 소인수 가운데 2나 5가 아닌 것을 찾아요.", "2나 5가 아닌 소인수가 모두 약분되어 사라져야 해요."],
          explain: `${josa(`$${d} = ${factorTex(d)}$`, "이에요/예요")}. 분모에 2와 5만 남으려면 분자가 $${factorTex(m)}${m === 3 || m === 7 || m === 11 || m === 13 ? "" : ` = ${m}`}$의 배수여야 해요. 가장 작은 자연수는 ${josa(m, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "true-false",
      title: "옳은 설명일까",
      level: 2,
      make: (r) => {
        const q = r.pick(OX);
        return pickOne({
          prompt: `다음 설명이 옳으면 ○, 옳지 않으면 ×를 고르세요.\n\n${q.s}`,
          choices: ["○", "×"],
          correct: q.ok ? "○" : "×",
          hints: ["유한소수, 무한소수, 순환소수, 유리수의 뜻을 하나씩 떠올려 보세요."],
          explain: `${q.ok ? "옳아요." : "옳지 않아요."} ${q.why}`,
        });
      },
    },
    {
      id: "multiply-to-finite",
      title: "곱해서 유한소수 만들기",
      level: 3,
      make: (r) => {
        const base = r.pick([2, 4, 5, 8, 10, 20, 25]);
        const m = r.pick([3, 7, 9, 21, 27, 33, 49, 63]);
        const d = base * m;
        const n = r.int(2, 40);
        need(n < d && d <= 400 && n % 2 !== 0 && n % 5 !== 0);
        const g = gcd(n, d);
        const rd = d / g;
        const ans = strip25(rd);
        need(ans > 1 && g > 1 && ans !== m, "약분을 해야 답이 달라지는 문제만");
        return numeric({
          prompt: `$${dfrac(n, d)} \\times a$를 유한소수로 나타낼 수 있게 하는 **가장 작은 자연수** $a$를 구하세요.`,
          answer: ans,
          hints: ["먼저 기약분수로 고쳐요.", "약분한 다음 분모에 남은, 2나 5가 아닌 소인수를 $a$로 없애요."],
          explain: `$${dfrac(n, d)} = ${dfrac(n / g, rd)}$이고 ${josa(`$${rd} = ${factorTex(rd)}$`, "이에요/예요")}. 분모에 2와 5만 남으려면 $a$가 ${ans}의 배수여야 하니, 가장 작은 자연수는 ${josa(ans, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "count-finite",
      title: "유한소수의 개수 세기",
      level: 3,
      make: (r) => {
        const d = r.pick([12, 15, 24, 28, 30, 35, 36, 42, 45, 48, 60, 66, 70, 84, 90]);
        const m = strip25(d);
        const cnt = d / m - 1;
        return numeric({
          prompt: `분모가 ${d}인 분수 $\\dfrac{1}{${d}}, \\dfrac{2}{${d}}, \\dfrac{3}{${d}}, \\cdots, \\dfrac{${d - 1}}{${d}}$ 가운데 유한소수로 나타낼 수 있는 것은 모두 몇 개일까요?`,
          answer: cnt,
          unit: "개",
          hints: [`${josa(`$${d} = ${factorTex(d)}$`, "이에요/예요")}. 어떤 소인수가 약분되어 사라져야 할까요?`, `분자가 ${m}의 배수여야 해요. 1부터 ${d - 1}까지에 ${m}의 배수는 몇 개인가요?`],
          explain: `${josa(`$${d} = ${factorTex(d)}$`, "이므로/므로")} 분자가 ${m}의 배수여야 분모에 2와 5만 남아요. 1부터 ${d - 1}까지의 수 가운데 ${m}의 배수는 ${cnt === 1 ? `${m} 하나뿐이에요. 그래서 1개예요.` : `${Array.from({ length: Math.min(cnt, 3) }, (_, i) => m * (i + 1)).join(", ")}${cnt > 3 ? `, …, ${m * cnt}` : ""}의 ${cnt}개예요.`}`,
        });
      },
    },
  ],
};
export default set;
