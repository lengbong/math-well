import type { PracticeSet } from "@/content/types";
import { josaOnly, need, num, numeric, round } from "@/lib/practice";

const seg = (s: string) => `\\overline{${s}}`;
const cm = (x: number) => `${num(x)}\\text{ cm}`;
const cm2 = (x: number) => `${num(x)}\\text{ cm}^2`;
const MID = "$\\triangle ABC$에서 두 변 $AB$, $AC$의 중점을 각각 M, N이라고 해요.";
/** 중선: 꼭짓점, 대변의 중점 이름, 대변 */
const MEDIANS = [
  { v: "A", m: "D", side: "BC" },
  { v: "B", m: "E", side: "CA" },
  { v: "C", m: "F", side: "AB" },
];

const set: PracticeSet = {
  conceptId: "m2-midpoint-centroid",
  templates: [
    {
      id: "mid-segment",
      title: "두 변의 중점을 이은 선분",
      level: 1,
      make: (r) => {
        const askMN = r.bool();
        if (askMN) {
          const k = r.int(3, 24);
          return numeric({
            prompt: `${MID} $${seg("BC")} = ${cm(2 * k)}$일 때 $${seg("MN")}$의 길이는 몇 cm일까요?`,
            answer: k,
            unit: "cm",
            hints: ["두 변의 중점을 이은 선분은 나머지 한 변과 평행하고, 길이는 그 절반이에요."],
            explain: `$${seg("MN")} = \\frac{1}{2}${seg("BC")}$이므로 $${seg("MN")} = \\frac{1}{2} \\times ${2 * k} = ${k}\\text{ (cm)}$예요.`,
          });
        }
        const mn = r.int(5, 40) / 2;
        return numeric({
          prompt: `${MID} $${seg("MN")} = ${cm(mn)}$일 때 $${seg("BC")}$의 길이는 몇 cm일까요?`,
          answer: round(2 * mn),
          unit: "cm",
          hints: ["$\\overline{MN}$은 $\\overline{BC}$의 절반이에요. 거꾸로 $\\overline{BC}$는 $\\overline{MN}$의 몇 배일까요?"],
          explain: `$${seg("MN")} = \\frac{1}{2}${seg("BC")}$이므로 $${seg("BC")} = 2 \\times ${num(mn)} = ${num(2 * mn)}\\text{ (cm)}$예요.`,
        });
      },
    },
    {
      id: "centroid-split",
      title: "중선 위의 무게중심",
      level: 1,
      make: (r) => {
        const md = r.pick(MEDIANS);
        const k = r.int(2, 14);
        const askLong = r.bool();
        const ask = askLong ? `${md.v}G` : `G${md.m}`;
        return numeric({
          prompt: `$\\triangle ABC$의 무게중심을 G라고 해요. 중선 $${md.v}${md.m}$의 길이가 ${3 * k} cm일 때 $${seg(ask)}$의 길이는 몇 cm일까요?`,
          answer: askLong ? 2 * k : k,
          unit: "cm",
          hints: [`무게중심은 중선을 꼭짓점으로부터 $2 : 1$로 나눠요. $${seg(`${md.v}G`)} : ${seg(`G${md.m}`)} = 2 : 1$이에요.`, "긴 쪽이 꼭짓점 쪽이에요."],
          explain: askLong
            ? `$${seg(`${md.v}G`)} : ${seg(`G${md.m}`)} = 2 : 1$이므로 $${seg(ask)}$는 중선 전체의 $\\frac{2}{3}$예요. $${3 * k} \\times \\frac{2}{3} = ${2 * k}\\text{ (cm)}$예요.`
            : `$${seg(`${md.v}G`)} : ${seg(`G${md.m}`)} = 2 : 1$이므로 $${seg(ask)}$는 중선 전체의 $\\frac{1}{3}$이에요. $${3 * k} \\times \\frac{1}{3} = ${k}\\text{ (cm)}$예요.`,
        });
      },
    },
    {
      id: "midpoint-converse",
      title: "중점을 지나는 평행선",
      level: 1,
      make: (r) => {
        const a = r.int(3, 15);
        const b = r.int(3, 15);
        need(a !== b);
        const v = r.pick([
          { ask: "AN", ans: a, why: `N은 변 $AC$의 중점이에요. $${seg("AN")} = \\frac{1}{2} \\times ${2 * a} = ${a}\\text{ (cm)}$예요.` },
          { ask: "NC", ans: a, why: `N은 변 $AC$의 중점이에요. $${seg("NC")} = \\frac{1}{2} \\times ${2 * a} = ${a}\\text{ (cm)}$예요.` },
          { ask: "MN", ans: b, why: `N은 변 $AC$의 중점이에요. M, N이 두 변의 중점이므로 $${seg("MN")} = \\frac{1}{2}${seg("BC")} = \\frac{1}{2} \\times ${2 * b} = ${b}\\text{ (cm)}$예요.` },
        ]);
        return numeric({
          prompt: `$\\triangle ABC$에서 변 $AB$의 중점 M을 지나고 변 $BC$에 평행한 직선이 변 $AC$와 만나는 점을 N이라고 해요. $${seg("AC")} = ${cm(2 * a)}$, $${seg("BC")} = ${cm(2 * b)}$일 때 $${seg(v.ask)}$의 길이는 몇 cm일까요?`,
          answer: v.ans,
          unit: "cm",
          hints: ["한 변의 중점을 지나고 다른 한 변에 평행한 직선은 나머지 변의 어디를 지날까요?", "N이 변 $AC$의 중점이면 $\\overline{MN}$은 두 변의 중점을 이은 선분이에요."],
          explain: `한 변의 중점을 지나고 다른 한 변에 평행한 직선은 나머지 변의 중점을 지나요. ${v.why}`,
        });
      },
    },
    {
      id: "centroid-reverse",
      title: "무게중심으로 중선의 길이 구하기",
      level: 2,
      make: (r) => {
        const md = r.pick(MEDIANS);
        const k = r.int(2, 14);
        const long = `${md.v}G`;
        const short = `G${md.m}`;
        const whole = `${md.v}${md.m}`;
        const v = r.pick([
          { given: long, gv: 2 * k, ask: whole, ans: 3 * k, why: `$${seg(short)} = ${2 * k} \\div 2 = ${k}$이므로 중선의 길이는 $${2 * k} + ${k} = ${3 * k}\\text{ (cm)}$예요.` },
          { given: long, gv: 2 * k, ask: short, ans: k, why: `$${seg(short)}$는 $${seg(long)}$의 절반이므로 $${2 * k} \\div 2 = ${k}\\text{ (cm)}$예요.` },
          { given: short, gv: k, ask: whole, ans: 3 * k, why: `$${seg(long)} = 2 \\times ${k} = ${2 * k}$이므로 중선의 길이는 $${2 * k} + ${k} = ${3 * k}\\text{ (cm)}$예요.` },
          { given: short, gv: k, ask: long, ans: 2 * k, why: `$${seg(long)}$는 $${seg(short)}$의 2배이므로 $2 \\times ${k} = ${2 * k}\\text{ (cm)}$예요.` },
        ]);
        return numeric({
          prompt: `$\\triangle ABC$의 무게중심을 G, 변 $${md.side}$의 중점을 ${md.m}라고 해요. $${seg(v.given)} = ${cm(v.gv)}$일 때 $${seg(v.ask)}$의 길이는 몇 cm일까요?`,
          answer: v.ans,
          unit: "cm",
          hints: [`선분 $${whole}$는 중선이고, 무게중심 G는 이 중선 위에 있어요.`, `$${seg(long)} : ${seg(short)} = 2 : 1$이에요.`],
          explain: `무게중심은 중선을 꼭짓점으로부터 $2 : 1$로 나누므로 $${seg(long)} : ${seg(short)} = 2 : 1$이에요. ${v.why}`,
        });
      },
    },
    {
      id: "medial-perimeter",
      title: "세 중점을 이은 삼각형의 둘레",
      level: 2,
      make: (r) => {
        const a = r.int(5, 18);
        const b = r.int(5, 18);
        const c = r.int(5, 18);
        const total = a + b + c;
        need(new Set([a, b, c]).size === 3 && total % 2 === 0 && a + b > c && b + c > a && c + a > b);
        const forward = r.bool(0.7);
        if (forward) {
          return numeric({
            prompt: `$\\triangle ABC$에서 $${seg("AB")} = ${cm(a)}$, $${seg("BC")} = ${cm(b)}$, $${seg("CA")} = ${cm(c)}$예요. 세 변의 중점을 이어서 만든 삼각형의 둘레의 길이는 몇 cm일까요?`,
            answer: total / 2,
            unit: "cm",
            hints: ["중점을 이은 선분 하나하나는 마주 보는 변의 절반이에요.", "세 변이 모두 절반이 되면 둘레도 절반이 돼요."],
            explain: `세 변의 길이가 각각 $\\frac{${a}}{2}$, $\\frac{${b}}{2}$, $\\frac{${c}}{2}$이므로 둘레는 $\\frac{${a} + ${b} + ${c}}{2} = \\frac{${total}}{2} = ${total / 2}\\text{ (cm)}$예요.`,
          });
        }
        return numeric({
          prompt: `어떤 삼각형의 세 변의 중점을 이어서 만든 삼각형의 세 변의 길이가 ${a} cm, ${b} cm, ${c} cm예요. 처음 삼각형의 둘레의 길이는 몇 cm일까요?`,
          answer: 2 * total,
          unit: "cm",
          hints: ["중점을 이은 선분은 처음 삼각형의 변의 절반이에요.", "처음 삼각형의 변은 이 선분들의 2배예요."],
          explain: `중점을 이어 만든 삼각형의 둘레는 $${a} + ${b} + ${c} = ${total}\\text{ (cm)}$예요. 처음 삼각형의 변은 각각 그 2배이므로 둘레는 $2 \\times ${total} = ${2 * total}\\text{ (cm)}$예요.`,
        });
      },
    },
    {
      id: "parallel-angle",
      title: "중점을 이은 선분과 각",
      level: 2,
      make: (r) => {
        const a = r.int(7, 20) * 5 + r.pick([0, 2, 3]);
        const b = r.int(7, 16) * 5 + r.pick([0, 1, 4]);
        const c = 180 - a - b;
        need(c >= 25 && new Set([a, b, c]).size === 3);
        const v = r.pick([
          { given: `$\\angle A = ${a}°$, $\\angle C = ${c}°$`, ask: "AMN", ans: b, why: `$\\angle B = 180° - (${a}° + ${c}°) = ${b}°$예요. $\\angle AMN$과 $\\angle B$는 동위각이므로 $\\angle AMN = ${b}°$예요.` },
          { given: `$\\angle A = ${a}°$, $\\angle B = ${b}°$`, ask: "ANM", ans: c, why: `$\\angle C = 180° - (${a}° + ${b}°) = ${c}°$예요. $\\angle ANM$과 $\\angle C$는 동위각이므로 $\\angle ANM = ${c}°$예요.` },
          { given: `$\\angle B = ${b}°$, $\\angle C = ${c}°$`, ask: "AMN", ans: b, why: `$\\angle AMN$과 $\\angle B$는 동위각이므로 $\\angle AMN = ${b}°$예요. $\\angle C$의 크기는 쓰지 않아도 돼요.` },
          { given: `$\\angle A = ${a}°$, $\\angle B = ${b}°$`, ask: "BMN", ans: 180 - b, why: `$\\angle AMN$과 $\\angle B$는 동위각이므로 $\\angle AMN = ${b}°$예요. $\\angle BMN = 180° - ${b}° = ${180 - b}°$예요.` },
        ]);
        return numeric({
          prompt: `${MID} ${v.given}일 때 $\\angle ${v.ask}$은 몇 도일까요?`,
          answer: v.ans,
          unit: "°",
          hints: ["두 변의 중점을 이은 선분은 나머지 한 변과 평행해요. $\\overline{MN} \\parallel \\overline{BC}$예요.", "평행한 두 직선이 다른 한 직선과 만날 때 동위각의 크기는 같아요."],
          explain: `M, N이 두 변의 중점이므로 $${seg("MN")} \\parallel ${seg("BC")}$예요. ${v.why}`,
        });
      },
    },
    {
      id: "centroid-area",
      title: "무게중심과 넓이",
      level: 2,
      make: (r) => {
        const t = r.int(2, 15);
        const S = 6 * t;
        const tri = r.pick(["GBC", "GAB", "GCA"]);
        const v = r.pick([
          { given: `$\\triangle ABC$의 넓이가 $${cm2(S)}$`, ask: `$\\triangle ${tri}$의 넓이`, ans: 2 * t, why: `$\\triangle GAB$, $\\triangle GBC$, $\\triangle GCA$의 넓이는 모두 전체의 $\\frac{1}{3}$이에요. $${S} \\times \\frac{1}{3} = ${2 * t}\\text{ (cm}^2)$예요.` },
          { given: `$\\triangle ${tri}$의 넓이가 $${cm2(2 * t)}$`, ask: "$\\triangle ABC$의 넓이", ans: S, why: `$\\triangle ${tri}$의 넓이는 전체의 $\\frac{1}{3}$이에요. 그래서 전체 넓이는 $3 \\times ${2 * t} = ${S}\\text{ (cm}^2)$예요.` },
          { given: `$\\triangle ABC$의 넓이가 $${cm2(S)}$`, ask: "세 중선이 삼각형을 나눈 여섯 조각 가운데 한 조각의 넓이", ans: t, why: `세 중선은 삼각형을 넓이가 같은 여섯 조각으로 나눠요. 한 조각은 $${S} \\div 6 = ${t}\\text{ (cm}^2)$예요.` },
          { given: `$\\triangle ABC$의 넓이가 $${cm2(S)}$`, ask: "중선 $AD$가 나눈 $\\triangle ABD$의 넓이", ans: 3 * t, why: `중선은 삼각형의 넓이를 이등분해요. $\\triangle ABD$의 넓이는 $${S} \\div 2 = ${3 * t}\\text{ (cm}^2)$예요.` },
        ]);
        return numeric({
          prompt: `$\\triangle ABC$의 무게중심을 G라고 해요. ${v.given}일 때, ${v.ask}는 몇 $\\text{cm}^2$일까요?`,
          answer: v.ans,
          unit: "cm²",
          hints: ["세 중선을 모두 그으면 넓이가 같은 여섯 개의 삼각형이 생겨요.", "무게중심과 두 꼭짓점을 이은 삼각형은 그 조각 두 개예요."],
          explain: v.why,
        });
      },
    },
    {
      id: "centroid-parallel",
      title: "무게중심을 지나는 평행선",
      level: 3,
      make: (r) => {
        const k = r.int(2, 12);
        const v = r.pick([
          { given: `$${seg("BC")} = ${cm(3 * k)}$`, ask: "PQ", ans: 2 * k, why: `$${seg("PQ")} = ${3 * k} \\times \\frac{2}{3} = ${2 * k}\\text{ (cm)}$예요.` },
          { given: `$${seg("PQ")} = ${cm(2 * k)}$`, ask: "BC", ans: 3 * k, why: `$2 : 3 = ${2 * k} : ${seg("BC")}$에서 $${seg("BC")} = ${3 * k}\\text{ (cm)}$예요.` },
          { given: `$${seg("AB")} = ${cm(3 * k)}$`, ask: "AP", ans: 2 * k, why: `$${seg("AP")} = ${3 * k} \\times \\frac{2}{3} = ${2 * k}\\text{ (cm)}$예요.` },
          { given: `$${seg("AB")} = ${cm(3 * k)}$`, ask: "PB", ans: k, why: `$${seg("AP")} = ${3 * k} \\times \\frac{2}{3} = ${2 * k}$이므로 $${seg("PB")} = ${3 * k} - ${2 * k} = ${k}\\text{ (cm)}$예요.` },
        ]);
        return numeric({
          prompt: `$\\triangle ABC$의 무게중심 G를 지나고 변 $BC$에 평행한 직선이 두 변 $AB$, $AC$와 만나는 점을 각각 P, Q라고 해요. ${v.given}일 때 $${seg(v.ask)}$의 길이는 몇 cm일까요?`,
          answer: v.ans,
          unit: "cm",
          hints: ["중선 $AD$를 그어 보세요. $\\overline{AG} : \\overline{AD} = 2 : 3$이에요.", "$\\overline{PQ} \\parallel \\overline{BC}$이므로 $\\triangle APQ$와 $\\triangle ABC$는 닮은 삼각형이에요."],
          explain: `중선 $AD$에서 $${seg("AG")} : ${seg("AD")} = 2 : 3$이에요. $${seg("PQ")} \\parallel ${seg("BC")}$이므로 $${seg("AP")} : ${seg("AB")} = ${seg("AG")} : ${seg("AD")} = 2 : 3$이고, $\\triangle APQ \\backsim \\triangle ABC$의 닮음비도 $2 : 3$이에요. ${v.why}`,
        });
      },
    },
    {
      id: "double-centroid",
      title: "무게중심 두 번",
      level: 3,
      make: (r) => {
        const k = r.int(1, 8);
        const v = r.pick([
          { given: `$${seg("AD")} = ${cm(9 * k)}$`, ask: "GH", ans: 2 * k, tail: `$${seg("GH")} = ${3 * k} \\times \\frac{2}{3} = ${2 * k}\\text{ (cm)}$예요.` },
          { given: `$${seg("AD")} = ${cm(9 * k)}$`, ask: "HD", ans: k, tail: `$${seg("HD")} = ${3 * k} \\times \\frac{1}{3} = ${k}\\text{ (cm)}$예요.` },
          { given: `$${seg("AG")} = ${cm(6 * k)}$`, ask: "GH", ans: 2 * k, tail: `$${seg("GH")} = ${3 * k} \\times \\frac{2}{3} = ${2 * k}\\text{ (cm)}$예요.` },
          { given: `$${seg("AD")} = ${cm(9 * k)}$`, ask: "AH", ans: 8 * k, tail: `$${seg("HD")} = ${3 * k} \\times \\frac{1}{3} = ${k}$이므로 $${seg("AH")} = ${9 * k} - ${k} = ${8 * k}\\text{ (cm)}$예요.` },
        ]);
        const first = v.given.includes("AG") ? `$${seg("GD")} = ${6 * k} \\div 2 = ${3 * k}$` : `$${seg("GD")} = ${9 * k} \\times \\frac{1}{3} = ${3 * k}$`;
        return numeric({
          prompt: `$\\triangle ABC$의 무게중심을 G, 변 $BC$의 중점을 D라 하고, $\\triangle GBC$의 무게중심을 H라고 해요. ${v.given}일 때 $${seg(v.ask)}$의 길이는 몇 cm일까요?`,
          answer: v.ans,
          unit: "cm",
          hints: ["$\\triangle ABC$에서 G는 중선 $AD$를 $2 : 1$로 나눠요. 먼저 $\\overline{GD}$의 길이를 구해요.", "$\\triangle GBC$에서 선분 $GD$는 중선이에요. H는 이 중선을 G로부터 $2 : 1$로 나눠요."],
          explain: `G는 중선 $AD$를 $2 : 1$로 나누므로 ${first}${josaOnly(3 * k, "이에요/예요")}. D는 변 $BC$의 중점이니 선분 $GD$는 $\\triangle GBC$의 중선이고, H는 이 중선을 G로부터 $2 : 1$로 나눠요. ${v.tail}`,
        });
      },
    },
  ],
};
export default set;
