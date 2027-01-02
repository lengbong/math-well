import type { PracticeSet } from "@/content/types";
import { choice, divisors, isPrime, josa, josaOnly, need, numeric, pickOne, range } from "@/lib/practice";

const setTex = (xs: number[]) => (xs.length ? `\\{${[...xs].sort((a, b) => a - b).join(", ")}\\}` : "\\varnothing");
const listTex = (xs: number[]) => xs.join(", ");
/** {x | x는 (수)(말)} */
const cond = (n: number, word: string) => `\\{x \\mid x\\text{는 } ${n}\\text{${word}}\\}`;
const subsetOf = (a: number[], b: number[]) => a.every((x) => b.includes(x));
/** 조건을 만족하는 부분집합의 개수를 하나하나 세기 */
function countSubsets(s: number[], ok: (sub: number[]) => boolean): number {
  let c = 0;
  for (let mask = 0; mask < 1 << s.length; mask++) if (ok(s.filter((_, i) => mask & (1 << i)))) c++;
  return c;
}

const IS_SET: { text: string; yes: boolean; why: string }[] = [
  { text: "10보다 작은 홀수의 모임", yes: true, why: "1, 3, 5, 7, 9로 누가 골라도 똑같아요. 기준이 분명하니 집합이에요." },
  { text: "한 자리 자연수 가운데 소수의 모임", yes: true, why: "2, 3, 5, 7로 누가 골라도 똑같아요. 기준이 분명하니 집합이에요." },
  { text: "15의 약수의 모임", yes: true, why: "1, 3, 5, 15로 정해져요. 기준이 분명하니 집합이에요." },
  { text: "100보다 큰 자연수의 모임", yes: true, why: "원소가 끝없이 많지만, 어떤 수가 들어가는지는 분명해요. 무한집합도 집합이에요." },
  { text: "3으로 나누면 나머지가 1인 자연수의 모임", yes: true, why: "1, 4, 7, 10, …처럼 어떤 수가 들어가는지 분명하니 집합이에요." },
  { text: "키가 170 cm 이상인 우리 반 학생의 모임", yes: true, why: "키를 재면 누가 들어가는지 분명히 정해지니 집합이에요." },
  { text: "1보다 작은 자연수의 모임", yes: true, why: "그런 자연수는 없어요. 원소가 하나도 없는 공집합이지만, 기준이 분명하니 집합이에요." },
  { text: "우리 반에서 안경을 쓴 학생의 모임", yes: true, why: "안경을 썼는지는 누가 봐도 똑같이 가릴 수 있으니 집합이에요." },
  { text: "20 이하의 4의 배수의 모임", yes: true, why: "4, 8, 12, 16, 20으로 정해져요. 기준이 분명하니 집합이에요." },
  { text: "큰 수의 모임", yes: false, why: "얼마부터 큰 수인지 사람마다 생각이 달라요. 기준이 분명하지 않아서 집합이 아니에요." },
  { text: "예쁜 꽃의 모임", yes: false, why: "어떤 꽃이 예쁜지는 사람마다 달라요. 기준이 분명하지 않아서 집합이 아니에요." },
  { text: "키가 큰 학생의 모임", yes: false, why: "몇 cm부터 큰 키인지 정해져 있지 않아요. 기준이 분명하지 않아서 집합이 아니에요." },
  { text: "수학을 잘하는 사람의 모임", yes: false, why: "'잘한다'의 기준이 사람마다 달라요. 기준이 분명하지 않아서 집합이 아니에요." },
  { text: "10에 가까운 수의 모임", yes: false, why: "얼마나 가까워야 하는지 정해져 있지 않아요. 기준이 분명하지 않아서 집합이 아니에요." },
  { text: "맛있는 과일의 모임", yes: false, why: "맛있는지는 사람마다 달라요. 기준이 분명하지 않아서 집합이 아니에요." },
  { text: "작은 짝수의 모임", yes: false, why: "얼마까지가 작은 수인지 정해져 있지 않아요. 기준이 분명하지 않아서 집합이 아니에요." },
  { text: "노래를 잘하는 가수의 모임", yes: false, why: "'잘한다'의 기준이 사람마다 달라요. 기준이 분명하지 않아서 집합이 아니에요." },
];
const REL = ["$A \\subset B$이고 $A \\neq B$", "$B \\subset A$이고 $A \\neq B$", "$A = B$", "$A \\not\\subset B$이고 $B \\not\\subset A$"];

