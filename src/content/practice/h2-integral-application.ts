import type { PracticeSet } from "@/content/types";
import { choice, frac, josa, linear, need, num, numeric, poly, reduce, signed } from "@/lib/practice";

/** 문장 끝: …이에요/예요 */
const E = (s: string) => josa(s, "이에요/예요");
/** 기약분수 [분자, 분모] */
type Fr = [number, number];
const fadd = (x: Fr, y: Fr): Fr => reduce(x[0] * y[1] + y[0] * x[1], x[1] * y[1]);
const fabs = (x: Fr): Fr => [Math.abs(x[0]), x[1]];
const ftex = (x: Fr) => frac(x[0], x[1]);
const fval = (x: Fr) => x[0] / x[1];
/** 정수 계수 다항식(높은 차수부터)을 a에서 b까지 정적분한 값(정확한 분수) */
function integ(c: number[], a: number, b: number): Fr {
  const n = c.length - 1;
  let acc: Fr = [0, 1];
  c.forEach((ci, i) => {
    const k = n - i + 1;
    acc = fadd(acc, reduce(ci * (b ** k - a ** k), k));
  });
  return acc;
}
/** 분수 답을 E()로 끝맺기: 분수는 분자로 조사를 고른다 */
const endFr = (lead: string, x: Fr) => `$${lead}${ftex(x)}$${josa(Math.abs(x[0]), "이에요/예요").slice(String(Math.abs(x[0])).length)}`;
const I = (a: number | string, b: number | string, body: string, v = "x") => `\\int_{${a}}^{${b}} ${body}\\,d${v}`;
/** 인수 (x − a). a가 0이면 x */
const fac = (a: number, v = "x") => (a === 0 ? v : `(${v} ${signed(-a)})`);
const FRACTION_NOTE = "(답이 정수가 아니면 분수로 답하세요.)";

