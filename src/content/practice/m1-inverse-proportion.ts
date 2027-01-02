import type { PracticeSet } from "@/content/types";
import { choice, divisors, frac, josa, need, num, numeric, paren, pickOne, term } from "@/lib/practice";

/** 순서쌍 (x, y) */
const pt = (x: number, y: number) => `(${num(x)}, ${num(y)})`;
/** 반비례 식 y = a/x */
const inv = (a: number) => `y = ${a < 0 ? "-" : ""}\\frac{${Math.abs(a)}}{x}`;
const NAMES = ["하린", "준우", "서아", "도윤", "지유", "민재", "나은", "시후"];
const RELATIONS = ["$y$는 $x$에 정비례해요", "$y$는 $x$에 반비례해요", "정비례도 반비례도 아니에요"];

const set: PracticeSet = {
  conceptId: "m1-inverse-proportion",
  templates: [
    {
      id: "scale-down",
      title: "몇 배가 되면 몇 분의 1배",
      level: 1,
      make: (r) => {
        const k = r.int(2, 4);
        const m = r.int(2, 9);
        const kind = r.int(0, 2);
        const why = `$${k * m} \\times \\frac{1}{${k}} = ${m}$`;
        if (kind === 0) {
          const x = r.int(2, 6);
          return numeric({
            prompt: `넓이가 일정한 직사각형이 있어요. 가로가 ${x} cm일 때 세로는 ${k * m} cm예요. 넓이는 그대로 두고 가로를 ${k}배인 ${x * k} cm로 늘이면 세로는 몇 cm일까요?`,
            answer: m,
            unit: "cm",
            hints: [`넓이가 일정하면 가로가 ${k}배가 될 때 세로는 $\\frac{1}{${k}}$배가 돼요.`],
            explain: `가로가 ${k}배가 되면 세로는 $\\frac{1}{${k}}$배가 돼요. ${why}이니 ${m} cm예요. 넓이는 ${josa(`$${x} \\times ${k * m} = ${x * k} \\times ${m} = ${x * k * m}$`, "으로/로")} 그대로예요.`,
          });
        }
        if (kind === 1) {
          const v = r.pick([10, 15, 20]);
          need(v * k <= 80 && k * m <= 12);
          return numeric({
            prompt: `${r.pick(NAMES)}네 집에서 할머니 댁까지 시속 ${v} km로 가면 ${k * m}시간이 걸려요. 같은 길을 속력이 ${k}배인 시속 ${v * k} km로 가면 몇 시간이 걸릴까요?`,
            answer: m,
            unit: "시간",
            hints: [`거리가 같으면 속력이 ${k}배가 될 때 걸리는 시간은 $\\frac{1}{${k}}$배가 돼요.`],
            explain: `속력이 ${k}배가 되면 걸리는 시간은 $\\frac{1}{${k}}$배가 돼요. ${why}이니 ${m}시간이 걸려요.`,
          });
        }
        const x = r.int(2, 4);
        return numeric({
          prompt: `일하는 빠르기가 모두 같은 사람 ${x}명이 하면 ${k * m}일이 걸리는 일이 있어요. 사람 수를 ${k}배인 ${x * k}명으로 늘리면 며칠이 걸릴까요?`,
          answer: m,
          unit: "일",
          hints: [`일의 양이 같으면 사람 수가 ${k}배가 될 때 걸리는 날수는 $\\frac{1}{${k}}$배가 돼요.`],
          explain: `사람 수가 ${k}배가 되면 걸리는 날수는 $\\frac{1}{${k}}$배가 돼요. ${why}이니 ${m}일이 걸려요.`,
        });
      },
    },
    {
      id: "equation-from-pair",
      title: "반비례 관계의 식 찾기",
      level: 1,
      make: (r) => {
        const p = r.int(2, 6);
        const q = r.pick([-9, -8, -7, -6, -5, -4, -3, 3, 4, 5, 6, 7, 8, 9].filter((v) => Math.abs(v) !== p));
        const a = p * q;
        return choice(r, {
          prompt: `$y$가 $x$에 반비례하고, $x = ${p}$일 때 ${josa(`$y = ${num(q)}$`, "이에요/예요")}. $x$와 $y$ 사이의 관계를 나타낸 식은 무엇일까요?`,
          correct: `$${inv(a)}$`,
          wrong: [`$y = ${frac(q, p)}x$`, `$y = ${term(a, "x")}$`, `$${inv(q)}$`, `$y = ${a < 0 ? "-" : ""}\\frac{x}{${Math.abs(a)}}$`],
          hints: ["반비례 관계는 $y = \\frac{a}{x}$ 꼴로 나타나요.", `$a$는 $x$와 $y$의 곱이에요. $${p} \\times ${paren(q)}$의 값을 구해요.`],
          explain: `반비례 관계에서는 곱 $xy$가 늘 $a$로 일정해요. $a = ${p} \\times ${paren(q)} = ${num(a)}$이니 ${josa(`$${inv(a)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "find-y",
      title: "y의 값 구하기",
      level: 1,
      make: (r) => {
        const base = r.pick([12, 18, 20, 24, 30, 36, 40, 48, 60]);
        const s = r.bool(0.3) ? -1 : 1;
        const a = s * base;
        const ds = divisors(base).filter((d) => d >= 2 && d <= 12);
        const [p, x] = r.sample(ds, 2);
        const x2 = r.bool(0.25) ? -x : x;
        return numeric({
          prompt: `$y$가 $x$에 반비례하고, $x = ${p}$일 때 ${josa(`$y = ${num(a / p)}$`, "이에요/예요")}. $x = ${num(x2)}$일 때 $y$의 값은 얼마일까요?`,
          answer: a / x2,
          hints: ["반비례 관계에서는 $x$와 $y$의 곱이 늘 같아요. 먼저 그 곱 $a$를 구해요.", "$y = \\frac{a}{x}$에 $x$의 값을 넣어요."],
          explain: `$a = xy = ${p} \\times ${paren(a / p)} = ${num(a)}$이니 ${josa(`$${inv(a)}$`, "이에요/예요")}. $x = ${num(x2)}$일 때 ${josa(`$y = ${paren(a)} \\div ${paren(x2)} = ${num(a / x2)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "table-relation",
      title: "표에서 관계 알아내기",
      level: 2,
      make: (r) => {
        const kind = r.pick([0, 1, 1, 2, 2]); // 0 정비례, 1 반비례, 2 둘 다 아님
        let xs: number[];
        let ys: number[];
        let why: string;
        if (kind === 1) {
          const a = r.pick([12, 18, 20, 24, 30, 36, 40, 48, 60]);
          xs = r.sample(divisors(a).filter((d) => d <= 12), 4).sort((u, v) => u - v);
          ys = xs.map((x) => a / x);
          why = `$x$와 $y$의 곱이 ${xs.map((x, i) => `$${x} \\times ${ys[i]}$`).join(", ")} 모두 ${josa(a, "으로/로")} 일정해요. 곱 $xy$가 일정하니 $y$는 $x$에 반비례해요.`;
        } else if (kind === 0) {
          const k = r.int(2, 6);
          xs = r.sample([1, 2, 3, 4, 5, 6, 8], 4).sort((u, v) => u - v);
          ys = xs.map((x) => k * x);
          why = `$y \\div x$의 값이 모두 ${josa(k, "으로/로")} 일정해요. $\\frac{y}{x}$가 일정하니 $y$는 $x$에 정비례해요. 곱 $xy$는 $${xs[0] * ys[0]}$, $${xs[1] * ys[1]}$, …로 일정하지 않아요.`;
        } else if (r.bool()) {
          xs = r.sample([1, 2, 3, 4, 5, 6, 8], 4).sort((u, v) => u - v);
          const total = xs[3] + r.int(2, 8);
          ys = xs.map((x) => total - x);
          why = `$x$가 커지면 $y$가 작아지지만, 곱 $xy$는 $${xs[0] * ys[0]}$, $${xs[1] * ys[1]}$, …로 일정하지 않아요. 합 $x + y$가 ${josa(total, "으로/로")} 일정한 관계라서 정비례도 반비례도 아니에요.`;
        } else {
          xs = r.sample([1, 2, 3, 4, 5, 6, 8], 4).sort((u, v) => u - v);
          const c = r.int(2, 9);
          ys = xs.map((x) => x + c);
          why = `$x$가 커지면 $y$도 커지지만, $x$가 ${xs[0]}에서 ${josa(xs[0] === 1 ? xs[1] : xs[3], "으로/로")} 변할 때 $y$는 같은 배로 변하지 않아요. 차 $y - x$가 ${josa(c, "으로/로")} 일정한 관계라서 정비례도 반비례도 아니에요.`;
        }
        const prod = xs.map((x, i) => x * ys[i]);
        const ratio = xs.map((x, i) => ys[i] / x);
        const same = (v: number[]) => v.every((t) => t === v[0]);
        need(same(prod) === (kind === 1) && same(ratio) === (kind === 0));
        return pickOne({
          prompt: `$x$의 값이 ${xs.join(", ")}일 때 $y$의 값이 차례로 ${ys.slice(0, 3).join(", ")}, ${josa(ys[3], "이에요/예요")}. $x$와 $y$ 사이의 관계로 알맞은 것은 무엇일까요?`,
          choices: RELATIONS,
          correct: RELATIONS[kind],
          hints: ["한쪽이 늘 때 다른 쪽이 늘거나 준다는 것만으로는 알 수 없어요.", "$y \\div x$의 값이 일정한지, 곱 $xy$의 값이 일정한지 계산해 봐요."],
          explain: why,
        });
      },
    },
    {
      id: "point-on-graph",
      title: "그래프 위의 점 고르기",
      level: 2,
      make: (r) => {
        const base = r.pick([6, 8, 10, 12, 18, 20, 24]);
        const a = r.bool(0.4) ? -base : base;
        const ds = divisors(base).filter((d) => d > 1 && d < base);
        const p = r.pick(ds) * r.pick([1, -1]);
        const q = a / p;
        const [t, t2, t3] = r.sample(divisors(base).flatMap((d) => [d, -d]).filter((v) => v !== p), 3);
        const cands: [number, number][] = [[-t, a / t], [t2, -a / t2], [2 * p, 2 * q], [t3, a / t3 + 1], [p + 1, q - 1]];
        const bad = cands.filter(([x, y]) => x !== 0 && x * y !== a);
        return choice(r, {
          prompt: `반비례 관계 $y = \\frac{a}{x}$의 그래프가 점 ${josa(`$${pt(p, q)}$`, "을/를")} 지나요. 다음 중 이 그래프 위에 있는 점은 무엇일까요?`,
          correct: `$${pt(t, a / t)}$`,
          wrong: bad.map(([x, y]) => `$${pt(x, y)}$`),
          hints: ["지나는 점의 $x$좌표와 $y$좌표를 곱하면 $a$예요.", "보기마다 $x$좌표와 $y$좌표의 곱이 $a$와 같은지 확인해요."],
          explain: `$a = ${paren(p)} \\times ${paren(q)} = ${num(a)}$이니 ${josa(`$${inv(a)}$`, "이에요/예요")}. 이 그래프 위의 점은 두 좌표의 곱이 ${josa(`$${num(a)}$`, "이어야/여야")} 해요. ${josa(`$${paren(t)} \\times ${paren(a / t)} = ${num(a)}$`, "이므로/이므로")} ${josa(`$${pt(t, a / t)}$`, "이/가")} 그래프 위에 있어요.`,
        });
      },
    },
    {
      id: "graph-properties",
      title: "그래프의 성질",
      level: 2,
      make: (r) => {
        const a = r.pick([-9, -8, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 8, 9]);
        const pos = a > 0;
        const q13 = "제1사분면과 제3사분면을 지나요";
        const q24 = "제2사분면과 제4사분면을 지나요";
        const trues = [
          pos ? q13 : q24,
          "원점을 지나지 않아요",
          "$x$축, $y$축과 만나지 않아요",
          `점 ${josa(`$${pt(1, a)}$`, "을/를")} 지나요`,
          "$x$의 값이 2배가 되면 $y$의 값은 $\\frac{1}{2}$배가 돼요",
        ];
        const falses = [
          pos ? q24 : q13,
          "원점을 지나는 직선이에요",
          "$y$축과 한 점에서 만나요",
          `점 ${josa(`$${pt(a, a)}$`, "을/를")} 지나요`,
          `점 ${josa(`$${pt(1, -a)}$`, "을/를")} 지나요`,
          "$x$의 값이 2배가 되면 $y$의 값도 2배가 돼요",
        ];
        return choice(r, {
          prompt: `반비례 관계 $${inv(a)}$의 그래프에 대한 설명으로 옳은 것은 무엇일까요?`,
          correct: r.pick(trues),
          wrong: r.sample(falses, 4),
          hints: ["반비례 관계의 그래프는 좌표축에 한없이 가까워지는 한 쌍의 매끄러운 곡선이에요.", "$a$가 양수인지 음수인지에 따라 지나는 사분면이 달라져요."],
          explain: `$a = ${num(a)}$, 곧 ${pos ? "양수" : "음수"}이므로 그래프는 ${pos ? "제1사분면과 제3사분면" : "제2사분면과 제4사분면"}을 지나는 한 쌍의 곡선이에요. $x = 0$일 때의 $y$의 값이 없어서 원점도 지나지 않고 좌표축과도 만나지 않아요. $x = 1$일 때 $y = ${num(a)}$이니 점 ${josa(`$${pt(1, a)}$`, "을/를")} 지나고, $x$가 2배가 되면 $y$는 $\\frac{1}{2}$배가 돼요.`,
        });
      },
    },
    {
      id: "word-problem",
      title: "생활 속 반비례",
      level: 2,
      make: (r) => {
        const kind = r.int(0, 3);
        if (kind === 0) {
          const A = r.pick([20, 24, 30, 36, 40]);
          const n = r.int(2, 6);
          const P = A * n;
          const X = r.pick(divisors(P).filter((d) => d >= 8 && d <= 60 && d !== A));
          const y = P / X;
          need(y >= 2 && y <= 30 && y !== n);
          return numeric({
            prompt: `톱니가 ${A}개인 톱니바퀴 가와 톱니가 $x$개인 톱니바퀴 나가 맞물려 돌아요. 가가 ${n}바퀴 도는 동안 나는 $y$바퀴 돈다고 할 때, 나의 톱니가 ${X}개이면 나는 몇 바퀴 돌까요?`,
            answer: y,
            unit: "바퀴",
            hints: ["맞물려 지나간 톱니의 수는 두 톱니바퀴에서 같아요.", `그래서 곱 $xy$의 값은 늘 ${josa(`$${A} \\times ${n}$`, "과/와")} 같아요.`],
            explain: `맞물려 지나간 톱니 수는 $${A} \\times ${n} = ${P}$(개)로 같아요. 그래서 $xy = ${P}$, 곧 $y = \\frac{${P}}{x}$이고, $x = ${X}$일 때 ${josa(`$y = ${P} \\div ${X} = ${y}$`, "이에요/예요")}.`,
          });
        }
        if (kind === 1) {
          const V = r.pick([60, 90, 120, 180, 240]);
          const X = r.pick(divisors(V).filter((d) => d >= 2 && d <= 12));
          return numeric({
            prompt: `들이가 ${V} L인 빈 물통에 1분에 $x$ L씩 물을 넣으면 $y$분 만에 가득 차요. 1분에 ${X} L씩 넣으면 몇 분 만에 가득 찰까요?`,
            answer: V / X,
            unit: "분",
            hints: ["(1분에 넣는 양) × (걸리는 시간) = (물통의 들이)예요.", `$xy = ${V}$에 $x$의 값 ${josa(X, "을/를")} 넣어요.`],
            explain: `$x \\times y = ${V}$이니 $y = \\frac{${V}}{x}$ 꼴이에요. $x = ${X}$일 때 ${josa(`$y = ${V} \\div ${X} = ${V / X}$`, "이에요/예요")}. ${V / X}분 만에 가득 차요.`,
          });
        }
        if (kind === 2) {
          const D = r.pick([60, 90, 120, 180, 240]);
          const X = r.pick([30, 40, 45, 60, 80, 90].filter((v) => D % v === 0 && D / v >= 2));
          return numeric({
            prompt: `${r.pick(NAMES)}네 집에서 바닷가까지의 거리는 ${D} km예요. 자동차로 시속 $x$ km로 가면 $y$시간이 걸린다고 할 때, 시속 ${X} km로 가면 몇 시간이 걸릴까요?`,
            answer: D / X,
            unit: "시간",
            hints: ["(속력) × (시간) = (거리)예요.", `$xy = ${D}$에 $x$의 값 ${josa(X, "을/를")} 넣어요.`],
            explain: `$x \\times y = ${D}$이니 $y = \\frac{${D}}{x}$ 꼴이에요. $x = ${X}$일 때 ${josa(`$y = ${D} \\div ${X} = ${D / X}$`, "이에요/예요")}. ${D / X}시간이 걸려요.`,
          });
        }
        const D = r.pick([12, 18, 20, 24, 30, 36]);
        const X = r.pick(divisors(D).filter((d) => d >= 2 && d <= 6));
        return numeric({
          prompt: `한 사람이 하면 ${D}일이 걸리는 일이 있어요. 일하는 빠르기가 같은 사람 $x$명이 함께 하면 $y$일이 걸린다고 할 때, ${X}명이 함께 하면 며칠이 걸릴까요?`,
          answer: D / X,
          unit: "일",
          hints: ["(사람 수) × (걸리는 날수)는 늘 같아요.", `$xy = ${D}$에 $x$의 값 ${josa(X, "을/를")} 넣어요.`],
          explain: `$x \\times y = ${D}$이니 $y = \\frac{${D}}{x}$ 꼴이에요. $x = ${X}$일 때 ${josa(`$y = ${D} \\div ${X} = ${D / X}$`, "이에요/예요")}. ${D / X}일이 걸려요.`,
        });
      },
    },
    {
      id: "integer-points",
      title: "정수 좌표 점 세기",
      level: 3,
      make: (r) => {
        const base = r.pick([4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20]);
        const s = r.bool(0.4) ? -1 : 1;
        const a = s * base;
        const p = r.pick(divisors(base).filter((d) => d > 1 && d < base)) * r.pick([1, -1]);
        const q = a / p;
        const ds = divisors(base);
        return numeric({
          prompt: `반비례 관계 $y = \\frac{a}{x}$의 그래프가 점 ${josa(`$${pt(p, q)}$`, "을/를")} 지나요. 이 그래프 위의 점 가운데 $x$좌표와 $y$좌표가 **모두 정수**인 점은 모두 몇 개일까요?`,
          answer: 2 * ds.length,
          unit: "개",
          hints: ["먼저 $a$를 구해요. 그래프 위의 점은 $xy = a$를 만족해요.", "곱이 $a$가 되는 정수의 짝을 찾아요. 음수인 $x$도 잊지 말아요."],
          explain: `${josa(`$a = ${paren(p)} \\times ${paren(q)} = ${num(a)}$`, "이에요/예요")}. $xy = ${num(a)}$인 정수 $x$는 ${base}의 약수 ${ds.slice(0, -1).join(", ")}, ${josa(ds[ds.length - 1], "과/와")} 그 음수로 모두 $${ds.length} \\times 2 = ${2 * ds.length}$(개)예요. $x$마다 $y$가 하나씩 정해지니 점은 ${2 * ds.length}개예요.`,
        });
      },
    },
    {
      id: "rectangle-sum",
      title: "넓이와 합이 주어진 직사각형",
      level: 3,
      make: (r) => {
        const A = r.pick([12, 18, 20, 24, 30, 36, 40, 48, 60, 72]);
        const pairs = divisors(A).filter((d) => d * d < A).map((d): [number, number] => [d, A / d]);
        const [small, big] = r.pick(pairs.filter(([d]) => d >= 2));
        const askBig = r.bool();
        return numeric({
          prompt: `넓이가 ${A} cm²인 직사각형의 가로를 $x$ cm, 세로를 $y$ cm라 하면 $y = \\frac{${A}}{x}$ 꼴의 반비례 관계예요. 가로와 세로가 모두 자연수이고 그 합이 ${small + big} cm일 때, ${askBig ? "긴" : "짧은"} 변의 길이는 몇 cm일까요?`,
          answer: askBig ? big : small,
          unit: "cm",
          hints: [`곱이 ${josa(A, "이/가")} 되는 자연수의 짝을 모두 찾아요.`, `그 가운데 합이 ${josa(small + big, "이/가")} 되는 짝을 골라요.`],
          explain: `곱이 ${A}인 자연수의 짝은 ${pairs.map(([d, e]) => `(${d}, ${e})`).join(", ")}이고, 합은 차례로 ${pairs.slice(0, -1).map(([d, e]) => d + e).join(", ")}, ${josa(pairs[pairs.length - 1][0] + pairs[pairs.length - 1][1], "이에요/예요")}. 합이 ${small + big}인 짝은 (${small}, ${big})이니 ${askBig ? "긴" : "짧은"} 변은 ${askBig ? big : small} cm예요.`,
        });
      },
    },
  ],
};
export default set;
