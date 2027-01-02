import type { PracticeSet } from "@/content/types";
import { choice, frac, gcd, josa, josaOnly, linear, need, num, numeric, paren, pickOne, reduce, signed, type Rng } from "@/lib/practice";

const lin = (a: number, b: number) => linear([[a, "x"], [b, ""]]);
const E = (s: string) => josa(s, "이에요/예요");
const pt = (x: number, y: number) => `(${num(x)}, ${num(y)})`;
/** 분수 n/d 뒤에 붙는 조사(분자로 고른다). 정수면 그 수로 고른다 */
const fracJosa = (n: number, d: number, pair: `${string}/${string}`) => `$${frac(n, d)}$${josaOnly(Math.abs(reduce(n, d)[0]), pair)}`;
const ptJ = (x: number, y: number) => josa(`$${pt(x, y)}$`, "을/를");
/** 기울기가 분수 n/d인 일차식 (n/d)x + b */
function fracLin(n: number, d: number, b: number): string {
  const [p, q] = reduce(n, d);
  if (q === 1) return lin(p, b);
  return `${p < 0 ? "-" : ""}\\frac{${Math.abs(p)}}{${q}}x${b === 0 ? "" : ` ${signed(b)}`}`;
}
/** 기울기 식 (y2 - y1)/(x2 - x1) */
const slopeTex = (x1: number, y1: number, x2: number, y2: number) => `\\frac{${num(y2)} - ${paren(y1)}}{${num(x2)} - ${paren(x1)}}`;
const SLOPES: [number, number][] = [[1, 2], [1, 3], [2, 3], [3, 2], [4, 3], [5, 2], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [1, 4], [3, 4]];
const fracSlope = (r: Rng): [number, number] => {
  const [n, d] = r.pick(SLOPES);
  return [n * r.pick([1, -1]), d];
};

