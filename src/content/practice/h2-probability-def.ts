import type { PracticeSet } from "@/content/types";
import { frac, josa, josaOnly, lcm, need, num, numeric, rawFrac, reduce } from "@/lib/practice";

const E = (n: number, d: number) => josaOnly(reduce(n, d)[0], "이에요/예요");
/** 조합의 수 */
const comb = (n: number, k: number) => {
  let v = 1;
  for (let i = 0; i < k; i++) v = (v * (n - i)) / (i + 1);
  return Math.round(v);
};
const C = (n: number, k: number) => `\\,_{${n}}\\mathrm{C}_{${k}}`;
/** 주사위 두 개의 36칸 */
const GRID: [number, number][] = [];
for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) GRID.push([x, y]);
const cells = (f: (x: number, y: number) => boolean) => GRID.filter(([x, y]) => f(x, y));
const cellList = (cs: [number, number][]) => cs.map(([x, y]) => `(${x}, ${y})`).join(", ");
/** 약분 전 분수에서 기약분수로 가는 꼬리: " = \frac{1}{6}" (이미 기약이면 빈 글자) */
const tail = (n: number, d: number) => (reduce(n, d)[1] === d ? "" : ` = ${frac(n, d)}`);

const set: PracticeSet = {
  conceptId: "h2-probability-def",
  templates: [
    {
      id: "two-dice-count",
      title: "칸을 세어 구하는 확률",
      level: 1,
      make: (r) => {
        const kind = r.pick(["eq", "eq", "le", "ge", "diff"] as const);
        let what: string;
        let cs: [number, number][];
        if (kind === "eq") {
          const s = r.int(3, 11);
          what = `눈의 합이 ${s}일`;
          cs = cells((x, y) => x + y === s);
        } else if (kind === "le") {
          const s = r.int(3, 6);
          what = `눈의 합이 ${s} 이하일`;
          cs = cells((x, y) => x + y <= s);
        } else if (kind === "ge") {
          const s = r.int(8, 11);
          what = `눈의 합이 ${s} 이상일`;
          cs = cells((x, y) => x + y >= s);
        } else {
          const d = r.int(1, 5);
          what = `두 눈의 차가 ${d}일`;
          cs = cells((x, y) => Math.abs(x - y) === d);
        }
        const n = cs.length;
        return numeric({
          prompt: `주사위 두 개를 던질 때 ${what} 확률을 분수로 답하세요.`,
          answer: n / 36,
          hints: ["표본공간은 (첫째 눈, 둘째 눈)의 36칸이에요.", "조건에 맞는 칸을 빠짐없이 세요. (1, 2)와 (2, 1)은 다른 칸이에요."],
          explain: `조건에 맞는 칸은 ${n <= 6 ? `${cellList(cs)}의 ` : ""}${n}칸이에요. 36칸이 모두 같은 정도로 나오니 확률은 $${rawFrac(n, 36)}${tail(n, 36)}$${E(n, 36)}.`,
        });
      },
    },
    {
      id: "complement-simple",
      title: "일어나지 않을 확률",
      level: 1,
      make: (r) => {
        if (r.bool(0.5)) {
          const b = r.int(5, 15);
          const a = r.int(1, b - 1);
          need(reduce(a, b)[1] === b);
          return numeric({
            prompt: `사건 $A$가 일어날 확률이 $P(A) = ${frac(a, b)}$일 때, $A$의 여사건의 확률 $P(A^{c})$를 분수로 답하세요.`,
            answer: (b - a) / b,
            hints: ["$A$와 $A^{c}$의 확률을 더하면 1이에요."],
            explain: `$P(A^{c}) = 1 - P(A) = 1 - ${frac(a, b)} = ${frac(b - a, b)}$${josaOnly(reduce(b - a, b)[0], "이에요/예요")}.`,
          });
        }
        const t = r.pick([
          { yes: "내일 비가 올 확률", no: "내일 비가 오지 않을 확률" },
          { yes: "어떤 뽑기에서 당첨될 확률", no: "이 뽑기에서 당첨되지 않을 확률" },
          { yes: "어떤 선수가 자유투를 넣을 확률", no: "이 선수가 자유투를 넣지 못할 확률" },
          { yes: "버스가 제시간에 올 확률", no: "버스가 제시간에 오지 않을 확률" },
        ]);
        const k = r.int(1, 19) * 5;
        const p = k / 100;
        return numeric({
          prompt: `${t.yes}이 ${josa(`$${num(p)}$`, "이에요/예요")}. ${t.no}을 소수로 답하세요.`,
          answer: (100 - k) / 100,
          hints: ["일어날 확률과 일어나지 않을 확률을 더하면 1이에요."],
          explain: `여사건의 확률이라 ${josa(`$1 - ${num(p)} = ${num((100 - k) / 100)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "statistical",
      title: "통계적 확률",
      level: 1,
      make: (r) => {
        const t = r.pick([
          { did: "압정을", got: "바늘이 위를 향한 것이", ask: "바늘이 위를 향할" },
          { did: "병뚜껑을", got: "뒤집힌 채로 떨어진 것이", ask: "뒤집힌 채로 떨어질" },
          { did: "윷짝 하나를", got: "둥근 등이 위로 나온 것이", ask: "둥근 등이 위로 나올" },
          { did: "종이컵을", got: "옆으로 누운 것이", ask: "옆으로 누울" },
        ]);
        const n = r.pick([200, 250, 400, 500, 1000, 2000]);
        const pct = r.int(12, 88);
        need((n * pct) % 100 === 0 && pct % 10 !== 0);
        const c = (n * pct) / 100;
        return numeric({
          prompt: `${t.did} ${n}번 던졌더니 ${t.got} ${c}번이었어요. 이 결과로 볼 때 ${t.ask} 확률(통계적 확률)을 소수로 답하세요.`,
          answer: pct / 100,
          hints: ["같은 정도로 나온다고 볼 수 없으니, 많이 던진 상대도수를 확률로 봐요.", "상대도수 = (그 결과가 나온 횟수) ÷ (전체 횟수)"],
          explain: `상대도수는 ${josa(`$${rawFrac(c, n)} = ${num(pct / 100)}$`, "이에요/예요")}. 많이 던져 얻은 이 값을 확률로 봐요.`,
        });
      },
    },
    {
      id: "addition-formula",
      title: "확률의 덧셈정리",
      level: 2,
      make: (r) => {
        const d = r.pick([10, 12, 15, 18, 20, 24, 30]);
        const a = r.int(3, d - 3);
        const b = r.int(3, d - 3);
        const c = r.int(1, Math.min(a, b) - 1);
        const u = a + b - c;
        need(u < d && a !== b);
        const askUnion = r.bool(0.5);
        const given = askUnion
          ? `$P(A) = ${frac(a, d)}$, $P(B) = ${frac(b, d)}$, $P(A \\cap B) = ${frac(c, d)}$`
          : `$P(A) = ${frac(a, d)}$, $P(B) = ${frac(b, d)}$, $P(A \\cup B) = ${frac(u, d)}$`;
        return numeric({
          prompt: `두 사건 $A$, $B$에 대하여 ${given}일 때, $P(A \\${askUnion ? "cup" : "cap"} B)$를 분수로 답하세요.`,
          answer: (askUnion ? u : c) / d,
          hints: ["$P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$예요.", `분모를 ${josa(d, "으로/로")} 통분해서 계산해요.`],
          explain: askUnion
            ? `겹친 부분을 한 번 빼요. $P(A \\cup B) = ${rawFrac(a, d)} + ${rawFrac(b, d)} - ${rawFrac(c, d)} = ${rawFrac(u, d)}${tail(u, d)}$${E(u, d)}.`
            : `$P(A \\cap B) = P(A) + P(B) - P(A \\cup B) = ${rawFrac(a, d)} + ${rawFrac(b, d)} - ${rawFrac(u, d)} = ${rawFrac(c, d)}${tail(c, d)}$${E(c, d)}.`,
        });
      },
    },
    {
      id: "cards-multiples",
      title: "a의 배수 또는 b의 배수",
      level: 2,
      make: (r) => {
        const n = r.pick([20, 24, 30, 36, 40, 50, 60]);
        const [a, b] = r.pick([[2, 3], [2, 5], [3, 4], [3, 5], [2, 7], [4, 6], [3, 7], [4, 5], [6, 8], [4, 10]]);
        const l = lcm(a, b);
        const [x, y, z] = [Math.floor(n / a), Math.floor(n / b), Math.floor(n / l)];
        need(z >= 1);
        const u = x + y - z;
        return numeric({
          prompt: `1부터 ${n}까지의 수가 하나씩 적힌 카드 ${n}장 중 한 장을 뽑을 때, ${a}의 배수 또는 ${b}의 배수가 적힌 카드를 뽑을 확률을 분수로 답하세요.`,
          answer: u / n,
          hints: [`${a}의 배수이면서 ${b}의 배수인 수는 ${l}의 배수예요.`, "두 확률을 더한 다음, 두 번 센 부분을 한 번 빼요."],
          explain: `${a}의 배수 ${x}장, ${b}의 배수 ${y}장, 둘 다인 ${l}의 배수 ${z}장이에요. $${rawFrac(x, n)} + ${rawFrac(y, n)} - ${rawFrac(z, n)} = ${rawFrac(u, n)}${tail(u, n)}$${E(u, n)}.`,
        });
      },
    },
    {
      id: "exclusive",
      title: "배반사건",
      level: 2,
      make: (r) => {
        const d = r.pick([8, 9, 10, 12, 14, 15, 16, 18, 20]);
        const a = r.int(1, d - 3);
        const b = r.int(1, d - 2 - a);
        need(a !== b);
        const u = a + b;
        const direct = r.bool(0.35);
        return numeric({
          prompt: direct
            ? `두 사건 $A$, $B$가 서로 배반사건이고 $P(A) = ${frac(a, d)}$, $P(B) = ${frac(b, d)}$일 때, $P(A \\cup B)$를 분수로 답하세요.`
            : `두 사건 $A$, $B$가 서로 배반사건이고 $P(A) = ${frac(a, d)}$, $P(A \\cup B) = ${frac(u, d)}$일 때, $P(B)$를 분수로 답하세요.`,
          answer: (direct ? u : b) / d,
          hints: ["배반사건은 동시에 일어나지 않아서 $P(A \\cap B) = 0$이에요.", "그래서 $P(A \\cup B) = P(A) + P(B)$예요."],
          explain: direct
            ? `겹친 부분이 없으니 더하기만 해요. $P(A \\cup B) = ${rawFrac(a, d)} + ${rawFrac(b, d)} = ${rawFrac(u, d)}${tail(u, d)}$${E(u, d)}.`
            : `배반사건이라 $P(A \\cup B) = P(A) + P(B)$예요. $P(B) = ${rawFrac(u, d)} - ${rawFrac(a, d)} = ${rawFrac(b, d)}${tail(b, d)}$${E(b, d)}.`,
        });
      },
    },
    {
      id: "two-balls",
      title: "공 두 개의 색",
      level: 2,
      make: (r) => {
        const a = r.int(2, 6);
        const b = r.int(2, 6);
        need(a !== b);
        const total = comb(a + b, 2);
        const same = comb(a, 2) + comb(b, 2);
        const askSame = r.bool(0.6);
        return numeric({
          prompt: `빨간 공 ${a}개와 파란 공 ${b}개가 든 주머니에서 공 2개를 동시에 꺼낼 때, 두 공의 색이 ${askSame ? "같을" : "서로 다를"} 확률을 분수로 답하세요.`,
          answer: (askSame ? same : a * b) / total,
          hints: [
            `${a + b}개 중 2개를 꺼내는 경우의 수는 $${C(a + b, 2)} = ${total}$가지예요.`,
            askSame ? "'둘 다 빨강'과 '둘 다 파랑'은 동시에 일어나지 않는 배반사건이에요." : "빨간 공 하나와 파란 공 하나를 고르는 경우의 수를 세요.",
          ],
          explain: askSame
            ? `둘 다 빨강은 $${C(a, 2)} = ${comb(a, 2)}$가지, 둘 다 파랑은 $${C(b, 2)} = ${comb(b, 2)}$가지예요. 두 사건은 배반사건이라 $${rawFrac(comb(a, 2), total)} + ${rawFrac(comb(b, 2), total)} = ${rawFrac(same, total)}${tail(same, total)}$${E(same, total)}.`
            : `빨강 하나와 파랑 하나를 고르는 경우는 $${a} \\times ${b} = ${a * b}$가지이고, 전체는 $${C(a + b, 2)} = ${total}$가지예요. 확률은 $${rawFrac(a * b, total)}${tail(a * b, total)}$${E(a * b, total)}.`,
        });
      },
    },
    {
      id: "at-least-dice",
      title: "'적어도 한 번'과 여사건",
      level: 2,
      make: (r) => {
        const f = r.int(1, 6);
        const t = r.pick([
          { name: `${f}의 눈이`, k: 1 },
          { name: `${f}의 눈이`, k: 1 },
          { name: "5 이상의 눈이", k: 2 },
          { name: "2 이하의 눈이", k: 2 },
          { name: "3의 배수의 눈이", k: 2 },
          { name: "짝수의 눈이", k: 3 },
          { name: "홀수의 눈이", k: 3 },
          { name: "4 이하의 눈이", k: 4 },
        ]);
        const n = r.bool(0.6) ? 2 : 3;
        const all = 6 ** n;
        const none = (6 - t.k) ** n;
        return numeric({
          prompt: `주사위 ${n === 2 ? "두" : "세"} 개를 던질 때 ${t.name} 적어도 한 번 나올 확률을 분수로 답하세요.`,
          answer: (all - none) / all,
          hints: ["'적어도 한 번'의 여사건은 '한 번도 안 나온다'예요.", `주사위 한 개에서 이 눈이 아닌 눈은 ${6 - t.k}가지예요.`],
          explain: `${t.name} 한 번도 안 나오는 경우는 $${6 - t.k}^{${n}} = ${none}$가지이고 전체는 $6^{${n}} = ${all}$가지예요. 그래서 $1 - ${rawFrac(none, all)} = ${rawFrac(all - none, all)}${tail(all - none, all)}$${E(all - none, all)}.`,
        });
      },
    },
    {
      id: "committee-at-least",
      title: "대표 뽑기와 여사건",
      level: 3,
      make: (r) => {
        const a = r.int(3, 6);
        const b = r.int(3, 6);
        const k = r.pick([2, 3]);
        const girl = r.bool(0.5);
        // other: 한 명도 안 뽑히는 쪽의 반대편 인원
        const other = girl ? a : b;
        need(a !== b);
        const total = comb(a + b, k);
        const none = comb(other, k);
        const [who, rest] = girl ? ["여학생", "남학생"] : ["남학생", "여학생"];
        return numeric({
          prompt: `남학생 ${a}명과 여학생 ${b}명 중에서 대표 ${k}명을 뽑을 때, ${who}이 적어도 한 명 뽑힐 확률을 분수로 답하세요.`,
          answer: (total - none) / total,
          hints: [`여사건은 '${rest}만 ${k}명 뽑힌다'예요.`, `전체 경우의 수는 $${C(a + b, k)}$, ${rest}만 뽑는 경우의 수는 $${C(other, k)}$로 구해요.`],
          explain: `${rest}만 뽑힐 확률은 $\\frac{${C(other, k)}}{${C(a + b, k)}} = ${rawFrac(none, total)}$${E(none, total)}. 그래서 $1 - ${rawFrac(none, total)} = ${rawFrac(total - none, total)}${tail(total - none, total)}$${E(total - none, total)}.`,
        });
      },
    },
    {
      id: "dice-union",
      title: "두 사건의 합사건",
      level: 3,
      make: (r) => {
        const k = r.int(3, 5);
        const f = r.int(1, 6);
        const A = r.pick([
          { t: "첫째 눈이 짝수이거나", s: "첫째 눈이 짝수", f: (x: number) => x % 2 === 0 },
          { t: "첫째 눈이 홀수이거나", s: "첫째 눈이 홀수", f: (x: number) => x % 2 === 1 },
          { t: `첫째 눈이 ${k} 이상이거나`, s: `첫째 눈이 ${k} 이상`, f: (x: number) => x >= k },
          { t: `첫째 눈이 ${josa(f, "이거나/거나")}`, s: `첫째 눈이 ${f}`, f: (x: number) => x === f },
          { t: "두 눈이 같거나", s: "두 눈이 같음", f: (x: number, y: number) => x === y },
        ]);
        const s = r.int(4, 10);
        const B = r.pick([
          { t: `눈의 합이 ${s}일`, s: `눈의 합이 ${s}`, f: (x: number, y: number) => x + y === s },
          { t: `눈의 합이 ${s}일`, s: `눈의 합이 ${s}`, f: (x: number, y: number) => x + y === s },
          { t: `눈의 합이 ${s} 이상일`, s: `눈의 합이 ${s} 이상`, f: (x: number, y: number) => x + y >= s },
        ]);
        const nA = cells(A.f).length;
        const nB = cells(B.f).length;
        const nAB = cells((x, y) => A.f(x, y) && B.f(x, y)).length;
        const u = nA + nB - nAB;
        need(nAB >= 1 && nAB < Math.min(nA, nB) && u < 36);
        return numeric({
          prompt: `주사위 두 개를 던질 때, ${A.t} ${B.t} 확률을 분수로 답하세요.`,
          answer: u / 36,
          hints: ["두 사건의 칸 수를 각각 세고, 겹친 칸도 세요.", "$P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$"],
          explain: `칸을 세면 '${A.s}' ${nA}칸, '${B.s}' ${nB}칸, 둘 다인 칸 ${nAB}칸이에요. $${rawFrac(nA, 36)} + ${rawFrac(nB, 36)} - ${rawFrac(nAB, 36)} = ${rawFrac(u, 36)}${tail(u, 36)}$${E(u, 36)}.`,
        });
      },
    },
  ],
};
export default set;
