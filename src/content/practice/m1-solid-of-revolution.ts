import type { PracticeSet } from "@/content/types";
import { josa, need, numeric, pickOne } from "@/lib/practice";

const CM2 = "\\,(\\text{cm}^2)";
const SOLIDS = ["원기둥", "원뿔", "원뿔대", "구"];
const SECTIONS = ["원", "직사각형", "이등변삼각형", "사다리꼴"];

/** 옳은지 그른지 가리는 설명들 */
const FACTS: { s: string; ok: boolean; why: string }[] = [
  { s: "회전체를 회전축에 수직인 평면으로 자르면 단면의 경계는 항상 원이에요.", ok: true, why: "도형 위의 점은 모두 회전축 둘레를 돌며 원을 그려요. 그래서 회전축에 수직으로 자르면 단면의 경계는 항상 원이에요." },
  { s: "원뿔을 회전축을 포함하는 평면으로 자른 단면은 직각삼각형이에요.", ok: false, why: "처음 직각삼각형과 그것을 회전축에 대해 뒤집은 직각삼각형이 붙어서 **이등변삼각형**이 돼요." },
  { s: "원뿔대의 두 밑면은 서로 평행하고 합동인 원이에요.", ok: false, why: "원뿔대의 두 밑면은 평행하지만 크기가 달라요. 사다리꼴의 위·아래 변의 길이가 다르기 때문이에요." },
  { s: "구는 어떤 평면으로 잘라도 단면이 원이에요.", ok: true, why: "구는 중심을 지나는 어떤 직선이든 회전축으로 볼 수 있어요. 그래서 어떻게 잘라도 단면이 원이에요." },
  { s: "원기둥을 회전축을 포함하는 평면으로 자른 단면은 직사각형이에요.", ok: true, why: "처음 직사각형과 뒤집은 직사각형을 붙인 큰 직사각형이 돼요. 가로는 밑면의 지름, 세로는 높이예요." },
  { s: "반원을 지름을 회전축으로 하여 한 바퀴 돌리면 구가 돼요.", ok: true, why: "반원을 지름 둘레로 한 바퀴 돌리면 공 모양, 곧 구가 생겨요." },
  { s: "직각삼각형을 직각을 낀 한 변을 회전축으로 하여 돌리면 빗변이 원뿔의 모선이 돼요.", ok: true, why: "빗변이 돌면서 원뿔의 옆면을 그려 내요. 옆면을 만드는 선분이 모선이에요." },
  { s: "회전체를 회전축을 포함하는 평면으로 자른 단면은 회전축을 대칭축으로 하는 선대칭도형이에요.", ok: true, why: "단면은 처음 도형과 그것을 회전축에 대해 뒤집은 도형을 붙인 모양이라서, 회전축을 접는 선으로 하면 꼭 포개져요." },
  { s: "삼각뿔은 회전체예요.", ok: false, why: "삼각뿔은 면이 모두 삼각형인 다면체예요. 어느 직선에 수직으로 잘라도 단면이 원이 되지 않으니 회전체가 아니에요." },
  { s: "회전축에서 떨어져 있는 직사각형을 한 바퀴 돌리면 가운데가 뚫린 입체가 돼요.", ok: true, why: "도형이 회전축에서 떨어져 있으면 축 둘레가 비어서 가운데가 뚫린 입체가 돼요." },
  { s: "원뿔을 회전축에 수직인 평면으로 자르면 어느 높이에서 잘라도 크기가 같은 원이 나와요.", ok: false, why: "단면은 항상 원이지만, 꼭짓점에 가까울수록 원이 작아져요." },
  { s: "구의 회전축은 하나뿐이에요.", ok: false, why: "구는 중심을 지나는 어떤 직선을 축으로 생각해도 똑같은 구가 돼요. 회전축이 셀 수 없이 많아요." },
  { s: "직각삼각형을 돌려 만든 원뿔에서 모선의 길이는 높이보다 길어요.", ok: true, why: "높이는 회전축 위의 변, 모선은 빗변이에요. 직각삼각형에서 빗변이 가장 긴 변이니 모선이 높이보다 길어요." },
  { s: "원기둥을 회전축을 포함하는 평면으로 자른 단면은 자르는 방향에 따라 크기가 달라져요.", ok: false, why: "회전체는 축 둘레로 돌려도 모양이 똑같아요. 회전축을 포함하는 평면으로 자른 단면은 어느 방향이든 모두 합동이에요." },
  { s: "원뿔대를 회전축을 포함하는 평면으로 자른 단면은 사다리꼴이에요.", ok: true, why: "처음 사다리꼴과 뒤집은 사다리꼴이 붙어서, 좌우가 대칭인 사다리꼴이 돼요." },
  { s: "구를 평면으로 자른 단면은 구의 중심을 지나게 자를 때 가장 커요.", ok: true, why: "중심을 지나게 자르면 단면인 원의 반지름이 구의 반지름과 같아져서 가장 커요." },
];

