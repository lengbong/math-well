import type { PracticeSet } from "@/content/types";
import { choice, josa, josaOnly, need, numeric, pickOne, sqrtTex, type Rng } from "@/lib/practice";

/** 근호가 있는 항들의 합. [계수, 근호 안의 수] (근호 안이 1이면 유리수 항). 예: [[3, 2], [-1, 1]] → "3\\sqrt{2} - 1" */
function rads(ts: [number, number][]): string {
  const parts: string[] = [];
  for (const [c, n] of ts) {
    if (c === 0) continue;
    const abs = Math.abs(c);
    const body = n === 1 ? `${abs}` : `${abs === 1 ? "" : abs}\\sqrt{${n}}`;
    parts.push(parts.length === 0 ? (c < 0 ? `-${body}` : body) : `${c < 0 ? "-" : "+"} ${body}`);
  }
  return parts.length ? parts.join(" ") : "0";
}
/** 수들의 합을 부호와 함께. 예: [4, 2, -1] → "4 + 2 - 1" */
const sumTex = (xs: number[]) => xs.map((x, i) => (i === 0 ? `${x}` : `${x < 0 ? "-" : "+"} ${Math.abs(x)}`)).join(" ");
const FREE = [2, 3, 5, 6, 7];
const NON_SQUARES = [2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15];

/** 옳거나 틀린 등식 하나 */
function statement(r: Rng): { eq: string; ok: boolean; why: string } {
  const kind = r.int(0, 8);
  const p = r.pick(FREE);
  const [m, n] = [r.int(2, 7), r.int(2, 7)];
  if (kind === 0) {
    const [a, b] = r.sample(NON_SQUARES, 2);
    return { eq: `\\sqrt{${a}} + \\sqrt{${b}} = \\sqrt{${a + b}}`, ok: false, why: `근호 안의 수끼리 더하면 안 돼요. $\\sqrt{${a}}$, ${josa(`$\\sqrt{${b}}$`, "을/를")} 더한 값은 $\\sqrt{${a + b}}$보다 커요.` };
  }
  if (kind === 1) {
    const [x, y] = r.sample(NON_SQUARES, 2);
    const [a, b] = [Math.max(x, y), Math.min(x, y)];
    need(a - b >= 2);
    return { eq: `\\sqrt{${a}} - \\sqrt{${b}} = \\sqrt{${a - b}}`, ok: false, why: "근호 안의 수끼리 빼면 안 돼요. $\\sqrt{a} - \\sqrt{b} \\ne \\sqrt{a - b}$예요." };
  }
  if (kind === 2) return { eq: `${rads([[m, p], [n, p]])} = ${rads([[m + n, p]])}`, ok: true, why: `근호 안이 같으니 동류항처럼 ${josa(`$(${m} + ${n})\\sqrt{${p}} = ${rads([[m + n, p]])}$`, "으로/로")} 계산해요.` };
  if (kind === 3) {
    need(m !== n);
    return { eq: `${rads([[m, p], [-n, p]])} = ${rads([[m - n, p]])}`, ok: true, why: `근호 안이 같으니 동류항처럼 ${josa(`$(${m} - ${n})\\sqrt{${p}} = ${rads([[m - n, p]])}$`, "으로/로")} 계산해요.` };
  }
  if (kind === 4) return { eq: `${rads([[m, p], [n, p]])} = ${rads([[m + n, 2 * p]])}`, ok: false, why: `근호 안의 수는 그대로 두고 앞의 수만 더해요. 바른 계산은 ${josa(`$${rads([[m, p], [n, p]])} = ${rads([[m + n, p]])}$`, "이에요/예요")}.` };
  if (kind === 5) return { eq: `${m} + ${rads([[n, p]])} = ${rads([[m + n, p]])}`, ok: false, why: `${josa(`$${m}$`, "과/와")} ${josa(`$${rads([[n, p]])}$`, "은/는")} 동류항이 아니라서 더 간단히 할 수 없어요. $x$와 상수를 합칠 수 없는 것과 같아요.` };
  if (kind === 6) {
    const s = r.int(2, 5);
    return { eq: `\\sqrt{${s * s * p}} + \\sqrt{${p}} = ${rads([[s + 1, p]])}`, ok: true, why: `$\\sqrt{${s * s * p}} = ${rads([[s, p]])}$이므로 ${josa(`$${rads([[s, p], [1, p]])} = ${rads([[s + 1, p]])}$`, "이에요/예요")}.` };
  }
  if (kind === 7) {
    const [s, t] = r.sample([2, 3, 4, 5, 6, 8], 2);
    return { eq: `\\sqrt{${s * s}} + \\sqrt{${t * t}} = \\sqrt{${s * s + t * t}}`, ok: false, why: `왼쪽은 $${s} + ${t} = ${s + t}$인데, 오른쪽 ${josa(`$\\sqrt{${s * s + t * t}}$`, "은/는")} $${s + t}$보다 작아요. $${s + t} = \\sqrt{${(s + t) * (s + t)}}$이기 때문이에요.` };
  }
  const s = r.int(2, 5);
  return { eq: `\\sqrt{${s * s * p}} - \\sqrt{${p}} = \\sqrt{${(s * s - 1) * p}}`, ok: false, why: `근호 안의 수끼리 빼면 안 돼요. $\\sqrt{${s * s * p}} = ${rads([[s, p]])}$이므로 바른 계산은 ${josa(`$${rads([[s, p], [-1, p]])} = ${rads([[s - 1, p]])}$`, "이에요/예요")}.` };
}

