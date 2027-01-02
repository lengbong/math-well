import type { PracticeSet } from "@/content/types";
import { choice, evalPoly, josa, need, num, numeric, pickOne, poly, signed, type Rng } from "@/lib/practice";

/** 다항식(높은 차수부터의 계수)의 도함수 계수 */
const diff = (c: number[]) => c.slice(0, -1).map((a, i) => a * (c.length - 1 - i));
/** 인수 (x − a). a가 0이면 x */
const fac = (a: number) => (a === 0 ? "x" : `(x ${signed(-a)})`);
/** 문장 끝: …이에요/예요 */
const E = (s: string) => josa(s, "이에요/예요");

/**
 * f'(x) = m(x − p)(x − q) (p < q)인 삼차함수. 계수가 정수가 되게 m은 ±3 또는 ±6.
 * c는 상수항 k까지 넣은 계수, lead > 0이면 p에서 극대·q에서 극소.
 */
function cubic(r: Rng, k = r.int(-5, 5), allowNeg = true) {
  const p = r.int(-3, 2);
  const q = p + r.int(1, 4);
  const s = allowNeg && r.bool(0.3) ? -1 : 1;
  const base = (p + q) % 2 === 0 ? [1, (-3 * (p + q)) / 2, 3 * p * q] : [2, -3 * (p + q), 6 * p * q];
  const c = [...base.map((x) => s * x), k];
  const m = 3 * c[0];
  const factored = `${num(m)}${fac(p)}${fac(q)}`;
  const xMax = s > 0 ? p : q;
  const xMin = s > 0 ? q : p;
  return { c, p, q, s, m, factored, xMax, xMin };
}
/** 증감을 말로 */
const signs = (s: number, p: number, q: number) =>
  s > 0
    ? `$x < ${num(p)}$에서 양수, $${num(p)} < x < ${num(q)}$에서 음수, $x > ${num(q)}$에서 양수`
    : `$x < ${num(p)}$에서 음수, $${num(p)} < x < ${num(q)}$에서 양수, $x > ${num(q)}$에서 음수`;

