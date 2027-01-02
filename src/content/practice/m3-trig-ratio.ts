import type { PracticeSet } from "@/content/types";
import { choice, gcd, josa, josaOnly, need, numeric, reduce, sqrtTex, type Rng } from "@/lib/practice";

/** 기약분수(\dfrac). 정수면 정수 */
const df = (n: number, d: number) => {
  const [a, b] = reduce(n, d);
  return b === 1 ? String(a) : `\\dfrac{${a}}{${b}}`;
};
/** (num·√rad)/den 을 간단히 한 꼴 */
function radFrac(numer: number, rad: number, den: number): string {
  let out = 1;
  let inn = rad;
  for (let k = Math.floor(Math.sqrt(rad)); k >= 2; k--) {
    while (inn % (k * k) === 0) {
      out *= k;
      inn /= k * k;
    }
  }
  if (inn === 1) return df(numer * out, den);
  const [n, d] = reduce(numer * out, den);
  const top = `${n === 1 ? "" : n}\\sqrt{${inn}}`;
  return d === 1 ? top : `\\dfrac{${top}}{${d}}`;
}
const seg = (s: string) => `\\overline{${s}}`;

type Side = "a" | "b" | "c";
interface Tri {
  a: number;
  b: number;
  c: number;
}
/** ∠C = 90°인 직각삼각형 ABC: a = BC, b = CA, c = AB */
const NAME: Record<Side, string> = { a: "BC", b: "CA", c: "AB" };
const TRIPLES: [number, number, number][] = [
  [3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41],
];
function tri(r: Rng, maxScale = 1): Tri {
  const [x, y, z] = r.pick(TRIPLES);
  const k = r.int(1, maxScale);
  const [a, b] = r.bool() ? [x, y] : [y, x];
  return { a: a * k, b: b * k, c: z * k };
}
interface Ratio {
  fn: "sin" | "cos" | "tan";
  angle: "A" | "B";
  top: Side;
  bottom: Side;
}
const RATIOS: Ratio[] = [
  { fn: "sin", angle: "A", top: "a", bottom: "c" },
  { fn: "cos", angle: "A", top: "b", bottom: "c" },
  { fn: "tan", angle: "A", top: "a", bottom: "b" },
  { fn: "sin", angle: "B", top: "b", bottom: "c" },
  { fn: "cos", angle: "B", top: "a", bottom: "c" },
  { fn: "tan", angle: "B", top: "b", bottom: "a" },
];
const tex = (q: Ratio) => `\\${q.fn} ${q.angle}`;
/** 어떤 변을 어떤 변으로 나누는지 말로 */
const how = (q: Ratio) =>
  q.fn === "sin" ? "(마주 보는 변) ÷ (빗변)" : q.fn === "cos" ? "(빗변이 아닌 낀 변) ÷ (빗변)" : "(마주 보는 변) ÷ (빗변이 아닌 낀 변)";
const given = (t: Tri, sides: Side[]) => sides.map((s) => `$${seg(NAME[s])} = ${t[s]}$`);
const RIGHT = "$\\angle C = 90°$인 직각삼각형 ABC";
const ratioEq = (q: Ratio, t: Tri) =>
  `${tex(q)} = \\dfrac{${seg(NAME[q.top])}}{${seg(NAME[q.bottom])}} = \\dfrac{${t[q.top]}}{${t[q.bottom]}}${gcd(t[q.top], t[q.bottom]) > 1 ? ` = ${df(t[q.top], t[q.bottom])}` : ""}`;
const value = (q: Ratio, t: Tri) => t[q.top] / t[q.bottom];

