import type { PracticeSet } from "@/content/types";
import { choice, josa, linear, need, num, numeric, pickOne, poly, type Rng } from "@/lib/practice";

const NOT = "\\mathord{\\sim}";
/** "p는 q이기 위한 ○○" 보기 네 가지(순서 고정) */
const KINDS = ["충분조건 (필요조건은 아님)", "필요조건 (충분조건은 아님)", "필요충분조건", "아무 조건도 아님"];
/** P ⊂ Q인지, Q ⊂ P인지로 보기 번호를 정한다 */
const kindOf = (pInQ: boolean, qInP: boolean) => (pInQ && qInP ? 2 : pInQ ? 0 : qInP ? 1 : 3);
const kindWhy = (k: number) =>
  [
    "$P \\subset Q$이지만 $Q \\subset P$는 아니에요. $p \\Rightarrow q$만 성립하니 $p$는 $q$이기 위한 충분조건이에요.",
    "$Q \\subset P$이지만 $P \\subset Q$는 아니에요. $q \\Rightarrow p$만 성립하니 $p$는 $q$이기 위한 필요조건이에요.",
    "$P = Q$예요. $p \\Rightarrow q$와 $q \\Rightarrow p$가 모두 성립하니 $p$는 $q$이기 위한 필요충분조건이에요.",
    "$P \\subset Q$도 $Q \\subset P$도 아니에요. 그래서 $p$는 $q$이기 위한 충분조건도 필요조건도 아니에요.",
  ][k];

/* ── 부등식 하나의 부정 ── */
const NEG: Record<string, string> = { ">": "\\le", "\\ge": "<", "<": "\\ge", "\\le": ">", "=": "\\ne", "\\ne": "=" };

/* ── 수직선 위의 구간 ── */
interface Iv {
  lo: number;
  hi: number;
  loC: boolean;
  hiC: boolean;
}
const sub = (a: Iv, b: Iv) => (b.lo < a.lo || (b.lo === a.lo && (b.loC || !a.loC))) && (b.hi > a.hi || (b.hi === a.hi && (b.hiC || !a.hiC)));
const xm = (c: number) => linear([[1, "x"], [-c, ""]]);
const plainTex = (i: Iv) =>
  i.lo === -Infinity
    ? `x ${i.hiC ? "\\le" : "<"} ${num(i.hi)}`
    : i.hi === Infinity
      ? `x ${i.loC ? "\\ge" : ">"} ${num(i.lo)}`
      : `${num(i.lo)} ${i.loC ? "\\le" : "<"} x ${i.hiC ? "\\le" : "<"} ${num(i.hi)}`;
const absTex = (i: Iv) => `|${xm((i.lo + i.hi) / 2)}| ${i.loC ? "\\le" : "<"} ${num((i.hi - i.lo) / 2)}`;
const canAbs = (i: Iv) => Number.isFinite(i.lo) && Number.isFinite(i.hi) && i.loC === i.hiC && (i.lo + i.hi) % 2 === 0 && i.lo + i.hi !== 0;
function randIv(r: Rng): Iv {
  const t = r.int(0, 9);
  if (t < 6) {
    const lo = r.int(-6, 4);
    const c = r.bool(0.7);
    return { lo, hi: lo + r.int(1, 7), loC: c, hiC: r.bool(0.8) ? c : !c };
  }
  const a = r.int(-5, 6);
  return t < 8 ? { lo: a, hi: Infinity, loC: r.bool(), hiC: false } : { lo: -Infinity, hi: a, loC: false, hiC: r.bool() };
}

/* ── 해가 유한개인 조건 ── */
interface Cond {
  tex: string;
  set: number[];
}
const setTex = (s: number[]) => `\\{${[...s].sort((a, b) => a - b).map(num).join(", ")}\\}`;
const sameSet = (a: number[], b: number[]) => a.length === b.length && a.every((x) => b.includes(x));
const inSet = (a: number[], b: number[]) => a.every((x) => b.includes(x));
function finiteConds(a: number, b: number): Cond[] {
  return [
    { tex: `x = ${num(a)}`, set: [a] },
    { tex: `x^2 = ${a * a}`, set: [a, -a] },
    { tex: `|x| = ${num(a)}`, set: [a, -a] },
    { tex: `x^3 = ${a * a * a}`, set: [a] },
    { tex: `(${xm(a)})(${xm(b)}) = 0`, set: [a, b] },
    { tex: `${poly([1, -(a + b), a * b])} = 0`, set: [a, b] },
    { tex: `(${xm(a)})(${xm(-a)}) = 0`, set: [a, -a] },
    { tex: `${num(2)}x = ${2 * a}`, set: [a] },
  ];
}

