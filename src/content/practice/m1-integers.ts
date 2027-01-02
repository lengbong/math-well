import type { PracticeSet } from "@/content/types";
import { comma, gcd, josa, josaOnly, need, num, numeric, pickOne, range, type Rng } from "@/lib/practice";

/** 문제에 보이는 수 하나. j는 조사를 고를 때 읽는 수(분수는 분자) */
interface V {
  tex: string;
  val: number;
  j: string | number;
}
const sign = (x: number, plus: boolean) => (x < 0 ? "-" : plus ? "+" : "");
const int = (n: number, plus = false): V => ({ tex: `${sign(n, plus)}${Math.abs(n)}`, val: n, j: Math.abs(n) });
const dec = (x: number, plus = false): V => ({ tex: `${sign(x, plus)}${num(Math.abs(x))}`, val: x, j: num(Math.abs(x)) });
/** 분수(약분하지 않고 그대로). n은 부호가 붙은 분자 */
const fr = (n: number, d: number, plus = false): V => ({ tex: `${sign(n, plus)}\\frac{${Math.abs(n)}}{${d}}`, val: n / d, j: Math.abs(n) });
/** "$수$" + 조사 */
const jo = (v: V, pair: `${string}/${string}`) => `$${v.tex}$${josaOnly(v.j, pair)}`;
const isInt = (v: V) => Number.isInteger(v.val);
/** 정수가 아닌 기약분수 하나(절댓값 lo~hi 사이) */
function properFrac(r: Rng, s: number, hi = 6): V {
  const d = r.int(2, 5);
  const n = r.int(1, hi * d);
  need(gcd(n, d) === 1);
  return fr(s * n, d);
}
const DECIMALS = [0.5, 1.5, 2.5, 3.5, 0.2, 0.4, 1.2, 2.4, 0.25, 0.75, 1.25, 4.5, 0.1, 0.3, 3.2, 1.8];
const list = (vs: V[]) => `$${vs.map((v) => v.tex).join(",\\ \\ ")}$`;
/** 대분수 꼴: -2\frac{1}{3} */
const mixed = (s: number, w: number, rem: number, d: number) => `${s < 0 ? "-" : ""}${w === 0 ? "" : w}\\frac{${rem}}{${d}}`;

const CONTEXTS = [
  { rule: "영상의 기온을 +로 나타낼 때", pos: (n: string) => `영상 ${n} ℃`, neg: (n: string) => `영하 ${n} ℃`, posName: "영상", negName: "영하", pick: (r: Rng) => r.int(1, 30) },
  { rule: "해수면보다 높은 곳을 +로 나타낼 때", pos: (n: string) => `해발 ${n} m`, neg: (n: string) => `해저 ${n} m`, posName: "해발", negName: "해저", pick: (r: Rng) => r.int(1, 18) * 50 },
  { rule: "들어온 돈을 +로 나타낼 때", pos: (n: string) => `${n}원 수입`, neg: (n: string) => `${n}원 지출`, posName: "수입", negName: "지출", pick: (r: Rng) => r.int(1, 19) * 500 },
  { rule: "몸무게가 늘어난 것을 +로 나타낼 때", pos: (n: string) => `${n} kg 증가`, neg: (n: string) => `${n} kg 감소`, posName: "증가", negName: "감소", pick: (r: Rng) => r.int(1, 9) },
  { rule: "얻은 점수를 +로 나타낼 때", pos: (n: string) => `${n}점 득점`, neg: (n: string) => `${n}점 실점`, posName: "득점", negName: "실점", pick: (r: Rng) => r.int(1, 20) },
  { rule: "약속 시각보다 늦은 것을 +로 나타낼 때", pos: (n: string) => `약속 ${n}분 후`, neg: (n: string) => `약속 ${n}분 전`, posName: "약속 시각 후", negName: "약속 시각 전", pick: (r: Rng) => r.int(1, 12) * 5 },
  { rule: "동쪽으로 간 거리를 +로 나타낼 때", pos: (n: string) => `동쪽으로 ${n} km`, neg: (n: string) => `서쪽으로 ${n} km`, posName: "동쪽", negName: "서쪽", pick: (r: Rng) => r.int(1, 40) },
];

