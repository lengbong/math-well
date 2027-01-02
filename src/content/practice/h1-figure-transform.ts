import type { PracticeSet } from "@/content/types";
import { choice, josa, josaOnly, linear, need, num, numeric, poly } from "@/lib/practice";

type P = [number, number];
const pt = (x: number, y: number) => `$(${num(x)}, ${num(y)})$`;
const ptP = (p: P) => pt(p[0], p[1]);
const sub = (v: string, a: number) => (a === 0 ? v : a > 0 ? `${v} - ${num(a)}` : `${v} + ${num(-a)}`);
const sq = (v: string, a: number) => (a === 0 ? `${v}^2` : `(${sub(v, a)})^2`);
const circle = (a: number, b: number, k: number) => `${sq("x", a)} + ${sq("y", b)} = ${num(k)}`;
/** ax + by + c = 0 (첫 계수가 양수가 되게 맞춰, 같은 직선은 같은 글자가 된다) */
function general(a: number, b: number, c: number): string {
  const s = a < 0 || (a === 0 && b < 0) ? -1 : 1;
  return `${linear([[s * a, "x"], [s * b, "y"], [s * c, ""]])} = 0`;
}
const MIRRORS: { name: string; f: (p: P) => P; rule: string; put: string }[] = [
  { name: "$x$축", f: ([x, y]) => [x, -y], rule: "$y$좌표의 부호만 바꿔요", put: "$y$ 자리에 $-y$를 넣어요" },
  { name: "$y$축", f: ([x, y]) => [-x, y], rule: "$x$좌표의 부호만 바꿔요", put: "$x$ 자리에 $-x$를 넣어요" },
  { name: "원점", f: ([x, y]) => [-x, -y], rule: "두 좌표의 부호를 모두 바꿔요", put: "$x$ 자리에 $-x$, $y$ 자리에 $-y$를 넣어요" },
  { name: "직선 $y = x$", f: ([x, y]) => [y, x], rule: "$x$좌표와 $y$좌표의 자리를 바꿔요", put: "$x$와 $y$의 자리를 바꿔요" },
];
const shift = (m: number, n: number) => `$x$축의 방향으로 $${num(m)}$만큼, $y$축의 방향으로 $${num(n)}$만큼 평행이동`;
const add = ([x, y]: P, m: number, n: number): P => [x + m, y + n];

