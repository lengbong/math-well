import type { PracticeSet } from "@/content/types";
import { josa, need, numeric, pickOne } from "@/lib/practice";

const seg = (s: string) => `\\overline{${s}}`;
const cm = (x: number) => `${x}\\text{ cm}`;

/** 정사각형과 정삼각형(손으로 쓴 문항 풀) */
const SQUARE_TRI: { where: "내부" | "외부"; ask: string; ans: number; explain: string }[] = [
  { where: "내부", ask: "ABE", ans: 30, explain: "$\\angle ABE$는 정사각형의 한 각에서 정삼각형의 한 각을 뺀 것이에요. $90° - 60° = 30°$예요." },
  {
    where: "내부",
    ask: "AEB",
    ans: 75,
    explain: "$\\angle ABE = 90° - 60° = 30°$예요. $\\overline{BA} = \\overline{BC} = \\overline{BE}$이므로 $\\triangle BAE$는 이등변삼각형이고, $\\angle AEB = (180° - 30°) \\div 2 = 75°$예요.",
  },
  {
    where: "내부",
    ask: "BAE",
    ans: 75,
    explain: "$\\angle ABE = 90° - 60° = 30°$이고 $\\overline{BA} = \\overline{BE}$이므로 $\\triangle BAE$는 이등변삼각형이에요. $\\angle BAE = (180° - 30°) \\div 2 = 75°$예요.",
  },
  {
    where: "내부",
    ask: "EAD",
    ans: 15,
    explain: "$\\angle ABE = 30°$이고 $\\overline{BA} = \\overline{BE}$이므로 $\\angle BAE = (180° - 30°) \\div 2 = 75°$예요. $\\angle EAD = 90° - 75° = 15°$예요.",
  },
  {
    where: "내부",
    ask: "AED",
    ans: 150,
    explain: "$\\triangle BAE$와 $\\triangle CDE$는 꼭지각이 $30°$인 이등변삼각형이라 $\\angle AEB = \\angle DEC = 75°$예요. 점 E 둘레의 각을 모두 더하면 $360°$이므로 $\\angle AED = 360° - 75° - 60° - 75° = 150°$예요.",
  },
  {
    where: "내부",
    ask: "CDE",
    ans: 75,
    explain: "$\\angle DCE = 90° - 60° = 30°$이고 $\\overline{CD} = \\overline{CB} = \\overline{CE}$이므로 $\\triangle CDE$는 이등변삼각형이에요. $\\angle CDE = (180° - 30°) \\div 2 = 75°$예요.",
  },
  {
    where: "내부",
    ask: "ADE",
    ans: 15,
    explain: "$\\angle DCE = 30°$이고 $\\overline{CD} = \\overline{CE}$이므로 $\\angle CDE = (180° - 30°) \\div 2 = 75°$예요. $\\angle ADE = 90° - 75° = 15°$예요.",
  },
  { where: "외부", ask: "ABE", ans: 150, explain: "점 E가 정사각형의 바깥에 있으니 $\\angle ABE$는 정사각형의 한 각과 정삼각형의 한 각을 더한 것이에요. $90° + 60° = 150°$예요." },
  {
    where: "외부",
    ask: "AEB",
    ans: 15,
    explain: "$\\angle ABE = 90° + 60° = 150°$예요. $\\overline{BA} = \\overline{BC} = \\overline{BE}$이므로 $\\triangle BAE$는 이등변삼각형이고, $\\angle AEB = (180° - 150°) \\div 2 = 15°$예요.",
  },
  {
    where: "외부",
    ask: "EAD",
    ans: 75,
    explain: "$\\angle ABE = 150°$이고 $\\overline{BA} = \\overline{BE}$이므로 $\\angle BAE = (180° - 150°) \\div 2 = 15°$예요. $\\angle EAD = 90° - 15° = 75°$예요.",
  },
  {
    where: "외부",
    ask: "AED",
    ans: 30,
    explain: "$\\triangle BAE$와 $\\triangle CDE$는 꼭지각이 $150°$인 이등변삼각형이라 $\\angle AEB = \\angle DEC = 15°$예요. $\\angle BEC = 60°$에서 양쪽의 $15°$를 빼면 $\\angle AED = 60° - 15° - 15° = 30°$예요.",
  },
  {
    where: "외부",
    ask: "CDE",
    ans: 15,
    explain: "$\\angle DCE = 90° + 60° = 150°$이고 $\\overline{CD} = \\overline{CB} = \\overline{CE}$이므로 $\\triangle CDE$는 이등변삼각형이에요. $\\angle CDE = (180° - 150°) \\div 2 = 15°$예요.",
  },
];

