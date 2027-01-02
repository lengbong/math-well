import type { PracticeSet } from "@/content/types";
import { choice, josa, need, numeric, pickOne, sum, type Rng } from "@/lib/practice";

/** 위에서 본 모양의 칸에 쓴 수(1~3). 1, 2, 3이 모두 나온다 */
function cells(r: Rng, n: number): number[] {
  const xs = Array.from({ length: n }, () => r.pick([1, 1, 2, 2, 3]));
  need(xs.includes(3) && xs.includes(1) && xs.includes(2));
  return xs;
}
/** 층별 칸 수 [1층, 2층, 3층]: 위로 갈수록 줄어든다 */
function layers(r: Rng): [number, number, number] {
  const c = r.int(1, 3);
  const b = c + r.int(1, 4);
  const a = b + r.int(1, 5);
  return [a, b, c];
}
const LABELS = ["가", "나", "다", "라", "마", "바", "사"];

/** 옳은지 묻는 설명. [설명, 옳은가, 풀이] */
const FACTS: [string, boolean, string][] = [
  ["2층 모양에서 칠해진 칸은 1층 모양에서도 반드시 칠해져 있어요.", true, "쌓기나무는 공중에 뜰 수 없어요. 2층 쌓기나무는 꼭 1층 쌓기나무 바로 위에 있으니, 그 칸은 1층 모양에서도 칠해져 있어요."],
  ["3층 모양의 칸 수가 2층 모양의 칸 수보다 많을 수 있어요.", false, "3층 쌓기나무 아래에는 반드시 2층 쌓기나무가 있어요. 그래서 3층의 칸 수는 2층의 칸 수보다 많을 수 없어요."],
  ["층별 모양의 칸 수를 모두 더하면 쌓기나무의 수가 돼요.", true, "층별 모양의 한 칸은 쌓기나무 하나예요. 가려지는 쌓기나무가 없으니 칸을 모두 세면 전체 개수예요."],
  ["1층 모양은 위에서 본 모양과 같아요.", true, "쌓기나무가 놓인 자리에는 1층이 꼭 있어요. 그래서 1층 모양과 위에서 본 모양은 같아요."],
  ["위에서 본 모양의 칸에 쓴 수를 모두 더하면 쌓기나무의 수가 돼요.", true, "칸에 쓴 수는 그 자리에 쌓인 쌓기나무의 수예요. 모두 더하면 전체 개수예요."],
  ["위에서 본 모양에 2가 쓰인 칸은 3층 모양에도 칠해져요.", false, "2가 쓰인 자리에는 쌓기나무가 2개뿐이라 1층과 2층 모양에만 칠해져요. 3층 모양에는 3 이상인 수가 쓰인 칸만 칠해져요."],
  ["위에서 본 모양에 3이 쓰인 칸은 1층, 2층, 3층 모양에 모두 칠해져요.", true, "3이 쓰인 자리에는 1층, 2층, 3층에 쌓기나무가 하나씩 있어요. 그래서 세 층 모양에 모두 칠해져요."],
  ["층별로 나타낸 모양을 보면 쌓기나무 모양이 하나로 정해져요.", true, "층마다 어느 자리에 쌓기나무가 있는지 모두 알려 주니 모양이 하나로 정해져요."],
  ["위·앞·옆에서 본 모양이 같으면 층별 모양도 언제나 같아요.", false, "가려지는 자리의 쌓기나무는 세 그림에 나타나지 않아요. 그래서 세 그림이 같아도 층별 모양은 다를 수 있어요."],
  ["층별 모양만으로는 앞에서 본 모양을 알 수 없어요.", false, "층별 모양으로 모양이 하나로 정해지니 어느 방향에서 본 모양이든 알 수 있어요. 앞에서 본 모양은 줄마다 칠해진 칸이 있는 가장 높은 층을 찾으면 돼요."],
  ["2층 모양의 칸 수는 위에서 본 모양에 2 이상인 수가 쓰인 칸의 수와 같아요.", true, "2층에 쌓기나무가 있으려면 그 자리에 2개 이상 쌓여 있어야 해요. 그래서 2 이상인 수가 쓰인 칸이 바로 2층 모양이에요."],
  ["앞에서 본 모양만 있으면 층별 모양을 그릴 수 있어요.", false, "앞에서 본 모양은 줄마다 가장 높은 층만 알려 줘요. 뒤에 가려진 쌓기나무는 알 수 없어서 층별 모양을 그릴 수 없어요."],
];

