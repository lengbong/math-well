import type { PracticeSet } from "@/content/types";
import { choice, evalPoly, josa, need, num, numeric, poly, signed, type Rng } from "@/lib/practice";

/** 다항식(높은 차수부터의 계수)의 도함수 계수 */
const diff = (c: number[]) => c.slice(0, -1).map((a, i) => a * (c.length - 1 - i));
/** 인수 (x − a). a가 0이면 x */
const fac = (a: number, v = "x") => (a === 0 ? v : `(${v} ${signed(-a)})`);
/** 문장 끝: …이에요/예요 */
const E = (s: string) => josa(s, "이에요/예요");

/** f'(x) = m(x − p)(x − q) (p < q)인 삼차식의 계수(상수항 0). 계수가 정수가 되게 m은 3 또는 6(s = −1이면 부호 반대) */
function cubicBase(p: number, q: number, s = 1): number[] {
  const base = (p + q) % 2 === 0 ? [1, (-3 * (p + q)) / 2, 3 * p * q] : [2, -3 * (p + q), 6 * p * q];
  return [...base.map((x) => s * x), 0];
}
const factored = (c: number[], p: number, q: number, v = "x") => `${num(3 * c[0])}${fac(p, v)}${fac(q, v)}`;

/** 닫힌구간 [a, b]에서 살펴볼 후보(양 끝과 구간 안의 극값)와 최댓값·최솟값 */
function onInterval(c: number[], p: number, q: number, a: number, b: number) {
  const inside = [p, q].filter((x) => a < x && x < b);
  const xs = [a, ...inside, b];
  const vals = xs.map((x) => evalPoly(c, x));
  return { inside, xs, vals, max: Math.max(...vals), min: Math.min(...vals) };
}
/** 구간과 삼차함수를 함께 고른다(구간 안에 f'(x) = 0인 점이 하나 이상) */
function intervalCase(r: Rng) {
  const p = r.int(-2, 1);
  const q = p + r.int(1, 3);
  const s = r.bool(0.25) ? -1 : 1;
  const a = r.int(p - 2, q - 1);
  const b = r.int(a + 2, q + 2);
  need(b - a <= 5);
  const c = cubicBase(p, q, s);
  const info = onInterval(c, p, q, a, b);
  need(info.inside.length >= 1 && info.max !== info.min);
  return { p, q, a, b, c, ...info };
}
const candidates = (xs: number[], vals: number[]) => xs.map((x, i) => `$f(${num(x)}) = ${num(vals[i])}$`).join(", ");
const zeros = (xs: number[], v = "x") => xs.map((x) => `$${v} = ${num(x)}$`).join(", ");

/** 네 귀퉁이를 잘라 만드는 상자: 가로 A, 세로 B(A > B)에서 부피가 최대일 때 자르는 길이 x가 자연수인 것 */
const RECTS: { A: number; B: number; x: number; other: string }[] = [];
for (let A = 6; A <= 40; A++) {
  for (let B = 3; B < A; B++) {
    for (let x = 1; 2 * x < B; x++) {
      // V'(x) = 12x² − 4(A + B)x + AB = (x − x₁)(12x − AB/x₁)의 작은 근이 x
      if (12 * x * x - 4 * (A + B) * x + A * B !== 0) continue;
      const otherNum = A * B; // 다른 근 = AB / (12x)
      if (otherNum > 12 * x * x) RECTS.push({ A, B, x, other: `\\frac{${otherNum / gcd2(otherNum, 12 * x)}}{${(12 * x) / gcd2(otherNum, 12 * x)}}` });
    }
  }
}
function gcd2(a: number, b: number): number {
  while (b) [a, b] = [b, a % b];
  return a;
}

