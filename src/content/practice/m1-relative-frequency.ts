import type { PracticeSet } from "@/content/types";
import { josa, josaOnly, need, num, numeric, pickOne, round, sum, type Rng } from "@/lib/practice";

interface Ctx {
  what: string;
  unit: string; // 라틴 글자 단위는 앞에 빈칸을 둔다
  starts: number[];
  w: number;
}
const CTX: Ctx[] = [
  { what: "등교 시간", unit: "분", starts: [0, 10], w: 10 },
  { what: "줄넘기 기록", unit: "회", starts: [30, 40, 50], w: 10 },
  { what: "키", unit: " cm", starts: [140, 145, 150], w: 5 },
  { what: "수학 점수", unit: "점", starts: [40, 50], w: 10 },
  { what: "하루 독서 시간", unit: "분", starts: [0, 20], w: 20 },
  { what: "공 던지기 기록", unit: " m", starts: [10, 15, 20], w: 5 },
  { what: "일주일 동안의 운동 시간", unit: "시간", starts: [0, 2], w: 2 },
];
const SMALL_GROUPS = ["어느 동아리", "어느 반", "어느 독서 모임", "어느 합창단", "어느 수영 교실"];
const BIG_GROUPS = ["어느 중학교 1학년", "어느 중학교 2학년", "어느 걷기 대회 참가자", "어느 도서관 회원"];
/** 합이 total인 도수 k개(가운데가 높은 편) */
function freqs(r: Rng, k: number, total: number): number[] {
  const xs = Array.from({ length: k }, () => 1);
  const weights: number[] = [];
  for (let i = 0; i < k; i++) {
    const wt = 1 + Math.min(i, k - 1 - i);
    for (let j = 0; j < wt; j++) weights.push(i);
  }
  for (let i = 0; i < total - k; i++) xs[r.pick(weights)]++;
  return xs;
}
function classes(r: Rng, k = 5) {
  const ctx = r.pick(CTX);
  const start = r.pick(ctx.starts);
  const bounds = Array.from({ length: k + 1 }, (_, i) => start + i * ctx.w);
  const label = (i: number) => `${bounds[i]}${ctx.unit} 이상 ${bounds[i + 1]}${ctx.unit} 미만`;
  return { ctx, bounds, label };
}
/** 상대도수를 소수로 */
const rel = (f: number, n: number) => num(round(f / n));

const COMPARE = [
  { who: "학생", what: "방과 후에 한 시간 넘게 운동하는" },
  { who: "학생", what: "아침을 먹고 등교하는" },
  { who: "학생", what: "한 달에 책을 3권 넘게 읽는" },
  { who: "학생", what: "등교 시간이 30분 이상인" },
  { who: "학생", what: "안경을 쓴" },
  { who: "학생", what: "걸어서 등교하는" },
];

