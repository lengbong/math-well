import type { PracticeSet } from "@/content/types";
import { choice, divisors, gcd, josa, linear, need, numeric, paren, poly, signed } from "@/lib/practice";

/** 식 뒤의 조사. 제곱(^{2})으로 끝나는 식은 "…의 제곱"으로 읽으므로 받침이 있는 쪽을 쓴다 */
const J = (tex: string, pair: `${string}/${string}`) => (/\^\{?\d\}?\)*\$$/.test(tex) ? tex + pair.split("/")[0] : josa(tex, pair));
const md = (tex: string) => `$${tex}$`;
const lin = (a: number, b: number) => linear([[a, "x"], [b, ""]]);

/** 인수분해된 꼴의 보기 하나: 글(tex)과 전개한 계수 [x², x, 상수] */
interface Opt {
  tex: string;
  c: number[];
}
/** g(ax + b)(cx + d) */
const fac = (a: number, b: number, c: number, d: number, g = 1): Opt => ({
  tex: `${g === 1 ? "" : g}(${lin(a, b)})(${lin(c, d)})`,
  c: [g * a * c, g * (a * d + b * c), g * b * d],
});
/** g(ax + b)² */
const sqf = (a: number, b: number, g = 1): Opt => ({ tex: `${g === 1 ? "" : g}(${lin(a, b)})^{2}`, c: [g * a * a, g * 2 * a * b, g * b * b] });
const same = (x: Opt, y: Opt) => x.c.every((v, i) => v === y.c[i]);
/** 정답과 전개한 값이 같은 보기(표기만 다른 것)는 오답에서 뺀다 */
const wrongs = (correct: Opt, opts: Opt[]) => opts.filter((o) => !same(o, correct)).map((o) => md(o.tex));

