import type { PracticeSet } from "@/content/types";
import { choice, evalPoly, josa, josaOnly, linear, need, numeric, paren, pickOne, poly, signed, term } from "@/lib/practice";

const diff = (c: number[]) => c.slice(0, -1).map((a, i) => a * (c.length - 1 - i));
const PIECES = ["증가하면서 아래로 볼록", "증가하면서 위로 볼록", "감소하면서 아래로 볼록", "감소하면서 위로 볼록"];
const COUNTS = ["0개", "1개", "2개", "3개"];
/** 직각삼각형의 두 변과 빗변 */
const LEGS: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]];
const POS = "좌표평면 위를 움직이는 점 P의 시각 $t$에서의 위치가";
/** 방정식의 우변 k: [TeX, 값] (1/e ≈ 0.368) */
const KS: [string, number][] = [
  ["\\frac{1}{4}", 0.25], ["\\frac{1}{5}", 0.2], ["\\frac{1}{3}", 1 / 3], ["\\frac{1}{10}", 0.1], ["\\frac{3}{10}", 0.3],
  ["\\frac{1}{2}", 0.5], ["1", 1], ["\\frac{2}{5}", 0.4], ["2", 2], ["-1", -1], ["-2", -2], ["-\\frac{1}{2}", -0.5], ["0", 0],
  ["\\frac{1}{e}", Math.exp(-1)], ["\\frac{2}{e}", 2 * Math.exp(-1)], ["\\frac{1}{2e}", Math.exp(-1) / 2], ["-\\frac{1}{e}", -Math.exp(-1)],
];

