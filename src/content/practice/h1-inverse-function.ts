import type { PracticeSet } from "@/content/types";
import { choice, josa, josaOnly, linear, need, num, numeric, paren, poly, range, signed } from "@/lib/practice";

/** "…$이에요/예요" */
const be = (tex: string) => josa(`$${tex}$`, "이에요/예요");
const lin = (a: number, b: number, v = "x") => linear([[a, v], [b, ""]]);
const INV = "f^{-1}";
const pt = (x: number, y: number) => `$(${num(x)}, ${num(y)})$`;
/** (x − b)/a 꼴: 분모는 양수로, 음수 부호는 분수 앞으로 */
const overTex = (top: string, a: number) => `${a < 0 ? "-" : ""}\\frac{${top}}{${Math.abs(a)}}`;

const set: PracticeSet = {
  conceptId: "h1-inverse-function",
  templates: [
    {
      id: "inverse-value",
      title: "역함수의 값",
      level: 1,
      make: (r) => {
        const a = r.pick([-4, -3, -2, 2, 3, 4, 5]);
        const b = r.nonzero(-7, 7);
        const t = r.nonzero(-5, 6);
        const K = a * t + b;
        need(K !== t);
        return numeric({
          prompt: `실수 전체에서 정의된 함수 $f(x) = ${lin(a, b)}$에 대하여 $${INV}(${num(K)})$의 값을 구하세요.`,
          answer: t,
          hints: [`$${INV}(${num(K)}) = k$이면 $f(k) = ${num(K)}$${josaOnly(K, "이에요/예요")}.`, `방정식 $${lin(a, b, "k")} = ${num(K)}$${josaOnly(K, "을/를")} 풀어요.`],
          explain: `$${INV}(${num(K)}) = k$라 하면 $f(k) = ${num(K)}$, 곧 ${be(`${lin(a, b, "k")} = ${num(K)}`)}. $${num(a)}k = ${num(K - b)}$에서 $k = ${num(t)}$이니 ${be(`${INV}(${num(K)}) = ${num(t)}`)}.`,
        });
      },
    },
    {
      id: "point-swap",
      title: "역함수의 그래프 위의 점",
      level: 1,
      make: (r) => {
        const s = r.nonzero(-7, 8);
        const t = r.nonzero(-7, 8);
        need(s !== t && s !== -t);
        return choice(r, {
          prompt: `함수 $y = f(x)$의 그래프가 점 ${pt(s, t)}${josaOnly(t, "을/를")} 지나요. 역함수 $y = ${INV}(x)$의 그래프가 반드시 지나는 점은 어느 것일까요?`,
          correct: pt(t, s),
          wrong: [pt(s, t), pt(-s, -t), pt(-t, -s), pt(s, -t), pt(-s, t)],
          hints: [`그래프가 ${pt(s, t)}${josaOnly(t, "을/를")} 지나면 $f(${num(s)}) = ${num(t)}$${josaOnly(t, "이에요/예요")}.`, "역함수는 넣는 수와 나오는 수가 서로 바뀌어요."],
          explain: `$f(${num(s)}) = ${num(t)}$이니 ${be(`${INV}(${num(t)}) = ${num(s)}`)}. 그래서 역함수의 그래프는 좌표를 맞바꾼 점 ${pt(t, s)}${josaOnly(s, "을/를")} 지나요. 두 점은 직선 $y = x$에 대하여 대칭이에요.`,
        });
      },
    },
    {
      id: "table",
      title: "화살표 뒤집기",
      level: 1,
      make: (r) => {
        const n = r.pick([4, 5]);
        const X = range(1, n);
        const f = r.shuffle(X);
        const k = r.pick(X);
        const m = r.pick(X);
        const inv = f.indexOf(k) + 1;
        need(inv !== k && f[m - 1] !== m && m !== inv && f.filter((v, i) => v === i + 1).length <= 1);
        return numeric({
          prompt: `$X = \\{${X.join(", ")}\\}$에서 $X$로의 일대일대응 $f$가 ${X.map((x) => `$f(${x}) = ${f[x - 1]}$`).join(", ")}${josaOnly(f[n - 1], "이에요/예요")}. $${INV}(${k}) + f(${m})$의 값을 구하세요.`,
          answer: inv + f[m - 1],
          hints: [`$${INV}(${k})$${josaOnly(k, "은/는")} 함숫값이 ${k}인 원소예요. $f(\\square) = ${k}$인 $\\square$를 찾아요.`, `$f(${inv}) = ${k}$`],
          explain: `$f(${inv}) = ${k}$이니 ${be(`${INV}(${k}) = ${inv}`)}. 또 $f(${m}) = ${f[m - 1]}$이니 ${be(`${INV}(${k}) + f(${m}) = ${inv} + ${f[m - 1]} = ${inv + f[m - 1]}`)}.`,
        });
      },
    },
    {
      id: "inverse-expression",
      title: "역함수의 식 구하기",
      level: 2,
      make: (r) => {
        const a = r.pick([-5, -4, -3, -2, 2, 3, 4, 5]);
        const b = r.nonzero(-8, 8);
        const xb = linear([[1, "x"], [-b, ""]]);
        const yb = linear([[1, "y"], [-b, ""]]);
        return choice(r, {
          prompt: `함수 $f(x) = ${lin(a, b)}$의 역함수 $${INV}(x)$의 식은 어느 것일까요?`,
          correct: `$${overTex(xb, a)}$`,
          wrong: [
            `$${overTex(linear([[1, "x"], [b, ""]]), a)}$`,
            `$${overTex(xb, -a)}$`,
            `$\\frac{1}{${lin(a, b)}}$`,
            `$${lin(a, -b)}$`,
            `$${lin(-a, -b)}$`,
          ],
          hints: [`$y = ${lin(a, b)}$${josaOnly(b, "을/를")} $x$에 대하여 풀어요.`, "그다음 $x$와 $y$를 서로 바꿔요."],
          explain: `$y = ${lin(a, b)}$에서 $${num(a)}x = ${yb}$, 곧 $x = ${overTex(yb, a)}$. $x$와 $y$를 서로 바꾸면 역함수의 식이 나와요: $y = ${overTex(xb, a)}$. $\\frac{1}{f(x)}$과는 전혀 다른 식이에요.`,
        });
      },
    },
    {
      id: "constant-from-inverse",
      title: "역함수의 값으로 상수 정하기",
      level: 2,
      make: (r) => {
        const a = r.pick([-4, -3, -2, 2, 3, 4, 5]);
        const k = r.nonzero(-9, 9);
        const n = r.nonzero(-4, 5);
        const m = a * n + k;
        need(m !== n && m !== k);
        return numeric({
          prompt: `함수 $f(x) = ${lin(a, 0)} + k$에 대하여 $${INV}(${num(m)}) = ${num(n)}$일 때, 상수 $k$의 값을 구하세요.`,
          answer: k,
          hints: [`$${INV}(${num(m)}) = ${num(n)}$${josaOnly(n, "은/는")} $f(${num(n)}) = ${num(m)}$${josaOnly(m, "과/와")} 같은 말이에요.`, `$f(${num(n)}) = ${num(a)} \\times ${paren(n)} + k$`],
          explain: `$${INV}(${num(m)}) = ${num(n)}$이면 ${be(`f(${num(n)}) = ${num(m)}`)}. $${num(a)} \\times ${paren(n)} + k = ${num(m)}$에서 ${be(`k = ${num(m)} - ${paren(a * n)} = ${num(k)}`)}.`,
        });
      },
    },
    {
      id: "half-square",
      title: "반쪽 포물선의 역함수의 값",
      level: 2,
      make: (r) => {
        const c = r.int(-6, 9);
        const t = r.int(1, 8);
        const K = t * t + c;
        need(K !== t);
        const fT = `x^2 ${signed(c)}`.trim();
        return numeric({
          prompt: `함수 $f(x) = ${fT}$ $(x \\ge 0)$의 역함수를 $g$라 할 때, $g(${num(K)})$의 값을 구하세요.`,
          answer: t,
          hints: [`$g(${num(K)}) = a$이면 $f(a) = ${num(K)}$${josaOnly(K, "이에요/예요")}.`, "정의역이 $x \\ge 0$이니 $a$는 0 이상이에요."],
          explain: `$g(${num(K)}) = a$라 하면 $f(a) = ${num(K)}$, 곧 ${be(`a^2 = ${num(K - c)}`)}. 정의역이 $x \\ge 0$이라 $a \\ge 0$이니 $a = ${t}$, 곧 ${be(`g(${num(K)}) = ${t}`)}.`,
        });
      },
    },
    {
      id: "undo",
      title: "되돌리면 제자리",
      level: 2,
      make: (r) => {
        const a = r.pick([-4, -3, -2, 2, 3, 4, 5]);
        const b = r.nonzero(-9, 9);
        const k = r.nonzero(-9, 12);
        const m = r.nonzero(-9, 12);
        need(k !== m && k + m !== 0);
        return numeric({
          prompt: `실수 전체에서 정의된 함수 $f(x) = ${lin(a, b)}$에 대하여 $(${INV} \\circ f)(${num(k)}) + (f \\circ ${INV})(${num(m)})$의 값을 구하세요.`,
          answer: k + m,
          hints: [`$f$와 $${INV}$를 이으면 항등함수가 돼요.`, `$${INV}(f(x)) = x$, $f(${INV}(x)) = x$`],
          explain: `$${INV} \\circ f$와 $f \\circ ${INV}$는 모두 넣은 수를 그대로 내놓는 항등함수예요. 그래서 $(${INV} \\circ f)(${num(k)}) = ${num(k)}$, $(f \\circ ${INV})(${num(m)}) = ${num(m)}$이고, 합은 ${be(`${num(k)} + ${paren(m)} = ${num(k + m)}`)}. $f$의 식은 계산할 필요가 없어요.`,
        });
      },
    },
    {
      id: "two-conditions",
      title: "두 조건으로 식 찾기",
      level: 3,
      make: (r) => {
        const a = r.pick([-3, -2, 2, 3, 4]);
        const b = r.nonzero(-7, 7);
        const p = r.nonzero(-4, 5);
        const s = r.nonzero(-4, 5);
        need(p !== s && p !== 1 && s !== 1 && a + b !== 0);
        const q = a * p + b;
        const rr = a * s + b;
        need(rr !== s);
        return numeric({
          prompt: `함수 $f(x) = ax + b$에 대하여 $f(${num(p)}) = ${num(q)}$, $${INV}(${num(rr)}) = ${num(s)}$${josaOnly(s, "이에요/예요")}. 상수 $a$, $b$의 합 $a + b$의 값을 구하세요.`,
          answer: a + b,
          hints: [`$${INV}(${num(rr)}) = ${num(s)}$${josaOnly(s, "은/는")} $f(${num(s)}) = ${num(rr)}$${josaOnly(rr, "과/와")} 같은 말이에요.`, `$${linear([[p, "a"], [1, "b"]])} = ${num(q)}$, $${linear([[s, "a"], [1, "b"]])} = ${num(rr)}$${josaOnly(rr, "을/를")} 연립해요.`],
          explain: `$${INV}(${num(rr)}) = ${num(s)}$이면 ${be(`f(${num(s)}) = ${num(rr)}`)}. 그래서 $${linear([[p, "a"], [1, "b"]])} = ${num(q)}$, $${linear([[s, "a"], [1, "b"]])} = ${num(rr)}$${josaOnly(rr, "이에요/예요")}. 두 식을 풀면 $a = ${num(a)}$, $b = ${num(b)}$이고 ${be(`a + b = ${num(a + b)}`)}.`,
        });
      },
    },
    {
      id: "composite-inverse",
      title: "합성함수와 역함수",
      level: 3,
      make: (r) => {
        const a = r.pick([-3, -2, 2, 3, 4]);
        const b = r.nonzero(-5, 5);
        const c = r.pick([-3, -2, 2, 3, 5]);
        const d = r.nonzero(-6, 6);
        const fT = lin(a, b);
        const gT = lin(c, d);
        if (r.bool()) {
          const t = r.nonzero(-4, 5);
          const mid = a * t + b;
          const K = c * mid + d;
          need(K !== t && mid !== t);
          return numeric({
            prompt: `두 함수 $f(x) = ${fT}$, $g(x) = ${gT}$에 대하여 $(g \\circ f)^{-1}(${num(K)})$의 값을 구하세요.`,
            answer: t,
            hints: [`$(g \\circ f)^{-1}(${num(K)}) = k$이면 $g(f(k)) = ${num(K)}$${josaOnly(K, "이에요/예요")}.`, `마지막에 지난 $g$부터 되돌려요. $g(\\square) = ${num(K)}$인 $\\square$를 먼저 찾아요.`],
            explain: `$(g \\circ f)^{-1}(${num(K)}) = k$라 하면 ${be(`g(f(k)) = ${num(K)}`)}. $${lin(c, d, "t")} = ${num(K)}$에서 $t = ${num(mid)}$이니 ${be(`f(k) = ${num(mid)}`)}. 다시 $${lin(a, b, "k")} = ${num(mid)}$에서 ${be(`k = ${num(t)}`)}. 나중에 지난 $g$를 먼저 되돌리는 것이 $(g \\circ f)^{-1} = ${INV} \\circ g^{-1}$라는 뜻이에요.`,
          });
        }
        const k = r.nonzero(-4, 5);
        const gk = c * k + d;
        need((gk - b) % a === 0);
        const ans = (gk - b) / a;
        need(ans !== k && ans !== gk);
        return numeric({
          prompt: `두 함수 $f(x) = ${fT}$, $g(x) = ${gT}$에 대하여 $(${INV} \\circ g)(${num(k)})$의 값을 구하세요.`,
          answer: ans,
          hints: [`${be(`(${INV} \\circ g)(${num(k)}) = ${INV}(g(${num(k)}))`)}. 먼저 $g(${num(k)})$의 값을 구해요.`, `$${INV}(${num(gk)}) = t$이면 $f(t) = ${num(gk)}$${josaOnly(gk, "이에요/예요")}.`],
          explain: `$g(${num(k)}) = ${num(gk)}$이니 구하는 값은 ${be(`${INV}(${num(gk)})`)}. $${INV}(${num(gk)}) = t$라 하면 $f(t) = ${num(gk)}$, 곧 $${lin(a, b, "t")} = ${num(gk)}$에서 ${be(`t = ${num(ans)}`)}.`,
        });
      },
    },
    {
      id: "restricted-domain",
      title: "역함수가 존재하는 정의역",
      level: 3,
      make: (r) => {
        const p = r.nonzero(-4, 5);
        const d = r.int(1, 3);
        const c = r.int(-6, 12);
        const q = d * d + c - p * p;
        const ans = p + d;
        const fT = poly([1, -2 * p, c]);
        const sq = `(${linear([[1, "x"], [-p, ""]])})^2 ${signed(c - p * p)}`.trim();
        const aSq = `(${linear([[1, "a"], [-p, ""]])})^2`;
        return numeric({
          prompt: `$X = \\{x \\mid x \\ge a\\}$에서 $Y = \\{y \\mid y \\ge ${num(q)}\\}$${josaOnly(q, "으로/로")}의 함수 $f(x) = ${fT}$의 역함수가 존재할 때, 상수 $a$의 값을 구하세요.`,
          answer: ans,
          hints: ["역함수가 존재하려면 $f$가 일대일대응이어야 해요.", `${be(`f(x) = ${sq}`)}. 일대일함수이려면 $a \\ge ${num(p)}$, 치역이 공역과 같으려면 $f(a) = ${num(q)}$`],
          explain: `$f(x) = ${sq}$의 그래프는 꼭짓점의 $x$좌표가 $${num(p)}$인 포물선이라, 일대일함수이려면 $a \\ge ${num(p)}$이어야 해요. 이때 치역은 $\\{y \\mid y \\ge f(a)\\}$이니 $f(a) = ${num(q)}$, 곧 ${be(`${aSq} = ${d * d}`)}. $a \\ge ${num(p)}$이니 $${linear([[1, "a"], [-p, ""]])} = ${d}$, 곧 ${be(`a = ${num(ans)}`)}.`,
        });
      },
    },
  ],
};
export default set;
