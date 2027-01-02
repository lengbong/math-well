import type { PracticeSet } from "@/content/types";
import { choice, need, numeric, pickOne, sum, type Rng } from "@/lib/practice";

const floors = (xs: number[]) => xs.map((x) => `${x}층`).join(", ");
const heights = (r: Rng, n: number, lo: number, hi: number) => Array.from({ length: n }, () => r.int(lo, hi));
const ROW3 = ["앞줄", "가운데 줄", "뒷줄"];

/** 옳은지 묻는 설명. [설명, 옳은가, 풀이] */
const FACTS: [string, boolean, string][] = [
  ["위에서 본 모양의 칸 수는 1층에 있는 쌓기나무의 수와 같아요.", true, "쌓기나무는 공중에 뜰 수 없어서, 쌓기나무가 놓인 자리마다 1층에 꼭 하나씩 있어요. 그래서 위에서 본 칸의 수가 1층의 개수예요."],
  ["위에서 본 모양의 칸 수는 언제나 전체 쌓기나무의 수와 같아요.", false, "위에서 본 모양은 쌓기나무가 놓인 자리만 알려 줘요. 그 위에 2층, 3층이 더 쌓여 있으면 전체 수는 칸 수보다 많아요."],
  ["앞에서 본 모양에서 한 줄의 높이는 그 줄에서 가장 높은 탑의 층수예요.", true, "앞뒤로 놓인 탑은 앞에서 보면 겹쳐 보여요. 낮은 탑은 가려지고 가장 높은 탑까지만 보여요."],
  ["앞에서 본 모양에서 한 줄의 높이는 그 줄에 놓인 쌓기나무를 모두 더한 수예요.", false, "앞뒤로 겹친 탑은 하나로 보여요. 더하는 것이 아니라 그 줄에서 가장 높은 탑의 층수만 나타나요."],
  ["위·앞·옆에서 본 모양이 같으면 쌓기나무의 수도 언제나 같아요.", false, "높은 탑에 가려지는 자리에는 쌓기나무를 더 넣거나 빼도 세 그림이 바뀌지 않을 수 있어요. 그래서 '가장 적을 때'와 '가장 많을 때'를 따로 물어요."],
  ["앞에서 본 모양 하나만으로는 쌓기나무의 수를 정확히 알 수 없어요.", true, "앞에서 보면 뒤쪽에 가려진 쌓기나무가 몇 개인지 알 수 없어요. 여러 방향에서 본 모양이 필요해요."],
  ["뒤에서 본 모양은 앞에서 본 모양을 좌우로 뒤집은 것과 같아요.", true, "뒤로 돌아가서 보면 왼쪽과 오른쪽만 바뀌어요. 새로 알려 주는 것이 없어서 보통 위·앞·옆만 그려요."],
  ["한 자리에 쌓을 수 있는 높이는 앞에서 본 줄의 높이와 옆에서 본 줄의 높이 가운데 낮은 쪽을 넘을 수 없어요.", true, "둘 가운데 하나라도 넘으면 그 방향에서 본 모양이 바뀌어요. 그래서 낮은 쪽까지만 쌓을 수 있어요."],
  ["한 자리에는 앞에서 본 줄의 높이와 옆에서 본 줄의 높이 가운데 높은 쪽까지 쌓을 수 있어요.", false, "높은 쪽까지 쌓으면 낮은 쪽 그림이 바뀌어요. 두 높이 가운데 낮은 쪽까지만 쌓을 수 있어요."],
  ["2층에 있는 쌓기나무 바로 아래에는 반드시 1층 쌓기나무가 있어요.", true, "쌓기나무는 공중에 뜰 수 없으니 2층 쌓기나무는 꼭 1층 쌓기나무 위에 놓여요."],
  ["위에서 본 모양만 보면 가장 높은 곳이 몇 층인지 알 수 있어요.", false, "위에서 본 모양은 자리만 알려 줘요. 높이는 앞이나 옆에서 본 모양을 봐야 알 수 있어요."],
  ["높은 탑 바로 뒤에 있는 낮은 탑은 앞에서 본 모양에 따로 나타나지 않아요.", true, "같은 줄의 낮은 탑은 앞의 높은 탑에 가려져요. 앞에서 본 모양에는 그 줄의 가장 높은 탑만 나타나요."],
];