const set: PracticeSet = {
  conceptId: "m1-relative-frequency",
  templates: [
    {
      id: "find-relative",
      title: "상대도수 구하기",
      level: 1,
      make: (r) => {
        const n = r.pick([20, 25, 40, 50, 200]);
        const f = n === 200 ? 2 * r.int(5, 45) : n === 40 ? 2 * r.int(2, 9) : r.int(2, Math.floor(n / 2));
        need(f !== n / 2 && f * 10 !== n);
        return numeric({
          prompt: `도수의 총합이 ${n}인 도수분포표에서 어떤 계급의 도수가 ${josa(f, "이에요/예요")}. 이 계급의 상대도수를 소수로 답하세요.`,
          answer: round(f / n),
          hints: ["상대도수는 그 계급의 도수를 도수의 총합으로 나눈 값이에요.", `$\\frac{${f}}{${n}}$${josaOnly(f, "을/를")} 소수로 고쳐요.`],
          explain: `(상대도수) = (그 계급의 도수) ÷ (도수의 총합)이에요. ${josa(`$${f} \\div ${n} = ${rel(f, n)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "find-frequency",
      title: "상대도수로 도수 구하기",
      level: 1,
      make: (r) => {
        const n = r.pick([20, 25, 40, 50, 150, 200]);
        const f = r.int(2, Math.floor(n * 0.45));
        const x = round(f / n);
        need(round(x * 100) === Math.round(x * 100) && f * 10 !== n);
        return numeric({
          prompt: `${r.pick(n >= 100 ? BIG_GROUPS : SMALL_GROUPS)} ${n}명의 자료에서 상대도수가 ${num(x)}인 계급이 있어요. 이 계급의 도수는 몇 명일까요?`,
          answer: f,
          unit: "명",
          hints: ["상대도수는 전체에서 차지하는 비율이에요.", "(도수) = (도수의 총합) × (상대도수)예요."],
          explain: `(도수) = (도수의 총합) × (상대도수)예요. $${n} \\times ${num(x)} = ${f}$(명)이에요.`,
        });
      },
    },
    {
      id: "find-total",
      title: "도수의 총합 구하기",
      level: 1,
      make: (r) => {
        const n = r.pick([20, 25, 40, 50, 80, 150, 200]);
        const f = r.int(2, Math.floor(n * 0.45));
        const x = round(f / n);
        need(round(x * 100) === Math.round(x * 100) && f * 10 !== n);
        return numeric({
          prompt: `어떤 계급의 도수가 ${f}이고 상대도수가 ${josa(num(x), "이에요/예요")}. 도수의 총합은 얼마일까요?`,
          answer: n,
          hints: ["(상대도수) = (도수) ÷ (도수의 총합)이에요.", "거꾸로, (도수의 총합) = (도수) ÷ (상대도수)예요."],
          explain: `(도수의 총합) = (도수) ÷ (상대도수)예요. ${josa(`$${f} \\div ${num(x)} = ${n}$`, "이에요/예요")}. 확인: ${josa(`$\\frac{${f}}{${n}} = ${num(x)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "missing-relative",
      title: "빠진 상대도수 구하기",
      level: 2,
      make: (r) => {
        const n = r.pick([20, 25, 50]);
        const c = classes(r);
        const fs = freqs(r, 5, n);
        const hide = r.int(0, 4);
        const rs = fs.map((f) => rel(f, n));
        const known = rs.filter((_, i) => i !== hide);
        const knownSum = num(round(sum(fs.filter((_, i) => i !== hide)) / n));
        return numeric({
          prompt: `${josa(c.ctx.what, "을/를")} 조사해 계급마다 상대도수를 구했어요.\n\n${rs.map((x, i) => `- ${c.label(i)}: ${i === hide ? "A" : x}`).join("\n")}\n\nA의 값을 소수로 답하세요.`,
          answer: round(fs[hide] / n),
          hints: ["상대도수를 모두 더하면 얼마가 될까요?", "상대도수의 총합은 항상 1이에요. 1에서 나머지 상대도수를 모두 빼요."],
          explain: `상대도수의 총합은 항상 1이에요. 나머지의 합이 $${known.join(" + ")} = ${knownSum}$이니 ${josa(`$A = 1 - ${knownSum} = ${rs[hide]}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "compare",
      title: "어느 쪽이 많은 편?",
      level: 2,
      make: (r) => {
        const q = r.pick(COMPARE);
        const n1 = r.pick([20, 25, 30, 40]);
        const n2 = r.pick([150, 200, 250, 300]);
        const f1 = r.int(4, Math.floor(n1 * 0.6));
        const f2 = r.int(Math.floor(n2 * 0.15), Math.floor(n2 * 0.6));
        const [x1, x2] = [round(f1 / n1), round(f2 / n2)];
        need(x1 !== x2 && f2 > f1 && Math.abs(x1 - x2) <= 0.15 && round(x1 * 100) === Math.round(x1 * 100) && round(x2 * 100) === Math.round(x2 * 100));
        const win = x1 > x2 ? "(가)" : "(나)";
        return pickOne({
          prompt: `${q.what} ${q.who}이 (가) ${n1}명인 반에서 ${f1}명, (나) ${n2}명인 학년에서 ${f2}명이에요. ${q.what} ${q.who}의 비율이 더 높은 쪽은 어디일까요?`,
          choices: ["(가)", "(나)", "똑같아요", "인원이 달라서 비교할 수 없어요"],
          correct: win,
          hints: ["인원이 다르니 사람 수(도수)로는 비교할 수 없어요.", "두 집단에서 각각 상대도수를 구해 비교해요."],
          explain: `(가)는 $\\frac{${f1}}{${n1}} = ${num(x1)}$, (나)는 ${josa(`$\\frac{${f2}}{${n2}} = ${num(x2)}$`, "이에요/예요")}. ${win === "(가)" ? "도수는 (나)가 훨씬 크지만 비율은 (가)가 더 높아요." : "비율도 (나)가 더 높아요. 도수가 크다고 늘 비율이 높은 것은 아니니 꼭 상대도수를 구해 확인해요."} 인원이 달라도 상대도수로 바꾸면 비교할 수 있어요.`,
        });
      },
    },
    {
      id: "percent",
      title: "상대도수로 백분율 구하기",
      level: 2,
      make: (r) => {
        const n = r.pick([20, 25, 50]);
        const c = classes(r);
        const fs = freqs(r, 5, n);
        const rs = fs.map((f) => rel(f, n));
        const cut = r.int(1, 4);
        const over = r.bool(0.6);
        const idx = [0, 1, 2, 3, 4].filter((i) => (over ? i >= cut : i < cut));
        need(idx.length >= 2 && idx.length <= 3);
        const s = round(sum(idx.map((i) => fs[i])) / n);
        return numeric({
          prompt: `${josa(c.ctx.what, "을/를")} 조사해 계급마다 상대도수를 구했어요.\n\n${rs.map((x, i) => `- ${c.label(i)}: ${x}`).join("\n")}\n\n${josa(c.ctx.what, "이/가")} ${c.bounds[cut]}${c.ctx.unit} ${over ? "이상" : "미만"}인 학생은 전체의 몇 %일까요?`,
          answer: round(s * 100),
          unit: "%",
          hints: ["해당하는 계급의 상대도수를 모두 더해요.", "상대도수에 100을 곱하면 백분율이 돼요."],
          explain: `해당하는 계급의 상대도수를 더하면 ${josa(`$${idx.map((i) => rs[i]).join(" + ")} = ${num(s)}$`, "이에요/예요")}. 100을 곱하면 $${num(s)} \\times 100 = ${round(s * 100)}$이니 ${round(s * 100)}%예요.`,
        });
      },
    },
    {
      id: "two-step",
      title: "다른 계급의 도수 구하기",
      level: 2,
      make: (r) => {
        const n = r.pick([20, 25, 40, 50, 200]);
        const fa = r.int(2, Math.floor(n * 0.4));
        const fb = r.int(2, Math.floor(n * 0.4));
        const [xa, xb] = [round(fa / n), round(fb / n)];
        need(fa !== fb && round(xa * 100) === Math.round(xa * 100) && round(xb * 100) === Math.round(xb * 100));
        return numeric({
          prompt: `어떤 도수분포표에서 도수가 ${fa}명인 계급의 상대도수가 ${josa(num(xa), "이에요/예요")}. 같은 표에서 상대도수가 ${num(xb)}인 계급의 도수는 몇 명일까요?`,
          answer: fb,
          unit: "명",
          hints: ["먼저 도수의 총합을 구해요. (도수의 총합) = (도수) ÷ (상대도수)", "(도수) = (도수의 총합) × (상대도수)예요."],
          explain: `도수의 총합은 $${fa} \\div ${num(xa)} = ${n}$(명)이에요. 상대도수가 ${num(xb)}인 계급의 도수는 $${n} \\times ${num(xb)} = ${fb}$(명)이에요.`,
        });
      },
    },
    {
      id: "same-shape",
      title: "상대도수가 같은 두 집단",
      level: 2,
      make: (r) => {
        const small = r.pick([20, 25, 30, 40]);
        const k = r.pick([4, 5, 6, 8, 10]);
        const big = small * k;
        const f = r.int(3, Math.floor(small * 0.45));
        const askSmall = r.bool();
        const x = round(f / small);
        return numeric({
          prompt: askSmall
            ? `1학년 전체 ${big}명 가운데 어떤 계급의 도수가 ${f * k}명이에요. 우리 반 ${small}명에서 이 계급의 상대도수가 1학년 전체와 같다면, 우리 반에서 이 계급의 도수는 몇 명일까요?`
            : `우리 반 ${small}명 가운데 어떤 계급의 도수가 ${f}명이에요. 1학년 전체 ${big}명에서 이 계급의 상대도수가 우리 반과 같다면, 1학년 전체에서 이 계급의 도수는 몇 명일까요?`,
          answer: askSmall ? f : f * k,
          unit: "명",
          hints: ["상대도수가 같다는 것은 전체에서 차지하는 비율이 같다는 뜻이에요.", askSmall ? "1학년 전체에서 상대도수를 구한 뒤 우리 반 인원에 곱해요." : "우리 반에서 상대도수를 구한 뒤 1학년 전체 인원에 곱해요."],
          explain: askSmall
            ? `1학년 전체에서 이 계급의 상대도수는 ${josa(`$\\frac{${f * k}}{${big}} = ${num(x)}$`, "이에요/예요")}. 우리 반에서도 같으니 도수는 $${small} \\times ${num(x)} = ${f}$(명)이에요.`
            : `우리 반에서 이 계급의 상대도수는 ${josa(`$\\frac{${f}}{${small}} = ${num(x)}$`, "이에요/예요")}. 1학년 전체에서도 같으니 도수는 $${big} \\times ${num(x)} = ${f * k}$(명)이에요.`,
        });
      },
    },
    {
      id: "mixed-table",
      title: "도수와 상대도수가 섞인 표",
      level: 3,
      make: (r) => {
        const n = r.pick([20, 25, 40, 50]);
        const c = classes(r);
        const fs = freqs(r, 5, n);
        const [iRel, iA] = r.sample([0, 1, 2, 3, 4], 2);
        const x = round(fs[iRel] / n);
        need(round(x * 100) === Math.round(x * 100) && fs[iRel] >= 2);
        const others = fs.filter((_, i) => i !== iRel && i !== iA);
        const line = (i: number) => (i === iRel ? `상대도수 ${num(x)}` : i === iA ? "A명" : `${fs[i]}명`);
        return numeric({
          prompt: `학생 ${n}명의 ${josa(c.ctx.what, "을/를")} 조사한 표인데, 한 계급은 도수 대신 상대도수가 적혀 있어요.\n\n${[0, 1, 2, 3, 4].map((i) => `- ${c.label(i)}: ${line(i)}`).join("\n")}\n\nA의 값은 얼마일까요?`,
          answer: fs[iA],
          unit: "명",
          hints: ["상대도수가 적힌 계급의 도수부터 구해요. (도수) = (도수의 총합) × (상대도수)", "전체 학생 수에서 나머지 계급의 도수를 모두 빼요."],
          explain: `상대도수가 ${num(x)}인 계급의 도수는 $${n} \\times ${num(x)} = ${fs[iRel]}$(명)이에요. 그래서 $A = ${n} - (${[...others, fs[iRel]].join(" + ")}) = ${fs[iA]}$(명)이에요.`,
        });
      },
    },
    {
      id: "count-difference",
      title: "비율과 사람 수는 달라요",
      level: 3,
      make: (r) => {
        const n1 = r.pick([20, 25, 40, 50]);
        const n2 = r.pick([100, 150, 200, 250, 300]);
        const f1 = r.int(5, Math.floor(n1 * 0.6));
        const f2 = r.int(Math.floor(n2 * 0.08), Math.floor(n2 * 0.4));
        const [x1, x2] = [round(f1 / n1), round(f2 / n2)];
        need(x1 > x2 && f2 > f1 && round(x1 * 100) === Math.round(x1 * 100) && round(x2 * 100) === Math.round(x2 * 100));
        const c = classes(r);
        const i = r.int(1, 3);
        return numeric({
          prompt: `${josa(c.ctx.what, "이/가")} ${c.label(i)}인 계급의 상대도수가 우리 반(${n1}명)에서는 ${num(x1)}, 1학년 전체(${n2}명)에서는 ${josa(num(x2), "이에요/예요")}. 이 계급에 속하는 학생은 1학년 전체가 우리 반보다 몇 명 더 많을까요?`,
          answer: f2 - f1,
          unit: "명",
          hints: ["상대도수가 크다고 사람 수가 많은 것은 아니에요. 두 집단의 도수를 각각 구해요.", "(도수) = (도수의 총합) × (상대도수)예요."],
          explain: `우리 반은 $${n1} \\times ${num(x1)} = ${f1}$(명), 1학년 전체는 $${n2} \\times ${num(x2)} = ${f2}$(명)이에요. 차는 $${f2} - ${f1} = ${f2 - f1}$(명)이에요. 상대도수는 우리 반이 더 크지만 사람 수는 1학년 전체가 더 많아요.`,
        });
      },
    },
  ],
};
export default set;
