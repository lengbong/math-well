import type { PracticeSet } from "@/content/types";
import { choice, josa, josaOnly, linear, need, num, numeric, paren, pickOne, poly, reduce, term, type Rng } from "@/lib/practice";

/** 수식 뒤에 조사 붙이기 */
const J = (tex: string, pair: `${string}/${string}`) => josa(`$${tex}$`, pair);
const par = (p: number) => `y^{2} = ${term(4 * p, "x")}`;
const ell = (A: number, B: number) => `\\frac{x^{2}}{${A}} + \\frac{y^{2}}{${B}} = 1`;
const hyp = (A: number, B: number) => `${A === 1 ? "x^{2}" : `\\frac{x^{2}}{${A}}`} - \\frac{y^{2}}{${B}} = 1`;
const pt = (a: number, b: number) => `(${num(a)},\\ ${num(b)})`;
/** (n/d)·v를 분수 꼴로: x/4, 3x/2, 2x. 부호는 따로 돌려준다 */
function fracVar(n: number, d: number, v: string): { neg: boolean; body: string } {
  const [a, b] = reduce(n, d);
  const m = Math.abs(a);
  return { neg: a < 0, body: b === 1 ? term(m, v) : `\\frac{${m === 1 ? v : `${m}${v}`}}{${b}}` };
}
/** 타원 위의 점 (x1, y1)에서의 접선 x1·x/A + y1·y/B = 1 */
function tangentTex(A: number, B: number, x1: number, y1: number): string {
  const fx = fracVar(x1, A, "x");
  const fy = fracVar(y1, B, "y");
  return `${fx.neg ? "-" : ""}${fx.body} ${fy.neg ? "-" : "+"} ${fy.body} = 1`;
}
/** 정수 좌표의 점 (x1, y1)을 지나는 타원 x²/A + y²/B = 1 (A, B는 정수, 접선의 두 절편도 정수) */
function ellipsePoint(r: Rng) {
  const [un, ud, vn, vd] = r.pick([
    [2, 1, 2, 1],
    [2, 1, 2, 1],
    [3, 1, 3, 2],
    [3, 2, 3, 1],
    [4, 1, 4, 3],
    [4, 3, 4, 1],
    [5, 1, 5, 4],
    [5, 4, 5, 1],
  ]);
  const x1 = r.nonzero(-4, 4);
  const y1 = r.nonzero(-4, 4);
  need((un * x1 * x1) % ud === 0 && (vn * y1 * y1) % vd === 0 && (un * x1) % ud === 0 && (vn * y1) % vd === 0);
  const A = (un * x1 * x1) / ud;
  const B = (vn * y1 * y1) / vd;
  need(A !== B && A <= 50 && B <= 50);
  return { A, B, x1, y1, xi: A / x1, yi: B / y1 };
}
const MEET = ["서로 다른 두 점에서 만나요", "한 점에서 접해요", "만나지 않아요"];

