import type { PracticeSet } from "@/content/types";
import { choice, gcd, josa, josaOnly, lcm, need, numeric, reduce, type Rng } from "@/lib/practice";

const TAIL = " (자연수가 아니면 분수로 답하세요.)";
/** 약분하지 않은 분수 그대로 */
const raw = (n: number, d: number) => `\\frac{${n}}{${d}}`;
/** 대분수 꼴(기약). 자연수면 자연수로 */
function mixed(n: number, d: number): string {
  const [a, b] = reduce(n, d);
  if (b === 1) return String(a);
  return a < b ? raw(a, b) : `${Math.floor(a / b)}${raw(a % b, b)}`;
}
/** 조사를 고를 때 보는 수: 분수는 분자("b분의 a"), 자연수는 그 수 */
function key(n: number, d: number): number {
  const [a, b] = reduce(n, d);
  return b === 1 ? a : a % b;
}
/** 계산 결과를 차례로: 계산한 그대로 → 약분한 분수 → 대분수(같은 것은 한 번만) */
function steps(n: number, d: number): string {
  const [a, b] = reduce(n, d);
  const parts = [d === 1 ? String(n) : raw(n, d), b === 1 ? String(a) : raw(a, b), mixed(n, d)];
  return parts.filter((x, i) => parts.indexOf(x) === i).join(" = ");
}
/** 기약인 진분수 [분자, 분모] */
function proper(r: Rng, dLo: number, dHi: number): [number, number] {
  const d = r.int(dLo, dHi);
  const n = r.int(1, d - 1);
  need(gcd(n, d) === 1);
  return [n, d];
}
/** 1보다 큰 기약분수(대분수로 쓸 수) [분자, 분모] */
function bigger(r: Rng, dHi: number, wHi: number): [number, number] {
  const [n, d] = proper(r, 2, dHi);
  return [r.int(1, wHi) * d + n, d];
}
/** n1/d1 ÷ n2/d2 를 통분해서 분자끼리 나누는 풀이. x ÷ y가 몫 */
function byCommon(n1: number, d1: number, n2: number, d2: number) {
  const l = lcm(d1, d2);
  const [x, y] = [(n1 * l) / d1, (n2 * l) / d2];
  const tex = `${d1 === l && d2 === l ? "" : `${raw(x, l)} \\div ${raw(y, l)} = `}${x} \\div ${y} = ${x % y === 0 ? x / y : steps(x, y)}`;
  return { l, x, y, tex, end: josaOnly(key(x, y), "이에요/예요") };
}

/** 단위 뒤의 조사: kg(킬로그램)은 받침이 있고, L·m·km·m² 들은 받침이 없다 */
const uj = (unit: string, pair: `${string}/${string}`) => josaOnly(/^k?g$/.test(unit) ? "램" : /[A-Za-z²]$/.test(unit) ? "터" : unit, pair);

