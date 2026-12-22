/**
 * 초6 분수의 나눗셈 ②: (분수)÷(분수) — 몇 번 들어가는지 세기, 통분해서 분자끼리 나누기.
 * 위젯: FractionMeasurer(나누는 분수만큼씩 덜어 내기)
 * 레슨 내내 한 그림: "주황 막대(나누어지는 양)를 파란 컵(나누는 수)으로 몇 번 덜어 낼 수 있나".
 * 색: 나누어지는 수 = 주황(strand-number), 나누는 수 = 파랑(strand-function). 수식에서도 같은 색으로 칠한다.
 */
import type { Lesson } from "@/content/types";
import type { FractionMeasurerState } from "@/widgets/FractionMeasurer";

const meas = (s: unknown): FractionMeasurerState | null =>
  s && typeof s === "object" && "copies" in s && "exact" in s ? (s as FractionMeasurerState) : null;

// 위젯 색 토큰과 같은 색(globals.css의 --color-strand-number / --color-strand-function)
const O = (t: string) => `\\textcolor{#d97706}{${t}}`;
const B = (t: string) => `\\textcolor{#2563eb}{${t}}`;

const lesson: Lesson = {
  conceptId: "e6-fraction-division",

  hook: {
    title: "주스를 작은 컵에 나누어 담으면",
    comic: [
      {
        scene: "kitchen",
        narration: "소풍 가기 전 부엌",
        actors: [{ who: "minseo", mood: "happy" }, { who: "harin", mood: "happy" }],
        prop: { item: "bottle", count: 1, label: "$\\frac{3}{4}$ L" },
        lines: [{ who: "minseo", text: "주스 $\\frac{3}{4}$ L를 $\\frac{1}{8}$ L짜리 작은\u00a0컵에 가득가득 담자." }],
      },
      {
        scene: "kitchen",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "junho", mood: "neutral", pose: "point" }],
        lines: [
          { who: "harin", text: "나누면 작아지니까 $\\frac{3}{4}$보다 작겠지?" },
          { who: "junho", text: "작은 컵이니까 여러 번 나올걸?" },
        ],
      },
      {
        scene: "kitchen",
        actors: [{ who: "minseo", mood: "thinking", pose: "think" }],
        lines: [{ who: "minseo", text: "그럼 $\\frac{1}{8}$ L 컵으로 몇\u00a0번 덜어 낼 수 있는 걸까?" }],
      },
    ],
    md: "아래 **주황 막대**가 주스, 위의 **파란 칸** 하나가 컵 하나예요. 덜어 낸 횟수를 하나씩 늘려 보세요.",
    widget: { widget: "FractionMeasurer", params: { a: 3, b: 4, c: 1, d: 8, name: "주스", lock: ["a", "b", "c", "d"] } },
  },

  steps: [
    {
      id: "same-denominator",
      title: "몇 번 들어갈까: 분모가 같을 때",
      blocks: [
        {
          type: "widget",
          widget: "FractionMeasurer",
          params: { a: 6, b: 7, c: 2, d: 7, lock: ["b", "d"] },
          caption: "물 6/7 L를 2/7 L 컵으로 덜어 내요. '덜어 낸 횟수'를 올려 보세요. 몇 번에 딱 맞나요?",
        },
        {
          type: "text",
          md: "아래 눈금 한 칸이 $\\frac{1}{7}$ L예요. **주황 막대**는 6칸, **파란 컵**은 2칸이에요. 그래서 '6칸 안에 2칸이 몇 번 들어가나', 곧 $6 \\div 2 = 3$번이에요. 분자를 바꿔 다른 수로도 확인해 보세요.",
        },
        { type: "math", tex: `${O("\\frac{6}{7}")} \\div ${B("\\frac{2}{7}")} = ${O("6")} \\div ${B("2")} = 3` },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\frac{8}{9} \\div \\frac{2}{9}$를 계산해 보세요.",
            answer: 4,
            hints: ["$\\frac{1}{9}$짜리 조각 8개 안에 2개짜리 묶음이 몇 번 들어가나요?"],
            explain: "$\\frac{1}{9}$ 조각 8개 안에 2조각이 4번 들어가요. $\\frac{8}{9} \\div \\frac{2}{9} = 8 \\div 2 = 4$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "분모가 같은 분수끼리의 나눗셈은 **분자끼리 나누면** 돼요. 조각 크기가 같으니 조각 수만 견주면 되거든요.",
        },
      ],
    },
    {
      id: "fraction-quotient",
      title: "딱 맞지 않을 때: 몫이 분수",
      blocks: [
        {
          type: "widget",
          widget: "FractionMeasurer",
          params: { a: 3, b: 5, c: 2, d: 5, lock: ["b", "d"] },
          caption: "물 3/5 L를 2/5 L 컵으로 덜어 내요. 2번까지 덜어 내 보세요. 마지막 컵은 얼마나 찼나요?",
        },
        {
          type: "text",
          md: "한 번 덜고 나면 $\\frac{1}{5}$ L(눈금 1칸)가 남아요. 두 번째 **파란 컵**은 가득 차지 않고, 빨간 점선만큼 비어요.",
        },
        {
          type: "text",
          md: "두 번째 컵은 **절반**만 찼어요. 그래서 $\\frac{2}{5}$는 $\\frac{3}{5}$ 안에 $1\\frac{1}{2}$번 들어가요.",
        },
        { type: "math", tex: `${O("\\frac{3}{5}")} \\div ${B("\\frac{2}{5}")} = ${O("3")} \\div ${B("2")} = 1\\frac{1}{2}` },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\frac{5}{7} \\div \\frac{3}{7}$을 계산해 보세요.",
            answer: 5 / 3,
            hints: ["분자끼리 나눠요. $5 \\div 3$은 나누어떨어지지 않으니 분수로 나타내요."],
            explain: "$\\frac{5}{7} \\div \\frac{3}{7} = 5 \\div 3 = \\frac{5}{3} = 1\\frac{2}{3}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "분자끼리 나누어떨어지지 않으면 몫을 **분수로** 나타내요. $3 \\div 2 = \\frac{3}{2}$처럼, (자연수) ÷ (자연수)의 몫을 분수로 나타내던 방법을 그대로 써요.",
        },
      ],
    },
    {
      id: "different-denominator",
      title: "분모가 다를 때: 통분해서 나누기",
      blocks: [
        {
          type: "widget",
          widget: "FractionMeasurer",
          params: { a: 3, b: 4, c: 1, d: 8, common: true, name: "주스" },
          caption: "도입의 주스 3/4 L와 1/8 L 컵이에요. 점선은 같은 크기 조각(1/8)이에요. '덜어 낸 횟수'를 올려 파란 컵을 꺼내 보세요. 주황 막대는 몇 조각, 파란 컵은 몇 조각인가요? 나누는 수를 1/4, 1/6로도 바꿔 보세요.",
        },
        {
          type: "text",
          md: "분모가 다르면 조각 크기가 달라서 바로 셀 수 없어요. 그래서 **같은 크기 조각**(점선)으로 다시 잘라요. 이것이 **통분**이에요. $\\frac{3}{4} = \\frac{6}{8}$이라 **주황 막대**는 6조각, **파란 컵**은 1조각이니 6번 들어가요.",
        },
        { type: "math", tex: `${O("\\frac{3}{4}")} \\div ${B("\\frac{1}{8}")} = ${O("\\frac{6}{8}")} \\div ${B("\\frac{1}{8}")} = ${O("6")} \\div ${B("1")} = 6` },
        {
          type: "anim",
          anim: "E6JuicePourCups",
          caption: "주스 통의 눈금을 잘게 나눈 뒤 한 컵씩 따르며 몇 컵이 되는지 세어 보세요.",
        },
        {
          type: "check",
          key: "different-denominator.3",
          question: {
            kind: "numeric",
            prompt: "$\\frac{5}{6} \\div \\frac{2}{9}$를 계산해 보세요.",
            answer: 15 / 4,
            hints: ["6과 9의 최소공배수로 통분해요.", "$\\frac{15}{18} \\div \\frac{4}{18}$이에요."],
            explain: "18로 통분하면 $\\frac{15}{18} \\div \\frac{4}{18} = 15 \\div 4 = \\frac{15}{4} = 3\\frac{3}{4}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "분모가 다른 (분수) ÷ (분수)",
          md: "**통분해서 분자끼리 나눠요.** 통분은 두 분수를 같은 크기 조각으로 바꾸는 일이라, 그다음은 조각 수끼리의 나눗셈이에요.",
        },
      ],
    },
    {
      id: "natural-by-fraction",
      title: "(자연수) ÷ (분수)",
      blocks: [
        {
          type: "widget",
          widget: "FractionMeasurer",
          params: { a: 2, b: 1, c: 2, d: 5, lock: ["b"] },
          caption: "물 2 L를 2/5 L 컵으로 덜어 내요. 몇 번 덜어 내면 딱 맞나요? 몫이 2보다 큰가요, 작은가요?",
        },
        {
          type: "text",
          md: "눈금 한 칸이 $\\frac{1}{5}$ L라서 **주황 막대** 2 L는 10칸, 곧 $\\frac{10}{5}$ L예요. 자연수도 이렇게 분수로 바꾸면 앞에서와 똑같이 셀 수 있어요.",
        },
        { type: "math", tex: `${O("2")} \\div ${B("\\frac{2}{5}")} = ${O("\\frac{10}{5}")} \\div ${B("\\frac{2}{5}")} = 5` },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$3 \\div \\frac{3}{4}$을 계산해 보세요.",
            answer: 4,
            hints: ["3을 분모가 4인 분수로 바꿔 보세요."],
            explain: "$3 = \\frac{12}{4}$이니 $\\frac{12}{4} \\div \\frac{3}{4} = 12 \\div 3 = 4$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "'나누면 작아진다'는 생각은 여기서 틀려요. 1보다 작은 분수로 나누면 **몫이 나누어지는 수보다 커져요.** 작은 컵일수록 더 많이 덜어 낼 수 있으니까요.",
        },
      ],
    },
    {
      id: "mixed",
      title: "대분수가 있는 나눗셈",
      blocks: [
        {
          type: "widget",
          widget: "FractionMeasurer",
          params: { a: 3, b: 2, c: 3, d: 4, common: true },
          caption: "물 1과 2분의 1 L를 3/4 L 컵으로 덜어 내요. 같은 크기 조각(점선)으로 보면 몇 조각 안에 몇 조각이 들어가나요?",
        },
        {
          type: "text",
          md: "대분수 $1\\frac{1}{2}$은 먼저 가분수 $\\frac{3}{2}$으로 바꿔요. 점선(1/4 조각)으로 세면 **주황 막대**는 6조각, **파란 컵**은 3조각이에요.",
        },
        { type: "math", tex: `${O("1\\frac{1}{2}")} \\div ${B("\\frac{3}{4}")} = ${O("\\frac{6}{4}")} \\div ${B("\\frac{3}{4}")} = 2` },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$2\\frac{1}{3} \\div 1\\frac{1}{6}$을 계산해 보세요.",
            answer: 2,
            hints: ["두 대분수를 가분수로 바꿔요: $\\frac{7}{3}$, $\\frac{7}{6}$", "6으로 통분하면 $\\frac{14}{6} \\div \\frac{7}{6}$이에요."],
            explain: "$2\\frac{1}{3} = \\frac{14}{6}$, $1\\frac{1}{6} = \\frac{7}{6}$이니 $14 \\div 7 = 2$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "대분수가 있으면 **가분수로 바꾸고 → 통분하고 → 분자끼리 나눠요.** 다음 개념에서는 통분하지 않고 한 번에 계산하는 방법을 배워요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-bigger",
      question: "분수로 나누면 왜 몫이 더 커져요?",
      answer: [
        {
          type: "text",
          md: "나눗셈의 몫은 '**몇 번 들어가나**'예요. 2 L 안에 1 L는 2번, $\\frac{1}{2}$ L는 4번, $\\frac{1}{4}$ L는 8번 들어가요. 컵이 1보다 작으면 1 L 안에도 여러 번 들어가니, 몫이 나누어지는 수보다 커져요.",
        },
      ],
      children: [
        {
          id: "why-when-smaller",
          question: "그럼 분수로 나눠서 몫이 작아질 때도 있어요?",
          answer: [
            {
              type: "text",
              md: "있어요. **1보다 큰 분수**로 나누면 몫이 작아져요. $3 \\div \\frac{3}{2} = 2$처럼요. 1로 나누면 그대로예요. 곱셈에서 1보다 작은 수를 곱하면 작아졌던 것과 반대예요.",
            },
          ],
          children: [
            {
              id: "why-less-than-one",
              question: "몫이 1보다 작을 수도 있어요?",
              answer: [
                {
                  type: "text",
                  md: "네. 나누는 수가 나누어지는 수보다 크면 한 번도 다 못 들어가요. $\\frac{1}{4} \\div \\frac{1}{2} = \\frac{1}{2}$은 '$\\frac{1}{2}$ L 컵을 절반만 채울 수 있다'는 뜻이에요.",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "why-common-then-divide",
      question: "왜 통분하면 분자끼리 나눠도 돼요?",
      answer: [
        {
          type: "text",
          md: "통분하면 두 분수가 **같은 크기 조각의 개수**로 바뀌어요. $\\frac{15}{18} \\div \\frac{4}{18}$는 '$\\frac{1}{18}$짜리 15조각 안에 4조각이 몇 번 들어가나'예요. 조각 크기가 같으니 $15 \\div 4$를 하면 돼요. 사과 15개를 4개씩 묶는 것과 같은 계산이에요.",
        },
      ],
      children: [
        {
          id: "why-without-common",
          question: "통분하지 않고 분자는 분자끼리, 분모는 분모끼리 나누면요?",
          answer: [
            {
              type: "text",
              md: "놀랍게도 답이 맞아요! $\\frac{8}{9} \\div \\frac{2}{3} = \\frac{8 \\div 2}{9 \\div 3} = \\frac{4}{3}$는 통분한 답 $\\frac{8}{9} \\div \\frac{6}{9} = \\frac{8}{6} = \\frac{4}{3}$와 같아요. 하지만 $\\frac{3}{4} \\div \\frac{2}{5}$처럼 나누어떨어지지 않으면 쓸 수 없어서, 늘 쓸 수 있는 통분 방법을 배워요.",
            },
          ],
          leadsTo: "e6-reduce-common-denominator",
        },
      ],
    },
    {
      id: "why-remainder",
      question: "덜어 내고 남은 양이 있으면 몫은 어떻게 말해요?",
      answer: [
        {
          type: "text",
          md: "$\\frac{3}{5}$ L를 $\\frac{2}{5}$ L 컵으로 덜면 한 번 덜고 $\\frac{1}{5}$ L가 남아요. 그런데 몫은 $1\\frac{1}{5}$이 아니라 $1\\frac{1}{2}$이에요. 남은 $\\frac{1}{5}$ L는 **컵의 절반**이기 때문이에요. 몫은 '컵 몇 개 분량인가'를 세는 수예요.",
        },
      ],
      children: [
        {
          id: "why-half-cup",
          question: "왜 5분의 1 L가 컵의 절반이에요?",
          answer: [
            {
              type: "text",
              md: "컵 하나가 $\\frac{2}{5}$ L, 곧 $\\frac{1}{5}$ L 조각 2개예요. 남은 것은 그중 1개라서 $1 \\div 2 = \\frac{1}{2}$, 컵의 절반이에요. 자연수끼리의 나눗셈 몫을 분수로 나타내는 방법을 쓴 거예요.",
            },
          ],
          leadsTo: "e6-fraction-div-natural",
        },
      ],
    },
    {
      id: "why-use",
      question: "분수로 나누는 일은 생활에서 언제 해요?",
      answer: [
        {
          type: "text",
          md: "'몇 번 들어가나'를 물을 때마다요. 밀가루 $2\\frac{1}{2}$컵이 있는데 빵 하나에 $\\frac{1}{2}$컵이 들면 빵 몇 개를 만들까? 리본 $3\\frac{1}{2}$ m를 $\\frac{7}{8}$ m씩 자르면 몇 도막일까? 모두 (분수) ÷ (분수)예요.",
        },
        {
          type: "callout",
          tone: "story",
          md: "요리책 레시피를 늘리거나 줄일 때, 공사장에서 나무판을 일정한 길이로 자를 때도 분수의 나눗셈을 써요.",
        },
      ],
      children: [
        {
          id: "why-share-or-measure",
          question: "'나누어 주기'와 '몇 번 들어가나'는 다른 나눗셈이에요?",
          answer: [
            {
              type: "text",
              md: "같은 나눗셈의 두 얼굴이에요. $6 \\div 2$는 '6을 2명에게 나누면 한 명에게 몇?'(3)으로도, '6 안에 2가 몇 번?'(3)으로도 읽을 수 있어요. 분수로 나눌 때는 '$\\frac{1}{8}$명에게 나누기'는 이상하니 '몇 번 들어가나'로 읽는 것이 자연스러워요.",
            },
          ],
          leadsTo: "e6-fraction-div-natural",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "nine-tenths",
      title: "분모가 같은 나눗셈",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\frac{9}{10} \\div \\frac{3}{10}$을 계산해 보세요.",
        answer: 3,
        hints: ["분모가 같으면 분자끼리 나눠요."],
        explain: "$\\frac{9}{10} \\div \\frac{3}{10} = 9 \\div 3 = 3$이에요.",
      },
    },
    {
      id: "four-by-two-thirds",
      title: "자연수를 분수로 나누기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$4 \\div \\frac{2}{3}$를 계산해 보세요.",
        answer: 6,
        hints: ["4를 분모가 3인 분수로 바꿔 보세요."],
        explain: "$4 = \\frac{12}{3}$이니 $\\frac{12}{3} \\div \\frac{2}{3} = 12 \\div 2 = 6$이에요.",
      },
    },
    {
      id: "pour-twelfths",
      title: "작은 컵으로 덜어 내기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "물 $\\frac{5}{6}$ L를 $\\frac{1}{12}$ L 컵으로 덜어 내요. **남김없이 딱 맞게** 덜어 내 보세요.",
        widget: "FractionMeasurer",
        params: { a: 5, b: 6, c: 1, d: 12, lock: ["a", "b", "c", "d"] },
        goal: (s) => {
          const m = meas(s);
          return !!m && m.a === 5 && m.b === 6 && m.c === 1 && m.d === 12 && m.exact;
        },
        hints: ["$\\frac{5}{6}$를 분모가 12인 분수로 바꾸면 얼마인가요?", "$\\frac{5}{6} = \\frac{10}{12}$이에요."],
        explain: "$\\frac{5}{6} = \\frac{10}{12}$이라 $\\frac{1}{12}$ L 컵으로 **10번** 덜어 내면 딱 맞아요. $\\frac{5}{6} \\div \\frac{1}{12} = 10$이에요.",
      },
    },
    {
      id: "ribbon",
      title: "리본 자르기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "리본 $3\\frac{1}{2}$ m를 $\\frac{7}{8}$ m씩 자르면 몇 도막이 될까요?",
        answer: 4,
        unit: "도막",
        hints: ["$3\\frac{1}{2}$을 가분수로 바꾼 뒤 8로 통분해요.", "$\\frac{28}{8} \\div \\frac{7}{8}$이에요."],
        explain: "$3\\frac{1}{2} = \\frac{7}{2} = \\frac{28}{8}$이니 $\\frac{28}{8} \\div \\frac{7}{8} = 28 \\div 7 = 4$, **4도막**이에요.",
      },
    },
    {
      id: "cup-size",
      title: "딱 9번에 덜어 내는 컵",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "물 $\\frac{3}{4}$ L를 **정확히 9번**에 남김없이 덜어 내려고 해요. 컵의 크기(나누는 수)를 알맞게 정해 보세요.",
        widget: "FractionMeasurer",
        params: { a: 3, b: 4, c: 1, d: 4, copies: 9, lock: ["a", "b", "copies"] },
        goal: (s) => {
          const m = meas(s);
          return !!m && m.a === 3 && m.b === 4 && m.copies === 9 && m.exact;
        },
        hints: ["$\\frac{3}{4} \\div \\square = 9$이 되어야 해요. 컵은 $\\frac{1}{4}$ L보다 커야 할까요, 작아야 할까요?", "$\\frac{3}{4}$을 9조각으로 똑같이 나누려면, $\\frac{3}{4}$을 분자가 9인 분수로 바꿔 보세요."],
        explain: "$\\frac{3}{4} = \\frac{9}{12}$이니 $\\frac{1}{12}$ L 컵으로 9번이에요. 확인하면 $\\frac{3}{4} \\div \\frac{1}{12} = \\frac{9}{12} \\div \\frac{1}{12} = 9$이에요.",
      },
    },
    {
      id: "largest-quotient",
      title: "몫이 가장 큰 것",
      level: 3,
      question: {
        kind: "choice",
        prompt: "몫이 가장 큰 것은 무엇일까요?",
        choices: [
          "$\\frac{3}{4} \\div \\frac{1}{2}$",
          "$\\frac{3}{4} \\div 2$",
          "$\\frac{3}{4} \\div \\frac{3}{8}$",
          "$\\frac{3}{4} \\div \\frac{3}{4}$",
        ],
        answer: 2,
        hints: ["나누어지는 수가 같으면, 나누는 수가 작을수록 몫이 커요.", "네 나누는 수 $\\frac{1}{2}$, 2, $\\frac{3}{8}$, $\\frac{3}{4}$ 가운데 가장 작은 것은?"],
        explain: "나누어지는 수가 $\\frac{3}{4}$으로 같으니 가장 작은 컵 $\\frac{3}{8}$으로 나눈 것이 가장 커요. 차례로 $\\frac{3}{2}$, $\\frac{3}{8}$, $2$, $1$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "kitchen",
      actors: [{ who: "harin", mood: "surprised" }, { who: "junho", mood: "happy", pose: "cheer" }],
      prop: { item: "cup", count: 6, label: "6컵" },
      lines: [
        { who: "harin", text: "$\\frac{3}{4} = \\frac{6}{8}$이라 $\\frac{1}{8}$ L씩 6번, 6컵이야!" },
        { who: "junho", text: "거 봐, 여러 번 나온다니까." },
      ],
    },
    {
      scene: "kitchen",
      actors: [{ who: "minseo", mood: "happy" }, { who: "harin", mood: "happy", pose: "point" }],
      lines: [
        { who: "harin", text: "나눴는데 몫이 $\\frac{3}{4}$보다 커질 수도 있구나." },
        { who: "minseo", text: "몇\u00a0번 들어가는지 세는 거니까." },
      ],
    },
  ],
  summary: {
    picture: { anim: "E6JuicePourCups" },
    tex: "\\frac{\\blacktriangle}{\\blacksquare} \\div \\frac{\\bullet}{\\blacksquare} = \\blacktriangle \\div \\bullet",
    line: "(분수)÷(분수)는 몇 번 들어가는지 세는 거예요. 통분해서 분자끼리 나눠요.",
  },
};

export default lesson;
