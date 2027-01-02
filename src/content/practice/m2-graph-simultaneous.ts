import type { PracticeSet } from "@/content/types";
import { choice, comma, frac, josa, linear, need, num, numeric, paren, pickOne, term } from "@/lib/practice";

const lin = (a: number, b: number) => linear([[a, "x"], [b, ""]]);
const E = (s: string) => josa(s, "이에요/예요");
const pt = (x: number, y: number) => `(${num(x)}, ${num(y)})`;
const ptJ = (x: number, y: number, pair: `${string}/${string}` = "을/를") => josa(`$${pt(x, y)}$`, pair);
/** ax + by = c */
const eqc = (a: number, b: number, c: number) => `${linear([[a, "x"], [b, "y"]])} = ${num(c)}`;
/** 좌표를 넣은 계산: a × p + b × q = c */
const plug = (a: number, b: number, p: number, q: number) => `${paren(a)} \\times ${paren(p)} + ${paren(b)} \\times ${paren(q)} = ${num(a * p + b * q)}`;
const COEF = [1, -1, 2, -2, 3, -3];
const COUNT_CHOICES = ["해가 한 쌍이에요", "해가 없어요", "해가 무수히 많아요", "해가 두 쌍이에요"];

const set: PracticeSet = {
  conceptId: "m2-graph-simultaneous",
  templates: [
    {
      id: "read-solution",
      title: "교점에서 해 읽기",
      level: 1,
      make: (r) => {
        const p = r.nonzero(-7, 7);
        const q = r.nonzero(-7, 7);
        need(Math.abs(p) !== Math.abs(q));
        const sol = (x: number, y: number) => `$x = ${num(x)}$, $y = ${num(y)}$`;
        return choice(r, {
          prompt: `두 일차방정식의 그래프가 점 $${pt(p, q)}$에서 만나요. 이 두 방정식으로 이루어진 연립방정식의 해는 무엇일까요?`,
          correct: sol(p, q),
          wrong: [sol(q, p), "해가 없어요", r.bool() ? sol(p, -q) : sol(-p, q), sol(-p, -q)],
          hints: ["연립방정식의 해는 두 그래프의 교점의 좌표예요.", "좌표는 ($x$좌표, $y$좌표)의 순서로 써요."],
          explain: `연립방정식의 해는 교점의 좌표예요. 교점이 $${pt(p, q)}$이니 $x = ${num(p)}$, ${E(`$y = ${num(q)}$`)}.`,
        });
      },
    },
    {
      id: "intersection-coord",
      title: "두 일차함수의 그래프의 교점",
      level: 1,
      make: (r) => {
        const a = r.nonzero(-4, 4);
        const c = r.nonzero(-4, 4);
        const x0 = r.nonzero(-5, 5);
        const b = r.nonzero(-8, 8);
        const d = b + (a - c) * x0;
        const y0 = a * x0 + b;
        need(a !== c && d !== 0 && Math.abs(d) <= 15 && y0 !== 0 && y0 !== x0);
        const askX = r.bool();
        return numeric({
          prompt: `두 일차함수 ${josa(`$y = ${lin(a, b)}$`, "과/와")} $y = ${lin(c, d)}$의 그래프의 교점의 $${askX ? "x" : "y"}$좌표는 얼마일까요?`,
          answer: askX ? x0 : y0,
          hints: ["교점에서는 두 함수의 $y$의 값이 같아요. 두 식을 같다고 놓아요.", ...(askX ? [] : ["$x$좌표를 구한 뒤 한 식에 넣어 $y$좌표를 구해요."])],
          explain: `$${lin(a, b)} = ${lin(c, d)}$에서 $${term(a - c, "x")} = ${num(d - b)}$, ${E(`$x = ${num(x0)}$`)}. 이때 $y = ${num(y0)}$이니 교점은 ${ptJ(x0, y0, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "both-true-point",
      title: "두 식을 모두 만족하는 점",
      level: 1,
      make: (r) => {
        const [a1, b1, a2, b2] = [r.pick(COEF), r.pick(COEF), r.pick(COEF), r.pick(COEF)];
        const p = r.nonzero(-4, 5);
        const q = r.nonzero(-4, 5);
        need(a1 * b2 - a2 * b1 !== 0 && p !== q);
        const [c1, c2] = [a1 * p + b1 * q, a2 * p + b2 * q];
        const ok1 = (x: number, y: number) => a1 * x + b1 * y === c1;
        const ok2 = (x: number, y: number) => a2 * x + b2 * y === c2;
        const on1: [number, number] = [p + b1, q - a1];
        const on2: [number, number] = [p + b2, q - a2];
        const others = ([[q, p], [p, -q], [-p, q]] as [number, number][]).filter(([x, y]) => !(ok1(x, y) && ok2(x, y)));
        return choice(r, {
          prompt: `두 일차방정식 ① $${eqc(a1, b1, c1)}$, ② $${eqc(a2, b2, c2)}$의 그래프의 교점은 무엇일까요?`,
          correct: `$${pt(p, q)}$`,
          wrong: [on1, on2, ...others].map(([x, y]) => `$${pt(x, y)}$`),
          hints: ["교점은 두 직선 위에 모두 있는 점이에요. 좌표를 넣으면 두 식이 모두 참이 돼요.", "①만 참이 되는 점에 속지 않도록 ②에도 넣어 봐요."],
          explain: `$${pt(p, q)}$의 좌표를 넣으면 ①은 $${plug(a1, b1, p, q)}$, ②는 $${plug(a2, b2, p, q)}$. 두 식이 모두 참이에요. ${josa(`$${pt(on1[0], on1[1])}$`, "은/는")} ①만 참이고, ${josa(`$${pt(on2[0], on2[1])}$`, "은/는")} ②만 참이에요.`,
        });
      },
    },
    {
      id: "count-solutions",
      title: "해의 개수 알아내기",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-3, 3);
        const b = r.nonzero(-3, 3);
        const c = r.nonzero(-5, 5);
        const k = r.pick([2, 3, -1, -2]);
        const kind = r.pick(["none", "none", "many", "one", "one"] as const);
        let e2: [number, number, number];
        let correct: string;
        let why: string;
        const times = `첫째 식의 양변에 ${josa(`$${num(k)}$`, "을/를")} 곱하면 ${E(`$${eqc(k * a, k * b, k * c)}$`)}.`;
        if (kind === "none") {
          const c2 = k * c + r.nonzero(-4, 4);
          need(c2 !== 0);
          e2 = [k * a, k * b, c2];
          correct = COUNT_CHOICES[1];
          why = `${times} 둘째 식과 $x$, $y$의 계수는 같은데 우변의 수가 달라요. 두 직선은 기울기가 같고 $y$절편이 달라 평행하니, 만나는 점이 없어서 해가 없어요.`;
        } else if (kind === "many") {
          e2 = [k * a, k * b, k * c];
          correct = COUNT_CHOICES[2];
          why = `${times} 둘째 식과 똑같은 식이에요. 두 직선이 일치하니 해가 무수히 많아요.`;
        } else {
          const a2 = r.nonzero(-4, 4);
          const b2 = r.nonzero(-4, 4);
          need(a * b2 - a2 * b !== 0);
          e2 = [a2, b2, r.nonzero(-6, 6)];
          correct = COUNT_CHOICES[0];
          why = `두 식을 $y$에 대하여 풀어 기울기를 구하면 각각 $${frac(-a, b)}$, $${frac(-a2, b2)}$. 기울기가 다르니 두 직선은 한 점에서 만나고, 해는 한 쌍이에요.`;
        }
        return pickOne({
          prompt: `연립방정식 $${eqc(a, b, c)}$, $${eqc(...e2)}$의 해는 어떻게 될까요?`,
          choices: COUNT_CHOICES,
          correct,
          hints: ["두 식의 그래프(직선)가 한 점에서 만나는지, 평행한지, 일치하는지 알아봐요.", "두 식을 $y = ax + b$ 꼴로 고쳐 기울기와 $y$절편을 비교하면 돼요."],
          explain: why,
        });
      },
    },
    {
      id: "no-solution-a",
      title: "해가 없을 조건",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-5, 5);
        const b = r.pick([1, 1, -1, 2, -2, 3]);
        const c = r.nonzero(-6, 6);
        const k = r.pick([2, 3, -2, -3]);
        const d = k * c + r.nonzero(-5, 5);
        need(d !== 0);
        const by = `${b > 0 ? "+" : "-"} ${term(Math.abs(b), "y")}`;
        return numeric({
          prompt: `연립방정식 $ax ${by} = ${num(c)}$, $${eqc(k * a, k * b, d)}$의 해가 없을 때, $a$의 값은 얼마일까요?`,
          answer: a,
          hints: ["해가 없으려면 두 직선이 평행해야 해요. 기울기가 같고 $y$절편이 달라야 해요.", `첫째 식의 양변에 ${josa(`$${num(k)}$`, "을/를")} 곱해 $y$의 계수를 둘째 식과 맞춰 봐요.`],
          explain: `첫째 식의 양변에 ${josa(`$${num(k)}$`, "을/를")} 곱하면 ${E(`$${num(k)}ax ${k * b > 0 ? "+" : "-"} ${term(Math.abs(k * b), "y")} = ${num(k * c)}$`)}. 둘째 식과 기울기가 같으려면 $x$의 계수가 같아야 하니 $${num(k)}a = ${num(k * a)}$, ${E(`$a = ${num(a)}$`)}. 이때 우변은 ${josa(`$${num(k * c)}$`, "과/와")} $${num(d)}$, 서로 달라서 두 직선은 평행하고 해가 없어요.`,
        });
      },
    },
    {
      id: "coef-from-intersection",
      title: "교점에서 계수 찾기",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-4, 4);
        const b1 = r.pick([1, -1, 2, -2]);
        const a2 = r.nonzero(-3, 3);
        const b2 = r.pick([1, -1, 2, 3]);
        const p = r.nonzero(-4, 4);
        const q = r.nonzero(-5, 5);
        need(Math.abs(p) !== 1 && a * b2 - a2 * b1 !== 0);
        const c1 = a * p + b1 * q;
        const b = a2 * p + b2 * q;
        need(a + b !== 0 && c1 !== 0);
        return numeric({
          prompt: `두 일차방정식 $ax ${b1 > 0 ? "+" : "-"} ${term(Math.abs(b1), "y")} = ${num(c1)}$, $${linear([[a2, "x"], [b2, "y"]])} = b$의 그래프의 교점이 $${pt(p, q)}$일 때, $a + b$의 값은 얼마일까요?`,
          answer: a + b,
          hints: ["교점은 두 직선 위에 모두 있어요. 교점의 좌표를 두 식에 각각 넣어요."],
          explain: `첫째 식에 $x = ${num(p)}$, ${josa(`$y = ${num(q)}$`, "을/를")} 넣으면 $${linear([[p, "a"], [b1 * q, ""]])} = ${num(c1)}$에서 ${E(`$a = ${num(a)}$`)}. 둘째 식에 넣으면 ${E(`$b = ${plug(a2, b2, p, q)}$`)}. 따라서 ${E(`$a + b = ${num(a + b)}$`)}.`,
        });
      },
    },
    {
      id: "real-life",
      title: "생활 속 교점",
      level: 2,
      make: (r) => {
        const t = r.int(2, 9);
        const kind = r.pick(["rent", "tank", "save"] as const);
        if (kind === "rent") {
          const r1 = r.pick([500, 1000, 1500]);
          const r2 = r1 + r.pick([500, 1000]);
          const f1 = (r2 - r1) * t;
          return numeric({
            prompt: `자전거 대여점 ①은 가입비 ${comma(f1)}원에 1시간마다 ${comma(r1)}원, ②는 가입비 없이 1시간마다 ${comma(r2)}원을 받아요. 두 가게의 요금이 같아지는 것은 몇 시간을 빌릴 때일까요?`,
            answer: t,
            unit: "시간",
            hints: ["$x$시간 빌린 요금을 $y$원이라 하고 가게마다 식을 세워요.", "두 그래프의 교점의 $x$좌표를 구해요."],
            explain: `$x$시간 빌린 요금을 $y$원이라 하면 ①은 $y = ${r1}x + ${f1}$, ②는 ${E(`$y = ${r2}x$`)}. $${r1}x + ${f1} = ${r2}x$에서 $${r2 - r1}x = ${f1}$, ${E(`$x = ${t}$`)}. 두 그래프의 교점은 ${ptJ(t, r2 * t, "이에요/예요")}.`,
          });
        }
        if (kind === "tank") {
          const v1 = r.int(2, 5);
          const v2 = v1 + r.int(2, 4);
          const w2 = r.int(0, 10);
          const w1 = w2 + (v2 - v1) * t;
          return numeric({
            prompt: `물통 ①에는 물이 ${w1} L 들어 있고 1분에 ${v1} L씩 물을 넣어요. 물통 ②에는 ${w2 === 0 ? "물이 없고" : `물이 ${w2} L 들어 있고`} 1분에 ${v2} L씩 물을 넣어요. 두 물통의 물의 양이 같아지는 것은 몇 분 뒤일까요?`,
            answer: t,
            unit: "분",
            hints: ["$x$분 뒤의 물의 양을 $y$ L라 하고 물통마다 식을 세워요.", "두 그래프의 교점의 $x$좌표를 구해요."],
            explain: `$x$분 뒤의 물의 양을 $y$ L라 하면 ①은 $y = ${lin(v1, w1)}$, ②는 ${E(`$y = ${lin(v2, w2)}$`)}. $${lin(v1, w1)} = ${lin(v2, w2)}$에서 $${term(v2 - v1, "x")} = ${w1 - w2}$, ${E(`$x = ${t}$`)}. 이때 두 물통의 물의 양은 모두 ${v2 * t + w2} L예요.`,
          });
        }
        const v1 = r.int(1, 4) * 1000;
        const v2 = v1 + r.int(1, 3) * 1000;
        const s2 = r.int(1, 8) * 1000;
        const s1 = s2 + (v2 - v1) * t;
        return numeric({
          prompt: `지금 형의 저금통에는 ${comma(s1)}원, 동생의 저금통에는 ${comma(s2)}원이 있어요. 형은 매주 ${comma(v1)}원씩, 동생은 매주 ${comma(v2)}원씩 저금해요. 두 사람의 저금액이 같아지는 것은 몇 주 뒤일까요?`,
          answer: t,
          unit: "주",
          hints: ["$x$주 뒤의 저금액을 $y$원이라 하고 사람마다 식을 세워요.", "두 그래프의 교점의 $x$좌표를 구해요."],
          explain: `$x$주 뒤의 저금액을 $y$원이라 하면 형은 $y = ${v1}x + ${s1}$, 동생은 ${E(`$y = ${v2}x + ${s2}$`)}. $${v1}x + ${s1} = ${v2}x + ${s2}$에서 $${v2 - v1}x = ${s1 - s2}$, ${E(`$x = ${t}$`)}. 이때 두 사람의 저금액은 모두 ${comma(v2 * t + s2)}원이에요.`,
        });
      },
    },
    {
      id: "infinitely-many",
      title: "해가 무수히 많을 조건",
      level: 3,
      make: (r) => {
        const A = r.nonzero(-4, 4);
        const B = r.nonzero(-5, 5);
        const C = r.nonzero(-6, 6);
        const k = r.pick([2, 3, -2, -3]);
        const [a, b] = [k * B, C];
        need(a + b !== 0 && Math.abs(B) !== 1);
        return numeric({
          prompt: `연립방정식 $${term(k * A, "x")} + ay = ${num(k * C)}$, $${linear([[A, "x"], [B, "y"]])} = b$의 해가 무수히 많을 때, $a + b$의 값은 얼마일까요?`,
          answer: a + b,
          hints: ["해가 무수히 많으려면 두 직선이 일치해야 해요. 두 식이 같은 식이 되어야 해요.", `둘째 식의 양변에 ${josa(`$${num(k)}$`, "을/를")} 곱해 $x$의 계수를 첫째 식과 맞춰요.`],
          explain: `둘째 식의 양변에 ${josa(`$${num(k)}$`, "을/를")} 곱하면 ${E(`$${linear([[k * A, "x"], [k * B, "y"]])} = ${num(k)}b$`)}. 이것이 첫째 식과 같은 식이어야 하니 $a = ${num(a)}$, $${num(k)}b = ${num(k * C)}$에서 ${E(`$b = ${num(b)}$`)}. 따라서 ${E(`$a + b = ${num(a + b)}$`)}.`,
        });
      },
    },
    {
      id: "three-lines",
      title: "세 직선이 한 점에서 만날 때",
      level: 3,
      make: (r) => {
        const [a1, b1, a2, b2] = [r.pick(COEF), r.pick([1, -1]), r.pick(COEF), r.pick([1, -1, 2])];
        const p = r.nonzero(-4, 4);
        const q = r.nonzero(-5, 5);
        const a = r.nonzero(-4, 4);
        const b3 = r.pick([1, -1, 2, -2]);
        need(a1 * b2 - a2 * b1 !== 0 && Math.abs(p) !== 1);
        const [c1, c2, c3] = [a1 * p + b1 * q, a2 * p + b2 * q, a * p + b3 * q];
        need(c3 !== 0 && a * b1 - a1 * b3 !== 0 && a * b2 - a2 * b3 !== 0);
        return numeric({
          prompt: `세 일차방정식 $${eqc(a1, b1, c1)}$, $${eqc(a2, b2, c2)}$, $ax ${b3 > 0 ? "+" : "-"} ${term(Math.abs(b3), "y")} = ${num(c3)}$의 그래프가 한 점에서 만날 때, $a$의 값은 얼마일까요?`,
          answer: a,
          hints: ["앞의 두 방정식을 연립하여 풀면 두 직선의 교점이 나와요.", "셋째 직선도 그 교점을 지나야 해요."],
          explain: `앞의 두 방정식을 연립하여 풀면 $x = ${num(p)}$, ${E(`$y = ${num(q)}$`)}. (넣어 보면 $${plug(a1, b1, p, q)}$, $${plug(a2, b2, p, q)}$. 두 식 모두 참이에요.) 셋째 직선도 점 ${ptJ(p, q)} 지나야 하니 $${linear([[p, "a"], [b3 * q, ""]])} = ${num(c3)}$에서 ${E(`$a = ${num(a)}$`)}.`,
        });
      },
    },
  ],
};
export default set;
