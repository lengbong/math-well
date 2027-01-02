import type { PracticeSet } from "@/content/types";
import { choice, josa, linear, need, num, numeric, paren, pickOne, range, type Rng } from "@/lib/practice";

type Op = "<" | ">" | "<=" | ">=";
const OPS: Op[] = ["<", ">", "<=", ">="];
const TEX: Record<Op, string> = { "<": "<", ">": ">", "<=": "\\le", ">=": "\\ge" };
const FLIP: Record<Op, Op> = { "<": ">", ">": "<", "<=": ">=", ">=": "<=" };
const holds = (l: number, op: Op, r: number) => (op === "<" ? l < r : op === ">" ? l > r : op === "<=" ? l <= r : l >= r);
const opChoices = OPS.map((o) => `$${TEX[o]}$`);
/** m·v + k 꼴의 식. 예: expr(-2, 1, "a") → -2a + 1 */
const expr = (m: number, k: number, v: string) => linear([[m, v], [k, ""]]);
/** "양변에 3을 더하면" / "양변에서 3을 빼면" (k의 부호에 따라). end: 도·면·요 */
function addSub(k: number, side: "양변" | "세 변", end: "도" | "면" | "요"): string {
  const tail = { 도: ["더해도", "빼도"], 면: ["더하면", "빼면"], 요: ["더해요", "빼요"] }[end];
  return k > 0 ? `${side}에 ${josa(k, "을/를")} ${tail[0]}` : `${side}에서 ${josa(-k, "을/를")} ${tail[1]}`;
}
const letters = (r: Rng) => r.pick([["a", "b"], ["x", "y"]] as const);

const PHRASES: { say: string; op: Op; why: string }[] = [
  { say: "보다 커요", op: ">", why: "'크다'는 $>$예요." },
  { say: "보다 작아요", op: "<", why: "'작다'는 $<$예요." },
  { say: "보다 크지 않아요", op: "<=", why: "'크지 않다'는 작거나 같다는 뜻이라 $\\le$예요." },
  { say: "보다 작지 않아요", op: ">=", why: "'작지 않다'는 크거나 같다는 뜻이라 $\\ge$예요." },
  { say: " 이상이에요", op: ">=", why: "'이상'은 크거나 같다는 뜻이라 $\\ge$예요." },
  { say: " 이하예요", op: "<=", why: "'이하'는 작거나 같다는 뜻이라 $\\le$예요." },
  { say: " 미만이에요", op: "<", why: "'미만'은 그 수를 포함하지 않고 작다는 뜻이라 $<$예요." },
  { say: "보다 크거나 같아요", op: ">=", why: "'크거나 같다'는 $\\ge$예요." },
  { say: "보다 작거나 같아요", op: "<=", why: "'작거나 같다'는 $\\le$예요." },
];

