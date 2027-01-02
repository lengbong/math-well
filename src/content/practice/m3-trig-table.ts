import type { PracticeSet } from "@/content/types";
import { choice, josa, need, num, numeric, pickOne, round, type Rng } from "@/lib/practice";

/** 삼각비의 표에 적힌 값(소수 넷째 자리까지 반올림) */
const rad = (d: number) => (d * Math.PI) / 180;
const S = (d: number) => round(Math.sin(rad(d)), 4);
const C = (d: number) => round(Math.cos(rad(d)), 4);
const T = (d: number) => round(Math.tan(rad(d)), 4);
const f4 = (x: number) => x.toFixed(4);
type Fn = "sin" | "cos" | "tan";
const VAL: Record<Fn, (d: number) => number> = { sin: S, cos: C, tan: T };
const KO: Record<Fn, string> = { sin: "사인", cos: "코사인", tan: "탄젠트" };
const tex = (fn: Fn, d: number) => `\\${fn} ${d}°`;
/** 표의 한 줄 */
const row = (d: number) => `- ${d}°: sin ${f4(S(d))}, cos ${f4(C(d))}, tan ${f4(T(d))}`;
const rows = (ds: number[]) => ds.map(row).join("\n");
/** 이어진 각 세 개(1° 이상 89° 이하) */
const three = (r: Rng) => {
  const a = r.int(2, 86);
  return [a, a + 1, a + 2];
};

/** 0°, 45°, 90°의 삼각비 가운데 값이 정수인 것 */
const EXACT: { t: string; v: number }[] = [
  { t: "\\sin 0°", v: 0 },
  { t: "\\cos 0°", v: 1 },
  { t: "\\tan 0°", v: 0 },
  { t: "\\sin 90°", v: 1 },
  { t: "\\cos 90°", v: 0 },
  { t: "\\tan 45°", v: 1 },
];

/** 옳은지 그른지 가리는 문장 */
const FACTS: { s: string; ok: boolean; why: string }[] = [
  { s: "$0° \\le x \\le 90°$에서 $x$가 커지면 $\\sin x$의 값도 커져요.", ok: true, why: "반지름이 1인 사분원에서 $\\sin x = \\overline{PH}$예요. 점 P가 위로 올라갈수록 $\\overline{PH}$가 길어지니 $\\sin x$는 0에서 1까지 커져요." },
  { s: "$0° \\le x \\le 90°$에서 $x$가 커지면 $\\cos x$의 값도 커져요.", ok: false, why: "$\\cos x = \\overline{OH}$인데, 점 P가 위로 올라갈수록 $\\overline{OH}$는 짧아져요. $\\cos x$는 1에서 0까지 작아져요." },
  { s: "$\\tan 90°$의 값은 정할 수 없어요.", ok: true, why: "$x = 90°$이면 반직선 OP가 점 A를 지나는 접선과 평행해서 만나는 점 T가 없어요. 그래서 $\\tan 90°$의 값은 정할 수 없어요." },
  { s: "$\\tan 90° = 1$이에요.", ok: false, why: "값이 1인 것은 $\\tan 45°$예요. $\\tan 90°$는 반직선 OP와 접선이 만나지 않아 값을 정할 수 없어요." },
  { s: "$0° \\le x \\le 90°$일 때 $\\sin x$의 값은 1보다 커질 수 없어요.", ok: true, why: "$\\sin x = \\overline{PH}$는 빗변 $\\overline{OP} = 1$보다 길 수 없어요. 그래서 $0 \\le \\sin x \\le 1$이에요." },
  { s: "$0° \\le x < 90°$일 때 $\\tan x$의 값은 1보다 커질 수 없어요.", ok: false, why: "$\\tan 45° = 1$이고, $x$가 45°보다 커지면 $\\overline{AT}$가 끝없이 길어져요. 예를 들어 $\\tan 60° = \\sqrt{3}$은 1보다 커요." },
  { s: "$\\sin 0°$와 $\\tan 0°$의 값은 모두 0이에요.", ok: true, why: "$x = 0°$이면 점 P가 A와 겹쳐 $\\overline{PH}$와 $\\overline{AT}$의 길이가 모두 0이에요." },
  { s: "$\\cos 0° = 0$이에요.", ok: false, why: "$x = 0°$이면 H가 A와 겹쳐 $\\overline{OH} = 1$이에요. 그래서 $\\cos 0° = 1$이에요." },
  { s: "$\\sin 90° = 1$, $\\cos 90° = 0$이에요.", ok: true, why: "$x = 90°$이면 점 P가 y축 위에 있어 $\\overline{PH} = 1$, $\\overline{OH} = 0$이에요." },
  { s: "반지름이 1인 사분원에서 $\\cos x$는 점 P에서 x축에 내린 수선 $\\overline{PH}$의 길이와 같아요.", ok: false, why: "$\\overline{PH}$의 길이는 $\\sin x$예요. $\\cos x$는 $\\overline{OH}$의 길이와 같아요." },
  { s: "삼각비의 표에 적힌 값은 대부분 반올림한 어림한 값이에요.", ok: true, why: "표는 삼각비의 값을 소수 넷째 자리까지 반올림해서 적어요. 그래서 표로 구한 길이에는 '약'을 붙여요." },
  { s: "$x$가 45°보다 크고 90°보다 작으면 $\\sin x < \\cos x$예요.", ok: false, why: "45°보다 큰 각에서는 $\\overline{PH}$가 $\\overline{OH}$보다 길어요. 그래서 $\\sin x > \\cos x$예요." },
  { s: "$x$가 45°보다 크고 90°보다 작으면 $\\tan x > 1$이에요.", ok: true, why: "$\\tan 45° = 1$이고 $x$가 커지면 $\\tan x$도 커져요. 그래서 45°보다 큰 각에서는 $\\tan x > 1$이에요." },
  { s: "반지름이 2인 사분원에서 재면 $\\sin 40°$의 값은 2배가 돼요.", ok: false, why: "선분 $\\overline{PH}$의 길이는 2배가 되지만 빗변도 2배라서 비는 그대로예요. 삼각비의 값은 원의 크기와 관계없어요." },
];

