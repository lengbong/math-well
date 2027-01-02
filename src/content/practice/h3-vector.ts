import type { PracticeSet } from "@/content/types";
import { choice, frac, josa, linear, need, num, numeric, paren, type Rng } from "@/lib/practice";

const TRI: [number, number, number][] = [
  [3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [20, 21, 29],
];
const E = (s: string | number) => josa(s, "이에요/예요");
const ar = (s: string) => `\\overrightarrow{${s}}`;
const pt = (v: number[]) => `(${v.map(num).join(", ")})`;
/** '오른쪽 3칸, 아래로 2칸' */
const move = (x: number, y: number) => `${x >= 0 ? "오른쪽" : "왼쪽"} ${Math.abs(x)}칸, ${y >= 0 ? "위로" : "아래로"} ${Math.abs(y)}칸`;
/** 0이 아닌 성분 둘 */
const step = (r: Rng, k = 4): [number, number] => [r.nonzero(-k, k), r.nonzero(-k, k)];
/** 분수 계수가 붙은 벡터. 계수 1은 숨긴다 */
const vt = (n: number, d: number, v: string) => (n === d ? v : n === -d ? `-${v}` : `${frac(n, d)}${v}`);
const VA = "\\vec{a}";
const VB = "\\vec{b}";

const set: PracticeSet = {
  conceptId: "h3-vector",
  templates: [
    {
      id: "chain",
      title: "화살표 이어 붙이기",
      level: 1,
      make: (r) => {
        const [A, B, C, D] = r.sample(["A", "B", "C", "D", "E", "F"], 4);
        const kind = r.pick(["two", "three", "loop"]);
        if (kind === "two")
          return choice(r, {
            prompt: `${josa(`$${ar(A + B)} + ${ar(B + C)}$`, "과/와")} 같은 벡터는 어느 것일까요?`,
            correct: `$${ar(A + C)}$`,
            wrong: [`$${ar(C + A)}$`, `$${ar(B + A)}$`, `$${ar(C + B)}$`, "$\\vec{0}$"],
            hints: ["앞 화살표의 끝점과 뒤 화살표의 시작점이 같아요. 이어 붙일 수 있어요.", "처음 시작점에서 마지막 끝점으로 가는 화살표예요."],
            explain: `${A}에서 출발해 ${B}를 거쳐 ${C}에 도착했으니, 처음 → 마지막인 ${E(`$${ar(A + C)}$`)}.`,
          });
        if (kind === "three")
          return choice(r, {
            prompt: `${josa(`$${ar(A + B)} + ${ar(B + C)} + ${ar(C + D)}$`, "과/와")} 같은 벡터는 어느 것일까요?`,
            correct: `$${ar(A + D)}$`,
            wrong: [`$${ar(D + A)}$`, `$${ar(A + C)}$`, `$${ar(B + D)}$`, "$\\vec{0}$"],
            hints: ["앞에서부터 둘씩 이어 붙여요.", "처음 시작점에서 마지막 끝점으로 가는 화살표예요."],
            explain: `$${ar(A + B)} + ${ar(B + C)} = ${ar(A + C)}$이고, 여기에 $${ar(C + D)}$를 이으면 ${E(`$${ar(A + D)}$`)}.`,
          });
        return choice(r, {
          prompt: `${josa(`$${ar(A + B)} + ${ar(B + C)} + ${ar(C + A)}$`, "과/와")} 같은 벡터는 어느 것일까요?`,
          correct: "$\\vec{0}$",
          wrong: [`$${ar(A + C)}$`, `$${ar(C + A)}$`, `$2${ar(A + B)}$`, `$${ar(A + B)}$`],
          hints: ["이어 붙이면 어디에서 출발해 어디에 도착하나요?", "출발한 점으로 되돌아오면 길이가 0인 화살표예요."],
          explain: `${A}에서 출발해 ${B}, ${C}를 거쳐 다시 ${A}로 돌아왔어요. 시작점과 끝점이 같으니 영벡터 $\\vec{0}$이에요.`,
        });
      },
    },
    {
      id: "same-vector",
      title: "서로 같은 벡터",
      level: 1,
      make: (r) => {
        const a: [number, number] = [r.int(-5, 5), r.int(-5, 5)];
        const d = step(r, 5);
        const b = [a[0] + d[0], a[1] + d[1]];
        const c: [number, number] = [r.int(-5, 5), r.int(-5, 5)];
        need(c[0] !== a[0] || c[1] !== a[1]);
        need(Math.abs(d[0]) !== Math.abs(d[1]));
        const ans = [c[0] + d[0], c[1] + d[1]];
        return choice(r, {
          prompt: `점 A$${pt(a)}$에서 B${josa(`$${pt(b)}$`, "으로/로")} 가는 화살표와 같은 벡터를 점 C$${pt(c)}$에서 출발하게 그리면, 끝점의 좌표는 무엇일까요?`,
          correct: `$${pt(ans)}$`,
          wrong: [`$${pt([c[0] - d[0], c[1] - d[1]])}$`, `$${pt([c[0] + d[1], c[1] + d[0]])}$`, `$${pt([c[0] + d[0], c[1] - d[1]])}$`, `$${pt([c[0] - d[0], c[1] + d[1]])}$`],
          hints: ["A → B가 가로로 몇 칸, 세로로 몇 칸 움직이는지 세요.", "C에서 똑같이 움직여요. 크기와 방향이 같으면 같은 벡터예요."],
          explain: `A → B는 ${move(d[0], d[1])}이에요. C$${pt(c)}$에서 똑같이 움직이면 ${E(`$${pt(ans)}$`)}.`,
        });
      },
    },
    {
      id: "scalar-size",
      title: "실수배한 벡터의 크기",
      level: 1,
      make: (r) => {
        const m = r.int(2, 9);
        const [kn, kd] = r.pick([[-5, 1], [-4, 1], [-3, 1], [-2, 1], [2, 1], [3, 1], [4, 1], [-1, 1], [1, 2], [-1, 2], [-3, 2], [3, 2]]);
        need(kd === 1 || m % 2 === 0);
        const ans = (Math.abs(kn) * m) / kd;
        const k = frac(kn, kd);
        return numeric({
          prompt: `$|${VA}| = ${m}$일 때, $${vt(kn, kd, VA)}$의 크기는 얼마일까요?`,
          answer: ans,
          hints: ["$k\\vec{a}$의 크기는 $|k|\\,|\\vec{a}|$예요.", "음수를 곱하면 방향만 반대가 되고, 크기는 음수가 되지 않아요."],
          explain: `${E(`$|${vt(kn, kd, VA)}| = \\left|${k}\\right| \\times |${VA}| = ${frac(Math.abs(kn), kd)} \\times ${m} = ${ans}$`)}. 방향은 $${VA}$와 ${kn > 0 ? "같아요" : "반대예요"}.`,
        });
      },
    },
    {
      id: "moves-combine",
      title: "움직임으로 더하고 빼기",
      level: 2,
      make: (r) => {
        const a = step(r);
        const b = step(r);
        const m = r.pick([1, 2, 3]);
        const n = r.pick([-2, -1, 1, 2]);
        need(m !== 1 || n !== 1);
        const res = [m * a[0] + n * b[0], m * a[1] + n * b[1]];
        need(res[0] !== 0 && res[1] !== 0 && a[0] * b[1] !== a[1] * b[0]);
        const expr = linear([[m, VA], [n, VB]]);
        return choice(r, {
          prompt: `$${VA}$는 '${move(a[0], a[1])}', $${VB}$는 '${move(b[0], b[1])}'인 벡터예요. $${expr}$는 어떤 움직임일까요?`,
          correct: move(res[0], res[1]),
          wrong: [
            move(m * a[0] - n * b[0], m * a[1] - n * b[1]),
            move(a[0] + n * b[0], a[1] + n * b[1]),
            move(res[0], -res[1]),
            move(-res[0], res[1]),
            move(m * a[0] + b[0], m * a[1] + b[1]),
          ],
          hints: ["가로는 가로끼리, 세로는 세로끼리 계산해요. 왼쪽·아래는 음수로 생각해요.", "실수배하면 가로·세로 칸 수가 모두 그만큼 배가 돼요. 빼기는 반대 방향으로 가기예요."],
          explain: `가로는 $${m} \\times ${paren(a[0])} ${n > 0 ? "+" : "-"} ${Math.abs(n)} \\times ${paren(b[0])} = ${num(res[0])}$, 세로는 $${m} \\times ${paren(a[1])} ${n > 0 ? "+" : "-"} ${Math.abs(n)} \\times ${paren(b[1])} = ${num(res[1])}$, 그래서 ${move(res[0], res[1])}이에요.`,
        });
      },
    },
    {
      id: "subtract-points",
      title: "벡터의 뺄셈",
      level: 2,
      make: (r) => {
        const [X, Y, Z] = r.sample(["O", "A", "B", "C", "P", "Q"], 3);
        const minus = r.bool();
        const expr = minus ? `${ar(X + Y)} - ${ar(X + Z)}` : `${ar(X + Y)} + ${ar(Z + X)}`;
        return choice(r, {
          prompt: `${josa(`$${expr}$`, "과/와")} 같은 벡터는 어느 것일까요?`,
          correct: `$${ar(Z + Y)}$`,
          wrong: [`$${ar(Y + Z)}$`, `$${ar(X + Z)}$`, `$${ar(Y + X)}$`, `$${ar(X + Y)}$`],
          hints: minus
            ? ["같은 점에서 출발한 두 화살표의 차는 '빼는 벡터의 끝 → 빼지는 벡터의 끝'이에요.", `$${ar(X + Z)}$에 무엇을 더해야 $${ar(X + Y)}$가 되는지 생각해요.`]
            : ["더하는 순서를 바꿔도 돼요.", `$${ar(Z + X)}$ 다음에 $${ar(X + Y)}$를 이어 붙여요.`],
          explain: minus
            ? `빼는 벡터의 끝 ${Z}에서 빼지는 벡터의 끝 ${Y}로 가는 화살표예요. 확인: $${ar(X + Z)} + ${ar(Z + Y)} = ${ar(X + Y)}$.`
            : `순서를 바꾸면 $${ar(Z + X)} + ${ar(X + Y)}$예요. ${Z}에서 ${X}를 거쳐 ${Y}로 가니 ${E(`$${ar(Z + Y)}$`)}.`,
        });
      },
    },
    {
      id: "direction-and-size",
      title: "방향과 크기로 벡터 정하기",
      level: 2,
      make: (r) => {
        const p = r.int(2, 9);
        const q = r.int(1, 12);
        need(p !== q);
        const same = r.bool();
        const s = same ? 1 : -1;
        return choice(r, {
          prompt: `$|${VA}| = ${p}$일 때, $${VA}$와 방향이 ${same ? "같고" : "반대이고"} 크기가 ${q}인 벡터는 어느 것일까요?`,
          correct: `$${vt(s * q, p, VA)}$`,
          wrong: [`$${vt(-s * q, p, VA)}$`, `$${vt(s * p, q, VA)}$`, `$${vt(s * q, 1, VA)}$`, `$${vt(s * p * q, 1, VA)}$`, `$${vt(-s * p, q, VA)}$`],
          hints: [`먼저 $${VA}$ 방향의 단위벡터 $\\frac{1}{${p}}${VA}$를 만들어요. 크기가 1이에요.`, `단위벡터를 ${q}배 해요. 방향이 반대이면 음수를 곱해요.`],
          explain: `$\\frac{1}{${p}}${VA}$는 $${VA}$와 같은 방향이고 크기가 1이에요. 여기에 ${josa(`$${num(s * q)}$`, "을/를")} 곱한 $${vt(s * q, p, VA)}$는 크기가 ${q}이고 방향이 $${VA}$와 ${same ? "같아요" : "반대예요"}.`,
        });
      },
    },
    {
      id: "right-angle-sum",
      title: "직각으로 만나는 두 벡터의 합",
      level: 2,
      make: (r) => {
        const [a0, b0, c] = r.pick(TRI);
        const [a, b] = r.bool() ? [a0, b0] : [b0, a0];
        const story = r.bool();
        return numeric({
          prompt: story
            ? `배가 동쪽으로 ${a} km 간 다음 북쪽으로 ${b} km 갔어요. 두 움직임을 벡터 $${VA}$, $${VB}$로 나타낼 때, $|${VA} + ${VB}|$는 얼마일까요?`
            : `$|${VA}| = ${a}$, $|${VB}| = ${b}$이고, $${VA}$의 끝에 $${VB}$를 이어 붙였더니 두 화살표가 직각으로 꺾였어요. $|${VA} + ${VB}|$는 얼마일까요?`,
          answer: c,
          hints: ["두 화살표와 합 화살표가 직각삼각형을 만들어요.", "합의 크기는 빗변의 길이예요. 두 크기를 그냥 더하면 안 돼요."],
          explain: `$${VA} + ${VB}$는 직각삼각형의 빗변이에요. ${E(`$\\sqrt{${a}^2 + ${b}^2} = \\sqrt{${c * c}} = ${c}$`)}. ${josa(`$${a} + ${b} = ${a + b}$`, "이/가")} 아니에요.`,
        });
      },
    },
    {
      id: "combo-to-target",
      title: "두 벡터로 목표에 닿기",
      level: 3,
      make: (r) => {
        const a = step(r, 3);
        const b = step(r, 3);
        const m = r.nonzero(-3, 3);
        const n = r.nonzero(-3, 3);
        const det = a[0] * b[1] - a[1] * b[0];
        const t = [m * a[0] + n * b[0], m * a[1] + n * b[1]];
        need(det !== 0 && t[0] !== 0 && t[1] !== 0 && m !== n);
        const ask = r.bool();
        return numeric({
          prompt: `$${VA}$는 '${move(a[0], a[1])}', $${VB}$는 '${move(b[0], b[1])}'인 벡터예요. $m${VA} + n${VB}$가 '${move(t[0], t[1])}'인 벡터가 되게 하는 실수 $m$, $n$에 대하여 $${ask ? "m" : "n"}$의 값은 얼마일까요?`,
          answer: ask ? m : n,
          hints: ["가로끼리, 세로끼리 식을 하나씩 세워요. 왼쪽·아래는 음수예요.", `가로: $${linear([[a[0], "m"], [b[0], "n"]])} = ${num(t[0])}$, 세로: $${linear([[a[1], "m"], [b[1], "n"]])} = ${num(t[1])}$`],
          explain: `가로에서 $${linear([[a[0], "m"], [b[0], "n"]])} = ${num(t[0])}$, 세로에서 ${E(`$${linear([[a[1], "m"], [b[1], "n"]])} = ${num(t[1])}$`)}. 연립해서 풀면 $m = ${num(m)}$, ${E(`$n = ${num(n)}$`)}.`,
        });
      },
    },
    {
      id: "parallelogram",
      title: "평행사변형 속 벡터",
      level: 3,
      make: (r) => {
        const [m, n] = r.pick([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2]]);
        const s = m + n;
        // [설명, a의 계수(분자, 분모), b의 계수(분자, 분모), 풀이]
        const cases: [string, [number, number], [number, number], string][] = [
          ["변 BC의 중점을 M", [1, 1], [1, 2], `$${ar("AM")} = ${ar("AB")} + ${ar("BM")}$이고 $${ar("BC")} = ${ar("AD")} = ${VB}$이므로 $${ar("BM")} = \\frac{1}{2}${VB}$예요.`],
          ["변 CD의 중점을 M", [1, 2], [1, 1], `$${ar("AM")} = ${ar("AD")} + ${ar("DM")}$이고 $${ar("DC")} = ${ar("AB")} = ${VA}$이므로 $${ar("DM")} = \\frac{1}{2}${VA}$예요.`],
          ["두 대각선의 교점을 M", [1, 2], [1, 2], `$${ar("AC")} = ${VA} + ${VB}$이고, 평행사변형의 두 대각선은 서로를 이등분하니 M은 AC의 중점이에요.`],
          [`변 BC를 ${josa(`$${m} : ${n}$`, "으로/로")} 내분하는 점을 M`, [1, 1], [m, s], `$${ar("AM")} = ${ar("AB")} + ${ar("BM")}$이고 $${ar("BC")} = ${VB}$, $BM : MC = ${m} : ${n}$이므로 $${ar("BM")} = \\frac{${m}}{${s}}${VB}$예요.`],
          [`변 DC를 ${josa(`$${m} : ${n}$`, "으로/로")} 내분하는 점을 M`, [m, s], [1, 1], `$${ar("AM")} = ${ar("AD")} + ${ar("DM")}$이고 $${ar("DC")} = ${VA}$, $DM : MC = ${m} : ${n}$이므로 $${ar("DM")} = \\frac{${m}}{${s}}${VA}$예요.`],
          [`변 CD를 ${josa(`$${m} : ${n}$`, "으로/로")} 내분하는 점을 M`, [n, s], [1, 1], `$${ar("AM")} = ${ar("AD")} + ${ar("DM")}$이고 $${ar("DC")} = ${VA}$, $CM : MD = ${m} : ${n}$이므로 $${ar("DM")} = \\frac{${n}}{${s}}${VA}$예요.`],
        ];
        const [desc, ca, cb, why] = cases[r.pick([0, 1, 2, 3, 3, 4, 4, 5, 5])];
        const show = (x: [number, number], y: [number, number]) => `$${vt(x[0], x[1], VA)} + ${vt(y[0], y[1], VB)}$`;
        const flip = (x: [number, number]): [number, number] => (x[0] === x[1] ? [1, 2] : x[1] === 2 ? [1, 1] : [x[1] - x[0], x[1]]);
        return choice(r, {
          prompt: `평행사변형 ABCD에서 $${ar("AB")} = ${VA}$, $${ar("AD")} = ${VB}$예요. ${desc}이라 할 때, $${ar("AM")}$을 $${VA}$, $${VB}$로 나타내면 무엇일까요?`,
          correct: show(ca, cb),
          wrong: [show(cb, ca), show(flip(ca), cb), show(ca, flip(cb)), show([1, 1], [1, 1]), show([1, 2], [1, 2]), show(flip(ca), flip(cb))],
          hints: ["A에서 M까지 평행사변형의 변을 따라가는 길을 찾아요.", `평행사변형의 마주 보는 변은 같은 벡터예요: $${ar("DC")} = ${VA}$, $${ar("BC")} = ${VB}$`],
          explain: `${why} 그래서 ${E(`$${ar("AM")} = ${vt(ca[0], ca[1], VA)} + ${vt(cb[0], cb[1], VB)}$`)}.`,
        });
      },
    },
    {
      id: "angle-sum-size",
      title: "벌어진 두 벡터의 합과 차의 크기",
      level: 3,
      make: (r) => {
        const p = r.int(1, 7);
        const q = r.int(1, 7);
        need(p !== q);
        const deg = r.pick([60, 120]);
        const plus = r.bool();
        // |a ± b|² = p² + q² ± 2pq cos θ
        const cross = (deg === 60 ? 1 : -1) * (plus ? 1 : -1) * p * q;
        const ans = p * p + q * q + cross;
        const inner = plus ? 180 - deg : deg;
        return numeric({
          prompt: `$|${VA}| = ${p}$, $|${VB}| = ${q}$이고, 두 벡터를 같은 점에서 출발시켰을 때 벌어진 각이 $${deg}^\\circ$예요. $|${VA} ${plus ? "+" : "-"} ${VB}|^2$의 값은 얼마일까요?`,
          answer: ans,
          hints: plus
            ? [`$${VA}$의 끝에 $${VB}$를 이어 붙이면 삼각형이 돼요. 꺾이는 곳의 각은 $180^\\circ - ${deg}^\\circ = ${inner}^\\circ$예요.`, "코사인법칙으로 나머지 한 변의 제곱을 구해요."]
            : [`$${VA} - ${VB}$는 $${VB}$의 끝에서 $${VA}$의 끝으로 가는 화살표예요. 두 벡터와 삼각형을 이뤄요.`, `두 변 ${p}, ${q}의 끼인각이 $${deg}^\\circ$예요. 코사인법칙을 써요.`],
          explain: `두 변이 ${p}, ${q}이고 끼인각이 $${inner}^\\circ$인 삼각형의 나머지 한 변이에요. 코사인법칙으로 ${E(`$${p * p} + ${q * q} - 2 \\times ${p} \\times ${q} \\times \\cos ${inner}^\\circ = ${p * p + q * q} ${cross > 0 ? "+" : "-"} ${p * q} = ${ans}$`)}.`,
        });
      },
    },
  ],
};
export default set;
