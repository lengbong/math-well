import type { PracticeSet } from "@/content/types";
import { josaOnly, need, num, numeric, pickOne, round, type Rng } from "@/lib/practice";

const is = (x: number) => josaOnly(x, "이에요/예요");
const BASE: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [12, 35, 37], [9, 40, 41]];
/** 피타고라스 수 (a, b, c), a < b < c ≤ maxC. 3-4-5만 나오지 않게 고르게 뽑는다 */
function triple(r: Rng, maxC = 60): [number, number, number] {
  const [a, b, c] = r.pick(BASE);
  const k = r.int(1, Math.max(1, Math.min(6, Math.floor(maxC / c))));
  need(c * k <= maxC);
  return [a * k, b * k, c * k];
}
/** 직각삼각형이 아닌 세 변(작은 것부터) */
function nonRight(r: Rng): [number, number, number] {
  const [a, b, c] = triple(r, 40);
  const v = r.pick([
    [a, b, c + 1],
    [a, b, c - 1],
    [a + 1, b, c],
    [a, b + 1, c + 1],
    [a + 1, b + 1, c + 1],
  ]) as [number, number, number];
  const [x, y, z] = [...v].sort((p, q) => p - q);
  need(x + y > z && x * x + y * y !== z * z && x < y && y < z);
  return [x, y, z];
}
const sq = (x: number) => `${num(x)}^2`;

