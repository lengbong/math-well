import type { PracticeSet } from "@/content/types";
import { choice, comma, frac, gcd, josa, josaOnly, linear, need, num, numeric, signed, type Rng } from "@/lib/practice";

/** 밑: inv면 1/b */
interface Base {
  b: number;
  inv: boolean;
}
const baseTex = (a: Base) => (a.inv ? `\\frac{1}{${a.b}}` : `${a.b}`);
const pw = (a: Base, e: string) => (a.inv ? `\\left(\\frac{1}{${a.b}}\\right)^{${e}}` : `${a.b}^{${e}}`);
/** y = a^(x − m) + n 의 오른쪽 식 */
const fn = (a: Base, m: number, n: number) => `${pw(a, linear([[1, "x"], [-m, ""]]))} ${signed(n)}`.trim();
const pickBase = (r: Rng, bs: number[] = [2, 3], invP = 0.45): Base => ({ b: r.pick(bs), inv: r.bool(invP) });
/** a^e 의 값(정수 e). 분수면 [분자, 분모] */
const val = (a: Base, e: number): [number, number] => {
  const k = a.inv ? -e : e;
  return k >= 0 ? [a.b ** k, 1] : [1, a.b ** -k];
};
const pt = (x: string | number, y: string | number) => `(${typeof x === "number" ? num(x) : x},\\ ${typeof y === "number" ? num(y) : y})`;
const rt = (n: number, a: number | string) => (n === 2 ? `\\sqrt{${a}}` : `\\sqrt[${n}]{${a}}`);

interface Fn {
  tex: string;
  /** 같은 함수를 y = (밑)^x 로 볼 때의 밑 */
  base: string;
}
function incFns(r: Rng): Fn[] {
  const p = r.int(2, 9);
  const [u, v] = r.pick([[3, 2], [5, 3], [4, 3], [5, 2], [7, 4], [5, 4]]);
  const q = r.int(2, 6);
  const d = r.pick(["1.2", "1.5", "2.5", "1.1"]);
  return [
    { tex: `y = ${p}^{x}`, base: `${p}` },
    { tex: `y = \\left(\\frac{${u}}{${v}}\\right)^{x}`, base: `\\frac{${u}}{${v}}` },
    { tex: `y = \\left(\\frac{1}{${q}}\\right)^{-x}`, base: `${q}` },
    { tex: `y = ${d}^{x}`, base: d },
  ];
}
function decFns(r: Rng): Fn[] {
  const p = r.int(2, 9);
  const [u, v] = r.pick([[2, 3], [3, 4], [3, 5], [2, 5], [4, 5], [5, 6]]);
  const q = r.int(2, 6);
  const d = r.pick(["0.5", "0.8", "0.3", "0.9"]);
  return [
    { tex: `y = \\left(\\frac{1}{${p}}\\right)^{x}`, base: `\\frac{1}{${p}}` },
    { tex: `y = \\left(\\frac{${u}}{${v}}\\right)^{x}`, base: `\\frac{${u}}{${v}}` },
    { tex: `y = ${q}^{-x}`, base: `\\frac{1}{${q}}` },
    { tex: `y = ${d}^{x}`, base: d },
  ];
}

