/**
 * (소수)÷(자연수) — 초6 소수의 나눗셈.
 * 핵심: 소수는 0.1, 0.01이 몇 개인지로 보면 자연수의 나눗셈이 된다. 남으면 한 자리 아래 단위로 쪼개서 계속 나눈다.
 * 레슨 내내 한 그림(DecimalShareBoard)을 쓴다: 주황 큰 정사각형 = 1, 파란 막대 = 0.1, 초록 작은 칸 = 0.01을
 * 사람 수만큼 똑같이 "나눠 주고", 모자라면 한 자리 아래로 "쪼갠다".
 */
import type { Lesson } from "@/content/types";
import type { DecimalShareBoardState } from "@/widgets/DecimalShareBoard";

const board = (s: unknown): DecimalShareBoardState | null =>
  s && typeof s === "object" && "divisor" in s && "done" in s ? (s as DecimalShareBoardState) : null;

const lesson: Lesson = {
  conceptId: "e6-decimal-div-natural",

  hook: {
    title: "리본 2.4 m를 세 사람이",
    comic: [
      {
        scene: "classroom",
        narration: "만들기 시간",
        actors: [{ who: "minseo", mood: "happy" }, { who: "harin", mood: "happy" }],
        prop: { item: "ruler", label: "리본 2.4 m" },
        lines: [{ who: "minseo", text: "모둠 리본 2.4 m, 셋이 똑같이 나눠 갖자!" }],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "happy", pose: "cheer" }, { who: "junho", mood: "surprised" }],
        lines: [
          { who: "harin", text: "$24 \\div 3 = 8$이니까 한\u00a0사람에 8 m씩!" },
          { who: "junho", text: "전체가 2.4 m인데 8 m를 어떻게 가져?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "pago", pose: "peek", mood: "thinking" }],
        lines: [
          { who: "harin", text: "어? 그럼 내 8은 무엇이 8개였던 거지?" },
          { who: "pago", text: "한 사람은 리본을 몇 m 받게 될까요?" },
        ],
      },
    ],
    md: "아래 판에서 **주황 큰 정사각형**이 1 m, **파란 막대**가 0.1 m예요. '똑같이 나눠 주기'와 '남은 것 쪼개기'를 눌러 보세요.",
    widget: { widget: "DecimalShareBoard", params: { dividend: 2.4, divisor: 3, unit: "m", lock: ["dividend", "divisor"] } },
  },

  steps: [
    {
      id: "natural-division-inside",
      title: "소수 속에 숨은 자연수의 나눗셈",
      blocks: [
        {
          type: "text",
          md: "6.9를 3명에게 똑같이 나눠 볼게요. 주황 1은 주황끼리, 파란 0.1은 파랑끼리 나눠 주면 돼요.",
        },
        {
          type: "widget",
          widget: "DecimalShareBoard",
          params: { dividend: 6.9, divisor: 3, lock: ["dividend", "divisor"] },
          caption: "끝까지 나눠 주면 한 사람이 1을 몇 개, 0.1을 몇 개 받나요?",
        },
        {
          type: "text",
          md: `한 사람이 주황 1을 2개, 파란 0.1을 3개 받아서 **2.3**이에요.
주황 1 하나는 파란 막대 10개와 같으니, 6.9는 **파란 막대가 69개**인 수예요. 그러니 $69 \\div 3 = 23$으로 계산하고, 파란 막대 23개인 2.3으로 바꾸어도 같아요.`,
        },
        { type: "math", tex: "69 \\div 3 = 23 \\quad\\Longrightarrow\\quad 6.9 \\div 3 = 2.3" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$84 \\div 4 = 21$이에요. 이것을 이용해 $8.4 \\div 4$의 몫을 구해 보세요.",
            answer: 2.1,
            hints: ["8.4는 0.1이 몇 개인 수인가요?", "0.1이 84개를 4로 나누면 0.1이 21개예요."],
            explain: "8.4는 0.1이 84개예요. $84 \\div 4 = 21$이니 몫은 0.1이 21개인 **2.1**이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "나누어지는 수가 $\\frac{1}{10}$배가 되면 몫도 $\\frac{1}{10}$배가 돼요. 그래서 $(\\text{소수}) \\div (\\text{자연수})$는 **자연수의 나눗셈을 한 뒤 소수점을 같은 자리에 찍으면** 돼요.",
        },
      ],
    },
    {
      id: "break-down",
      title: "모자라면 쪼개요",
      blocks: [
        {
          type: "text",
          md: "도입의 리본 문제예요. 주황 1이 2개뿐이라 3명에게 하나씩 줄 수 없어요. '남은 것 쪼개기'를 눌러 보세요.",
        },
        {
          type: "widget",
          widget: "DecimalShareBoard",
          params: { dividend: 2.4, divisor: 3, unit: "m", lock: ["dividend", "divisor"] },
          caption: "쪼갠 뒤에는 0.1이 모두 몇 개가 되나요?",
        },
        {
          type: "anim",
          anim: "E6RibbonTenths",
          caption: "리본을 0.1 m 조각으로 잘라 나누어 주어요. 한 사람이 받은 8은 무엇이 8개일까요?",
        },
        {
          type: "check",
          key: "break-down.see",
          question: {
            kind: "numeric",
            prompt: "이번에는 리본 1.6 m를 4명이 똑같이 나눠요. 0.1 m 조각으로 자른다면, 한 사람은 몇 m를 받을까요?",
            answer: 0.4,
            unit: "m",
            hints: ["1.6 m는 0.1 m 조각이 몇 개일까요?", "16조각을 4명이 나눈 다음, 그 조각 하나가 몇 m인지 떠올려 보세요."],
            explain: "1.6 m는 0.1 m 조각 16개예요. $16 \\div 4 = 4$이니 0.1 m가 4개, 곧 **0.4 m**예요.",
          },
        },
        {
          type: "text",
          md: `다시 도입의 리본 2.4 m를 3명이 나누는 판이에요. 주황 1 하나를 쪼개면 파란 0.1 막대 10개가 돼요. 2개를 쪼개면 20개, 원래 있던 4개와 합해 **파란 막대 24개**예요. 3명에게 8개씩 주면 한 사람은 **0.8 m**예요.
주황 1은 하나도 못 받았으니 일의 자리에 0을 쓰고 $0.8$이라고 써요.`,
        },
        {
          type: "check",
          key: "break-down.3",
          question: {
            kind: "numeric",
            prompt: "$1.35 \\div 5$의 몫을 구해 보세요.",
            answer: 0.27,
            hints: ["1.35는 0.01이 몇 개인 수인가요?", "$135 \\div 5$를 먼저 계산해 보세요."],
            explain: "1.35는 0.01이 135개예요. $135 \\div 5 = 27$이니 몫은 0.01이 27개인 **0.27**이에요. 1보다 작으니 일의 자리에 0을 써요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$2.4 \\div 3$을 $24 \\div 3 = 8$까지만 하고 답을 8이라고 쓰면 안 돼요. 2.4 m를 셋이 나눴는데 한 사람이 8 m를 가질 수는 없죠. **0.1이 8개**라는 뜻이니 $0.8$이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "나눠 줄 수 없을 만큼 남으면 **한 자리 아래 단위 10개로 쪼개서** 계속 나눠요. 주황 1은 파란 0.1 열 개, 파란 0.1은 초록 0.01 열 개예요.",
        },
      ],
    },
    {
      id: "as-fraction",
      title: "분수로 바꾸어 나누기",
      blocks: [
        {
          type: "text",
          md: "$3.6 \\div 4$를 판에서 나눠 보세요. 주황 1이 3개뿐이라 4명에게 줄 수 없으니 먼저 쪼개야 해요.",
        },
        {
          type: "widget",
          widget: "DecimalShareBoard",
          params: { dividend: 3.6, divisor: 4, lock: ["dividend", "divisor"] },
          caption: "쪼갠 뒤 파란 0.1 막대는 모두 몇 개인가요? 그 개수가 아래 분수의 분자예요.",
        },
        { type: "math", tex: "\\frac{36}{10} \\div 4 = \\frac{36 \\div 4}{10} = \\frac{9}{10} = 0.9" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$4.8 \\div 6$을 분수로 바르게 계산한 것은 어느 것일까요?",
            choices: [
              "$\\frac{48}{10} \\div 6 = \\frac{48 \\div 6}{10} = \\frac{8}{10}$",
              "$\\frac{48}{10} \\div 6 = \\frac{48}{10 \\div 6}$",
              "$\\frac{48}{10} \\div 6 = \\frac{48 \\times 6}{10}$",
              "$\\frac{48}{100} \\div 6 = \\frac{8}{100}$",
            ],
            answer: 0,
            hints: ["4.8을 분모가 10인 분수로 먼저 바꿔요.", "분자가 나누는 수로 나누어떨어지면 분자를 나누면 돼요."],
            explain: "$4.8 = \\frac{48}{10}$이고, 분자 48이 6으로 나누어떨어지니 $\\frac{48 \\div 6}{10} = \\frac{8}{10} = 0.8$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "파란 0.1 막대가 몇 개인지 세는 것과 분모가 10인 분수로 바꾸는 것은 **같은 생각**이에요. $\\frac{36}{10}$의 분자 36이 바로 파란 막대의 개수예요. 그래서 소수를 분수로 바꾸면 이미 배운 $(\\text{분수}) \\div (\\text{자연수})$로도 계산할 수 있어요.",
        },
      ],
    },
    {
      id: "bring-down-zero",
      title: "끝까지 나누기: 0을 내려 써요",
      blocks: [
        {
          type: "text",
          md: "$1.4 \\div 4$를 해 볼게요. 0.1끼리 나눠 주고도 남으면 어떻게 할까요?",
        },
        {
          type: "widget",
          widget: "DecimalShareBoard",
          params: { dividend: 1.4, divisor: 4, lock: ["dividend", "divisor"] },
          caption: "0.1이 남으면 무엇으로 쪼개야 할까요?",
        },
        {
          type: "text",
          md: `파란 0.1 막대 14개를 4명에게 3개씩 주면 2개가 남아요. 이 2개를 **초록 0.01 칸 20개**로 쪼개서 5개씩 나눠 주면 끝나요. 몫은 $0.35$예요.
세로셈에서는 $1.4$를 $1.40$으로 보고 **0을 내려 써서** 계속 나눠요. 소수는 끝자리 뒤에 0을 붙여도 크기가 같거든요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "자연수끼리의 나눗셈도 끝까지 할 수 있어요. 물 3 L를 4병에 똑같이 나누어 담으면 한 병에 몇 L일까요?",
            answer: 0.75,
            unit: "L",
            hints: ["3을 3.00으로 생각해 보세요.", "3은 0.01이 300개예요. $300 \\div 4$를 계산해 보세요."],
            explain: "3은 0.01이 300개이고 $300 \\div 4 = 75$이니 한 병에 **0.75 L**예요. 분수로 $3 \\div 4 = \\frac{3}{4}$을 소수로 바꾼 것과 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "나머지가 생기면 0을 내려 써서 한 자리 아래까지 계속 나눠요. $(\\text{자연수}) \\div (\\text{자연수})$의 몫도 이렇게 소수로 나타낼 수 있어요.",
        },
      ],
    },
    {
      id: "zero-in-quotient",
      title: "몫 가운데의 0과 어림",
      blocks: [
        {
          type: "text",
          md: "$6.24 \\div 6$을 나눠 보세요. 소수 첫째 자리에서 무슨 일이 생기는지 잘 보세요.",
        },
        {
          type: "widget",
          widget: "DecimalShareBoard",
          params: { dividend: 6.24, divisor: 6, step: 0.01, lock: ["dividend", "divisor"] },
          caption: "0.1이 2개뿐일 때 한 사람은 0.1을 몇 개 받나요?",
        },
        {
          type: "text",
          md: "주황 1은 1개씩, 파란 0.1은 하나도 못 받고, 초록 0.01은 4개씩 받아요. 그래서 몫은 **1.04**예요. 파란 막대(소수 첫째 자리)를 받은 것이 없다는 표시로 **0**을 꼭 써야 해요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "몫을 $1.4$라고 쓰면 0.1을 4개 받았다는 뜻이 되어 버려요. 계산이 끝나면 **어림**으로 확인해 보세요. $6.24 \\div 6$은 $6 \\div 6 = 1$보다 조금 크니 $1.04$가 알맞아요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$8.12 \\div 4$의 몫을 구해 보세요.",
            answer: 2.03,
            hints: ["1, 0.1, 0.01을 차례로 4명에게 나눠 준다고 생각해요.", "0.1은 1개뿐이라 한 사람도 받지 못해요. 그 자리 몫은 0이에요."],
            explain: "1은 8개를 2개씩, 0.1은 1개라 받지 못해서 0, 남은 0.1 1개와 0.01 2개를 합한 0.01 12개를 3개씩 받아요. 몫은 **2.03**이에요. 어림해도 $8 \\div 4 = 2$ 근처라 알맞아요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-where-used",
      question: "소수를 똑같이 나누는 건 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "길이·무게·들이처럼 **잴 수 있는 양**을 나눌 때마다 써요. 리본 2.4 m를 셋이 나누기, 우유 1.8 L를 6컵에 나누어 붓기, 2.5 kg짜리 반죽을 5덩이로 나누기가 모두 $(\\text{소수}) \\div (\\text{자연수})$예요.",
        },
      ],
      children: [
        {
          id: "why-average-link",
          question: "평균을 구할 때도 나오나요?",
          answer: [
            {
              type: "text",
              md: "네. 멀리뛰기를 세 번 해서 1.2 m, 1.5 m, 1.2 m를 뛰었다면 모두 더한 3.9 m를 세 번으로 **똑같이 나누면** 평균이에요. $3.9 \\div 3 = 1.3$이니 평균은 1.3 m예요. 평균은 '똑같이 고르게 나누기'거든요.",
            },
          ],
          leadsTo: "e6-average",
        },
      ],
    },
    {
      id: "why-count-tenths",
      question: "왜 소수점을 떼고 자연수처럼 나눠도 돼요?",
      answer: [
        {
          type: "text",
          md: "소수점을 정말로 떼어 버리는 게 아니에요. 2.4를 **'0.1이 24개'**로 바꿔 읽는 거예요. 사과 24개를 3명이 나누면 8개씩이듯, 0.1 24개를 3명이 나누면 0.1이 8개씩이에요.",
        },
      ],
      children: [
        {
          id: "why-point-place",
          question: "그럼 몫의 소수점은 어디에 찍어요?",
          answer: [
            {
              type: "text",
              md: "세었던 단위로 되돌리면 돼요. 0.1의 개수로 셌으면 몫도 0.1의 개수, 0.01의 개수로 셌으면 몫도 0.01의 개수예요. 세로셈에서는 **나누어지는 수의 소수점 바로 위에** 몫의 소수점을 찍어요.",
            },
          ],
          children: [
            {
              id: "why-tenth-means",
              question: "0.1이 24개면 왜 2.4예요?",
              answer: [
                {
                  type: "text",
                  md: "0.1이 10개 모이면 1이에요. 0.1이 24개면 10개 묶음 2개(= 2)와 낱개 4개(= 0.4)라서 2.4예요. 분수로 쓰면 $\\frac{24}{10}$이에요. 그래서 $2.4 \\div 3$은 $\\frac{24}{10} \\div 3$, 곧 이미 배운 $(\\text{분수}) \\div (\\text{자연수})$와 같은 계산이에요.",
                },
              ],
              leadsTo: "e6-fraction-div-natural",
            },
          ],
        },
      ],
    },
    {
      id: "why-break-allowed",
      question: "남은 1을 0.1 열 개로 쪼개도 정말 괜찮아요?",
      answer: [
        {
          type: "text",
          md: "네. 1과 0.1 열 개는 **크기가 똑같아요.** 1 m 리본을 10 cm씩 10도막으로 잘라도 전체 길이는 그대로 1 m죠. 모양만 바꿨을 뿐 양은 늘지도 줄지도 않았어요.",
        },
      ],
      children: [
        {
          id: "why-remainder-before",
          question: "자연수 나눗셈에서는 나머지로 남겨 뒀잖아요?",
          answer: [
            {
              type: "text",
              md: "사탕이나 사람처럼 **쪼갤 수 없는 것**을 나눌 때는 나머지를 남겨요. 사탕 7개를 3명이 나누면 2개씩, 1개가 남죠. 리본 길이나 물의 양처럼 **잘게 나눌 수 있는 양**은 쪼개서 끝까지 나눌 수 있어요.",
            },
          ],
          children: [
            {
              id: "why-never-ends",
              question: "끝까지 쪼개도 끝나지 않으면요?",
              answer: [
                {
                  type: "text",
                  md: "$1 \\div 3$처럼 0.1, 0.01, 0.001로 쪼개도 늘 1이 남는 나눗셈도 있어요. 그럴 때는 필요한 자리까지만 구하고 **반올림**해서 나타내요. 이 단원의 '나누어떨어지지 않는 나눗셈'에서 자세히 다뤄요.",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "why-fraction-same",
      question: "분수로 바꿔 계산해도 왜 답이 같아요?",
      answer: [
        {
          type: "text",
          md: "2.4와 $\\frac{24}{10}$는 **같은 수를 다르게 쓴 것**이에요. 같은 수를 3으로 나누니 답도 같아요. 분수로 하면 분자 24를 3으로 나누고 분모 10은 그대로 두는데, 이게 '0.1이 24개를 3으로 나누기'와 똑같은 계산이에요.",
        },
      ],
      children: [
        {
          id: "why-numerator-not-divisible",
          question: "분자가 나누어떨어지지 않으면요?",
          answer: [
            {
              type: "text",
              md: "$1.4 \\div 4 = \\frac{14}{10} \\div 4$에서 14는 4로 나누어떨어지지 않아요. 이럴 때는 크기가 같은 분수 $\\frac{140}{100}$으로 바꾸면 $\\frac{140 \\div 4}{100} = \\frac{35}{100} = 0.35$예요. 0을 내려 쓰는 것과 같은 일이에요.",
            },
          ],
          leadsTo: "e6-fraction-div-natural",
        },
      ],
    },
    {
      id: "why-zero-needed",
      question: "1.04의 0은 왜 꼭 써야 해요?",
      answer: [
        {
          type: "text",
          md: "숫자는 **놓인 자리**에 따라 크기가 달라져요. 1.04의 4는 소수 둘째 자리라서 0.04예요. 0을 빼고 1.4라고 쓰면 4가 소수 첫째 자리로 올라가 0.4가 되어 버려요. 0은 '이 자리는 비어 있어요'라고 자리를 지켜 주는 숫자예요.",
        },
      ],
      children: [
        {
          id: "why-trailing-zero",
          question: "그럼 1.40의 끝에 있는 0은 지워도 돼요?",
          answer: [
            {
              type: "text",
              md: "네, 소수의 **맨 끝**에 있는 0은 지워도 크기가 같아요. 1.40은 1.4와 같아요. 끝의 0을 지워도 다른 숫자의 자리가 바뀌지 않거든요. 반대로 1.04의 가운데 0을 지우면 4의 자리가 바뀌어요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "milk-share",
      title: "우유 나누기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "우유 4.8 L를 4명이 똑같이 나누어 마시려고 해요. 한 사람이 몇 L씩 마실 수 있을까요?",
        answer: 1.2,
        unit: "L",
        hints: ["$48 \\div 4$를 먼저 계산해 보세요.", "4.8은 0.1이 48개예요."],
        explain: "$48 \\div 4 = 12$이니 $4.8 \\div 4$는 0.1이 12개인 **1.2 L**예요.",
      },
    },
    {
      id: "estimate",
      title: "어림으로 소수점 찾기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$18.6 \\div 6$의 몫은 다음 중 어느 수일까요? 계산하지 말고 어림해서 골라 보세요.",
        choices: ["0.31", "3.1", "31", "310"],
        answer: 1,
        hints: ["18.6을 가까운 자연수 18로 바꿔 생각해 보세요.", "$18 \\div 6 = 3$이에요. 3에 가장 가까운 것은?"],
        explain: "$18.6$은 18보다 조금 크니 몫은 $18 \\div 6 = 3$보다 조금 커요. 그래서 **3.1**이에요. 실제로 $186 \\div 6 = 31$이고 0.1이 31개라 3.1이에요.",
      },
    },
    {
      id: "ribbon-people",
      title: "몇 명에게 나눌까?",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "리본 **4.2 m**를 똑같이 나누어 한 사람이 **0.6 m**씩 갖게 하려고 해요. 사람 수를 정한 다음, 판에서 끝까지 나눠 확인해 보세요.",
        widget: "DecimalShareBoard",
        params: { dividend: 4.2, divisor: 2, unit: "m", lock: ["dividend"] },
        goal: (s) => {
          const b = board(s);
          return !!b && b.divisor === 7 && b.done && Math.abs(b.share - 0.6) < 1e-9;
        },
        hints: ["4.2는 0.1이 42개, 0.6은 0.1이 6개예요.", "0.1 42개를 6개씩 나누면 몇 묶음이 될까요?"],
        explain: "4.2는 0.1이 42개, 0.6은 0.1이 6개예요. $42 \\div 6 = 7$이니 **7명**에게 나누면 돼요. 확인: $4.2 \\div 7 = 0.6$.",
      },
    },
    {
      id: "flour-bags",
      title: "밀가루 봉지",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "밀가루 5 kg을 8봉지에 똑같이 나누어 담으려고 해요. 한 봉지에 몇 kg씩 담아야 할까요? 소수로 답해 보세요.",
        answer: 0.625,
        unit: "kg",
        hints: ["5를 5.000으로 생각하고 0을 내려 쓰며 나눠 보세요.", "$5000 \\div 8$을 계산한 뒤 0.001이 몇 개인지 생각해요."],
        explain: "5는 0.001이 5000개예요. $5000 \\div 8 = 625$이니 한 봉지에 **0.625 kg**이에요. 분수로는 $5 \\div 8 = \\frac{5}{8}$이에요.",
      },
    },
    {
      id: "wrong-operation",
      title: "잘못 계산한 수",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "어떤 수를 6으로 나누어야 할 것을 잘못하여 6을 곱했더니 25.2가 되었어요. 바르게 계산한 몫은 얼마일까요?",
        answer: 0.7,
        hints: ["먼저 어떤 수를 찾아요. 6을 곱해서 25.2가 되는 수는?", "어떤 수는 $25.2 \\div 6$이에요. 그다음 그 수를 다시 6으로 나눠요."],
        explain: "어떤 수는 $25.2 \\div 6 = 4.2$예요($252 \\div 6 = 42$). 바르게 계산하면 $4.2 \\div 6 = 0.7$이에요($42 \\div 6 = 7$, 0.1이 7개).",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "junho", mood: "happy" }],
      prop: { item: "paper", label: "$2.4 \\div 3 = 0.8$" },
      lines: [
        { who: "harin", text: "알았다! 8은 0.1 m가 8개, 그러니까 0.8 m야." },
        { who: "junho", text: "8 m일 리가 없었지." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [{ who: "minseo", text: "모자라면 한 자리 아래 단위로 쪼개서 계속 나누면 돼." }],
    },
  ],
  summary: {
    picture: { anim: "E6RibbonTenths" },
    tex: "24 \\div 3 = 8 \\;\\Longrightarrow\\; 2.4 \\div 3 = 0.8",
    line: "소수는 0.1이 몇 개인지로 나누고, 모자라면 한 자리 아래로 쪼개요.",
  },
};

export default lesson;
