/**
 * 도형의 닮음(중2 도형의 닮음).
 * 위젯: SimilarFigureScaler(도형을 가로·세로로 늘이고 줄여 닮음인지 살펴보기)
 */
import type { Lesson } from "@/content/types";
import type { SimilarFigureScalerState } from "@/widgets/SimilarFigureScaler";

const scaler = (s: unknown): SimilarFigureScalerState | null => (s && typeof s === "object" && "similar" in s ? (s as SimilarFigureScalerState) : null);

const lesson: Lesson = {
  conceptId: "m2-similarity",

  hook: {
    title: "사진을 늘렸더니 얼굴이 넓적해졌어요",
    comic: [
      {
        scene: "classroom",
        actors: [{ who: "minseo", mood: "worried" }, { who: "doyun", mood: "neutral", pose: "point" }],
        prop: { item: "paper", label: "발표 자료" },
        lines: [
          { who: "minseo", text: "발표 자료에 넣은 사진을 키웠더니 얼굴이 옆으로 넓적해졌어." },
          { who: "doyun", text: "옆쪽 손잡이만 끌어서 그래. 모서리를 끌면 멀쩡하던데." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "minseo", mood: "happy", pose: "think" }, { who: "doyun", mood: "thinking" }],
        lines: [
          { who: "minseo", text: "세어 보니 가로가 4칸에서 6칸이 됐네. 세로에도 2칸을 더하면 딱 맞겠다." },
          { who: "doyun", text: "세로는 처음에 2칸뿐이었는데, 똑같이 2칸을 더해도 괜찮을까?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "minseo", mood: "thinking" }],
        lines: [{ who: "harin", text: "모양은 그대로 두고 크기만 바꾸려면, 세로를 얼마나 늘여야 할까?" }],
      },
    ],
    md: `아래에서 왼쪽 도형을 가로와 세로로 따로 늘이거나 줄여 보세요. 어떻게 해야 **모양은 그대로이고 크기만** 달라질까요?`,
    widget: { widget: "SimilarFigureScaler", params: { sx: 2, sy: 1, link: false, lock: ["link", "shape"] } },
  },

  steps: [
    {
      id: "same-shape",
      title: "닮음: 모양은 같고 크기만 다르게",
      blocks: [
        {
          type: "text",
          md: "가로 배율과 세로 배율을 이리저리 바꿔 보세요. 오른쪽 도형이 왼쪽 도형과 **닮음**이라고 나올 때, 두 배율은 어떤 관계인가요?",
        },
        {
          type: "widget",
          widget: "SimilarFigureScaler",
          params: { sx: 1.5, sy: 0.75, link: false, lock: ["link", "shape"] },
          caption: "가로만 늘이면 각의 크기는 어떻게 되나요? 가로와 세로를 같은 배율로 맞추면요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "어떤 도형을 다음과 같이 바꿨어요. 처음 도형과 모양이 같은 것은 무엇일까요?",
            choices: ["가로 2배, 세로 1배", "가로 2배, 세로 2배", "가로 2배, 세로 0.5배", "가로 1배, 세로 1.5배"],
            answer: 1,
            hints: ["위젯에서 두 배율이 서로 다를 때 각의 크기가 어떻게 되었는지 떠올려 보세요."],
            explain: "가로와 세로를 **같은 배율**로 늘여야 각의 크기가 그대로이고 모든 변이 똑같이 2배가 돼요. 배율이 다르면 도형이 찌그러져요.",
          },
        },
        {
          type: "anim",
          anim: "M2SimilarPhoto",
          caption: "세로에 가로와 같은 칸 수를 더할 때와 같은 수를 곱할 때, 얼굴 모양이 어떻게 다른지 보세요.",
        },
        {
          type: "check",
          key: "same-shape.see",
          question: {
            kind: "numeric",
            prompt: "그림의 왼쪽 사진은 가로가 4칸, 세로가 2칸이에요. 이 사진의 가로를 10칸으로 늘이려고 해요. 얼굴 모양이 그대로이려면 세로는 몇 칸이 되어야 할까요?",
            answer: 5,
            unit: "칸",
            hints: ["가로 4칸이 10칸이 되면 몇 배가 된 건가요?", "세로 2칸에도 가로에 곱한 것과 같은 수를 곱해 보세요."],
            explain: "가로가 $10 \\div 4 = 2.5$(배)가 되었으니 세로도 2.5배가 되어야 해요. $2 \\times 2.5 = 5$(칸)이에요. 가로처럼 6칸을 더해 8칸으로 만들면 얼굴이 길쭉해져요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "닮음",
          md: "한 도형을 일정한 비율로 확대하거나 축소한 도형이 다른 도형과 합동일 때, 두 도형은 서로 **닮음**인 관계에 있다고 해요. 닮음인 관계에 있는 두 도형을 **닮은 도형**이라고 해요.",
        },
      ],
    },
    {
      id: "properties",
      title: "닮은 도형에서 변하지 않는 것",
      blocks: [
        {
          type: "text",
          md: "이번에는 가로와 세로가 같은 배율로 움직여요. 배율을 바꾸고, 왼쪽 도형의 꼭짓점도 끌어 모양을 바꿔 보세요. 아래 표에서 '바뀐 변 ÷ 원래 변'의 값과 각의 크기를 살펴보세요.",
        },
        {
          type: "widget",
          widget: "SimilarFigureScaler",
          params: { sx: 1.5, sy: 1.5, link: true, lock: ["link"] },
          caption: "네 변의 길이는 제각각인데, 바뀐 변 ÷ 원래 변의 값은 어떤가요?",
        },
        {
          type: "text",
          md: `$\\triangle ABC$와 $\\triangle DEF$가 닮은 도형일 때, 기호 $\\backsim$를 써서 $\\triangle ABC \\backsim \\triangle DEF$로 나타내요. 합동 때처럼 **대응점을 같은 순서로** 써요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\square ABCD \\backsim \\square EFGH$일 때, $\\angle C$의 대응각과 변 $AD$의 대응변을 바르게 짝 지은 것은 무엇일까요?",
            choices: ["$\\angle G$, 변 $EH$", "$\\angle F$, 변 $EH$", "$\\angle G$, 변 $FG$", "$\\angle H$, 변 $EF$"],
            answer: 0,
            hints: ["기호에서 같은 자리에 쓴 꼭짓점끼리 대응해요. A는 E, B는 F, C는 G, D는 H와 짝이에요."],
            explain: "C의 대응점은 G이므로 $\\angle C$의 대응각은 $\\angle G$예요. A↔E, D↔H이므로 변 $AD$의 대응변은 변 $EH$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "평면도형에서 닮음의 성질",
          md: `닮은 두 평면도형에서

- **대응변의 길이의 비는 일정해요.**
- **대응각의 크기는 각각 같아요.**`,
        },
      ],
    },
    {
      id: "ratio",
      title: "닮음비로 길이 구하기",
      blocks: [
        {
          type: "text",
          md: `닮은 두 도형에서 대응변의 길이의 비를 **닮음비**라고 해요. 보통 가장 간단한 자연수의 비로 나타내요.

$\\triangle ABC \\backsim \\triangle DEF$이고 $\\overline{AB} = 4$, $\\overline{DE} = 6$이면 닮음비는 $4 : 6 = 2 : 3$이에요. 다른 대응변도 모두 $2 : 3$이니, $\\overline{BC} = 6$일 때 $\\overline{EF}$는 비례식으로 구할 수 있어요.`,
        },
        { type: "math", tex: "2 : 3 = 6 : \\overline{EF} \\;\\Longrightarrow\\; 2 \\times \\overline{EF} = 18 \\;\\Longrightarrow\\; \\overline{EF} = 9" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\square ABCD \\backsim \\square EFGH$이고 닮음비가 $3 : 5$예요. $\\overline{AB} = 6\\text{ cm}$일 때 $\\overline{EF}$의 길이는 몇 cm일까요?",
            answer: 10,
            unit: "cm",
            hints: ["변 AB의 대응변이 변 EF예요.", "$3 : 5 = 6 : \\overline{EF}$를 풀어 보세요."],
            explain: "$3 : 5 = 6 : \\overline{EF}$에서 $3 \\times \\overline{EF} = 30$이므로 $\\overline{EF} = 10\\text{ cm}$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "닮음비에도 순서가 있어요",
          md: "$\\triangle ABC$와 $\\triangle DEF$의 닮음비가 $2 : 3$이라는 말은 $\\triangle ABC$ 쪽이 2, $\\triangle DEF$ 쪽이 3이라는 뜻이에요. 순서를 바꿔 $3 : 2$로 쓰면 큰 도형과 작은 도형이 뒤바뀌어요. 그리고 닮음비가 $1 : 1$인 닮은 도형은 바로 **합동**이에요.",
        },
      ],
    },
    {
      id: "always-similar",
      title: "항상 닮은 도형, 그렇지 않은 도형",
      blocks: [
        {
          type: "text",
          md: "직사각형은 네 각이 모두 $90^\\circ$예요. 그러면 직사각형끼리는 언제나 닮은 도형일까요? 아래 직사각형을 가로로만 늘여 보세요. 각의 크기와 변의 길이의 비를 함께 보세요.",
        },
        {
          type: "widget",
          widget: "SimilarFigureScaler",
          params: { shape: "rect", sx: 1, sy: 1, link: false, lock: ["link", "shape"] },
          caption: "각은 모두 그대로인데, 닮음이 아니라고 나오는 까닭은 무엇일까요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 **항상** 닮은 도형인 것은 무엇일까요?",
            choices: ["두 직사각형", "두 이등변삼각형", "두 정사각형", "두 마름모"],
            answer: 2,
            hints: ["각의 크기와 변의 길이의 비가 둘 다 정해져 있는 도형을 찾아요."],
            explain: "정사각형은 네 각이 모두 $90^\\circ$이고 네 변의 길이가 같아서, 어떤 두 정사각형이든 대응변의 길이의 비가 일정해요. 직사각형은 가로와 세로의 비가, 이등변삼각형과 마름모는 각의 크기가 서로 다를 수 있어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**두 원, 변의 개수가 같은 두 정다각형, 두 직각이등변삼각형**은 항상 닮은 도형이에요. 모양이 한 가지뿐이기 때문이에요.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "각만 같다고 닮음은 아니에요",
          md: "사각형은 대응각의 크기가 모두 같아도 닮음이 아닐 수 있어요. 닮음이 되려면 **대응변의 길이의 비도 일정**해야 해요. (삼각형은 사정이 조금 달라요. 다음 개념에서 알아봐요.)",
        },
      ],
    },
    {
      id: "solids-and-maps",
      title: "입체도형과 지도 속의 닮음",
      blocks: [
        {
          type: "text",
          md: `입체도형도 일정한 비율로 확대하거나 축소하면 닮은 도형이 돼요. 닮은 두 입체도형에서는

- 대응하는 모서리의 길이의 비가 일정하고,
- 대응하는 면은 서로 닮은 도형이에요.

닮은 두 원기둥이나 원뿔에서는 밑면의 반지름의 길이의 비, 높이의 비가 닮음비와 같아요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "닮은 두 원기둥 가, 나가 있어요. 가의 밑면의 반지름은 2 cm, 높이는 6 cm이고, 나의 밑면의 반지름은 3 cm예요. 나의 높이는 몇 cm일까요?",
            answer: 9,
            unit: "cm",
            hints: ["닮음비는 밑면의 반지름의 길이의 비와 같아요.", "$2 : 3 = 6 : (\\text{나의 높이})$"],
            explain: "닮음비가 $2 : 3$이므로 $2 : 3 = 6 : h$에서 $2h = 18$, $h = 9\\text{ cm}$예요.",
          },
        },
        {
          type: "callout",
          tone: "story",
          title: "지도의 축척",
          md: "지도는 실제 땅을 일정한 비율로 줄인 닮은 도형이에요. 축척이 $1 : 50000$인 지도에서 2 cm는 실제로 $2 \\times 50000 = 100000\\text{ (cm)}$, 곧 1 km예요. 건축 모형, 설계도, 사진 확대도 모두 닮음을 써요.",
        },
        {
          type: "reveal",
          label: "더 알아보기: 2배로 확대하면 넓이도 2배일까요?",
          blocks: [
            {
              type: "text",
              md: "한 변이 1 cm인 정사각형을 2배로 확대하면 한 변이 2 cm인 정사각형이 돼요. 넓이는 $1\\text{ cm}^2$에서 $4\\text{ cm}^2$로 **4배**가 돼요. 가로도 2배, 세로도 2배가 되기 때문이에요. 길이의 비와 넓이의 비는 같지 않다는 점만 기억해 두세요.",
            },
          ],
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-same-scale",
      question: "왜 가로만 늘이면 닮음이 아니에요? 그래도 비슷하게 생겼잖아요.",
      answer: [
        {
          type: "text",
          md: "수학에서 '닮음'은 비슷해 보인다는 뜻이 아니라, **확대하거나 축소하면 완전히 포개어진다**는 뜻이에요. 가로만 늘이면 가로 방향 변은 길어지는데 세로 방향 변은 그대로라서 대응변의 길이의 비가 서로 달라져요. 비스듬한 변은 기울기가 바뀌어 각의 크기도 달라져요.",
        },
        { type: "widget", widget: "SimilarFigureScaler", params: { sx: 2, sy: 1, link: false, lock: ["link"] }, caption: "가로 배율만 바꾸면서 변의 길이의 비와 각의 크기를 살펴보세요." },
      ],
      children: [
        {
          id: "why-rect-not-similar",
          question: "직사각형은 가로만 늘여도 각이 전부 $90^\\circ$인데, 왜 닮음이 아니에요?",
          answer: [
            {
              type: "text",
              md: "가로 4, 세로 2인 직사각형을 가로만 2배 하면 가로 8, 세로 2가 돼요. 대응변의 길이의 비가 가로는 $4 : 8 = 1 : 2$, 세로는 $2 : 2 = 1 : 1$로 서로 달라요. 닮음이려면 각뿐 아니라 **모든 대응변의 길이의 비가 같아야** 해요.",
            },
          ],
          children: [
            {
              id: "why-ratio-equal",
              question: "'비가 같다'는 건 정확히 무슨 뜻이에요?",
              answer: [
                {
                  type: "text",
                  md: "두 비의 비율(비의 값)이 같다는 뜻이에요. $4 : 8$의 비율은 $\\frac{4}{8} = \\frac{1}{2}$, $2 : 4$의 비율도 $\\frac{1}{2}$이니 두 비는 같고, $4 : 8 = 2 : 4$처럼 비례식으로 쓸 수 있어요.",
                },
              ],
              leadsTo: "e6-proportion",
            },
          ],
        },
      ],
    },
    {
      id: "why-vs-congruence",
      question: "닮음과 합동은 어떻게 달라요?",
      answer: [
        {
          type: "text",
          md: "합동은 모양과 **크기가 모두** 같아서 그대로 포개어지는 것이고, 닮음은 **모양만** 같아서 확대하거나 축소해야 포개어지는 것이에요. 합동인 두 도형은 닮음비가 $1 : 1$인 닮은 도형이라고 볼 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-order-matters",
          question: "기호로 쓸 때 꼭짓점 순서가 왜 중요해요?",
          answer: [
            {
              type: "text",
              md: "$\\triangle ABC \\backsim \\triangle DEF$라고 쓰면 A와 D, B와 E, C와 F가 짝이라는 약속이에요. 이 순서 덕분에 그림이 없어도 변 $AB$의 대응변이 변 $DE$라는 것을 바로 알 수 있어요. 순서를 아무렇게나 쓰면 어느 변끼리 비를 세워야 할지 알 수 없어요. 합동 기호 $\\equiv$에서 쓰던 약속과 같아요.",
            },
          ],
          leadsTo: "m1-triangle-congruence",
        },
      ],
    },
    {
      id: "why-simplest-ratio",
      question: "닮음비는 왜 가장 간단한 자연수의 비로 나타내요?",
      answer: [
        {
          type: "text",
          md: "$4 : 6$, $8 : 12$, $2 : 3$은 모두 같은 비예요. 그대로 두면 같은 닮음비인지 한눈에 알기 어려우니, 가장 간단한 $2 : 3$으로 통일해서 써요. 길이가 소수나 분수일 때도 마찬가지예요. $1.5 : 2.5$는 $3 : 5$로 나타내요.",
        },
      ],
      children: [
        {
          id: "why-ratio-simplify",
          question: "비의 두 수를 같은 수로 나눠도 왜 같은 비예요?",
          answer: [
            {
              type: "text",
              md: "비의 전항과 후항에 0이 아닌 같은 수를 곱하거나 나누어도 비율은 변하지 않아요. $4 : 6$의 비율 $\\frac{4}{6}$와 $2 : 3$의 비율 $\\frac{2}{3}$는 약분하면 같은 수예요.",
            },
          ],
          leadsTo: "e6-ratio-properties",
        },
      ],
    },
    {
      id: "why-circles-similar",
      question: "왜 원은 모두 닮은 도형이에요?",
      answer: [
        {
          type: "text",
          md: "원의 모양을 정하는 것은 반지름의 길이 하나뿐이에요. 반지름이 2인 원을 1.5배로 확대하면 반지름이 3인 원과 완전히 포개어져요. 어떤 두 원이든 알맞은 배율로 확대하거나 축소하면 포개어지니 항상 닮음이에요.",
        },
      ],
      children: [
        {
          id: "why-regular-polygons",
          question: "정다각형은요? 정오각형끼리도 항상 닮음이에요?",
          answer: [
            {
              type: "text",
              md: "네. 정오각형은 다섯 변의 길이가 모두 같고 한 내각의 크기가 늘 $108^\\circ$예요. 그래서 두 정오각형은 대응각이 모두 같고, 대응변의 길이의 비도 모두 같아요. 다만 정오각형과 정육각형처럼 **변의 개수가 다르면** 닮음이 아니에요.",
            },
          ],
          leadsTo: "m1-polygon-angles",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "corresponding",
      title: "대응변 찾기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$\\triangle ABC \\backsim \\triangle DEF$일 때, 변 $AC$의 대응변은 무엇일까요?",
        choices: ["변 $DE$", "변 $EF$", "변 $DF$", "변 $ED$"],
        answer: 2,
        hints: ["A의 대응점과 C의 대응점을 각각 찾아보세요."],
        explain: "A↔D, C↔F이므로 변 $AC$의 대응변은 변 $DF$예요.",
      },
    },
    {
      id: "find-side",
      title: "닮음비로 변의 길이 구하기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\triangle ABC \\backsim \\triangle DEF$이고 $\\overline{AB} = 8\\text{ cm}$, $\\overline{DE} = 12\\text{ cm}$, $\\overline{EF} = 15\\text{ cm}$예요. $\\overline{BC}$의 길이는 몇 cm일까요?",
        answer: 10,
        unit: "cm",
        hints: ["먼저 닮음비를 가장 간단한 자연수의 비로 나타내 보세요.", "변 BC의 대응변은 변 EF예요."],
        explain: "닮음비는 $8 : 12 = 2 : 3$이에요. $2 : 3 = \\overline{BC} : 15$에서 $3 \\times \\overline{BC} = 30$이므로 $\\overline{BC} = 10\\text{ cm}$예요.",
      },
    },
    {
      id: "make-similar",
      title: "찌그러진 도형 바로잡기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "오른쪽 도형이 세로로만 늘어나 있어요. 배율을 고쳐서 왼쪽 도형과 **닮음비가 2 : 3인 닮은 도형**으로 만들어 보세요. (왼쪽이 2, 오른쪽이 3)",
        widget: "SimilarFigureScaler",
        params: { sx: 1, sy: 2, link: false, lock: ["link", "shape"] },
        goal: (s) => {
          const t = scaler(s);
          return !!t && t.similar && !!t.ratio && t.ratio[0] === 2 && t.ratio[1] === 3;
        },
        hints: ["닮음이 되려면 가로 배율과 세로 배율이 같아야 해요.", "닮음비 2 : 3은 오른쪽 변이 왼쪽 변의 몇 배라는 뜻일까요?"],
        explain: "닮음비가 $2 : 3$이면 오른쪽 도형의 변은 왼쪽의 $\\frac{3}{2} = 1.5$배예요. 가로와 세로를 모두 1.5배로 맞추면 돼요.",
      },
    },
    {
      id: "map-scale",
      title: "지도에서 실제 거리로",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "축척이 $1 : 25000$인 지도에서 학교와 도서관 사이의 거리가 6 cm예요. 실제 거리는 몇 km일까요?",
        answer: 1.5,
        unit: "km",
        hints: ["지도 위 1 cm는 실제로 25000 cm예요.", "1 km = 1000 m = 100000 cm예요."],
        explain: "$6 \\times 25000 = 150000\\text{ (cm)}$이고, $150000\\text{ cm} = 1500\\text{ m} = 1.5\\text{ km}$예요.",
      },
    },
    {
      id: "always-similar-set",
      title: "항상 닮은 도형 고르기",
      level: 2,
      question: {
        kind: "choice",
        prompt: `다음 중 **항상** 닮은 도형인 것만 모두 고른 것은 무엇일까요?

ㄱ. 두 정삼각형  ㄴ. 두 직사각형  ㄷ. 두 원  ㄹ. 두 이등변삼각형  ㅁ. 두 직각이등변삼각형`,
        choices: ["ㄱ, ㄷ", "ㄱ, ㄷ, ㅁ", "ㄱ, ㄴ, ㄷ", "ㄱ, ㄷ, ㄹ, ㅁ"],
        answer: 1,
        hints: ["모양이 한 가지로 정해지는 도형을 찾아요.", "직각이등변삼각형의 세 각은 늘 $45^\\circ$, $45^\\circ$, $90^\\circ$예요."],
        explain: "정삼각형, 원, 직각이등변삼각형은 모양이 한 가지뿐이라 항상 닮음이에요. 직사각형은 가로와 세로의 비가, 이등변삼각형은 꼭지각의 크기가 서로 다를 수 있어요.",
      },
    },
    {
      id: "perimeter",
      title: "둘레의 길이",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\square ABCD \\backsim \\square EFGH$이고 닮음비가 $3 : 4$예요. $\\square ABCD$의 둘레의 길이가 27 cm일 때, $\\square EFGH$의 둘레의 길이는 몇 cm일까요?",
        answer: 36,
        unit: "cm",
        hints: ["네 변이 모두 같은 비로 늘어나요. 그러면 네 변의 합은 어떻게 될까요?", "$\\square EFGH$의 각 변은 $\\square ABCD$의 대응변의 $\\frac{4}{3}$배예요."],
        explain: "네 변이 각각 $\\frac{4}{3}$배가 되니 그 합인 둘레도 $\\frac{4}{3}$배가 돼요. $27 \\times \\frac{4}{3} = 36\\text{ (cm)}$예요. 닮은 도형에서 둘레의 길이의 비는 닮음비와 같아요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "surprised" }],
      prop: { anim: "M2SimilarPhoto" },
      lines: [{ who: "minseo", text: "똑같이 2칸씩 더했더니 얼굴이 길쭉해졌어. 더하는 게 아니라 같은 수를 곱해야 했구나!" }],
    },
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "happy" }, { who: "harin", mood: "proud" }],
      lines: [
        { who: "doyun", text: "모서리 손잡이는 가로와 세로를 똑같은 배율로 늘여 준 거였네." },
        { who: "harin", text: "일정한 비율로 늘였으니까, 두 사진은 닮은 도형이야!" },
      ],
    },
  ],
  summary: {
    picture: { anim: "M2SimilarPhoto" },
    line: "닮은 도형은 대응변의 길이의 비가 일정하고, 대응각의 크기가 각각 같아요.",
  },
};

export default lesson;
