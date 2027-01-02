import type { PracticeSet } from "@/content/types";
import { choice, josa, need, numeric } from "@/lib/practice";

const CM2 = "\\,(\\text{cm}^2)";
const CM3 = "\\,(\\text{cm}^3)";
const BOX = "□에 알맞은 수를 쓰세요.";
/** 원뿔의 [밑면의 반지름, 높이, 모선의 길이]로 쓸 수 있는 세 수 */
const CONES: [number, number, number][] = [
  [3, 4, 5],
  [4, 3, 5],
  [6, 8, 10],
  [8, 6, 10],
  [5, 12, 13],
  [12, 5, 13],
  [9, 12, 15],
  [12, 9, 15],
  [8, 15, 17],
  [15, 8, 17],
  [12, 16, 20],
  [16, 12, 20],
];

const set: PracticeSet = {
  conceptId: "m1-pyramid-cone-sphere-measure",
  templates: [
    {
      id: "pyramid-volume",
      title: "각뿔의 부피",
      level: 1,
      make: (r) => {
        const name = r.pick(["삼각뿔", "사각뿔", "오각뿔", "육각뿔"]);
        const base = r.int(6, 48);
        const h = r.int(3, 12);
        need((base * h) % 3 === 0);
        return numeric({
          prompt: `밑넓이가 $${base}\\,\\text{cm}^2$이고 높이가 ${h} cm인 ${name}의 부피는 몇 $\\text{cm}^3$일까요?`,
          answer: (base * h) / 3,
          unit: "cm³",
          hints: ["밑넓이와 높이가 같은 기둥의 부피를 먼저 떠올려요.", "뿔의 부피는 기둥의 $\\frac{1}{3}$이에요."],
          explain: `뿔의 부피는 $\\frac{1}{3} \\times (\\text{밑넓이}) \\times (\\text{높이})$예요. $\\frac{1}{3} \\times ${base} \\times ${h} = ${(base * h) / 3}${CM3}$예요.`,
        });
      },
    },
    {
      id: "cone-volume",
      title: "원뿔의 부피",
      level: 1,
      make: (r) => {
        const rad = r.int(2, 9);
        const h = r.int(2, 12);
        need(rad !== h && (rad * rad * h) % 3 === 0);
        return numeric({
          prompt: `밑면의 반지름이 ${rad} cm, 높이가 ${h} cm인 원뿔의 부피는 $\\square\\pi\\,\\text{cm}^3$예요. ${BOX}`,
          answer: (rad * rad * h) / 3,
          unit: "π",
          hints: ["밑넓이는 $\\pi r^2$이에요.", "원뿔의 부피는 밑면과 높이가 같은 원기둥의 $\\frac{1}{3}$이에요."],
          explain: `$\\frac{1}{3} \\times \\pi \\times ${rad}^2 \\times ${h} = \\frac{1}{3} \\times ${rad * rad * h}\\pi = ${(rad * rad * h) / 3}\\pi${CM3}$예요.`,
        });
      },
    },
    {
      id: "sphere-surface",
      title: "구의 겉넓이",
      level: 1,
      make: (r) => {
        const rad = r.int(2, 12);
        const byDiameter = r.bool(0.4);
        return numeric({
          prompt: `${byDiameter ? `지름이 ${2 * rad} cm` : `반지름이 ${rad} cm`}인 구의 겉넓이는 $\\square\\pi\\,\\text{cm}^2$예요. ${BOX}`,
          answer: 4 * rad * rad,
          unit: "π",
          hints: [byDiameter ? "먼저 반지름을 구해요. 반지름은 지름의 절반이에요." : "구의 겉넓이는 반지름이 같은 원의 넓이의 4배예요.", "구의 겉넓이는 $4\\pi r^2$이에요."],
          explain: `${byDiameter ? `반지름은 $${2 * rad} \\div 2 = ${rad}$(cm)예요. ` : ""}구의 겉넓이는 $4 \\times \\pi \\times ${rad}^2 = ${4 * rad * rad}\\pi${CM2}$예요.`,
        });
      },
    },
    {
      id: "pyramid-surface",
      title: "사각뿔의 겉넓이",
      level: 2,
      make: (r) => {
        const a = r.int(3, 12);
        const s = r.int(4, 15);
        need(2 * s > a && a !== s);
        const side = 2 * a * s;
        return numeric({
          prompt: `밑면은 한 변이 ${a} cm인 정사각형이고, 옆면은 밑변 ${a} cm, 높이 ${s} cm인 합동인 이등변삼각형 4개인 사각뿔이 있어요. 겉넓이는 몇 $\\text{cm}^2$일까요?`,
          answer: a * a + side,
          unit: "cm²",
          hints: ["(뿔의 겉넓이) = (밑넓이) + (옆넓이)예요. 밑면은 1개뿐이에요.", "옆면인 삼각형 한 개의 넓이를 구해 4배 해요."],
          explain: `밑넓이 $${a} \\times ${a} = ${a * a}$, 옆넓이 $\\left(\\frac{1}{2} \\times ${a} \\times ${s}\\right) \\times 4 = ${side}$이니 겉넓이는 $${a * a} + ${side} = ${a * a + side}${CM2}$예요.`,
        });
      },
    },
    {
      id: "cone-surface",
      title: "원뿔의 겉넓이",
      level: 2,
      make: (r) => {
        const rad = r.int(2, 9);
        const l = r.int(4, 15);
        need(l > rad);
        return numeric({
          prompt: `밑면의 반지름이 ${rad} cm, 모선의 길이가 ${l} cm인 원뿔의 겉넓이는 $\\square\\pi\\,\\text{cm}^2$예요. ${BOX}`,
          answer: rad * rad + rad * l,
          unit: "π",
          hints: ["옆면을 펼치면 반지름이 모선의 길이, 호의 길이가 밑면의 둘레인 부채꼴이에요.", "옆넓이는 $\\pi r l$이고, 여기에 밑넓이 $\\pi r^2$ 한 개를 더해요."],
          explain: `밑넓이 $${rad * rad}\\pi$, 옆넓이 $\\pi \\times ${rad} \\times ${l} = ${rad * l}\\pi$이니 겉넓이는 $${rad * rad}\\pi + ${rad * l}\\pi = ${rad * rad + rad * l}\\pi${CM2}$예요.`,
        });
      },
    },
    {
      id: "cone-lateral",
      title: "높이와 모선 구별하기",
      level: 2,
      make: (r) => {
        const [rad, h, l] = r.pick(CONES);
        const opt = (k: number) => `$${k}\\pi\\,\\text{cm}^2$`;
        return choice(r, {
          prompt: `밑면의 반지름이 ${rad} cm, 높이가 ${h} cm, 모선의 길이가 ${l} cm인 원뿔 모양 고깔모자가 있어요. 이 고깔모자의 옆면의 넓이는 얼마일까요?`,
          correct: opt(rad * l),
          wrong: [opt(rad * h), opt(2 * rad * l), opt(rad * rad + rad * l), opt(rad * rad + rad * h)],
          hints: ["옆면을 펼치면 부채꼴이에요. 부채꼴의 반지름은 높이일까요, 모선의 길이일까요?", "부채꼴의 넓이는 $\\frac{1}{2} \\times (\\text{반지름}) \\times (\\text{호의 길이})$예요."],
          explain: `옆면을 펼친 부채꼴은 반지름이 모선의 길이 ${l} cm, 호의 길이가 밑면의 둘레 $2\\pi \\times ${rad} = ${2 * rad}\\pi$(cm)예요. 옆넓이는 $\\frac{1}{2} \\times ${l} \\times ${2 * rad}\\pi = ${rad * l}\\pi${CM2}$예요. 높이 ${h} cm는 쓰지 않아요.`,
        });
      },
    },
    {
      id: "sphere-volume",
      title: "구와 반구의 부피",
      level: 2,
      make: (r) => {
        const rad = r.pick([3, 6, 9, 12]);
        const half = r.bool();
        const byDiameter = r.bool(0.4);
        const full = (4 * rad ** 3) / 3;
        const ans = half ? full / 2 : full;
        return numeric({
          prompt: `${byDiameter ? `지름이 ${2 * rad} cm` : `반지름이 ${rad} cm`}인 ${half ? "반구" : "구"}의 부피는 $\\square\\pi\\,\\text{cm}^3$예요. ${BOX}`,
          answer: ans,
          unit: "π",
          hints: [byDiameter ? "먼저 반지름을 구해요. 반지름은 지름의 절반이에요." : "구의 부피는 $\\frac{4}{3}\\pi r^3$이에요.", half ? "반구의 부피는 구의 부피의 절반이에요." : "반지름을 세 번 곱하는 것을 잊지 마세요."],
          explain: `${byDiameter ? `반지름은 $${2 * rad} \\div 2 = ${rad}$(cm)예요. ` : ""}구의 부피는 $\\frac{4}{3} \\times \\pi \\times ${rad}^3 = \\frac{4}{3} \\times ${rad ** 3}\\pi = ${full}\\pi${CM3}$예요.${half ? ` 반구는 그 절반이니 $${full}\\pi \\div 2 = ${ans}\\pi${CM3}$예요.` : ""}`,
        });
      },
    },
    {
      id: "one-two-three",
      title: "원뿔 : 구 : 원기둥",
      level: 2,
      make: (r) => {
        const solids = [
          { name: "원뿔", part: 1 },
          { name: "구", part: 2 },
          { name: "원기둥", part: 3 },
        ];
        const [from, to] = r.sample(solids, 2);
        const k = r.int(4, 40);
        const given = from.part * k;
        const ans = to.part * k;
        const toTex = (name: string) => (name === "원뿔" ? "원뿔의" : name === "구" ? "구의" : "원기둥의");
        return numeric({
          prompt: `원기둥 모양의 통에 구가 꼭 맞게 들어가요. 또 이 원기둥과 밑면이 합동이고 높이가 같은 원뿔이 있어요. ${toTex(from.name)} 부피가 $${given}\\pi\\,\\text{cm}^3$일 때, ${toTex(to.name)} 부피는 $\\square\\pi\\,\\text{cm}^3$예요. ${BOX}`,
          answer: ans,
          unit: "π",
          hints: ["원뿔의 부피는 원기둥의 $\\frac{1}{3}$, 꼭 맞는 구의 부피는 원기둥의 $\\frac{2}{3}$예요.", "부피의 비는 원뿔 : 구 : 원기둥 = 1 : 2 : 3이에요."],
          explain: `부피의 비는 원뿔 : 구 : 원기둥 = 1 : 2 : 3이에요. ${toTex(from.name)} 부피 $${given}\\pi$가 비의 ${from.part}에 해당하니 비의 1은 $${k}\\pi$예요. ${toTex(to.name)} 부피는 $${k}\\pi \\times ${to.part} = ${ans}\\pi${CM3}$예요.`,
        });
      },
    },
    {
      id: "ice-cream",
      title: "원뿔에 반구를 얹은 입체",
      level: 3,
      make: (r) => {
        const rad = r.int(2, 6);
        const h = r.int(3, 15);
        need(h > rad && (rad * rad * h) % 3 === 0 && (2 * rad ** 3) % 3 === 0);
        const cone = (rad * rad * h) / 3;
        const half = (2 * rad ** 3) / 3;
        return numeric({
          prompt: `밑면의 반지름이 ${rad} cm, 높이가 ${h} cm인 원뿔 모양 콘 위에 반지름이 ${rad} cm인 반구 모양 아이스크림을 올렸어요. 콘 안과 반구를 합한 전체의 부피는 $\\square\\pi\\,\\text{cm}^3$예요. ${BOX}`,
          answer: cone + half,
          unit: "π",
          hints: ["원뿔의 부피와 반구의 부피를 따로 구해 더해요.", "반구의 부피는 구의 부피 $\\frac{4}{3}\\pi r^3$의 절반이에요."],
          explain: `원뿔은 $\\frac{1}{3} \\times \\pi \\times ${rad}^2 \\times ${h} = ${cone}\\pi$, 반구는 $\\frac{1}{2} \\times \\frac{4}{3}\\pi \\times ${rad}^3 = ${half}\\pi$예요. 모두 $${cone}\\pi + ${half}\\pi = ${cone + half}\\pi${CM3}$예요.`,
        });
      },
    },
    {
      id: "reverse",
      title: "부피·겉넓이로 길이 구하기",
      level: 3,
      make: (r) => {
        const kind = r.pick(["cone", "pyramid", "sphere"] as const);
        if (kind === "cone") {
          const rad = r.int(2, 9);
          const h = r.int(2, 15);
          need(rad !== h && (rad * rad * h) % 3 === 0);
          const V = (rad * rad * h) / 3;
          return numeric({
            prompt: `밑면의 반지름이 ${rad} cm이고 부피가 $${V}\\pi\\,\\text{cm}^3$인 원뿔의 높이는 몇 cm일까요?`,
            answer: h,
            unit: "cm",
            hints: ["밑면과 높이가 같은 원기둥의 부피는 원뿔의 3배예요.", "원기둥의 부피를 밑넓이로 나누면 높이가 나와요."],
            explain: `밑면과 높이가 같은 원기둥의 부피는 $${V}\\pi \\times 3 = ${3 * V}\\pi$예요. 밑넓이가 $\\pi \\times ${rad}^2 = ${rad * rad}\\pi$이니 높이는 $${3 * V}\\pi \\div ${rad * rad}\\pi = ${h}$(cm)예요.`,
          });
        }
        if (kind === "pyramid") {
          const a = r.int(3, 10);
          const h = r.int(3, 15);
          need(a !== h && (a * a * h) % 3 === 0);
          const V = (a * a * h) / 3;
          return numeric({
            prompt: `밑면이 한 변의 길이가 ${a} cm인 정사각형이고 부피가 $${V}\\,\\text{cm}^3$인 사각뿔의 높이는 몇 cm일까요?`,
            answer: h,
            unit: "cm",
            hints: ["밑면과 높이가 같은 사각기둥의 부피는 사각뿔의 3배예요.", "기둥의 부피를 밑넓이로 나누면 높이가 나와요."],
            explain: `밑면과 높이가 같은 사각기둥의 부피는 $${V} \\times 3 = ${3 * V}\\,(\\text{cm}^3)$예요. 밑넓이가 $${a} \\times ${a} = ${a * a}$이니 높이는 $${3 * V} \\div ${a * a} = ${h}$(cm)예요.`,
          });
        }
        const rad = r.int(2, 12);
        const S = 4 * rad * rad;
        return numeric({
          prompt: `겉넓이가 $${S}\\pi\\,\\text{cm}^2$인 구의 반지름은 몇 cm일까요?`,
          answer: rad,
          unit: "cm",
          hints: ["구의 겉넓이는 $4\\pi r^2$이에요.", `$4 \\times r^2 = ${S}$에서 먼저 $r^2$의 값을 구해요.`],
          explain: `$4\\pi r^2 = ${S}\\pi$이니 ${josa(`$r^2 = ${S} \\div 4 = ${rad * rad}$`, "이에요/예요")}. $${rad} \\times ${rad} = ${rad * rad}$이므로 반지름은 ${rad} cm예요.`,
        });
      },
    },
  ],
};
export default set;
