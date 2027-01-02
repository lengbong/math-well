import type { PracticeSet } from "@/content/types";
import { choice, comma, need, num, numeric, pickOne, round } from "@/lib/practice";

/** 문제 끝에 붙이는 원주율 안내. 답이 정수가 아니면 소수로 답하라고 알린다 */
const piNote = (pi: number, ans: number) => (Number.isInteger(ans) ? `(원주율: ${pi})` : `(원주율: ${pi}, 답은 소수로 써요)`);
const THINGS = ["접시", "벽시계", "원 모양 거울", "피자 판", "쟁반", "냄비 뚜껑", "작은 북"];

/** 옳은지 묻는 설명. [설명, 옳은가, 풀이] */
const FACTS: [string, boolean, string][] = [
  ["원주는 지름의 3배보다 길고, 지름의 4배보다 짧아요.", true, "원 안에 꼭 맞는 정육각형의 둘레는 지름의 3배, 원 밖에 꼭 맞는 정사각형의 둘레는 지름의 4배예요. 원주는 그 사이에 있어요."],
  ["원이 커지면 원주율도 커져요.", false, "원이 커지면 원주와 지름이 같은 배수로 함께 커져요. 그래서 원주 ÷ 지름인 원주율은 원의 크기와 상관없이 늘 같아요."],
  ["원주율은 원주를 지름으로 나눈 값이에요.", true, "원주율은 지름에 대한 원주의 비율이에요. (원주) ÷ (지름)으로 구해요."],
  ["원주율은 원주를 반지름으로 나눈 값이에요.", false, "원주율은 원주를 지름으로 나눈 값이에요. 반지름으로 나누면 원주율의 2배인 약 6.28이 나와요."],
  ["지름이 2배가 되면 원주도 2배가 돼요.", true, "원주는 (지름) × (원주율)이에요. 원주율은 그대로이니 지름이 2배가 되면 원주도 2배가 돼요."],
  ["반지름이 2배가 되면 원주는 4배가 돼요.", false, "반지름이 2배가 되면 지름도 2배가 되고, 원주도 2배가 돼요. 4배가 아니에요."],
  ["원주율을 소수로 나타내면 3.14에서 끝나요.", false, "원주율은 3.1415926535…처럼 끝없이 이어져요. 3.14는 앞부분만 쓴 어림값이에요."],
  ["원주는 반지름의 약 6.28배예요.", true, "원주는 (반지름) × 2 × (원주율)이에요. 2 × 3.14 = 6.28이니 반지름의 약 6.28배예요."],
  ["지름이 같은 두 원은 원주도 같아요.", true, "원주는 (지름) × (원주율)이에요. 지름이 같으면 원주도 같아요."],
  ["원 안에 꼭 맞는 정육각형의 둘레는 원주보다 길어요.", false, "원 안에 그린 정육각형은 원보다 안쪽에 있어요. 그 둘레는 지름의 3배로, 원주보다 짧아요."],
  ["원 밖에 꼭 맞는 정사각형의 둘레는 지름의 4배예요.", true, "원 밖에 꼭 맞는 정사각형의 한 변은 지름과 같아요. 변이 4개이니 둘레는 지름의 4배예요."],
  ["원주가 긴 원일수록 지름도 길어요.", true, "지름은 (원주) ÷ (원주율)이에요. 원주율은 늘 같으니 원주가 길수록 지름도 길어요."],
];