const set: PracticeSet = {
  conceptId: "h1-set",
  templates: [
    {
      id: "is-set",
      title: "집합인지 가려내기",
      level: 1,
      make: (r) => {
        const it = r.pick(IS_SET);
        return pickOne({
          prompt: `'${it.text}'은 집합일까요?`,
          choices: ["집합이에요", "집합이 아니에요"],
          correct: it.yes ? "집합이에요" : "집합이 아니에요",
          hints: ["누가 골라도 똑같은 대상이 모이는지 생각해요.", "넣을지 말지 기준이 분명하면 집합이에요."],
          explain: it.why,
        });
      },
    },
    {
      id: "roster",
      title: "원소나열법으로 나타내기",
      level: 1,
      make: (r) => {
        if (r.bool()) {
          const n = r.pick([6, 8, 10, 12, 14, 15, 16, 18, 20, 21, 24, 27, 28, 30, 32]);
          const ds = divisors(n);
          const mid = ds[r.int(1, ds.length - 2)];
          return choice(r, {
            prompt: `$A = ${cond(n, "의 약수")}$를 원소나열법으로 나타낸 것은 어느 것일까요?`,
            correct: `$${setTex(ds)}$`,
            wrong: [`$${setTex(ds.slice(1, -1))}$`, `$\\{${n}, ${2 * n}, ${3 * n}, \\cdots\\}$`, `$${setTex(ds.filter((d) => d !== mid))}$`, `$${setTex([1, n])}$`, `$${setTex(ds.slice(1))}$`],
            hints: [`${josa(n, "을/를")} 나누어떨어지게 하는 자연수를 모두 찾아요.`, `1과 ${n} 자신도 ${n}의 약수예요.`],
            explain: `${n}의 약수는 ${listTex(ds)}${josaOnly(ds[ds.length - 1], "이에요/예요")}. 그래서 $A = ${setTex(ds)}$${josaOnly(ds[ds.length - 1], "이에요/예요")}.`,
          });
        }
        const k = r.int(2, 7);
        const t = r.int(3, 5);
        const top = k * t + r.int(0, k - 1);
        const ms = range(1, t).map((i) => i * k);
        return choice(r, {
          prompt: `$A = \\{x \\mid x\\text{는 } ${top} \\text{ 이하의 } ${k}\\text{의 배수}\\}$를 원소나열법으로 나타낸 것은 어느 것일까요?`,
          correct: `$${setTex(ms)}$`,
          wrong: [`$${setTex([...ms, k * (t + 1)])}$`, `$${setTex(ms.slice(1))}$`, `$\\{${k}, ${2 * k}, ${3 * k}, \\cdots\\}$`, `$${setTex(divisors(k * t))}$`, `$${setTex(ms.slice(0, -1))}$`],
          hints: [`${k}의 배수를 작은 것부터 차례로 써요.`, `${top}보다 큰 수는 넣지 않아요.`],
          explain: `${k}의 배수 가운데 ${top} 이하인 것은 ${listTex(ms)}${josaOnly(ms[ms.length - 1], "이에요/예요")}. 그래서 $A = ${setTex(ms)}$${josaOnly(ms[ms.length - 1], "이에요/예요")}.`,
        });
      },
    },
    {
      id: "count-elements",
      title: "원소의 개수 n(A)",
      level: 1,
      make: (r) => {
        const kind = r.int(0, 2);
        let desc: string, xs: number[], how: string;
        if (kind === 0) {
          const n = r.pick([12, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48, 50, 54, 60]);
          xs = divisors(n);
          desc = cond(n, "의 약수");
          how = `${n}의 약수는 ${listTex(xs)}`;
        } else if (kind === 1) {
          const top = r.int(12, 50);
          xs = range(1, top).filter(isPrime);
          desc = cond(top, " 이하의 소수");
          how = `${top} 이하의 소수는 ${listTex(xs)}`;
        } else {
          const k = r.int(3, 9);
          const top = r.int(30, 99);
          xs = range(1, top).filter((x) => x % k === 0);
          need(xs.length >= 4 && xs.length <= 14);
          desc = `\\{x \\mid x\\text{는 } ${top} \\text{ 이하의 } ${k}\\text{의 배수}\\}`;
          how = `${top} 이하의 ${k}의 배수는 ${listTex(xs)}`;
        }
        return numeric({
          prompt: `$A = ${desc}$일 때 $n(A)$를 구하세요.`,
          answer: xs.length,
          unit: "개",
          hints: ["$n(A)$는 집합 $A$의 원소의 개수예요.", "원소를 빠짐없이 늘어놓고 세요."],
          explain: `${how}${josaOnly(xs[xs.length - 1], "이에요/예요")}. 원소가 ${xs.length}개이니 ${josa(`$n(A) = ${xs.length}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "element-of",
      title: "원소이다, 원소가 아니다",
      level: 1,
      make: (r) => {
        const n = r.pick([8, 10, 12, 14, 15, 16, 18, 20, 21, 24]);
        const A = r.bool() ? divisors(n) : r.sample(range(1, 12), 5).sort((a, b) => a - b);
        const ins = r.shuffle(A);
        const outs = r.shuffle(range(1, Math.max(...A) + 2).filter((x) => !A.includes(x)));
        need(outs.length >= 2);
        const isIn = r.bool();
        const correct = isIn ? `$${ins[0]} \\in A$` : `$${outs[0]} \\notin A$`;
        const wrong = isIn ? [`$${outs[0]} \\in A$`, `$${ins[1]} \\notin A$`, `$${outs[1]} \\in A$`] : [`$${ins[0]} \\notin A$`, `$${outs[1]} \\in A$`, `$${ins[1]} \\notin A$`];
        return choice(r, {
          prompt: `$A = ${setTex(A)}$일 때 옳은 것은 어느 것일까요?`,
          correct,
          wrong,
          hints: ["$a \\in A$는 '$a$가 $A$의 원소이다', $a \\notin A$는 '$a$가 $A$의 원소가 아니다'라는 뜻이에요.", "보기의 수가 집합 안에 있는지 하나씩 확인해요."],
          explain: isIn
            ? `${josa(ins[0], "은/는")} $A$의 원소이니 ${correct}가 옳아요. ${josa(outs[0], "과/와")} ${josa(outs[1], "은/는")} $A$에 없고, ${josa(ins[1], "은/는")} $A$에 있어요.`
            : `${josa(outs[0], "은/는")} $A$에 없으니 ${correct}가 옳아요. ${josa(ins[0], "과/와")} ${josa(ins[1], "은/는")} $A$의 원소이고, ${josa(outs[1], "은/는")} $A$의 원소가 아니에요.`,
        });
      },
    },
    {
      id: "superset-pick",
      title: "부분집합이 되게 하는 집합",
      level: 2,
      make: (r) => {
        const pool = r.shuffle(range(1, 9));
        const A = pool.slice(0, 3).sort((a, b) => a - b);
        const extra = pool.slice(3);
        const good = [...A, extra[0], ...(r.bool() ? [extra[1]] : [])];
        const bad = A.map((miss, i) => [...A.filter((x) => x !== miss), extra[2 + i], extra[(3 + i) % 3 === 0 ? 5 : 1]]);
        need(bad.every((b) => !subsetOf(A, b)) && subsetOf(A, good));
        return choice(r, {
          prompt: `$A = ${setTex(A)}$일 때, $A \\subset B$가 되는 집합 $B$는 어느 것일까요?`,
          correct: `$${setTex(good)}$`,
          wrong: bad.map((b) => `$${setTex([...new Set(b)])}$`),
          hints: ["$A \\subset B$는 $A$의 원소가 모두 $B$의 원소라는 뜻이에요.", "$A$의 원소가 하나라도 빠진 집합은 안 돼요."],
          explain: `$${setTex(good)}$에는 $A$의 원소 ${listTex(A)}${josaOnly(A[2], "이/가")} 모두 들어 있어요. 나머지 보기는 $A$의 원소가 하나씩 빠져 있어서 $A$를 포함하지 못해요.`,
        });
      },
    },
    {
      id: "subset-count",
      title: "부분집합의 개수",
      level: 2,
      make: (r) => {
        const n = r.pick([4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 25, 27, 28, 32]);
        const ds = divisors(n);
        const proper = r.bool();
        const byCond = r.bool();
        const all = 2 ** ds.length;
        need(countSubsets(ds, () => true) === all);
        return numeric({
          prompt: `집합 $${byCond ? cond(n, "의 약수") : setTex(ds)}$의 ${proper ? "진부분집합" : "부분집합"}은 모두 몇 개일까요?`,
          answer: proper ? all - 1 : all,
          unit: "개",
          hints: [byCond ? "먼저 원소가 몇 개인지 세요." : "원소마다 '넣는다/뺀다' 두 가지를 고를 수 있어요.", proper ? "진부분집합은 부분집합 가운데 자기 자신을 뺀 것이에요." : "원소가 $n$개이면 부분집합은 $2^n$개예요."],
          explain: `${byCond ? `${n}의 약수는 ${listTex(ds)}${josaOnly(ds[ds.length - 1], "으로/로")} ` : ""}원소가 ${ds.length}개이니 부분집합은 $2^{${ds.length}} = ${all}$개예요.${proper ? ` 진부분집합은 자기 자신을 뺀 $${all} - 1 = ${all - 1}$개예요.` : " 공집합과 자기 자신도 들어 있어요."}`,
        });
      },
    },
    {
      id: "relation",
      title: "두 집합의 포함 관계",
      level: 2,
      make: (r) => {
        const kind = r.int(0, 2);
        let aTex: string, bTex: string, A: number[], B: number[], why: string;
        if (kind === 0) {
          const [a, b] = r.sample([4, 6, 8, 9, 10, 12, 15, 16, 18, 20, 24, 30], 2);
          [A, B] = [divisors(a), divisors(b)];
          [aTex, bTex] = [cond(a, "의 약수"), cond(b, "의 약수")];
          why = `$A = ${setTex(A)}$, $B = ${setTex(B)}$${josaOnly(b, "이에요/예요")}.`;
        } else if (kind === 1) {
          const [a, b] = r.sample([2, 3, 4, 5, 6, 8, 9, 10, 12], 2);
          const top = a * b * 2;
          [A, B] = [range(1, top).filter((x) => x % a === 0), range(1, top).filter((x) => x % b === 0)];
          [aTex, bTex] = [cond(a, "의 배수"), cond(b, "의 배수")];
          why = `$A = \\{${a}, ${2 * a}, ${3 * a}, \\cdots\\}$, $B = \\{${b}, ${2 * b}, ${3 * b}, \\cdots\\}$처럼 이어져요.`;
        } else {
          const a = r.pick([6, 8, 10, 12, 14, 15, 18, 20]);
          A = divisors(a);
          B = r.bool(0.6) ? [...A] : r.bool() ? A.slice(0, -1) : [...A, a + r.int(1, 3)];
          aTex = cond(a, "의 약수");
          const order = r.shuffle(B);
          need(order.join() !== [...B].sort((x, y) => x - y).join());
          bTex = `\\{${order.join(", ")}\\}`;
          why = `$A = ${setTex(A)}$${josaOnly(a, "이에요/예요")}. 원소를 쓰는 순서는 달라도 괜찮아요.`;
        }
        const ab = subsetOf(A, B);
        const ba = subsetOf(B, A);
        const rel = ab && ba ? 2 : ab ? 0 : ba ? 1 : 3;
        need(rel !== 3 || r.bool(0.6));
        const onlyA = A.find((x) => !B.includes(x));
        const onlyB = B.find((x) => !A.includes(x));
        const tail = [
          `$A$의 원소는 모두 $B$의 원소이고, ${onlyB}${josaOnly(onlyB ?? 0, "은/는")} $B$에만 있어요.`,
          `$B$의 원소는 모두 $A$의 원소이고, ${onlyA}${josaOnly(onlyA ?? 0, "은/는")} $A$에만 있어요.`,
          "두 집합의 원소가 똑같으니 서로 같은 집합이에요.",
          `${onlyA}${josaOnly(onlyA ?? 0, "은/는")} $A$에만, ${onlyB}${josaOnly(onlyB ?? 0, "은/는")} $B$에만 있어서 어느 쪽도 다른 쪽에 포함되지 않아요.`,
        ][rel];
        return pickOne({
          prompt: `$A = ${aTex}$, $B = ${bTex}$일 때, 두 집합의 관계로 옳은 것은 어느 것일까요?`,
          choices: REL,
          correct: REL[rel],
          hints: ["두 집합의 원소를 늘어놓아 보세요.", "한쪽의 원소가 모두 다른 쪽에 들어 있는지 확인해요."],
          explain: `${why} ${tail}`,
        });
      },
    },
    {
      id: "equal-sets",
      title: "서로 같은 집합",
      level: 2,
      make: (r) => {
        const [p, q, t] = r.sample(range(1, 15), 3);
        const k = r.nonzero(-6, 6);
        const a = t - k;
        need(a !== 0 && a !== t && Math.abs(a) <= 15);
        const B = r.shuffle([p, q, t]);
        const inner = `a ${k < 0 ? "-" : "+"} ${Math.abs(k)}`;
        return numeric({
          prompt: `두 집합 $A = \\{${p}, ${q}, ${inner}\\}$, $B = \\{${B.join(", ")}\\}$가 서로 같을 때, $a$의 값을 구하세요.`.replace(/\\\}\$가 서로/, `\\}$${josaOnly(B[2], "이/가")} 서로`),
          answer: a,
          hints: ["두 집합이 서로 같으면 원소가 똑같아요.", `$B$의 원소 가운데 $A$에 아직 보이지 않는 것을 찾아요.`],
          explain: `$A = B$이면 두 집합의 원소가 똑같아요. $B$의 원소 가운데 ${p}, ${josa(q, "을/를")} 뺀 나머지 ${josa(t, "이/가")} $${inner}$와 같아야 하니 $${inner} = ${t}$, ${josa(`$a = ${a}$`, "이에요/예요")}.`.replace(`$${inner}$와 같아야`, `$${inner}$${josaOnly(Math.abs(k), "과/와")} 같아야`),
        });
      },
    },
    {
      id: "constrained-subsets",
      title: "조건이 붙은 부분집합의 개수",
      level: 3,
      make: (r) => {
        const n = r.int(4, 7);
        const S = range(1, n);
        const sh = r.shuffle(S);
        const ni = r.int(1, 2);
        const ne = r.int(0, 2);
        need(ni + ne >= 2 && n - ni - ne >= 2);
        const inc = sh.slice(0, ni).sort((a, b) => a - b);
        const exc = sh.slice(ni, ni + ne).sort((a, b) => a - b);
        const ans = 2 ** (n - ni - ne);
        need(countSubsets(S, (s) => inc.every((x) => s.includes(x)) && exc.every((x) => !s.includes(x))) === ans);
        const incTxt = `${listTex(inc)}${josaOnly(inc[inc.length - 1], "은/는")} 반드시 원소로 갖`;
        const condTxt = exc.length ? `${incTxt}고 ${listTex(exc)}${josaOnly(exc[exc.length - 1], "은/는")} 원소로 갖지 않는` : `${incTxt}는`;
        const rest = S.filter((x) => !inc.includes(x) && !exc.includes(x));
        return numeric({
          prompt: `집합 $${setTex(S)}$의 부분집합 가운데 ${condTxt} 것은 모두 몇 개일까요?`,
          answer: ans,
          unit: "개",
          hints: ["넣을지 뺄지가 이미 정해진 원소는 고를 것이 없어요.", "남은 원소마다 '넣는다/뺀다' 두 가지를 골라요."],
          explain: `${listTex([...inc, ...exc].sort((a, b) => a - b))}${josaOnly([...inc, ...exc].sort((a, b) => a - b).slice(-1)[0], "은/는")} 넣을지 뺄지가 이미 정해졌어요. 남은 ${listTex(rest)}만 넣을지 뺄지 고르면 되니 $2^{${rest.length}} = ${ans}$개예요.`,
        });
      },
    },
    {
      id: "at-least-one",
      title: "적어도 하나를 원소로 갖는 부분집합",
      level: 3,
      make: (r) => {
        const n = r.int(4, 7);
        const s = r.int(1, 5);
        const S = range(s, s + n - 1);
        const prop = r.pick([
          { name: "짝수", ok: (x: number) => x % 2 === 0 },
          { name: "홀수", ok: (x: number) => x % 2 === 1 },
          { name: "3의 배수", ok: (x: number) => x % 3 === 0 },
        ]);
        const hit = S.filter(prop.ok);
        const others = S.filter((x) => !prop.ok(x));
        need(hit.length >= 2 && others.length >= 1);
        const ans = 2 ** n - 2 ** others.length;
        need(countSubsets(S, (sub) => sub.some(prop.ok)) === ans);
        return numeric({
          prompt: `집합 $${setTex(S)}$의 부분집합 가운데 ${prop.name}를 적어도 하나 원소로 갖는 것은 모두 몇 개일까요?`,
          answer: ans,
          unit: "개",
          hints: [`거꾸로, ${prop.name}를 하나도 갖지 않는 부분집합을 먼저 세요.`, "전체 부분집합의 개수에서 그것을 빼요."],
          explain: `부분집합은 모두 $2^{${n}} = ${2 ** n}$개예요. ${prop.name}를 하나도 갖지 않는 부분집합은 $${setTex(others)}$의 부분집합이라 $2^{${others.length}} = ${2 ** others.length}$개예요. 그래서 ${josa(`$${2 ** n} - ${2 ** others.length} = ${ans}$`, "이에요/예요")}.`.replace(/\$이에요\.$|\$예요\.$/, "$(개)예요."),
        });
      },
    },
  ],
};
export default set;