const set: PracticeSet = {
  conceptId: "m3-trig-ratio",
  templates: [
    {
      id: "read-ratio",
      title: "삼각비 읽기",
      level: 1,
      make: (r) => {
        const t = tri(r);
        const q = r.pick(RATIOS);
        const all = r.shuffle([df(t.a, t.c), df(t.b, t.c), df(t.a, t.b), df(t.b, t.a), df(t.c, t.a), df(t.c, t.b)]);
        const g = given(t, ["a", "b", "c"]);
        return choice(r, {
          prompt: `${RIGHT}에서 ${g[0]}, ${g[1]}, ${josa(g[2], "이에요/예요")}. $${tex(q)}$의 값은 무엇일까요?`,
          correct: `$${df(t[q.top], t[q.bottom])}$`,
          wrong: all.map((x) => `$${x}$`),
          hints: [`먼저 기준각 $\\angle ${q.angle}$와 마주 보는 변, 낀 변, 빗변을 찾아요.`, `$\\${q.fn}$의 값은 ${how(q)}로 구해요.`],
          explain: `기준각은 $\\angle ${q.angle}$이고, $\\${q.fn}$의 값은 ${how(q)}로 구해요. ${josa(`$${ratioEq(q, t)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "missing-side-first",
      title: "빠진 변 먼저 구하기",
      level: 1,
      make: (r) => {
        const t = tri(r, 3);
        need(t.c <= 52);
        const miss = r.pick(["a", "b", "c"] as Side[]);
        const q = r.pick(RATIOS.filter((x) => x.top === miss || x.bottom === miss));
        const known = (["a", "b", "c"] as Side[]).filter((s) => s !== miss);
        const g = given(t, known);
        const [k1, k2] = known.map((s) => t[s]);
        const pyth = miss === "c" ? `\\sqrt{${k1}^2 + ${k2}^2}` : `\\sqrt{${k2}^2 - ${k1}^2}`;
        return numeric({
          prompt: `${RIGHT}에서 ${g[0]}, ${josa(g[1], "이에요/예요")}. $${tex(q)}$의 값을 분수로 답하세요.`,
          answer: value(q, t),
          hints: [`피타고라스 정리로 $${seg(NAME[miss])}$의 길이를 먼저 구해요.`, `$\\${q.fn}$의 값은 ${how(q)}로 구해요.`],
          explain: `$${seg(NAME[miss])} = ${pyth} = ${t[miss]}$이므로 ${josa(`$${ratioEq(q, t)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "side-from-ratio",
      title: "삼각비로 변의 길이 구하기",
      level: 1,
      make: (r) => {
        const q = r.pick(RATIOS.slice(0, 3));
        const n = r.int(1, 6);
        const d = r.int(2, 7);
        need(gcd(n, d) === 1 && (q.fn === "tan" ? n !== d : n < d));
        const k = r.int(2, 6);
        const [top, bottom] = [n * k, d * k];
        const askTop = r.bool();
        const [known, knownLen, ask, ans] = askTop ? [q.bottom, bottom, q.top, top] : [q.top, top, q.bottom, bottom];
        const eq = `\\dfrac{${askTop ? seg(NAME[ask]) : top}}{${askTop ? bottom : seg(NAME[ask])}} = ${df(n, d)}`;
        return numeric({
          prompt: `${RIGHT}에서 $${seg(NAME[known])} = ${knownLen}$이고 $${tex(q)} = ${df(n, d)}$${josaOnly(n, "이에요/예요")}. $${seg(NAME[ask])}$의 길이를 구하세요.`,
          answer: ans,
          hints: [`$${tex(q)} = \\dfrac{${seg(NAME[q.top])}}{${seg(NAME[q.bottom])}}$의 식에 아는 길이를 넣어요.`, "비례식처럼 풀어요."],
          explain: `$${eq}$${josaOnly(n, "이므로/므로")} ${josa(`$${seg(NAME[ask])} = ${askTop ? `${bottom} \\times ${df(n, d)}` : `${top} \\div ${df(n, d)}`} = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "ratio-to-ratio",
      title: "삼각비 하나로 다른 삼각비 구하기",
      level: 2,
      make: (r) => {
        const t = tri(r);
        const [g, q] = r.sample(RATIOS.slice(0, 3), 2);
        const third = (["a", "b", "c"] as Side[]).find((s) => s !== g.top && s !== g.bottom)!;
        return numeric({
          prompt: `${RIGHT}에서 $${tex(g)} = ${df(t[g.top], t[g.bottom])}$일 때, $${tex(q)}$의 값을 분수로 답하세요.`,
          answer: value(q, t),
          hints: [`$${seg(NAME[g.top])} = ${t[g.top]}$, $${seg(NAME[g.bottom])} = ${t[g.bottom]}$인 직각삼각형을 하나 그려요.`, "나머지 한 변은 피타고라스 정리로 구해요."],
          explain: `$${seg(NAME[g.top])} = ${t[g.top]}$, $${seg(NAME[g.bottom])} = ${t[g.bottom]}$인 직각삼각형을 그리면 피타고라스 정리에서 ${josa(`$${seg(NAME[third])} = ${t[third]}$`, "이에요/예요")}. 그래서 ${josa(`$${ratioEq(q, t)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "ratio-with-root",
      title: "근호가 남는 삼각비",
      level: 2,
      make: (r) => {
        const m = r.int(1, 5);
        const n = r.int(1, 5);
        const h = m * m + n * n;
        need(m !== n && gcd(m, n) === 1 && !Number.isInteger(Math.sqrt(h)));
        const askSin = r.bool();
        const sin = radFrac(m, h, h);
        const cos = radFrac(n, h, h);
        return choice(r, {
          prompt: `${RIGHT}에서 $\\tan A = ${df(m, n)}$일 때, $\\${askSin ? "sin" : "cos"} A$의 값은 무엇일까요?`,
          correct: `$${askSin ? sin : cos}$`,
          wrong: [`$${askSin ? cos : sin}$`, `$${df(askSin ? m : n, h)}$`, `$${sqrtTex(h)}$`, `$${df(n, m)}$`],
          hints: [`$${seg("BC")} = ${m}$, $${seg("CA")} = ${n}$인 직각삼각형을 하나 그려요.`, "빗변의 길이는 피타고라스 정리로 구하고, 분모에 근호가 있으면 유리화해요."],
          explain: `$${seg("BC")} = ${m}$, $${seg("CA")} = ${n}$인 직각삼각형을 그리면 ${josa(`$${seg("AB")} = \\sqrt{${m}^2 + ${n}^2} = ${sqrtTex(h)}$`, "이에요/예요")}. $\\${askSin ? "sin" : "cos"} A = \\dfrac{${askSin ? m : n}}{${sqrtTex(h)}} = ${askSin ? sin : cos}$ 꼴로 정리돼요.`,
        });
      },
    },
    {
      id: "third-side-with-root",
      title: "삼각비와 빗변으로 남은 변 구하기",
      level: 2,
      make: (r) => {
        const [n, d] = r.pick([[2, 3], [1, 3], [1, 2], [3, 4], [2, 5], [1, 4], [3, 7], [2, 7], [1, 5], [4, 7], [5, 7], [5, 6]]);
        const k = r.int(1, 4);
        const useSin = r.bool();
        const c = d * k;
        const first = n * k;
        const [s1, s2] = useSin ? ["BC", "CA"] : ["CA", "BC"];
        const rest = d * d - n * n;
        return choice(r, {
          prompt: `${RIGHT}에서 $${seg("AB")} = ${c}$이고 $\\${useSin ? "sin" : "cos"} A = ${df(n, d)}$일 때, $${seg(s2)}$의 길이는 무엇일까요?`,
          correct: `$${sqrtTex(rest, k)}$`,
          wrong: [`$${first}$`, `$${sqrtTex(d * d + n * n, k)}$`, `$${k * rest}$`, `$${c - first}$`, `$${sqrtTex(rest)}$`],
          hints: [`먼저 $${seg(s1)} = ${c} \\times ${df(n, d)}$${josaOnly(n, "을/를")} 계산해요.`, "남은 변은 피타고라스 정리로 구해요."],
          explain: `$${seg(s1)} = ${c} \\times ${df(n, d)} = ${first}$${josaOnly(first, "이에요/예요")}. 피타고라스 정리에서 $${seg(s2)}^2 = ${c}^2 - ${first}^2 = ${c * c - first * first}$이니 $${seg(s2)} = ${sqrtTex(rest, k)}$ 꼴이에요.`,
        });
      },
    },
    {
      id: "two-angles",
      title: "두 예각의 삼각비 더하기",
      level: 2,
      make: (r) => {
        const t = tri(r, 3);
        need([5, 10, 15, 13, 26, 39].includes(t.c)); // 답의 분모가 너무 커지지 않게 작은 삼각형만
        const kind = r.int(0, 3);
        const [p, q] = [
          [RATIOS[0], RATIOS[3]],
          [RATIOS[2], RATIOS[5]],
          [RATIOS[0], RATIOS[5]],
          [RATIOS[4], RATIOS[2]],
        ][kind];
        const g = given(t, ["a", "b", "c"]);
        const [sn, sd] = reduce(t[p.top] * t[q.bottom] + t[q.top] * t[p.bottom], t[p.bottom] * t[q.bottom]);
        return numeric({
          prompt: `${RIGHT}에서 ${g[0]}, ${g[1]}, ${josa(g[2], "이에요/예요")}. $${tex(p)} + ${tex(q)}$의 값을 분수로 답하세요.`,
          answer: sn / sd,
          hints: ["기준각이 바뀌면 마주 보는 변과 낀 변도 바뀌어요.", "두 삼각비를 각각 구한 뒤 더해요."],
          explain: `$${ratioEq(p, t)}$, $${ratioEq(q, t)}$ 꼴이에요. 더하면 $${df(t[p.top], t[p.bottom])} + ${df(t[q.top], t[q.bottom])} = ${df(sn, sd)}$ 꼴이 돼요.`,
        });
      },
    },
    {
      id: "altitude-angle",
      title: "숨은 각 찾기",
      level: 3,
      make: (r) => {
        const [x, y, z] = r.pick(TRIPLES);
        const k = r.int(1, 3);
        const [ab, ac] = r.bool() ? [x * k, y * k] : [y * k, x * k];
        const bc = z * k;
        need(bc <= 52);
        const nearB = r.bool();
        const fn = r.pick(["sin", "cos", "tan"] as const);
        // ∠BAD = ∠C, ∠CAD = ∠B
        const same = nearB ? "C" : "B";
        const [opp, adj] = nearB ? [ab, ac] : [ac, ab];
        const [oppN, adjN] = nearB ? ["AB", "AC"] : ["AC", "AB"];
        const [top, bottom, topN, bottomN] = fn === "sin" ? [opp, bc, oppN, "BC"] : fn === "cos" ? [adj, bc, adjN, "BC"] : [opp, adj, oppN, adjN];
        const other = nearB ? "B" : "C";
        return numeric({
          prompt: `$\\angle A = 90°$인 직각삼각형 ABC에서 $${seg("AB")} = ${ab}$, ${josa(`$${seg("AC")} = ${ac}$`, "이에요/예요")}. 꼭짓점 A에서 빗변 BC에 내린 수선의 발을 D라 하고 $\\angle ${nearB ? "BAD" : "CAD"} = x$라 할 때, $\\${fn} x$의 값을 분수로 답하세요.`,
          answer: top / bottom,
          hints: [`$x$와 크기가 같은 각을 삼각형 ABC에서 찾아요. $x = 90° - \\angle ${other}$예요.`, "빗변 BC의 길이는 피타고라스 정리로 구해요."],
          explain: `삼각형 ${nearB ? "ABD" : "ACD"}에서 $x = 90° - \\angle ${other}$이고, 삼각형 ABC에서 $\\angle ${same} = 90° - \\angle ${other}$이므로 $x = \\angle ${same}$예요. $${seg("BC")} = \\sqrt{${ab}^2 + ${ac}^2} = ${bc}$이니 ${josa(`$\\${fn} x = \\${fn} ${same} = \\dfrac{${seg(topN)}}{${seg(bottomN)}} = \\dfrac{${top}}{${bottom}}${gcd(top, bottom) > 1 ? ` = ${df(top, bottom)}` : ""}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "area-perimeter",
      title: "삼각비로 넓이·둘레 구하기",
      level: 3,
      make: (r) => {
        const [x, y, z] = r.pick(TRIPLES.slice(0, 4));
        const k = r.int(2, 4);
        const useSin = r.bool();
        const [a0, b0] = r.bool() ? [x, y] : [y, x];
        const [a, b, c] = [a0 * k, b0 * k, z * k];
        const askArea = r.bool();
        const first = useSin ? a : b;
        const second = useSin ? b : a;
        const [n1, n2] = useSin ? ["BC", "CA"] : ["CA", "BC"];
        return numeric({
          prompt: `${RIGHT}에서 $${seg("AB")} = ${c}$이고 $\\${useSin ? "sin" : "cos"} A = ${df(first, c)}$일 때, 삼각형 ABC의 ${askArea ? "넓이" : "둘레의 길이"}를 구하세요.`,
          answer: askArea ? (a * b) / 2 : a + b + c,
          hints: [`빗변에 삼각비를 곱해 $${seg(n1)}$의 길이를 구해요.`, "남은 변은 피타고라스 정리로 구해요."],
          explain: `$${seg(n1)} = ${c} \\times ${df(first, c)} = ${first}$, $${seg(n2)} = \\sqrt{${c}^2 - ${first}^2} = ${second}$${josaOnly(second, "이에요/예요")}. ${askArea ? `직각을 낀 두 변이 밑변과 높이이니 넓이는 ${josa(`$\\dfrac{1}{2} \\times ${first} \\times ${second} = ${(a * b) / 2}$`, "이에요/예요")}.` : `둘레의 길이는 ${josa(`$${first} + ${second} + ${c} = ${a + b + c}$`, "이에요/예요")}.`}`,
        });
      },
    },
  ],
};
export default set;
