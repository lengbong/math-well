import type { PracticeSet } from "@/content/types";
import { choice, divisors, frac, josa, josaOnly, linear, need, num, numeric, paren, pickOne, signed } from "@/lib/practice";

/** "…$이에요/예요" */
const be = (tex: string) => josa(`$${tex}$`, "이에요/예요");
const xm = (p: number) => linear([[1, "x"], [-p, ""]]);
/** k/(x − p) + q */
const ratTex = (k: number, p: number, q: number) => `${k < 0 ? "-" : ""}\\frac{${Math.abs(k)}}{${xm(p)}} ${signed(q)}`.trim();
/** 분자가 수인 분수: 음수 부호는 앞으로 */
const over = (n: number, den: string) => `${n < 0 ? "-" : ""}\\frac{${Math.abs(n)}}{${den}}`;
const fac = (a: number) => (a === 0 ? "x" : `(${linear([[1, "x"], [a, ""]])})`);
const pt = (x: number, y: number) => `$(${num(x)}, ${num(y)})$`;
/** k/d (d는 0이 아닌 정수): 분모 1은 숨기고 음수 부호는 앞으로 */
const kOver = (d: number) => (Math.abs(d) === 1 ? (d < 0 ? "-k" : "k") : `${d < 0 ? "-" : ""}\\frac{k}{${Math.abs(d)}}`);
const QUADS = ["제1사분면", "제2사분면", "제3사분면", "제4사분면"];
const quadOf = (x: number, y: number): number => (x > 0 ? (y > 0 ? 0 : 3) : y > 0 ? 1 : 2);

