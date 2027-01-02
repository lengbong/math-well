import type { PracticeSet } from "@/content/types";
import { choice, frac, josa, linear, need, num, numeric, range, term } from "@/lib/practice";

/** 수식에 조사를 붙인다 */
const J = (tex: string, pair: `${string}/${string}` = "이에요/예요") => josa(`$${tex}$`, pair);
const lo = (inc: boolean) => (inc ? "\\ge" : ">");
const hi = (inc: boolean) => (inc ? "\\le" : "<");
/** p < x ≤ q 꼴 */
const between = (p: number, pi: boolean, q: number, qi: boolean, v = "x") => `${num(p)} ${hi(pi)} ${v} ${hi(qi)} ${num(q)}`;
const gt = (p: number, inc: boolean) => `x ${lo(inc)} ${num(p)}`;
const lt = (q: number, inc: boolean) => `x ${hi(inc)} ${num(q)}`;
const NONE = "해가 없어요";
const ALL = "모든 실수";
const list = (xs: number[]) => xs.map(num).join(", ");
const abs = (a: number, coef = 1) => `|${linear([[coef, "x"], [-a, ""]])}|`;
/** 절댓값 부등식 |x - c| (<, >) r의 해 */
const absSol = (inside: boolean, c: number, r: number, inc: boolean) =>
  inside ? `$${between(c - r, inc, c + r, inc)}$` : `$${lt(c - r, inc)}$ 또는 $${gt(c + r, inc)}$`;

