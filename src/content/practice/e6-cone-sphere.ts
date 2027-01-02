import type { PracticeSet } from "@/content/types";
import { choice, josa, need, numeric } from "@/lib/practice";

/** 직각삼각형의 세 변 [직각을 낀 변, 직각을 낀 변, 빗변] */
const TRIPLES: [number, number, number][] = [
  [3, 4, 5],
  [6, 8, 10],
  [9, 12, 15],
  [12, 16, 20],
  [5, 12, 13],
  [10, 24, 26],
  [8, 15, 17],
  [7, 24, 25],
  [15, 20, 25],
];
const BALLS = ["고무공", "장난감 공", "스펀지 공", "나무 공"];

/** 구성 요소를 묻는 문항. [문제, 정답, 오답들, 풀이] */
const PARTS: [string, string, string[], string][] = [
  ["원뿔의 밑면은 모두 몇 개일까요?", "1개", ["없어요", "2개", "3개"], "원뿔의 밑면은 원 모양 1개예요. 위쪽은 뾰족한 원뿔의 꼭짓점이에요."],
  ["반원 모양 종이를 지름을 축으로 한 바퀴 돌리면 어떤 입체가 될까요?", "구", ["원기둥", "원뿔", "반구"], "반원의 둥근 테두리가 지나간 자리가 공 모양의 겉면이 되어 구가 돼요."],
  ["직각삼각형 모양 종이를 직각을 낀 한 변을 축으로 한 바퀴 돌리면 어떤 입체가 될까요?", "원뿔", ["원기둥", "구", "삼각뿔"], "바닥은 둥근 원이 되고 위는 뾰족한 입체, 곧 원뿔이 돼요. 직사각형을 돌리면 원기둥, 반원을 돌리면 구예요."],
  ["원뿔의 꼭짓점과 밑면의 둘레 위의 한 점을 이은 선분을 무엇이라고 할까요?", "모선", ["높이", "반지름", "지름"], "원뿔의 꼭짓점과 밑면의 둘레 위의 한 점을 이은 선분이 모선이에요. 돌린 직각삼각형의 빗변이 지나간 자리예요."],
  ["한 원뿔에서 그을 수 있는 모선에 대해 옳은 것은 무엇일까요?", "셀 수 없이 많고 길이가 모두 같아요", ["1개뿐이에요", "4개이고 길이가 모두 달라요", "셀 수 없이 많고 길이가 모두 달라요"], "밑면의 둘레 위에는 점이 셀 수 없이 많으니 모선도 셀 수 없이 많아요. 모두 같은 빗변이 돌아간 자리라서 길이가 같아요."],
  ["한 원뿔에서 모선과 높이를 견주면 어느 쪽이 더 길까요?", "모선이 더 길어요", ["높이가 더 길어요", "늘 같아요", "원뿔마다 달라요"], "높이는 꼭짓점에서 밑면으로 곧장 수직으로 내려간 길이라 가장 짧아요. 모선은 비스듬히 내려가니 늘 높이보다 길어요."],
  ["구에 대해 옳은 것은 무엇일까요?", "밑면도 꼭짓점도 없어요", ["밑면이 1개 있어요", "꼭짓점이 1개 있어요", "밑면이 2개 있어요"], "구의 겉면은 어디나 똑같이 굽어 있어서 평평한 밑면도, 뾰족한 꼭짓점도 없어요."],
  ["앞, 옆, 위 어느 쪽에서 보아도 모양이 똑같은 입체는 무엇일까요?", "구", ["원기둥", "원뿔", "사각뿔"], "구는 어느 쪽에서 보아도 원이에요. 원기둥은 앞에서 보면 직사각형, 원뿔은 삼각형이에요."],
  ["바닥에 세운 원뿔을 앞에서 본 모양은 어떤 도형일까요?", "삼각형", ["원", "직사각형", "반원"], "원뿔을 앞에서 보면 삼각형이고, 위에서 보면 원이에요."],
  ["원뿔과 각뿔의 같은 점은 무엇일까요?", "밑면이 1개이고 뾰족한 꼭짓점이 있어요", ["밑면이 다각형이에요", "옆면이 모두 삼각형이에요", "모서리가 있어요"], "원뿔과 각뿔은 둘 다 밑면이 1개이고 뾰족한 꼭짓점이 있어요. 각뿔은 밑면이 다각형, 옆면이 삼각형이지만 원뿔은 밑면이 원, 옆면이 굽은 면이에요."],
  ["원뿔과 원기둥의 다른 점은 무엇일까요?", "원뿔은 밑면이 1개, 원기둥은 2개예요", ["원뿔만 옆면이 굽은 면이에요", "원기둥만 밑면이 원이에요", "원뿔만 위에서 보면 원이에요"], "둘 다 밑면이 원이고 옆면이 굽은 면이며 위에서 보면 원이에요. 하지만 밑면이 원뿔은 1개, 원기둥은 2개예요."],
  ["원뿔의 높이는 무엇의 길이일까요?", "원뿔의 꼭짓점에서 밑면에 수직인 선분", ["꼭짓점과 밑면의 둘레 위 한 점을 이은 선분", "밑면의 지름", "밑면의 둘레"], "원뿔의 높이는 꼭짓점에서 밑면에 수직으로 내린 선분의 길이예요. 꼭짓점과 밑면의 둘레를 이은 선분은 모선이에요."],
  ["구의 반지름에 대해 옳은 것은 무엇일까요?", "셀 수 없이 많고 길이가 모두 같아요", ["1개뿐이에요", "2개이고 길이가 같아요", "셀 수 없이 많고 길이가 모두 달라요"], "구의 중심에서 겉면의 한 점을 이은 선분이 구의 반지름이에요. 셀 수 없이 많이 그을 수 있고 길이가 모두 같아요."],
  ["원기둥, 원뿔, 구를 위에서 본 모양은 차례로 어떤 도형일까요?", "원, 원, 원", ["직사각형, 삼각형, 원", "원, 삼각형, 원", "원, 원, 반원"], "위에서 보면 세 입체 모두 원이에요. 앞에서 보면 원기둥은 직사각형, 원뿔은 삼각형, 구는 원이에요."],
];