const set: PracticeSet = {
  conceptId: "m3-radical-add-sub",
  templates: [
    {
      id: "like-terms",
      title: "같은 근호끼리 모으기",
      level: 1,
      make: (r) => {
        const p = r.pick([2, 3, 5, 6, 7, 10]);
        const cs = [r.int(1, 9), r.nonzero(-9, 9), r.nonzero(-9, 9)];
        const ans = cs[0] + cs[1] + cs[2];
        need(Math.abs(ans) >= 2);
        return numeric({
          prompt: `$${rads(cs.map((c) => [c, p]))} = \\square\\sqrt{${p}}$일 때 $\\square$에 알맞은 수를 구해 보세요.`,
          answer: ans,
          hints: [`${josa(`$\\sqrt{${p}}$`, "을/를")} 문자 $x$처럼 생각해요.`, "근호 앞의 수끼리 더하고 빼요. 앞에 수가 없으면 1이 숨어 있어요."],
          explain: `근호 안이 모두 같으니 앞의 수끼리 계산해요. ${josa(`$(${sumTex(cs)})\\sqrt{${p}} = ${rads([[ans, p]])}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "right-or-wrong",
      title: "옳은 계산 가려내기",
      level: 1,
      make: (r) => {
        const st = statement(r);
        return pickOne({
          prompt: `다음 계산은 옳을까요, 틀릴까요?\n\n$${st.eq}$`,
          choices: ["옳아요", "틀려요"],
          correct: st.ok ? "옳아요" : "틀려요",
          hints: ["덧셈과 뺄셈은 근호 안이 같은 것끼리만 모을 수 있어요.", "근호 안의 수끼리 더하거나 빼면 안 돼요."],
          explain: st.why,
        });
      },
    },
    {
      id: "simplify-then-add",
      title: "근호 안을 간단히 한 뒤 계산하기",
      level: 1,
      make: (r) => {
        const p = r.pick(FREE);
        const [s, t] = r.sample([1, 2, 3, 4, 5, 6, 7], 2);
        const plus = r.bool();
        const ans = plus ? s + t : s - t;
        need(Math.abs(ans) >= 2 && s * s * p <= 200 && t * t * p <= 200);
        const parts = [s, t].filter((k) => k > 1).map((k) => `$\\sqrt{${k * k * p}} = ${rads([[k, p]])}$`);
        return numeric({
          prompt: `$\\sqrt{${s * s * p}} ${plus ? "+" : "-"} \\sqrt{${t * t * p}} = \\square\\sqrt{${p}}$일 때 $\\square$에 알맞은 수를 구해 보세요.`,
          answer: ans,
          hints: ["근호 안에 제곱인 인수가 있으면 먼저 밖으로 꺼내요.", "근호 안이 같아지면 앞의 수끼리 계산해요."],
          explain: `${parts.join(", ")} — 이렇게 바꾸면 근호 안이 같아져요. ${josa(`$${rads([[s, p], [plus ? t : -t, p]])} = ${rads([[ans, p]])}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "two-kinds",
      title: "근호가 두 종류일 때",
      level: 2,
      make: (r) => {
        const [p, q] = r.sample(FREE, 2);
        const [a, b, c, d] = [r.int(1, 6), r.nonzero(-6, 6), r.nonzero(-6, 6), r.nonzero(-6, 6)];
        const [A, B] = [a + c, b + d];
        need(A !== 0 && B !== 0);
        const expr = rads([[a, p], [b, q], [c, p], [d, q]]);
        return choice(r, {
          prompt: `${josa(`$${expr}$`, "을/를")} 간단히 하면 어느 것일까요?`,
          correct: `$${rads([[A, p], [B, q]])}$`,
          wrong: [`$${sqrtTex(p + q, A + B)}$`, `$${rads([[a + b, p], [c + d, q]])}$`, `$${rads([[B, p], [A, q]])}$`, `$${rads([[A, p], [-B, q]])}$`, `$${sqrtTex(p * q, A + B)}$`],
          hints: [`$\\sqrt{${p}}$, ${josa(`$\\sqrt{${q}}$`, "을/를")} 서로 다른 문자 $x$, $y$처럼 생각해요.`, "근호 안이 같은 항끼리만 모아요."],
          explain: `$\\sqrt{${p}}$끼리 모으면 $(${sumTex([a, c])})\\sqrt{${p}}$, $\\sqrt{${q}}$끼리 모으면 ${josa(`$(${sumTex([b, d])})\\sqrt{${q}}$`, "이에요/예요")}. 근호 안이 다른 두 항은 더 합칠 수 없으니 답은 ${josa(`$${rads([[A, p], [B, q]])}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "with-rationalize",
      title: "유리화가 섞인 계산",
      level: 2,
      make: (r) => {
        const p = r.pick(FREE);
        const s = r.int(2, 6);
        const j = r.int(1, 5);
        const plus = r.bool();
        const ans = plus ? s + j : s - j;
        need(ans !== 0 && s * s * p <= 200);
        const fr = `\\dfrac{${j * p}}{\\sqrt{${p}}}`;
        return numeric({
          prompt: `$\\sqrt{${s * s * p}} ${plus ? "+" : "-"} ${fr} = \\square\\sqrt{${p}}$일 때 $\\square$에 알맞은 수를 구해 보세요.`,
          answer: ans,
          hints: [`먼저 $${fr}$의 분모를 유리화해요.`, `분자와 분모에 ${josa(`$\\sqrt{${p}}$`, "을/를")} 곱하면 분모가 ${josa(`$${p}$`, "이/가")} 돼요.`],
          explain: `$\\sqrt{${s * s * p}} = ${rads([[s, p]])}$이고, ${josa(`$${fr} = \\dfrac{${j * p}\\sqrt{${p}}}{${p}} = ${rads([[j, p]])}$`, "이에요/예요")}. 그래서 ${josa(`$${rads([[s, p], [plus ? j : -j, p]])} = ${rads([[ans, p]])}$`, "이에요/예요")}.${Math.abs(ans) === 1 ? ` $\\square$에는 ${josa(`$${ans}$`, "이/가")} 들어가요.` : ""}`,
        });
      },
    },
    {
      id: "distribute",
      title: "분배법칙으로 괄호 풀기",
      level: 2,
      make: (r) => {
        const p = r.pick([2, 3, 5]);
        const [s, t] = r.sample([1, 2, 3, 4, 5, 6], 2);
        const plus = r.bool();
        const ans = p * (plus ? s + t : s - t);
        need(p * s * s <= 100 && p * t * t <= 100);
        const [a, b] = [p * s * s, p * t * t];
        const op = plus ? "+" : "-";
        return numeric({
          prompt: `$\\sqrt{${p}}(\\sqrt{${a}} ${op} \\sqrt{${b}})$의 값을 구해 보세요.`,
          answer: ans,
          hints: ["분배법칙으로 괄호를 풀어요.", `$\\sqrt{${p}} \\times \\sqrt{${a}} = \\sqrt{${p * a}}$처럼 근호 안의 수끼리 곱해요.`],
          explain: `분배법칙으로 풀면 ${josa(`$\\sqrt{${p * a}} ${op} \\sqrt{${p * b}} = ${p * s} ${op} ${p * t} = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "perimeter",
      title: "직사각형의 둘레",
      level: 2,
      make: (r) => {
        const p = r.pick(FREE);
        const [s, t] = r.sample([2, 3, 4, 5, 6], 2);
        need(s * s * p <= 200 && t * t * p <= 200);
        const ans = 2 * (s + t);
        return numeric({
          prompt: `가로가 $\\sqrt{${s * s * p}}$ cm, 세로가 $\\sqrt{${t * t * p}}$ cm인 직사각형의 둘레는 $\\square\\sqrt{${p}}$ cm예요. $\\square$에 알맞은 수를 구해 보세요.`,
          answer: ans,
          hints: ["둘레는 (가로 + 세로) × 2예요.", `가로와 세로를 각각 $a\\sqrt{${p}}$ 꼴로 바꿔요.`],
          explain: `가로는 $\\sqrt{${s * s * p}} = ${rads([[s, p]])}$ (cm), 세로는 $\\sqrt{${t * t * p}} = ${rads([[t, p]])}$ (cm)예요. 둘레는 $2 \\times (${rads([[s, p], [t, p]])}) = 2 \\times ${rads([[s + t, p]])} = ${rads([[ans, p]])}$ (cm)예요.`,
        });
      },
    },
    {
      id: "a-plus-b",
      title: "유리수 부분과 무리수 부분",
      level: 3,
      make: (r) => {
        const [p, q] = r.sample([2, 3, 5], 2);
        const [c, d, j] = [r.int(1, 3), r.int(1, 3), r.int(1, 5)];
        const [e1, e2] = [r.pick([1, -1]), r.pick([1, -1])];
        const a = c * p + e2 * j;
        const b = e1 * d * p;
        need(a !== 0 && a + b !== 0);
        const fr = `\\dfrac{${j * q}}{\\sqrt{${q}}}`;
        const inner = rads([[c, p * q], [e1 * d, p]]);
        return numeric({
          prompt: `$\\sqrt{${p}}(${inner}) ${e2 > 0 ? "+" : "-"} ${fr} = a\\sqrt{${q}} + b$일 때, 유리수 $a$, $b$에 대하여 $a + b$의 값을 구해 보세요.`,
          answer: a + b,
          hints: ["분배법칙으로 괄호를 풀고, 분수는 분모를 유리화해요.", `$\\sqrt{${p}} \\times \\sqrt{${p * q}} = \\sqrt{${p * p * q}} = ${rads([[p, q]])}$${josaOnly(q, "이에요/예요")}.`],
          explain: `괄호를 풀면 $${rads([[c, p * p * q], [e1 * d * p, 1]])} = ${rads([[c * p, q], [b, 1]])}$이고, ${josa(`$${fr} = ${rads([[j, q]])}$`, "이에요/예요")}. 모으면 $${rads([[a, q], [b, 1]])}$${josaOnly(Math.abs(b), "이라/라")} $a = ${a}$, $b = ${b}$, ${josa(`$a + b = ${a + b}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "compare-by-difference",
      title: "두 수의 크기 비교",
      level: 3,
      make: (r) => {
        const p = r.pick(FREE);
        const m = r.int(1, 3);
        const n = Math.floor(m * Math.sqrt(p)) + (r.bool() ? 0 : 1);
        const u = r.int(1, 4);
        const v = r.nonzero(-5, 5);
        need(v + n !== 0);
        const A = rads([[u + m, p], [v, 1]]);
        const B = rads([[u, p], [v + n, 1]]);
        const bigger = m * m * p > n * n;
        return pickOne({
          prompt: `$A = ${A}$, $B = ${B}$일 때, 두 수의 크기를 바르게 비교한 것은 어느 것일까요?`,
          choices: ["$A > B$", "$A = B$", "$A < B$"],
          correct: bigger ? "$A > B$" : "$A < B$",
          hints: ["$A - B$를 계산해 부호를 봐요.", `$${rads([[m, p]])} = \\sqrt{${m * m * p}}$, ${josa(`$${n} = \\sqrt{${n * n}}$`, "으로/로")} 바꿔 비교해요.`],
          explain: `${josa(`$A - B = ${rads([[m, p], [-n, 1]])} = \\sqrt{${m * m * p}} - \\sqrt{${n * n}}$`, "이에요/예요")}. $${m * m * p} ${bigger ? ">" : "<"} ${n * n}$이므로 $A - B ${bigger ? ">" : "<"} 0$, 곧 $A ${bigger ? ">" : "<"} B$예요.`,
        });
      },
    },
  ],
};
export default set;
