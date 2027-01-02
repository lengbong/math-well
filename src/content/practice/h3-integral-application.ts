import type { PracticeSet } from "@/content/types";
import { choice, frac, josa, josaOnly, linear, need, numeric, poly, reduce, sqrtTex, term } from "@/lib/practice";

/** 수식 뒤에 조사 붙이기 */
const J = (tex: string, pair: `${string}/${string}`) => josa(`$${tex}$`, pair);
/** 분수(또는 정수) 값 뒤에 조사 붙이기. 분수는 분자로 읽는다 */
const FJ = (lhs: string, n: number, d: number, pair: `${string}/${string}`) => {
  const [a, b] = reduce(n, d);
  return b === 1 ? J(`${lhs}${a}`, pair) : `$${lhs}${frac(a, b)}$${josaOnly(Math.abs(a), pair)}`;
};
const NOTE = "(정수가 아니면 분수로 답하세요.)";
/** (거리, 단면의 반지름, 구의 반지름) */
const SPHERE: [number, number, number][] = [
  [3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [9, 12, 15], [12, 9, 15], [12, 16, 20], [16, 12, 20], [7, 24, 25], [24, 7, 25],
];
const LEGS: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]];

const set: PracticeSet = {
  conceptId: "h3-integral-application",
  templates: [
    {
      id: "area-formula",
      title: "넓이를 나타내는 식",
      level: 1,
      make: (r) => {
        const p = r.int(-2, 2);
        const q = p + r.int(1, 4);
        const line = linear([[p + q, "x"], [-p * q, ""]]);
        need(p * q !== 0 || p + q !== 0);
        const I = (lo: number, body: string) => `$\\int_{${lo}}^{${q}} (${body})\\,dx$`;
        const up = linear([[p + q, "x"], [-p * q, ""], [-1, "x^{2}"]]);
        return choice(r, {
          prompt: `곡선 $y = x^{2}$과 직선 ${J(`y = ${line}`, "은/는")} $x = ${p}$, $x = ${q}$에서 만나고, 그 사이에서는 직선이 위에 있어요. 둘러싸인 부분의 넓이를 나타낸 식은 무엇일까요?`,
          correct: I(p, up),
          wrong: [I(p, poly([1, -(p + q), p * q])), I(p, linear([[p + q, "x"], [-p * q, ""], [1, "x^{2}"]])), I(0, up), I(p, line), I(-q, up)],
          hints: ["막대 하나의 길이는 (위 곡선의 값) − (아래 곡선의 값)이에요.", "적분 구간은 두 그래프가 만나는 곳에서 만나는 곳까지예요."],
          explain: `$${p} \\le x \\le ${q}$에서 직선이 위, 곡선이 아래예요. 막대 길이는 $${up}$이고 이것을 $x = ${p}$부터 $x = ${q}$까지 적분해요. 거꾸로 빼면 넓이가 음수로 나와요.`,
        });
      },
    },
    {
      id: "cone-volume",
      title: "원뿔의 부피",
      level: 1,
      make: (r) => {
        const rad = r.int(1, 6);
        const h = r.int(2, 9);
        need((rad * rad * h) % 3 === 0 && rad !== h);
        const ans = (rad * rad * h) / 3;
        const [cn, cd] = reduce(rad * rad, h * h);
        return numeric({
          prompt: `밑면의 반지름이 ${rad}, 높이가 ${h}인 원뿔의 부피는 $\\square\\pi$예요. $\\square$에 알맞은 수를 구하세요.`,
          answer: ans,
          hints: [`꼭짓점에서 $x$만큼 내려간 곳의 단면은 반지름이 $${frac(rad, h)}x$인 원이에요.`.replace("$1x$", "$x$"), `단면의 넓이 $S(x)$를 $x = 0$부터 $x = ${h}$까지 적분해요.`],
          explain: `단면의 넓이는 $S(x) = ${cd === 1 ? (cn === 1 ? "" : cn) : `\\frac{${cn}}{${cd}}`}\\pi x^{2}$이에요. $\\int_{0}^{${h}} S(x)\\,dx = \\frac{1}{3} \\times ${rad * rad}\\pi \\times ${h} = ${ans}\\pi$이니 $\\square$는 ${josa(ans, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "sphere-section",
      title: "구의 단면의 넓이",
      level: 1,
      make: (r) => {
        const R = r.int(3, 9);
        const x = r.int(1, R - 1);
        const ans = R * R - x * x;
        return numeric({
          prompt: `반지름이 ${R}인 구에서, 중심에서 높이 $x = ${x}$인 곳을 자른 단면의 넓이는 $\\square\\pi$예요. $\\square$에 알맞은 수를 구하세요.`,
          answer: ans,
          hints: ["단면은 원이에요. 구의 반지름을 빗변으로 하는 직각삼각형을 그려요.", `(단면의 반지름)$^{2} = ${R}^{2} - ${x}^{2}$이에요.`],
          explain: `피타고라스 정리로 단면의 반지름의 제곱은 $${R * R} - ${x * x} = ${ans}$예요. 단면의 넓이는 $${ans}\\pi$이니 $\\square$는 ${josa(ans, "이에요/예요")}.`.replace(`= ${ans}$예요`, `= ${ans}$${josaOnly(ans, "이에요/예요")}`),
        });
      },
    },
    {
      id: "area-between",
      title: "둘러싸인 부분의 넓이",
      level: 2,
      make: (r) => {
        const p = r.int(-3, 2);
        const d = r.int(1, 5);
        const q = p + d;
        need(p * q !== 0 || p + q !== 0);
        const withAxis = r.bool(0.35);
        const line = linear([[p + q, "x"], [-p * q, ""]]);
        const diff = poly([-1, p + q, -p * q]);
        return numeric({
          prompt: withAxis
            ? `곡선 $y = ${diff}$${josaOnly(Math.abs(p * q) || "x", "과/와")} $x$축으로 둘러싸인 부분의 넓이를 구하세요. ${NOTE}`
            : `직선 $y = ${line}$${josaOnly(p * q !== 0 ? Math.abs(p * q) : "x", "과/와")} 곡선 $y = x^{2}$으로 둘러싸인 부분의 넓이를 구하세요. ${NOTE}`,
          answer: d ** 3 / 6,
          hints: [withAxis ? "곡선이 $x$축과 만나는 점부터 찾아요." : "두 그래프가 만나는 점의 $x$좌표부터 찾아요.", "그 사이에서 (위) − (아래)를 적분해요."],
          explain: `방정식 ${withAxis ? `$${diff} = 0$` : `$x^{2} = ${line}$`}의 해는 $x = ${p}$ 또는 ${J(`x = ${q}`, "이에요/예요")}. 그 사이에서 ${withAxis ? "곡선이 $x$축 위에" : "직선이 위에"} 있으니 넓이는 ${FJ(`\\int_{${p}}^{${q}} (${diff})\\,dx = `, d ** 3, 6, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "section-volume",
      title: "단면을 쌓은 입체의 부피",
      level: 2,
      make: (r) => {
        const kind = r.pick(["lin", "root", "area"] as const);
        const h = r.int(1, 4);
        const k = r.int(1, 3);
        const head = `어떤 입체를 $x$축 위의 점 $(x, 0)$ $(0 \\le x \\le ${h})$을 지나고 $x$축에 수직인 평면으로 자르면, 단면이`;
        const hints = ["부피는 단면의 넓이 $S(x)$를 적분한 값이에요.", `$V = \\int_{0}^{${h}} S(x)\\,dx$를 계산해요.`];
        if (kind === "lin") {
          need(!(k === 1 && h === 1));
          return numeric({
            prompt: `${head} 한 변의 길이가 $${term(k, "x")}$인 정사각형이에요. 이 입체의 부피를 구하세요. ${NOTE}`,
            answer: (k * k * h ** 3) / 3,
            hints,
            explain: `단면의 넓이는 $S(x) = ${term(k * k, "x^{2}")}$이에요. ${FJ(`V = \\int_{0}^{${h}} ${term(k * k, "x^{2}")}\\,dx = `, k * k * h ** 3, 3, "이에요/예요")}.`,
          });
        }
        if (kind === "root") {
          const side = k === 1 ? "\\sqrt{x}" : `${k}\\sqrt{x}`;
          return numeric({
            prompt: `${head} 한 변의 길이가 $${side}$인 정사각형이에요. 이 입체의 부피를 구하세요. ${NOTE}`,
            answer: (k * k * h * h) / 2,
            hints,
            explain: `단면의 넓이는 $S(x) = (${side})^{2} = ${term(k * k, "x")}$예요. ${FJ(`V = \\int_{0}^{${h}} ${term(k * k, "x")}\\,dx = `, k * k * h * h, 2, "이에요/예요")}.`,
          });
        }
        const a = r.pick([3, 6, 9]);
        const b = r.int(1, 5);
        const S = `${a}x^{2} + ${b}`;
        const ans = (a / 3) * h ** 3 + b * h;
        return numeric({
          prompt: `${head} 넓이가 $S(x) = ${S}$인 도형이에요. 이 입체의 부피를 구하세요.`,
          answer: ans,
          hints,
          explain: `${J(`V = \\int_{0}^{${h}} (${S})\\,dx = \\Big[${term(a / 3, "x^{3}")} + ${term(b, "x")}\\Big]_{0}^{${h}} = ${ans}`, "이에요/예요")}. 단면이 어떤 모양이든 넓이만 알면 돼요.`,
        });
      },
    },
    {
      id: "sphere-height",
      title: "단면의 넓이로 자른 높이 찾기",
      level: 2,
      make: (r) => {
        const [d, rho, R] = r.pick(SPHERE);
        return numeric({
          prompt: `반지름이 ${R}인 구를 평면으로 잘랐더니 단면의 넓이가 $${rho * rho}\\pi$였어요. 구의 중심에서 이 평면까지의 거리를 구하세요.`,
          answer: d,
          hints: [`단면은 원이에요. 넓이가 $${rho * rho}\\pi$이니 단면의 반지름은 ${josa(rho, "이에요/예요")}.`, "구의 반지름이 빗변, 단면의 반지름과 중심까지의 거리가 나머지 두 변인 직각삼각형이 생겨요."],
          explain: `단면의 반지름은 ${rho}, 구의 반지름은 ${josa(R, "이에요/예요")}. 중심에서 평면까지의 거리를 $x$라 하면 $x^{2} + ${rho}^{2} = ${R}^{2}$에서 $x^{2} = ${d * d}$, 곧 ${J(`x = ${d}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "circle-distance",
      title: "원 위를 움직인 거리",
      level: 2,
      make: (r) => {
        const rad = r.int(1, 6);
        const w = r.pick([1, 1, 2, 3]);
        const T2 = r.int(1, 4); // 끝 시각 = T2·π/2
        const Ttex = ["\\frac{\\pi}{2}", "\\pi", "\\frac{3\\pi}{2}", "2\\pi"][T2 - 1];
        const wt = term(w, "t");
        const top = rad * w * T2;
        need(top !== 2 * rad || w !== 1);
        return numeric({
          prompt: `점 P의 시각 $t$에서의 위치가 $(${term(rad, `\\cos ${wt}`)},\\ ${term(rad, `\\sin ${wt}`)})$일 때, $t = 0$부터 $t = ${Ttex}$까지 P가 움직인 거리는 $\\square\\pi$예요. $\\square$에 알맞은 수를 구하세요. ${NOTE}`,
          answer: top / 2,
          hints: ["$\\frac{dx}{dt}$와 $\\frac{dy}{dt}$를 구해 속력 $\\sqrt{x'(t)^{2} + y'(t)^{2}}$을 계산해요.", "$\\sin^{2}\\theta + \\cos^{2}\\theta = 1$이라 속력이 일정해요. 거리는 속력 × 시간이에요."],
          explain: `$\\frac{dx}{dt} = ${term(-rad * w, `\\sin ${wt}`)}$, $\\frac{dy}{dt} = ${term(rad * w, `\\cos ${wt}`)}$이니 속력은 늘 $\\sqrt{${(rad * w) ** 2}} = ${rad * w}$${josaOnly(rad * w, "이에요/예요")}. 거리는 $\\int_{0}^{${Ttex}} ${rad * w}\\,dt = ${frac(top, 2) === "1" ? "" : frac(top, 2)}\\pi$이니 $\\square$는 ${FJ("", top, 2, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "speed-distance",
      title: "평면 위를 움직인 거리",
      level: 2,
      make: (r) => {
        const [a, b, c] = r.pick(LEGS);
        const T = r.int(1, 4);
        const [c1, c2] = [r.int(-3, 3), r.int(-3, 3)];
        need(c1 !== 0 || c2 !== 0);
        return numeric({
          prompt: `점 P의 시각 $t$에서의 위치가 $(${linear([[a, "t^{2}"], [c1, ""]])},\\ ${linear([[b, "t^{2}"], [c2, ""]])})$일 때, $t = 0$부터 $t = ${T}$까지 P가 움직인 거리를 구하세요.`,
          answer: c * T * T,
          hints: ["$\\frac{dx}{dt}$와 $\\frac{dy}{dt}$를 구해 속력 $\\sqrt{x'(t)^{2} + y'(t)^{2}}$을 계산해요.", "움직인 거리는 속력을 시간에 대해 적분한 값이에요."],
          explain: `$\\frac{dx}{dt} = ${2 * a}t$, $\\frac{dy}{dt} = ${2 * b}t$이니 속력은 $\\sqrt{${4 * a * a}t^{2} + ${4 * b * b}t^{2}} = ${2 * c}t$예요($t \\ge 0$). 거리는 ${J(`\\int_{0}^{${T}} ${2 * c}t\\,dt = \\Big[${c}t^{2}\\Big]_{0}^{${T}} = ${c * T * T}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "curve-length",
      title: "곡선의 길이",
      level: 3,
      make: (r) => {
        const M = [0, 3, 8, 15];
        if (r.bool()) {
          const i = r.int(0, 2);
          const j = r.int(i + 1, 3);
          const [a, b] = [M[i], M[j]];
          const [ra, rb] = [Math.round(Math.sqrt(1 + a)), Math.round(Math.sqrt(1 + b))];
          const top = 2 * (rb ** 3 - ra ** 3);
          return numeric({
            prompt: `곡선 $y = \\frac{2}{3}x^{\\frac{3}{2}}$의 $${a} \\le x \\le ${b}$ 부분의 길이를 구하세요. ${NOTE}`,
            answer: top / 3,
            hints: ["곡선의 길이는 $\\int \\sqrt{1 + f'(x)^{2}}\\,dx$예요.", "$f'(x) = \\sqrt{x}$이니 근호 안은 $1 + x$예요."],
            explain: `$f'(x) = \\sqrt{x}$이니 길이는 $\\int_{${a}}^{${b}} \\sqrt{1 + x}\\,dx = \\Big[\\frac{2}{3}(1 + x)^{\\frac{3}{2}}\\Big]_{${a}}^{${b}} = \\frac{2}{3}(${rb ** 3} - ${ra ** 3})$이에요. 값은 ${FJ("", top, 3, "이에요/예요")}.`,
          });
        }
        const k = r.pick([1, 3, 6]);
        const m = r.pick([3, 8, 15]);
        const root = Math.round(Math.sqrt(1 + m));
        const top = 2 * k * (root ** 3 - 1);
        const xt = term(k, "t^{2}");
        const yt = k === 1 ? "\\frac{2}{3}t^{3}" : term((2 * k) / 3, "t^{3}");
        return numeric({
          prompt: `점 P의 시각 $t$에서의 위치가 $\\left(${xt},\\ ${yt}\\right)$일 때, $t = 0$부터 $t = ${sqrtTex(m)}$까지 P가 움직인 거리를 구하세요. ${NOTE}`,
          answer: top / 3,
          hints: [`$\\frac{dx}{dt} = ${2 * k}t$, $\\frac{dy}{dt} = ${2 * k}t^{2}$이에요.`, `속력은 $${2 * k}t\\sqrt{1 + t^{2}}$이에요. $s = 1 + t^{2}$으로 치환해 적분해요.`],
          explain: `속력은 $\\sqrt{${4 * k * k}t^{2} + ${4 * k * k}t^{4}} = ${2 * k}t\\sqrt{1 + t^{2}}$이에요. 거리는 $\\int_{0}^{${sqrtTex(m)}} ${2 * k}t\\sqrt{1 + t^{2}}\\,dt = \\Big[${frac(2 * k, 3)}(1 + t^{2})^{\\frac{3}{2}}\\Big]_{0}^{${sqrtTex(m)}} = ${frac(2 * k, 3)}(${root ** 3} - 1)$이니 값은 ${FJ("", top, 3, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "trig-section",
      title: "삼각함수가 든 단면",
      level: 3,
      make: (r) => {
        const kind = r.pick(["sinPi", "sinHalf", "cosHalf"] as const);
        const inside = r.bool();
        const a = inside ? r.pick([2, 3, 5, 6, 7]) : r.int(1, 4);
        const trig = kind === "cosHalf" ? "\\cos x" : "\\sin x";
        const up = kind === "sinPi" ? "\\pi" : "\\frac{\\pi}{2}";
        const side = inside ? `\\sqrt{${a}${trig}}` : `${a === 1 ? "" : a}\\sqrt{${trig}}`;
        const coef = inside ? a : a * a;
        const ans = coef * (kind === "sinPi" ? 2 : 1);
        const F = kind === "cosHalf" ? term(coef, "\\sin x") : term(-coef, "\\cos x");
        return numeric({
          prompt: `어떤 입체를 $x$축 위의 점 $(x, 0)$ $\\left(0 \\le x \\le ${up}\\right)$을 지나고 $x$축에 수직인 평면으로 자르면, 단면이 한 변의 길이가 $${side}$인 정사각형이에요. 이 입체의 부피를 구하세요.`,
          answer: ans,
          hints: ["단면의 넓이 $S(x)$는 한 변의 길이의 제곱이에요. 근호가 벗겨져요.", `$V = \\int_{0}^{${up}} S(x)\\,dx$를 계산해요.`],
          explain: `단면의 넓이는 $S(x) = ${term(coef, trig)}$예요. ${J(`V = \\int_{0}^{${up}} ${term(coef, trig)}\\,dx = \\Big[${F}\\Big]_{0}^{${up}} = ${ans}`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
