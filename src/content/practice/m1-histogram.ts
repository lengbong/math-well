import type { PracticeSet } from "@/content/types";
import { josa, need, numeric, pickOne, sum, type Rng } from "@/lib/practice";

interface Ctx {
  what: string;
  unit: string; // 라틴 글자 단위는 앞에 빈칸을 둔다
  starts: number[];
  w: number;
}
const CTX: Ctx[] = [
  { what: "줄넘기 기록", unit: "회", starts: [30, 40, 50], w: 10 },
  { what: "통학 시간", unit: "분", starts: [0, 5, 10], w: 10 },
  { what: "키", unit: " cm", starts: [140, 145, 150], w: 5 },
  { what: "수학 점수", unit: "점", starts: [40, 50], w: 10 },
  { what: "하루 독서 시간", unit: "분", starts: [0, 10, 20], w: 20 },
  { what: "공 던지기 기록", unit: " m", starts: [10, 15, 20], w: 5 },
  { what: "몸무게", unit: " kg", starts: [35, 40], w: 5 },
  { what: "일주일 동안의 운동 시간", unit: "시간", starts: [0, 2], w: 2 },
];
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
/** 히스토그램을 글로: 계급마다 직사각형의 높이(도수) */
function histogram(r: Rng, total: number, k = 5) {
  const ctx = r.pick(CTX);
  const start = r.pick(ctx.starts);
  const fs = freqs(r, k, total);
  const bounds = Array.from({ length: k + 1 }, (_, i) => start + i * ctx.w);
  const label = (i: number) => `${bounds[i]}${ctx.unit} 이상 ${bounds[i + 1]}${ctx.unit} 미만`;
  const lines = (hide = -1) => fs.map((f, i) => `- ${label(i)}: ${i === hide ? "?" : `${f}명`}`).join("\n");
  const intro = (hide = -1, withTotal = false) =>
    `어느 반 학생${withTotal ? ` ${total}명` : "들"}의 ${josa(ctx.what, "을/를")} 나타낸 히스토그램에서, 계급마다 직사각형의 높이(도수)를 읽었어요.\n\n${lines(hide)}\n\n`;
  return { ctx, fs, bounds, label, intro };
}

const FACTS: { s: string; ok: boolean; why: string }[] = [
  { s: "히스토그램에서 직사각형의 가로의 길이는 계급의 크기를 나타내요.", ok: true, why: "직사각형의 가로는 계급의 크기, 세로는 그 계급의 도수예요." },
  { s: "히스토그램에서 직사각형의 세로의 길이는 도수의 총합을 나타내요.", ok: false, why: "세로의 길이는 도수의 총합이 아니라 **그 계급의 도수**예요." },
  { s: "히스토그램에서 직사각형의 넓이는 그 계급의 도수에 정비례해요.", ok: true, why: "가로(계급의 크기)가 모두 같으니 넓이 (계급의 크기) × (도수)는 도수에 정비례해요." },
  { s: "도수분포다각형은 각 직사각형의 윗변의 왼쪽 끝 점을 차례로 이어서 그려요.", ok: false, why: "윗변의 **가운데** 점을 차례로 선분으로 이어요." },
  { s: "도수분포다각형과 가로축으로 둘러싸인 부분의 넓이는 히스토그램의 직사각형 넓이의 합과 같아요.", ok: true, why: "꺾은선이 잘라 낸 삼각형과 새로 덮은 삼각형이 짝마다 합동이라서 넓이가 그대로예요." },
  { s: "같은 자료라도 계급의 크기를 바꾸면 히스토그램의 모양이 달라질 수 있어요.", ok: true, why: "자료는 그대로여도 계급을 어떻게 나누느냐에 따라 직사각형의 개수와 높이가 달라져요. 그래서 히스토그램을 볼 때는 계급의 크기부터 확인해요." },
  { s: "히스토그램에서 직사각형이 가장 높은 계급이 도수가 가장 큰 계급이에요.", ok: true, why: "직사각형의 세로가 도수이니, 가장 높은 직사각형의 계급이 도수가 가장 커요." },
  { s: "도수분포다각형을 그릴 때는 양 끝에 도수가 0인 계급이 하나씩 더 있다고 생각해요.", ok: true, why: "그래서 꺾은선의 양 끝이 가로축 위의 점까지 내려와요." },
  { s: "히스토그램의 직사각형은 서로 틈을 띄워서 그려요.", ok: false, why: "계급이 빈틈없이 이어져 있기 때문에 직사각형도 틈 없이 붙여 그려요." },
  { s: "계급의 크기는 작게 할수록 언제나 분포의 모양이 더 잘 보여요.", ok: false, why: "계급의 크기가 너무 작으면 직사각형이 들쭉날쭉해져 전체 모양이 안 보여요. 너무 커도 특징이 묻혀요." },
  { s: "도수분포다각형은 두 자료를 한 그림에 겹쳐 그려 비교하기에 좋아요.", ok: true, why: "선으로 그리니 두 그래프를 겹쳐도 서로 가리지 않아요." },
  { s: "계급이 6개인 도수분포표로 그린 도수분포다각형에서 꺾은선의 점은 모두 6개예요.", ok: false, why: "계급마다 하나씩 6개에, 양 끝의 도수가 0인 계급의 점 2개가 더 있어 모두 8개예요." },
  { s: "히스토그램의 직사각형 넓이를 모두 더하면 (계급의 크기) × (도수의 총합)이에요.", ok: true, why: "직사각형 하나의 넓이가 (계급의 크기) × (도수)이니, 모두 더하면 (계급의 크기) × (도수의 총합)이 돼요." },
  { s: "인원이 다른 두 반을 비교할 때, 도수로 그린 도수분포다각형을 그대로 겹쳐 보면 공평하게 비교할 수 있어요.", ok: false, why: "인원이 많은 쪽이 늘 높아 보여서 공평하지 않아요. 이럴 때는 상대도수를 써요." },
  { s: "히스토그램만 보고도 가장 큰 변량의 정확한 값을 알 수 있어요.", ok: false, why: "히스토그램은 변량을 계급으로 묶어 나타내요. 어느 계급에 몇 개가 있는지만 알 수 있고, 원래 값은 알 수 없어요." },
];

