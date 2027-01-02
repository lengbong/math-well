import type { PracticeSet } from "@/content/types";
import { divisors, factorTex, factorize, josa, josaOnly, lcm, need, numeric, range } from "@/lib/practice";

const mul = (xs: number[]) => xs.join(" \\times ");
const prod = (xs: number[]) => xs.reduce((a, b) => a * b, 1);

/** 한 가지만 고르기(합의 법칙) */
const ONE_OF = [
  { where: "책꽂이에", a: "동화책", b: "만화책", unit: "권", ask: "이 중에서 한 권만 고르는" },
  { where: "매점에", a: "빵", b: "음료", unit: "종류", ask: "빵이나 음료 중 한 가지만 사는" },
  { where: "분식집 차림표에", a: "김밥", b: "라면", unit: "종류", ask: "김밥이나 라면 중 하나만 고르는" },
  { where: "동아리 안내판에", a: "운동 동아리", b: "음악 동아리", unit: "개", ask: "이 중에서 동아리 하나만 골라 가입하는" },
  { where: "필통에", a: "연필", b: "볼펜", unit: "자루", ask: "이 중에서 한 자루만 꺼내는" },
  { where: "꽃집에", a: "장미", b: "튤립", unit: "송이", ask: "이 중에서 한 송이만 고르는" },
];
/** 하나씩 골라 짝짓기(곱의 법칙) */
const PAIRS = [
  { a: "모자", ua: "개", b: "운동화", ub: "켤레", ask: "모자 하나 그리고 운동화 한 켤레를 고르는" },
  { a: "필통", ua: "종류", b: "연필", ub: "종류", ask: "필통 하나 그리고 연필 하나를 고르는" },
  { a: "김밥", ua: "종류", b: "라면", ub: "종류", ask: "김밥 하나 그리고 라면 하나를 함께 시키는" },
  { a: "티셔츠", ua: "벌", b: "바지", ub: "벌", ask: "티셔츠 한 벌 그리고 바지 한 벌을 골라 입는" },
  { a: "아이스크림", ua: "가지 맛", b: "토핑", ub: "가지", ask: "아이스크림 한 가지 맛 그리고 토핑 한 가지를 고르는" },
  { a: "공책", ua: "종류", b: "볼펜", ub: "종류", ask: "공책 하나 그리고 볼펜 하나를 사는" },
];
const TRIPLES = [
  { a: "빵", b: "속 재료", c: "소스", ask: "빵, 속 재료, 소스를 하나씩 골라 샌드위치를 만드는" },
  { a: "상의", b: "하의", c: "신발", ask: "상의, 하의, 신발을 하나씩 골라 차려입는" },
  { a: "밥", b: "국", c: "반찬", ask: "밥, 국, 반찬을 하나씩 골라 식판에 담는" },
  { a: "표지", b: "속지", c: "끈", ask: "표지, 속지, 끈을 하나씩 골라 공책을 만드는" },
];
const ROUTES = [
  ["집", "서점", "공원"],
  ["집", "학교", "도서관"],
  ["학교", "문구점", "체육관"],
  ["역", "시장", "박물관"],
];
const MONEY = [
  { name: "10원짜리 동전", unit: "개" },
  { name: "50원짜리 동전", unit: "개" },
  { name: "100원짜리 동전", unit: "개" },
  { name: "500원짜리 동전", unit: "개" },
  { name: "1000원짜리 지폐", unit: "장" },
];
/** 약수의 개수 문제에 쓸 수: 소인수가 2~3개이고 지수가 2 이상인 것이 있다 */
const DIVISOR_NS = range(12, 720).filter((n) => {
  const f = factorize(n);
  return f.length >= 2 && f.length <= 3 && f.every(([p]) => p <= 7) && f.some(([, e]) => e >= 2) && divisors(n).length >= 6;
});

type DiceKind = { text: string; ok: (a: number, b: number) => boolean; bySum: boolean };
function diceKind(pick: number, v: number, w: number): DiceKind {
  if (pick === 0) return { text: `합이 ${v}의 배수`, ok: (a, b) => (a + b) % v === 0, bySum: true };
  if (pick === 1) return { text: `합이 ${v} 또는 ${w}`, ok: (a, b) => a + b === v || a + b === w, bySum: true };
  if (pick === 2) return { text: `합이 ${v} 이하`, ok: (a, b) => a + b <= v, bySum: true };
  if (pick === 3) return { text: `합이 ${v} 이상`, ok: (a, b) => a + b >= v, bySum: true };
  return { text: `차가 ${v}`, ok: (a, b) => Math.abs(a - b) === v, bySum: false };
}

