import type { PracticeSet } from "@/content/types";
import { choice, frac, josa, linear, need, num, numeric, paren, reduce, signed, term } from "@/lib/practice";

const lin = (a: number, b: number) => linear([[a, "x"], [b, ""]]);
const E = (s: string) => josa(s, "이에요/예요");
const pt = (x: number, y: number) => `(${num(x)}, ${num(y)})`;
const ptJ = (x: number, y: number) => josa(`$${pt(x, y)}$`, "을/를");
/** 기울기가 분수 n/d인 일차식 (n/d)x + b */
function fracLin(n: number, d: number, b: number): string {
  const [p, q] = reduce(n, d);
  if (q === 1) return lin(p, b);
  return `${p < 0 ? "-" : ""}\\frac{${Math.abs(p)}}{${q}}x${b === 0 ? "" : ` ${signed(b)}`}`;
}
const slopeTex = (x1: number, y1: number, x2: number, y2: number) => `\\frac{${num(y2)} - ${paren(y1)}}{${num(x2)} - ${paren(x1)}}`;

const set: PracticeSet = {
  conceptId: "m2-linear-function-expression",
  templates: [
    {
      id: "slope-intercept",
      title: "기울기와 y절편으로 식 쓰기",
      level: 1,
      make: (r) => {
        const a = r.nonzero(-7, 7);
        const b = r.nonzero(-9, 9);
        need(Math.abs(a) !== Math.abs(b));
        return choice(r, {
          prompt: `기울기가 $${num(a)}$이고 $y$절편이 $${num(b)}$인 직선을 그래프로 하는 일차함수의 식은 무엇일까요?`,
          correct: `$y = ${lin(a, b)}$`,
          wrong: [`$y = ${lin(b, a)}$`, `$y = ${lin(a, -b)}$`, `$y = ${lin(-a, b)}$`, `$y = ${lin(-a, -b)}$`],
          hints: ["$y = ax + b$에서 $a$가 기울기, $b$가 $y$절편이에요."],
          explain: `$a = ${num(a)}$, ${josa(`$b = ${num(b)}$`, "을/를")} 넣으면 ${E(`$y = ${lin(a, b)}$`)}.`,
        });
      },
    },
    {
      id: "slope-point-b",
      title: "기울기와 한 점으로 y절편 구하기",
      level: 1,
      make: (r) => {
        const a = r.nonzero(-5, 5);
        const p = r.nonzero(-5, 5);
        const b = r.nonzero(-9, 9);
        const q = a * p + b;
        need(Math.abs(a) !== 1 && q !== 0);
        return numeric({
          prompt: `기울기가 $${num(a)}$이고 점 ${ptJ(p, q)} 지나는 직선의 $y$절편은 얼마일까요?`,
          answer: b,
          hints: [`기울기가 $${num(a)}$이니 식은 $y = ${term(a, "x")} + b$ 꼴이에요.`, "지나는 점의 좌표를 식에 넣어 $b$를 구해요."],
          explain: `$y = ${term(a, "x")} + b$에 $x = ${num(p)}$, ${josa(`$y = ${num(q)}$`, "을/를")} 넣으면 $${num(q)} = ${paren(a)} \\times ${paren(p)} + b$에서 ${E(`$b = ${num(q)} - ${paren(a * p)} = ${num(b)}$`)}. 식은 ${E(`$y = ${lin(a, b)}$`)}.`,
        });
      },
    },
    {
      id: "life-setup",
      title: "생활 속 관계를 식으로",
      level: 1,
      make: (r) => {
        const kind = r.pick(["water", "candle", "tank", "save"] as const);
        let text: string;
        let s: number;
        let c: number;
        let why: string;
        if (kind === "water") {
          c = r.int(10, 25);
          s = r.int(3, 8);
          text = `온도가 ${c} ℃인 물을 데우면 온도가 1분에 ${s} ℃씩 일정하게 올라가요. 데우기 시작한 지 $x$분 뒤의 온도를 $y$ ℃라 할 때`;
          why = `처음 온도 ${c} ℃가 $y$절편이고, 1분에 ${s} ℃씩 올라가니 기울기는 ${josa(s, "이에요/예요")}.`;
        } else if (kind === "candle") {
          c = r.int(15, 30);
          s = -r.int(2, 4);
          text = `길이가 ${c} cm인 양초에 불을 붙이면 1분에 ${-s} cm씩 일정하게 짧아져요. 불을 붙인 지 $x$분 뒤의 양초의 길이를 $y$ cm라 할 때`;
          why = `처음 길이 ${c} cm가 $y$절편이고, 1분에 ${-s} cm씩 짧아지니 기울기는 ${E(`$${s}$`)}.`;
        } else if (kind === "tank") {
          c = r.int(8, 30);
          s = r.int(2, 6);
          text = `물이 ${c} L 들어 있는 물통에 1분에 ${s} L씩 일정하게 물을 더 넣어요. 물을 넣기 시작한 지 $x$분 뒤 물통에 들어 있는 물의 양을 $y$ L라 할 때`;
          why = `처음 물의 양 ${c} L가 $y$절편이고, 1분에 ${s} L씩 늘어나니 기울기는 ${josa(s, "이에요/예요")}.`;
        } else {
          c = r.int(12, 40);
          s = -r.int(2, 5);
          text = `연료가 ${c} L 들어 있는 자동차가 1시간에 ${-s} L씩 일정하게 연료를 써요. 달리기 시작한 지 $x$시간 뒤 남은 연료의 양을 $y$ L라 할 때`;
          why = `처음 연료의 양 ${c} L가 $y$절편이고, 1시간에 ${-s} L씩 줄어드니 기울기는 ${E(`$${s}$`)}.`;
        }
        need(c !== Math.abs(s));
        return choice(r, {
          prompt: `${text}, $y$를 $x$에 대한 식으로 나타내면 무엇일까요?`,
          correct: `$y = ${lin(s, c)}$`,
          wrong: [`$y = ${lin(-s, c)}$`, `$y = ${lin(c, s)}$`, `$y = ${term(c + s, "x")}$`, `$y = ${lin(s, -c)}$`],
          hints: ["$x = 0$일 때의 $y$의 값이 $y$절편이에요.", "$x$가 1 늘 때 $y$가 변하는 양이 기울기예요. 줄어들면 음수예요."],
          explain: `${why} 그래서 ${E(`$y = ${lin(s, c)}$`)}.`,
        });
      },
    },
    {
      id: "increase-point",
      title: "증가량과 한 점으로 y절편 구하기",
      level: 2,
      make: (r) => {
        const m = r.nonzero(-4, 4);
        const d = r.int(2, 5);
        const p = r.nonzero(-5, 5);
        const b = r.nonzero(-9, 9);
        const q = m * p + b;
        need(q !== 0);
        const e = m * d;
        return numeric({
          prompt: `$x$의 값이 ${d}만큼 증가할 때 $y$의 값이 ${Math.abs(e)}만큼 ${e > 0 ? "증가" : "감소"}하고, 점 ${ptJ(p, q)} 지나는 직선이 있어요. 이 직선을 그래프로 하는 일차함수의 식에서 $y$절편은 얼마일까요?`,
          answer: b,
          hints: ["기울기는 ($y$의 값의 증가량) ÷ ($x$의 값의 증가량)이에요. 감소하면 증가량이 음수예요.", "기울기를 구한 뒤 지나는 점의 좌표를 넣어요."],
          explain: `기울기는 ${E(`$\\frac{${num(e)}}{${d}} = ${num(m)}$`)}. $y = ${term(m, "x")} + b$에 점 $${pt(p, q)}$의 좌표를 넣으면 $${num(q)} = ${num(m * p)} + b$, ${E(`$b = ${num(b)}$`)}.`,
        });
      },
    },
    {
      id: "two-points-expr",
      title: "두 점을 지나는 직선의 식",
      level: 2,
      make: (r) => {
        const m = r.nonzero(-4, 4);
        const b = r.nonzero(-8, 8);
        const x1 = r.nonzero(-5, 4);
        const dx = r.int(2, 5);
        const x2 = x1 + dx;
        const [y1, y2] = [m * x1 + b, m * x2 + b];
        need(x2 !== 0 && Math.abs(m) !== Math.abs(b) && y1 !== b && y1 !== 0 && Math.abs(y2) <= 20 && Math.abs(y1) <= 20);
        return choice(r, {
          prompt: `두 점 $${pt(x1, y1)}$, ${ptJ(x2, y2)} 지나는 직선을 그래프로 하는 일차함수의 식은 무엇일까요?`,
          correct: `$y = ${lin(m, b)}$`,
          wrong: [`$y = ${lin(-m, b)}$`, `$y = ${lin(m, y1)}$`, `$y = ${lin(m, -b)}$`, `$y = ${lin(b, m)}$`],
          hints: ["먼저 두 점으로 기울기를 구해요.", "그다음 한 점의 좌표를 넣어 $y$절편을 구해요."],
          explain: `기울기는 ${E(`$${slopeTex(x1, y1, x2, y2)} = \\frac{${num(y2 - y1)}}{${dx}} = ${num(m)}$`)}. $y = ${term(m, "x")} + b$에 점 $${pt(x1, y1)}$의 좌표를 넣으면 $${num(y1)} = ${num(m * x1)} + b$, ${E(`$b = ${num(b)}$`)}. 식은 ${E(`$y = ${lin(m, b)}$`)}.`,
        });
      },
    },
    {
      id: "intercepts-expr",
      title: "두 절편으로 식 쓰기",
      level: 2,
      make: (r) => {
        const m = r.int(2, 8) * r.pick([1, -1]);
        const n = r.int(2, 9) * r.pick([1, -1]);
        need(Math.abs(m) !== Math.abs(n));
        return choice(r, {
          prompt: `$x$절편이 $${num(m)}$이고 $y$절편이 $${num(n)}$인 직선을 그래프로 하는 일차함수의 식은 무엇일까요?`,
          correct: `$y = ${fracLin(-n, m, n)}$`,
          wrong: [`$y = ${fracLin(n, m, n)}$`, `$y = ${fracLin(-m, n, n)}$`, `$y = ${fracLin(-n, m, m)}$`, `$y = ${fracLin(m, n, n)}$`],
          hints: [`두 점 $${pt(m, 0)}$, ${ptJ(0, n)} 지나는 직선이에요.`, "두 점으로 기울기를 구해요. $y$절편은 이미 알고 있어요."],
          explain: `두 점 $${pt(m, 0)}$, ${ptJ(0, n)} 지나니 기울기를 구하면 $\\frac{${num(n)} - 0}{0 - ${paren(m)}} = ${frac(-n, m)}$. $y$절편은 ${E(`$${num(n)}$`)}. 그래서 식은 ${E(`$y = ${fracLin(-n, m, n)}$`)}.`,
        });
      },
    },
    {
      id: "life-reach",
      title: "식으로 앞날 예측하기",
      level: 2,
      make: (r) => {
        const kind = r.pick(["water", "candle", "tank"] as const);
        if (kind === "water") {
          const c = r.int(10, 25);
          const s = r.int(3, 8);
          const t = r.int(4, 12);
          const goal = c + s * t;
          need(goal <= 100);
          return numeric({
            prompt: `온도가 ${c} ℃인 물을 데우면 온도가 1분에 ${s} ℃씩 일정하게 올라가요. 데우기 시작한 지 $x$분 뒤의 온도를 $y$ ℃라 할 때, 물의 온도가 ${goal} ℃가 되는 것은 몇 분 뒤일까요?`,
            answer: t,
            unit: "분",
            hints: ["$y$를 $x$에 대한 식으로 먼저 써요.", `그 식에 ${josa(`$y = ${goal}$`, "을/를")} 넣어 $x$를 구해요.`],
            explain: `${E(`$y = ${lin(s, c)}$`)}. $${goal} = ${lin(s, c)}$에서 $${s}x = ${goal - c}$, ${E(`$x = ${t}$`)}. ${t}분 뒤예요.`,
          });
        }
        if (kind === "candle") {
          const s = r.int(2, 4);
          const t = r.int(3, 9);
          const rest = r.pick([0, 0, 2, 4, 6]);
          const c = rest + s * t;
          need(c >= 14 && c <= 36);
          return numeric({
            prompt: `길이가 ${c} cm인 양초에 불을 붙이면 1분에 ${s} cm씩 일정하게 짧아져요. 불을 붙인 지 $x$분 뒤의 양초의 길이를 $y$ cm라 할 때, ${rest === 0 ? "양초가 모두 타는 것은" : `양초의 길이가 ${rest} cm가 되는 것은`} 불을 붙인 지 몇 분 뒤일까요?`,
            answer: t,
            unit: "분",
            hints: ["$y$를 $x$에 대한 식으로 먼저 써요. 짧아지니 기울기는 음수예요.", `그 식에 ${josa(`$y = ${rest}$`, "을/를")} 넣어 $x$를 구해요.`],
            explain: `${E(`$y = ${lin(-s, c)}$`)}. $${rest} = ${lin(-s, c)}$에서 $${s}x = ${c - rest}$, ${E(`$x = ${t}$`)}. ${t}분 뒤예요.`,
          });
        }
        const s = r.int(2, 6);
        const t = r.int(4, 12);
        const c = r.int(5, 20);
        const goal = c + s * t;
        return numeric({
          prompt: `물이 ${c} L 들어 있는 물통에 1분에 ${s} L씩 일정하게 물을 더 넣어요. 물을 넣기 시작한 지 $x$분 뒤의 물의 양을 $y$ L라 할 때, 물의 양이 ${goal} L가 되는 것은 몇 분 뒤일까요?`,
          answer: t,
          unit: "분",
          hints: ["$y$를 $x$에 대한 식으로 먼저 써요.", `그 식에 ${josa(`$y = ${goal}$`, "을/를")} 넣어 $x$를 구해요.`],
          explain: `${E(`$y = ${lin(s, c)}$`)}. $${goal} = ${lin(s, c)}$에서 $${s}x = ${goal - c}$, ${E(`$x = ${t}$`)}. ${t}분 뒤예요.`,
        });
      },
    },
    {
      id: "two-measure-life",
      title: "두 번 재어 식 세우기",
      level: 3,
      make: (r) => {
        if (r.bool()) {
          // 양초: 두 번 잰 길이 → 처음 길이 또는 다 타는 시간
          const s = r.int(1, 3);
          const total = r.int(6, 15);
          const c = s * total;
          const t1 = r.int(2, 5);
          const t2 = t1 + r.int(2, 5);
          need(c >= 15 && c <= 36 && t2 < total);
          const [l1, l2] = [c - s * t1, c - s * t2];
          const askStart = r.bool();
          return numeric({
            prompt: `일정한 빠르기로 타는 양초가 있어요. 불을 붙이고 ${t1}분 뒤에 재니 ${l1} cm, ${t2}분 뒤에 재니 ${l2} cm였어요. ${askStart ? "이 양초의 처음 길이는 몇 cm일까요?" : "이 양초가 모두 타는 것은 불을 붙이고 몇 분 뒤일까요?"}`,
            answer: askStart ? c : total,
            unit: askStart ? "cm" : "분",
            hints: [`$x$분 뒤의 길이를 $y$ cm라 하면 그래프는 두 점 $${pt(t1, l1)}$, ${ptJ(t2, l2)} 지나요.`, askStart ? "기울기를 구한 뒤 $y$절편을 구해요. 처음 길이는 $x = 0$일 때의 $y$의 값이에요." : "식을 구한 뒤 $y = 0$을 넣어요."],
            explain: `$x$분 뒤의 길이를 $y$ cm라 하면 기울기는 ${E(`$\\frac{${l2} - ${l1}}{${t2} - ${t1}} = ${num(-s)}$`)}. $y = ${term(-s, "x")} + b$에 점 $${pt(t1, l1)}$의 좌표를 넣으면 ${josa(`$b = ${c}$`, "이/가")} 나오므로 ${E(`$y = ${lin(-s, c)}$`)}. ${askStart ? `처음 길이는 $y$절편인 ${c} cm예요.` : `$y = 0$을 넣으면 ${josa(`$x = ${total}$`, "이/가")} 나오므로 ${total}분 뒤에 모두 타요.`}`,
          });
        }
        // 용수철: 추의 무게와 길이 → 어떤 길이가 되는 무게
        const k = r.pick([2, 5, 10]);
        const c = r.int(10, 25);
        const w1 = r.int(1, 4) * 10;
        const w2 = w1 + r.int(1, 4) * 10;
        const wg = w2 + r.int(1, 6) * 10;
        const len = (w: number) => c + w / k;
        const askStart = r.bool(0.35);
        return numeric({
          prompt: `용수철에 추를 달면 용수철의 길이가 추의 무게에 따라 일정하게 늘어나요. ${w1} g짜리 추를 달았을 때 길이가 ${len(w1)} cm, ${w2} g짜리 추를 달았을 때 ${len(w2)} cm였어요. ${askStart ? "추를 달지 않았을 때 용수철의 길이는 몇 cm일까요?" : `용수철의 길이가 ${len(wg)} cm가 되는 것은 몇 g짜리 추를 달았을 때일까요?`}`,
          answer: askStart ? c : wg,
          unit: askStart ? "cm" : "g",
          hints: [`추의 무게를 $x$ g, 용수철의 길이를 $y$ cm라 하면 그래프는 두 점 $${pt(w1, len(w1))}$, ${ptJ(w2, len(w2))} 지나요.`, askStart ? "기울기를 구한 뒤 $y$절편을 구해요." : `식을 구한 뒤 ${josa(`$y = ${len(wg)}$`, "을/를")} 넣어요.`],
          explain: `추의 무게를 $x$ g, 길이를 $y$ cm라 하면 기울기는 $\\frac{${len(w2)} - ${len(w1)}}{${w2} - ${w1}} = \\frac{1}{${k}}$이에요. $y = \\frac{1}{${k}}x + b$에 점 $${pt(w1, len(w1))}$의 좌표를 넣으면 $${len(w1)} = ${w1 / k} + b$, ${E(`$b = ${c}$`)}. ${askStart ? `추를 달지 않았을 때($x = 0$)의 길이는 ${c} cm예요.` : `$y = \\frac{1}{${k}}x + ${c}$에 ${josa(`$y = ${len(wg)}$`, "을/를")} 넣으면 $\\frac{1}{${k}}x = ${len(wg) - c}$, ${E(`$x = ${wg}$`)}.`}`,
        });
      },
    },
    {
      id: "x-intercept-from-points",
      title: "두 점을 지나는 직선의 x절편",
      level: 3,
      make: (r) => {
        const m = r.nonzero(-4, 4);
        const x0 = r.nonzero(-6, 6);
        const d1 = r.nonzero(-5, 5);
        const d2 = r.nonzero(-5, 5);
        const [x1, x2] = [x0 + d1, x0 + d2];
        need(d1 < d2 && x1 !== 0 && x2 !== 0 && Math.abs(d2 - d1) > 1);
        const [y1, y2] = [m * d1, m * d2];
        const b = -m * x0;
        return numeric({
          prompt: `두 점 $${pt(x1, y1)}$, ${ptJ(x2, y2)} 지나는 직선을 그래프로 하는 일차함수의 그래프의 $x$절편은 얼마일까요?`,
          answer: x0,
          hints: ["먼저 두 점으로 기울기를 구하고, 한 점을 넣어 식을 완성해요.", "완성한 식에 $y = 0$을 넣어요."],
          explain: `기울기는 ${E(`$${slopeTex(x1, y1, x2, y2)} = \\frac{${num(y2 - y1)}}{${num(x2 - x1)}} = ${num(m)}$`)}. $y = ${term(m, "x")} + b$에 점 $${pt(x1, y1)}$의 좌표를 넣으면 $${num(y1)} = ${num(m * x1)} + b$, ${E(`$b = ${num(b)}$`)}. $y = ${lin(m, b)}$에 $y = 0$을 넣으면 ${josa(`$x = ${num(x0)}$`, "이/가")} 나오므로 $x$절편은 ${E(`$${num(x0)}$`)}.`,
        });
      },
    },
  ],
};
export default set;