const set: PracticeSet = {
  conceptId: "e6-solid-views",
  templates: [
    {
      id: "top-cells",
      title: "위에서 본 모양의 칸 수",
      level: 1,
      make: (r) => {
        const n = r.int(3, 7);
        const xs = heights(r, n, 1, 4);
        need(sum(xs) >= n + 2);
        return numeric({
          prompt: `바닥의 서로 다른 자리에 높이가 ${floors(xs)}인 쌓기나무 탑을 하나씩 세웠어요. 이 모양을 위에서 본 모양은 몇 칸일까요?`,
          answer: n,
          unit: "칸",
          hints: ["위에서 내려다보면 쌓기나무가 놓인 자리만 보여요.", "탑이 몇 층이든 한 자리는 한 칸이에요. 탑이 몇 개인지 세어 보세요."],
          explain: `위에서 본 모양은 쌓기나무가 놓인 자리를 나타내요. 탑이 ${n}개이니 ${n}칸이에요. 쌓기나무의 수 $${xs.join(" + ")} = ${sum(xs)}$(개)와 헷갈리면 안 돼요.`,
        });
      },
    },
    {
      id: "count-all",
      title: "자리마다 세어 모두 더하기",
      level: 1,
      make: (r) => {
        const front = heights(r, r.int(2, 3), 1, 4);
        const back = heights(r, r.int(2, 3), 1, 4);
        need(sum(front) + sum(back) > front.length + back.length);
        const total = sum(front) + sum(back);
        return numeric({
          prompt: `쌓기나무를 앞줄에는 왼쪽부터 ${floors(front)}으로, 뒷줄에는 왼쪽부터 ${floors(back)}으로 쌓았어요. 쌓기나무는 모두 몇 개일까요?`,
          answer: total,
          unit: "개",
          hints: ["자리마다 쌓인 쌓기나무의 수는 그 자리의 층수와 같아요.", "앞줄과 뒷줄을 따로 더한 다음 합쳐요."],
          explain: `앞줄은 $${front.join(" + ")} = ${sum(front)}$(개), 뒷줄은 $${back.join(" + ")} = ${sum(back)}$(개)예요. 모두 $${sum(front)} + ${sum(back)} = ${total}$(개)예요.`,
        });
      },
    },
    {
      id: "one-line-front",
      title: "한 줄을 앞에서 보면",
      level: 1,
      make: (r) => {
        const xs = heights(r, r.int(3, 4), 1, 6);
        const top = Math.max(...xs);
        need(new Set(xs).size >= 2 && xs[0] !== top);
        return numeric({
          prompt: `앞에서 볼 때 한 줄로 겹쳐 보이도록, 앞에서부터 ${floors(xs)}인 탑을 차례로 세웠어요. 앞에서 보면 이 줄은 몇 층까지 보일까요?`,
          answer: top,
          unit: "층",
          hints: ["앞에서 보면 탑들이 한 칸에 겹쳐 보여요.", "낮은 탑은 높은 탑에 가려져요. 층수를 더하지 않아요."],
          explain: `탑들이 앞에서 보면 한 줄에 겹쳐요. 가장 높은 ${top}층 탑까지만 보이니 ${top}층이에요. 층수를 모두 더한 ${sum(xs)}층이 아니에요.`,
        });
      },
    },
    {
      id: "grid-view",
      title: "앞·옆에서 본 모양 찾기",
      level: 2,
      make: (r) => {
        if (r.bool()) {
          const front = heights(r, 3, 1, 4);
          const back = heights(r, 3, 1, 4);
          const view = front.map((f, i) => Math.max(f, back[i]));
          need(view.join() !== front.join());
          return choice(r, {
            prompt: `쌓기나무를 앞줄에는 왼쪽부터 ${floors(front)}으로, 뒷줄에는 왼쪽부터 ${floors(back)}으로 쌓았어요. 앞에서 본 모양은 왼쪽 줄부터 차례로 몇 층일까요?`,
            correct: floors(view),
            wrong: [floors(front.map((f, i) => f + back[i])), floors(front), floors(back), floors([...view].reverse()), floors(view.map((v) => v + 1))],
            hints: ["앞에서 보면 앞줄과 뒷줄의 같은 자리 탑이 겹쳐 보여요.", "왼쪽, 가운데, 오른쪽마다 앞뒤 두 탑 가운데 더 높은 쪽을 골라요."],
            explain: `왼쪽은 ${front[0]}층과 ${back[0]}층 가운데 ${view[0]}층, 가운데는 ${front[1]}층과 ${back[1]}층 가운데 ${view[1]}층, 오른쪽은 ${front[2]}층과 ${back[2]}층 가운데 ${view[2]}층이 보여요. 그래서 ${floors(view)}이에요.`,
          });
        }
        const rows = [heights(r, 2, 1, 4), heights(r, 2, 1, 4), heights(r, 2, 1, 4)];
        const view = rows.map((row) => Math.max(...row));
        const right = rows.map((row) => row[1]);
        need(view.join() !== right.join());
        return choice(r, {
          prompt: `쌓기나무를 한 줄에 두 자리씩 세 줄로 쌓았어요. 왼쪽, 오른쪽 차례로 앞줄은 ${floors(rows[0])}, 가운데 줄은 ${floors(rows[1])}, 뒷줄은 ${floors(rows[2])}이에요. 오른쪽 옆에서 본 모양은 앞줄부터 차례로 몇 층일까요?`,
          correct: floors(view),
          wrong: [floors(rows.map((row) => row[0] + row[1])), floors(right), floors(rows.map((row) => row[0])), floors([...view].reverse()), floors(view.map((v) => v + 1))],
          hints: ["옆에서 보면 같은 줄의 왼쪽 탑과 오른쪽 탑이 겹쳐 보여요.", "줄마다 두 탑 가운데 더 높은 쪽을 골라요."],
          explain: `${ROW3.map((name, i) => `${name}은 ${rows[i][0]}층과 ${rows[i][1]}층 가운데 ${view[i]}층`).join(", ")}이 보여요. 그래서 앞줄부터 ${floors(view)}이에요.`,
        });
      },
    },
    {
      id: "max-front-only",
      title: "앞 모양을 지키며 가장 많이 쌓기",
      level: 2,
      make: (r) => {
        const cols = r.int(2, 3);
        const rows = r.int(2, 4);
        const f = heights(r, cols, 1, 4);
        need(new Set(f).size >= 2);
        const ans = sum(f) * rows;
        return numeric({
          prompt: `위에서 본 모양은 가로 ${cols}칸, 세로 ${rows}칸인 직사각형이고, 앞에서 본 모양은 왼쪽 줄부터 ${floors(f)}이에요. 위와 앞에서 본 모양이 바뀌지 않게 쌓기나무를 가장 많이 쌓으면 모두 몇 개일까요?`,
          answer: ans,
          unit: "개",
          hints: [`앞에서 볼 때 한 줄에는 앞뒤로 ${rows}자리가 겹쳐 있어요.`, "모든 자리를 자기 줄의 가장 높은 층까지 채워도 앞에서 본 모양은 그대로예요."],
          explain: `앞에서 본 한 줄마다 앞뒤로 ${rows}자리가 있어요. 자리마다 그 줄의 높이까지 채우면 $${f.map((x) => `${x} \\times ${rows}`).join(" + ")} = ${ans}$(개)예요. 이보다 더 쌓으면 앞에서 본 모양이 바뀌어요.`,
        });
      },
    },
    {
      id: "allowed-height",
      title: "한 자리에 쌓을 수 있는 높이",
      level: 2,
      make: (r) => {
        const a = r.int(1, 6);
        const b = r.int(1, 6);
        need(a !== b);
        const low = Math.min(a, b);
        return numeric({
          prompt: `어떤 자리가 앞에서 본 모양에서는 ${a}층까지 칠해진 줄에, 옆에서 본 모양에서는 ${b}층까지 칠해진 줄에 있어요. 두 모양이 바뀌지 않으려면 이 자리에 쌓기나무를 가장 많이 몇 개까지 쌓을 수 있을까요?`,
          answer: low,
          unit: "개",
          hints: ["이 자리의 탑은 앞에서도 보이고 옆에서도 보여요.", "한쪽 높이라도 넘으면 그쪽 그림이 바뀌어요."],
          explain: `${Math.max(a, b)}층까지 쌓으면 ${low}층까지만 칠해진 쪽 그림이 바뀌어요. 두 높이 가운데 낮은 쪽인 ${low}층까지, 곧 ${low}개까지 쌓을 수 있어요.`,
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
          prompt: `쌓기나무 모양에 대한 다음 설명은 옳을까요?\n\n"${text}"`,
          choices: ["옳아요", "옳지 않아요"],
          correct: ok ? "옳아요" : "옳지 않아요",
          hints: ["위에서 본 모양은 자리를, 앞·옆에서 본 모양은 줄마다 가장 높은 층을 알려 줘요."],
          explain: why,
        });
      },
    },
    {
      id: "max-both",
      title: "세 그림으로 가장 많을 때",
      level: 3,
      make: (r) => {
        const cols = r.int(2, 3);
        const rows = r.int(2, 3);
        const f = heights(r, cols, 1, 4);
        const s = heights(r, rows, 1, 4);
        need(Math.max(...f) === Math.max(...s) && new Set([...f, ...s]).size >= 2);
        const rowSums = s.map((sv) => sum(f.map((fv) => Math.min(fv, sv))));
        const names = rows === 2 ? ["앞줄", "뒷줄"] : ROW3;
        return numeric({
          prompt: `위에서 본 모양은 가로 ${cols}칸, 세로 ${rows}칸인 직사각형이에요. 앞에서 본 모양은 왼쪽 줄부터 ${floors(f)}이고, 옆에서 본 모양은 앞줄부터 ${floors(s)}이에요. 쌓기나무가 가장 많을 때는 몇 개일까요?`,
          answer: sum(rowSums),
          unit: "개",
          hints: ["한 자리에는 앞에서 본 줄의 높이와 옆에서 본 줄의 높이 가운데 낮은 쪽까지만 쌓을 수 있어요.", "자리마다 쌓을 수 있는 가장 큰 수를 구해 모두 더해요."],
          explain: `자리마다 두 높이 가운데 낮은 쪽까지 쌓아요. ${names.map((name, i) => `${name}(옆에서 ${s[i]}층)은 왼쪽부터 $${f.map((fv) => Math.min(fv, s[i])).join(" + ")} = ${rowSums[i]}$(개)`).join(", ")}예요. 모두 $${rowSums.join(" + ")} = ${sum(rowSums)}$(개)예요.`,
        });
      },
    },
    {
      id: "min-or-gap",
      title: "가장 적을 때와 가장 많을 때",
      level: 3,
      make: (r) => {
        const n = r.int(2, 4);
        const h = r.int(2, 5);
        const min = n * n + n * (h - 1);
        const max = n * n * h;
        const askMin = r.bool();
        return numeric({
          prompt: `위에서 본 모양은 가로 ${n}칸, 세로 ${n}칸인 정사각형이에요. 앞에서 보아도 옆에서 보아도 ${n}줄이 모두 ${h}층이에요. ${askMin ? "쌓기나무가 가장 적을 때는 몇 개일까요?" : "쌓기나무가 가장 많을 때와 가장 적을 때의 차는 몇 개일까요?"}`,
          answer: askMin ? min : max - min,
          unit: "개",
          hints: [`1층에는 ${n * n}자리 모두 쌓기나무가 있어야 해요.`, `앞의 ${n}줄과 옆의 ${n}줄이 모두 ${h}층으로 보이려면 ${h}층 탑이 적어도 몇 개 필요할까요? 대각선으로 놓아 보세요.`],
          explain:
            `가장 적을 때: ${h}층 탑을 대각선으로 ${n}자리에만 세우면 앞의 ${n}줄, 옆의 ${n}줄이 모두 ${h}층이 돼요. 나머지 ${n * n - n}자리는 1층만 두면 $${h} \\times ${n} + ${n * n - n} = ${min}$(개)예요.` +
            (askMin ? "" : ` 가장 많을 때: 모든 자리를 ${h}층으로 쌓아 $${n * n} \\times ${h} = ${max}$(개)예요. 차는 $${max} - ${min} = ${max - min}$(개)예요.`),
        });
      },
    },
  ],
};
export default set;