const SHAPES = ["평행사변형", "직사각형", "마름모", "정사각형", "등변사다리꼴"];
const DIAGONAL_PROPS: { text: string; has: string[]; why: string }[] = [
  { text: "길이가 서로 같은", has: ["직사각형", "정사각형", "등변사다리꼴"], why: "두 대각선의 길이가 같은 것은 직사각형, 정사각형, 등변사다리꼴이에요." },
  { text: "서로를 이등분하는", has: ["평행사변형", "직사각형", "마름모", "정사각형"], why: "평행사변형의 두 대각선은 서로를 이등분하고, 직사각형·마름모·정사각형도 평행사변형이라 이 성질을 물려받아요. 등변사다리꼴은 그렇지 않아요." },
  { text: "서로 수직인", has: ["마름모", "정사각형"], why: "두 대각선이 항상 수직으로 만나는 것은 마름모와, 마름모이기도 한 정사각형이에요." },
  { text: "길이가 같고 서로를 이등분하는", has: ["직사각형", "정사각형"], why: "길이가 같고 서로를 이등분하는 것은 직사각형과, 직사각형이기도 한 정사각형이에요. 등변사다리꼴은 길이는 같지만 서로를 이등분하지 않아요." },
  { text: "서로를 수직이등분하는", has: ["마름모", "정사각형"], why: "두 대각선이 서로를 수직이등분하는 것은 마름모와, 마름모이기도 한 정사각형이에요." },
];