const set: PracticeSet = {
  conceptId: "e6-circumference",
  templates: [
    {
      id: "from-diameter",
      title: "지름으로 원주 구하기",
      level: 1,
      make: (r) => {
        const d = r.int(8, 30);
        const ans = round(d * 3.14);
        return numeric({
          prompt: `지름이 ${d} cm인 ${r.pick(THINGS)}의 둘레(원주)는 몇 cm일까요? ${piNote(3.14, ans)}`,
          answer: ans,
          unit: "cm",
          hints: ["(원주) = (지름) × (원주율)이에요."],
          explain: `$${d} \\times 3.14 = ${num(ans)}$(cm)예요.`,
        });
      },
    },
    {
      id: "from-radius",
      title: "반지름으로 원주 구하기",
      level: 1,
      make: (r) => {
        const rad = r.int(2, 15);
        const ans = round(rad * 2 * 3.14);
        return numeric({
          prompt: `반지름이 ${rad} cm인 원의 원주는 몇 cm일까요? ${piNote(3.14, ans)}`,
          answer: ans,
          unit: "cm",
          hints: ["원주율은 지름에 곱해요. 먼저 반지름을 2배 해서 지름을 구해요.", "(원주) = (반지름) × 2 × (원주율)이에요."],
          explain: `지름은 $${rad} \\times 2 = ${rad * 2}$(cm)예요. 원주는 $${rad * 2} \\times 3.14 = ${num(ans)}$(cm)예요. 반지름에 바로 3.14를 곱하면 안 돼요.`,
        });
      },
    },
    {
      id: "range",
      title: "원주의 범위",
      level: 1,
      make: (r) => {
        const d = r.int(2, 15);
        const span = (a: number, b: number) => `${a} cm보다 길고 ${b} cm보다 짧아요`;
        return choice(r, {
          prompt: `지름이 ${d} cm인 원의 원주는 어느 범위에 있을까요?`,
          correct: span(3 * d, 4 * d),
          wrong: [span(d, 2 * d), span(2 * d, 3 * d), span(4 * d, 5 * d), span(5 * d, 6 * d)],
          hints: ["원 안에 꼭 맞는 정육각형의 둘레는 지름의 3배예요.", "원 밖에 꼭 맞는 정사각형의 둘레는 지름의 4배예요."],
          explain: `원주는 지름의 3배보다 길고 4배보다 짧아요. $${d} \\times 3 = ${3 * d}$, $${d} \\times 4 = ${4 * d}$(cm)이니 ${3 * d} cm보다 길고 ${4 * d} cm보다 짧아요.`,
        });
      },
    },
    {
      id: "to-diameter",
      title: "원주로 지름·반지름 구하기",
      level: 2,
      make: (r) => {
        const pi = r.pick([3.14, 3.14, 3.1, 3]);
        const d = r.int(2, 25);
        const c = round(d * pi);
        const askRadius = d % 2 === 0 && r.bool();
        return numeric({
          prompt: `원주가 ${num(c)} cm인 원의 ${askRadius ? "반지름" : "지름"}은 몇 cm일까요? (원주율: ${pi})`,
          answer: askRadius ? d / 2 : d,
          unit: "cm",
          hints: ["(지름) = (원주) ÷ (원주율)이에요.", ...(askRadius ? ["반지름은 지름의 반이에요."] : [])],
          explain: `지름은 $${num(c)} \\div ${pi} = ${d}$(cm)예요.` + (askRadius ? ` 반지름은 $${d} \\div 2 = ${d / 2}$(cm)예요.` : ""),
        });
      },
    },
    {
      id: "scale-up",
      title: "지름이 몇 배가 되면",
      level: 2,
      make: (r) => {
        const d = r.int(2, 12);
        const k = r.int(2, 5);
        const c = round(d * 3.14);
        const ans = round(c * k);
        return numeric({
          prompt: `원 ㉯의 지름은 원 ㉮의 지름의 ${k}배예요. ㉮의 원주가 ${num(c)} cm라면 ㉯의 원주는 몇 cm일까요?${Number.isInteger(ans) ? "" : " 답은 소수로 써요."}`,
          answer: ans,
          unit: "cm",
          hints: ["원주율은 어느 원에서나 같아요.", `지름이 ${k}배가 되면 원주도 ${k}배가 돼요.`],
          explain: `원주는 (지름) × (원주율)이고 원주율은 늘 같아요. 지름이 ${k}배이면 원주도 ${k}배라서 $${num(c)} \\times ${k} = ${num(ans)}$(cm)예요.`,
        });
      },
    },
    {
      id: "rolling-wheel",
      title: "바퀴가 굴러간 거리",
      level: 2,
      make: (r) => {
        const d = r.pick([20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70]);
        const n = r.pick([2, 3, 4, 5, 10, 20, 100]);
        const one = round(d * 3.14);
        const ans = round(one * n);
        return numeric({
          prompt: `지름이 ${d} cm인 바퀴가 미끄러지지 않고 ${n}바퀴 굴렀어요. 바퀴가 굴러간 거리는 몇 cm일까요? ${piNote(3.14, ans)}`,
          answer: ans,
          unit: "cm",
          hints: ["바퀴가 한 바퀴 구르면 원주만큼 가요.", "한 바퀴에 간 거리에 바퀴 수를 곱해요."],
          explain: `한 바퀴에 $${d} \\times 3.14 = ${num(one)}$(cm)를 가요. ${n}바퀴면 $${num(one)} \\times ${n} = ${num(ans)}$(cm)예요.`,
        });
      },
    },
    {
      id: "compare",
      title: "지름과 반지름으로 원주 비교",
      level: 2,
      make: (r) => {
        const b = r.int(3, 12);
        const a = r.int(b + 1, 3 * b - 1);
        need(a !== 2 * b);
        const ca = round(a * 3.14);
        const cb = round(2 * b * 3.14);
        const A = `지름이 ${a} cm인 원`;
        const B = `반지름이 ${b} cm인 원`;
        return pickOne({
          prompt: `${A}과 ${B} 가운데 원주가 더 긴 것은 어느 것일까요? (원주율: 3.14)`,
          choices: [A, B, "두 원의 원주가 같아요"],
          correct: ca > cb ? A : B,
          hints: ["두 원을 같은 것으로 맞춰 견주어요. 반지름을 지름으로 바꿔 보세요.", "지름이 길수록 원주도 길어요."],
          explain: `${B}의 지름은 $${b} \\times 2 = ${2 * b}$(cm)예요. 두 원의 원주는 $${a} \\times 3.14 = ${num(ca)}$(cm), $${2 * b} \\times 3.14 = ${num(cb)}$(cm)이니 ${ca > cb ? A : B}의 원주가 더 길어요. 지름만 견주어도 알 수 있어요.`,
        });
      },
    },
    {
      id: "facts",
      title: "옳은 설명인지 가리기",
      level: 2,
      make: (r) => {
        const [text, ok, why] = r.pick(FACTS);
        return pickOne({
          prompt: `원주와 원주율에 대한 다음 설명은 옳을까요?\n\n"${text}"`,
          choices: ["옳아요", "옳지 않아요"],
          correct: ok ? "옳아요" : "옳지 않아요",
          hints: ["(원주) = (지름) × (원주율)이고, 원주율은 어느 원에서나 약 3.14로 같아요."],
          explain: why,
        });
      },
    },
    {
      id: "count-turns",
      title: "몇 바퀴 굴렀을까",
      level: 3,
      make: (r) => {
        const d = r.pick([10, 20, 25, 30, 40, 50, 60, 70]);
        const n = r.int(3, 40);
        const one = round(d * 3.14);
        const dist = round(one * n);
        need(Number.isInteger(dist));
        return numeric({
          prompt: `지름이 ${d} cm인 굴렁쇠를 굴려 ${comma(dist)} cm를 갔어요. 굴렁쇠는 몇 바퀴 굴렀을까요? (원주율: 3.14)`,
          answer: n,
          unit: "바퀴",
          hints: ["먼저 굴렁쇠가 한 바퀴 구를 때 가는 거리(원주)를 구해요.", "간 거리를 한 바퀴의 거리로 나눠요."],
          explain: `한 바퀴에 $${d} \\times 3.14 = ${num(one)}$(cm)를 가요. $${dist} \\div ${num(one)} = ${n}$이니 ${n}바퀴 굴렀어요.`,
        });
      },
    },
    {
      id: "two-wheels",
      title: "큰 바퀴와 작은 바퀴",
      level: 3,
      make: (r) => {
        const big = r.pick([24, 30, 36, 40, 45, 48]);
        const small = r.pick([10, 12, 15, 16, 18, 20, 24]);
        const n = r.int(2, 12);
        need(big > small && (big * n) % small === 0 && big % small !== 0);
        const m = (big * n) / small;
        const dist = round(big * 3.14 * n);
        const oneSmall = round(small * 3.14);
        return numeric({
          prompt: `세발자전거의 앞바퀴는 지름이 ${big} cm, 뒷바퀴는 지름이 ${small} cm예요. 앞바퀴가 ${n}바퀴 구르는 동안 뒷바퀴는 몇 바퀴 구를까요? (원주율: 3.14)`,
          answer: m,
          unit: "바퀴",
          hints: ["앞바퀴와 뒷바퀴가 굴러간 거리는 같아요.", "앞바퀴가 간 거리를 구해, 뒷바퀴의 원주로 나눠요."],
          explain: `앞바퀴가 간 거리는 $${big} \\times 3.14 \\times ${n} = ${num(dist)}$(cm)예요. 뒷바퀴는 한 바퀴에 $${small} \\times 3.14 = ${num(oneSmall)}$(cm)를 가니 $${num(dist)} \\div ${num(oneSmall)} = ${m}$(바퀴) 굴러요.`,
        });
      },
    },
  ],
};
export default set;