const set: PracticeSet = {
  conceptId: "m1-solid-of-revolution",
  templates: [
    {
      id: "which-solid",
      title: "돌리면 어떤 입체?",
      level: 1,
      make: (r) => {
        const kind = r.pick(["rect", "tri", "trap", "semi"] as const);
        const a = r.int(2, 8);
        const b = r.int(3, 12);
        need(a !== b);
        let lead = "";
        let correct = "";
        let why = "";
        let hint = "";
        if (kind === "rect") {
          const side = r.pick(["가로", "세로"]);
          lead = `가로가 ${a} cm, 세로가 ${b} cm인 직사각형을 ${side} 변을 회전축으로 하여`;
          correct = "원기둥";
          why = "회전축과 마주 보는 변이 돌아 옆면을, 회전축에 수직인 두 변이 돌아 합동인 두 밑면을 만들어요. 그래서 **원기둥**이에요.";
          hint = "회전축에 수직인 위·아래 두 변은 길이가 같아요. 두 변이 돌면 어떤 도형이 되나요?";
        } else if (kind === "tri") {
          const axis = r.pick([a, b]);
          lead = `직각을 낀 두 변의 길이가 ${a} cm, ${b} cm인 직각삼각형을 길이가 ${axis} cm인 변을 회전축으로 하여`;
          correct = "원뿔";
          why = "회전축 위의 꼭짓점은 제자리에서 돌아 원뿔의 꼭짓점이 되고, 회전축에 수직인 변이 돌아 밑면을, 빗변이 돌아 옆면을 만들어요. 그래서 **원뿔**이에요.";
          hint = "회전축 위의 꼭짓점은 제자리에서 돌고, 축에서 먼 꼭짓점은 원을 그려요.";
        } else if (kind === "trap") {
          const lo = Math.min(a, b);
          const hi = Math.max(a, b);
          const h = r.int(3, 9);
          lead = `윗변이 ${lo} cm, 아랫변이 ${hi} cm, 높이가 ${h} cm이고 두 내각이 직각인 사다리꼴을 윗변과 아랫변에 수직인 변을 회전축으로 하여`;
          correct = "원뿔대";
          why = "길이가 다른 윗변과 아랫변이 각각 돌아 크기가 다른 두 밑면을 만들어요. 그래서 **원뿔대**예요.";
          hint = "윗변과 아랫변이 각각 돌면 원이 돼요. 두 원의 크기가 같은가요?";
        } else {
          lead = `반지름이 ${a} cm인 반원을 지름을 회전축으로 하여`;
          correct = "구";
          why = "반원을 지름 둘레로 한 바퀴 돌리면 공 모양, 곧 **구**가 돼요.";
          hint = "반원의 둥근 부분이 지름 둘레로 돌면 어떤 모양을 그릴까요?";
        }
        return pickOne({
          prompt: `${lead} 한 바퀴 돌리면 어떤 입체가 될까요?`,
          choices: SOLIDS,
          correct,
          hints: [hint],
          explain: why,
        });
      },
    },
    {
      id: "base-diameter",
      title: "회전체의 밑면의 지름",
      level: 1,
      make: (r) => {
        const a = r.int(2, 9);
        const b = r.int(2, 12);
        need(a !== b && 2 * a !== b);
        const isRect = r.bool();
        // 회전축이 되는 변의 길이는 b, 밑면의 반지름이 되는 변의 길이는 a
        let lead = "";
        let solid = "";
        if (isRect) {
          const axisIsHeight = r.bool();
          lead = axisIsHeight
            ? `가로가 ${a} cm, 세로가 ${b} cm인 직사각형을 세로 변을 회전축으로 하여`
            : `가로가 ${b} cm, 세로가 ${a} cm인 직사각형을 가로 변을 회전축으로 하여`;
          solid = "원기둥";
        } else {
          const [p, q] = r.bool() ? [a, b] : [b, a];
          lead = `직각을 낀 두 변의 길이가 ${p} cm, ${q} cm인 직각삼각형을 길이가 ${b} cm인 변을 회전축으로 하여`;
          solid = "원뿔";
        }
        return numeric({
          prompt: `${lead} 한 바퀴 돌렸어요. 이때 생기는 ${solid}의 밑면의 지름은 몇 cm일까요?`,
          answer: 2 * a,
          unit: "cm",
          hints: ["회전축 위의 변은 높이가 되고, 회전축에 수직인 변이 돌아 밑면을 만들어요.", "회전축에 수직인 변의 길이가 밑면의 반지름이에요. 지름은 그 2배예요."],
          explain: `회전축 위의 변(${b} cm)은 ${solid}의 높이가 되고, 회전축에 수직인 변(${a} cm)이 밑면의 반지름이 돼요. 지름은 $${a} \\times 2 = ${2 * a}$(cm)예요.`,
        });
      },
    },
    {
      id: "section-shape",
      title: "단면의 모양",
      level: 1,
      make: (r) => {
        const solid = r.pick(["원기둥", "원뿔", "원뿔대", "구"] as const);
        const through = r.bool(0.65);
        const a = r.int(2, 8);
        const h = r.int(3, 12);
        const lead =
          solid === "구"
            ? `반지름이 ${a} cm인 구`
            : solid === "원뿔대"
              ? `두 밑면의 반지름이 ${a} cm, ${a + r.int(1, 5)} cm이고 높이가 ${h} cm인 원뿔대`
              : `밑면의 반지름이 ${a} cm, 높이가 ${h} cm인 ${solid}`;
        const byAxis = { 원기둥: "직사각형", 원뿔: "이등변삼각형", 원뿔대: "사다리꼴", 구: "원" }[solid];
        const whyAxis = {
          원기둥: "처음 직사각형과 그것을 회전축에 대해 뒤집은 직사각형이 붙어 **직사각형**이 돼요.",
          원뿔: "처음 직각삼각형과 뒤집은 직각삼각형이 붙어요. 두 모선의 길이가 같으니 **이등변삼각형**이에요.",
          원뿔대: "처음 사다리꼴과 뒤집은 사다리꼴이 붙어 좌우가 대칭인 **사다리꼴**이 돼요.",
          구: "처음 반원과 뒤집은 반원이 붙어 **원**이 돼요.",
        }[solid];
        return pickOne({
          prompt: `${josa(lead, "을/를")} ${through ? "회전축을 포함하는 평면" : "회전축에 수직인 평면"}으로 자르면 단면은 어떤 도형일까요?`,
          choices: SECTIONS,
          correct: through ? byAxis : "원",
          hints: [through ? "단면은 돌리기 전의 평면도형과, 그것을 회전축에 대해 뒤집은 도형을 붙인 모양이에요." : "도형 위의 점은 회전축 둘레를 돌며 어떤 도형을 그릴까요?"],
          explain: through ? `회전축을 포함하는 평면으로 자르면 ${whyAxis}` : "회전체를 회전축에 수직인 평면으로 자르면 단면은 항상 **원**이에요. 도형 위의 점들이 회전축 둘레를 돌며 원을 그리기 때문이에요.",
        });
      },
    },
    {
      id: "cylinder-axis-section",
      title: "원기둥의 단면의 넓이",
      level: 2,
      make: (r) => {
        const a = r.int(2, 9);
        const b = r.int(3, 12);
        need(a !== b);
        const axisIsHeight = r.bool();
        const lead = axisIsHeight ? `가로가 ${a} cm, 세로가 ${b} cm인 직사각형을 세로 변을` : `가로가 ${b} cm, 세로가 ${a} cm인 직사각형을 가로 변을`;
        return numeric({
          prompt: `${lead} 회전축으로 하여 한 바퀴 돌렸어요. 이 회전체를 회전축을 포함하는 평면으로 자른 단면의 넓이는 몇 $\\text{cm}^2$일까요?`,
          answer: 2 * a * b,
          unit: "cm²",
          hints: ["단면은 처음 직사각형과 뒤집은 직사각형을 붙인 모양이에요.", `회전축에 수직인 변의 길이가 2배가 돼요. $${a} \\times 2$를 구해 보세요.`],
          explain: `단면은 처음 직사각형 두 개를 회전축을 사이에 두고 붙인 직사각형이에요. 두 변의 길이가 $${a} \\times 2 = ${2 * a}$(cm), ${b} cm이니 넓이는 $${2 * a} \\times ${b} = ${2 * a * b}${CM2}$예요.`,
        });
      },
    },
    {
      id: "cone-axis-section",
      title: "원뿔의 단면의 넓이",
      level: 2,
      make: (r) => {
        const a = r.int(2, 9);
        const b = r.int(3, 12);
        need(a !== b);
        const [p, q] = r.bool() ? [a, b] : [b, a];
        return numeric({
          prompt: `직각을 낀 두 변의 길이가 ${p} cm, ${q} cm인 직각삼각형을 길이가 ${b} cm인 변을 회전축으로 하여 한 바퀴 돌렸어요. 이 원뿔을 회전축을 포함하는 평면으로 자른 단면의 넓이는 몇 $\\text{cm}^2$일까요?`,
          answer: a * b,
          unit: "cm²",
          hints: ["단면은 이등변삼각형이에요. 밑변과 높이를 찾아요.", `밑변은 밑면의 지름 $${a} \\times 2$, 높이는 회전축 위의 변의 길이예요.`],
          explain: `단면은 밑변이 $${a} \\times 2 = ${2 * a}$(cm), 높이가 ${b} cm인 이등변삼각형이에요. 넓이는 $\\frac{1}{2} \\times ${2 * a} \\times ${b} = ${a * b}${CM2}$예요.`,
        });
      },
    },
    {
      id: "circle-section",
      title: "원 모양 단면의 넓이와 둘레",
      level: 2,
      make: (r) => {
        const a = r.int(2, 9);
        const b = r.int(3, 12);
        need(a !== b);
        const sphere = r.bool(0.4);
        const area = r.bool();
        const lead = sphere
          ? `반지름이 ${a} cm인 반원을 지름을 회전축으로 하여 한 바퀴 돌렸어요. 이 회전체를 회전축을 포함하는 평면으로 자른 단면의`
          : `가로가 ${a} cm, 세로가 ${b} cm인 직사각형을 세로 변을 회전축으로 하여 한 바퀴 돌렸어요. 이 회전체를 회전축에 수직인 평면으로 자른 단면의`;
        const ans = area ? a * a : 2 * a;
        const what = sphere ? "구를 회전축을 포함하는 평면으로 자르면 구의 중심을 지나니, 단면은 반지름이" : "원기둥을 회전축에 수직인 평면으로 자른 단면은 밑면과 합동인 원이에요. 반지름이";
        return numeric({
          prompt: `${lead} ${area ? "넓이는 $\\square\\pi\\,\\text{cm}^2$" : "둘레는 $\\square\\pi\\,\\text{cm}$"}예요. □에 알맞은 수를 쓰세요.`,
          answer: ans,
          unit: "π",
          hints: ["단면은 원이에요. 먼저 이 원의 반지름을 찾아요.", area ? "원의 넓이는 $\\pi \\times (\\text{반지름})^2$이에요." : "원의 둘레는 $2\\pi \\times (\\text{반지름})$이에요."],
          explain: `${what} ${a} cm인 원${sphere ? "이에요" : "이죠"}. ${area ? `넓이는 $\\pi \\times ${a}^2 = ${ans}\\pi${CM2}$예요.` : `둘레는 $2\\pi \\times ${a} = ${ans}\\pi\\,(\\text{cm})$예요.`}`,
        });
      },
    },
    {
      id: "frustum-axis-section",
      title: "원뿔대의 단면의 넓이",
      level: 2,
      make: (r) => {
        const a = r.int(1, 6);
        const b = a + r.int(1, 5);
        const h = r.int(3, 10);
        return numeric({
          prompt: `윗변이 ${a} cm, 아랫변이 ${b} cm, 높이가 ${h} cm이고 두 내각이 직각인 사다리꼴을 윗변과 아랫변에 수직인 변을 회전축으로 하여 한 바퀴 돌렸어요. 이 원뿔대를 회전축을 포함하는 평면으로 자른 단면의 넓이는 몇 $\\text{cm}^2$일까요?`,
          answer: (a + b) * h,
          unit: "cm²",
          hints: ["단면은 처음 사다리꼴과 뒤집은 사다리꼴을 붙인 사다리꼴이에요.", `윗변은 $${a} \\times 2$, 아랫변은 $${b} \\times 2$가 되고 높이는 그대로예요.`],
          explain: `단면은 윗변이 $${a} \\times 2 = ${2 * a}$(cm), 아랫변이 $${b} \\times 2 = ${2 * b}$(cm), 높이가 ${h} cm인 사다리꼴이에요. 넓이는 $\\frac{1}{2} \\times (${2 * a} + ${2 * b}) \\times ${h} = ${(a + b) * h}${CM2}$예요.`,
        });
      },
    },
    {
      id: "true-false",
      title: "회전체의 성질 가리기",
      level: 2,
      make: (r) => {
        const f = r.pick(FACTS);
        return pickOne({
          prompt: `회전체에 대한 다음 설명은 옳을까요?\n\n"${f.s}"`,
          choices: ["옳아요", "옳지 않아요"],
          correct: f.ok ? "옳아요" : "옳지 않아요",
          hints: ["평면도형을 실제로 돌리는 모습을 떠올려 보세요. 회전축에 수직으로 자른 단면과 회전축을 포함하게 자른 단면을 구별해요."],
          explain: `${f.ok ? "옳아요." : "옳지 않아요."} ${f.why}`,
        });
      },
    },
    {
      id: "ring-section",
      title: "가운데가 뚫린 회전체의 단면",
      level: 3,
      make: (r) => {
        const d = r.int(1, 6);
        const w = r.int(1, 5);
        const h = r.int(3, 10);
        need(w !== h);
        const big = d + w;
        const ans = big * big - d * d;
        return numeric({
          prompt: `가로가 ${w} cm, 세로가 ${h} cm인 직사각형이 세로 변과 평행한 회전축에서 ${d} cm 떨어져 있어요. 이 직사각형을 한 바퀴 돌려 만든 가운데가 뚫린 회전체를 회전축에 수직인 평면으로 자르면 고리 모양의 단면이 생겨요. 이 단면의 넓이는 $\\square\\pi\\,\\text{cm}^2$예요. □에 알맞은 수를 쓰세요.`,
          answer: ans,
          unit: "π",
          hints: ["고리 모양은 큰 원에서 작은 원을 뺀 모양이에요.", `큰 원의 반지름은 회전축에서 가장 먼 변까지의 거리 $${d} + ${w}$, 작은 원의 반지름은 ${d} cm예요.`],
          explain: `큰 원의 반지름은 $${d} + ${w} = ${big}$(cm), 작은 원의 반지름은 ${d} cm예요. 고리의 넓이는 $\\pi \\times ${big}^2 - \\pi \\times ${d}^2 = ${big * big}\\pi - ${d * d}\\pi = ${ans}\\pi${CM2}$예요.`,
        });
      },
    },
    {
      id: "section-reverse",
      title: "단면의 넓이로 길이 구하기",
      level: 3,
      make: (r) => {
        const rad = r.int(2, 9);
        const h = r.int(3, 12);
        need(rad !== h);
        const cone = r.bool();
        const askRadius = r.bool();
        const S = cone ? rad * h : 2 * rad * h;
        const solid = cone ? "원뿔" : "원기둥";
        const given = askRadius ? `${solid}의 높이가 ${h} cm` : `${solid}의 밑면의 반지름이 ${rad} cm`;
        const ask = askRadius ? "밑면의 반지름은" : "높이는";
        const explain = cone
          ? askRadius
            ? `단면은 높이가 ${h} cm인 이등변삼각형이에요. 밑변을 □ cm라 하면 $\\frac{1}{2} \\times \\square \\times ${h} = ${S}$에서 밑변은 ${2 * rad} cm예요. 밑변은 밑면의 지름이니 반지름은 $${2 * rad} \\div 2 = ${rad}$(cm)예요.`
            : `단면은 밑변이 $${rad} \\times 2 = ${2 * rad}$(cm)인 이등변삼각형이에요. 높이를 □ cm라 하면 $\\frac{1}{2} \\times ${2 * rad} \\times \\square = ${S}$에서 $\\square = ${h}$이니 높이는 ${h} cm예요.`
          : askRadius
            ? `단면은 세로가 ${h} cm인 직사각형이에요. 가로는 $${S} \\div ${h} = ${2 * rad}$(cm)이고, 이것이 밑면의 지름이니 반지름은 $${2 * rad} \\div 2 = ${rad}$(cm)예요.`
            : `단면은 가로가 밑면의 지름 $${rad} \\times 2 = ${2 * rad}$(cm)인 직사각형이에요. 세로는 $${S} \\div ${2 * rad} = ${h}$(cm)이니 높이는 ${h} cm예요.`;
        return numeric({
          prompt: `어떤 ${josa(solid, "을/를")} 회전축을 포함하는 평면으로 잘랐더니 단면의 넓이가 $${S}\\,\\text{cm}^2$였어요. ${given}일 때, ${ask} 몇 cm일까요?`,
          answer: askRadius ? rad : h,
          unit: "cm",
          hints: [cone ? "단면은 이등변삼각형이에요. 밑변은 밑면의 지름, 높이는 원뿔의 높이예요." : "단면은 직사각형이에요. 가로는 밑면의 지름, 세로는 원기둥의 높이예요.", "넓이를 구하는 식을 세우고 모르는 길이를 □로 두어요."],
          explain,
        });
      },
    },
  ],
};
export default set;
