import type { PracticeSet } from "@/content/types";
import { choice, gcd, josa, linear, need, numeric, paren, pickOne, poly, signed, type Rng } from "@/lib/practice";

/** 식 뒤의 조사. 제곱(^{2})으로 끝나는 식은 "…의 제곱"으로 읽으므로 받침이 있는 쪽을 쓴다 */
const J = (tex: string, pair: `${string}/${string}`) => (/\^\{?\d\}?\)*\$$/.test(tex) ? tex + pair.split("/")[0] : josa(tex, pair));
const md = (tex: string) => `$${tex}$`;
const lin = (a: number, b: number) => linear([[a, "x"], [b, ""]]);

/** 보기 하나: 글(tex)과 전개한 계수 [x², x, 상수] */
interface Opt {
  tex: string;
  c: number[];
}
const sqf = (a: number, b: number): Opt => ({ tex: `(${lin(a, b)})^{2}`, c: [a * a, 2 * a * b, b * b] });
const fac = (a: number, b: number, c: number, d: number): Opt => ({ tex: `(${lin(a, b)})(${lin(c, d)})`, c: [a * c, a * d + b * c, b * d] });
const same = (x: Opt, y: Opt) => x.c.every((v, i) => v === y.c[i]);

/** 완전제곱식이거나 아닌 이차식 하나 */
function candidate(r: Rng): { c: number[]; ok: boolean; why: string } {
  const kind = r.int(0, 7);
  const a = r.nonzero(-9, 9);
  const k = Math.abs(a);
  const g = r.int(2, 4);
  const p = r.int(2, 4);
  const sq = `(${lin(1, a)})^{2}`;
  const half = `$x$의 계수의 절반은 $${a}$이고 그 제곱은 ${josa(md(`${a * a}`), "이에요/예요")}.`;
  let c: number[];
  let why: string;
  if (kind === 0 || kind === 1) {
    c = [1, 2 * a, a * a];
    why = `${half} 상수항이 꼭 그 값이라 ${J(md(`${poly(c)} = ${sq}`), "이에요/예요")}.`;
  } else if (kind === 2) {
    c = [1, a, a * a];
    why = `${josa(md(sq), "을/를")} 전개하면 가운데 항이 ${josa(md(poly([2 * a, 0])), "이어야/여야")} 하는데 이 식은 ${josa(md(poly([a, 0])), "이에요/예요")}. 두 수의 곱의 2배가 아니라서 완전제곱식이 아니에요.`;
  } else if (kind === 3) {
    c = [1, 2 * a, -a * a];
    why = `${half} 그런데 상수항이 ${josa(md(`${-a * a}`), "으로/로")} 음수예요. 제곱은 음수가 될 수 없으니 완전제곱식이 아니에요.`;
  } else if (kind === 4) {
    need(k !== 2);
    c = [1, 2 * a, 2 * k];
    why = `${half} 상수항이 ${josa(md(`${a * a}`), "이어야/여야")} 하는데 ${josa(md(`${2 * k}`), "이라서/라서")} 완전제곱식이 아니에요.`;
  } else if (kind === 5) {
    c = [g, 2 * g * a, g * a * a];
    why = `공통인수 ${josa(md(`${g}`), "으로/로")} 묶으면 ${J(md(`${g}(${poly([1, 2 * a, a * a])}) = ${g}${sq}`), "이에요/예요")}. (다항식)$^{2}$에 수를 곱한 식도 완전제곱식이에요.`;
  } else if (kind === 6) {
    need(gcd(p, k) === 1);
    c = [p * p, 2 * p * a, a * a];
    why = `$${poly([p * p, 0, 0])} = (${p}x)^{2}$, $${a * a} = ${k}^{2}$이고, 가운데 항이 ${josa(md(`${a < 0 ? "-" : ""}2 \\times ${p}x \\times ${k} = ${poly([2 * p * a, 0])}`), "이에요/예요")}. 그래서 ${J(md(`${poly(c)} = (${lin(p, a)})^{2}`), "이에요/예요")}.`;
  } else {
    need(gcd(p, k) === 1);
    c = [p * p, p * a, a * a];
    why = `$${poly([p * p, 0, 0])} = (${p}x)^{2}$, $${a * a} = ${k}^{2}$이라 가운데 항이 ${josa(md(`${a < 0 ? "-" : ""}2 \\times ${p}x \\times ${k} = ${poly([2 * p * a, 0])}`), "이어야/여야")} 해요. 이 식의 가운데 항은 ${josa(md(poly([p * a, 0])), "이라서/라서")} 완전제곱식이 아니에요.`;
  }
  // 이차식 Ax² + Bx + C가 수 × (일차식)² 꼴인 것은 B² = 4AC일 때뿐이다
  const ok = c[1] * c[1] === 4 * c[0] * c[2];
  return { c, ok, why };
}