const set: PracticeSet = {
  conceptId: "h2-exponential-function",
  templates: [
    {
      id: "function-value",
      title: "함숫값 구하기",
      level: 1,
      make: (r) => {
        const a = pickBase(r, [2, 3, 4, 5]);
        const k = r.nonzero(-3, 4);
        const [vn, vd] = val(a, k);
        need(Math.max(vn, vd) <= 256 && !(k === 1));
        const flip = a.inv && k < 0;
        const steps = a.inv
          ? flip
            ? `${pw(a, num(k))} = ${a.b}^{${-k}} = ${vn}`
            : `${pw(a, num(k))} = ${frac(vn, vd)}`
          : k < 0
            ? `${a.b}^{${k}} = \\dfrac{1}{${a.b}^{${-k}}} = ${frac(vn, vd)}`
            : `${a.b}^{${k}} = ${vn}`;
        return numeric({
          prompt: `지수함수 $y = ${pw(a, "x")}$에서 $x = ${num(k)}$일 때 $y$의 값을 구하세요. (정수가 아니면 분수로 답하세요.)`,
          answer: vn / vd,
          hints: [
            `$x$ 자리에 ${josa(`$${num(k)}$`, "을/를")} 넣어요.`,
            k < 0 ? "지수가 음수이면 역수예요. $a^{-n} = \\dfrac{1}{a^{n}}$" : "밑을 지수만큼 곱해요.",
          ],
          explain: `${vd === 1 ? josa(`$${steps}$`, "이에요/예요") : `$${steps}$이에요`}.${flip ? " 밑이 분수이고 지수가 음수이면 뒤집어서 곱해요." : ""}`,
        });
      },
    },
    {
      id: "find-base",
      title: "지나는 점으로 밑 찾기",
      level: 1,
      make: (r) => {
        const a = r.int(2, 7);
        const k = r.pick([2, 3, 4, -1, -2, -3]);
        const v = a ** Math.abs(k);
        need(v <= 256);
        const y = k > 0 ? `${v}` : `\\frac{1}{${v}}`;
        const point = k > 0 ? pt(k, v) : `\\left(${k},\\ ${y}\\right)`;
        return numeric({
          prompt: `지수함수 $y = a^{x}$의 그래프가 점 $${point}$${k > 0 ? josaOnly(v, "을/를") : "을"} 지나요. 양수 $a$의 값을 구하세요.`,
          answer: a,
          hints: [`점의 좌표를 식에 넣어 $a$에 대한 식을 세워요: $a^{${k}} = ${y}$`, k < 0 ? "$a^{-n} = \\dfrac{1}{a^{n}}$이에요." : `${Math.abs(k)}번 곱해서 ${josa(v, "이/가")} 되는 양수를 찾아요.`],
          explain:
            k > 0
              ? `점의 좌표를 넣으면 ${josa(`$a^{${k}} = ${v}$`, "이에요/예요")}. $${a}^{${k}} = ${v}$이고 $a > 0$이니 ${josa(`$a = ${a}$`, "이에요/예요")}.`
              : `점의 좌표를 넣으면 $a^{${k}} = ${y}$, 곧 ${josa(`$${k === -1 ? "a" : `a^{${-k}}`} = ${v}$`, "이에요/예요")}. $a > 0$이니 ${josa(`$a = ${a}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "increasing-decreasing",
      title: "증가함수와 감소함수",
      level: 1,
      make: (r) => {
        const askDec = r.bool();
        const [inc, dec] = [incFns(r), decFns(r)];
        const fs = [0, 1, 2, 3].map((i) => (r.bool() ? { ...inc[i], dec: false } : { ...dec[i], dec: true }));
        const shown = r.shuffle(fs);
        const count = shown.filter((x) => x.dec === askDec).length;
        need(count >= 1 && count <= 3);
        return numeric({
          prompt: `다음 네 함수 중 ${askDec ? "감소함수" : "증가함수"}는 모두 몇 개일까요?\n\n${shown.map((x) => `$${x.tex}$`).join(", ")}`,
          answer: count,
          unit: "개",
          hints: ["$y = a^{x}$는 $a > 1$이면 증가함수, $0 < a < 1$이면 감소함수예요.", "지수가 $-x$이면 밑을 역수로 바꿔 $a^{-x} = \\left(\\frac{1}{a}\\right)^{x}$로 봐요."],
          explain: `$y = a^{x}$ 꼴로 고쳐 밑을 차례로 보면 ${shown.map((x) => `$${x.base}$`).join(", ")} 순서예요. 밑이 ${askDec ? "0과 1 사이인 것이 감소함수" : "1보다 큰 것이 증가함수"}이니 ${shown.filter((x) => x.dec === askDec).map((x) => `$${x.tex}$`).join(", ")}, 모두 ${count}개예요.`,
        });
      },
    },
    {
      id: "translated-graph",
      title: "옮긴 그래프 읽기",
      level: 2,
      make: (r) => {
        const a = pickBase(r, [2, 3, 5]);
        const [m, n] = [r.nonzero(-4, 4), r.nonzero(-5, 5)];
        need(m !== n && m !== -n && 1 + n !== m);
        const f = fn(a, m, n);
        const ask = r.pick(["asym", "range", "point"] as const);
        if (ask === "asym")
          return choice(r, {
            prompt: `함수 $y = ${f}$의 그래프의 점근선은?`,
            correct: `직선 $y = ${num(n)}$`,
            wrong: [`직선 $x = ${num(m)}$`, `직선 $y = ${num(-n)}$`, `직선 $x = ${num(n)}$`, `직선 $y = ${num(m)}$`, "직선 $y = 0$"],
            hints: [`$y = ${pw(a, "x")}$의 점근선은 $x$축(직선 $y = 0$)이에요.`, "그래프를 위아래로 옮기면 점근선도 같이 옮겨져요."],
            explain: `$y = ${pw(a, "x")}$의 그래프를 $x$축의 방향으로 $${num(m)}$만큼, $y$축의 방향으로 $${num(n)}$만큼 평행이동한 그래프예요. 점근선 $y = 0$도 위아래로 $${num(n)}$만큼 옮겨져 직선 ${josa(`$y = ${num(n)}$`, "이/가")} 돼요.`,
          });
        if (ask === "range")
          return choice(r, {
            prompt: `함수 $y = ${f}$의 치역은?`,
            correct: `$\\{y \\mid y > ${num(n)}\\}$`,
            wrong: [`$\\{y \\mid y < ${num(n)}\\}$`, `$\\{y \\mid y > ${num(m)}\\}$`, `$\\{y \\mid y > ${num(-n)}\\}$`, "$\\{y \\mid y > 0\\}$", `$\\{y \\mid y \\ge ${num(n)}\\}$`],
            hints: [`$${pw(a, linear([[1, "x"], [-m, ""]]))}$의 값은 언제나 0보다 커요.`, `$y$는 그 값에 ${josa(`$${num(n)}$`, "을/를")} 더한 수예요.`],
            explain: `$${pw(a, linear([[1, "x"], [-m, ""]]))} > 0$이므로 ${josa(`$y > ${num(n)}$`, "이에요/예요")}. 그래프는 점근선 $y = ${num(n)}$에 한없이 가까워지지만 닿지는 않아요.`,
          });
        return choice(r, {
          prompt: `다음 중 함수 $y = ${f}$의 그래프가 지나는 점은?`,
          correct: `$${pt(m, 1 + n)}$`,
          wrong: [`$${pt(m, n)}$`, `$${pt(-m, 1 + n)}$`, `$${pt(0, 1 + n)}$`, `$${pt(m + 1, n)}$`, `$${pt(m, 1)}$`],
          hints: ["지수가 0이 되는 $x$를 넣으면 계산이 쉬워요.", "$a^{0} = 1$이에요."],
          explain: `${josa(`$x = ${num(m)}$`, "을/를")} 넣으면 지수가 0이 되어 ${josa(`$y = 1 ${signed(n)} = ${num(1 + n)}$`, "이에요/예요")}. 그래서 점 $${pt(m, 1 + n)}$${josaOnly(Math.abs(1 + n), "을/를")} 지나요. $y = ${pw(a, "x")}$ 위의 점 $(0,\\ 1)$이 옮겨 간 점이에요.`,
        });
      },
    },
    {
      id: "symmetry",
      title: "대칭이동한 그래프의 식",
      level: 2,
      make: (r) => {
        const b = r.int(2, 9);
        const a: Base = { b, inv: r.bool(0.4) };
        const other: Base = { b, inv: !a.inv };
        const axis = r.pick(["x", "y"] as const);
        return choice(r, {
          prompt: `함수 $y = ${pw(a, "x")}$의 그래프를 $${axis}$축에 대하여 대칭이동한 그래프의 식은?`,
          correct: axis === "y" ? `$y = ${pw(other, "x")}$` : `$y = -${pw(a, "x")}$`,
          wrong: [axis === "y" ? `$y = -${pw(a, "x")}$` : `$y = ${pw(other, "x")}$`, `$y = -${pw(other, "x")}$`, `$y = ${pw(a, "x")} - 1$`, `$y = ${pw(a, "x - 1")}$`],
          hints: [axis === "y" ? "$y$축에 대하여 대칭이동하면 $x$ 대신 $-x$를 넣어요." : "$x$축에 대하여 대칭이동하면 $y$ 대신 $-y$를 넣어요.", axis === "y" ? "$a^{-x} = \\left(\\frac{1}{a}\\right)^{x}$이에요." : "$-y = a^{x}$를 $y$에 대해 정리해요."],
          explain:
            axis === "y"
              ? `$x$ 대신 $-x$를 넣으면 $y = ${pw(a, "-x")} = ${pw(other, "x")}$이에요. $y = a^{x}$와 $y = \\left(\\frac{1}{a}\\right)^{x}$의 그래프는 $y$축에 대하여 대칭이에요.`
              : `$y$ 대신 $-y$를 넣으면 $-y = ${pw(a, "x")}$, 곧 $y = -${pw(a, "x")}$이에요. 그래프가 $x$축 아래로 뒤집혀요.`,
        });
      },
    },
    {
      id: "translate-point",
      title: "평행이동한 그래프 위의 점",
      level: 2,
      make: (r) => {
        const a = pickBase(r, [2, 3, 4, 5], 0.35);
        const [m, n] = [r.nonzero(-4, 4), r.nonzero(-6, 6)];
        const e = a.inv ? -r.int(1, 3) : r.int(1, 3);
        const p = m + e;
        const [v] = val(a, e);
        need(v <= 81 && p !== 0);
        return numeric({
          prompt: `함수 $y = ${pw(a, "x")}$의 그래프를 $x$축의 방향으로 $${num(m)}$만큼, $y$축의 방향으로 $${num(n)}$만큼 평행이동한 그래프가 점 $(${num(p)},\\ k)$를 지나요. $k$의 값을 구하세요.`,
          answer: v + n,
          hints: ["$x$ 대신 $x - m$을 넣고, 식 전체에 $n$을 더해요.", `옮긴 그래프의 식은 ${josa(`$y = ${fn(a, m, n)}$`, "이에요/예요")}.`],
          explain: `옮긴 그래프의 식은 ${josa(`$y = ${fn(a, m, n)}$`, "이에요/예요")}. ${josa(`$x = ${num(p)}$`, "을/를")} 넣으면 ${josa(`$k = ${pw(a, num(e))} ${signed(n)} = ${v} ${signed(n)} = ${num(v + n)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "compare-three",
      title: "세 수의 크기 비교",
      level: 2,
      make: (r) => {
        const a = r.pick([2, 3, 5]);
        const fr = () => {
          const q = r.int(2, 5);
          const p = r.int(1, 2 * q - 1);
          need(gcd(p, q) === 1);
          return [p, q] as const;
        };
        const makers = [
          () => {
            const [p, q] = fr();
            return { tex: rt(q, p === 1 ? a : `${a}^{${p}}`), e: p / q, eTex: frac(p, q) };
          },
          () => {
            const d = r.pick([0.3, 0.4, 0.6, 0.7, 0.8, 0.9, 1.2, 1.4, 1.6]);
            return { tex: `${a}^{${d}}`, e: d, eTex: `${d}` };
          },
          () => {
            const [p, q] = fr();
            need((2 * p) % q !== 0 && p < q);
            return { tex: `${a * a}^{${frac(p, q)}}`, e: (2 * p) / q, eTex: frac(2 * p, q) };
          },
          () => {
            const [p, q] = fr();
            return { tex: `\\left(\\frac{1}{${a}}\\right)^{${frac(-p, q)}}`, e: p / q, eTex: frac(p, q) };
          },
        ];
        const items = r.sample(makers, 3).map((f, i) => ({ ...f(), name: "ABC"[i] }));
        const sorted = [...items].sort((x, y) => x.e - y.e);
        need(sorted[1].e - sorted[0].e > 0.04 && sorted[2].e - sorted[1].e > 0.04);
        const order = (xs: { name: string }[]) => `$${xs.map((x) => x.name).join(" < ")}$`;
        const perms = [[0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((ix) => order(ix.map((i) => sorted[i])));
        return choice(r, {
          prompt: `세 수 ${items.map((x) => `$${x.name} = ${x.tex}$`).join(", ")}의 크기를 바르게 비교한 것은?`,
          correct: order(sorted),
          wrong: [perms[4], ...r.shuffle(perms.slice(0, 4))],
          hints: [`세 수를 모두 $${a}^{k}$ 꼴로 나타내요.`, `$y = ${a}^{x}$는 증가함수라서 지수가 클수록 값도 커요.`],
          explain: `${items.map((x) => `$${x.name} = ${a}^{${x.eTex}}$`).join(", ")}으로 쓸 수 있어요. 지수를 비교하면 $${sorted.map((x) => x.eTex).join(" < ")}$이고, $y = ${a}^{x}$는 증가함수이므로 ${order(sorted)}예요.`,
        });
      },
    },
    {
      id: "max-min-interval",
      title: "범위가 있을 때의 최댓값·최솟값",
      level: 2,
      make: (r) => {
        const a = pickBase(r, [2, 3]);
        const [m, n] = [r.int(-3, 3), r.nonzero(-5, 5)];
        const lo = r.int(-4, 2);
        const hi = lo + r.int(2, 4);
        const askMax = r.bool();
        // 증가함수면 오른쪽 끝에서 최대, 감소함수면 왼쪽 끝에서 최대
        const at = a.inv === askMax ? lo : hi;
        const [vn, vd] = val(a, at - m);
        need(vd === 1 && vn <= 81 && vn > 1);
        return numeric({
          prompt: `$${num(lo)} \\le x \\le ${num(hi)}$에서 함수 $y = ${fn(a, m, n)}$의 ${askMax ? "최댓값" : "최솟값"}을 구하세요.`,
          answer: vn + n,
          hints: [`밑 $${baseTex(a)}$의 크기를 1과 비교해 증가함수인지 감소함수인지 정해요.`, `${a.inv ? "감소" : "증가"}함수는 범위의 ${at === lo ? "왼쪽" : "오른쪽"} 끝에서 ${askMax ? "최대" : "최소"}예요.`],
          explain: `밑이 1보다 ${a.inv ? "작아서 감소함수" : "커서 증가함수"}예요. 그래서 $x = ${num(at)}$일 때 ${askMax ? "최대" : "최소"}이고, 그 값은 ${josa(`$${pw(a, num(at - m))} ${signed(n)} = ${vn} ${signed(n)} = ${num(vn + n)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "max-to-min",
      title: "최댓값으로 상수 정하기",
      level: 3,
      make: (r) => {
        const a = pickBase(r, [2, 3]);
        const m = r.int(-3, 3);
        const k = r.nonzero(-6, 6);
        const width = r.int(2, 3);
        // 지수가 모두 0 이상의 정수가 되게: 증가함수는 lo ≥ m, 감소함수는 hi ≤ m
        const gap = r.int(0, 1);
        const lo = a.inv ? m - gap - width : m + gap;
        const hi = lo + width;
        const atMax = a.inv ? lo : hi;
        const atMin = a.inv ? hi : lo;
        const [big] = val(a, atMax - m);
        const [small] = val(a, atMin - m);
        need(big <= 81);
        const giveMax = r.bool(0.6);
        const f = `${pw(a, linear([[1, "x"], [-m, ""]]))} + k`;
        const [gv, gAt, gp, av, aAt, ap] = giveMax ? [big + k, atMax, big, small + k, atMin, small] : [small + k, atMin, small, big + k, atMax, big];
        return numeric({
          prompt: `$${num(lo)} \\le x \\le ${num(hi)}$에서 함수 $y = ${f}$의 ${giveMax ? "최댓값" : "최솟값"}이 $${num(gv)}$일 때, ${giveMax ? "최솟값" : "최댓값"}을 구하세요. (단, $k$는 상수)`,
          answer: av,
          hints: [`밑 $${baseTex(a)}$의 크기를 1과 비교해요. 증가함수인지 감소함수인지에 따라 어느 끝에서 ${giveMax ? "최대" : "최소"}인지 먼저 정해요.`, `${giveMax ? "최댓값" : "최솟값"}의 식을 세워 $k$부터 구해요.`],
          explain:
            `${a.inv ? "감소" : "증가"}함수라 $x = ${num(gAt)}$에서 ${giveMax ? "최대" : "최소"}, $x = ${num(aAt)}$에서 ${giveMax ? "최소" : "최대"}예요. ` +
            `${giveMax ? "최댓값" : "최솟값"} $${pw(a, num(gAt - m))} + k = ${gp} + k = ${num(gv)}$에서 $k = ${num(k)}$이고, ` +
            `${giveMax ? "최솟값" : "최댓값"}은 ${josa(`$${pw(a, num(aAt - m))} ${signed(k)} = ${ap} ${signed(k)} = ${num(av)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "growth-story",
      title: "일정한 비율로 변하는 양",
      level: 3,
      make: (r) => {
        if (r.bool(0.6)) {
          const h = r.int(1, 4);
          const rate = r.pick([2, 2, 3]);
          const s = r.int(3, rate === 2 ? 7 : 5);
          const n0 = r.pick([10, 20, 30, 50, 100, 200, 300, 500]);
          const ans = n0 * rate ** s;
          return numeric({
            prompt: `어떤 세균은 ${h}시간마다 수가 ${rate}배로 늘어나요. 처음에 ${n0}마리였다면 ${h * s}시간 뒤에는 몇 마리일까요?`,
            answer: ans,
            unit: "마리",
            hints: [`${h * s}시간 동안 ${rate}배가 되는 일이 몇 번 일어나는지 세어요.`, `${rate}배가 $n$번 되풀이되면 처음의 $${rate}^{n}$배예요.`],
            explain: `${h * s}시간은 ${h}시간이 ${s}번이에요. ${rate}배가 ${s}번 되풀이되니 $${n0} \\times ${rate}^{${s}} = ${n0} \\times ${rate ** s} = ${ans}$, 곧 ${comma(ans)}마리예요.`,
          });
        }
        const h = r.int(2, 8);
        const s = r.int(2, 5);
        const end = r.pick([5, 10, 15, 20, 25, 30]);
        const n0 = end * 2 ** s;
        need(n0 <= 800);
        return numeric({
          prompt: `어떤 약은 몸속에서 ${h}시간마다 남은 양이 절반으로 줄어요. 처음에 ${n0} mg이 있었다면 ${h * s}시간 뒤에는 몇 mg이 남을까요?`,
          answer: end,
          unit: "mg",
          hints: [`${h * s}시간 동안 절반이 되는 일이 몇 번 일어나는지 세어요.`, "절반이 $n$번 되풀이되면 처음의 $\\left(\\frac{1}{2}\\right)^{n}$배예요."],
          explain: `${h * s}시간은 ${h}시간이 ${s}번이에요. 절반이 ${s}번 되풀이되니 $${n0} \\times \\left(\\frac{1}{2}\\right)^{${s}} = ${n0} \\times \\frac{1}{${2 ** s}} = ${end}$, 곧 ${end} mg이 남아요.`,
        });
      },
    },
  ],
};
export default set;