const set: PracticeSet = {
  conceptId: "e6-fraction-division",
  templates: [
    {
      id: "same-denominator",
      title: "분모가 같은 나눗셈",
      level: 1,
      make: (r) => {
        const c = r.int(2, 4);
        const k = r.int(2, 6);
        const a = c * k;
        const b = r.int(a + 1, 17);
        need(gcd(a, b) === 1);
        return numeric({
          prompt: `$${raw(a, b)} \\div ${raw(c, b)}$${josaOnly(c, "을/를")} 계산해 보세요.`,
          answer: k,
          hints: [`두 분수 모두 $${raw(1, b)}$짜리 조각으로 되어 있어요.`, `조각 ${a}개 안에 조각 ${c}개가 몇 번 들어가는지 세어요.`],
          explain: `$${raw(1, b)}$짜리 조각 ${a}개 안에 ${c}개가 ${k}번 들어가요. 분모가 같으니 분자끼리 나누어 $${raw(a, b)} \\div ${raw(c, b)} = ${a} \\div ${c} = ${k}$${josaOnly(k, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "same-denominator-fraction",
      title: "몫이 분수인 나눗셈",
      level: 1,
      make: (r) => {
        const b = r.int(5, 15);
        const a = r.int(2, b - 1);
        const c = r.int(2, b - 1);
        need(a !== c && a % c !== 0 && gcd(a, b) === 1 && gcd(c, b) === 1);
        return numeric({
          prompt: `$${raw(a, b)} \\div ${raw(c, b)}$${josaOnly(c, "을/를")} 계산해 보세요. 분수로 답하세요.`,
          answer: a / c,
          hints: ["분모가 같으면 분자끼리 나눠요.", `$${a} \\div ${c}$의 몫을 분수로 나타내요.`],
          explain: `분모가 같으니 분자끼리 나눠요. $${raw(a, b)} \\div ${raw(c, b)} = ${a} \\div ${c} = ${steps(a, c)}$${josaOnly(key(a, c), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "natural-div-fraction",
      title: "(자연수) ÷ (분수)",
      level: 1,
      make: (r) => {
        const [c, d] = proper(r, 2, 9);
        const k = r.int(1, 6);
        const n = c * k;
        need(n >= 2 && n <= 12);
        return numeric({
          prompt: `$${n} \\div ${raw(c, d)}$${josaOnly(c, "을/를")} 계산해 보세요.`,
          answer: k * d,
          hints: [`자연수 ${josa(n, "을/를")} 분모가 ${d}인 분수로 바꿔요.`, "분모가 같아지면 분자끼리 나눠요."],
          explain: `$${n} = ${raw(n * d, d)}$${josaOnly(n * d, "이에요/예요")}. $${raw(n * d, d)} \\div ${raw(c, d)} = ${n * d} \\div ${c} = ${k * d}$${josaOnly(k * d, "이에요/예요")}. 1보다 작은 분수로 나누어서 몫이 ${n}보다 커졌어요.`,
        });
      },
    },
    {
      id: "rewrite-by-common-denominator",
      title: "통분해서 분자끼리 나누기",
      level: 2,
      make: (r) => {
        const [a, b] = proper(r, 2, 12);
        const [c, d] = proper(r, 2, 12);
        const { l, x, y } = byCommon(a, b, c, d);
        need(b !== d && l <= 48 && x !== y);
        const ex = (p: number, op: string, q: number) => `$${p} ${op} ${q}$`;
        return choice(r, {
          prompt: `$${raw(a, b)} \\div ${raw(c, d)}$${josaOnly(c, "을/를")} 통분해서 계산하려고 해요. 통분한 다음 분자끼리의 나눗셈으로 바르게 나타낸 것은 무엇일까요?`,
          correct: ex(x, "\\div", y),
          wrong: [ex(y, "\\div", x), ex(a, "\\div", c), ex(x, "\\times", y), ex(b, "\\div", d), ex(c, "\\div", a)],
          hints: [`${b}${josaOnly(b, "과/와")} ${d}의 최소공배수 ${josa(l, "으로/로")} 통분해요.`, "통분하면 조각 크기가 같아지니, 조각의 개수(분자)끼리 나누면 돼요. 나누어지는 수가 앞이에요."],
          explain: `${josa(l, "으로/로")} 통분하면 $${raw(a, b)} = ${raw(x, l)}$, $${raw(c, d)} = ${raw(y, l)}$${josaOnly(y, "이에요/예요")}. $${raw(1, l)}$짜리 조각 ${x}개 안에 ${y}개가 몇 번 들어가는지 세는 것이니 $${x} \\div ${y}$${josaOnly(y, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "different-denominators",
      title: "분모가 다른 나눗셈",
      level: 2,
      make: (r) => {
        const [a, b] = proper(r, 2, 10);
        const [c, d] = proper(r, 2, 10);
        const s = byCommon(a, b, c, d);
        need(b !== d && s.l <= 40 && s.x !== s.y);
        return numeric({
          prompt: `$${raw(a, b)} \\div ${raw(c, d)}$${josaOnly(c, "을/를")} 계산해 보세요.${TAIL}`,
          answer: s.x / s.y,
          hints: [`분모가 다르면 바로 나눌 수 없어요. ${josa(s.l, "으로/로")} 통분해요.`, "통분한 다음 분자끼리 나눠요."],
          explain: `${josa(s.l, "으로/로")} 통분해서 분자끼리 나눠요. $${raw(a, b)} \\div ${raw(c, d)} = ${s.tex}$${s.end}.`,
        });
      },
    },
    {
      id: "mixed-numbers",
      title: "대분수가 있는 나눗셈",
      level: 2,
      make: (r) => {
        const [p, q] = bigger(r, 6, 3);
        const [u, v] = r.bool() ? bigger(r, 6, 2) : proper(r, 2, 8);
        const s = byCommon(p, q, u, v);
        need(s.l <= 36 && s.x !== s.y && reduce(s.x, s.y)[1] <= 12);
        const first = `${Math.floor(p / q)}${raw(p % q, q)}`;
        const second = u > v ? `${Math.floor(u / v)}${raw(u % v, v)}` : raw(u, v);
        return numeric({
          prompt: `$${first} \\div ${second}$${josaOnly(u % v, "을/를")} 계산해 보세요.${TAIL}`,
          answer: s.x / s.y,
          hints: ["대분수를 먼저 가분수로 바꿔요.", `${josa(s.l, "으로/로")} 통분한 다음 분자끼리 나눠요.`],
          explain: `가분수로 바꾸면 $${first} = ${raw(p, q)}$${u > v ? `, $${second} = ${raw(u, v)}$` : ""}${josaOnly(u > v ? u : p, "이에요/예요")}. $${raw(p, q)} \\div ${raw(u, v)} = ${s.tex}$${s.end}.`,
        });
      },
    },
    {
      id: "how-many-times",
      title: "몇 번 덜어 낼 수 있을까",
      level: 2,
      make: (r) => {
        const [m, d] = proper(r, 3, 12);
        const k = r.int(2, 9);
        const total = mixed(k * m, d);
        const [tn, td] = reduce(k * m, d);
        need(td !== 1 && k * m <= 6 * d && m >= 2);
        const cup = raw(m, d);
        const t = r.pick([
          { text: `물 $${total}$ L를 $${cup}$ L들이 컵으로 남김없이 덜어 내려고 해요. 몇 번 덜어 내면 될까요?`, unit: "번" },
          { text: `리본 $${total}$ m를 $${cup}$ m씩 자르면 몇 도막이 될까요?`, unit: "도막" },
          { text: `쌀 $${total}$ kg을 한 봉지에 $${cup}$ kg씩 나누어 담으면 몇 봉지가 될까요?`, unit: "봉지" },
          { text: `주스 $${total}$ L를 한 병에 $${cup}$ L씩 나누어 담으면 몇 병이 될까요?`, unit: "병" },
        ]);
        const s = byCommon(tn, td, m, d);
        return numeric({
          prompt: t.text,
          answer: k,
          unit: t.unit,
          hints: [`$${cup}$${josaOnly(m, "이/가")} 몇 번 들어가는지 묻고 있어요. 나눗셈이에요.`, `$${total} \\div ${cup}$${josaOnly(m, "을/를")} 통분해서 분자끼리 나눠요.`],
          explain: `$${total} \\div ${cup}$${josaOnly(m, "을/를")} 계산해요. ${tn > td ? `$${total} = ${raw(tn, td)}$이고, ` : ""}$${raw(tn, td)} \\div ${cup} = ${s.tex}$이니 ${k}${t.unit}${josaOnly(t.unit, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "largest-quotient",
      title: "몫이 가장 큰 것, 작은 것",
      level: 2,
      make: (r) => {
        const [a, b] = proper(r, 3, 9);
        const pool: [number, number][] = [
          [1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [3, 8], [5, 6], [2, 5], [3, 5], [1, 1], [5, 4], [3, 2], [4, 3], [2, 1], [7, 8],
        ];
        const ds = r.sample(pool, 4).sort((p, q) => p[0] * q[1] - q[0] * p[1]);
        const askBig = r.bool();
        const show = ([n, d]: [number, number]) => (d === 1 ? String(n) : raw(n, d));
        const ex = (x: [number, number]) => `$${raw(a, b)} \\div ${show(x)}$`;
        const best = askBig ? ds[0] : ds[3];
        return choice(r, {
          prompt: `나누어지는 수가 모두 $${raw(a, b)}$인 나눗셈이에요. 몫이 가장 ${askBig ? "큰" : "작은"} 것은 무엇일까요?`,
          correct: ex(best),
          wrong: ds.filter((x) => x !== best).map(ex),
          hints: ["하나하나 계산하지 않아도 돼요. 나누는 수의 크기를 견줘요.", "같은 양을 작은 컵으로 덜수록 더 여러 번 덜 수 있어요."],
          explain: `나누어지는 수가 같으면 나누는 수가 작을수록 몫이 커요. 나누는 수 가운데 가장 ${askBig ? "작은" : "큰"} 것은 $${show(best)}$이니 ${ex(best)}의 몫이 가장 ${askBig ? "커요" : "작아요"}.`,
        });
      },
    },
    {
      id: "leftover",
      title: "가득 담고 남는 양",
      level: 3,
      make: (r) => {
        const [m, d] = proper(r, 4, 12);
        need(m >= 2);
        const q = r.int(1, 4);
        const rest = r.int(1, m - 1);
        const total = q * m + rest;
        const t = r.pick([
          { thing: "주스", unit: "L", cup: "컵", act: "가득 담아요" },
          { thing: "우유", unit: "L", cup: "병", act: "가득 담아요" },
          { thing: "쌀", unit: "kg", cup: "봉지", act: "가득 담아요" },
          { thing: "참기름", unit: "L", cup: "병", act: "가득 담아요" },
        ]);
        return numeric({
          prompt: `${t.thing} $${mixed(total, d)}$ ${t.unit}${uj(t.unit, "을/를")} $${raw(m, d)}$ ${t.unit}들이 ${t.cup}에 ${t.act}. 가득 채운 ${josa(t.cup, "을/를")} 빼고 남는 ${josa(t.thing, "은/는")} 몇 ${t.unit}일까요? 분수로 답하세요.`,
          answer: rest / d,
          unit: t.unit,
          hints: [`두 양을 모두 $${raw(1, d)}$ ${t.unit}짜리 조각으로 나타내요.`, `조각 ${total}개를 ${m}개씩 묶으면 몇 묶음이 되고 몇 조각이 남는지 세어요. 남은 조각이 남는 양이에요.`],
          explain: `$${mixed(total, d)} = ${raw(total, d)}$이니 $${raw(1, d)}$ ${t.unit}짜리 조각이 ${total}개예요. ${m}개씩 묶으면 $${total} \\div ${m} = ${q} \\cdots ${rest}$${josaOnly(rest, "으로/로")} ${t.cup} ${q}개를 가득 채우고 조각 ${rest}개가 남아요. 남는 양은 $${steps(rest, d)}$(${t.unit})${uj(t.unit, "이에요/예요")}. (몫 $${q}${raw(rest, m)}$의 $${raw(rest, m)}$${josaOnly(rest, "은/는")} '${t.cup}의 $${raw(rest, m)}$만큼'이라는 뜻이에요.)`,
        });
      },
    },
    {
      id: "rectangle-side",
      title: "넓이로 변의 길이 구하기",
      level: 3,
      make: (r) => {
        const [p, q] = r.bool() ? bigger(r, 5, 2) : proper(r, 2, 6);
        const [u, v] = r.bool() ? bigger(r, 5, 2) : proper(r, 2, 6);
        const [an, ad] = reduce(p * u, q * v);
        need(ad !== 1 && ad <= 24 && !(p === u && q === v));
        const s = byCommon(an, ad, p, q);
        need(s.l <= 48);
        const askH = r.bool();
        const [known, ans] = askH ? ["가로", "세로"] : ["세로", "가로"];
        return numeric({
          prompt: `넓이가 $${mixed(an, ad)}$ m²인 직사각형 모양 천의 ${josa(known, "이/가")} $${mixed(p, q)}$ m예요. 이 천의 ${josa(ans, "은/는")} 몇 m일까요?${TAIL}`,
          answer: u / v,
          unit: "m",
          hints: ["(직사각형의 넓이) = (가로) × (세로)예요. 거꾸로 넓이를 아는 변으로 나눠요.", "대분수는 가분수로 바꾸고, 통분해서 분자끼리 나눠요."],
          explain: `${josa(ans, "은/는")} (넓이) ÷ (${known})예요. $${[`${mixed(an, ad)} \\div ${mixed(p, q)}`, `${raw(an, ad)} \\div ${raw(p, q)}`].filter((x, i, xs) => xs.indexOf(x) === i).join(" = ")} = ${s.tex}$이니 ${josa(ans, "은/는")} $${mixed(u, v)}$ m예요.`,
        });
      },
    },
  ],
};
export default set;
