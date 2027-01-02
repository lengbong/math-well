import type { PracticeSet } from "@/content/types";
import { josa, linear, need, numeric, pickOne, type Rng } from "@/lib/practice";

const seg = (s: string) => `\\overline{${s}}`;
const cm = (n: number) => `${n}\\text{ cm}`;
const par = (a: string, b: string) => `${seg(a)} \\parallel ${seg(b)}`;
const YES = "항상 평행사변형이에요";
const NO = "평행사변형이 아닐 수도 있어요";
const lens = (r: Rng): [number, number] => {
  const [p, q] = [r.int(3, 12), r.int(3, 12)];
  need(p !== q);
  return [p, q];
};
const angle = (r: Rng) => {
  const t = r.int(50, 130);
  need(Math.abs(t - 90) >= 5);
  return t;
};
/** 평행사변형이 되는 조건인지 가리는 문항: [조건, 정답, 풀이] */
const CONDITIONS: ((r: Rng) => [string, boolean, string])[] = [
  () => [`$${par("AB", "DC")}$, $${par("AD", "BC")}$`, true, "두 쌍의 대변이 각각 평행해요. 평행사변형의 뜻 그대로예요."],
  (r) => {
    const [p, q] = lens(r);
    return [`$${seg("AB")} = ${seg("DC")} = ${cm(p)}$, $${seg("AD")} = ${seg("BC")} = ${cm(q)}$`, true, "두 쌍의 대변의 길이가 각각 같으니 평행사변형이에요."];
  },
  (r) => {
    const t = angle(r);
    return [`$\\angle A = \\angle C = ${t}°$, $\\angle B = \\angle D = ${180 - t}°$`, true, "두 쌍의 대각의 크기가 각각 같으니 평행사변형이에요."];
  },
  (r) => {
    const [p, q] = lens(r);
    return [`두 대각선이 만나는 점 O에 대하여 $${seg("OA")} = ${seg("OC")} = ${cm(p)}$, $${seg("OB")} = ${seg("OD")} = ${cm(q)}$`, true, "두 대각선이 서로를 이등분하니 평행사변형이에요."];
  },
  (r) => {
    const [p] = lens(r);
    return [`$${par("AD", "BC")}$, $${seg("AD")} = ${seg("BC")} = ${cm(p)}$`, true, "한 쌍의 대변 AD, BC가 평행하고 그 길이가 같으니 평행사변형이에요."];
  },
  (r) => {
    const [p] = lens(r);
    return [`$${par("AB", "DC")}$, $${seg("AB")} = ${seg("DC")} = ${cm(p)}$`, true, "한 쌍의 대변 AB, DC가 평행하고 그 길이가 같으니 평행사변형이에요."];
  },
  (r) => {
    const [p] = lens(r);
    return [`$${par("AD", "BC")}$, $${seg("AB")} = ${seg("DC")} = ${cm(p)}$`, false, "평행한 쌍(AD와 BC)과 길이가 같은 쌍(AB와 DC)이 서로 달라요. 좌우 대칭인 사다리꼴일 수 있어서 평행사변형이라고 할 수 없어요."];
  },
  (r) => {
    const [p] = lens(r);
    return [`$${par("AB", "DC")}$, $${seg("AD")} = ${seg("BC")} = ${cm(p)}$`, false, "평행한 쌍(AB와 DC)과 길이가 같은 쌍(AD와 BC)이 서로 달라요. 좌우 대칭인 사다리꼴일 수 있어서 평행사변형이라고 할 수 없어요."];
  },
  (r) => {
    const [p, q] = lens(r);
    return [`$${seg("AB")} = ${seg("AD")} = ${cm(p)}$, $${seg("CB")} = ${seg("CD")} = ${cm(q)}$`, false, "길이가 같은 것은 대변이 아니라 이웃한 변끼리예요. 연 모양의 사각형이 되어 평행사변형이 아니에요."];
  },
  (r) => {
    const t = angle(r);
    return [`$\\angle A = \\angle B = ${t}°$, $\\angle C = \\angle D = ${180 - t}°$`, false, "크기가 같은 것은 대각이 아니라 이웃한 각끼리예요. 좌우 대칭인 사다리꼴일 수 있어서 평행사변형이라고 할 수 없어요."];
  },
  (r) => {
    const [p, q] = lens(r);
    return [`두 대각선이 만나는 점 O에 대하여 $${seg("OA")} = ${seg("OB")} = ${cm(p)}$, $${seg("OC")} = ${seg("OD")} = ${cm(q)}$`, false, "두 대각선이 서로를 이등분하려면 $\\overline{OA} = \\overline{OC}$, $\\overline{OB} = \\overline{OD}$여야 해요. 이 조건은 그것과 달라서 좌우 대칭인 사다리꼴일 수 있어요."];
  },
  (r) => {
    const t = angle(r);
    return [`$\\angle A = ${t}°$, $\\angle B = ${180 - t}°$, $\\angle C = ${t}°$`, true, `네 내각의 크기의 합이 360°이니 $\\angle D = ${180 - t}°$예요. 두 쌍의 대각의 크기가 각각 같으니 평행사변형이에요.`];
  },
];
const RATIOS: [number, number][] = [[1, 2], [1, 3], [2, 3], [1, 4], [1, 5], [4, 5], [2, 7], [5, 7], [1, 8], [7, 8], [7, 11], [3, 7], [2, 13], [4, 11], [7, 13]];

