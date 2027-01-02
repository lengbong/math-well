import type { PracticeSet } from "@/content/types";
import { choice, josa, josaOnly, need, numeric, pickOne, sum, type Rng } from "@/lib/practice";

const asc = (xs: number[]) => [...xs].sort((a, b) => a - b);

/* ───────── 줄기와 잎 그림 ───────── */

interface StemCtx {
  what: string; // 무엇을 잰 자료인지
  unit: string;
  lo: number; // 가장 작은 줄기의 범위
  hi: number;
  more: string; // "많은" / "높은" / "긴" / "무거운"
  less: string;
}
const STEM_CTX: StemCtx[] = [
  { what: "줄넘기 기록", unit: "회", lo: 4, hi: 6, more: "많은", less: "적은" },
  { what: "수학 점수", unit: "점", lo: 5, hi: 6, more: "높은", less: "낮은" },
  { what: "통학 시간", unit: "분", lo: 1, hi: 3, more: "긴", less: "짧은" },
  { what: "윗몸 일으키기 기록", unit: "회", lo: 1, hi: 3, more: "많은", less: "적은" },
  { what: "한 해 동안 읽은 책의 수", unit: "권", lo: 1, hi: 4, more: "많은", less: "적은" },
  { what: "몸무게", unit: " kg", lo: 3, hi: 4, more: "무거운", less: "가벼운" },
];
/** 줄기와 잎 그림 하나: 줄기 3~4개, 줄기마다 잎 2~6개 */
function stemPlot(r: Rng) {
  const ctx = r.pick(STEM_CTX);
  const k = r.pick([3, 4]);
  const s0 = r.int(ctx.lo, ctx.hi);
  const rows = Array.from({ length: k }, (_, i) => {
    const size = i === 0 || i === k - 1 ? r.int(2, 4) : r.int(3, 6);
    const leaves = asc(Array.from({ length: size }, () => r.int(0, 9)));
    return { stem: s0 + i, leaves };
  });
  const data = rows.flatMap((row) => row.leaves.map((l) => row.stem * 10 + l));
  const first = rows[0];
  const key = `${josa(`$${first.stem} \\mid ${first.leaves[0]}$`, "은/는")} ${first.stem * 10 + first.leaves[0]}${ctx.unit}`;
  const md = rows.map((row) => `- $${row.stem} \\mid ${row.leaves.join("\\;\\,")}$`).join("\n");
  const intro = `학생 ${data.length}명의 ${josa(ctx.what, "을/를")} 나타낸 줄기와 잎 그림이에요(${key}).\n\n${md}\n\n`;
  return { ctx, rows, data, intro };
}

/* ───────── 도수분포표 ───────── */