const set: PracticeSet = {
  conceptId: "m3-factorization-formulas",
  templates: [
    {
      id: "difference-of-squares",
      title: "제곱의 차",
      level: 1,
      make: (r) => {
        const a = r.pick([1, 1, 1, 2, 3, 4, 5]);
        const b = r.int(1, 9);
        need(gcd(a, b) === 1 && !(a === 1 && b === 1));
        const expr = poly([a * a, 0, -b * b]);
        const correct = fac(a, b, a, -b);
        return choice(r, {
          prompt: `${josa(md(expr), "을/를")} 인수분해하면 어느 것일까요?`,
          correct: md(correct.tex),
          wrong: wrongs(correct, [sqf(a, -b), sqf(a, b), fac(a * a, b, a * a, -b), fac(a, b * b, a, -b * b), fac(1, b, 1, -b), fac(a, 2 * b, a, -2 * b)]),
          hints: ["$a^{2} - b^{2} = (a + b)(a - b)$예요.", `${josa(md(expr), "을/를")} (어떤 식)$^{2}$ − (어떤 수)$^{2}$ 꼴로 봐요.`],
          explain: `${J(`$${expr} = ${a === 1 ? "x" : `(${a}x)`}^{2} - ${b}^{2}$`, "이에요/예요")}. 제곱의 차는 합과 차의 곱이라 ${josa(md(correct.tex), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "perfect-square",
      title: "a² ± 2ab + b² 꼴",
      level: 1,
      make: (r) => {
        const a = r.pick([-9, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9]);
        const expr = poly([1, 2 * a, a * a]);
        const correct = sqf(1, a);
        const k = Math.abs(a);
        return choice(r, {
          prompt: `${josa(md(expr), "을/를")} 인수분해하면 어느 것일까요?`,
          correct: md(correct.tex),
          wrong: wrongs(correct, [sqf(1, -a), fac(1, a, 1, -a), sqf(1, 2 * a), sqf(1, a * k), fac(1, a, 1, 2 * a)]),
          hints: [`끝 항 ${josa(md(`${a * a}`), "은/는")} 어떤 수의 제곱일까요?`, "가운데 항이 두 수의 곱의 2배인지 확인하고, 가운데 항의 부호를 괄호 안에 써요."],
          explain: `끝 항은 $${a * a} = ${k}^{2}$이고 가운데 항은 ${josa(`$${poly([2 * a, 0])} = ${a < 0 ? "-" : ""}2 \\times x \\times ${k}$`, "이에요/예요")}. 가운데 항의 부호가 ${a < 0 ? "−" : "+"}이니 ${J(md(`${expr} = ${correct.tex}`), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "sum-and-product",
      title: "합과 곱 찾기",
      level: 1,
      make: (r) => {
        const s = r.pick([1, 1, -1]);
        const [x, y] = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 2);
        const [a, b] = [s * Math.min(x, y), s * Math.max(x, y)];
        need(Math.abs(a * b) <= 48);
        const expr = poly([1, a + b, a * b]);
        const correct = fac(1, a, 1, b);
        const others = divisors(a * b)
          .filter((d) => d * d < a * b && d !== Math.abs(a))
          .map((d) => fac(1, s * d, 1, (s * a * b) / d));
        return choice(r, {
          prompt: `${josa(md(expr), "을/를")} 인수분해하면 어느 것일까요?`,
          correct: md(correct.tex),
          wrong: wrongs(correct, r.shuffle([fac(1, -a, 1, -b), fac(1, a, 1, -b), ...others, fac(1, -a, 1, b)])),
          hints: [`곱이 $${a * b}$, 합이 $${a + b}$인 두 수를 찾아요.`, "곱이 양수이면 두 수의 부호가 같고, 합의 부호가 곧 두 수의 부호예요."],
          explain: `곱이 $${a * b}$이고 합이 $${a + b}$인 두 수는 $${a}$, ${josa(md(`${b}`), "이에요/예요")}. 그래서 ${josa(md(`${expr} = ${correct.tex}`), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "mixed-signs",
      title: "상수항이 음수일 때",
      level: 2,
      make: (r) => {
        const [x, y] = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 2);
        const flip = r.bool();
        const [a, b] = flip ? [x, -y] : [-x, y];
        need(x * y <= 48);
        const expr = poly([1, a + b, a * b]);
        const correct = fac(1, a, 1, b);
        const others = divisors(x * y)
          .filter((d) => d !== x && d !== y)
          .map((d) => fac(1, d, 1, -(x * y) / d));
        return choice(r, {
          prompt: `${josa(md(expr), "을/를")} 인수분해하면 어느 것일까요?`,
          correct: md(correct.tex),
          wrong: wrongs(correct, [fac(1, -a, 1, -b), fac(1, Math.abs(a), 1, Math.abs(b)), fac(1, -Math.abs(a), 1, -Math.abs(b)), ...r.shuffle(others)]),
          hints: [`곱이 $${a * b}$, 합이 $${a + b}$인 두 수를 찾아요.`, "곱이 음수이면 두 수의 부호가 달라요. 절댓값이 큰 쪽이 합의 부호를 따라요."],
          explain: `곱이 $${a * b}$이고 합이 $${a + b}$인 두 수는 $${a}$, ${josa(md(`${b}`), "이에요/예요")}. 그래서 ${josa(md(`${expr} = ${correct.tex}`), "이에요/예요")}. 전개해서 $x$의 계수의 부호까지 확인해요.`,
        });
      },
    },
    {
      id: "find-k",
      title: "인수가 주어졌을 때 계수 구하기",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-9, 9);
        const b = r.nonzero(-9, 9);
        need(a + b !== 0 && a !== b && Math.abs(a) !== 1);
        const q = a * b;
        return numeric({
          prompt: `$x^{2} + kx ${signed(q)} = (${lin(1, a)})(x + m)$일 때, 수 $k$의 값을 구해 보세요. ($m$은 수)`,
          answer: a + b,
          hints: ["오른쪽을 전개했을 때의 상수항과 비교해 먼저 $m$을 구해요.", "$x$의 계수 $k$는 두 상수항의 합이에요."],
          explain: `상수항을 비교하면 $${paren(a)} \\times m = ${q}$이니 ${josa(`$m = ${b}$`, "이에요/예요")}. $x$의 계수는 두 상수항의 합이라 ${josa(`$k = ${paren(a)} + ${paren(b)} = ${a + b}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "leading-coefficient",
      title: "x²의 계수가 1이 아닐 때",
      level: 2,
      make: (r) => {
        const a = r.pick([2, 3, 5]);
        const c = r.pick([1, 1, 2, 3]);
        const b = r.nonzero(-5, 5);
        const d = r.nonzero(-5, 5);
        need(a !== c && gcd(a, b) === 1 && gcd(c, d) === 1 && a * d + b * c !== 0);
        const correct = fac(a, b, c, d);
        const expr = poly(correct.c);
        return choice(r, {
          prompt: `${josa(md(expr), "을/를")} 인수분해하면 어느 것일까요?`,
          correct: md(correct.tex),
          wrong: wrongs(correct, [fac(a, d, c, b), fac(a, -b, c, -d), fac(a, b, c, -d), fac(a, -b, c, d), fac(a, -d, c, -b)]),
          hints: [`$x^{2}$의 계수 ${josa(md(`${a * c}`), "과/와")} 상수항 ${josa(md(`${b * d}`), "을/를")} 각각 두 수의 곱으로 쪼개요.`, `엇갈려 곱해 더한 값이 $x$의 계수 ${josa(md(`${a * d + b * c}`), "이/가")} 되는 짝을 찾아요.`],
          explain: `$${a * c} = ${a} \\times ${c}$, ${josa(`$${b * d} = ${paren(b)} \\times ${paren(d)}$`, "으로/로")} 쪼개면 엇갈려 곱한 합이 ${josa(`$${a} \\times ${paren(d)} + ${paren(b)} \\times ${c} = ${a * d + b * c}$`, "으로/로")} $x$의 계수와 같아요. 그래서 ${josa(md(`${expr} = ${correct.tex}`), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "number-calculation",
      title: "인수분해 공식으로 수 계산하기",
      level: 2,
      make: (r) => {
        const h = r.pick([100, 100, 100, 200, 1000]);
        const d = r.int(1, h === 1000 ? 9 : 24);
        const [a, b] = [h / 2 + d, h / 2 - d];
        return numeric({
          prompt: `인수분해 공식을 이용해 $${a}^{2} - ${b}^{2}$을 계산해 보세요.`,
          answer: h * 2 * d,
          hints: ["$a^{2} - b^{2} = (a + b)(a - b)$를 써요.", `${josa(`$${a} + ${b}$`, "과/와")} ${josa(`$${a} - ${b}$`, "을/를")} 먼저 구해요.`],
          explain: `${josa(`$${a}^{2} - ${b}^{2} = (${a} + ${b})(${a} - ${b}) = ${h} \\times ${2 * d} = ${h * 2 * d}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "common-factor-first",
      title: "공통인수를 먼저 묶기",
      level: 3,
      make: (r) => {
        const g = r.int(2, 5);
        const kind = r.int(0, 2);
        let correct: Opt;
        let cands: Opt[];
        let inner: string;
        if (kind === 0) {
          const b = r.int(1, 7);
          correct = fac(1, b, 1, -b, g);
          inner = poly([1, 0, -b * b]);
          cands = [fac(1, b, 1, -b), sqf(1, -b, g), sqf(1, b, g), fac(g, b, g, -b), fac(1, b * b, 1, -b * b, g), fac(g, b, 1, -b)];
        } else if (kind === 1) {
          const a = r.nonzero(-7, 7);
          const b = r.nonzero(-7, 7);
          need(a < b && a + b !== 0);
          correct = fac(1, a, 1, b, g);
          inner = poly([1, a + b, a * b]);
          cands = [fac(1, a, 1, b), fac(1, -a, 1, -b, g), fac(g, a, 1, b), fac(1, a, 1, -b, g), fac(g, a, g, b)];
        } else {
          const a = r.nonzero(-7, 7);
          correct = sqf(1, a, g);
          inner = poly([1, 2 * a, a * a]);
          cands = [sqf(1, a), sqf(1, -a, g), fac(1, a, 1, -a, g), sqf(g, a), sqf(1, 2 * a, g)];
        }
        const expr = poly(correct.c);
        return choice(r, {
          prompt: `${josa(md(expr), "을/를")} 인수분해하면 어느 것일까요?`,
          correct: md(correct.tex),
          wrong: wrongs(correct, cands),
          hints: ["공식을 쓰기 전에 모든 항에 공통인 수가 있는지 먼저 봐요.", `공통인수 ${josa(md(`${g}`), "으로/로")} 묶으면 괄호 안은 ${J(md(inner), "이에요/예요")}.`],
          explain: `먼저 공통인수 ${josa(md(`${g}`), "으로/로")} 묶으면 ${josa(md(`${g}(${inner})`), "이에요/예요")}. 괄호 안을 공식으로 인수분해하면 ${J(md(correct.tex), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "count-k",
      title: "인수분해되는 k 찾기",
      level: 3,
      make: (r) => {
        const n = r.pick([4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21]);
        const q = r.bool() ? n : -n;
        const ks = new Set<number>();
        for (let a = -n; a <= n; a++) if (a !== 0 && q % a === 0) ks.add(a + q / a);
        const sorted = [...ks].sort((x, y) => y - x);
        const askCount = r.bool();
        const expr = `x^{2} + kx ${signed(q)}`;
        const list = sorted.join(", ");
        const lead = `${josa(md(expr), "이/가")} $(x + a)(x + b)$ ($a$, $b$는 정수) 꼴로 인수분해되도록 하는 정수 $k$`;
        const hints = [`$ab = ${q}$, $a + b = k$예요. 곱이 ${josa(md(`${q}`), "이/가")} 되는 두 정수의 쌍을 빠짐없이 찾아요.`, q > 0 ? "음수끼리 곱해도 양수가 돼요. 음수인 쌍도 잊지 않아요." : "곱이 음수이니 두 수의 부호가 달라요. 어느 쪽이 음수인지에 따라 합이 달라져요."];
        const base = `곱이 $${q}$인 두 정수의 쌍마다 합을 구하면 $k$가 될 수 있는 값은 ${josa(md(list), "이에요/예요")}.`;
        if (askCount) {
          return numeric({ prompt: `${lead}는 모두 몇 개일까요?`, answer: sorted.length, unit: "개", hints, explain: `${base} 모두 $${sorted.length}$개예요.` });
        }
        return numeric({ prompt: `${lead} 가운데 가장 큰 값을 구해 보세요.`, answer: sorted[0], hints, explain: `${base} 이 가운데 가장 큰 값은 ${josa(md(`${sorted[0]}`), "이에요/예요")}.` });
      },
    },
  ],
};
export default set;