const set: PracticeSet = {
  conceptId: "m2-inequality",
  templates: [
    {
      id: "translate",
      title: "문장을 부등식으로",
      level: 1,
      make: (r) => {
        const ph = r.pick(PHRASES);
        const a = r.int(2, 6);
        const b = r.int(1, 9);
        const c = r.int(5, 30);
        const minus = r.bool();
        const lhs = expr(a, minus ? -b : b, "x");
        const ineq = (o: Op) => `$${lhs} ${TEX[o]} ${c}$`;
        return choice(r, {
          prompt: `"$x$의 ${a}배${minus ? `에서 ${josa(b, "을/를")} 뺀` : `에 ${josa(b, "을/를")} 더한`} 값은 ${c}${ph.say}"를 부등식으로 나타내면 무엇일까요?`,
          correct: ineq(ph.op),
          wrong: OPS.filter((o) => o !== ph.op).map(ineq),
          hints: [`먼저 "$x$의 ${a}배${minus ? `에서 ${josa(b, "을/를")} 뺀` : `에 ${josa(b, "을/를")} 더한`} 값"을 식으로 써요.`, "그다음 크기를 견주는 말에 맞는 부등호를 골라요."],
          explain: `"$x$의 ${a}배${minus ? `에서 ${josa(b, "을/를")} 뺀` : `에 ${josa(b, "을/를")} 더한`} 값"은 ${josa(`$${lhs}$`, "이에요/예요")}. ${ph.why} 그래서 ${josa(ineq(ph.op), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "which-is-solution",
      title: "해인 것, 해가 아닌 것",
      level: 1,
      make: (r) => {
        const a = r.pick([-3, -2, 2, 3, 4, 5]);
        const b = r.nonzero(-6, 6);
        const op = r.pick(OPS);
        const edge = r.int(-2, 3);
        const c = a * edge + b;
        const askSol = r.bool();
        const xs = range(edge - 3, edge + 3);
        const sols = xs.filter((x) => holds(a * x + b, op, c));
        const nons = xs.filter((x) => !holds(a * x + b, op, c));
        const [one] = r.sample(askSol ? sols : nons, 1);
        const three = r.sample(askSol ? nons : sols, 3);
        need(three.length === 3 && (three.includes(edge) || one === edge));
        const ineq = `${expr(a, b, "x")} ${TEX[op]} ${num(c)}`;
        const val = (x: number) => a * x + b;
        return choice(r, {
          prompt: `다음 중 부등식 $${ineq}$의 ${askSol ? "해인" : "해가 **아닌**"} 것은 무엇일까요?`,
          correct: `$x = ${one}$`,
          wrong: three.map((x) => `$x = ${x}$`),
          hints: ["보기의 수를 $x$에 하나씩 넣어 보세요.", "부등식이 참이 되면 해예요. 등호가 있는지도 살펴요."],
          explain: `${josa(`$x = ${one}$`, "을/를")} 넣으면 좌변은 ${josa(`$${a} \\times ${paren(one)} ${b > 0 ? `+ ${b}` : `- ${-b}`} = ${val(one)}$`, "이에요/예요")}. ${josa(`$${val(one)} ${TEX[op]} ${num(c)}$`, "은/는")} ${holds(val(one), op, c) ? "참이라서 해예요." : "거짓이라서 해가 아니에요."} 나머지 보기는 모두 ${askSol ? "부등식을 거짓이 되게 해요." : "부등식을 참이 되게 해요."}`,
        });
      },
    },
    {
      id: "single-property",
      title: "부등식의 성질",
      level: 1,
      make: (r) => {
        const [u, w] = letters(r);
        const given = r.pick(OPS);
        const k = r.int(2, 9);
        const kind = r.pick(["add", "sub", "mul", "mulneg", "div", "divneg"] as const);
        const f = (v: string) =>
          kind === "add" ? `${v} + ${k}` : kind === "sub" ? `${v} - ${k}` : kind === "mul" ? `${k}${v}` : kind === "mulneg" ? `-${k}${v}` : kind === "div" ? `\\dfrac{${v}}{${k}}` : `-\\dfrac{${v}}{${k}}`;
        const flips = kind === "mulneg" || kind === "divneg";
        const ans = flips ? FLIP[given] : given;
        const what = {
          add: `양변에 ${josa(k, "을/를")} 더해도`,
          sub: `양변에서 ${josa(k, "을/를")} 빼도`,
          mul: `양변에 양수 ${josa(k, "을/를")} 곱해도`,
          mulneg: `양변에 음수 $-${k}$${josa(k, "을/를").slice(String(k).length)} 곱하면`,
          div: `양변을 양수 ${josa(k, "으로/로")} 나누어도`,
          divneg: `양변을 음수 $-${k}$${josa(k, "으로/로").slice(String(k).length)} 나누면`,
        }[kind];
        return pickOne({
          prompt: `$${u} ${TEX[given]} ${w}$일 때, $${f(u)} \\;\\square\\; ${f(w)}$의 $\\square$에 알맞은 부등호를 고르세요.`,
          choices: opChoices,
          correct: `$${TEX[ans]}$`,
          hints: ["양변에 어떤 계산을 똑같이 했는지 찾아요.", "부등호의 방향이 바뀌는 것은 음수를 곱하거나 음수로 나눌 때뿐이에요."],
          explain: `${what} 부등호의 방향은 ${flips ? "바뀌어요" : "그대로예요"}. 그래서 ${josa(`$${f(u)} ${TEX[ans]} ${f(w)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "count-solutions",
      title: "해의 개수 세기",
      level: 2,
      make: (r) => {
        const start = r.int(-3, 0);
        const xs = range(start, start + 4);
        const a = r.pick([-4, -3, -2, 2, 3, 4]);
        const b = r.nonzero(-7, 7);
        const c = r.int(-9, 12);
        const op = r.pick(OPS);
        const constFirst = a < 0 && b > 0 && r.bool(0.6);
        const sols = xs.filter((x) => holds(a * x + b, op, c));
        need(sols.length >= 1 && sols.length <= 4 && c !== b);
        const lhs = constFirst ? linear([[b, ""], [a, "x"]]) : expr(a, b, "x");
        return numeric({
          prompt: `$x$의 값이 $${xs.join(", ")}$일 때, 부등식 $${lhs} ${TEX[op]} ${num(c)}$의 해는 모두 몇 개일까요?`,
          answer: sols.length,
          unit: "개",
          hints: ["$x$의 값을 하나씩 넣어 좌변의 값을 구해요.", "부등식이 참이 되는 값만 세어요."],
          explain: `좌변의 값은 차례로 ${josa(`$${xs.map((x) => a * x + b).join(", ")}$`, "이에요/예요")}. 이 가운데 ${josa(`$${TEX[op]} ${num(c)}$`, "을/를")} 만족하는 것은 $x = ${sols.join(", ")}$일 때로 ${sols.length}개예요.`,
        });
      },
    },
    {
      id: "chain",
      title: "성질을 이어 쓰기",
      level: 2,
      make: (r) => {
        const [u, w] = letters(r);
        const given = r.pick(OPS);
        const m = r.pick([-5, -4, -3, -2, 2, 3, 4, 5]);
        const k = r.nonzero(-7, 7);
        const form = r.pick(["mk", "km", "frac"] as const);
        need(form !== "km" || k > 0);
        const f = (v: string) => (form === "mk" ? expr(m, k, v) : form === "km" ? linear([[k, ""], [m, v]]) : `${m < 0 ? "-" : ""}\\dfrac{${v}}{${Math.abs(m)}} ${k > 0 ? `+ ${k}` : `- ${-k}`}`);
        const ans = m < 0 ? FLIP[given] : given;
        const step1 = form === "frac" ? (v: string) => `${m < 0 ? "-" : ""}\\dfrac{${v}}{${Math.abs(m)}}` : (v: string) => `${m}${v}`;
        const doing = form === "frac" ? `$${m}$${josa(Math.abs(m), "으로/로").slice(String(Math.abs(m)).length)} 나누면` : `$${m}$${josa(Math.abs(m), "을/를").slice(String(Math.abs(m)).length)} 곱하면`;
        return pickOne({
          prompt: `$${u} ${TEX[given]} ${w}$일 때, $${f(u)} \\;\\square\\; ${f(w)}$의 $\\square$에 알맞은 부등호를 고르세요.`,
          choices: opChoices,
          correct: `$${TEX[ans]}$`,
          hints: ["곱하기(나누기) → 더하기(빼기) 순서로 성질을 하나씩 써요.", "음수를 곱하거나 음수로 나누는 순간에만 방향을 바꿔요."],
          explain: `$${u} ${TEX[given]} ${w}$의 양변${form === "frac" ? "을" : "에"} ${doing} $${step1(u)} ${TEX[ans]} ${step1(w)}$${m < 0 ? "로 방향이 바뀌어요" : "로 방향이 그대로예요"}. ${addSub(k, "양변", "도")} 방향은 그대로라서 ${josa(`$${f(u)} ${TEX[ans]} ${f(w)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "reverse",
      title: "거꾸로 되짚기",
      level: 2,
      make: (r) => {
        const [u, w] = letters(r);
        const shown = r.pick(OPS);
        const m = r.pick([-5, -4, -3, -2, -2, -3, 2, 3, 4]);
        const k = r.nonzero(-7, 7);
        const constFirst = m < 0 && k > 0 && r.bool();
        const f = (v: string) => (constFirst ? linear([[k, ""], [m, v]]) : expr(m, k, v));
        const ans = m < 0 ? FLIP[shown] : shown;
        const rel = (o: Op) => `$${u} ${TEX[o]} ${w}$`;
        return choice(r, {
          prompt: `$${f(u)} ${TEX[shown]} ${f(w)}$일 때, $${u}$와 $${w}$의 대소 관계로 옳은 것은 무엇일까요?`,
          correct: rel(ans),
          wrong: OPS.filter((o) => o !== ans).map(rel),
          hints: [`${addSub(-k, "양변", "면")} 상수가 없어져요.`, `그다음 양변을 $${m}$${josa(Math.abs(m), "으로/로").slice(String(Math.abs(m)).length)} 나눠요. ${m < 0 ? "음수로 나누니 방향이 바뀌어요." : "양수로 나누니 방향은 그대로예요."}`],
          explain: `${addSub(-k, "양변", "면")} $${m}${u} ${TEX[shown]} ${m}${w}$예요. 양변을 $${m}$${josa(Math.abs(m), "으로/로").slice(String(Math.abs(m)).length)} 나누면 ${m < 0 ? "음수로 나누는 것이라 방향이 바뀌어" : "양수로 나누는 것이라 방향이 그대로여서"} ${josa(rel(ans), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "range-one-side",
      title: "식의 값의 범위",
      level: 2,
      make: (r) => {
        const op = r.pick(OPS);
        const bound = r.int(-4, 6);
        const m = r.pick([-4, -3, -2, 2, 3, 4, 5]);
        const k = r.nonzero(-6, 6);
        const constFirst = m < 0 && k > 0;
        const e = constFirst ? linear([[k, ""], [m, "x"]]) : expr(m, k, "x");
        const out = m < 0 ? FLIP[op] : op;
        const ans = m * bound + k;
        need(ans !== bound && ans !== 0);
        return numeric({
          prompt: `$x ${TEX[op]} ${num(bound)}$일 때, $${e}$의 값의 범위는 $${e} ${TEX[out]} \\square$예요. $\\square$에 알맞은 수를 구하세요.`,
          answer: ans,
          hints: [`$x ${TEX[op]} ${num(bound)}$의 양변에 $${m}$${josa(Math.abs(m), "을/를").slice(String(Math.abs(m)).length)} 곱해요.${m < 0 ? " 음수를 곱하니 방향이 바뀌어요." : ""}`, `그다음 ${addSub(k, "양변", "요")}.`],
          explain: `양변에 $${m}$${josa(Math.abs(m), "을/를").slice(String(Math.abs(m)).length)} 곱하면 ${josa(`$${m}x ${TEX[out]} ${num(m * bound)}$`, "이에요/예요")}${m < 0 ? "(방향이 바뀜)" : ""}. ${addSub(k, "양변", "면")} ${josa(`$${e} ${TEX[out]} ${num(ans)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "range-both-sides",
      title: "양쪽이 막힌 범위",
      level: 3,
      make: (r) => {
        const lo = r.int(-4, 2);
        const hi = lo + r.int(2, 5);
        const loClosed = r.bool();
        const m = r.pick([-4, -3, -2, 2, 3, 4]);
        const k = r.nonzero(-6, 6);
        const constFirst = m < 0 && k > 0;
        const e = constFirst ? linear([[k, ""], [m, "x"]]) : expr(m, k, "x");
        // x의 범위: lo (≤ 또는 <) x (< 또는 ≤) hi — 한쪽만 등호
        const l = loClosed ? "\\le" : "<";
        const h = loClosed ? "<" : "\\le";
        const [p, q] = m > 0 ? [m * lo + k, m * hi + k] : [m * hi + k, m * lo + k];
        const [pl, qh] = m > 0 ? [l, h] : [h, l];
        need(p + q !== 0);
        return numeric({
          prompt: `$${num(lo)} ${l} x ${h} ${num(hi)}$일 때, $A = ${e}$의 값의 범위는 $p ${pl} A ${qh} q$예요. $p + q$의 값을 구하세요.`,
          answer: p + q,
          hints: [`세 변에 모두 $${m}$${josa(Math.abs(m), "을/를").slice(String(Math.abs(m)).length)} 곱해요.${m < 0 ? " 음수를 곱하니 부등호 방향이 모두 바뀌어요." : ""}`, `그다음 ${addSub(k, "세 변", "요")}.`],
          explain: `세 변에 $${m}$${josa(Math.abs(m), "을/를").slice(String(Math.abs(m)).length)} 곱하면 ${
            m > 0 ? josa(`$${num(m * lo)} ${l} ${m}x ${h} ${num(m * hi)}$`, "이에요/예요") : `$${num(m * lo)} ${TEX[FLIP[loClosed ? "<=" : "<"]]} ${m}x ${TEX[FLIP[loClosed ? "<" : "<="]]} ${num(m * hi)}$, 곧 ${josa(`$${num(m * hi)} ${pl} ${m}x ${qh} ${num(m * lo)}$`, "이에요/예요")}`
          }. ${addSub(k, "세 변", "면")} ${josa(`$${num(p)} ${pl} A ${qh} ${num(q)}$`, "이에요/예요")}. 그래서 ${josa(`$p + q = ${num(p)} + ${paren(q)} = ${num(p + q)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "integer-count",
      title: "범위 안의 정수 세기",
      level: 3,
      make: (r) => {
        const lo = r.int(-3, 2);
        const hi = lo + r.int(1, 3);
        const loClosed = r.bool();
        const hiClosed = r.bool();
        const m = r.pick([-3, -2, 2, 3]);
        const k = r.nonzero(-5, 5);
        const constFirst = m < 0 && k > 0;
        const e = constFirst ? linear([[k, ""], [m, "x"]]) : expr(m, k, "x");
        const l = loClosed ? "\\le" : "<";
        const h = hiClosed ? "\\le" : "<";
        const [p, q] = m > 0 ? [m * lo + k, m * hi + k] : [m * hi + k, m * lo + k];
        const [pClosed, qClosed] = m > 0 ? [loClosed, hiClosed] : [hiClosed, loClosed];
        const ints = range(p, q).filter((n) => (n > p || pClosed) && (n < q || qClosed));
        need(ints.length >= 1);
        const pl = pClosed ? "\\le" : "<";
        const qh = qClosed ? "\\le" : "<";
        return numeric({
          prompt: `$${num(lo)} ${l} x ${h} ${num(hi)}$일 때, $A = ${e}$의 값이 될 수 있는 **정수**는 모두 몇 개일까요?`,
          answer: ints.length,
          unit: "개",
          hints: ["먼저 $A$의 값의 범위를 구해요.", `세 변에 $${m}$${josa(Math.abs(m), "을/를").slice(String(Math.abs(m)).length)} 곱하고${m < 0 ? "(방향이 바뀜)" : ""}, ${addSub(k, "세 변", "요")}. 끝 값이 포함되는지 살펴요.`],
          explain: `세 변에 $${m}$${josa(Math.abs(m), "을/를").slice(String(Math.abs(m)).length)} 곱하고${m < 0 ? " 방향을 바꾼 다음" : ""}, ${addSub(k, "세 변", "면")} ${josa(`$${num(p)} ${pl} A ${qh} ${num(q)}$`, "이에요/예요")}. 이 범위의 정수는 ${ints.length === 1 ? `$${ints[0]}$ 하나뿐이에요.` : `${ints.length <= 6 ? `$${ints.join(", ")}$` : `$${ints[0]}$부터 $${ints[ints.length - 1]}$까지`}의 ${ints.length}개예요.`}`,
        });
      },
    },
  ],
};
export default set;