const set: PracticeSet = {
  conceptId: "m2-special-quadrilaterals",
  templates: [
    {
      id: "rect-diagonal",
      title: "직사각형의 대각선",
      level: 1,
      make: (r) => {
        const k = r.int(3, 24);
        const v = r.pick([
          { given: `${seg("AC")} = ${cm(2 * k)}`, ask: "OB", ans: k, why: `$${seg("BD")} = ${seg("AC")} = ${2 * k}$이고 O는 $${seg("BD")}$의 중점이므로 $${seg("OB")} = ${2 * k} \\div 2 = ${cm(k)}$예요.` },
          { given: `${seg("BD")} = ${cm(2 * k)}`, ask: "OA", ans: k, why: `$${seg("AC")} = ${seg("BD")} = ${2 * k}$이고 O는 $${seg("AC")}$의 중점이므로 $${seg("OA")} = ${2 * k} \\div 2 = ${cm(k)}$예요.` },
          { given: `${seg("OA")} = ${cm(k)}`, ask: "BD", ans: 2 * k, why: `O는 $${seg("AC")}$의 중점이므로 ${josa(`$${seg("AC")} = 2 \\times ${k} = ${2 * k}$`, "이에요/예요")}. 두 대각선의 길이는 같으니 $${seg("BD")} = ${cm(2 * k)}$예요.` },
          { given: `${seg("OD")} = ${cm(k)}`, ask: "AC", ans: 2 * k, why: `O는 $${seg("BD")}$의 중점이므로 ${josa(`$${seg("BD")} = 2 \\times ${k} = ${2 * k}$`, "이에요/예요")}. 두 대각선의 길이는 같으니 $${seg("AC")} = ${cm(2 * k)}$예요.` },
        ]);
        return numeric({
          prompt: `직사각형 ABCD의 두 대각선이 점 O에서 만나요. $${v.given}$일 때 $${seg(v.ask)}$의 길이는 몇 cm일까요?`,
          answer: v.ans,
          unit: "cm",
          hints: ["직사각형의 두 대각선은 길이가 같고 서로를 이등분해요."],
          explain: v.why,
        });
      },
    },
    {
      id: "rhombus-angle",
      title: "마름모의 대각선과 각",
      level: 1,
      make: (r) => {
        const x = r.int(18, 72);
        need(x !== 45);
        const y = 90 - x;
        const v = r.pick([
          { given: "OAB", ask: "OBA", ans: y, why: `마름모의 두 대각선은 수직으로 만나므로 $\\angle AOB = 90°$예요. $\\triangle OAB$에서 $\\angle OBA = 90° - ${x}° = ${y}°$예요.` },
          { given: "OBC", ask: "OCB", ans: y, why: `마름모의 두 대각선은 수직으로 만나므로 $\\angle BOC = 90°$예요. $\\triangle OBC$에서 $\\angle OCB = 90° - ${x}° = ${y}°$예요.` },
          {
            given: "OAB",
            ask: "ABC",
            ans: 2 * y,
            why: `$\\angle AOB = 90°$이므로 $\\angle OBA = 90° - ${x}° = ${y}°$예요. $\\triangle ABO$와 $\\triangle CBO$는 합동이라 $\\angle OBC$도 $${y}°$이고, $\\angle ABC = 2 \\times ${y}° = ${2 * y}°$예요.`,
          },
          {
            given: "OBA",
            ask: "BAD",
            ans: 2 * y,
            why: `$\\angle AOB = 90°$이므로 $\\angle OAB = 90° - ${x}° = ${y}°$예요. $\\triangle ABO$와 $\\triangle ADO$는 합동이라 $\\angle OAD$도 $${y}°$이고, $\\angle BAD = 2 \\times ${y}° = ${2 * y}°$예요.`,
          },
        ]);
        return numeric({
          prompt: `마름모 ABCD의 두 대각선이 점 O에서 만나요. $\\angle ${v.given} = ${x}°$일 때 $\\angle ${v.ask}$는 몇 도일까요?`,
          answer: v.ans,
          unit: "°",
          hints: ["마름모의 두 대각선은 서로를 수직이등분해요.", "직각삼각형에서 직각이 아닌 두 각의 합은 $90°$예요."],
          explain: v.why,
        });
      },
    },
    {
      id: "trapezoid-angle",
      title: "등변사다리꼴의 각",
      level: 1,
      make: (r) => {
        const x = r.int(48, 86);
        const y = 180 - x;
        const v = r.pick([
          { given: `\\angle B = ${x}°`, ask: "D", ans: y, why: `$\\angle C = \\angle B = ${x}°$이고, $${seg("AD")} \\parallel ${seg("BC")}$이므로 $\\angle C + \\angle D = 180°$예요. 그래서 $\\angle D = 180° - ${x}° = ${y}°$예요.` },
          { given: `\\angle C = ${x}°`, ask: "A", ans: y, why: `$\\angle B = \\angle C = ${x}°$이고, $${seg("AD")} \\parallel ${seg("BC")}$이므로 $\\angle A + \\angle B = 180°$예요. 그래서 $\\angle A = 180° - ${x}° = ${y}°$예요.` },
          { given: `\\angle A = ${y}°`, ask: "C", ans: x, why: `$${seg("AD")} \\parallel ${seg("BC")}$이므로 $\\angle A + \\angle B = 180°$에서 $\\angle B = 180° - ${y}° = ${x}°$예요. 밑변의 양 끝 각의 크기가 같으니 $\\angle C = ${x}°$예요.` },
          { given: `\\angle D = ${y}°`, ask: "B", ans: x, why: `$${seg("AD")} \\parallel ${seg("BC")}$이므로 $\\angle C + \\angle D = 180°$에서 $\\angle C = 180° - ${y}° = ${x}°$예요. 밑변의 양 끝 각의 크기가 같으니 $\\angle B = ${x}°$예요.` },
        ]);
        return numeric({
          prompt: `$${seg("AD")} \\parallel ${seg("BC")}$인 등변사다리꼴 ABCD에서 $${v.given}$예요. $\\angle ${v.ask}$는 몇 도일까요?`,
          answer: v.ans,
          unit: "°",
          hints: ["등변사다리꼴은 밑변의 양 끝 각의 크기가 같아요. $\\angle B = \\angle C$예요.", "평행한 두 변 사이에 있는 이웃한 두 각의 합은 $180°$예요."],
          explain: v.why,
        });
      },
    },
    {
      id: "add-condition",
      title: "평행사변형에 조건 더하기",
      level: 2,
      make: (r) => {
        const rect = [
          ...["A", "B", "C", "D"].map((p) => ({ tex: `\\angle ${p} = 90°`, why: "한 내각이 직각이면 네 각이 모두 직각이 돼요" })),
          { tex: `${seg("AC")} = ${seg("BD")}`, why: "두 대각선의 길이가 같으면 직사각형이 돼요" },
          ...["A = \\angle B", "B = \\angle C", "C = \\angle D"].map((p) => ({ tex: `\\angle ${p}`, why: "이웃한 두 각은 합이 $180°$인데 크기가 같으니 둘 다 $90°$예요" })),
        ];
        const rhom = [
          ...["AB} = \\overline{BC", "BC} = \\overline{CD", "CD} = \\overline{DA", "DA} = \\overline{AB"].map((p) => ({ tex: `\\overline{${p}}`, why: "이웃한 두 변의 길이가 같으면 네 변의 길이가 모두 같아져요" })),
          { tex: `${seg("AC")} \\perp ${seg("BD")}`, why: "두 대각선이 수직으로 만나면 마름모가 돼요" },
        ];
        const none = [
          { tex: `${seg("AB")} = ${seg("DC")}`, why: "평행사변형은 본래 마주 보는 두 변의 길이가 같아요" },
          { tex: `${seg("AD")} = ${seg("BC")}`, why: "평행사변형은 본래 마주 보는 두 변의 길이가 같아요" },
          { tex: "\\angle A = \\angle C", why: "평행사변형은 본래 마주 보는 두 각의 크기가 같아요" },
          { tex: "\\angle B = \\angle D", why: "평행사변형은 본래 마주 보는 두 각의 크기가 같아요" },
          { tex: "\\angle A + \\angle B = 180°", why: "평행사변형은 본래 이웃한 두 각의 합이 $180°$예요" },
        ];
        const kind = r.pick(["직사각형", "마름모", "정사각형", "정사각형", "그대로 평행사변형"]);
        let cond: string;
        let why: string;
        if (kind === "직사각형") {
          const c = r.pick(rect);
          cond = `$${c.tex}$`;
          why = `${c.why}. 그래서 직사각형이에요.`;
        } else if (kind === "마름모") {
          const c = r.pick(rhom);
          cond = `$${c.tex}$`;
          why = `${c.why}. 그래서 마름모예요.`;
        } else if (kind === "정사각형") {
          const a = r.pick(rect);
          const b = r.pick(rhom);
          cond = r.bool() ? `$${a.tex}$, $${b.tex}$` : `$${b.tex}$, $${a.tex}$`;
          why = `$${a.tex}$에서 직사각형이고, $${b.tex}$에서 마름모예요. 직사각형이면서 마름모인 사각형은 정사각형이에요.`;
        } else {
          const c = r.pick(none);
          cond = `$${c.tex}$`;
          why = `${c.why}. 새로 알게 된 것이 없으니 그대로 평행사변형이에요.`;
        }
        return pickOne({
          prompt: `평행사변형 ABCD가 다음 조건을 만족해요. 이 사각형에 가장 알맞은 이름은 무엇일까요?\n\n${cond}`,
          choices: ["직사각형", "마름모", "정사각형", "그대로 평행사변형"],
          correct: kind,
          hints: ["각이나 대각선의 길이에 대한 조건은 직사각형, 변의 길이나 대각선의 수직에 대한 조건은 마름모와 이어져요.", "평행사변형이 본래 가진 성질이면 달라지는 것이 없어요."],
          explain: why,
        });
      },
    },
    {
      id: "rect-angle",
      title: "직사각형의 대각선이 만드는 각",
      level: 2,
      make: (r) => {
        const x = r.int(16, 74);
        need(x !== 45 && x !== 30 && x !== 60);
        const v = r.pick([
          { ask: "AOB", ans: 2 * x, why: `$\\angle OCB = \\angle OBC = ${x}°$예요. $\\angle AOB$는 $\\triangle OBC$의 한 외각이므로 $${x}° + ${x}° = ${2 * x}°$예요.` },
          { ask: "BOC", ans: 180 - 2 * x, why: `$\\angle OCB = \\angle OBC = ${x}°$이므로 $\\angle BOC = 180° - 2 \\times ${x}° = ${180 - 2 * x}°$예요.` },
          { ask: "OAB", ans: 90 - x, why: `$\\angle OBA = 90° - ${x}° = ${90 - x}°$예요. $\\overline{OA} = \\overline{OB}$이므로 $\\triangle OAB$도 이등변삼각형이고 $\\angle OAB = ${90 - x}°$예요.` },
        ]);
        return numeric({
          prompt: `직사각형 ABCD의 두 대각선이 점 O에서 만나요. $\\angle OBC = ${x}°$일 때 $\\angle ${v.ask}$는 몇 도일까요?`,
          answer: v.ans,
          unit: "°",
          hints: ["직사각형의 두 대각선은 길이가 같고 서로를 이등분해요. 그래서 $\\overline{OA} = \\overline{OB} = \\overline{OC} = \\overline{OD}$예요.", "$\\triangle OBC$는 $\\overline{OB} = \\overline{OC}$인 이등변삼각형이에요."],
          explain: `두 대각선은 길이가 같고 서로를 이등분하므로 $\\overline{OB} = \\overline{OC}$이고, $\\triangle OBC$는 이등변삼각형이에요. ${v.why}`,
        });
      },
    },
    {
      id: "diagonal-count",
      title: "대각선의 성질로 가려내기",
      level: 2,
      make: (r) => {
        const p = r.pick(DIAGONAL_PROPS);
        const shown = SHAPES.filter((_, i) => i !== r.int(0, 4));
        const list = shown;
        const hit = list.filter((s) => p.has.includes(s));
        need(hit.length >= 1);
        return numeric({
          prompt: `다음 사각형 가운데 두 대각선이 **항상** ${p.text} 것은 모두 몇 개일까요?\n\n${list.join(", ")}`,
          answer: hit.length,
          unit: "개",
          hints: ["평행사변형: 서로를 이등분해요. 직사각형: 길이도 같아요. 마름모: 수직으로 만나요.", "정사각형은 직사각형이면서 마름모예요. 등변사다리꼴은 두 대각선의 길이만 같아요."],
          explain: `${p.why} 보기에서는 ${hit.join(", ")}의 ${hit.length}개예요.`,
        });
      },
    },
    {
      id: "trapezoid-60",
      title: "등변사다리꼴 속의 정삼각형",
      level: 3,
      make: (r) => {
        const p = r.int(3, 12);
        const a = r.int(3, 12);
        need(p !== a);
        const bc = p + a;
        const askPerimeter = r.bool(0.4);
        return numeric({
          prompt: `$${seg("AD")} \\parallel ${seg("BC")}$인 등변사다리꼴 ABCD에서 $\\angle B = 60°$, $${seg("AD")} = ${cm(p)}$, $${seg("AB")} = ${cm(a)}$예요. ${askPerimeter ? "이 사다리꼴의 둘레의 길이" : `$${seg("BC")}$의 길이`}는 몇 cm일까요?`,
          answer: askPerimeter ? 2 * p + 3 * a : bc,
          unit: "cm",
          hints: [`점 D를 지나고 변 $AB$에 평행한 직선을 그어 변 $BC$와 만나는 점을 E라고 해 보세요.`, "$\\square ABED$는 평행사변형이고, $\\triangle DEC$는 두 각이 $60°$인 삼각형이에요."],
          explain:
            `점 D를 지나고 변 $AB$에 평행한 직선이 변 $BC$와 만나는 점을 E라고 하면 $\\square ABED$는 평행사변형이라 $${seg("BE")} = ${p}$, ${josa(`$${seg("DE")} = ${a}$`, "이에요/예요")}. ` +
            `$\\angle DEC = \\angle B = 60°$, $\\angle C = 60°$이므로 $\\triangle DEC$는 정삼각형이고 ${josa(`$${seg("EC")} = ${a}$`, "이에요/예요")}. 그래서 $${seg("BC")} = ${p} + ${a} = ${cm(bc)}$예요.` +
            (askPerimeter ? ` $${seg("DC")} = ${seg("AB")} = ${a}$이므로 둘레는 $${p} + ${a} + ${bc} + ${a} = ${2 * p + 3 * a}\\text{ (cm)}$예요.` : ""),
        });
      },
    },
    {
      id: "rhombus-60",
      title: "한 각이 60°인 마름모",
      level: 3,
      make: (r) => {
        const a = r.int(3, 18);
        const angle = r.pick([
          { tex: "\\angle B = 60°", pre: "" },
          { tex: "\\angle A = 120°", pre: "이웃한 두 각의 합이 $180°$이므로 $\\angle B = 60°$예요. " },
        ]);
        const v = r.pick([
          { given: `한 변의 길이가 ${a} cm`, ask: "삼각형 ABC의 둘레의 길이", ans: 3 * a, tail: `세 변의 길이가 모두 ${a} cm이므로 둘레는 $3 \\times ${a} = ${3 * a}\\text{ (cm)}$예요.` },
          { given: `둘레의 길이가 ${4 * a} cm`, ask: `대각선 $AC$의 길이`, ans: a, tail: `한 변의 길이가 $${4 * a} \\div 4 = ${a}$이므로 $${seg("AC")} = ${cm(a)}$예요.` },
          { given: `대각선 $AC$의 길이가 ${a} cm`, ask: "둘레의 길이", ans: 4 * a, tail: `한 변의 길이가 $${seg("AC")}$와 같은 ${a} cm이므로 둘레는 $4 \\times ${a} = ${4 * a}\\text{ (cm)}$예요.` },
        ]);
        return numeric({
          prompt: `마름모 ABCD에서 $${angle.tex}$이고 ${v.given}예요. ${v.ask.startsWith("삼각형") ? "" : "이 마름모의 "}${v.ask}는 몇 cm일까요?`,
          answer: v.ans,
          unit: "cm",
          hints: ["마름모는 네 변의 길이가 모두 같아요. $\\triangle ABC$는 어떤 삼각형일까요?", "$\\overline{AB} = \\overline{BC}$이고 그 사이의 각이 $60°$이면 나머지 두 각도 $60°$예요."],
          explain: `${angle.pre}$${seg("AB")} = ${seg("BC")}$인 이등변삼각형 ABC에서 $\\angle B = 60°$이면 나머지 두 각도 $(180° - 60°) \\div 2 = 60°$라서 $\\triangle ABC$는 정삼각형이에요. ${v.tail}`,
        });
      },
    },
    {
      id: "square-equilateral",
      title: "정사각형과 정삼각형",
      level: 3,
      make: (r) => {
        const it = r.pick(SQUARE_TRI);
        return numeric({
          prompt: `정사각형 ABCD의 ${it.where}에 점 E가 있고 $\\triangle EBC$는 정삼각형이에요. $\\angle ${it.ask}$는 몇 도일까요?`,
          answer: it.ans,
          unit: "°",
          hints: ["정사각형의 한 각은 $90°$, 정삼각형의 한 각은 $60°$예요.", "정사각형의 변과 정삼각형의 변은 길이가 모두 같아요. 이등변삼각형을 찾아보세요."],
          explain: it.explain,
        });
      },
    },
  ],
};
export default set;