const set: PracticeSet = {
  conceptId: "e6-cone-sphere",
  templates: [
    {
      id: "parts",
      title: "원뿔과 구의 구성 요소",
      level: 1,
      make: (r) => {
        const [q, correct, wrong, why] = r.pick(PARTS);
        return choice(r, {
          prompt: q,
          correct,
          wrong,
          hints: ["원뿔은 밑면 1개와 꼭짓점 1개가 있고, 구는 밑면도 꼭짓점도 없어요."],
          explain: why,
        });
      },
    },
    {
      id: "sphere-size",
      title: "구의 지름과 반지름",
      level: 1,
      make: (r) => {
        const rad = r.int(2, 25);
        const fromRadius = r.bool();
        return numeric({
          prompt: fromRadius
            ? `반지름이 ${rad} cm인 반원 모양 종이를 지름을 축으로 한 바퀴 돌려 구를 만들었어요. 이 구의 지름은 몇 cm일까요?`
            : `지름이 ${2 * rad} cm인 반원 모양 종이를 지름을 축으로 한 바퀴 돌려 구를 만들었어요. 이 구의 반지름은 몇 cm일까요?`,
          answer: fromRadius ? 2 * rad : rad,
          unit: "cm",
          hints: ["반원의 반지름이 그대로 구의 반지름이 돼요.", "지름은 반지름의 2배예요."],
          explain: fromRadius
            ? `반원의 반지름이 구의 반지름이 되니 구의 반지름은 ${rad} cm예요. 지름은 $${rad} \\times 2 = ${2 * rad}$(cm)예요.`
            : `반원의 반지름은 $${2 * rad} \\div 2 = ${rad}$(cm)예요. 반원의 반지름이 그대로 구의 반지름이 되니 ${rad} cm예요.`,
        });
      },
    },
    {
      id: "spin-triangle",
      title: "직각삼각형을 돌려 만든 원뿔",
      level: 1,
      make: (r) => {
        const a = r.int(3, 15);
        const b = r.int(2, 12);
        need(a !== b && a !== 2 * b);
        return numeric({
          prompt: `직각을 낀 두 변이 ${a} cm와 ${b} cm인 직각삼각형 모양 종이를 ${a} cm인 변을 축으로 한 바퀴 돌렸어요. 생긴 원뿔의 밑면의 지름은 몇 cm일까요?`,
          answer: 2 * b,
          unit: "cm",
          hints: ["축이 된 변은 원뿔의 높이가 돼요.", "축이 아닌 다른 변이 밑면의 반지름이 돼요."],
          explain: `축이 된 ${a} cm인 변은 높이, ${b} cm인 변은 밑면의 반지름이 돼요. 밑면의 지름은 $${b} \\times 2 = ${2 * b}$(cm)예요.`,
        });
      },
    },
    {
      id: "name-the-length",
      title: "모선·높이·반지름 가려내기",
      level: 2,
      make: (r) => {
        const [x, y, c] = r.pick(TRIPLES);
        const [h, rad] = r.bool() ? [x, y] : [y, x];
        const ask = r.pick(["모선의 길이", "높이", "밑면의 반지름"] as const);
        const ans = ask === "모선의 길이" ? c : ask === "높이" ? h : rad;
        const cm = (v: number) => `${v} cm`;
        return choice(r, {
          prompt: `직각을 낀 두 변이 ${x} cm와 ${y} cm이고 빗변이 ${c} cm인 직각삼각형 모양 종이를 ${h} cm인 변을 축으로 한 바퀴 돌려 원뿔을 만들었어요. 이 원뿔의 ${josa(ask, "은/는")} 몇 cm일까요?`,
          correct: cm(ans),
          wrong: [c, h, rad, 2 * rad].filter((v) => v !== ans).map(cm),
          hints: ["축이 된 변은 높이, 축이 아닌 직각을 낀 변은 밑면의 반지름이 돼요.", "빗변이 돌아간 자리가 모선이에요."],
          explain: `축이 된 ${h} cm인 변이 높이, 다른 ${rad} cm인 변이 밑면의 반지름, 빗변 ${c} cm가 모선이 돼요. 그래서 ${josa(ask, "은/는")} ${ans} cm예요.`,
        });
      },
    },
    {
      id: "balls-in-tube",
      title: "공이 꼭 맞는 통",
      level: 2,
      make: (r) => {
        const rad = r.int(2, 6);
        const n = r.int(1, 5);
        const ball = r.pick(BALLS);
        const askHeight = n > 1 || r.bool();
        return numeric({
          prompt:
            n === 1
              ? `반지름이 ${rad} cm인 ${ball} 한 개를 원기둥 모양 통에 넣었더니 옆면과 위아래 밑면에 꼭 맞았어요. 통의 ${askHeight ? "높이는" : "밑면의 지름은"} 몇 cm일까요?`
              : `반지름이 ${rad} cm인 ${ball} ${n}개를 원기둥 모양 통에 한 줄로 쌓아 넣었더니 옆면과 위아래 밑면에 꼭 맞았어요. 통의 높이는 몇 cm일까요?`,
          answer: askHeight ? 2 * rad * n : 2 * rad,
          unit: "cm",
          hints: ["구는 어느 쪽으로 재어도 폭이 지름과 같아요.", n === 1 ? "공의 지름은 반지름의 2배예요." : "공 한 개의 지름을 구한 다음, 쌓은 개수를 곱해요."],
          explain:
            `${ball}의 지름은 $${rad} \\times 2 = ${2 * rad}$(cm)예요. ` +
            (n === 1 ? `공이 통에 꼭 맞으니 통의 높이와 밑면의 지름은 모두 공의 지름과 같은 ${2 * rad} cm예요.` : `${n}개를 한 줄로 쌓았으니 통의 높이는 $${2 * rad} \\times ${n} = ${2 * rad * n}$(cm)예요.`),
        });
      },
    },
    {
      id: "seen-shape",
      title: "본 모양과 그 크기",
      level: 2,
      make: (r) => {
        const rad = r.int(2, 9);
        const h = r.int(3, 20);
        need(h !== rad && h !== 2 * rad);
        const d = 2 * rad;
        const tri = (base: number) => `밑변 ${base} cm, 높이 ${h} cm인 삼각형`;
        const rect = (w: number) => `가로 ${w} cm, 세로 ${h} cm인 직사각형`;
        const circle = (dia: number) => `지름 ${dia} cm인 원`;
        const kind = r.pick(["cone-front", "cone-top", "cylinder-front", "sphere"] as const);
        const hints = ["앞에서 보면 원기둥은 직사각형, 원뿔은 삼각형, 구는 원이에요. 위에서 보면 셋 다 원이에요.", "앞에서 본 모양의 폭은 밑면의 지름과 같아요."];
        if (kind === "cone-front") {
          return choice(r, {
            prompt: `밑면의 반지름이 ${rad} cm, 높이가 ${h} cm인 원뿔을 바닥에 세웠어요. 앞에서 본 모양은 어떤 도형일까요?`,
            correct: tri(d),
            wrong: [tri(rad), rect(d), circle(d), rect(rad)],
            hints,
            explain: `원뿔을 앞에서 보면 삼각형이에요. 밑변은 밑면의 지름인 $${rad} \\times 2 = ${d}$(cm), 높이는 원뿔의 높이인 ${h} cm예요.`,
          });
        }
        if (kind === "cone-top") {
          return choice(r, {
            prompt: `밑면의 반지름이 ${rad} cm, 높이가 ${h} cm인 원뿔을 바닥에 세웠어요. 위에서 본 모양은 어떤 도형일까요?`,
            correct: circle(d),
            wrong: [circle(rad), tri(d), circle(h), tri(rad)],
            hints,
            explain: `원뿔을 위에서 보면 밑면과 같은 원이에요. 지름은 $${rad} \\times 2 = ${d}$(cm)예요.`,
          });
        }
        if (kind === "cylinder-front") {
          return choice(r, {
            prompt: `밑면의 반지름이 ${rad} cm, 높이가 ${h} cm인 원기둥을 바닥에 세웠어요. 앞에서 본 모양은 어떤 도형일까요?`,
            correct: rect(d),
            wrong: [rect(rad), tri(d), circle(d), tri(rad)],
            hints,
            explain: `원기둥을 앞에서 보면 직사각형이에요. 가로는 밑면의 지름인 $${rad} \\times 2 = ${d}$(cm), 세로는 높이인 ${h} cm예요.`,
          });
        }
        const from = r.pick(["앞", "옆", "위"]);
        return choice(r, {
          prompt: `반지름이 ${rad} cm인 구를 ${from}에서 본 모양은 어떤 도형일까요?`,
          correct: circle(d),
          wrong: [circle(rad), `지름 ${d} cm인 반원`, `반지름 ${d} cm인 원`, `한 변이 ${d} cm인 정사각형`],
          hints: ["구는 어느 쪽에서 보아도 원이에요.", "본 모양의 폭은 구의 지름과 같아요."],
          explain: `구는 어느 쪽에서 보아도 원이에요. 그 원의 지름은 구의 지름인 $${rad} \\times 2 = ${d}$(cm)예요.`,
        });
      },
    },
    {
      id: "slant-vs-height",
      title: "모선과 높이의 길이 견주기",
      level: 2,
      make: (r) => {
        const x = r.int(5, 25);
        const cm = (v: number) => `${v} cm`;
        if (r.bool()) {
          const ok = x - r.int(1, 3);
          return choice(r, {
            prompt: `어떤 원뿔의 모선의 길이를 재었더니 ${x} cm였어요. 이 원뿔의 높이가 될 수 있는 것은 어느 것일까요?`,
            correct: cm(ok),
            wrong: [cm(x), cm(x + r.int(1, 3)), cm(2 * x), cm(x + 5)],
            hints: ["높이는 꼭짓점에서 밑면으로 곧장 수직으로 내려간 길이예요.", "모선은 비스듬히 내려가니 높이보다 늘 길어요."],
            explain: `한 원뿔에서 높이는 모선보다 늘 짧아요. 보기 가운데 ${x} cm보다 짧은 것은 ${ok} cm뿐이에요.`,
          });
        }
        const ok = x + r.int(1, 3);
        return choice(r, {
          prompt: `어떤 원뿔의 높이를 재었더니 ${x} cm였어요. 이 원뿔의 모선의 길이가 될 수 있는 것은 어느 것일까요?`,
          correct: cm(ok),
          wrong: [cm(x), cm(x - r.int(1, 3)), cm(x - 4), cm(1)],
          hints: ["높이는 꼭짓점에서 밑면으로 곧장 수직으로 내려간 길이예요.", "모선은 비스듬히 내려가니 높이보다 늘 길어요."],
          explain: `한 원뿔에서 모선은 높이보다 늘 길어요. 보기 가운데 ${x} cm보다 긴 것은 ${ok} cm뿐이에요.`,
        });
      },
    },
    {
      id: "which-triangle",
      title: "원뿔을 만든 직각삼각형 찾기",
      level: 3,
      make: (r) => {
        const rad = r.int(2, 10);
        const h = r.int(3, 20);
        need(h !== rad && h !== 2 * rad && 2 * h !== rad);
        const d = 2 * rad;
        const legs = (p: number, q: number) => `${p} cm, ${q} cm`;
        return choice(r, {
          prompt: `밑면의 지름이 ${d} cm, 높이가 ${h} cm인 원뿔을 만들려고 해요. 직각을 낀 두 변이 각각 몇 cm인 직각삼각형 모양 종이를 돌려야 할까요?`,
          correct: legs(rad, h),
          wrong: [legs(d, h), legs(rad, 2 * h), legs(d, 2 * h)],
          hints: ["축이 된 변은 원뿔의 높이가 돼요.", "축이 아닌 변은 밑면의 반지름이 돼요. 지름이 아니에요."],
          explain: `축이 되는 변은 높이와 같은 ${h} cm예요. 다른 변은 밑면의 반지름이니 $${d} \\div 2 = ${rad}$(cm)예요. 그래서 ${legs(rad, h)}인 직각삼각형을 ${h} cm인 변을 축으로 돌려요.`,
        });
      },
    },
    {
      id: "count-bases",
      title: "밑면의 수 모두 세기",
      level: 3,
      make: (r) => {
        const a = r.int(1, 7);
        const b = r.int(1, 7);
        const c = r.int(1, 7);
        need(new Set([a, b, c]).size >= 2);
        return numeric({
          prompt: `상자에 원기둥 모양 블록 ${a}개, 원뿔 모양 블록 ${b}개, 구 모양 블록 ${c}개가 있어요. 이 블록들의 밑면은 모두 몇 개일까요?`,
          answer: 2 * a + b,
          unit: "개",
          hints: ["원기둥은 밑면이 2개, 원뿔은 1개, 구는 없어요.", "입체마다 밑면의 수를 구해 더해요."],
          explain: `원기둥의 밑면은 $2 \\times ${a} = ${2 * a}$(개), 원뿔의 밑면은 ${b}개, 구는 밑면이 없어요. 밑면은 모두 $${2 * a} + ${b} = ${2 * a + b}$(개)예요.`,
        });
      },
    },
  ],
};
export default set;
