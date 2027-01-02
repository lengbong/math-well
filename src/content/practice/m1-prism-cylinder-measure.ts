import type { PracticeSet } from "@/content/types";
import { choice, josa, need, numeric } from "@/lib/practice";

const CM2 = "\\,(\\text{cm}^2)";
const CM3 = "\\,(\\text{cm}^3)";
const BOX = "□에 알맞은 수를 쓰세요.";
/** 세 변의 길이가 자연수인 직각삼각형: [직각을 낀 두 변, 빗변] */
const TRIPLES: [number, number, number][] = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [9, 12, 15],
  [8, 15, 17],
];

const set: PracticeSet = {
  conceptId: "m1-prism-cylinder-measure",
  templates: [
    {
      id: "prism-volume",
      title: "각기둥의 부피",
      level: 1,
      make: (r) => {
        const name = r.pick(["삼각기둥", "사각기둥", "오각기둥", "육각기둥"]);
        const base = r.int(6, 40);
        const h = r.int(3, 12);
        return numeric({
          prompt: `밑넓이가 $${base}\\,\\text{cm}^2$이고 높이가 ${h} cm인 ${name}의 부피는 몇 $\\text{cm}^3$일까요?`,
          answer: base * h,
          unit: "cm³",
          hints: ["밑면이 어떤 다각형이든 (기둥의 부피) = (밑넓이) × (높이)예요."],
          explain: `(밑넓이) × (높이)로 구해요. $${base} \\times ${h} = ${base * h}${CM3}$예요.`,
        });
      },
    },
    {
      id: "cylinder-volume",
      title: "원기둥의 부피",
      level: 1,
      make: (r) => {
        const rad = r.int(2, 9);
        const h = r.int(2, 12);
        need(rad !== h);
        return numeric({
          prompt: `밑면의 반지름이 ${rad} cm, 높이가 ${h} cm인 원기둥의 부피는 $\\square\\pi\\,\\text{cm}^3$예요. ${BOX}`,
          answer: rad * rad * h,
          unit: "π",
          hints: ["밑넓이는 원의 넓이 $\\pi r^2$이에요.", "밑넓이에 높이를 곱해요."],
          explain: `밑넓이는 $\\pi \\times ${rad}^2 = ${rad * rad}\\pi$예요. 부피는 $${rad * rad}\\pi \\times ${h} = ${rad * rad * h}\\pi${CM3}$예요.`,
        });
      },
    },
    {
      id: "box-surface",
      title: "사각기둥의 겉넓이",
      level: 1,
      make: (r) => {
        const a = r.int(2, 9);
        const b = r.int(2, 9);
        const h = r.int(3, 12);
        need(a > b && h !== a && h !== b);
        const side = 2 * (a + b) * h;
        return numeric({
          prompt: `밑면의 가로가 ${a} cm, 세로가 ${b} cm이고 높이가 ${h} cm인 사각기둥의 겉넓이는 몇 $\\text{cm}^2$일까요?`,
          answer: 2 * a * b + side,
          unit: "cm²",
          hints: ["(겉넓이) = (밑넓이) × 2 + (옆넓이)예요.", "옆넓이는 (밑면의 둘레) × (높이)예요."],
          explain: `밑면 하나의 넓이가 $${a} \\times ${b} = ${a * b}$이니 두 밑면의 넓이는 ${2 * a * b}, 옆넓이는 ${josa(`$(${a} + ${b} + ${a} + ${b}) \\times ${h} = ${side}$`, "이에요/예요")}. 겉넓이는 $${2 * a * b} + ${side} = ${2 * a * b + side}${CM2}$예요.`,
        });
      },
    },
    {
      id: "triangular-prism-surface",
      title: "삼각기둥의 겉넓이",
      level: 2,
      make: (r) => {
        const [a, b, c] = r.pick(TRIPLES);
        const h = r.int(4, 15);
        const base = (a * b) / 2;
        const side = (a + b + c) * h;
        return numeric({
          prompt: `밑면이 세 변의 길이가 ${a} cm, ${b} cm, ${c} cm인 직각삼각형이고 높이가 ${h} cm인 삼각기둥의 겉넓이는 몇 $\\text{cm}^2$일까요?`,
          answer: 2 * base + side,
          unit: "cm²",
          hints: [`밑면인 직각삼각형에서 직각을 낀 두 변은 ${a} cm와 ${b} cm예요(가장 긴 변이 빗변).`, "옆면을 이어 붙이면 가로가 밑면의 둘레, 세로가 높이인 직사각형이에요."],
          explain: `밑면 하나의 넓이가 $\\frac{1}{2} \\times ${a} \\times ${b} = ${base}$이니 두 밑면의 넓이는 ${2 * base}, 옆넓이는 ${josa(`$(${a} + ${b} + ${c}) \\times ${h} = ${side}$`, "이에요/예요")}. 겉넓이는 $${2 * base} + ${side} = ${2 * base + side}${CM2}$예요.`,
        });
      },
    },
    {
      id: "cylinder-surface",
      title: "원기둥의 겉넓이",
      level: 2,
      make: (r) => {
        const rad = r.int(2, 8);
        const h = r.int(3, 12);
        need(rad !== h);
        const base = rad * rad;
        const side = 2 * rad * h;
        return numeric({
          prompt: `밑면의 반지름이 ${rad} cm, 높이가 ${h} cm인 원기둥의 겉넓이는 $\\square\\pi\\,\\text{cm}^2$예요. ${BOX}`,
          answer: 2 * base + side,
          unit: "π",
          hints: ["밑면은 위아래로 2개예요.", "옆면을 펼친 직사각형의 가로는 밑면인 원의 둘레 $2\\pi r$이에요."],
          explain: `밑넓이 $${base}\\pi$가 2개라 $${2 * base}\\pi$, 옆넓이는 $2\\pi \\times ${rad} \\times ${h} = ${side}\\pi$예요. 겉넓이는 $${2 * base}\\pi + ${side}\\pi = ${2 * base + side}\\pi${CM2}$예요.`,
        });
      },
    },
    {
      id: "cylinder-lateral",
      title: "원기둥의 옆넓이",
      level: 2,
      make: (r) => {
        const rad = r.int(2, 9);
        const h = r.int(3, 12);
        need(rad !== h && rad !== 2);
        const opt = (k: number) => `$${k}\\pi\\,\\text{cm}^2$`;
        return choice(r, {
          prompt: `밑면의 반지름이 ${rad} cm, 높이가 ${h} cm인 원기둥 모양 캔의 옆면에 빈틈없이 꼭 맞는 라벨을 붙이려고 해요. 라벨의 넓이는 얼마일까요?`,
          correct: opt(2 * rad * h),
          wrong: [opt(rad * h), opt(rad * rad * h), opt(2 * rad * rad + 2 * rad * h), opt(rad * rad + 2 * rad * h)],
          hints: ["라벨을 펼치면 직사각형이에요. 세로는 캔의 높이예요.", "가로는 밑면을 한 바퀴 감싸니 원의 둘레 $2\\pi r$이에요."],
          explain: `옆면을 펼친 직사각형의 가로는 밑면의 둘레 $2\\pi \\times ${rad} = ${2 * rad}\\pi$(cm), 세로는 ${h} cm예요. 넓이는 $${2 * rad}\\pi \\times ${h} = ${2 * rad * h}\\pi${CM2}$예요. 가로를 반지름이나 지름으로 쓰지 않게 조심해요.`,
        });
      },
    },
    {
      id: "height-from-volume",
      title: "부피로 높이 구하기",
      level: 2,
      make: (r) => {
        const h = r.int(3, 12);
        if (r.bool()) {
          const rad = r.int(2, 8);
          need(rad !== h);
          const V = rad * rad * h;
          return numeric({
            prompt: `밑면의 반지름이 ${rad} cm이고 부피가 $${V}\\pi\\,\\text{cm}^3$인 원기둥의 높이는 몇 cm일까요?`,
            answer: h,
            unit: "cm",
            hints: ["먼저 밑넓이를 구해요.", "(높이) = (부피) ÷ (밑넓이)예요."],
            explain: `밑넓이는 $\\pi \\times ${rad}^2 = ${rad * rad}\\pi\\,(\\text{cm}^2)$예요. 높이는 $${V}\\pi \\div ${rad * rad}\\pi = ${h}$(cm)예요.`,
          });
        }
        const a = r.int(3, 9);
        const b = r.int(2, 8);
        need(a > b);
        const V = a * b * h;
        return numeric({
          prompt: `밑면의 가로가 ${a} cm, 세로가 ${b} cm이고 부피가 $${V}\\,\\text{cm}^3$인 사각기둥의 높이는 몇 cm일까요?`,
          answer: h,
          unit: "cm",
          hints: ["먼저 밑넓이를 구해요.", "(높이) = (부피) ÷ (밑넓이)예요."],
          explain: `밑넓이는 $${a} \\times ${b} = ${a * b}\\,(\\text{cm}^2)$예요. 높이는 $${V} \\div ${a * b} = ${h}$(cm)예요.`,
        });
      },
    },
    {
      id: "scale-volume",
      title: "길이를 늘리면 부피는 몇 배?",
      level: 2,
      make: (r) => {
        const rad = r.int(2, 6);
        const h = r.int(3, 10);
        const kr = r.pick([1, 2, 3]);
        const kh = r.pick([1, 2, 3, 4]);
        need(rad !== h && !(kr === 1 && kh === 1));
        const change = kr === 1 ? `높이만 ${kh}배로` : kh === 1 ? `밑면의 반지름만 ${kr}배로` : `밑면의 반지름을 ${kr}배로, 높이를 ${kh}배로`;
        const v0 = rad * rad * h;
        const v1 = rad * kr * (rad * kr) * (h * kh);
        return numeric({
          prompt: `밑면의 반지름이 ${rad} cm, 높이가 ${h} cm인 원기둥이 있어요. ${change} 늘리면 부피는 처음의 몇 배가 될까요?`,
          answer: kr * kr * kh,
          unit: "배",
          hints: ["부피는 $\\pi r^2 h$예요. 반지름은 두 번 곱해져요.", "처음 부피와 나중 부피를 각각 구해서 비교해도 돼요."],
          explain: `처음 부피는 $\\pi \\times ${rad}^2 \\times ${h} = ${v0}\\pi$, 나중 부피는 $\\pi \\times ${rad * kr}^2 \\times ${h * kh} = ${v1}\\pi$예요. $${v1} \\div ${v0} = ${kr * kr * kh}$(배)예요. ${kr > 1 ? `반지름이 ${kr}배가 되면 밑넓이는 $${kr} \\times ${kr} = ${kr * kr}$(배)가 돼요.` : "높이가 늘어난 만큼만 부피가 늘어요."}`,
        });
      },
    },
    {
      id: "water-tank",
      title: "수조에 넣은 돌",
      level: 3,
      make: (r) => {
        const a = r.pick([8, 10, 12, 15, 20, 25, 30]);
        const b = r.pick([6, 8, 10, 12, 15, 20]);
        const d = r.int(2, 6);
        need(a > b);
        const V = a * b * d;
        if (r.bool()) {
          return numeric({
            prompt: `밑면의 가로가 ${a} cm, 세로가 ${b} cm인 직육면체 수조에 물이 들어 있어요. 돌을 넣어 완전히 잠기게 했더니 물의 높이가 ${d} cm 올라갔어요. 돌의 부피는 몇 $\\text{cm}^3$일까요?`,
            answer: V,
            unit: "cm³",
            hints: ["돌이 차지한 만큼 물이 위로 올라가요.", "늘어난 부분은 수조와 밑면이 같고 높이가 올라간 물의 높이인 기둥이에요."],
            explain: `늘어난 부분은 밑넓이가 $${a} \\times ${b} = ${a * b}$, 높이가 ${d}인 기둥이에요. 돌의 부피는 $${a * b} \\times ${d} = ${V}${CM3}$예요.`,
          });
        }
        return numeric({
          prompt: `밑면의 가로가 ${a} cm, 세로가 ${b} cm인 직육면체 수조에 물이 들어 있어요. 부피가 $${V}\\,\\text{cm}^3$인 돌을 넣어 완전히 잠기게 하면 물의 높이는 몇 cm 올라갈까요? (물은 넘치지 않아요.)`,
          answer: d,
          unit: "cm",
          hints: ["돌의 부피만큼 물이 위로 올라가요.", "올라간 부분은 수조와 밑면이 같은 기둥이에요. (높이) = (부피) ÷ (밑넓이)"],
          explain: `수조의 밑넓이는 $${a} \\times ${b} = ${a * b}\\,(\\text{cm}^2)$예요. 돌의 부피만큼 물이 올라가니 올라간 높이는 $${V} \\div ${a * b} = ${d}$(cm)예요.`,
        });
      },
    },
    {
      id: "height-from-surface",
      title: "겉넓이로 높이 구하기",
      level: 3,
      make: (r) => {
        const rad = r.int(2, 8);
        const h = r.int(2, 12);
        need(rad !== h);
        const base2 = 2 * rad * rad;
        const side = 2 * rad * h;
        const S = base2 + side;
        return numeric({
          prompt: `밑면의 반지름이 ${rad} cm이고 겉넓이가 $${S}\\pi\\,\\text{cm}^2$인 원기둥의 높이는 몇 cm일까요?`,
          answer: h,
          unit: "cm",
          hints: ["겉넓이에서 두 밑면의 넓이를 빼면 옆넓이가 남아요.", "(옆넓이) = (밑면의 둘레) × (높이)예요."],
          explain: `두 밑면의 넓이는 $${rad * rad}\\pi \\times 2 = ${base2}\\pi$이니 옆넓이는 $${S}\\pi - ${base2}\\pi = ${side}\\pi$예요. 밑면의 둘레가 $2\\pi \\times ${rad} = ${2 * rad}\\pi$이므로 높이는 $${side}\\pi \\div ${2 * rad}\\pi = ${h}$(cm)예요.`,
        });
      },
    },
  ],
};
export default set;
