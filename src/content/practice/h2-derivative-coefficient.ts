import type { PracticeSet } from "@/content/types";
import { choice, josa, linear, need, num, numeric, paren, pickOne, poly, round, signed } from "@/lib/practice";

/** 움직인 거리가 s = c·t² (m)인 움직임 */
const MOVES = [
  { c: 5, what: "높은 곳에서 떨어뜨린 공은", verb: "떨어져요" },
  { c: 2, what: "비탈길을 굴러 내려가는 공은", verb: "굴러가요" },
  { c: 3, what: "출발선에서 출발한 자전거는", verb: "달려요" },
  { c: 4, what: "미끄럼틀을 타고 내려오는 썰매는", verb: "내려와요" },
];
/** a + h 꼴(a가 0이면 h) */
const plusH = (a: number, h = "h") => (a === 0 ? h : `${num(a)} + ${h}`);
/** 평균변화율 (f(a+h) − f(a)) / h */
const quotient = (a: number) => `\\frac{f(${plusH(a)}) - f(${num(a)})}{h}`;
/** c|x − a| + d */
const absTex = (c: number, a: number, d: number) => `${c === 1 ? "" : c === -1 ? "-" : num(c)}|${linear([[1, "x"], [-a, ""]])}| ${signed(d)}`.trim();