const STATEMENTS: { s: string; ok: boolean; why: string }[] = [
  { s: "0은 양수도 아니고 음수도 아니에요.", ok: true, why: "0은 양수와 음수를 가르는 기준이에요. 그래서 어느 쪽도 아니에요." },
  { s: "모든 정수는 유리수예요.", ok: true, why: "$3 = \\frac{3}{1}$, $-2 = -\\frac{4}{2}$처럼 정수는 모두 분수 꼴로 나타낼 수 있어요. 그래서 정수는 모두 유리수예요." },
  { s: "양의 정수는 자연수와 같아요.", ok: true, why: "양의 정수 $+1, +2, +3, \\cdots$은 자연수 $1, 2, 3, \\cdots$과 같은 수예요." },
  { s: "유리수는 양의 유리수와 음의 유리수, 두 가지로만 이루어져 있어요.", ok: false, why: "0도 $\\frac{0}{1}$처럼 분수 꼴로 쓸 수 있는 유리수예요. 0은 양수도 음수도 아니니, 두 가지만으로는 모자라요." },
  { s: "$-2.5$는 음수이지만 정수는 아니에요.", ok: true, why: "$-2.5$는 0보다 작으니 음수예요. 하지만 $-3$과 $-2$ 사이에 있어서 정수가 아닌 유리수예요." },
  { s: "가장 작은 양의 정수는 1이에요.", ok: true, why: "양의 정수는 $1, 2, 3, \\cdots$이에요. 0은 양수가 아니니 가장 작은 양의 정수는 1이에요." },
  { s: "가장 큰 음의 정수는 $-1$이에요.", ok: true, why: "음의 정수는 0에서 왼쪽으로 $-1, -2, -3, \\cdots$ 차례로 놓여요. 0에 가장 가까운 $-1$이 가장 오른쪽에 있으니 가장 커요." },
  { s: "0은 정수가 아니에요.", ok: false, why: "정수는 양의 정수, 0, 음의 정수를 통틀어 부르는 말이에요. 0도 정수예요." },
  { s: "$-\\frac{6}{3}$은 정수가 아닌 유리수예요.", ok: false, why: "$-\\frac{6}{3} = -2$예요. 분수 꼴로 쓰여 있어도 약분하면 정수가 되니 정수예요." },
  { s: "정수는 양의 정수와 음의 정수, 두 가지로만 이루어져 있어요.", ok: false, why: "양의 정수도 음의 정수도 아닌 0이 빠졌어요. 정수는 양의 정수, 0, 음의 정수로 이루어져 있어요." },
  { s: "$0.5$는 분수로 나타낼 수 있으니 유리수예요.", ok: true, why: "$0.5 = \\frac{1}{2}$처럼 분자와 분모가 정수인 분수로 나타낼 수 있어요. 그래서 유리수예요." },
  { s: "음수는 모두 음의 정수예요.", ok: false, why: "$-0.5$나 $-\\frac{3}{2}$은 음수이지만 정수가 아니에요. 음수에는 정수가 아닌 유리수도 있어요." },
  { s: "$+3$과 $3$은 같은 수예요.", ok: true, why: "양수의 부호 +는 생략할 수 있어요. 그래서 $+3$과 $3$은 같은 수예요." },
  { s: "가장 작은 정수는 0이에요.", ok: false, why: "0보다 작은 $-1, -2, -3, \\cdots$도 정수예요. 음의 정수는 끝없이 이어지니 가장 작은 정수는 없어요." },
];

const describe = (v: V) => (!isInt(v) ? "정수가 아닌 유리수" : v.val > 0 ? "양의 정수" : v.val < 0 ? "음의 정수" : "양수도 음수도 아닌 정수");
const withValue = (v: V) => (v.tex.includes("frac") && isInt(v) ? `$${v.tex} = ${v.val}$` : `$${v.tex}$`);

