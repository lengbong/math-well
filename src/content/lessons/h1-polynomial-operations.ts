/**
 * 다항식의 연산(고1 공통수학1).
 * 한 가지 그림을 끝까지 쓴다: 다항식 = 넓이 타일(보라 x², 파란 x, 주황 1, 음수는 점선).
 * 더하기·빼기 = 같은 타일끼리 모으기, 곱하기 = 직사각형 넓이, 나누기 = 직사각형을 쌓고 남은 타일.
 * 타일로 그리기 힘든 큰 식은 같은 색을 칠한 표(PolyBoxDivisionGrid)로 옮긴다.
 */
import type { Lesson } from "@/content/types";
import type { PolyTileAreaBoardState } from "@/widgets/PolyTileAreaBoard";
import type { PolyBoxDivisionGridState } from "@/widgets/PolyBoxDivisionGrid";

const tiles = (s: unknown): PolyTileAreaBoardState | null => (s && typeof s === "object" && "mode" in s ? (s as PolyTileAreaBoardState) : null);
const grid = (s: unknown): PolyBoxDivisionGridState | null => (s && typeof s === "object" && "mode" in s ? (s as PolyBoxDivisionGridState) : null);

const lesson: Lesson = {
  conceptId: "h1-polynomial-operations",

  hook: {
    title: "바닥 타일로 식 읽기",
    comic: [
      {
        scene: "home",
        narration: "도윤이네 욕실 바닥 공사",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "neutral" }],
        prop: { item: "ruler" },
        lines: [
          { who: "doyun", text: "우리 욕실 바닥이 가로 $x + 3$, 세로 $x + 2$ 미터래." },
          { who: "harin", text: "$x$를 모르는데 타일은 어떻게 주문해?" },
        ],
      },
      {
        scene: "shop",
        narration: "타일 가게에서",
        actors: [{ who: "doyun", mood: "proud", pose: "cheer" }, { who: "harin", mood: "thinking", pose: "think" }],
        prop: { item: "paper", label: "$x^2 + 6$" },
        lines: [
          { who: "doyun", text: "큰 건 $x \\times x$ 한\u00a0장, 작은 건 $3 \\times 2 = 6$장. 끝!" },
          { who: "harin", text: "그 두 가지만으로 네모 바닥이 꽉 차?" },
        ],
      },
      {
        scene: "shop",
        actors: [{ who: "doyun", mood: "thinking" }, { who: "pago", pose: "peek", mood: "thinking" }],
        lines: [{ who: "pago", text: "타일을 종류마다 몇\u00a0장씩 주문해야 꽉 찰까요?" }],
      },
    ],
    md: "아래 판이 도윤이네 욕실 바닥이에요. 보라 큰 정사각형, 파란 막대, 주황 작은 네모가 몇 장씩인지 세고, 가로나 세로의 1 개수도 바꿔 보세요.",
    widget: { widget: "PolyTileAreaBoard", params: { mode: "multiply", a: 3, b: 2, lock: ["p", "q"] } },
  },

  steps: [
    {
      id: "tiles-and-order",
      title: "타일 세 종류: 다항식을 넓이로 보기",
      blocks: [
        {
          type: "text",
          md: `이 레슨 내내 쓰는 타일은 세 가지예요.

- **보라 정사각형**: 한 변이 $x$라서 넓이 $x^2$
- **파란 막대**: 가로 1, 세로 $x$라서 넓이 $x$
- **주황 작은 네모**: 넓이 1

빼는 것(음수)은 같은 색의 **점선** 타일이에요. 아래는 $3 + x^2 - 2x$를 타일로 늘어놓은 거예요.`,
        },
        {
          type: "widget",
          widget: "PolyTileAreaBoard",
          params: { mode: "add", a: [[3, 0], [1, 2], [-2, 1]] },
          caption: "버튼을 눌러 보세요. 큰 타일부터 줄 세우면 식이 어떻게 바뀌나요?",
        },
        {
          type: "text",
          md: `타일 한 묶음이 식의 **항**이에요. 이름을 붙여 볼게요.

- **계수**: 문자 앞에 곱해진 수, 곧 타일의 장수예요. $-2x$의 계수는 $-2$(점선 파란 막대 2장)예요.
- **차수**: 항에 $x$가 곱해진 횟수, 곧 타일의 종류예요. $x^2$은 2, $x$는 1, 수만 있는 항(상수항)은 0이에요.
- 항 하나 또는 여러 항을 더한 식을 **다항식**, 가장 큰 차수를 그 **다항식의 차수**라고 해요. 이 식에서 가장 큰 타일은 보라 $x^2$이라 차수는 2예요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$5x - 4 + 2x^2$을 $x$에 대한 **내림차순**(차수가 큰 항부터)으로 정리한 것은 무엇일까요?",
            choices: ["$2x^2 + 5x - 4$", "$-4 + 5x + 2x^2$", "$5x + 2x^2 - 4$", "$2x^2 - 4 + 5x$"],
            answer: 0,
            hints: ["가장 큰 타일, 곧 $x^2$이 있는 항이 맨 앞에 와요.", "그다음은 파란 막대($x$), 마지막은 주황 네모(상수항)예요."],
            explain: "보라 $2x^2$ → 파란 $5x$ → 주황 $-4$ 순서로 쓰면 $2x^2 + 5x - 4$예요. 거꾸로 작은 것부터 쓰면 **오름차순** $-4 + 5x + 2x^2$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**내림차순** = 큰 타일부터 줄 세우기($x^2 \\to x \\to 1$), **오름차순** = 작은 타일부터. 식을 정리할 때는 보통 내림차순으로 써요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "문자가 둘 이상이면",
          md: "$x^2 + 3xy - 2y^2$처럼 문자가 둘이면 **어느 문자에 대해** 정리하는지 정해요. $x$에 대해 정리할 때는 $y$를 그냥 수처럼, 곧 계수의 한 부분으로 봐요. $3xy$는 '$x$ 막대가 $3y$장'인 셈이에요.",
        },
      ],
    },
    {
      id: "add-subtract",
      title: "더하기와 빼기: 같은 타일끼리",
      blocks: [
        {
          type: "text",
          md: `$(2x^2 + 3x + 1) - (x^2 - x + 2)$를 타일로 해 봐요.

수에서 $5 - 3 = 5 + (-3)$이었던 것처럼, 빼기는 **빼는 식의 타일을 모두 뒤집어 더하기**예요. 뒤집으면 실선 타일은 점선이 되고, 점선 타일은 실선이 돼요.`,
        },
        {
          type: "widget",
          widget: "PolyTileAreaBoard",
          params: { mode: "add", a: [[2, 2], [3, 1], [1, 0]], b: [[1, 2], [-1, 1], [2, 0]], op: "-" },
          caption: "버튼을 차례로 눌러 보세요. 실선 타일과 점선 타일이 만나면 어떻게 되나요?",
        },
        {
          type: "text",
          md: "모양(차수)이 같은 항을 **동류항**이라고 해요. 보라는 보라끼리, 파랑은 파랑끼리 모으고, 실선 하나와 점선 하나는 합쳐 0이 되어 사라져요. 남은 타일을 큰 것부터 읽으면 $x^2 + 4x - 1$이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$(x^2 + 5x - 3) - (2x^2 - x - 4)$를 간단히 하면 $ax^2 + bx + c$예요. $a + b + c$의 값은 얼마일까요?",
            answer: 6,
            hints: ["빼는 식 $2x^2 - x - 4$를 뒤집으면 $-2x^2 + x + 4$예요.", "보라: $1 - 2$, 파랑: $5 + 1$, 주황: $-3 + 4$"],
            explain: "$x^2 + 5x - 3 - 2x^2 + x + 4 = -x^2 + 6x + 1$이라서 $a + b + c = -1 + 6 + 1 = 6$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "다항식의 덧셈은 **동류항끼리** 계수를 더해요. 뺄셈은 빼는 식의 **모든 항의 부호를 바꿔** 더해요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "$-(x^2 - x + 2)$를 $-x^2 - x + 2$로 쓰는 실수가 많아요. 빼는 식의 타일은 **모두** 뒤집혀요: $-x^2 + x - 2$예요.",
        },
      ],
    },
    {
      id: "multiply-area",
      title: "곱하기: 직사각형의 넓이",
      blocks: [
        {
          type: "text",
          md: "직사각형의 넓이는 가로 × 세로예요. 가로가 $x + 3$, 세로가 $x + 2$인 직사각형의 넓이가 곧 $(x + 3)(x + 2)$예요. 타일로 채우면 넓이를 셀 수 있어요.",
        },
        {
          type: "widget",
          widget: "PolyTileAreaBoard",
          params: { mode: "multiply", a: 3, b: 2, lock: ["p", "q"] },
          caption: "가로와 세로의 1 개수를 바꿔 보세요. 파란 막대 수와 주황 네모 수는 3, 2와 어떤 관계인가요?",
        },
        {
          type: "text",
          md: `보라 1장, 파란 막대 $3 + 2 = 5$장, 주황 $3 \\times 2 = 6$장이에요. 가로의 칸마다 세로의 칸을 하나씩 짝지어 곱하고, 같은 색끼리 모은 거예요(분배법칙).`,
        },
        { type: "math", tex: "\\begin{aligned} (x + 3)(x + 2) &= x^2 + 2x + 3x + 6 \\\\ &= x^2 + 5x + 6 \\end{aligned}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$(x + 4)(x + 1)$을 전개했을 때 $x$의 계수(파란 막대의 수)는 얼마일까요?",
            answer: 5,
            hints: ["가로의 주황 칸 4개, 세로의 주황 칸 1개가 각각 파란 막대를 만들어요."],
            explain: "$(x + 4)(x + 1) = x^2 + x + 4x + 4 = x^2 + 5x + 4$라서 $x$의 계수는 5예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "다항식의 곱셈은 **한 식의 항 하나하나를 다른 식의 항 하나하나에 곱해 모두 더하기**(분배법칙)예요. 이렇게 괄호를 푸는 것을 **전개**라고 해요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "$(x + 3)^2$을 $x^2 + 9$로 쓰면 안 돼요. 가로·세로가 모두 $x + 3$인 정사각형을 그려 보면 $x^2$과 9 말고도 파란 막대 $3x$짜리 띠가 **두 줄** 있어요: $x^2 + 6x + 9$.",
        },
      ],
    },
    {
      id: "multiply-grid",
      title: "표로 곱하기: 타일로 그리기 힘들 때",
      blocks: [
        {
          type: "text",
          md: "빼기가 섞이거나 $x^3$이 나오는 곱은 타일로 그리기 어려워요. 그럴 땐 직사각형에서 **칸의 모양만 남겨** 표로 그려요. 칸의 색은 타일과 같아요: 주황 1, 파랑 $x$, 보라 $x^2$, 분홍 $x^3$.",
        },
        {
          type: "widget",
          widget: "PolyBoxDivisionGrid",
          params: { mode: "multiply", a: [-1, 2, 1], b: [-3, 1] },
          caption: "‘x² 칸’을 골라 보세요. 같은 색 칸은 표의 어디에 모여 있나요?",
        },
        {
          type: "text",
          md: "칸마다 가로 항 × 세로 항을 써요. 같은 색 칸은 비스듬히(대각선으로) 놓여요. 그 칸들을 더하면 곱의 한 항이 돼요: $x^3 - x^2 - 7x + 3$.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$(x^2 - x + 2)(x + 3)$을 전개했을 때 $x$의 계수는 얼마일까요?",
            answer: -1,
            hints: ["표에서 파란 $x$ 칸은 두 개예요: $(-x) \\times 3$과 $2 \\times x$"],
            explain: "$x$ 칸은 $-3x$와 $2x$라서 합은 $-x$예요. 전개하면 $x^3 + 2x^2 - x + 6$이라서 $x$의 계수는 $-1$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "표의 같은 색 칸 = **동류항**. 곱의 차수는 두 식의 차수를 더한 것이에요(이차식 × 일차식 = 삼차식). 곱셈에서도 교환법칙·결합법칙·분배법칙이 성립해요.",
        },
      ],
    },
    {
      id: "divide-tiles",
      title: "나누기: 직사각형을 쌓고 남은 것",
      blocks: [
        {
          type: "text",
          md: `수부터 봐요. 사탕 17개를 5개씩 묶으면 3묶음이 되고 2개가 남아요: $17 = 5 \\times 3 + 2$. 남은 2는 5보다 작아요. 5개 이상 남으면 한 묶음을 더 만들 수 있으니까요.

식도 똑같아요. $x^2 + 5x + 7$의 타일로 세로가 $x + 2$인 직사각형을 쌓아 봐요. 직사각형의 가로가 **몫**, 쌓고 남은 타일이 **나머지**예요.`,
        },
        {
          type: "widget",
          widget: "PolyTileAreaBoard",
          params: { mode: "divide", b: 5, c: 7, a: 2 },
          caption: "가로의 1 개수를 늘려 보세요. 파란 막대를 딱 맞게 다 쓸 때 주황 네모는 몇 장 남나요?",
        },
        {
          type: "text",
          md: "가로가 $x + 3$일 때 파란 막대 5장을 딱 맞게 쓰고 주황 네모 1장이 남아요. 그래서 $x^2 + 5x + 7 = (x + 2)(x + 3) + 1$, 몫은 $x + 3$, 나머지는 1이에요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "$x^2 + 6x + 10$을 $x + 2$로 나눠 보세요. 세로가 $x + 2$인 직사각형을 쌓아 **파란 막대를 남김도 모자람도 없이** 쓰세요.",
            widget: "PolyTileAreaBoard",
            params: { mode: "divide", b: 6, c: 10, a: 2 },
            goal: (s) => {
              const t = tiles(s);
              return !!t && t.mode === "divide" && t.done;
            },
            hints: ["세로에 1이 2개라서, 가로에 1을 하나 늘릴 때마다 파란 막대가 1장 더 들어요.", "처음 $x \\times (x + 2)$에 파란 막대 2장이 들어요. 남은 4장은?"],
            explain: "가로를 $x + 4$로 하면 파란 막대 $2 + 4 = 6$장, 주황 $2 \\times 4 = 8$장이 들어서 주황 2장이 남아요. $x^2 + 6x + 10 = (x + 2)(x + 4) + 2$, 몫 $x + 4$, 나머지 2예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "(나눌 식) = (나누는 식) × (몫) + (나머지). 다항식 $A$를 $B$로 나눈 몫을 $Q$, 나머지를 $R$라 하면 $A = BQ + R$이에요.",
        },
      ],
    },
    {
      id: "long-division",
      title: "세로셈: 큰 식의 나눗셈",
      blocks: [
        {
          type: "anim",
          anim: "H1LongDivisionTiles",
          caption: "앞에서 한 타일 쌓기를 세로셈으로 옮겨 적어요. 줄을 쌓을 때마다 세로셈에 무엇이 생기는지 보세요.",
        },
        {
          type: "check",
          key: "long-division.see",
          question: {
            kind: "numeric",
            prompt: "$x^2 + 8x + 19$를 $x + 3$으로 나눠요. 그림처럼 세로셈을 더 못 뺄 때까지 하면 나머지는 얼마일까요?",
            answer: 4,
            hints: ["몫의 첫 항은 $x$예요. $x(x + 3)$을 빼면 무엇이 남나요?", "남은 $5x + 19$에서 $x + 3$을 몇 번 뺄 수 있는지 봐요."],
            explain: "$x(x + 3) = x^2 + 3x$를 빼면 $5x + 19$, $5(x + 3) = 5x + 15$를 빼면 4가 남아요. 몫은 $x + 5$, 나머지는 4예요.",
          },
        },
        {
          type: "text",
          md: "삼차식은 타일로 쌓을 수 없어서, 곱셈 표를 **거꾸로** 써요. 세로(나누는 식)는 $x - 1$로 정해져 있고, 가로(몫)의 칸을 우리가 채워요. 표의 합이 나눌 식에 가까워지게 몫의 칸을 하나씩 바꿔 보세요.",
        },
        {
          type: "widget",
          widget: "PolyBoxDivisionGrid",
          params: { mode: "divide", a: [3, -1, 2, 1], b: [-1, 1] },
          caption: "몫의 x² 자리부터 정해 보세요. 다 끝나면 ‘세로셈으로 보기’를 켜서 같은 과정을 보세요.",
        },
        {
          type: "text",
          md: `표에서 한 일을 말로 하면 이래요. 나눌 식의 분홍 $x^3$을 표에서 만들려면, 몫의 첫 칸은 (나눌 식의 맨 앞 항) ÷ (나누는 식의 맨 앞 항) $= x^3 \\div x = x^2$(보라)이어야 해요. $x^2 \\times (x - 1)$을 빼면 $3x^2 - x + 3$이 남고, 남은 것의 맨 앞 항으로 같은 일을 되풀이해요.

남은 것이 상수만 되면, 곧 나머지의 차수가 나누는 식(일차)보다 낮아지면 끝이에요. 몫은 $x^2 + 3x + 2$, 나머지는 5예요. 이렇게 높은 자리부터 몫을 정해 빼 내려가는 계산을 **세로셈**으로 적을 수 있어요.`,
        },
        {
          type: "check",
          key: "long-division.3",
          question: {
            kind: "choice",
            prompt: "$(2x^3 - x^2 + 4) \\div (x - 1)$의 몫과 나머지는 무엇일까요?",
            choices: ["몫 $2x^2 + x + 1$, 나머지 5", "몫 $2x^2 + x + 1$, 나머지 3", "몫 $2x^2 - 3x + 3$, 나머지 1", "몫 $2x^2 + x$, 나머지 4"],
            answer: 0,
            hints: ["$x$항이 없어요. 세로셈에서 $x$ 자리를 비워 두거나 $0x$로 써요.", "몫의 첫 항은 $2x^3 \\div x = 2x^2$이에요."],
            explain: "$2x^2(x - 1) = 2x^3 - 2x^2$을 빼면 $x^2 + 4$, $x(x - 1)$을 빼면 $x + 4$, $1 \\times (x - 1)$을 빼면 5가 남아요. 몫 $2x^2 + x + 1$, 나머지 5예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "다항식의 나눗셈은 몫을 높은 차수부터 정해 (몫의 항) × (나누는 식)을 빼 가는 일이에요. **(나머지의 차수) < (나누는 식의 차수)**가 되면 멈춰요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "빠진 차수가 있으면 그 자리를 **0으로 비워 두어야** 세로셈의 칸이 맞아요. $2x^3 - x^2 + 4$는 $2x^3 - x^2 + 0x + 4$로 보고 계산해요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-x-length",
      question: "x는 수인데 왜 길이로 그려요? 몇 cm예요?",
      answer: [
        {
          type: "text",
          md: "$x$는 아직 정하지 않은 수예요. 무엇이 와도 되니까 '아무 길이'로 그렸어요. 일부러 1을 몇 번 이어 붙여도 딱 맞지 않는 길이로 그려서, $x$를 1 몇 개로 바꿔 셀 수 없게 했어요.",
        },
      ],
      children: [
        {
          id: "why-x2-x-differ",
          question: "그럼 x² 타일과 x 타일은 왜 합칠 수 없어요?",
          answer: [
            {
              type: "text",
              md: "모양이 다르니까요. $x = 3$이면 보라 타일 하나는 넓이 9, 파란 막대 하나는 넓이 3이에요. 그래서 $2x^2 + 3x = 18 + 9 = 27$인데, 둘을 합쳐 $5x^2$이라 하면 $5 \\times 9 = 45$가 되어 버려요. 같은 종류(동류항)끼리만 하나로 셀 수 있어요.",
            },
          ],
          leadsTo: "m1-linear-expression",
          children: [
            {
              id: "why-letter-number",
              question: "문자로 수를 나타낸다는 게 정확히 뭐예요?",
              answer: [
                {
                  type: "text",
                  md: "아직 모르거나 바뀌는 수 자리에 이름표를 붙여 두는 거예요. 이름표 덕분에 '어떤 수든 이렇게 된다'를 한 줄로 쓸 수 있어요.",
                },
              ],
              leadsTo: "m1-variables",
            },
          ],
        },
      ],
    },
    {
      id: "why-square-not",
      question: "왜 (x + 3)²은 x² + 9가 아니에요?",
      answer: [
        {
          type: "text",
          md: "가로·세로가 모두 $x + 3$인 정사각형을 타일로 채워 보세요. 왼쪽 위 보라 $x^2$, 오른쪽 아래 주황 9장 말고도 파란 막대 3장짜리 띠가 **오른쪽과 아래에 하나씩** 있어요. 그래서 $(x + 3)^2 = x^2 + 6x + 9$예요. $x = 1$을 넣으면 $4^2 = 16$이고 $1 + 6 + 9 = 16$이라 맞아요($1 + 9 = 10$은 틀려요).",
        },
      ],
      children: [
        {
          id: "why-formula-memorize",
          question: "곱셈 공식은 꼭 외워야 해요?",
          answer: [
            {
              type: "text",
              md: "공식은 이 직사각형 그림을 짧게 적은 거예요. 잊어버리면 그림(또는 표)을 그려 칸마다 곱하면 언제든 다시 만들 수 있어요. 자주 쓰다 보면 저절로 외워져요.",
            },
          ],
          leadsTo: "m3-polynomial-multiplication",
        },
      ],
    },
    {
      id: "why-remainder-small",
      question: "나머지는 왜 나누는 식보다 차수가 낮아야 해요?",
      answer: [
        {
          type: "text",
          md: "타일 판에서 파란 막대가 남아 있으면 직사각형 가로를 한 칸 더 늘릴 수 있었어요. 아직 덜 나눈 거예요. 더 쌓을 수 없을 때까지, 곧 나머지의 차수가 나누는 식보다 낮아질 때까지 나눠야 몫과 나머지가 하나로 정해져요.",
        },
      ],
      children: [
        {
          id: "why-number-remainder",
          question: "수의 나눗셈에서 나머지가 나누는 수보다 작은 것과 같은 거예요?",
          answer: [
            {
              type: "text",
              md: "네, 같은 생각이에요. 17을 5로 나눌 때 '몫 2, 나머지 7'이라고 하지 않는 건 7 안에 5가 한 번 더 들어가기 때문이에요. 수에서는 크기, 다항식에서는 차수로 '더 들어가는지'를 봐요.",
            },
          ],
          leadsTo: "e6-divisors-multiples",
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "넓이나 부피처럼 길이가 바뀌면 같이 바뀌는 양은 다항식이 돼요. 컴퓨터가 글꼴과 그림의 매끈한 곡선을 그릴 때도 다항식을 써요. 그리고 QR코드나 파일을 주고받을 때 오류를 찾는 데 **다항식 나눗셈의 나머지**를 써요.",
        },
      ],
      children: [
        {
          id: "why-error-check",
          question: "나머지로 어떻게 오류를 찾아요?",
          answer: [
            {
              type: "text",
              md: "보내는 쪽이 자료를 다항식으로 보고, 미리 약속한 식으로 나눈 나머지를 함께 보내요. 받는 쪽이 다시 나눠 봐서 나머지가 다르면 중간에 무언가 바뀐 거예요. 책 뒤의 바코드 마지막 숫자도 수의 나머지로 같은 일을 해요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-flip-sign",
      question: "빼기를 할 때 왜 뒤의 항 부호까지 모두 바뀌어요?",
      answer: [
        {
          type: "text",
          md: "빼는 것은 식 **한 덩어리 전체**예요. $-(x^2 - x + 2)$는 $(-1) \\times (x^2 - x + 2)$이고, 분배법칙으로 $-1$이 모든 항에 곱해져요. 타일로는 묶음 안의 타일이 모두 뒤집혀요.",
        },
      ],
      children: [
        {
          id: "why-minus-times",
          question: "−1을 곱하면 왜 부호가 바뀌어요?",
          answer: [
            {
              type: "text",
              md: "$-1$을 곱하는 것은 수직선에서 방향을 반대로 뒤집는 일이에요. $-x$를 뒤집으면 $+x$가 돼요. 음수의 곱셈이 헷갈리면 뿌리 개념을 다시 만져 보세요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "degree-leading",
      title: "차수와 최고차항",
      level: 1,
      question: {
        kind: "choice",
        prompt: "다항식 $2x - 5x^3 + 7 - x^2$의 차수와 최고차항(차수가 가장 큰 항)의 계수를 차례로 쓴 것은 무엇일까요?",
        choices: ["$3$, $-5$", "$3$, $5$", "$1$, $2$", "$3$, $-1$"],
        answer: 0,
        hints: ["내림차순으로 다시 써 보세요.", "계수에는 부호도 함께 붙어요."],
        explain: "내림차순으로 쓰면 $-5x^3 - x^2 + 2x + 7$이에요. 차수가 가장 큰 항은 $-5x^3$이라 다항식의 차수는 3, 그 계수는 $-5$예요.",
      },
    },
    {
      id: "tile-floor",
      title: "바닥 타일 맞추기",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "보라 $x^2$ 타일 1장, 파란 $x$ 타일 5장, 주황 1 타일 4장을 **남김없이 모두** 써서 직사각형을 만들어 보세요.",
        widget: "PolyTileAreaBoard",
        params: { mode: "multiply", a: 1, b: 1, lock: ["p", "q"] },
        goal: (s) => {
          const t = tiles(s);
          return !!t && t.mode === "multiply" && t.x2 === 1 && t.x1 === 5 && t.x0 === 4;
        },
        hints: ["주황 네모 수 = 가로의 1 개수 × 세로의 1 개수예요.", "파란 막대 수 = 가로의 1 개수 + 세로의 1 개수예요. 곱해서 4, 더해서 5인 두 수는?"],
        explain: "가로 $x + 4$, 세로 $x + 1$(또는 거꾸로)이에요. $(x + 4)(x + 1) = x^2 + 5x + 4$예요. 넓이를 보고 가로·세로를 찾는 것이 인수분해예요.",
      },
    },
    {
      id: "subtract-coef",
      title: "빼고 정리하기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$(2x^2 - x + 3) - (x^2 - 4x + 1)$을 간단히 했을 때 $x$의 계수는 얼마일까요?",
        answer: 3,
        hints: ["빼는 식의 모든 항의 부호를 바꿔요: $-x^2 + 4x - 1$", "파란 막대: $-1 + 4$"],
        explain: "$2x^2 - x + 3 - x^2 + 4x - 1 = x^2 + 3x + 2$라서 $x$의 계수는 3이에요.",
      },
    },
    {
      id: "grid-divide",
      title: "표로 나누기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$(2x^3 - x^2 + 3x - 5) \\div (x - 1)$을 표로 끝까지 해 보세요. 몫의 계수를 높은 자리부터 정해 **남은 것이 상수만** 되게 하세요.",
        widget: "PolyBoxDivisionGrid",
        params: { mode: "divide", a: [-5, 3, -1, 2], b: [-1, 1] },
        goal: (s) => {
          const g = grid(s);
          return !!g && g.mode === "divide" && g.done;
        },
        hints: ["몫의 $x^2$ 자리: $2x^3 \\div x$", "남은 것의 맨 앞 항을 보고 다음 자리를 정해요. 몫의 $x$ 자리는 1이에요."],
        explain: "몫 $2x^2 + x + 4$, 나머지 $-1$이에요. 확인: $(x - 1)(2x^2 + x + 4) - 1 = 2x^3 - x^2 + 3x - 4 - 1 = 2x^3 - x^2 + 3x - 5$.",
      },
    },
    {
      id: "unknown-coefs",
      title: "나머지로 계수 찾기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$x^3 + ax^2 + bx + 1$을 $x^2 + x + 1$로 나눈 나머지가 $2x + 3$이에요. $a + b$의 값은 얼마일까요?",
        answer: 0,
        hints: ["세로셈을 직접 해요. 몫은 $x + (a - 1)$ 꼴이 돼요.", "나머지를 $a$, $b$로 나타내면 $(b - a)x + (2 - a)$예요. 이것이 $2x + 3$과 같아요."],
        explain: "몫의 첫 항 $x$를 곱해 빼면 $(a - 1)x^2 + (b - 1)x + 1$, 다시 $(a - 1)$을 곱해 빼면 나머지 $(b - a)x + (2 - a)$가 남아요. $2 - a = 3$에서 $a = -1$, $b - a = 2$에서 $b = 1$이라서 $a + b = 0$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "shop",
      actors: [{ who: "doyun", mood: "surprised", pose: "point" }, { who: "harin", mood: "happy" }],
      prop: { item: "paper", label: "$x^2 + 5x + 6$" },
      lines: [
        { who: "doyun", text: "아, 막대가 오른쪽에 3장, 아래에 2장. 5장을 빼먹었네!" },
        { who: "harin", text: "그래서 $x^2 + 6$이 아니라 $x^2 + 5x + 6$이구나." },
      ],
    },
    {
      scene: "shop",
      actors: [{ who: "doyun", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [{ who: "pago", text: "곱하면 직사각형의 넓이, 나누면 쌓고 남은 타일이 보여요." }],
    },
  ],
  summary: {
    picture: { anim: "H1LongDivisionTiles" },
    tex: "A = BQ + R",
    line: "다항식은 타일의 넓이예요. 곱하면 직사각형, 나누면 쌓고 남은 타일이 나머지예요.",
  },
};

export default lesson;
