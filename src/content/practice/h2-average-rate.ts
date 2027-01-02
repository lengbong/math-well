import type { PracticeSet } from "@/content/types";
import { choice, evalPoly, josa, linear, need, num, numeric, paren, poly, round } from "@/lib/practice";

/** 움직인 거리가 s = c·t² (m)인 움직임 */
const MOVES = [
  { c: 5, what: "높은 곳에서 떨어뜨린 공은", verb: "떨어져요" },
  { c: 2, what: "비탈길을 굴러 내려가는 공은", verb: "굴러가요" },
  { c: 3, what: "출발선에서 출발한 자전거는", verb: "달려요" },
  { c: 4, what: "미끄럼틀을 타고 내려오는 썰매는", verb: "내려와요" },
];
const fx = (c: number[]) => `f(x) = ${poly(c)}`;

const set: PracticeSet = {
  conceptId: "h2-average-rate",
  templates: [
    {
      id: "delta-y",
      title: "y의 증가량 구하기",
      level: 1,
      make: (r) => {
        const c = [r.pick([1, 1, 2, -1]), r.int(-4, 4), r.int(-5, 5)];
        const a = r.int(-3, 3);
        const b = a + r.int(1, 4);
        const [fa, fb] = [evalPoly(c, a), evalPoly(c, b)];
        need(fa !== fb);
        return numeric({
          prompt: `함수 $${fx(c)}$에서 $x$의 값이 $${num(a)}$에서 $${num(b)}$까지 변할 때, $y$의 증가량 $\\Delta y$를 구하세요.`,
          answer: fb - fa,
          hints: ["$y$의 증가량은 (나중 값) − (처음 값)이에요.", `$\\Delta y = f(${num(b)}) - f(${num(a)})$`],
          explain: `$f(${num(b)}) = ${num(fb)}$, $f(${num(a)}) = ${num(fa)}$이니 ${josa(`$\\Delta y = ${num(fb)} - ${paren(fa)} = ${num(fb - fa)}$`, "이에요/예요")}. 이때 $x$의 증가량은 ${josa(`$\\Delta x = ${num(b)} - ${paren(a)} = ${b - a}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "average-rate",
      title: "평균변화율 구하기",
      level: 1,
      make: (r) => {
        const c = [r.pick([1, 1, 2, -1, 3]), r.int(-5, 5), r.int(-5, 5)];
        const a = r.int(-3, 4);
        const b = a + r.int(2, 4);
        const [fa, fb] = [evalPoly(c, a), evalPoly(c, b)];
        const ans = (fb - fa) / (b - a);
        need(ans !== 0);
        return numeric({
          prompt: `함수 $${fx(c)}$에서 $x$의 값이 $${num(a)}$에서 $${num(b)}$까지 변할 때의 평균변화율을 구하세요.`,
          answer: ans,
          hints: ["평균변화율은 $\\frac{\\Delta y}{\\Delta x} = \\frac{f(b) - f(a)}{b - a}$예요.", `$f(${num(a)}) = ${num(fa)}$, $f(${num(b)}) = ${num(fb)}$`],
          explain: `${josa(`$\\frac{f(${num(b)}) - f(${num(a)})}{${num(b)} - ${paren(a)}} = \\frac{${num(fb)} - ${paren(fa)}}{${b - a}} = ${num(ans)}$`, "이에요/예요")}. 두 점 $(${num(a)}, ${num(fa)})$, ${josa(`$(${num(b)}, ${num(fb)})$`, "을/를")} 잇는 직선의 기울기와 같아요.`,
        });
      },
    },
    {
      id: "linear-rate",
      title: "일차함수의 평균변화율",
      level: 1,
      make: (r) => {
        const m = r.pick([-7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7]);
        const n = r.nonzero(-9, 9);
        const a = r.pick([5, 10, 20, 30, 50]);
        const b = a + r.pick([10, 40, 50, 90, 100]);
        const v = (x: number) => `$${num(x)}$`;
        need(n !== m && n !== -m);
        return choice(r, {
          prompt: `함수 $f(x) = ${linear([[m, "x"], [n, ""]])}$에서 $x$의 값이 ${a}에서 ${b}까지 변할 때의 평균변화율은?`,
          correct: v(m),
          wrong: [v(-m), v(m * (b - a)), v(n), v(b - a)],
          hints: ["일차함수는 두 점을 어디에 찍어도 잇는 직선이 그래프 자신과 겹쳐요.", "그래서 평균변화율은 어느 구간에서나 같아요."],
          explain: `일차함수의 평균변화율은 어느 구간에서나 기울기 ${josa(v(m), "이에요/예요")}. 직접 계산해도 ${josa(`$\\frac{f(${b}) - f(${a})}{${b} - ${a}} = \\frac{${num(m * (b - a))}}{${b - a}} = ${num(m)}$`, "이에요/예요")}. ${josa(v(m * (b - a)), "은/는")} $\\Delta y$예요.`,
        });
      },
    },
    {
      id: "average-speed",
      title: "평균 속력",
      level: 2,
      make: (r) => {
        const mv = r.pick(MOVES);
        const t1 = r.int(0, 4);
        const t2 = t1 + r.int(1, 3);
        const [s1, s2] = [mv.c * t1 * t1, mv.c * t2 * t2];
        const ans = (s2 - s1) / (t2 - t1);
        return numeric({
          prompt: `${mv.what} $t$초 동안 $s = ${mv.c}t^2$ (m)만큼 ${mv.verb}. ${t1}초에서 ${t2}초까지의 평균 속력은 초속 몇 m일까요?`,
          answer: ans,
          unit: "m",
          hints: ["평균 속력은 (움직인 거리) ÷ (걸린 시간)이에요.", `${t1}초일 때 $s = ${s1}$, ${t2}초일 때 $s = ${s2}$`],
          explain: `${t2 - t1}초 동안 $${s2} - ${s1} = ${s2 - s1}$ (m)를 움직였어요. 평균 속력은 $\\frac{${s2 - s1}}{${t2 - t1}} = ${ans}$, 곧 초속 ${ans} m예요.`,
        });
      },
    },
    {
      id: "find-endpoint",
      title: "평균변화율로 끝 값 찾기",
      level: 2,
      make: (r) => {
        const p = r.int(-5, 5);
        const c = [1, p, r.int(-5, 5)];
        const a = r.int(-3, 3);
        const b = a + r.int(2, 6);
        const R = a + b + p;
        need(R !== 0);
        const K = a + p; // 평균변화율 = b + K
        return numeric({
          prompt: `함수 $${fx(c)}$에서 $x$의 값이 $${num(a)}$에서 $b$까지 변할 때의 평균변화율이 $${num(R)}$일 때, $b$의 값을 구하세요. (단, $b > ${num(a)}$)`,
          answer: b,
          hints: [`$\\frac{f(b) - f(${num(a)})}{b - ${paren(a)}}$를 $b$의 식으로 정리해요.`, `분자 ${josa(`$f(b) - f(${num(a)})$`, "은/는")} ${josa(`$(${linear([[1, "b"], [-a, ""]])})$`, "을/를")} 인수로 가져요.`],
          explain: `$f(b) - f(${num(a)}) = (${linear([[1, "b"], [-a, ""]])})(${linear([[1, "b"], [K, ""]])})$이니 평균변화율은 ${josa(`$${linear([[1, "b"], [K, ""]])}$`, "이에요/예요")}. $${linear([[1, "b"], [K, ""]])} = ${num(R)}$에서 ${josa(`$b = ${num(b)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "rate-in-h",
      title: "a에서 a + h까지의 평균변화율",
      level: 2,
      make: (r) => {
        const p = r.nonzero(-5, 5);
        const a = r.nonzero(-3, 4);
        const K = 2 * a + p;
        need(K !== 0 && K !== a + p && K !== 2 * a);
        const c = [1, p, 0];
        const e = (k: number, tail: string) => `$${k === 0 ? "" : `${num(k)} + `}${tail}$`;
        return choice(r, {
          prompt: `함수 $${fx(c)}$에서 $x$의 값이 $${num(a)}$에서 $${num(a)} + h$까지 변할 때의 평균변화율을 $h$의 식으로 나타낸 것은? (단, $h \\ne 0$)`,
          correct: e(K, "h"),
          wrong: [e(K, "2h"), e(a + p, "h"), e(K, "h^2"), e(2 * a, "h"), `$${num(K)}h + h^2$`],
          hints: [`평균변화율은 $\\frac{f(${num(a)} + h) - f(${num(a)})}{h}$예요.`, "분자를 전개해 정리한 다음 $h$로 나눠요."],
          explain: `${josa(`$f(${num(a)} + h) - f(${num(a)})$`, "을/를")} 전개해 정리하면 $${num(K)}h + h^2$이에요. 이것을 $h$로 나누면 평균변화율은 $${num(K)} + h$ 꼴이에요.`,
        });
      },
    },
    {
      id: "cubic-rate",
      title: "삼차함수의 평균변화율",
      level: 2,
      make: (r) => {
        const c = [1, 0, r.int(-6, 4), r.int(-3, 3)];
        const a = r.int(-3, 2);
        const b = a + r.int(1, 4);
        need(b <= 4);
        const [fa, fb] = [evalPoly(c, a), evalPoly(c, b)];
        const ans = (fb - fa) / (b - a);
        return numeric({
          prompt: `함수 $${fx(c)}$에서 $x$의 값이 $${num(a)}$에서 $${num(b)}$까지 변할 때의 평균변화율을 구하세요.`,
          answer: ans,
          hints: [`${josa(`$f(${num(a)})$`, "과/와")} $f(${num(b)})$의 값을 먼저 구해요.`,"높이가 줄면 평균변화율은 음수, 두 점의 높이가 같으면 0이에요."],
          explain: `$f(${num(a)}) = ${num(fa)}$, $f(${num(b)}) = ${num(fb)}$이니 ${josa(`$\\frac{${num(fb)} - ${paren(fa)}}{${num(b)} - ${paren(a)}} = \\frac{${num(fb - fa)}}{${b - a}} = ${num(ans)}$`, "이에요/예요")}.${ans === 0 ? " 두 점의 높이가 같아서 잇는 직선이 가로로 누워요." : ans < 0 ? " 높이가 줄었으니 음수예요." : ""}`,
        });
      },
    },
    {
      id: "find-h",
      title: "평균 속력으로 h 구하기",
      level: 3,
      make: (r) => {
        const mv = r.pick(MOVES);
        const t = r.int(1, 5);
        const h = r.pick([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8]);
        const base = 2 * mv.c * t;
        const V = round(base + mv.c * h);
        return numeric({
          prompt: `${mv.what} $t$초 동안 $s = ${mv.c}t^2$ (m)만큼 ${mv.verb}. ${t}초부터 $${t} + h$초까지의 평균 속력이 초속 ${V} m였다면, $h$의 값은 얼마일까요? 소수로 답하세요. (단, $h > 0$)`,
          answer: h,
          hints: [`$\\frac{${mv.c}(${t} + h)^2 - ${mv.c} \\times ${t}^2}{h}$을 정리해요.`, `정리하면 $${base} + ${mv.c}h$ 꼴이에요.`],
          explain: `$\\frac{${mv.c}(${t} + h)^2 - ${mv.c * t * t}}{h} = \\frac{${base}h + ${mv.c}h^2}{h} = ${base} + ${mv.c}h$ 꼴이에요. $${base} + ${mv.c}h = ${V}$에서 ${josa(`$h = ${h}$`, "이에요/예요")}. $h$를 더 줄이면 평균 속력은 ${base}에 가까워져요.`,
        });
      },
    },
    {
      id: "cubic-endpoint",
      title: "삼차함수에서 끝 값 찾기",
      level: 3,
      make: (r) => {
        const p = r.int(-9, 3);
        const c = [1, 0, p, 0];
        const a = r.int(-3, 2);
        const b = r.int(a + 1, 5);
        const other = -a - b;
        need(other < a && a !== 0);
        const R = a * a + a * b + b * b + p;
        const fa = evalPoly(c, a);
        need((evalPoly(c, b) - fa) / (b - a) === R);
        const quad = [1, a, a * a + p - R];
        return numeric({
          prompt: `함수 $${fx(c)}$에서 $x$의 값이 $${num(a)}$에서 $b$까지 변할 때의 평균변화율이 $${num(R)}$일 때, $b$의 값을 구하세요. (단, $b > ${num(a)}$)`,
          answer: b,
          hints: [
            `$b^3 - ${paren(a)}^3 = (${linear([[1, "b"], [-a, ""]])})(${poly([1, a, a * a], "b")})$ 꼴의 인수분해를 써서 평균변화율을 $b$의 식으로 정리해요.`,
            `평균변화율은 $${poly([1, a, a * a + p], "b")}$ 꼴이에요.`,
          ],
          explain: `${josa(`$f(b) - f(${num(a)})$`, "을/를")} ${josa(`$(${linear([[1, "b"], [-a, ""]])})$`, "으로/로")} 나누면 평균변화율은 $${poly([1, a, a * a + p], "b")}$ 꼴이에요. 이것이 ${josa(`$${num(R)}$`, "이/가")} 되려면 $${poly(quad, "b")} = 0$, 곧 $(${linear([[1, "b"], [-b, ""]])})(${linear([[1, "b"], [-other, ""]])}) = 0$이에요. $b > ${num(a)}$이니 ${josa(`$b = ${num(b)}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
