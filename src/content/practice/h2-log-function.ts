import type { PracticeSet } from "@/content/types";
import { choice, josa, josaOnly, linear, need, num, numeric, paren, poly, signed, type Rng } from "@/lib/practice";

/** 밑: inv면 1/b */
interface Base {
  b: number;
  inv: boolean;
}
const baseTex = (a: Base) => (a.inv ? `\\frac{1}{${a.b}}` : `${a.b}`);
const lg = (a: Base, arg: string | number) => `\\log_{${baseTex(a)}} ${arg}`;
const pickBase = (r: Rng, bs: number[] = [2, 3], invP = 0.4): Base => ({ b: r.pick(bs), inv: r.bool(invP) });
/** log_a(b^e) */
const logOfPower = (a: Base, e: number) => (a.inv ? -e : e);
/** log_a(x − m) + n */
const fn = (a: Base, m: number, n: number) => `${m === 0 ? lg(a, "x") : `\\log_{${baseTex(a)}}(${linear([[1, "x"], [-m, ""]])})`} ${signed(n)}`.trim();
const pt = (x: number | string, y: number | string) => `(${typeof x === "number" ? num(x) : x},\\ ${typeof y === "number" ? num(y) : y})`;
/** a^e 를 식으로 */
const powTex = (a: Base, e: number | string) => (a.inv ? `\\left(\\frac{1}{${a.b}}\\right)^{${e}}` : `${a.b}^{${e}}`);