const set: PracticeSet = {
  conceptId: "h1-rational-function",
  templates: [
    {
      id: "asymptotes",
      title: "점근선 읽기",
      level: 1,
      make: (r) => {
        const k = r.nonzero(-6, 6);
        const p = r.nonzero(-7, 7);
        const q = r.nonzero(-7, 7);
        need(p !== q && p !== -q && Math.abs(k) !== Math.abs(q));
        const as = (a: number, b: number) => `$x = ${num(a)}$, $y = ${num(b)}$`;
        return choice(r, {
          prompt: `유리함수 $y = ${ratTex(k, p, q)}$의 그래프의 점근선은 어느 것일까요?`,
          correct: as(p, q),
          wrong: [as(-p, q), as(p, -q), as(-p, -q), as(q, p), as(p, k)],
          hints: ["세로 점근선은 분모를 0으로 만드는 $x$의 값에서 생겨요.", "가로 점근선은 분수 뒤에 더해진 수가 정해요."],
          explain: `분모 ${josa(`$${xm(p)}$`, "이/가")} 0이 되는 $x = ${num(p)}$에서 값이 없으니 세로 점근선은 ${be(`x = ${num(p)}`)}. $\\frac{${Math.abs(k)}}{${xm(p)}}$${josaOnly(Math.abs(k), "은/는")} 0이 될 수 없으니 $y$는 $${num(q)}$에 가까워지기만 해요. 가로 점근선은 ${be(`y = ${num(q)}`)}.`,
        });
      },
    },
    {
      id: "value",
      title: "곡선 위의 점",
      level: 1,
      make: (r) => {
        const k = r.pick([-12, -8, -6, -4, -3, -2, 2, 3, 4, 6, 8, 10, 12]);
        const p = r.nonzero(-5, 5);
        const q = r.nonzero(-5, 5);
        const d = r.pick(divisors(Math.abs(k))) * r.pick([-1, 1]);
        const x = p + d;
        const ans = k / d + q;
        need(Math.abs(d) !== 1 || r.bool(0.3));
        return numeric({
          prompt: `유리함수 $y = ${ratTex(k, p, q)}$의 그래프에서 $x = ${num(x)}$일 때 $y$의 값을 구하세요.`,
          answer: ans,
          hints: [`${josa(`$x = ${num(x)}$`, "을/를")} 넣으면 분모는 ${be(`${num(x)} - ${paren(p)} = ${num(d)}`)}.`, "분수를 먼저 계산한 다음 뒤의 수를 더해요."],
          explain: `분모는 $${num(x)} - ${paren(p)} = ${num(d)}$이니 분수 부분은 ${be(`${num(k)} \\div ${paren(d)} = ${num(k / d)}`)}. 여기에 $${num(q)}$${josaOnly(q, "을/를")} 더하면 ${be(`y = ${num(k / d)} + ${paren(q)} = ${num(ans)}`)}.`,
        });
      },
    },
    {
      id: "translation",
      title: "평행이동한 그래프의 식",
      level: 1,
      make: (r) => {
        const k = r.nonzero(-6, 6);
        const m = r.nonzero(-6, 6);
        const n = r.nonzero(-6, 6);
        need(m !== n && m !== -n);
        const t = (p: number, q: number) => `$y = ${ratTex(k, p, q)}$`;
        return choice(r, {
          prompt: `$y = ${over(k, "x")}$의 그래프를 $x$축의 방향으로 $${num(m)}$만큼, $y$축의 방향으로 $${num(n)}$만큼 평행이동한 그래프의 식은 어느 것일까요?`,
          correct: t(m, n),
          wrong: [t(-m, n), t(m, -n), t(-m, -n), t(n, m)],
          hints: ["$x$축의 방향으로 $p$만큼 옮기면 $x$ 자리에 $x - p$가 들어가요.", "$y$축의 방향으로 $q$만큼 옮기면 뒤에 $q$가 더해져요."],
          explain: `$x$ 자리에 $x - ${paren(m)}$${josaOnly(m, "을/를")} 넣고 뒤에 $${num(n)}$${josaOnly(n, "을/를")} 더하면 $y = ${ratTex(k, m, n)}$. 점근선도 함께 옮겨져 $x = ${num(m)}$, ${be(`y = ${num(n)}`)}.`,
        });
      },
    },
    {
      id: "add-subtract",
      title: "유리식의 덧셈과 뺄셈",
      level: 2,
      make: (r) => {
        const a = r.int(-5, 5);
        const b = r.int(-5, 5);
        need(a !== b && a + b !== 0);
        const den = b === 0 ? `${fac(b)}${fac(a)}` : `${fac(a)}${fac(b)}`;
        const minus = r.bool(0.6);
        const f1 = `\\frac{1}{${linear([[1, "x"], [a, ""]])}}`;
        const f2 = `\\frac{1}{${linear([[1, "x"], [b, ""]])}}`;
        const sumTop = linear([[2, "x"], [a + b, ""]]);
        const t = (top: string | number) => (typeof top === "number" ? `$${over(top, den)}$` : `$\\frac{${top}}{${den}}$`);
        return choice(r, {
          prompt: `$${f1} ${minus ? "-" : "+"} ${f2}$${josaOnly(1, "을/를")} 계산하면 어느 것일까요?`,
          correct: minus ? t(b - a) : t(sumTop),
          wrong: minus ? [t(a - b), t(sumTop), t(1), `$${over(b - a, sumTop)}$`, "$0$"] : [t(2), t(a + b), `$\\frac{2}{${sumTop}}$`, t(b - a), t(linear([[1, "x"], [a + b, ""]]))],
          hints: [`분모를 ${josa(`$${den}$`, "으로/로")} 통분해요.`, minus ? "뒤 분수의 분자를 뺄 때 괄호를 쳐서 부호를 조심해요." : "통분한 뒤 분자끼리 더해요."],
          explain: minus
            ? `통분하면 $\\frac{${fac(b)} - ${fac(a)}}{${den}}$. 분자는 $${linear([[1, "x"], [b, ""]])} - ${fac(a)} = ${num(b - a)}$이니 답은 $${over(b - a, den)}$.`
            : `통분하면 $\\frac{${fac(b)} + ${fac(a)}}{${den}}$. 분자는 $${linear([[1, "x"], [b, ""]])} + ${linear([[1, "x"], [a, ""]])} = ${sumTop}$이니 답은 $\\frac{${sumTop}}{${den}}$.`,
        });
      },
    },
    {
      id: "standard-form",
      title: "분수 꼴을 표준형으로",
      level: 2,
      make: (r) => {
        const a = r.pick([-3, -2, 2, 3, 4]);
        const c = r.nonzero(-5, 5);
        const k = r.nonzero(-7, 7);
        const b = k + a * c;
        need(b !== 0);
        const top = linear([[a, "x"], [b, ""]]);
        const bot = linear([[1, "x"], [c, ""]]);
        const ans = k - c + a;
        return numeric({
          prompt: `유리함수 $y = \\frac{${top}}{${bot}}$${josaOnly(b, "을/를")} $y = \\frac{k}{x - p} + q$ 꼴로 고칠 때, 상수 $k$, $p$, $q$의 합 $k + p + q$의 값을 구하세요.`,
          answer: ans,
          hints: [`분자를 분모로 나눠요. $${top} = ${num(a)}(${bot}) + \\square$`, "몫이 $q$, 나머지가 $k$예요."],
          explain: `$${top} = ${num(a)}(${bot}) ${signed(k)}$이니 $y = ${over(k, bot)} ${signed(a)}$. 그래서 $k = ${num(k)}$, $p = ${num(-c)}$, $q = ${num(a)}$이고 ${be(`k + p + q = ${num(ans)}`)}.`,
        });
      },
    },
    {
      id: "find-k",
      title: "점근선과 한 점으로 k 구하기",
      level: 2,
      make: (r) => {
        const p = r.nonzero(-5, 5);
        const q = r.nonzero(-5, 5);
        const dx = r.nonzero(-4, 4);
        const dy = r.nonzero(-5, 5);
        const k = dx * dy;
        need(Math.abs(k) >= 2);
        const [s, t] = [p + dx, q + dy];
        return numeric({
          prompt: `유리함수 $y = \\frac{k}{${xm(p)}} ${signed(q)}$의 그래프가 점 ${pt(s, t)}${josaOnly(t, "을/를")} 지날 때, 상수 $k$의 값을 구하세요.`,
          answer: k,
          hints: [`$x = ${num(s)}$, ${josa(`$y = ${num(t)}$`, "을/를")} 식에 넣어요.`, `분모는 $${num(s)} - ${paren(p)} = ${num(dx)}$`],
          explain: `점 ${pt(s, t)}의 좌표를 넣으면 ${be(`${num(t)} = ${kOver(dx)} ${signed(q)}`)}. $${kOver(dx)} = ${num(dy)}$이니 ${be(`k = ${num(k)}`)}.`,
        });
      },
    },
    {
      id: "telescoping",
      title: "조각 모으기",
      level: 2,
      make: (r) => {
        const n = r.int(4, 24);
        const head = "\\frac{1}{1 \\times 2} + \\frac{1}{2 \\times 3} + \\frac{1}{3 \\times 4} + \\cdots";
        const why = `$\\frac{1}{k(k + 1)} = \\frac{1}{k} - \\frac{1}{k + 1}$이라서 이웃한 항끼리 지워져요.`;
        if (r.bool()) {
          return numeric({
            prompt: `$${head} + \\frac{1}{${n} \\times ${n + 1}}$의 값을 분수로 답하세요.`,
            answer: n / (n + 1),
            hints: ["$\\frac{1}{1 \\times 2} = 1 - \\frac{1}{2}$, $\\frac{1}{2 \\times 3} = \\frac{1}{2} - \\frac{1}{3}$처럼 조각마다 뺄셈으로 고쳐요.", "가운데 항들이 둘씩 지워져요."],
            explain: `${why} 남는 것은 맨 앞과 맨 뒤뿐이라 합은 $1 - \\frac{1}{${n + 1}} = ${frac(n, n + 1)}$${josaOnly(n, "이에요/예요")}.`,
          });
        }
        return numeric({
          prompt: `$${head}$처럼 분모가 이웃한 두 자연수의 곱인 조각을 앞에서부터 차례로 더해요. 합이 $${frac(n, n + 1)}$${josaOnly(n, "이/가")} 되려면 조각을 모두 몇 개 더해야 할까요?`,
          answer: n,
          unit: "개",
          hints: ["$\\frac{1}{1 \\times 2} = 1 - \\frac{1}{2}$, $\\frac{1}{2 \\times 3} = \\frac{1}{2} - \\frac{1}{3}$처럼 조각마다 뺄셈으로 고쳐요.", "조각 $n$개의 합은 $1 - \\frac{1}{n + 1}$이에요."],
          explain: `${why} 조각 $n$개의 합은 $1 - \\frac{1}{n + 1}$이에요. $1 - \\frac{1}{n + 1} = ${frac(n, n + 1)}$에서 $n + 1 = ${n + 1}$이니 조각은 ${n}개예요.`,
        });
      },
    },
    {
      id: "quadrant",
      title: "지나지 않는 사분면",
      level: 3,
      make: (r) => {
        const k = r.nonzero(-6, 6);
        const p = r.nonzero(-4, 4);
        const q = r.nonzero(-4, 4);
        const f = (x: number) => k / (x - p) + q;
        const x0 = p - k / q;
        need(Math.abs(x0) > 1e-9);
        const cuts = [...new Set([0, p, x0])].sort((a, b) => a - b);
        const tests = [cuts[0] - 1, ...cuts.slice(1).map((c, i) => (c + cuts[i]) / 2), cuts[cuts.length - 1] + 1];
        const hit = new Set(tests.map((x) => quadOf(x, f(x))));
        const miss = [0, 1, 2, 3].filter((i) => !hit.has(i));
        need(miss.length === 1);
        const y0 = frac(q * p - k, p);
        const where = k > 0 ? "오른쪽 위와 왼쪽 아래" : "왼쪽 위와 오른쪽 아래";
        return pickOne({
          prompt: `유리함수 $y = ${ratTex(k, p, q)}$의 그래프가 **지나지 않는** 사분면은 어디일까요?`,
          choices: QUADS,
          correct: QUADS[miss[0]],
          hints: [`점근선 $x = ${num(p)}$, ${josa(`$y = ${num(q)}$`, "이/가")} 평면을 네 칸으로 나눠요. 곡선이 어느 두 칸에 놓이는지 봐요.`, "$x = 0$일 때의 $y$의 값($y$축과 만나는 점)도 구해 봐요."],
          explain: `점근선은 $x = ${num(p)}$, $y = ${num(q)}$이고, 분자가 ${k > 0 ? "양수" : "음수"}라서 곡선은 두 점근선이 만나는 점 ${pt(p, q)}의 ${where} 칸에 놓여요. $y$축과는 $y = ${y0}$인 점에서, $x$축과는 $x = ${frac(p * q - k, q)}$인 점에서 만나요. 이것을 바탕으로 그려 보면 ${QUADS[miss[0]]}만 지나지 않아요.`,
        });
      },
    },
    {
      id: "boss-abc",
      title: "점근선으로 식 되찾기",
      level: 3,
      make: (r) => {
        const P = r.nonzero(-4, 5);
        const Q = r.nonzero(-4, 5);
        const dx = r.nonzero(-3, 3);
        const dy = r.nonzero(-4, 4);
        const k = dx * dy;
        const [s, t] = [P + dx, Q + dy];
        const [a, b, c] = [Q, k - Q * P, -P];
        need(b !== 0 && a + b + c !== 0);
        return numeric({
          prompt: `유리함수 $y = \\frac{ax + b}{x + c}$의 그래프의 점근선이 $x = ${num(P)}$, $y = ${num(Q)}$이고, 그래프가 점 ${pt(s, t)}${josaOnly(t, "을/를")} 지나요. 상수 $a$, $b$, $c$의 합 $a + b + c$의 값을 구하세요.`,
          answer: a + b + c,
          hints: [`점근선을 보고 $y = \\frac{k}{${xm(P)}} ${signed(Q)}$${josaOnly(Q, "으로/로")} 놓아요.`, `점 ${pt(s, t)}의 좌표를 넣어 $k$를 구한 다음 통분해요.`],
          explain: `점근선이 $x = ${num(P)}$, $y = ${num(Q)}$이니 $y = \\frac{k}{${xm(P)}} ${signed(Q)}$${josaOnly(Q, "으로/로")} 놓아요. 점 ${pt(s, t)}의 좌표를 넣으면 $${kOver(dx)} = ${num(dy)}$이니 ${be(`k = ${num(k)}`)}. 통분하면 $y = \\frac{${num(k)} ${Q > 0 ? "+" : "-"} ${Math.abs(Q) === 1 ? "" : Math.abs(Q)}(${xm(P)})}{${xm(P)}} = \\frac{${linear([[a, "x"], [b, ""]])}}{${xm(P)}}$. 그래서 $a = ${num(a)}$, $b = ${num(b)}$, $c = ${num(c)}$이고 ${be(`a + b + c = ${num(a + b + c)}`)}.`,
        });
      },
    },
  ],
};
export default set;
