import type { PracticeSet } from "@/content/types";
import { comma, josa, josaOnly, need, numeric, pickOne, rawFrac, type Rng } from "@/lib/practice";

const TOPICS = [
  { lead: "학생들의 등교 방법", items: ["걸어서", "자전거", "버스", "자동차"] },
  { lead: "학생들이 쉬는 시간에 주로 하는 일", items: ["이야기", "독서", "공놀이", "그림"] },
  { lead: "학생들이 좋아하는 운동", items: ["축구", "피구", "줄넘기", "배드민턴"] },
  { lead: "학생들이 좋아하는 과목", items: ["체육", "수학", "과학", "음악"] },
  { lead: "학생들이 가고 싶은 체험 학습 장소", items: ["놀이공원", "박물관", "과학관", "동물원"] },
];
const SPENDING = ["간식", "저축", "학용품", "선물", "책"];
/** 합이 100인 서로 다른 백분율 4개(5의 배수) */
function percents(r: Rng): number[] {
  const a = r.int(2, 9) * 5;
  const b = r.int(1, 7) * 5;
  const c = r.int(1, 6) * 5;
  const d = 100 - a - b - c;
  need(d >= 5 && new Set([a, b, c, d]).size === 4);
  return r.shuffle([a, b, c, d]);
}
function counts(r: Rng, t: number): number[] {
  const cs = percents(r).map((p) => (p * t) / 100);
  need(cs.every((c) => Number.isInteger(c)));
  return cs;
}
const listPct = (items: string[], ps: number[]) => items.map((it, i) => `${it} ${ps[i]}%`).join(", ");
const listCnt = (items: string[], cs: number[]) => items.map((it, i) => `${it} ${cs[i]}명`).join(", ");

/** 나타내려는 내용과 알맞은 그래프 */
const GRAPHS = ["막대그래프", "꺾은선그래프", "원그래프"];
const WHY = [
  "항목별 수량이 많고 적음을 견줄 때는 막대그래프가 알맞아요.",
  "시간에 따라 변하는 모습을 볼 때는 꺾은선그래프가 알맞아요.",
  "전체에 대한 각 부분의 비율을 볼 때는 원그래프(또는 띠그래프)가 알맞아요.",
];
const USES: [string, number][] = [
  ["한 달 동안 매일 잰 낮 기온이 어떻게 변했는지", 1],
  ["1년 동안 달마다 잰 내 키가 어떻게 변했는지", 1],
  ["하루 동안 시각마다 잰 교실 온도가 어떻게 변했는지", 1],
  ["5년 동안 해마다 우리 학교 학생 수가 어떻게 변했는지", 1],
  ["반별 안경 쓴 학생 수가 얼마나 많고 적은지", 0],
  ["우리 모둠 친구들의 줄넘기 횟수가 얼마나 많고 적은지", 0],
  ["학년별 도서 대출 권수가 얼마나 많고 적은지", 0],
  ["마을별 쓰레기 배출량이 얼마나 많고 적은지", 0],
  ["우리 반 학생들이 좋아하는 과목이 전체에서 차지하는 비율", 2],
  ["한 달 용돈의 쓰임새가 전체에서 차지하는 비율", 2],
  ["우리 학교 학생들의 등교 방법이 전체에서 차지하는 비율", 2],
  ["재활용품의 종류가 전체에서 차지하는 비율", 2],
];

