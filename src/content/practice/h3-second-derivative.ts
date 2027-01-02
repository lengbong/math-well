import type { PracticeSet } from "@/content/types";
import { choice, evalPoly, frac, josa, linear, need, num, numeric, pickOne, poly, signed, term } from "@/lib/practice";

const diff = (c: number[]) => c.slice(0, -1).map((a, i) => a * (c.length - 1 - i));
const SHAPES = ["아래로 볼록", "위로 볼록", "볼록한 방향이 바뀜"];
const COUNTS = ["0개", "1개", "2개", "3개"];
/** (x − p) 꼴 */
const xm = (p: number) => (p === 0 ? "x" : `(x ${signed(-p)})`);

const set: PracticeSet = {
  conceptId: "h3-second-derivative",
  templates: [
    {
      id: "second-deriv-value",
      title: "이계도함수의 값",
      level: 1,
      make: (r) => {
        const deg = r.pick([3, 3, 4]);
        const c = [r.pick([1, 2, 3, -1, -2]), ...Array.from({ length: deg }, () => r.int(-5, 5))];
        need(c[1] !== 0 && c.filter((x) => x !== 0).length >= 3);
        const k = r.nonzero(-2, 3);
        const d1 = diff(c);
        const d2 = diff(d1);
        const ans = evalPoly(d2, k);
        need(ans !== 0);
        return numeric({
          prompt: `함수 $f(x) = ${poly(c)}$에 대하여 $f''(${k})$의 값을 구하세요.`,
          answer: ans,
          hints: ["이계도함수 $f''(x)$는 도함수 $f'(x)$를 한 번 더 미분한 것이에요.", `$f'(x) = ${poly(d1)}$`],
          explain: `$f'(x) = ${poly(d1)}$이고, 한 번 더 미분하면 ${josa(`$f''(x) = ${poly(d2)}$`, "이에요/예요")}. ${josa(`$x = ${k}$`, "을/를")} 넣으면 ${josa(`$f''(${k}) = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "shape-from-slopes",
      title: "기울기의 변화로 모양 알기",
      level: 1,
      make: (r) => {
        const kind = r.int(0, 2); // 0: 커짐, 1: 작아짐, 2: 바뀜
        if (r.bool()) {
          const start = r.int(-7, 3);
          const steps = Array.from({ length: 4 }, () => r.int(1, 3));
          let xs = [start];
          for (const s of steps) xs.push(xs[xs.length - 1] + s);
          if (kind === 1) xs = xs.map((x) => -x);
          if (kind === 2) {
            const up = r.bool();
            xs = [xs[0], xs[1], xs[2], xs[2] - steps[2], xs[2] - steps[2] - steps[3]];
            if (!up) xs = xs.map((x) => -x);
          }
          const why =
            kind === 0
              ? "기울기가 계속 커지니 접선이 시계 반대 방향으로 돌아요. 곡선은 아래로 볼록(컵 모양)이에요."
              : kind === 1
                ? "기울기가 계속 작아지니 접선이 시계 방향으로 돌아요. 곡선은 위로 볼록(뚜껑 모양)이에요."
                : "기울기가 커지다가 작아지거나, 작아지다가 커져요. 그 사이에서 볼록한 방향이 바뀌어요.";
          return pickOne({
            prompt: `어떤 구간에서 $x$의 값이 커짐에 따라 곡선 $y = f(x)$의 접선의 기울기가 $${xs.map(num).join(",\\ ")}$의 차례로 바뀌어요. 이 구간에서 곡선은 어떤 모양일까요?`,
            choices: SHAPES,
            correct: SHAPES[kind],
            hints: ["기울기가 커지고 있는지, 작아지고 있는지 살펴봐요.", "기울기가 커지면 아래로 볼록, 작아지면 위로 볼록이에요."],
            explain: why,
          });
        }
        const a = r.nonzero(-5, 5);
        const b = r.int(-9, 9);
        const fp = kind === 2 ? poly([a, b, r.int(-5, 5)]) : linear([[kind === 0 ? Math.abs(a) : -Math.abs(a), "x"], [b, ""]]);
        const fpp = kind === 2 ? poly([2 * a, b]) : num(kind === 0 ? Math.abs(a) : -Math.abs(a));
        need(kind !== 2 || b !== 0);
        return pickOne({
          prompt: `함수 $f(x)$의 도함수가 $f'(x) = ${fp}$일 때, 실수 전체에서 곡선 $y = f(x)$는 어떤 모양일까요?`,
          choices: SHAPES,
          correct: SHAPES[kind],
          hints: ["$f'(x)$를 한 번 더 미분해 $f''(x)$의 부호를 봐요.", "$f''(x) > 0$이면 아래로 볼록, $f''(x) < 0$이면 위로 볼록이에요."],
          explain:
            kind === 2
              ? `$f''(x) = ${fpp}$의 부호는 $x = ${frac(-b, 2 * a)}$의 좌우에서 바뀌어요. 그래서 이 점을 경계로 볼록한 방향이 바뀌어요.`
              : `${josa(`$f''(x) = ${fpp}$`, "으로/로")} 언제나 ${kind === 0 ? "양수" : "음수"}예요. 그래서 곡선은 실수 전체에서 ${SHAPES[kind]}해요.`,
        });
      },
    },
    {
      id: "inflection-x-cubic",
      title: "삼차함수의 변곡점",
      level: 1,
      make: (r) => {
        const a = r.pick([1, 2, 3, -1, -2]);
        const p = r.nonzero(-4, 4);
        const c = [a, -3 * a * p, r.int(-6, 6), r.int(-6, 6)];
        const d2 = diff(diff(c));
        return numeric({
          prompt: `곡선 $y = ${poly(c)}$의 변곡점의 $x$좌표를 구하세요.`,
          answer: p,
          hints: ["변곡점에서는 $y'' = 0$이고 그 좌우에서 $y''$의 부호가 바뀌어요.", `$y'' = ${poly(d2)}$`],
          explain: `$y' = ${poly(diff(c))}$, ${josa(`$y'' = ${poly(d2)} = ${num(6 * a)}${xm(p)}$`, "이에요/예요")}. $y'' = 0$인 곳은 $x = ${p}$이고 그 좌우에서 $y''$의 부호가 바뀌니, 변곡점의 $x$좌표는 ${josa(`$${p}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "concave-interval",
      title: "볼록한 구간 찾기",
      level: 2,
      make: (r) => {
        const a = r.pick([1, 2, -1, -2]);
        const p = r.nonzero(-5, 5);
        const c = [a, -3 * a * p, r.int(-6, 6), r.int(-6, 6)];
        const askDown = r.bool(); // 아래로 볼록한 구간을 묻는가
        const right = a > 0 === askDown;
        const d2 = diff(diff(c));
        return choice(r, {
          prompt: `곡선 ${josa(`$y = ${poly(c)}$`, "이/가")} ${askDown ? "아래로 볼록" : "위로 볼록"}한 $x$의 범위는 무엇일까요?`,
          correct: `$x ${right ? ">" : "<"} ${p}$`,
          wrong: [`$x ${right ? "<" : ">"} ${p}$`, `$x ${right ? ">" : "<"} ${-p}$`, `$x ${right ? "<" : ">"} ${-p}$`, `$x ${right ? ">" : "<"} ${3 * p}$`],
          hints: ["$y'' > 0$인 구간에서 아래로 볼록, $y'' < 0$인 구간에서 위로 볼록이에요.", `$y'' = ${poly(d2)}$의 부호를 조사해요.`],
          explain: `${josa(`$y'' = ${poly(d2)} = ${num(6 * a)}${xm(p)}$`, "이에요/예요")}. ${askDown ? "아래로 볼록하려면 $y'' > 0$" : "위로 볼록하려면 $y'' < 0$"}이어야 하고, ${josa(`$${num(6 * a)}$`, "은/는")} ${a > 0 ? "양수" : "음수"}이므로 $x ${right ? ">" : "<"} ${p}$일 때예요.`,
        });
      },
    },
    {
      id: "second-derivative-test",
      title: "이계도함수로 극대·극소 판정",
      level: 2,
      make: (r) => {
        const [p, q] = [r.int(-4, 3), r.int(-3, 4)];
        need(p < q && (p + q) % 2 === 0);
        const c = [1, (-3 * (p + q)) / 2, 3 * p * q, r.int(-5, 5)];
        const x0 = r.pick([p, q]);
        const v = 6 * x0 - 3 * (p + q);
        const opt = (val: number, kind: string) => `$f''(${x0}) = ${val}$, ${kind}`;
        const good = v > 0 ? "극소" : "극대";
        const bad = v > 0 ? "극대" : "극소";
        return choice(r, {
          prompt: `함수 $f(x) = ${poly(c)}$에서 $f'(${x0}) = 0$이에요. $f''(${x0})$의 값과 $x = ${x0}$에서의 극대·극소를 바르게 짝 지은 것은 무엇일까요?`,
          correct: opt(v, good),
          wrong: [opt(v, bad), opt(-v, good), opt(-v, bad)],
          hints: [`$f''(x) = ${poly(diff(diff(c)))}$`, "$f'(a) = 0$일 때 $f''(a) > 0$이면 극소(컵의 바닥), $f''(a) < 0$이면 극대(뚜껑의 꼭대기)예요."],
          explain: `$f''(x) = ${poly(diff(diff(c)))}$이므로 ${josa(`$f''(${x0}) = ${v}$`, "이에요/예요")}. 이 값이 ${v > 0 ? "양수라서 그래프가 아래로 볼록한 컵의 바닥" : "음수라서 그래프가 위로 볼록한 뚜껑의 꼭대기"}이고, $x = ${x0}$에서 ${good}예요.`,
        });
      },
    },
    {
      id: "find-a-inflection",
      title: "변곡점으로 계수 정하기",
      level: 2,
      make: (r) => {
        const L = r.pick([1, 2, -1]);
        const p = r.nonzero(-4, 4);
        const c = r.nonzero(-6, 6);
        const d = r.int(-6, 6);
        const a = -3 * L * p;
        return numeric({
          prompt: `곡선 $y = ${term(L, "x^3")} + ax^2 ${c > 0 ? "+" : "-"} ${term(Math.abs(c), "x")} ${signed(d)}$의 변곡점의 $x$좌표가 $${p}$일 때, 상수 $a$의 값을 구하세요.`,
          answer: a,
          hints: [`$y'' = ${term(6 * L, "x")} + 2a$예요.`, `변곡점에서는 $y'' = 0$이에요. ${josa(`$x = ${p}$`, "을/를")} 넣어요.`],
          explain: `$y' = ${term(3 * L, "x^2")} + 2ax ${signed(c)}$, $y'' = ${term(6 * L, "x")} + 2a$예요. 변곡점에서 $y'' = 0$이므로 $${6 * L * p} + 2a = 0$, 곧 ${josa(`$a = ${a}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "exp-log-inflection",
      title: "eˣ, ln x가 들어간 곡선의 변곡점",
      level: 2,
      make: (r) => {
        if (r.bool(0.65)) {
          const a = r.int(-7, 7);
          need(a !== -2);
          const g = linear([[1, "x"], [a, ""]]);
          const f = a === 0 ? "xe^x" : `(${g})e^x`;
          return numeric({
            prompt: `곡선 $y = ${f}$의 변곡점의 $x$좌표를 구하세요.`,
            answer: -a - 2,
            hints: ["곱의 미분법을 두 번 써서 $y''$을 구해요.", `$y' = (${linear([[1, "x"], [a + 1, ""]])})e^x$`],
            explain: `곱의 미분법으로 $y' = (${linear([[1, "x"], [a + 1, ""]])})e^x$, $y'' = (${linear([[1, "x"], [a + 2, ""]])})e^x$예요. $e^x > 0$이므로 $y''$의 부호는 $x = ${-a - 2}$의 좌우에서 음에서 양으로 바뀌어요. 그래서 변곡점의 $x$좌표는 ${josa(`$${-a - 2}$`, "이에요/예요")}.`,
          });
        }
        const p = r.int(1, 6);
        const a = 2 * p * p;
        return numeric({
          prompt: `곡선 $y = x^2 + ${a}\\ln x$ ($x > 0$)의 변곡점의 $x$좌표를 구하세요.`,
          answer: p,
          hints: [`$y' = 2x + \\frac{${a}}{x}$예요.`, "$\\frac{1}{x} = x^{-1}$을 미분하면 $-\\frac{1}{x^2}$이에요."],
          explain: `$y' = 2x + \\frac{${a}}{x}$, $y'' = 2 - \\frac{${a}}{x^2}$이에요. $y'' = 0$에서 $x^2 = ${p * p}$이고 $x > 0$이므로 ${josa(`$x = ${p}$`, "이에요/예요")}. 이 점의 좌우에서 $y''$의 부호가 음에서 양으로 바뀌니 변곡점이에요.`,
        });
      },
    },
    {
      id: "quartic-two-inflections",
      title: "사차함수의 두 변곡점",
      level: 3,
      make: (r) => {
        const [p, q] = [r.int(-3, 3), r.int(-2, 4)];
        need(p < q);
        const c = [1, -2 * (p + q), 6 * p * q, r.int(-5, 5), r.int(-5, 5)];
        const big = r.bool();
        const d2 = diff(diff(c));
        return numeric({
          prompt: `곡선 $y = ${poly(c)}$의 변곡점은 두 개예요. 두 변곡점의 $x$좌표 가운데 ${big ? "큰" : "작은"} 것을 구하세요.`,
          answer: big ? q : p,
          hints: ["$y''$을 구해서 인수분해해요.", `$y'' = ${poly(d2)}$`],
          explain: `${josa(`$y'' = ${poly(d2)} = 12${xm(p)}${xm(q)}$`, "이에요/예요")}. $y'' = 0$인 $x = ${p}$, $x = ${q}$의 좌우에서 모두 $y''$의 부호가 바뀌니 둘 다 변곡점이에요. ${big ? "큰" : "작은"} 것은 ${josa(`$${big ? q : p}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "count-inflection",
      title: "변곡점의 개수",
      level: 3,
      make: (r) => {
        const kind = r.int(0, 3);
        const tail = [r.int(-5, 5), r.int(-5, 5)];
        let c: number[];
        let ans: number;
        let why: string;
        if (kind === 0) {
          const [p, q] = [r.int(-3, 3), r.int(-2, 4)];
          need(p < q);
          c = [1, -2 * (p + q), 6 * p * q, ...tail];
          ans = 2;
          why = `${josa(`$y'' = ${poly(diff(diff(c)))} = 12${xm(p)}${xm(q)}$`, "이에요/예요")}. ${josa(`$x = ${p}$`, "과/와")} $x = ${q}$의 좌우에서 $y''$의 부호가 바뀌니 변곡점은 2개예요.`;
        } else if (kind === 1) {
          const p = r.nonzero(-3, 3);
          c = [1, -4 * p, 6 * p * p, ...tail];
          ans = 0;
          why = `$y'' = ${poly(diff(diff(c)))} = 12${xm(p)}^2$이에요. $x = ${p}$에서 $y'' = 0$이지만 그 좌우에서 $y''$은 모두 양수라 부호가 바뀌지 않아요. 그래서 변곡점이 없어요.`;
        } else if (kind === 2) {
          const p = r.int(-2, 2);
          const m = r.int(1, 3);
          c = [1, -4 * p, 6 * p * p + 6 * m, ...tail];
          ans = 0;
          why = `${josa(`$y'' = ${poly(diff(diff(c)))} = 12${p === 0 ? "x^2" : `${xm(p)}^2`} + ${12 * m}$`, "으로/로")} 언제나 양수예요. 볼록한 방향이 바뀌지 않으니 변곡점이 없어요.`;
        } else {
          const a = r.pick([1, 2, -1, -2]);
          c = [a, r.nonzero(-6, 6), ...tail];
          ans = 1;
          why = `${josa(`$y'' = ${poly(diff(diff(c)))}$`, "은/는")} 일차식이라 $y'' = 0$인 곳이 한 곳이고, 그 좌우에서 부호가 바뀌어요. 그래서 변곡점은 1개예요.`;
        }
        return pickOne({
          prompt: `곡선 $y = ${poly(c)}$의 변곡점은 몇 개일까요?`,
          choices: COUNTS,
          correct: COUNTS[ans],
          hints: ["$y'' = 0$인 곳을 찾고, 그 좌우에서 $y''$의 부호가 바뀌는지 확인해요.", "$y'' = 0$이어도 부호가 바뀌지 않으면 변곡점이 아니에요."],
          explain: why,
        });
      },
    },
  ],
};
export default set;
