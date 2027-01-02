import type { PracticeSet } from "@/content/types";
import { choice, josa, linear, need, num, numeric, paren, pickOne } from "@/lib/practice";

/** 순서쌍 (x, y) */
const pt = (x: number, y: number) => `(${num(x)}, ${num(y)})`;
const QUADS = ["제1사분면", "제2사분면", "제3사분면", "제4사분면"];
/** 부호 (sx, sy)인 점이 있는 사분면의 번호(0~3) */
const quadOf = (sx: number, sy: number) => (sx > 0 ? (sy > 0 ? 0 : 3) : sy > 0 ? 1 : 2);
const signWord = (s: number) => (s > 0 ? "양수" : "음수");
const signMark = (sx: number, sy: number) => `$(${sx > 0 ? "+" : "-"}, ${sy > 0 ? "+" : "-"})$`;
const horiz = (x: number) => `${x > 0 ? "오른쪽" : "왼쪽"}으로 ${Math.abs(x)}`;
const vert = (y: number) => `${y > 0 ? "위" : "아래"}로 ${Math.abs(y)}`;

const set: PracticeSet = {
  conceptId: "m1-coordinate-plane",
  templates: [
    {
      id: "move-to-point",
      title: "움직임을 순서쌍으로",
      level: 1,
      make: (r) => {
        const x = r.nonzero(-8, 8);
        const y = r.nonzero(-8, 8);
        need(Math.abs(x) !== Math.abs(y));
        const moves = r.bool(0.4) ? `${vert(y)}, ${horiz(x)}` : `${horiz(x)}, ${vert(y)}`;
        return choice(r, {
          prompt: `좌표평면의 원점에서 ${moves}만큼 간 점의 좌표는 무엇일까요?`,
          correct: `$${pt(x, y)}$`,
          wrong: [`$${pt(y, x)}$`, `$${pt(-x, y)}$`, `$${pt(x, -y)}$`, `$${pt(-y, -x)}$`],
          hints: ["순서쌍은 늘 (x좌표, y좌표) 순서예요. 말한 순서와 상관없어요.", "오른쪽·위는 양수, 왼쪽·아래는 음수예요."],
          explain: `${horiz(x)}만큼 갔으니 x좌표는 $${num(x)}$, ${vert(y)}만큼 갔으니 y좌표는 ${josa(`$${num(y)}$`, "이에요/예요")}. 그래서 이 점의 좌표는 ${josa(`$${pt(x, y)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "which-quadrant",
      title: "어느 사분면일까?",
      level: 1,
      make: (r) => {
        const onAxis = r.bool(0.2);
        const choices = [...QUADS, "어느 사분면에도 속하지 않아요"];
        if (onAxis) {
          const v = r.nonzero(-9, 9);
          const onX = r.bool();
          const [x, y] = onX ? [v, 0] : [0, v];
          return pickOne({
            prompt: `점 ${josa(`$${pt(x, y)}$`, "은/는")} 어디에 있을까요?`,
            choices,
            correct: choices[4],
            hints: ["두 좌표 가운데 0이 있는지 먼저 봐요.", "좌표축 위의 점은 어느 사분면에도 속하지 않아요."],
            explain: `${onX ? "y" : "x"}좌표가 0이니 이 점은 ${onX ? "x" : "y"}축 위에 있어요. 좌표축 위의 점은 어느 사분면에도 속하지 않아요.`,
          });
        }
        const x = r.nonzero(-9, 9);
        const y = r.nonzero(-9, 9);
        const q = quadOf(x, y);
        return pickOne({
          prompt: `점 ${josa(`$${pt(x, y)}$`, "은/는")} 어디에 있을까요?`,
          choices,
          correct: QUADS[q],
          hints: ["x좌표와 y좌표의 부호를 차례로 봐요.", "$(+, +)$는 제1사분면, $(-, +)$는 제2사분면, $(-, -)$는 제3사분면, $(+, -)$는 제4사분면이에요."],
          explain: `x좌표 ${josa(`$${num(x)}$`, "은/는")} ${signWord(x)}, y좌표 ${josa(`$${num(y)}$`, "은/는")} ${signWord(y)}예요. 부호가 ${signMark(x, y)}이므로 **${QUADS[q]}**이에요.`,
        });
      },
    },
    {
      id: "point-on-axis",
      title: "좌표축 위의 점",
      level: 1,
      make: (r) => {
        const v = r.nonzero(-9, 9);
        const onX = r.bool();
        const ax = onX ? "x" : "y";
        const other = onX ? "y" : "x";
        const right = onX ? pt(v, 0) : pt(0, v);
        const swapped = onX ? pt(0, v) : pt(v, 0);
        return choice(r, {
          prompt: `${ax}축 위에 있고 ${ax}좌표가 ${josa(`$${num(v)}$`, "인/인")} 점의 좌표는 무엇일까요?`,
          correct: `$${right}$`,
          wrong: [`$${swapped}$`, `$${pt(v, v)}$`, `$${onX ? pt(-v, 0) : pt(0, -v)}$`, `$${onX ? pt(0, -v) : pt(-v, 0)}$`],
          hints: [`${ax}축 위의 점은 ${other}좌표가 0이에요.`, "순서쌍은 (x좌표, y좌표) 순서로 써요."],
          explain: `${ax}축 위의 점은 ${onX ? "위아래로" : "좌우로"} 움직이지 않은 점이라 ${other}좌표가 0이에요. ${ax}좌표가 $${num(v)}$이니 ${josa(`$${right}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "sign-reasoning",
      title: "부호로 사분면 찾기",
      level: 2,
      make: (r) => {
        const sa = r.pick([1, -1]);
        const sb = r.pick([1, -1]);
        const forms: { x: string; y: string; sx: number; sy: number }[] = [
          { x: "b", y: "a", sx: sb, sy: sa },
          { x: "-a", y: "b", sx: -sa, sy: sb },
          { x: "a", y: "-b", sx: sa, sy: -sb },
          { x: "-a", y: "-b", sx: -sa, sy: -sb },
          { x: "-b", y: "a", sx: -sb, sy: sa },
          { x: "b", y: "-a", sx: sb, sy: -sa },
          { x: "ab", y: "a", sx: sa * sb, sy: sa },
          { x: "ab", y: "b", sx: sa * sb, sy: sb },
          { x: "a", y: "ab", sx: sa, sy: sa * sb },
          { x: "-b", y: "ab", sx: -sb, sy: sa * sb },
        ];
        const f = r.pick(forms);
        const q = quadOf(f.sx, f.sy);
        const cond = `$a ${sa > 0 ? ">" : "<"} 0$, $b ${sb > 0 ? ">" : "<"} 0$`;
        return pickOne({
          prompt: `${cond}일 때, 점 $(${f.x}, ${f.y})$는 어디에 있을까요?`,
          choices: QUADS,
          correct: QUADS[q],
          hints: [`$${f.x}$와 $${f.y}$의 부호를 하나씩 따져요.`, "음수에 $-$를 붙이면 양수가 되고, 부호가 다른 두 수의 곱은 음수예요."],
          explain: `$a$는 ${signWord(sa)}, $b$는 ${signWord(sb)}예요. 그래서 x좌표 $${f.x}$는 ${signWord(f.sx)}, y좌표 $${f.y}$는 ${signWord(f.sy)}예요. 부호가 ${signMark(f.sx, f.sy)}이므로 **${QUADS[q]}**이에요.`,
        });
      },
    },
    {
      id: "distance-to-axes",
      title: "축까지의 거리로 점 찾기",
      level: 2,
      make: (r) => {
        const sx = r.pick([1, -1]);
        const sy = r.pick([1, -1]);
        const dx = r.int(1, 9); // x축까지의 거리 = |y좌표|
        const dy = r.int(1, 9); // y축까지의 거리 = |x좌표|
        need(dx !== dy);
        const q = quadOf(sx, sy);
        return choice(r, {
          prompt: `${QUADS[q]}에 있고 x축까지의 거리가 ${dx}, y축까지의 거리가 ${josa(dy, "인/인")} 점의 좌표는 무엇일까요?`,
          correct: `$${pt(sx * dy, sy * dx)}$`,
          wrong: [`$${pt(sx * dx, sy * dy)}$`, `$${pt(-sx * dy, sy * dx)}$`, `$${pt(sx * dy, -sy * dx)}$`, `$${pt(-sx * dx, -sy * dy)}$`],
          hints: ["x축까지의 거리는 위아래로 떨어진 정도, 곧 y좌표의 크기예요.", `${QUADS[q]}의 부호는 ${signMark(sx, sy)}예요.`],
          explain: `x축까지의 거리 ${josa(dx, "은/는")} y좌표의 크기, y축까지의 거리 ${josa(dy, "은/는")} x좌표의 크기예요. ${QUADS[q]}의 부호는 ${signMark(sx, sy)}이므로 이 점은 ${josa(`$${pt(sx * dy, sy * dx)}$`, "이에요/예요")}. 두 수의 자리를 바꿔 ${josa(`$${pt(sx * dx, sy * dy)}$`, "으로/로")} 쓰기 쉬우니 조심해요.`,
        });
      },
    },
    {
      id: "axis-condition",
      title: "축 위에 있을 조건",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-9, 9);
        const c = r.pick([1, 1, 2, 3, -1, -2]);
        const k = -c * a;
        const m = r.nonzero(-9, 9);
        const onY = r.bool();
        const expr = linear([[c, "a"], [k, ""]]);
        return numeric({
          prompt: `점 ${josa(`$(${onY ? `${expr}, ${num(m)}` : `${num(m)}, ${expr}`})$`, "이/가")} ${onY ? "y" : "x"}축 위에 있을 때, $a$의 값을 구해 보세요.`,
          answer: a,
          hints: [`${onY ? "y" : "x"}축 위의 점은 ${onY ? "x" : "y"}좌표가 0이에요.`, `$${expr} = 0$을 풀어요.`],
          explain: `${onY ? "y" : "x"}축 위의 점은 ${onY ? "x" : "y"}좌표가 0이므로 $${expr} = 0$이에요. 풀면 ${josa(`$a = ${num(a)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "segment-length",
      title: "두 점 사이의 거리",
      level: 2,
      make: (r) => {
        const p = r.int(-9, 9);
        const q = r.int(-9, 9);
        const fixed = r.nonzero(-8, 8);
        need(p < q && q - p >= 2 && (p < 0 || r.bool(0.3)));
        const horizontal = r.bool();
        const A = horizontal ? pt(p, fixed) : pt(fixed, p);
        const B = horizontal ? pt(q, fixed) : pt(fixed, q);
        const ax = horizontal ? "x" : "y";
        const [first, second] = r.bool() ? [A, B] : [B, A];
        return numeric({
          prompt: `좌표평면 위의 두 점 $\\text{A}${first}$, $\\text{B}${second}$ 사이의 거리를 구해 보세요. (좌표평면의 한 칸은 가로, 세로가 모두 1이에요.)`,
          answer: q - p,
          hints: [`두 점의 ${horizontal ? "y" : "x"}좌표가 같아요. 두 점은 ${horizontal ? "가로" : "세로"}로 나란히 있어요.`, `${ax}좌표의 차를 구해요. 큰 수에서 작은 수를 빼요.`],
          explain: `두 점은 ${horizontal ? "y" : "x"}좌표가 같아서 ${horizontal ? "가로" : "세로"}로 놓인 선분의 양 끝이에요. 거리는 ${ax}좌표의 차인 ${josa(`$${num(q)} - ${paren(p)} = ${q - p}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "triangle-area",
      title: "좌표평면 위의 삼각형 넓이",
      level: 3,
      make: (r) => {
        const x1 = r.int(-7, 2);
        const x2 = x1 + r.int(2, 9);
        const y0 = r.int(-6, 5);
        const x3 = r.int(x1, x2);
        const y3 = r.int(-8, 8);
        const base = x2 - x1;
        const height = Math.abs(y3 - y0);
        need(x2 <= 9 && height >= 2 && (base * height) % 2 === 0 && y3 !== 0);
        const flip = r.bool(); // 밑변을 세로로
        const P = (x: number, y: number) => (flip ? pt(y, x) : pt(x, y));
        const ax = flip ? "y" : "x";
        const ay = flip ? "x" : "y";
        return numeric({
          prompt: `세 점 $\\text{A}${P(x1, y0)}$, $\\text{B}${P(x2, y0)}$, ${josa(`$\\text{C}${P(x3, y3)}$`, "을/를")} 꼭짓점으로 하는 삼각형 ABC의 넓이를 구해 보세요. (좌표평면의 한 칸은 가로, 세로가 모두 1이에요.)`,
          answer: (base * height) / 2,
          hints: [`점 A와 점 B는 ${ay}좌표가 같아요. 변 AB를 밑변으로 잡아요.`, `높이는 점 C가 변 AB에서 ${flip ? "좌우로" : "위아래로"} 떨어진 거리, 곧 ${ay}좌표의 차예요.`],
          explain: `밑변 AB의 길이는 ${ax}좌표의 차 $${num(x2)} - ${paren(x1)} = ${base}$, 높이는 점 C와 변 AB의 ${ay}좌표의 차 ${josa(`$${height}$`, "이에요/예요")}. 넓이는 ${josa(`$${base} \\times ${height} \\div 2 = ${(base * height) / 2}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "fourth-vertex",
      title: "직사각형의 네 번째 꼭짓점",
      level: 3,
      make: (r) => {
        const x1 = r.int(-8, 3);
        const x2 = x1 + r.int(2, 9);
        const y1 = r.int(-8, 3);
        const y2 = y1 + r.int(2, 9);
        need(x2 <= 9 && y2 <= 9 && x1 !== 0 && y2 !== 0 && x1 !== y2 && x2 - x1 !== y2 - y1);
        const w = x2 - x1;
        const h = y2 - y1;
        need(2 * (w + h) !== w * h);
        return choice(r, {
          prompt: `네 변이 좌표축과 나란한 직사각형 ABCD가 있어요. $\\text{A}${pt(x1, y1)}$, $\\text{B}${pt(x2, y1)}$, $\\text{C}${pt(x2, y2)}$일 때, 꼭짓점 D의 좌표와 직사각형의 넓이를 바르게 짝 지은 것은 무엇일까요?`,
          correct: `$\\text{D}${pt(x1, y2)}$, 넓이 ${w * h}`,
          wrong: [`$\\text{D}${pt(y2, x1)}$, 넓이 ${w * h}`, `$\\text{D}${pt(x1, y2)}$, 넓이 ${2 * (w + h)}`, `$\\text{D}${pt(y2, x1)}$, 넓이 ${2 * (w + h)}`, `$\\text{D}${pt(-x1, y2)}$, 넓이 ${w * h}`],
          hints: ["점 D는 점 A와 위아래로, 점 C와 좌우로 나란해요.", "가로는 x좌표의 차, 세로는 y좌표의 차예요."],
          explain: `점 D는 점 A와 x좌표가 같고 점 C와 y좌표가 같으니 ${josa(`$\\text{D}${pt(x1, y2)}$`, "이에요/예요")}. 가로는 $${num(x2)} - ${paren(x1)} = ${w}$, 세로는 $${num(y2)} - ${paren(y1)} = ${h}$이므로 넓이는 ${josa(`$${w} \\times ${h} = ${w * h}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