/* ── 글로 된 문항 ── */
const WORDS: { about: string; p: string; q: string; k: number; why: string }[] = [
  { about: "사각형 ABCD에 대하여", p: "정사각형이다", q: "직사각형이다", k: 0, why: "정사각형은 모두 직사각형이지만, 직사각형이 모두 정사각형인 것은 아니에요. $p \\Rightarrow q$만 성립해요." },
  { about: "사각형 ABCD에 대하여", p: "평행사변형이다", q: "마름모이다", k: 1, why: "마름모는 모두 평행사변형이지만, 평행사변형이 모두 마름모인 것은 아니에요. $q \\Rightarrow p$만 성립해요." },
  { about: "삼각형 ABC에 대하여", p: "정삼각형이다", q: "이등변삼각형이다", k: 0, why: "정삼각형은 모두 이등변삼각형이지만, 이등변삼각형이 모두 정삼각형인 것은 아니에요. $p \\Rightarrow q$만 성립해요." },
  { about: "자연수 $n$에 대하여", p: "$n$은 4의 배수이다", q: "$n$은 짝수이다", k: 0, why: "4의 배수는 모두 짝수이지만, 6처럼 짝수인데 4의 배수가 아닌 수가 있어요. $p \\Rightarrow q$만 성립해요." },
  { about: "자연수 $n$에 대하여", p: "$n$은 3의 배수이다", q: "$n$은 6의 배수이다", k: 1, why: "6의 배수는 모두 3의 배수이지만, 9처럼 3의 배수인데 6의 배수가 아닌 수가 있어요. $q \\Rightarrow p$만 성립해요." },
  { about: "자연수 $n$에 대하여", p: "$n$은 6의 배수이다", q: "$n$은 2의 배수이고 3의 배수이다", k: 2, why: "6의 배수는 2의 배수이면서 3의 배수이고, 거꾸로 2의 배수이면서 3의 배수인 수는 6의 배수예요. 두 진리집합이 같아요." },
  { about: "자연수 $n$에 대하여", p: "$n$은 소수이다", q: "$n$은 홀수이다", k: 3, why: "2는 소수이지만 홀수가 아니고, 9는 홀수이지만 소수가 아니에요. 어느 쪽 화살표도 성립하지 않아요." },
  { about: "자연수 $n$에 대하여", p: "$n^2$은 홀수이다", q: "$n$은 홀수이다", k: 2, why: "홀수의 제곱은 홀수이고 짝수의 제곱은 짝수예요. 그래서 $n^2$이 홀수인 것과 $n$이 홀수인 것은 같은 말이에요." },
  { about: "실수 $x$, $y$에 대하여", p: "$x = y$", q: "$x^2 = y^2$", k: 0, why: "$x = y$이면 $x^2 = y^2$이지만, $x = 1$, $y = -1$이면 $x^2 = y^2$인데 $x \\ne y$예요. $p \\Rightarrow q$만 성립해요." },
  { about: "실수 $x$, $y$에 대하여", p: "$xy = 0$", q: "$x = 0$", k: 1, why: "$x = 0$이면 $xy = 0$이지만, $x = 1$, $y = 0$이면 $xy = 0$인데 $x \\ne 0$이에요. $q \\Rightarrow p$만 성립해요." },
  { about: "실수 $x$, $y$에 대하여", p: "$x = 0$이고 $y = 0$", q: "$x^2 + y^2 = 0$", k: 2, why: "실수의 제곱은 0 이상이라 $x^2 + y^2 = 0$이면 $x = 0$이고 $y = 0$이에요. 거꾸로도 성립하니 두 조건은 같은 말이에요." },
  { about: "실수 $x$에 대하여", p: "$x > 0$", q: "$x^2 > 0$", k: 0, why: "$x > 0$이면 $x^2 > 0$이지만, $x = -1$이면 $x^2 > 0$인데 $x > 0$이 아니에요. $p \\Rightarrow q$만 성립해요." },
  { about: "실수 $x$, $y$에 대하여", p: "$x > y$", q: "$x^2 > y^2$", k: 3, why: "$x = 1$, $y = -2$이면 $x > y$인데 $x^2 < y^2$이고, $x = -2$, $y = 1$이면 $x^2 > y^2$인데 $x < y$예요. 어느 쪽 화살표도 성립하지 않아요." },
  { about: "실수 $x$, $y$에 대하여", p: "$x + y > 0$", q: "$x > 0$이고 $y > 0$", k: 1, why: "두 수가 모두 양수이면 합도 양수이지만, $x = 3$, $y = -1$이면 합은 양수인데 $y$는 양수가 아니에요. $q \\Rightarrow p$만 성립해요." },
  { about: "실수 $x$, $y$에 대하여", p: "$xy > 0$", q: "$x > 0$이고 $y > 0$", k: 1, why: "두 수가 모두 양수이면 곱도 양수이지만, $x = -1$, $y = -2$이면 곱은 양수인데 둘 다 음수예요. $q \\Rightarrow p$만 성립해요." },
  { about: "실수 $x$에 대하여", p: "$|x| = x$", q: "$x \\ge 0$", k: 2, why: "$x \\ge 0$이면 $|x| = x$이고, $x < 0$이면 $|x| = -x \\ne x$예요. 그래서 두 조건의 진리집합이 같아요." },
];