interface TableCtx {
  what: string;
  unit: string;
  who: string;
  starts: number[];
  w: number;
  more: string;
}
const TABLE_CTX: TableCtx[] = [
  { what: "줄넘기 기록", unit: "회", who: "학생", starts: [30, 40, 50], w: 10, more: "많은" },
  { what: "통학 시간", unit: "분", who: "학생", starts: [0, 5, 10], w: 10, more: "긴" },
  { what: "키", unit: " cm", who: "학생", starts: [140, 145, 150], w: 5, more: "큰" },
  { what: "수학 점수", unit: "점", who: "학생", starts: [40, 50], w: 10, more: "높은" },
  { what: "하루 독서 시간", unit: "분", who: "학생", starts: [0, 10, 20], w: 20, more: "긴" },
  { what: "공 던지기 기록", unit: " m", who: "학생", starts: [10, 15, 20], w: 5, more: "좋은" },
  { what: "몸무게", unit: " kg", who: "학생", starts: [35, 40], w: 5, more: "무거운" },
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
function table(r: Rng, total: number, k = 5) {
  const ctx = r.pick(TABLE_CTX);
  const start = r.pick(ctx.starts);
  const fs = freqs(r, k, total);
  const bounds = Array.from({ length: k + 1 }, (_, i) => start + i * ctx.w);
  const label = (i: number) => `${bounds[i]}${ctx.unit} 이상 ${bounds[i + 1]}${ctx.unit} 미만`;
  const lines = (hide = -1) => fs.map((f, i) => `- ${label(i)}: ${i === hide ? "A" : f}명`).join("\n");
  const intro = (hide = -1) => `어느 반 학생 ${total}명의 ${josa(ctx.what, "을/를")} 조사한 도수분포표예요.\n\n${lines(hide)}\n\n`;
  return { ctx, fs, bounds, label, intro };
}

const set: PracticeSet = {
  conceptId: "m1-stem-leaf-frequency",
  templates: [
    {
      id: "read-leaves",
      title: "줄기와 잎 읽기",
      level: 1,
      make: (r) => {
        const ctx = r.pick(STEM_CTX);
        const stem = r.int(ctx.lo, ctx.hi + 3);
        const leaves = asc(r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], r.pick([3, 4])));
        need(!leaves.includes(stem));
        const vals = leaves.map((l) => stem * 10 + l);
        return choice(r, {
          prompt: `${josa(ctx.what, "을/를")} 나타낸 줄기와 잎 그림의 한 줄이 다음과 같아요(${josa(`$${stem} \\mid ${leaves[0]}$`, "은/는")} ${vals[0]}${ctx.unit}).\n\n$$${stem} \\mid ${leaves.join("\\;\\,")}$$\n\n이 줄이 나타내는 변량은 무엇일까요?`,
          correct: vals.join(", "),
          wrong: [[stem, ...leaves].join(", "), leaves.map((l) => l * 10 + stem).join(", "), leaves.join(", "), leaves.map((l) => l * 10).join(", "), leaves.map((l) => stem + l).join(", ")],
          hints: ["세로선 왼쪽의 줄기는 십의 자리, 오른쪽의 잎은 일의 자리 숫자예요.", "줄기 뒤에 잎을 하나씩 이어 붙여요."],
          explain: `줄기 ${stem}에 잎을 하나씩 이어 붙이면 ${josa(`${vals.join(", ")}${ctx.unit}`, "이에요/예요")}. 잎이 ${leaves.length}개이니 변량도 ${leaves.length}개예요.`,
        });
      },
    },
    {
      id: "class-size",
      title: "계급의 크기",
      level: 1,
      make: (r) => {
        const w = r.pick([2, 4, 5, 10, 15, 20, 25]);
        const start = w * r.int(0, 8) + r.pick([0, 0, 100]);
        const b = [0, 1, 2, 3].map((i) => start + i * w);
        return numeric({
          prompt: `도수분포표의 계급이 '${b[0]} 이상 ${b[1]} 미만', '${b[1]} 이상 ${b[2]} 미만', '${b[2]} 이상 ${b[3]} 미만', …이에요. 계급의 크기는 얼마일까요?`,
          answer: w,
          hints: ["계급의 크기는 계급의 너비예요.", "한 계급의 양 끝 값의 차를 구해요."],
          explain: `${josa(`$${b[1]} - ${b[0]} = ${w}$`, "이에요/예요")}. 모든 계급의 너비가 ${josa(w, "으로/로")} 같아요.`,
        });
      },
    },
    {
      id: "boundary",
      title: "경계에 있는 값",
      level: 1,
      make: (r) => {
        const ctx = r.pick(TABLE_CTX);
        const v = r.pick(ctx.starts) + ctx.w * r.int(1, 4);
        const lower = `${v - ctx.w}${ctx.unit} 이상 ${v}${ctx.unit} 미만`;
        const upper = `${v}${ctx.unit} 이상 ${v + ctx.w}${ctx.unit} 미만`;
        return pickOne({
          prompt: `${josa(ctx.what, "을/를")} 계급의 크기가 ${ctx.w}${ctx.unit}인 도수분포표로 정리하려고 해요. ${ctx.what} ${josa(`${v}${ctx.unit}`, "은/는")} 어느 계급에 들어갈까요?`,
          choices: [lower, upper, "두 계급에 모두", "어느 계급에도 안 들어가요"],
          correct: upper,
          hints: ["'이상'은 그 수를 포함하고, '미만'은 포함하지 않아요."],
          explain: `'${lower}'에는 ${josa(`${v}${ctx.unit}`, "이/가")} 들어가지 않아요. '${upper}'은 ${josa(`${v}${ctx.unit}`, "을/를")} 포함하니 이 계급에 들어가요. 경계에 있는 값은 늘 그 수 '이상'인 계급에 들어가요.`,
        });
      },
    },
    {
      id: "stem-count",
      title: "줄기와 잎 그림에서 세기",
      level: 2,
      make: (r) => {
        const p = stemPlot(r);
        const row = r.pick(p.rows.slice(1));
        const t = row.stem * 10 + r.pick([0, 0, 5]);
        const over = r.bool();
        const hit = p.data.filter((x) => (over ? x >= t : x < t));
        need(hit.length >= 2 && hit.length <= p.data.length - 2);
        const byStem = p.rows
          .map((rw) => ({ stem: rw.stem, c: rw.leaves.filter((l) => (over ? rw.stem * 10 + l >= t : rw.stem * 10 + l < t)).length }))
          .filter((x) => x.c > 0);
        return numeric({
          prompt: `${p.intro}${josa(p.ctx.what, "이/가")} ${t}${p.ctx.unit} ${over ? "이상" : "미만"}인 학생은 몇 명일까요?`,
          answer: hit.length,
          unit: "명",
          hints: ["잎 하나가 학생 한 명이에요.", over ? `${t}${p.ctx.unit}도 포함해요. 해당하는 잎의 개수를 줄기마다 세어 더해요.` : `${josa(`${t}${p.ctx.unit}`, "은/는")} 포함하지 않아요. 해당하는 잎의 개수를 줄기마다 세어 더해요.`],
          explain: `해당하는 잎을 줄기마다 세면 ${byStem.map((x) => `줄기 ${x.stem}에서 ${x.c}개`).join(", ")}예요. 모두 ${byStem.length > 1 ? `$${byStem.map((x) => x.c).join(" + ")} = ${hit.length}$(명)` : `${hit.length}명`}이에요.`,
        });
      },
    },
    {
      id: "stem-order",
      title: "줄기와 잎 그림에서 순서 찾기",
      level: 2,
      make: (r) => {
        const p = stemPlot(r);
        const s = asc(p.data);
        const n = s.length;
        const kind = r.pick(["range", "top", "bottom"] as const);
        if (kind === "range") {
          need(s[n - 1] - s[0] > 0);
          return numeric({
            prompt: `${p.intro}${josa(p.ctx.what, "이/가")} 가장 ${p.ctx.more} 학생과 가장 ${p.ctx.less} 학생의 차는 몇 ${p.ctx.unit.trim()}일까요?`,
            answer: s[n - 1] - s[0],
            unit: p.ctx.unit.trim(),
            hints: ["가장 작은 값은 첫 줄의 첫 잎, 가장 큰 값은 마지막 줄의 마지막 잎이에요."],
            explain: `가장 작은 값은 ${s[0]}${p.ctx.unit}, 가장 큰 값은 ${josa(`${s[n - 1]}${p.ctx.unit}`, "이에요/예요")}. 차는 $${s[n - 1]} - ${s[0]} = ${s[n - 1] - s[0]}$(${p.ctx.unit.trim()})예요.`,
          });
        }
        const k = r.int(4, 7);
        const top = kind === "top";
        const picked = top ? s.slice(n - k).reverse() : s.slice(0, k);
        return numeric({
          prompt: `${p.intro}${josa(p.ctx.what, "이/가")} ${top ? p.ctx.more : p.ctx.less} 쪽에서 ${k}번째인 학생의 ${josa(p.ctx.what, "은/는")} 몇 ${p.ctx.unit.trim()}일까요?`,
          answer: picked[k - 1],
          unit: p.ctx.unit.trim(),
          hints: [top ? "마지막 줄의 마지막 잎부터 거꾸로 세어요." : "첫 줄의 첫 잎부터 차례로 세어요.", "같은 값이 여러 번 나와도 잎 하나를 한 명으로 세요."],
          explain: `${top ? "큰" : "작은"} 쪽부터 차례로 ${picked.join(", ")} 순서예요. ${k}번째는 **${picked[k - 1]}${p.ctx.unit}**${josaOnly(`${picked[k - 1]}${p.ctx.unit}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "missing-frequency",
      title: "빠진 도수 구하기",
      level: 2,
      make: (r) => {
        const total = r.int(20, 40);
        const t = table(r, total);
        const hide = r.int(0, 4);
        const known = t.fs.filter((_, i) => i !== hide);
        return numeric({
          prompt: `${t.intro(hide)}A의 값은 얼마일까요?`,
          answer: t.fs[hide],
          unit: "명",
          hints: ["도수를 모두 더하면 전체 학생 수가 돼요.", "전체 학생 수에서 아는 도수를 모두 빼요."],
          explain: `아는 도수의 합은 $${known.join(" + ")} = ${sum(known)}$(명)이에요. 전체가 ${total}명이니 $A = ${total} - ${sum(known)} = ${t.fs[hide]}$(명)이에요.`,
        });
      },
    },
    {
      id: "count-class",
      title: "자료에서 도수 세기",
      level: 2,
      make: (r) => {
        const ctx = r.pick(TABLE_CTX.filter((c) => c.w >= 10));
        const lo = r.pick(ctx.starts) + ctx.w * r.int(1, 2);
        const hi = lo + ctx.w;
        const n = r.int(10, 12);
        const inside = Array.from({ length: r.int(2, 4) }, () => r.int(lo + 1, hi - 1));
        const outside = Array.from({ length: n - inside.length - 2 }, () => (r.bool() ? r.int(Math.max(0, lo - ctx.w), lo - 1) : r.int(hi + 1, hi + ctx.w)));
        const withLo = r.bool(0.7);
        const data = r.shuffle([...inside, ...outside, hi, withLo ? lo : r.int(lo + 1, hi - 1)]);
        const hit = data.filter((x) => x >= lo && x < hi);
        return numeric({
          prompt: `학생 ${n}명의 ${ctx.what}(${ctx.unit.trim()})${josaOnly(ctx.what, "이에요/예요")}.\n\n$${data.join(", ")}$\n\n이 자료를 도수분포표로 정리할 때, '${lo}${ctx.unit} 이상 ${hi}${ctx.unit} 미만'인 계급의 도수는 몇 명일까요?`,
          answer: hit.length,
          unit: "명",
          hints: [`${lo} 이상이고 ${hi} 미만인 값을 하나씩 표시하며 세어요.`, "경계에 있는 값을 조심해요. '이상'은 포함, '미만'은 포함하지 않아요."],
          explain: `이 계급에 들어가는 값은 ${asc(hit).join(", ")}의 ${hit.length}개예요. ${josa(`${hi}${ctx.unit}`, "은/는")} '${hi}${ctx.unit} 미만'이 아니라서 다음 계급에 들어가요.`,
        });
      },
    },
    {
      id: "table-count",
      title: "도수분포표 읽기",
      level: 2,
      make: (r) => {
        const total = r.int(20, 40);
        const t = table(r, total);
        const cut = r.int(1, 4);
        const over = r.bool();
        const part = over ? t.fs.slice(cut) : t.fs.slice(0, cut);
        need(part.length >= 2);
        const u = t.ctx.unit;
        return numeric({
          prompt: `${t.intro()}${josa(t.ctx.what, "이/가")} ${t.bounds[cut]}${u} ${over ? "이상" : "미만"}인 학생은 몇 명일까요?`,
          answer: sum(part),
          unit: "명",
          hints: [`${t.bounds[cut]}${u} ${over ? "이상" : "미만"}인 계급을 모두 찾아요.`, "찾은 계급의 도수를 더해요."],
          explain: `해당하는 계급은 ${over ? `'${t.label(cut)}'부터 마지막 계급까지` : `첫 계급부터 '${t.label(cut - 1)}'까지`} ${part.length}개예요. 도수를 더하면 $${part.join(" + ")} = ${sum(part)}$(명)이에요.`,
        });
      },
    },
    {
      id: "percent",
      title: "전체의 몇 %?",
      level: 3,
      make: (r) => {
        const total = r.pick([20, 25, 40, 50]);
        const t = table(r, total);
        const i = r.int(0, 3);
        const s = t.fs[i] + t.fs[i + 1];
        need((s * 100) % total === 0);
        const u = t.ctx.unit;
        return numeric({
          prompt: `${t.intro()}${josa(t.ctx.what, "이/가")} ${t.bounds[i]}${u} 이상 ${t.bounds[i + 2]}${u} 미만인 학생은 전체의 몇 %일까요?`,
          answer: (s * 100) / total,
          unit: "%",
          hints: ["해당하는 두 계급의 도수를 더해요.", "(해당하는 학생 수) ÷ (전체 학생 수) × 100을 계산해요."],
          explain: `두 계급의 도수를 더하면 $${t.fs[i]} + ${t.fs[i + 1]} = ${s}$(명)이에요. $\\frac{${s}}{${total}} \\times 100 = ${(s * 100) / total}$이니 ${(s * 100) / total}%예요.`,
        });
      },
    },
    {
      id: "kth-class",
      title: "몇 번째 학생이 속한 계급",
      level: 3,
      make: (r) => {
        const total = r.int(20, 40);
        const t = table(r, total);
        const k = r.int(3, 15);
        // 값이 큰 쪽부터 세기
        let acc = 0;
        let at = -1;
        const steps: string[] = [];
        for (let i = 4; i >= 0; i--) {
          acc += t.fs[i];
          steps.push(`${t.bounds[i]}${t.ctx.unit} 이상인 학생은 ${acc}명`);
          if (acc >= k) {
            at = i;
            break;
          }
        }
        need(at >= 0 && at <= 3 && acc !== k);
        return pickOne({
          prompt: `${t.intro()}${josa(t.ctx.what, "이/가")} ${t.ctx.more} 쪽에서 ${k}번째인 학생이 속하는 계급은 어느 것일까요?`,
          choices: [0, 1, 2, 3, 4].map((i) => t.label(i)),
          correct: t.label(at),
          hints: ["값이 큰 마지막 계급부터 도수를 차례로 더해 가요.", `더한 값이 처음으로 ${k} 이상이 되는 계급을 찾아요.`],
          explain: `값이 큰 계급부터 도수를 더하면 ${steps.join(", ")}이에요. 그래서 ${k}번째 학생은 '${t.label(at)}'인 계급에 속해요.`,
        });
      },
    },
  ],
};
export default set;