const set: PracticeSet = {
  conceptId: "h3-conic-tangent",
  templates: [
    {
      id: "discriminant-read",
      title: "판별식으로 위치 관계 읽기",
      level: 1,
      make: (r) => {
        const kind = r.int(0, 2);
        const lead = r.pick([1, 1, 2, 3]);
        const p = r.int(-5, 5);
        const q = kind === 0 ? p + r.int(1, 5) : p;
        const extra = kind === 2 ? r.int(1, 6) : 0;
        const c = [lead, -lead * (p + q), lead * (p * q + extra)];
        need(c[1] !== 0);
        const D = c[1] * c[1] - 4 * c[0] * c[2];
        return pickOne({
          prompt: `어떤 이차곡선의 식에 직선의 식을 넣어 정리했더니 이차방정식 $${poly(c)} = 0$이 되었어요. 이 직선과 곡선은 어떻게 만날까요?`,
          choices: MEET,
          correct: MEET[kind],
          hints: ["이 방정식의 실근이 만나는 점의 $x$좌표예요. 실근이 몇 개인지 판별식으로 알아봐요.", "$D = b^{2} - 4ac$의 부호를 봐요. $D > 0$이면 두 점, $D = 0$이면 접하고, $D < 0$이면 만나지 않아요."],
          explain: `$D = ${paren(c[1])}^{2} - 4 \\times ${c[0]} \\times ${paren(c[2])} = ${num(D)}$${josaOnly(D, "이에요/예요")}. ${D > 0 ? "$D > 0$이라 실근이 둘이니 서로 다른 두 점에서 만나요." : D === 0 ? "$D = 0$이라 중근이니 두 교점이 하나로 겹쳐요. 한 점에서 접해요." : "$D < 0$이라 실근이 없으니 만나지 않아요."}`,
        });
      },
    },
    {
      id: "parabola-slope",
      title: "기울기가 주어진 포물선의 접선",
      level: 1,
      make: (r) => {
        const m = r.pick([1, 2, 3, 4, -1, -2, -3]);
        const j = r.int(1, 4);
        const p = Math.abs(m) * j;
        const k = p / m;
        need(!(Math.abs(m) === 1 && j === 1));
        const tan = linear([[m, "x"], [k, ""]]);
        return numeric({
          prompt: `포물선 $${par(p)}$에 접하고 기울기가 $${m}$인 직선의 $y$절편을 구하세요.`,
          answer: k,
          hints: ["접선을 $y = mx + k$로 놓고 포물선의 식에 넣은 뒤, 판별식이 0이 되는 $k$를 찾아요.", `$y^{2} = 4px$에 접하고 기울기가 $m$인 직선은 $y = mx + \\frac{p}{m}$예요. 여기서 ${J(`p = ${p}`, "이에요/예요")}.`],
          explain: `$4p = ${4 * p}$에서 ${J(`p = ${p}`, "이에요/예요")}. $y$절편은 $\\frac{p}{m} = \\frac{${p}}{${m}} = ${k}$이고, 접선은 ${J(`y = ${tan}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "point-parabola",
      title: "포물선 위의 점에서의 접선",
      level: 1,
      make: (r) => {
        const p = r.int(1, 4);
        const t = r.pick([1, 2, 3, -1, -2, -3]);
        const x1 = p * t * t;
        const y1 = 2 * p * t;
        const askX = r.bool();
        need(p * t * t <= 18);
        return numeric({
          prompt: askX
            ? `포물선 $${par(p)}$ 위의 점 $${pt(x1, y1)}$에서의 접선이 $x$축과 만나는 점의 $x$좌표를 구하세요.`
            : `포물선 $${par(p)}$ 위의 점 $${pt(x1, y1)}$에서의 접선의 $y$절편을 구하세요.`,
          answer: askX ? -x1 : p * t,
          hints: ["$y^{2} = y \\cdot y$의 한쪽 $y$를 $y_1$으로, $4px = 2p(x + x)$의 한쪽 $x$를 $x_1$으로 바꿔요.", `접선은 $${y1}y = ${2 * p}(x + ${x1})$${josaOnly(x1, "이에요/예요")}. ${askX ? "$y = 0$" : "$x = 0$"}을 넣어요.`],
          explain: `접선은 $y_1 y = 2p(x + x_1)$에서 $${y1}y = ${2 * p}(x + ${x1})$${josaOnly(x1, "이에요/예요")}. ${askX ? `$y = 0$을 넣으면 $x + ${x1} = 0$이니 ${J(`x = ${-x1}`, "이에요/예요")}` : `$x = 0$을 넣으면 $${y1}y = ${2 * p * x1}$이니 ${J(`y = ${p * t}`, "이에요/예요")}`}.`,
        });
      },
    },
    {
      id: "pierce-not-tangent",
      title: "한 점에서 만나도 접선이 아닌 직선",
      level: 2,
      make: (r) => {
        const p = r.nonzero(-6, 6);
        const c = r.nonzero(-7, 7);
        const side = r.bool(); // true: y² = 4px(축은 x축), false: x² = 4py(축은 y축)
        const curve = side ? par(p) : `x^{2} = ${term(4 * p, "y")}`;
        const [u, v] = side ? ["y", "x"] : ["x", "y"];
        const t1 = `y = ${linear([[1, "x"], [side ? p : -p, ""]])}`;
        const t2 = `y = ${linear([[-1, "x"], [-p, ""]])}`;
        return choice(r, {
          prompt: `다음 중 포물선 $${curve}$${josaOnly("x", "과/와")} 한 점에서 만나지만 접선이 **아닌** 직선은 무엇일까요?`,
          correct: `$${u} = ${c}$`,
          wrong: [`$${v} = 0$`, `$${t1}$`, `$${t2}$`],
          hints: ["직선의 식을 포물선의 식에 넣었을 때 이차방정식이 되는지, 일차방정식이 되는지 봐요.", "포물선의 축과 나란한 직선은 한 점에서 만나지만 포물선을 뚫고 지나가요."],
          explain: `$${u} = ${c}$${josaOnly(c, "을/를")} 넣으면 $${c * c} = ${term(4 * p, v)}$로 **일차방정식**이 돼요. 축($${v}$축)과 나란한 이 직선은 한 점에서 만나지만 포물선을 뚫고 지나가서 접선이 아니에요. $${v} = 0$은 꼭짓점에서 접하고, 나머지 두 직선 $${t1}$, $${t2}$도 대입하면 중근이 나와서 모두 접선이에요.`,
        });
      },
    },
    {
      id: "ellipse-point-intercept",
      title: "타원 위의 점에서의 접선",
      level: 2,
      make: (r) => {
        const { A, B, x1, y1, xi, yi } = ellipsePoint(r);
        const askX = r.bool();
        return numeric({
          prompt: askX
            ? `타원 $${ell(A, B)}$ 위의 점 $${pt(x1, y1)}$에서의 접선이 $x$축과 만나는 점의 $x$좌표를 구하세요.`
            : `타원 $${ell(A, B)}$ 위의 점 $${pt(x1, y1)}$에서의 접선의 $y$절편을 구하세요.`,
          answer: askX ? xi : yi,
          hints: ["$x^{2} = x \\cdot x$의 한쪽 $x$를 $x_1$으로, $y^{2}$의 한쪽 $y$를 $y_1$으로 바꿔요.", `접선의 식 $\\frac{x_1 x}{${A}} + \\frac{y_1 y}{${B}} = 1$에 점의 좌표를 넣은 다음, ${askX ? "$y = 0$" : "$x = 0$"}을 넣어요.`],
          explain: `접선은 $\\frac{x_1 x}{${A}} + \\frac{y_1 y}{${B}} = 1$에 점의 좌표를 넣은 $${tangentTex(A, B, x1, y1)}$이에요. ${askX ? `$y = 0$을 넣으면 ${J(`x = ${num(xi)}`, "이에요/예요")}` : `$x = 0$을 넣으면 ${J(`y = ${num(yi)}`, "이에요/예요")}`}.`,
        });
      },
    },
    {
      id: "slope-tangent",
      title: "기울기가 주어진 타원·쌍곡선의 접선",
      level: 2,
      make: (r) => {
        const isEll = r.bool();
        const m = r.pick(isEll ? [1, 2, -1, -2, 3] : [2, 3, -2, -3, 1]);
        const k = r.int(1, 7);
        const A = r.int(isEll ? 2 : 1, 12);
        const B = isEll ? k * k - A * m * m : A * m * m - k * k;
        need(B >= 2 && B <= 40 && A !== B);
        const curve = isEll ? `타원 $${ell(A, B)}$` : `쌍곡선 $${hyp(A, B)}$`;
        return numeric({
          prompt: `${curve}에 접하고 기울기가 $${m}$인 직선은 두 개예요. 그중 $y$절편이 양수인 직선의 $y$절편을 구하세요.`,
          answer: k,
          hints: ["접선을 $y = mx + k$로 놓고 곡선의 식에 넣은 뒤, 판별식이 0이 되는 $k$를 찾아요.", isEll ? "타원에서는 $k^{2} = a^{2}m^{2} + b^{2}$이에요." : "쌍곡선에서는 $k^{2} = a^{2}m^{2} - b^{2}$이에요."],
          explain: `$a^{2} = ${A}$, $b^{2} = ${B}$, ${J(`m = ${m}`, "이에요/예요")}. 판별식이 0이 되는 조건은 $k^{2} = a^{2}m^{2} ${isEll ? "+" : "-"} b^{2} = ${A} \\times ${m * m} ${isEll ? "+" : "-"} ${B} = ${k * k}$이니 $k = \\pm ${k}$${josaOnly(k, "이에요/예요")}. 양수인 것은 ${josa(k, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "parabola-line-relation",
      title: "포물선과 직선의 위치 관계",
      level: 2,
      make: (r) => {
        const kind = r.int(0, 2);
        const m = r.pick([1, 2, 3, -1, -2]);
        const p = r.int(1, 6);
        const k = kind === 1 ? p / m : r.nonzero(-6, 6);
        need(Number.isInteger(k) && k !== 0);
        const mk = m * k;
        need(kind === 0 ? mk < p : kind === 1 ? mk === p : mk > p);
        const line = linear([[m, "x"], [k, ""]]);
        const quad = poly([m * m, 2 * mk - 4 * p, k * k]);
        const D4 = (mk - 2 * p) ** 2 - m * m * k * k;
        return choice(r, {
          prompt: `포물선 $${par(p)}$${josaOnly("x", "과/와")} 직선 ${J(`y = ${line}`, "은/는")} 어떻게 만날까요?`,
          correct: MEET[kind],
          wrong: [...MEET, "알 수 없어요"],
          keepOrder: true,
          hints: ["직선의 식을 포물선의 식에 넣어 $x$의 이차방정식을 만들어요.", "판별식의 부호를 봐요. $D > 0$이면 두 점, $D = 0$이면 접하고, $D < 0$이면 만나지 않아요."],
          explain: `$(${line})^{2} = ${term(4 * p, "x")}$를 정리하면 $${quad} = 0$이에요. $\\frac{D}{4} = ${paren(mk - 2 * p)}^{2} - ${m * m} \\times ${k * k} = ${num(D4)}$${josaOnly(D4, "이에요/예요")}. ${D4 > 0 ? "$D > 0$이라 서로 다른 두 점에서 만나요." : D4 === 0 ? "$D = 0$이라 한 점에서 접해요." : "$D < 0$이라 만나지 않아요."}`,
        });
      },
    },
    {
      id: "count-integer-k",
      title: "타원과 만나는 직선의 개수",
      level: 3,
      make: (r) => {
        const m = r.pick([1, 1, -1, 2, -2]);
        const A = r.int(2, 12);
        const B = r.int(2, 12);
        need(A !== B);
        const N = A * m * m + B;
        const root = Math.floor(Math.sqrt(N));
        const line = linear([[m, "x"], [1, "k"]]);
        return numeric({
          prompt: `직선 $y = ${line}$${josaOnly("k", "이/가")} 타원 $${ell(A, B)}$${josaOnly(1, "과/와")} **만나도록** 하는 정수 $k$는 모두 몇 개일까요? (접하는 것도 만나는 거예요.)`,
          answer: 2 * root + 1,
          unit: "개",
          hints: ["직선의 식을 타원의 식에 넣고 판별식이 0 이상이 되는 $k$의 범위를 구해요.", `접할 때는 $k^{2} = a^{2}m^{2} + b^{2} = ${N}$${josaOnly(N, "이에요/예요")}. 그보다 안쪽의 $k$는 모두 타원과 만나요.`],
          explain: `판별식이 0 이상일 조건은 $k^{2} \\le ${A} \\times ${m * m} + ${B} = ${N}$${josaOnly(N, "이에요/예요")}. ${root * root === N ? `$k$의 범위는 $-${root} \\le k \\le ${root}$이고,` : `$${root}^{2} \\le ${N} < ${root + 1}^{2}$에서 정수 $k$는 $-${root}$부터 $${root}$까지이고,`} 모두 ${2 * root + 1}개예요.`,
        });
      },
    },
    {
      id: "external-point-parabola",
      title: "곡선 밖의 점에서 그은 두 접선",
      level: 3,
      make: (r) => {
        const d = r.int(1, 4);
        const j = r.int(1, 4);
        const i = r.int(-3, 3);
        const p = d * j;
        const y0 = d * i;
        const askProd = i === 0 || r.bool();
        need(!(d === 1 && j === 1 && i === 0));
        const eqn = poly([d, y0, -p], "m");
        return numeric({
          prompt: `점 $${pt(-d, y0)}$에서 포물선 $${par(p)}$에 그은 두 접선의 기울기의 ${askProd ? "곱" : "합"}을 구하세요.`,
          answer: askProd ? -j : -i,
          hints: [`기울기가 $m$인 접선은 $y = mx + \\frac{${p}}{m}$예요. 이 직선이 점 $${pt(-d, y0)}$${josaOnly(Math.abs(y0), "을/를")} 지나는 조건을 써요.`, "양변에 $m$을 곱하면 $m$의 이차방정식이 돼요. 근과 계수의 관계를 써요."],
          explain: `접선 $y = mx + \\frac{${p}}{m}$에 점의 좌표를 넣으면 $${num(y0)} = ${term(-d, "m")} + \\frac{${p}}{m}$, 곧 $${eqn} = 0$이에요. 두 근이 두 접선의 기울기이니 근과 계수의 관계로 ${askProd ? `곱은 ${J(`\\frac{${-p}}{${d}} = ${-j}`.replace(/\\frac\{-(\d+)\}/, "-\\frac{$1}"), "이에요/예요")}` : `합은 ${J(`-\\frac{${y0}}{${d}} = ${-i}`.replace("-\\frac{-", "\\frac{"), "이에요/예요")}`}.${askProd && j === 1 ? " 곱이 $-1$이라 두 접선은 서로 수직이에요." : ""}`,
        });
      },
    },
    {
      id: "tangent-triangle",
      title: "접선과 두 축이 만드는 삼각형",
      level: 3,
      make: (r) => {
        const { A, B, x1, y1, xi, yi } = ellipsePoint(r);
        const area = Math.abs(xi * yi) / 2;
        need(Number.isInteger(area));
        return numeric({
          prompt: `타원 $${ell(A, B)}$ 위의 점 $${pt(x1, y1)}$에서의 접선과 $x$축, $y$축으로 둘러싸인 삼각형의 넓이를 구하세요.`,
          answer: area,
          hints: [`접선의 식 $\\frac{x_1 x}{${A}} + \\frac{y_1 y}{${B}} = 1$에 점의 좌표를 넣어요.`, "접선의 $x$절편과 $y$절편을 구하면 직각삼각형의 두 변의 길이를 알 수 있어요."],
          explain: `접선은 $${tangentTex(A, B, x1, y1)}$이에요. $x$절편은 $${num(xi)}$, $y$절편은 $${num(yi)}$${josaOnly(yi, "이에요/예요")}. 두 변의 길이가 ${Math.abs(xi)}${josaOnly(Math.abs(xi), "과/와")} ${Math.abs(yi)}인 직각삼각형이니 넓이는 ${J(`\\frac{1}{2} \\times ${Math.abs(xi)} \\times ${Math.abs(yi)} = ${area}`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