const set: PracticeSet = {
  conceptId: "h2-log-function",
  templates: [
    {
      id: "point-on-graph",
      title: "지나는 점 찾기",
      level: 1,
      make: (r) => {
        const a = pickBase(r, [2, 3, 4, 5, 6], 0.3);
        const e = r.int(a.inv ? 1 : 2, 6);
        const k = a.b ** e;
        need(k <= 300);
        const c = logOfPower(a, e);
        return numeric({
          prompt: `로그함수 $y = ${lg(a, "x")}$의 그래프가 점 $(k,\\ ${num(c)})$${josaOnly(Math.abs(c), "을/를")} 지나요. $k$의 값을 구하세요.`,
          answer: k,
          hints: [`점의 좌표를 넣어 식을 세워요: $${lg(a, "k")} = ${num(c)}$`, "$\\log_{a} k = c$이면 $k = a^{c}$이에요."],
          explain: `$${lg(a, "k")} = ${num(c)}$이면 ${josa(`$k = ${powTex(a, num(c))} = ${k}$`, "이에요/예요")}.${a.inv ? " 밑이 분수이고 지수가 음수이면 뒤집어서 곱해요." : ""}`,
        });
      },
    },
    {
      id: "function-value",
      title: "함숫값 구하기",
      level: 1,
      make: (r) => {
        const a = pickBase(r, [2, 3, 5], 0.3);
        const e = r.int(1, 4);
        const [m, n] = [r.nonzero(-5, 5), r.nonzero(-4, 4)];
        const inner = a.b ** e;
        const p = m + inner;
        const ans = logOfPower(a, e) + n;
        need(inner <= 81 && ans !== 0 && p !== 0);
        return numeric({
          prompt: `함수 $y = ${fn(a, m, n)}$에서 $x = ${num(p)}$일 때 $y$의 값을 구하세요.`,
          answer: ans,
          hints: ["괄호 안(진수)부터 계산해요.", `$${lg(a, inner)}$의 값을 먼저 구해요.`],
          explain: `진수는 ${josa(`$${num(p)} - ${paren(m)} = ${inner}$`, "이에요/예요")}. ${josa(`$${lg(a, inner)} = ${num(logOfPower(a, e))}$`, "이므로/므로")} ${josa(`$y = ${num(logOfPower(a, e))} ${signed(n)} = ${num(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "domain-asymptote",
      title: "정의역과 점근선",
      level: 1,
      make: (r) => {
        const a = pickBase(r, [2, 3, 5]);
        const [m, n] = [r.nonzero(-6, 6), r.nonzero(-6, 6)];
        need(m !== n && m !== -n);
        const f = fn(a, m, n);
        const inner = linear([[1, "x"], [-m, ""]]);
        if (r.bool())
          return choice(r, {
            prompt: `함수 $y = ${f}$의 정의역은?`,
            correct: `$\\{x \\mid x > ${num(m)}\\}$`,
            wrong: [`$\\{x \\mid x > ${num(-m)}\\}$`, `$\\{x \\mid x < ${num(m)}\\}$`, `$\\{x \\mid x > ${num(n)}\\}$`, "$\\{x \\mid x > 0\\}$", `$\\{x \\mid x \\ge ${num(m)}\\}$`],
            hints: ["진수는 양수여야 해요.", `$${inner} > 0$을 풀어요.`],
            explain: `진수 조건 $${inner} > 0$에서 ${josa(`$x > ${num(m)}$`, "이에요/예요")}. 뒤에 붙은 $${num(n)}$${josaOnly(Math.abs(n), "은/는")} 그래프를 위아래로 옮길 뿐이라 정의역과 상관없어요.`,
          });
        return choice(r, {
          prompt: `함수 $y = ${f}$의 그래프의 점근선은?`,
          correct: `직선 $x = ${num(m)}$`,
          wrong: [`직선 $y = ${num(n)}$`, `직선 $x = ${num(-m)}$`, `직선 $y = ${num(m)}$`, `직선 $x = ${num(n)}$`, "직선 $x = 0$"],
          hints: [`$y = ${lg(a, "x")}$의 점근선은 $y$축(직선 $x = 0$)이에요.`, "그래프를 좌우로 옮기면 점근선도 같이 옮겨져요."],
          explain: `$y = ${lg(a, "x")}$의 그래프를 $x$축의 방향으로 $${num(m)}$만큼, $y$축의 방향으로 $${num(n)}$만큼 평행이동한 그래프예요. 세로 점근선 $x = 0$은 좌우로만 옮겨져 직선 ${josa(`$x = ${num(m)}$`, "이/가")} 돼요.`,
        });
      },
    },
    {
      id: "mirror-point",
      title: "지수함수와 로그함수의 짝",
      level: 2,
      make: (r) => {
        const b = r.int(2, 6);
        const p = r.int(2, 9);
        const q = b ** p;
        need(q <= 700 && q !== p);
        return choice(r, {
          prompt: `지수함수 $y = ${b}^{x}$의 그래프가 점 $${pt(p, q)}$${josaOnly(q, "을/를")} 지나요. 이때 로그함수 $y = \\log_{${b}} x$의 그래프가 반드시 지나는 점은?`,
          correct: `$${pt(q, p)}$`,
          wrong: [`$${pt(p, q)}$`, `$${pt(-p, q)}$`, `$${pt(q, -p)}$`, `$${pt(-q, -p)}$`, `$${pt(p, -q)}$`],
          hints: ["두 함수는 서로 역함수예요.", "역함수의 그래프는 직선 $y = x$에 대하여 대칭이라, $x$좌표와 $y$좌표가 서로 바뀌어요."],
          explain: `$${b}^{${p}} = ${q}$이면 ${josa(`$\\log_{${b}} ${q} = ${p}$`, "이에요/예요")}. 두 그래프는 직선 $y = x$에 대하여 대칭이라 점 $${pt(p, q)}$의 좌표를 서로 바꾼 $${pt(q, p)}$${josaOnly(p, "을/를")} 지나요.`,
        });
      },
    },
    {
      id: "compare-logs",
      title: "로그의 크기 비교",
      level: 2,
      make: (r) => {
        const a = pickBase(r, [2, 3]);
        const c = r.int(1, 3);
        const w = r.int(2, 5);
        const u = r.int(3, 40);
        const intVal = a.inv ? -c : c;
        const raw = r.shuffle([
          { tex: num(intVal), arg: a.b ** c },
          { tex: lg(a, u), arg: u },
          { tex: `2${lg(a, w)}`, arg: w * w },
        ]);
        const items = raw.map((x, i) => ({ ...x, name: "ABC"[i] }));
        need(new Set(items.map((x) => x.arg)).size === 3);
        const asc = [...items].sort((x, y) => x.arg - y.arg);
        const sorted = a.inv ? [...asc].reverse() : asc;
        const order = (xs: { name: string }[]) => `$${xs.map((x) => x.name).join(" < ")}$`;
        const perms = [[0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((ix) => order(ix.map((i) => sorted[i])));
        return choice(r, {
          prompt: `세 수 ${items.map((x) => `$${x.name} = ${x.tex}$`).join(", ")}의 크기를 바르게 비교한 것은?`,
          correct: order(sorted),
          wrong: [perms[4], ...r.shuffle(perms.slice(0, 4))],
          hints: [`세 수를 모두 $${lg(a, "\\square")}$ 꼴로 나타내요.`, a.inv ? "밑이 1보다 작으면 진수가 클수록 로그의 값은 작아요." : "밑이 1보다 크면 진수가 클수록 로그의 값도 커요."],
          explain: `${items.map((x) => `$${x.name} = ${lg(a, x.arg)}$`).join(", ")}${josaOnly(items[2].arg, "으로/로")} 쓸 수 있어요. 진수는 $${asc.map((x) => x.arg).join(" < ")}$이고, 밑이 1보다 ${a.inv ? "작아 감소함수이니 진수가 클수록 값이 작아요" : "커서 증가함수이니 진수가 클수록 값도 커요"}. 그래서 ${order(sorted)}예요.`,
        });
      },
    },
    {
      id: "inverse-formula",
      title: "역함수의 식",
      level: 2,
      make: (r) => {
        const b = r.pick([2, 3, 5]);
        const [p, q] = [r.nonzero(-5, 5), r.nonzero(-5, 5)];
        need(p !== q && p !== -q);
        const E = (m: number, n: number) => `${b}^{${linear([[1, "x"], [-m, ""]])}} ${signed(n)}`;
        const L = (m: number, n: number) => `\\log_{${b}}(${linear([[1, "x"], [-m, ""]])}) ${signed(n)}`;
        if (r.bool())
          return choice(r, {
            prompt: `함수 $f(x) = ${E(p, q)}$의 역함수 $g(x)$는?`,
            correct: `$${L(q, p)}$`,
            wrong: [`$${L(p, q)}$`, `$${L(-q, -p)}$`, `$${L(q, -p)}$`, `$${L(-q, p)}$`, `$${L(-p, q)}$`],
            hints: ["$y = f(x)$를 $x$에 대해 풀어요. 상수항을 먼저 넘기고 로그로 바꿔요.", "마지막에 $x$와 $y$를 서로 바꿔요."],
            explain: `$y = ${E(p, q)}$에서 $y ${signed(-q)} = ${b}^{${linear([[1, "x"], [-p, ""]])}}$, 곧 $${linear([[1, "x"], [-p, ""]])} = \\log_{${b}}(${linear([[1, "y"], [-q, ""]])})$이에요. $x$에 대해 풀고 $x$와 $y$를 바꾸면 $g(x) = ${L(q, p)}$${josaOnly(Math.abs(p), "이에요/예요")}.`,
          });
        return choice(r, {
          prompt: `함수 $f(x) = ${L(p, q)}$의 역함수 $g(x)$는?`,
          correct: `$${E(q, p)}$`,
          wrong: [`$${E(p, q)}$`, `$${E(-q, -p)}$`, `$${E(q, -p)}$`, `$${E(-q, p)}$`, `$${E(-p, q)}$`],
          hints: ["$y = f(x)$를 $x$에 대해 풀어요. 상수항을 먼저 넘기고 지수로 바꿔요.", "마지막에 $x$와 $y$를 서로 바꿔요."],
          explain: `$y = ${L(p, q)}$에서 $y ${signed(-q)} = \\log_{${b}}(${linear([[1, "x"], [-p, ""]])})$, 곧 $${linear([[1, "x"], [-p, ""]])} = ${b}^{${linear([[1, "y"], [-q, ""]])}}$이에요. $x$에 대해 풀고 $x$와 $y$를 바꾸면 $g(x) = ${E(q, p)}$${josaOnly(Math.abs(p), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "intercept",
      title: "축과 만나는 점",
      level: 2,
      make: (r) => {
        const a = pickBase(r, [2, 3]);
        const e = r.int(1, 4);
        const pw = a.b ** e;
        need(pw <= 81);
        if (r.bool(0.6)) {
          // x절편: log_a(x − m) = −n → x − m = a^(−n) = b^e
          const n = a.inv ? e : -e;
          const m = r.nonzero(-6, 6);
          need(m + pw !== 0);
          return numeric({
            prompt: `함수 $y = ${fn(a, m, n)}$의 그래프가 $x$축과 만나는 점의 $x$좌표를 구하세요.`,
            answer: m + pw,
            hints: ["$x$축 위의 점은 $y = 0$이에요.", `$${lg(a, `(${linear([[1, "x"], [-m, ""]])})`)} = ${num(-n)}$에서 $x$를 구해요.`],
            explain: `$y = 0$을 넣으면 ${josa(`$${lg(a, `(${linear([[1, "x"], [-m, ""]])})`)} = ${num(-n)}$`, "이에요/예요")}. 그래서 $${linear([[1, "x"], [-m, ""]])} = ${powTex(a, num(-n))} = ${pw}$이고 ${josa(`$x = ${num(m + pw)}$`, "이에요/예요")}.`,
          });
        }
        // y절편: x = 0 → log_a(−m) + n, −m = b^e
        const m = -pw;
        const n = r.nonzero(-5, 5);
        const ans = logOfPower(a, e) + n;
        need(ans !== 0);
        return numeric({
          prompt: `함수 $y = ${fn(a, m, n)}$의 그래프가 $y$축과 만나는 점의 $y$좌표를 구하세요.`,
          answer: ans,
          hints: ["$y$축 위의 점은 $x = 0$이에요.", `$${lg(a, pw)}$의 값을 구해요.`],
          explain: `$x = 0$을 넣으면 ${josa(`$y = ${lg(a, pw)} ${signed(n)} = ${num(logOfPower(a, e))} ${signed(n)} = ${num(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "max-to-min",
      title: "범위가 있을 때의 최댓값·최솟값",
      level: 3,
      make: (r) => {
        const a = pickBase(r, [2, 3]);
        const e1 = r.int(0, 2);
        const e2 = e1 + r.int(1, 3);
        const m = r.int(-4, 4);
        const k = r.nonzero(-5, 5);
        const [lo, hi] = [m + a.b ** e1, m + a.b ** e2];
        need(hi - m <= 81);
        // 증가함수: lo에서 최소, hi에서 최대. 감소함수: 반대
        const atMax = a.inv ? lo : hi;
        const atMin = a.inv ? hi : lo;
        const vMax = logOfPower(a, a.inv ? e1 : e2);
        const vMin = logOfPower(a, a.inv ? e2 : e1);
        const giveMax = r.bool(0.55);
        const f = `${m === 0 ? lg(a, "x") : `\\log_{${baseTex(a)}}(${linear([[1, "x"], [-m, ""]])})`} + k`;
        const [gv, gAt, gp, av, aAt, ap] = giveMax ? [vMax + k, atMax, vMax, vMin + k, atMin, vMin] : [vMin + k, atMin, vMin, vMax + k, atMax, vMax];
        return numeric({
          prompt: `$${num(lo)} \\le x \\le ${num(hi)}$에서 함수 $y = ${f}$의 ${giveMax ? "최댓값" : "최솟값"}이 $${num(gv)}$일 때, ${giveMax ? "최솟값" : "최댓값"}을 구하세요. (단, $k$는 상수)`,
          answer: av,
          hints: [`밑 $${baseTex(a)}$의 크기를 1과 비교해 증가함수인지 감소함수인지 정해요.`, `${giveMax ? "최댓값" : "최솟값"}의 식을 세워 $k$부터 구해요.`],
          explain:
            `밑이 1보다 ${a.inv ? "작아서 감소" : "커서 증가"}함수라 $x = ${num(gAt)}$에서 ${giveMax ? "최대" : "최소"}, $x = ${num(aAt)}$에서 ${giveMax ? "최소" : "최대"}예요. ` +
            `${giveMax ? "최댓값" : "최솟값"} $${lg(a, gAt - m)} + k = ${num(gp)} + k = ${num(gv)}$에서 $k = ${num(k)}$이고, ` +
            `${giveMax ? "최솟값" : "최댓값"}은 ${josa(`$${lg(a, aAt - m)} ${signed(k)} = ${num(ap)} ${signed(k)} = ${num(av)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "quadratic-inside",
      title: "진수가 이차식일 때의 최대·최소",
      level: 3,
      make: (r) => {
        const a = pickBase(r, [2, 3], 0.5);
        const e = r.int(1, 4);
        const K = a.b ** e;
        const h = r.nonzero(-5, 5);
        need(K <= 81);
        const quad = poly([1, -2 * h, h * h + K]);
        const sq = `(${linear([[1, "x"], [-h, ""]])})^{2} + ${K}`;
        const ans = logOfPower(a, e);
        return numeric({
          prompt: `함수 $y = \\log_{${baseTex(a)}}(${quad})$의 ${a.inv ? "최댓값" : "최솟값"}을 구하세요.`,
          answer: ans,
          hints: ["괄호 안의 이차식을 완전제곱식 꼴로 고쳐 가장 작은 값을 찾아요.", a.inv ? "밑이 1보다 작으면 감소함수라, 진수가 가장 작을 때 $y$가 가장 커요." : "밑이 1보다 크면 증가함수라, 진수가 가장 작을 때 $y$도 가장 작아요."],
          explain: `${josa(`$${quad} = ${sq} \\ge ${K}$`, "이에요/예요")}. ${a.inv ? "감소함수라" : "증가함수라"} 진수가 가장 작은 ${K}일 때 $y$가 ${a.inv ? "최대" : "최소"}이고, 그 값은 ${josa(`$${lg(a, K)} = ${num(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
