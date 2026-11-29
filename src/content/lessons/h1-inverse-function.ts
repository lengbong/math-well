/**
 * 역함수(고1, 공통수학2 함수).
 * 2022 개정: 역함수의 뜻과 존재 조건(일대일대응), 역함수 구하기, 역함수의 성질, 그래프의 y = x 대칭.
 * 위젯: SetMappingArrows(화살표 거꾸로 돌리기), FunctionChainMachine(되돌리면 제자리), InverseGraphMirror(y = x 거울)
 */
import type { Lesson } from "@/content/types";
import type { SetMappingArrowsState } from "@/widgets/SetMappingArrows";
import type { InverseGraphMirrorState } from "@/widgets/InverseGraphMirror";

const arrows = (s: unknown): SetMappingArrowsState | null =>
  s && typeof s === "object" && "pairs" in s && "inverseIsFunction" in s ? (s as SetMappingArrowsState) : null;
const mirror = (s: unknown): InverseGraphMirrorState | null =>
  s && typeof s === "object" && "invA" in s && "onLine" in s ? (s as InverseGraphMirrorState) : null;

const lesson: Lesson = {
  conceptId: "h1-inverse-function",

  hook: {
    title: "사물함 번호로 주인 찾기",
    md: `복도에 가방이 든 사물함이 열려 있어요. 배정표에는 "학생 → 사물함 번호"만 적혀 있어요. 사물함 번호에서 **거꾸로** 주인을 찾을 수 있을까요?

아래 배정표에서 '화살표 거꾸로 돌리기'를 켜 보세요. 그다음 스위치를 끄고 화살표를 고쳐 가며 다시 켜 보세요. 어떤 배정표일 때 번호마다 주인이 한 명씩 정해지나요?`,
    widget: { widget: "SetMappingArrows", params: { xs: ["가", "나", "다"], ys: [1, 2, 3], names: ["학생", "사물함"], pairs: [[0, 1], [1, 1], [2, 2]], verdict: "function", flip: true } },
  },

  steps: [
    {
      id: "flip-arrows",
      title: "화살표를 거꾸로 돌리면",
      blocks: [
        {
          type: "text",
          md: "함수 $f : X \\to Y$의 화살표를 모두 거꾸로 돌려요. 그러면 $Y$에서 $X$로의 대응이 생겨요. 이 대응도 함수가 되려면 $Y$의 **각 원소에서** 화살표가 **하나씩** 나가야 해요.",
        },
        {
          type: "widget",
          widget: "SetMappingArrows",
          params: { xs: [1, 2, 3], ys: ["a", "b", "c"], pairs: [[0, 1], [1, 1], [2, 2]], flip: true },
          caption: "거꾸로 돌린 대응이 함수가 되도록 화살표를 고쳐 보세요. 그때 원래 함수는 어떤 함수인가요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "역함수",
          md: `함수 $f : X \\to Y$가 **일대일대응**이면 $Y$의 각 원소 $y$에 $f(x) = y$인 $X$의 원소 $x$가 하나씩 대응해요. 이 함수를 $f$의 **역함수**라 하고 $f^{-1} : Y \\to X$로 나타내요.

$y = f(x) \\iff x = f^{-1}(y)$`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$X = \\{1, 2, 3\\}$에서 $Y = \\{a, b, c\\}$로의 함수 가운데 역함수가 존재하는 것은 무엇일까요?",
            choices: [
              "$f(1) = a$, $f(2) = a$, $f(3) = b$",
              "$f(1) = c$, $f(2) = a$, $f(3) = b$",
              "$f(1) = b$, $f(2) = b$, $f(3) = b$",
              "$f(1) = a$, $f(2) = c$, $f(3) = c$",
            ],
            answer: 1,
            hints: ["화살표를 거꾸로 돌렸을 때 $a$, $b$, $c$에서 화살표가 하나씩 나가는 것을 찾아요."],
            explain: "두 번째 함수만 일대일대응이에요. $f^{-1}(c) = 1$, $f^{-1}(a) = 2$, $f^{-1}(b) = 3$으로 정해져요. 나머지는 화살표를 받지 못한 원소나 두 개 받은 원소가 있어요.",
          },
        },
      ],
    },
    {
      id: "find-inverse",
      title: "역함수 구하기",
      blocks: [
        {
          type: "text",
          md: "$f(x) = 2x - 4$는 \"2배 하고 4를 빼는\" 함수예요. 되돌리려면 반대 순서로 \"4를 더하고 2로 나누면\" 돼요. 식으로는 $y = 2x - 4$를 $x$에 대하여 풀어요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} y = 2x - 4 \\\\ x = \\tfrac{1}{2}y + 2 \\\\ y = \\tfrac{1}{2}x + 2 \\end{gathered}",
        },
        {
          type: "text",
          md: "마지막 줄에서는 $x$와 $y$를 서로 바꿨어요. 함수는 보통 넣는 수를 $x$로 쓰기 때문이에요. 아래에서 $f$ 뒤에 $g(x) = \\frac{1}{2}x + 2$를 이어 붙였어요. 무엇을 넣어도 제자리로 돌아오는지 확인해 보세요.",
        },
        {
          type: "widget",
          widget: "FunctionChainMachine",
          params: { f: { kind: "linear", a: 2, b: -4 }, g: { kind: "linear", a: 0.5, b: 2 }, x: 3, xRange: [-4, 6] },
          caption: "순서를 바꿔 g 먼저, f 나중에 해도 제자리로 돌아오나요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: `역함수를 구하는 순서예요.

- 함수 $y = f(x)$가 일대일대응인지 확인해요.
- $y = f(x)$를 $x$에 대하여 풀어 $x = f^{-1}(y)$ 꼴로 나타내요.
- $x$와 $y$를 서로 바꾸어 $y = f^{-1}(x)$로 나타내요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "함수 $f(x) = 3x - 6$에 대하여 $f^{-1}(3)$의 값은 얼마일까요?",
            answer: 3,
            hints: ["$f^{-1}(3) = k$이면 $f(k) = 3$이에요.", "$3k - 6 = 3$을 풀어요."],
            explain: "$f^{-1}(3) = k$라 하면 $f(k) = 3$이에요. $3k - 6 = 3$에서 $k = 3$이에요. 역함수의 식을 구하지 않아도 함숫값은 구할 수 있어요.",
          },
        },
      ],
    },
    {
      id: "properties",
      title: "되돌리면 제자리",
      blocks: [
        {
          type: "text",
          md: "$f$를 하고 $f^{-1}$을 하면 처음 수로 돌아와요. 순서를 바꿔 $f^{-1}$을 하고 $f$를 해도 그래요. 곧 합성하면 항등함수가 돼요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "역함수의 성질",
          md: `함수 $f : X \\to Y$가 일대일대응일 때

- $(f^{-1} \\circ f)(x) = x$ $(x \\in X)$
- $(f \\circ f^{-1})(y) = y$ $(y \\in Y)$
- $(f^{-1})^{-1} = f$

두 함수 $f$, $g$가 모두 일대일대응이고 합성할 수 있으면 $(g \\circ f)^{-1} = f^{-1} \\circ g^{-1}$이에요.`,
        },
        {
          type: "widget",
          widget: "FunctionChainMachine",
          params: { f: { kind: "linear", a: 3, b: -1 }, g: { kind: "linear", a: 1, b: 2 }, x: 2, xRange: [-3, 4] },
          caption: "f 먼저, g 나중인 기계에서 7이 나오게 하는 x는 무엇인가요? 그 x가 (g∘f)의 역함수에 7을 넣은 값이에요.",
        },
        {
          type: "callout",
          tone: "story",
          md: "양말을 신고 신발을 신었다면, 벗을 때는 **신발부터** 벗고 양말을 벗어요. $(g \\circ f)^{-1} = f^{-1} \\circ g^{-1}$에서 순서가 뒤집히는 까닭이에요. 나중에 한 것을 먼저 되돌려요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$f(x) = 3x - 1$, $g(x) = x + 2$일 때 $(g \\circ f)^{-1}(7)$의 값은 얼마일까요?",
            answer: 2,
            hints: ["$(g \\circ f)(k) = 7$이 되는 $k$를 찾아요.", "$(g \\circ f)(x) = 3x + 1$이에요."],
            explain: "$(g \\circ f)(x) = (3x - 1) + 2 = 3x + 1$이에요. $3k + 1 = 7$에서 $k = 2$예요. $g^{-1}(7) = 5$, $f^{-1}(5) = 2$로 차례로 되돌려도 같아요.",
          },
        },
      ],
    },
    {
      id: "mirror",
      title: "그래프는 y = x에 대하여 대칭",
      blocks: [
        {
          type: "text",
          md: "$y = f(x)$의 그래프 위에 점 $\\mathrm{P}(a, b)$가 있으면 $b = f(a)$이니 $a = f^{-1}(b)$예요. 그래서 좌표를 맞바꾼 점 $\\mathrm{P'}(b, a)$는 $y = f^{-1}(x)$의 그래프 위에 있어요. 점 P를 이리저리 끌어 P′의 자취를 모아 보세요.",
        },
        {
          type: "widget",
          widget: "InverseGraphMirror",
          params: { kind: "linear", a: 2, b: -2, px: 1, lock: ["a", "b"] },
          caption: "자취가 어떤 도형을 이루나요? '대칭인 그래프 보기'를 켜서 확인해 보세요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "점 $(a, b)$와 점 $(b, a)$는 직선 $y = x$에 대하여 대칭이에요. 그래서 함수 $y = f(x)$의 그래프와 그 역함수 $y = f^{-1}(x)$의 그래프는 **직선 $y = x$에 대하여 대칭**이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "함수 $y = f(x)$의 그래프가 점 $(2, 5)$를 지나요. 역함수 $y = f^{-1}(x)$의 그래프가 반드시 지나는 점은 무엇일까요?",
            choices: ["$(2, -5)$", "$(-2, 5)$", "$(5, 2)$", "$(-5, -2)$"],
            answer: 2,
            hints: ["$f(2) = 5$이면 $f^{-1}(5)$는 얼마인가요?"],
            explain: "$f(2) = 5$이면 $f^{-1}(5) = 2$예요. 그래서 역함수의 그래프는 점 $(5, 2)$를 지나요. $x$좌표와 $y$좌표를 맞바꾼 점이에요.",
          },
        },
      ],
    },
    {
      id: "meet-on-line",
      title: "두 그래프가 만나는 곳",
      blocks: [
        {
          type: "text",
          md: "이번에는 $a$, $b$를 바꿀 수 있어요. 대칭인 그래프를 켜 둔 채로 점 P를 두 그래프가 만나는 곳으로 옮겨 보세요. 그 점은 어느 직선 위에 있나요?",
        },
        {
          type: "widget",
          widget: "InverseGraphMirror",
          params: { kind: "linear", a: 2, b: -3, px: 1, showInverse: true },
          caption: "P와 P′가 한 점으로 겹칠 때 P의 좌표는 무엇인가요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$y = f(x)$의 그래프와 직선 $y = x$가 만나는 점은 좌표를 맞바꿔도 그대로예요. 그래서 그 점은 $y = f^{-1}(x)$의 그래프 위에도 있어요. 두 그래프의 교점을 찾을 때 $f(x) = x$를 먼저 풀어 보는 까닭이에요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "두 그래프가 **직선 $y = x$ 위에서만** 만난다고 생각하면 안 돼요. $f(x) = -x + 2$는 역함수가 자기 자신이라 두 그래프가 통째로 겹쳐요. $x$가 커질 때 $f(x)$가 작아지는 함수에서는 직선 $y = x$ 밖에서도 만날 수 있어요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "함수 $f(x) = 2x - 3$의 그래프와 그 역함수의 그래프가 만나는 점의 $x$좌표는 얼마일까요?",
            answer: 3,
            hints: ["두 그래프는 직선 $y = x$ 위에서 만나요.", "$2x - 3 = x$를 풀어요."],
            explain: "$2x - 3 = x$에서 $x = 3$이에요. 교점은 $(3, 3)$이에요. 역함수 $y = \\frac{1}{2}x + \\frac{3}{2}$에 $x = 3$을 넣어도 $y = 3$이에요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-bijection",
      question: "왜 일대일대응일 때만 역함수가 있어요?",
      answer: [
        {
          type: "text",
          md: "화살표를 거꾸로 돌린 대응이 함수가 되려면 $Y$의 원소마다 화살표가 **하나씩** 나가야 해요. 원래 함수에서 보면 $Y$의 원소마다 화살표가 하나씩 **들어온다**는 뜻이에요. 두 개 들어오면 일대일함수가 아니고, 하나도 안 들어오면 치역과 공역이 달라요. 둘 다 없는 것이 바로 일대일대응이에요.",
        },
      ],
      children: [
        {
          id: "why-injective-only",
          question: "일대일함수이기만 하면 안 돼요?",
          answer: [
            {
              type: "text",
              md: "공역에 화살표를 받지 못한 원소가 남아 있으면, 거꾸로 돌렸을 때 그 원소는 갈 곳이 없어요. 다만 공역을 치역으로 **줄이면** 일대일대응이 되어 역함수를 생각할 수 있어요. 그래서 역함수를 말할 때는 정의역과 공역을 분명히 해야 해요.",
            },
          ],
          leadsTo: "h1-function",
        },
      ],
    },
    {
      id: "why-swap",
      question: "역함수를 구할 때 왜 x와 y를 바꿔요?",
      answer: [
        {
          type: "text",
          md: "$x = \\frac{1}{2}y + 2$까지만 써도 역함수의 대응은 다 나타낸 거예요. 다만 함수를 쓸 때는 넣는 수를 $x$, 나오는 수를 $y$로 쓰는 것이 약속이에요. 그 약속에 맞추려고 글자만 바꿔 $y = \\frac{1}{2}x + 2$로 써요.",
        },
      ],
      children: [
        {
          id: "why-symmetric",
          question: "글자만 바꿨는데 왜 그래프가 y = x에 대하여 대칭이 돼요?",
          answer: [
            {
              type: "text",
              md: "$x$와 $y$를 바꾸면 그래프 위의 모든 점 $(a, b)$가 $(b, a)$로 바뀌어요. 두 점을 이은 선분의 중점 $\\left(\\frac{a + b}{2}, \\frac{a + b}{2}\\right)$는 직선 $y = x$ 위에 있고, 선분의 기울기는 $-1$이라 직선 $y = x$와 수직이에요. 곧 직선 $y = x$에 대한 대칭이동이에요.",
            },
          ],
          leadsTo: "h1-figure-transform",
        },
      ],
    },
    {
      id: "why-not-reciprocal",
      question: "f⁻¹(x)는 f(x)분의 1이에요?",
      answer: [
        {
          type: "text",
          md: "아니에요. $f(x) = 2x$이면 $f^{-1}(x) = \\frac{1}{2}x$이지만 $\\frac{1}{f(x)} = \\frac{1}{2x}$이에요. $f^{-1}$의 $-1$은 지수가 아니라 '거꾸로'라는 뜻의 기호예요. 합성했을 때 항등함수가 되는 함수라는 뜻이에요.",
        },
      ],
      children: [
        {
          id: "why-minus-one",
          question: "그런데 왜 하필 −1을 써요?",
          answer: [
            {
              type: "text",
              md: "수에서 $a \\times a^{-1} = 1$이에요. 곱했을 때 '아무 일도 하지 않는 수' 1이 돼요. 함수에서는 합성했을 때 '아무 일도 하지 않는 함수'인 항등함수가 돼요. $f \\circ f^{-1} = I$예요. 곱셈과 합성이 닮은 구조라 같은 기호를 빌려 써요.",
            },
          ],
          leadsTo: "h1-composite-function",
        },
      ],
    },
    {
      id: "why-square-no-inverse",
      question: "y = x²은 역함수가 없어요?",
      answer: [
        {
          type: "text",
          md: "정의역이 실수 전체이면 없어요. $2$와 $-2$가 모두 $4$로 가서, 거꾸로 돌리면 $4$에서 화살표가 두 개 나가요. 아래에서 대칭인 곡선을 켜 보세요. $x$ 하나에 $y$가 둘이라 함수의 그래프가 아니에요.",
        },
        {
          type: "widget",
          widget: "InverseGraphMirror",
          params: { kind: "squareAll", px: 1, showInverse: true },
        },
      ],
      children: [
        {
          id: "why-restrict",
          question: "그럼 제곱을 되돌리는 함수는 못 만들어요?",
          answer: [
            {
              type: "text",
              md: "정의역을 $\\{x \\mid x \\ge 0\\}$으로, 공역을 $\\{y \\mid y \\ge 0\\}$으로 줄이면 일대일대응이 돼요. 그때의 역함수가 $y = \\sqrt{x}$예요. 양의 제곱근 하나만 고르기로 한 약속이 바로 이 제한이에요.",
            },
          ],
          leadsTo: "m3-square-root",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "inverse-value",
      title: "역함수의 함숫값",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "함수 $f(x) = 4x - 3$에 대하여 $f^{-1}(5)$의 값은 얼마일까요?",
        answer: 2,
        hints: ["$f(k) = 5$가 되는 $k$를 찾아요."],
        explain: "$4k - 3 = 5$에서 $k = 2$예요. 그래서 $f^{-1}(5) = 2$예요.",
      },
    },
    {
      id: "inverse-formula",
      title: "역함수의 식",
      level: 1,
      question: {
        kind: "choice",
        prompt: "함수 $y = -2x + 6$의 역함수는 무엇일까요?",
        choices: ["$y = 2x - 6$", "$y = -\\frac{1}{2}x + 3$", "$y = -\\frac{1}{2}x - 3$", "$y = \\frac{1}{2}x + 3$"],
        answer: 1,
        hints: ["$x$에 대하여 푼 다음 $x$와 $y$를 바꿔요."],
        explain: "$y = -2x + 6$에서 $2x = -y + 6$, $x = -\\frac{1}{2}y + 3$이에요. $x$와 $y$를 바꾸면 $y = -\\frac{1}{2}x + 3$이에요.",
      },
    },
    {
      id: "make-invertible",
      title: "되돌릴 수 있는 배정표",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "화살표를 고쳐서 **역함수가 존재하는** 함수 $f : X \\to Y$를 만들어 보세요. 조건: $f^{-1}(a) = 3$, $f^{-1}(d) = 1$이에요.",
        widget: "SetMappingArrows",
        params: { xs: [1, 2, 3, 4], ys: ["a", "b", "c", "d"], pairs: [[0, 0], [1, 0], [2, 2]], flip: true },
        goal: (s) => {
          const m = arrows(s);
          if (!m || !m.bijection || !m.inverseIsFunction) return false;
          const to = (i: number) => m.pairs.find((q) => q[0] === i)?.[1];
          return to(2) === 0 && to(0) === 3;
        },
        hints: ["$f^{-1}(a) = 3$은 $f(3) = a$라는 뜻이에요.", "$f(3) = a$, $f(1) = d$로 잇고, 남은 2와 4는 $b$, $c$에 하나씩 보내요."],
        explain: "$f(3) = a$, $f(1) = d$여야 해요. 역함수가 존재하려면 일대일대응이어야 하니 2와 4는 남은 $b$, $c$로 하나씩 가야 해요.",
      },
    },
    {
      id: "inverse-through-points",
      title: "거울 너머의 두 점",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$f(x) = ax + b$의 **역함수의 그래프**가 초록 점 $(3, 1)$과 $(5, 2)$를 지나도록 $a$, $b$를 맞춰 보세요.",
        widget: "InverseGraphMirror",
        params: { kind: "linear", a: 1, b: 0, px: 1, showInverse: true, showEquation: false, marks: [[3, 1], [5, 2]], aRange: [-3, 3, 0.5], bRange: [-4, 4, 1] },
        goal: (s) => {
          const m = mirror(s);
          return !!m && m.throughMarks;
        },
        hints: ["역함수의 그래프가 $(3, 1)$을 지나면 원래 그래프는 어느 점을 지날까요?", "$f(1) = 3$, $f(2) = 5$가 되도록 해요."],
        explain: "역함수의 그래프가 $(3, 1)$, $(5, 2)$를 지나면 $y = f(x)$의 그래프는 $(1, 3)$, $(2, 5)$를 지나요. 기울기는 $\\frac{5 - 3}{2 - 1} = 2$이고 $f(1) = 2 + b = 3$에서 $b = 1$이에요. 곧 $f(x) = 2x + 1$이에요.",
      },
    },
    {
      id: "two-inverse-values",
      title: "역함수에서 원래 함수로",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "일차함수 $f(x) = ax + b$에 대하여 $f^{-1}(1) = 2$, $f^{-1}(7) = 4$예요. $f(3)$의 값은 얼마일까요?",
        answer: 4,
        hints: ["$f^{-1}(1) = 2$는 $f(2) = 1$이라는 뜻이에요.", "$2a + b = 1$, $4a + b = 7$을 연립해요."],
        explain: "$f(2) = 1$, $f(4) = 7$이에요. $2a + b = 1$, $4a + b = 7$에서 $a = 3$, $b = -5$예요. $f(3) = 9 - 5 = 4$예요.",
      },
    },
    {
      id: "peel-off",
      title: "신발부터 벗기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$f(x) = 2x + 1$, $g(x) = x - 3$일 때 $\\left(f \\circ (g \\circ f)^{-1}\\right)(4)$의 값은 얼마일까요?",
        answer: 7,
        hints: ["$(g \\circ f)^{-1} = f^{-1} \\circ g^{-1}$을 써 봐요.", "$f \\circ f^{-1}$은 항등함수예요."],
        explain: "$f \\circ (g \\circ f)^{-1} = f \\circ f^{-1} \\circ g^{-1} = g^{-1}$이에요. $g^{-1}(4) = k$이면 $k - 3 = 4$에서 $k = 7$이에요. 직접 계산해도 $(g \\circ f)(x) = 2x - 2 = 4$에서 $x = 3$이고 $f(3) = 7$이에요.",
      },
    },
  ],
};

export default lesson;
