import type { PracticeSet } from "@/content/types";
import { frac, gcd, josa, josaOnly, lcm, need, numeric, range, reduce, type Rng } from "@/lib/practice";

/** 식으로 구한 확률 fn/fd가 하나하나 세어 본 cn/cd와 다르면 틀을 잘못 쓴 것이다(버리지 않고 오류를 낸다) */
function check(fn: number, fd: number, cn: number, cd: number, where: string): number {
  if (fn * cd !== cn * fd) throw new Error(`m2-probability-rules/${where}: 식 ${fn}/${fd} ≠ 센 값 ${cn}/${cd}`);
  return fn / fd;
}
/** 확률 n/d를 기약분수 수식으로 쓰고 조사를 붙인다(분수는 분자로 읽는다) */
const pj = (n: number, d: number, pair: `${string}/${string}` = "이에요/예요") => `$${frac(n, d)}$${josaOnly(reduce(n, d)[0], pair)}`;
/** 약분 전 분수. 약분되면 "= 기약분수"를 덧붙인다 */
const eqR = (n: number, d: number) => (reduce(n, d)[1] === d ? `\\frac{${n}}{${d}}` : `\\frac{${n}}{${d}} = ${frac(n, d)}`);
const end = (n: number, d: number) => josaOnly(reduce(n, d)[0], "이에요/예요");
const FRACTION = " 분수로 답하세요.";
/** 기약인 진분수 n/d (분모 lo~hi) */
function proper(r: Rng, lo: number, hi: number): [number, number] {
  const d = r.int(lo, hi);
  const n = r.int(1, d - 1);
  need(gcd(n, d) === 1);
  return [n, d];
}
const NAMES = ["하린", "준우", "서아", "도윤", "지유", "민재", "나은", "시후"];
const COLORS = ["빨간", "파란", "노란", "흰", "검은"];
const DIE_EVENTS: { text: string; set: number[] }[] = [
  { text: "소수의 눈", set: [2, 3, 5] },
  { text: "짝수의 눈", set: [2, 4, 6] },
  { text: "홀수의 눈", set: [1, 3, 5] },
  { text: "3의 배수의 눈", set: [3, 6] },
  { text: "6의 약수의 눈", set: [1, 2, 3, 6] },
  { text: "4의 약수의 눈", set: [1, 2, 4] },
  { text: "3 이상의 눈", set: [3, 4, 5, 6] },
  { text: "4 이상의 눈", set: [4, 5, 6] },
  { text: "5 이상의 눈", set: [5, 6] },
  { text: "2 이하의 눈", set: [1, 2] },
  { text: "4 이하의 눈", set: [1, 2, 3, 4] },
];
const TWO = [
  { a: "문제를 맞힐", not: "틀릴", lead: "어떤 문제를", both: "두 사람 모두 이 문제를 맞힐", one: "이 문제를 맞힐", none: "두 사람 모두 이 문제를 틀릴" },
  { a: "자유투를 성공할", not: "실패할", lead: "농구에서", both: "두 사람 모두 자유투를 성공할", one: "자유투를 성공할", none: "두 사람 모두 자유투를 실패할" },
  { a: "과녁을 맞힐", not: "맞히지 못할", lead: "활쏘기에서", both: "두 사람 모두 과녁을 맞힐", one: "과녁을 맞힐", none: "두 사람 모두 과녁을 맞히지 못할" },
];
/** 가로 b칸 × 세로 d칸으로 나눈 똑같은 칸에서 조건에 맞는 칸 세기 */
const grid = (b: number, d: number, ok: (i: number, j: number) => boolean) => range(0, b - 1).flatMap((i) => range(0, d - 1).filter((j) => ok(i, j))).length;

