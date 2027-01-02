import type { PracticeSet } from "@/content/types";
import { choice, frac, josa, linear, need, num, numeric, pickOne, poly, range, signed } from "@/lib/practice";

/** 수식에 조사를 붙인다 */
const J = (tex: string, pair: `${string}/${string}` = "이에요/예요") => josa(`$${tex}$`, pair);
const lo = (inc: boolean) => (inc ? "\\ge" : ">");
const hi = (inc: boolean) => (inc ? "\\le" : "<");
const between = (p: number, pi: boolean, q: number, qi: boolean, v = "x") => `${num(p)} ${hi(pi)} ${v} ${hi(qi)} ${num(q)}`;
/** 두 근 p < q의 안쪽 또는 바깥쪽(보기용 md) */
const sol = (inside: boolean, p: number, q: number, inc: boolean) =>
  inside ? `$${between(p, inc, q, inc)}$` : `$x ${hi(inc)} ${num(p)}$ 또는 $x ${lo(inc)} ${num(q)}$`;
/** (x - a) 꼴의 인수. a가 0이면 x */
const fac = (a: number) => (a === 0 ? "x" : `(x ${signed(-a)})`);
/** x² - (p+q)x + pq */
const quad = (p: number, q: number, lead = 1) => poly([lead, -lead * (p + q), lead * p * q]);
const list = (xs: number[]) => xs.map(num).join(", ");
const NONE = "해가 없어요";
const ALL = "모든 실수";

