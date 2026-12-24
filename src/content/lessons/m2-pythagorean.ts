/**
 * 피타고라스 정리(중2).
 * 위젯: PythagorasSquares(세 변 위의 정사각형 / 삼각형 네 개 밀어 옮기기 / 끼인각 바꾸기)
 * 중2는 제곱근을 배우지 않았으므로 변의 길이는 자연수·유한소수로 떨어지게 하고, 근호는 쓰지 않는다.
 */
import type { Lesson } from "@/content/types";
import type { PythagorasSquaresState } from "@/widgets/PythagorasSquares";

const pyth = (s: unknown): PythagorasSquaresState | null => (s && typeof s === "object" && "c2" in s && "arranged" in s ? (s as PythagorasSquaresState) : null);

const lesson: Lesson = {
  conceptId: "m2-pythagorean",

  hook: {
    title: "목수의 3-4-5",
    comic: [
      {
        scene: "workshop",
        actors: [{ who: "doyun", mood: "surprised" }, { who: "worker", name: "목수", mood: "happy", pose: "point" }],
        prop: { item: "ruler", label: "3 m · 4 m · 5 m" },
        lines: [
          { who: "worker", text: "벽 모서리에서 한쪽 3 m, 다른 쪽 4 m에 표시하고 둘\u00a0사이가 딱 5 m면 직각이에요." },
          { who: "doyun", text: "각도기도 없이 줄자만으로요?" },
        ],
      },
      {
        scene: "workshop",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }, { who: "junho", mood: "neutral" }],
        lines: [
          { who: "minseo", text: "3, 4, 5는 1씩 커지네. 그럼 4,\u00a05,\u00a06으로 재도 직각이 되겠다." },
          { who: "junho", text: "음, 난 왠지 셋\u00a0다 두\u00a0배로 늘린 게 직각일 것 같은데?" },
        ],
      },
      {
        scene: "workshop",
        actors: [{ who: "doyun", mood: "thinking", pose: "think" }, { who: "harin", mood: "neutral" }],
        lines: [{ who: "doyun", text: "직각을 만드는 세 수 사이에는 어떤 관계가 있는 걸까?" }],
      },
    ],
    md: "아래 직각삼각형의 세 변 위에 정사각형을 그려 두었어요. 점 A와 B를 끌어 직각을 낀 두 변을 3과 4로 만들고, 세 정사각형의 넓이를 견주어 보세요.",
    widget: { widget: "PythagorasSquares", params: { mode: "squares", a: 3, b: 2, lock: ["enclose"] } },
  },

  steps: [
    {
      id: "squares",
      title: "세 정사각형의 넓이",
      blocks: [
        {
          type: "text",
          md: "직각삼각형에서 직각과 마주 보는 가장 긴 변을 **빗변**이라고 해요. 직각을 낀 두 변의 길이를 $a$, $b$, 빗변의 길이를 $c$라고 할게요. 모양을 여러 가지로 바꾸면서 세 정사각형의 넓이 $a^2$, $b^2$, $c^2$을 비교해 보세요.",
        },
        {
          type: "widget",
          widget: "PythagorasSquares",
          params: { mode: "squares", a: 2, b: 1 },
          caption: "비스듬한 정사각형의 넓이는 어떻게 셀까요? '둘러싼 큰 정사각형 보기'를 켜 보세요.",
        },
        {
          type: "anim",
          anim: "M2PythagoreanSquares",
          caption: "작은 두 정사각형이 큰 정사각형을 꼭 채우는지 보세요.",
        },
        {
          type: "check",
          key: "squares.2",
          question: {
            kind: "numeric",
            prompt: "직각을 낀 두 변의 길이가 1, 3인 직각삼각형이 있어요. 빗변 위에 그린 정사각형의 넓이는 얼마일까요?",
            answer: 10,
            hints: ["위젯에서 a = 3, b = 1로 만들어 보세요.", "두 작은 정사각형의 넓이를 각각 구해 보세요."],
            explain: "두 작은 정사각형의 넓이는 $1^2 = 1$, $3^2 = 9$이고, 빗변 위 정사각형의 넓이는 그 합인 $10$이에요. 둘러싼 큰 정사각형으로 세어도 $4 \\times 4 - 4 \\times \\left(\\frac{1}{2} \\times 1 \\times 3\\right) = 16 - 6 = 10$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "피타고라스 정리",
          md: "직각삼각형에서 직각을 낀 두 변의 길이를 $a$, $b$, 빗변의 길이를 $c$라고 하면\n\n$a^2 + b^2 = c^2$\n\n두 변 위에 그린 정사각형의 넓이의 합이 빗변 위에 그린 정사각형의 넓이와 같아요.",
        },
      ],
    },
    {
      id: "proof",
      title: "왜 언제나 성립할까",
      blocks: [
        {
          type: "text",
          md: "몇 번 확인했다고 해서 모든 직각삼각형에서 성립한다고 말할 수는 없어요. 한 변의 길이가 $a + b$인 큰 정사각형 안에 똑같은 직각삼각형 네 개를 넣었어요. 지금 빈 곳은 한 변의 길이가 $c$인 정사각형이에요. 삼각형을 밀어 옮겨 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "색칠된 삼각형 세 개를 끝까지 밀어서, 빈 곳이 **정사각형 두 개**가 되게 해 보세요.",
            widget: "PythagorasSquares",
            params: { mode: "rearrange", a: 3, b: 2 },
            goal: (s) => {
              const t = pyth(s);
              return !!t && t.mode === "rearrange" && t.arranged;
            },
            hints: ["삼각형을 끌면 정해진 방향으로 미끄러져요. 세 개를 모두 끝까지 밀어요.", "두 삼각형이 맞붙어 직사각형이 되는 자리가 끝이에요."],
            explain: "삼각형을 옮겨도 큰 정사각형의 넓이와 삼각형 네 개의 넓이는 그대로예요. 그러니 빈 곳의 넓이도 그대로예요. 옮기기 전의 빈 곳은 $c^2$, 옮긴 뒤의 빈 곳은 $a^2 + b^2$이므로 $a^2 + b^2 = c^2$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "같은 큰 정사각형에서 같은 삼각형 네 개를 뺀 나머지이니 **넓이가 같을 수밖에 없어요.** $a$, $b$가 어떤 값이어도 똑같이 옮길 수 있으므로, 모든 직각삼각형에서 성립해요.",
        },
        {
          type: "callout",
          tone: "history",
          title: "이름은 피타고라스이지만",
          md: "이 정리에는 고대 그리스의 수학자 피타고라스의 이름이 붙어 있어요. 하지만 그보다 천 년 넘게 앞선 고대 바빌로니아의 점토판에도 이 관계를 만족하는 세 수들이 적혀 있어요. 동아시아에서는 예부터 '구고현의 정리'라고 불렀어요.",
        },
      ],
    },
    {
      id: "length",
      title: "변의 길이 구하기",
      blocks: [
        {
          type: "text",
          md: `직각삼각형에서 두 변의 길이를 알면 나머지 한 변의 길이를 구할 수 있어요.

직각을 낀 두 변이 3, 4이면 $c^2 = 3^2 + 4^2 = 25$예요. 제곱해서 25가 되는 양수는 5이니 $c = 5$예요. 목수의 3-4-5가 여기서 나와요.

빗변이 13이고 다른 한 변이 5이면 $5^2 + b^2 = 13^2$에서 $b^2 = 169 - 25 = 144$예요. $12^2 = 144$이므로 $b = 12$예요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "빗변의 길이가 10 cm이고 다른 한 변의 길이가 6 cm인 직각삼각형이 있어요. 나머지 한 변의 길이는 몇 cm일까요?",
            answer: 8,
            unit: "cm",
            hints: ["구하는 변은 빗변이 아니에요. $6^2 + x^2 = 10^2$으로 식을 세워요.", "$x^2 = 100 - 36$이에요. 제곱해서 이 수가 되는 자연수를 찾아요."],
            explain: "$6^2 + x^2 = 10^2$에서 $x^2 = 100 - 36 = 64$예요. $8^2 = 64$이므로 $x = 8\\text{ cm}$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "자주 하는 실수 두 가지",
          md: `- **빗변이 아닌 변을 구하는데 더하는 실수**: 위 문제에서 $10^2 + 6^2 = 136$으로 계산하면 안 돼요. 가장 긴 변인 빗변의 제곱이 혼자 한쪽에 있어야 해요.
- **제곱을 빼먹는 실수**: $a^2 + b^2 = c^2$이라고 해서 $a + b = c$인 것은 아니에요. $3 + 4 = 7$이지만 빗변은 5예요.`,
        },
        {
          type: "reveal",
          label: "더 알아보기: 넓이가 13인 정사각형의 한 변은?",
          blocks: [
            {
              type: "text",
              md: "직각을 낀 두 변이 2, 3이면 $c^2 = 4 + 9 = 13$이에요. 제곱해서 13이 되는 자연수는 없어요. $3^2 = 9$, $4^2 = 16$이니 $c$는 3과 4 사이의 어떤 수예요. 이런 수를 나타내는 방법은 중학교 3학년에서 배워요. 지금은 '$c$는 제곱하면 13이 되는 양수'라고만 알아 두면 돼요.",
            },
          ],
        },
      ],
    },
    {
      id: "converse",
      title: "직각삼각형인지 알아보기",
      blocks: [
        {
          type: "text",
          md: "이번에는 거꾸로 생각해 봐요. 두 변의 길이 $a = 4$, $b = 3$은 그대로 두고, 그 사이의 각 $\\angle C$만 바꿔요. 꼭짓점 A를 끌면서 $c^2$과 $a^2 + b^2$을 비교해 보세요.",
        },
        {
          type: "widget",
          widget: "PythagorasSquares",
          params: { mode: "hinge", a: 4, b: 3, angle: 60 },
          caption: "c²이 a² + b²과 같아지는 때는 언제인가요? 각이 그보다 작을 때와 클 때는요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "세 변의 길이가 다음과 같은 삼각형 가운데 직각삼각형인 것은 무엇일까요?",
            choices: ["4, 5, 6", "8, 15, 17", "5, 7, 9", "6, 9, 12"],
            answer: 1,
            hints: ["가장 긴 변의 길이의 제곱과, 나머지 두 변의 길이의 제곱의 합을 비교해요."],
            explain: "$8^2 + 15^2 = 64 + 225 = 289 = 17^2$이므로 8, 15, 17은 직각삼각형이에요. 나머지는 $16 + 25 = 41 \\neq 36$, $25 + 49 = 74 \\neq 81$, $36 + 81 = 117 \\neq 144$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "세 변의 길이가 $a$, $b$, $c$인 삼각형에서 **$a^2 + b^2 = c^2$이면** 이 삼각형은 빗변의 길이가 $c$인 **직각삼각형**이에요. 목수가 3, 4, 5를 재서 직각을 확인하는 것이 바로 이 성질이에요.",
        },
      ],
    },
    {
      id: "use",
      title: "잴 수 없는 길이 구하기",
      blocks: [
        {
          type: "text",
          md: `직각삼각형을 찾기만 하면 피타고라스 정리를 쓸 수 있어요.

- 직사각형에 대각선을 그으면 직각삼각형 두 개가 생겨요.
- 이등변삼각형의 꼭지각의 꼭짓점에서 밑변에 수선을 내리면 밑변이 이등분되고 직각삼각형 두 개가 생겨요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "가로의 길이가 8 cm, 세로의 길이가 6 cm인 직사각형의 대각선의 길이는 몇 cm일까요?",
            answer: 10,
            unit: "cm",
            hints: ["대각선이 빗변인 직각삼각형을 찾아요.", "$8^2 + 6^2$을 계산하고, 제곱해서 그 수가 되는 자연수를 찾아요."],
            explain: "대각선은 직각을 낀 두 변이 8, 6인 직각삼각형의 빗변이에요. $8^2 + 6^2 = 100 = 10^2$이므로 10 cm예요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "두 변의 길이가 13 cm로 같고 밑변의 길이가 10 cm인 이등변삼각형의 넓이는 몇 $\\text{cm}^2$일까요?",
            answer: 60,
            unit: "cm²",
            hints: ["꼭지각의 꼭짓점에서 밑변에 수선을 내리면 밑변이 5 cm씩 나뉘어요.", "빗변이 13, 한 변이 5인 직각삼각형에서 높이를 구해요."],
            explain: "높이를 $h$라고 하면 $5^2 + h^2 = 13^2$에서 $h^2 = 144$, $h = 12$예요. 넓이는 $\\frac{1}{2} \\times 10 \\times 12 = 60\\text{ (cm}^2)$예요.",
          },
        },
        {
          type: "callout",
          tone: "story",
          title: "화면 크기는 대각선으로",
          md: "텔레비전이나 휴대폰의 화면 크기는 가로나 세로가 아니라 **대각선의 길이**로 말해요. 가로와 세로를 알면 피타고라스 정리로 대각선의 길이를 계산할 수 있어요. 지도에서 두 지점 사이의 직선거리를 구할 때도 같은 방법을 써요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-squares-not-lengths",
      question: "왜 길이를 그냥 더하지 않고 제곱해서 더해요?",
      answer: [
        {
          type: "text",
          md: "길이를 그냥 더하면 $a + b$인데, 이것은 직각을 낀 두 변을 따라 돌아가는 길의 길이예요. 빗변은 그 지름길이라서 $a + b$보다 반드시 짧아요. 길이 사이에는 간단한 덧셈 관계가 없고, 각 변 위에 그린 **정사각형의 넓이** 사이에 덧셈 관계가 있어요. 정사각형의 넓이가 한 변의 길이의 제곱이라서 제곱이 나오는 거예요.",
        },
      ],
      children: [
        {
          id: "why-shortcut-shorter",
          question: "빗변이 a + b보다 짧다는 건 어떻게 알아요?",
          answer: [
            {
              type: "text",
              md: "삼각형에서는 어느 한 변의 길이도 나머지 두 변의 길이의 합보다 짧아요. 그렇지 않으면 두 변이 서로 닿지 못해 삼각형이 만들어지지 않아요. 세 변으로 삼각형을 작도할 때 확인했던 조건이에요.",
            },
          ],
          leadsTo: "m1-construction",
        },
        {
          id: "why-tilted-area",
          question: "비스듬히 놓인 정사각형의 넓이는 어떻게 구해요?",
          answer: [
            {
              type: "text",
              md: "둘러싼 큰 정사각형의 넓이에서 네 귀퉁이의 직각삼각형 넓이를 빼요. 직각을 낀 두 변이 2, 3이면 큰 정사각형은 $5 \\times 5 = 25$, 삼각형 네 개는 $4 \\times \\left(\\frac{1}{2} \\times 2 \\times 3\\right) = 12$이니 $25 - 12 = 13$이에요.",
            },
            { type: "widget", widget: "PythagorasSquares", params: { mode: "squares", a: 3, b: 2, enclose: true }, caption: "모양을 바꿔도 '큰 정사각형 − 삼각형 4개'가 늘 a² + b²과 같은지 확인해 보세요." },
          ],
          leadsTo: "e6-polygon-area",
        },
      ],
    },
    {
      id: "why-moving-proves",
      question: "삼각형을 옮기기만 했는데 왜 증명이 돼요?",
      answer: [
        {
          type: "text",
          md: "옮기는 동안 변하지 않는 것에 주목하면 돼요. 큰 정사각형의 넓이는 그대로이고, 삼각형 네 개의 넓이도 그대로예요. 그러면 (큰 정사각형) − (삼각형 네 개)인 빈 곳의 넓이도 그대로예요. 빈 곳의 **모양**만 정사각형 하나에서 정사각형 두 개로 바뀐 거예요.",
        },
        { type: "widget", widget: "PythagorasSquares", params: { mode: "rearrange", a: 3, b: 1 }, caption: "a와 b를 바꿔 가며 해 보세요. 언제나 똑같이 옮길 수 있나요?" },
      ],
      children: [
        {
          id: "why-inner-square",
          question: "처음의 빈 곳이 정말 정사각형인지 어떻게 알아요? 마름모일 수도 있잖아요.",
          answer: [
            {
              type: "text",
              md: "네 변은 모두 직각삼각형의 빗변이라 길이가 $c$로 같아요. 여기까지는 마름모예요. 이제 각을 봐요. 직각삼각형의 두 예각의 크기의 합은 90°예요. 빈 곳의 한 꼭짓점에는 큰 정사각형의 변 위에서 두 삼각형의 예각이 하나씩 양옆에 놓여 있으니, 가운데 각은 $180° - 90° = 90°$예요. 네 변의 길이가 같고 네 각이 직각이니 정사각형이에요.",
            },
          ],
          leadsTo: "m2-special-quadrilaterals",
        },
      ],
    },
    {
      id: "why-only-right",
      question: "직각삼각형이 아니면 왜 성립하지 않아요?",
      answer: [
        {
          type: "text",
          md: "두 변 $a$, $b$의 길이를 그대로 두고 그 사이의 각을 벌리면 마주 보는 변 $c$가 길어지고, 오므리면 짧아져요. $c^2$이 $a^2 + b^2$과 딱 같아지는 순간은 사이의 각이 90°일 때 한 번뿐이에요. 각이 90°보다 작으면 $c^2 < a^2 + b^2$, 크면 $c^2 > a^2 + b^2$이에요.",
        },
        { type: "widget", widget: "PythagorasSquares", params: { mode: "hinge", a: 4, b: 3, angle: 120 }, caption: "각을 벌렸다 오므렸다 하면서 c²의 값을 지켜보세요." },
      ],
      children: [
        {
          id: "why-converse-true",
          question: "a² + b² = c²이면 꼭 직각삼각형이라고 해도 돼요?",
          answer: [
            {
              type: "text",
              md: "돼요. 직각을 낀 두 변이 $a$, $b$인 직각삼각형을 따로 하나 그리면, 피타고라스 정리에 따라 그 빗변의 제곱은 $a^2 + b^2 = c^2$이라서 빗변의 길이가 $c$예요. 그러면 처음 삼각형과 새로 그린 직각삼각형은 세 변의 길이가 각각 같으니 SSS 합동이에요. 합동이면 대응각도 같으니 처음 삼각형에도 직각이 있어요.",
            },
          ],
          leadsTo: "m1-triangle-congruence",
        },
      ],
    },
    {
      id: "why-natural-triples",
      question: "3, 4, 5처럼 딱 떨어지는 세 자연수는 또 뭐가 있어요?",
      answer: [
        {
          type: "text",
          md: "$a^2 + b^2 = c^2$을 만족하는 세 자연수를 **피타고라스 수**라고 불러요. $(3, 4, 5)$, $(5, 12, 13)$, $(8, 15, 17)$, $(7, 24, 25)$가 대표적이에요. 직접 제곱해서 확인해 보세요.",
        },
      ],
      children: [
        {
          id: "why-multiples",
          question: "6, 8, 10도 돼요?",
          answer: [
            {
              type: "text",
              md: "돼요. $6^2 + 8^2 = 36 + 64 = 100 = 10^2$이에요. 세 변이 6, 8, 10인 삼각형은 3, 4, 5인 삼각형을 2배로 확대한 **닮은 도형**이에요. 닮은 도형은 대응각의 크기가 같으니 직각도 그대로예요. 그래서 피타고라스 수에 같은 자연수를 곱한 것도 피타고라스 수예요.",
            },
          ],
          leadsTo: "m2-similarity",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "hypotenuse",
      title: "빗변의 길이",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "직각을 낀 두 변의 길이가 6 cm, 8 cm인 직각삼각형의 빗변의 길이는 몇 cm일까요?",
        answer: 10,
        unit: "cm",
        hints: ["$6^2 + 8^2$을 계산해요.", "제곱해서 그 수가 되는 자연수를 찾아요."],
        explain: "$6^2 + 8^2 = 36 + 64 = 100 = 10^2$이므로 빗변의 길이는 10 cm예요.",
      },
    },
    {
      id: "square-areas",
      title: "정사각형의 넓이",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "직각삼각형의 세 변 위에 정사각형을 하나씩 그렸어요. 빗변 위의 정사각형의 넓이가 $50\\text{ cm}^2$, 다른 한 변 위의 정사각형의 넓이가 $18\\text{ cm}^2$일 때, 나머지 정사각형의 넓이는 몇 $\\text{cm}^2$일까요?",
        answer: 32,
        unit: "cm²",
        hints: ["작은 두 정사각형의 넓이의 합이 가장 큰 정사각형의 넓이예요."],
        explain: "$18 + (\\text{나머지}) = 50$이므로 나머지 정사각형의 넓이는 $50 - 18 = 32\\text{ (cm}^2)$예요. 변의 길이를 몰라도 넓이만으로 구할 수 있어요.",
      },
    },
    {
      id: "make-thirteen",
      title: "넓이 13 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "점 A와 B를 끌어서 **빗변 위의 정사각형의 넓이가 13**이 되게 해 보세요.",
        widget: "PythagorasSquares",
        params: { mode: "squares", a: 3, b: 1, lock: ["enclose"] },
        goal: (s) => {
          const t = pyth(s);
          return !!t && t.mode === "squares" && t.c2 === 13;
        },
        hints: ["두 제곱수를 더해 13을 만들어야 해요. 제곱수는 1, 4, 9, 16이에요."],
        explain: "$4 + 9 = 13$이므로 직각을 낀 두 변의 길이가 2와 3이면 돼요. 빗변의 길이는 제곱하면 13이 되는 수예요.",
      },
    },
    {
      id: "ladder",
      title: "벽에 기댄 사다리",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "길이가 2.5 m인 사다리를 벽에 기대어 세웠어요. 사다리의 아래 끝이 벽에서 0.7 m 떨어져 있을 때, 사다리의 위 끝은 바닥에서 몇 m 높이에 닿을까요? (벽은 바닥에 수직이에요.)",
        figure: { anim: "M2FigLadder", params: { len: 2.5, foot: 0.7 }, alt: "바닥에 수직으로 선 벽에 사다리가 비스듬히 기대어 있어요. 사다리에 2.5 m, 벽에서 사다리의 아래 끝까지 0.7 m가 적혀 있고, 바닥에서 사다리의 위 끝까지의 높이에 물음표가 있어요." },
        answer: 2.4,
        unit: "m",
        hints: ["사다리가 빗변이에요. $0.7^2 + h^2 = 2.5^2$이에요.", "$h^2 = 6.25 - 0.49 = 5.76$이에요. $24^2 = 576$을 이용해요."],
        explain: "$0.7^2 + h^2 = 2.5^2$에서 $h^2 = 6.25 - 0.49 = 5.76$이에요. $2.4^2 = 5.76$이므로 $h = 2.4\\text{ m}$예요. (10배 하면 7, 24, 25인 피타고라스 수예요.)",
      },
    },
    {
      id: "right-angle-hinge",
      title: "직각 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "두 변의 길이가 4, 3인 삼각형이에요. 꼭짓점 A를 끌어서 $c^2 = a^2 + b^2$이 되게 해 보세요.",
        widget: "PythagorasSquares",
        params: { mode: "hinge", a: 4, b: 3, angle: 130 },
        goal: (s) => {
          const t = pyth(s);
          return !!t && t.mode === "hinge" && t.kind === "right" && t.c2 === 25;
        },
        hints: ["지금은 c²이 a² + b²보다 커요. 각을 오므려야 할까요, 벌려야 할까요?"],
        explain: "$\\angle C = 90°$일 때 $c^2 = 16 + 9 = 25$가 돼요. 이때 $c = 5$이고, 세 변이 3, 4, 5인 직각삼각형이에요.",
      },
    },
    {
      id: "rhombus",
      title: "마름모의 둘레",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "두 대각선의 길이가 10 cm, 24 cm인 마름모의 둘레의 길이는 몇 cm일까요?",
        answer: 52,
        unit: "cm",
        hints: ["마름모의 두 대각선은 서로를 수직이등분해요.", "직각을 낀 두 변이 5 cm, 12 cm인 직각삼각형이 네 개 생겨요."],
        explain: "마름모의 두 대각선은 서로를 수직이등분하므로 직각을 낀 두 변이 5 cm, 12 cm인 직각삼각형이 네 개 생기고, 그 빗변이 마름모의 한 변이에요. $5^2 + 12^2 = 169 = 13^2$이므로 한 변은 13 cm, 둘레는 $4 \\times 13 = 52\\text{ (cm)}$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "workshop",
      actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "minseo", mood: "surprised" }],
      prop: { item: "paper", label: "$9 + 16 = 25$" },
      lines: [
        { who: "doyun", text: "$3^2 + 4^2 = 5^2$, 이게 직각의 비밀이었어!" },
        { who: "minseo", text: "1씩 커지는 건 상관없었네. 4,\u00a05,\u00a06은 $4^2 + 5^2 \\neq 6^2$이야." },
      ],
    },
    {
      scene: "workshop",
      actors: [{ who: "junho", mood: "happy" }, { who: "worker", name: "목수", mood: "proud" }],
      lines: [
        { who: "junho", text: "두 배로 늘리면 크기만 커지고 모양은 그대로라서 직각도 그대로네요!" },
        { who: "worker", text: "맞아요. 세 변이 $a^2 + b^2 = c^2$을 만족하면 직각삼각형이에요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M2PythagoreanSquares" },
    tex: "a^2 + b^2 = c^2",
    line: "직각을 낀 두 변 위 정사각형의 넓이를 합하면 빗변 위 정사각형의 넓이예요.",
  },
};

export default lesson;