const set: PracticeSet = {
  conceptId: "m2-slope",
  templates: [
    {
      id: "y-increase",
      title: "y의 값의 증가량",
      level: 1,
      make: (r) => {
        const a = r.nonzero(-6, 6);
        const b = r.nonzero(-9, 9);
        const d = r.int(2, 6);
        need(Math.abs(a) !== 1);
        const from = r.bool();
        const p = r.int(-4, 4);
        const how = from ? `$x$의 값이 $${num(p)}$에서 $${num(p + d)}$까지 증가할 때` : `$x$의 값이 ${d}만큼 증가할 때`;
        return numeric({
          prompt: `일차함수 $y = ${lin(a, b)}$에서 ${how}, $y$의 값의 증가량은 얼마일까요?`,
          answer: a * d,
          hints: from
            ? [`$x$의 값의 증가량은 ${E(`$${num(p + d)} - ${paren(p)} = ${d}$`)}.`, "기울기는 ($y$의 값의 증가량) ÷ ($x$의 값의 증가량)이에요."]
            : ["기울기는 ($y$의 값의 증가량) ÷ ($x$의 값의 증가량)이고, $x$의 계수와 같아요."],
          explain: `기울기가 $${num(a)}$이고 $x$의 값의 증가량이 ${d}일 때 $y$의 값의 증가량은 ${E(`$${paren(a)} \\times ${d} = ${num(a * d)}$`)}.${a < 0 ? ` $y$의 값이 ${-a * d}만큼 감소한다는 뜻이에요.` : ""}`,
        });
      },
    },
    {
      id: "slope-two-points",
      title: "두 점으로 기울기 구하기",
      level: 1,
      make: (r) => {
        const m = r.nonzero(-5, 5);
        const dx = r.int(1, 5) * r.pick([1, -1]);
        const x1 = r.int(-5, 5);
        const y1 = r.int(-7, 7);
        const [x2, y2] = [x1 + dx, y1 + m * dx];
        need(Math.abs(y2) <= 15 && Math.abs(m) !== 1 && Math.abs(dx) !== 1);
        return numeric({
          prompt: `두 점 $${pt(x1, y1)}$, ${ptJ(x2, y2)} 지나는 일차함수의 그래프의 기울기는 얼마일까요?`,
          answer: m,
          hints: ["기울기는 ($y$의 값의 증가량) ÷ ($x$의 값의 증가량)이에요.", "분자와 분모에서 빼는 순서를 똑같이 맞춰요."],
          explain: `${E(`$${slopeTex(x1, y1, x2, y2)} = \\frac{${num(y2 - y1)}}{${num(x2 - x1)}} = ${num(m)}$`)}.`,
        });
      },
    },
    {
      id: "sign-direction",
      title: "기울기의 부호와 그래프의 방향",
      level: 1,
      make: (r) => {
        const [n, d] = r.bool(0.5) ? fracSlope(r) : [r.nonzero(-9, 9), 1];
        const b = r.int(-9, 9);
        const up = n > 0;
        const choices = ["$y$의 값도 증가하고, 그래프는 오른쪽 위로 향해요", "$y$의 값도 증가하고, 그래프는 오른쪽 아래로 향해요", "$y$의 값은 감소하고, 그래프는 오른쪽 위로 향해요", "$y$의 값은 감소하고, 그래프는 오른쪽 아래로 향해요"];
        return pickOne({
          prompt: `일차함수 $y = ${fracLin(n, d, b)}$에서 $x$의 값이 증가할 때, $y$의 값과 그래프의 방향은 어떻게 될까요?`,
          choices,
          correct: choices[up ? 0 : 3],
          hints: ["기울기의 부호를 봐요. $y$절편은 방향과 상관없어요."],
          explain: `기울기가 ${fracJosa(n, d, "으로/로")} ${up ? "양수" : "음수"}예요. 그래서 $x$의 값이 증가할 때 $y$의 값은 ${up ? "증가하고, 그래프는 오른쪽 위로" : "감소하고, 그래프는 오른쪽 아래로"} 향해요.`,
        });
      },
    },
    {
      id: "steepest",
      title: "가장 가파른 그래프, 가장 완만한 그래프",
      level: 2,
      make: (r) => {
        const four = r.sample(SLOPES, 4).map(([n, d]) => [n * r.pick([1, -1]), d] as [number, number]);
        const steep = r.bool(0.65);
        const abs = (s: [number, number]) => Math.abs(s[0]) / s[1];
        const ans = four.reduce((best, s) => ((steep ? abs(s) > abs(best) : abs(s) < abs(best)) ? s : best));
        // 값이 가장 큰(작은) 것과 답이 다르게: 부호에 속지 않는지 본다
        const byValue = four.reduce((best, s) => ((steep ? s[0] / s[1] > best[0] / best[1] : s[0] / s[1] < best[0] / best[1]) ? s : best));
        need(byValue !== ans);
        const tex = (s: [number, number]) => `$${frac(s[0], s[1])}$`;
        return pickOne({
          prompt: `기울기가 각각 ${four.map(tex).join(", ")}인 네 일차함수의 그래프가 있어요. 이 가운데 가장 ${steep ? "가파른($y$축에 가장 가까운)" : "완만한($x$축에 가장 가까운)"} 그래프의 기울기는 무엇일까요?`,
          choices: four.map(tex),
          correct: tex(ans),
          hints: ["가파른 정도는 기울기의 절댓값으로 비교해요. 부호는 방향만 알려 줘요."],
          explain: `기울기의 절댓값을 차례로 쓰면 ${four.map((s) => `$${frac(Math.abs(s[0]), s[1])}$`).join(", ")}. 절댓값이 가장 ${steep ? "큰" : "작은"} 것을 찾으면, 기울기가 ${tex(ans)}인 그래프가 가장 ${steep ? "가팔라요" : "완만해요"}.`,
        });
      },
    },
    {
      id: "missing-coordinate",
      title: "기울기로 빠진 좌표 찾기",
      level: 2,
      make: (r) => {
        const m = r.nonzero(-5, 5);
        const dx = r.int(2, 5);
        const p = r.int(-5, 4);
        const s = r.int(-8, 8);
        const k = s - m * dx;
        need(Math.abs(k) <= 20 && k !== 0);
        return numeric({
          prompt: `두 점 $(${num(p)}, k)$, ${ptJ(p + dx, s)} 지나는 직선의 기울기가 $${num(m)}$일 때, $k$의 값은 얼마일까요?`,
          answer: k,
          hints: [`$x$의 값의 증가량은 ${E(`$${num(p + dx)} - ${paren(p)} = ${dx}$`)}.`, `$y$의 값의 증가량 $${num(s)} - k$를 ${josa(dx, "으로/로")} 나눈 값이 기울기예요.`],
          explain: `$\\frac{${num(s)} - k}{${dx}} = ${num(m)}$에서 $${num(s)} - k = ${num(m * dx)}$, ${E(`$k = ${num(k)}$`)}.`,
        });
      },
    },
    {
      id: "parallel-pick",
      title: "평행한 그래프 고르기",
      level: 2,
      make: (r) => {
        const a = r.pick([2, 3, 4, 5, -2, -3, -4]);
        const b = r.nonzero(-7, 7);
        need(Math.abs(b) !== Math.abs(a) && Math.abs(b) !== 1);
        let correct: string;
        let why: string;
        if (r.bool()) {
          const c = r.nonzero(-4, 4);
          const d = r.nonzero(-6, 6);
          need(a * c + d !== b && a * c + d !== 0);
          correct = `$y = ${num(a)}(x ${signed(c)}) ${signed(d)}$`;
          why = `${correct}의 괄호를 풀면 ${josa(`$y = ${lin(a, a * c + d)}$`, "으로/로")}, 기울기가 ${josa(`$${num(a)}$`, "으로/로")} 같고 $y$절편이 ${josa(`$${num(a * c + d)}$`, "으로/로")} 달라서 평행해요.`;
        } else {
          const b2 = r.nonzero(-9, 9);
          need(b2 !== b);
          correct = `$y = ${lin(a, b2)}$`;
          why = `${correct}의 그래프는 기울기가 ${josa(`$${num(a)}$`, "으로/로")} 같고 $y$절편이 ${josa(`$${num(b2)}$`, "으로/로")} 달라서 평행해요.`;
        }
        return choice(r, {
          prompt: `다음 중 그래프가 일차함수 $y = ${lin(a, b)}$의 그래프와 평행한 것은 무엇일까요?`,
          correct,
          wrong: [`$y = ${lin(a, b)}$`, `$y = ${lin(-a, b)}$`, `$y = ${fracLin(1, a, b)}$`, `$y = ${lin(b, a)}$`],
          hints: ["기울기가 같고 $y$절편이 다르면 평행해요.", "기울기와 $y$절편이 모두 같으면 평행이 아니라 일치예요."],
          explain: `${why} ${josa(`$y = ${lin(a, b)}$`, "은/는")} 기울기와 $y$절편이 모두 같아 일치해요. 일치하는 것은 평행하다고 하지 않아요.`,
        });
      },
    },
    {
      id: "walk-point",
      title: "기울기와 y절편으로 지나는 점 찾기",
      level: 2,
      make: (r) => {
        const p = r.int(2, 5);
        const q = r.nonzero(-5, 5);
        const b = r.nonzero(-6, 6);
        const k = r.pick([1, 1, 2, -1]);
        need(gcd(p, q) === 1 && Math.abs(q) !== p);
        const on = (x: number, y: number) => p * (y - b) === q * x;
        const [x, y] = [k * p, b + k * q];
        const wrong = ([[k * q, b + k * p], [x, b - k * q], [x, k * q], [b, k * q], [k * q, k * p]] as [number, number][]).filter(([wx, wy]) => !on(wx, wy)).map(([wx, wy]) => `$${pt(wx, wy)}$`);
        return choice(r, {
          prompt: `기울기가 $${frac(q, p)}$이고 $y$절편이 $${num(b)}$인 일차함수의 그래프가 지나는 점은 무엇일까요?`,
          correct: `$${pt(x, y)}$`,
          wrong,
          hints: [`$y$절편이 $${num(b)}$이니 점 $${pt(0, b)}$에서 출발해요.`, `기울기가 $${frac(q, p)}$이면 오른쪽으로 ${p}칸 갈 때 ${q > 0 ? "위" : "아래"}로 ${Math.abs(q)}칸 가요.`],
          explain: `점 $${pt(0, b)}$에서 출발해요. $x$의 값이 ${p}만큼 증가할 때마다 $y$의 값은 ${Math.abs(q)}만큼 ${q > 0 ? "증가" : "감소"}하므로, $x$좌표가 $${num(x)}$인 점의 $y$좌표는 ${E(`$${num(b)} + ${paren(k * q)} = ${num(y)}$`)}. 그래서 점 ${ptJ(x, y)} 지나요.`,
        });
      },
    },
    {
      id: "collinear",
      title: "한 직선 위의 세 점",
      level: 3,
      make: (r) => {
        const m = r.nonzero(-4, 4);
        const d1 = r.int(1, 4);
        const d2 = r.int(1, 4);
        const x1 = r.int(-5, 2);
        const y1 = r.int(-8, 8);
        const [x2, y2, x3] = [x1 + d1, y1 + m * d1, x1 + d1 + d2];
        const k = y2 + m * d2;
        need(d1 !== d2 && Math.abs(m) !== 1 && Math.abs(y2) <= 15 && Math.abs(k) <= 20 && k !== 0);
        return numeric({
          prompt: `세 점 $${pt(x1, y1)}$, $${pt(x2, y2)}$, $(${num(x3)}, k)$가 한 직선 위에 있을 때, $k$의 값은 얼마일까요?`,
          answer: k,
          hints: ["한 직선 위에서는 어느 두 점을 잡아도 기울기가 같아요.", "앞의 두 점으로 기울기를 먼저 구해요."],
          explain: `앞의 두 점의 기울기는 ${E(`$${slopeTex(x1, y1, x2, y2)} = \\frac{${num(y2 - y1)}}{${d1}} = ${num(m)}$`)}. 뒤의 두 점의 기울기도 같아야 하니 $\\frac{k - ${paren(y2)}}{${num(x3)} - ${paren(x2)}} = ${num(m)}$, $k - ${paren(y2)} = ${num(m * d2)}$, ${E(`$k = ${num(k)}$`)}.`,
        });
      },
    },
    {
      id: "parallel-through-points",
      title: "평행한 직선이 지나는 점",
      level: 3,
      make: (r) => {
        const a = r.nonzero(-5, 5);
        const b = r.nonzero(-9, 9);
        const p = r.int(-5, 4);
        const dx = r.int(2, 5);
        const q = r.int(-8, 8);
        const k = q + a * dx;
        need(Math.abs(a) !== 1 && q !== a * p + b && Math.abs(k) <= 24 && k !== 0);
        return numeric({
          prompt: `두 점 $${pt(p, q)}$, $(${num(p + dx)}, k)$를 지나는 직선이 일차함수 $y = ${lin(a, b)}$의 그래프와 평행할 때, $k$의 값은 얼마일까요?`,
          answer: k,
          hints: ["평행한 두 직선은 기울기가 같아요.", `두 점을 지나는 직선의 기울기가 ${josa(`$${num(a)}$`, "이/가")} 되게 해요.`],
          explain: `평행하려면 기울기가 ${josa(`$${num(a)}$`, "으로/로")} 같아야 해요. $\\frac{k - ${paren(q)}}{${num(p + dx)} - ${paren(p)}} = ${num(a)}$에서 $k - ${paren(q)} = ${num(a * dx)}$, ${E(`$k = ${num(k)}$`)}.`,
        });
      },
    },
  ],
};
export default set;
