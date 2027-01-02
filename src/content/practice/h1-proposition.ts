import type { PracticeSet } from "@/content/types";
import { choice, divisors, isPrime, josa, josaOnly, lcm, need, num, numeric, pickOne, range, type Rng } from "@/lib/practice";

const sorted = (xs: number[]) => [...new Set(xs)].sort((a, b) => a - b);
const setTex = (xs: number[]) => (xs.length ? `\\{${sorted(xs).join(", ")}\\}` : "\\varnothing");
const sj = (xs: number[], pair: `${string}/${string}`) => (xs.length ? josaOnly(Math.max(...xs), pair) : josaOnly("공집합", pair));
const uTex = (n: number) => `\\{1, 2, 3, \\cdots, ${n}\\}`;

interface Cond {
  /** "x는 6의 약수이다"에서 'x는' 뒤에 오는 말 또는 식 전체 */
  text: string;
  ok: (x: number) => boolean;
}
/** 자연수 조건 하나 */
function cond(r: Rng, top: number): Cond {
  const k = r.int(0, 4);
  if (k === 0) {
    const n = r.pick([6, 8, 10, 12, 15, 16, 18, 20, 24, 30]);
    return { text: `$x$는 ${n}의 약수이다`, ok: (x) => n % x === 0 };
  }
  if (k === 1) {
    const n = r.int(2, 5);
    return { text: `$x$는 ${n}의 배수이다`, ok: (x) => x % n === 0 };
  }
  if (k === 2) return { text: "$x$는 소수이다", ok: isPrime };
  if (k === 3) {
    const m = r.int(5, top * 2);
    return { text: `$x^2 < ${m}$`, ok: (x) => x * x < m };
  }
  const m = r.int(7, 2 * top - 3);
  return { text: `$2x + 1 \\ge ${m}$`, ok: (x) => 2 * x + 1 >= m };
}
const KIND = ["참인 명제예요", "거짓인 명제예요", "명제가 아니에요"];
const OPS: { tex: string; neg: string; flip: string }[] = [
  { tex: ">", neg: "\\le", flip: "<" },
  { tex: "\\ge", neg: "<", flip: "\\le" },
  { tex: "<", neg: "\\ge", flip: ">" },
  { tex: "\\le", neg: ">", flip: "\\ge" },
];

