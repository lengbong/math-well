import type { PracticeSet } from "@/content/types";
import { choice, evalPoly, josa, josaOnly, linear, need, num, numeric, paren, pickOne, poly, signed } from "@/lib/practice";

const lim = (to: string, body: string) => `\\lim_{x \\to ${to}} ${body}`;
/** 두 조각으로 된 함수: x < a에서 left, x ≥ a에서 right */
const pieces = (left: string, right: string, a: number) => `\\begin{cases} ${left} & (x < ${num(a)}) \\\\ ${right} & (x \\ge ${num(a)}) \\end{cases}`;
/** (x - p) 꼴의 일차식 */
const xMinus = (p: number) => linear([[1, "x"], [-p, ""]]);
/** 다항식에 x = a를 넣는 계산식. 예: 2 × (−1)² + 3 × (−1) − 4 */
function subst(c: number[], a: number): string {
  const n = c.length - 1;
  const parts: string[] = [];
  c.forEach((k, i) => {
    if (k === 0) return;
    const deg = n - i;
    const pow = deg === 0 ? "" : deg === 1 ? paren(a) : `${paren(a)}^${deg}`;
    const abs = Math.abs(k);
    const body = deg === 0 ? num(abs) : abs === 1 ? pow : `${abs} \\times ${pow}`;
    parts.push(parts.length === 0 ? (k < 0 ? `-${body}` : body) : `${k < 0 ? "-" : "+"} ${body}`);
  });
  return parts.join(" ");
}