const set: PracticeSet = {
  conceptId: "m1-integers",
  templates: [
    {
      id: "sign-express",
      title: "부호를 붙여 나타내기",
      level: 1,
      make: (r) => {
        const c = r.pick(CONTEXTS);
        const n = c.pick(r);
        const neg = r.bool(0.7);
        const shown = n >= 1000 ? comma(n) : String(n);
        const ans = neg ? -n : n;
        return numeric({
          prompt: `${c.rule}, ‘${neg ? c.neg(shown) : c.pos(shown)}’에 해당하는 수를 써 보세요. (음수는 앞에 -를 붙여 써요.)`,
          answer: ans,
          hints: [`${c.posName} 쪽이 +이면 그 반대인 ${c.negName} 쪽은 −예요.`],
          explain: neg
            ? `${c.posName} 쪽을 +로 하면 반대쪽인 ${c.negName} 쪽은 −예요. 그래서 ‘${c.neg(shown)}’에 해당하는 수는 ${josa(`$${ans}$`, "이에요/예요")}.`
            : `${c.posName} 쪽을 +로 하기로 했으니 ‘${c.pos(shown)}’에 해당하는 수는 ${josa(`$+${n}$`, "이에요/예요")}. 양의 부호 +는 생략하고 ${josa(n, "이라고/라고")} 써도 돼요.`,
        });
      },
    },
    {
      id: "opposite-point",
      title: "0의 맞은편에 있는 수",
      level: 1,
      make: (r) => {
        const kind = r.int(0, 2);
        const s = r.bool(0.45) ? 1 : -1;
        const v = kind === 0 ? int(s * r.int(1, 30), true) : kind === 1 ? dec(s * r.pick(DECIMALS), true) : properFrac(r, s, 4);
        const ans = -v.val;
        const ansTex = v.tex.startsWith("-") ? v.tex.slice(1) : `-${v.tex.replace("+", "")}`;
        return numeric({
          prompt: `수직선에서 0을 사이에 두고 ${jo(v, "과/와")} 같은 거리만큼 떨어져 있는 반대쪽 점은 어떤 수를 나타낼까요?${isInt(v) ? "" : " (소수나 분수로 답하세요.)"}`,
          answer: ans,
          hints: [`$${v.tex}$는 0에서 어느 쪽으로 얼마만큼 떨어져 있는지 생각해요.`.replace(/\$는/, `$${josaOnly(v.j, "은/는")}`), "반대쪽으로 같은 거리만큼 가면 부호만 바뀌어요."],
          explain: `${jo(v, "은/는")} 0에서 ${v.val > 0 ? "오른쪽" : "왼쪽"}으로 $${v.tex.replace(/^[+-]/, "")}$만큼 떨어져 있어요. 반대쪽인 ${v.val > 0 ? "왼쪽" : "오른쪽"}으로 같은 거리만큼 간 점이 나타내는 수는 $${ansTex}$${josaOnly(v.j, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "count-integers",
      title: "정수는 몇 개",
      level: 1,
      make: (r) => {
        const ci = r.int(1, 2);
        const cf = r.int(1, 2);
        const cn = r.int(1, 2);
        const cd = 6 - ci - cf - cn;
        need(cd >= 1 && cd <= 2);
        const s = () => (r.bool(0.6) ? -1 : 1);
        const ints = r.sample(range(-9, 9), ci).map((n) => int(n, r.bool(0.3)));
        const intFracs = Array.from({ length: cf }, () => {
          const d = r.int(2, 4);
          return fr(s() * r.int(2, 6) * d, d, r.bool(0.3));
        });
        const fracs = Array.from({ length: cn }, () => properFrac(r, s(), 3));
        const decs = r.sample(DECIMALS, cd).map((x) => dec(s() * x));
        const all = r.shuffle([...ints, ...intFracs, ...fracs, ...decs]);
        need(new Set(all.map((v) => v.val)).size === 6);
        const yes = all.filter(isInt);
        return numeric({
          prompt: `다음 수 가운데 정수는 모두 몇 개일까요?\n\n${list(all)}`,
          answer: yes.length,
          unit: "개",
          hints: ["분수는 약분해서 정수가 되는지 먼저 확인해요.", "0도 정수예요. 소수점 아래에 수가 남는 소수는 정수가 아니에요."],
          explain: `정수는 ${yes.map(withValue).join(", ")}, 이렇게 ${yes.length}개예요. 분수 꼴이어도 약분해서 정수가 되면 정수이고, 나머지 수는 정수와 정수 사이에 있는 유리수예요.`,
        });
      },
    },
    {
      id: "classify-pick",
      title: "알맞은 수 고르기",
      level: 2,
      make: (r) => {
        const kind = r.int(0, 2);
        const d = r.int(2, 4);
        let name: string;
        let ok: V;
        let others: V[];
        if (kind === 0) {
          name = "음의 정수";
          ok = r.bool() ? int(-r.int(1, 12)) : fr(-r.int(1, 5) * d, d);
          others = [dec(-r.pick(DECIMALS)), r.bool() ? int(0) : int(r.int(1, 12), true), properFrac(r, -1, 3), fr(r.int(1, 4) * d, d, true)];
        } else if (kind === 1) {
          name = "정수가 아닌 유리수";
          ok = r.bool() ? dec((r.bool(0.7) ? -1 : 1) * r.pick(DECIMALS)) : properFrac(r, r.bool(0.7) ? -1 : 1, 3);
          others = [int(0), int(-r.int(1, 12)), fr(-r.int(1, 5) * d, d), int(r.int(1, 12), true), fr(r.int(1, 4) * d, d)];
        } else {
          name = "양의 정수";
          ok = r.bool() ? int(r.int(1, 12), r.bool()) : fr(r.int(1, 5) * d, d, r.bool());
          others = [dec(r.pick(DECIMALS), true), int(0), properFrac(r, 1, 3), int(-r.int(1, 12)), fr(-r.int(1, 4) * d, d)];
        }
        const all = r.shuffle([ok, ...r.sample(others, 3)]);
        need(new Set(all.map((v) => v.val)).size === 4);
        return pickOne({
          prompt: `${list(all)} 가운데 **${name}**는 어느 것일까요?`.replace(`**${name}**는`, `**${name}**${josaOnly(name, "은/는")}`),
          choices: all.map((v) => `$${v.tex}$`),
          correct: `$${ok.tex}$`,
          hints: ["분수는 약분해서 정수가 되는지 먼저 확인해요.", "0은 양수도 음수도 아니에요."],
          explain: `${all.map((v) => `${withValue(v)} → ${describe(v)}`).join(", ")}예요. 그래서 ${name}인 것은 ${jo(ok, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "true-false",
      title: "옳은 설명 가려내기",
      level: 2,
      make: (r) => {
        const q = r.pick(STATEMENTS);
        return pickOne({
          prompt: `다음 설명은 옳을까요?\n\n“${q.s}”`,
          choices: ["옳아요", "옳지 않아요"],
          correct: q.ok ? "옳아요" : "옳지 않아요",
          hints: ["유리수는 정수와 정수가 아닌 유리수로, 정수는 양의 정수·0·음의 정수로 나뉘어요."],
          explain: q.why,
        });
      },
    },
    {
      id: "small-ticks",
      title: "잘게 나눈 눈금 읽기",
      level: 2,
      make: (r) => {
        const q = r.int(2, 5);
        const k = r.int(q + 1, 4 * q);
        need(k % q !== 0);
        const left = r.bool(0.7);
        const g = gcd(k, q);
        const ansTex = `${left ? "-" : ""}\\frac{${k}}{${q}}`;
        return numeric({
          prompt: `수직선에서 정수와 정수 사이의 한 칸을 똑같이 ${q}칸으로 나누었어요. 0에서 ${left ? "왼쪽" : "오른쪽"}으로 작은 눈금 ${k}칸을 간 점이 나타내는 수를 분수로 답하세요.`,
          answer: (left ? -1 : 1) * (k / q),
          hints: [`작은 눈금 한 칸의 크기는 $\\frac{1}{${q}}$이에요.`, "0에서 왼쪽으로 가면 음수, 오른쪽으로 가면 양수예요."],
          explain: `작은 눈금 한 칸은 $\\frac{1}{${q}}$이에요. 0에서 ${left ? "왼쪽" : "오른쪽"}으로 ${k}칸 갔으니 $${ansTex}$${g > 1 ? `, 약분하면 $${left ? "-" : ""}\\frac{${k / g}}{${q / g}}$${josaOnly(k / g, "이에요/예요")}` : josaOnly(k, "이에요/예요")}. ${left ? "왼쪽으로 갔으니 음의 부호가 붙어요." : "오른쪽으로 갔으니 양수예요."}`,
        });
      },
    },
    {
      id: "nearest-integer",
      title: "가장 가까운 정수",
      level: 3,
      make: (r) => {
        const d = r.pick([3, 4, 5, 7]);
        const n = r.int(d + 1, 8 * d);
        need(gcd(n, d) === 1);
        const s = r.bool(0.7) ? -1 : 1;
        const w = Math.floor(n / d);
        const rem = n - w * d;
        const near = rem * 2 < d ? w : w + 1;
        const [lo, hi] = s < 0 ? [-(w + 1), -w] : [w, w + 1];
        const v = fr(s * n, d);
        return numeric({
          prompt: `수직선에서 $${v.tex}$에 가장 가까운 정수는 무엇일까요?`,
          answer: s * near,
          hints: ["먼저 어느 두 정수 사이에 있는지 알아봐요. 대분수로 고치면 쉬워요.", "두 정수 가운데 어느 쪽과 더 가까운지 거리를 견주어요."],
          explain: `$${v.tex} = ${mixed(s, w, rem, d)}$${josaOnly(rem, "이라/라")} ${josa(`$${lo}$`, "과/와")} $${hi}$ 사이에 있어요. $${s * w}$까지의 거리는 $\\frac{${rem}}{${d}}$, $${s * (w + 1)}$까지의 거리는 $\\frac{${d - rem}}{${d}}$${josaOnly(d - rem, "이라/라")} 더 가까운 정수는 ${josa(`$${s * near}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "integers-between",
      title: "두 수 사이의 정수",
      level: 3,
      make: (r) => {
        const [q, t] = [r.int(2, 5), r.int(2, 5)];
        const p = r.int(q + 1, 6 * q);
        const u = r.int(1, 6 * t);
        need(gcd(p, q) === 1 && gcd(u, t) === 1);
        const rightNeg = r.bool(0.25);
        const left = fr(-p, q);
        const right = fr(rightNeg ? -u : u, t);
        const lo = -Math.floor(p / q);
        const hi = rightNeg ? -(Math.floor(u / t) + 1) : Math.floor(u / t);
        need(hi - lo + 1 >= 3 && hi - lo + 1 <= 9);
        const asMixed = (n: number, d: number, s: number) => (n > d ? `$${s < 0 ? "-" : ""}\\frac{${n}}{${d}} = ${mixed(s, Math.floor(n / d), n % d, d)}$` : `$${s < 0 ? "-" : ""}\\frac{${n}}{${d}}$`);
        const ints = range(lo, hi);
        return numeric({
          prompt: `$${left.tex}$보다 크고 $${right.tex}$보다 작은 정수는 모두 몇 개일까요?`,
          answer: ints.length,
          unit: "개",
          hints: ["두 분수를 대분수로 고쳐 어느 정수들 사이에 있는지 알아봐요.", "음수는 0에서 왼쪽으로 세요. 0도 잊지 말고 세요."],
          explain: `${asMixed(p, q, -1)}, ${asMixed(u, t, rightNeg ? -1 : 1)}이에요. 이 두 수 사이에 있는 정수는 ${josa(`$${ints.join(", ")}$`, "으로/로")} ${ints.length}개예요.`.replace(/\$이에요\. 이 두/, `$${josaOnly(u > t ? u % t : u, "이에요/예요")}. 이 두`),
        });
      },
    },
  ],
};
export default set;