const set: PracticeSet = {
  conceptId: "h3-graph-application",
  templates: [
    {
      id: "piece-shape",
      title: "f′, f″의 부호로 조각 고르기",
      level: 1,
      make: (r) => {
        const c = [r.pick([1, -1, 2]), r.int(-4, 4), r.int(-6, 6), r.int(-4, 4)];
        const k = r.int(-2, 3);
        const d1 = diff(c);
        const d2 = diff(d1);
        const [v1, v2] = [evalPoly(d1, k), evalPoly(d2, k)];
        need(v1 !== 0 && v2 !== 0 && c.filter((x) => x !== 0).length >= 3);
        const ans = PIECES[(v1 > 0 ? 0 : 2) + (v2 > 0 ? 0 : 1)];
        return pickOne({
          prompt: `함수 $f(x) = ${poly(c)}$의 그래프는 $x = ${k}$ 근처에서 어떤 모양일까요?`,
          choices: PIECES,
          correct: ans,
          hints: [`${josa(`$f'(${k})$`, "과/와")} $f''(${k})$의 부호를 구해요.`, "$f' > 0$이면 증가, $f' < 0$이면 감소예요. $f'' > 0$이면 아래로 볼록, $f'' < 0$이면 위로 볼록이에요."],
          explain: `$f'(x) = ${poly(d1)}$, $f''(x) = ${poly(d2)}$에서 $f'(${k}) = ${v1}$, ${josa(`$f''(${k}) = ${v2}$`, "이에요/예요")}. $f'$은 ${v1 > 0 ? "양수라 증가" : "음수라 감소"}하고, $f''$은 ${v2 > 0 ? "양수라 아래로 볼록" : "음수라 위로 볼록"}해요.`,
        });
      },
    },
    {
      id: "velocity-vector",
      title: "평면 위를 움직이는 점의 속도",
      level: 1,
      make: (r) => {
        const [a, b] = [r.nonzero(-3, 3), r.nonzero(-5, 5)];
        const [c, d] = [r.pick([1, -1, 2]), r.nonzero(-6, 6)];
        const k = r.int(1, 3);
        const x = linear([[a, "t^2"], [b, "t"]]);
        const y = linear([[c, "t^3"], [d, "t"]]);
        const [vx, vy] = [2 * a * k + b, 3 * c * k * k + d];
        const pt = (p: number, q: number) => `$(${p}, ${q})$`;
        return choice(r, {
          prompt: `${POS} $(x, y) = (${x},\\ ${y})$일 때, $t = ${k}$에서 점 P의 속도는 무엇일까요?`,
          correct: pt(vx, vy),
          wrong: [pt(a * k * k + b * k, c * k ** 3 + d * k), pt(vy, vx), pt(2 * a, 6 * c * k), pt(2 * a * k, 3 * c * k * k), pt(vx, -vy)],
          hints: ["속도는 $\\left(\\frac{dx}{dt}, \\frac{dy}{dt}\\right)$예요. $x$와 $y$를 각각 $t$로 미분해요.", `$\\frac{dx}{dt} = ${linear([[2 * a, "t"], [b, ""]])}$, $\\frac{dy}{dt} = ${linear([[3 * c, "t^2"], [d, ""]])}$`],
          explain: `$\\frac{dx}{dt} = ${linear([[2 * a, "t"], [b, ""]])}$, ${josa(`$\\frac{dy}{dt} = ${linear([[3 * c, "t^2"], [d, ""]])}$`, "이에요/예요")}. ${josa(`$t = ${k}$`, "을/를")} 넣으면 속도는 ${josa(`$(${vx}, ${vy})$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "speed",
      title: "속력 구하기",
      level: 1,
      make: (r) => {
        const [a, s, h] = r.pick(LEGS);
        const vy = s * r.pick([1, -1]);
        const c = r.int(1, 3);
        const k = r.int(1, 4);
        const b = vy + 2 * c * k;
        need(b !== 0);
        const y = linear([[b, "t"], [-c, "t^2"]]);
        return numeric({
          prompt: `${POS} $(x, y) = (${a}t,\\ ${y})$일 때, $t = ${k}$에서 점 P의 속력을 구하세요.`,
          answer: h,
          hints: [`속도는 $\\left(\\frac{dx}{dt}, \\frac{dy}{dt}\\right) = (${a},\\ ${linear([[b, ""], [-2 * c, "t"]])})$예요.`, "속력은 속도의 크기예요. 피타고라스 정리로 구해요."],
          explain: `속도는 $(${a},\\ ${linear([[b, ""], [-2 * c, "t"]])})$이고 $t = ${k}$일 때 ${josa(`$(${a}, ${vy})$`, "이에요/예요")}. 속력은 ${josa(`$\\sqrt{${a}^2 + ${paren(vy)}^2} = \\sqrt{${h * h}} = ${h}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "acceleration-size",
      title: "가속도의 크기",
      level: 2,
      make: (r) => {
        const [u, v, h] = r.pick(LEGS);
        const [a, c] = [u * r.pick([1, -1]), v * r.pick([1, -1])];
        const [b, d] = [r.nonzero(-6, 6), r.nonzero(-6, 6)];
        const x = linear([[a, "t^2"], [b, "t"]]);
        const y = linear([[c, "t^2"], [d, "t"]]);
        return numeric({
          prompt: `${POS} $(x, y) = (${x},\\ ${y})$일 때, 점 P의 가속도의 크기를 구하세요.`,
          answer: 2 * h,
          hints: ["가속도는 속도를 한 번 더 미분한 $\\left(\\frac{d^2x}{dt^2}, \\frac{d^2y}{dt^2}\\right)$예요.", "가속도의 크기도 피타고라스 정리로 구해요."],
          explain: `속도는 $(${linear([[2 * a, "t"], [b, ""]])},\\ ${linear([[2 * c, "t"], [d, ""]])})$이고, 한 번 더 미분하면 가속도는 ${josa(`$(${2 * a}, ${2 * c})$`, "으로/로")} 시각과 상관없이 일정해요. 그 크기는 ${josa(`$\\sqrt{${paren(2 * a)}^2 + ${paren(2 * c)}^2} = \\sqrt{${4 * h * h}} = ${2 * h}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "exp-extreme",
      title: "eˣ이 섞인 함수의 극값",
      level: 2,
      make: (r) => {
        const a = r.int(-7, 7);
        const neg = r.bool();
        const x0 = neg ? 1 - a : -1 - a;
        need(x0 !== 0);
        const g = linear([[1, "x"], [a, ""]]);
        const f = `${a === 0 ? "x" : `(${g})`}e^{${neg ? "-x" : "x"}}`;
        const df = neg ? `(${linear([[-1, "x"], [1 - a, ""]])})e^{-x}` : `(${linear([[1, "x"], [a + 1, ""]])})e^x`;
        return numeric({
          prompt: `함수 $f(x) = ${f}$에서 극값을 갖는 $x$의 값을 구하세요.`,
          answer: x0,
          hints: [neg ? "곱의 미분법을 써요. $(e^{-x})' = -e^{-x}$예요." : "곱의 미분법을 써요. $(e^x)' = e^x$예요.", `$e^{${neg ? "-x" : "x"}}$은 언제나 양수라서 $f'(x)$의 부호는 괄호 안의 일차식이 정해요.`],
          explain: `$f'(x) = ${df}$예요. $e^{${neg ? "-x" : "x"}} > 0$이므로 $f'(x) = 0$인 곳은 $x = ${x0}$뿐이고, 그 좌우에서 $f'(x)$의 부호가 ${neg ? "양에서 음으로 바뀌어 극대" : "음에서 양으로 바뀌어 극소"}예요.`,
        });
      },
    },
    {
      id: "ln-extreme",
      title: "ln x가 섞인 함수의 최솟값",
      level: 2,
      make: (r) => {
        const kind = r.int(0, 2);
        const a = r.int(2, 9);
        if (kind === 0) {
          return choice(r, {
            prompt: `$x > 0$에서 함수 $f(x) = x - ${a}\\ln x$의 최솟값은 무엇일까요?`,
            correct: `$${a} - ${a}\\ln ${a}$`,
            wrong: [`$${a}$`, `$1 - \\ln ${a}$`, `$${a} + ${a}\\ln ${a}$`, `$-${a}\\ln ${a}$`, `$1 - ${a}\\ln ${a}$`],
            hints: [`$f'(x) = 1 - \\frac{${a}}{x}$예요.`, "$f'(x) = 0$인 $x$의 좌우에서 부호를 확인하고, 그 $x$를 $f(x)$에 넣어요."],
            explain: `$f'(x) = 1 - \\frac{${a}}{x} = \\frac{x - ${a}}{x}$이에요. $x = ${a}$의 좌우에서 $f'(x)$의 부호가 음에서 양으로 바뀌니 여기서 극소이자 최소예요. 최솟값은 ${josa(`$f(${a}) = ${a} - ${a}\\ln ${a}$`, "이에요/예요")}.`,
          });
        }
        if (kind === 1) {
          need(a <= 6);
          const a2 = a * a;
          return choice(r, {
            prompt: `$x > 0$에서 함수 $f(x) = x^2 - ${2 * a2}\\ln x$의 최솟값은 무엇일까요?`,
            correct: `$${a2} - ${2 * a2}\\ln ${a}$`,
            wrong: [`$${a2}$`, `$${a2} + ${2 * a2}\\ln ${a}$`, `$${a2} - ${a2}\\ln ${a}$`, `$${a} - ${2 * a2}\\ln ${a}$`, `$-${2 * a2}\\ln ${a}$`],
            hints: [`$f'(x) = 2x - \\frac{${2 * a2}}{x}$예요.`, "$f'(x) = 0$인 양수 $x$를 찾아 $f(x)$에 넣어요."],
            explain: `$f'(x) = 2x - \\frac{${2 * a2}}{x} = \\frac{2(x^2 - ${a2})}{x}$이에요. $x > 0$에서 $x = ${a}$의 좌우로 부호가 음에서 양으로 바뀌니 여기서 최소예요. 최솟값은 ${josa(`$f(${a}) = ${a2} - ${2 * a2}\\ln ${a}$`, "이에요/예요")}.`,
          });
        }
        return choice(r, {
          prompt: `$x > 0$에서 함수 $f(x) = ${a}x - \\ln x$의 최솟값은 무엇일까요?`,
          correct: `$1 + \\ln ${a}$`,
          wrong: [`$1 - \\ln ${a}$`, `$\\ln ${a}$`, `$${a}$`, `$1$`, `$${a} - \\ln ${a}$`],
          hints: [`$f'(x) = ${a} - \\frac{1}{x}$이에요.`, `${josa(`$\\ln \\frac{1}{${a}} = -\\ln ${a}$`, "이에요/예요")}.`],
          explain: `$f'(x) = ${a} - \\frac{1}{x}$은 $x = \\frac{1}{${a}}$의 좌우에서 부호가 음에서 양으로 바뀌니 여기서 최소예요. 최솟값은 $f\\left(\\frac{1}{${a}}\\right) = 1 - \\ln \\frac{1}{${a}} = 1 + \\ln ${a}$${"013678".includes(String(a)) ? "이에요" : "예요"}.`,
        });
      },
    },
    {
      id: "closed-interval",
      title: "닫힌 구간에서 최대·최소",
      level: 2,
      make: (r) => {
        const [p, q] = [r.int(-3, 2), r.int(-2, 3)];
        need(p < q && (p + q) % 2 === 0);
        const c = [1, (-3 * (p + q)) / 2, 3 * p * q, r.int(-5, 5)];
        const lo = r.int(p - 2, p + 1);
        const hi = r.int(q - 1, q + 2);
        need(lo < hi && hi - lo >= 2);
        const inside = [p, q].filter((x) => x > lo && x < hi);
        need(inside.length >= 1);
        const cand = [lo, ...inside, hi];
        const vals = cand.map((x) => evalPoly(c, x));
        const askMax = r.bool();
        const ans = askMax ? Math.max(...vals) : Math.min(...vals);
        need(ans !== 0 && Math.abs(ans) <= 60);
        return numeric({
          prompt: `$${lo} \\le x \\le ${hi}$에서 함수 $f(x) = ${poly(c)}$의 ${askMax ? "최댓값" : "최솟값"}을 구하세요.`,
          answer: ans,
          hints: ["닫힌 구간에서는 구간 안의 극값과 양 끝 값을 모두 비교해요.", `$f'(x) = ${poly(diff(c))} = 3${p === 0 ? "x" : `(x ${signed(-p)})`}${q === 0 ? "x" : `(x ${signed(-q)})`}$`],
          explain: `$f'(x) = 0$인 $x$ 가운데 구간 안에 있는 것은 ${josa(inside.map((x) => `$${x}$`).join(", "), "이에요/예요")}. 이 값과 양 끝 값을 비교하면 ${josa(cand.map((x, i) => `$f(${x}) = ${vals[i]}$`).join(", "), "이에요/예요")}. 그래서 ${askMax ? "최댓값" : "최솟값"}은 ${josa(`$${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "roots-count",
      title: "그래프로 실근의 개수 세기",
      level: 3,
      make: (r) => {
        const [kt, kv] = r.pick(KS);
        const exp = r.bool();
        const e1 = Math.exp(-1);
        const n = kv > e1 + 1e-9 ? 0 : Math.abs(kv - e1) < 1e-9 ? 1 : kv > 0 ? 2 : 1;
        const fn = exp ? "xe^{-x}" : "\\frac{\\ln x}{x}";
        const at = exp ? "x = 1" : "x = e";
        const shape = exp
          ? "$x < 1$에서 증가, $x > 1$에서 감소하고 $x$가 커지면 0에 가까워져요(값은 양수). 또 $x < 0$에서는 음수이고 한없이 작아져요"
          : "$0 < x < e$에서 증가, $x > e$에서 감소하고 $x$가 커지면 0에 가까워져요(값은 양수). 또 $x$가 0에 가까워지면 한없이 작아져요";
        // k를 읽을 때 마지막 소리: 분수는 분자, 정수는 그 수
        const kj = (pair: `${string}/${string}`) => josaOnly((kt.match(/frac\{(\d+)\}/) ?? [kt, kt.replace("-", "")])[1], pair);
        const fnj = exp ? "은" : "는";
        const why =
          n === 0
            ? `$${kt}$${kj("은/는")} 최댓값 $\\frac{1}{e}$보다 커서 그래프와 직선 $y = ${kt}$${kj("이/가")} 만나지 않아요`
            : n === 2
              ? `$0 < ${kt} < \\frac{1}{e}$이라 직선 $y = ${kt}$${kj("이/가")} 그래프와 두 점에서 만나요`
              : kv > 0
                ? `직선 $y = \\frac{1}{e}$은 그래프의 꼭대기에서 한 번만 만나요`
                : `$${kt} \\le 0$이라 직선 $y = ${kt}$${kj("은/는")} 그래프와 한 점에서만 만나요`;
        return pickOne({
          prompt: `방정식 $${fn} = ${kt}$의 서로 다른 실근은 몇 개일까요? (단, $\\lim_{x \\to \\infty} ${fn} = 0$이고 $\\frac{1}{e} \\approx 0.37$이에요.)`,
          choices: COUNTS,
          correct: COUNTS[n],
          hints: [`$y = ${fn}$의 그래프를 그리고 직선 $y = ${kt}$${kj("과/와")} 만나는 점을 세요.`, `$y = ${fn}$${fnj} $${at}$에서 최댓값 $\\frac{1}{e}$을 가져요.`],
          explain: `$y = ${fn}$${fnj} $${at}$에서 최댓값 $\\frac{1}{e}$을 가져요. 그래프는 ${shape}. ${why}. 그래서 실근은 ${n}개예요.`,
        });
      },
    },
    {
      id: "min-speed",
      title: "속력이 가장 작아지는 때",
      level: 3,
      make: (r) => {
        const a = r.pick([2, 3, 4, 5, 6, 7, 8, 9]) * r.pick([1, 1, -1]);
        const c = r.pick([1, 2, -1, -2]);
        const p = r.int(1, 9);
        const askTime = r.bool(0.6);
        const y = linear([[c, "t^2"], [-2 * c * p, "t"]]);
        const vy = linear([[2 * c, "t"], [-2 * c * p, ""]]);
        return numeric({
          prompt: `${POS} $(x, y) = (${term(a, "t")},\\ ${y})$예요. $t \\ge 0$에서 점 P의 ${askTime ? "속력이 최소가 되는 시각 $t$를" : "속력의 최솟값을"} 구하세요.`,
          answer: askTime ? p : Math.abs(a),
          hints: [`속도는 ${josa(`$(${a},\\ ${vy})$`, "이에요/예요")}.`, "가로 빠르기는 변하지 않아요. 세로 빠르기가 0이 될 때 속력이 가장 작아요."],
          explain: `속도는 $(${a},\\ ${vy})$이고 속력은 $\\sqrt{${paren(a)}^2 + (${vy})^2}$이에요. 근호 안은 $${vy} = 0$, 곧 $t = ${p}$일 때 가장 작아요. 이때 속력은 ${josa(`$\\sqrt{${a * a}} = ${Math.abs(a)}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