const set: PracticeSet = {
  conceptId: "m2-probability-rules",
  templates: [
    {
      id: "complement",
      title: "일어나지 않을 확률",
      level: 1,
      make: (r) => {
        const [n, d] = proper(r, 3, 12);
        const who = r.pick(NAMES);
        const c = r.pick([
          { given: "내일 비가 올 확률", ask: "내일 비가 **오지 않을** 확률", word: "비가 오지 않을" },
          { given: `${josa(who, "이/가")} 자유투를 성공할 확률`, ask: `${josa(who, "이/가")} 자유투를 **성공하지 못할** 확률`, word: "성공하지 못할" },
          { given: "어떤 상자에서 제비 한 개를 뽑을 때 당첨될 확률", ask: "**당첨되지 않을** 확률", word: "당첨되지 않을" },
          { given: `${josa(who, "이/가")} 어떤 문제를 맞힐 확률`, ask: `${josa(who, "이/가")} 이 문제를 **틀릴** 확률`, word: "틀릴" },
          { given: `${josa(who, "이/가")} 쏜 화살이 과녁에 맞을 확률`, ask: "화살이 과녁에 **맞지 않을** 확률", word: "맞지 않을" },
          { given: `${josa(who, "이/가")} 약속 시간에 늦을 확률`, ask: `${josa(who, "이/가")} 약속 시간에 **늦지 않을** 확률`, word: "늦지 않을" },
        ]);
        return numeric({
          prompt: `${c.given}이 ${pj(n, d, "이라고/라고")} 해요. ${c.ask}을 구해 보세요.${FRACTION}`,
          answer: (d - n) / d,
          hints: ["일어나는 경우와 일어나지 않는 경우를 합치면 모든 경우가 돼요.", "사건이 일어날 확률이 $p$이면 일어나지 않을 확률은 $1 - p$예요."],
          explain: `${c.word} 확률은 $1 - \\frac{${n}}{${d}} = \\frac{${d - n}}{${d}}$${end(d - n, d)}.`,
        });
      },
    },
    {
      id: "add-exclusive",
      title: "'또는'의 확률: 더하기",
      level: 1,
      make: (r) => {
        const kind = r.pick(["range", "dice", "multiples"]);
        if (kind === "range") {
          const N = r.int(8, 20);
          const a = r.int(2, 5);
          const b = r.int(Math.max(a + 3, N - 5), N - 1);
          const A = range(1, a);
          const B = range(b, N);
          const union = range(1, N).filter((x) => x <= a || x >= b).length;
          return numeric({
            prompt: `1부터 ${N}까지의 자연수가 하나씩 적힌 카드 ${N}장 중에서 한 장을 뽑을 때, **${a} 이하 또는 ${b} 이상**의 수가 나올 확률을 구해 보세요.${FRACTION}`,
            answer: check(A.length + B.length, N, union, N, "add-range"),
            hints: ["두 사건이 동시에 일어날 수 있는지 먼저 확인해요.", "동시에 일어나지 않는 두 사건의 '또는'은 확률을 더해요."],
            explain: `${a} 이하인 수는 ${A.length}가지, ${b} 이상인 수는 ${B.join(", ")}의 ${B.length}가지이고 동시에 일어나지 않아요. 확률은 $\\frac{${A.length}}{${N}} + \\frac{${B.length}}{${N}} = ${eqR(A.length + B.length, N)}$${end(A.length + B.length, N)}.`,
          });
        }
        if (kind === "dice") {
          const s = r.int(2, 12);
          const t = r.int(2, 12);
          need(s < t);
          const count = (v: number) => range(1, 6).flatMap((x) => range(1, 6).filter((y) => x + y === v)).length;
          const union = range(1, 6).flatMap((x) => range(1, 6).filter((y) => x + y === s || x + y === t)).length;
          return numeric({
            prompt: `서로 다른 주사위 두 개를 동시에 던질 때, 두 눈의 수의 합이 **${s} 또는 ${t}**일 확률을 구해 보세요.${FRACTION}`,
            answer: check(count(s) + count(t), 36, union, 36, "add-dice"),
            hints: [`합이 ${s}인 경우와 합이 ${t}인 경우를 각각 세어요.`, "합이 두 값이 한꺼번에 될 수는 없으니 확률을 더하면 돼요."],
            explain: `합이 ${s}인 경우는 ${count(s)}가지라 확률이 $\\frac{${count(s)}}{36}$, 합이 ${t}인 경우는 ${count(t)}가지라 확률이 $\\frac{${count(t)}}{36}$이에요. 겹치는 경우가 없으니 $\\frac{${count(s)}}{36} + \\frac{${count(t)}}{36} = ${eqR(count(s) + count(t), 36)}$${end(count(s) + count(t), 36)}.`,
          });
        }
        const N = r.int(10, 30);
        const [a, b] = r.pick([[4, 5], [5, 6], [6, 7], [4, 7], [5, 7], [5, 8], [7, 9], [6, 8], [7, 8], [5, 9], [8, 9], [3, 7], [3, 8], [6, 9]]);
        need(lcm(a, b) > N);
        const A = range(1, N).filter((x) => x % a === 0);
        const B = range(1, N).filter((x) => x % b === 0);
        need(A.length >= 1 && B.length >= 1);
        const union = range(1, N).filter((x) => x % a === 0 || x % b === 0).length;
        return numeric({
          prompt: `1부터 ${N}까지의 자연수가 하나씩 적힌 카드 ${N}장 중에서 한 장을 뽑을 때, **${a}의 배수 또는 ${b}의 배수**가 나올 확률을 구해 보세요.${FRACTION}`,
          answer: check(A.length + B.length, N, union, N, "add-multiples"),
          hints: [`${a}의 배수와 ${b}의 배수를 각각 적어 보고, 겹치는 수가 있는지 확인해요.`, "겹치는 수가 없으면 두 확률을 더해요."],
          explain: `${a}의 배수는 ${A.join(", ")}의 ${A.length}가지, ${b}의 배수는 ${B.join(", ")}의 ${B.length}가지이고 겹치는 수는 없어요. 확률은 $\\frac{${A.length}}{${N}} + \\frac{${B.length}}{${N}} = ${eqR(A.length + B.length, N)}$${end(A.length + B.length, N)}.`,
        });
      },
    },
    {
      id: "multiply",
      title: "'동시에'의 확률: 곱하기",
      level: 1,
      make: (r) => {
        const e = r.pick(DIE_EVENTS);
        if (r.bool(0.6)) {
          const face = r.pick(["앞면", "뒷면"]);
          const counted = e.set.length; // 동전 2가지 × 주사위 6가지 = 12가지 가운데 (그 면, 조건에 맞는 눈)
          return numeric({
            prompt: `동전 한 개와 주사위 한 개를 동시에 던질 때, 동전은 **${face}**이 나오고 주사위는 **${e.text}**이 나올 확률을 구해 보세요.${FRACTION}`,
            answer: check(1 * e.set.length, 2 * 6, counted, 12, "multiply-coin"),
            hints: ["동전의 결과는 주사위에 아무 영향을 주지 않아요.", "서로 영향을 끼치지 않는 두 사건이 동시에 일어날 확률은 두 확률의 곱이에요."],
            explain: `동전이 ${face}일 확률은 $\\frac{1}{2}$, 주사위에서 ${e.text}(${e.set.join(", ")})이 나올 확률은 $${eqR(e.set.length, 6)}$${end(e.set.length, 6)}. 두 사건은 서로 영향을 주지 않으니 $\\frac{1}{2} \\times ${frac(e.set.length, 6)} = ${frac(e.set.length, 12)}$${end(e.set.length, 12)}.`,
          });
        }
        const f = r.pick(DIE_EVENTS);
        need(e !== f);
        const counted = range(1, 6).flatMap((x) => range(1, 6).filter((y) => e.set.includes(x) && f.set.includes(y))).length;
        const [pn, pd] = [e.set.length * f.set.length, 36];
        return numeric({
          prompt: `서로 다른 주사위 A, B를 동시에 던질 때, A에서는 **${e.text}**이 나오고 B에서는 **${f.text}**이 나올 확률을 구해 보세요.${FRACTION}`,
          answer: check(pn, pd, counted, 36, "multiply-dice"),
          hints: ["주사위 A의 결과는 주사위 B에 아무 영향을 주지 않아요.", "각 주사위에서의 확률을 따로 구한 다음 곱해요."],
          explain: `A에서 ${e.text}(${e.set.join(", ")})이 나올 확률은 $${eqR(e.set.length, 6)}$, B에서 ${f.text}(${f.set.join(", ")})이 나올 확률은 $${eqR(f.set.length, 6)}$${end(f.set.length, 6)}. 두 사건은 서로 영향을 주지 않으니 $${frac(e.set.length, 6)} \\times ${frac(f.set.length, 6)} = ${frac(pn, pd)}$${end(pn, pd)}.`,
        });
      },
    },
    {
      id: "two-people",
      title: "두 사람의 성공과 실패",
      level: 2,
      make: (r) => {
        const [a, b] = proper(r, 2, 6);
        const [c, d] = proper(r, 2, 6);
        need(a * d !== c * b);
        const [p, q] = r.sample(NAMES, 2);
        const t = r.pick(TWO);
        const kind = r.pick(["both", "only", "none"]);
        const intro = `${t.lead} ${josa(p, "이/가")} ${t.a} 확률은 $\\frac{${a}}{${b}}$, ${josa(q, "이/가")} ${t.a} 확률은 ${pj(c, d)}.`;
        if (kind === "both") {
          const counted = grid(b, d, (i, j) => i < a && j < c);
          return numeric({
            prompt: `${intro} 두 사람이 서로 영향을 주지 않을 때, **${t.both}** 확률을 구해 보세요.${FRACTION}`,
            answer: check(a * c, b * d, counted, b * d, "two-both"),
            hints: ["두 사람의 결과는 서로 영향을 끼치지 않아요.", "두 사건이 동시에 일어날 확률은 두 확률의 곱이에요."],
            explain: `두 사건은 서로 영향을 끼치지 않으니 곱해요. $\\frac{${a}}{${b}} \\times \\frac{${c}}{${d}} = ${eqR(a * c, b * d)}$${end(a * c, b * d)}.`,
          });
        }
        if (kind === "only") {
          const counted = grid(b, d, (i, j) => i < a && j >= c);
          return numeric({
            prompt: `${intro} 두 사람이 서로 영향을 주지 않을 때, **${p}만 ${t.one}** 확률을 구해 보세요.${FRACTION}`,
            answer: check(a * (d - c), b * d, counted, b * d, "two-only"),
            hints: [`'${p}만'은 ${josa(p, "은/는")} 성공하고 ${josa(q, "은/는")} 실패한다는 뜻이에요.`, `${josa(q, "이/가")} ${t.not} 확률부터 $1 - \\frac{${c}}{${d}}$로 구해요.`],
            explain: `${josa(q, "이/가")} ${t.not} 확률은 $1 - \\frac{${c}}{${d}} = \\frac{${d - c}}{${d}}$${josaOnly(d - c, "이에요/예요")}. ${josa(p, "은/는")} 성공하고 ${josa(q, "은/는")} 실패해야 하니 $\\frac{${a}}{${b}} \\times \\frac{${d - c}}{${d}} = ${eqR(a * (d - c), b * d)}$${end(a * (d - c), b * d)}.`,
          });
        }
        const counted = grid(b, d, (i, j) => i >= a && j >= c);
        return numeric({
          prompt: `${intro} 두 사람이 서로 영향을 주지 않을 때, **${t.none}** 확률을 구해 보세요.${FRACTION}`,
          answer: check((b - a) * (d - c), b * d, counted, b * d, "two-none"),
          hints: [`먼저 한 사람씩 ${t.not} 확률을 $1 - p$로 구해요.`, "구한 두 확률을 곱해요."],
          explain: `${josa(p, "이/가")} ${t.not} 확률은 $1 - \\frac{${a}}{${b}} = \\frac{${b - a}}{${b}}$, ${josa(q, "이/가")} ${t.not} 확률은 $1 - \\frac{${c}}{${d}} = \\frac{${d - c}}{${d}}$${josaOnly(d - c, "이에요/예요")}. 곱하면 $\\frac{${b - a}}{${b}} \\times \\frac{${d - c}}{${d}} = ${eqR((b - a) * (d - c), b * d)}$${end((b - a) * (d - c), b * d)}.`,
        });
      },
    },
    {
      id: "at-least-one",
      title: "'적어도 하나'의 확률",
      level: 2,
      make: (r) => {
        const kind = r.pick(["people", "people", "lottery", "coins"]);
        if (kind === "people") {
          const [a, b] = proper(r, 2, 6);
          const [c, d] = proper(r, 2, 6);
          need(a * d !== c * b);
          const [p, q] = r.sample(NAMES, 2);
          const t = r.pick(TWO);
          const counted = grid(b, d, (i, j) => i < a || j < c);
          const nn = (b - a) * (d - c);
          return numeric({
            prompt: `${t.lead} ${josa(p, "이/가")} ${t.a} 확률은 $\\frac{${a}}{${b}}$, ${josa(q, "이/가")} ${t.a} 확률은 ${pj(c, d)}. 두 사람이 서로 영향을 주지 않을 때, **적어도 한 사람이** ${t.one} 확률을 구해 보세요.${FRACTION}`,
            answer: check(b * d - nn, b * d, counted, b * d, "least-people"),
            hints: ["'적어도 한 사람'의 반대는 '두 사람 모두 실패'예요.", "(적어도 하나가 일어날 확률) $= 1 -$ (하나도 일어나지 않을 확률)"],
            explain: `${josa(p, "이/가")} ${t.not} 확률은 $\\frac{${b - a}}{${b}}$, ${josa(q, "이/가")} ${t.not} 확률은 $\\frac{${d - c}}{${d}}$${josaOnly(d - c, "이에요/예요")}. 두 사람 모두 ${t.not} 확률은 $\\frac{${b - a}}{${b}} \\times \\frac{${d - c}}{${d}} = ${eqR(nn, b * d)}$이니, 적어도 한 사람이 ${t.one} 확률은 $1 - ${frac(nn, b * d)} = ${frac(b * d - nn, b * d)}$${end(b * d - nn, b * d)}.`,
          });
        }
        if (kind === "lottery") {
          const n = r.int(3, 8);
          const w = r.int(1, Math.min(3, n - 2));
          need(gcd(w, n) === 1);
          const counted = grid(n, n, (i, j) => i < w || j < w);
          const nn = (n - w) * (n - w);
          return numeric({
            prompt: `똑같은 크기의 ${n}칸 중 ${w}칸이 당첨인 뽑기 판이 있어요. 이 뽑기를 두 번 할 때, **적어도 한 번 당첨**될 확률을 구해 보세요.${FRACTION}`,
            answer: check(n * n - nn, n * n, counted, n * n, "least-lottery"),
            hints: ["'적어도 한 번 당첨'의 반대는 '두 번 모두 꽝'이에요.", `한 번 할 때 꽝이 나올 확률은 $\\frac{${n - w}}{${n}}$${josaOnly(n - w, "이에요/예요")}.`],
            explain: `한 번 할 때 꽝일 확률은 $1 - \\frac{${w}}{${n}} = \\frac{${n - w}}{${n}}$${josaOnly(n - w, "이에요/예요")}. 두 번 모두 꽝일 확률은 $\\frac{${n - w}}{${n}} \\times \\frac{${n - w}}{${n}} = \\frac{${nn}}{${n * n}}$이니, 적어도 한 번 당첨될 확률은 $1 - \\frac{${nn}}{${n * n}} = ${eqR(n * n - nn, n * n)}$${end(n * n - nn, n * n)}. ($\\frac{${w}}{${n}} + \\frac{${w}}{${n}}$로 더하면 두 번 다 당첨되는 경우를 두 번 세게 돼요.)`,
          });
        }
        const m = r.int(2, 5);
        const face = r.pick(["앞면", "뒷면"]);
        const total = 2 ** m;
        const counted = range(0, total - 1).filter((x) => x !== 0).length; // 2진수로 본 경우 가운데 '그 면이 하나도 없음'(0)만 뺀다
        return numeric({
          prompt: `서로 다른 동전 ${m}개를 동시에 던질 때, **적어도 한 개는 ${face}**이 나올 확률을 구해 보세요.${FRACTION}`,
          answer: check(total - 1, total, counted, total, "least-coins"),
          hints: [`'적어도 한 개는 ${face}'의 반대는 '모두 ${face === "앞면" ? "뒷면" : "앞면"}'이에요.`, "동전 하나하나는 서로 영향을 주지 않으니, 확률을 곱해요."],
          explain: `모두 ${face === "앞면" ? "뒷면" : "앞면"}이 나올 확률은 $${Array(m).fill("\\frac{1}{2}").join(" \\times ")} = \\frac{1}{${total}}$이에요. 적어도 한 개는 ${face}이 나올 확률은 $1 - \\frac{1}{${total}} = \\frac{${total - 1}}{${total}}$${end(total - 1, total)}.`,
        });
      },
    },
    {
      id: "with-replacement",
      title: "꺼낸 공을 다시 넣을 때",
      level: 2,
      make: (r) => {
        const a = r.int(2, 6);
        const b = r.int(2, 6);
        need(a !== b);
        const n = a + b;
        const [c1, c2] = r.sample(COLORS, 2);
        const kind = r.pick(["both", "then", "then2"]);
        const balls = [...Array(a).fill(1), ...Array(b).fill(2)] as number[];
        const all = balls.flatMap((x) => balls.map((y) => [x, y]));
        const [w1, w2] = kind === "both" ? [1, 1] : kind === "then" ? [1, 2] : [2, 1];
        const counted = all.filter(([x, y]) => x === w1 && y === w2).length;
        const cnt = (w: number) => (w === 1 ? a : b);
        const col = (w: number) => (w === 1 ? c1 : c2);
        return numeric({
          prompt: `${c1} 공 ${a}개와 ${c2} 공 ${b}개가 든 주머니에서 공을 한 개씩 두 번 꺼내요. 꺼낸 공을 **다시 넣을 때**, ${kind === "both" ? `두 번 모두 ${c1} 공` : `첫 번째에는 ${col(w1)} 공, 두 번째에는 ${col(w2)} 공`}이 나올 확률을 구해 보세요.${FRACTION}`,
          answer: check(cnt(w1) * cnt(w2), n * n, counted, all.length, "with-replacement"),
          hints: ["꺼낸 공을 다시 넣으면 두 번째도 처음과 똑같은 조건이에요.", "첫 번째 확률과 두 번째 확률을 각각 구해 곱해요."],
          explain: `첫 번째에 ${col(w1)} 공이 나올 확률은 $\\frac{${cnt(w1)}}{${n}}$이에요. 공을 다시 넣으니 두 번째에 ${col(w2)} 공이 나올 확률도 $\\frac{${cnt(w2)}}{${n}}$${josaOnly(cnt(w2), "이에요/예요")}. $\\frac{${cnt(w1)}}{${n}} \\times \\frac{${cnt(w2)}}{${n}} = ${eqR(cnt(w1) * cnt(w2), n * n)}$${end(cnt(w1) * cnt(w2), n * n)}.`,
        });
      },
    },
    {
      id: "without-replacement",
      title: "꺼낸 공을 다시 넣지 않을 때",
      level: 2,
      make: (r) => {
        const a = r.int(2, 6);
        const b = r.int(2, 6);
        need(a !== b);
        const n = a + b;
        const [c1, c2] = r.sample(COLORS, 2);
        const kind = r.pick(["both", "both2", "then", "then2"]);
        const idx = range(0, n - 1);
        const color = (i: number) => (i < a ? 1 : 2);
        const all = idx.flatMap((i) => idx.filter((j) => j !== i).map((j) => [color(i), color(j)]));
        const [w1, w2] = kind === "both" ? [1, 1] : kind === "both2" ? [2, 2] : kind === "then" ? [1, 2] : [2, 1];
        const counted = all.filter(([x, y]) => x === w1 && y === w2).length;
        const cnt = (w: number) => (w === 1 ? a : b);
        const col = (w: number) => (w === 1 ? c1 : c2);
        const second = w1 === w2 ? cnt(w2) - 1 : cnt(w2);
        return numeric({
          prompt: `${c1} 공 ${a}개와 ${c2} 공 ${b}개가 든 주머니에서 공을 한 개씩 두 번 꺼내요. 꺼낸 공을 **다시 넣지 않을 때**, ${w1 === w2 ? `두 번 모두 ${col(w1)} 공` : `첫 번째에는 ${col(w1)} 공, 두 번째에는 ${col(w2)} 공`}이 나올 확률을 구해 보세요.${FRACTION}`,
          answer: check(cnt(w1) * second, n * (n - 1), counted, all.length, "without-replacement"),
          hints: ["꺼낸 공을 넣지 않으면 두 번째에는 공이 한 개 줄어 있어요.", `첫 번째에 ${col(w1)} 공을 꺼낸 뒤 주머니에 남은 공과 그중 ${col(w2)} 공의 수를 세어요.`],
          explain: `첫 번째에 ${col(w1)} 공이 나올 확률은 $\\frac{${cnt(w1)}}{${n}}$이에요. 그 공을 넣지 않으면 남은 ${n - 1}개 중 ${col(w2)} 공은 ${second}개라 두 번째 확률은 $\\frac{${second}}{${n - 1}}$${josaOnly(second, "이에요/예요")}. $\\frac{${cnt(w1)}}{${n}} \\times \\frac{${second}}{${n - 1}} = ${eqR(cnt(w1) * second, n * (n - 1))}$${end(cnt(w1) * second, n * (n - 1))}.`,
        });
      },
    },
    {
      id: "overlap-or",
      title: "겹치는 경우가 있는 '또는'",
      level: 2,
      make: (r) => {
        const kind = r.pick(["die", "cards", "two-dice"]);
        if (kind === "die") {
          const [e, f] = r.sample(DIE_EVENTS, 2);
          const both = e.set.filter((x) => f.set.includes(x));
          const union = range(1, 6).filter((x) => e.set.includes(x) || f.set.includes(x));
          need(both.length >= 1 && union.length <= 5 && both.length < e.set.length && both.length < f.set.length);
          return numeric({
            prompt: `주사위 한 개를 던질 때, **${e.text} 또는 ${f.text}**이 나올 확률을 구해 보세요.${FRACTION}`,
            answer: check(e.set.length + f.set.length - both.length, 6, union.length, 6, "overlap-die"),
            hints: ["두 사건이 한꺼번에 일어날 수 있는지 먼저 확인해요.", "겹치는 눈은 한 번만 세어야 해요. 해당하는 눈을 직접 모두 적어 봐요."],
            explain: `${e.text}은 ${e.set.join(", ")}, ${f.text}은 ${f.set.join(", ")}예요. ${both.join(", ")}${josaOnly(both[both.length - 1], "이/가")} 양쪽에 다 들어 있으니 그냥 더하면 안 돼요. 둘 중 하나라도 해당하는 눈은 ${union.join(", ")}의 ${union.length}가지이므로 확률은 $${eqR(union.length, 6)}$${end(union.length, 6)}.`,
          });
        }
        if (kind === "cards") {
          const N = r.int(10, 30);
          const [a, b] = r.pick([[2, 3], [2, 5], [3, 4], [3, 5], [4, 6], [2, 7], [4, 5], [3, 7], [6, 8]]);
          const A = range(1, N).filter((x) => x % a === 0);
          const B = range(1, N).filter((x) => x % b === 0);
          const both = A.filter((x) => B.includes(x));
          need(both.length >= 1);
          const union = range(1, N).filter((x) => x % a === 0 || x % b === 0).length;
          return numeric({
            prompt: `1부터 ${N}까지의 자연수가 하나씩 적힌 카드 ${N}장 중에서 한 장을 뽑을 때, **${a}의 배수 또는 ${b}의 배수**가 나올 확률을 구해 보세요.${FRACTION}`,
            answer: check(A.length + B.length - both.length, N, union, N, "overlap-cards"),
            hints: [`${a}의 배수이면서 ${b}의 배수인 수가 있는지 확인해요.`, "양쪽에 다 들어 있는 수는 한 번만 세어야 해요."],
            explain: `${a}의 배수는 ${A.length}가지, ${b}의 배수는 ${B.length}가지인데, ${both.join(", ")}${josaOnly(both[both.length - 1], "은/는")} 양쪽에 다 들어 있어요. 해당하는 카드는 $${A.length} + ${B.length} - ${both.length} = ${union}$(장)이므로 확률은 $${eqR(union, N)}$${end(union, N)}.`,
          });
        }
        const [e, f] = r.sample(DIE_EVENTS, 2);
        const [x, y] = [e.set.length, f.set.length];
        const union = range(1, 6).flatMap((p) => range(1, 6).filter((q) => e.set.includes(p) || f.set.includes(q))).length;
        const neither = (6 - x) * (6 - y);
        return numeric({
          prompt: `서로 다른 주사위 A, B를 동시에 던질 때, **A에서 ${e.text}이 나오거나 B에서 ${f.text}이 나올** 확률을 구해 보세요. (둘 다 일어나도 돼요.)${FRACTION}`,
          answer: check(36 - neither, 36, union, 36, "overlap-two-dice"),
          hints: ["두 사건은 한꺼번에 일어날 수 있어요. 두 확률을 그냥 더하면 겹치는 경우를 두 번 세게 돼요.", "반대로 '둘 다 일어나지 않는 경우'를 세어 전체에서 빼면 쉬워요."],
          explain: `A에서 ${e.text}이 나오지 않는 경우는 ${6 - x}가지, B에서 ${f.text}이 나오지 않는 경우는 ${6 - y}가지이므로 둘 다 일어나지 않는 경우는 $${6 - x} \\times ${6 - y} = ${neither}$가지예요. 구하는 확률은 $1 - \\frac{${neither}}{36} = ${eqR(36 - neither, 36)}$${end(36 - neither, 36)}. ($\\frac{${x}}{6} + \\frac{${y}}{6}$로 더하면 둘 다 일어나는 ${x * y}가지를 두 번 세게 돼요.)`,
        });
      },
    },
    {
      id: "same-color",
      title: "같은 색, 다른 색",
      level: 3,
      make: (r) => {
        const a = r.int(2, 6);
        const b = r.int(2, 6);
        need(a !== b);
        const n = a + b;
        const [c1, c2] = r.sample(COLORS, 2);
        const askSame = r.bool();
        const idx = range(0, n - 1);
        const color = (i: number) => (i < a ? 1 : 2);
        const all = idx.flatMap((i) => idx.filter((j) => j !== i).map((j) => [color(i), color(j)]));
        const counted = all.filter(([x, y]) => (x === y) === askSame).length;
        const den = n * (n - 1);
        const num1 = askSame ? a * (a - 1) : a * b;
        const num2 = askSame ? b * (b - 1) : b * a;
        return numeric({
          prompt: `${c1} 공 ${a}개와 ${c2} 공 ${b}개가 든 주머니에서 공을 한 개씩 두 번 꺼내요. 꺼낸 공을 **다시 넣지 않을 때**, 두 공의 색이 **서로 ${askSame ? "같을" : "다를"}** 확률을 구해 보세요.${FRACTION}`,
          answer: check(num1 + num2, den, counted, all.length, "same-color"),
          hints: [askSame ? `'둘 다 ${c1} 공'과 '둘 다 ${c2} 공'의 두 경우로 나눠요.` : `'${c1} 공 다음 ${c2} 공'과 '${c2} 공 다음 ${c1} 공'의 두 경우로 나눠요.`, "두 경우는 동시에 일어나지 않으니 각각 구해서 더해요."],
          explain: askSame
            ? `둘 다 ${c1} 공일 확률은 $\\frac{${a}}{${n}} \\times \\frac{${a - 1}}{${n - 1}} = \\frac{${num1}}{${den}}$, 둘 다 ${c2} 공일 확률은 $\\frac{${b}}{${n}} \\times \\frac{${b - 1}}{${n - 1}} = \\frac{${num2}}{${den}}$${josaOnly(num2, "이에요/예요")}. 두 사건은 동시에 일어나지 않으니 더해서 $${eqR(num1 + num2, den)}$${end(num1 + num2, den)}.`
            : `${c1} 공 다음에 ${c2} 공이 나올 확률은 $\\frac{${a}}{${n}} \\times \\frac{${b}}{${n - 1}} = \\frac{${num1}}{${den}}$, ${c2} 공 다음에 ${c1} 공이 나올 확률은 $\\frac{${b}}{${n}} \\times \\frac{${a}}{${n - 1}} = \\frac{${num2}}{${den}}$${josaOnly(num2, "이에요/예요")}. 두 사건은 동시에 일어나지 않으니 더해서 $${eqR(num1 + num2, den)}$${end(num1 + num2, den)}.`,
        });
      },
    },
    {
      id: "lottery",
      title: "차례로 뽑는 제비",
      level: 3,
      make: (r) => {
        const n = r.int(4, 10);
        const w = r.int(1, 3);
        need(n - w >= 2);
        const [p, q] = ["하린", "준우"];
        const kind = r.pick(["second", "only-second", "at-least"]);
        const idx = range(0, n - 1);
        const win = (i: number) => i < w;
        const all = idx.flatMap((i) => idx.filter((j) => j !== i).map((j) => [win(i), win(j)]));
        const den = n * (n - 1);
        const intro = `제비 ${n}개 중 당첨 제비가 ${w}개 들어 있는 상자에서 ${p}, ${q}의 순서로 제비를 한 개씩 뽑아요. 뽑은 제비는 다시 넣지 않아요.`;
        const lose = n - w;
        if (kind === "second") {
          const counted = all.filter(([, y]) => y).length;
          const n1 = w * (w - 1);
          const n2 = lose * w;
          return numeric({
            prompt: `${intro} **나중에 뽑는 ${josa(q, "이/가")} 당첨될** 확률을 구해 보세요.${FRACTION}`,
            answer: check(n1 + n2, den, counted, all.length, "lottery-second"),
            hints: [`${josa(p, "이/가")} 당첨되는 경우와 당첨되지 않는 경우로 나눠요.`, "두 경우는 동시에 일어나지 않으니 각각 구해서 더해요."],
            explain:
              (w === 1
                ? `${josa(p, "이/가")} 당첨되면 남은 당첨 제비가 없어 ${josa(q, "은/는")} 당첨될 수 없어요. `
                : `${josa(p, "이/가")} 당첨되고 ${q}도 당첨될 확률은 $\\frac{${w}}{${n}} \\times \\frac{${w - 1}}{${n - 1}} = \\frac{${n1}}{${den}}$${josaOnly(n1, "이에요/예요")}. `) +
              `${josa(p, "이/가")} 당첨되지 않고 ${josa(q, "이/가")} 당첨될 확률은 $\\frac{${lose}}{${n}} \\times \\frac{${w}}{${n - 1}} = \\frac{${n2}}{${den}}$${josaOnly(n2, "이에요/예요")}. ` +
              (w === 1 ? `그래서 확률은 $${eqR(n2, den)}$${end(n2, den)}.` : `더하면 $${eqR(n1 + n2, den)}$${end(n1 + n2, den)}.`) +
              ` 먼저 뽑는 사람이 당첨될 확률 ${pj(w, n, "과/와")} 같아요.`,
          });
        }
        if (kind === "only-second") {
          const counted = all.filter(([x, y]) => !x && y).length;
          return numeric({
            prompt: `${intro} **${josa(p, "은/는")} 당첨되지 않고 ${q}만 당첨될** 확률을 구해 보세요.${FRACTION}`,
            answer: check(lose * w, den, counted, all.length, "lottery-only"),
            hints: [`${josa(p, "이/가")} 당첨되지 않을 확률부터 구해요.`, `${josa(p, "이/가")} 꽝을 뽑고 나면 남은 제비는 ${n - 1}개이고 당첨 제비는 그대로 ${w}개예요.`],
            explain: `${josa(p, "이/가")} 당첨되지 않을 확률은 $\\frac{${lose}}{${n}}$이에요. 그 뒤 남은 ${n - 1}개 중 당첨 제비는 ${w}개라 ${josa(q, "이/가")} 당첨될 확률은 $\\frac{${w}}{${n - 1}}$${josaOnly(w, "이에요/예요")}. $\\frac{${lose}}{${n}} \\times \\frac{${w}}{${n - 1}} = ${eqR(lose * w, den)}$${end(lose * w, den)}.`,
          });
        }
        const counted = all.filter(([x, y]) => x || y).length;
        const nn = lose * (lose - 1);
        return numeric({
          prompt: `${intro} 두 사람 중 **적어도 한 명이 당첨될** 확률을 구해 보세요.${FRACTION}`,
          answer: check(den - nn, den, counted, all.length, "lottery-least"),
          hints: ["'적어도 한 명이 당첨'의 반대는 '두 사람 모두 꽝'이에요.", `${josa(p, "이/가")} 꽝을 뽑고 나면 남은 ${n - 1}개 중 꽝은 ${lose - 1}개예요.`],
          explain: `두 사람 모두 당첨되지 않을 확률은 $\\frac{${lose}}{${n}} \\times \\frac{${lose - 1}}{${n - 1}} = ${eqR(nn, den)}$${end(nn, den)}. 적어도 한 명이 당첨될 확률은 $1 - ${frac(nn, den)} = ${frac(den - nn, den)}$${end(den - nn, den)}.`,
        });
      },
    },
  ],
};
export default set;