const set: PracticeSet = {
  conceptId: "h2-integral-application",
  templates: [
    {
      id: "position-change",
      title: "속도로 위치의 변화량 구하기",
      level: 1,
      make: (r) => {
        const [p, q, s] = [r.pick([1, 1, 2]), r.int(-4, 4), r.int(-5, 6)];
        need(q !== 0 || s !== 0);
        const v = r.bool(0.6) ? [3 * p, 2 * q, s] : [2 * (q || 1), s];
        const a = r.int(0, 2);
        const b = a + r.int(1, 3);
        const d = integ(v, a, b);
        need(d[1] === 1 && d[0] !== 0);
        const withStart = r.bool(0.4);
        const x0 = r.nonzero(-6, 9);
        const ans = withStart ? x0 + d[0] : d[0];
        need(ans !== 0);
        return numeric({
          prompt: withStart
            ? `수직선 위를 움직이는 점 P의 시각 $t$에서의 속도가 $v(t) = ${poly(v, "t")}$이고, $t = ${a}$일 때의 위치가 ${E(`$${num(x0)}$`)}. $t = ${b}$일 때 점 P의 위치를 구하세요.`
            : `수직선 위를 움직이는 점 P의 시각 $t$에서의 속도가 $v(t) = ${poly(v, "t")}$일 때, $t = ${a}$에서 $t = ${b}$까지 점 P의 위치의 변화량을 구하세요.`,
          answer: ans,
          hints: [`위치의 변화량은 $${I(a, b, "v(t)", "t")}$예요.`, withStart ? "나중 위치는 (처음 위치) + (위치의 변화량)이에요." : "속도의 부정적분에 위끝과 아래끝을 넣어 빼요."],
          explain: `위치의 변화량은 ${E(`$${I(a, b, `(${poly(v, "t")})`, "t")} = ${num(d[0])}$`)}.${withStart ? ` 그래서 $t = ${b}$일 때의 위치는 ${E(`$${num(x0)} ${signed(d[0])} = ${num(ans)}$`)}.` : ""}`,
        });
      },
    },
    {
      id: "area-above-axis",
      title: "x축 위에 있는 곡선 아래 넓이",
      level: 1,
      make: (r) => {
        const [p, q, s] = [r.pick([1, 1, 2]), r.int(-2, 3), r.int(1, 6)];
        need(q * q < 3 * p * s);
        const f = [3 * p, 2 * q, s];
        const a = r.int(-2, 1);
        const b = a + r.int(1, 3);
        const S = integ(f, a, b);
        return numeric({
          prompt: `${josa(`곡선 $y = ${poly(f)}$`, "과/와")} $x$축, 두 직선 $x = ${num(a)}$, ${josa(`$x = ${num(b)}$`, "으로/로")} 둘러싸인 부분의 넓이를 구하세요.`,
          answer: S[0],
          hints: ["이 곡선은 늘 $x$축 위에 있어요. 그러면 넓이는 정적분 그대로예요.", `$${I(a, b, `(${poly(f)})`)}$를 계산해요.`],
          explain: `이차식 $${poly(f)}$의 값은 늘 양수라서 곡선이 $x$축 위에 있어요. 넓이는 ${E(`$${I(a, b, `(${poly(f)})`)} = \\Big[${poly([p, q, s, 0])}\\Big]_{${a}}^{${b}} = ${num(S[0])}$`)}.`,
        });
      },
    },
    {
      id: "change-vs-distance",
      title: "위치의 변화량과 움직인 거리",
      level: 1,
      make: (r) => {
        const t1 = r.int(1, 4);
        const t2 = t1 + r.int(1, 4);
        const A = r.int(2, 15);
        const B = r.int(2, 15);
        need(A !== B);
        const fwdFirst = r.bool(0.7);
        const change = fwdFirst ? A - B : B - A;
        const say = (c: number, d: number) => `위치의 변화량 $${num(c)}$, 움직인 거리 $${num(d)}$`;
        return choice(r, {
          prompt: `수직선 위를 움직이는 점 P의 속도 $v(t)$의 그래프와 $t$축 사이의 넓이가, $${fwdFirst ? "v(t) > 0" : "v(t) < 0"}$인 $0 \\le t \\le ${t1}$에서는 ${A}, $${fwdFirst ? "v(t) < 0" : "v(t) > 0"}$인 $${t1} \\le t \\le ${t2}$에서는 ${josa(B, "이에요/예요")}. $t = 0$에서 $t = ${t2}$까지 점 P의 위치의 변화량과 움직인 거리는?`,
          correct: say(change, A + B),
          wrong: [say(A + B, A + B), say(-change, A + B), say(change, Math.abs(change)), say(A + B, Math.abs(change)), say(Math.abs(change), A + B)],
          hints: ["위치의 변화량은 뒤로 간 것을 빼고, 움직인 거리는 모두 더해요.", "$v(t) < 0$인 동안은 뒤로(음의 방향으로) 움직여요."],
          explain: `${fwdFirst ? `앞으로 ${A}만큼 갔다가 뒤로 ${B}만큼` : `뒤로 ${A}만큼 갔다가 앞으로 ${B}만큼`} 움직였어요. 위치의 변화량은 뒤로 간 것을 빼서 $${fwdFirst ? `${A} - ${B}` : `-${A} + ${B}`} = ${num(change)}$, 움직인 거리는 모두 더해서 ${E(`$${A} + ${B} = ${A + B}$`)}.`,
        });
      },
    },
    {
      id: "parabola-and-axis",
      title: "포물선과 x축으로 둘러싸인 넓이",
      level: 2,
      make: (r) => {
        const a = r.pick([1, 1, -1, -1, 2, 3, -2]);
        const p = r.int(-4, 2);
        const q = p + r.int(1, 4);
        const f = [a, -a * (p + q), a * p * q];
        const S = fabs(integ(f, p, q));
        const neg = f.map((x) => -x);
        return numeric({
          prompt: `${josa(`곡선 $y = ${poly(f)}$`, "과/와")} $x$축으로 둘러싸인 부분의 넓이를 구하세요. ${FRACTION_NOTE}`,
          answer: fval(S),
          hints: [`곡선이 $x$축과 만나는 점부터 찾아요. $${poly(f)} = 0$을 풀어요.`, a > 0 ? "두 교점 사이에서 곡선은 $x$축 아래에 있어요. 부호를 바꿔 적분해요." : "두 교점 사이에서 곡선은 $x$축 위에 있어요."],
          explain: `$${poly(f)} = ${a === 1 ? "" : a === -1 ? "-" : a}${fac(p)}${fac(q)}$이니 곡선은 $x = ${num(p)}$, $x = ${num(q)}$에서 $x$축과 만나요. 그 사이에서 곡선은 $x$축 ${a > 0 ? "아래" : "위"}에 있으니 넓이는 ${endFr(`${I(p, q, `(${poly(a > 0 ? neg : f)})`)} = `, S)}.`,
        });
      },
    },
    {
      id: "parabola-and-line",
      title: "포물선과 직선으로 둘러싸인 넓이",
      level: 2,
      make: (r) => {
        const up = r.bool(0.65);
        const al = r.int(-3, 1);
        const be = al + r.int(1, 4);
        const [m, n] = [r.nonzero(-3, 3), r.int(-4, 5)];
        const par = up ? [1, m - (al + be), n + al * be] : [-1, m + al + be, n - al * be];
        const lineC = [0, m, n];
        // 위 − 아래
        const top = up ? lineC.map((x, i) => x - par[i]) : par.map((x, i) => x - lineC[i]);
        const S = integ(top, al, be);
        need(S[0] > 0);
        const ln = linear([[m, "x"], [n, ""]]);
        return numeric({
          prompt: `${josa(`곡선 $y = ${poly(par)}$`, "과/와")} ${josa(`직선 $y = ${ln}$`, "으로/로")} 둘러싸인 부분의 넓이를 구하세요. ${FRACTION_NOTE}`,
          answer: fval(S),
          hints: ["두 식을 같다고 놓아 만나는 점의 $x$좌표를 구해요.", "두 교점 사이에서 (위에 있는 식) − (아래에 있는 식)을 적분해요."],
          explain: `${josa(`$${poly(par)} = ${ln}$`, "을/를")} 정리하면 $${fac(al)}${fac(be)} = 0$이니 $x = ${num(al)}$, $x = ${num(be)}$에서 만나요. 그 사이에서는 ${up ? "직선" : "곡선"}이 위에 있으니 넓이는 ${endFr(`${I(al, be, `(${poly(top)})`)} = `, S)}.`,
        });
      },
    },
    {
      id: "distance-turning",
      title: "되돌아오는 점이 움직인 거리",
      level: 2,
      make: (r) => {
        const d = r.pick([1, 2, 2, 3, 4]);
        const t0 = r.int(1, 4);
        const T = t0 + r.int(1, 3);
        const v = [-d, d * t0];
        const fwd = integ(v, 0, t0);
        const back = fabs(integ(v, t0, T));
        const total = fadd(fwd, back);
        need(total[1] === 1 && fwd[1] === 1);
        return numeric({
          prompt: `수직선 위를 움직이는 점 P의 시각 $t$에서의 속도가 $v(t) = ${d * t0} - ${d === 1 ? "" : d}t$일 때, $t = 0$에서 $t = ${T}$까지 점 P가 움직인 거리를 구하세요.`,
          answer: total[0],
          hints: [`$v(t) = 0$이 되는 $t = ${t0}$에서 운동 방향이 바뀌어요. 여기서 구간을 나눠요.`, "움직인 거리는 앞으로 간 거리와 뒤로 간 거리를 모두 더한 것이에요."],
          explain: `$0 \\le t \\le ${t0}$에서는 $v(t) \\ge 0$이고 그 뒤로는 $v(t) \\le 0$이에요. $${I(0, t0, "v(t)", "t")} = ${num(fwd[0])}$, $${I(t0, T, "v(t)", "t")} = ${num(-back[0])}$이니 움직인 거리는 ${E(`$${fwd[0]} + ${back[0]} = ${total[0]}$`)}. (위치의 변화량은 $${num(fwd[0] - back[0])}$이라 움직인 거리와 달라요.)`,
        });
      },
    },
    {
      id: "return-time",
      title: "출발점으로 돌아오는 시각",
      level: 2,
      make: (r) => {
        const k = r.int(1, 6);
        const kind = r.int(0, 3);
        const d = r.int(1, 3);
        const T = r.int(2, 6);
        const [v, pos, ans, solve] =
          kind === 0
            ? [`${2 * d * T} - ${4 * d}t`, `${2 * d * T}t - ${2 * d}t^2`, T, `${2 * d}t(${T} - t) = 0`]
            : kind === 1
              ? [`${2 * k}t - 3t^2`, `${k === 1 ? "" : k}t^2 - t^3`, k, `t^2(${k} - t) = 0`]
              : kind === 2
                ? [`3t^2 - ${2 * k}t`, `t^3 - ${k === 1 ? "" : k}t^2`, k, `t^2(t - ${k}) = 0`]
                : [`3t^2 - ${k * k}`, `t^3 - ${k * k === 1 ? "" : k * k}t`, k, `t(t + ${k})(t - ${k}) = 0`];
        return numeric({
          prompt: `수직선 위를 움직이는 점 P의 시각 $t$에서의 속도가 ${E(`$v(t) = ${v}$`)}. $t = 0$에 출발한 점 P가 출발점으로 다시 돌아오는 시각 $t$ ($t > 0$)를 구하세요.`,
          answer: ans,
          hints: ["출발점으로 돌아온다는 것은 위치의 변화량이 0이라는 뜻이에요.", "$\\int_0^t v(s)\\,ds = 0$이 되는 양수 $t$를 찾아요."],
          explain: `$t$초 동안의 위치의 변화량은 ${E(`$\\int_0^t v(s)\\,ds = ${pos}$`)}. 이 값이 0이면 $${solve}$이고, 양수인 것은 ${E(`$t = ${ans}$`)}. 앞으로 간 거리와 뒤로 간 거리가 같아지는 순간이에요.`,
        });
      },
    },
    {
      id: "distance-two-turns",
      title: "속도의 부호가 바뀔 때 움직인 거리",
      level: 3,
      make: (r) => {
        const p = r.int(1, 3);
        const q = p + r.int(1, 3);
        const m = (p + q) % 2 === 0 ? 3 : 6;
        const v = [m, -m * (p + q), m * p * q];
        const T = r.int(p + 1, q + 1);
        const cuts = [0, p, q, T].filter((x, i, arr) => x <= T && arr.indexOf(x) === i).sort((a, b) => a - b);
        const parts = cuts.slice(1).map((b, i) => ({ a: cuts[i], b, val: integ(v, cuts[i], b) }));
        need(parts.every((x) => x.val[1] === 1));
        const total = parts.reduce((s, x) => s + Math.abs(x.val[0]), 0);
        const change = parts.reduce((s, x) => s + x.val[0], 0);
        return numeric({
          prompt: `수직선 위를 움직이는 점 P의 시각 $t$에서의 속도가 $v(t) = ${poly(v, "t")}$일 때, $t = 0$에서 $t = ${T}$까지 점 P가 움직인 거리를 구하세요.`,
          answer: total,
          hints: [`인수분해하면 $v(t) = ${m}${fac(p, "t")}${fac(q, "t")}$. 부호가 바뀌는 곳에서 구간을 나눠요.`, "구간마다 정적분한 다음, 음수인 것은 부호를 바꿔 더해요."],
          explain: `$v(t) = ${m}${fac(p, "t")}${fac(q, "t")}$이라 $t = ${p}$${T > q ? `, $t = ${q}$` : ""}에서 부호가 바뀌어요. ${parts.map((x) => `$${I(x.a, x.b, "v(t)", "t")} = ${num(x.val[0])}$`).join(", ")}이니 움직인 거리는 ${E(`$${parts.map((x) => Math.abs(x.val[0])).join(" + ")} = ${total}$`)}. (위치의 변화량은 $${num(change)}$이라 움직인 거리와 달라요.)`,
        });
      },
    },
    {
      id: "cubic-and-line",
      title: "위아래가 바뀌는 두 부분의 넓이",
      level: 3,
      make: (r) => {
        const k = r.int(1, 3);
        const c = r.int(-3, 4);
        const slope = k * k + c;
        const cubic = [1, 0, c, 0];
        const top = [-1, 0, k * k, 0]; // 0 ≤ x ≤ k에서 (직선) − (곡선)
        const right = integ(top, 0, k);
        const left = fabs(integ(top, -k, 0));
        const S = fadd(right, left);
        const other = slope === 0 ? "$x$축" : `직선 $y = ${linear([[slope, "x"]])}$`;
        return numeric({
          prompt: `${josa(`곡선 $y = ${poly(cubic)}$`, "과/와")} ${other}${slope === 0 ? "으로" : "로"} 둘러싸인 두 부분의 넓이의 합을 구하세요. ${FRACTION_NOTE}`,
          answer: fval(S),
          hints: [`두 식을 같다고 놓으면 $x^3 - ${k * k === 1 ? "" : k * k}x = 0$이에요. 만나는 점이 세 개예요.`, "가운데 교점을 기준으로 위아래가 바뀌어요. 두 부분을 따로 구해 더해요."],
          explain: `$x^3 - ${k * k === 1 ? "" : k * k}x = x(x + ${k})(x - ${k}) = 0$이니 $x = -${k}$, $x = 0$, $x = ${k}$에서 만나요. $-${k} \\le x \\le 0$에서는 곡선이 위, $0 \\le x \\le ${k}$에서는 ${slope === 0 ? "$x$축" : "직선"}이 위에 있어요. 두 부분의 넓이는 각각 $${I(-k, 0, `(${poly(top.map((x) => -x))})`)} = ${ftex(left)}$, $${I(0, k, `(${poly(top)})`)} = ${ftex(right)}$이니 합은 ${endFr("", S)}. 나누지 않고 한꺼번에 적분하면 0이 나와 틀려요.`,
        });
      },
    },
    {
      id: "constant-from-area",
      title: "넓이로 상수 찾기",
      level: 3,
      make: (r) => {
        const a = r.pick([1, 1, 2, 3]);
        const k = r.int(1, 6);
        const S = reduce(a * k * k * k, 6);
        const A = a === 1 ? "" : String(a);
        const kind = r.int(0, 2);
        const [what, setup] =
          kind === 0
            ? [`곡선 $y = ${A}x^2$과 직선 $y = ${A}kx$ ($k > 0$)로`, `${I(0, "k", `(${A}kx - ${A}x^2)`)}`]
            : kind === 1
              ? [`곡선 $y = -${A}x^2 + ${A}kx$ ($k > 0$)와 $x$축으로`, `${I(0, "k", `(-${A}x^2 + ${A}kx)`)}`]
              : [`곡선 $y = ${A}x^2 - ${A}kx$ ($k > 0$)와 $x$축으로`, `${I(0, "k", `(${A}kx - ${A}x^2)`)}`];
        const general = frac(a, 6) === "1" ? "k^3" : `${frac(a, 6)}k^3`;
        return numeric({
          prompt: `${what} 둘러싸인 부분의 넓이가 $${ftex(S)}$일 때, 상수 $k$의 값을 구하세요.`,
          answer: k,
          hints: ["먼저 넓이를 $k$가 들어간 식으로 구해요. 교점의 $x$좌표는 0과 $k$예요.", "그 식이 주어진 넓이와 같다고 놓아요."],
          explain: `만나는 점의 $x$좌표는 0과 $k$예요. 넓이는 $${setup} = ${general}$이고, 이것이 $${ftex(S)}$이니 $k^3 = ${k * k * k}$, 곧 ${E(`$k = ${k}$`)}.`,
        });
      },
    },
  ],
};
export default set;