const set: PracticeSet = {
  conceptId: "h1-linear-inequality-system",
  templates: [
    {
      id: "solve-overlap",
      title: "하나씩 풀고 겹치기",
      level: 1,
      make: (r) => {
        const p = r.int(-5, 4);
        const q = p + r.int(1, 6);
        const a = r.int(2, 4);
        const b = r.nonzero(-7, 7);
        const d = r.int(1, 3);
        const e = r.nonzero(-6, 6);
        const [i1, i2] = [r.bool(), r.bool()];
        const s1 = `${linear([[a, "x"], [b, ""]])} ${lo(i1)} ${num(a * p + b)}`;
        const s2 = `${linear([[d, "x"], [e, ""]])} ${hi(i2)} ${num(d * q + e)}`;
        return choice(r, {
          prompt: `연립부등식 $${s1}$, $${s2}$의 해는?`,
          correct: `$${between(p, i1, q, i2)}$`,
          wrong: [`$${between(p, !i1, q, !i2)}$`, `$${lt(p, !i1)}$ 또는 $${gt(q, !i2)}$`, NONE, `$${gt(q, i2)}$`, `$${lt(p, i1)}$`],
          hints: ["두 부등식을 하나씩 풀어 $x > \\square$, $x \\le \\square$ 꼴로 바꿔요.", "두 범위가 겹치는 부분을 읽어요. 끝점이 들어가는지(≤, ≥)도 살펴요."],
          explain: `첫째 식을 풀면 $${gt(p, i1)}$, 둘째 식을 풀면 ${J(lt(q, i2))}. 두 범위가 겹치는 부분은 ${J(between(p, i1, q, i2))}.`,
        });
      },
    },
    {
      id: "count-integers",
      title: "정수해 세기",
      level: 1,
      make: (r) => {
        const p = r.int(-4, 3);
        const q = p + r.int(2, 7);
        const a = r.int(2, 4);
        const b = r.nonzero(-6, 6);
        const d = r.int(1, 3);
        const e = r.int(1, 9);
        const [i1, i2] = [r.bool(), r.bool()];
        const xs = range(p, q).filter((x) => (i1 ? x >= p : x > p) && (i2 ? x <= q : x < q));
        need(xs.length >= 2 && xs.length <= 6);
        const s1 = `${linear([[a, "x"], [b, ""]])} ${lo(i1)} ${num(a * p + b)}`;
        const s2 = `${linear([[e, ""], [-d, "x"]])} ${lo(i2)} ${num(e - d * q)}`;
        return numeric({
          prompt: `연립부등식 $${s1}$, $${s2}$의 해에 속하는 정수는 모두 몇 개일까요?`,
          answer: xs.length,
          unit: "개",
          hints: ["두 부등식을 하나씩 풀어요. 음수로 나누면 부등호 방향이 바뀌어요.", "공통 범위를 구한 다음, 끝점이 들어가는지 보고 정수를 세요."],
          explain: `첫째 식에서 $${gt(p, i1)}$이고, 둘째 식은 $${term(-d, "x")} ${lo(i2)} ${num(-d * q)}$에서 양변을 음수 ${J(num(-d), "으로/로")} 나누면 부등호 방향이 바뀌어 ${J(lt(q, i2))}. 공통 범위 $${between(p, i1, q, i2)}$에 속하는 정수는 $${list(xs)}$의 ${xs.length}개예요.`,
        });
      },
    },
    {
      id: "special-cases",
      title: "한 점만 겹치거나 안 겹치거나",
      level: 1,
      make: (r) => {
        const kind = r.int(0, 3);
        const a = r.int(-8, 8);
        if (kind === 0) {
          const flip = r.bool();
          const [s1, s2] = flip ? [lt(a, true), gt(a, true)] : [gt(a, true), lt(a, true)];
          return choice(r, {
            prompt: `연립부등식 $${s1}$, $${s2}$의 해는?`,
            correct: `$x = ${num(a)}$`,
            wrong: [NONE, ALL, `$${gt(a, true)}$`, `$${lt(a, true)}$`],
            hints: ["두 부등식을 수직선 위에 띠로 그려 보세요.", `두 띠의 끝점 ${J(num(a), "은/는")} 양쪽 모두에 들어가나요?`],
            explain: `두 범위는 ${J(String(a), "을/를")} 끝점으로 서로 반대쪽으로 뻗어요. 두 끝점이 모두 해에 들어가니(≤, ≥) 겹치는 곳은 한 점, ${J(`x = ${num(a)}`)}.`,
          });
        }
        if (kind === 1) {
          const gap = r.int(0, 4);
          const b = a - gap;
          const i1 = r.bool();
          const i2 = gap === 0 && i1 ? false : r.bool();
          const s1 = gt(a, i1);
          const s2 = lt(b, i2);
          const flip = r.bool();
          return choice(r, {
            prompt: `연립부등식 $${flip ? s2 : s1}$, $${flip ? s1 : s2}$의 해는?`,
            correct: NONE,
            wrong: gap === 0 ? [`$x = ${num(a)}$`, ALL, `$${gt(a, true)}$`, `$${lt(a, true)}$`] : [`$${between(b, true, a, true)}$`, `$${between(b, false, a, false)}$`, ALL, `$x = ${num(a)}$`],
            hints: ["두 부등식을 수직선 위에 띠로 그려 보세요.", "두 띠가 겹치는 곳이 있나요? 끝점이 빈 점(○)인지도 살펴요."],
            explain:
              gap === 0
                ? `두 띠는 $${num(a)}$에서 맞닿지만, 한쪽 끝점이 해에 들어가지 않아요(<, >). 두 부등식을 모두 만족하는 수가 없으니 해가 없어요.`
                : `$${s1}$인 수는 $${num(a)}$보다 작을 수 없는데, $${s2}$인 수는 $${num(b)}$보다 클 수 없어요. 두 띠가 겹치지 않으니 해가 없어요.`,
          });
        }
        const b = a + r.int(1, 5);
        const [i1, i2] = [r.bool(), r.bool()];
        if (kind === 2) {
          // 같은 방향(오른쪽): 더 안쪽인 b 쪽이 해
          const flip = r.bool();
          const [s1, s2] = [gt(a, i1), gt(b, i2)];
          return choice(r, {
            prompt: `연립부등식 $${flip ? s2 : s1}$, $${flip ? s1 : s2}$의 해는?`,
            correct: `$${s2}$`,
            wrong: [`$${s1}$`, `$${between(a, i1, b, !i2)}$`, NONE, ALL],
            hints: ["두 띠가 모두 오른쪽으로 뻗어요.", "같은 방향이면 더 좁은 쪽이 겹치는 부분이에요."],
            explain: `두 범위가 모두 오른쪽으로 뻗으니, 겹치는 부분은 더 안쪽인 ${J(s2)}. $${num(b)}$보다 큰 수는 저절로 $${num(a)}$보다도 커요.`,
          });
        }
        const flip = r.bool();
        const [s1, s2] = [lt(a, i1), lt(b, i2)];
        return choice(r, {
          prompt: `연립부등식 $${flip ? s2 : s1}$, $${flip ? s1 : s2}$의 해는?`,
          correct: `$${s1}$`,
          wrong: [`$${s2}$`, `$${between(a, !i1, b, i2)}$`, NONE, ALL],
          hints: ["두 띠가 모두 왼쪽으로 뻗어요.", "같은 방향이면 더 좁은 쪽이 겹치는 부분이에요."],
          explain: `두 범위가 모두 왼쪽으로 뻗으니, 겹치는 부분은 더 안쪽인 ${J(s1)}. $${num(a)}$보다 작은 수는 저절로 $${num(b)}$보다도 작아요.`,
        });
      },
    },
    {
      id: "abc-form",
      title: "A < B < C 꼴",
      level: 2,
      make: (r) => {
        const p = r.int(-5, 3);
        const q = p + r.int(1, 6);
        const k = r.pick([2, 2, 3]);
        const b = r.nonzero(-6, 6);
        const a = b + (k - 1) * p;
        const c = b + (k - 1) * q;
        const [i1, i2] = [r.bool(), r.bool()];
        const A = linear([[1, "x"], [a, ""]]);
        const B = linear([[k, "x"], [b, ""]]);
        const C = linear([[1, "x"], [c, ""]]);
        return choice(r, {
          prompt: `부등식 $${A} ${hi(i1)} ${B} ${hi(i2)} ${C}$의 해는?`,
          correct: `$${between(p, i1, q, i2)}$`,
          wrong: [`$${between(p, !i1, q, !i2)}$`, `$${gt(p, i1)}$`, `$${lt(q, i2)}$`, `$${between(-q, i2, -p, i1)}$`, NONE],
          hints: [`가운데 식과 양쪽을 하나씩 짝지어요: $${A} ${hi(i1)} ${B}$ 그리고 $${B} ${hi(i2)} ${C}$`, "두 부등식을 하나씩 풀어 겹치는 부분을 읽어요."],
          explain: `앞쪽 짝 $${A} ${hi(i1)} ${B}$에서 $${term(-(k - 1), "x")} ${hi(i1)} ${num(b - a)}$, 곧 $${gt(p, i1)}$이고, 뒤쪽 짝 $${B} ${hi(i2)} ${C}$에서 ${k === 2 ? "" : `$${term(k - 1, "x")} ${hi(i2)} ${num(c - b)}$, 곧 `}${J(lt(q, i2))}. 겹치는 부분은 ${J(between(p, i1, q, i2))}.`,
        });
      },
    },
    {
      id: "middle-only",
      title: "x가 가운데에만 있을 때",
      level: 2,
      make: (r) => {
        const p = r.int(-6, 4);
        const q = p + r.int(2, 7);
        const a = r.int(2, 5);
        const b = r.nonzero(-9, 9);
        const i1 = r.bool();
        const i2 = !i1;
        const big = r.bool();
        const ans = big ? (i2 ? q : q - 1) : i1 ? p : p + 1;
        const mid = linear([[a, "x"], [b, ""]]);
        return numeric({
          prompt: `부등식 $${num(a * p + b)} ${hi(i1)} ${mid} ${hi(i2)} ${num(a * q + b)}$의 해에 속하는 정수 중 가장 ${big ? "큰" : "작은"} 수를 구하세요.`,
          answer: ans,
          hints: [`세 부분 모두에 똑같이 ${J(num(-b), "을/를")} 더해요.`, `그다음 세 부분을 모두 ${josa(a, "으로/로")} 나눠요. 끝점이 들어가는지 잘 봐요.`],
          explain: `세 부분에서 상수항을 없애면 $${between(a * p, i1, a * q, i2, term(a, "x"))}$, ${josa(a, "으로/로")} 나누면 ${J(between(p, i1, q, i2))}. ${(big ? i2 : i1) ? `$${num(big ? q : p)}$도 해에 들어가니` : `${J(num(big ? q : p), "은/는")} 들어가지 않으니`} 가장 ${big ? "큰" : "작은"} 정수는 ${J(num(ans))}.`,
        });
      },
    },
    {
      id: "abs-range",
      title: "절댓값 부등식은 거리로",
      level: 2,
      make: (r) => {
        const c = r.nonzero(-7, 7);
        const d = r.int(1, 6);
        const inside = r.bool();
        const inc = r.bool();
        const op = inside ? hi(inc) : lo(inc);
        return choice(r, {
          prompt: `부등식 $${abs(c)} ${op} ${d}$의 해는?`,
          correct: absSol(inside, c, d, inc),
          wrong: [absSol(!inside, c, d, inc), absSol(inside, -c, d, inc), absSol(!inside, -c, d, inc), `$${between(-d, inc, d, inc)}$`, `$${inside ? lt(c + d, inc) : gt(c + d, inc)}$`],
          hints: [`$${abs(c)}$의 값은 수직선에서 $${num(c)}$에서 $x$까지의 거리예요.`, `거리가 $${d}$보다 ${inside ? "작은(가까운)" : "큰(먼)"} 곳은 한 조각일까요, 두 조각일까요?`],
          explain: `가운데 $${num(c)}$에서 거리가 $${d}$${inc ? (inside ? " 이하" : " 이상") : inside ? "보다 작은" : "보다 큰"}${inc ? "인" : ""} 곳이에요. 경계는 ${J(`${num(c)} - ${d} = ${num(c - d)}`, "과/와")} $${num(c)} + ${d} = ${num(c + d)}$이고, ${inside ? "그 사이" : "그 바깥쪽"}이니 해는 ${absSol(inside, c, d, inc)} 범위예요.`,
        });
      },
    },
    {
      id: "abs-count",
      title: "절댓값 부등식의 정수해",
      level: 2,
      make: (r) => {
        const a = r.pick([2, 3]);
        const b = r.nonzero(-7, 7);
        const d = r.int(2, 9);
        const inc = r.bool();
        const xs = range(-30, 30).filter((x) => (inc ? Math.abs(a * x - b) <= d : Math.abs(a * x - b) < d));
        need(xs.length >= 2 && xs.length <= 7);
        const inner = linear([[a, "x"], [-b, ""]]);
        return numeric({
          prompt: `부등식 ${J(`|${inner}| ${hi(inc)} ${d}`, "을/를")} 만족하는 정수 $x$는 모두 몇 개일까요?`,
          answer: xs.length,
          unit: "개",
          hints: [`${J(`|${inner}| ${hi(inc)} ${d}`, "은/는")} ${J(`${-d} ${hi(inc)} ${inner} ${hi(inc)} ${d}`, "과/와")} 같아요.`, `세 부분에 똑같이 더하고, ${josa(a, "으로/로")} 나눠요.`],
          explain: `$${-d} ${hi(inc)} ${inner} ${hi(inc)} ${d}$에서 $${num(b - d)} ${hi(inc)} ${term(a, "x")} ${hi(inc)} ${num(b + d)}$, 곧 $${frac(b - d, a)} ${hi(inc)} x ${hi(inc)} ${frac(b + d, a)}$ 범위예요. 이 범위의 정수는 $${list(xs)}$의 ${xs.length}개예요.`,
        });
      },
    },
    {
      id: "param-integer-count",
      title: "정수해의 개수로 범위 정하기",
      level: 3,
      make: (r) => {
        const a = r.int(-4, 5);
        const n = r.int(2, 5);
        const i1 = r.bool();
        const i2 = r.bool();
        const first = i1 ? a : a + 1;
        const last = first + n - 1;
        // x < k: last < k ≤ last + 1, x ≤ k: last ≤ k < last + 1
        const ans = (s: number) => between(last + s, i2, last + 1 + s, !i2, "k");
        return choice(r, {
          prompt: `연립부등식 $${gt(a, i1)}$, $x ${hi(i2)} k$를 만족하는 정수 $x$가 정확히 ${n}개일 때, 상수 $k$의 값의 범위는?`,
          correct: `$${ans(0)}$`,
          wrong: [`$${between(last, !i2, last + 1, i2, "k")}$`, `$${ans(-1)}$`, `$${ans(1)}$`, `$${between(last - 1, !i2, last, i2, "k")}$`],
          hints: [`정수해 ${n}개가 어떤 수들인지 먼저 적어 보세요. 가장 작은 것은 ${J(num(first))}.`, `${J(num(last), "은/는")} 해에 들어가고 ${J(num(last + 1), "은/는")} 들어가지 않아야 해요. $k$가 딱 그 수일 때도 따져 봐요.`],
          explain: `정수해는 $${list(range(first, last))}$의 ${n}개여야 해요. ${J(num(last), "은/는")} $x ${hi(i2)} k$를 만족하고 ${J(num(last + 1), "은/는")} 만족하지 않아야 하니 ${J(ans(0))}. ${i2 ? `$k = ${num(last + 1)}$이면 $${num(last + 1)}$도 해가 되어 안 돼요.` : `$k = ${num(last + 1)}$이어도 $x < ${num(last + 1)}$이라 ${J(num(last + 1), "은/는")} 빠져요.`}`,
        });
      },
    },
    {
      id: "two-abs",
      title: "두 거리의 합",
      level: 3,
      make: (r) => {
        const a = r.int(-5, 3);
        const b = a + r.int(1, 4);
        const c = b - a + r.int(1, 6);
        const inc = r.bool();
        const f = (x: number) => Math.abs(x - a) + Math.abs(x - b);
        const xs = range(-40, 40).filter((x) => (inc ? f(x) <= c : f(x) < c));
        need(xs.length >= 3 && xs.length <= 9 && a !== 0 && b !== 0);
        const s = a + b;
        const L = frac(s - c, 2);
        const R = frac(s + c, 2);
        const h = hi(inc);
        return numeric({
          prompt: `부등식 ${J(`${abs(a)} + ${abs(b)} ${h} ${c}`, "을/를")} 만족하는 정수 $x$는 모두 몇 개일까요?`,
          answer: xs.length,
          unit: "개",
          hints: [
            `$${num(a)}$에서의 거리와 $${num(b)}$에서의 거리의 합이에요. 두 수 사이에서는 그 합이 늘 ${J(num(b - a))}.`,
            `$x \\ge ${num(b)}$일 때, $${num(a)} \\le x < ${num(b)}$일 때, $x < ${num(a)}$일 때로 나눠 절댓값 기호를 없애요.`,
          ],
          explain: `$x \\ge ${num(b)}$일 때는 $${linear([[2, "x"], [-s, ""]])} ${h} ${c}$에서 $x ${h} ${R}$, $${num(a)} \\le x < ${num(b)}$일 때는 합이 늘 ${J(num(b - a), "이라서/라서")} 모두 해, $x < ${num(a)}$일 때는 $${linear([[-2, "x"], [s, ""]])} ${h} ${c}$에서 $x ${lo(inc)} ${L}$ 범위예요. 합치면 $${L} ${h} x ${h} ${R}$ 범위이고, 정수는 $${list(xs)}$의 ${xs.length}개예요.`,
        });
      },
    },
  ],
};
export default set;
