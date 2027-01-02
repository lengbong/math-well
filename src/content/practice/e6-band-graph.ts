import type { PracticeSet } from "@/content/types";
import { choice, josa, josaOnly, need, num, numeric, pickOne, rawFrac, sum, type Rng } from "@/lib/practice";

/** 조사 주제: lead는 "…을 조사했어요" 앞에 오는 말, like는 "(항목)을 고른 학생" 꼴을 만드는 말 */
const TOPICS = [
  { lead: "학생들이 좋아하는 급식 메뉴", items: ["떡볶이", "짜장면", "돈가스", "카레"] },
  { lead: "학생들이 좋아하는 계절", items: ["봄", "여름", "가을", "겨울"] },
  { lead: "학생들이 좋아하는 운동", items: ["축구", "피구", "줄넘기", "배드민턴"] },
  { lead: "학생들이 방과 후에 하고 싶은 활동", items: ["독서", "운동", "악기", "그림"] },
  { lead: "학생들이 좋아하는 과일", items: ["딸기", "수박", "포도", "귤"] },
  { lead: "학생들이 기르고 싶은 동물", items: ["강아지", "고양이", "햄스터", "물고기"] },
];
/** 합이 100인 서로 다른 백분율 4개(5의 배수) */
function percents(r: Rng): number[] {
  const a = r.int(2, 9) * 5;
  const b = r.int(1, 7) * 5;
  const c = r.int(1, 6) * 5;
  const d = 100 - a - b - c;
  need(d >= 5 && new Set([a, b, c, d]).size === 4);
  return r.shuffle([a, b, c, d]);
}
/** 학생 수 목록: 전체 t명을 백분율대로 나눈다(자연수가 안 되면 버린다) */
function counts(r: Rng, t: number): number[] {
  const cs = percents(r).map((p) => (p * t) / 100);
  need(cs.every((c) => Number.isInteger(c)));
  return cs;
}
const listPct = (items: string[], ps: number[]) => items.map((it, i) => `${it} ${ps[i]}%`).join(", ");
const listCnt = (items: string[], cs: number[]) => items.map((it, i) => `${it} ${cs[i]}명`).join(", ");