const set: PracticeSet = {
  conceptId: "h2-derivative-coefficient",
  templates: [
    {
      id: "by-definition",
      title: "정의로 미분계수 구하기",
      level: 1,
      make: (r) => {
        const l = r.pick([1, 1, 2, -1]);
        const p = r.int(-5, 5);
        const q = r.int(-4, 4);
        const a = r.nonzero(-3, 4);
        const K = 2 * l * a + p;
        need(K !== 0 && (p !== 0 || q !== 0));
        const top = linear([[K, "h"], [l, "h^2"]]);
        const rest = linear([[K, ""], [l, "h"]]);
        return numeric({
          prompt: `함수 $f(x) = ${poly([l, p, q])}$에 대하여, 미분계수의 정의를 이용해 $f'(${num(a)})$의 값을 구하세요.`,
          answer: K,
          hints: [`$f'(${num(a)}) = \\lim_{h \\to 0} ${quotient(a)}$`, "분자를 전개해 정리하고 $h$로 약분한 다음, $h$를 0에 다가가게 해요."],
          explain: `분자를 정리하면 $f(${plusH(a)}) - f(${num(a)}) = ${top}$이에요. $h$로 나누면 $${rest}$ 꼴이고, $h \\to 0$일 때 ${josa(`$${num(K)}$`, "으로/로")} 다가가요. 그래서 ${josa(`$f'(${num(a)}) = ${num(K)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "approach-table",
      title: "다가가는 값 읽기",
      level: 1,
      make: (r) => {
        const a = r.int(-2, 5);
        const m = r.nonzero(-9, 12);
        const k = r.pick([1, 2, 3, 5, -1, -2, -3]);
        const v = (h: number) => num(round(m + k * h));
        return numeric({
          prompt: `함수 $f(x)$에 대하여 $${quotient(a)}$의 값을 구했더니 $h = 0.1$일 때 $${v(0.1)}$, $h = 0.01$일 때 $${v(0.01)}$, $h = 0.001$일 때 ${josa(`$${v(0.001)}$`, "이었어요/였어요")}. 이 흐름이 이어진다면 $f'(${num(a)})$의 값은 얼마일까요?`,
          answer: m,
          hints: ["$h$를 줄일수록 값이 어느 수에 다가가나요?", "미분계수는 평균변화율이 다가가는 극한값이에요."],
          explain: `$h$가 0에 다가갈수록 값이 $${v(0.1)}, ${v(0.01)}, ${v(0.001)}$처럼 ${josa(`$${num(m)}$`, "으로/로")} 다가가요. 미분계수는 이 극한값이니 ${josa(`$f'(${num(a)}) = ${num(m)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "sign",
      title: "미분계수의 부호",
      level: 1,
      make: (r) => {
        const up = r.bool(); // 위로 볼록(꼭대기)인가
        const m = r.int(-3, 4);
        const a = m + r.pick([-3, -2, -1, -1, 0, 1, 1, 2, 3]);
        const c = up ? [-1, 2 * m, r.int(-3, 5)] : [1, -2 * m, r.int(-3, 5)];
        const slope = up ? -2 * (a - m) : 2 * (a - m);
        const where = a === m ? (up ? "꼭대기" : "바닥") : a < m ? "왼쪽" : "오른쪽";
        const choices = ["양수", "0", "음수"];
        return pickOne({
          prompt: `함수 $f(x) = ${poly(c)}$의 그래프는 $x = ${num(m)}$에서 가장 ${up ? "높아요" : "낮아요"}. $x = ${num(a)}$에서의 미분계수 ${josa(`$f'(${num(a)})$`, "은/는")} 어떤 수일까요?`,
          choices,
          correct: slope > 0 ? "양수" : slope === 0 ? "0" : "음수",
          hints: ["미분계수는 그 점에서의 접선의 기울기예요.", `${josa(`$x = ${num(a)}$`, "은/는")} 가장 ${up ? "높은" : "낮은"} 점의 어느 쪽인가요? 거기서 그래프는 올라가나요, 내려가나요?`],
          explain:
            a === m
              ? `${josa(`$x = ${num(a)}$`, "은/는")} 그래프의 ${josa(where, "이에요/예요")}. 여기서는 그래프가 오르지도 내리지도 않아 접선이 가로로 누워요. 그래서 미분계수는 0이에요.`
              : `${josa(`$x = ${num(a)}$`, "은/는")} 가장 ${up ? "높은" : "낮은"} 점($x = ${num(m)}$)의 ${where}이에요. 거기서는 그래프가 ${slope > 0 ? "올라가니 접선이 오른쪽 위로" : "내려가니 접선이 오른쪽 아래로"} 기울어요. 그래서 미분계수는 ${slope > 0 ? "양수" : "음수"}예요. (계산하면 ${josa(`$f'(${num(a)}) = ${num(slope)}$`, "이에요/예요")}.)`,
        });
      },
    },
    {
      id: "instant-speed",
      title: "순간 속력",
      level: 2,
      make: (r) => {
        const mv = r.pick(MOVES);
        const t = r.int(1, 6);
        const ans = 2 * mv.c * t;
        return numeric({
          prompt: `${mv.what} $t$초 동안 $s = ${mv.c}t^2$ (m)만큼 ${mv.verb}. 딱 ${t}초가 되는 순간의 속력은 초속 몇 m일까요?`,
          answer: ans,
          unit: "m",
          hints: [`${t}초부터 $${t} + h$초까지의 평균 속력을 $h$의 식으로 나타내요.`, "그 식에서 $h$를 0에 한없이 가깝게 줄여요."],
          explain: `${t}초부터 $${t} + h$초까지의 평균 속력은 $\\frac{${mv.c}(${t} + h)^2 - ${mv.c * t * t}}{h} = ${ans} + ${mv.c}h$ 꼴이에요. $h$가 0에 다가가면 ${josa(ans, "으로/로")} 다가가니, 순간 속력은 초속 ${ans} m예요.`,
        });
      },
    },
    {
      id: "cubic-quotient",
      title: "삼차함수의 평균변화율 정리하기",
      level: 2,
      make: (r) => {
        const a = r.pick([1, 2, 3, -1, -2]);
        const p = r.int(-4, 4);
        const K = 3 * a * a + p;
        const c = [1, 0, p, 0];
        const e = (k0: number, k1: number, k2: number) => `$${linear([[k0, ""], [k1, "h"], [k2, "h^2"]])}$`;
        return choice(r, {
          prompt: `함수 $f(x) = ${poly(c)}$에 대하여 $${quotient(a)}$의 식을 간단히 한 것은? (단, $h \\ne 0$)`,
          correct: e(K, 3 * a, 1),
          wrong: [e(K, 3 * a, 0), e(a * a + p, 3 * a, 1), e(K, a, 1), e(K, 3 * a, 3), e(3 * a * a, 3 * a, 1), e(K, 3 * a * a, 1)],
          hints: [`$(${plusH(a)})^3 = ${num(a ** 3)} ${signed(3 * a * a)}h ${signed(3 * a)}h^2 + h^3$`, "분자를 정리하면 모든 항에 $h$가 있어요. $h$로 약분해요."],
          explain: `분자는 $f(${plusH(a)}) - f(${num(a)}) = ${linear([[K, "h"], [3 * a, "h^2"], [1, "h^3"]])}$이에요. $h$로 나누면 $${linear([[K, ""], [3 * a, "h"], [1, "h^2"]])}$이 돼요. 여기서 $h \\to 0$이면 ${josa(`$f'(${num(a)}) = ${num(K)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "find-coefficient",
      title: "미분계수로 상수 구하기",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-3, 4);
        const p = r.nonzero(-6, 6);
        const q = r.nonzero(-5, 5);
        const m = 2 * a + p;
        need(m !== p);
        return numeric({
          prompt: `함수 $f(x) = x^2 + px ${signed(q)}$에 대하여 $f'(${num(a)}) = ${num(m)}$일 때, 상수 $p$의 값을 구하세요.`,
          answer: p,
          hints: [`$${quotient(a)}$의 식을 정리하면 $${linear([[2 * a, ""], [1, "p"], [1, "h"]])}$ 꼴이에요.`, `$h \\to 0$일 때의 극한값 $${linear([[2 * a, ""], [1, "p"]])}$가 ${josa(`$${num(m)}$`, "과/와")} 같아야 해요.`],
          explain: `$f(${plusH(a)}) - f(${num(a)}) = ${linear([[2 * a, "h"], [1, "ph"], [1, "h^2"]])}$이니 평균변화율은 $${linear([[2 * a, ""], [1, "p"], [1, "h"]])}$이고, $h \\to 0$이면 $f'(${num(a)}) = ${linear([[2 * a, ""], [1, "p"]])}$예요. $${linear([[2 * a, ""], [1, "p"]])} = ${num(m)}$에서 ${josa(`$p = ${num(p)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "one-sided-slope",
      title: "뾰족한 점의 한쪽 기울기",
      level: 2,
      make: (r) => {
        const c = r.pick([1, 2, 3, 4, 5, -1, -2, -3]);
        const a = r.int(-3, 4);
        const d = r.int(-4, 4);
        const right = r.bool();
        const ans = right ? c : -c;
        return numeric({
          prompt: `함수 $f(x) = ${absTex(c, a, d)}$에서 $h$가 ${right ? "양수" : "음수"}이면서 0에 다가갈 때, $${quotient(a)}$의 값이 다가가는 값을 구하세요.`,
          answer: ans,
          hints: [`$f(${plusH(a)}) - f(${num(a)}) = ${c === 1 ? "" : c === -1 ? "-" : num(c)}|h|$예요.`, `$h ${right ? ">" : "<"} 0$이면 $|h| = ${right ? "h" : "-h"}$예요.`],
          explain: `$f(${plusH(a)}) - f(${num(a)}) = ${c === 1 ? "" : c === -1 ? "-" : num(c)}|h|$이고, $h ${right ? ">" : "<"} 0$이면 $|h| = ${right ? "h" : "-h"}$예요. 그래서 평균변화율은 늘 $${num(ans)}$이고, 다가가는 값도 ${josa(`$${num(ans)}$`, "이에요/예요")}. 반대쪽에서 다가가면 ${josa(`$${num(-ans)}$`, "이/가")} 되어 두 값이 다르니, $f(x)$는 $x = ${num(a)}$에서 미분가능하지 않아요.`,
        });
      },
    },
    {
      id: "continuous-differentiable",
      title: "연속성과 미분가능성",
      level: 2,
      make: (r) => {
        const a = r.int(-3, 4);
        const kind = r.pick(["abs", "abs", "smooth", "jump"]);
        const choices = ["연속이고 미분가능해요", "연속이지만 미분가능하지 않아요", "불연속이지만 미분가능해요", "불연속이고 미분가능하지 않아요"];
        const ask = (f: string) => `함수 $f(x) = ${f}$에 대하여, $x = ${num(a)}$에서의 $f(x)$에 대한 설명으로 옳은 것은?`;
        const hints = ["그래프가 끊어졌는지(연속), 뾰족한지(미분가능)를 차례로 봐요.", "미분가능하면 반드시 연속이에요. 그러니 불연속이면 미분가능할 수 없어요."];
        if (kind === "abs") {
          const c = r.pick([1, 2, 3, -1, -2]);
          const d = r.int(-4, 4);
          return pickOne({
            prompt: ask(absTex(c, a, d)),
            choices,
            correct: choices[1],
            hints,
            explain: `그래프는 $x = ${num(a)}$에서 꺾이는 ${c > 0 ? "V" : "Λ"}자 모양으로, 끊어지지 않았으니 연속이에요. 하지만 오른쪽에서 온 기울기는 $${num(c)}$, 왼쪽에서 온 기울기는 ${josa(`$${num(-c)}$`, "으로/로")} 달라서 미분계수가 없어요. 연속이지만 미분가능하지 않아요.`,
          });
        }
        if (kind === "smooth") {
          const c = [r.pick([1, 2, -1]), r.int(-4, 4), r.int(-4, 4)];
          return pickOne({
            prompt: ask(poly(c)),
            choices,
            correct: choices[0],
            hints,
            explain: `다항함수의 그래프는 끊어진 곳도 뾰족한 곳도 없는 매끄러운 곡선이에요. 어느 점에서나 연속이고, 평균변화율의 극한값(미분계수)도 있어요. 실제로 ${josa(`$f'(${num(a)}) = ${num(2 * c[0] * a + c[1])}$`, "이에요/예요")}.`,
          });
        }
        const p = r.int(-4, 4);
        const q = r.int(-4, 4);
        need(p !== q);
        const f = `\\begin{cases} ${linear([[1, "x"], [p, ""]])} & (x < ${num(a)}) \\\\ ${linear([[1, "x"], [q, ""]])} & (x \\ge ${num(a)}) \\end{cases}`;
        return pickOne({
          prompt: ask(f),
          choices,
          correct: choices[3],
          hints,
          explain: `좌극한은 $${num(a + p)}$, 우극한은 ${josa(`$${num(a + q)}$`, "으로/로")} 달라서 그래프가 $x = ${num(a)}$에서 끊어져요. 불연속이에요. 미분가능하면 반드시 연속이어야 하니, 불연속인 곳에서는 미분가능하지 않아요.`,
        });
      },
    },
    {
      id: "scaled-h",
      title: "h 대신 kh",
      level: 3,
      make: (r) => {
        const a = r.int(-2, 4);
        const m = r.nonzero(-6, 8);
        const k = r.pick([2, 3, 4, 5, -1, -2, -3]);
        const kh = k === -1 ? "-h" : `${k}h`;
        const inner = a === 0 ? kh : linear([[a, ""], [k, "h"]]);
        return numeric({
          prompt: `미분가능한 함수 $f(x)$에 대하여 $f'(${num(a)}) = ${num(m)}$일 때, $\\lim_{h \\to 0} \\frac{f(${inner}) - f(${num(a)})}{h}$의 값을 구하세요.`,
          answer: k * m,
          hints: [`분모를 $${kh}$로 맞추면 미분계수의 꼴이 돼요.`, `$\\frac{f(${inner}) - f(${num(a)})}{h} = \\frac{f(${inner}) - f(${num(a)})}{${kh}} \\times ${paren(k)}$`],
          explain: `$${kh} = t$로 놓으면 $h \\to 0$일 때 $t \\to 0$이에요. $\\frac{f(${inner}) - f(${num(a)})}{h} = ${paren(k)} \\times \\frac{f(${plusH(a, "t")}) - f(${num(a)})}{t}$이니 극한값은 ${josa(`$${paren(k)} \\times f'(${num(a)}) = ${paren(k)} \\times ${paren(m)} = ${num(k * m)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "difference-of-squares",
      title: "x → a 꼴의 미분계수",
      level: 3,
      make: (r) => {
        const a = r.nonzero(-4, 4);
        const t = r.nonzero(-4, 5);
        const m = 2 * a * t;
        need(Math.abs(t) !== 1 || r.bool(0.3));
        const bottom = `x^2 - ${a * a}`;
        return numeric({
          prompt: `미분가능한 함수 $f(x)$에 대하여 $f'(${num(a)}) = ${num(m)}$일 때, $\\lim_{x \\to ${num(a)}} \\frac{f(x) - f(${num(a)})}{${bottom}}$의 값을 구하세요.`,
          answer: t,
          hints: [`$f'(${num(a)}) = \\lim_{x \\to ${num(a)}} \\frac{f(x) - f(${num(a)})}{${linear([[1, "x"], [-a, ""]])}}$로도 쓸 수 있어요.`, `분모를 $${bottom} = (${linear([[1, "x"], [-a, ""]])})(${linear([[1, "x"], [a, ""]])})$ 꼴로 인수분해해요.`],
          explain: `$\\frac{f(x) - f(${num(a)})}{${bottom}} = \\frac{f(x) - f(${num(a)})}{${linear([[1, "x"], [-a, ""]])}} \\times \\frac{1}{${linear([[1, "x"], [a, ""]])}}$이에요. $x \\to ${num(a)}$일 때 앞의 분수는 ${josa(`$f'(${num(a)}) = ${num(m)}$`, "으로/로")} 다가가고, 분모에 남은 $${linear([[1, "x"], [a, ""]])}$의 값은 ${josa(`$${num(2 * a)}$`, "으로/로")} 다가가요. 그래서 극한값은 ${josa(`$${num(m)} \\div ${paren(2 * a)} = ${num(t)}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
