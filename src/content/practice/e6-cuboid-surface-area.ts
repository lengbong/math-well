import type { PracticeSet } from "@/content/types";
import { choice, josa, need, numeric, type Rng } from "@/lib/practice";

const surface = (a: number, b: number, c: number) => 2 * (a * b + b * c + a * c);
/** 서로 다른 세 길이 */
function dims(r: Rng, lo = 2, hi = 9): [number, number, number] {
  const d: [number, number, number] = [r.int(lo, hi), r.int(lo, hi), r.int(lo, hi)];
  need(new Set(d).size === 3);
  return d;
}
const BOXES = ["선물 상자", "과자 상자", "필통", "보석함", "나무 상자", "종이 상자"];

const set: PracticeSet = {
  conceptId: "e6-cuboid-surface-area",
  templates: [
    {
      id: "cube-surface",
      title: "정육면체의 겉넓이",
      level: 1,
      make: (r) => {
        const a = r.int(2, 12);
        return numeric({
          prompt: `한 모서리가 ${a} cm인 정육면체의 겉넓이는 몇 cm²일까요?`,
          answer: 6 * a * a,
          unit: "cm²",
          hints: ["정육면체의 여섯 면은 모두 합동인 정사각형이에요.", "한 면의 넓이를 구해 6을 곱해요."],
          explain: `한 면의 넓이는 $${a} \\times ${a} = ${a * a}$(cm²)예요. 여섯 면이 모두 같으니 겉넓이는 $${a * a} \\times 6 = ${6 * a * a}$(cm²)예요.`,
        });
      },
    },
    {
      id: "cuboid-surface",
      title: "직육면체의 겉넓이",
      level: 1,
      make: (r) => {
        const [a, b, c] = dims(r);
        const s = a * b + a * c + b * c;
        return numeric({
          prompt: `가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 직육면체의 겉넓이는 몇 cm²일까요?`,
          answer: 2 * s,
          unit: "cm²",
          hints: [`한 꼭짓점에서 만나는 세 면의 넓이를 구해요: $${a} \\times ${b}$, $${a} \\times ${c}$, $${b} \\times ${c}$`, "세 넓이를 더한 다음 2를 곱해요."],
          explain: `세 면의 넓이는 $${a} \\times ${b} = ${a * b}$, $${a} \\times ${c} = ${a * c}$, $${b} \\times ${c} = ${b * c}$(cm²)예요. 마주 보는 면이 하나씩 더 있으니 $(${a * b} + ${a * c} + ${b * c}) \\times 2 = ${s} \\times 2 = ${2 * s}$(cm²)예요.`,
        });
      },
    },
    {
      id: "three-faces",
      title: "세 면의 넓이로 겉넓이 구하기",
      level: 1,
      make: (r) => {
        const [a, b, c] = dims(r, 2, 10);
        const f = [a * b, a * c, b * c];
        need(new Set(f).size === 3);
        const s = f[0] + f[1] + f[2];
        return numeric({
          prompt: `어떤 직육면체에서 한 꼭짓점에서 만나는 세 면의 넓이가 ${f[0]} cm², ${f[1]} cm², ${f[2]} cm²예요. 이 직육면체의 겉넓이는 몇 cm²일까요?`,
          answer: 2 * s,
          unit: "cm²",
          hints: ["직육면체의 면은 모두 6개이고, 마주 보는 두 면은 합동이에요.", "세 면의 넓이를 더해 2배 해요."],
          explain: `한 꼭짓점에서 만나는 세 면은 세 쌍에서 하나씩 고른 것이에요. 세 넓이의 합은 $${f[0]} + ${f[1]} + ${f[2]} = ${s}$(cm²)이고, 마주 보는 면까지 더하면 $${s} \\times 2 = ${2 * s}$(cm²)예요.`,
        });
      },
    },
    {
      id: "base-and-side",
      title: "밑면 두 개와 옆면으로 구하기",
      level: 2,
      make: (r) => {
        const [a, b, c] = dims(r, 2, 10);
        const base = a * b;
        const per = 2 * (a + b);
        return numeric({
          prompt: `밑면의 넓이가 ${base} cm², 밑면의 둘레가 ${per} cm, 높이가 ${c} cm인 직육면체가 있어요. 이 직육면체의 겉넓이는 몇 cm²일까요?`,
          answer: 2 * base + per * c,
          unit: "cm²",
          hints: ["전개도에서 옆면 네 개는 이어져서 큰 직사각형 하나가 돼요.", "옆면의 넓이는 (밑면의 둘레) × (높이)예요. 여기에 밑면 두 개를 더해요."],
          explain: `밑면 두 개는 $${base} \\times 2 = ${2 * base}$(cm²)예요. 옆면은 가로가 밑면의 둘레, 세로가 높이인 직사각형이라 $${per} \\times ${c} = ${per * c}$(cm²)예요. 겉넓이는 $${2 * base} + ${per * c} = ${2 * base + per * c}$(cm²)예요.`,
        });
      },
    },
    {
      id: "cube-edge",
      title: "겉넓이로 정육면체의 모서리 찾기",
      level: 2,
      make: (r) => {
        const a = r.int(2, 12);
        return numeric({
          prompt: `겉넓이가 ${6 * a * a} cm²인 정육면체의 한 모서리는 몇 cm일까요?`,
          answer: a,
          unit: "cm",
          hints: ["정육면체의 여섯 면은 넓이가 모두 같아요. 한 면의 넓이부터 구해요.", `한 면의 넓이가 ${a * a} cm²인 정사각형의 한 변은 몇 cm일까요?`],
          explain: `한 면의 넓이는 $${6 * a * a} \\div 6 = ${a * a}$(cm²)예요. $${a} \\times ${a} = ${a * a}$이니 한 모서리는 ${a} cm예요.`,
        });
      },
    },
    {
      id: "open-box",
      title: "뚜껑 없는 상자",
      level: 2,
      make: (r) => {
        const [a, b, c] = dims(r, 3, 12);
        const bottom = a * b;
        const side = 2 * (a * c + b * c);
        return numeric({
          prompt: `가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 뚜껑 없는 ${josa(r.pick(BOXES), "이/가")} 있어요. 바닥과 옆면 네 개의 바깥쪽에 색종이를 빈틈없이 붙이려면 색종이는 몇 cm² 필요할까요?`,
          answer: bottom + side,
          unit: "cm²",
          hints: ["뚜껑이 없으니 면은 다섯 개예요. 위쪽 면은 세지 않아요.", `바닥은 $${a} \\times ${b}$, 옆면은 $${a} \\times ${c}$짜리 두 개와 $${b} \\times ${c}$짜리 두 개예요.`],
          explain: `바닥은 $${a} \\times ${b} = ${bottom}$(cm²)예요. 옆면은 $(${a} \\times ${c} + ${b} \\times ${c}) \\times 2 = ${side}$(cm²)예요. 모두 $${bottom} + ${side} = ${bottom + side}$(cm²)예요.`,
        });
      },
    },
    {
      id: "same-volume",
      title: "부피가 같은 두 상자 비교",
      level: 2,
      make: (r) => {
        const sorted = (t: number[]) => [...t].sort((x, y) => y - x);
        const a = sorted([r.int(1, 6), r.int(2, 6), r.int(2, 8)]);
        const v = a[0] * a[1] * a[2];
        const others: number[][] = [];
        for (let x = 1; x <= 12; x++)
          for (let y = 1; y <= x; y++)
            for (let z = 1; z <= y; z++) if (x * y * z === v && surface(x, y, z) !== surface(a[0], a[1], a[2])) others.push([x, y, z]);
        need(others.length > 0);
        const b = r.pick(others);
        const [ga, na] = r.bool() ? [a, b] : [b, a];
        const sa = surface(ga[0], ga[1], ga[2]);
        const sb = surface(na[0], na[1], na[2]);
        const win = sa < sb ? "가" : "나";
        const lose = win === "가" ? "나" : "가";
        const [small, big] = [Math.min(sa, sb), Math.max(sa, sb)];
        const say = (t: number[]) => `가로 ${t[0]} cm, 세로 ${t[1]} cm, 높이 ${t[2]} cm`;
        return choice(r, {
          prompt: `부피가 똑같이 ${v} cm³인 가 상자(${say(ga)})와 나 상자(${say(na)})가 있어요. 포장지가 더 적게 드는 상자와 그 겉넓이를 고르세요.`,
          correct: `${win} 상자, ${small} cm²`,
          wrong: [`${lose} 상자, ${big} cm²`, `${lose} 상자, ${small} cm²`, `${win} 상자, ${big} cm²`, "두 상자가 같아요"],
          hints: ["부피가 같아도 겉넓이는 다를 수 있어요. 두 상자의 겉넓이를 따로 구해요.", "겉넓이 = (한 꼭짓점에서 만나는 세 면의 넓이의 합) × 2"],
          explain: `가 상자는 $(${ga[0] * ga[1]} + ${ga[0] * ga[2]} + ${ga[1] * ga[2]}) \\times 2 = ${sa}$(cm²), 나 상자는 $(${na[0] * na[1]} + ${na[0] * na[2]} + ${na[1] * na[2]}) \\times 2 = ${sb}$(cm²)예요. ${win} 상자가 ${small} cm²로 포장지가 더 적게 들어요.`,
        });
      },
    },
    {
      id: "joined-cubes",
      title: "정육면체를 이어 붙인 직육면체",
      level: 3,
      make: (r) => {
        const a = r.int(2, 7);
        const n = r.int(2, 5);
        const end = a * a;
        const side = a * a * n;
        const ans = 2 * end + 4 * side;
        return numeric({
          prompt: `한 모서리가 ${a} cm인 정육면체 ${n}개를 한 줄로 이어 붙여 직육면체를 만들었어요. 이 직육면체의 겉넓이는 몇 cm²일까요?`,
          answer: ans,
          unit: "cm²",
          hints: [`만든 직육면체의 세 길이는 ${a * n} cm, ${a} cm, ${a} cm예요.`, "맞닿아 붙은 면은 겉으로 드러나지 않으니 세지 않아요."],
          explain: `직육면체의 세 길이는 ${a * n} cm, ${a} cm, ${a} cm예요. 세 면의 넓이는 $${a * n} \\times ${a} = ${side}$, $${a * n} \\times ${a} = ${side}$, $${a} \\times ${a} = ${end}$이니 겉넓이는 $(${side} + ${side} + ${end}) \\times 2 = ${ans}$(cm²)예요.`,
        });
      },
    },
    {
      id: "missing-height",
      title: "겉넓이로 높이 찾기",
      level: 3,
      make: (r) => {
        const [a, b, h] = dims(r, 2, 10);
        const s = surface(a, b, h);
        const half = s / 2;
        return numeric({
          prompt: `가로 ${a} cm, 세로 ${b} cm인 직육면체의 겉넓이가 ${s} cm²예요. 이 직육면체의 높이는 몇 cm일까요?`,
          answer: h,
          unit: "cm",
          hints: [`한 꼭짓점에서 만나는 세 면의 넓이의 합은 겉넓이의 반인 ${half} cm²예요.`, `그 가운데 밑면의 넓이 $${a} \\times ${b}$(cm²)만큼 빼면 옆면 두 개의 넓이가 남아요. 두 옆면의 가로를 더하면 ${a + b} cm예요.`],
          explain: `세 면의 넓이의 합은 $${s} \\div 2 = ${half}$(cm²)예요. 밑면의 넓이 $${a} \\times ${b} = ${a * b}$(cm²)만큼 빼면 $${half} - ${a * b} = ${half - a * b}$(cm²)이고, 이것은 $(${a} + ${b}) \\times (\\text{높이})$와 같아요. 높이는 $${half - a * b} \\div ${a + b} = ${h}$(cm)예요.`,
        });
      },
    },
  ],
};
export default set;
