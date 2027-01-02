import type { PracticeSet } from "@/content/types";
import { choice, frac, josa, josaOnly, need, num, numeric, rawFrac, reduce } from "@/lib/practice";

type Pair = `${string}/${string}`;
/** 분수(또는 정수)로 끝나는 문장의 끝말 */
const E = (n: number, d: number, pair: Pair = "이에요/예요") => josaOnly(reduce(n, d)[0], pair);
const tail = (n: number, d: number) => (reduce(n, d)[1] === d ? "" : ` = ${frac(n, d)}`);
const comb = (n: number, k: number) => {
  let v = 1;
  for (let i = 0; i < k; i++) v = (v * (n - i)) / (i + 1);
  return Math.round(v);
};
const C = (n: number, k: number) => `\\,_{${n}}\\mathrm{C}_{${k}}`;
const pw = (n: number, d: number, e: number) => (e === 0 ? "" : e === 1 ? rawFrac(n, d) : `\\left(${rawFrac(n, d)}\\right)^{${e}}`);
const times = (parts: string[]) => parts.filter(Boolean).join(" \\times ");
/** P(X = k)의 분자(분모는 v^n)와 식 */
const exact = (n: number, k: number, u: number, v: number) => comb(n, k) * u ** k * (v - u) ** (n - k);
const exactTex = (n: number, k: number, u: number, v: number) => times([k === 0 || k === n ? "" : C(n, k), pw(u, v, k), pw(v - u, v, n - k)]);
/** 이항분포 표기. dec이면 p를 소수로 */
const B = (n: number, u: number, v: number, dec = false) => `\\mathrm{B}(${n}, ${dec ? num(u / v) : frac(u, v)})`;
/** "B(n, p)를" 처럼 조사까지 */
const BJ = (n: number, u: number, v: number, pair: Pair, dec = false) => `$${B(n, u, v, dec)}$${dec ? josaOnly(num(u / v), pair) : E(u, v, pair)}`;
const FRACS: [number, number][] = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6]];
/** O·X 이야기: 성공 확률 u/v */
const STORIES = [
  { u: 1, v: 3, run: (n: number) => `한 판에서 이길 확률이 $\\frac{1}{3}$인 가위바위보를 ${n}판 할 때`, o: "이김", x: "못 이김", hit: "한 판 이길" },
  { u: 2, v: 3, run: (n: number) => `성공률이 $\\frac{2}{3}$인 선수가 자유투를 ${n}번 던질 때`, o: "성공", x: "실패", hit: "한 번 성공할" },
  { u: 3, v: 4, run: (n: number) => `성공률이 $\\frac{3}{4}$인 선수가 자유투를 ${n}번 던질 때`, o: "성공", x: "실패", hit: "한 번 성공할" },
  { u: 1, v: 5, run: (n: number) => `오지선다형 문제 ${n}개를 모두 아무렇게나 찍을 때`, o: "맞힘", x: "틀림", hit: "한 문제 맞힐" },
  { u: 1, v: 4, run: (n: number) => `사지선다형 문제 ${n}개를 모두 아무렇게나 찍을 때`, o: "맞힘", x: "틀림", hit: "한 문제 맞힐" },
  { u: 1, v: 2, run: (n: number) => `동전 한 개를 ${n}번 던질 때`, o: "앞면", x: "뒷면", hit: "한 번 앞면이 나올" },
  { u: 1, v: 6, run: (n: number) => `주사위 한 개를 ${n}번 던질 때`, o: "6의 눈", x: "다른 눈", hit: "한 번 6의 눈이 나올" },
  { u: 2, v: 5, run: (n: number) => `안타를 칠 확률이 $\\frac{2}{5}$인 타자가 타석에 ${n}번 설 때`, o: "안타", x: "안타 아님", hit: "한 번 안타를 칠" },
];