const set: PracticeSet = {
  conceptId: "e6-band-graph",
  templates: [
    {
      id: "count-to-percent",
      title: "자료를 백분율로",
      level: 1,
      make: (r) => {
        const t = r.pick([20, 25, 40, 50]);
        const topic = r.pick(TOPICS);
        const cs = counts(r, t);
        const i = r.int(0, 3);
        const ans = (cs[i] * 100) / t;
        return numeric({
          prompt: `${josa(topic.lead, "을/를")} 조사했더니 ${listCnt(topic.items, cs)}이었어요. 띠그래프로 나타낼 때 ${josa(topic.items[i], "은/는")} 전체의 몇 %일까요?`,
          answer: ans,
          unit: "%",
          hints: ["먼저 조사한 학생이 모두 몇 명인지 더해요.", `${topic.items[i]}의 학생 수를 전체 학생 수로 나눈 다음 100을 곱해요.`],
          explain: `전체는 $${cs.join(" + ")} = ${t}$(명)이에요. ${josa(topic.items[i], "은/는")} $${rawFrac(cs[i], t)} \\times 100 = ${ans}$이니 ${ans}%예요.`,
        });
      },
    },
    {
      id: "read-rank",
      title: "띠그래프 읽기",
      level: 1,
      make: (r) => {
        const topic = r.pick(TOPICS);
        const ps = percents(r);
        const rank = r.int(0, 2);
        const sorted = [...ps].sort((a, b) => b - a);
        const target = [sorted[0], sorted[3], sorted[1]][rank];
        const word = ["가장 많은", "가장 적은", "둘째로 많은"][rank];
        return pickOne({
          prompt: `${josa(topic.lead, "을/를")} 나타낸 띠그래프에서 ${listPct(topic.items, ps)}였어요. ${word} 학생이 고른 것은 무엇일까요?`,
          choices: topic.items,
          correct: topic.items[ps.indexOf(target)],
          hints: ["띠그래프에서는 백분율이 클수록 띠에서 차지하는 길이가 길고, 학생 수도 많아요."],
          explain: `백분율을 큰 것부터 늘어놓으면 ${sorted.map((p) => `${topic.items[ps.indexOf(p)]} ${p}%`).join(", ")}예요. ${word} 학생이 고른 것은 ${topic.items[ps.indexOf(target)]}(${target}%)예요.`,
        });
      },
    },
    {
      id: "missing-percent",
      title: "합계는 늘 100%",
      level: 1,
      make: (r) => {
        const topic = r.pick(TOPICS);
        const ps = percents(r);
        const i = r.int(0, 3);
        const shown = topic.items.map((it, k) => (k === i ? `${it} □%` : `${it} ${ps[k]}%`)).join(", ");
        const known = ps.filter((_, k) => k !== i);
        return numeric({
          prompt: `${josa(topic.lead, "을/를")} 나타낸 띠그래프에서 ${shown}예요. □에 알맞은 수는 얼마일까요?`,
          answer: ps[i],
          unit: "%",
          hints: ["띠그래프에서 모든 항목의 백분율을 더하면 100%예요.", "100에서 아는 백분율 셋을 모두 빼요."],
          explain: `백분율의 합계는 늘 100%예요. 아는 것의 합은 $${known.join(" + ")} = ${sum(known)}$이니 □는 $100 - ${sum(known)} = ${ps[i]}$, 곧 ${ps[i]}%예요.`,
        });
      },
    },
    {
      id: "band-length",
      title: "띠의 길이 정하기",
      level: 2,
      make: (r) => {
        const len = r.pick([10, 20, 25, 40, 50]);
        const p = r.int(1, 15) * 5;
        const topic = r.pick(TOPICS);
        const item = r.pick(topic.items);
        need((len * p) % 100 === 0);
        const ans = (len * p) / 100;
        return numeric({
          prompt: `전체 길이가 ${len} cm인 띠그래프를 그리려고 해요. ${p}%를 차지하는 ${josa(item, "은/는")} 몇 cm로 그려야 할까요?`,
          answer: ans,
          unit: "cm",
          hints: [`띠 전체 ${len} cm가 100%예요.`, `${len} cm의 ${p}%를 구해요. 1%가 몇 cm인지 먼저 구해도 좋아요.`],
          explain: `띠 전체 ${len} cm가 100%이니 1%는 $${len} \\div 100 = ${num(len / 100)}$(cm)예요. ${p}%는 $${num(len / 100)} \\times ${p} = ${ans}$(cm)예요.`,
        });
      },
    },
    {
      id: "percent-to-count",
      title: "백분율로 학생 수 구하기",
      level: 2,
      make: (r) => {
        const t = r.pick([20, 40, 60, 80, 120, 200, 300, 400, 500]);
        const p = r.int(1, 15) * 5;
        const topic = r.pick(TOPICS);
        const item = r.pick(topic.items);
        need((t * p) % 100 === 0 && p !== 50);
        const ans = (t * p) / 100;
        return numeric({
          prompt: `학생 ${t}명에게 물어 만든 띠그래프에서 ${josa(item, "이/가")} ${p}%를 차지해요. ${josa(item, "을/를")} 고른 학생은 몇 명일까요?`,
          answer: ans,
          unit: "명",
          hints: ["띠그래프에는 비율만 있어요. 전체 학생 수에 비율을 곱해요.", `${p}%는 비율로 $${rawFrac(p, 100)}$${josaOnly(p, "이에요/예요")}.`],
          explain: `전체 ${t}명의 ${p}%이니 $${t} \\times ${rawFrac(p, 100)} = ${ans}$(명)이에요.`,
        });
      },
    },
    {
      id: "times",
      title: "몇 배일까?",
      level: 2,
      make: (r) => {
        const topic = r.pick(TOPICS);
        const small = r.int(1, 4) * 5;
        const k = r.int(2, 4);
        const big = small * k;
        const c = r.int(1, 12) * 5;
        const d = 100 - small - big - c;
        need(d >= 5 && new Set([small, big, c, d]).size === 4);
        const order = r.shuffle([0, 1, 2, 3]);
        const ps = [0, 0, 0, 0];
        [big, small, c, d].forEach((p, i) => (ps[order[i]] = p));
        const [B, S] = [topic.items[order[0]], topic.items[order[1]]];
        return numeric({
          prompt: `${josa(topic.lead, "을/를")} 나타낸 띠그래프에서 ${listPct(topic.items, ps)}였어요. ${josa(B, "을/를")} 고른 학생 수는 ${josa(S, "을/를")} 고른 학생 수의 몇 배일까요?`,
          answer: k,
          unit: "배",
          hints: ["같은 띠그래프 안에서는 백분율끼리 견주면 돼요.", `${B}의 백분율을 ${S}의 백분율로 나눠요.`],
          explain: `전체가 같으니 백분율이 몇 배인지 보면 돼요. $${big} \\div ${small} = ${k}$이니 ${k}배예요.`,
        });
      },
    },
    {
      id: "total-changes",
      title: "전체가 바뀌면",
      level: 2,
      make: (r) => {
        const topic = r.pick(TOPICS);
        const [t0, add] = r.pick([
          [20, 5],
          [40, 10],
          [16, 4],
          [45, 5],
          [15, 5],
          [18, 2],
          [30, 10],
        ]);
        const cs = [r.int(2, t0 - 6), r.int(2, t0 - 6), r.int(2, t0 - 6)];
        cs.push(t0 - sum(cs));
        need(cs[3] >= 2 && new Set(cs).size === 4);
        const i = r.int(0, 3);
        const j = r.int(0, 3);
        const t1 = t0 + add;
        const after = cs.map((c, k) => (k === i ? c + add : c));
        need((after[j] * 100) % t1 === 0);
        const ans = (after[j] * 100) / t1;
        const before = (cs[j] * 100) / t0;
        return numeric({
          prompt: `${josa(topic.lead, "을/를")} 조사했더니 ${listCnt(topic.items, cs)}이었어요. ${josa(topic.items[i], "을/를")} 고른 학생만 ${add}명 늘어나면, 띠그래프에서 ${josa(topic.items[j], "은/는")} 전체의 몇 %가 될까요?`,
          answer: ans,
          unit: "%",
          hints: [`전체 학생 수도 ${add}명 늘어나요.`, "바뀐 전체 학생 수를 기준량으로 해서 백분율을 다시 구해요."],
          explain:
            `전체는 $${t0} + ${add} = ${t1}$(명)이 돼요. ${josa(topic.items[j], "은/는")} ${after[j]}명이니 $${rawFrac(after[j], t1)} \\times 100 = ${ans}$, 곧 ${ans}%예요. ` +
            (i === j ? "늘어난 학생 수만큼 전체도 함께 늘어난다는 점을 잊지 마세요." : Number.isInteger(before) ? `학생 수는 그대로인데 전체가 커져서 ${before}%에서 ${ans}%로 줄었어요.` : "학생 수는 그대로여도 전체가 커지면 백분율은 줄어요."),
        });
      },
    },
    {
      id: "two-classes",
      title: "백분율과 학생 수",
      level: 3,
      make: (r) => {
        const [n1, n2] = r.sample([20, 25, 40, 50], 2);
        const p1 = r.int(2, 12) * 5;
        const p2 = r.int(2, 12) * 5;
        need(p1 !== p2 && (n1 * p1) % 100 === 0 && (n2 * p2) % 100 === 0);
        const [c1, c2] = [(n1 * p1) / 100, (n2 * p2) / 100];
        need(p1 > p2 !== c1 > c2 && Math.abs(c1 - c2) <= 6);
        const topic = r.pick(TOPICS);
        const item = r.pick(topic.items);
        const diff = Math.abs(c1 - c2);
        const more = c1 > c2 ? "1반" : "2반";
        const less = c1 > c2 ? "2반" : "1반";
        return choice(r, {
          prompt: `1반(${n1}명)과 2반(${n2}명)의 띠그래프에서 ${josa(item, "을/를")} 고른 학생은 1반이 ${p1}%, 2반이 ${p2}%예요. ${josa(item, "을/를")} 고른 학생 수를 견주면 어떻게 될까요?`,
          correct: diff === 0 ? "두 반이 같아요" : `${more}이 ${diff}명 더 많아요`,
          wrong: [diff === 0 ? `${less}이 1명 더 많아요` : `${less}이 ${diff}명 더 많아요`, "두 반이 같아요", `${less}이 ${Math.abs(p1 - p2)}명 더 많아요`, `${more}이 ${diff + 1}명 더 많아요`, `${less}이 ${diff + 2}명 더 많아요`],
          hints: ["백분율이 크다고 학생 수가 꼭 많은 것은 아니에요. 전체 학생 수가 다르니까요.", "반마다 (전체 학생 수) × (비율)로 학생 수를 구해요."],
          explain: `1반은 $${n1} \\times ${rawFrac(p1, 100)} = ${c1}$(명), 2반은 $${n2} \\times ${rawFrac(p2, 100)} = ${c2}$(명)이에요. ${diff === 0 ? "백분율은 달라도 학생 수는 같아요." : `백분율은 ${less}이 더 크지만 학생 수는 ${more}이 ${diff}명 더 많아요.`}`,
        });
      },
    },
    {
      id: "length-to-count",
      title: "띠의 길이로 학생 수 구하기",
      level: 3,
      make: (r) => {
        const len = r.pick([10, 20, 25, 50]);
        const part = r.int(1, len - 1);
        const t = r.pick([20, 40, 50, 100, 200, 300]);
        need((part * 100) % len === 0 && (part * t) % len === 0 && part * 2 !== len && part >= 2 && t !== len);
        const p = (part * 100) / len;
        const ans = (part * t) / len;
        const topic = r.pick(TOPICS);
        const item = r.pick(topic.items);
        return numeric({
          prompt: `전체 길이가 ${len} cm인 띠그래프에서 ${josa(item, "이/가")} 차지하는 부분의 길이는 ${part} cm예요. 조사한 학생이 모두 ${t}명이라면 ${josa(item, "을/를")} 고른 학생은 몇 명일까요?`,
          answer: ans,
          unit: "명",
          hints: [`먼저 ${josa(item, "이/가")} 전체의 몇 %인지 구해요. 띠 전체 ${len} cm가 100%예요.`, "전체 학생 수에 그 비율을 곱해요."],
          explain: `${josa(item, "은/는")} 띠 전체의 $${rawFrac(part, len)} \\times 100 = ${p}$, 곧 ${p}%예요. 학생 수는 $${t} \\times ${rawFrac(p, 100)} = ${ans}$(명)이에요.`,
        });
      },
    },
  ],
};
export default set;