const set: PracticeSet = {
  conceptId: "e6-pie-graph",
  templates: [
    {
      id: "count-to-percent",
      title: "원그래프에서 차지하는 비율",
      level: 1,
      make: (r) => {
        const t = r.pick([20, 25, 40, 50]);
        const topic = r.pick(TOPICS);
        const cs = counts(r, t);
        const i = r.int(0, 3);
        const ans = (cs[i] * 100) / t;
        return numeric({
          prompt: `${josa(topic.lead, "을/를")} 조사했더니 ${listCnt(topic.items, cs)}이었어요. 원그래프에서 '${topic.items[i]}'${josaOnly(topic.items[i], "은/는")} 몇 %를 차지할까요?`,
          answer: ans,
          unit: "%",
          hints: ["먼저 조사한 학생이 모두 몇 명인지 더해요.", "그 항목의 학생 수를 전체 학생 수로 나눈 다음 100을 곱해요."],
          explain: `전체는 $${cs.join(" + ")} = ${t}$(명)이에요. '${topic.items[i]}'${josaOnly(topic.items[i], "은/는")} $${rawFrac(cs[i], t)} \\times 100 = ${ans}$이니 ${ans}%예요.`,
        });
      },
    },
    {
      id: "fraction-of-circle",
      title: "원의 몇 분의 몇",
      level: 1,
      make: (r) => {
        const [n, d] = r.pick([
          [1, 2],
          [1, 4],
          [3, 4],
          [1, 5],
          [2, 5],
          [3, 5],
          [1, 10],
          [3, 10],
          [7, 10],
          [1, 20],
          [3, 20],
          [7, 20],
        ]);
        const item = r.pick(SPENDING);
        const ans = (n * 100) / d;
        return numeric({
          prompt: `용돈의 쓰임을 나타낸 원그래프에서 ${josa(item, "이/가")} 원의 $${rawFrac(n, d)}$${josaOnly(n, "을/를")} 차지해요. ${josa(item, "은/는")} 몇 %일까요?`,
          answer: ans,
          unit: "%",
          hints: ["원 전체가 100%예요.", `100%의 $${rawFrac(n, d)}$${josaOnly(n, "이/가")} 얼마인지 구해요.`],
          explain: `원 전체가 100%이니 $100 \\times ${rawFrac(n, d)} = ${ans}$, 곧 ${ans}%예요.${d === 2 ? " 반원은 50%예요." : d === 4 && n === 1 ? " 원의 4분의 1은 25%예요." : ""}`,
        });
      },
    },
    {
      id: "choose-graph",
      title: "알맞은 그래프 고르기",
      level: 1,
      make: (r) => {
        const [use, k] = r.pick(USES);
        return pickOne({
          prompt: `'${use}'${k === 2 ? "을" : "를"} 나타내려고 해요. 가장 알맞은 그래프는 무엇일까요?`,
          choices: GRAPHS,
          correct: GRAPHS[k],
          hints: ["많고 적음을 견주는지, 시간에 따른 변화를 보는지, 전체에 대한 비율을 보는지 생각해요."],
          explain: WHY[k],
        });
      },
    },
    {
      id: "percent-to-money",
      title: "백분율로 금액 구하기",
      level: 2,
      make: (r) => {
        const total = r.int(2, 10) * 5000;
        const p = r.int(1, 12) * 5;
        const item = r.pick(SPENDING);
        need(p !== 50);
        const ans = (total * p) / 100;
        return numeric({
          prompt: `한 달 용돈 ${comma(total)}원의 쓰임을 원그래프로 나타냈더니 ${josa(item, "이/가")} ${p}%였어요. ${item}에 쓴 돈은 얼마일까요?`,
          answer: ans,
          unit: "원",
          hints: [`용돈의 1%는 ${comma(total / 100)}원이에요.`, `1%에 해당하는 금액에 ${josa(p, "을/를")} 곱해요.`],
          explain: `용돈의 1%는 $${total} \\div 100 = ${total / 100}$(원)이에요. ${p}%는 $${total / 100} \\times ${p} = ${ans}$(원)이에요.`,
        });
      },
    },
    {
      id: "scale-all",
      title: "자료가 모두 몇 배가 되면",
      level: 2,
      make: (r) => {
        const t = r.pick([20, 25, 40, 50]);
        const topic = r.pick(TOPICS);
        const cs = counts(r, t);
        const k = r.pick([2, 3, 4, 5, 10]);
        const i = r.int(0, 3);
        const ans = (cs[i] * 100) / t;
        return numeric({
          prompt: `${josa(topic.lead, "을/를")} 조사했더니 ${listCnt(topic.items, cs)}이었어요. 모든 항목의 학생 수가 똑같이 ${k}배가 되면, 원그래프에서 '${topic.items[i]}'${josaOnly(topic.items[i], "은/는")} 몇 %를 차지할까요?`,
          answer: ans,
          unit: "%",
          hints: [`모든 항목이 ${k}배가 되면 전체도 ${k}배가 돼요.`, "원그래프는 비율만 보여 줘요. 비율이 달라지는지 생각해 봐요."],
          explain: `'${topic.items[i]}'${josaOnly(topic.items[i], "은/는")} ${cs[i] * k}명, 전체는 ${t * k}명이 되어 $${rawFrac(cs[i] * k, t * k)} \\times 100 = ${ans}$, 곧 ${ans}%예요. 모든 항목이 똑같이 ${k}배가 되면 비율은 그대로라서 원그래프의 모양도 그대로예요.`,
        });
      },
    },
    {
      id: "rest-count",
      title: "나머지 항목의 학생 수",
      level: 2,
      make: (r) => {
        const t = r.pick([20, 40, 60, 80, 100, 200]);
        const topic = r.pick(TOPICS);
        const ps = percents(r);
        const rest = ps[3];
        need((t * rest) % 100 === 0);
        const known = ps.slice(0, 3);
        const ans = (t * rest) / 100;
        return numeric({
          prompt: `${josa(topic.lead, "을/를")} 나타낸 원그래프에서 ${listPct(topic.items.slice(0, 3), known)}이고 나머지는 모두 '${topic.items[3]}'에 해당해요. 조사한 학생이 ${t}명이라면 '${topic.items[3]}'${josaOnly(topic.items[3], "은/는")} 몇 명일까요?`,
          answer: ans,
          unit: "명",
          hints: ["원그래프 전체는 100%예요. 먼저 나머지 항목이 몇 %인지 구해요.", "전체 학생 수에 그 비율을 곱해요."],
          explain: `나머지는 $100 - (${known.join(" + ")}) = ${rest}$, 곧 ${rest}%예요. 학생 수는 $${t} \\times ${rawFrac(rest, 100)} = ${ans}$(명)이에요.`,
        });
      },
    },
    {
      id: "quarter-compare",
      title: "4분의 1보다 넓은 부분",
      level: 2,
      make: (r) => {
        const topic = r.pick(TOPICS);
        const ps = percents(r);
        need(!ps.includes(25));
        const big = ps.filter((p) => p > 25);
        return numeric({
          prompt: `${josa(topic.lead, "을/를")} 나타낸 원그래프에서 ${listPct(topic.items, ps)}예요. 원의 $\\frac{1}{4}$보다 넓은 부분을 차지하는 항목은 몇 개일까요?`,
          answer: big.length,
          unit: "개",
          hints: ["원의 4분의 1은 몇 %일까요?", "25%보다 큰 항목을 세어 봐요."],
          explain: `원의 $\\frac{1}{4}$은 25%예요. 25%보다 큰 것은 ${topic.items.filter((_, i) => ps[i] > 25).map((it) => `${it}(${ps[topic.items.indexOf(it)]}%)`).join(", ")}${big.length === 1 ? "뿐이에요" : "예요"}. 그래서 ${big.length}개예요.`,
        });
      },
    },
    {
      id: "can-we-tell",
      title: "비율만 보고 알 수 있을까?",
      level: 3,
      make: (r) => {
        const topic = r.pick(TOPICS);
        const item = r.pick(topic.items);
        const [n1, n2] = r.sample([20, 25, 40, 50], 2);
        const p1 = r.int(2, 12) * 5;
        const p2 = r.int(2, 12) * 5;
        need(p1 !== p2 && (n1 * p1) % 100 === 0 && (n2 * p2) % 100 === 0);
        const [c1, c2] = [(n1 * p1) / 100, (n2 * p2) / 100];
        const known = r.bool(0.75);
        need(!known || p1 > p2 !== c1 > c2);
        const choices = ["우리 반", "옆 반", "두 반이 같아요", "전체 학생 수를 몰라서 알 수 없어요"];
        return pickOne({
          prompt: known
            ? `원그래프에서 '${item}'의 비율이 우리 반(전체 ${n1}명)은 ${p1}%, 옆 반(전체 ${n2}명)은 ${p2}%예요. '${item}'에 해당하는 학생이 더 많은 반은 어디일까요?`
            : `원그래프에서 '${item}'의 비율이 우리 반은 ${p1}%, 옆 반은 ${p2}%예요. 두 반의 전체 학생 수는 적혀 있지 않아요. '${item}'에 해당하는 학생이 더 많은 반은 어디일까요?`,
          choices,
          correct: choices[!known ? 3 : c1 > c2 ? 0 : c1 < c2 ? 1 : 2],
          hints: ["원그래프는 비율만 보여 줘요. 학생 수를 알려면 무엇이 더 필요할까요?", "(학생 수) = (전체 학생 수) × (비율)이에요."],
          explain: known
            ? `우리 반은 $${n1} \\times ${rawFrac(p1, 100)} = ${c1}$(명), 옆 반은 $${n2} \\times ${rawFrac(p2, 100)} = ${c2}$(명)이에요. ${c1 === c2 ? "비율은 달라도 학생 수는 같아요." : `비율은 ${p1 > p2 ? "우리 반" : "옆 반"}이 더 크지만 학생 수는 ${c1 > c2 ? "우리 반" : "옆 반"}이 더 많아요.`}`
            : "원그래프는 전체에 대한 비율만 보여 줘요. 전체 학생 수를 모르면 비율이 더 큰 반의 학생 수가 더 많은지 알 수 없어요. 그래프를 읽을 때는 몇 명을 조사했는지부터 확인해요.",
        });
      },
    },
    {
      id: "money-difference",
      title: "두 항목의 금액 차",
      level: 3,
      make: (r) => {
        const total = r.int(2, 10) * 5000;
        const [a, b] = r.sample(SPENDING, 2);
        const p1 = r.int(3, 11) * 5;
        const p2 = r.int(1, 8) * 5;
        need(p1 > p2 && p1 + p2 <= 90);
        const diff = (total * (p1 - p2)) / 100;
        const [m1, m2] = [(total * p1) / 100, (total * p2) / 100];
        return numeric({
          prompt: `한 달 용돈 ${comma(total)}원의 쓰임을 나타낸 원그래프에서 ${josa(a, "은/는")} ${p1}%, ${josa(b, "은/는")} ${p2}%예요. ${a}에 쓴 돈은 ${b}에 쓴 돈보다 얼마나 더 많을까요?`,
          answer: diff,
          unit: "원",
          hints: ["두 항목에 쓴 돈을 각각 구해서 빼요.", `백분율의 차 ${p1 - p2}%에 해당하는 금액을 구해도 돼요.`],
          explain: `${a}에 쓴 돈은 $${total} \\times ${rawFrac(p1, 100)} = ${m1}$(원), ${b}에 쓴 돈은 $${total} \\times ${rawFrac(p2, 100)} = ${m2}$(원)이에요. 차는 $${m1} - ${m2} = ${diff}$(원)이에요.`,
        });
      },
    },
  ],
};
export default set;
