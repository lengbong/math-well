import type { PracticeSet } from "@/content/types";
import { josa, linear, need, num, numeric, paren } from "@/lib/practice";

/** 문장 끝: …이에요/예요 */
const E = (s: string) => josa(s, "이에요/예요");
const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
const comb = (n: number, r: number): number => (r < 0 || r > n ? 0 : fact(n) / (fact(r) * fact(n - r)));
const cTex = (n: number | string, r: number | string) => `\\,_{${n}}\\mathrm{C}_{${r}}`;
/** 문자의 거듭제곱. 지수 0은 빈 글자, 1은 문자만 */
const pw = (v: string, e: number) => (e === 0 ? "" : e === 1 ? v : `${v}^{${e}}`);
/** 다항식의 곱(계수는 낮은 차수부터) */
const mul = (p: number[], q: number[]) => {
  const out = Array(p.length + q.length - 1).fill(0) as number[];
  p.forEach((a, i) => q.forEach((b, j) => (out[i + j] += a * b)));
  return out;
};
/** (ax + b)^n을 실제로 전개한 계수(낮은 차수부터) */
const expand = (a: number, b: number, n: number) => Array.from({ length: n }).reduce<number[]>((acc) => mul(acc, [b, a]), [1]);
/** 공식으로 구한 값이 실제로 전개한 값과 다르면 틀을 잘못 쓴 것이다 */
function same(formula: number, actual: number): number {
  if (formula !== actual) throw new Error(`공식 ${formula} ≠ 실제로 전개한 값 ${actual}`);
  return formula;
}
/** 곱셈식: 1은 빼고, 음수는 괄호 */
const product = (xs: number[]) => xs.map((x, i) => (i === 0 ? num(x) : paren(x))).join(" \\times ");
/** nCa + nCb + ⋯ 꼴의 합(항이 많으면 가운데를 줄인다) */
function sumTex(n: number, rs: number[]): string {
  const t = rs.map((k) => cTex(n, k));
  return t.length <= 4 ? t.join(" + ") : `${t.slice(0, 3).join(" + ")} + \\cdots + ${t[t.length - 1]}`;
}