const set: PracticeSet = {
  conceptId: "h1-proposition",
  templates: [
    {
      id: "statement-kind",
      title: "명제인지 가려내기",
      level: 1,
      make: (r) => {
        const t = r.int(0, 6);
        let stmt: string, kind: number, why: string;
        if (t === 0) {
          const [a, b] = [r.int(2, 9), r.int(2, 9)];
          const c = a + b + r.pick([0, 0, 1, -1, 2]);
          kind = c === a + b ? 0 : 1;
          stmt = `$${a} + ${b} = ${c}$`;
          why = kind === 0 ? `$${a} + ${b}$는 실제로 ${c}${josaOnly(c, "이에요/예요")}. 참이라고 분명히 가릴 수 있으니 참인 명제예요.` : `$${a} + ${b} = ${a + b}$이므로 이 식은 거짓이에요. 거짓이라고 분명히 가릴 수 있으니 거짓인 명제예요.`;
          why = why.replace(`$${a} + ${b}$는 실제로`, `$${a} + ${b}$의 값은 실제로`);
        } else if (t === 1) {
          const n = r.int(11, 60);
          kind = isPrime(n) ? 0 : 1;
          stmt = `${josa(n, "은/는")} 소수이다`;
          why = kind === 0 ? `${josa(n, "은/는")} 1과 자기 자신만 약수로 가지니 소수예요. 참이라고 분명히 가릴 수 있으니 참인 명제예요.` : `${josa(n, "은/는")} ${divisors(n)[1]}로 나누어떨어지니 소수가 아니에요. 거짓이라고 분명히 가릴 수 있으니 거짓인 명제예요.`.replace(`${divisors(n)[1]}로`, josa(divisors(n)[1], "으로/로"));
        } else if (t === 2) {
          const m = r.int(3, 9);
          const n = m * r.int(2, 6) + r.pick([0, 0, 1, 2]);
          kind = n % m === 0 ? 0 : 1;
          stmt = `${josa(n, "은/는")} ${m}의 배수이다`;
          why = kind === 0 ? `$${n} = ${m} \\times ${n / m}$이니 참이에요. 참이라고 분명히 가릴 수 있으니 참인 명제예요.` : `${josa(n, "을/를")} ${josa(m, "으로/로")} 나누면 나머지가 ${n % m}이라 거짓이에요. 거짓이라고 분명히 가릴 수 있으니 거짓인 명제예요.`;
        } else if (t === 3) {
          const [a, b] = [r.int(1, 9), r.int(2, 20)];
          kind = 2;
          stmt = r.bool() ? `$x + ${a} = ${a + b}$` : `$2x - ${a} > ${b}$`;
          why = "$x$에 어떤 수를 넣느냐에 따라 참이 되기도 하고 거짓이 되기도 해요. 이런 식은 명제가 아니라 조건이에요.";
        } else if (t === 4) {
          const n = r.pick([6, 8, 10, 12, 15, 18, 20, 24]);
          kind = 2;
          stmt = r.bool() ? `$x$는 ${n}의 약수이다` : `$x$는 ${n}보다 작은 자연수이다`;
          why = "$x$에 어떤 수를 넣느냐에 따라 참이 되기도 하고 거짓이 되기도 해요. 이런 문장은 명제가 아니라 조건이에요.";
        } else if (t === 5) {
          const n = r.int(20, 999);
          kind = 2;
          stmt = r.pick([`${josa(n, "은/는")} 큰 수이다`, `${josa(n, "은/는")} 1000에 가까운 수이다`, `${josa(n, "은/는")} 예쁜 수이다`]);
          why = "사람마다 생각이 달라서 참인지 거짓인지 분명히 가릴 수 없어요. 그래서 명제가 아니에요.";
        } else {
          const [a, b] = [r.int(2, 9), r.int(2, 9)];
          const c = a * b + r.pick([0, 0, 1, -2, a]);
          kind = c === a * b ? 0 : 1;
          stmt = `$${a} \\times ${b} = ${c}$`;
          why = kind === 0 ? `$${a} \\times ${b}$의 값은 실제로 ${c}${josaOnly(c, "이에요/예요")}. 참이라고 분명히 가릴 수 있으니 참인 명제예요.` : `$${a} \\times ${b} = ${a * b}$이므로 이 식은 거짓이에요. 거짓이라고 분명히 가릴 수 있으니 거짓인 명제예요.`;
        }
        return pickOne({
          prompt: `다음 문장(식)은 어떤 것일까요? — '${stmt}'`,
          choices: KIND,
          correct: KIND[kind],
          hints: ["참인지 거짓인지 분명히 가릴 수 있으면 명제예요. 거짓인 문장도 명제예요.", "$x$에 넣는 수에 따라 참·거짓이 바뀌거나, 사람마다 생각이 다른 문장은 명제가 아니에요."],
          explain: why,
        });
      },
    },
    {
      id: "truth-set",
      title: "진리집합 구하기",
      level: 1,
      make: (r) => {
        const n = r.int(8, 12);
        const U = range(1, n);
        const p = cond(r, n);
        const P = U.filter(p.ok);
        const out = U.filter((x) => !p.ok(x));
        need(P.length >= 2 && out.length >= 2);
        return choice(r, {
          prompt: `전체집합이 $U = ${uTex(n)}$일 때, 조건 '${p.text}'의 진리집합은 어느 것일까요?`,
          correct: `$${setTex(P)}$`,
          wrong: [`$${setTex(out)}$`, ...r.shuffle([`$${setTex(P.slice(1))}$`, `$${setTex([...P, out[0]])}$`, `$${setTex(P.slice(0, -1))}$`, `$${setTex([...P, out[out.length - 1]])}$`])],
          hints: ["진리집합은 전체집합의 원소 가운데 조건을 참이 되게 하는 것의 집합이에요.", "$U$의 원소를 하나씩 조건에 넣어 보세요."],
          explain: `$U$의 원소 가운데 조건을 참이 되게 하는 것은 ${P.join(", ")}${sj(P, "이에요/예요")}. 그래서 진리집합은 $${setTex(P)}$${sj(P, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "truth-count",
      title: "부정, '그리고', '또는'의 진리집합",
      level: 1,
      make: (r) => {
        const n = r.int(9, 15);
        const U = range(1, n);
        const p = cond(r, n);
        const q = cond(r, n);
        const P = U.filter(p.ok);
        const Q = U.filter(q.ok);
        const t = r.int(0, 2);
        need(p.text !== q.text && P.length >= 2 && Q.length >= 2 && P.length < n);
        const both = P.filter((x) => Q.includes(x));
        const either = sorted([...P, ...Q]);
        const notP = U.filter((x) => !P.includes(x));
        const ans = [notP, both, either][t];
        need(ans.length >= 1 && ans.length < n && (t === 0 || (both.length < P.length && both.length < Q.length)));
        const what = ["$\\sim p$", "'$p$ 그리고 $q$'", "'$p$ 또는 $q$'"][t];
        const given = t === 0 ? `조건 $p$가 '${p.text}'일 때` : `두 조건 $p$, $q$가 각각 '${p.text}', '${q.text}'일 때`;
        const how = [
          `$P = ${setTex(P)}$이니 $\\sim p$의 진리집합은 $P^{C} = ${setTex(notP)}$${sj(notP, "이에요/예요")}.`,
          `$P = ${setTex(P)}$, $Q = ${setTex(Q)}$이니 '$p$ 그리고 $q$'의 진리집합은 $P \\cap Q = ${setTex(both)}$${sj(both, "이에요/예요")}.`,
          `$P = ${setTex(P)}$, $Q = ${setTex(Q)}$이니 '$p$ 또는 $q$'의 진리집합은 $P \\cup Q = ${setTex(either)}$${sj(either, "이에요/예요")}.`,
        ][t];
        return numeric({
          prompt: `전체집합이 $U = ${uTex(n)}$이고 ${given}, ${what}의 진리집합의 원소는 몇 개일까요?`,
          answer: ans.length,
          unit: "개",
          hints: ["먼저 조건의 진리집합을 원소나열법으로 써요.", ["$\\sim p$의 진리집합은 $P^{C}$예요.", "'$p$ 그리고 $q$'의 진리집합은 $P \\cap Q$예요.", "'$p$ 또는 $q$'의 진리집합은 $P \\cup Q$예요."][t]],
          explain: `${how} 원소는 ${ans.length}개예요.`,
        });
      },
    },
    {
      id: "choose-q",
      title: "참이 되게 하는 결론 고르기",
      level: 2,
      make: (r) => {
        const n = r.int(12, 24);
        const U = range(1, n);
        const byMultiple = r.bool();
        const a = byMultiple ? r.pick([4, 6, 8, 9, 10, 12]) : r.pick([6, 8, 9, 10, 12, 15, 16, 18]);
        const pText = byMultiple ? `$x$는 ${a}의 배수이다` : `$x$는 ${a}의 약수이다`;
        const P = U.filter((x) => (byMultiple ? x % a === 0 : a % x === 0));
        need(P.length >= 2);
        const cands: Cond[] = [
          ...[2, 3, 4, 5, 6].map((k) => ({ text: `$x$는 ${k}의 배수이다`, ok: (x: number) => x % k === 0 })),
          ...[12, 18, 20, 24, 30, 36].map((k) => ({ text: `$x$는 ${k}의 약수이다`, ok: (x: number) => k % x === 0 })),
          { text: "$x$는 짝수이다", ok: (x: number) => x % 2 === 0 },
          { text: "$x$는 홀수이다", ok: (x: number) => x % 2 === 1 },
          { text: "$x$는 소수이다", ok: isPrime },
        ].filter((c) => c.text !== pText);
        const good = r.shuffle(cands.filter((c) => P.every(c.ok)));
        const bad = r.shuffle(cands.filter((c) => !P.every(c.ok)));
        need(good.length >= 1 && bad.length >= 3);
        const g = good[0];
        const bs = bad.slice(0, 3);
        return choice(r, {
          prompt: `전체집합이 $U = ${uTex(n)}$이고 조건 $p$가 '${pText}'일 때, 명제 $p \\to q$가 참이 되게 하는 조건 $q$는 어느 것일까요?`,
          correct: g.text,
          wrong: bs.map((b) => b.text),
          hints: ["$p \\to q$가 참이려면 $p$의 진리집합 $P$가 $q$의 진리집합 $Q$ 안에 쏙 들어가야 해요($P \\subset Q$).", `먼저 $P$를 원소나열법으로 써요.`],
          explain: `$P = ${setTex(P)}$의 원소는 모두 조건 '${g.text}'에 넣으면 참이 되니 $P \\subset Q$예요. 나머지 보기는 반례가 있어요: ${bs.map((b) => `'${b.text}'에는 $x = ${P.find((x) => !b.ok(x))}$`).join(", ")}.`,
        });
      },
    },
    {
      id: "counterexample-pick",
      title: "반례 고르기",
      level: 2,
      make: (r) => {
        const a = r.int(2, 9);
        const b = r.int(3, 12);
        need(a % b !== 0 && a !== b);
        const l = lcm(a, b);
        const nums = range(2, 60);
        const onlyA = r.shuffle(nums.filter((x) => x % a === 0 && x % b !== 0));
        const bothAB = r.shuffle(nums.filter((x) => x % l === 0));
        const notA = r.shuffle(nums.filter((x) => x % a !== 0));
        const onlyB = notA.filter((x) => x % b === 0);
        const neither = notA.filter((x) => x % b !== 0);
        need(bothAB.length >= 1 && onlyA.length >= 1 && neither.length >= 2);
        const wrong = [bothAB[0], ...(onlyB.length ? [onlyB[0]] : [neither[1]]), neither[0]];
        const ans = onlyA[0];
        return choice(r, {
          prompt: `$x$가 자연수일 때, 명제 '$x$가 ${a}의 배수이면 $x$는 ${b}의 배수이다'가 거짓임을 보이는 반례는 어느 것일까요?`,
          correct: `$x = ${ans}$`,
          wrong: wrong.map((w) => `$x = ${w}$`),
          hints: ["반례는 가정은 만족하지만 결론은 만족하지 않는 예예요.", `${a}의 배수이면서 ${b}의 배수가 아닌 수를 찾아요.`],
          explain: `${josa(ans, "은/는")} ${a}의 배수이지만 ${b}의 배수가 아니에요. 가정은 참인데 결론이 거짓이니 반례예요. ${josa(wrong[0], "은/는")} 결론도 만족하고, ${josa(wrong[1], "과/와")} ${josa(wrong[2], "은/는")} ${a}의 배수가 아니라서 가정부터 만족하지 않아요.`,
        });
      },
    },
    {
      id: "interval-k",
      title: "수직선 막대로 참이 되게 하기",
      level: 2,
      make: (r) => {
        const a = r.int(-6, 6);
        const b = a + r.int(2, 6);
        const closedA = r.bool();
        const closedB = r.bool();
        const shape = r.int(0, 2); // 0: 아래만, 1: 위만, 2: 양쪽
        const upperQ = shape === 1 ? true : shape === 0 ? false : r.bool();
        const strictQ = r.bool();
        const lo = shape === 1 ? null : a;
        const hi = shape === 0 ? null : b;
        const inP = (x: number) => (lo === null || (closedA ? x >= lo : x > lo)) && (hi === null || (closedB ? x <= hi : x < hi));
        const inQ = (x: number, k: number) => (upperQ ? (strictQ ? x < k : x <= k) : strictQ ? x > k : x >= k);
        const pts = range(-80, 80).map((i) => i / 4).filter(inP);
        const ks = range(-15, 15).filter((k) => pts.every((x) => inQ(x, k)));
        need(ks.length >= 1 && ks.length < 31);
        const ans = upperQ ? Math.min(...ks) : Math.max(...ks);
        need(ans !== 0);
        const le = (c: boolean) => (c ? "\\le" : "<");
        const pTex = shape === 0 ? `x ${closedA ? "\\ge" : ">"} ${num(a)}` : shape === 1 ? `x ${le(closedB)} ${num(b)}` : `${num(a)} ${le(closedA)} x ${le(closedB)} ${num(b)}`;
        const qTex = upperQ ? `x ${strictQ ? "<" : "\\le"} k` : `x ${strictQ ? ">" : "\\ge"} k`;
        const end = upperQ ? b : a;
        const endClosed = upperQ ? closedB : closedA;
        const needTex = upperQ ? `k ${endClosed && strictQ ? ">" : "\\ge"} ${num(end)}` : `k ${endClosed && strictQ ? "<" : "\\le"} ${num(end)}`;
        return numeric({
          prompt: `실수 $x$에 대하여 명제 '$${pTex}$이면 $${qTex}$이다'가 참이 되도록 하는 정수 $k$의 ${upperQ ? "최솟값" : "최댓값"}을 구하세요.`,
          answer: ans,
          hints: ["가정의 진리집합(막대)이 결론의 진리집합 안에 다 들어가야 참이에요.", `막대의 ${upperQ ? "오른쪽" : "왼쪽"} 끝점 $${num(end)}$${josaOnly(end, "이/가")} 포함되는지, 결론이 $k$를 포함하는지 따져 봐요.`],
          explain: `가정의 막대는 ${upperQ ? "오른쪽" : "왼쪽"} 끝이 $${num(end)}$이고 그 점을 ${endClosed ? "포함해요" : "포함하지 않아요"}. 결론 $${qTex}$는 $k$를 ${strictQ ? "포함하지 않아요" : "포함해요"}. 막대가 다 들어가려면 $${needTex}$이어야 하니 정수 $k$의 ${upperQ ? "최솟값" : "최댓값"}은 ${josa(`$${num(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "quantifier-true",
      title: "'모든'과 '어떤'",
      level: 2,
      make: (r) => {
        const U = sorted(r.sample(range(1, 9), 4));
        const mx = Math.max(...U);
        const mn = Math.min(...U);
        type St = { text: string; all: boolean; ok: (x: number) => boolean };
        const make = (): St => {
          const t = r.int(0, 7);
          if (t === 0) {
            const c = mx + r.int(-1, 2);
            return { text: `모든 $x$에 대하여 $x < ${c}$이다`, all: true, ok: (x) => x < c };
          }
          if (t === 1) {
            const c = r.pick([mx * mx, mx * mx - 1, mx * mx + 3, mx * mx - 5]);
            return { text: `모든 $x$에 대하여 $x^2 \\le ${c}$이다`, all: true, ok: (x) => x * x <= c };
          }
          if (t === 2) {
            const a = r.int(1, 5);
            const b = a + r.pick([...U, mx + 1, mx + 2, mn - 1].filter((v) => v > 0));
            return { text: `어떤 $x$에 대하여 $x + ${a} = ${b}$이다`, all: false, ok: (x) => x + a === b };
          }
          if (t === 3) {
            const c = mx + r.int(-2, 1);
            return { text: `어떤 $x$에 대하여 $x > ${c}$이다`, all: false, ok: (x) => x > c };
          }
          if (t === 4) {
            const c = mn + r.int(-1, 1);
            return { text: `모든 $x$에 대하여 $x \\ge ${c}$이다`, all: true, ok: (x) => x >= c };
          }
          if (t === 5) {
            const k = r.int(2, 7);
            return { text: `어떤 $x$에 대하여 $x$는 ${k}의 배수이다`, all: false, ok: (x) => x % k === 0 };
          }
          if (t === 6) {
            const c = r.pick([4, 9, 16, 25, 36, 49, 64, 81]);
            return { text: `어떤 $x$에 대하여 $x^2 = ${c}$이다`, all: false, ok: (x) => x * x === c };
          }
          const odd = r.bool();
          return { text: `모든 $x$에 대하여 $x$는 ${odd ? "홀수" : "짝수"}이다`, all: true, ok: (x) => x % 2 === (odd ? 1 : 0) };
        };
        const sts: St[] = [];
        for (let i = 0; i < 14; i++) {
          const s = make();
          if (!sts.some((o) => o.text === s.text)) sts.push(s);
        }
        const truth = (s: St) => (s.all ? U.every(s.ok) : U.some(s.ok));
        const good = sts.filter(truth);
        const bad = sts.filter((s) => !truth(s));
        need(good.length >= 1 && bad.length >= 3);
        const g = good[0];
        const bs = bad.slice(0, 3);
        const reason = (s: St) =>
          truth(s)
            ? s.all
              ? "$U$의 원소가 모두 조건을 만족해요"
              : `$x = ${U.find(s.ok)}$${josaOnly(U.find(s.ok) ?? 0, "이/가")} 조건을 만족해요`
            : s.all
              ? `$x = ${U.find((x) => !s.ok(x))}$${josaOnly(U.find((x) => !s.ok(x)) ?? 0, "이/가")} 조건을 만족하지 않아요`
              : "조건을 만족하는 원소가 $U$에 하나도 없어요";
        return choice(r, {
          prompt: `전체집합이 $U = ${setTex(U)}$일 때 참인 명제는 어느 것일까요?`,
          correct: g.text,
          wrong: bs.map((b) => b.text),
          hints: ["'모든 $x$에 대하여'는 $U$의 원소가 하나도 빠짐없이 만족해야 참이에요.", "'어떤 $x$에 대하여'는 만족하는 원소가 하나라도 있으면 참이에요."],
          explain: `'${g.text}'는 ${reason(g)}. 그래서 참이에요. 나머지는 거짓이에요: ${bs.map((b) => `'${b.text}'는 ${reason(b)}`).join(". ")}.`.replace(/이다'는 /g, "이다'에서는 "),
        });
      },
    },
    {
      id: "negate-all",
      title: "'모든'이 들어 있는 명제의 부정",
      level: 2,
      make: (r) => {
        const a = r.int(1, 9);
        const c = r.int(0, 12);
        const lhs = r.pick([`x^2 + ${a}`, `x^2 - ${a}`, `2x + ${a}`, `x^2 + ${a}x`.replace(" 1x", " x"), `(x - ${a})^2`]);
        const op = r.pick(OPS);
        const st = (q: string, o: string) => `${q} 실수 $x$에 대하여 $${lhs} ${o} ${c}$이다`;
        return choice(r, {
          prompt: `명제 '${st("모든", op.tex)}'의 부정은 어느 것일까요?`,
          correct: st("어떤", op.neg),
          wrong: [st("모든", op.neg), st("어떤", op.tex), st("어떤", op.flip)],
          hints: ["'모든'을 부정하면 '어떤'이 돼요. '하나라도 그렇지 않은 것이 있다'는 뜻이에요.", "뒤의 조건도 부정해야 해요. 등호가 붙는지 떨어지는지 조심해요."],
          explain: `'모든 $x$에 대하여 $p$이다'의 부정은 '어떤 $x$에 대하여 $\\sim p$이다'예요. $${lhs} ${op.tex} ${c}$의 부정은 $${lhs} ${op.neg} ${c}$이므로 답은 '${st("어떤", op.neg)}'예요.`,
        });
      },
    },
    {
      id: "counterexample-sum",
      title: "반례를 모두 찾기",
      level: 3,
      make: (r) => {
        const a = r.pick([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45]);
        const b = r.pick([4, 6, 8, 9, 10, 12, 14, 15, 18, 20]);
        const P = divisors(a);
        const Q = divisors(b);
        const ce = P.filter((x) => !Q.includes(x));
        need(a !== b && ce.length >= 2 && ce.length <= 5 && P.filter((x) => Q.includes(x)).length >= 2);
        const total = ce.reduce((s, x) => s + x, 0);
        return numeric({
          prompt: `$x$가 자연수일 때, 명제 '$x$가 ${a}의 약수이면 $x$는 ${b}의 약수이다'의 반례를 모두 더한 값을 구하세요.`,
          answer: total,
          hints: ["가정과 결론의 진리집합 $P$, $Q$를 각각 원소나열법으로 써요.", "반례는 $P$에는 있지만 $Q$에는 없는 수, 곧 $P - Q$의 원소예요."],
          explain: `$P = ${setTex(P)}$, $Q = ${setTex(Q)}$이라 반례는 $P - Q = ${setTex(ce)}$의 원소예요. 모두 더하면 ${josa(`$${ce.join(" + ")} = ${total}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "all-real-quadratic",
      title: "모든 실수에 대하여 참이 되는 조건",
      level: 3,
      make: (r) => {
        const c = r.int(2, 40);
        const strict = r.bool();
        const as = range(-10, 10).filter((a) => (strict ? a * a < c : a * a <= c));
        const m = Math.max(...as);
        need(m >= 1 && m <= 6);
        return numeric({
          prompt: `명제 '모든 실수 $x$에 대하여 $x^2 + 2ax + ${c} ${strict ? ">" : "\\ge"} 0$이다'가 참이 되도록 하는 정수 $a$는 모두 몇 개일까요?`,
          answer: as.length,
          unit: "개",
          hints: [strict ? "포물선 $y = x^2 + 2ax + c$가 $x$축과 만나지 않아야 해요." : "포물선 $y = x^2 + 2ax + c$가 $x$축보다 아래로 내려가지 않아야 해요(접하는 것은 괜찮아요).", `이차방정식 $x^2 + 2ax + ${c} = 0$의 판별식을 써요.`],
          explain: `${strict ? "포물선이 $x$축과 만나지 않아야 하므로" : "포물선이 $x$축과 만나지 않거나 접해야 하므로"} $\\frac{D}{4} = a^2 - ${c} ${strict ? "<" : "\\le"} 0$, 곧 $a^2 ${strict ? "<" : "\\le"} ${c}$${josaOnly(c, "이에요/예요")}. 이것을 만족하는 정수 $a$는 $${-m}$부터 $${m}$까지 모두 ${as.length}개예요.`,
        });
      },
    },
  ],
};
export default set;