const set: PracticeSet = {
  conceptId: "m3-trig-table",
  templates: [
    {
      id: "exact-values",
      title: "0°, 45°, 90°의 삼각비 계산",
      level: 1,
      make: (r) => {
        const [a, b, c] = r.sample(EXACT, 3);
        const [p, q] = [r.int(2, 6), r.int(2, 6)];
        const minus = r.bool();
        const ans = p * a.v + q * b.v + (minus ? -c.v : c.v);
        need(a.v + b.v + c.v >= 1 && p !== q && ans >= 0);
        return numeric({
          prompt: `$${p}${a.t} + ${q}${b.t} ${minus ? "-" : "+"} ${c.t}$의 값을 구하세요.`,
          answer: ans,
          hints: ["반지름이 1인 사분원에서 점 P를 양 끝(0°, 90°)으로 옮겼을 때의 선분의 길이를 떠올려요.", "$\\sin 0° = 0$, $\\cos 0° = 1$, $\\tan 0° = 0$, $\\sin 90° = 1$, $\\cos 90° = 0$, $\\tan 45° = 1$"],
          explain: `$${a.t} = ${a.v}$, $${b.t} = ${b.v}$, $${c.t} = ${c.v}$이에요. 그래서 ${josa(`$${p} \\times ${a.v} + ${q} \\times ${b.v} ${minus ? "-" : "+"} ${c.v} = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "read-table",
      title: "표에서 삼각비의 값 읽기",
      level: 1,
      make: (r) => {
        const ds = three(r);
        const d = r.pick(ds);
        const fn = r.pick<Fn>(["sin", "cos", "tan"]);
        const others = (["sin", "cos", "tan"] as Fn[]).filter((k) => k !== fn);
        const near = r.pick(ds.filter((k) => k !== d));
        const correct = f4(VAL[fn](d));
        return choice(r, {
          prompt: `다음은 삼각비의 표의 일부예요. $${tex(fn, d)}$의 값은 무엇일까요?\n\n${rows(ds)}`,
          correct,
          wrong: [f4(VAL[others[0]](d)), f4(VAL[others[1]](d)), f4(VAL[fn](near)), f4(VAL[others[0]](near))],
          hints: [`먼저 ${d}°의 줄을 찾아요.`, `그 줄에서 ${KO[fn]}(${fn}) 값을 읽어요.`],
          explain: `${d}°의 줄에서 ${fn} 값을 읽으면 ${josa(`$${tex(fn, d)} = ${correct}$`, "이에요/예요")}. 같은 줄의 다른 값이나 옆줄의 값과 헷갈리지 않게 조심해요.`,
        });
      },
    },
    {
      id: "find-angle",
      title: "표에서 각의 크기 찾기",
      level: 1,
      make: (r) => {
        const ds = three(r);
        const d = r.pick(ds);
        const fn = r.pick<Fn>(["sin", "cos", "tan"]);
        const v = f4(VAL[fn](d));
        // 같은 값이 표의 다른 칸에 또 나오면 헷갈리므로 버린다
        const all = ds.flatMap((k) => [S(k), C(k), T(k)].map(f4));
        need(all.filter((x) => x === v).length === 1);
        return numeric({
          prompt: `다음은 삼각비의 표의 일부예요. $\\${fn} x = ${v}$인 $x$는 몇 도일까요?\n\n${rows(ds)}`,
          answer: d,
          unit: "°",
          hints: [`${fn} 값만 차례로 훑어보며 ${v}${josaOnly4(v)} 찾아요.`, "그 값이 있는 줄의 각이 답이에요."],
          explain: `${fn} 값이 ${v}인 줄은 ${d}°예요. 그래서 ${josa(`$x = ${d}°$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "biggest-smallest",
      title: "각이 커질 때 값의 변화로 비교하기",
      level: 1,
      make: (r) => {
        const fn = r.pick<Fn>(["sin", "cos", "tan"]);
        const ds = r.sample(Array.from({ length: 17 }, (_, i) => 5 + 5 * i), 4).sort((a, b) => a - b);
        const big = r.bool();
        // sin, tan는 각이 클수록 크고 cos은 각이 작을수록 크다
        const up = fn !== "cos";
        const ans = big === up ? ds[3] : ds[0];
        return pickOne({
          prompt: `$${ds.map((d) => tex(fn, d)).join("$, $")}$ 가운데 값이 가장 ${big ? "큰" : "작은"} 것은 무엇일까요?`,
          choices: ds.map((d) => `$${tex(fn, d)}$`),
          correct: `$${tex(fn, ans)}$`,
          hints: [`$0° \\le x \\le 90°$에서 $x$가 커질 때 $\\${fn} x$의 값이 커지는지 작아지는지 떠올려요.`],
          explain: `$x$가 0°에서 90°까지 커질 때 $\\${fn} x$의 값은 ${up ? "커져요" : "작아져요"}. 그래서 값이 가장 ${big ? "큰" : "작은"} 것은 각이 가장 ${big === up ? "큰" : "작은"} ${josa(`$${tex(fn, ans)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "segment-name",
      title: "사분원에서 선분의 길이와 삼각비",
      level: 2,
      make: (r) => {
        const d = r.pick([...Array.from({ length: 40 }, (_, i) => 10 + i), ...Array.from({ length: 30 }, (_, i) => 51 + i)]);
        const seg = r.pick([
          { name: "PH", fn: "sin" as Fn, why: "직각삼각형 POH에서 빗변 $\\overline{OP} = 1$이므로 $\\sin x = \\overline{PH}$" },
          { name: "OH", fn: "cos" as Fn, why: "직각삼각형 POH에서 빗변 $\\overline{OP} = 1$이므로 $\\cos x = \\overline{OH}$" },
          { name: "AT", fn: "tan" as Fn, why: "직각삼각형 TOA에서 밑변 $\\overline{OA} = 1$이므로 $\\tan x = \\overline{AT}$" },
        ]);
        const all: Fn[] = ["sin", "cos", "tan"];
        return choice(r, {
          prompt: `원점 O가 중심이고 반지름이 1인 사분원 위의 점 P에서 x축에 내린 수선의 발을 H라 하고, 점 A(1, 0)을 지나고 x축에 수직인 직선이 반직선 OP와 만나는 점을 T라고 해요. $\\angle AOP = ${d}°$일 때 선분 ${seg.name}의 길이와 같은 것은 무엇일까요?`,
          correct: `$${tex(seg.fn, d)}$`,
          wrong: [...all.filter((k) => k !== seg.fn).map((k) => `$${tex(k, d)}$`), `$\\dfrac{1}{${tex(seg.fn, d)}}$`],
          hints: ["분모가 되는 변의 길이가 1이면 삼각비가 그대로 선분의 길이가 돼요.", "PH와 OH는 빗변이 1인 삼각형 POH의 변이고, AT는 밑변이 1인 삼각형 TOA의 변이에요."],
          explain: `${seg.why}예요. 그래서 선분 ${seg.name}의 길이는 $${tex(seg.fn, d)}$와 같아요.`,
        });
      },
    },
    {
      id: "side-length",
      title: "표의 값으로 변의 길이 구하기",
      level: 2,
      make: (r) => {
        const d = r.int(8, 82);
        const hyp = r.pick([2, 5, 10, 20, 50, 100]);
        const useSin = r.bool();
        const v = useSin ? S(d) : C(d);
        const fn = useSin ? "sin" : "cos";
        const side = useSin ? "BC" : "AC";
        const ans = round(hyp * v);
        return numeric({
          prompt: `$\\angle C = 90°$, $\\angle A = ${d}°$, $\\overline{AB} = ${hyp}$인 직각삼각형 ABC에서 $\\overline{${side}}$의 길이는 약 얼마일까요? 소수로 답하세요. (삼각비의 표에서 $\\sin ${d}° = ${f4(S(d))}$, $\\cos ${d}° = ${f4(C(d))}$)`,
          answer: ans,
          tolerance: 0.0005,
          hints: [`$\\overline{${side}}$는 $\\angle A$의 ${useSin ? "대변(마주 보는 변)" : "이웃변(빗변이 아닌, 각 A에 붙은 변)"}이에요. sin과 cos 가운데 어느 것을 써야 할까요?`, `$\\overline{${side}} = \\overline{AB} \\times \\${fn} ${d}°$`],
          explain: `$\\${fn} ${d}° = \\dfrac{\\overline{${side}}}{\\overline{AB}}$이므로 $\\overline{${side}} = ${hyp} \\${fn} ${d}° \\approx ${hyp} \\times ${f4(v)}$, 곧 약 ${josa(num(ans), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "order-three",
      title: "sin, cos, tan의 크기 비교",
      level: 2,
      make: (r) => {
        const d = r.int(46, 89);
        const s = `\\sin ${d}°`;
        const c = `\\cos ${d}°`;
        const t = `\\tan ${d}°`;
        const ord = (x: string, y: string, z: string) => `$${x} < ${y} < ${z}$`;
        return choice(r, {
          prompt: `$${s}$, $${c}$, $${t}$를 작은 것부터 차례로 나열한 것은 무엇일까요?`,
          correct: ord(c, s, t),
          wrong: [ord(s, c, t), ord(t, c, s), ord(c, t, s), ord(s, t, c), ord(t, s, c)],
          hints: [`${d}°는 45°보다 큰 각이에요. 사분원에서 $\\overline{PH}$와 $\\overline{OH}$ 가운데 어느 쪽이 더 긴가요?`, "$\\tan 45° = 1$이고, sin과 cos은 1보다 클 수 없어요."],
          explain: `45°보다 큰 각에서는 $\\overline{PH} > \\overline{OH}$라서 $${s} > ${c}$예요. 또 $${t} > \\tan 45° = 1$인데 $${s}$는 1보다 작아요. 표로 확인하면 $${c} = ${f4(C(d))}$, $${s} = ${f4(S(d))}$, $${t} = ${f4(T(d))}$ 순서로 커져요.`,
        });
      },
    },
    {
      id: "true-false",
      title: "삼각비의 성질, 옳을까 그를까",
      level: 2,
      make: (r) => {
        const f = r.pick(FACTS);
        return pickOne({
          prompt: `다음 설명은 옳을까요?\n\n${f.s}`,
          choices: ["옳아요", "옳지 않아요"],
          correct: f.ok ? "옳아요" : "옳지 않아요",
          hints: ["반지름이 1인 사분원에서 $\\sin x = \\overline{PH}$, $\\cos x = \\overline{OH}$, $\\tan x = \\overline{AT}$예요. 점 P를 움직이며 생각해요."],
          explain: f.why,
        });
      },
    },
    {
      id: "nearest-angle",
      title: "표에서 가장 가까운 각 찾기",
      level: 3,
      make: (r) => {
        const len = r.pick([5, 10, 20]);
        const ds = (() => {
          const a = r.int(40, 78);
          return [a, a + 1, a + 2, a + 3];
        })();
        const d = r.pick(ds);
        // 벽에서 사다리 아래 끝까지의 거리를 소수 둘째 자리(5 m, 20 m이면 첫째 자리)까지 정한다
        const step = len === 10 ? 100 : 10;
        const dist = Math.round(len * Math.cos(rad(d)) * step) / step;
        const ratio = round(dist / len, 4);
        const gaps = ds.map((k) => Math.abs(C(k) - ratio));
        const best = ds[gaps.indexOf(Math.min(...gaps))];
        const sorted = [...gaps].sort((x, y) => x - y);
        need(best === d && sorted[1] - sorted[0] > 0.004 && sorted[0] > 0.0001 && dist >= 1);
        return numeric({
          prompt: `길이가 ${len} m인 사다리를 벽에 기대었더니, 사다리의 아래 끝이 벽에서 ${num(dist)} m 떨어져 있었어요. 사다리가 땅과 이루는 각은 몇 도에 가장 가까울까요? 아래 표의 값을 쓰세요.\n\n${ds.map((k) => `$\\cos ${k}° = ${f4(C(k))}$`).join(", ")}`,
          answer: d,
          unit: "°",
          hints: ["사다리가 빗변, 벽까지의 거리가 밑변인 직각삼각형을 떠올려요.", `땅과 이루는 각을 $x$라 하면 $\\cos x = \\dfrac{${num(dist)}}{${len}}$이에요. 이 값과 가장 가까운 값을 표에서 찾아요.`],
          explain: `땅과 이루는 각을 $x$라 하면 $\\cos x = \\dfrac{${num(dist)}}{${len}} = ${num(ratio)}$ 쯤이에요. 표에서 이 값에 가장 가까운 것은 $\\cos ${d}° = ${f4(C(d))}$이므로 약 ${d}°예요.`,
        });
      },
    },
    {
      id: "two-sides",
      title: "표의 값으로 두 변의 길이의 합 구하기",
      level: 3,
      make: (r) => {
        const d = r.int(8, 82);
        const R = r.pick([10, 20, 50, 100]);
        const [ph, oh] = [round(R * S(d)), round(R * C(d))];
        const ans = round(ph + oh);
        need(d !== 45);
        return numeric({
          prompt: `원점 O가 중심이고 반지름이 ${R}인 사분원 위의 점 P에서 x축에 내린 수선의 발을 H라고 해요. 점 A(${R}, 0)에 대하여 $\\angle AOP = ${d}°$일 때, $\\overline{PH} + \\overline{OH}$의 값은 약 얼마일까요? 소수로 답하세요. ($\\sin ${d}° = ${f4(S(d))}$, $\\cos ${d}° = ${f4(C(d))}$, $\\tan ${d}° = ${f4(T(d))}$)`,
          answer: ans,
          tolerance: 0.0005,
          hints: [`직각삼각형 POH의 빗변은 반지름 $\\overline{OP} = ${R}$이에요.`, `$\\overline{PH} = ${R} \\sin ${d}°$, $\\overline{OH} = ${R} \\cos ${d}°$`],
          explain: `빗변이 $\\overline{OP} = ${R}$이므로 $\\overline{PH} = ${R} \\sin ${d}° \\approx ${num(ph)}$, $\\overline{OH} = ${R} \\cos ${d}° \\approx ${num(oh)}$ 쯤이에요. 합은 약 ${josa(`$${num(ph)} + ${num(oh)} = ${num(ans)}$`, "이에요/예요")}. tan의 값은 쓰지 않아요.`,
        });
      },
    },
  ],
};
/** 소수 넷째 자리까지 적은 수(글자) 뒤의 "을/를" */
function josaOnly4(v: string): string {
  return josa(v, "을/를").slice(v.length);
}
export default set;
