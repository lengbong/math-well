import type { PracticeSet } from "@/content/types";
import { josa, linear, need, numeric } from "@/lib/practice";

/** 빗변이 짝수인 피타고라스 수 [직각을 낀 두 변, 빗변] */
const EVEN_TRIPLES: [number, number, number][] = [
  [6, 8, 10], [12, 16, 20], [10, 24, 26], [18, 24, 30], [16, 30, 34], [24, 32, 40], [14, 48, 50], [30, 40, 50], [20, 48, 52], [40, 42, 58],
];

const set: PracticeSet = {
  conceptId: "m3-inscribed-angle",
  templates: [
    {
      id: "central-to-inscribed",
      title: "중심각으로 원주각 구하기",
      level: 1,
      make: (r) => {
        const a = r.int(12, 88);
        return numeric({
          prompt: `원 O에서 호 AB에 대한 중심각 $\\angle AOB$가 $${2 * a}°$예요. 호 AB에 대한 원주각 $\\angle APB$는 몇 도일까요?`,
          answer: a,
          unit: "°",
          hints: ["한 호에 대한 원주각과 중심각 가운데 어느 쪽이 더 클까요? 몇 배일까요?"],
          explain: `원주각은 중심각의 $\\frac{1}{2}$이에요. $\\angle APB = ${2 * a}° \\div 2 = ${a}°$예요.`,
        });
      },
    },
    {
      id: "inscribed-to-central",
      title: "원주각으로 중심각 구하기",
      level: 1,
      make: (r) => {
        const a = r.int(12, 88);
        return numeric({
          prompt: `원 O에서 호 AB에 대한 원주각 $\\angle APB$가 $${a}°$예요. 호 AB에 대한 중심각 $\\angle AOB$는 몇 도일까요?`,
          answer: 2 * a,
          unit: "°",
          hints: ["원주각은 중심각의 $\\frac{1}{2}$이에요. 거꾸로 중심각은 원주각의 몇 배일까요?"],
          explain: `중심각은 원주각의 2배예요. $\\angle AOB = 2 \\times ${a}° = ${2 * a}°$예요.`,
        });
      },
    },
    {
      id: "semicircle",
      title: "지름에 대한 원주각",
      level: 1,
      make: (r) => {
        const a = r.int(12, 78);
        need(a !== 45);
        const [g, k] = r.bool() ? ["CAB", "ABC"] : ["ABC", "CAB"];
        return numeric({
          prompt: `선분 AB가 원 O의 지름이고 점 C는 A, B가 아닌 원 위의 점이에요. $\\angle ${g} = ${a}°$일 때 $\\angle ${k}$는 몇 도일까요?`,
          answer: 90 - a,
          unit: "°",
          hints: ["지름 AB에 대한 원주각 $\\angle ACB$는 몇 도일까요?", "$\\triangle ABC$의 세 각의 합은 180°예요."],
          explain: `지름에 대한 원주각이므로 $\\angle ACB = 90°$예요. $\\triangle ABC$에서 $\\angle ${k} = 180° - 90° - ${a}° = ${90 - a}°$예요.`,
        });
      },
    },
    {
      id: "same-arc-equation",
      title: "같은 호에 대한 원주각",
      level: 2,
      make: (r) => {
        const x = r.int(4, 20);
        const [q, p] = r.sample([1, 2, 3, 4, 5], 2).sort((m, n) => m - n);
        need(p - q >= 2);
        const val = r.int(25, 85);
        const [c1, c2] = [val - p * x, val - q * x];
        need(c1 !== 0 && c2 !== 0 && Math.abs(c1) <= 70 && Math.abs(c2) <= 70);
        const e1 = linear([[p, "x"], [c1, ""]]);
        const e2 = linear([[q, "x"], [c2, ""]]);
        return numeric({
          prompt: `원 O에서 호 AB에 대한 두 원주각 $\\angle APB$, $\\angle AQB$의 크기가 각각 $(${e1})°$, $(${e2})°$예요. $x$의 값을 구하세요.`,
          answer: x,
          hints: ["한 호에 대한 원주각의 크기는 모두 같아요.", `방정식 $${e1} = ${e2}$의 해를 구해요.`],
          explain: `두 각은 같은 호 AB에 대한 원주각이라 크기가 같아요. $${e1} = ${e2}$에서 $${linear([[p - q, "x"]])} = ${c2 - c1}$이므로 ${josa(`$x = ${x}$`, "이에요/예요")}. 이때 두 원주각은 모두 ${val}°예요.`,
        });
      },
    },
    {
      id: "center-isosceles",
      title: "원주각과 반지름이 만드는 이등변삼각형",
      level: 2,
      make: (r) => {
        const a = r.int(22, 78);
        need(a !== 45);
        const back = r.bool(0.4);
        const side = r.pick(["OBC", "OCB"]);
        return numeric({
          prompt: back
            ? `원 O 위의 세 점 A, B, C에 대하여 $\\angle ${side} = ${90 - a}°$예요. 원의 중심 O가 $\\triangle ABC$의 안쪽에 있을 때 $\\angle BAC$는 몇 도일까요?`
            : `원 O 위의 세 점 A, B, C에 대하여 $\\angle BAC = ${a}°$예요. 원의 중심 O가 $\\triangle ABC$의 안쪽에 있을 때 $\\angle ${side}$는 몇 도일까요?`,
          answer: back ? a : 90 - a,
          unit: "°",
          hints: back
            ? ["$\\overline{OB} = \\overline{OC}$(반지름)라서 $\\triangle OBC$는 이등변삼각형이에요. $\\angle BOC$부터 구해요.", "$\\angle BAC$는 호 BC에 대한 원주각, $\\angle BOC$는 중심각이에요."]
            : ["$\\angle BAC$는 호 BC에 대한 원주각이에요. 중심각 $\\angle BOC$부터 구해요.", "$\\overline{OB} = \\overline{OC}$(반지름)라서 $\\triangle OBC$는 이등변삼각형이에요."],
          explain: back
            ? `$\\overline{OB} = \\overline{OC}$(반지름)라서 $\\triangle OBC$의 두 밑각이 ${90 - a}°씩이고, $\\angle BOC = 180° - 2 \\times ${90 - a}° = ${2 * a}°$예요. 원주각은 중심각의 절반이므로 $\\angle BAC = ${2 * a}° \\div 2 = ${a}°$예요.`
            : `$\\angle BOC = 2 \\times ${a}° = ${2 * a}°$예요. $\\overline{OB} = \\overline{OC}$(반지름)라서 $\\triangle OBC$는 이등변삼각형이고, $\\angle ${side} = (180° - ${2 * a}°) \\div 2 = ${90 - a}°$예요.`,
        });
      },
    },
    {
      id: "inscribed-quadrilateral",
      title: "원에 내접하는 사각형",
      level: 2,
      make: (r) => {
        const [a, b] = [r.int(55, 125), r.int(55, 125)];
        need(a !== 90 && b !== 90 && a !== b && a + b !== 180);
        const ask = r.pick([
          { n: "C", v: 180 - a, from: "A", fv: a },
          { n: "D", v: 180 - b, from: "B", fv: b },
        ]);
        return numeric({
          prompt: `원에 내접하는 사각형 ABCD에서 $\\angle A = ${a}°$, $\\angle B = ${b}°$예요. $\\angle ${ask.n}$는 몇 도일까요?`,
          answer: ask.v,
          unit: "°",
          hints: [`$\\angle ${ask.n}$와 마주 보는 각은 어느 각일까요?`, "원에 내접하는 사각형에서 마주 보는 두 각은 원을 둘로 나눈 두 호를 하나씩 바라보는 원주각이에요."],
          explain: `마주 보는 두 각 $\\angle ${ask.from}$와 $\\angle ${ask.n}$가 바라보는 두 호의 중심각의 합은 360°이니, 원주각의 합은 그 절반인 180°예요. $\\angle ${ask.n} = 180° - ${ask.fv}° = ${ask.v}°$예요.`,
        });
      },
    },
    {
      id: "diameter-pythagoras",
      title: "지름과 직각삼각형",
      level: 2,
      make: (r) => {
        const [p, q, h] = r.pick(EVEN_TRIPLES);
        const [ac, bc] = r.bool() ? [p, q] : [q, p];
        const back = r.bool(0.4);
        return numeric({
          prompt: back
            ? `선분 AB는 반지름의 길이가 ${h / 2} cm인 원 O의 지름이고, 점 C는 원 위의 점이에요. $\\overline{AC} = ${ac}\\text{ cm}$일 때 $\\overline{BC}$는 몇 cm일까요?`
            : `선분 AB는 원 O의 지름이고 점 C는 원 위의 점이에요. $\\overline{AC} = ${ac}\\text{ cm}$, $\\overline{BC} = ${bc}\\text{ cm}$일 때 이 원의 반지름의 길이는 몇 cm일까요?`,
          answer: back ? bc : h / 2,
          unit: "cm",
          hints: ["지름에 대한 원주각 $\\angle ACB$는 90°예요. $\\triangle ABC$는 어떤 삼각형일까요?", "빗변은 지름 AB예요. 피타고라스 정리를 써요."],
          explain: back
            ? `지름에 대한 원주각이므로 $\\angle ACB = 90°$이고, 빗변은 지름 $\\overline{AB} = ${h}$ cm예요. $\\overline{BC}^2 = ${h}^2 - ${ac}^2 = ${bc * bc}$이므로 $\\overline{BC} = ${bc}$ (cm)예요.`
            : `지름에 대한 원주각이므로 $\\angle ACB = 90°$예요. $\\overline{AB}^2 = ${ac}^2 + ${bc}^2 = ${h * h}$에서 지름이 ${h} cm이니 반지름은 $${h} \\div 2 = ${h / 2}$ (cm)예요.`,
        });
      },
    },
    {
      id: "three-central-angles",
      title: "중심각으로 삼각형의 각 구하기",
      level: 3,
      make: (r) => {
        const [x, y] = [r.int(50, 85) * 2, r.int(50, 85) * 2];
        const z = 360 - x - y;
        need(z < 180 && z >= 60 && x !== y && z !== x && z !== y);
        return numeric({
          prompt: `원 O에 내접하는 $\\triangle ABC$에서 중심 O가 삼각형의 안쪽에 있고 $\\angle AOB = ${x}°$, $\\angle BOC = ${y}°$예요. $\\angle ABC$는 몇 도일까요?`,
          answer: z / 2,
          unit: "°",
          hints: ["$\\angle ABC$는 호 AC에 대한 원주각이에요. 호 AC에 대한 중심각은 어느 각일까요?", "점 O 둘레의 세 각 $\\angle AOB$, $\\angle BOC$, $\\angle COA$의 합은 360°예요."],
          explain: `$\\angle AOC = 360° - ${x}° - ${y}° = ${z}°$예요. $\\angle ABC$는 호 AC에 대한 원주각이므로 $\\angle ABC = ${z}° \\div 2 = ${z / 2}°$예요.`,
        });
      },
    },
    {
      id: "diameter-and-same-arc",
      title: "지름과 같은 호에 대한 원주각",
      level: 3,
      make: (r) => {
        const a = r.int(15, 75);
        need(a !== 45);
        const adc = r.bool(0.75);
        return numeric({
          prompt: `선분 AB는 원 O의 지름이고, 점 C는 지름 AB의 위쪽 반원 위에, 점 D는 아래쪽 반원 위에 있어요. $\\angle CAB = ${a}°$일 때 $\\angle ${adc ? "ADC" : "CDB"}$는 몇 도일까요?`,
          answer: adc ? 90 - a : a,
          unit: "°",
          hints: adc
            ? ["먼저 $\\triangle ABC$에서 $\\angle ACB$와 $\\angle ABC$를 구해요.", "$\\angle ADC$와 $\\angle ABC$는 같은 호 AC에 대한 원주각이에요."]
            : ["$\\angle CDB$는 어느 호에 대한 원주각일까요?", "같은 호 BC에 대한 원주각을 하나 더 찾아요. 점 A와 D는 현 BC에 대하여 같은 쪽에 있어요."],
          explain: adc
            ? `AB가 지름이라 $\\angle ACB = 90°$이고 $\\angle ABC = 180° - 90° - ${a}° = ${90 - a}°$예요. 점 B와 D는 현 AC에 대하여 같은 쪽에 있으니 $\\angle ADC$와 $\\angle ABC$는 같은 호 AC에 대한 원주각이에요. 그래서 $\\angle ADC = ${90 - a}°$예요.`
            : `점 A와 D는 현 BC에 대하여 같은 쪽에 있으니, $\\angle CDB$와 $\\angle CAB$는 같은 호 BC에 대한 원주각이에요. 한 호에 대한 원주각의 크기는 모두 같으므로 $\\angle CDB = ${a}°$예요.`,
        });
      },
    },
  ],
};
export default set;