const set: PracticeSet = {
  conceptId: "h1-sum-product-rule",
  templates: [
    {
      id: "one-of",
      title: "한 가지만 고르기",
      level: 1,
      make: (r) => {
        const t = r.pick(ONE_OF);
        const m = r.int(2, 9);
        const n = r.int(2, 9);
        need(m !== n);
        return numeric({
          prompt: `${t.where} ${t.a} ${m}${t.unit}, ${t.b} ${n}${t.unit}${josaOnly(t.unit, "이/가")} 있어요. ${t.ask} 방법은 몇 가지일까요?`,
          answer: m + n,
          unit: "가지",
          hints: [`${t.a}에서 고르는 일과 ${t.b}에서 고르는 일은 동시에 일어나지 않아요.`, "'또는'이면 두 무리를 한 줄로 이어 붙여 세요."],
          explain: `${t.a}에서 고르는 ${m}가지와 ${t.b}에서 고르는 ${n}가지는 동시에 일어나지 않아요. 합의 법칙으로 $${m} + ${n} = ${m + n}$(가지)예요.`,
        });
      },
    },
    {
      id: "one-each",
      title: "하나씩 골라 짝짓기",
      level: 1,
      make: (r) => {
        const t = r.pick(PAIRS);
        const m = r.int(2, 8);
        const n = r.int(2, 8);
        need(m !== n);
        return numeric({
          prompt: `${t.a} ${m}${t.ua}, ${t.b} ${n}${t.ub}${josaOnly(t.ub, "이/가")} 있어요. ${t.ask} 방법은 몇 가지일까요?`,
          answer: m * n,
          unit: "가지",
          hints: [`${t.a}${josaOnly(t.a, "을/를")} 무엇으로 골랐든, 그 각각에 대하여 ${t.b}${josaOnly(t.b, "을/를")} 고르는 방법의 수는 같아요.`, "'그리고'이면 표로 펼쳐 세요. (줄 수) × (한 줄의 칸 수)예요."],
          explain: `${t.a}${josaOnly(t.a, "을/를")} 고르는 ${m}가지 각각에 대하여 ${t.b}${josaOnly(t.b, "을/를")} 고르는 방법이 ${n}가지씩 있어요. 곱의 법칙으로 $${m} \\times ${n} = ${m * n}$(가지)예요.`,
        });
      },
    },
    {
      id: "three-stage",
      title: "세 단계로 고르기",
      level: 1,
      make: (r) => {
        if (r.bool(0.3)) {
          const c = r.int(2, 4);
          const d = r.int(1, 2);
          const ans = 2 ** c * 6 ** d;
          const parts = [...Array(c).fill(2), ...Array(d).fill(6)];
          return numeric({
            prompt: `서로 다른 동전 ${c}개와 서로 다른 주사위 ${d}개를 함께 던질 때 일어나는 모든 경우의 수를 구하세요.`,
            answer: ans,
            unit: "가지",
            hints: ["동전 하나는 앞·뒤 2가지, 주사위 하나는 6가지가 나와요.", "하나하나의 결과가 함께 정해지니 곱의 법칙이에요."],
            explain: `동전은 하나에 2가지, 주사위는 하나에 6가지예요. 곱의 법칙으로 $${mul(parts)} = ${ans}$(가지)예요.`,
          });
        }
        const t = r.pick(TRIPLES);
        const xs = [r.int(2, 5), r.int(2, 5), r.int(2, 4)];
        need(new Set(xs).size >= 2);
        return numeric({
          prompt: `${t.a} ${xs[0]}가지, ${t.b} ${xs[1]}가지, ${t.c} ${xs[2]}가지가 있어요. ${t.ask} 방법은 몇 가지일까요?`,
          answer: prod(xs),
          unit: "가지",
          hints: ["곱의 법칙은 셋 이상에서도 그대로예요.", "수형도를 그리면 가지가 단계마다 똑같이 갈라져요."],
          explain: `단계마다 가짓수가 ${xs[0]}, ${xs[1]}, ${xs[2]}이고, 앞에서 무엇을 골랐든 다음 단계의 가짓수는 같아요. 곱의 법칙으로 $${mul(xs)} = ${prod(xs)}$(가지)예요.`,
        });
      },
    },
    {
      id: "overlap-multiples",
      title: "겹치는 경우 빼기",
      level: 2,
      make: (r) => {
        const N = r.pick([20, 30, 40, 50, 60, 100]);
        const [a, b] = r.pick([[2, 3], [2, 5], [3, 4], [3, 5], [4, 6], [2, 7], [3, 7], [4, 5], [6, 8], [4, 10]]);
        const l = lcm(a, b);
        const [na, nb, nl] = [Math.floor(N / a), Math.floor(N / b), Math.floor(N / l)];
        const ans = range(1, N).filter((x) => x % a === 0 || x % b === 0).length;
        need(nl >= 1);
        if (ans !== na + nb - nl) throw new Error("겹침 계산이 다름");
        return numeric({
          prompt: `1부터 ${N}까지의 자연수가 하나씩 적힌 카드 ${N}장 중에서 한 장을 뽑을 때, ${a}의 배수 또는 ${b}의 배수가 나오는 경우의 수를 구하세요.`,
          answer: ans,
          unit: "가지",
          hints: [`${a}의 배수와 ${b}의 배수를 따로 세어 그냥 더하면, 양쪽에 다 들어 있는 수를 두 번 세요.`, `두 번 센 수는 ${josa(a, "과/와")} ${b}의 공배수, 곧 ${l}의 배수예요.`],
          explain: `${a}의 배수는 ${na}개, ${b}의 배수는 ${nb}개예요. 양쪽에 다 들어 있는 ${l}의 배수 ${nl}개를 두 번 세었으니 한 번 빼서 $${na} + ${nb} - ${nl} = ${ans}$(가지)예요.`,
        });
      },
    },
    {
      id: "divisor-count",
      title: "약수의 개수",
      level: 2,
      make: (r) => {
        const n = r.pick(DIVISOR_NS);
        const f = factorize(n);
        const ans = divisors(n).length;
        const es = f.map(([, e]) => e + 1);
        if (prod(es) !== ans) throw new Error("약수의 개수가 다름");
        return numeric({
          prompt: `${n}의 양의 약수는 모두 몇 개일까요?`,
          answer: ans,
          unit: "개",
          hints: [`먼저 소인수분해해요: $${n} = ${factorTex(n)}$`, "소인수마다 '몇 번 곱할지'를 하나씩 골라요. 0번 곱하는 것도 한 가지예요."],
          explain: `소인수분해하면 $${n} = ${factorTex(n)}$ 꼴이에요. 약수는 ${f.map(([p, e]) => `${p}${josaOnly(p, "을/를")} 0번~${e}번 곱하는 ${e + 1}가지`).join(", ")} 중 하나씩 골라 곱한 수예요. 곱의 법칙으로 $${mul(es)} = ${ans}$(개)예요.`,
        });
      },
    },
    {
      id: "routes",
      title: "거쳐 가는 길과 바로 가는 길",
      level: 2,
      make: (r) => {
        const [A, B, C] = r.pick(ROUTES);
        const a = r.int(2, 5);
        const b = r.int(2, 5);
        const c = r.int(1, 4);
        need(a !== b);
        return numeric({
          prompt: `${A}에서 ${B}까지 가는 길이 ${a}가지, ${B}에서 ${C}까지 가는 길이 ${b}가지 있어요. 또 ${A}에서 ${B}${josaOnly(B, "을/를")} 거치지 않고 ${C}${josaOnly(C, "으로/로")} 바로 가는 길이 ${c}가지 있어요. ${A}에서 ${C}까지 가는 방법은 모두 몇 가지일까요? (같은 곳을 두 번 지나지 않아요.)`,
          answer: a * b + c,
          unit: "가지",
          hints: [`${B}${josaOnly(B, "을/를")} 거쳐 가는 경우와 바로 가는 경우로 나눠요. 두 경우는 동시에 일어나지 않아요.`, `${B}${josaOnly(B, "을/를")} 거쳐 갈 때는 앞길 그리고 뒷길을 골라야 하니 곱해요.`],
          explain: `${B}${josaOnly(B, "을/를")} 거쳐 가는 방법은 $${a} \\times ${b} = ${a * b}$(가지), 바로 가는 방법은 ${c}가지예요. 두 경우는 동시에 일어나지 않으니 더해서 $${a * b} + ${c} = ${a * b + c}$(가지)예요.`,
        });
      },
    },
    {
      id: "expansion-terms",
      title: "전개식의 항의 개수",
      level: 2,
      make: (r) => {
        const letters = [["a", "b", "c", "d"], ["x", "y", "z", "w"], ["p", "q", "r", "s"]];
        const k = r.pick([2, 2, 3]);
        const sizes = Array.from({ length: k }, () => r.int(2, k === 2 ? 4 : 3));
        need(new Set(sizes).size >= 2);
        const expr = sizes.map((n, i) => `(${letters[i].slice(0, n).join(" + ")})`).join("");
        return numeric({
          prompt: `다항식 $${expr}$의 전개식에서 항은 모두 몇 개일까요?`,
          answer: prod(sizes),
          unit: "개",
          hints: ["전개식의 항 하나는 괄호마다 문자를 하나씩 골라 곱한 것이에요.", "괄호마다 고를 수 있는 문자의 수를 곱해요. 문자가 모두 달라 묶이는 항이 없어요."],
          explain: `괄호마다 문자를 하나씩 골라 곱하면 항 하나가 돼요. 괄호 안의 문자가 ${sizes.join("개, ")}개이고 같은 문자가 없어 묶이는 항이 없으니, 곱의 법칙으로 $${mul(sizes)} = ${prod(sizes)}$(개)예요.`,
        });
      },
    },
    {
      id: "two-dice",
      title: "주사위 두 개",
      level: 3,
      make: (r) => {
        const pick = r.int(0, 4);
        const v = pick === 0 ? r.int(3, 6) : pick === 1 ? r.int(3, 9) : pick === 2 ? r.int(4, 6) : pick === 3 ? r.int(8, 10) : r.int(1, 4);
        const w = v + r.int(2, 3);
        need(pick !== 1 || w <= 11);
        const kind = diceKind(pick, v, w);
        const eyes = range(1, 6);
        const pairs = eyes.flatMap((a) => eyes.map((b) => [a, b] as const)).filter(([a, b]) => kind.ok(a, b));
        const ans = pairs.length;
        need(ans >= 3);
        const sums = range(2, 12).filter((s) => pairs.some(([a, b]) => a + b === s));
        const counts = sums.map((s) => pairs.filter(([a, b]) => a + b === s).length);
        const explain = kind.bySum
          ? `두 눈의 수의 합으로 경우를 나눠요. ${sums.map((s, i) => `합이 ${s}인 경우가 ${counts[i]}가지`).join(", ")}예요. 이 경우들은 동시에 일어나지 않으니 ${counts.length === 1 ? `모두 ${ans}가지예요.` : `더해서 $${counts.join(" + ")} = ${ans}$(가지)예요.`}`
          : `두 눈의 수를 (작은 수, 큰 수)로 쓰면 ${range(1, 6 - v).map((a) => `(${a}, ${a + v})`).join(", ")}의 ${6 - v}쌍이에요. 두 주사위가 서로 다르니 어느 주사위가 큰 수인지에 따라 2가지씩이라 $${6 - v} \\times 2 = ${ans}$(가지)예요.`;
        return numeric({
          prompt: `서로 다른 주사위 두 개를 던질 때, 두 눈의 수의 ${kind.text}${josaOnly(kind.text, "이/가")} 되는 경우의 수를 구하세요.`,
          answer: ans,
          unit: "가지",
          hints: [kind.bySum ? "조건에 맞는 합을 먼저 모두 적고, 합마다 경우를 세요." : "차가 나오는 두 수의 짝을 먼저 적어 보세요.", "서로 다른 주사위라서 (1, 2)와 (2, 1)은 다른 경우예요."],
          explain,
        });
      },
    },
    {
      id: "pay-ways",
      title: "돈을 내는 방법",
      level: 3,
      make: (r) => {
        const idx = r.sample([0, 1, 2, 3, 4], 3).sort((a, b) => a - b);
        const cnt = idx.map(() => r.int(1, 4));
        need(new Set(cnt).size >= 2);
        const ways = cnt.map((c) => c + 1);
        const ans = prod(ways) - 1;
        const have = idx.map((i, k) => `${MONEY[i].name} ${cnt[k]}${MONEY[i].unit}`).join(", ");
        const lastUnit = MONEY[idx[2]].unit;
        return numeric({
          prompt: `${have}${josaOnly(lastUnit, "이/가")} 있어요. 이 돈의 일부 또는 전부를 써서 값을 치르는 방법은 몇 가지일까요? (0원을 내는 것은 빼요. 같은 종류의 돈은 서로 구별하지 않아요.)`,
          answer: ans,
          unit: "가지",
          hints: ["돈의 종류마다 '몇 개를 낼지'를 하나씩 정해요. 하나도 안 내는 것도 한 가지예요.", "세 종류를 모두 0개 내는 경우(0원)는 마지막에 빼요."],
          explain: `${idx.map((i, k) => `${MONEY[i].name}${josaOnly(MONEY[i].name, "은/는")} 0~${cnt[k]}${MONEY[i].unit}의 ${ways[k]}가지`).join(", ")}로 낼 수 있어요. 곱의 법칙으로 $${mul(ways)} = ${prod(ways)}$(가지)이고, 아무것도 내지 않는 1가지를 빼면 $${prod(ways)} - 1 = ${ans}$(가지)예요.`,
        });
      },
    },
  ],
};
export default set;
