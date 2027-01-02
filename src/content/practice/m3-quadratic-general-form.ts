import type { PracticeSet } from "@/content/types";
import { choice, josa, josaOnly, need, num, numeric, poly, signed, type Rng } from "@/lib/practice";

/** a(x − p)² + q */
const vf = (a: number, p: number, q: number) =>
  `${a === 1 ? "" : a === -1 ? "-" : num(a)}${p === 0 ? "x^2" : `(x ${signed(-p)})^2`}${q === 0 ? "" : ` ${signed(q)}`}`;
/** 꼭짓점 (p, q), 이차항의 계수 a인 일반형의 계수 [a, b, c] */
const general = (a: number, p: number, q: number) => [a, -2 * a * p, a * p * p + q];
const pt = (x: number | string, y: number | string) => `$(${typeof x === "number" ? num(x) : x}, ${typeof y === "number" ? num(y) : y})$`;
/** 점 뒤에 조사를 붙인다(마지막 좌표를 읽는 소리에 맞춘다) */
const ptJ = (x: number | string, y: number | string, pair: `${string}/${string}`) => pt(x, y) + josaOnly(String(y), pair);
const lead = (r: Rng) => r.pick([-3, -2, -1, 1, 2, 3]);
/** 완전제곱식으로 고치는 과정(한 줄) */
function steps(a: number, p: number, q: number): string {
  const [, b, c] = general(a, p, q);
  const inner = `x^2 ${signed(b / a)}x`;
  const head = a === 1 ? "" : a === -1 ? "-" : num(a);
  return a === 1
    ? `y = (${inner} + ${p * p} - ${p * p}) ${signed(c)} = ${vf(a, p, q)}`
    : `y = ${head}(${inner}) ${signed(c)} = ${head}(${inner} + ${p * p} - ${p * p}) ${signed(c)} = ${vf(a, p, q)}`;
}

