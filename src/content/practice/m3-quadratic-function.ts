import type { PracticeSet } from "@/content/types";
import { choice, frac, josa, josaOnly, need, num, numeric, paren, pickOne, type Rng } from "@/lib/practice";

/** y = (n/d)x² 의 우변. 계수 1·−1은 숨긴다 */
const ax2 = (n: number, d = 1) => {
  const c = frac(n, d);
  return `${c === "1" ? "" : c === "-1" ? "-" : c}x^2`;
};
const fn = (n: number, d = 1) => `$y = ${ax2(n, d)}$`;
/** 자주 쓰는 계수 [분자, 분모] */
const COEFS: [number, number][] = [
  [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [1, 2], [1, 3], [1, 4], [2, 3], [3, 2], [3, 4], [5, 2],
];
const anyCoef = (r: Rng): [number, number] => {
  const [n, d] = r.pick(COEFS);
  return [r.bool() ? n : -n, d];
};
const pt = (x: number | string, y: number | string) => `$(${typeof x === "number" ? num(x) : x}, ${typeof y === "number" ? num(y) : y})$`;

/** 점 뒤에 조사를 붙인다(마지막 좌표를 읽는 소리에 맞춘다) */
const ptJ = (x: number | string, y: number | string, pair: `${string}/${string}`) => pt(x, y) + josaOnly(String(y), pair);

const set: PracticeSet = {
  conceptId: "m3-quadratic-function",
  templates: [
    {
      id: "point-on-graph",
      title: "그래프 위의 점",
      level: 1,
      make: (r) => {
        const a = r.nonzero(-5, 5);
        const m = r.nonzero(-6, 6);
        need(!(a === 1 && m === 1));
        return numeric({
          prompt: `점 ${ptJ(m, "k", "이/가")} 이차함수 ${fn(a)}의 그래프 위에 있을 때, $k$의 값을 구하세요.`,
          answer: a * m * m,
          hints: [`그래프 위의 점이니 ${josa(`$x = ${num(m)}$`, "을/를")} 넣은 값이 $k$예요.`, "음수를 제곱하면 양수가 돼요."],
          explain: `${josa(`$x = ${num(m)}$`, "을/를")} 넣으면 ${josa(`$k = ${a === 1 ? "" : a === -1 ? "-" : `${num(a)} \\times `}${paren(m)}^2 = ${num(a * m * m)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "find-a",
      title: "지나는 점으로 a 구하기",
      level: 1,
      make: (r) => {
        const a = r.nonzero(-6, 6);
        const m = r.nonzero(-5, 5);
        need(Math.abs(m) !== 1 && a !== 1);
        return numeric({
          prompt: `이차함수 $y = ax^2$의 그래프가 점 ${ptJ(m, a * m * m, "을/를")} 지날 때, $a$의 값을 구하세요.`,
          answer: a,
          hints: ["점의 $x$좌표와 $y$좌표를 식에 넣어요.", `$${num(a * m * m)} = a \\times ${paren(m)}^2$을 풀어요.`],
          explain: `$${num(a * m * m)} = a \\times ${paren(m)}^2 = ${m * m}a$이니 ${josa(`$a = ${num(a)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "width-compare",
      title: "폭이 가장 좁은(넓은) 그래프",
      level: 1,
      make: (r) => {
        const picks = r.sample(COEFS, 4).map(([n, d]) => [r.bool() ? n : -n, d] as [number, number]);
        const narrow = r.bool();
        const abs = picks.map(([n, d]) => Math.abs(n) / d);
        const best = narrow ? Math.max(...abs) : Math.min(...abs);
        const win = picks[abs.indexOf(best)];
        need(picks.some(([n]) => n < 0) && picks.some(([n]) => n > 0));
        const list = picks.map(([n, d]) => fn(n, d));
        return pickOne({
          prompt: `이차함수 ${list.join(", ")} 가운데 그래프의 폭이 가장 ${narrow ? "좁은" : "넓은"} 것은 무엇일까요?`,
          choices: list,
          correct: fn(win[0], win[1]),
          hints: ["폭은 $a$의 부호가 아니라 절댓값이 정해요.", `$a$의 절댓값이 ${narrow ? "클수록 폭이 좁아요" : "작을수록 폭이 넓어요"}.`],
          explain: `$a$의 절댓값은 차례로 ${picks.map(([n, d]) => `$${frac(Math.abs(n), d)}$`).join(", ")} 순서예요. 절댓값이 가장 ${narrow ? "큰" : "작은"} ${fn(win[0], win[1])}의 그래프가 폭이 가장 ${narrow ? "좁아요" : "넓어요"}. 부호는 볼록한 방향만 정해요.`,
        });
      },
    },
    {
      id: "x-axis-symmetric",
      title: "x축에 대칭인 그래프",
      level: 2,
      make: (r) => {
        const b = r.nonzero(-5, 5);
        const m = r.nonzero(-5, 5);
        need(Math.abs(m) !== 1);
        return numeric({
          prompt: `이차함수 $y = ax^2$의 그래프는 ${fn(b)}의 그래프와 $x$축에 대칭이에요. 이 그래프가 점 ${pt(m, "k")}를 지날 때, $k$의 값을 구하세요.`,
          answer: -b * m * m,
          hints: [`$x$축에 대칭인 그래프는 $a$의 부호만 반대예요.`, `${josa(`$a = ${num(-b)}$`, "이에요/예요")}. 이 식에 ${josa(`$x = ${num(m)}$`, "을/를")} 넣어요.`],
          explain: `$x$축에 대칭이니 ${josa(`$a = ${num(-b)}$`, "이에요/예요")}. ${josa(`$k = ${-b === 1 ? "" : -b === -1 ? "-" : `${num(-b)} \\times `}${paren(m)}^2 = ${num(-b * m * m)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "y-axis-symmetric-points",
      title: "y축에 대칭인 두 점",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-4, 4);
        const m = r.int(2, 6);
        const h = a * m * m;
        if (r.bool()) {
          return numeric({
            prompt: `이차함수 $y = ax^2$의 그래프 위의 두 점 A, B는 $y$축에 대칭이고, 두 점의 $y$좌표는 모두 ${josa(`$${num(h)}$`, "이에요/예요")}. $\\overline{AB} = ${2 * m}$일 때, $a$의 값을 구하세요.`,
            answer: a,
            hints: ["두 점이 $y$축에 대칭이니 $x$좌표는 부호만 달라요. 선분 AB의 길이의 절반을 생각해요.", "한 점의 좌표를 식에 넣어 $a$를 구해요."],
            explain: `$\\overline{AB} = ${2 * m}$이고 두 점은 $y$축에 대칭이니 두 점은 ${pt(-m, h)}, ${ptJ(m, h, "이에요/예요")}. $${num(h)} = a \\times ${m}^2 = ${m * m}a$이니 ${josa(`$a = ${num(a)}$`, "이에요/예요")}.`,
          });
        }
        return numeric({
          prompt: `이차함수 ${fn(a)}의 그래프 위에 $y$좌표가 $${num(h)}$인 두 점 A, B가 있어요. 선분 AB의 길이를 구하세요.`,
          answer: 2 * m,
          hints: [`${josa(`$${ax2(a)} = ${num(h)}$`, "이/가")} 되는 $x$를 모두 찾아요.`, "두 점은 $y$축에 대칭이에요."],
          explain: `$${ax2(a)} = ${num(h)}$에서 $x^2 = ${m * m}$, ${josa(`$x = \\pm ${m}$`, "이에요/예요")}. 두 점 ${pt(-m, h)}, ${pt(m, h)} 사이의 거리는 $${m} - (-${m}) = ${2 * m}$${josaOnly(2 * m, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "wrong-statement",
      title: "옳지 않은 설명 찾기",
      level: 2,
      make: (r) => {
        const [n, d] = anyCoef(r);
        need(!(Math.abs(n) === 1 && d === 1));
        const up = n > 0;
        const m = d * r.pick([1, 2]) * (r.bool() ? 1 : -1);
        const y = (n * m * m) / d;
        const wide = Math.abs(n) < d;
        const truths: [string, string][] = [
          ["vertex", "꼭짓점은 원점이에요."],
          ["ysym", "$y$축에 대칭이에요."],
          ["convex", `${up ? "아래로" : "위로"} 볼록한 포물선이에요.`],
          ["point", `점 ${ptJ(m, y, "을/를")} 지나요.`],
          ["xsym", `${fn(-n, d)}의 그래프와 $x$축에 대칭이에요.`],
          ["width", `$y = x^2$의 그래프보다 폭이 ${wide ? "넓어요" : "좁아요"}.`],
        ];
        const lies: [string, string, string][] = [
          ["convex", `${up ? "위로" : "아래로"} 볼록한 포물선이에요.`, `$a = ${frac(n, d)}$의 부호가 ${up ? "양" : "음"}이라 ${up ? "아래로" : "위로"} 볼록해요.`],
          ["point", `점 ${ptJ(m, -y, "을/를")} 지나요.`, `${josa(`$x = ${num(m)}$`, "을/를")} 넣으면 ${josa(`$y = ${num(y)}$`, "이니/이니")} 점 ${ptJ(m, y, "을/를")} 지나고 ${ptJ(m, -y, "은/는")} 지나지 않아요.`],
          ["width", `$y = x^2$의 그래프보다 폭이 ${wide ? "좁아요" : "넓어요"}.`, `$a$의 절댓값이 1보다 ${wide ? "작아" : "커"} 폭이 $y = x^2$의 그래프보다 ${wide ? "넓어요" : "좁아요"}.`],
          ["vertex", "축은 $x$축이에요.", "축은 $y$축(직선 $x = 0$)이에요."],
          ["xsym", `${fn(-n, d)}의 그래프와 $y$축에 대칭이에요.`, `${fn(-n, d)}의 그래프와는 $x$축에 대칭이에요. $y$축에 대칭인 것은 이 그래프 자신이에요.`],
        ];
        const [key, lie, why] = r.pick(lies);
        const kept = r.sample(truths.filter(([k]) => k !== key), 3).map(([, t]) => t);
        return choice(r, {
          prompt: `이차함수 ${fn(n, d)}의 그래프에 대한 설명으로 옳지 **않은** 것은 무엇일까요?`,
          correct: lie,
          wrong: kept,
          hints: ["$a$의 부호는 볼록한 방향을, 절댓값은 폭을 정해요.", "점을 지나는지는 $x$좌표를 넣어 확인해요."],
          explain: `${why} 나머지 설명은 모두 맞아요.`,
        });
      },
    },
    {
      id: "choose-a",
      title: "조건에 맞는 a 고르기",
      level: 2,
      make: (r) => {
        const b = r.pick([2, 3, 4]);
        const bs = r.bool() ? b : -b;
        const narrower = r.bool();
        const up = r.bool();
        const small = r.pick(["\\frac{1}{2}", "\\frac{1}{3}", "1", "\\frac{3}{2}", "\\frac{2}{3}"]);
        const large = String(b + r.int(1, 3));
        const sg = (pos: boolean, v: string) => (pos ? v : `-${v}`);
        const good = sg(up, narrower ? large : small);
        return choice(r, {
          prompt: `이차함수 $y = ax^2$의 그래프가 ${up ? "아래로" : "위로"} 볼록하고 ${fn(bs)}의 그래프보다 폭이 ${narrower ? "좁아요" : "넓어요"}. $a$의 값이 될 수 있는 것은 무엇일까요?`,
          correct: `$${good}$`,
          wrong: [`$${sg(!up, narrower ? large : small)}$`, `$${sg(up, narrower ? small : large)}$`, `$${sg(!up, narrower ? small : large)}$`],
          hints: [`${up ? "아래로" : "위로"} 볼록하면 $a$는 ${up ? "양수" : "음수"}예요.`, `폭이 ${narrower ? "좁으려면" : "넓으려면"} $a$의 절댓값이 ${b}보다 ${narrower ? "커야" : "작아야"} 해요.`],
          explain: `${up ? "아래로" : "위로"} 볼록하니 $a ${up ? ">" : "<"} 0$이고, 폭이 ${narrower ? "좁으니" : "넓으니"} $a$의 절댓값이 ${b}보다 ${narrower ? "커요" : "작아요"}. 두 조건에 모두 맞는 것은 $${good}$ 하나뿐이에요.`,
        });
      },
    },
    {
      id: "triangle-area",
      title: "포물선 위 두 점과 원점",
      level: 3,
      make: (r) => {
        const a = r.nonzero(-4, 4);
        const m = r.int(2, 4);
        const s = Math.abs(a) * m ** 3;
        return numeric({
          prompt: `이차함수 $y = ax^2$ ($a ${a > 0 ? ">" : "<"} 0$)의 그래프 위에 $y$축에 대칭인 두 점 A, B가 있어요. 점 B의 $x$좌표가 ${m}이고 삼각형 AOB의 넓이가 ${s}일 때, $a$의 값을 구하세요. (O는 원점)`,
          answer: a,
          hints: [`B의 좌표는 $(${m}, ${m * m}a)$, A의 좌표는 $(-${m}, ${m * m}a)$로 쓸 수 있어요.`, `선분 AB(길이 ${2 * m})를 밑변으로 보면 높이는 원점에서 선분 AB까지의 거리예요.`],
          explain: `$\\overline{AB} = ${2 * m}$이고, 원점에서 선분 AB까지의 거리는 $${a > 0 ? "" : "-"}${m * m}a$예요. 넓이는 $\\frac{1}{2} \\times ${2 * m} \\times ${a > 0 ? "" : "("}${a > 0 ? "" : "-"}${m * m}a${a > 0 ? "" : ")"} = ${a > 0 ? "" : "-"}${m ** 3}a = ${s}$이니 ${josa(`$a = ${num(a)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "two-points",
      title: "한 점으로 식을 구해 다른 점 찾기",
      level: 3,
      make: (r) => {
        const [n, d] = anyCoef(r);
        const [i, j] = r.sample([1, 2, 3, 4], 2);
        const m = d * i * (r.bool() ? 1 : -1);
        const m2 = d * j * (r.bool() ? 1 : -1);
        const p = (n * m * m) / d;
        const k = (n * m2 * m2) / d;
        need(Math.abs(k) <= 150 && Math.abs(p) <= 150 && !(Math.abs(n) === 1 && d === 1));
        return numeric({
          prompt: `이차함수 $y = ax^2$의 그래프가 두 점 ${pt(m, p)}, ${pt(m2, "k")}를 지날 때, $k$의 값을 구하세요.`,
          answer: k,
          hints: [`먼저 점 ${pt(m, p)}의 좌표를 넣어 $a$를 구해요.`, `구한 식에 ${josa(`$x = ${num(m2)}$`, "을/를")} 넣어요.`],
          explain: `$${num(p)} = a \\times ${paren(m)}^2 = ${m * m}a$에서 $a = ${frac(n, d)}$, 곧 식은 ${fn(n, d)}이에요. ${josa(`$x = ${num(m2)}$`, "을/를")} 넣으면 ${josa(`$k = ${frac(n, d) === "1" ? "" : `${frac(n, d)} \\times `}${m2 * m2} = ${num(k)}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