const set: PracticeSet = {
  conceptId: "h2-monotonic-extrema",
  templates: [
    {
      id: "uphill-downhill",
      title: "오르막일까 내리막일까",
      level: 1,
      make: (r) => {
        const c = [r.pick([1, 1, -1, 2]), r.int(-3, 3), r.int(-6, 6), r.int(-4, 4)];
        need(c.filter((x) => x !== 0).length >= 3);
        const d = diff(c);
        const a = r.int(-3, 3);
        const v = evalPoly(d, a);
        need(v !== 0);
        const choices = ["오르막(증가)", "내리막(감소)", "평평한 곳(기울기 0)"];
        return pickOne({
          prompt: `함수 $f(x) = ${poly(c)}$의 그래프를 산길이라고 할 때, $x = ${num(a)}$인 곳은 오르막일까요, 내리막일까요?`,
          choices,
          correct: choices[v > 0 ? 0 : 1],
          hints: ["$f'(x)$의 부호를 보면 돼요. 양수면 오르막, 음수면 내리막이에요.", `$f'(x) = ${poly(d)}$에 ${josa(`$x = ${num(a)}$`, "을/를")} 넣어요.`],
          explain: `$f'(x) = ${poly(d)}$이니 $f'(${num(a)}) = ${num(v)}$, 곧 ${v > 0 ? "양수" : "음수"}예요. 접선이 ${v > 0 ? "위로" : "아래로"} 기울어 있으니 ${v > 0 ? "오르막(증가)" : "내리막(감소)"}이에요.`,
        });
      },
    },
    {
      id: "quadratic-interval",
      title: "이차함수가 증가·감소하는 범위",
      level: 1,
      make: (r) => {
        const p = r.pick([1, 1, 2, 3, -1, -1, -2]);
        const v = r.nonzero(-5, 5);
        const c = [p, -2 * p * v, r.int(-6, 6)];
        const inc = r.bool();
        const right = p > 0 === inc;
        const lt = (x: number) => `$x < ${num(x)}$`;
        const gt = (x: number) => `$x > ${num(x)}$`;
        return choice(r, {
          prompt: `${josa(`함수 $f(x) = ${poly(c)}$`, "이/가")} ${inc ? "증가" : "감소"}하는 $x$의 범위는?`,
          correct: right ? gt(v) : lt(v),
          wrong: [right ? lt(v) : gt(v), lt(-v), gt(-v), lt(2 * v), gt(2 * v)],
          hints: [`$f'(x) = ${poly(diff(c))}$의 부호를 조사해요.`, `$f'(x)$가 ${inc ? "양수" : "음수"}인 범위를 찾아요.`],
          explain: `$f'(x) = ${poly(diff(c))}$에서 $f'(x) ${inc ? ">" : "<"} 0$을 풀면 ${E(right ? gt(v) : lt(v))}.`,
        });
      },
    },
    {
      id: "extremum-x",
      title: "극대·극소가 되는 x",
      level: 1,
      make: (r) => {
        const f = cubic(r);
        const max = r.bool();
        const ans = max ? f.xMax : f.xMin;
        need(ans !== 0);
        return numeric({
          prompt: `${josa(`함수 $f(x) = ${poly(f.c)}$`, "이/가")} ${max ? "극대" : "극소"}가 되는 $x$의 값을 구하세요.`,
          answer: ans,
          hints: [`${josa(`$f'(x) = ${poly(diff(f.c))}$`, "을/를")} 인수분해해 $f'(x) = 0$인 $x$를 찾아요.`, max ? "$f'(x)$의 부호가 양에서 음으로 바뀌는 곳이 극대예요." : "$f'(x)$의 부호가 음에서 양으로 바뀌는 곳이 극소예요."],
          explain: `$f'(x) = ${f.factored}$이고, 부호는 ${signs(f.s, f.p, f.q)}예요. ${max ? "양에서 음으로" : "음에서 양으로"} 바뀌는 ${josa(`$x = ${num(ans)}$`, "이/가")} ${max ? "극대" : "극소"}가 되는 곳이에요.`,
        });
      },
    },
    {
      id: "extremum-value",
      title: "극댓값·극솟값 구하기",
      level: 2,
      make: (r) => {
        const f = cubic(r);
        const max = r.bool();
        const x0 = max ? f.xMax : f.xMin;
        const ans = evalPoly(f.c, x0);
        need(ans !== 0 && ans !== f.c[3]);
        return numeric({
          prompt: `함수 $f(x) = ${poly(f.c)}$의 ${max ? "극댓값" : "극솟값"}을 구하세요.`,
          answer: ans,
          hints: [`$f'(x) = ${f.factored}$예요.`, `${max ? "극대" : "극소"}가 되는 $x$를 찾아 $f(x)$에 넣어요.`],
          explain: `$f'(x) = ${f.factored}$이고, 부호는 ${signs(f.s, f.p, f.q)}예요. $x = ${num(x0)}$에서 ${max ? "극대" : "극소"}이니 ${max ? "극댓값" : "극솟값"}은 ${E(`$f(${num(x0)}) = ${num(ans)}$`)}.`,
        });
      },
    },
    {
      id: "cubic-interval",
      title: "삼차함수가 증가·감소하는 구간",
      level: 2,
      make: (r) => {
        const f = cubic(r);
        const inc = r.bool();
        const between = `$${num(f.p)} < x < ${num(f.q)}$`;
        const outside = `$x < ${num(f.p)}$ 또는 $x > ${num(f.q)}$`;
        const inside = f.s > 0 !== inc;
        return choice(r, {
          prompt: `${josa(`함수 $f(x) = ${poly(f.c)}$`, "이/가")} ${inc ? "증가" : "감소"}하는 $x$의 범위는?`,
          correct: inside ? between : outside,
          wrong: [inside ? outside : between, `$x < ${num(f.p)}$`, `$x > ${num(f.q)}$`, `$${num(-f.q)} < x < ${num(-f.p)}$`, `$x < ${num(-f.q)}$ 또는 $x > ${num(-f.p)}$`],
          hints: [`$f'(x) = ${f.factored}$예요.`, `$f'(x)$가 ${inc ? "양수" : "음수"}인 범위를 찾아요.`],
          explain: `$f'(x) = ${f.factored}$이고, 부호는 ${signs(f.s, f.p, f.q)}예요. 그래서 ${inc ? "증가" : "감소"}하는 범위는 ${inside ? between : outside}일 때예요.`,
        });
      },
    },
    {
      id: "sign-change",
      title: "f′(x) = 0이어도 극값이 아닌 곳",
      level: 2,
      make: (r) => {
        const n = r.pick([2, 3, 3]);
        const roots = r.sample([-4, -3, -2, -1, 0, 1, 2, 3, 4, 5], n).sort((a, b) => a - b);
        const mult = roots.map(() => r.pick([1, 2]));
        need(mult.includes(1) && mult.includes(2));
        const lead = r.pick(["", "", "-", "2", "3"]);
        const expr = lead + roots.map((a, i) => fac(a) + (mult[i] === 2 ? "^2" : "")).join("");
        const xs = (keep: (i: number) => boolean) => `$x = ${roots.filter((_, i) => keep(i)).map(num).join(", ")}$`;
        const simple = roots.filter((_, i) => mult[i] === 1);
        const squared = roots.filter((_, i) => mult[i] === 2);
        return choice(r, {
          prompt: `함수 $f(x)$의 도함수가 $f'(x) = ${expr}$일 때, $f(x)$가 극값을 갖는 $x$의 값을 모두 고른 것은?`,
          correct: xs((i) => mult[i] === 1),
          wrong: [xs(() => true), xs((i) => mult[i] === 2), xs((i) => i === 0), xs((i) => i === n - 1), xs((i) => i !== 0), "극값을 갖지 않아요"],
          hints: ["$f'(x) = 0$인 곳마다 그 좌우에서 $f'(x)$의 부호가 바뀌는지 확인해요.", "제곱으로 곱해진 인수는 음수가 될 수 없어서, 그곳을 지나도 부호가 바뀌지 않아요."],
          explain: `$f'(x) = 0$인 $x$는 $${roots.map(num).join(", ")}$일 때예요. 이 가운데 인수가 한 번만 곱해진 $x = ${simple.map(num).join(", ")}$에서는 $f'(x)$의 부호가 바뀌어 극값을 가져요. 제곱으로 곱해진 $x = ${squared.map(num).join(", ")}$에서는 부호가 바뀌지 않아 극값이 아니에요.`,
        });
      },
    },
    {
      id: "coefficient-from-extrema",
      title: "극값을 갖는 곳으로 계수 정하기",
      level: 2,
      make: (r) => {
        const p = r.int(-4, 3);
        const q = p + r.pick([2, 4, 6]);
        const k = r.int(-5, 5);
        const a = (-3 * (p + q)) / 2;
        const b = 3 * p * q;
        const askA = r.bool();
        const ans = askA ? a : b;
        need(ans !== 0);
        return numeric({
          prompt: `${josa(`함수 $f(x) = x^3 + ax^2 + bx${k === 0 ? "" : ` ${signed(k)}`}$`, "이/가")} $x = ${num(p)}$에서 극대, $x = ${num(q)}$에서 극소일 때, 상수 $${askA ? "a" : "b"}$의 값을 구하세요.`,
          answer: ans,
          hints: ["극값을 갖는 곳에서는 $f'(x) = 0$이에요.", `$f'(x) = 3x^2 + 2ax + b$를 $3${fac(p)}${fac(q)}$ 꼴로 쓸 수 있어야 해요.`],
          explain: `$f'(x) = 3x^2 + 2ax + b$이고, $f'(x) = 0$의 두 근이 $${num(p)}$, $${num(q)}$이니 $f'(x) = 3${fac(p)}${fac(q)} = ${poly([3, -3 * (p + q), 3 * p * q])}$이고, 계수를 비교하면 $2a = ${num(-3 * (p + q))}$, $b = ${num(b)}$이니 ${E(`$${askA ? "a" : "b"} = ${num(ans)}$`)}.`,
        });
      },
    },
    {
      id: "shift-by-k",
      title: "극값 하나로 다른 극값 찾기",
      level: 3,
      make: (r) => {
        const f = cubic(r, 0);
        const g = f.c;
        const [gMax, gMin] = [evalPoly(g, f.xMax), evalPoly(g, f.xMin)];
        const giveMin = r.bool();
        const given = r.int(-6, 8);
        const k = given - (giveMin ? gMin : gMax);
        const ans = (giveMin ? gMax : gMin) + k;
        need(k !== 0 && ans !== 0);
        const [gName, aName] = giveMin ? ["극솟값", "극댓값"] : ["극댓값", "극솟값"];
        const [gx, ax] = giveMin ? [f.xMin, f.xMax] : [f.xMax, f.xMin];
        return numeric({
          prompt: `함수 $f(x) = ${poly(g)} + k$의 ${gName}이 $${num(given)}$일 때, ${aName}을 구하세요. (단, $k$는 상수)`,
          answer: ans,
          hints: [`$f'(x) = ${f.factored}$이니 $x = ${num(f.xMax)}$에서 극대, $x = ${num(f.xMin)}$에서 극소예요.`, `$f(${num(gx)}) = ${num(given)}$에서 $k$를 구해요.`],
          explain: `$f'(x) = ${f.factored}$이니 $x = ${num(f.xMax)}$에서 극대, $x = ${num(f.xMin)}$에서 극소예요. $f(${num(gx)}) = ${num(giveMin ? gMin : gMax)} + k = ${num(given)}$에서 $k = ${num(k)}$이고, ${aName}은 ${E(`$f(${num(ax)}) = ${num(giveMin ? gMax : gMin)} ${signed(k)} = ${num(ans)}$`)}.`,
        });
      },
    },
    {
      id: "always-increasing",
      title: "실수 전체에서 증가·감소할 조건",
      level: 3,
      make: (r) => {
        const b = r.int(1, 33);
        const up = r.bool(0.6);
        const k = r.int(-4, 4);
        let t = 0;
        while ((t + 1) * (t + 1) <= 3 * b) t++;
        const count = 2 * t + 1;
        const bx = `${b === 1 ? "" : b}x`;
        const fx = up ? `x^3 + ax^2 + ${bx}` : `-x^3 + ax^2 - ${bx}`;
        const dx = up ? `3x^2 + 2ax + ${b}` : `-3x^2 + 2ax - ${b}`;
        return numeric({
          prompt: `${josa(`함수 $f(x) = ${fx}${k === 0 ? "" : ` ${signed(k)}`}$`, "이/가")} 실수 전체에서 ${up ? "증가" : "감소"}하도록 하는 정수 $a$의 개수를 구하세요.`,
          answer: count,
          unit: "개",
          hints: [`실수 전체에서 ${up ? "증가" : "감소"}하려면 모든 $x$에 대해 $f'(x) ${up ? "\\ge" : "\\le"} 0$이어야 해요.`, `이차식 $f'(x) = ${dx}$의 부호가 바뀌지 않으려면 판별식이 0 이하여야 해요.`],
          explain: `$f'(x) = ${dx} ${up ? "\\ge" : "\\le"} 0$이 모든 $x$에서 성립하려면 $\\dfrac{D}{4} = a^2 - ${3 * b} \\le 0$, 즉 $a^2 \\le ${3 * b}$이어야 해요. 이를 만족시키는 정수 $a$는 $${-t}$부터 $${t}$까지 ${count}개예요.`,
        });
      },
    },
  ],
};
export default set;
