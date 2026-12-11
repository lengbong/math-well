/**
 * (소수)÷(소수) — 초6 소수의 나눗셈.
 * 핵심: 나눗셈은 "몇 번 들어가는지"이고, 재는 단위를 바꾸어 두 수를 똑같이 10배·100배 해도 몫은 같다.
 * 레슨 내내 한 그림(DecimalMeasureBar)을 쓴다: 주황 띠 = 나누어지는 수, 파란 조각 = 나누는 수.
 * 파란 조각을 이어 붙여 주황 띠를 재고, 자의 눈금(재는 단위)만 바꿔 본다.
 */
import type { Lesson } from "@/content/types";
import type { DecimalMeasureBarState } from "@/widgets/DecimalMeasureBar";

const bar = (s: unknown): DecimalMeasureBarState | null =>
  s && typeof s === "object" && "a" in s && "b" in s && "factor" in s ? (s as DecimalMeasureBarState) : null;

const lesson: Lesson = {
  conceptId: "e6-decimal-division",

  hook: {
    title: "1.5 L를 0.3 L 컵에",
    comic: [
      {
        scene: "kitchen",
        narration: "생일 파티 준비",
        actors: [{ who: "doyun", mood: "happy" }, { who: "junho", mood: "neutral" }],
        prop: { item: "bottle", label: "주스 1.5 L" },
        lines: [{ who: "doyun", text: "주스 1.5 L를 0.3 L\u00a0컵에 가득가득 따르자!" }],
      },
      {
        scene: "kitchen",
        actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "minseo", mood: "surprised" }],
        lines: [
          { who: "junho", text: "$15 \\div 3 = 5$에 소수점 하나 찍으면 0.5컵이야!" },
          { who: "minseo", text: "주스가 1.5 L나 있는데 컵 하나도 못 채운다고?" },
        ],
      },
      {
        scene: "kitchen",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "pago", pose: "peek", mood: "thinking" }],
        lines: [
          { who: "harin", text: "소수점은 대체 어디에 찍어야 맞는 거야?" },
          { who: "pago", text: "0.3 L 컵에 몇 번 따를 수 있을까요?" },
        ],
      },
    ],
    md: "아래 **주황 띠**는 주스 전체, **파란 조각** 하나는 컵 하나예요. 컵 크기를 바꿔 가며 파란 조각이 주황 띠 안에 **몇 번 들어가는지** 세어 보세요.",
    widget: { widget: "DecimalMeasureBar", params: { a: 1.5, b: 0.3, unit: "L", scale: false, lock: ["a"], bMin: 0.1, bMax: 1.5 } },
  },

  steps: [
    {
      id: "how-many-times",
      title: "몇 번 들어갈까?",
      blocks: [
        {
          type: "text",
          md: "끈 2.4 m(주황 띠)를 똑같은 길이로 잘라요. 자를 길이(파란 조각)를 바꾸면 파란 조각이 주황 띠 끝까지 몇 번 이어지는지 바로 보여요.",
        },
        {
          type: "widget",
          widget: "DecimalMeasureBar",
          params: { a: 2.4, b: 0.3, unit: "m", scale: false, lock: ["a"], bMin: 0.1, bMax: 2.4 },
          caption: "끈 2.4 m를 몇 m씩 자르면 딱 6도막이 될까요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "끈 2.4 m를 0.4 m씩 자르면 몇 도막이 될까요?",
            answer: 6,
            unit: "도막",
            hints: ["0.4를 몇 번 더하면 2.4가 될까요?", "2.4는 0.1이 24개, 0.4는 0.1이 4개예요."],
            explain: "0.1이 24개 안에 0.1이 4개짜리 묶음이 $24 \\div 4 = 6$번 들어가요. 그래서 $2.4 \\div 0.4 = 6$, **6도막**이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "파란 조각이 주황 띠 안에 **몇 번 들어가는지**가 나눗셈의 몫이에요. 그래서 $2.4 \\div 0.4 = 6$이라고 써요. $(\\text{소수}) \\div (\\text{소수})$도 두 수를 똑같이 0.1의 개수로 세면 자연수의 나눗셈이 돼요.",
        },
      ],
    },
    {
      id: "change-unit",
      title: "재는 단위를 바꾸면",
      blocks: [
        {
          type: "text",
          md: "1.5 m 끈을 0.3 m씩 잘라요. 이번에는 끈은 그대로 두고 **자의 눈금**만 바꿔 볼게요. 1 m 자로 재다가, 0.1 m 눈금으로, 1 cm 눈금으로 재는 거예요.",
        },
        {
          type: "widget",
          widget: "DecimalMeasureBar",
          params: { a: 1.5, b: 0.3, unit: "m", smallUnit: "cm", lock: ["a", "b"] },
          caption: "재는 단위를 바꿔 보세요. 띠와 조각의 그림은 그대로인데, 위에 적힌 두 수는 어떻게 바뀌나요? 몫은요?",
        },
        { type: "math", tex: "1.5 \\div 0.3 \\;=\\; 15 \\div 3 \\;=\\; 150 \\div 30 \\;=\\; 5" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$2.56 \\div 0.08$과 몫이 같은 것은 어느 것일까요?",
            choices: ["$256 \\div 8$", "$25.6 \\div 8$", "$256 \\div 0.8$", "$2.56 \\div 8$"],
            answer: 0,
            hints: ["두 수에 **똑같이** 같은 수를 곱한 것을 찾아요.", "2.56과 0.08에 각각 100을 곱하면 무엇이 될까요?"],
            explain: "두 수에 똑같이 100을 곱하면 $256 \\div 8$이에요. 몫은 둘 다 32예요. 다른 보기는 한쪽에만 곱했거나 곱한 수가 달라서 몫이 달라져요.",
          },
        },
        {
          type: "anim",
          anim: "E6JuiceUnitChange",
          caption: "주스와 컵은 그대로 두고 재는 단위만 바꿔요. 식의 두 수는 어떻게 바뀌고, 몫은 어떻게 되나요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "몫이 같은 나눗셈",
          md: "1.5 m = 150 cm, 0.3 m = 30 cm처럼 작은 단위로 재면 두 수가 **똑같이 10배, 100배**가 돼요. 그래도 띠와 조각은 그대로라 몫은 같아요.",
        },
      ],
    },
    {
      id: "move-point",
      title: "나누는 수를 자연수로",
      blocks: [
        {
          type: "text",
          md: "주황 띠 3.12 m를 파란 조각 1.2 m로 재요. 조각이 2번 들어가고 조금 남아요. 정확히 몇 번일까요? 재는 단위를 0.1 m로 바꿔 파란 조각의 길이가 어떤 수가 되는지 보세요.",
        },
        {
          type: "widget",
          widget: "DecimalMeasureBar",
          params: { a: 3.12, b: 1.2, unit: "m", smallUnit: "cm", lock: ["a", "b"] },
          caption: "×10으로 바꾸면 파란 조각이 12, 곧 자연수가 돼요. 그때의 나눗셈을 읽어 보세요.",
        },
        { type: "math", tex: "3.12 \\div 1.2 = 31.2 \\div 12 = 2.6" },
        {
          type: "text",
          md: `이렇게 **나누는 수가 자연수가 되도록** 두 수에 똑같이 10(또는 100)을 곱하면, 이미 배운 $(\\text{소수}) \\div (\\text{자연수})$가 돼요.
세로셈에서는 두 수의 소수점을 **똑같이** 오른쪽으로 한 칸씩 옮겨 표시하고, 몫의 소수점은 **옮긴** 나누어지는 수의 소수점 위에 찍어요.`,
        },
        {
          type: "callout",
          tone: "warn",
          md: "나누는 수의 소수점만 옮기고 나누어지는 수는 그대로 두면 $3.12 \\div 12 = 0.26$이 되어 몫이 $\\frac{1}{10}$배로 틀려요. 소수점은 **두 수 모두 같은 칸 수만큼** 옮겨요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$5.46 \\div 0.7$의 몫을 구해 보세요.",
            answer: 7.8,
            hints: ["나누는 수 0.7을 자연수로 만들려면 두 수에 얼마를 곱해야 할까요?", "$54.6 \\div 7$을 계산해요."],
            explain: "두 수에 10을 곱하면 $54.6 \\div 7$이에요. $546 \\div 7 = 78$이니 몫은 **7.8**이에요.",
          },
        },
      ],
    },
    {
      id: "smaller-divisor",
      title: "나누었는데 더 커져요?",
      blocks: [
        {
          type: "text",
          md: "끈 **6 m**(주황 띠)를 여러 길이로 잘라 볼게요. 파란 조각을 줄여 가면 도막 수는 어떻게 될까요?",
        },
        {
          type: "widget",
          widget: "DecimalMeasureBar",
          params: { a: 6, b: 2, unit: "m", scale: false, lock: ["a"], bMin: 0.5, bMax: 6, bStep: 0.5 },
          caption: "나누는 수가 1보다 작아지면 몫은 6보다 커지나요, 작아지나요?",
        },
        {
          type: "text",
          md: "$6 \\div 2 = 3$, $6 \\div 1 = 6$, $6 \\div 0.5 = 12$. 나누는 수가 1보다 작아지자 몫이 나누어지는 수 6보다 **커졌어요.** 0.5 m짜리는 1 m 안에 2번 들어가니, 6 m 안에는 12번 들어가요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "몫이 6보다 **큰** 것은 어느 것일까요?",
            choices: ["$6 \\div 1.2$", "$6 \\div 0.8$", "$6 \\div 2$", "$6 \\div 1$"],
            answer: 1,
            hints: ["나누는 수가 1보다 큰지 작은지 먼저 봐요.", "1보다 작은 수로 나누면 몫이 어떻게 되었나요?"],
            explain: "1보다 작은 수 0.8로 나눈 $6 \\div 0.8 = 7.5$만 6보다 커요. $6 \\div 1.2 = 5$, $6 \\div 2 = 3$, $6 \\div 1 = 6$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**1보다 작은 수로 나누면 몫은 나누어지는 수보다 커요.** 나눗셈이 늘 수를 작게 만드는 것은 아니에요. 작은 조각일수록 더 많이 들어가거든요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-where-used",
      question: "소수로 나누는 건 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "'몇 번 들어가나'를 물을 때마다 써요. 주스 1.5 L를 0.3 L 컵에 나누어 담으면 몇 컵인지, 끈 7.2 m를 0.9 m씩 자르면 몇 도막인지가 모두 소수의 나눗셈이에요.",
        },
        {
          type: "text",
          md: "'1만큼에는 얼마?'를 구할 때도 써요. 리본 2.5 m가 5000원이면 1 m의 값은 $5000 \\div 2.5 = 50000 \\div 25 = 2000$(원)이에요.",
        },
      ],
      children: [
        {
          id: "why-unit-price",
          question: "1 m의 값은 왜 나눗셈으로 구해요?",
          answer: [
            {
              type: "text",
              md: "2.5 m 값이 5000원이면, 5000원을 2.5 m에 **고르게 나누어 놓은** 셈이에요. 그중 1 m 몫이 얼마인지 묻는 거라 5000을 2.5로 나눠요. 확인해 보면 $2000 \\times 2.5 = 5000$이에요.",
            },
          ],
          leadsTo: "e6-decimal-div-natural",
        },
      ],
    },
    {
      id: "why-same-quotient",
      question: "왜 두 수에 똑같이 10을 곱해도 몫이 같아요?",
      answer: [
        {
          type: "text",
          md: "막대 그림에서 보았듯이, 두 수를 똑같이 10배 하는 것은 **재는 단위를 $\\frac{1}{10}$로 바꾼 것**이에요. 띠와 조각의 실제 길이는 그대로이니, 조각이 띠 안에 들어가는 횟수도 그대로예요.",
        },
      ],
      children: [
        {
          id: "why-one-side",
          question: "한쪽에만 10을 곱하면요?",
          answer: [
            {
              type: "text",
              md: "그건 길이 하나를 정말로 바꿔 버리는 거예요. 나누어지는 수만 10배 하면 띠가 10배로 길어져 몫도 10배가 돼요($15 \\div 0.3 = 50$). 나누는 수만 10배 하면 조각이 10배로 커져 몫은 $\\frac{1}{10}$배가 돼요($1.5 \\div 3 = 0.5$).",
            },
          ],
        },
        {
          id: "why-fraction-view",
          question: "분수로 보면 어떻게 설명돼요?",
          answer: [
            {
              type: "text",
              md: "$1.5 = \\frac{15}{10}$, $0.3 = \\frac{3}{10}$이에요. 분모가 같은 분수의 나눗셈은 $\\frac{1}{10}$이 몇 개인지끼리 나누면 되니까 $\\frac{15}{10} \\div \\frac{3}{10} = 15 \\div 3 = 5$예요. 분모를 맞춘 뒤 분자끼리 나누는 바로 그 방법이에요.",
            },
          ],
          leadsTo: "e6-fraction-division",
        },
      ],
    },
    {
      id: "why-bigger",
      question: "나눗셈을 했는데 왜 몫이 더 커져요?",
      answer: [
        {
          type: "text",
          md: "'나누면 작아진다'는 느낌은 2, 3처럼 1보다 큰 수로 나눌 때만 맞아요. 나눗셈은 **몇 번 들어가는지**를 세는 일이라서, 나누는 수가 작을수록 더 많이 들어가요. 1보다 작은 0.5는 1 안에도 2번이나 들어가요.",
        },
      ],
      children: [
        {
          id: "why-divide-by-one",
          question: "1로 나누면요?",
          answer: [
            {
              type: "text",
              md: "어떤 수를 1로 나누면 몫은 그 수 그대로예요. 6 안에 1은 6번 들어가니까요. 그래서 1이 경계예요. 1보다 크면 몫이 작아지고, 1보다 작으면 몫이 커져요.",
            },
          ],
          children: [
            {
              id: "why-fraction-divide-bigger",
              question: "분수로 나눌 때도 그래요?",
              answer: [
                {
                  type: "text",
                  md: "네. $3 \\div \\frac{1}{2} = 6$처럼 1보다 작은 분수로 나누면 몫이 커져요. 소수와 분수는 같은 수를 다르게 쓴 것이라 성질도 같아요.",
                },
              ],
              leadsTo: "e6-fraction-division",
            },
          ],
        },
      ],
    },
    {
      id: "why-natural-divisor",
      question: "왜 나누는 수를 자연수로 만들어요?",
      answer: [
        {
          type: "text",
          md: "나누는 수가 자연수이면 '똑같이 몇 명에게 나눠 준다'고 생각할 수 있어서, 이미 배운 $(\\text{소수}) \\div (\\text{자연수})$로 계산할 수 있기 때문이에요. 새로운 계산법을 외울 필요 없이 아는 방법으로 바꾸는 거예요.",
        },
      ],
      children: [
        {
          id: "why-only-ten",
          question: "100배를 해도 되는데 왜 10배만 해요?",
          answer: [
            {
              type: "text",
              md: "100배를 해도 몫은 같아요. $3.12 \\div 1.2 = 312 \\div 120 = 2.6$. 다만 나누는 수가 자연수가 되는 만큼만 곱하면 수가 작아서 계산이 편해요. 나누는 수의 소수 자릿수만큼 옮기면 돼요.",
            },
          ],
          leadsTo: "e6-decimal-div-natural",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "ribbon-pieces",
      title: "끈 자르기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "끈 7.2 m를 0.9 m씩 자르면 몇 도막이 될까요?",
        answer: 8,
        unit: "도막",
        hints: ["두 수에 똑같이 10을 곱해 보세요.", "$72 \\div 9$를 계산해요."],
        explain: "$7.2 \\div 0.9 = 72 \\div 9 = 8$이니 **8도막**이에요.",
      },
    },
    {
      id: "same-quotient",
      title: "몫이 같은 식",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$4.5 \\div 0.15$와 몫이 같은 것은 어느 것일까요?",
        choices: ["$450 \\div 15$", "$45 \\div 15$", "$4.5 \\div 15$", "$450 \\div 1.5$"],
        answer: 0,
        hints: ["0.15를 자연수로 만들려면 몇을 곱해야 할까요?", "4.5에도 똑같이 100을 곱하면?"],
        explain: "두 수에 똑같이 100을 곱하면 $450 \\div 15$예요. 몫은 30이에요.",
      },
    },
    {
      id: "eight-cups",
      title: "딱 8컵",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "주스 **2.4 L**를 크기가 같은 컵에 남김없이 나누어 담아 **딱 8컵**이 되게 하려고 해요. 컵 하나의 들이를 맞춰 보세요.",
        widget: "DecimalMeasureBar",
        params: { a: 2.4, b: 1, unit: "L", scale: false, lock: ["a"], bMin: 0.1, bMax: 2.4 },
        goal: (s) => {
          const m = bar(s);
          return !!m && Math.round(m.b * 100) * 8 === Math.round(m.a * 100);
        },
        hints: ["$2.4 \\div (\\text{컵 하나}) = 8$이 되어야 해요.", "0.1이 24개를 8묶음으로 나누면 한 묶음에 0.1이 몇 개일까요?"],
        explain: "2.4는 0.1이 24개이고, $24 \\div 8 = 3$이니 컵 하나는 **0.3 L**예요. 확인: $2.4 \\div 0.3 = 8$.",
      },
    },
    {
      id: "natural-by-decimal",
      title: "자연수를 소수로",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "철사 9 m를 2.25 m씩 자르면 몇 도막이 될까요?",
        answer: 4,
        unit: "도막",
        hints: ["나누는 수 2.25를 자연수로 만들려면 두 수에 얼마를 곱해야 할까요?", "$900 \\div 225$를 계산해요."],
        explain: "두 수에 100을 곱하면 $900 \\div 225 = 4$예요. **4도막**이에요. 확인: $2.25 \\times 4 = 9$.",
      },
    },
    {
      id: "garden-width",
      title: "텃밭의 가로",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "넓이가 $8.64\\,\\text{m}^2$인 직사각형 텃밭이 있어요. 세로가 2.4 m라면 가로는 몇 m일까요?",
        answer: 3.6,
        unit: "m",
        hints: ["(가로) × (세로) = (넓이)이니, 가로는 넓이를 세로로 나누면 돼요.", "$8.64 \\div 2.4$에서 두 수에 10을 곱하면 $86.4 \\div 24$예요."],
        explain: "가로는 $8.64 \\div 2.4 = 86.4 \\div 24 = 3.6$(m)이에요. 확인: $3.6 \\times 2.4 = 8.64$.",
      },
    },
  ],

  outro: [
    {
      scene: "kitchen",
      actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised" }],
      prop: { item: "cup", count: 5, label: "5컵" },
      lines: [
        { who: "doyun", text: "0.3 L씩 다섯 번 따르니 딱 5컵이야." },
        { who: "junho", text: "$1.5 \\div 0.3$은 $15 \\div 3$과 몫이 같구나. 0.5가 아니라 5컵!" },
      ],
    },
    {
      scene: "kitchen",
      actors: [{ who: "harin", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [{ who: "pago", text: "두 수에 똑같이 10을 곱했으니 몫은 그대로예요." }],
    },
  ],
  summary: {
    picture: { anim: "E6JuiceUnitChange" },
    tex: "1.5 \\div 0.3 = 15 \\div 3 = 5",
    line: "두 수에 똑같이 10배, 100배를 해도 몫은 같아요. 나누는 수를 자연수로 바꿔 나눠요.",
  },
};

export default lesson;