const set: PracticeSet = {
  conceptId: "m2-parallelogram",
  templates: [
    {
      id: "angles",
      title: "대각과 이웃한 각",
      level: 1,
      make: (r) => {
        const a = r.int(35, 145);
        need(Math.abs(a - 90) >= 4);
        const ask = r.pick(["B", "C", "D", "B", "D"]);
        const opp = ask === "C";
        return numeric({
          prompt: `평행사변형 ABCD에서 $\\angle A = ${a}°$예요. $\\angle ${ask}$는 몇 도일까요?`,
          answer: opp ? a : 180 - a,
          unit: "°",
          hints: [opp ? "$\\angle C$는 $\\angle A$와 마주 보는 각(대각)이에요." : `$\\angle ${ask}$는 $\\angle A$와 이웃한 각이에요. 이웃한 두 각의 크기의 합은 얼마일까요?`],
          explain: opp
            ? `평행사변형에서 대각의 크기는 같아요. $\\angle C$는 $\\angle A$의 대각이므로 $\\angle C = ${a}°$예요.`
            : `평행사변형에서 이웃한 두 각의 크기의 합은 180°이므로 $\\angle ${ask} = 180° - ${a}° = ${180 - a}°$예요.`,
        });
      },
    },
    {
      id: "perimeter",
      title: "대변의 길이와 둘레",
      level: 1,
      make: (r) => {
        const [p, q] = lens(r);
        const per = 2 * (p + q);
        if (r.bool()) {
          return numeric({
            prompt: `평행사변형 ABCD에서 $${seg("AB")} = ${cm(p)}$, $${seg("BC")} = ${cm(q)}$예요. 둘레의 길이는 몇 cm일까요?`,
            answer: per,
            unit: "cm",
            hints: ["평행사변형에서 대변의 길이는 같아요."],
            explain: `$${seg("CD")} = ${seg("AB")} = ${p}$, $${seg("DA")} = ${seg("BC")} = ${q}$이므로 둘레는 $2 \\times (${p} + ${q}) = ${per}\\text{ (cm)}$예요.`,
          });
        }
        return numeric({
          prompt: `둘레의 길이가 ${per} cm인 평행사변형 ABCD에서 $${seg("AB")} = ${cm(p)}$예요. $${seg("AD")}$의 길이는 몇 cm일까요?`,
          answer: q,
          unit: "cm",
          hints: ["대변의 길이가 같으니, 이웃한 두 변의 길이의 합은 둘레의 절반이에요."],
          explain: `$${seg("AB")} = ${seg("DC")}$, $${seg("AD")} = ${seg("BC")}$이므로 $${seg("AB")} + ${seg("AD")} = ${per} \\div 2 = ${p + q}\\text{ (cm)}$예요. 그래서 $${seg("AD")} = ${p + q} - ${p} = ${q}\\text{ (cm)}$예요.`,
        });
      },
    },
    {
      id: "diagonal-half",
      title: "서로를 이등분하는 대각선",
      level: 1,
      make: (r) => {
        const [m, n] = lens(r);
        const base = "평행사변형 ABCD의 두 대각선이 점 O에서 만나요.";
        if (r.bool()) {
          return numeric({
            prompt: `${base} $${seg("AC")} = ${cm(2 * m)}$, $${seg("BD")} = ${cm(2 * n)}$일 때 $${seg("OA")} + ${seg("OB")}$는 몇 cm일까요?`,
            answer: m + n,
            unit: "cm",
            hints: ["평행사변형의 두 대각선은 서로를 이등분해요."],
            explain: `$${seg("OA")} = ${2 * m} \\div 2 = ${m}$, $${seg("OB")} = ${2 * n} \\div 2 = ${n}$이므로 합은 ${m + n} cm예요.`,
          });
        }
        return numeric({
          prompt: `${base} $${seg("OC")} = ${cm(m)}$, $${seg("OD")} = ${cm(n)}$일 때 $${seg("AC")} + ${seg("BD")}$는 몇 cm일까요?`,
          answer: 2 * (m + n),
          unit: "cm",
          hints: ["평행사변형의 두 대각선은 서로를 이등분해요."],
          explain: `$${seg("AC")} = ${m} \\times 2 = ${2 * m}$, $${seg("BD")} = ${n} \\times 2 = ${2 * n}$이므로 합은 ${2 * (m + n)} cm예요.`,
        });
      },
    },
    {
      id: "triangle-perimeter",
      title: "대각선이 만든 삼각형의 둘레",
      level: 2,
      make: (r) => {
        const [m, n] = lens(r);
        const s = r.int(3, 16);
        need(s > Math.abs(m - n) + 1 && s < m + n - 1 && s !== m && s !== n);
        const [tri, side, h1, h2] = r.pick([["OAB", "AB", "OA", "OB"], ["OBC", "BC", "OC", "OB"], ["OCD", "CD", "OC", "OD"], ["ODA", "AD", "OA", "OD"]]);
        return numeric({
          prompt: `평행사변형 ABCD의 두 대각선이 점 O에서 만나요. $${seg("AC")} = ${cm(2 * m)}$, $${seg("BD")} = ${cm(2 * n)}$, $${seg(side)} = ${cm(s)}$일 때 $\\triangle ${tri}$의 둘레의 길이는 몇 cm일까요?`,
          answer: m + n + s,
          unit: "cm",
          hints: ["평행사변형의 두 대각선은 서로를 이등분해요.", `$\\triangle ${tri}$의 세 변은 $${seg(h1)}$, $${seg(h2)}$, $${seg(side)}$예요.`],
          explain: `$${seg(h1)} = ${2 * m} \\div 2 = ${m}$, $${seg(h2)} = ${2 * n} \\div 2 = ${n}$이므로 둘레는 $${m} + ${n} + ${s} = ${m + n + s}\\text{ (cm)}$예요.`,
        });
      },
    },
    {
      id: "condition",
      title: "평행사변형이 되는 조건",
      level: 2,
      make: (r) => {
        const [text, ok, why] = r.pick(CONDITIONS)(r);
        return pickOne({
          prompt: `사각형 ABCD에서 ${text}일 때, 이 사각형은 항상 평행사변형일까요?`,
          choices: [YES, NO],
          correct: ok ? YES : NO,
          hints: ["평행사변형이 되는 다섯 조건 가운데 하나와 꼭 맞는지 따져 봐요.", "대변끼리, 대각끼리인지 이웃한 것끼리인지 확인해요."],
          explain: why,
        });
      },
    },
    {
      id: "angle-ratio",
      title: "이웃한 두 각의 비",
      level: 2,
      make: (r) => {
        const [x, y] = r.pick(RATIOS);
        const [m, n] = r.bool() ? [x, y] : [y, x];
        const unit = 180 / (m + n);
        const [a, b] = [m * unit, n * unit];
        const ask = r.pick(["C", "D"]);
        return numeric({
          prompt: `평행사변형 ABCD에서 $\\angle A : \\angle B = ${m} : ${n}$일 때, $\\angle ${ask}$는 몇 도일까요?`,
          answer: ask === "C" ? a : b,
          unit: "°",
          hints: ["이웃한 두 각 $\\angle A$, $\\angle B$의 크기의 합은 180°예요.", `$\\angle ${ask}$의 대각은 $\\angle ${ask === "C" ? "A" : "B"}$예요.`],
          explain: `$\\angle A + \\angle B = 180°$이므로 $\\angle A = 180° \\times \\frac{${m}}{${m + n}} = ${a}°$, $\\angle B = ${b}°$예요. 대각의 크기는 같으니 $\\angle ${ask} = \\angle ${ask === "C" ? "A" : "B"} = ${ask === "C" ? a : b}°$예요.`,
        });
      },
    },
    {
      id: "diagonal-angle",
      title: "대각선이 만든 각",
      level: 2,
      make: (r) => {
        const p = r.int(20, 70);
        const q = r.int(20, 70);
        need(p !== q && p + q <= 140 && p + q !== 90);
        const base = `평행사변형 ABCD에 대각선 AC를 그었더니 $\\angle BAC = ${p}°$, $\\angle ACB = ${q}°$였어요.`;
        if (r.bool()) {
          return numeric({
            prompt: `${base} $\\angle D$는 몇 도일까요?`,
            answer: 180 - p - q,
            unit: "°",
            hints: ["삼각형 ABC에서 $\\angle B$를 먼저 구해요.", "$\\angle D$는 $\\angle B$의 대각이에요."],
            explain: `삼각형 ABC에서 $\\angle B = 180° - ${p}° - ${q}° = ${180 - p - q}°$예요. 대각의 크기는 같으니 $\\angle D = ${180 - p - q}°$예요.`,
          });
        }
        return numeric({
          prompt: `${base} $\\angle BCD$는 몇 도일까요?`,
          answer: p + q,
          unit: "°",
          hints: ["$\\overline{AB} \\parallel \\overline{DC}$이니 엇각의 크기가 같아요. $\\angle ACD$와 크기가 같은 각을 찾아요."],
          explain: `$${par("AB", "DC")}$이므로 $\\angle ACD = \\angle BAC = ${p}°$(엇각)예요. 그래서 $\\angle BCD = \\angle ACB + \\angle ACD = ${q}° + ${p}° = ${p + q}°$예요.`,
        });
      },
    },
    {
      id: "bisector",
      title: "각의 이등분선이 지나가면",
      level: 3,
      make: (r) => {
        const p = r.int(3, 11);
        const q = p + r.int(2, 8);
        if (r.bool()) {
          return numeric({
            prompt: `평행사변형 ABCD에서 $${seg("AB")} = ${cm(p)}$, $${seg("AD")} = ${cm(q)}$예요. $\\angle A$의 이등분선이 변 BC와 만나는 점을 E라고 할 때, $${seg("EC")}$의 길이는 몇 cm일까요?`,
            answer: q - p,
            unit: "cm",
            hints: ["$\\overline{AD} \\parallel \\overline{BC}$이니 엇각의 크기가 같아요.", "삼각형 ABE가 어떤 삼각형인지 알아봐요."],
            explain: `$${par("AD", "BC")}$이므로 $\\angle AEB = \\angle DAE$(엇각)이고, 이등분선이라 $\\angle DAE = \\angle BAE$예요. 그래서 $\\triangle ABE$는 $\\angle BAE = \\angle BEA$인 이등변삼각형이고 $${seg("BE")} = ${seg("AB")} = ${cm(p)}$예요. $${seg("BC")} = ${seg("AD")} = ${q}$이므로 $${seg("EC")} = ${q} - ${p} = ${q - p}\\text{ (cm)}$예요.`,
          });
        }
        return numeric({
          prompt: `평행사변형 ABCD에서 $${seg("DC")} = ${cm(p)}$, $${seg("BC")} = ${cm(q)}$예요. $\\angle D$의 이등분선이 변 BC와 만나는 점을 F라고 할 때, $${seg("BF")}$의 길이는 몇 cm일까요?`,
          answer: q - p,
          unit: "cm",
          hints: ["$\\overline{AD} \\parallel \\overline{BC}$이니 엇각의 크기가 같아요.", "삼각형 DFC가 어떤 삼각형인지 알아봐요."],
          explain: `$${par("AD", "BC")}$이므로 $\\angle DFC = \\angle ADF$(엇각)이고, 이등분선이라 $\\angle ADF = \\angle CDF$예요. 그래서 $\\triangle DFC$는 $\\angle CDF = \\angle CFD$인 이등변삼각형이고 $${seg("CF")} = ${seg("CD")} = ${cm(p)}$예요. $${seg("BF")} = ${seg("BC")} - ${seg("CF")} = ${q} - ${p} = ${q - p}\\text{ (cm)}$예요.`,
        });
      },
    },
    {
      id: "variable-sides",
      title: "대변의 길이로 방정식 세우기",
      level: 3,
      make: (r) => {
        const x = r.int(2, 8);
        const a1 = r.int(3, 5);
        const a2 = r.int(1, 2);
        const a3 = r.int(1, 3);
        const b1 = r.int(-5, 6);
        const b3 = r.nonzero(-4, 6);
        const b2 = (a1 - a2) * x + b1;
        need(a1 - a2 >= 2 && b1 !== 0 && b2 !== 0 && Math.abs(b2) <= 15 && a1 * x + b1 >= 3 && a3 * x + b3 >= 3 && a3 * x + b3 !== a1 * x + b1);
        const e = (a: number, b: number) => linear([[a, "x"], [b, ""]]);
        const ad = a3 * x + b3;
        return numeric({
          prompt: `평행사변형 ABCD에서 $${seg("AB")} = (${e(a1, b1)})\\text{ cm}$, $${seg("DC")} = (${e(a2, b2)})\\text{ cm}$, $${seg("AD")} = (${e(a3, b3)})\\text{ cm}$예요. $${seg("BC")}$의 길이는 몇 cm일까요?`,
          answer: ad,
          unit: "cm",
          hints: ["대변의 길이가 같으니 $\\overline{AB} = \\overline{DC}$예요. 이것으로 $x$의 값을 구해요.", "$\\overline{BC}$의 대변은 $\\overline{AD}$예요."],
          explain: `$${seg("AB")} = ${seg("DC")}$이므로 $${e(a1, b1)} = ${e(a2, b2)}$에서 $${e(a1 - a2, 0)} = ${b2 - b1}$, ${josa(`$x = ${x}$`, "이/가")} 나와요. $${seg("BC")} = ${seg("AD")}$이고 $x = ${x}$일 때 $${e(a3, b3)}$의 값을 구하면 ${ad}이므로, $${seg("BC")}$의 길이는 ${ad} cm예요.`,
        });
      },
    },
  ],
};
export default set;