const set: PracticeSet = {
  conceptId: "h2-function-limit",
  templates: [
    {
      id: "polynomial-limit",
      title: "다항식의 극한",
      level: 1,
      make: (r) => {
        const c = [r.nonzero(-3, 3), r.nonzero(-5, 5), r.int(-6, 6)];
        const a = r.nonzero(-3, 3);
        const ans = evalPoly(c, a);
        need(ans !== 0 && ans !== c[2]);
        return numeric({
          prompt: `$${lim(num(a), `(${poly(c)})`)}$의 값을 구하세요.`,
          answer: ans,
          hints: ["다항식의 극한은 그 수를 넣은 값과 같아요.", `${josa(`$x = ${num(a)}$`, "을/를")} 넣어 계산해요.`],
          explain: `다항식은 끊어진 곳이 없어서 극한값이 함숫값과 같아요. ${josa(`$x = ${num(a)}$`, "을/를")} 넣으면 ${josa(`$${subst(c, a)} = ${num(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "one-sided",
      title: "좌극한과 우극한",
      level: 1,
      make: (r) => {
        const a = r.int(-2, 3);
        const left = r.bool() ? [1, 0, r.int(-4, 4)] : [r.nonzero(-3, 3), r.nonzero(-5, 5)];
        const right = [r.nonzero(-3, 3), r.nonzero(-5, 5)];
        const [L, R] = [evalPoly(left, a), evalPoly(right, a)];
        need(L !== R && poly(left) !== poly(right));
        const fromRight = r.bool();
        const used = fromRight ? right : left;
        const ans = fromRight ? R : L;
        return numeric({
          prompt: `함수 $f(x) = ${pieces(poly(left), poly(right), a)}$에 대하여 $${lim(`${num(a)}${fromRight ? "+" : "-"}`, "f(x)")}$의 값을 구하세요.`,
          answer: ans,
          hints: [
            `$x \\to ${num(a)}${fromRight ? "+" : "-"}$는 $x$가 $${num(a)}$보다 ${fromRight ? "큰" : "작은"} 쪽에서 다가간다는 뜻이에요.`,
            `$${num(a)}$보다 ${fromRight ? "큰" : "작은"} 쪽에서 쓰는 식은 ${josa(`$${poly(used)}$`, "이에요/예요")}.`,
          ],
          explain: `$x ${fromRight ? ">" : "<"} ${num(a)}$에서는 $f(x) = ${poly(used)}$이니 ${fromRight ? "우극한" : "좌극한"}은 ${josa(`$${subst(used, a)} = ${num(ans)}$`, "이에요/예요")}. (${fromRight ? "좌극한" : "우극한"}은 ${josa(`$${num(fromRight ? L : R)}$`, "이에요/예요")}.)`,
        });
      },
    },
    {
      id: "cancel-factor",
      title: "0/0 꼴은 약분해서",
      level: 1,
      make: (r) => {
        const a = r.nonzero(-4, 5);
        const q = r.nonzero(-6, 6);
        need(a + q !== 0 && q !== -a);
        const top = [1, q - a, -a * q];
        return numeric({
          prompt: `$${lim(num(a), `\\frac{${poly(top)}}{${xMinus(a)}}`)}$의 값을 구하세요.`,
          answer: a + q,
          hints: [`${josa(`$x = ${num(a)}$`, "을/를")} 그대로 넣으면 $\\frac{0}{0}$이에요. 분자에 ${josa(`$(${xMinus(a)})$`, "이/가")} 숨어 있어요.`, `$${poly(top)} = (${xMinus(a)})(${xMinus(-q)})$`],
          explain: `분자를 인수분해하면 $\\frac{(${xMinus(a)})(${xMinus(-q)})}{${xMinus(a)}} = ${xMinus(-q)}$ 꼴로 약분돼요. 여기에 ${josa(`$x = ${num(a)}$`, "을/를")} 넣으면 극한값은 ${josa(`$${num(a)} ${signed(q)} = ${num(a + q)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "limit-exists",
      title: "극한값이 있을까",
      level: 2,
      make: (r) => {
        const a = r.int(-2, 3);
        const left = [r.nonzero(-3, 3), r.nonzero(-5, 5)];
        const L = evalPoly(left, a);
        const same = r.bool(0.45);
        const m2 = r.nonzero(-3, 3);
        const right = same ? [m2, L - m2 * a] : [m2, r.nonzero(-5, 5)];
        const R = evalPoly(right, a);
        need(same === (L === R) && poly(left) !== poly(right) && right[1] !== 0);
        const v = (x: number) => `$${num(x)}$`;
        const none = "존재하지 않아요";
        return choice(r, {
          prompt: `함수 $f(x) = ${pieces(poly(left), poly(right), a)}$에 대하여 $${lim(num(a), "f(x)")}$의 값은?`,
          correct: same ? v(L) : none,
          wrong: same ? [none, v(left[1]), v(right[1]), v(L + 1), v(-L)] : [v(L), v(R), v(L + R), v(left[1])],
          hints: ["좌극한과 우극한을 따로 구해요.", "두 값이 같을 때만 극한값이 있어요."],
          explain: `좌극한은 $${subst(left, a)} = ${num(L)}$, 우극한은 ${josa(`$${subst(right, a)} = ${num(R)}$`, "이에요/예요")}. ${same ? `두 값이 같으니 극한값은 ${josa(`$${num(L)}$`, "이에요/예요")}.` : "두 값이 달라서 모이는 한 곳이 없으니 극한값은 존재하지 않아요."}`,
        });
      },
    },
    {
      id: "limit-vs-value",
      title: "극한값과 함숫값",
      level: 2,
      make: (r) => {
        const a = r.int(-3, 4);
        const g = [r.pick([1, 2, 3, -1, -2]), r.nonzero(-5, 5)];
        const L = evalPoly(g, a);
        const c = r.int(-6, 8);
        need(c !== L);
        const pair = (x: number, y: number) => `극한값 $${num(x)}$, 함숫값 $${num(y)}$`;
        return choice(r, {
          prompt: `함수 $f(x) = \\begin{cases} ${poly(g)} & (x \\ne ${num(a)}) \\\\ ${num(c)} & (x = ${num(a)}) \\end{cases}$에 대하여 극한값 $${lim(num(a), "f(x)")}$와 함숫값 $f(${num(a)})$의 값을 바르게 짝지은 것은?`,
          correct: pair(L, c),
          wrong: [pair(c, c), pair(L, L), pair(c, L), `극한값은 없고 함숫값 $${num(c)}$`],
          hints: [`극한은 ${josa(`$x = ${num(a)}$`, "이/가")} 아닌 근처에서 일어나는 일만 봐요.`, `함숫값은 ${josa(`$x = ${num(a)}$`, "을/를")} 바로 넣은 값이에요.`],
          explain: `$x \\ne ${num(a)}$인 곳에서는 $f(x) = ${poly(g)}$이니 극한값은 ${josa(`$${subst(g, a)} = ${num(L)}$`, "이에요/예요")}. 함숫값은 따로 정한 ${josa(`$f(${num(a)}) = ${num(c)}$`, "이에요/예요")}. 극한값은 함숫값과 상관없이 정해져요.`,
        });
      },
    },
    {
      id: "to-infinity",
      title: "x가 한없이 커질 때",
      level: 2,
      make: (r) => {
        const deg = r.pick([1, 1, 2]);
        const c = r.int(1, 4);
        const m = r.pick([-5, -4, -3, -2, 2, 3, 4, 5, 6]);
        const top = deg === 1 ? [c * m, r.nonzero(-9, 9)] : [c * m, r.int(-6, 6), r.nonzero(-9, 9)];
        const bottom = deg === 1 ? [c, r.nonzero(-9, 9)] : [c, r.int(-6, 6), r.nonzero(1, 9)];
        const xn = deg === 1 ? "x" : "x^2";
        return numeric({
          prompt: `$${lim("\\infty", `\\frac{${poly(top)}}{${poly(bottom)}}`)}$의 값을 구하세요.`,
          answer: m,
          hints: [`분자와 분모를 분모의 최고차항 ${josa(`$${xn}$`, "으로/로")} 나눠요.`, "$x$가 한없이 커지면 $\\frac{1}{x}$, $\\frac{1}{x^2}$ 같은 분수는 0에 다가가요."],
          explain: `분자·분모를 ${josa(`$${xn}$`, "으로/로")} 나누면 $\\frac{1}{x}$${deg === 2 ? ", $\\frac{1}{x^2}$" : ""}이 붙은 항은 모두 0에 다가가요. 남는 것은 최고차항의 계수뿐이라 극한값은 ${josa(`$\\frac{${num(c * m)}}{${c}} = ${num(m)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "properties",
      title: "극한의 성질",
      level: 2,
      make: (r) => {
        const a = r.int(-2, 4);
        const al = r.nonzero(-6, 8);
        const be = r.nonzero(-6, 8);
        need(al !== be);
        const kind = r.pick(["lin", "lin", "prod", "shift", "quot"]);
        const p = r.int(2, 5);
        const q = r.nonzero(-4, 4);
        let body: string, ans: number, work: string;
        if (kind === "lin") {
          body = `\\{${linear([[p, "f(x)"], [q, "g(x)"]])}\\}`;
          ans = p * al + q * be;
          work = `${p} \\times ${paren(al)} ${q < 0 ? "-" : "+"} ${Math.abs(q) === 1 ? "" : `${Math.abs(q)} \\times `}${paren(be)}`;
        } else if (kind === "prod") {
          body = "f(x)g(x)";
          ans = al * be;
          work = `${paren(al)} \\times ${paren(be)}`;
        } else if (kind === "shift") {
          body = `f(x)\\{g(x) ${signed(q)}\\}`;
          ans = al * (be + q);
          work = `${paren(al)} \\times (${num(be)} ${signed(q)})`;
        } else {
          need((p * al) % be === 0 && Math.abs(be) !== 1);
          body = `\\frac{${p}f(x)}{g(x)}`;
          ans = (p * al) / be;
          work = `\\frac{${p} \\times ${paren(al)}}{${num(be)}}`;
        }
        need(ans !== 0);
        return numeric({
          prompt: `$${lim(num(a), "f(x)")} = ${num(al)}$, $${lim(num(a), "g(x)")} = ${num(be)}$일 때, $${lim(num(a), body)}$의 값을 구하세요.`,
          answer: ans,
          hints: ["두 극한값이 모두 있으면 합·차·곱·몫의 극한은 극한값끼리 계산하면 돼요.", `$f(x)$ 자리에 $${num(al)}$, $g(x)$ 자리에 ${josa(`$${num(be)}$`, "을/를")} 넣어 계산해요.`],
          explain: `극한의 성질에 따라 극한값끼리 계산해요. ${josa(`$${work} = ${num(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "diverge",
      title: "수렴과 발산",
      level: 2,
      make: (r) => {
        const kind = r.pick(["pole", "pole", "far", "shift"]);
        const c = r.nonzero(-7, 7);
        const a = r.int(-3, 4);
        const sq = a === 0 ? "x^2" : `(${xMinus(a)})^2`;
        const fr = `${c < 0 ? "-" : ""}\\frac{${Math.abs(c)}}{${sq}}`;
        const d = r.nonzero(-6, 6);
        need(d !== c);
        const choices = ["양의 무한대로 발산해요", "음의 무한대로 발산해요", "0에 수렴해요", `$${num(d)}$에 수렴해요`];
        if (kind === "pole") {
          return pickOne({
            prompt: `$${lim(num(a), `\\left(${fr}\\right)`)}$에 대한 설명으로 옳은 것은?`,
            choices: [choices[0], choices[1], choices[2], `$${num(c)}$에 수렴해요`],
            correct: c > 0 ? choices[0] : choices[1],
            hints: [`$x$가 $${num(a)}$에 다가가면 분모 $${sq}$은 0에 다가가는 양수예요.`, "분모가 0에 가까운 양수가 되면 분수의 크기는 한없이 커져요. 부호는 분자가 정해요."],
            explain: `$x$가 $${num(a)}$에 다가가면 분모 $${sq}$은 양수이면서 0에 한없이 가까워져요. 분자가 ${c > 0 ? "양수" : "음수"}이니 값은 ${c > 0 ? "한없이 커져서 양의 무한대로" : "음수 쪽으로 한없이 작아져서 음의 무한대로"} 발산해요.`,
          });
        }
        if (kind === "far") {
          return pickOne({
            prompt: `$${lim("\\infty", `\\left(${fr}\\right)`)}$에 대한 설명으로 옳은 것은?`,
            choices: [choices[0], choices[1], choices[2], `$${num(c)}$에 수렴해요`],
            correct: choices[2],
            hints: ["$x$가 한없이 커지면 분모는 어떻게 되나요?", "분자는 그대로인데 분모만 한없이 커지는 분수는 0에 다가가요."],
            explain: `$x$가 한없이 커지면 분모 $${sq}$도 한없이 커져요. 분자는 ${josa(`$${num(c)}$`, "으로/로")} 그대로이니 분수는 0에 한없이 가까워져요. 그래서 0에 수렴해요.`,
          });
        }
        return pickOne({
          prompt: `$${lim("\\infty", `\\left(${num(d)} ${c < 0 ? "-" : "+"} \\frac{${Math.abs(c)}}{x}\\right)`)}$에 대한 설명으로 옳은 것은?`,
          choices,
          correct: choices[3],
          hints: ["$x$가 한없이 커지면 $\\frac{1}{x}$은 어디에 다가가나요?", "분수 부분이 0에 다가가면 남는 것은 무엇일까요?"],
          explain: `$x$가 한없이 커지면 $\\frac{${Math.abs(c)}}{x}$${josaOnly(Math.abs(c), "은/는")} 0에 다가가요. 그래서 전체는 $${num(d)}$에 한없이 가까워지고, $${num(d)}$에 수렴해요.`,
        });
      },
    },
    {
      id: "find-coefficients",
      title: "극한값으로 계수 찾기",
      level: 3,
      make: (r) => {
        const p = r.nonzero(-3, 4);
        const c = r.nonzero(-6, 6);
        const [a, b, L] = [c - p, -p * c, p + c];
        need(a !== 0 && L !== 0 && c !== -p);
        const ask = r.pick(["a + b", "a + b", "a", "b"]);
        const ans = ask === "a" ? a : ask === "b" ? b : a + b;
        return numeric({
          prompt: `$${lim(num(p), `\\frac{x^2 + ax + b}{${xMinus(p)}}`)} = ${num(L)}$${josaOnly(L, "을/를")} 만족하는 상수 $a$, $b$에 대하여 $${ask}$의 값을 구하세요.`,
          answer: ans,
          hints: [`$x \\to ${num(p)}$일 때 분모가 0에 다가가는데 극한값이 있으려면 분자도 0에 다가가야 해요.`, `분자는 $(${xMinus(p)})(x + c)$ 꼴이에요. 약분하면 극한값은 $${num(p)} + c$예요.`],
          explain: `분모가 0으로 가는데 극한값이 있으니 분자도 0으로 가야 해요. 그래서 분자는 $(${xMinus(p)})(x + c)$ 꼴이고, 약분하면 극한값은 $${num(p)} + c = ${num(L)}$, 곧 ${josa(`$c = ${num(c)}$`, "이에요/예요")}. $(${xMinus(p)})(${xMinus(-c)}) = ${poly([1, a, b])}$이니 $a = ${num(a)}$, ${josa(`$b = ${num(b)}$`, "이에요/예요")}.${ask === "a + b" ? ` 그래서 ${josa(`$a + b = ${num(a + b)}$`, "이에요/예요")}.` : ""}`,
        });
      },
    },
    {
      id: "cancel-both",
      title: "분자와 분모를 모두 인수분해하기",
      level: 3,
      make: (r) => {
        const p = r.nonzero(-3, 4);
        const q = r.nonzero(-7, 7);
        const s = r.nonzero(-5, 5);
        need(q !== s && q !== -p && s !== -p && (p + q) % (p + s) === 0);
        const ans = (p + q) / (p + s);
        need(Math.abs(ans) >= 2);
        const top = [1, q - p, -p * q];
        const bottom = [1, s - p, -p * s];
        return numeric({
          prompt: `$${lim(num(p), `\\frac{${poly(top)}}{${poly(bottom)}}`)}$의 값을 구하세요.`,
          answer: ans,
          hints: [`${josa(`$x = ${num(p)}$`, "을/를")} 넣으면 분자와 분모가 모두 0이에요. 둘 다 ${josa(`$(${xMinus(p)})$`, "을/를")} 인수로 가져요.`, `분자는 $(${xMinus(p)})(${xMinus(-q)})$, 분모는 $(${xMinus(p)})(${xMinus(-s)})$`],
          explain: `$\\frac{(${xMinus(p)})(${xMinus(-q)})}{(${xMinus(p)})(${xMinus(-s)})} = \\frac{${xMinus(-q)}}{${xMinus(-s)}}$ 꼴로 약분돼요. ${josa(`$x = ${num(p)}$`, "을/를")} 넣으면 ${josa(`$\\frac{${num(p + q)}}{${num(p + s)}} = ${num(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