const set: PracticeSet = {
  conceptId: "m3-perfect-square",
  templates: [
    {
      id: "fill-constant",
      title: "상수항 채우기",
      level: 1,
      make: (r) => {
        const h = r.nonzero(-12, 12);
        const b = 2 * h;
        return numeric({
          prompt: `$${poly([1, b, 0])} + \\square$가 완전제곱식이 되도록 $\\square$ 안에 알맞은 수를 구해 보세요.`,
          answer: h * h,
          hints: ["$x$의 계수의 절반을 구해요.", "그 절반을 제곱한 수가 상수항이 되어야 해요."],
          explain: `$x$의 계수 $${b}$의 절반은 $${h}$이고, 그 제곱은 ${josa(`$${paren(h)}^{2} = ${h * h}$`, "이에요/예요")}. 이때 ${J(md(`${poly([1, b, h * h])} = (${lin(1, h)})^{2}`), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "fill-middle",
      title: "x의 계수 채우기",
      level: 1,
      make: (r) => {
        const c = r.int(2, 15);
        const pos = r.bool();
        const ans = pos ? 2 * c : -2 * c;
        return numeric({
          prompt: `${josa(md(`x^{2} + \\square x + ${c * c}`), "이/가")} 완전제곱식이 되도록 하는 **${pos ? "양수" : "음수"}** $\\square$를 구해 보세요.`,
          answer: ans,
          hints: [`${josa(md(`${c * c}`), "은/는")} 어떤 수의 제곱일까요?`, "가운데 항의 계수는 그 수의 2배이고, 부호는 양수와 음수 둘 다 될 수 있어요."],
          explain: `$${c * c} = ${c}^{2}$이므로 $(x + ${c})^{2} = ${poly([1, 2 * c, c * c])}$ 또는 ${josa(md(`(x - ${c})^{2} = ${poly([1, -2 * c, c * c])}`), "이에요/예요")}. ${pos ? "양수" : "음수"}인 것은 ${josa(md(`${ans}`), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "is-perfect-square",
      title: "완전제곱식 가려내기",
      level: 1,
      make: (r) => {
        const e = candidate(r);
        return pickOne({
          prompt: `다음 식은 완전제곱식일까요?\n\n$${poly(e.c)}$`,
          choices: ["완전제곱식이에요", "완전제곱식이 아니에요"],
          correct: e.ok ? "완전제곱식이에요" : "완전제곱식이 아니에요",
          hints: ["처음 항과 끝 항이 각각 어떤 식의 제곱인지 봐요.", "가운데 항이 그 둘의 곱의 2배인지 확인해요."],
          explain: e.why,
        });
      },
    },
    {
      id: "factor-general",
      title: "완전제곱식으로 인수분해하기",
      level: 2,
      make: (r) => {
        const a = r.int(2, 5);
        const b = r.nonzero(-7, 7);
        need(gcd(a, b) === 1);
        const k = Math.abs(b);
        const correct = sqf(a, b);
        const expr = poly(correct.c);
        return choice(r, {
          prompt: `${josa(md(expr), "을/를")} 인수분해하면 어느 것일까요?`,
          correct: md(correct.tex),
          wrong: [sqf(a, -b), fac(a, b, a, -b), sqf(a * a, b), sqf(a, 2 * b), sqf(a * a, b * k)].filter((o) => !same(o, correct)).map((o) => md(o.tex)),
          hints: [`$${poly([a * a, 0, 0])} = (${a}x)^{2}$, ${J(md(`${k * k} = ${k}^{2}`), "이에요/예요")}.`, `가운데 항이 ${josa(md(`2 \\times ${a}x \\times ${k}`), "과/와")} 같은지, 부호는 무엇인지 봐요.`],
          explain: `처음 항은 $(${a}x)^{2}$, 끝 항은 $${k}^{2}$, 가운데 항은 ${josa(md(`${poly([2 * a * b, 0])} = ${b < 0 ? "-" : ""}2 \\times ${a}x \\times ${k}`), "이에요/예요")}. 가운데 항의 부호가 ${b < 0 ? "−" : "+"}이니 ${J(md(`${expr} = ${correct.tex}`), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "find-k-general",
      title: "x²의 계수가 1이 아닐 때의 k",
      level: 2,
      make: (r) => {
        const a = r.int(2, 6);
        const c = r.int(1, 9);
        const pos = r.bool();
        const s = pos ? 1 : -1;
        need(gcd(a, c) === 1);
        return numeric({
          prompt: `${josa(md(`${poly([a * a, 0, 0])} + kx + ${c * c}`), "이/가")} 완전제곱식이 되도록 하는 **${pos ? "양수" : "음수"}** $k$를 구해 보세요.`,
          answer: s * 2 * a * c,
          hints: [`$${poly([a * a, 0, 0])} = (${a}x)^{2}$, ${J(md(`${c * c} = ${c}^{2}`), "이에요/예요")}.`, `가운데 항은 ${josa(md(`\\pm 2 \\times ${a}x \\times ${c}`), "이에요/예요")}.`],
          explain: `${josa(md(`(${lin(a, s * c)})^{2} = ${poly([a * a, s * 2 * a * c, c * c])}`), "이라서/라서")} ${josa(md(`k = ${s * 2 * a * c}`), "이에요/예요")}. (부호가 반대인 ${josa(md(`k = ${-s * 2 * a * c}`), "이면/면")} ${J(md(`(${lin(a, -s * c)})^{2}`), "이에요/예요")}.)`,
        });
      },
    },
    {
      id: "complete-the-square",
      title: "(완전제곱식) + (수) 꼴로 고치기",
      level: 2,
      make: (r) => {
        const h = r.nonzero(-8, 8);
        const q = r.nonzero(-15, 15);
        const c = h * h + q;
        need(c !== 0 && Math.abs(h) >= 2);
        const expr = poly([1, 2 * h, c]);
        const sq = `(${lin(1, h)})^{2}`;
        return numeric({
          prompt: `$${expr} = ${sq} ${q < 0 ? "-" : "+"} \\square$일 때 $\\square$ 안에 알맞은 수를 구해 보세요.`,
          answer: Math.abs(q),
          hints: [`${J(md(sq), "을/를")} 전개하면 상수항이 얼마인가요?`, `전개한 상수항 ${josa(md(`${h * h}`), "과/와")} 처음 식의 상수항 ${josa(md(`${c}`), "을/를")} 비교해요.`],
          explain: `${J(md(`${sq} = ${poly([1, 2 * h, h * h])}`), "이에요/예요")}. 상수항이 ${josa(md(`${c}`), "이/가")} 되려면 $${h * h}$에서 ${josa(md(`${Math.abs(q)}`), "을/를")} ${q < 0 ? "빼야" : "더해야"} 해요. 그래서 ${josa(md(`${expr} = ${sq} ${q < 0 ? "-" : "+"} ${Math.abs(q)}`), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "value-by-square",
      title: "완전제곱식으로 식의 값 구하기",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-9, 9);
        const T = r.pick([10, 20, 30, 40, 50, 100]);
        const x = T - a;
        const expr = poly([1, 2 * a, a * a]);
        return numeric({
          prompt: `$x = ${x}$일 때, ${josa(md(expr), "을/를")} 완전제곱식으로 고쳐서 값을 구해 보세요.`,
          answer: T * T,
          hints: [`${josa(md(expr), "을/를")} 먼저 인수분해해요.`, `${J(md(`${expr} = (${lin(1, a)})^{2}`), "이에요/예요")}.`],
          explain: `${J(md(`${expr} = (${lin(1, a)})^{2}`), "이에요/예요")}. ${josa(md(`x = ${x}`), "을/를")} 넣으면 ${josa(md(`(${x} ${a < 0 ? "-" : "+"} ${Math.abs(a)})^{2} = ${T}^{2} = ${T * T}`), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "product-plus-k",
      title: "곱에 수를 더해 완전제곱식 만들기",
      level: 3,
      make: (r) => {
        const a = r.nonzero(-9, 9);
        const b = r.nonzero(-9, 9);
        need(a < b && (b - a) % 2 === 0 && a + b !== 0);
        const m = (a + b) / 2;
        const k = m * m - a * b;
        return numeric({
          prompt: `$(${lin(1, a)})(${lin(1, b)}) + k$가 완전제곱식이 되도록 하는 수 $k$를 구해 보세요.`,
          answer: k,
          hints: [`먼저 ${josa(md(`(${lin(1, a)})(${lin(1, b)})`), "을/를")} 전개해요.`, "$x$의 계수의 절반의 제곱이 상수항이 되어야 해요."],
          explain: `${josa(md(`(${lin(1, a)})(${lin(1, b)}) = ${poly([1, a + b, a * b])}`), "이에요/예요")}. 완전제곱식이 되려면 상수항이 ${josa(`$${paren(m)}^{2} = ${m * m}$`, "이어야/여야")} 하므로 $${a * b} + k = ${m * m}$에서 ${josa(md(`k = ${k}`), "이에요/예요")}. 이때 ${J(md(`(${lin(1, m)})^{2}`), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "leading-coefficient-k",
      title: "수를 곱한 완전제곱식",
      level: 3,
      make: (r) => {
        const g = r.int(2, 5);
        const h = r.nonzero(-7, 7);
        const k = g * h * h;
        const head = poly([g, 2 * g * h, 0]);
        return numeric({
          prompt: `$${head} + k$가 완전제곱식이 되도록 하는 수 $k$를 구해 보세요.`,
          answer: k,
          hints: [`공통인수 ${josa(md(`${g}`), "으로/로")} 묶어 $${g}(${poly([1, 2 * h, 0])} + \\square)$로 생각해요.`, "괄호 안이 완전제곱식이 되는 $\\square$를 찾은 뒤, 묶어 낸 수를 다시 곱해요."],
          explain: `$${head} + k = ${g}\\left(${poly([1, 2 * h, 0])} + \\dfrac{k}{${g}}\\right)$예요. 괄호 안이 완전제곱식이려면 $\\dfrac{k}{${g}} = ${paren(h)}^{2} = ${h * h}$이어야 하므로 ${josa(md(`k = ${k}`), "이에요/예요")}. 이때 ${J(md(`${g}(${lin(1, h)})^{2}`), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "smallest-value",
      title: "식의 값 가운데 가장 작은 값",
      level: 3,
      make: (r) => {
        const h = r.nonzero(-8, 8);
        const q = r.nonzero(-12, 12);
        const c = h * h + q;
        need(c !== 0);
        const expr = poly([1, 2 * h, c]);
        const sq = `(${lin(1, h)})^{2}`;
        return numeric({
          prompt: `$x$에 여러 가지 수를 넣을 때, $${expr}$의 값 가운데 가장 작은 값을 구해 보세요.`,
          answer: q,
          hints: ["(완전제곱식) + (수) 꼴로 고쳐요.", `${J(md(sq), "은/는")} 어떤 수를 넣어도 $0$보다 작아질 수 없어요.`],
          explain: `${josa(md(`${expr} = ${sq} ${signed(q)}`), "이에요/예요")}. ${J(md(sq), "은/는")} $0$ 이상이고 $x = ${-h}$일 때 $0$이 돼요. 그래서 가장 작은 값은 ${josa(md(`${q}`), "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