const set: PracticeSet = {
  conceptId: "m3-quadratic-general-form",
  templates: [
    {
      id: "expand-vertex-form",
      title: "펼쳐서 일반형으로",
      level: 1,
      make: (r) => {
        const a = lead(r);
        const p = r.nonzero(-5, 5);
        const q = r.nonzero(-9, 9);
        const [, b, c] = general(a, p, q);
        const askB = r.bool(0.4);
        need(c !== 0 && c !== q);
        return numeric({
          prompt: `${josa(`$y = ${vf(a, p, q)}$`, "을/를")} 전개하여 $y = ${a === 1 ? "" : a === -1 ? "-" : num(a)}x^2 + bx + c$ 꼴로 나타낼 때, $${askB ? "b" : "c"}$의 값을 구하세요.`,
          answer: askB ? b : c,
          hints: [`먼저 $(x ${signed(-p)})^2$을 전개해요.`, a === 1 ? "전개한 식에 남은 상수를 더해요." : `전개한 식에 ${josa(`$${num(a)}$`, "을/를")} 곱한 다음 남은 상수를 더해요.`],
          explain: `$(x ${signed(-p)})^2 = ${poly([1, -2 * p, p * p])}$이므로 $y = ${poly([a, b, a * p * p])} ${signed(q)} = ${poly([a, b, c])}$ 꼴이에요. ${josa(`$${askB ? "b" : "c"} = ${num(askB ? b : c)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "vertex-monic",
      title: "꼭짓점의 좌표(x²의 계수가 1)",
      level: 1,
      make: (r) => {
        const p = r.nonzero(-7, 7);
        const q = r.nonzero(-9, 9);
        const [, b, c] = general(1, p, q);
        const askY = r.bool(0.6);
        need(c !== 0);
        return numeric({
          prompt: `이차함수 $y = ${poly([1, b, c])}$의 그래프의 꼭짓점의 $${askY ? "y" : "x"}$좌표를 구하세요.`,
          answer: askY ? q : p,
          hints: ["$y = (x - p)^2 + q$ 꼴로 고쳐요.", `$x$의 계수 $${num(b)}$의 절반의 제곱 ${josa(p * p, "을/를")} 더하고 빼요.`],
          explain: `$${steps(1, p, q)}$ 꼴로 고쳐져요. 꼭짓점은 ${ptJ(p, q, "이니/이니")} $${askY ? "y" : "x"}$좌표는 ${josa(`$${num(askY ? q : p)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "axis",
      title: "축의 방정식",
      level: 1,
      make: (r) => {
        const a = r.pick([-3, -2, -1, 2, 3, 4]);
        const p = r.nonzero(-6, 6);
        const c = r.nonzero(-9, 9);
        const b = -2 * a * p;
        return numeric({
          prompt: `이차함수 $y = ${poly([a, b, c])}$의 그래프의 축의 방정식이 $x = k$일 때, $k$의 값을 구하세요.`,
          answer: p,
          hints: ["$y = a(x - p)^2 + q$ 꼴로 고치면 축은 $x = p$예요.", `$y$축과 만나는 점 ${pt(0, c)}, 그리고 이 점과 높이가 같은 점을 찾아 그 한가운데를 구해도 돼요.`],
          explain: `$${poly([a, b, 0])} = 0$에서 $${a === 1 ? "" : a === -1 ? "-" : num(a)}x(x ${signed(-2 * p)}) = 0$이니 $x = 0$ 또는 $x = ${num(2 * p)}$에서 높이가 ${josa(`$${num(c)}$`, "으로/로")} 같아요. 축은 두 점의 한가운데인 ${josa(`$x = ${num(p)}$`, "이에요/예요")}. 완전제곱식으로 고쳐도 $y = ${vf(a, p, c - a * p * p)}$ 꼴이라 같은 답이 나와요.`,
        });
      },
    },
    {
      id: "vertex-coordinates",
      title: "꼭짓점의 좌표(x²의 계수가 1이 아닐 때)",
      level: 2,
      make: (r) => {
        const a = r.pick([-3, -2, -1, 2, 3]);
        const p = r.nonzero(-4, 4);
        const q = r.nonzero(-9, 9);
        const [, b, c] = general(a, p, q);
        const slip = c - p * p;
        need(c !== 0 && Math.abs(p) !== Math.abs(q));
        return choice(r, {
          prompt: `이차함수 $y = ${poly([a, b, c])}$의 그래프의 꼭짓점의 좌표는 무엇일까요?`,
          correct: pt(p, q),
          wrong: [pt(-p, q), pt(p, slip), pt(p, c), pt(-p, c), pt(p, -q)],
          hints: [`$x^2$항과 $x$항을 ${josa(`$${num(a)}$`, "으로/로")} 묶어요.`, "괄호 안에서 더하고 뺀 수는 괄호 밖으로 나올 때 괄호 앞의 수가 곱해져요."],
          explain: `$${steps(a, p, q)}$ 꼴로 고쳐져요. 그래서 꼭짓점은 ${ptJ(p, q, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "coefficients-from-vertex",
      title: "꼭짓점으로 b, c 구하기",
      level: 2,
      make: (r) => {
        const a = r.pick([1, 1, 2, -1, -2, 3]);
        const p = r.nonzero(-5, 5);
        const q = r.nonzero(-8, 8);
        const [, b, c] = general(a, p, q);
        need(b + c !== 0 && c !== 0);
        const head = a === 1 ? "" : a === -1 ? "-" : num(a);
        return numeric({
          prompt: `이차함수 $y = ${head}x^2 + bx + c$의 그래프의 꼭짓점이 ${ptJ(p, q, "일/일")} 때, $b + c$의 값을 구하세요.`,
          answer: b + c,
          hints: [`꼭짓점이 ${ptJ(p, q, "이니/이니")} 식은 $y = ${vf(a, p, q)}$ 꼴로 쓸 수 있어요.`, "이 식을 전개해서 $b$와 $c$를 읽어요."],
          explain: `${josa(`$y = ${vf(a, p, q)} = ${poly([a, b, c])}$`, "이니/이니")} $b = ${num(b)}$, ${josa(`$c = ${num(c)}$`, "이고/이고")} ${josa(`$b + c = ${num(b + c)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "signs",
      title: "그래프로 a, b, c의 부호 읽기",
      level: 2,
      make: (r) => {
        const up = r.bool();
        const left = r.bool();
        const cPos = r.bool();
        const style = r.pick(["axis", "axis", "quadrant"] as const);
        const top = r.bool();
        // 아래로 볼록한데 꼭짓점이 x축 위에 있으면 c는 꼭 양수, 위로 볼록한데 꼭짓점이 x축 아래면 c는 꼭 음수
        if (style === "quadrant") need(!(up && top && !cPos) && !(!up && !top && cPos));
        const bPos = up === left;
        const sg = (v: string, pos: boolean) => `$${v} ${pos ? ">" : "<"} 0$`;
        const opt = (x: boolean, y: boolean, z: boolean) => `${sg("a", x)}, ${sg("b", y)}, ${sg("c", z)}`;
        const quad = left ? (top ? 2 : 3) : top ? 1 : 4;
        const where = style === "axis" ? `축이 $y$축의 ${left ? "왼쪽" : "오른쪽"}에 있으며` : `꼭짓점이 제${quad}사분면 위에 있으며`;
        return choice(r, {
          prompt: `이차함수 $y = ax^2 + bx + c$의 그래프가 ${up ? "아래로" : "위로"} 볼록하고, ${where}, $y$축과 $x$축보다 ${cPos ? "위" : "아래"}에서 만나요. $a$, $b$, $c$의 부호로 옳은 것은 무엇일까요?`,
          correct: opt(up, bPos, cPos),
          wrong: [opt(up, !bPos, cPos), opt(!up, bPos, cPos), opt(up, bPos, !cPos), opt(!up, !bPos, cPos), opt(up, !bPos, !cPos)],
          hints: ["볼록한 방향이 $a$의 부호를, $y$축과 만나는 점이 $c$의 부호를 알려 줘요.", "축이 $y$축의 왼쪽이면 $a$와 $b$는 같은 부호, 오른쪽이면 다른 부호예요."],
          explain: `${up ? "아래로" : "위로"} 볼록하니 ${sg("a", up)}이에요. ${style === "quadrant" ? `꼭짓점이 제${quad}사분면에 있으니 축은 $y$축의 ${left ? "왼쪽" : "오른쪽"}에 있어요. ` : ""}축 $x = -\\frac{b}{2a}$가 $y$축의 ${left ? "왼쪽" : "오른쪽"}에 있으니 $b$는 $a$와 ${left ? "같은" : "다른"} 부호인 ${sg("b", bPos)}이에요. $y$축과 $x$축보다 ${cPos ? "위" : "아래"}에서 만나니 ${sg("c", cPos)}이에요.`,
        });
      },
    },
    {
      id: "vertex-on-x-axis",
      title: "꼭짓점이 x축 위에",
      level: 2,
      make: (r) => {
        const a = r.pick([-3, -2, -1, 1, 2, 3, 4]);
        const p = r.nonzero(-5, 5);
        const b = -2 * a * p;
        const k = a * p * p;
        const head = a === 1 ? "" : a === -1 ? "-" : num(a);
        return numeric({
          prompt: `이차함수 $y = ${head}x^2 ${signed(b)}x + k$의 그래프의 꼭짓점이 $x$축 위에 있을 때, 상수 $k$의 값을 구하세요.`,
          answer: k,
          hints: ["$y = a(x - p)^2 + q$ 꼴로 고쳐 꼭짓점의 $y$좌표를 $k$로 나타내요.", "$x$축 위의 점은 $y$좌표가 0이에요."],
          explain: `$y = ${head}${a === 1 ? "" : "("}x^2 ${signed(-2 * p)}x + ${p * p} - ${p * p}${a === 1 ? "" : ")"} + k = ${vf(a, p, 0)} ${signed(-k)} + k$ 꼴이에요. 꼭짓점의 $y$좌표 $k ${signed(-k)}$의 값이 0이어야 하니 ${josa(`$k = ${num(k)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "same-height-point",
      title: "y축과 만나는 점의 짝점",
      level: 2,
      make: (r) => {
        const a = r.pick([-3, -2, -1, 1, 2, 3]);
        const m = r.nonzero(-9, 9);
        const c = r.nonzero(-9, 9);
        const b = -a * m;
        need(m !== c);
        return numeric({
          prompt: `이차함수 $y = ${poly([a, b, c])}$의 그래프는 $y$축과 점 ${pt(0, c)}에서 만나요. 이 그래프 위에서 $y$좌표가 $${num(c)}$인 또 다른 점의 $x$좌표를 구하세요.`,
          answer: m,
          hints: [`${josa(`$${poly([a, b, c])} = ${num(c)}$`, "을/를")} 풀어요.`, "양변에서 상수항이 없어지면 $x$로 묶을 수 있어요."],
          explain: `$${poly([a, b, c])} = ${num(c)}$에서 $${poly([a, b, 0])} = 0$, 곧 $${a === 1 ? "" : a === -1 ? "-" : num(a)}x(x ${signed(-m)}) = 0$이에요. $x = 0$ 또는 $x = ${num(m)}$이니 또 다른 점의 $x$좌표는 ${josa(`$${num(m)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "vertex-and-intercept",
      title: "꼭짓점과 y축 위의 점으로 식 구하기",
      level: 3,
      make: (r) => {
        const a = r.pick([-3, -2, -1, 2, 3]);
        const p = r.pick([-3, -2, 2, 3]);
        const q = r.nonzero(-8, 8);
        const [, b, c] = general(a, p, q);
        need(c !== 0);
        return numeric({
          prompt: `이차함수 $y = ax^2 + bx + c$의 그래프는 꼭짓점이 ${ptJ(p, q, "이고/이고")} $y$축과 점 ${pt(0, c)}에서 만나요. $a + b$의 값을 구하세요.`,
          answer: a + b,
          hints: [`꼭짓점이 ${ptJ(p, q, "이니/이니")} 식을 ${josa(`$y = a${vf(1, p, q)}$`, "으로/로")} 놓아요.`, `$x = 0$일 때 ${josa(`$y = ${num(c)}$`, "이에요/예요")}. 이것으로 $a$를 구해요.`],
          explain: `$y = a${vf(1, p, q)}$에 $x = 0$, $y = ${num(c)}$${josaOnly(c, "을/를")} 넣으면 $${num(c)} = ${p * p}a ${signed(q)}$이니 ${josa(`$a = ${num(a)}$`, "이에요/예요")}. ${josa(`$y = ${vf(a, p, q)} = ${poly([a, b, c])}$`, "이니/이니")} ${josa(`$b = ${num(b)}$`, "이고/이고")} ${josa(`$a + b = ${num(a + b)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "translate-general",
      title: "일반형 그래프의 평행이동",
      level: 3,
      make: (r) => {
        const a = r.pick([-2, -1, 1, 2, 3]);
        const p = r.nonzero(-4, 4);
        const q = r.nonzero(-7, 7);
        const [m, n] = [r.nonzero(-5, 5), r.nonzero(-5, 5)];
        const [, b, c] = general(a, p, q);
        need(c !== 0 && m !== -2 * p && p + m !== 0 && q + n !== 0);
        return choice(r, {
          prompt: `이차함수 $y = ${poly([a, b, c])}$의 그래프를 $x$축의 방향으로 $${num(m)}$만큼, $y$축의 방향으로 $${num(n)}$만큼 평행이동한 그래프의 꼭짓점의 좌표는 무엇일까요?`,
          correct: pt(p + m, q + n),
          wrong: [pt(p - m, q + n), pt(p + m, q - n), pt(p, q), pt(-p + m, q + n), pt(m, n)],
          hints: ["먼저 $y = a(x - p)^2 + q$ 꼴로 고쳐 처음 그래프의 꼭짓점을 구해요.", "평행이동하면 꼭짓점도 똑같이 옮겨 가요."],
          explain: `$${steps(a, p, q)}$ 꼴이니 처음 꼭짓점은 ${ptJ(p, q, "이에요/예요")}. $x$좌표에 $${num(m)}$, $y$좌표에 $${num(n)}$${josaOnly(n, "을/를")} 더하면 옮긴 꼭짓점은 ${ptJ(p + m, q + n, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