const set: PracticeSet = {
  conceptId: "h2-binomial-theorem",
  templates: [
    {
      id: "ab-coefficient",
      title: "(a+b)ⁿ의 계수",
      level: 1,
      make: (r) => {
        const n = r.int(4, 9);
        const k = r.int(1, n - 1);
        const ans = same(comb(n, k), expand(1, 1, n)[k]);
        const termTex = `${pw("a", n - k)}${pw("b", k)}`;
        return numeric({
          prompt: `$(a+b)^{${n}}$을 전개할 때 $${termTex}$의 계수를 구하세요.`,
          answer: ans,
          hints: [`괄호 ${n}개 중 $b$를 고를 괄호 ${k}개를 정하는 방법의 수예요.`, `${josa(`$${cTex(n, k)}$`, "을/를")} 계산해요.`],
          explain: `괄호 ${n}개 중 $b$를 고를 괄호 ${k}개를 정하면 $${termTex}$ 항이 만들어져요. 그래서 계수는 ${E(`$${cTex(n, k)} = ${ans}$`)}.`,
        });
      },
    },
    {
      id: "pascal-next-row",
      title: "파스칼의 삼각형 다음 줄",
      level: 1,
      make: (r) => {
        const n = r.int(4, 8);
        const k = r.int(2, n - 1);
        const row = Array.from({ length: n + 1 }, (_, i) => comb(n, i));
        const ans = same(row[k - 1] + row[k], comb(n + 1, k));
        const termTex = `${pw("a", n + 1 - k)}${pw("b", k)}`;
        return numeric({
          prompt: `파스칼의 삼각형에서 $(a+b)^{${n}}$의 계수가 놓인 줄은 ${row.join(", ")}이에요. $(a+b)^{${n + 1}}$에서 $${termTex}$의 계수를 구하세요.`,
          answer: ans,
          hints: ["다음 줄의 수는 바로 위 두 수의 합이에요.", `다음 줄은 1, ${row[0] + row[1]}, …로 시작해요. $b$가 ${k}번 곱해진 항은 왼쪽에서 ${k + 1}번째예요.`],
          explain: `다음 줄의 ${k + 1}번째 수는 윗줄의 ${k}번째 수 ${josa(row[k - 1], "과/와")} ${k + 1}번째 수 ${row[k]}의 합이에요. ${E(`$${row[k - 1]} + ${row[k]} = ${ans}$`)}. 조합으로 계산해도 ${E(`$${cTex(n + 1, k)} = ${ans}$`)}.`,
        });
      },
    },
    {
      id: "picks-and-terms",
      title: "고르는 방법의 수와 항의 개수",
      level: 1,
      make: (r) => {
        const n = r.int(3, 10);
        const picks = r.bool();
        return numeric({
          prompt: picks
            ? `$(a+b)^{${n}}$은 $(a+b)$를 ${n}번 곱한 것이에요. 괄호마다 $a$, $b$ 중 하나씩 골라 곱하는 방법은 모두 몇 가지일까요?`
            : `$(a+b)^{${n}}$을 전개해서 같은 항끼리 모아 정리하면 서로 다른 항은 모두 몇 개일까요?`,
          answer: picks ? 2 ** n : n + 1,
          unit: picks ? "가지" : "개",
          hints: picks ? [`괄호 ${n}개마다 2가지씩 고를 수 있어요.`] : ["정리한 항은 $b$를 몇 번 골랐는지에 따라 달라져요.", `$b$를 고른 횟수는 0번부터 ${n}번까지예요.`],
          explain: picks
            ? `괄호 ${n}개마다 $a$, $b$의 2가지이니 $2^{${n}} = ${2 ** n}$(가지)예요. 이항계수를 모두 더한 값과 같아요.`
            : `항은 $b$를 고른 횟수로 정해져요. 0번, 1번, …, ${n}번의 ${n + 1}가지가 있으니 서로 다른 항은 ${n + 1}개예요.`,
        });
      },
    },
    {
      id: "coefficient-sum",
      title: "이항계수의 합",
      level: 2,
      make: (r) => {
        const n = r.int(4, 10);
        const kind = r.int(0, 2);
        const all = Array.from({ length: n + 1 }, (_, i) => i);
        const rs = kind === 0 ? all : kind === 1 ? all.slice(1) : all.slice(1, -1);
        const ans = same(2 ** n - (kind === 0 ? 0 : kind === 1 ? 1 : 2), rs.reduce((s, k) => s + comb(n, k), 0));
        return numeric({
          prompt: `$${sumTex(n, rs)}$의 값을 구하세요.`,
          answer: ans,
          hints: [`$${cTex(n, 0)} + ${cTex(n, 1)} + \\cdots + ${cTex(n, n)} = 2^{${n}}$이에요.`, kind === 0 ? "이항정리에 $a = b = 1$을 넣은 것과 같아요." : "빠진 항이 무엇인지 확인하고, 전체에서 빼요."],
          explain:
            `이항계수를 모두 더하면 $${cTex(n, 0)} + ${cTex(n, 1)} + \\cdots + ${cTex(n, n)} = 2^{${n}}$, 곧 ${josa(2 ** n, "이에요/예요")}.` +
            (kind === 0 ? "" : kind === 1 ? ` 여기서 빠진 $${cTex(n, 0)} = 1$을 빼면 ${E(`$${2 ** n} - 1 = ${ans}$`)}.` : ` 여기서 빠진 $${cTex(n, 0)} = 1$과 $${cTex(n, n)} = 1$을 빼면 ${E(`$${2 ** n} - 2 = ${ans}$`)}.`),
        });
      },
    },
    {
      id: "general-term",
      title: "일반항으로 계수 구하기",
      level: 2,
      make: (r) => {
        const a = r.pick([1, 1, 2, 2, 3]);
        const b = r.pick([-3, -2, -1, 1, 2, 3]);
        const n = r.int(4, 6);
        const k = r.int(1, n - 1);
        need(!(a === 1 && b === 1));
        const rr = n - k;
        const ans = same(comb(n, rr) * a ** k * b ** rr, expand(a, b, n)[k]);
        need(Math.abs(ans) <= 6000);
        const base = linear([[a, "x"], [b, ""]]);
        const parts = [comb(n, rr), ...(a === 1 ? [] : [a ** k]), b ** rr];
        return numeric({
          prompt: `$(${base})^{${n}}$의 전개식에서 $${pw("x", k)}$의 계수를 구하세요.`,
          answer: ans,
          hints: [`일반항은 $${cTex(n, "r")}${a === 1 ? "x" : `(${a}x)`}^{${n}-r}${b === 1 ? "" : b < 0 ? `(${b})^{r}` : `${b}^{r}`}$ 꼴이에요.`, `${josa(`$${n} - r = ${k}$`, "을/를")} 만족하는 $r$의 값을 찾아요.`],
          explain: `$${n} - r = ${k}$에서 $r = ${rr}$이고, 계수는 ${E(`$${cTex(n, rr)}${a === 1 ? "" : ` \\times ${a}^{${k}}`} \\times ${paren(b)}^{${rr}} = ${product(parts)} = ${num(ans)}$`)}.`,
        });
      },
    },
    {
      id: "constant-term",
      title: "상수항 찾기",
      level: 2,
      make: (r) => {
        const kind = r.int(0, 2);
        const c = r.pick([1, 2, -1, -2, 3]);
        const n = kind === 0 ? r.pick([4, 6, 8]) : r.pick([3, 6]);
        // 첫째 항 x^u, 둘째 항 c·x^(−v)
        const [u, v] = kind === 0 ? [1, 1] : kind === 1 ? [2, 1] : [1, 2];
        const rr = (u * n) / (u + v);
        // 검산: 지수별 계수를 실제로 곱해 가며 모은다
        let terms = new Map<number, number>([[0, 1]]);
        for (let i = 0; i < n; i++) {
          const next = new Map<number, number>();
          for (const [e, co] of terms) {
            next.set(e + u, (next.get(e + u) ?? 0) + co);
            next.set(e - v, (next.get(e - v) ?? 0) + co * c);
          }
          terms = next;
        }
        const ans = same(comb(n, rr) * c ** rr, terms.get(0) ?? 0);
        const second = `\\dfrac{${Math.abs(c)}}{${pw("x", v)}}`;
        const body = `${pw("x", u)} ${c < 0 ? "-" : "+"} ${second}`;
        const exps = `${u === 1 ? "" : `${u}`}(${n} - r) - ${v === 1 ? "" : v}r`;
        return numeric({
          prompt: `$\\left(${body}\\right)^{${n}}$의 전개식에서 상수항($x$가 없는 항)을 구하세요.`,
          answer: ans,
          hints: [`일반항에서 $x$의 지수는 $${exps}$ 꼴이에요.`, "그 지수가 0이 되는 $r$의 값을 찾아, 그때의 계수를 구해요."],
          explain: `일반항은 $${cTex(n, "r")}${u === 1 ? "x" : "(x^{2})"}^{${n}-r}\\left(${c < 0 ? "-" : ""}${second}\\right)^{r}$이고 $x$의 지수는 $${exps}$ 꼴이에요. 이것이 0이 되려면 $r = ${rr}$이니 상수항은 ${E(`$${cTex(n, rr)}${c === 1 ? "" : ` \\times ${paren(c)}^{${rr}}`} = ${num(ans)}$`)}.`,
        });
      },
    },
    {
      id: "find-constant",
      title: "계수로 상수 찾기",
      level: 2,
      make: (r) => {
        const n = r.int(3, 7);
        if (r.bool()) {
          const a = r.nonzero(-4, 5);
          const K = same(n * a, expand(1, a, n)[n - 1]);
          return numeric({
            prompt: `$(x + a)^{${n}}$의 전개식에서 $${pw("x", n - 1)}$의 계수가 $${num(K)}$일 때, 상수 $a$의 값을 구하세요.`,
            answer: a,
            hints: [`$${pw("x", n - 1)}$ 항은 괄호 ${n}개 중 하나에서만 $a$를 고른 것이에요.`, `계수는 $${cTex(n, 1)} \\times a$ 꼴이에요.`],
            explain: `$${pw("x", n - 1)}$의 계수는 $${cTex(n, 1)} \\times a = ${n}a$이고, $${n}a = ${num(K)}$에서 ${E(`$a = ${num(a)}$`)}.`,
          });
        }
        const a = r.int(1, 4);
        const K = same(comb(n, 2) * a * a, expand(a, 1, n)[2]);
        return numeric({
          prompt: `$(1 + ax)^{${n}}$의 전개식에서 $x^{2}$의 계수가 $${K}$일 때, 양수 $a$의 값을 구하세요.`,
          answer: a,
          hints: ["$x^{2}$ 항은 괄호 두 개에서 $ax$를 고른 것이에요.", `계수는 $${cTex(n, 2)} \\times a^{2}$이에요.`],
          explain: `$x^{2}$의 계수는 $${cTex(n, 2)} \\times a^{2} = ${comb(n, 2)}a^{2}$이에요. $${comb(n, 2)}a^{2} = ${K}$에서 $a^{2} = ${a * a}$이고, $a$는 양수이니 ${E(`$a = ${a}$`)}.`,
        });
      },
    },
    {
      id: "product-coefficient",
      title: "곱해진 식에서 계수 구하기",
      level: 3,
      make: (r) => {
        const p = r.nonzero(-3, 4);
        const c = r.pick([1, 2, -1, -2]);
        const n = r.int(3, 5);
        const k = r.int(1, n);
        const coefs = expand(1, c, n);
        const [lower, upper] = [coefs[k - 1], coefs[k]];
        if (lower !== comb(n, n - k + 1) * c ** (n - k + 1) || upper !== comb(n, n - k) * c ** (n - k)) throw new Error("곱해진 식: 검산 실패");
        const ans = same(lower + p * upper, mul([p, 1], coefs)[k]);
        need(ans !== 0);
        const first = linear([[1, "x"], [p, ""]]);
        const second = linear([[1, "x"], [c, ""]]);
        const xk1 = k - 1 === 0 ? "상수항" : `$${pw("x", k - 1)}$의 계수`;
        return numeric({
          prompt: `$(${first})(${second})^{${n}}$의 전개식에서 $${pw("x", k)}$의 계수를 구하세요.`,
          answer: ans,
          hints: [`$${pw("x", k)}$ 항은 두 가지로 만들어져요. 앞 괄호의 $x$와 뒤 식의 ${k - 1 === 0 ? "상수항" : `$${pw("x", k - 1)}$ 항`}, 앞 괄호의 상수 ${josa(`$${num(p)}$`, "과/와")} 뒤 식의 $${pw("x", k)}$ 항이에요.`, `$(${second})^{${n}}$에서 필요한 두 계수를 일반항으로 구해요.`],
          explain: `$(${second})^{${n}}$에서 ${xk1}${k === 1 ? "은" : "는"} $${num(lower)}$, $${pw("x", k)}$의 계수는 ${E(`$${num(upper)}$`)}. 앞 괄호의 $x$에는 앞의 것을, 상수 $${num(p)}$에는 뒤의 것을 곱해 더하면 ${E(`$${num(lower)} + ${paren(p)} \\times ${paren(upper)} = ${num(ans)}$`)}.`,
        });
      },
    },
    {
      id: "every-other-sum",
      title: "하나씩 건너뛴 이항계수의 합",
      level: 3,
      make: (r) => {
        const n = r.int(4, 11);
        const even = r.bool();
        const rs = Array.from({ length: n + 1 }, (_, i) => i).filter((k) => (k % 2 === 0) === even);
        const ans = same(2 ** (n - 1), rs.reduce((s, k) => s + comb(n, k), 0));
        return numeric({
          prompt: `$${sumTex(n, rs)}$의 값을 구하세요.`,
          answer: ans,
          hints: [`이항정리에 $a = b = 1$을 넣으면 이항계수의 합 $2^{${n}}$이 나와요.`, "$a = 1$, $b = -1$을 넣으면 부호가 번갈아 붙은 합이 0이 돼요. 두 식을 함께 써요."],
          explain: `모두 더하면 $${cTex(n, 0)} + ${cTex(n, 1)} + \\cdots + ${cTex(n, n)} = 2^{${n}}$이고, 부호를 번갈아 붙이면 $${cTex(n, 0)} - ${cTex(n, 1)} + ${cTex(n, 2)} - \\cdots = 0$이에요. 둘째 식에서 짝수 번째 합과 홀수 번째 합이 같으니, 구하는 합은 나머지 항들의 합과 같고 전체의 절반이에요. ${E(`$2^{${n}} \\div 2 = ${ans}$`)}.`,
        });
      },
    },
  ],
};
export default set;