const set: PracticeSet = {
  conceptId: "h1-quadratic-inequality",
  templates: [
    {
      id: "factored-sign",
      title: "안쪽일까, 바깥쪽일까",
      level: 1,
      make: (r) => {
        const p = r.int(-7, 5);
        const q = p + r.int(1, 7);
        const inside = r.bool();
        const inc = r.bool();
        const op = inside ? hi(inc) : lo(inc);
        return choice(r, {
          prompt: `이차부등식 $${fac(p)}${fac(q)} ${op} 0$의 해는?`,
          correct: sol(inside, p, q, inc),
          wrong: [sol(!inside, p, q, inc), sol(inside, -q, -p, inc), sol(!inside, -q, -p, inc), sol(inside, p, q, !inc), ALL],
          hints: [`식의 값이 0이 되는 $x$, 곧 경계부터 찾아요.`, `$x^{2}$ 앞이 양수라 아래로 볼록해요. ${inside ? "$x$축보다 아래인 곳은 두 경계의 안쪽일까요, 바깥쪽일까요?" : "$x$축보다 위인 곳은 두 경계의 안쪽일까요, 바깥쪽일까요?"}`],
          explain: `경계는 ${J(`x = ${num(p)}`, "과/와")} ${J(`x = ${num(q)}`)}. 아래로 볼록한 포물선이 $x$축보다 ${inside ? "아래" : "위"}에 있는 곳은 두 경계의 ${inside ? "안쪽" : "바깥쪽"}이에요. ${inc ? "경계에서는 식의 값이 0이라 경계도 들어가요. " : ""}그래서 해는 ${sol(inside, p, q, inc)} 범위예요.`,
        });
      },
    },
    {
      id: "count-integers",
      title: "정수 해 세기",
      level: 1,
      make: (r) => {
        const p = r.int(-6, 4);
        const q = p + r.int(2, 7);
        const inc = r.bool();
        need(p + q !== 0 && p * q !== 0);
        const xs = range(p, q).filter((x) => (inc ? true : x > p && x < q));
        need(xs.length >= 1 && xs.length <= 7);
        return numeric({
          prompt: `이차부등식 $${quad(p, q)} ${hi(inc)} 0$을 만족하는 정수 $x$는 모두 몇 개일까요?`,
          answer: xs.length,
          unit: "개",
          hints: ["왼쪽을 인수분해해서 경계를 찾아요.", `$${hi(inc)} 0$은 포물선이 $x$축보다 아래${inc ? "이거나 $x$축 위" : ""}인 곳, 곧 두 경계의 안쪽이에요.`],
          explain: `$${quad(p, q)} = ${fac(p)}${fac(q)}$이니 경계는 $${num(p)}$, $${num(q)}$이고, 해는 두 경계의 안쪽 ${J(between(p, inc, q, inc))}. ${inc ? "경계도 들어가니" : "경계는 빠지니"} 정수는 $${list(xs)}$의 ${xs.length}개예요.`,
        });
      },
    },
    {
      id: "negative-lead",
      title: "x² 앞이 음수일 때",
      level: 1,
      make: (r) => {
        const p = r.int(-6, 4);
        const q = p + r.int(1, 7);
        need(p + q !== 0);
        const inc = r.bool();
        // -x² + … (op) 0  ⇔  x² - … (반대 op) 0
        const inside = r.bool();
        const op = inside ? lo(inc) : hi(inc);
        const flipped = inside ? hi(inc) : lo(inc);
        return choice(r, {
          prompt: `이차부등식 $${quad(p, q, -1)} ${op} 0$의 해는?`,
          correct: sol(inside, p, q, inc),
          wrong: [sol(!inside, p, q, inc), sol(inside, -q, -p, inc), sol(!inside, -q, -p, inc), NONE, ALL],
          hints: ["양변에 $-1$을 곱해 $x^{2}$ 앞을 양수로 바꿔요. 부등호 방향도 바뀌어요.", "바꾼 식을 인수분해해서 경계를 찾고, 안쪽인지 바깥쪽인지 정해요."],
          explain: `양변에 $-1$을 곱하면 부등호 방향이 바뀌어 $${quad(p, q)} ${flipped} 0$, 곧 $${fac(p)}${fac(q)} ${flipped} 0$이에요. 경계 $${num(p)}$, $${num(q)}$의 ${inside ? "안쪽" : "바깥쪽"}이니 해는 ${sol(inside, p, q, inc)} 범위예요.`,
        });
      },
    },
    {
      id: "touch-or-apart",
      title: "x축에 닿거나 떨어져 있을 때",
      level: 2,
      make: (r) => {
        const v = r.nonzero(-6, 6);
        const touch = r.bool();
        const m = touch ? 0 : r.int(1, 6);
        const ops = ["> 0", "\\ge 0", "< 0", "\\le 0"];
        const k = r.int(0, 3);
        const f = poly([1, -2 * v, v * v + m]);
        const choices = [ALL, `$x \\ne ${num(v)}$인 모든 실수`, `$x = ${num(v)}$`, NONE];
        const correct = touch ? [choices[1], ALL, NONE, choices[2]][k] : [ALL, ALL, NONE, NONE][k];
        const sq = `${fac(v)}^{2}`;
        return pickOne({
          prompt: `이차부등식 $${f} ${ops[k]}$의 해는?`,
          choices,
          correct,
          hints: ["왼쪽을 완전제곱식 꼴로 바꿔 보세요. 포물선이 $x$축과 만나나요?", "제곱한 값은 0보다 작을 수 없어요. 0이 되는 때가 있는지도 살펴요."],
          explain: touch
            ? `$${f} = ${sq}$이라 포물선이 $x$축에 $x = ${num(v)}$인 점에서만 닿아요. 식의 값은 $x = ${num(v)}$일 때 0이고 나머지에서는 모두 양수예요. 그래서 $${ops[k]}$의 해는 ${[`$x \\ne ${num(v)}$인 모든 실수예요`, "모든 실수예요", "없어요", `$x = ${num(v)}$ 하나뿐이에요`][k]}.`
            : `$${f} = ${sq} + ${m}$이라 식의 값이 늘 $${m}$ 이상, 곧 늘 양수예요. 포물선이 $x$축과 떨어져 위에 떠 있으니 $${ops[k]}$의 해는 ${k < 2 ? "모든 실수예요" : "없어요"}.`,
        });
      },
    },
    {
      id: "reverse-coefficients",
      title: "해에서 식 거꾸로 만들기",
      level: 2,
      make: (r) => {
        const p = r.int(-6, 4);
        const q = p + r.int(1, 7);
        const inside = r.bool();
        const inc = r.bool();
        const a = -(p + q);
        const b = p * q;
        need(a !== 0 && b !== 0 && a + b !== 0);
        const op = inside ? hi(inc) : lo(inc);
        return numeric({
          prompt: `이차부등식 $x^{2} + ax + b ${op} 0$의 해가 ${sol(inside, p, q, inc)}일 때, $a + b$의 값을 구하세요. (단, $a$, $b$는 상수)`,
          answer: a + b,
          hints: [`경계가 $${num(p)}$, $${num(q)}$이니 왼쪽 식은 $${fac(p)}${fac(q)}$ 꼴로 인수분해돼요.`, "그 식을 전개해서 $x^{2} + ax + b$와 견줘요."],
          explain: `해의 경계가 $${num(p)}$, $${num(q)}$이니 $x^{2} + ax + b = ${fac(p)}${fac(q)} = ${quad(p, q)}$ 꼴이에요. 그래서 $a = ${num(a)}$, $b = ${num(b)}$이고 ${J(`a + b = ${num(a + b)}`)}.`,
        });
      },
    },
    {
      id: "system-count",
      title: "연립이차부등식",
      level: 2,
      make: (r) => {
        const p = r.int(-5, 2);
        const q = p + r.int(3, 7);
        const s = r.int(-4, 3);
        const t = s + r.int(1, 5);
        const [i1, i2] = [r.bool(), r.bool()];
        need(p + q !== 0 && !(s === p && t === q));
        const in1 = (x: number) => (i1 ? x >= p && x <= q : x > p && x < q);
        const in2 = (x: number) => (i2 ? x <= s || x >= t : x < s || x > t);
        const all = range(-20, 20);
        const xs = all.filter((x) => in1(x) && in2(x));
        need(xs.length >= 1 && xs.length <= 6 && xs.length < all.filter(in1).length);
        return numeric({
          prompt: `연립부등식 $${quad(p, q)} ${hi(i1)} 0$, $${quad(s, t)} ${lo(i2)} 0$을 동시에 만족하는 정수 $x$는 모두 몇 개일까요?`,
          answer: xs.length,
          unit: "개",
          hints: ["두 이차부등식을 하나씩 풀어요. 하나는 두 경계의 안쪽, 하나는 바깥쪽이에요.", "두 해를 수직선 위에 그려 겹치는 부분의 정수를 세요. 끝점이 들어가는지 살펴요."],
          explain: `첫째는 $${fac(p)}${fac(q)} ${hi(i1)} 0$에서 $${between(p, i1, q, i1)}$, 둘째는 $${fac(s)}${fac(t)} ${lo(i2)} 0$에서 ${sol(false, s, t, i2)} 범위예요. 둘을 모두 만족하는 정수는 $${list(xs)}$의 ${xs.length}개예요.`,
        });
      },
    },
    {
      id: "ball-height",
      title: "공이 높이 떠 있는 시간",
      level: 2,
      make: (r) => {
        const p = r.int(1, 5);
        const q = p + r.int(1, 6);
        const h = p * q;
        return numeric({
          prompt: `공을 던진 지 $x$초 뒤의 높이가 $y = ${poly([-1, p + q, 0])}$ (m)예요. 공이 ${h} m보다 높이 떠 있는 시간은 몇 초 동안일까요?`,
          answer: q - p,
          unit: "초",
          hints: [`높이가 ${h} m보다 높다는 것을 부등식 $${poly([-1, p + q, 0])} > ${h}$ 꼴로 써요.`, "모든 항을 한쪽으로 모으고 $x^{2}$ 앞을 양수로 바꿔 풀어요."],
          explain: `$${poly([-1, p + q, 0])} > ${h}$ 꼴을 정리하면 $${quad(p, q)} < 0$, 곧 $${fac(p)}${fac(q)} < 0$이에요. 해는 $${between(p, false, q, false)}$ 범위라서 공은 $${q} - ${p} = ${q - p}$(초) 동안 ${h} m보다 높이 떠 있어요.`,
        });
      },
    },
    {
      id: "always-positive",
      title: "늘 떠 있게 하기",
      level: 3,
      make: (r) => {
        const b = r.nonzero(-11, 11);
        need(Math.abs(b) >= 2);
        const inc = r.bool();
        const ans = inc ? Math.ceil((b * b) / 4) : Math.floor((b * b) / 4) + 1;
        const f = linear([[1, "x^{2}"], [b, "x"], [1, "k"]]);
        return numeric({
          prompt: `이차부등식 $${f} ${lo(inc)} 0$이 모든 실수 $x$에 대하여 성립하도록 하는 정수 $k$의 최솟값을 구하세요.`,
          answer: ans,
          hints: [`$y = ${f}$의 그래프가 $x$축${inc ? "에 닿거나 $x$축과 떨어져 위에" : "과 만나지 않고 위에"} 있어야 해요.`, `판별식 $D = ${b * b} - 4k$의 부호를 따져요.`],
          explain: `모든 실수에서 성립하려면 포물선이 $x$축${inc ? "보다 아래로 내려가지 않아야 하니 $D \\le 0$" : "과 만나지 않아야 하니 $D < 0$"}이어야 해요. $D = ${b * b} - 4k ${inc ? "\\le" : "<"} 0$에서 $k ${lo(inc)} ${frac(b * b, 4)}$ 범위이고, 이 가운데 가장 작은 정수는 ${J(num(ans))}.`,
        });
      },
    },
    {
      id: "param-integer-count",
      title: "정수 해의 개수로 범위 정하기",
      level: 3,
      make: (r) => {
        const a = r.int(-5, 4);
        const n = r.int(2, 5);
        const inc = r.bool();
        const first = inc ? a : a + 1;
        const last = first + n - 1;
        // a < x < k: last < k ≤ last + 1,  a ≤ x ≤ k: last ≤ k < last + 1
        const ans = (s: number) => between(last + s, inc, last + 1 + s, !inc, "k");
        return choice(r, {
          prompt: `이차부등식 $${fac(a)}(x - k) ${hi(inc)} 0$을 만족하는 정수 $x$가 정확히 ${n}개일 때, 상수 $k$의 값의 범위는? (단, $k > ${num(a)}$)`,
          correct: `$${ans(0)}$`,
          wrong: [`$${between(last, !inc, last + 1, inc, "k")}$`, `$${ans(-1)}$`, `$${ans(1)}$`, `$${between(last - 1, !inc, last, inc, "k")}$`],
          hints: [`$k > ${num(a)}$이니 해는 $${num(a)} ${hi(inc)} x ${hi(inc)} k$예요. 정수 해 ${n}개를 먼저 적어 보세요.`, `${J(num(last), "은/는")} 해에 들어가고 ${J(num(last + 1), "은/는")} 들어가지 않아야 해요. $k$가 딱 그 수일 때도 따져 봐요.`],
          explain: `해는 $${num(a)} ${hi(inc)} x ${hi(inc)} k$이고, 정수 해는 $${list(range(first, last))}$의 ${n}개여야 해요. ${J(num(last), "은/는")} 해에 들어가고 ${J(num(last + 1), "은/는")} 들어가지 않아야 하니 ${J(ans(0))}. ${inc ? `$k = ${num(last + 1)}$이면 $${num(last + 1)}$도 해가 되어 안 돼요.` : `$k = ${num(last + 1)}$이어도 $x < ${num(last + 1)}$이라 ${J(num(last + 1), "은/는")} 빠져요.`}`,
        });
      },
    },
  ],
};
export default set;
