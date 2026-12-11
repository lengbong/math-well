/**
 * 기초 다지기: 약수와 배수(초5 내용을 다시 확인하는 초6).
 * 한 가지 그림을 끝까지 쓴다: 약수 = 사탕(주황)·초콜릿(보라)을 친구들에게 한 줄씩 남김없이 나누기(빨강 = 남은 것),
 * 배수 = 수 판에서 같은 간격으로 건너뛰기(첫째 수 주황 점, 둘째 수 파란 테두리, 겹친 공배수 초록 칸).
 * 위젯: DivisorRectangles(남김없이 나누기), MultipleBoard(배수 판)
 */
import type { Lesson } from "@/content/types";
import type { DivisorRectanglesState } from "@/widgets/DivisorRectangles";
import type { MultipleBoardState } from "@/widgets/MultipleBoard";

const divs = (s: unknown): DivisorRectanglesState | null =>
  s && typeof s === "object" && "found" in s && "n" in s ? (s as DivisorRectanglesState) : null;
const board = (s: unknown): MultipleBoardState | null =>
  s && typeof s === "object" && "multiplesA" in s ? (s as MultipleBoardState) : null;

const lesson: Lesson = {
  conceptId: "e6-divisors-multiples",

  hook: {
    title: "사탕 12개, 몇 명에게 나눌 수 있을까요?",
    comic: [
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "happy" }, { who: "harin", mood: "happy" }],
        prop: { item: "box", label: "사탕 12개" },
        lines: [
          { who: "doyun", text: "사탕 12개, 하나도 안\u00a0남게 똑같이 나눠 먹자!" },
          { who: "harin", text: "2명이면 6개씩, 3명이면 4개씩이네." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "minseo", mood: "thinking", pose: "think" }],
        lines: [
          { who: "junho", text: "12는 짝수니까 짝수\u00a0명이면 다 돼. 8명도!" },
          { who: "minseo", text: "8명이면 몇\u00a0개씩 받는데?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "pago", pose: "peek", mood: "thinking" }],
        lines: [{ who: "pago", text: "남김없이 나눌 수 있는 사람\u00a0수는 모두 몇 가지일까요?" }],
      },
    ],
    md: "아래는 준호 말대로 8명에게 나눈 모습이에요. 한 줄이 한 명이 받은 **주황 사탕**, 오른쪽 **빨간 사탕**은 남은 사탕이에요. 사람 수를 바꿔 보며 먼저 짐작해 보세요.",
    widget: { widget: "DivisorRectangles", params: { n: 12, people: 8, lock: ["n"] } },
  },

  steps: [
    {
      id: "divisor",
      title: "남김없이 나누는 수: 약수",
      blocks: [
        {
          type: "text",
          md: "사람 수를 1명부터 하나씩 늘려 보세요. 남는 사탕이 없을 때마다 그 수가 아래 '찾은 약수'에 모여요.",
        },
        {
          type: "widget",
          widget: "DivisorRectangles",
          params: { n: 12, people: 1, lock: ["n"] },
          caption: "몇 명일 때 사탕이 남지 않나요? 남을 때와 무엇이 다른가요?",
        },
        {
          type: "text",
          md: "$12 \\div 3 = 4$처럼 나머지가 0이면 **나누어떨어진다**고 해요. 어떤 수를 나누어떨어지게 하는 수를 그 수의 **약수**라고 해요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "12의 약수가 **아닌** 것은 무엇일까요?",
            choices: ["3", "4", "5", "6"],
            answer: 2,
            hints: ["12를 각 수로 나누어 보세요. 나머지가 생기는 수가 있나요?", "$12 \\div 5$의 나머지는 얼마인가요?"],
            explain: "$12 \\div 5 = 2 \\cdots 2$로 2가 남아요. 그래서 5는 12의 약수가 아니에요. 3, 4, 6으로는 나누어떨어져요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "약수",
          md: "어떤 수를 **나누어떨어지게 하는 수**가 그 수의 약수예요. 12의 약수는 1, 2, 3, 4, 6, 12예요.\n**1**과 **자기 자신**은 언제나 약수예요.",
        },
      ],
    },
    {
      id: "divisor-pairs",
      title: "약수는 짝을 지어 나와요",
      blocks: [
        {
          type: "widget",
          widget: "DivisorRectangles",
          params: { n: 24, people: 1 },
          caption: "24의 약수를 모두 찾아보세요. 남김없이 나누어질 때 '찾은 약수'에 수가 몇 개씩 늘어나나요?",
        },
        {
          type: "anim",
          anim: "E6DivisorPairs",
          caption: "직사각형을 돌리면 무엇이 보이나요? 짝이 어디에서 만나는지도 보세요.",
        },
        {
          type: "text",
          md: "사탕 24개를 3명에게 나누면 **3줄 × 8개**로 놓여요. 8명이면 **8줄 × 3개**예요. 같은 직사각형을 눕힌 것뿐이라, 3을 찾으면 짝인 8도 함께 찾아져요. 초록 글 '3 × 8 = 24 → 3과 8은 24의 약수'가 바로 그 뜻이에요.",
        },
        { type: "math", tex: "\\begin{aligned} 24 &= 1 \\times 24 = 2 \\times 12 \\\\ &= 3 \\times 8 = 4 \\times 6 \\end{aligned}" },
        {
          type: "check",
          key: "divisor-pairs.3",
          question: {
            kind: "numeric",
            prompt: "18의 약수는 모두 몇 개일까요?",
            answer: 6,
            unit: "개",
            hints: ["곱해서 18이 되는 두 수의 짝을 찾아보세요.", "$1 \\times 18$, $2 \\times 9$, … 다음 짝은 무엇인가요?"],
            explain: "$18 = 1 \\times 18 = 2 \\times 9 = 3 \\times 6$이에요. 18의 약수는 1, 2, 3, 6, 9, 18로 **6개**예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "곱해서 그 수가 되는 **두 수의 짝**을 1부터 찾으면 약수를 빠짐없이 찾을 수 있어요. 짝이 서로 만나면 다 찾은 거예요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "약수를 찾다가 **자기 자신**을 빠뜨리기 쉬워요. 1명에게 모두 주는 것처럼, 18명에게 1개씩 주는 것도 남김없이 나눈 거예요.",
        },
      ],
    },
    {
      id: "multiple",
      title: "몇 배 한 수: 배수",
      blocks: [
        {
          type: "widget",
          widget: "MultipleBoard",
          params: { a: 3 },
          caption: "3, 6, 9, …처럼 3칸마다 주황 점 칸이 생겨요. 건너뛰는 수를 바꿔 보세요. 어떤 모양으로 늘어서나요? 끝이 있을까요?",
        },
        {
          type: "text",
          md: "주황 칸 3, 6, 9, 12, …는 3을 1배, 2배, 3배, 4배, … 한 수예요. 이런 수를 **3의 배수**라고 해요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "4의 배수가 **아닌** 것은 무엇일까요?",
            choices: ["12", "20", "30", "36"],
            answer: 2,
            hints: ["4를 몇 배 하면 그 수가 되는지 찾아보세요.", "30을 4로 나누면 나누어떨어지나요?"],
            explain: "$30 \\div 4 = 7 \\cdots 2$라서 30은 4의 배수가 아니에요. $12 = 4 \\times 3$, $20 = 4 \\times 5$, $36 = 4 \\times 9$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "약수와 배수는 한 식의 두 얼굴",
          md: "$12 = 3 \\times 4$에서 **3과 4는 12의 약수**이고, **12는 3과 4의 배수**예요.\n약수는 셀 수 있을 만큼이지만, 배수는 끝없이 많아요.",
        },
      ],
    },
    {
      id: "common-divisor",
      title: "두 수를 함께 나누기: 공약수",
      blocks: [
        {
          type: "text",
          md: "이번에는 **주황 사탕 12개**와 **보라 초콜릿 18개**를 같은 친구들에게 똑같이 나눠요. 둘 다 빨간 것(남은 것)이 없어야 해요.",
        },
        {
          type: "widget",
          widget: "DivisorRectangles",
          params: { n: 12, m: 18, people: 1, lock: ["n", "m"] },
          caption: "사탕과 초콜릿이 둘 다 남지 않는 사람 수를 모두 찾아보세요.",
        },
        {
          type: "text",
          md: "두 수의 공통인 약수를 **공약수**, 그중 가장 큰 수를 **최대공약수**라고 해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "12와 18의 최대공약수는 얼마일까요?",
            answer: 6,
            hints: ["12의 약수와 18의 약수를 각각 적어 보세요.", "두 목록에 모두 있는 수 중 가장 큰 수는?"],
            explain: "12의 약수는 1, 2, 3, 4, 6, 12, 18의 약수는 1, 2, 3, 6, 9, 18이에요. 공약수는 1, 2, 3, 6이고 가장 큰 **6**이 최대공약수예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "12와 18의 공약수 1, 2, 3, 6은 바로 **최대공약수 6의 약수**예요. 두 수의 공약수는 최대공약수의 약수와 같아요.",
        },
        {
          type: "reveal",
          label: "최대공약수를 빨리 구하는 방법",
          blocks: [
            {
              type: "text",
              md: `두 수를 **공약수로 계속 나누어** 봐요.

- 12와 18을 둘 다 2로 나누면 6과 9
- 6과 9를 둘 다 3으로 나누면 2와 3
- 2와 3은 1 말고는 함께 나눌 수가 없어요

나눈 수를 곱한 $2 \\times 3 = 6$이 최대공약수예요.`,
            },
          ],
        },
      ],
    },
    {
      id: "common-multiple",
      title: "함께 만나는 수: 공배수",
      blocks: [
        {
          type: "callout",
          tone: "story",
          md: "4분마다 오는 버스와 6분마다 오는 버스가 지금 함께 떠났어요. 두 버스는 몇 분 뒤에 다시 함께 떠날까요?",
        },
        {
          type: "widget",
          widget: "MultipleBoard",
          params: { a: 4, b: 6 },
          caption: "두 수의 배수가 겹치는 칸은 어디인가요? 겹치는 칸끼리는 어떤 관계일까요?",
        },
        {
          type: "text",
          md: "주황 점은 4의 배수, 파란 테두리는 6의 배수예요. 둘 다인 **초록 칸**이 두 버스가 함께 떠나는 때예요. 두 수의 공통인 배수를 **공배수**, 그중 가장 작은 수를 **최소공배수**라고 해요. 4와 6의 공배수는 12, 24, 36, …이고 최소공배수는 12예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "6과 8의 최소공배수는 얼마일까요?",
            answer: 24,
            hints: ["8의 배수를 차례로 적고, 그중 6의 배수가 처음 나오는 곳을 찾아보세요.", "8, 16, 24, … 중 6으로 나누어떨어지는 수는?"],
            explain: "8의 배수 8, 16, 24 가운데 6의 배수가 처음 나오는 것은 **24**예요. 6과 8의 공배수는 24, 48, 72, …예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "공배수는 **최소공배수의 배수**예요. 4와 6의 공배수 12, 24, 36, …은 모두 12의 배수예요. 그래서 최소공배수 하나만 알면 모든 공배수를 알 수 있어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-one-divisor",
      question: "왜 1은 모든 수의 약수예요?",
      answer: [
        {
          type: "text",
          md: "1로 나누는 것은 **한 사람에게 모두 주는 것**과 같아요. 몇 개가 있든 한 사람이 다 가지면 남는 것이 없죠. 그래서 어떤 수든 1로 나누어떨어지고, 1은 모든 수의 약수예요.",
        },
      ],
      children: [
        {
          id: "why-zero-divisor",
          question: "그럼 0도 약수가 될 수 있어요?",
          answer: [
            {
              type: "text",
              md: "아니에요. 0명에게는 아무것도 나누어 줄 수 없어요. 수학에서도 **0으로 나누는 것은 하지 않기로** 해요. 그래서 0은 어떤 수의 약수도 아니에요.",
            },
          ],
          children: [
            {
              id: "why-zero-multiple",
              question: "0은 배수예요?",
              answer: [
                {
                  type: "text",
                  md: "초등학교에서는 배수를 1배, 2배, 3배, …로만 생각해요. 그래서 0은 배수에 넣지 않아요. 수 판이 1부터 시작하는 것도 그 때문이에요.",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "why-pairs",
      question: "왜 약수는 짝을 지어 나와요?",
      answer: [
        {
          type: "text",
          md: "24개를 4명에게 나누면 6개씩이에요. 이것을 $4 \\times 6 = 24$라고 쓸 수 있어요. 이 식은 거꾸로 **6명에게 4개씩**으로도 읽혀요. 그래서 4가 약수면 6도 약수예요.",
        },
      ],
      children: [
        {
          id: "why-no-pair",
          question: "짝이 없는 약수도 있어요?",
          answer: [
            {
              type: "text",
              md: "있어요. 36에서 $6 \\times 6 = 36$이라 6은 **자기 자신과 짝**이에요. 그래서 36의 약수는 1, 2, 3, 4, 6, 9, 12, 18, 36으로 9개, 홀수 개예요. 같은 수를 두 번 곱한 수(1, 4, 9, 16, 25, 36, …)만 약수가 홀수 개예요.",
            },
          ],
        },
        {
          id: "why-two-divisors",
          question: "약수가 딱 2개뿐인 수도 있어요?",
          answer: [
            {
              type: "text",
              md: "있어요. 2, 3, 5, 7, 11, 13처럼 **1과 자기 자신**만 약수인 수예요. 사탕이 7개면 1명이나 7명에게만 남김없이 나눌 수 있어요. 이런 수는 중학교 1학년에서 '소수'라는 이름으로 다시 만나요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-no-greatest-multiple",
      question: "최소공배수는 있는데, 왜 최대공배수는 없어요?",
      answer: [
        {
          type: "text",
          md: "공배수는 끝없이 커지기 때문이에요. 4와 6의 공배수 12, 24, 36, …에서 아무리 큰 공배수를 찾아도, 거기에 12를 더하면 더 큰 공배수가 나와요. 그래서 '가장 큰 것'을 정할 수 없어요.",
        },
      ],
      children: [
        {
          id: "why-no-least-divisor",
          question: "그럼 최소공약수는요?",
          answer: [
            {
              type: "text",
              md: "어떤 두 수든 1은 늘 공약수예요. 그래서 가장 작은 공약수는 언제나 1이라 따로 이름을 붙여 구할 필요가 없어요. 궁금한 것은 늘 **가장 큰** 공약수와 **가장 작은** 공배수예요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-use-gcd-lcm",
      question: "최대공약수와 최소공배수는 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "생활에서는 '최대한 많은 사람에게 남김없이 나누기'에 최대공약수를, '다시 함께 만나는 때'에 최소공배수를 써요. 수학에서는 바로 다음에 배우는 **약분**(최대공약수)과 **통분**(최소공배수)에 써요.",
        },
      ],
      children: [
        {
          id: "why-tiles",
          question: "직사각형을 정사각형으로 채울 때도 써요?",
          answer: [
            {
              type: "text",
              md: "네. 가로 12 cm, 세로 18 cm인 종이를 남김없이 똑같은 정사각형으로 자르려면, 한 변이 12와 18의 공약수여야 해요. 가장 큰 정사각형은 한 변이 최대공약수인 **6 cm**예요. 반대로 가로 4 cm, 세로 6 cm 카드를 겹치지 않게 늘어놓아 가장 작은 정사각형을 만들면 한 변이 최소공배수인 **12 cm**예요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "count-24",
      title: "24의 약수 세기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "24의 약수는 모두 몇 개일까요?",
        answer: 8,
        unit: "개",
        hints: ["곱해서 24가 되는 두 수의 짝을 찾아보세요."],
        explain: "$24 = 1 \\times 24 = 2 \\times 12 = 3 \\times 8 = 4 \\times 6$이에요. 약수는 1, 2, 3, 4, 6, 8, 12, 24로 **8개**예요.",
      },
    },
    {
      id: "near-50",
      title: "50에 가장 가까운 배수",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "7의 배수 가운데 50에 가장 가까운 수는 무엇일까요?",
        answer: 49,
        hints: ["7을 몇 배 하면 50 가까이 가나요?", "$7 \\times 7$과 $7 \\times 8$을 계산해 보세요."],
        explain: "$7 \\times 7 = 49$, $7 \\times 8 = 56$이에요. 50과의 차이는 1과 6이니 **49**가 가장 가까워요.",
      },
    },
    {
      id: "all-36",
      title: "36의 약수 모두 찾기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "사탕 36개를 남김없이 나눌 수 있는 사람 수를 **모두** 찾아보세요.",
        widget: "DivisorRectangles",
        params: { n: 36, people: 1, lock: ["n"] },
        goal: (s) => {
          const d = divs(s);
          return !!d && d.n === 36 && d.allFound;
        },
        hints: ["하나를 찾으면 짝도 함께 찾아져요. 사람 수를 1부터 늘려 보세요.", "$6 \\times 6 = 36$이에요. 6명보다 더 늘려 볼 필요가 있을까요?"],
        explain: "$36 = 1 \\times 36 = 2 \\times 18 = 3 \\times 12 = 4 \\times 9 = 6 \\times 6$이라 약수는 1, 2, 3, 4, 6, 9, 12, 18, 36이에요. 6까지만 찾아도 짝 덕분에 모두 나와요.",
      },
    },
    {
      id: "pencils",
      title: "연필과 지우개",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "연필 24자루와 지우개 32개를 남김없이 똑같이 나누어 주려고 해요. 최대 몇 명에게 나누어 줄 수 있을까요?",
        answer: 8,
        unit: "명",
        hints: ["두 수를 모두 나누어떨어지게 하는 수, 곧 공약수를 찾아요.", "24와 32의 공약수 가운데 가장 큰 수는?"],
        explain: "24와 32의 공약수는 1, 2, 4, 8이고 최대공약수는 **8**이에요. 8명에게 연필 3자루, 지우개 4개씩 줄 수 있어요.",
      },
    },
    {
      id: "bus-24",
      title: "24분 뒤에 다시 만나는 버스",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "6분마다 오는 버스와, 몇 분마다 오는 다른 버스가 지금 함께 떠났어요. 두 버스가 **24분 뒤에 처음으로** 다시 함께 떠나도록 둘째 버스의 간격을 정해 보세요.",
        widget: "MultipleBoard",
        params: { a: 6, b: 4, max: 60, maxStep: 12, lock: ["a"] },
        goal: (s) => {
          const m = board(s);
          return !!m && m.a === 6 && m.b !== null && m.lcm === 24;
        },
        hints: ["두 수의 공배수 가운데 가장 작은 수가 24여야 해요.", "24는 6의 배수예요. 6과의 최소공배수가 12가 아니라 24가 되려면 어떤 수여야 할까요?"],
        explain: "둘째 버스가 **8분**마다 오면 6과 8의 최소공배수가 24라서 24분 뒤에 처음 만나요. 4분이나 12분이면 12분 뒤에 먼저 만나 버려요.",
      },
    },
    {
      id: "odd-divisors",
      title: "약수가 홀수 개인 수",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "1부터 100까지의 수 가운데 **약수의 개수가 홀수**인 수는 모두 몇 개일까요?",
        answer: 10,
        unit: "개",
        hints: ["약수는 보통 짝을 지어 나와요. 짝이 없는 약수는 언제 생기나요?", "$6 \\times 6 = 36$처럼 같은 수를 두 번 곱한 수를 떠올려 보세요."],
        explain: "약수는 짝을 지어 나오는데, 같은 수를 두 번 곱한 수만 짝이 없는 약수가 하나 있어 개수가 홀수예요. 1, 4, 9, 16, 25, 36, 49, 64, 81, 100으로 **10개**예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised" }],
      lines: [
        { who: "minseo", text: "1과 12, 2와 6, 3과 4. 짝으로 찾으니 **6가지**야." },
        { who: "junho", text: "8명이면 4개가 남네. 짝수라고 다 되진 않구나!" },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [{ who: "pago", text: "나누어떨어지게 하는 수가 약수예요. 짝을 지어 찾으면 빠짐없어요." }],
    },
  ],
  summary: {
    picture: { anim: "E6DivisorPairs" },
    tex: "3 \\times 8 = 24",
    line: "3과 8은 24의 약수, 24는 3과 8의 배수예요. 약수는 짝을 지어 나와요.",
  },
};

export default lesson;
