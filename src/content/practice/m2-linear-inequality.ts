import type { PracticeSet } from "@/content/types";
import { choice, comma, josa, josaOnly, linear, need, num, numeric, paren, pickOne, poly, signed } from "@/lib/practice";

type Op = "<" | ">" | "<=" | ">=";
const OPS: Op[] = ["<", ">", "<=", ">="];
const TEX: Record<Op, string> = { "<": "<", ">": ">", "<=": "\\le", ">=": "\\ge" };
const FLIP: Record<Op, Op> = { "<": ">", ">": "<", "<=": ">=", ">=": "<=" };
const sol = (op: Op, s: number) => `$x ${TEX[op]} ${num(s)}$`;
const ax = (a: number, b: number) => linear([[a, "x"], [b, ""]]);
/** 해 보기 넷: 바른 것, 방향만 틀린 것, 부호만 틀린 것, 둘 다 틀린 것 */
const solOptions = (op: Op, s: number) => ({ correct: sol(op, s), wrong: [sol(FLIP[op], s), sol(op, -s), sol(FLIP[op], -s)] });
/** 소수로 끝나면 그대로, 끝나지 않으면 둘째 자리까지 쓰고 ⋯ */
const approx = (x: number) => (Number.isInteger(x * 1000) ? num(x) : `${Math.floor(x * 100) / 100}\\cdots`);
/** "양변을 −3으로 나누면" */
const divBy = (d: number) => `$${d}$${josaOnly(Math.abs(d), "으로/로")} 나누면`;