const set: PracticeSet = {
  conceptId: "h2-derivative-application",
  templates: [
    {
      id: "velocity-acceleration",
      title: "속도와 가속도",
      level: 1,
      make: (r) => {
        const c = [r.pick([1, 1, 2]), r.int(-6, 6), r.int(-9, 9), 0];
        need(c[1] !== 0 && c[2] !== 0);
        const v = diff(c);
        const acc = diff(v);
        const t0 = r.int(1, 4);
        const askV = r.bool();
        const ans = askV ? evalPoly(v, t0) : evalPoly(acc, t0);
        need(ans !== 0);
        return numeric({
          prompt: `수직선 위를 움직이는 점 P의 시각 $t$에서의 위치가 $x(t) = ${poly(c, "t")}$일 때, 시각 $t = ${t0}$에서의 점 P의 ${askV ? "속도" : "가속도"}를 구하세요.`,
          answer: ans,
          hints: askV ? ["속도는 위치를 미분한 것이에요. $v(t) = x'(t)$"] : ["위치를 미분하면 속도, 속도를 한 번 더 미분하면 가속도예요.", `$v(t) = ${poly(v, "t")}$`],
          explain: askV
            ? `$v(t) = x'(t) = ${poly(v, "t")}$이니 ${E(`$v(${t0}) = ${num(ans)}$`)}.`
            : `$v(t) = x'(t) = ${poly(v, "t")}$이고 $a(t) = v'(t) = ${poly(acc, "t")}$이니 ${E(`$a(${t0}) = ${num(ans)}$`)}.`,
        });
      },
    },
    {
      id: "direction-speed",
      title: "움직이는 방향과 속력",
      level: 1,
      make: (r) => {
        const c = [1, r.int(-7, -2), r.int(3, 12), 0];
        const v = diff(c);
        const t0 = r.int(1, 4);
        const [x0, v0, a0] = [evalPoly(c, t0), evalPoly(v, t0), evalPoly(diff(v), t0)];
        need(v0 !== 0);
        const say = (right: boolean, speed: number) => `${right ? "오른쪽" : "왼쪽"}으로, 속력 ${Math.abs(speed)}`;
        return choice(r, {
          prompt: `수직선(오른쪽이 양의 방향) 위를 움직이는 점 P의 시각 $t$에서의 위치가 $x(t) = ${poly(c, "t")}$일 때, 시각 $t = ${t0}$에서 점 P는 어느 쪽으로, 얼마의 속력으로 움직일까요?`,
          correct: say(v0 > 0, v0),
          wrong: [say(v0 < 0, v0), say(x0 >= 0, x0), say(x0 < 0, x0), say(a0 >= 0, a0), say(a0 < 0, a0), say(v0 > 0, v0 + 1)],
          hints: ["속도 $v(t) = x'(t)$의 부호가 방향, 절댓값이 속력이에요.", `$v(t) = ${poly(v, "t")}$`],
          explain: `$v(t) = ${poly(v, "t")}$이니 ${E(`$v(${t0}) = ${num(v0)}$`)}. 속도가 ${v0 > 0 ? "양수" : "음수"}이니 ${v0 > 0 ? "오른쪽" : "왼쪽"}으로 움직이고, 속력은 ${E(`$|v(${t0})| = ${Math.abs(v0)}$`)}. 위치 $x(${t0}) = ${num(x0)}$의 부호와 헷갈리지 마세요.`,
        });
      },
    },
    {
      id: "root-count-from-extrema",
      title: "극값으로 실근의 개수 세기",
      level: 1,
      make: (r) => {
        const m = r.int(-9, 4);
        const M = m + r.int(2, 9);
        const kind = r.pick(["in", "in", "top", "bottom", "above", "below"] as const);
        const k = kind === "in" ? r.int(m + 1, M - 1) : kind === "top" ? M : kind === "bottom" ? m : kind === "above" ? M + r.int(1, 4) : m - r.int(1, 4);
        const ans = kind === "in" ? 3 : kind === "top" || kind === "bottom" ? 2 : 1;
        const why =
          kind === "in"
            ? `$${num(m)} < ${num(k)} < ${num(M)}$이라 가로선은 극솟값과 극댓값 사이를 지나고, 곡선과 세 점에서 만나요`
            : kind === "top"
              ? "가로선이 꼭대기(극대)에 살짝 닿고 다른 한 점에서 곡선을 지나가요"
              : kind === "bottom"
                ? "가로선이 골짜기(극소)에 살짝 닿고 다른 한 점에서 곡선을 지나가요"
                : kind === "above"
                  ? `$${num(k)} > ${num(M)}$이라 가로선이 극댓값보다 위에 있어 곡선과 한 점에서만 만나요`
                  : `$${num(k)} < ${num(m)}$이라 가로선이 극솟값보다 아래에 있어 곡선과 한 점에서만 만나요`;
        return numeric({
          prompt: `삼차함수 $f(x)$의 극댓값이 $${num(M)}$, 극솟값이 $${num(m)}$일 때, 방정식 $f(x) = ${num(k)}$의 서로 다른 실근의 개수를 구하세요.`,
          answer: ans,
          unit: "개",
          hints: [`방정식 $f(x) = ${num(k)}$의 실근의 개수는 곡선 $y = f(x)$와 가로선 $y = ${num(k)}$의 교점의 개수예요.`, "가로선의 높이를 극댓값, 극솟값과 비교해요."],
          explain: `곡선 $y = f(x)$와 가로선 $y = ${num(k)}$의 교점을 세요. ${why}. 그래서 서로 다른 실근은 ${ans}개예요.`,
        });
      },
    },
    {
      id: "closed-interval",
      title: "닫힌구간에서의 최댓값·최솟값",
      level: 2,
      make: (r) => {
        const f = intervalCase(r);
        const k = r.int(-4, 4);
        const c = [...f.c.slice(0, 3), k];
        const vals = f.vals.map((v) => v + k);
        const max = r.bool();
        const ans = (max ? f.max : f.min) + k;
        need(ans !== 0);
        return numeric({
          prompt: `닫힌구간 $[${num(f.a)}, ${num(f.b)}]$에서 함수 $f(x) = ${poly(c)}$의 ${max ? "최댓값" : "최솟값"}을 구하세요.`,
          answer: ans,
          hints: [`${E(`$f'(x) = ${factored(c, f.p, f.q)}$`)}. $f'(x) = 0$인 $x$ 가운데 구간 안에 있는 것을 찾아요.`, "그곳의 함숫값과 양 끝의 함숫값을 모두 구해 비교해요."],
          explain: `$f'(x) = ${factored(c, f.p, f.q)}$이고, 구간 안에서 $f'(x) = 0$인 곳은 ${zeros(f.inside)}일 때예요. 후보는 ${candidates(f.xs, vals)}이고, 이 가운데 가장 ${max ? "큰" : "작은"} 값은 ${E(`$${num(ans)}$`)}.`,
        });
      },
    },
    {
      id: "direction-change",
      title: "운동 방향이 바뀌는 순간",
      level: 2,
      make: (r) => {
        const p = r.int(1, 4);
        const q = p + r.int(1, 3);
        const c = cubicBase(p, q);
        const v = diff(c);
        const kind = r.pick(["first", "second", "where"] as const);
        const ans = kind === "first" ? p : kind === "second" ? q : evalPoly(c, p);
        const ask =
          kind === "first"
            ? "점 P가 출발한 뒤 처음으로 운동 방향을 바꾸는 시각을 구하세요."
            : kind === "second"
              ? "점 P가 출발한 뒤 두 번째로 운동 방향을 바꾸는 시각을 구하세요."
              : "점 P가 출발한 뒤 처음으로 멈추는 순간의 위치를 구하세요.";
        const tail =
          kind === "first"
            ? `처음으로 방향을 바꾸는 시각은 ${E(`$t = ${p}$`)}.`
            : kind === "second"
              ? `두 번째로 방향을 바꾸는 시각은 ${E(`$t = ${q}$`)}.`
              : `처음 멈추는 때는 $t = ${p}$이고, 그때의 위치는 ${E(`$x(${p}) = ${num(ans)}$`)}.`;
        return numeric({
          prompt: `수직선 위를 움직이는 점 P의 시각 $t$ ($t \\ge 0$)에서의 위치가 $x(t) = ${poly(c, "t")}$라고 해요. ${ask}`,
          answer: ans,
          hints: ["멈추거나 방향을 바꾸는 순간에는 속도 $v(t) = x'(t)$가 0이에요.", `${josa(`$v(t) = ${poly(v, "t")}$`, "을/를")} 인수분해해요.`],
          explain: `$v(t) = ${poly(v, "t")} = ${factored(c, p, q, "t")}$이니 $v(t) = 0$인 때는 ${zeros([p, q], "t")}이고, 그 앞뒤로 $v(t)$의 부호가 바뀌어요. ${tail}`,
        });
      },
    },
    {
      id: "inequality-always",
      title: "부등식이 늘 성립할 조건",
      level: 2,
      make: (r) => {
        const p = r.int(-3, 0);
        const q = r.int(1, 4);
        const g = cubicBase(p, q);
        const min = evalPoly(g, q);
        const forA = r.bool();
        const lhs = poly(g);
        return numeric({
          prompt: forA
            ? `$x \\ge 0$인 모든 실수 $x$에 대해 부등식 $${lhs} + a \\ge 0$이 성립하도록 하는 실수 $a$의 최솟값을 구하세요.`
            : `$x \\ge 0$인 모든 실수 $x$에 대해 부등식 $${lhs} \\ge k$가 성립하도록 하는 실수 $k$의 최댓값을 구하세요.`,
          answer: forA ? -min : min,
          hints: [`$x \\ge 0$에서 $f(x) = ${lhs}$의 최솟값을 먼저 구해요.`, forA ? "(최솟값) $+ a \\ge 0$이면 부등식이 늘 성립해요." : "(최솟값) $\\ge k$이면 부등식이 늘 성립해요."],
          explain:
            `$f(x) = ${lhs}$로 놓으면 ${E(`$f'(x) = ${factored(g, p, q)}$`)}. $x \\ge 0$에서 $f(x)$는 $x = ${q}$까지 감소하다가 그 뒤로 증가하니 최솟값은 ${E(`$f(${q}) = ${num(min)}$`)}. ` +
            (forA ? `$${num(min)} + a \\ge 0$이어야 하니 $a \\ge ${num(-min)}$, 곧 최솟값은 ${E(`$${num(-min)}$`)}.` : `이 값이 $k$ 이상이어야 하니 $k \\le ${num(min)}$, 곧 최댓값은 ${E(`$${num(min)}$`)}.`),
        });
      },
    },
    {
      id: "box-volume",
      title: "가장 큰 상자 만들기",
      level: 2,
      make: (r) => {
        const kind = r.pick(["square", "rect", "rect", "sum"] as const);
        if (kind === "square") {
          const n = r.int(1, 6);
          const L = 6 * n;
          const ans = 16 * n * n * n;
          return numeric({
            prompt: `한 변이 ${L} cm인 정사각형 종이의 네 귀퉁이에서 한 변이 $x$ cm인 정사각형을 잘라 내고 접어 뚜껑 없는 상자를 만들어요. 상자의 부피의 최댓값은 몇 cm³일까요?`,
            answer: ans,
            unit: "cm³",
            hints: [`부피는 $V(x) = x(${L} - 2x)^2$이고 범위는 ${E(`$0 < x < ${L / 2}$`)}.`, "$V'(x) = 0$인 $x$ 가운데 범위 안에 있는 것을 찾아요."],
            explain: `$V(x) = x(${L} - 2x)^2 = ${poly([4, -4 * L, L * L, 0])}$이고 $V'(x) = ${poly([12, -8 * L, L * L])} = 12(x - ${n})(x - ${L / 2})$이에요. 범위 $0 < x < ${L / 2}$에서 $V'(x) = 0$인 곳은 $x = ${n}$뿐이고, 그 앞뒤로 증가에서 감소로 바뀌니 최대예요. ${E(`$V(${n}) = ${n} \\times ${L - 2 * n}^2 = ${ans}$`)}.`,
          });
        }
        if (kind === "rect") {
          const { A, B, x, other } = r.pick(RECTS);
          const ans = x * (A - 2 * x) * (B - 2 * x);
          const half = B % 2 === 0 ? String(B / 2) : `\\frac{${B}}{2}`;
          return numeric({
            prompt: `가로 ${A} cm, 세로 ${B} cm인 직사각형 종이의 네 귀퉁이에서 한 변이 $x$ cm인 정사각형을 잘라 내고 접어 뚜껑 없는 상자를 만들어요. 상자의 부피의 최댓값은 몇 cm³일까요?`,
            answer: ans,
            unit: "cm³",
            hints: [`부피는 $V(x) = x(${A} - 2x)(${B} - 2x)$이고 $x$는 $0 < x < ${half}$ 안에서 움직여요.`, "$V'(x) = 0$인 $x$ 가운데 범위 안에 있는 것을 찾아요."],
            explain: `$V(x) = x(${A} - 2x)(${B} - 2x) = ${poly([4, -2 * (A + B), A * B, 0])}$이고 ${E(`$V'(x) = ${poly([12, -4 * (A + B), A * B])}$`)}. $V'(x) = 0$인 $x$는 $${x}$ 또는 $${other}$인데, 범위 $0 < x < ${half}$ 안에 있는 것은 $x = ${x}$뿐이고 그 앞뒤로 증가에서 감소로 바뀌니 최대예요. ${E(`$V(${x}) = ${x} \\times ${A - 2 * x} \\times ${B - 2 * x} = ${ans}$`)}.`,
          });
        }
        const n = r.int(1, 7);
        const S = 3 * n;
        const ans = 4 * n * n * n;
        return numeric({
          prompt: `밑면이 한 변의 길이가 $x$ cm인 정사각형인 직육면체 모양의 상자가 있어요. 밑면의 한 변의 길이와 높이의 합이 ${S} cm일 때, 상자의 부피의 최댓값은 몇 cm³일까요?`,
          answer: ans,
          unit: "cm³",
          hints: [`높이는 $(${S} - x)$ cm이니 부피는 $V(x) = x^2(${S} - x)$이고 범위는 ${E(`$0 < x < ${S}$`)}.`, "$V'(x) = 0$인 $x$ 가운데 범위 안에 있는 것을 찾아요."],
          explain: `높이가 $(${S} - x)$ cm이니 $V(x) = x^2(${S} - x) = ${poly([-1, S, 0, 0])}$이고 $V'(x) = ${poly([-3, 2 * S, 0])} = -3x(x - ${2 * n})$이에요. 범위 $0 < x < ${S}$에서 $V'(x) = 0$인 곳은 $x = ${2 * n}$뿐이고, 그 앞뒤로 증가에서 감소로 바뀌니 최대예요. ${E(`$V(${2 * n}) = ${2 * n}^2 \\times ${n} = ${ans}$`)}.`,
        });
      },
    },
    {
      id: "roots-and-k",
      title: "실근의 개수에 맞는 k",
      level: 3,
      make: (r) => {
        const p = r.int(-3, 2);
        const q = p + r.int(1, 3);
        const g = cubicBase(p, q);
        const [M, m] = [evalPoly(g, p), evalPoly(g, q)];
        const three = r.bool(0.6);
        const ans = three ? M - m - 1 : -M - m;
        need(ans !== 0);
        const head = `$f(x) = ${poly(g)}$로 놓으면 $f'(x) = ${factored(g, p, q)}$이고, 극댓값은 $f(${num(p)}) = ${num(M)}$, 극솟값은 ${E(`$f(${num(q)}) = ${num(m)}$`)}. `;
        return numeric({
          prompt: three
            ? `방정식 $${poly(g)} + k = 0$이 서로 다른 세 실근을 갖도록 하는 정수 $k$의 개수를 구하세요.`
            : `방정식 $${poly(g)} + k = 0$이 서로 다른 두 실근을 갖도록 하는 모든 실수 $k$의 값의 합을 구하세요.`,
          answer: ans,
          unit: three ? "개" : undefined,
          hints: [`$${poly(g)} = -k$로 옮겨 곡선 $y = ${poly(g)}$와 가로선 $y = -k$의 교점을 생각해요.`, "극댓값과 극솟값을 구해요. 그 값에서 교점의 개수가 바뀌어요."],
          explain:
            head +
            (three
              ? `가로선 $y = -k$가 곡선과 세 점에서 만나려면 $${num(m)} < -k < ${num(M)}$, 즉 $${num(-M)} < k < ${num(-m)}$이어야 해요. 이런 정수 $k$는 $${num(-M + 1)}$부터 $${num(-m - 1)}$까지 ${ans}개예요.`
              : `가로선 $y = -k$가 곡선과 두 점에서 만나려면 극댓값이나 극솟값을 지나야 하니 $-k = ${num(M)}$ 또는 $-k = ${num(m)}$, 즉 $k = ${num(-M)}$ 또는 ${E(`$k = ${num(-m)}$`)}. 합은 ${E(`$${num(ans)}$`)}.`),
        });
      },
    },
    {
      id: "interval-with-k",
      title: "최댓값으로 상수 정하고 최솟값 구하기",
      level: 3,
      make: (r) => {
        const f = intervalCase(r);
        const giveMax = r.bool();
        const given = r.int(-5, 12);
        const k = given - (giveMax ? f.max : f.min);
        const ans = (giveMax ? f.min : f.max) + k;
        need(k !== 0 && ans !== 0);
        const [gName, aName] = giveMax ? ["최댓값", "최솟값"] : ["최솟값", "최댓값"];
        const gx = f.xs[f.vals.indexOf(giveMax ? f.max : f.min)];
        const ax = f.xs[f.vals.indexOf(giveMax ? f.min : f.max)];
        const g = poly(f.c);
        return numeric({
          prompt: `닫힌구간 $[${num(f.a)}, ${num(f.b)}]$에서 함수 $f(x) = ${g} + k$의 ${gName}이 $${num(given)}$일 때, 이 구간에서 $f(x)$의 ${aName}을 구하세요. (단, $k$는 상수)`,
          answer: ans,
          hints: [`${E(`$f'(x) = ${factored(f.c, f.p, f.q)}$`)}. 양 끝과 구간 안의 극값을 $k$가 들어간 식으로 모두 구해요.`, `가장 ${giveMax ? "큰" : "작은"} 후보가 ${josa(`$${num(given)}$`, "과/와")} 같다고 놓고 $k$를 구해요.`],
          explain: `$f'(x) = ${factored(f.c, f.p, f.q)}$이고, 구간 안에서 $f'(x) = 0$인 곳은 ${zeros(f.inside)}일 때예요. 후보는 ${f.xs.map((x, i) => `$f(${num(x)}) = ${f.vals[i] === 0 ? "k" : `${num(f.vals[i])} + k`}$`).join(", ")}예요. 가장 ${giveMax ? "큰" : "작은"} 것은 $f(${num(gx)})$이니 $${f.vals[f.xs.indexOf(gx)] === 0 ? "k" : `${num(giveMax ? f.max : f.min)} + k`} = ${num(given)}$에서 $k = ${num(k)}$이고, ${aName}은 ${E(`$f(${num(ax)}) = ${num(ans)}$`)}.`,
        });
      },
    },
  ],
};
export default set;
