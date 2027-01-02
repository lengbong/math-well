import type { PracticeSet } from "@/content/types";
import { choice, comma, josa, linear, need, num, numeric, paren, range, sum } from "@/lib/practice";

/** 첫째항 a, 공차 d인 등차수열의 제n항 */
const at = (a: number, d: number, n: number) => a + (n - 1) * d;
/** 첫째항부터 제n항까지 실제로 더한 값 */
const total = (a: number, d: number, n: number) => sum(range(1, n).map((k) => at(a, d, k)));
const listed = (a: number, d: number, k = 4) =>
  range(1, k)
    .map((i) => num(at(a, d, i)))
    .join(", ");

const set: PracticeSet = {
  conceptId: "h2-arithmetic-sequence",
  templates: [
    {
      id: "nth-term",
      title: "제n항 구하기",
      level: 1,
      make: (r) => {
        const a = r.int(-9, 20);
        const d = r.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7]);
        const n = r.int(8, 30);
        const ans = at(a, d, n);
        return numeric({
          prompt: `첫째항이 $${num(a)}$, 공차가 $${num(d)}$인 등차수열의 제${n}항을 구하세요.`,
          answer: ans,
          hints: [`제${n}항은 첫째항에 공차를 몇 번 더한 것일까요? ${n}번이 아니에요.`, "$a_n = a + (n-1)d$"],
          explain: `첫째항에 공차를 $${n} - 1 = ${n - 1}$번 더해요. ${josa(`$a_{${n}} = ${num(a)} + ${n - 1} \\times ${paren(d)} = ${num(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "general-term",
      title: "일반항 찾기",
      level: 1,
      make: (r) => {
        const a = r.int(-8, 15);
        const d = r.pick([-5, -4, -3, -2, 2, 3, 4, 5, 6]);
        need(a !== d && a !== 0 && a - d !== 0);
        const f = (p: number, q: number) => `$a_n = ${linear([[p, "n"], [q, ""]])}$`;
        return choice(r, {
          prompt: `등차수열 $${listed(a, d)}, \\dots$의 일반항 $a_n$은?`,
          correct: f(d, a - d),
          wrong: [f(d, a), f(a, d), f(d, a + d), f(a, -d), f(-d, a + d)],
          hints: ["먼저 이웃한 두 항의 차(공차)를 구해요.", "$a_n = a + (n-1)d$에 넣고 정리해요."],
          explain: `첫째항은 $${num(a)}$, 공차는 ${josa(`$${num(at(a, d, 2))} - ${paren(a)} = ${num(d)}$`, "이에요/예요")}. ${josa(`$a_n = ${num(a)} + (n-1) \\times ${paren(d)}$`, "을/를")} 정리하면 ${josa(`$a_n = ${linear([[d, "n"], [a - d, ""]])}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "sum-first-last",
      title: "첫째항과 끝항으로 합 구하기",
      level: 1,
      make: (r) => {
        const a = r.int(1, 12);
        const d = r.int(2, 6);
        const n = r.int(8, 20);
        const l = at(a, d, n);
        const s = total(a, d, n);
        return numeric({
          prompt: `첫째항이 ${a}, 끝항이 ${l}, 항의 개수가 ${n}인 등차수열의 모든 항의 합을 구하세요.`,
          answer: s,
          hints: ["같은 수열을 거꾸로 뒤집어 얹으면 기둥의 높이가 모두 (첫째항) + (끝항)이에요.", "$S_n = \\frac{n(a + l)}{2}$"],
          explain: `기둥 하나의 높이는 $${a} + ${l} = ${a + l}$, 기둥은 ${n}개예요. ${josa(`$S_{${n}} = \\frac{${n} \\times ${a + l}}{2} = ${s}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "two-terms",
      title: "두 항으로 다른 항 구하기",
      level: 2,
      make: (r) => {
        const a = r.int(-10, 15);
        const d = r.pick([-5, -4, -3, -2, 2, 3, 4, 5, 6]);
        const i = r.int(2, 5);
        const j = i + r.int(2, 5);
        const k = j + r.int(2, 8);
        const [ai, aj, ak] = [at(a, d, i), at(a, d, j), at(a, d, k)];
        return numeric({
          prompt: `제${i}항이 $${num(ai)}$, 제${j}항이 $${num(aj)}$인 등차수열의 제${k}항을 구하세요.`,
          answer: ak,
          hints: [`제${i}항에서 제${j}항까지 공차를 몇 번 더하나요?`, `공차 ${j - i}개가 모여 ${josa(`$${num(aj)} - ${paren(ai)}$`, "이/가")} 돼요.`],
          explain: `$a_{${j}} - a_{${i}} = ${j - i}d = ${num(aj - ai)}$이니 ${josa(`$d = ${num(d)}$`, "이에요/예요")}. 제${k}항은 제${j}항에 공차를 ${k - j}번 더한 것이라 ${josa(`$a_{${k}} = ${num(aj)} + ${k - j} \\times ${paren(d)} = ${num(ak)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "first-negative",
      title: "처음으로 음수가 되는 항",
      level: 2,
      make: (r) => {
        const a = r.int(20, 99);
        const d = -r.int(3, 9);
        need(a % -d !== 0);
        let n = 1;
        while (at(a, d, n) >= 0) n++;
        need(n >= 5);
        const c = a - d; // a_n = c + dn
        return numeric({
          prompt: `첫째항이 ${a}, 공차가 $${d}$인 등차수열에서 처음으로 음수가 되는 항은 제몇 항일까요?`,
          answer: n,
          hints: ["먼저 일반항 $a_n$을 $n$의 식으로 나타내요.", `$a_n = ${linear([[d, "n"], [c, ""]])} < 0$인 가장 작은 자연수 $n$을 찾아요.`],
          explain: `일반항은 ${josa(`$a_n = ${a} + (n-1) \\times (${d}) = ${linear([[d, "n"], [c, ""]])}$`, "이에요/예요")}. ${josa(`$a_{${n - 1}} = ${at(a, d, n - 1)}$`, "은/는")} 양수이고 ${josa(`$a_{${n}} = ${at(a, d, n)}$`, "은/는")} 음수이니, 처음으로 음수가 되는 항은 제${n}항이에요.`,
        });
      },
    },
    {
      id: "difference-from-sum",
      title: "합으로 공차 구하기",
      level: 2,
      make: (r) => {
        const a = r.int(-6, 12);
        const d = r.pick([-4, -3, -2, 2, 3, 4, 5, 6]);
        const n = r.int(6, 15);
        const s = total(a, d, n);
        need(s !== 0);
        const pillar = (2 * s) / n;
        return numeric({
          prompt: `첫째항이 $${num(a)}$인 등차수열의 첫째항부터 제${n}항까지의 합이 $${num(s)}$일 때, 공차를 구하세요.`,
          answer: d,
          hints: ["$S_n = \\frac{n\\{2a + (n-1)d\\}}{2}$에 아는 수를 넣어요.", `${josa(`$\\frac{${n}\\{2 \\times ${paren(a)} + ${n - 1}d\\}}{2} = ${num(s)}$`, "을/를")} $d$에 대해 풀어요.`],
          explain: `$\\frac{${n}\\{2 \\times ${paren(a)} + ${n - 1}d\\}}{2} = ${num(s)}$에서 ${josa(`$${linear([[2 * a, ""], [n - 1, "d"]])} = ${num(pillar)}$`, "이에요/예요")}. $${n - 1}d = ${num(pillar - 2 * a)}$이니 ${josa(`$d = ${num(d)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "seats",
      title: "생활 속 등차수열의 합",
      level: 2,
      make: (r) => {
        const ctx = r.pick([
          { place: "공연장", row: "줄", thing: "좌석", unit: "개", q: "좌석은 모두 몇 개일까요?" },
          { place: "꽃밭", row: "줄", thing: "꽃", unit: "송이", q: "꽃은 모두 몇 송이일까요?" },
          { place: "체육관 관중석", row: "줄", thing: "의자", unit: "개", q: "의자는 모두 몇 개일까요?" },
        ]);
        const a = r.int(8, 25);
        const d = r.int(2, 5);
        const n = r.int(8, 20);
        const l = at(a, d, n);
        const s = total(a, d, n);
        return numeric({
          prompt: `어느 ${ctx.place}의 첫째 ${ctx.row}에는 ${josa(ctx.thing, "이/가")} ${a}${ctx.unit} 있고, 뒤로 갈수록 한 ${ctx.row}에 ${d}${ctx.unit}씩 늘어나요. ${ctx.row}이 모두 ${n}개일 때, ${ctx.q}`,
          answer: s,
          unit: ctx.unit,
          hints: [`${ctx.row}마다의 수는 첫째항 ${a}, 공차 ${d}인 등차수열이에요.`, "$S_n = \\frac{n\\{2a + (n-1)d\\}}{2}$"],
          explain: `첫째항 ${a}, 공차 ${d}인 등차수열의 첫째항부터 제${n}항까지의 합이에요. $S_{${n}} = \\frac{${n}\\{2 \\times ${a} + ${n - 1} \\times ${d}\\}}{2} = \\frac{${n} \\times ${a + l}}{2} = ${s}$이니 모두 ${comma(s)}${ctx.unit}예요.`,
        });
      },
    },
    {
      id: "max-sum",
      title: "합이 가장 클 때",
      level: 3,
      make: (r) => {
        const a = r.int(20, 70);
        const d = -r.int(3, 8);
        need(a % -d !== 0);
        let n = 1;
        while (at(a, d, n + 1) > 0) n++;
        need(n >= 5 && n <= 16);
        const best = total(a, d, n);
        need(best > total(a, d, n - 1) && best > total(a, d, n + 1));
        const c = a - d;
        return numeric({
          prompt: `첫째항이 ${a}, 공차가 $${d}$인 등차수열의 첫째항부터 제$n$항까지의 합을 $S_n$이라 할 때, $S_n$의 최댓값을 구하세요.`,
          answer: best,
          hints: ["음수인 항을 더하면 합이 줄어들어요. 항이 양수인 동안만 더해요.", `$a_n = ${linear([[d, "n"], [c, ""]])} > 0$인 가장 큰 $n$을 찾아요.`],
          explain: `일반항은 ${josa(`$a_n = ${linear([[d, "n"], [c, ""]])}$`, "이에요/예요")}. $a_{${n}} = ${at(a, d, n)} > 0$, $a_{${n + 1}} = ${at(a, d, n + 1)} < 0$이니 제${n}항까지 더할 때 가장 커요. ${josa(`$S_{${n}} = \\frac{${n}(${a} + ${at(a, d, n)})}{2} = ${best}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "remainder-sum",
      title: "나머지가 같은 수의 합",
      level: 3,
      make: (r) => {
        const m = r.int(3, 9);
        const rem = r.int(1, m - 1);
        const N = r.pick([50, 60, 80, 100, 120, 150]);
        const xs = range(1, N).filter((x) => x % m === rem);
        const n = xs.length;
        const last = xs[n - 1];
        const s = sum(xs);
        return numeric({
          prompt: `${N} 이하의 자연수 중에서 ${josa(m, "으로/로")} 나누면 나머지가 ${rem}인 수를 모두 더한 값을 구하세요.`,
          answer: s,
          hints: [`그런 수를 작은 것부터 늘어놓으면 $${xs.slice(0, 3).join(", ")}, \\dots$로 공차가 ${m}인 등차수열이에요.`, `가장 큰 수는 ${josa(last, "이에요/예요")}. $${rem} + ${m}(n-1) = ${last}$에서 항의 개수를 구해요.`],
          explain: `${josa(`$${xs.slice(0, 3).join(", ")}, \\dots, ${last}$`, "은/는")} 첫째항 ${rem}, 공차 ${m}인 등차수열이에요. $${rem} + ${m}(n-1) = ${last}$에서 항은 ${n}개이고, 합은 ${josa(`$\\frac{${n} \\times (${rem} + ${last})}{2} = ${s}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
