import type { PracticeSet } from "@/content/types";
import { choice, josa, linear, need, num, numeric, paren, pickOne, signed, term } from "@/lib/practice";

/** 일차식 ax + b */
const lin = (a: number, b: number) => linear([[a, "x"], [b, ""]]);
/** ax + b에 x = s를 넣는 계산식 */
const sub = (a: number, b: number, s: number) => (a === 0 ? num(b) : `${num(a)} \\times ${paren(s)} ${signed(b)}`.trim());

const KINDS = ["등식이 아니에요", "방정식이에요", "항등식이에요", "미지수가 없는 등식이에요"];

const set: PracticeSet = {
  conceptId: "m1-equation-and-solution",
  templates: [
    {
      id: "classify",
      title: "등식·방정식·항등식 가려내기",
      level: 1,
      make: (r) => {
        const kind = r.pick([0, 1, 1, 2, 2, 3]);
        const a = r.int(2, 6);
        const b = r.nonzero(-7, 7);
        const c = r.int(1, 5);
        const d = r.nonzero(-9, 9);
        let expr: string;
        let why: string;
        if (kind === 0) {
          if (r.bool()) {
            expr = `${lin(a, b)} ${r.pick([">", "<"])} ${num(d)}`;
            why = "등호(=)가 아니라 부등호를 쓴 식이라 등식이 아니에요.";
          } else {
            expr = lin(a, b);
            why = "등호(=)가 없어서 등식이 아니에요. 그냥 일차식이에요.";
          }
        } else if (kind === 1) {
          need(a !== c && b !== d);
          const s = r.bool(0.3);
          expr = s ? `${lin(a, b)} = ${num(d)}` : `${lin(a, b)} = ${lin(c, d)}`;
          why = `미지수 $x$가 있는 등식이에요. $x$의 값에 따라 참이 되기도 하고 거짓이 되기도 하니 방정식이에요. 양변을 정리해도 좌변과 우변이 같은 식이 되지 않아요.`;
        } else if (kind === 2) {
          const form = r.int(0, 2);
          if (form === 0) {
            expr = `${term(a, "x")} + ${term(c, "x")} = ${term(a + c, "x")}`;
            why = `좌변을 간단히 하면 $${term(a + c, "x")}$로 우변과 똑같아요. 어떤 수를 넣어도 참이니 항등식이에요.`;
          } else if (form === 1) {
            expr = `${a}(x ${signed(b)}) = ${lin(a, a * b)}`;
            why = `좌변의 괄호를 풀면 $${lin(a, a * b)}$로 우변과 똑같아요. 어떤 수를 넣어도 참이니 항등식이에요.`;
          } else {
            need(a > c);
            expr = `${term(a, "x")} - ${term(c, "x")} ${signed(b)} = ${lin(a - c, b)}`;
            why = `좌변을 간단히 하면 $${lin(a - c, b)}$로 우변과 똑같아요. 어떤 수를 넣어도 참이니 항등식이에요.`;
          }
        } else {
          const q = r.int(2, 9);
          expr = r.bool() ? `${a} + ${q} = ${a + q}` : `${a} \\times ${q} = ${a * q}`;
          why = "등호가 있으니 등식이지만 미지수가 없어요. 방정식도 항등식도 미지수가 있는 등식을 두고 하는 말이에요.";
        }
        return pickOne({
          prompt: `식 ${josa(`$${expr}$`, "을/를")} 바르게 설명한 것은 무엇일까요?`,
          choices: KINDS,
          correct: KINDS[kind],
          hints: ["먼저 등호(=)가 있는지, 미지수가 있는지 봐요.", "미지수가 있는 등식이면 양변을 각각 간단히 해서 같은 식인지 견주어요."],
          explain: why,
        });
      },
    },
    {
      id: "find-solution",
      title: "대입해서 해 찾기",
      level: 1,
      make: (r) => {
        const start = r.int(-3, 1);
        const cand = [0, 1, 2, 3].map((i) => start + i);
        const s = r.pick(cand);
        const a = r.int(2, 6);
        const c = r.pick([0, 0, 1, 2, 3]);
        const b = r.nonzero(-8, 8);
        need(a !== c);
        const d = (a - c) * s + b;
        need(d !== 0 && Math.abs(d) <= 15);
        const right = c === 0 ? num(d) : lin(c, d);
        const v = a * s + b;
        return numeric({
          prompt: `$x$가 $${cand.map(num).join(", ")}$ 중 하나일 때, 방정식 $${lin(a, b)} = ${right}$의 해를 구해 보세요.`,
          answer: s,
          hints: ["수를 하나씩 $x$에 넣어 좌변과 우변의 값을 계산해요.", "양변의 값이 같아지는 수가 해예요."],
          explain: `${josa(`$x = ${num(s)}$`, "을/를")} 넣으면 좌변은 $${sub(a, b, s)} = ${num(v)}$, 우변${c === 0 ? "도" : "은"} ${josa(c === 0 ? `$${num(d)}$` : `$${sub(c, d, s)} = ${num(v)}$`, "으로/로")} 같아요. 다른 수에서는 양변의 값이 달라요.`,
        });
      },
    },
    {
      id: "which-equation",
      title: "해가 주어진 방정식 고르기",
      level: 1,
      make: (r) => {
        const s = r.nonzero(-5, 6);
        const mk = (off: number) => {
          const a = r.pick([-4, -3, -2, 2, 3, 4, 5]);
          const b = r.nonzero(-9, 9);
          return { a, b, text: `$${lin(a, b)} = ${num(a * (s + off) + b)}$` };
        };
        const ok = mk(0);
        const bad = [mk(1), mk(-1), mk(r.pick([2, -2])), mk(r.pick([3, -3]))];
        return choice(r, {
          prompt: `다음 방정식 가운데 해가 ${josa(`$x = ${num(s)}$`, "인/인")} 것은 무엇일까요?`,
          correct: ok.text,
          wrong: bad.map((e) => e.text),
          hints: [`방정식마다 ${josa(`$x = ${num(s)}$`, "을/를")} 넣어 봐요.`, "좌변의 값이 우변과 같아지는 방정식을 찾아요."],
          explain: `${josa(`$x = ${num(s)}$`, "을/를")} ${ok.text}의 좌변에 넣으면 ${josa(`$${sub(ok.a, ok.b, s)} = ${num(ok.a * s + ok.b)}$`, "으로/로")} 우변과 같아요. 나머지 방정식은 양변의 값이 달라요.`,
        });
      },
    },
    {
      id: "step-result",
      title: "양변에 같은 일을 하기",
      level: 2,
      make: (r) => {
        const c = r.int(1, 4);
        const a = c + r.int(1, 4);
        const b = r.nonzero(-8, 8);
        const d = r.nonzero(-9, 12);
        need(d - b !== 0 && d + b !== 0 && b !== d);
        const eq = `${lin(a, b)} = ${lin(c, d)}`;
        if (r.bool()) {
          const cx = term(c, "x");
          return choice(r, {
            prompt: `방정식 $${eq}$의 양변에서 ${josa(`$${cx}$`, "을/를")} 빼면 어떤 식이 될까요?`,
            correct: `$${lin(a - c, b)} = ${num(d)}$`,
            wrong: [`$${lin(a - c, b)} = ${lin(c, d)}$`, `$${lin(a, b)} = ${num(d)}$`, `$${lin(a + c, b)} = ${num(d)}$`, `$${lin(a - c, b)} = ${lin(2 * c, d)}$`],
            hints: ["저울의 양쪽 접시에서 똑같이 덜어 내야 균형이 그대로예요.", `좌변과 우변에서 모두 ${josa(`$${cx}$`, "을/를")} 빼요.`],
            explain: `좌변은 $${lin(a, b)} - ${cx} = ${lin(a - c, b)}$, 우변은 $${lin(c, d)} - ${cx} = ${num(d)}$ 꼴이 돼요. 양변에서 같은 것을 빼도 등식은 그대로 성립해요.`,
          });
        }
        const ab = Math.abs(b);
        const act = b > 0 ? `양변에서 ${josa(ab, "을/를")} 빼면` : `양변에 ${josa(ab, "을/를")} 더하면`;
        return choice(r, {
          prompt: `방정식 $${eq}$의 ${act} 어떤 식이 될까요?`,
          correct: `$${term(a, "x")} = ${lin(c, d - b)}$`,
          wrong: [`$${term(a, "x")} = ${lin(c, d)}$`, `$${term(a, "x")} = ${lin(c, d + b)}$`, `$${lin(a, b)} = ${lin(c, d - b)}$`, `$${lin(a, 2 * b)} = ${lin(c, d)}$`],
          hints: ["저울의 양쪽 접시에 똑같은 일을 해야 균형이 그대로예요.", `좌변과 우변 모두${b > 0 ? "에서" : "에"} ${josa(ab, "을/를")} ${b > 0 ? "빼요" : "더해요"}.`],
          explain: `좌변은 $${lin(a, b)} ${signed(-b)} = ${term(a, "x")}$, 우변은 $${lin(c, d)} ${signed(-b)} = ${lin(c, d - b)}$ 꼴이 돼요. 양변에 같은 일을 해야 등식이 그대로 성립해요.`,
        });
      },
    },
    {
      id: "which-property",
      title: "어떤 성질을 쓸까?",
      level: 2,
      make: (r) => {
        const a = r.int(2, 9);
        const b = r.nonzero(-9, 9);
        const div = r.bool(); // x가 a로 나누어져 있는 꼴
        const q = r.nonzero(-6, 9);
        const x = div ? a * q : q;
        const c = q * (div ? 1 : a) + b;
        const ab = Math.abs(b);
        const eq = div ? `\\frac{x}{${a}} ${signed(b)} = ${num(c)}` : `${lin(a, b)} = ${num(c)}`;
        const first = (ok: boolean) => (b > 0 === ok ? `양변에서 ${josa(ab, "을/를")} 빼고` : `양변에 ${josa(ab, "을/를")} 더하고`);
        const second = (ok: boolean) => (div === ok ? `양변에 ${josa(a, "을/를")} 곱해요` : `양변을 ${josa(a, "으로/로")} 나눠요`);
        const opt = (f: boolean, s: boolean) => `${first(f)}, ${second(s)}`;
        const firstIf = b > 0 ? `양변에서 ${josa(ab, "을/를")} 빼면` : `양변에 ${josa(ab, "을/를")} 더하면`;
        const secondIf = div ? `양변에 ${josa(a, "을/를")} 곱하면` : `양변을 ${josa(a, "으로/로")} 나누면`;
        return choice(r, {
          prompt: `방정식 $${eq}$에서 등식의 성질로 $x$만 남기려고 해요. 알맞은 순서는 무엇일까요?`,
          correct: opt(true, true),
          wrong: [opt(false, true), opt(true, false), opt(false, false)],
          hints: ["먼저 좌변의 상수항을 없애요. 더해진 수는 빼고, 빼진 수는 더해요.", div ? "$x$가 나누어져 있으면 같은 수를 곱해요." : "$x$에 곱해진 수로 양변을 나눠요."],
          explain: `${firstIf} $${div ? `\\frac{x}{${a}}` : term(a, "x")} = ${num(c - b)}$, 이어서 ${secondIf} ${josa(`$x = ${num(x)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "solve-fraction",
      title: "등식의 성질로 풀기",
      level: 2,
      make: (r) => {
        const a = r.int(2, 8);
        const b = r.nonzero(-9, 9);
        const q = r.nonzero(-7, 9);
        const c = q + b;
        need(c !== 0);
        const x = a * q;
        return numeric({
          prompt: `등식의 성질을 이용해 방정식 $\\frac{x}{${a}} ${signed(b)} = ${num(c)}$의 해를 구해 보세요.`,
          answer: x,
          hints: [`먼저 양변${b > 0 ? "에서" : "에"} ${josa(Math.abs(b), "을/를")} ${b > 0 ? "빼요" : "더해요"}.`, `그다음 양변에 ${josa(a, "을/를")} 곱해요.`],
          explain: `양변${b > 0 ? "에서" : "에"} ${josa(Math.abs(b), "을/를")} ${b > 0 ? "빼면" : "더하면"} $\\frac{x}{${a}} = ${num(q)}$, 양변에 ${josa(a, "을/를")} 곱하면 ${josa(`$x = ${num(x)}$`, "이에요/예요")}. 확인: ${josa(`$${paren(x)} \\div ${a} ${signed(b)} = ${num(c)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "balance",
      title: "저울로 상자 무게 찾기",
      level: 2,
      make: (r) => {
        const c = r.int(0, 3);
        const a = c + r.int(1, 3);
        const x = r.int(2, 9);
        const b = r.int(1, 8);
        const d = (a - c) * x + b;
        need(d <= 30 && a >= 2);
        const rightSide = c === 0 ? `1 g짜리 추 ${d}개만` : `상자 ${c}개와 추 ${d}개를`;
        return numeric({
          prompt: `양팔 저울의 왼쪽 접시에 무게가 같은 상자 ${a}개와 1 g짜리 추 ${b}개를, 오른쪽 접시에 ${rightSide} 올렸더니 균형을 이뤘어요. 상자 하나의 무게는 몇 g일까요?`,
          answer: x,
          unit: "g",
          hints: [`상자 하나를 $x$ g이라 하면 $${lin(a, b)} = ${lin(c, d)}$ 꼴의 방정식이 돼요.`, "양쪽 접시에서 똑같이 덜어 내며 한쪽에 상자만 남겨요."],
          explain:
            `방정식은 $${lin(a, b)} = ${lin(c, d)}$ 꼴이에요. ` +
            (c === 0 ? "" : `양변에서 ${josa(`$${term(c, "x")}$`, "을/를")} 빼면 $${lin(a - c, b)} = ${d}$, `) +
            `양변에서 ${josa(b, "을/를")} 빼면 ${a - c === 1 ? josa(`$x = ${x}$`, "이에요/예요") : `$${term(a - c, "x")} = ${d - b}$, 양변을 ${josa(a - c, "으로/로")} 나누면 ${josa(`$x = ${x}$`, "이에요/예요")}`}. 상자 하나는 ${x} g이에요.`,
        });
      },
    },
    {
      id: "identity-coefficients",
      title: "항등식이 되려면",
      level: 3,
      make: (r) => {
        const q = r.pick([-5, -4, -3, -2, 2, 3, 4, 5, 6, 7]);
        const k = r.pick([-4, -3, -2, -1, 2, 3, 4]);
        const bv = r.nonzero(-5, 5);
        const p = k * bv;
        need(q + bv !== 0);
        const right = linear([[q, "x"], [k, "b"]]);
        return numeric({
          prompt: `등식 ${josa(`$ax ${signed(p)} = ${right}$`, "이/가")} $x$에 대한 항등식일 때, $a + b$의 값을 구해 보세요. (단, $a$, $b$는 상수)`,
          answer: q + bv,
          hints: ["항등식은 좌변과 우변이 똑같은 식이에요.", "$x$의 계수끼리, 상수항끼리 각각 같아야 해요."],
          explain: `양변이 같은 식이어야 하므로 $x$의 계수에서 $a = ${num(q)}$, 상수항에서 $${num(p)} = ${term(k, "b")}$이니 ${josa(`$b = ${num(bv)}$`, "이에요/예요")}. 그래서 ${josa(`$a + b = ${num(q + bv)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "constant-from-solution",
      title: "해를 넣어 상수 구하기",
      level: 3,
      make: (r) => {
        const s = r.nonzero(-5, 6);
        const a = r.nonzero(-6, 7);
        if (r.bool()) {
          // px + a = qx + d
          const p = r.int(2, 6);
          const q = r.pick([1, 2, 3, 4, 5].filter((v) => v !== p));
          const d = a + (p - q) * s;
          need(d !== 0 && Math.abs(d) <= 20);
          return numeric({
            prompt: `$x$에 대한 방정식 $${term(p, "x")} + a = ${lin(q, d)}$의 해가 ${josa(`$x = ${num(s)}$`, "일/일")} 때, 상수 $a$의 값을 구해 보세요.`,
            answer: a,
            hints: ["해는 방정식을 참으로 만드는 수예요.", `${josa(`$x = ${num(s)}$`, "을/를")} 넣으면 $a$만 남은 등식이 돼요.`],
            explain: `${josa(`$x = ${num(s)}$`, "을/를")} 넣으면 $${num(p * s)} + a = ${num(q * s + d)}$ 꼴이 돼요. 양변에서 ${josa(`$${num(p * s)}$`, "을/를")} 빼면 ${josa(`$a = ${num(a)}$`, "이에요/예요")}.`,
          });
        }
        // ax + b = cx + d
        const b = r.nonzero(-8, 8);
        const c = r.pick([1, 2, 3, 4].filter((v) => v !== a));
        const d = a * s + b - c * s;
        need(d !== 0 && Math.abs(d) <= 20 && Math.abs(a) !== 1 && d !== b);
        const rhs = c * s + d;
        return numeric({
          prompt: `$x$에 대한 방정식 $ax ${signed(b)} = ${lin(c, d)}$의 해가 ${josa(`$x = ${num(s)}$`, "일/일")} 때, 상수 $a$의 값을 구해 보세요.`,
          answer: a,
          hints: ["해는 방정식을 참으로 만드는 수예요.", `${josa(`$x = ${num(s)}$`, "을/를")} 넣으면 $a$에 대한 등식이 돼요.`],
          explain: `${josa(`$x = ${num(s)}$`, "을/를")} 넣으면 $${term(s, "a")} ${signed(b)} = ${num(rhs)}$ 꼴이 돼요. 양변${b > 0 ? "에서" : "에"} ${josa(Math.abs(b), "을/를")} ${b > 0 ? "빼면" : "더하면"} $${term(s, "a")} = ${num(rhs - b)}$이고, 양변을 ${josa(`$${num(s)}$`, "으로/로")} 나누면 ${josa(`$a = ${num(a)}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
