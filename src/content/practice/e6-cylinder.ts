import type { PracticeSet } from "@/content/types";
import { choice, need, num, numeric, round } from "@/lib/practice";

/** 문제 끝에 붙이는 원주율 안내. 답이 정수가 아니면 소수로 답하라고 알린다 */
const piNote = (ans: number) => (Number.isInteger(ans) ? "(원주율: 3.14)" : "(원주율: 3.14, 답은 소수로 써요)");
const CANS = ["음료수 캔", "통조림 캔", "원기둥 모양 과자 통", "원기둥 모양 연필꽂이", "원기둥 모양 물통"];

/** 구성 요소와 전개도를 묻는 문항. [문제, 정답, 오답들, 풀이] */
const PARTS: [string, string, string[], string][] = [
  ["원기둥의 밑면은 모두 몇 개일까요?", "2개", ["1개", "3개", "없어요"], "원기둥에는 위와 아래에 서로 평행하고 합동인 원 모양의 밑면이 2개 있어요."],
  ["원기둥의 꼭짓점은 모두 몇 개일까요?", "없어요", ["1개", "2개", "4개"], "원기둥의 밑면과 옆면이 만나는 곳은 곧은 선분이 아니라 둥근 원이에요. 모서리가 없으니 꼭짓점도 없어요."],
  ["원기둥의 전개도에서 옆면은 어떤 모양일까요?", "직사각형", ["원", "삼각형", "반원"], "굽은 옆면을 높이를 따라 잘라 펴면 직사각형이 돼요."],
  ["원기둥의 전개도는 어떤 도형들로 되어 있을까요?", "원 2개와 직사각형 1개", ["원 1개와 직사각형 2개", "원 2개와 삼각형 1개", "직사각형 3개"], "밑면 2개는 원이고, 굽은 옆면을 펴면 직사각형 1개가 돼요."],
  ["원기둥의 전개도에서 옆면의 가로와 길이가 같은 것은 무엇일까요?", "밑면의 둘레", ["밑면의 지름", "밑면의 반지름", "원기둥의 높이"], "옆면은 밑면의 둘레를 꼭 맞게 한 바퀴 감싸고 있었어요. 펴도 길이는 그대로이니 옆면의 가로는 밑면의 둘레(원주)와 같아요."],
  ["원기둥의 전개도에서 옆면의 세로와 길이가 같은 것은 무엇일까요?", "원기둥의 높이", ["밑면의 지름", "밑면의 둘레", "밑면의 반지름"], "옆면을 높이를 따라 잘라 폈으니 옆면의 세로는 원기둥의 높이와 같아요."],
  ["각기둥에는 있지만 원기둥에는 없는 것은 무엇일까요?", "모서리", ["밑면", "옆면", "높이"], "원기둥에도 밑면, 옆면, 높이가 있어요. 하지만 면과 면이 만나는 곳이 둥근 원이라서 모서리가 없어요."],
  ["원기둥과 각기둥의 같은 점은 무엇일까요?", "밑면이 2개이고 서로 평행하고 합동이에요", ["옆면이 굽은 면이에요", "꼭짓점이 있어요", "밑면이 다각형이에요"], "각기둥과 원기둥은 둘 다 위아래에 서로 평행하고 합동인 밑면이 2개 있어요. 밑면의 모양과 옆면, 꼭짓점·모서리는 달라요."],
  ["원기둥의 높이는 무엇의 길이일까요?", "두 밑면 사이의 거리", ["밑면의 지름", "밑면의 둘레", "옆면을 한 바퀴 감은 길이"], "원기둥의 높이는 두 밑면 사이의 거리예요. 두 밑면에 수직으로 재요."],
  ["직사각형 모양 종이를 한 변을 축으로 한 바퀴 돌리면 어떤 입체가 될까요?", "원기둥", ["삼각기둥", "사각기둥", "사각뿔"], "직사각형을 한 변을 축으로 돌리면 위아래에 똑같은 원이 생기고 옆은 굽은 면이 감싸요. 이런 입체가 원기둥이에요."],
  ["원기둥의 두 밑면에 대해 옳은 것은 무엇일까요?", "서로 평행하고 합동이에요", ["서로 수직으로 만나요", "크기가 서로 달라요", "한 점에서 만나요"], "원기둥의 두 밑면은 서로 평행하고, 모양과 크기가 똑같은 합동인 원이에요."],
  ["원기둥의 옆면은 어떤 면일까요?", "굽은 면", ["평평한 면", "삼각형 모양의 면", "원 모양의 면"], "원기둥의 옆면은 두 밑면을 둘러싼 굽은 면이에요. 펼치면 직사각형이 돼요."],
  ["원기둥의 전개도에서 두 원은 직사각형의 어디에 붙어 있어야 할까요?", "마주 보는 위와 아래의 변에 하나씩", ["같은 변에 나란히 2개", "위쪽 변과 옆쪽 변에 하나씩", "어디에 붙어도 괜찮아요"], "두 원이 같은 쪽에 붙어 있으면 접었을 때 겹쳐요. 옆면의 가로(밑면의 둘레와 같은 변) 위쪽과 아래쪽에 하나씩 붙어 있어야 해요."],
  ["원기둥의 밑면은 어떤 모양일까요?", "원", ["삼각형", "사각형", "반원"], "원기둥의 두 밑면은 서로 평행하고 합동인 원이에요."],
];

