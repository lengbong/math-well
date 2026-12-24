/**
 * 일차방정식의 활용(중1).
 * 문장 → 선분도(막대 두 줄)·표 → 방정식으로 옮기는 과정을 WordProblemBarModel로 만져 본다.
 * 막대 두 줄의 길이가 같다 = 등식. 모르는 수 x를 움직이면 x가 든 조각이 함께 변한다.
 */
import type { Lesson } from "@/content/types";
import type { WordProblemBarState } from "@/widgets/WordProblemBarModel";

const bars = (s: unknown): WordProblemBarState | null =>
  s && typeof s === "object" && "equal" in s && "x" in s ? (s as WordProblemBarState) : null;

const lesson: Lesson = {
  conceptId: "m1-linear-equation-application",

  hook: {
    title: "리본을 둘로 자르기",
    comic: [
      {
        scene: "home",
        narration: "선물 포장",
        actors: [
          { who: "doyun", mood: "happy", pose: "point" },
          { who: "minseo", mood: "neutral" },
        ],
        lines: [{ who: "doyun", text: "리본 30 cm를 두 도막으로 자를 거야. 긴 쪽이 4 cm 더 길게!" }],
        prop: { item: "ruler", label: "리본 30 cm" },
      },
      {
        scene: "home",
        actors: [
          { who: "doyun", mood: "proud", pose: "cheer" },
          { who: "junho", mood: "happy" },
        ],
        lines: [{ who: "doyun", text: "일단 반으로 15 cm씩 싹둑! 긴 쪽에는 4 cm를 더 붙이면 돼." }],
      },
      {
        scene: "home",
        actors: [
          { who: "minseo", mood: "thinking", pose: "think" },
          { who: "doyun", mood: "worried" },
        ],
        lines: [
          { who: "minseo", text: "그러면 합이 34 cm여야 해. 리본은 30 cm뿐인걸." },
          { who: "doyun", text: "어, 붙일 4 cm가 없네!" },
        ],
      },
      {
        scene: "home",
        actors: [
          { who: "junho", mood: "surprised", pose: "point" },
          { who: "doyun", mood: "thinking" },
        ],
        lines: [{ who: "junho", text: "새 리본 가져왔어! 이번엔 짧은 도막을 몇 cm로 잘라야 해?" }],
      },
    ],
    md: "아래 그림에서 위 막대는 두 도막을 이은 길이, 아래 막대는 처음 리본이에요. 짧은 도막의 길이 $x$를 바꿔 두 막대의 끝을 맞춰 보세요.",
    widget: {
      widget: "WordProblemBarModel",
      params: {
        unknown: { label: "짧은 도막", unit: "cm", min: 1, max: 20, step: 1, init: 5 },
        top: { label: "두 도막을 이은 길이", parts: [{ a: 1, label: "짧은 도막" }, { a: 1, b: 4, label: "긴 도막" }] },
        bottom: { label: "처음 리본", parts: [{ b: 30, label: "30 cm" }] },
      },
    },
  },

  steps: [
    {
      id: "sentence-to-picture",
      title: "문장을 그림으로, 그림을 식으로",
      blocks: [
        {
          type: "text",
          md: "형과 동생의 나이를 더하면 25살이고, 형이 동생보다 3살 많아요. 동생은 몇 살일까요?",
        },
        {
          type: "widget",
          widget: "WordProblemBarModel",
          params: {
            unknown: { label: "동생의 나이", unit: "살", min: 1, max: 20, step: 1, init: 4 },
            top: { label: "두 사람 나이의 합", parts: [{ a: 1, label: "동생" }, { a: 1, b: 3, label: "형" }] },
            bottom: { parts: [{ b: 25, label: "25살" }] },
          },
          caption: "동생의 나이를 $x$살로 놓으면 형은 $(x + 3)$살이에요. x를 바꿔 두 막대의 끝을 맞춰 보세요. 위에 적힌 방정식을 풀어도 같은 답이 나오나요?",
        },
        {
          type: "math",
          tex: "\\begin{aligned} x + (x + 3) &= 25 \\\\ 2x + 3 &= 25 \\\\ 2x &= 22 \\\\ x &= 11 \\end{aligned}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "그럼 형은 몇 살일까요?",
            answer: 14,
            unit: "살",
            hints: ["형의 나이는 $x + 3$이에요. $x$에 구한 값을 넣어요."],
            explain: "동생이 11살이니 형은 $11 + 3 = 14$살이에요. 확인: $11 + 14 = 25$이고, 14는 11보다 3 커요.",
          },
        },
        {
          type: "anim",
          anim: "M1RibbonBarModel",
          caption: "처음의 리본 문제를 막대로 풀어요. 막대 두 줄이 어떻게 식이 되고 답이 되는지 보세요.",
        },
        {
          type: "check",
          key: "sentence-to-picture.see",
          question: {
            kind: "numeric",
            prompt: "리본이 50 cm이고 긴 도막이 8 cm 더 길다면, 짧은 도막은 몇 cm일까요?",
            answer: 21,
            unit: "cm",
            hints: ["짧은 도막을 $x$ cm라 하면 긴 도막은 $(x + 8)$ cm예요.", "두 막대에서 8 cm를 먼저 떼면 $x$ 두 개가 남아요."],
            explain: "$x + (x + 8) = 50$에서 $2x = 42$, $x = 21$이에요. 확인: $21 + 29 = 50$.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "활용 문제를 푸는 네 걸음",
          md: `① 구하려는 것을 **미지수 $x$로** 놓아요.
② 문장 속에서 **같은 양**을 찾아 방정식을 세워요. 그림(선분도·표)이 도와줘요.
③ 방정식을 **풀어요.**
④ 구한 해가 **문제의 뜻에 맞는지** 확인해요.`,
        },
      ],
    },
    {
      id: "consecutive",
      title: "연속하는 수",
      blocks: [
        {
          type: "text",
          md: "연속하는 세 자연수의 합이 48이에요. 세 수는 각각 얼마일까요?",
        },
        {
          type: "widget",
          widget: "WordProblemBarModel",
          params: {
            unknown: { label: "가장 작은 수", min: 1, max: 25, step: 1, init: 8 },
            top: { label: "세 수의 합", parts: [{ a: 1, label: "첫째" }, { a: 1, b: 1, label: "둘째" }, { a: 1, b: 2, label: "셋째" }] },
            bottom: { parts: [{ b: 48, label: "48" }] },
          },
          caption: "가장 작은 수를 $x$로 놓으면 나머지는 $x + 1$, $x + 2$예요. x 조각이 세 개, 수 조각이 1과 2예요. 방정식 3x + 3 = 48이 막대 어디에 보이나요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "세 수 가운데 **가장 큰 수**는 얼마일까요?",
            answer: 17,
            hints: ["$x + (x + 1) + (x + 2) = 48$을 풀어요.", "$x = 15$가 나오면, 가장 큰 수는 $x + 2$예요."],
            explain: "$3x + 3 = 48$에서 $3x = 45$, $x = 15$예요. 세 수는 15, 16, 17이고 가장 큰 수는 17이에요. 확인: $15 + 16 + 17 = 48$.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "방정식의 해 $x$가 곧 답이라고 생각하기 쉬워요. 여기서는 $x = 15$지만 물은 것은 가장 큰 수 17이에요. **문제가 무엇을 물었는지** 마지막에 다시 읽어요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "가운데 수를 $x$로 놓으면 세 수는 $x - 1$, $x$, $x + 1$이라 합이 $3x = 48$로 더 간단해져요. 미지수는 **식이 쉬워지는 것**으로 골라도 돼요.",
        },
      ],
    },
    {
      id: "surplus-shortage",
      title: "남거나 모자랄 때",
      blocks: [
        {
          type: "text",
          md: "선생님이 사탕을 나눠 주려고 해요. 한 학생에게 **3개씩** 주면 **5개가 남고**, **4개씩** 주면 **3개가 모자라요.** 학생은 몇 명일까요?",
        },
        {
          type: "widget",
          widget: "WordProblemBarModel",
          params: {
            unknown: { label: "학생 수", unit: "명", min: 1, max: 12, step: 1, init: 4 },
            top: { label: "사탕 개수 (3개씩 줄 때)", parts: [{ a: 3, label: "3개씩 x명" }, { b: 5, label: "남은 5개" }] },
            bottom: { label: "사탕 개수 (4개씩 줄 때)", parts: [{ a: 4, label: "4개씩 x명" }, { b: -3, label: "모자란 3개" }] },
          },
          caption: "학생 수를 $x$명으로 놓고 사탕의 개수를 **두 가지 방법**으로 나타냈어요. 아래 막대의 빨간 점선은 '모자란 만큼'이에요. 두 막대가 같은 사탕 수가 되는 학생 수는?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "사탕은 모두 몇 개일까요?",
            answer: 29,
            unit: "개",
            hints: ["방정식 $3x + 5 = 4x - 3$을 풀어 학생 수부터 구해요.", "학생이 8명이면 사탕은 $3 \\times 8 + 5$개예요."],
            explain: "$3x + 5 = 4x - 3$에서 $-x = -8$, $x = 8$이에요. 사탕은 $3 \\times 8 + 5 = 29$개예요. 확인: $4 \\times 8 - 3 = 29$로 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "방정식은 **같은 양을 두 가지로 나타낸 것을 등호로 이은 것**이에요. 사탕의 개수는 하나인데, 나눠 주는 방법에 따라 $3x + 5$로도, $4x - 3$으로도 쓸 수 있었어요.",
        },
      ],
    },
    {
      id: "speed-table",
      title: "거리·속력·시간은 표로",
      blocks: [
        {
          type: "text",
          md: "산 정상까지 같은 길을 올라갈 때는 시속 4 km, 내려올 때는 시속 6 km로 걸었더니 모두 5시간이 걸렸어요. 산 정상까지의 거리는 몇 km일까요?",
        },
        {
          type: "widget",
          widget: "WordProblemBarModel",
          params: {
            unknown: { label: "정상까지의 거리", unit: "km", min: 0, max: 20, step: 1, init: 6 },
            top: { label: "걸린 시간의 합", parts: [{ a: 1 / 4, tex: "\\frac{x}{4}", label: "올라갈 때" }, { a: 1 / 6, tex: "\\frac{x}{6}", label: "내려올 때" }] },
            bottom: { parts: [{ b: 5, label: "모두 5시간" }] },
            table: {
              cols: ["거리(km)", "속력(km/h)", "시간(시간)"],
              rows: [
                { label: "올라갈 때", cells: [{ tex: "x", a: 1 }, "4", { tex: "\\frac{x}{4}", a: 1 / 4 }] },
                { label: "내려올 때", cells: [{ tex: "x", a: 1 }, "6", { tex: "\\frac{x}{6}", a: 1 / 6 }] },
              ],
            },
          },
          caption: "산 정상까지의 거리를 $x$ km라 하고 표로 정리했어요. 거리를 바꾸면 표의 시간이 어떻게 바뀌나요? 두 시간의 합이 5가 되는 거리는?",
        },
        { type: "math", tex: "\\begin{aligned} \\frac{x}{4} + \\frac{x}{6} &= 5 \\\\ 3x + 2x &= 60 && (\\text{양변} \\times 12) \\\\ x &= 12 \\end{aligned}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "올라갈 때 걸린 시간은 몇 시간일까요?",
            answer: 3,
            unit: "시간",
            hints: ["정상까지의 거리는 12 km예요.", "시간 = 거리 ÷ 속력"],
            explain: "$12 \\div 4 = 3$시간이에요. 내려올 때는 $12 \\div 6 = 2$시간이라 모두 5시간으로 맞아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "(거리) = (속력) × (시간), (시간) = $\\frac{(\\text{거리})}{(\\text{속력})}$. 두 상황(갈 때·올 때)과 세 양을 **표**에 채우면 같은 양(여기서는 전체 시간)이 눈에 들어와요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "단위를 맞춰요. 속력이 시속(km/h)인데 시간이 '40분'으로 주어지면 $\\frac{40}{60} = \\frac{2}{3}$시간으로 바꿔서 식을 세워야 해요.",
        },
      ],
    },
    {
      id: "check-answer",
      title: "해가 상황에 맞는지 확인하기",
      blocks: [
        {
          type: "text",
          md: "한 개에 700원인 사과와 400원인 귤을 합해서 **10개** 사고 **5800원**을 냈어요. 사과는 몇 개 샀을까요?",
        },
        {
          type: "widget",
          widget: "WordProblemBarModel",
          params: {
            unknown: { label: "사과 개수", unit: "개", min: 0, max: 10, step: 1, init: 2 },
            top: { label: "낸 돈", parts: [{ a: 700, label: "사과 x개" }, { a: -400, b: 4000, tex: "400(10 - x)", label: "귤 (10 − x)개" }] },
            bottom: { parts: [{ b: 5800, label: "5800원" }] },
          },
          caption: "사과를 $x$개 샀다면 귤은 $(10 - x)$개예요. 사과를 늘리면 귤 막대는 어떻게 되나요? 끝이 맞는 순간을 찾아보세요.",
        },
        {
          type: "text",
          md: "$700x + 400(10 - x) = 5800$을 풀면 $300x = 1800$, $x = 6$이에요. 사과 6개, 귤 4개 → $4200 + 1600 = 5800$원으로 맞아요. 개수는 **0 이상의 정수**여야 하니 $x = 6$은 뜻에 맞는 해예요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "이번엔 **귤**의 개수를 $x$로 놓았어요. 알맞은 방정식은 무엇일까요?",
            choices: ["$700x + 400(10 - x) = 5800$", "$700(10 - x) + 400x = 5800$", "$700 + 400x = 5800$", "$1100x = 5800$"],
            answer: 1,
            hints: ["귤이 $x$개면 사과는 몇 개인가요?", "사과값은 700 × (사과 개수)예요."],
            explain: "귤이 $x$개면 사과는 $(10 - x)$개라서 $700(10 - x) + 400x = 5800$이에요. 풀면 $-300x = -1200$, $x = 4$로 귤 4개, 사과 6개가 되어 앞의 답과 같아요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: `해를 구한 뒤 꼭 상황에 맞는지 봐요. 사람 수나 물건 개수가 $\\frac{13}{2}$이나 $-3$으로 나오면 식을 잘못 세웠거나, 조건에 맞는 답이 없는 거예요.
하지만 음수가 늘 틀린 건 아니에요. 어머니 38살, 아들 14살일 때 "몇 년 뒤 어머니 나이가 아들의 3배?"를 풀면 $38 + x = 3(14 + x)$에서 $x = -2$, 곧 **2년 전**이라는 뜻이에요.`,
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-application-use",
      question: "이런 문제는 실제 생활에서도 써요?",
      answer: [
        {
          type: "text",
          md: "써요. \"용돈을 매주 3000원씩 모으면 몇 주 뒤에 5만 원짜리 운동화를 살까?\", \"택시 기본요금과 거리당 요금으로 만 원 안에 어디까지 갈까?\"처럼 모르는 양 하나를 찾는 일은 늘 있어요. 문장을 막대 그림으로, 그림을 방정식으로 옮기는 연습이 그 문제들을 푸는 힘이 돼요.",
        },
      ],
      children: [
        {
          id: "why-bar-picture",
          question: "왜 꼭 막대 그림을 그려요?",
          answer: [
            {
              type: "text",
              md: "문장 속 '같은 양'은 눈에 잘 안 띄어요. 두 막대로 그려 끝을 맞추면 \"이 두 가지가 같다\"가 한눈에 보여서, 등호 양쪽에 무엇을 쓸지 정하기 쉬워요. 막대 끝이 맞는 순간이 곧 방정식의 해예요. 세운 방정식을 푸는 법은 뿌리 개념에 있어요.",
            },
          ],
          leadsTo: "m1-linear-equation",
        },
      ],
    },
    {
      id: "why-choose-x",
      question: "x를 무엇으로 정해야 해요?",
      answer: [
        {
          type: "text",
          md: "보통은 **구하려는 것**을 $x$로 놓아요. 그런데 연속하는 세 수처럼 가운데 수를 $x$로 놓으면 식이 더 간단해지기도 해요. 무엇을 $x$로 놓든 문제의 뜻대로 식을 세우면 답은 같아요.",
        },
      ],
      children: [
        {
          id: "why-different-x-same",
          question: "x를 다르게 놓으면 정말 답이 같아요?",
          answer: [
            {
              type: "text",
              md: "네. 사과를 $x$로 놓으면 $x = 6$, 귤을 $x$로 놓으면 $x = 4$가 나와요. $x$의 값은 달라도 '사과 6개, 귤 4개'라는 **상황은 하나**예요. $x$는 무엇을 가리키는지 정해 둔 이름표일 뿐이에요.",
            },
          ],
          children: [
            {
              id: "why-two-unknowns",
              question: "모르는 것이 두 개면 x, y를 둘 다 써도 돼요?",
              answer: [
                {
                  type: "text",
                  md: "써도 돼요. 그러면 방정식도 두 개가 필요한데, 이것은 중학교 2학년의 연립방정식에서 배워요. 지금은 한 양을 $x$로 놓고 다른 양을 $x$로 나타내는 연습을 해요(귤 $= 10 - x$처럼). 이렇게 세운 일차방정식의 풀이는 뿌리 개념에 있어요.",
                },
              ],
              leadsTo: "m1-linear-equation",
            },
          ],
        },
      ],
    },
    {
      id: "why-check-again",
      question: "답을 구했는데 왜 또 확인해야 해요?",
      answer: [
        {
          type: "text",
          md: "방정식을 바르게 풀었어도 **식을 세울 때** 실수했을 수 있어요. 또 방정식의 해가 상황에는 맞지 않을 수도 있어요. 학생이 $-3$명이거나 사탕이 $6.5$개일 수는 없으니까요.",
        },
      ],
      children: [
        {
          id: "why-negative-ok",
          question: "음수 해가 나오면 무조건 틀린 거예요?",
          answer: [
            {
              type: "text",
              md: "아니에요. 나이 문제에서 '몇 년 뒤'를 $x$로 놓았는데 $x = -2$가 나왔다면 '2년 전'이라는 뜻이에요. 기온, 높이처럼 음수가 뜻을 가지는 양도 있어요. **그 양이 음수가 될 수 있는지** 생각해 봐요.",
            },
          ],
          children: [
            {
              id: "why-negative-meaning",
              question: "음수가 '반대 방향'이라는 건 무슨 뜻이에요?",
              answer: [
                {
                  type: "text",
                  md: "기준(0)을 정하고 한쪽 방향을 양수로 정하면, 반대 방향은 음수가 돼요. 지금을 0으로 놓고 '2년 뒤'를 $+2$로 정하면 '2년 전'은 $-2$예요. 그래서 '몇 년 뒤'를 $x$로 놓았을 때 $x = -2$가 나오면 '2년 전'으로 읽어요.",
                },
              ],
              leadsTo: "m1-integers",
            },
          ],
        },
      ],
    },
    {
      id: "why-table",
      question: "거리 문제는 왜 표로 정리해요?",
      answer: [
        {
          type: "text",
          md: "거리 문제에는 거리·속력·시간 **세 양**과 갈 때·올 때 같은 **두 상황**이 나와요. 여섯 칸을 머릿속으로만 다루면 헷갈리지만, 표에 채우면 빈칸을 $x$로 나타내고 '같은 양'을 찾기 쉬워요.",
        },
      ],
      children: [
        {
          id: "why-time-formula",
          question: "왜 시간 = 거리 ÷ 속력이에요?",
          answer: [
            {
              type: "text",
              md: "시속 4 km는 '1시간에 4 km씩' 간다는 뜻이에요. 12 km를 가려면 4 km가 몇 번 들어가는지 세면 되니 $12 \\div 4 = 3$시간이에요. 속력은 '1시간 동안 간 거리'라는 비율이에요.",
            },
          ],
          leadsTo: "e6-ratio",
        },
      ],
    },
    {
      id: "why-same-quantity",
      question: "방정식을 세우려면 무엇을 찾아야 해요?",
      answer: [
        {
          type: "text",
          md: "**같은 양을 두 가지로 나타낼 수 있는 곳**을 찾아요. 사탕 문제에서 사탕 수, 거리 문제에서 전체 시간, 나이 문제에서 나이의 합이 그랬어요. 선분도의 두 막대가 바로 그 두 가지 표현이에요.",
        },
      ],
      children: [
        {
          id: "why-equal-sign-means",
          question: "등호는 결국 무엇과 무엇을 잇는 거예요?",
          answer: [
            {
              type: "text",
              md: "**값이 같은 두 식**을 이어요. $3x + 5 = 4x - 3$은 \"3개씩 나눠 준 방식으로 센 사탕 수와 4개씩 나눠 준 방식으로 센 사탕 수가 같다\"는 문장을 수학으로 옮긴 거예요. 등식과 방정식의 뜻은 뿌리 개념에서 다시 볼 수 있어요.",
            },
          ],
          leadsTo: "m1-equation-and-solution",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "some-number",
      title: "어떤 수",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "어떤 수의 3배에서 5를 뺀 수는 그 수에 7을 더한 수와 같아요. 어떤 수는 얼마일까요?",
        answer: 6,
        hints: ["어떤 수를 $x$로 놓고 두 표현을 등호로 이어요.", "$3x - 5 = x + 7$"],
        explain: "$3x - 5 = x + 7$에서 $2x = 12$, $x = 6$이에요. 확인: $18 - 5 = 13$, $6 + 7 = 13$.",
      },
    },
    {
      id: "even-pair",
      title: "연속하는 두 짝수",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "연속하는 두 짝수의 합이 46이에요. 두 수 중 큰 수는 얼마일까요?",
        answer: 24,
        hints: ["작은 짝수를 $x$로 놓으면 다음 짝수는 $x + 2$예요."],
        explain: "$x + (x + 2) = 46$에서 $2x = 44$, $x = 22$예요. 두 수는 22와 24이고 큰 수는 24예요.",
      },
    },
    {
      id: "candy-puzzle",
      title: "사탕 나누기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "사탕을 학생들에게 **5개씩** 주면 **4개가 남고**, **6개씩** 주면 **3개가 모자라요.** 두 막대의 끝이 딱 맞도록 학생 수를 맞춰 보세요.",
        widget: "WordProblemBarModel",
        params: {
          unknown: { label: "학생 수", unit: "명", min: 1, max: 12, step: 1, init: 2 },
          top: { label: "5개씩 줄 때", parts: [{ a: 5, label: "5개씩 x명" }, { b: 4, label: "남은 4개" }] },
          bottom: { label: "6개씩 줄 때", parts: [{ a: 6, label: "6개씩 x명" }, { b: -3, label: "모자란 3개" }] },
        },
        goal: (s) => {
          const b = bars(s);
          return !!b && b.equal && b.x === 7;
        },
        hints: ["두 막대는 모두 사탕의 개수를 나타내요.", "$5x + 4 = 6x - 3$을 풀어 봐도 돼요."],
        explain: "$5x + 4 = 6x - 3$에서 $x = 7$이에요. 학생 7명, 사탕은 $5 \\times 7 + 4 = 39$개이고 $6 \\times 7 - 3 = 39$로 같아요.",
      },
    },
    {
      id: "age-times",
      title: "나이가 3배가 될 때",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "지금 아버지는 42살, 아들은 10살이에요. 몇 년 뒤에 아버지의 나이가 아들 나이의 3배가 될까요?",
        answer: 6,
        unit: "년",
        hints: ["$x$년 뒤 아버지는 $(42 + x)$살, 아들은 $(10 + x)$살이에요.", "$42 + x = 3(10 + x)$"],
        explain: "$42 + x = 3(10 + x) = 30 + 3x$에서 $12 = 2x$, $x = 6$이에요. 6년 뒤 아버지 48살, 아들 16살이고 $48 = 3 \\times 16$이에요.",
      },
    },
    {
      id: "library-walk",
      title: "도서관 다녀오기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "집에서 도서관까지 갈 때는 분속 60 m로, 같은 길을 올 때는 분속 40 m로 걸었더니 모두 50분이 걸렸어요. 집에서 도서관까지의 거리는 몇 m일까요?",
        answer: 1200,
        unit: "m",
        hints: ["거리를 $x$ m로 놓고 표를 만들어요. 시간 = 거리 ÷ 속력", "$\\frac{x}{60} + \\frac{x}{40} = 50$의 양변에 120을 곱해요."],
        explain: "$\\frac{x}{60} + \\frac{x}{40} = 50$의 양변에 120을 곱하면 $2x + 3x = 6000$, $x = 1200$이에요. 확인: 갈 때 20분, 올 때 30분, 모두 50분.",
      },
    },
    {
      id: "diophantus",
      title: "디오판토스의 묘비",
      level: 3,
      question: {
        kind: "numeric",
        prompt: `고대 그리스 수학자 디오판토스에 관한 수수께끼가 전해 와요.
"그는 일생의 $\\frac{1}{6}$을 소년으로 보냈고, 다시 $\\frac{1}{12}$이 지나 수염이 났어요. 다시 $\\frac{1}{7}$이 지나 결혼했고, 5년 뒤 아들을 얻었어요. 아들은 아버지 일생의 절반만큼 살았고, 아들이 죽고 4년 뒤 그도 세상을 떠났어요."
디오판토스는 몇 살까지 살았을까요?`,
        answer: 84,
        unit: "살",
        hints: [
          "일생을 $x$년으로 놓고, 문장에 나온 기간을 모두 더하면 $x$가 돼요.",
          "$\\frac{x}{6} + \\frac{x}{12} + \\frac{x}{7} + 5 + \\frac{x}{2} + 4 = x$. 6, 12, 7, 2의 최소공배수는 84예요.",
        ],
        explain:
          "$\\frac{x}{6} + \\frac{x}{12} + \\frac{x}{7} + 5 + \\frac{x}{2} + 4 = x$의 양변에 84를 곱하면 $14x + 7x + 12x + 756 + 42x = 84x$, 곧 $75x + 756 = 84x$라서 $9x = 756$, $x = 84$예요. 확인: $14 + 7 + 12 + 5 + 42 + 4 = 84$. 이 수수께끼는 옛 그리스 시 모음집에 실려 전해 와요.",
      },
    },
  ],

  outro: [
    {
      scene: "home",
      actors: [
        { who: "doyun", mood: "surprised" },
        { who: "junho", mood: "happy", pose: "cheer" },
      ],
      lines: [
        { who: "doyun", text: "4 cm를 먼저 떼고 반으로 나눠야 했어. 짧은 도막은 13 cm!" },
        { who: "junho", text: "긴 도막 17 cm까지, 새 리본이 딱 맞게 잘렸다!" },
      ],
      prop: { item: "paper", label: "$x + (x + 4) = 30$" },
    },
    {
      scene: "home",
      actors: [
        { who: "minseo", mood: "happy" },
        { who: "pago", mood: "proud", pose: "point" },
      ],
      lines: [
        { who: "minseo", text: "합은 30 cm, 차는 $17 - 13 = 4$ cm로 맞아." },
        { who: "pago", text: "같은 양을 막대 두 줄로 그리면 방정식이 보여요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "M1RibbonBarModel" },
    line: "구하려는 것을 $x$로 놓고, 같은 양을 두 가지로 나타내 등호로 이으면 방정식이에요.",
  },
};

export default lesson;