const set: PracticeSet = {
  conceptId: "e6-layer-views",
  templates: [
    {
      id: "layer-total",
      title: "층별 칸 수로 개수 세기",
      level: 1,
      make: (r) => {
        const [a, b, c] = layers(r);
        return numeric({
          prompt: `층별로 나타낸 모양에서 1층은 ${a}칸, 2층은 ${b}칸, 3층은 ${c}칸이 칠해져 있어요. 쌓기나무는 모두 몇 개일까요?`,
          answer: a + b + c,
          unit: "개",
          hints: ["층별 모양에서 칠해진 한 칸은 쌓기나무 하나예요.", "세 층의 칸 수를 모두 더해요."],
          explain: `칸 하나가 쌓기나무 하나이니 $${a} + ${b} + ${c} = ${a + b + c}$(개)예요.`,
        });
      },
    },
    {
      id: "number-total",
      title: "수 쓰기로 개수 세기",
      level: 1,
      make: (r) => {
        const xs = cells(r, r.int(4, 7));
        return numeric({
          prompt: `위에서 본 모양의 칸마다 그 자리에 쌓은 쌓기나무의 수를 썼더니 ${josa(xs.join(", "), "이었어요/였어요")}. 쌓기나무는 모두 몇 개일까요?`,
          answer: sum(xs),
          unit: "개",
          hints: ["칸에 쓴 수는 그 자리에 쌓인 쌓기나무의 수예요.", "쓰여 있는 수를 모두 더해요."],
          explain: `칸에 쓴 수를 모두 더하면 $${xs.join(" + ")} = ${sum(xs)}$(개)예요.`,
        });
      },
    },
    {
      id: "number-to-layer",
      title: "수 쓰기에서 한 층의 개수",
      level: 1,
      make: (r) => {
        const xs = cells(r, r.int(5, 8));
        const k = r.pick([2, 3]);
        const hit = xs.filter((x) => x >= k);
        return numeric({
          prompt: `위에서 본 모양의 칸마다 쌓은 쌓기나무의 수를 썼더니 ${josa(xs.join(", "), "이었어요/였어요")}. ${k}층에 있는 쌓기나무는 몇 개일까요?`,
          answer: hit.length,
          unit: "개",
          hints: [`${k}층에 쌓기나무가 있으려면 그 자리에 ${k}개 이상 쌓여 있어야 해요.`, `${k} 이상인 수가 쓰인 칸을 세어 보세요.`],
          explain: `${k}층에 쌓기나무가 있는 자리는 ${k} 이상인 수가 쓰인 칸이에요. 그런 칸은 ${hit.join(", ")}, 이렇게 ${hit.length}칸이니 ${k}층의 쌓기나무는 ${hit.length}개예요.`,
        });
      },
    },
    {
      id: "layer-to-number",
      title: "층별 모양을 수 쓰기로",
      level: 2,
      make: (r) => {
        const [a, b, c] = layers(r);
        const k = r.pick([1, 2]);
        const ans = k === 1 ? a - b : b - c;
        return numeric({
          prompt: `층별로 나타낸 모양에서 1층은 ${a}칸, 2층은 ${b}칸, 3층은 ${c}칸이 칠해져 있고, 4층은 없어요. 이 모양을 위에서 본 모양에 수를 써서 나타내면 ${k === 1 ? "1이" : "2가"} 쓰이는 칸은 몇 칸일까요?`,
          answer: ans,
          unit: "칸",
          hints: [
            k === 1 ? "1이 쓰이는 칸은 1층에만 쌓기나무가 있는 자리예요." : "2가 쓰이는 칸은 2층까지만 쌓기나무가 있는 자리예요.",
            k === 1 ? "1층 칸 가운데 2층에도 칠해진 칸을 빼요." : "2층 칸 가운데 3층에도 칠해진 칸을 빼요.",
          ],
          explain:
            k === 1
              ? `1층 ${a}칸 가운데 ${b}칸은 위에 2층이 있어요. 1층에만 쌓기나무가 있는 자리는 $${a} - ${b} = ${ans}$(칸)이고, 이 칸들에 1이 쓰여요.`
              : `2층 ${b}칸 가운데 ${c}칸은 위에 3층이 있어요. 2층까지만 쌓인 자리는 $${b} - ${c} = ${ans}$(칸)이고, 이 칸들에 2가 쓰여요.`,
        });
      },
    },
    {
      id: "wrong-cell",
      title: "잘못 칠해진 칸 찾기",
      level: 2,
      make: (r) => {
        const n = r.int(4, 5);
        const picked = r.sample(LABELS, n + 1);
        const bad = picked[n];
        const first = picked.slice(0, n);
        const upper = r.sample(first, r.int(2, 3));
        const order = (xs: string[]) => [...xs].sort((x, y) => LABELS.indexOf(x) - LABELS.indexOf(y));
        const second = order([...upper, bad]);
        const onlyFirst = first.filter((x) => !upper.includes(x));
        return choice(r, {
          prompt: `칸마다 이름을 붙인 모눈에 층별 모양을 그렸어요. 1층 모양에는 ${order(first).join(", ")} 칸이, 2층 모양에는 ${second.join(", ")} 칸이 칠해져 있어요. 이대로는 쌓을 수 없어요. 2층 모양에서 잘못 칠해진 칸은 어느 것일까요?`,
          correct: `${bad} 칸`,
          wrong: [...upper, ...onlyFirst].map((x) => `${x} 칸`),
          hints: ["2층 쌓기나무는 1층 쌓기나무 바로 위에만 놓을 수 있어요.", "2층 모양의 칸 가운데 1층 모양에 없는 칸을 찾아요."],
          explain: `2층 모양의 ${second.join(", ")} 칸 가운데 ${bad} 칸은 1층 모양에 칠해져 있지 않아요. 아래에 받쳐 줄 쌓기나무가 없으니 ${bad} 칸이 잘못 칠해졌어요.`,
        });
      },
    },
    {
      id: "missing-layer",
      title: "전체 개수로 한 층의 칸 수 찾기",
      level: 2,
      make: (r) => {
        const [a, b, c] = layers(r);
        const total = a + b + c;
        return numeric({
          prompt: `쌓기나무 ${total}개로 3층까지 쌓은 모양이 있어요. 층별 모양에서 1층은 ${a}칸, 3층은 ${c}칸이 칠해져 있어요. 2층 모양은 몇 칸이 칠해져 있을까요?`,
          answer: b,
          unit: "칸",
          hints: ["층별 모양의 칸 수를 모두 더하면 쌓기나무의 수예요.", "전체 개수에서 1층과 3층의 칸 수를 빼요."],
          explain: `세 층의 칸 수를 더하면 ${total}칸이어야 해요. $${total} - ${a} - ${c} = ${b}$이니 2층은 ${b}칸이에요.`,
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
          prompt: `쌓기나무 모양을 나타내는 방법에 대한 다음 설명은 옳을까요?\n\n"${text}"`,
          choices: ["옳아요", "옳지 않아요"],
          correct: ok ? "옳아요" : "옳지 않아요",
          hints: ["쌓기나무는 공중에 뜰 수 없어요. 위층 쌓기나무 아래에는 꼭 아래층 쌓기나무가 있어요."],
          explain: why,
        });
      },
    },
    {
      id: "fill-up",
      title: "모든 자리를 같은 높이로",
      level: 3,
      make: (r) => {
        const xs = cells(r, r.int(4, 7));
        const n = xs.length;
        const ans = 3 * n - sum(xs);
        return numeric({
          prompt: `위에서 본 모양의 칸마다 쌓은 쌓기나무의 수를 썼더니 ${josa(xs.join(", "), "이었어요/였어요")}. 모든 자리가 3층이 되게 하려면 쌓기나무를 몇 개 더 쌓아야 할까요?`,
          answer: ans,
          unit: "개",
          hints: [`자리는 모두 ${n}칸이에요. 모든 자리가 3층이면 쌓기나무는 몇 개일까요?`, "다 쌓았을 때의 개수에서 지금 개수를 빼요."],
          explain: `${n}자리를 모두 3층으로 쌓으면 $3 \\times ${n} = ${3 * n}$(개)예요. 지금은 $${xs.join(" + ")} = ${sum(xs)}$(개)이니 $${3 * n} - ${sum(xs)} = ${ans}$(개) 더 쌓아야 해요.`,
        });
      },
    },
    {
      id: "number-to-front",
      title: "수 쓰기로 앞에서 본 모양 알기",
      level: 3,
      make: (r) => {
        const front = Array.from({ length: 3 }, () => r.int(1, 3));
        const back = Array.from({ length: 3 }, () => r.int(1, 3));
        const view = front.map((f, i) => Math.max(f, back[i]));
        need(view.join() !== front.join() && view.join() !== back.join());
        return numeric({
          prompt: `위에서 본 모양의 칸마다 쌓은 쌓기나무의 수를 썼어요. 앞줄은 왼쪽부터 ${front.join(", ")}, 뒷줄은 왼쪽부터 ${josa(back.join(", "), "이에요/예요")}. 이 모양을 앞에서 본 모양은 모두 몇 칸일까요?`,
          answer: sum(view),
          unit: "칸",
          hints: ["앞에서 보면 앞줄과 뒷줄의 같은 자리가 겹쳐 보여요.", "왼쪽, 가운데, 오른쪽마다 두 수 가운데 큰 수만큼 칸이 칠해져요."],
          explain: `앞에서 보면 앞뒤 두 자리 가운데 높은 쪽만 보여요. 왼쪽은 ${view[0]}칸, 가운데는 ${view[1]}칸, 오른쪽은 ${view[2]}칸이 칠해지니 모두 $${view.join(" + ")} = ${sum(view)}$(칸)이에요.`,
        });
      },
    },
  ],
};
export default set;
