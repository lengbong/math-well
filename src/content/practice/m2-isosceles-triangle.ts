import type { PracticeSet } from "@/content/types";
import { choice, need, numeric } from "@/lib/practice";

const seg = (s: string) => `\\overline{${s}}`;
const ISO = `$${seg("AB")} = ${seg("AC")}$인 이등변삼각형 ABC`;
const TRIPLES = [["A", "B", "C"], ["D", "E", "F"], ["X", "Y", "Z"]] as const;

const set: PracticeSet = {
  conceptId: "m2-isosceles-triangle",
  templates: [
    {
      id: "base-angle",
      title: "꼭지각으로 밑각 구하기",
      level: 1,
      make: (r) => {
        const a = r.int(10, 70) * 2;
        need(a !== 60);
        const ask = r.pick(["B", "C"]);
        const b = (180 - a) / 2;
        return numeric({
          prompt: `${ISO}에서 $\\angle A = ${a}°$예요. $\\angle ${ask}$는 몇 도일까요?`,
          answer: b,
          unit: "°",
          hints: ["이등변삼각형의 두 밑각의 크기는 같아요.", "삼각형의 세 내각의 크기의 합은 180°예요."],
          explain: `$\\angle B = \\angle C$이고 둘의 합이 $180° - ${a}° = ${180 - a}°$이므로 $\\angle ${ask} = ${180 - a}° \\div 2 = ${b}°$예요.`,
        });
      },
    },
    {
      id: "apex-angle",
      title: "밑각으로 꼭지각 구하기",
      level: 1,
      make: (r) => {
        const b = r.int(25, 86);
        need(b !== 60);
        const [given, other] = r.pick([["B", "C"], ["C", "B"]]);
        return numeric({
          prompt: `${ISO}에서 $\\angle ${given} = ${b}°$예요. $\\angle A$는 몇 도일까요?`,
          answer: 180 - 2 * b,
          unit: "°",
          hints: [`$\\angle ${given}$는 밑각이에요. 다른 밑각 $\\angle ${other}$의 크기도 같아요.`],
          explain: `$\\angle ${other} = \\angle ${given} = ${b}°$이므로 $\\angle A = 180° - ${b}° \\times 2 = ${180 - 2 * b}°$예요.`,
        });
      },
    },
    {
      id: "name-parts",
      title: "꼭지각과 밑변 찾기",
      level: 1,
      make: (r) => {
        const t = r.pick(TRIPLES);
        const i = r.int(0, 2);
        const [apex, o1, o2] = [t[i], ...t.filter((_, k) => k !== i)];
        const name = t.join("");
        const s = (x: string, y: string) => seg([x, y].sort().join(""));
        const askApex = r.bool();
        const given = `$${s(apex, o1)} = ${s(apex, o2)}$인 이등변삼각형 ${name}`;
        if (askApex) {
          return choice(r, {
            prompt: `${given}의 **꼭지각**은 무엇일까요?`,
            correct: `$\\angle ${apex}$`,
            wrong: [`$\\angle ${o1}$`, `$\\angle ${o2}$`, "가장 위에 그려진 각"],
            hints: ["꼭지각은 길이가 같은 두 변이 만드는 각이에요."],
            explain: `길이가 같은 두 변 ${apex}${o1}, ${apex}${o2}는 꼭짓점 ${apex}에서 만나요. 그래서 꼭지각은 $\\angle ${apex}$이고, 밑각은 $\\angle ${o1}$와 $\\angle ${o2}$예요. 꼭지각은 그림의 위쪽이 아니라 같은 두 변 사이에 있어요.`,
          });
        }
        return choice(r, {
          prompt: `${given}의 **밑변**은 무엇일까요?`,
          correct: `$${s(o1, o2)}$`,
          wrong: [`$${s(apex, o1)}$`, `$${s(apex, o2)}$`, "가장 아래에 그려진 변"],
          hints: ["밑변은 꼭지각과 마주 보는 변이에요.", "먼저 길이가 같은 두 변이 만나는 꼭짓점을 찾아요."],
          explain: `길이가 같은 두 변은 꼭짓점 ${apex}에서 만나니 꼭지각은 $\\angle ${apex}$예요. 밑변은 꼭지각과 마주 보는 변, 곧 꼭짓점 ${apex}를 지나지 않는 $${s(o1, o2)}$예요.`,
        });
      },
    },
    {
      id: "bisector",
      title: "꼭지각의 이등분선",
      level: 2,
      make: (r) => {
        const base = `${ISO}에서 $\\angle A$의 이등분선이 밑변 BC와 만나는 점을 D라고 해요.`;
        const kind = r.pick(["half", "double", "angleB", "angleBAD"] as const);
        const why = "꼭지각의 이등분선은 밑변을 수직이등분해요.";
        if (kind === "half") {
          const n = r.int(3, 15) * 2;
          return numeric({
            prompt: `${base} $${seg("BC")} = ${n}\\text{ cm}$일 때 $${seg("BD")}$의 길이는 몇 cm일까요?`,
            answer: n / 2,
            unit: "cm",
            hints: ["꼭지각의 이등분선은 밑변을 어떻게 나누나요?"],
            explain: `${why} 그래서 $${seg("BD")} = ${n} \\div 2 = ${n / 2}\\text{ (cm)}$예요.`,
          });
        }
        if (kind === "double") {
          const n = r.int(3, 14);
          return numeric({
            prompt: `${base} $${seg("CD")} = ${n}\\text{ cm}$일 때 $${seg("BC")}$의 길이는 몇 cm일까요?`,
            answer: 2 * n,
            unit: "cm",
            hints: ["꼭지각의 이등분선은 밑변을 어떻게 나누나요?"],
            explain: `${why} $${seg("BD")} = ${seg("CD")} = ${n}\\text{ cm}$이므로 $${seg("BC")} = ${n} \\times 2 = ${2 * n}\\text{ (cm)}$예요.`,
          });
        }
        const t = r.int(15, 70);
        need(t !== 45);
        if (kind === "angleB") {
          return numeric({
            prompt: `${base} $\\angle BAD = ${t}°$일 때 $\\angle B$는 몇 도일까요?`,
            answer: 90 - t,
            unit: "°",
            hints: ["꼭지각의 이등분선은 밑변과 수직으로 만나요.", "삼각형 ABD의 세 내각의 크기의 합을 생각해요."],
            explain: `${why} $\\angle ADB = 90°$이므로 삼각형 ABD에서 $\\angle B = 180° - 90° - ${t}° = ${90 - t}°$예요.`,
          });
        }
        return numeric({
          prompt: `${base} $\\angle C = ${t}°$일 때 $\\angle CAD$는 몇 도일까요?`,
          answer: 90 - t,
          unit: "°",
          hints: ["꼭지각의 이등분선은 밑변과 수직으로 만나요.", "삼각형 ACD의 세 내각의 크기의 합을 생각해요."],
          explain: `${why} $\\angle ADC = 90°$이므로 삼각형 ACD에서 $\\angle CAD = 180° - 90° - ${t}° = ${90 - t}°$예요.`,
        });
      },
    },
    {
      id: "exterior",
      title: "외각이 주어졌을 때",
      level: 2,
      make: (r) => {
        if (r.bool()) {
          const e = r.int(96, 160);
          need(e !== 120);
          const c = 180 - e;
          const v = r.pick(["B", "C"]);
          return numeric({
            prompt: `${ISO}에서 꼭짓점 ${v}의 외각의 크기가 ${e}°예요. $\\angle A$는 몇 도일까요?`,
            answer: 180 - 2 * c,
            unit: "°",
            hints: ["한 꼭짓점에서 내각과 외각의 크기의 합은 180°예요.", "두 밑각의 크기는 같아요."],
            explain: `$\\angle ${v} = 180° - ${e}° = ${c}°$이고 두 밑각의 크기가 같으니 $\\angle B = \\angle C = ${c}°$예요. 그래서 $\\angle A = 180° - ${2 * c}° = ${180 - 2 * c}°$예요.`,
          });
        }
        const e = r.int(25, 80) * 2;
        need(e !== 120);
        const ask = r.pick(["B", "C"]);
        return numeric({
          prompt: `${ISO}에서 꼭짓점 A의 외각의 크기가 ${e}°예요. $\\angle ${ask}$는 몇 도일까요?`,
          answer: e / 2,
          unit: "°",
          hints: ["먼저 $\\angle A$의 크기를 구해요.", "두 밑각의 크기는 같아요."],
          explain: `$\\angle A = 180° - ${e}° = ${180 - e}°$예요. $\\angle B = \\angle C$이고 둘의 합이 $180° - ${180 - e}° = ${e}°$이므로 $\\angle ${ask} = ${e / 2}°$예요. 삼각형의 한 외각의 크기는 이웃하지 않는 두 내각의 크기의 합과 같다는 것으로도 확인할 수 있어요.`,
        });
      },
    },
    {
      id: "two-cases",
      title: "꼭지각일까, 밑각일까",
      level: 2,
      make: (r) => {
        const t = r.int(10, 44) * 2;
        need(t !== 60);
        const b = (180 - t) / 2;
        const top = 180 - 2 * t;
        return choice(r, {
          prompt: `한 내각의 크기가 ${t}°인 이등변삼각형이 있어요. 나머지 두 내각의 크기로 가능한 경우를 모두 찾은 것은 무엇일까요?`,
          correct: `${b}°, ${b}° 또는 ${t}°, ${top}°`,
          wrong: [`${b}°, ${b}°뿐`, `${t}°, ${top}°뿐`, `${b}°, ${b}° 또는 ${t}°, ${t}°`, `${t}°, ${t}°뿐`],
          hints: [`${t}°인 각이 꼭지각일 때와 밑각일 때를 따로 생각해요.`],
          explain: `${t}°가 꼭지각이면 두 밑각은 $(180° - ${t}°) \\div 2 = ${b}°$씩이에요. ${t}°가 밑각이면 다른 밑각도 ${t}°이고 꼭지각은 $180° - ${t}° \\times 2 = ${top}°$예요. 어느 각인지 정해 주지 않았으니 두 경우가 모두 가능해요.`,
        });
      },
    },
    {
      id: "converse",
      title: "두 각이 같으면 이등변삼각형",
      level: 2,
      make: (r) => {
        const [x, y, z] = r.shuffle(["A", "B", "C"]);
        const beta = r.int(35, 80);
        need(beta !== 60);
        const alpha = 180 - 2 * beta;
        const s = r.int(5, 15);
        const t = Math.round(2 * s * Math.cos((beta * Math.PI) / 180));
        need(t >= 2 && t !== s);
        const sg = (p: string, q: string) => seg([p, q].sort().join(""));
        return numeric({
          prompt: `삼각형 ABC에서 $\\angle ${x} = ${alpha}°$, $\\angle ${y} = ${beta}°$이고 $${sg(x, y)} = ${s}\\text{ cm}$, $${sg(y, z)} = ${t}\\text{ cm}$예요. $${sg(x, z)}$의 길이는 몇 cm일까요?`,
          answer: s,
          unit: "cm",
          hints: [`먼저 나머지 한 각 $\\angle ${z}$의 크기를 구해요.`, "두 내각의 크기가 같은 삼각형은 이등변삼각형이에요. 크기가 같은 두 각과 마주 보는 변끼리 길이가 같아요."],
          explain: `$\\angle ${z} = 180° - ${alpha}° - ${beta}° = ${beta}°$예요. $\\angle ${y} = \\angle ${z}$이니 삼각형 ABC는 $${sg(x, y)} = ${sg(x, z)}$인 이등변삼각형이에요. 그래서 $${sg(x, z)} = ${s}\\text{ cm}$예요.`,
        });
      },
    },
    {
      id: "chain",
      title: "이등변삼각형 속의 이등변삼각형",
      level: 3,
      make: (r) => {
        const a = r.int(10, 25) * 2;
        need(a !== 36);
        const b = (180 - a) / 2;
        return numeric({
          prompt: `${ISO}의 변 AC 위에 점 D가 있고 $${seg("BD")} = ${seg("BC")}$예요. $\\angle A = ${a}°$일 때 $\\angle ABD$는 몇 도일까요?`,
          answer: b - a,
          unit: "°",
          hints: ["이등변삼각형이 두 개 있어요. 삼각형 ABC와 삼각형 BCD예요.", "$\\angle ABC$에서 $\\angle DBC$를 빼면 $\\angle ABD$예요."],
          explain: `삼각형 ABC에서 $\\angle ABC = \\angle C = (180° - ${a}°) \\div 2 = ${b}°$예요. 삼각형 BCD는 $${seg("BD")} = ${seg("BC")}$이니 $\\angle BDC = \\angle C = ${b}°$이고, $\\angle DBC = 180° - ${b}° \\times 2 = ${180 - 2 * b}°$예요. 그래서 $\\angle ABD = ${b}° - ${180 - 2 * b}° = ${b - a}°$예요.`,
        });
      },
    },
    {
      id: "bisect-base",
      title: "밑각의 이등분선이 만드는 각",
      level: 3,
      make: (r) => {
        const a = r.int(5, 25) * 4;
        need(a !== 60);
        const b = (180 - a) / 2;
        const askBDC = r.bool();
        const bdc = a + b / 2;
        return numeric({
          prompt: `${ISO}에서 $\\angle A = ${a}°$예요. $\\angle B$의 이등분선이 변 AC와 만나는 점을 D라고 할 때, $\\angle ${askBDC ? "BDC" : "ADB"}$는 몇 도일까요?`,
          answer: askBDC ? bdc : 180 - bdc,
          unit: "°",
          hints: ["먼저 밑각 $\\angle B$의 크기를 구하고 반으로 나눠요.", `삼각형 ${askBDC ? "BCD" : "ABD"}의 세 내각의 크기의 합을 생각해요.`],
          explain: askBDC
            ? `$\\angle B = \\angle C = (180° - ${a}°) \\div 2 = ${b}°$이므로 $\\angle DBC = ${b / 2}°$예요. 삼각형 BCD에서 $\\angle BDC = 180° - ${b / 2}° - ${b}° = ${bdc}°$예요.`
            : `$\\angle B = (180° - ${a}°) \\div 2 = ${b}°$이므로 $\\angle ABD = ${b / 2}°$예요. 삼각형 ABD에서 $\\angle ADB = 180° - ${a}° - ${b / 2}° = ${180 - bdc}°$예요.`,
        });
      },
    },
  ],
};
export default set;