const set: PracticeSet = {
  conceptId: "m2-pythagorean",
  templates: [
    {
      id: "hypotenuse",
      title: "빗변의 길이",
      level: 1,
      make: (r) => {
        const [a, b, c] = triple(r);
        const [p, q] = r.bool() ? [a, b] : [b, a];
        return numeric({
          prompt: `직각을 낀 두 변의 길이가 ${p} cm, ${q} cm인 직각삼각형의 빗변의 길이는 몇 cm일까요?`,
          answer: c,
          unit: "cm",
          hints: ["$a^2 + b^2 = c^2$에서 $c$가 빗변이에요.", `$${sq(p)} + ${sq(q)}$을 계산하고, 제곱해서 그 수가 되는 자연수를 찾아요.`],
          explain: `$${sq(p)} + ${sq(q)} = ${p * p} + ${q * q} = ${c * c} = ${sq(c)}$이므로 빗변의 길이는 ${c} cm예요.`,
        });
      },
    },
    {
      id: "leg",
      title: "직각을 낀 변의 길이",
      level: 1,
      make: (r) => {
        const [a, b, c] = triple(r);
        const [known, ans] = r.bool() ? [a, b] : [b, a];
        return numeric({
          prompt: `빗변의 길이가 ${c} cm이고 다른 한 변의 길이가 ${known} cm인 직각삼각형이 있어요. 나머지 한 변의 길이는 몇 cm일까요?`,
          answer: ans,
          unit: "cm",
          hints: ["가장 긴 변인 빗변의 제곱이 혼자 한쪽에 있어야 해요.", `$${sq(known)} + x^2 = ${sq(c)}$에서 $x^2$의 값을 구해요.`],
          explain: `$${sq(known)} + x^2 = ${sq(c)}$에서 $x^2 = ${c * c} - ${known * known} = ${ans * ans}$${is(ans * ans)}. $${sq(ans)} = ${ans * ans}$이므로 $x = ${ans}\\text{ cm}$예요.`,
        });
      },
    },
    {
      id: "square-areas",
      title: "세 정사각형의 넓이",
      level: 1,
      make: (r) => {
        const p = r.int(5, 60);
        const q = r.int(5, 60);
        need(p !== q);
        const askBig = r.bool(0.4);
        return numeric({
          prompt: askBig
            ? `직각삼각형의 세 변 위에 정사각형을 하나씩 그렸어요. 직각을 낀 두 변 위의 정사각형의 넓이가 $${p}\\text{ cm}^2$, $${q}\\text{ cm}^2$일 때, 빗변 위의 정사각형의 넓이는 몇 $\\text{cm}^2$일까요?`
            : `직각삼각형의 세 변 위에 정사각형을 하나씩 그렸어요. 빗변 위의 정사각형의 넓이가 $${p + q}\\text{ cm}^2$, 다른 한 변 위의 정사각형의 넓이가 $${p}\\text{ cm}^2$일 때, 나머지 정사각형의 넓이는 몇 $\\text{cm}^2$일까요?`,
          answer: askBig ? p + q : q,
          unit: "cm²",
          hints: ["두 변 위에 그린 정사각형의 넓이의 합이 빗변 위에 그린 정사각형의 넓이와 같아요.", "변의 길이를 구하지 않아도 넓이끼리 더하거나 빼면 돼요."],
          explain: askBig
            ? `빗변 위의 정사각형의 넓이는 다른 두 정사각형의 넓이의 합이에요. $${p} + ${q} = ${p + q}\\text{ (cm}^2)$예요.`
            : `$${p} + (\\text{나머지}) = ${p + q}$이므로 나머지 정사각형의 넓이는 $${p + q} - ${p} = ${q}\\text{ (cm}^2)$예요.`,
        });
      },
    },
    {
      id: "which-right",
      title: "직각삼각형 가려내기",
      level: 2,
      make: (r) => {
        const right = triple(r, 45);
        const others = [nonRight(r), nonRight(r), nonRight(r)];
        const all = r.shuffle([right, ...others]);
        need(new Set(all.map((t) => t.join(","))).size === 4);
        const labels = ["ㄱ", "ㄴ", "ㄷ", "ㄹ"];
        const at = all.indexOf(right);
        const check = (t: number[]) => `$${t[0] * t[0]} + ${t[1] * t[1]} = ${t[0] * t[0] + t[1] * t[1]} \\neq ${t[2] * t[2]}$`;
        return pickOne({
          prompt: `세 변의 길이가 다음과 같은 삼각형 가운데 직각삼각형인 것은 무엇일까요?\n\n${all.map((t, i) => `- ${labels[i]}. ${t.join(", ")}`).join("\n")}`,
          choices: labels,
          correct: labels[at],
          hints: ["가장 긴 변의 제곱이 나머지 두 변의 제곱의 합과 같은지 확인해요.", "제곱의 일의 자리 숫자만 먼저 견주어 보면 빨리 걸러 낼 수 있어요."],
          explain: `${labels[at]}은 $${sq(right[0])} + ${sq(right[1])} = ${right[0] ** 2} + ${right[1] ** 2} = ${right[2] ** 2} = ${sq(right[2])}$이므로 직각삼각형이에요. 나머지는 가장 긴 변의 제곱과 맞지 않아서 직각삼각형이 아니에요: ${all.filter((t) => t !== right).map(check).join(", ")}`,
        });
      },
    },
    {
      id: "rect-diagonal",
      title: "직사각형의 대각선",
      level: 2,
      make: (r) => {
        const [a, b, c] = triple(r, 65);
        const kind = r.pick(["diag", "side", "perimeter"]);
        if (kind === "diag") {
          return numeric({
            prompt: `가로의 길이가 ${b} cm, 세로의 길이가 ${a} cm인 직사각형의 대각선의 길이는 몇 cm일까요?`,
            answer: c,
            unit: "cm",
            hints: ["직사각형에 대각선을 그으면 직각삼각형 두 개가 생겨요.", "대각선은 가로와 세로를 직각을 낀 두 변으로 하는 직각삼각형의 빗변이에요."],
            explain: `대각선은 직각을 낀 두 변이 ${b}, ${a}인 직각삼각형의 빗변이에요. $${sq(b)} + ${sq(a)} = ${c * c} = ${sq(c)}$이므로 ${c} cm예요.`,
          });
        }
        const askPerimeter = kind === "perimeter";
        return numeric({
          prompt: `대각선의 길이가 ${c} cm이고 가로의 길이가 ${b} cm인 직사각형이 있어요. 이 직사각형의 ${askPerimeter ? "둘레의 길이" : "세로의 길이"}는 몇 cm일까요?`,
          answer: askPerimeter ? 2 * (a + b) : a,
          unit: "cm",
          hints: ["대각선, 가로, 세로로 직각삼각형이 만들어져요. 빗변은 대각선이에요.", `$${sq(b)} + x^2 = ${sq(c)}$에서 세로 $x$를 구해요.`],
          explain:
            `세로를 $x$라고 하면 $${sq(b)} + x^2 = ${sq(c)}$에서 $x^2 = ${c * c} - ${b * b} = ${a * a}$${is(a * a)}. $${sq(a)} = ${a * a}$이므로 세로는 ${a} cm예요.` +
            (askPerimeter ? ` 둘레는 $2 \\times (${b} + ${a}) = ${2 * (a + b)}\\text{ (cm)}$예요.` : ""),
        });
      },
    },
    {
      id: "ladder",
      title: "벽에 기댄 사다리",
      level: 2,
      make: (r) => {
        const [a0, b0, c0] = r.pick([
          [7, 24, 25],
          [15, 20, 25],
          [5, 12, 13],
          [8, 15, 17],
          [10, 24, 26],
          [15, 36, 39],
          [16, 30, 34],
          [14, 48, 50],
          [30, 40, 50],
          [9, 12, 15],
          [12, 16, 20],
          [18, 24, 30],
          [21, 28, 35],
          [24, 32, 40],
          [20, 48, 52],
        ]);
        const [a, b, c] = [a0 / 10, b0 / 10, c0 / 10];
        const askHeight = r.bool(0.6);
        const ans = askHeight ? b : a;
        const known = askHeight ? a : b;
        const note = Number.isInteger(ans) ? "" : " 소수로 답하세요.";
        return numeric({
          prompt: askHeight
            ? `길이가 ${num(c)} m인 사다리를 바닥에 수직인 벽에 기대어 세웠어요. 사다리의 아래 끝이 벽에서 ${num(a)} m 떨어져 있을 때, 사다리의 위 끝은 바닥에서 몇 m 높이에 닿을까요?${note}`
            : `길이가 ${num(c)} m인 사다리를 바닥에 수직인 벽에 기대어 세웠더니 위 끝이 바닥에서 ${num(b)} m 높이에 닿았어요. 사다리의 아래 끝은 벽에서 몇 m 떨어져 있을까요?${note}`,
          answer: ans,
          unit: "m",
          hints: ["사다리, 벽, 바닥이 직각삼각형을 만들어요. 사다리가 빗변이에요.", "소수의 제곱이 어려우면 세 길이를 모두 10배 해서 자연수로 생각해 봐요."],
          explain: `$${sq(known)} + x^2 = ${sq(c)}$에서 $x^2 = ${num(round(c * c))} - ${num(round(known * known))} = ${num(round(ans * ans))}$${josaOnly(num(round(ans * ans)), "이에요/예요")}. $${sq(ans)} = ${num(round(ans * ans))}$이므로 $x = ${num(ans)}\\text{ m}$예요. (10배 하면 ${a0}, ${b0}, ${c0}인 피타고라스 수예요.)`,
        });
      },
    },
    {
      id: "right-area",
      title: "직각삼각형의 넓이",
      level: 2,
      make: (r) => {
        const [a, b, c] = triple(r);
        const [known, other] = r.bool() ? [a, b] : [b, a];
        return numeric({
          prompt: `빗변의 길이가 ${c} cm이고 다른 한 변의 길이가 ${known} cm인 직각삼각형의 넓이는 몇 $\\text{cm}^2$일까요?`,
          answer: (a * b) / 2,
          unit: "cm²",
          hints: ["넓이를 구하려면 직각을 낀 두 변의 길이가 모두 필요해요. 나머지 한 변부터 구해요.", "직각을 낀 두 변을 밑변과 높이로 보면 돼요."],
          explain: `나머지 한 변을 $x$라고 하면 $x^2 = ${c * c} - ${known * known} = ${other * other}$에서 $x = ${other}$${is(other)}. 직각을 낀 두 변이 ${known} cm, ${other} cm이므로 넓이는 $\\frac{1}{2} \\times ${known} \\times ${other} = ${(a * b) / 2}\\text{ (cm}^2)$예요.`,
        });
      },
    },
    {
      id: "isosceles",
      title: "이등변삼각형의 높이와 넓이",
      level: 3,
      make: (r) => {
        const [a, b, c] = triple(r, 45);
        const [half, h] = r.bool() ? [a, b] : [b, a];
        const askArea = r.bool(0.6);
        return numeric({
          prompt: `두 변의 길이가 ${c} cm로 같고 밑변의 길이가 ${2 * half} cm인 이등변삼각형의 ${askArea ? "넓이는 몇 $\\text{cm}^2$" : "높이는 몇 cm"}일까요?${askArea ? "" : " (밑변을 바닥에 둔 높이예요.)"}`,
          answer: askArea ? half * h : h,
          unit: askArea ? "cm²" : "cm",
          hints: ["꼭지각의 꼭짓점에서 밑변에 수선을 내리면 밑변이 이등분되고 직각삼각형 두 개가 생겨요.", `빗변이 ${c}, 한 변이 ${half}인 직각삼각형에서 높이를 구해요.`],
          explain:
            `수선이 밑변을 이등분하므로 밑변의 절반은 ${half} cm예요. 높이를 $h$라고 하면 $${sq(half)} + h^2 = ${sq(c)}$에서 $h^2 = ${c * c} - ${half * half} = ${h * h}$, $h = ${h}$${is(h)}.` +
            (askArea ? ` 넓이는 $\\frac{1}{2} \\times ${2 * half} \\times ${h} = ${half * h}\\text{ (cm}^2)$예요.` : ""),
        });
      },
    },
    {
      id: "rhombus",
      title: "마름모와 피타고라스 정리",
      level: 3,
      make: (r) => {
        const [a, b, c] = triple(r, 45);
        const kind = r.pick(["perimeter", "side", "diagonal"]);
        const lead = `마름모의 두 대각선은 서로를 수직이등분하므로, 대각선의 절반 두 개와 마름모의 한 변으로 직각삼각형이 만들어져요. `;
        if (kind === "diagonal") {
          const [known, other] = r.bool() ? [a, b] : [b, a];
          return numeric({
            prompt: `한 변의 길이가 ${c} cm이고 한 대각선의 길이가 ${2 * known} cm인 마름모가 있어요. 다른 대각선의 길이는 몇 cm일까요?`,
            answer: 2 * other,
            unit: "cm",
            hints: ["마름모의 두 대각선은 서로를 수직이등분해요.", `빗변이 ${c}, 한 변이 ${known}인 직각삼각형에서 나머지 한 변을 구한 다음 2배 해요.`],
            explain: `${lead}빗변이 ${c} cm, 한 변이 $${2 * known} \\div 2 = ${known}\\text{ (cm)}$이므로 $x^2 = ${c * c} - ${known * known} = ${other * other}$에서 $x = ${other}$${is(other)}. 다른 대각선은 $2 \\times ${other} = ${2 * other}\\text{ (cm)}$예요.`,
          });
        }
        const askPerimeter = kind === "perimeter";
        return numeric({
          prompt: `두 대각선의 길이가 ${2 * a} cm, ${2 * b} cm인 마름모의 ${askPerimeter ? "둘레의 길이" : "한 변의 길이"}는 몇 cm일까요?`,
          answer: askPerimeter ? 4 * c : c,
          unit: "cm",
          hints: ["마름모의 두 대각선은 서로를 수직이등분해요.", `직각을 낀 두 변이 ${a}, ${b}인 직각삼각형의 빗변이 마름모의 한 변이에요.`],
          explain: `${lead}직각을 낀 두 변이 ${a} cm, ${b} cm이고 $${sq(a)} + ${sq(b)} = ${c * c} = ${sq(c)}$이므로 한 변은 ${c} cm예요.` + (askPerimeter ? ` 둘레는 $4 \\times ${c} = ${4 * c}\\text{ (cm)}$예요.` : ""),
        });
      },
    },
    {
      id: "trapezoid",
      title: "등변사다리꼴의 높이와 넓이",
      level: 3,
      make: (r) => {
        const [a, b, c] = triple(r, 30);
        const [d, h] = r.bool() ? [a, b] : [b, a];
        const p = r.int(2, 14);
        const q = p + 2 * d;
        const askArea = r.bool(0.6);
        const area = ((p + q) / 2) * h;
        return numeric({
          prompt: `$\\overline{AD} \\parallel \\overline{BC}$인 등변사다리꼴 ABCD에서 $\\overline{AD} = ${p}\\text{ cm}$, $\\overline{BC} = ${q}\\text{ cm}$, $\\overline{AB} = \\overline{DC} = ${c}\\text{ cm}$예요. 이 사다리꼴의 ${askArea ? "넓이는 몇 $\\text{cm}^2$" : "높이는 몇 cm"}일까요?`,
          answer: askArea ? area : h,
          unit: askArea ? "cm²" : "cm",
          hints: ["꼭짓점 A, D에서 변 $BC$에 수선을 내려 보세요. 가운데는 직사각형, 양쪽은 합동인 직각삼각형이에요.", `양쪽 직각삼각형의 밑변은 $(${q} - ${p}) \\div 2$예요.`],
          explain:
            `A, D에서 변 $BC$에 수선을 내리면 양쪽에 합동인 직각삼각형이 생기고, 그 밑변은 $(${q} - ${p}) \\div 2 = ${d}\\text{ (cm)}$예요. 높이를 $h$라고 하면 $${sq(d)} + h^2 = ${sq(c)}$에서 $h^2 = ${c * c} - ${d * d} = ${h * h}$, $h = ${h}$${is(h)}.` +
            (askArea ? ` 넓이는 $\\frac{1}{2} \\times (${p} + ${q}) \\times ${h} = ${area}\\text{ (cm}^2)$예요.` : ""),
        });
      },
    },
  ],
};
export default set;