const set: PracticeSet = {
  conceptId: "h2-binomial-distribution",
  templates: [
    {
      id: "identify",
      title: "어떤 이항분포일까",
      level: 1,
      make: (r) => {
        const n = r.pick([8, 10, 12, 15, 20, 25, 30, 40, 50]);
        const pct = r.pick([20, 30, 40, 60, 70, 80, 90]);
        const small = r.pick([2, 3, 4, 5]);
        const f = r.int(1, 6);
        const t = r.pick([
          { text: `주사위 한 개를 ${n}번 던질 때 ${f}의 눈이 나오는 횟수`, u: 1, v: 6, dec: false, why: `한 번 던질 때 ${f}의 눈이 나올 확률` },
          { text: `성공률이 ${pct}%인 선수가 자유투를 ${n}번 던질 때 넣는 개수`, u: pct, v: 100, dec: true, why: "한 번 던져 넣을 확률" },
          { text: `동전 한 개를 ${n}번 던질 때 앞면이 나오는 횟수`, u: 1, v: 2, dec: false, why: "한 번 던질 때 앞면이 나올 확률" },
          { text: `불량률이 ${small}%인 공장에서 만든 제품 ${n}개 중 불량품의 개수`, u: small, v: 100, dec: true, why: "제품 하나가 불량품일 확률" },
          { text: `오지선다형 문제 ${n}개를 모두 아무렇게나 찍을 때 맞힌 문제의 개수`, u: 1, v: 5, dec: false, why: "한 문제를 찍어 맞힐 확률" },
          { text: `한 판에서 이길 확률이 $\\frac{1}{3}$인 가위바위보를 ${n}판 할 때 이긴 판의 수`, u: 1, v: 3, dec: false, why: "한 판에서 이길 확률" },
        ]);
        const [u, v] = reduce(t.u, t.v);
        const p = t.dec ? num(t.u / t.v) : frac(u, v);
        const opt = (a: number | string, b: string) => `$\\mathrm{B}(${a}, ${b})$`;
        return choice(r, {
          prompt: `${t.text}를 확률변수 $X$라 할 때, $X$가 따르는 분포는?`,
          correct: opt(n, p),
          wrong: [
            opt(n, t.dec ? num(1 - t.u / t.v) : frac(v - u, v)),
            opt(t.dec ? 100 : v, p),
            opt(n, `\\frac{1}{${n}}`),
            opt(p, String(n)),
            opt(2 * n, p),
          ],
          hints: ["$\\mathrm{B}(n, p)$에서 $n$은 시행 횟수, $p$는 한 번의 성공 확률이에요."],
          explain: `시행 횟수가 $n = ${n}$이고, ${t.why}이 $p = ${p}$${t.dec ? josaOnly(p, "이라/라") : E(u, v, "이라/라")} ${BJ(n, t.u, t.v, "이에요/예요", t.dec)}.`,
        });
      },
    },
    {
      id: "count-strings",
      title: "O가 k개인 줄의 개수",
      level: 1,
      make: (r) => {
        const n = r.int(4, 8);
        const k = r.int(2, n - 2);
        return numeric({
          prompt: `O와 X를 ${n}개 늘어놓은 줄 가운데 O가 정확히 ${k}개인 줄은 모두 몇 개일까요?`,
          answer: comb(n, k),
          unit: "개",
          hints: [`${n}칸 중 O가 들어갈 ${k}칸을 고르는 방법의 수예요.`, "고른 칸의 순서는 상관없으니 조합이에요."],
          explain: `${n}칸 중 O를 놓을 ${k}칸을 고르면 줄이 하나 정해져요. $${C(n, k)} = ${comb(n, k)}$${josaOnly(comb(n, k), "이라/라")} ${comb(n, k)}개예요.`,
        });
      },
    },
    {
      id: "string-prob",
      title: "O·X 줄 하나의 확률",
      level: 1,
      make: (r) => {
        const t = r.pick(STORIES);
        const n = r.int(3, 5);
        const marks = Array.from({ length: n }, () => r.bool(0.5));
        const k = marks.filter(Boolean).length;
        need(k >= 1 && k <= n - 1 && t.v ** n <= 1024);
        const top = t.u ** k * (t.v - t.u) ** (n - k);
        const bottom = t.v ** n;
        need(reduce(top, bottom)[1] <= 1000);
        const line = marks.map((m) => (m ? "O" : "X")).join("");
        return numeric({
          prompt: `${t.run(n)}, 결과가 차례로 정확히 ${line}(O는 ${t.o}, X는 ${t.x})일 확률을 분수로 답하세요.`,
          answer: top / bottom,
          hints: [`O의 확률은 $${frac(t.u, t.v)}$, X의 확률은 $${frac(t.v - t.u, t.v)}$${E(t.v - t.u, t.v)}.`, "시행이 서로 독립이니 차례대로 곱해요."],
          explain: `O가 ${k}개, X가 ${n - k}개라서 $${times([pw(t.u, t.v, k), pw(t.v - t.u, t.v, n - k)])} = ${rawFrac(top, bottom)}${tail(top, bottom)}$${E(top, bottom)}. 순서가 정해진 줄 하나라서 줄의 개수를 곱하지 않아요.`,
        });
      },
    },
    {
      id: "mean-var",
      title: "평균 np와 분산 npq",
      level: 1,
      make: (r) => {
        const [u, v] = r.pick(FRACS);
        const n = v * r.int(2, 12);
        const askE = r.bool(0.45);
        const vn = n * u * (v - u);
        const vd = v * v;
        const isInt = askE || vn % vd === 0;
        return numeric({
          prompt: `확률변수 $X$가 이항분포 ${BJ(n, u, v, "을/를")} 따를 때, $\\mathrm{${askE ? "E" : "V"}}(X)$를 구하세요.${isInt ? "" : " (분수로 답하세요.)"}`,
          answer: askE ? (n * u) / v : vn / vd,
          hints: ["$\\mathrm{E}(X) = np$, $\\mathrm{V}(X) = npq$ $(q = 1 - p)$예요."],
          explain: askE
            ? `$\\mathrm{E}(X) = np = ${n} \\times ${frac(u, v)} = ${(n * u) / v}$${josaOnly((n * u) / v, "이에요/예요")}.`
            : `$q = 1 - ${frac(u, v)} = ${frac(v - u, v)}$${E(v - u, v, "이라/라")} $\\mathrm{V}(X) = npq = ${n} \\times ${frac(u, v)} \\times ${frac(v - u, v)} = ${frac(vn, vd)}$${E(vn, vd)}.`,
        });
      },
    },
    {
      id: "exact-k",
      title: "P(X = k) 구하기",
      level: 2,
      make: (r) => {
        const [u, v] = r.pick(FRACS.filter(([, d]) => d <= 5));
        const n = r.int(3, v === 2 ? 6 : 5);
        const k = r.int(1, n - 1);
        const top = exact(n, k, u, v);
        const bottom = v ** n;
        need(reduce(top, bottom)[1] <= 1000);
        return numeric({
          prompt: `확률변수 $X$가 이항분포 ${BJ(n, u, v, "을/를")} 따를 때, ${josa(`$\\mathrm{P}(X = ${k})$`, "을/를")} 분수로 답하세요.`,
          answer: top / bottom,
          hints: ["$\\mathrm{P}(X = k) = \\,_{n}\\mathrm{C}_{k}\\,p^{k}q^{n-k}$이에요.", `줄의 개수는 $${C(n, k)} = ${comb(n, k)}$, 줄 하나의 확률은 $${times([pw(u, v, k), pw(v - u, v, n - k)])}$이에요.`],
          explain: `$\\mathrm{P}(X = ${k}) = ${exactTex(n, k, u, v)} = ${comb(n, k)} \\times ${rawFrac(u ** k * (v - u) ** (n - k), bottom)} = ${rawFrac(top, bottom)}${tail(top, bottom)}$${E(top, bottom)}.`,
        });
      },
    },
    {
      id: "sigma",
      title: "표준편차 구하기",
      level: 2,
      make: (r) => {
        const [u, v] = r.pick<[number, number]>([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [4, 5], [1, 10], [9, 10], [2, 5], [3, 5]]);
        const s = r.int(2, 12);
        const nTop = s * s * v * v;
        need(nTop % (u * (v - u)) === 0);
        const n = nTop / (u * (v - u));
        need(n <= 1200 && n % v === 0);
        const dec = v === 5 || v === 10;
        const pT = dec ? num(u / v) : frac(u, v);
        const qT = dec ? num(1 - u / v) : frac(v - u, v);
        return numeric({
          prompt: `확률변수 $X$가 이항분포 ${BJ(n, u, v, "을/를", dec)} 따를 때, $\\sigma(X)$를 구하세요.`,
          answer: s,
          hints: ["먼저 분산 $\\mathrm{V}(X) = npq$를 구해요.", "표준편차는 분산의 양의 제곱근이에요."],
          explain: `$\\mathrm{V}(X) = ${n} \\times ${pT} \\times ${qT} = ${s * s}$${josaOnly(s * s, "이라/라")} $\\sigma(X) = \\sqrt{${s * s}} = ${s}$${josaOnly(s, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "find-n-p",
      title: "평균과 분산으로 n, p 찾기",
      level: 2,
      make: (r) => {
        const [u, v] = r.pick(FRACS.filter(([, d]) => d <= 5));
        const n = v * r.int(2, 12);
        const m = (n * u) / v;
        const vn = n * u * (v - u);
        const vd = v * v;
        const askN = r.bool(0.6);
        return numeric({
          prompt: `확률변수 $X$가 이항분포 $\\mathrm{B}(n, p)$를 따르고 $\\mathrm{E}(X) = ${m}$, $\\mathrm{V}(X) = ${frac(vn, vd)}$일 때, ${askN ? "$n$의 값을 구하세요." : "$p$의 값을 분수로 답하세요."}`,
          answer: askN ? n : u / v,
          hints: ["$np = \\mathrm{E}(X)$, $npq = \\mathrm{V}(X)$예요. 분산을 평균으로 나누면 무엇이 남나요?", "$q$를 알면 $p = 1 - q$이고, $n$은 평균을 $p$로 나눠요."],
          explain: `$q = \\frac{npq}{np} = ${frac(vn, vd)} \\div ${m} = ${frac(v - u, v)}$${E(v - u, v, "이라/라")} $p = ${frac(u, v)}$${E(u, v)}. $n \\times ${frac(u, v)} = ${m}$에서 $n = ${n}$${josaOnly(n, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "at-least-one",
      title: "적어도 한 번",
      level: 2,
      make: (r) => {
        const t = r.pick(STORIES);
        const n = r.int(2, 5);
        const bottom = t.v ** n;
        const none = (t.v - t.u) ** n;
        need(reduce(none, bottom)[1] <= 1000);
        return numeric({
          prompt: `${t.run(n)}, 적어도 ${t.hit} 확률을 분수로 답하세요.`,
          answer: (bottom - none) / bottom,
          hints: ["'적어도 한 번'의 반대는 '한 번도 없음'이에요.", "$\\mathrm{P}(X \\ge 1) = 1 - \\mathrm{P}(X = 0) = 1 - q^{n}$"],
          explain: `한 번도 없을 확률은 $\\mathrm{P}(X = 0) = ${pw(t.v - t.u, t.v, n)} = ${rawFrac(none, bottom)}$${E(none, bottom)}. 그래서 $\\mathrm{P}(X \\ge 1) = 1 - ${rawFrac(none, bottom)} = ${rawFrac(bottom - none, bottom)}${tail(bottom - none, bottom)}$${E(bottom - none, bottom)}.`,
        });
      },
    },
    {
      id: "two-or-more",
      title: "2번 이상 또는 1번 이하",
      level: 3,
      make: (r) => {
        const [u, v] = r.pick(FRACS.filter(([, d]) => d <= 5));
        const n = r.int(3, 5);
        const bottom = v ** n;
        const [p0, p1] = [exact(n, 0, u, v), exact(n, 1, u, v)];
        const low = p0 + p1;
        const askHigh = r.bool(0.6);
        const top = askHigh ? bottom - low : low;
        need(reduce(top, bottom)[1] <= 1000);
        const parts = `$\\mathrm{P}(X = 0) = ${exactTex(n, 0, u, v)} = ${rawFrac(p0, bottom)}$, $\\mathrm{P}(X = 1) = ${exactTex(n, 1, u, v)} = ${rawFrac(p1, bottom)}$${E(p1, bottom)}.`;
        return numeric({
          prompt: `확률변수 $X$가 이항분포 ${BJ(n, u, v, "을/를")} 따를 때, ${josa(`$\\mathrm{P}(X ${askHigh ? "\\ge 2" : "\\le 1"})$`, "을/를")} 분수로 답하세요.`,
          answer: top / bottom,
          hints: [
            askHigh ? "더할 것이 많으면 반대쪽을 1에서 빼요. $\\mathrm{P}(X \\ge 2) = 1 - \\mathrm{P}(X = 0) - \\mathrm{P}(X = 1)$" : "$\\mathrm{P}(X \\le 1) = \\mathrm{P}(X = 0) + \\mathrm{P}(X = 1)$이에요.",
            "$\\mathrm{P}(X = k) = \\,_{n}\\mathrm{C}_{k}\\,p^{k}q^{n-k}$",
          ],
          explain: askHigh
            ? `${parts} 그래서 $1 - ${rawFrac(low, bottom)} = ${rawFrac(top, bottom)}${tail(top, bottom)}$${E(top, bottom)}.`
            : `${parts} 더하면 $${rawFrac(low, bottom)}${tail(low, bottom)}$${E(low, bottom)}.`,
        });
      },
    },
    {
      id: "mean-to-prob",
      title: "평균·분산에서 확률까지",
      level: 3,
      make: (r) => {
        const [u, v] = r.pick<[number, number]>([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]);
        const n = r.int(3, v === 2 ? 6 : 5);
        const k = r.int(1, n - 1);
        const top = exact(n, k, u, v);
        const bottom = v ** n;
        need(reduce(top, bottom)[1] <= 1000);
        const [mn, md] = [n * u, v];
        const [vn, vd] = [n * u * (v - u), v * v];
        return numeric({
          prompt: `확률변수 $X$가 이항분포 $\\mathrm{B}(n, p)$를 따르고 $\\mathrm{E}(X) = ${frac(mn, md)}$, $\\mathrm{V}(X) = ${frac(vn, vd)}$일 때, ${josa(`$\\mathrm{P}(X = ${k})$`, "을/를")} 분수로 답하세요.`,
          answer: top / bottom,
          hints: ["먼저 $n$과 $p$를 찾아요. $\\mathrm{V}(X) \\div \\mathrm{E}(X) = q$예요.", "$\\mathrm{P}(X = k) = \\,_{n}\\mathrm{C}_{k}\\,p^{k}q^{n-k}$"],
          explain: `$q = ${frac(vn, vd)} \\div ${frac(mn, md)} = ${frac(v - u, v)}$${E(v - u, v, "이라/라")} $p = ${frac(u, v)}$, $n = ${frac(mn, md)} \\div ${frac(u, v)} = ${n}$${josaOnly(n, "이에요/예요")}. 따라서 $\\mathrm{P}(X = ${k}) = ${exactTex(n, k, u, v)} = ${rawFrac(top, bottom)}${tail(top, bottom)}$${E(top, bottom)}.`,
        });
      },
    },
  ],
};
export default set;