const set: PracticeSet = {
  conceptId: "h1-figure-transform",
  templates: [
    {
      id: "translate-point",
      title: "점의 평행이동",
      level: 1,
      make: (r) => {
        const x = r.int(-6, 6);
        const y = r.int(-6, 6);
        const m = r.nonzero(-6, 6);
        const n = r.nonzero(-6, 6);
        need(m !== n && x !== y);
        return choice(r, {
          prompt: `점 ${josa(pt(x, y), "을/를")} ${shift(m, n)}한 점은 무엇일까요?`,
          correct: pt(x + m, y + n),
          wrong: r.shuffle([pt(x - m, y - n), pt(x + n, y + m), pt(x + m, y - n), pt(x - m, y + n)]),
          hints: ["$x$좌표에는 $x$축 방향으로 움직인 만큼을, $y$좌표에는 $y$축 방향으로 움직인 만큼을 더해요.", "음수만큼 움직이면 왼쪽이나 아래로 가요."],
          explain: `$(x, y) \\to (x + m, y + n)$이니 ${josa(`$(${num(x)} + ${m < 0 ? `(${m})` : m}, ${num(y)} + ${n < 0 ? `(${n})` : n}) = (${num(x + m)}, ${num(y + n)})$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "reflect-point",
      title: "점의 대칭이동",
      level: 1,
      make: (r) => {
        const x = r.nonzero(-7, 7);
        const y = r.nonzero(-7, 7);
        need(Math.abs(x) !== Math.abs(y));
        const k = r.int(0, 3);
        const mir = MIRRORS[k];
        const others = MIRRORS.filter((_, i) => i !== k).map((o) => ptP(o.f([x, y])));
        return choice(r, {
          prompt: `점 ${josa(pt(x, y), "을/를")} ${mir.name}에 대하여 대칭이동한 점은 무엇일까요?`,
          correct: ptP(mir.f([x, y])),
          wrong: others,
          hints: ["대칭이동마다 좌표가 바뀌는 규칙이 달라요.", `${mir.name}에 대하여 대칭이동하면 ${mir.rule}.`],
          explain: `${mir.name}에 대하여 대칭이동하면 ${mir.rule}. 그래서 ${pt(x, y)} $\\to$ ${josa(ptP(mir.f([x, y])), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "same-translation",
      title: "같은 평행이동으로 옮기기",
      level: 1,
      make: (r) => {
        const a: P = [r.int(-5, 5), r.int(-5, 5)];
        const b: P = [r.int(-5, 5), r.int(-5, 5)];
        const m = r.nonzero(-5, 5);
        const n = r.nonzero(-5, 5);
        need(m !== n && m !== -n && (a[0] !== b[0] || a[1] !== b[1]));
        const a2 = add(a, m, n);
        return choice(r, {
          prompt: `어떤 평행이동으로 점 ${josa(ptP(a), "이/가")} 점 ${josa(ptP(a2), "으로/로")} 옮겨져요. 같은 평행이동으로 점 ${josa(ptP(b), "은/는")} 어느 점으로 옮겨질까요?`,
          correct: ptP(add(b, m, n)),
          wrong: r.shuffle([ptP(add(b, -m, -n)), ptP(add(b, n, m)), ptP(add(b, m, -n)), ptP(add(b, -m, n))]),
          hints: ["먼저 $x$축, $y$축의 방향으로 각각 얼마만큼 움직였는지 구해요.", "평행이동은 모든 점을 똑같이 움직여요."],
          explain: `$x$좌표는 $${num(a2[0])} - ${a[0] < 0 ? `(${a[0]})` : a[0]} = ${num(m)}$만큼, $y$좌표는 $${num(a2[1])} - ${a[1] < 0 ? `(${a[1]})` : a[1]} = ${num(n)}$만큼 바뀌었어요. 같은 만큼 옮기면 ${ptP(b)} $\\to$ ${josa(ptP(add(b, m, n)), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "two-moves",
      title: "이동을 이어서 하기",
      level: 2,
      make: (r) => {
        const p: P = [r.nonzero(-5, 5), r.nonzero(-5, 5)];
        const m = r.nonzero(-4, 4);
        const n = r.nonzero(-4, 4);
        const mir = r.pick(MIRRORS);
        const first = r.bool();
        const mid: P = first ? mir.f(p) : add(p, m, n);
        const end: P = first ? add(mid, m, n) : mir.f(mid);
        const rev: P = first ? mir.f(add(p, m, n)) : add(mir.f(p), m, n);
        need(ptP(rev) !== ptP(end) && Math.abs(p[0]) !== Math.abs(p[1]));
        const s1 = first ? `${mir.name}에 대하여 대칭이동` : shift(m, n);
        const s2 = first ? shift(m, n) : `${mir.name}에 대하여 대칭이동`;
        return choice(r, {
          prompt: `점 ${josa(ptP(p), "을/를")} ${s1}한 다음, 다시 ${s2}한 점은 무엇일까요?`,
          correct: ptP(end),
          wrong: [ptP(rev), ...r.shuffle([ptP(mir.f(p)), ptP(add(p, m, n)), ptP(first ? add(mid, -m, -n) : mir.f(add(p, -m, -n)))])],
          hints: ["이동을 하나씩 차례로 해요. 첫 이동으로 옮겨진 점을 먼저 구해요.", "대칭이동과 평행이동은 순서를 바꾸면 결과가 달라질 수 있어요."],
          explain: `첫 이동으로 ${ptP(p)} $\\to$ ${ptP(mid)}, 둘째 이동으로 ${ptP(mid)} $\\to$ ${josa(ptP(end), "이에요/예요")}. 순서를 바꿔서 하면 ${josa(ptP(rev), "이/가")} 되어 결과가 달라져요.`,
        });
      },
    },
    {
      id: "translate-circle",
      title: "원의 평행이동",
      level: 2,
      make: (r) => {
        const a = r.int(-5, 5);
        const b = r.int(-5, 5);
        const r2 = r.pick([1, 4, 9, 16, 25, 2, 5, 8, 10]);
        const m = r.nonzero(-5, 5);
        const n = r.nonzero(-5, 5);
        need(m !== n && (a !== 0 || b !== 0));
        return choice(r, {
          prompt: `원 $${circle(a, b, r2)}$${josaOnly(r2, "을/를")} ${shift(m, n)}한 원의 방정식은 무엇일까요?`,
          correct: `$${circle(a + m, b + n, r2)}$`,
          wrong: r.shuffle([`$${circle(a - m, b - n, r2)}$`, `$${circle(a + m, b - n, r2)}$`, `$${circle(a - m, b + n, r2)}$`, `$${circle(a + n, b + m, r2)}$`]),
          hints: ["원을 평행이동하면 중심만 옮겨지고 반지름은 그대로예요.", "식으로는 $x$ 자리에 $x - m$, $y$ 자리에 $y - n$을 넣어요."],
          explain: `중심 ${josa(pt(a, b), "이/가")} ${pt(a + m, b + n)}${josaOnly(b + n, "으로/로")} 옮겨지고 반지름은 그대로예요. 그래서 ${josa(`$${circle(a + m, b + n, r2)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "translate-line",
      title: "직선의 평행이동",
      level: 2,
      make: (r) => {
        const a = r.pick([-4, -3, -2, 2, 3, 4]);
        const b = r.nonzero(-6, 6);
        const m = r.nonzero(-4, 4);
        const n = r.nonzero(-5, 5);
        const ans = b - a * m + n;
        need(ans !== 0 && ans !== b && ans !== b + n);
        const line = `y = ${linear([[a, "x"], [b, ""]])}`;
        return numeric({
          prompt: `직선 $${line}$${josaOnly(b, "을/를")} ${shift(m, n)}한 직선의 $y$절편을 구하세요.`,
          answer: ans,
          hints: ["$x$ 자리에 $x - m$, $y$ 자리에 $y - n$을 넣어요.", `$${sub("y", n)} = ${num(a)}(${sub("x", m)}) ${b < 0 ? "-" : "+"} ${Math.abs(b)}$를 정리해요.`.replace(/\$를 정리해요\.$/, "$에서 $y = \\square x + \\square$ 꼴로 정리해요.")],
          explain: `$${sub("y", n)} = ${num(a)}(${sub("x", m)}) ${b < 0 ? "-" : "+"} ${Math.abs(b)}$에서 $y = ${linear([[a, "x"], [ans, ""]])}$이니 $y$절편은 ${josa(`$${num(ans)}$`, "이에요/예요")}. 기울기는 그대로 $${num(a)}$인 평행한 직선이에요.`,
        });
      },
    },
    {
      id: "reflect-line",
      title: "직선의 대칭이동",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-5, 5);
        const b = r.nonzero(-5, 5);
        const c = r.nonzero(-7, 7);
        need(Math.abs(a) !== Math.abs(b));
        const k = r.int(0, 3);
        const moved: [number, number, number][] = [
          [a, -b, c],
          [-a, b, c],
          [-a, -b, c],
          [b, a, c],
        ];
        const eq = (t: [number, number, number]) => `$${general(t[0], t[1], t[2])}$`;
        const orig = `${linear([[a, "x"], [b, "y"], [c, ""]])} = 0`;
        return choice(r, {
          prompt: `직선 $${orig}$을 ${MIRRORS[k].name}에 대하여 대칭이동한 직선의 방정식은 무엇일까요?`,
          correct: eq(moved[k]),
          wrong: r.shuffle(moved.filter((_, i) => i !== k).map(eq)),
          hints: ["도형의 대칭이동은 점의 규칙을 그대로 식에 써요.", `${MIRRORS[k].name}에 대하여 대칭이동하려면 식의 ${MIRRORS[k].put}.`],
          explain: `식의 ${MIRRORS[k].put}. 그러면 $${orig}$은 ${eq(moved[k])}이 돼요.`.replace(/\$이 돼요\.$/, "$으로 바뀌어요."),
        });
      },
    },
    {
      id: "circle-two-moves",
      title: "원을 밀고 뒤집기",
      level: 3,
      make: (r) => {
        const c: P = [r.nonzero(-5, 5), r.nonzero(-5, 5)];
        const r2 = r.pick([1, 4, 9, 16, 2, 5, 10]);
        const m = r.nonzero(-4, 4);
        const n = r.nonzero(-4, 4);
        const mir = r.pick(MIRRORS);
        const first = r.bool();
        const mid: P = first ? mir.f(c) : add(c, m, n);
        const end: P = first ? add(mid, m, n) : mir.f(mid);
        const rev: P = first ? mir.f(add(c, m, n)) : add(mir.f(c), m, n);
        const eq = (p: P) => `$${circle(p[0], p[1], r2)}$`;
        need(eq(rev) !== eq(end) && Math.abs(c[0]) !== Math.abs(c[1]));
        const s1 = first ? `${mir.name}에 대하여 대칭이동` : shift(m, n);
        const s2 = first ? shift(m, n) : `${mir.name}에 대하여 대칭이동`;
        return choice(r, {
          prompt: `원 $${circle(c[0], c[1], r2)}$${josaOnly(r2, "을/를")} ${s1}한 다음, 다시 ${s2}한 원의 방정식은 무엇일까요?`,
          correct: eq(end),
          wrong: [eq(rev), ...r.shuffle([eq(mir.f(c)), eq(add(c, m, n)), eq([-end[0], -end[1]])])],
          hints: ["원은 옮겨도 반지름이 그대로예요. 중심이 어디로 가는지만 따라가요.", "이동을 하나씩 차례로 해요."],
          explain: `중심 ${josa(ptP(c), "이/가")} 첫 이동으로 ${ptP(mid)}, 둘째 이동으로 ${ptP(end)}${josaOnly(end[1], "으로/로")} 가요. 반지름은 그대로이니 ${josa(eq(end), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "parabola-shift",
      title: "포물선은 얼마나 밀렸을까",
      level: 3,
      make: (r) => {
        const p = r.int(-4, 4);
        const q = r.int(-4, 4);
        const m = r.nonzero(-5, 5);
        const n = r.nonzero(-5, 5);
        const [p2, q2] = [p + m, q + n];
        need(m + n !== 0 && p !== 0 && p2 !== 0 && Math.abs(p2) <= 5);
        const f = (a: number, b: number) => `y = ${poly([1, -2 * a, a * a + b])}`;
        const v = (a: number, b: number) => `y = ${sq("x", a)}${b === 0 ? "" : b > 0 ? ` + ${b}` : ` - ${-b}`}`;
        return numeric({
          prompt: `포물선 $${f(p, q)}$${josaOnly(p * p + q === 0 ? "x" : p * p + q, "을/를")} $x$축의 방향으로 $m$만큼, $y$축의 방향으로 $n$만큼 평행이동했더니 포물선 $${f(p2, q2)}$${josaOnly(p2 * p2 + q2 === 0 ? "x" : p2 * p2 + q2, "이/가")} 되었어요. $m + n$의 값을 구하세요.`,
          answer: m + n,
          hints: ["두 포물선을 $y = (x - p)^2 + q$ 꼴로 바꿔 꼭짓점을 구해요.", "꼭짓점이 어디에서 어디로 옮겨졌는지 보면 $m$, $n$을 알 수 있어요."],
          explain: `$${v(p, q)}$의 꼭짓점은 ${pt(p, q)}, $${v(p2, q2)}$의 꼭짓점은 ${josa(pt(p2, q2), "이에요/예요")}. $m = ${num(p2)} - ${p < 0 ? `(${p})` : p} = ${num(m)}$, $n = ${num(q2)} - ${q < 0 ? `(${q})` : q} = ${num(n)}$이니 ${josa(`$m + n = ${num(m + n)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "reflect-triangle",
      title: "대칭이동으로 만든 삼각형",
      level: 3,
      make: (r) => {
        const a: P = [r.nonzero(-6, 6), r.nonzero(-6, 6)];
        const [i, j] = r.sample([0, 1, 2], 2);
        const b = MIRRORS[i].f(a);
        const c = MIRRORS[j].f(b);
        const pts: P[] = [a, b, c];
        const area2 = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
        // 축에 나란한 변을 밑변으로
        let base = 0;
        let height = 0;
        let side = "";
        const names = ["A", "B", "C"];
        for (let u = 0; u < 3 && !side; u++) {
          const v = (u + 1) % 3;
          const w = (u + 2) % 3;
          if (pts[u][0] === pts[v][0]) [base, height, side] = [Math.abs(pts[u][1] - pts[v][1]), Math.abs(pts[w][0] - pts[u][0]), names[u] + names[v]];
          else if (pts[u][1] === pts[v][1]) [base, height, side] = [Math.abs(pts[u][0] - pts[v][0]), Math.abs(pts[w][1] - pts[u][1]), names[u] + names[v]];
        }
        need(side !== "" && base * height === area2 && area2 > 0 && Math.abs(a[0]) !== Math.abs(a[1]));
        const sideName = side === "CA" ? "AC" : side;
        return numeric({
          prompt: `점 A${josa(ptP(a), "을/를")} ${MIRRORS[i].name}에 대하여 대칭이동한 점을 B, 점 B를 ${MIRRORS[j].name}에 대하여 대칭이동한 점을 C라 해요. 삼각형 ABC의 넓이를 구하세요.`,
          answer: area2 / 2,
          hints: ["세 점의 좌표를 먼저 구해요.", "좌표 하나가 같은 두 점을 이은 변은 축과 나란해요. 그 변을 밑변으로 잡아요."],
          explain: `B${ptP(b)}, C${josa(ptP(c), "이에요/예요")}. 변 ${sideName}${josaOnly(sideName === "AB" ? "비" : sideName === "BC" ? "씨" : "씨", "은/는")} 축과 나란하고 길이가 ${base}, 나머지 꼭짓점까지의 높이가 ${josa(height, "이에요/예요")}. 넓이는 ${josa(`$\\frac{1}{2} \\times ${base} \\times ${height} = ${area2 / 2}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