const set: PracticeSet = {
  conceptId: "m1-histogram",
  templates: [
    {
      id: "polygon-points",
      title: "도수분포다각형의 점의 개수",
      level: 1,
      make: (r) => {
        const n = r.int(4, 12);
        if (r.bool()) {
          return numeric({
            prompt: `계급이 ${n}개인 도수분포표로 도수분포다각형을 그렸어요. 꺾은선의 점은 가로축 위의 양 끝 점까지 모두 몇 개일까요?`,
            answer: n + 2,
            unit: "개",
            hints: ["계급마다 직사각형 윗변의 가운데에 점이 하나씩 찍혀요.", "양 끝에 도수가 0인 계급이 하나씩 더 있다고 생각해요."],
            explain: `계급마다 점이 하나씩 ${n}개, 양 끝에 도수가 0인 계급의 점이 2개 더 있어 $${n} + 2 = ${n + 2}$(개)예요.`,
          });
        }
        return numeric({
          prompt: `어떤 도수분포다각형의 꺾은선에는 가로축 위의 양 끝 점까지 점이 모두 ${n + 2}개 있어요. 이 그래프가 나타내는 도수분포표의 계급은 몇 개일까요?`,
          answer: n,
          unit: "개",
          hints: ["양 끝의 두 점은 도수가 0인 계급을 하나씩 더 있다고 생각해 찍은 점이에요."],
          explain: `양 끝의 점 2개는 실제 계급의 점이 아니에요. 계급은 $${n + 2} - 2 = ${n}$(개)예요.`,
        });
      },
    },
    {
      id: "total",
      title: "히스토그램에서 전체 인원 구하기",
      level: 1,
      make: (r) => {
        const total = r.int(18, 40);
        const h = histogram(r, total);
        return numeric({
          prompt: `${h.intro()}조사한 학생은 모두 몇 명일까요?`,
          answer: total,
          unit: "명",
          hints: ["직사각형의 높이가 그 계급의 도수(학생 수)예요.", "도수를 모두 더해요."],
          explain: `직사각형의 높이를 모두 더하면 $${h.fs.join(" + ")} = ${total}$(명)이에요.`,
        });
      },
    },
    {
      id: "rect-area",
      title: "직사각형 하나의 넓이",
      level: 1,
      make: (r) => {
        const ctx = r.pick(CTX);
        const lo = r.pick(ctx.starts) + ctx.w * r.int(0, 3);
        const f = r.int(3, 14);
        need(f !== ctx.w);
        return numeric({
          prompt: `${josa(ctx.what, "을/를")} 나타낸 히스토그램에서 '${lo}${ctx.unit} 이상 ${lo + ctx.w}${ctx.unit} 미만'인 계급의 도수가 ${f}명이에요. 이 계급의 직사각형의 넓이는 얼마일까요?`,
          answer: ctx.w * f,
          hints: ["직사각형의 가로는 계급의 크기, 세로는 도수예요.", `계급의 크기는 계급의 양 끝 값의 차예요. $${lo + ctx.w} - ${lo}$의 값을 구해요.`],
          explain: `가로는 계급의 크기 $${lo + ctx.w} - ${lo} = ${ctx.w}$, 세로는 도수 ${josa(f, "이에요/예요")}. 넓이는 ${josa(`$${ctx.w} \\times ${f} = ${ctx.w * f}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "total-area",
      title: "히스토그램의 넓이",
      level: 2,
      make: (r) => {
        const total = r.int(18, 40);
        const h = histogram(r, total);
        return numeric({
          prompt: `${h.intro()}이 히스토그램에서 직사각형의 넓이를 모두 더하면 얼마일까요?`,
          answer: h.ctx.w * total,
          hints: ["직사각형 하나의 넓이는 (계급의 크기) × (도수)예요.", "하나씩 구해 더하지 않아도 돼요. (계급의 크기) × (도수의 총합)이에요."],
          explain: `계급의 크기는 ${h.ctx.w}, 도수의 총합은 ${josa(`$${h.fs.join(" + ")} = ${total}$`, "이에요/예요")}. 넓이의 합은 ${josa(`$${h.ctx.w} \\times ${total} = ${h.ctx.w * total}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "polygon-area",
      title: "도수분포다각형의 넓이",
      level: 2,
      make: (r) => {
        const w = r.pick([2, 4, 5, 10, 20]);
        const total = r.int(18, 45);
        const area = w * total;
        const kind = r.pick(["area", "total", "width"] as const);
        const lead = "도수분포다각형과 가로축으로 둘러싸인 부분의 넓이";
        const why = "이 넓이는 히스토그램의 넓이와 같아서 (계급의 크기) × (도수의 총합)이에요.";
        if (kind === "area") {
          return numeric({
            prompt: `계급의 크기가 ${w}이고 도수의 총합이 ${total}인 도수분포다각형이 있어요. ${lead}는 얼마일까요?`,
            answer: area,
            hints: ["히스토그램의 직사각형 넓이의 합과 같아요.", "(계급의 크기) × (도수의 총합)을 계산해요."],
            explain: `${why} ${josa(`$${w} \\times ${total} = ${area}$`, "이에요/예요")}.`,
          });
        }
        if (kind === "total") {
          return numeric({
            prompt: `계급의 크기가 ${w}인 도수분포다각형이 있어요. ${lead}가 ${area}일 때, 도수의 총합은 얼마일까요?`,
            answer: total,
            hints: ["넓이는 (계급의 크기) × (도수의 총합)이에요.", "넓이를 계급의 크기로 나눠요."],
            explain: `${why} 도수의 총합은 ${josa(`$${area} \\div ${w} = ${total}$`, "이에요/예요")}.`,
          });
        }
        return numeric({
          prompt: `도수의 총합이 ${total}인 도수분포다각형이 있어요. ${lead}가 ${area}일 때, 계급의 크기는 얼마일까요?`,
          answer: w,
          hints: ["넓이는 (계급의 크기) × (도수의 총합)이에요.", "넓이를 도수의 총합으로 나눠요."],
          explain: `${why} 계급의 크기는 ${josa(`$${area} \\div ${total} = ${w}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "area-to-frequency",
      title: "넓이로 도수 구하기",
      level: 2,
      make: (r) => {
        const w = r.pick([2, 4, 5, 10, 20]);
        const f1 = r.int(2, 12);
        const f2 = r.int(2, 14);
        need(f1 !== f2 && f1 !== w);
        return numeric({
          prompt: `어떤 히스토그램에서 도수가 ${f1}명인 계급의 직사각형의 넓이가 ${josa(w * f1, "이에요/예요")}. 이 히스토그램에서 직사각형의 넓이가 ${w * f2}인 계급의 도수는 몇 명일까요?`,
          answer: f2,
          unit: "명",
          hints: ["직사각형의 넓이는 (계급의 크기) × (도수)예요. 먼저 계급의 크기를 구해요.", "계급의 크기는 모든 직사각형에서 같아요."],
          explain: `계급의 크기는 ${josa(`$${w * f1} \\div ${f1} = ${w}$`, "이에요/예요")}. 넓이가 ${w * f2}인 직사각형의 도수는 $${w * f2} \\div ${w} = ${f2}$(명)이에요.`,
        });
      },
    },
    {
      id: "resize",
      title: "계급의 크기를 바꾸면",
      level: 2,
      make: (r) => {
        const [w1, w2] = r.pick([
          [5, 10],
          [10, 5],
          [10, 20],
          [20, 10],
          [2, 4],
          [4, 2],
          [5, 15],
          [2, 10],
          [10, 2],
          [4, 8],
        ]);
        const total = r.int(18, 45);
        return numeric({
          prompt: `계급의 크기가 ${w1}인 히스토그램의 직사각형 넓이의 합이 ${josa(w1 * total, "이에요/예요")}. 같은 자료를 계급의 크기 ${josa(w2, "으로/로")} 다시 정리해 히스토그램을 그리면 직사각형 넓이의 합은 얼마일까요?`,
          answer: w2 * total,
          hints: ["넓이의 합은 (계급의 크기) × (도수의 총합)이에요. 먼저 도수의 총합을 구해요.", "자료가 같으니 도수의 총합은 그대로예요."],
          explain: `$${w1 * total} = ${w1} \\times (\\text{도수의 총합})$이니 도수의 총합은 ${josa(total, "이에요/예요")}. 계급의 크기가 ${w2}일 때 넓이의 합은 ${josa(`$${w2} \\times ${total} = ${w2 * total}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "true-false",
      title: "히스토그램의 성질 가리기",
      level: 2,
      make: (r) => {
        const f = r.pick(FACTS);
        return pickOne({
          prompt: `다음 설명은 옳을까요?\n\n"${f.s}"`,
          choices: ["옳아요", "옳지 않아요"],
          correct: f.ok ? "옳아요" : "옳지 않아요",
          hints: ["히스토그램에서 직사각형의 가로는 계급의 크기, 세로는 도수예요. 도수분포다각형은 윗변의 가운데 점을 이은 꺾은선이에요."],
          explain: `${f.ok ? "옳아요." : "옳지 않아요."} ${f.why}`,
        });
      },
    },
    {
      id: "percent",
      title: "히스토그램에서 비율 구하기",
      level: 3,
      make: (r) => {
        const total = r.pick([20, 25, 40, 50]);
        const h = histogram(r, total);
        const cut = r.int(1, 4);
        const over = r.bool(0.6);
        const part = over ? h.fs.slice(cut) : h.fs.slice(0, cut);
        const s = sum(part);
        need(part.length >= 2 && (s * 100) % total === 0);
        return numeric({
          prompt: `${h.intro()}${josa(h.ctx.what, "이/가")} ${h.bounds[cut]}${h.ctx.unit} ${over ? "이상" : "미만"}인 학생은 전체의 몇 %일까요?`,
          answer: (s * 100) / total,
          unit: "%",
          hints: ["먼저 전체 학생 수(도수의 총합)를 구해요.", "해당하는 계급의 도수를 더한 뒤, 전체 학생 수로 나누고 100을 곱해요."],
          explain: `전체는 $${h.fs.join(" + ")} = ${total}$(명), 해당하는 학생은 $${part.join(" + ")} = ${s}$(명)이에요. $\\frac{${s}}{${total}} \\times 100 = ${(s * 100) / total}$이니 ${(s * 100) / total}%예요.`,
        });
      },
    },
    {
      id: "torn",
      title: "찢어진 히스토그램",
      level: 3,
      make: (r) => {
        const total = r.int(20, 45);
        const h = histogram(r, total);
        const hide = r.int(0, 4);
        const known = h.fs.filter((_, i) => i !== hide);
        const f = h.fs[hide];
        need(f >= 2);
        return numeric({
          prompt: `${h.intro(hide, true)}히스토그램이 찢어져 '${h.label(hide)}'인 계급의 직사각형이 보이지 않아요. 이 직사각형의 넓이는 얼마일까요?`,
          answer: h.ctx.w * f,
          hints: ["먼저 보이지 않는 계급의 도수를 구해요. 도수를 모두 더하면 전체 학생 수예요.", "직사각형의 넓이는 (계급의 크기) × (도수)예요."],
          explain: `보이는 도수의 합은 $${known.join(" + ")} = ${sum(known)}$이니 보이지 않는 계급의 도수는 $${total} - ${sum(known)} = ${f}$(명)이에요. 계급의 크기가 ${h.ctx.w}이므로 넓이는 ${josa(`$${h.ctx.w} \\times ${f} = ${h.ctx.w * f}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