const set: PracticeSet = {
  conceptId: "h1-necessary-sufficient",
  templates: [
    {
      id: "contrapositive",
      title: "대우 만들기",
      level: 1,
      make: (r) => {
        const ops = [">", "\\ge", "<", "\\le", "=", "\\ne"];
        const [o1, o2] = [r.pick(ops), r.pick(ops)];
        const [a, b] = [r.int(-6, 9), r.int(-6, 9)];
        need(a !== b);
        const st = (l: string, rr: string) => `$${l}$이면 $${rr}$이다`;
        const P = `x ${o1} ${num(a)}`;
        const Q = `x ${o2} ${num(b)}`;
        const nP = `x ${NEG[o1]} ${num(a)}`;
        const nQ = `x ${NEG[o2]} ${num(b)}`;
        return choice(r, {
          prompt: `실수 $x$에 대한 명제 '${st(P, Q)}'의 **대우**는 어느 것일까요?`,
          correct: st(nQ, nP),
          wrong: [st(Q, P), st(nP, nQ), st(nQ, P), st(Q, nP)],
          hints: ["대우는 가정과 결론을 모두 부정하고 자리를 바꾼 것이에요.", `'$${P}$'의 부정은 '$${nP}$'가 돼요.`],
          explain: `가정 '$${P}$'의 부정은 '$${nP}$', 결론 '$${Q}$'의 부정은 '$${nQ}$'가 돼요. 둘의 자리를 바꾸면 대우는 '${st(nQ, nP)}'예요.`,
        });
      },
    },
    {
      id: "converse-truth",
      title: "명제와 역의 참·거짓",
      level: 1,
      make: (r) => {
        const mode = r.int(0, 2);
        const small = r.int(2, 6);
        const big = small * r.int(2, 4);
        let [A, B] = mode === 0 ? [big, small] : [small, big];
        if (mode === 2) {
          [A, B] = [r.int(2, 12), r.int(2, 12)];
          need(A % B !== 0 && B % A !== 0);
        }
        const CH = ["명제는 참, 역도 참", "명제는 참, 역은 거짓", "명제는 거짓, 역은 참", "명제도 거짓, 역도 거짓"];
        const t1 = A % B === 0;
        const t2 = B % A === 0;
        const line = (from: number, to: number, ok: boolean) =>
          ok
            ? `${from}의 배수는 모두 ${to}의 배수라서 참이에요.`
            : `${josa(from, "은/는")} ${from}의 배수이지만 ${to}의 배수가 아니라서(반례) 거짓이에요.`;
        return pickOne({
          prompt: `자연수 $x$에 대한 명제 '$x$가 ${A}의 배수이면 $x$는 ${B}의 배수이다'와 그 **역**의 참·거짓으로 옳은 것은 어느 것일까요?`,
          choices: CH,
          correct: CH[t1 ? 1 : t2 ? 2 : 3],
          hints: [`역은 '$x$가 ${B}의 배수이면 $x$는 ${A}의 배수이다'예요.`, "거짓인지 알아보려면 반례를 하나 찾아요."],
          explain: `명제: ${line(A, B, t1)} 역 '$x$가 ${B}의 배수이면 $x$는 ${A}의 배수이다': ${line(B, A, t2)}`,
        });
      },
    },
    {
      id: "interval-kind",
      title: "수직선 막대로 조건 가리기",
      level: 1,
      make: (r) => {
        const target = r.int(0, 3);
        let p: Iv;
        let q: Iv;
        let pAbs = false;
        let qAbs = false;
        if (target === 2) {
          const lo = r.int(-7, 3);
          const c = r.bool(0.7);
          p = { lo, hi: lo + 2 * r.int(1, 4), loC: c, hiC: c };
          q = { ...p };
          need(canAbs(p));
          if (r.bool()) pAbs = true;
          else qAbs = true;
        } else if (target < 2) {
          // 큰 막대를 먼저 만들고 그 안에 작은 막대를 넣는다
          const big = randIv(r);
          const c = r.bool(0.7);
          let small: Iv;
          if (Number.isFinite(big.lo) && Number.isFinite(big.hi)) small = { lo: big.lo + r.int(0, 2), hi: big.hi - r.int(0, 2), loC: c, hiC: c };
          else if (Number.isFinite(big.lo)) small = r.bool() ? { lo: big.lo + r.int(0, 3), hi: Infinity, loC: c, hiC: false } : { lo: big.lo + r.int(0, 3), hi: big.lo + r.int(4, 8), loC: c, hiC: c };
          else small = r.bool() ? { lo: -Infinity, hi: big.hi - r.int(0, 3), loC: false, hiC: c } : { lo: big.hi - r.int(4, 8), hi: big.hi - r.int(0, 3), loC: c, hiC: c };
          need(small.lo < small.hi);
          [p, q] = target === 0 ? [small, big] : [big, small];
          pAbs = canAbs(p) && r.bool(0.3);
          qAbs = !pAbs && canAbs(q) && r.bool(0.3);
        } else {
          p = randIv(r);
          q = randIv(r);
          pAbs = canAbs(p) && r.bool(0.3);
          qAbs = !pAbs && canAbs(q) && r.bool(0.3);
        }
        const k = kindOf(sub(p, q), sub(q, p));
        need(k === target);
        const pT = pAbs ? absTex(p) : plainTex(p);
        const qT = qAbs ? absTex(q) : plainTex(q);
        const same = (i: Iv) => `${josa(`$${absTex(i)}$`, "은/는")} ${josa(`$${plainTex(i)}$`, "과/와")} 같아요. `;
        const absNote = pAbs ? same(p) : qAbs ? same(q) : "";
        return pickOne({
          prompt: `실수 $x$에 대한 두 조건 $p$: $${pT}$, $q$: $${qT}$에 대하여 $p$는 $q$이기 위한 어떤 조건일까요?`,
          choices: KINDS,
          correct: KINDS[k],
          hints: ["두 조건의 진리집합 $P$, $Q$를 수직선 위의 막대로 그려요.", "작은 막대가 큰 막대 안에 쏙 들어가면, 작은 쪽이 충분조건이고 큰 쪽이 필요조건이에요."],
          explain: `${absNote}두 조건의 진리집합은 이래요: $P = \\{x \\mid ${plainTex(p)}\\}$, $Q = \\{x \\mid ${plainTex(q)}\\}$. ${kindWhy(k)}`,
        });
      },
    },
    {
      id: "finite-kind",
      title: "방정식의 해로 조건 가리기",
      level: 2,
      make: (r) => {
        const a = r.int(1, 6);
        const b = r.nonzero(-6, 6);
        need(b !== a && b !== -a);
        const [p, q] = r.sample(finiteConds(a, b), 2);
        const k = kindOf(inSet(p.set, q.set), inSet(q.set, p.set));
        need(k === r.int(0, 3));
        need(!(sameSet(p.set, q.set) && p.set.length === 1 && r.bool(0.7)));
        return pickOne({
          prompt: `실수 $x$에 대한 두 조건 $p$: $${p.tex}$, $q$: $${q.tex}$에 대하여 $p$는 $q$이기 위한 어떤 조건일까요?`,
          choices: KINDS,
          correct: KINDS[k],
          hints: ["두 조건을 만족하는 실수 $x$를 각각 모두 구해요.", "진리집합끼리 어느 쪽이 어느 쪽에 포함되는지 봐요."],
          explain: `두 조건의 진리집합을 구하면 이래요: $P = ${setTex(p.set)}$, $Q = ${setTex(q.set)}$. ${kindWhy(k)}`,
        });
      },
    },
    {
      id: "word-kind",
      title: "말로 된 조건 가리기",
      level: 2,
      make: (r) => {
        const w = r.pick(WORDS);
        return pickOne({
          prompt: `${w.about} 두 조건이 있어요.\n\n- $p$: ${w.p}\n- $q$: ${w.q}\n\n$p$는 $q$이기 위한 어떤 조건일까요?`,
          choices: KINDS,
          correct: KINDS[w.k],
          hints: ["$p \\to q$가 참인지, $q \\to p$가 참인지 하나씩 따져요.", "$p \\Rightarrow q$이면 $p$는 충분조건, $q \\Rightarrow p$이면 $p$는 필요조건이에요."],
          explain: `${w.why} 답은 '${KINDS[w.k]}'이에요.`,
        });
      },
    },
    {
      id: "bound",
      title: "조건이 되게 하는 끝점",
      level: 2,
      make: (r) => {
        const m = r.int(-7, 4);
        const n = m + r.int(2, 8);
        const bar: Iv = { lo: m, hi: n, loC: true, hiC: true };
        const barT = canAbs(bar) && r.bool(0.6) ? absTex(bar) : plainTex(bar);
        const note = barT === plainTex(bar) ? "" : `${josa(`$${barT}$`, "은/는")} ${josa(`$${plainTex(bar)}$`, "과/와")} 같아요. `;
        const v = r.int(0, 3);
        const ge = v === 0 || v === 2;
        const ray = ge ? "x \\ge a" : "x \\le a";
        const suff = v < 2;
        const ans = ge ? m : n;
        const prompt = suff
          ? `실수 $x$에 대한 두 조건 $p$: $${barT}$, $q$: $${ray}$에 대하여 $p$가 $q$이기 위한 **충분조건**이 되도록 하는 실수 $a$의 ${ge ? "최댓값" : "최솟값"}을 구하세요.`
          : `실수 $x$에 대한 두 조건 $p$: $${ray}$, $q$: $${barT}$에 대하여 $p$가 $q$이기 위한 **필요조건**이 되도록 하는 실수 $a$의 ${ge ? "최댓값" : "최솟값"}을 구하세요.`;
        return numeric({
          prompt,
          answer: ans,
          hints: [
            suff ? "$p$가 충분조건이면 $P \\subset Q$예요." : "$p$가 필요조건이면 $Q \\subset P$예요.",
            `막대 $${plainTex(bar)}$ 전체가 $${ray}$인 범위 안에 들어가야 해요.`,
          ],
          explain: `${note}${suff ? "$P \\subset Q$" : "$Q \\subset P$"}이려면 막대 $${plainTex(bar)}$ 전체가 $${ray}$ 안에 들어가야 해요. 그러려면 $a ${ge ? "\\le" : "\\ge"} ${num(ans)}$이어야 하니 $a$의 ${ge ? "최댓값" : "최솟값"}은 ${josa(`$${num(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "iff-constants",
      title: "필요충분조건이 되는 상수",
      level: 2,
      make: (r) => {
        const b = r.int(1, 6);
        const a = r.nonzero(-7, 7);
        const c = r.bool(0.7);
        const op = c ? "\\le" : "<";
        const q: Iv = { lo: a - b, hi: a + b, loC: c, hiC: c };
        return numeric({
          prompt: `실수 $x$에 대한 두 조건 $p$: $|x - a| ${op} b$, $q$: $${plainTex(q)}$에 대하여 $p$가 $q$이기 위한 **필요충분조건**일 때, 상수 $a$, $b$의 곱 $ab$의 값을 구하세요. (단, $b > 0$)`,
          answer: a * b,
          hints: [`$|x - a| ${op} b$는 $a - b ${op} x ${op} a + b$와 같아요.`, "필요충분조건이면 두 진리집합이 같아요. 두 끝점을 각각 맞춰요."],
          explain: `$p$는 $a - b ${op} x ${op} a + b$예요. $P = Q$이려면 $a - b = ${num(a - b)}$, $a + b = ${num(a + b)}$이어야 해요. 두 식을 더하면 $2a = ${num(2 * a)}$이니 $a = ${num(a)}$, $b = ${num(b)}$이고 ${josa(`$ab = ${num(a * b)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "count-integers",
      title: "막대를 품는 막대",
      level: 3,
      make: (r) => {
        const m = r.int(-6, 5);
        const w = r.int(1, 6);
        const n = m + w;
        const rad = r.int(Math.ceil(w / 2), 6);
        const cnt = 2 * rad - w + 1;
        need(cnt >= 2 && cnt <= 9);
        const asQuad = r.bool(0.5);
        const pT = asQuad ? `${poly([1, -(m + n), m * n])} \\le 0` : `${num(m)} \\le x \\le ${num(n)}`;
        const fac = (c: number) => (c === 0 ? "x" : `(${xm(c)})`);
        const note = asQuad ? `$p$의 부등식을 풀면 $${fac(m)}${fac(n)} \\le 0$에서 ${josa(`$${num(m)} \\le x \\le ${num(n)}$`, "이에요/예요")}. ` : "";
        return numeric({
          prompt: `실수 $x$에 대한 두 조건 $p$: $${pT}$, $q$: $|x - a| \\le ${rad}$에 대하여 $p$가 $q$이기 위한 충분조건이 되도록 하는 **정수** $a$는 모두 몇 개일까요?`,
          answer: cnt,
          unit: "개",
          hints: [`$q$는 ${josa(`$a - ${rad} \\le x \\le a + ${rad}$`, "이에요/예요")}.`, `$P \\subset Q$이려면 $a - ${rad} \\le ${num(m)}$이고 $${num(n)} \\le a + ${rad}$이어야 해요.`],
          explain: `${note}$q$는 ${josa(`$a - ${rad} \\le x \\le a + ${rad}$`, "이에요/예요")}. $P \\subset Q$이려면 $a - ${rad} \\le ${num(m)}$, $${num(n)} \\le a + ${rad}$이니 ${josa(`$${num(n - rad)} \\le a \\le ${num(m + rad)}$`, "이에요/예요")}. 이 범위의 정수는 ${cnt}개예요.`,
        });
      },
    },
    {
      id: "contrapositive-range",
      title: "대우로 바꿔 범위 정하기",
      level: 3,
      make: (r) => {
        const gt = r.bool();
        const c = r.int(2, 5);
        const d = r.nonzero(-9, 9);
        const k = r.int(-6, 8);
        const op = gt ? ">" : "<";
        const qT = `${linear([[c, "x"], [d, ""]])} ${op} ${num(c * k + d)}`;
        return numeric({
          prompt: `실수 $x$에 대한 두 조건 $p$: $x ${op} a$, $q$: $${qT}$에 대하여 명제 $${NOT}p \\to ${NOT}q$가 참이 되도록 하는 실수 $a$의 ${gt ? "최댓값" : "최솟값"}을 구하세요.`,
          answer: k,
          hints: [`$${NOT}p \\to ${NOT}q$의 대우는 $q \\to p$예요. 둘은 참·거짓이 같아요.`, `먼저 $q$의 부등식을 풀어요. 그다음 $Q \\subset P$가 되는 $a$의 범위를 찾아요.`],
          explain: `$${NOT}p \\to ${NOT}q$가 참이면 그 대우 $q \\to p$도 참이에요. $q$를 풀면 $${c}x ${op} ${num(c * k)}$에서 ${josa(`$x ${op} ${num(k)}$`, "이에요/예요")}. $Q \\subset P$이려면 $x ${op} ${num(k)}$인 범위가 $x ${op} a$ 안에 들어가야 하니 $a ${gt ? "\\le" : "\\ge"} ${num(k)}$이고, $a$의 ${gt ? "최댓값" : "최솟값"}은 ${josa(`$${num(k)}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
