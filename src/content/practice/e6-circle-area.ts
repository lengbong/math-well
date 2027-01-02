import type { PracticeSet } from "@/content/types";
import { choice, need, num, numeric, pickOne, round } from "@/lib/practice";

/** 문제 끝에 붙이는 원주율 안내. 답이 정수가 아니면 소수로 답하라고 알린다 */
const piNote = (pi: number, ans: number) => (Number.isInteger(ans) ? `(원주율: ${pi})` : `(원주율: ${pi}, 답은 소수로 써요)`);
const ROUND_THINGS = ["원 모양 접시", "원 모양 냄비 받침", "원 모양 거울", "원 모양 쟁반", "원 모양 벽시계", "원 모양 색종이"];

const set: PracticeSet = {
  conceptId: "e6-circle-area",
  templates: [
    {
      id: "from-radius",
      title: "반지름으로 넓이 구하기",
      level: 1,
      make: (r) => {
        const rad = r.int(2, 15);
        const ans = round(rad * rad * 3.14);
        return numeric({
          prompt: `반지름이 ${rad} cm인 원의 넓이는 몇 cm²일까요? ${piNote(3.14, ans)}`,
          answer: ans,
          unit: "cm²",
          hints: ["(원의 넓이) = (반지름) × (반지름) × (원주율)이에요."],
          explain: `$${rad} \\times ${rad} \\times 3.14 = ${num(ans)}$(cm²)예요.`,
        });
      },
    },
    {
      id: "from-diameter",
      title: "지름이 주어진 원의 넓이",
      level: 1,
      make: (r) => {
        const rad = r.int(4, 15);
        const d = 2 * rad;
        const area = (x: number) => `${num(round(x))} cm²`;
        return choice(r, {
          prompt: `지름이 ${d} cm인 ${r.pick(ROUND_THINGS)}의 넓이는 몇 cm²일까요? (원주율: 3.14)`,
          correct: area(rad * rad * 3.14),
          wrong: [area(d * d * 3.14), area(d * 3.14), area(rad * 3.14), area(rad * rad * 2 * 3.14), area(rad * rad)],
          hints: ["넓이 공식에는 반지름이 들어가요. 먼저 지름을 2로 나눠요.", "(원의 넓이) = (반지름) × (반지름) × (원주율)"],
          explain: `반지름은 $${d} \\div 2 = ${rad}$(cm)예요. 넓이는 $${rad} \\times ${rad} \\times 3.14 = ${num(round(rad * rad * 3.14))}$(cm²)예요. 지름을 그대로 두 번 곱하면 4배나 큰 값이 나와요.`,
        });
      },
    },
    {
      id: "range",
      title: "원의 넓이의 범위",
      level: 1,
      make: (r) => {
        const rad = r.int(2, 12);
        const s = rad * rad;
        const span = (a: number, b: number) => `${a} cm²보다 크고 ${b} cm²보다 작아요`;
        return choice(r, {
          prompt: `반지름이 ${rad} cm인 원의 넓이는 어느 범위에 있을까요? 원 안에 꼭 맞는 마름모와 원 밖에 꼭 맞는 정사각형을 떠올려 보세요.`,
          correct: span(2 * s, 4 * s),
          wrong: [span(s, 2 * s), span(4 * s, 6 * s), span(4 * s, 8 * s), span(6 * s, 8 * s)],
          hints: [`마름모의 두 대각선과 정사각형의 한 변은 모두 지름 ${2 * rad} cm와 같아요.`, "마름모의 넓이는 (대각선) × (대각선) ÷ 2예요."],
          explain: `원 안의 마름모는 $${2 * rad} \\times ${2 * rad} \\div 2 = ${2 * s}$(cm²), 원 밖의 정사각형은 $${2 * rad} \\times ${2 * rad} = ${4 * s}$(cm²)예요. 원의 넓이는 그 사이에 있어요.`,
        });
      },
    },
    {
      id: "to-radius",
      title: "넓이로 반지름 구하기",
      level: 2,
      make: (r) => {
        const pi = r.pick([3.14, 3.14, 3.1, 3]);
        const rad = r.int(2, 12);
        const a = round(rad * rad * pi);
        return numeric({
          prompt: `넓이가 ${num(a)} cm²인 원의 반지름은 몇 cm일까요? (원주율: ${pi})`,
          answer: rad,
          unit: "cm",
          hints: ["넓이를 원주율로 나누면 (반지름) × (반지름)이 나와요.", "같은 수를 두 번 곱해 그 값이 되는 수를 찾아요."],
          explain: `$${num(a)} \\div ${pi} = ${rad * rad}$이고 $${rad} \\times ${rad} = ${rad * rad}$이니 반지름은 ${rad} cm예요.`,
        });
      },
    },
    {
      id: "cut-and-paste",
      title: "잘라 붙인 직사각형",
      level: 2,
      make: (r) => {
        const rad = r.int(2, 15);
        const w = round(rad * 3.14);
        if (r.bool()) {
          return numeric({
            prompt: `반지름이 ${rad} cm인 원을 한없이 잘게 잘라 엇갈리게 붙여 직사각형을 만들었어요. 이 직사각형의 가로는 몇 cm일까요? ${piNote(3.14, w)}`,
            answer: w,
            unit: "cm",
            hints: ["직사각형의 가로는 원주의 반이에요.", "원주의 반은 (반지름) × (원주율)이에요."],
            explain: `직사각형의 가로는 원주의 반이에요. 원주는 $${rad} \\times 2 \\times 3.14$이니 그 반은 $${rad} \\times 3.14 = ${num(w)}$(cm)예요. 세로는 반지름 ${rad} cm예요.`,
          });
        }
        const area = round(w * rad);
        return numeric({
          prompt: `원을 한없이 잘게 잘라 엇갈리게 붙였더니 가로가 ${num(w)} cm, 세로가 ${rad} cm인 직사각형이 되었어요. 처음 원의 넓이는 몇 cm²일까요?${Number.isInteger(area) ? "" : " 답은 소수로 써요."}`,
          answer: area,
          unit: "cm²",
          hints: ["잘라서 붙였을 뿐이니 원의 넓이는 직사각형의 넓이와 같아요."],
          explain: `원의 넓이는 직사각형의 넓이와 같아요. $${num(w)} \\times ${rad} = ${num(area)}$(cm²)예요. 가로는 원주의 반, 세로는 반지름이에요.`,
        });
      },
    },
    {
      id: "scale-up",
      title: "반지름이 몇 배가 되면",
      level: 2,
      make: (r) => {
        const rad = r.int(1, 6);
        const k = r.int(2, 4);
        const a = round(rad * rad * 3.14);
        const ans = round(a * k * k);
        return numeric({
          prompt: `원 ㉮의 넓이는 ${num(a)} cm²예요. 원 ㉯의 반지름이 ㉮의 반지름의 ${k}배라면 ㉯의 넓이는 몇 cm²일까요?${Number.isInteger(ans) ? "" : " 답은 소수로 써요."}`,
          answer: ans,
          unit: "cm²",
          hints: ["넓이 공식에는 반지름이 두 번 곱해져 있어요.", `반지름이 ${k}배가 되면 넓이는 $${k} \\times ${k}$(배)가 돼요.`],
          explain: `반지름이 ${k}배가 되면 (반지름) × (반지름)은 $${k} \\times ${k} = ${k * k}$(배)가 돼요. 그래서 넓이는 $${num(a)} \\times ${k * k} = ${num(ans)}$(cm²)예요.`,
        });
      },
    },
    {
      id: "square-minus-circle",
      title: "정사각형에서 원을 뺀 넓이",
      level: 2,
      make: (r) => {
        const rad = r.int(2, 12);
        const side = 2 * rad;
        const circle = round(rad * rad * 3.14);
        const ans = round(side * side - circle);
        return numeric({
          prompt: `한 변이 ${side} cm인 정사각형 안에 꼭 맞는 원을 그렸어요. 정사각형에서 원을 뺀 나머지 부분의 넓이는 몇 cm²일까요? ${piNote(3.14, ans)}`,
          answer: ans,
          unit: "cm²",
          hints: [`원의 지름은 정사각형의 한 변과 같은 ${side} cm예요.`, "정사각형의 넓이에서 원의 넓이를 빼요."],
          explain: `원의 반지름은 ${rad} cm라서 넓이는 $${rad} \\times ${rad} \\times 3.14 = ${num(circle)}$(cm²)예요. 정사각형은 $${side} \\times ${side} = ${side * side}$(cm²)이니 나머지는 $${side * side} - ${num(circle)} = ${num(ans)}$(cm²)예요.`,
        });
      },
    },
    {
      id: "pizza",
      title: "큰 것 한 판과 작은 것 두 판",
      level: 3,
      make: (r) => {
        const big = 2 * r.int(12, 23);
        const small = 2 * r.int(8, 15);
        need(big > small + 4 && big < 2 * small - 4);
        const one = round((big / 2) * (big / 2) * 3.14);
        const two = round((small / 2) * (small / 2) * 3.14 * 2);
        const A = `지름 ${big} cm 한 판`;
        const B = `지름 ${small} cm 두 판`;
        return pickOne({
          prompt: `값이 같을 때, 지름 ${big} cm 피자 한 판과 지름 ${small} cm 피자 두 판 가운데 어느 쪽의 양이 더 많을까요? (원주율: 3.14)`,
          choices: [A, B, "두 쪽이 똑같아요"],
          correct: one > two ? A : B,
          hints: ["지름이 아니라 넓이로 견주어야 해요.", "반지름을 구해 넓이를 계산하고, 작은 피자는 2를 곱해요."],
          explain: `${A}의 넓이는 $${big / 2} \\times ${big / 2} \\times 3.14 = ${num(one)}$(cm²), ${B}의 넓이는 $${small / 2} \\times ${small / 2} \\times 3.14 \\times 2 = ${num(two)}$(cm²)예요. ${one > two ? A : B}의 양이 더 많아요.`,
        });
      },
    },
    {
      id: "from-circumference",
      title: "원주로 넓이 구하기",
      level: 3,
      make: (r) => {
        const pi = r.pick([3.14, 3.14, 3.1, 3]);
        const rad = r.int(2, 10);
        const c = round(2 * rad * pi);
        const ans = round(rad * rad * pi);
        return numeric({
          prompt: `원주가 ${num(c)} cm인 원의 넓이는 몇 cm²일까요? ${piNote(pi, ans)}`,
          answer: ans,
          unit: "cm²",
          hints: ["먼저 원주를 원주율로 나누어 지름을 구해요.", "지름의 반이 반지름이에요. 반지름으로 넓이를 구해요."],
          explain: `지름은 $${num(c)} \\div ${pi} = ${2 * rad}$(cm)이니 반지름은 ${rad} cm예요. 넓이는 $${rad} \\times ${rad} \\times ${pi} = ${num(ans)}$(cm²)예요.`,
        });
      },
    },
  ],
};
export default set;