const set: PracticeSet = {
  conceptId: "e6-cylinder",
  templates: [
    {
      id: "parts",
      title: "원기둥의 구성 요소와 전개도",
      level: 1,
      make: (r) => {
        const [q, correct, wrong, why] = r.pick(PARTS);
        return choice(r, {
          prompt: q,
          correct,
          wrong,
          hints: ["원기둥은 밑면 2개(원)와 굽은 옆면으로 되어 있고, 펼치면 원 2개와 직사각형 1개가 돼요."],
          explain: why,
        });
      },
    },
    {
      id: "side-width",
      title: "옆면의 가로 구하기",
      level: 1,
      make: (r) => {
        const rad = r.int(2, 15);
        const byRadius = r.bool();
        const ans = round(2 * rad * 3.14);
        return numeric({
          prompt: `밑면의 ${byRadius ? `반지름이 ${rad}` : `지름이 ${2 * rad}`} cm인 원기둥의 전개도에서 옆면의 가로는 몇 cm일까요? ${piNote(ans)}`,
          answer: ans,
          unit: "cm",
          hints: ["옆면의 가로는 밑면의 둘레(원주)와 같아요.", byRadius ? "원주는 지름 × 3.14예요. 반지름을 먼저 2배 해요." : "원주는 지름 × 3.14예요."],
          explain: (byRadius ? `밑면의 지름은 $${rad} \\times 2 = ${2 * rad}$(cm)예요. ` : "") + `옆면의 가로는 밑면의 둘레와 같으니 $${2 * rad} \\times 3.14 = ${num(ans)}$(cm)예요.`,
        });
      },
    },
    {
      id: "spin-rectangle",
      title: "직사각형을 돌려 만든 원기둥",
      level: 1,
      make: (r) => {
        const w = r.int(2, 12);
        const h = r.int(2, 15);
        need(w !== h);
        const axisH = r.bool();
        // 축이 된 변은 높이, 다른 변은 밑면의 반지름
        const rad = axisH ? w : h;
        return numeric({
          prompt: `가로 ${w} cm, 세로 ${h} cm인 직사각형 모양 종이를 ${axisH ? "세로" : "가로"}인 변을 축으로 한 바퀴 돌려 원기둥을 만들었어요. 이 원기둥의 밑면의 지름은 몇 cm일까요?`,
          answer: 2 * rad,
          unit: "cm",
          hints: ["축이 된 변의 길이는 원기둥의 높이가 돼요.", "축이 아닌 다른 변이 돌면서 밑면의 원을 그려요. 이 변의 길이가 밑면의 반지름이에요."],
          explain: `축이 된 ${axisH ? "세로" : "가로"} ${axisH ? h : w} cm는 높이가 되고, ${axisH ? "가로" : "세로"} ${rad} cm는 밑면의 반지름이 돼요. 밑면의 지름은 $${rad} \\times 2 = ${2 * rad}$(cm)예요.`,
        });
      },
    },
    {
      id: "width-to-radius",
      title: "옆면의 가로로 밑면 알아내기",
      level: 2,
      make: (r) => {
        const rad = r.int(2, 15);
        const w = round(2 * rad * 3.14);
        const askRadius = r.bool(0.7);
        return numeric({
          prompt: `원기둥의 전개도에서 옆면의 가로가 ${num(w)} cm예요. 밑면의 ${askRadius ? "반지름" : "지름"}은 몇 cm일까요? (원주율: 3.14)`,
          answer: askRadius ? rad : 2 * rad,
          unit: "cm",
          hints: ["옆면의 가로는 밑면의 둘레(원주)와 같아요.", "(지름) = (원주) ÷ (원주율)이에요."],
          explain: `밑면의 지름은 $${num(w)} \\div 3.14 = ${2 * rad}$(cm)예요.` + (askRadius ? ` 반지름은 그 반인 ${rad} cm예요.` : ""),
        });
      },
    },
    {
      id: "side-area",
      title: "옆면의 넓이",
      level: 2,
      make: (r) => {
        const rad = r.int(2, 10);
        const h = r.int(3, 20);
        const w = round(2 * rad * 3.14);
        const ans = round(w * h);
        return numeric({
          prompt: `밑면의 반지름이 ${rad} cm, 높이가 ${h} cm인 원기둥이 있어요. 전개도에서 옆면(직사각형)의 넓이는 몇 cm²일까요? ${piNote(ans)}`,
          answer: ans,
          unit: "cm²",
          hints: ["옆면의 가로는 밑면의 둘레, 세로는 높이예요.", "직사각형의 넓이는 (가로) × (세로)예요."],
          explain: `옆면의 가로는 $${2 * rad} \\times 3.14 = ${num(w)}$(cm), 세로는 ${h} cm예요. 넓이는 $${num(w)} \\times ${h} = ${num(ans)}$(cm²)예요.`,
        });
      },
    },
    {
      id: "label",
      title: "풀칠할 곳까지 더한 라벨",
      level: 2,
      make: (r) => {
        const d = r.int(5, 12);
        const h = r.int(8, 20);
        const extra = r.pick([1, 2, 3]);
        const around = round(d * 3.14);
        const ans = round(around + extra);
        return numeric({
          prompt: `지름 ${d} cm, 높이 ${h} cm인 ${r.pick(CANS)}에 라벨을 한 바퀴 감아 붙이려고 해요. 풀칠할 곳으로 ${extra} cm를 더 겹친다면 라벨의 가로는 몇 cm여야 할까요? ${piNote(ans)}`,
          answer: ans,
          unit: "cm",
          hints: ["꼭 맞게 한 바퀴 감는 길이는 밑면의 둘레(원주)예요.", "원주에 겹칠 길이를 더해요. 높이는 라벨의 세로예요."],
          explain: `밑면의 둘레는 $${d} \\times 3.14 = ${num(around)}$(cm)예요. 겹칠 ${extra} cm를 더하면 $${num(around)} + ${extra} = ${num(ans)}$(cm)예요. 높이 ${h} cm는 라벨의 세로예요.`,
        });
      },
    },
    {
      id: "side-perimeter",
      title: "옆면 직사각형의 둘레",
      level: 2,
      make: (r) => {
        const rad = r.int(2, 10);
        const h = r.int(3, 20);
        const w = round(2 * rad * 3.14);
        const ans = round((w + h) * 2);
        return numeric({
          prompt: `밑면의 지름이 ${2 * rad} cm, 높이가 ${h} cm인 원기둥의 전개도를 그렸어요. 옆면인 직사각형의 둘레는 몇 cm일까요? ${piNote(ans)}`,
          answer: ans,
          unit: "cm",
          hints: ["옆면의 가로는 밑면의 둘레, 세로는 높이예요.", "직사각형의 둘레는 (가로 + 세로) × 2예요."],
          explain: `옆면의 가로는 $${2 * rad} \\times 3.14 = ${num(w)}$(cm), 세로는 ${h} cm예요. 둘레는 $(${num(w)} + ${h}) \\times 2 = ${num(ans)}$(cm)예요.`,
        });
      },
    },
    {
      id: "area-to-height",
      title: "옆면의 넓이로 높이 구하기",
      level: 3,
      make: (r) => {
        const rad = r.int(2, 10);
        const h = r.int(3, 15);
        const w = round(2 * rad * 3.14);
        const area = round(w * h);
        return numeric({
          prompt: `밑면의 반지름이 ${rad} cm인 원기둥의 전개도에서 옆면의 넓이가 ${num(area)} cm²예요. 이 원기둥의 높이는 몇 cm일까요? (원주율: 3.14)`,
          answer: h,
          unit: "cm",
          hints: ["먼저 옆면의 가로(밑면의 둘레)를 구해요.", "옆면의 넓이를 가로로 나누면 세로, 곧 높이가 나와요."],
          explain: `옆면의 가로는 $${2 * rad} \\times 3.14 = ${num(w)}$(cm)예요. 높이는 옆면의 세로이니 $${num(area)} \\div ${num(w)} = ${h}$(cm)예요.`,
        });
      },
    },
    {
      id: "roller",
      title: "롤러로 칠한 넓이",
      level: 3,
      make: (r) => {
        const d = r.int(4, 10);
        const len = r.pick([15, 18, 20, 22, 25]);
        const n = r.int(2, 10);
        const around = round(d * 3.14);
        const ans = round(around * len * n);
        return numeric({
          prompt: `밑면의 지름이 ${d} cm, 높이(롤러의 폭)가 ${len} cm인 원기둥 모양 페인트 롤러가 있어요. 롤러를 한 방향으로 ${n}바퀴 굴리면 페인트가 칠해지는 넓이는 몇 cm²일까요? ${piNote(ans)}`,
          answer: ans,
          unit: "cm²",
          hints: ["롤러가 한 바퀴 구르면 옆면의 넓이만큼 칠해져요.", "옆면의 넓이는 (밑면의 둘레) × (높이)예요."],
          explain: `한 바퀴에 옆면의 넓이 $${d} \\times 3.14 \\times ${len} = ${num(round(around * len))}$(cm²)만큼 칠해져요. ${n}바퀴면 $${num(round(around * len))} \\times ${n} = ${num(ans)}$(cm²)예요.`,
        });
      },
    },
  ],
};
export default set;