const set: PracticeSet = {
  conceptId: "m2-linear-inequality",
  templates: [
    {
      id: "basic",
      title: "몸풀기 부등식",
      level: 1,
      make: (r) => {
        const a = r.int(2, 7);
        const s = r.nonzero(-6, 9);
        const b = r.nonzero(-9, 9);
        const op = r.pick(OPS);
        const c = a * s + b;
        need(c !== 0);
        return numeric({
          prompt: `부등식 $${ax(a, b)} ${TEX[op]} ${num(c)}$의 해는 $x ${TEX[op]} \\square$예요. $\\square$에 알맞은 수를 구하세요.`,
          answer: s,
          hints: [`$${num(b)}$${josaOnly(Math.abs(b), "을/를")} 우변으로 이항해요. 이항해도 부등호 방향은 그대로예요.`, `양변을 $x$의 계수 ${josa(a, "으로/로")} 나눠요.`],
          explain: `$${num(b)}$${josaOnly(Math.abs(b), "을/를")} 이항하면 ${josa(`$${a}x ${TEX[op]} ${num(c - b)}$`, "이에요/예요")}. 양변을 양수 ${josa(a, "으로/로")} 나누면 방향은 그대로라서 ${josa(sol(op, s), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "negative-coefficient",
      title: "음수로 나누기",
      level: 1,
      make: (r) => {
        const a = -r.int(2, 6);
        const s = r.nonzero(-7, 7);
        const b = r.pick([0, 0, r.nonzero(-8, 8)]);
        const op = r.pick(OPS);
        const c = a * s + b;
        const constFirst = b > 0 && r.bool();
        const lhs = constFirst ? linear([[b, ""], [a, "x"]]) : ax(a, b);
        return choice(r, {
          prompt: `부등식 $${lhs} ${TEX[op]} ${num(c)}$의 해는 무엇일까요?`,
          ...solOptions(FLIP[op], s),
          hints: [b === 0 ? `양변을 $x$의 계수 $${a}$${josaOnly(Math.abs(a), "으로/로")} 나눠요.` : `상수항을 이항한 다음 양변을 $x$의 계수로 나눠요.`, "음수로 나눌 때는 부등호의 방향이 바뀌어요."],
          explain: `${b === 0 ? "" : `상수항을 이항하면 ${josa(`$${a}x ${TEX[op]} ${num(c - b)}$`, "이에요/예요")}. `}양변을 음수 ${divBy(a)} 부등호의 방향이 바뀌어 ${josa(sol(FLIP[op], s), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "is-linear",
      title: "일차부등식일까",
      level: 1,
      make: (r) => {
        const a = r.int(2, 6);
        const b = r.nonzero(-7, 7);
        const c = r.int(1, 9);
        const d = r.nonzero(-8, 8);
        const op = r.pick(OPS);
        const kind = r.pick(["plain", "both", "square-cancel", "equation", "expression", "quadratic", "x-cancel"] as const);
        need(b !== d);
        const item = {
          plain: { tex: `${ax(a, b)} ${TEX[op]} ${c}`, ok: true, why: `모든 항을 좌변으로 이항해 정리하면 $${ax(a, b - c)} ${TEX[op]} 0$으로, 좌변이 일차식이에요.` },
          both: { tex: `${ax(a + 1, b)} ${TEX[op]} ${ax(1, d)}`, ok: true, why: `모든 항을 좌변으로 이항해 정리하면 $${ax(a, b - d)} ${TEX[op]} 0$으로, 좌변이 일차식이에요.` },
          "square-cancel": {
            tex: `${poly([1, a, b])} ${TEX[op]} ${poly([1, 0, d])}`,
            ok: true,
            why: `이차식처럼 보이지만, 모든 항을 좌변으로 이항하면 $x^{2}$이 사라져 $${ax(a, b - d)} ${TEX[op]} 0$이 돼요. 좌변이 일차식이에요.`,
          },
          equation: { tex: `${ax(a, b)} = ${c}`, ok: false, why: "부등호가 아니라 등호가 있으니 부등식이 아니라 방정식이에요." },
          expression: { tex: ax(a, b), ok: false, why: "부등호가 없으니 부등식이 아니라 그냥 일차식이에요." },
          quadratic: { tex: `${poly([1, a, 0])} ${TEX[op]} ${c}`, ok: false, why: `모든 항을 좌변으로 이항해도 $${poly([1, a, -c])} ${TEX[op]} 0$으로, 좌변이 이차식이에요.` },
          "x-cancel": { tex: `${ax(a, b)} ${TEX[op]} ${ax(a, d)}`, ok: false, why: `모든 항을 좌변으로 이항하면 $x$가 사라져 $${num(b - d)} ${TEX[op]} 0$이 돼요. 좌변이 일차식이 아니에요.` },
        }[kind];
        return pickOne({
          prompt: `다음이 $x$에 대한 일차부등식이면 ○, 아니면 ×를 고르세요.\n\n$$${item.tex}$$`,
          choices: ["○", "×"],
          correct: item.ok ? "○" : "×",
          hints: ["모든 항을 좌변으로 이항해 정리해 보세요.", "(일차식) $> 0$, (일차식) $< 0$, (일차식) $\\ge 0$, (일차식) $\\le 0$ 가운데 하나의 꼴이면 일차부등식이에요."],
          explain: `${item.ok ? "일차부등식이에요." : "일차부등식이 아니에요."} ${item.why}`,
        });
      },
    },
    {
      id: "both-sides",
      title: "양변에 x가 있는 부등식",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-6, 6);
        const c = r.nonzero(-6, 6);
        const s = r.nonzero(-6, 7);
        const b = r.nonzero(-12, 12);
        const op = r.pick(OPS);
        const k = a - c;
        need(k !== 0 && Math.abs(k) !== 1 && Math.abs(a) !== 1 && Math.abs(c) !== 1);
        const d = k * s + b;
        need(d !== 0 && Math.abs(d) <= 25);
        const ans = k < 0 ? FLIP[op] : op;
        const constFirst = a < 0 && b > 0;
        const lhs = constFirst ? linear([[b, ""], [a, "x"]]) : ax(a, b);
        return choice(r, {
          prompt: `부등식 $${lhs} ${TEX[op]} ${ax(c, d)}$의 해는 무엇일까요?`,
          ...solOptions(ans, s),
          hints: ["$x$가 있는 항은 좌변으로, 상수항은 우변으로 이항해요.", `정리하면 ${josa(`$${k}x ${TEX[op]} ${num(d - b)}$`, "이에요/예요")}. $x$의 계수의 부호를 살펴요.`],
          explain: `이항해서 정리하면 $${a}x ${signed(-c)}x ${TEX[op]} ${num(d)} ${signed(-b)}$, 곧 ${josa(`$${k}x ${TEX[op]} ${num(d - b)}$`, "이에요/예요")}. 양변을 ${divBy(k)} ${k < 0 ? "음수로 나누는 것이라 방향이 바뀌어" : "방향은 그대로라서"} ${josa(sol(ans, s), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "parentheses",
      title: "괄호가 있는 부등식",
      level: 2,
      make: (r) => {
        const m = r.pick([-4, -3, -2, 2, 3, 4, 5]);
        const p = r.nonzero(-5, 5);
        const c = r.nonzero(-5, 6);
        const s = r.nonzero(-6, 6);
        const op = r.pick(OPS);
        const k = m - c;
        need(k !== 0 && Math.abs(k) !== 1 && Math.abs(c) !== 1);
        const d = k * s + m * p;
        need(d !== 0 && Math.abs(d) <= 25);
        const ans = k < 0 ? FLIP[op] : op;
        return choice(r, {
          prompt: `부등식 $${m}(${ax(1, p)}) ${TEX[op]} ${ax(c, d)}$의 해는 무엇일까요?`,
          ...solOptions(ans, s),
          hints: ["분배법칙으로 괄호부터 풀어요.", `$${m}(${ax(1, p)}) = ${ax(m, m * p)}$`],
          explain: `괄호를 풀면 ${josa(`$${ax(m, m * p)} ${TEX[op]} ${ax(c, d)}$`, "이에요/예요")}. 이항해서 정리하면 ${josa(`$${k}x ${TEX[op]} ${num(d - m * p)}$`, "이에요/예요")}. 양변을 ${divBy(k)} ${k < 0 ? "방향이 바뀌어" : "방향은 그대로라서"} ${josa(sol(ans, s), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "fraction-decimal",
      title: "분수·소수가 있는 부등식",
      level: 2,
      make: (r) => {
        const op = r.pick(OPS);
        if (r.bool()) {
          // x/p − (x − u)/q  op  w
          const [p, q] = r.pick([[2, 3], [3, 2], [2, 5], [3, 4], [4, 3], [3, 5], [5, 2], [4, 5]]);
          const u = r.int(1, 5);
          const s = r.nonzero(-9, 12);
          const top = s * (q - p) + p * u;
          need(top % (p * q) === 0);
          const w = top / (p * q);
          const ans = q - p < 0 ? FLIP[op] : op;
          const L = p * q;
          return numeric({
            prompt: `부등식 $\\dfrac{x}{${p}} - \\dfrac{x - ${u}}{${q}} ${TEX[op]} ${num(w)}$의 해는 $x ${TEX[ans]} \\square$예요. $\\square$에 알맞은 수를 구하세요.`,
            answer: s,
            hints: [`양변에 분모 ${p}와 ${q}의 최소공배수 ${josa(L, "을/를")} 곱해요.`, `분자가 여러 항이면 괄호를 씌워요. $-\\dfrac{x - ${u}}{${q}}$에 ${josa(L, "을/를")} 곱하면 $-${p}(x - ${u})$예요.`],
            explain: `양변에 ${josa(L, "을/를")} 곱하면 ${josa(`$${q}x - ${p}(x - ${u}) ${TEX[op]} ${num(w * L)}$`, "이에요/예요")}. 괄호를 풀면 $${q}x - ${p}x + ${p * u} ${TEX[op]} ${num(w * L)}$, 곧 ${josa(`$${q - p === 1 ? "" : q - p === -1 ? "-" : q - p}x ${TEX[op]} ${num(w * L - p * u)}$`, "이에요/예요")}.${q - p === 1 ? "" : ` 양변을 ${divBy(q - p)} ${q - p < 0 ? "방향이 바뀌어" : "방향은 그대로라서"} ${josa(sol(ans, s), "이에요/예요")}.`}`,
          });
        }
        // 0.Ax + B/10  op  0.Cx + D/10
        const A = r.int(1, 9);
        const C = r.int(1, 9);
        const s = r.nonzero(-8, 9);
        const B = r.nonzero(-20, 20);
        const k = A - C;
        need(k !== 0 && Math.abs(k) !== 1);
        const D = k * s + B;
        need(D !== 0 && Math.abs(D) <= 30 && (B % 10 !== 0 || D % 10 !== 0));
        const ans = k < 0 ? FLIP[op] : op;
        const dec = (c: number, v: string) => linear([[c / 10, v]]);
        const side = (c: number, k0: number) => `${dec(c, "x")} ${signed(k0 / 10)}`;
        return numeric({
          prompt: `부등식 $${side(A, B)} ${TEX[op]} ${side(C, D)}$의 해는 $x ${TEX[ans]} \\square$예요. $\\square$에 알맞은 수를 구하세요.`,
          answer: s,
          hints: ["양변에 10을 곱해 계수를 정수로 만들어요.", `10을 곱하면 ${josa(`$${ax(A, B)} ${TEX[op]} ${ax(C, D)}$`, "이에요/예요")}.`],
          explain: `양변에 10을 곱하면 ${josa(`$${ax(A, B)} ${TEX[op]} ${ax(C, D)}$`, "이에요/예요")}. 이항해서 정리하면 ${josa(`$${k}x ${TEX[op]} ${num(D - B)}$`, "이에요/예요")}. 양변을 ${divBy(k)} ${k < 0 ? "방향이 바뀌어" : "방향은 그대로라서"} ${josa(sol(ans, s), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "integer-solutions",
      title: "해 가운데 자연수·정수",
      level: 2,
      make: (r) => {
        const a = r.pick([-5, -4, -3, -2, 2, 3, 4, 5]);
        const b = r.nonzero(-9, 9);
        const countNatural = r.bool();
        // 자연수의 개수를 물을 때는 해가 x < s, x ≤ s 꼴이어야 하고, 가장 작은 정수를 물을 때는 x > s, x ≥ s 꼴이어야 한다
        const solved: Op = countNatural ? r.pick(["<", "<="] as const) : r.pick([">", ">="] as const);
        const s = countNatural ? r.int(3, 9) : r.int(-6, 6);
        const op = a < 0 ? FLIP[solved] : solved;
        const c = a * s + b;
        const constFirst = a < 0 && b > 0;
        const lhs = constFirst ? linear([[b, ""], [a, "x"]]) : ax(a, b);
        const answer = countNatural ? (solved === "<" ? s - 1 : s) : solved === ">" ? s + 1 : s;
        return numeric({
          prompt: `${josa(`부등식 $${lhs} ${TEX[op]} ${num(c)}$`, "을/를")} 만족시키는 ${countNatural ? "**자연수** $x$는 모두 몇 개일까요?" : "**가장 작은 정수** $x$를 구하세요."}`,
          answer,
          unit: countNatural ? "개" : undefined,
          hints: ["먼저 부등식을 풀어 해를 구해요.", solved === "<" || solved === ">" ? "등호가 없으니 경계의 수는 해가 아니에요." : "등호가 있으니 경계의 수도 해예요."],
          explain: `부등식을 풀면 $${a}x ${TEX[op]} ${num(c - b)}$에서 ${josa(sol(solved, s), "이에요/예요")}${a < 0 ? "(음수로 나누어 방향이 바뀜)" : ""}. ${
            countNatural ? `이를 만족하는 자연수는 1부터 ${answer}까지 ${answer}개예요.` : `이를 만족하는 가장 작은 정수는 ${josa(`$${answer}$`, "이에요/예요")}.`
          }`,
        });
      },
    },
    {
      id: "shopping",
      title: "최대 몇 개까지 살 수 있을까",
      level: 2,
      make: (r) => {
        const t = r.pick([
          { hi: "빵", lo: "우유", unit: "개", ph: [1200, 1500, 1800, 2000], pl: [700, 800, 900, 1000] },
          { hi: "볼펜", lo: "연필", unit: "자루", ph: [1000, 1200, 1500], pl: [400, 500, 600] },
          { hi: "사과", lo: "귤", unit: "개", ph: [1000, 1200, 1500], pl: [300, 400, 500] },
          { hi: "장미", lo: "튤립", unit: "송이", ph: [2000, 2500, 3000], pl: [1200, 1500, 1800] },
          { hi: "초콜릿", lo: "사탕", unit: "개", ph: [900, 1200, 1500], pl: [200, 300, 500] },
        ]);
        const p1 = r.pick(t.ph);
        const p2 = r.pick(t.pl);
        const n = r.int(8, 15);
        const budget = r.int(8, 25) * 1000;
        const bound = (budget - p2 * n) / (p1 - p2);
        const ans = Math.floor(bound);
        need(ans >= 2 && ans <= n - 2);
        return numeric({
          prompt: `한 ${t.unit}에 ${comma(p1)}원인 ${josa(t.hi, "과/와")} 한 ${t.unit}에 ${comma(p2)}원인 ${t.lo}${josaOnly(t.lo, "을/를")} 합해 ${n}${t.unit} 사려고 해요. 전체 값이 ${comma(budget)}원 이하가 되게 하려면 ${t.hi}${josaOnly(t.hi, "은/는")} 최대 몇 ${t.unit}까지 살 수 있을까요?`,
          answer: ans,
          unit: t.unit,
          hints: [`${t.hi}${josaOnly(t.hi, "을/를")} $x$${t.unit} 사면 ${t.lo}${josaOnly(t.lo, "은/는")} $(${n} - x)$${t.unit} 사요.`, `$${p1}x + ${p2}(${n} - x) \\le ${budget}$${josaOnly(budget, "을/를")} 풀어요.`],
          explain: `${t.hi}${josaOnly(t.hi, "을/를")} $x$${t.unit} 산다고 하면 $${p1}x + ${p2}(${n} - x) \\le ${budget}$이에요. 괄호를 풀어 정리하면 $${p1 - p2}x \\le ${budget - p2 * n}$, 곧 $x \\le ${approx(bound)}$인데, $x$는 자연수라서 최대 ${ans}${t.unit}예요.`,
        });
      },
    },
    {
      id: "membership",
      title: "적어도 몇 번 가야 이득일까",
      level: 3,
      make: (r) => {
        const place = r.pick(["수영장", "체육관", "볼링장", "탁구장", "만화 카페", "스케이트장"]);
        const p = r.pick([1500, 2000, 2500, 3000, 4000, 5000]);
        const q = r.pick([0, 0, 500, 1000, 1500]);
        const M = r.int(10, 45) * 1000;
        need(p - q >= 1000);
        const bound = M / (p - q);
        const ans = Math.floor(bound) + 1;
        need(ans >= 5 && ans <= 25);
        const exact = Number.isInteger(bound);
        const member = q === 0 ? `한 달 회원권을 ${comma(M)}원에 사서 마음껏 가는 방법` : `한 달 회원권을 ${comma(M)}원에 사고 갈 때마다 ${comma(q)}원을 내는 방법`;
        return numeric({
          prompt: `${place}에 한 번 갈 때마다 ${comma(p)}원을 내는 방법과, ${member}이 있어요. 한 달에 적어도 몇 번 가야 회원권을 사는 쪽이 더 싸게 들까요?`,
          answer: ans,
          unit: "번",
          hints: ["한 달에 $x$번 간다고 하고, 두 방법의 비용을 각각 식으로 써요.", `(매번 내는 비용) > (회원권을 살 때의 비용)이 되어야 해요. $${p}x > ${q === 0 ? M : `${M} + ${q}x`}$`],
          explain: `한 달에 $x$번 간다면 ${josa(`$${p}x > ${q === 0 ? M : `${M} + ${q}x`}$`, "이어야/여야")} 해요. ${q === 0 ? "" : `정리하면 $${p - q}x > ${M}$이고, `}양변을 ${josa(p - q, "으로/로")} 나누면 $x > ${approx(bound)}$인데, 이를 만족하는 가장 작은 자연수는 ${josa(ans, "이라서/라서")} 적어도 ${ans}번 가야 해요.${exact ? ` ${bound}번이면 두 방법의 비용이 같아요.` : ""}`,
        });
      },
    },
    {
      id: "find-coefficient",
      title: "해가 주어졌을 때 상수 구하기",
      level: 3,
      make: (r) => {
        const a = r.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5]);
        const s = r.nonzero(-5, 5);
        const b = r.nonzero(-8, 8);
        const op = r.pick(OPS);
        const c = a * s + b;
        need(c !== 0 && a !== s);
        const solved = a < 0 ? FLIP[op] : op;
        return numeric({
          prompt: `$x$에 대한 일차부등식 $ax ${signed(b)} ${TEX[op]} ${num(c)}$의 해가 ${sol(solved, s)}일 때, 상수 $a$의 값을 구하세요.`,
          answer: a,
          hints: [`상수항을 이항하면 ${josa(`$ax ${TEX[op]} ${num(c - b)}$`, "이에요/예요")}.`, solved === op ? "해의 부등호 방향이 처음과 같아요. $a$는 양수일까요, 음수일까요?" : "해의 부등호 방향이 처음과 반대예요. $a$는 양수일까요, 음수일까요?"],
          explain: `이항하면 ${josa(`$ax ${TEX[op]} ${num(c - b)}$`, "이에요/예요")}. 해의 부등호 방향이 ${solved === op ? "그대로이니 $a$는 양수" : "바뀌었으니 $a$는 음수"}이고, 양변을 $a$로 나눈 $\\dfrac{${num(c - b)}}{a}$${josaOnly(Math.abs(c - b), "이/가")} ${josa(`$${num(s)}$`, "이어야/여야")} 해요. 그래서 ${josa(`$a = ${paren(c - b)} \\div ${paren(s)} = ${a}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
