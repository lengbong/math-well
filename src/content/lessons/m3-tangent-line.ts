/**
 * 원의 접선(중3 원의 성질).
 * 위젯: CircleTangentTouch(직선을 옮기고 돌려 원에 접하는 순간을 찾고, 원 밖의 점에서 그은 두 접선과 삼각형의 내접원을 살핀다)
 */
import type { Lesson } from "@/content/types";
import type { CircleTangentTouchState } from "@/widgets/CircleTangentTouch";

const tt = (s: unknown): CircleTangentTouchState | null => (s && typeof s === "object" && "tangent" in s ? (s as CircleTangentTouchState) : null);

const lesson: Lesson = {
  conceptId: "m3-tangent-line",

  hook: {
    title: "바퀴는 도로에 어떻게 닿을까?",
    comic: [
      {
        scene: "street",
        narration: "자전거를 타고 가다 잠깐 멈춘 길",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "thinking" }],
        lines: [
          { who: "doyun", text: "바퀴는 둥글고 도로는 곧아서, 닿는 곳은 딱 한 점이야." },
          { who: "harin", text: "그 점으로 뻗은 바퀴살은 도로와 어떤 각을 이룰까?" },
        ],
        prop: { item: "bicycle" },
      },
      {
        scene: "street",
        actors: [{ who: "junho", mood: "neutral", pose: "point" }, { who: "minseo", mood: "thinking", pose: "think" }],
        lines: [
          { who: "junho", text: "바퀴살은 다 비스듬히 뻗어 있잖아. 그것도 60°쯤\u00a0되겠네." },
          { who: "minseo", text: "바퀴가 조금만 굴러도 바퀴살이 다 도는데, 그때도 60°일까?" },
        ],
      },
      {
        scene: "street",
        actors: [{ who: "junho", mood: "worried", pose: "think" }, { who: "pago", mood: "neutral", pose: "point" }],
        lines: [
          { who: "junho", kind: "think", text: "구를 때마다 각이 바뀌나…" },
          { who: "pago", text: "도로에 닿는 점을 향한 바퀴살은 도로와 몇\u00a0도를 이룰까요?" },
        ],
      },
    ],
    md: "원 위의 점 T를 지나는 직선의 손잡이를 끌어 돌려 보세요. 직선이 원과 **T 한 점에서만** 만나는 순간, 직선과 반지름 OT가 이루는 각은 몇 도인가요?",
    widget: { widget: "CircleTangentTouch", params: { mode: "pivot" } },
  },

  steps: [
    {
      id: "position",
      title: "원과 직선의 위치 관계",
      blocks: [
        {
          type: "text",
          md: "원과 직선은 만나는 점의 개수에 따라 세 가지로 나뉘어요. 점 H를 위아래로 끌어 직선을 옮기면서, 원과 만나는 점이 몇 개인지 세어 보세요. 개수가 바뀌는 순간 **중심과 직선 사이의 거리** $\\overline{OH}$는 얼마인가요?",
        },
        {
          type: "widget",
          widget: "CircleTangentTouch",
          params: { mode: "slide", h: 1.5 },
          caption: "만나는 점이 2개 → 1개 → 0개로 바뀌는 순간을 찾아보세요. 그때 OH와 반지름을 비교해 보세요.",
        },
        {
          type: "text",
          md: "원과 직선이 **한 점에서 만날 때** 직선이 원에 **접한다**고 해요. 이 직선을 원의 **접선**, 만나는 점을 **접점**이라고 해요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "반지름의 길이가 5 cm인 원의 중심에서 직선 $l$까지의 거리가 5 cm예요. 원과 직선 $l$은 어떻게 만날까요?",
            choices: ["서로 다른 두 점에서 만나요", "한 점에서 만나요(접해요)", "만나지 않아요", "알 수 없어요"],
            answer: 1,
            hints: ["위젯에서 OH가 반지름과 같았을 때 만나는 점은 몇 개였나요?"],
            explain: "중심과 직선 사이의 거리가 반지름과 같으면 원과 직선은 한 점에서 만나요. 곧 직선 $l$은 원의 접선이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "거리로 보는 위치 관계",
          md: `반지름을 $r$, 중심과 직선 사이의 거리를 $d$라고 하면

- $d < r$: 서로 다른 두 점에서 만나요
- $d = r$: 한 점에서 만나요(접해요)
- $d > r$: 만나지 않아요`,
        },
      ],
    },
    {
      id: "perpendicular",
      title: "접선은 반지름에 수직이에요",
      blocks: [
        {
          type: "text",
          md: "원 위의 점 T를 지나는 직선은 대개 원과 한 점 S에서 더 만나요. 직선을 돌리면 S가 T에 가까워지다가, 어느 순간 T와 겹쳐 사라져요. 그 순간이 직선이 원에 접하는 순간이에요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "손잡이를 끌어 직선이 원에 **접하게** 만들어 보세요. 그때 직선과 반지름 OT가 이루는 각을 확인해요.",
            widget: "CircleTangentTouch",
            params: { mode: "pivot", angle: 25 },
            goal: (s) => {
              const t = tt(s);
              return !!t && t.mode === "pivot" && t.tangent;
            },
            hints: ["다른 교점 S가 T에 가까워지는 쪽으로 직선을 돌려 보세요.", "TS가 0이 되는 순간, 직선과 OT가 이루는 각을 보세요."],
            explain: "S가 T와 겹쳐 원과 한 점에서만 만나는 순간, 직선과 반지름 OT가 이루는 각은 **90°**예요. 원의 접선은 접점을 지나는 반지름에 수직이에요.",
          },
        },
        {
          type: "anim",
          anim: "M3TangentSqueeze",
          caption: "직선을 돌려 S를 T에 가깝게 할 때, 중심에서 현에 내린 수선이 어떻게 되는지 봐요.",
        },
        {
          type: "check",
          key: "perpendicular.2",
          question: {
            kind: "numeric",
            prompt: "점 P에서 원 O에 그은 접선의 접점이 T예요. $\\angle TOP = 58^\\circ$일 때 $\\angle OPT$는 몇 도일까요?",
            answer: 32,
            unit: "°",
            hints: ["접선 PT와 반지름 OT가 이루는 각 $\\angle OTP$는 몇 도인가요?", "$\\triangle OTP$의 세 내각의 합을 이용해요."],
            explain: "접선은 접점을 지나는 반지름에 수직이라 $\\angle OTP = 90^\\circ$예요. $\\angle OPT = 180^\\circ - 90^\\circ - 58^\\circ = 32^\\circ$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "원의 **접선은 그 접점을 지나는 반지름에 수직**이에요. 거꾸로, 원 위의 한 점에서 반지름에 수직인 직선을 그으면 그 직선이 접선이에요.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "어느 반지름과 수직일까",
          md: "접선과 수직인 것은 **접점을 지나는** 반지름 하나뿐이에요. 원의 다른 반지름이나, 중심과 원 밖의 점을 이은 선분과는 수직이 아니에요.",
        },
      ],
    },
    {
      id: "two-tangents",
      title: "원 밖의 한 점에서 그은 두 접선",
      blocks: [
        {
          type: "text",
          md: "원 밖의 점 P에서는 원에 접선을 **두 개** 그을 수 있어요. 두 접점을 A, B라고 할 때, 선분 PA의 길이를 **점 P에서 원 O에 그은 접선의 길이**라고 해요. P를 여기저기 옮기며 $\\overline{PA}$와 $\\overline{PB}$를 비교해 보세요.",
        },
        {
          type: "widget",
          widget: "CircleTangentTouch",
          params: { mode: "external", P: [6, 1], lock: ["radii"] },
          caption: "P를 원에 가까이, 멀리, 위아래로 옮겨 보세요. PA와 PB가 달라지는 때가 있나요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "반지름의 길이가 3 cm인 원 O의 중심에서 5 cm 떨어진 점 P에서 원에 접선을 그었어요. 접선의 길이 $\\overline{PA}$는 몇 cm일까요?",
            answer: 4,
            unit: "cm",
            hints: ["반지름 OA를 그으면 $\\angle OAP$는 몇 도인가요?", "직각삼각형 OAP에서 빗변은 OP예요. 피타고라스 정리를 써 보세요."],
            explain: "$\\angle OAP = 90^\\circ$이므로 $\\overline{PA}^2 = 5^2 - 3^2 = 16$, $\\overline{PA} = 4\\text{ cm}$예요. 위젯에서 P를 (4, 3)이나 (5, 0)에 놓으면 확인할 수 있어요.",
          },
        },
        {
          type: "anim",
          anim: "M3TangentKiteFold",
          caption: "반지름 OA, OB와 선분 OP를 그은 뒤, OP를 따라 접어 PA와 PB를 겹쳐 봐요.",
        },
        {
          type: "check",
          key: "two-tangents.see",
          question: {
            kind: "numeric",
            prompt: "반지름의 길이가 4 cm인 원 O에 그림처럼 점 P에서 두 접선을 그었더니 $\\overline{PA} = 9\\text{ cm}$였어요. 사각형 PAOB의 둘레의 길이는 몇 cm일까요?",
            answer: 26,
            unit: "cm",
            hints: ["OP를 따라 접었을 때 PA와 꼭 겹친 선분은 무엇이었나요?", "$\\overline{OA}$와 $\\overline{OB}$는 원에서 무엇인가요?"],
            explain: "두 접선의 길이는 같으니 $\\overline{PB} = \\overline{PA} = 9\\text{ cm}$이고, 반지름이니 $\\overline{OA} = \\overline{OB} = 4\\text{ cm}$예요. 둘레는 $9 + 9 + 4 + 4 = 26\\text{ (cm)}$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "원 밖의 한 점에서 그 원에 그은 **두 접선의 길이는 같아요.** $\\overline{PA} = \\overline{PB}$",
        },
      ],
    },
    {
      id: "why-equal",
      title: "왜 두 접선의 길이가 같을까요",
      blocks: [
        {
          type: "text",
          md: "반지름 OA, OB와 선분 OP를 그어요. 접선은 반지름에 수직이니 $\\triangle PAO$와 $\\triangle PBO$는 직각삼각형이에요. 두 삼각형에서",
        },
        {
          type: "math",
          tex: "\\begin{gathered} \\angle PAO = \\angle PBO = 90^\\circ \\\\ \\overline{OA} = \\overline{OB}\\ (\\text{반지름}) \\\\ \\overline{OP}\\text{는 공통} \\end{gathered}",
        },
        {
          type: "text",
          md: "이므로 $\\triangle PAO \\equiv \\triangle PBO$(RHS 합동)이고 $\\overline{PA} = \\overline{PB}$예요. 덤으로 $\\angle APO = \\angle BPO$, 곧 OP는 $\\angle APB$를 이등분해요.",
        },
        {
          type: "widget",
          widget: "CircleTangentTouch",
          params: { mode: "external", P: [6, 0], radii: true, angles: true },
          caption: "P를 옮기며 ∠APB와 ∠AOB를 더해 보세요. 합은 언제나 얼마인가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "점 P에서 원 O에 그은 두 접선의 접점이 A, B예요. $\\angle APB = 70^\\circ$일 때 $\\angle AOB$는 몇 도일까요?",
            answer: 110,
            unit: "°",
            hints: ["사각형 PAOB에서 $\\angle PAO$와 $\\angle PBO$는 몇 도인가요?", "사각형의 네 내각의 합은 360°예요."],
            explain: "사각형 PAOB에서 $\\angle PAO = \\angle PBO = 90^\\circ$이므로 $\\angle AOB = 360^\\circ - 90^\\circ - 90^\\circ - 70^\\circ = 110^\\circ$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "두 접선과 두 반지름이 만드는 사각형 PAOB에서 $\\angle APB + \\angle AOB = 180^\\circ$예요.",
        },
      ],
    },
    {
      id: "incircle",
      title: "삼각형의 내접원과 접선의 길이",
      blocks: [
        {
          type: "text",
          md: "삼각형의 세 변이 모두 원에 접하면 그 원이 **내접원**이에요(중2에서 배웠어요). 삼각형의 꼭짓점은 모두 원 밖의 점이니, 꼭짓점마다 **같은 길이의 접선이 두 개씩** 있어요. 접점을 끌어 삼각형 모양을 바꾸며 확인해 보세요.",
        },
        {
          type: "widget",
          widget: "CircleTangentTouch",
          params: { mode: "polygon", sides: 3 },
          caption: "같은 색 두 선분의 길이를 비교해 보세요. 삼각형 모양이 바뀌어도 그런가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\triangle ABC$의 내접원이 변 AB, BC, CA와 각각 점 P, Q, R에서 접해요. $\\overline{AB} = 7$, $\\overline{BC} = 8$, $\\overline{CA} = 9$일 때 $\\overline{AP}$의 길이는 얼마일까요?",
            answer: 4,
            hints: [
              "$\\overline{AP} = \\overline{AR} = x$, $\\overline{BP} = \\overline{BQ} = y$, $\\overline{CQ} = \\overline{CR} = z$로 놓아 보세요.",
              "세 변의 길이를 $x$, $y$, $z$로 나타내고 모두 더하면 $x + y + z$가 나와요.",
            ],
            explain: "$x + y = 7$, $y + z = 8$, $z + x = 9$예요. 세 식을 더하면 $2(x + y + z) = 24$, $x + y + z = 12$예요. 그래서 $\\overline{AP} = x = 12 - 8 = 4$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "내접원이 있는 삼각형에서는 **한 꼭짓점에서 두 접점까지의 거리가 같아요.** 그래서 세 변을 같은 길이의 조각 세 쌍으로 나눠 생각하면 길이를 구할 수 있어요.",
        },
        {
          type: "reveal",
          label: "더 알아보기: 원에 외접하는 사각형",
          blocks: [
            {
              type: "text",
              md: "네 변이 모두 원에 접하는 사각형 ABCD에서도 꼭짓점마다 같은 길이의 접선 조각이 두 개씩 있어요. 그 여덟 조각을 마주 보는 두 변끼리 모아 보면 어떻게 될까요?",
            },
            { type: "widget", widget: "CircleTangentTouch", params: { mode: "polygon", sides: 4 }, caption: "접점을 끌어 보세요. AB + CD와 BC + DA는 늘 어떤가요?" },
            {
              type: "text",
              md: "$\\overline{AB} + \\overline{CD}$와 $\\overline{BC} + \\overline{DA}$에는 네 꼭짓점의 조각이 하나씩 똑같이 들어가요. 그래서 원에 외접하는 사각형에서는 **마주 보는 두 변의 길이의 합이 같아요.**",
            },
          ],
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-perpendicular",
      question: "접선은 왜 반지름과 꼭 수직이에요? 조금 기울어지면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "직선 $l$이 점 T에서 원에 접하는데 OT와 수직이 **아니라고** 해 봐요. 중심 O에서 $l$에 수선을 내리면 그 발 H는 T가 아닌 다른 점이에요. 이제 $l$ 위에서 H를 사이에 두고 T의 반대쪽에 $\\overline{HT'} = \\overline{HT}$인 점 T′을 잡으면, $\\overline{OT'} = \\overline{OT}$라서 T′도 원 위에 있어요. 그러면 $l$은 원과 두 점 T, T′에서 만나니 접선이 아니에요. 그래서 접선은 OT와 수직일 수밖에 없어요.",
        },
      ],
      children: [
        {
          id: "why-t-prime-on-circle",
          question: "T′도 원 위에 있다는 건 어떻게 알아요?",
          answer: [
            {
              type: "text",
              md: "$\\triangle OHT$와 $\\triangle OHT'$에서 $\\overline{HT} = \\overline{HT'}$, $\\angle OHT = \\angle OHT' = 90^\\circ$, $\\overline{OH}$는 공통이에요. SAS 합동이라 $\\overline{OT'} = \\overline{OT}$, 곧 T′도 중심에서 반지름만큼 떨어져 있어요.",
            },
          ],
          leadsTo: "m1-triangle-congruence",
        },
        {
          id: "why-perpendicular-shortest",
          question: "다르게 설명할 수도 있어요?",
          answer: [
            {
              type: "text",
              md: "거리로 볼 수도 있어요. 접선 위의 점 중 T만 원 위에 있고 나머지는 모두 원 밖에 있으니, 접선 위의 점 가운데 중심에 가장 가까운 점은 T예요. 한 점에서 직선까지 가장 짧은 길은 **수선**이니 OT는 접선에 수직이에요.",
            },
          ],
          leadsTo: "m1-points-lines-angles",
        },
      ],
    },
    {
      id: "why-two-tangents",
      question: "원 밖의 점에서 그을 수 있는 접선은 왜 딱 두 개예요?",
      answer: [
        {
          type: "text",
          md: "접점 A는 $\\angle OAP = 90^\\circ$인 점이어야 해요. 그림은 직선 OP를 기준으로 위아래가 똑같아서, 위쪽에 그런 점이 하나 있으면 아래쪽에도 똑같이 하나 있어요. 그래서 접선은 OP에 대해 대칭인 두 개예요. 원 위의 점에서는 접선이 하나, 원 안의 점에서는 하나도 없어요.",
        },
      ],
      children: [
        {
          id: "why-no-tangent-inside",
          question: "원 안의 점에서는 왜 접선을 그을 수 없어요?",
          answer: [
            {
              type: "text",
              md: "원 안의 점 Q를 지나는 직선을 아무거나 그어 봐요. 중심에서 그 직선까지의 거리는 $\\overline{OQ}$보다 길 수 없고, $\\overline{OQ}$는 반지름보다 짧아요. 거리가 반지름보다 짧으니 그 직선은 늘 원과 두 점에서 만나요.",
            },
          ],
          leadsTo: "m1-points-lines-angles",
        },
      ],
    },
    {
      id: "why-sum-180",
      question: "∠APB와 ∠AOB를 더하면 왜 항상 180°예요?",
      answer: [
        {
          type: "text",
          md: "사각형 PAOB의 네 내각의 합은 360°예요. 그중 접점에서의 두 각 $\\angle PAO$, $\\angle PBO$가 각각 90°이니, 남은 두 각 $\\angle APB + \\angle AOB$는 $360^\\circ - 180^\\circ = 180^\\circ$예요.",
        },
      ],
      children: [
        {
          id: "why-quad-360",
          question: "사각형의 내각의 합이 360°인 건 왜예요?",
          answer: [
            {
              type: "text",
              md: "대각선 하나를 그으면 사각형이 삼각형 두 개로 나뉘어요. 삼각형 하나의 내각의 합이 180°이니 두 개면 360°예요.",
            },
          ],
          leadsTo: "m1-polygon-angles",
        },
      ],
    },
    {
      id: "why-incircle-pairs",
      question: "삼각형의 내접원 문제에서 왜 같은 길이가 짝으로 나와요?",
      answer: [
        {
          type: "text",
          md: "꼭짓점 A에서 보면 변 AB와 변 AC는 둘 다 내접원에 접하는 직선이에요. 곧 A는 원 밖의 점이고, $\\overline{AP}$와 $\\overline{AR}$은 A에서 그은 두 접선의 길이예요. 그래서 같아요. B와 C에서도 똑같아서 같은 길이가 세 쌍 생겨요.",
        },
      ],
      children: [
        {
          id: "why-incenter-tangent",
          question: "내접원의 중심은 어떻게 찾았었죠?",
          answer: [
            {
              type: "text",
              md: "내접원의 중심은 세 변에서 같은 거리에 있는 점, 곧 세 내각의 이등분선이 만나는 **내심**이에요. 앞에서 본 것처럼 OP가 $\\angle APB$를 이등분하는 것과 같은 이야기예요.",
            },
          ],
          leadsTo: "m2-circumcenter-incenter",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "tangent-length",
      title: "접선의 길이",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "반지름의 길이가 5 cm인 원 O 밖의 점 P에서 원에 그은 접선의 접점이 A예요. $\\overline{OP} = 13\\text{ cm}$일 때 $\\overline{PA}$는 몇 cm일까요?",
        answer: 12,
        unit: "cm",
        hints: ["$\\angle OAP$의 크기부터 생각해 보세요."],
        explain: "접선은 반지름에 수직이라 $\\angle OAP = 90^\\circ$예요. $\\overline{PA}^2 = 13^2 - 5^2 = 144$이므로 $\\overline{PA} = 12\\text{ cm}$예요.",
      },
    },
    {
      id: "angle-aob",
      title: "두 접선이 만드는 각",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "점 P에서 원 O에 그은 두 접선의 접점이 A, B예요. $\\angle APB = 48^\\circ$일 때 $\\angle AOB$는 몇 도일까요?",
        answer: 132,
        unit: "°",
        hints: ["사각형 PAOB에서 직각인 각은 어디인가요?"],
        explain: "$\\angle PAO = \\angle PBO = 90^\\circ$이므로 $\\angle AOB = 360^\\circ - 180^\\circ - 48^\\circ = 132^\\circ$예요.",
      },
    },
    {
      id: "make-length-4",
      title: "접선의 길이를 4로",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "반지름이 3인 원이에요. 점 P를 옮겨 접선의 길이 $\\overline{PA}$가 정확히 4가 되게 해 보세요.",
        widget: "CircleTangentTouch",
        params: { mode: "external", P: [6, 1] },
        goal: (s) => {
          const t = tt(s);
          return !!t && t.mode === "external" && Math.abs(t.PA - 4) < 1e-3;
        },
        hints: ["$\\overline{PA}^2 + 3^2 = \\overline{OP}^2$이에요. $\\overline{PA} = 4$이려면 $\\overline{OP}$는 얼마여야 하나요?", "중심에서 5만큼 떨어진 격자점을 찾아보세요. (5, 0) 말고도 있어요."],
        explain: "$\\overline{OP}^2 = 4^2 + 3^2 = 25$, 곧 $\\overline{OP} = 5$인 곳이면 어디든 돼요. (5, 0), (4, 3), (3, −4)처럼 중심에서 5만큼 떨어진 점은 모두 중심이 O인 한 원 위에 있어요.",
      },
    },
    {
      id: "incircle-piece",
      title: "내접원과 세 변",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\triangle ABC$의 내접원이 변 AB, BC, CA와 각각 점 P, Q, R에서 접해요. $\\overline{AB} = 9$, $\\overline{BC} = 11$, $\\overline{CA} = 8$일 때 $\\overline{BQ}$의 길이는 얼마일까요?",
        figure: {
          anim: "M3FigTangentialPolygon",
          params: { sides: 3 },
          alt: "삼각형 ABC 안에 세 변에 모두 닿는 원이 있어요. 원은 변 AB와 점 P에서, 아래쪽 변 BC와 점 Q에서, 변 CA와 점 R에서 닿아요. 변 AB의 길이는 9, 변 BC의 길이는 11, 변 CA의 길이는 8이라고 적혀 있고, 선분 BQ에 물음표가 표시돼 있어요.",
        },
        answer: 6,
        hints: ["한 꼭짓점에서 두 접점까지의 거리는 같아요. 세 쌍의 길이를 $x$, $y$, $z$로 놓아 보세요.", "$x + y + z$는 세 변의 길이의 합의 절반이에요."],
        explain: "$\\overline{AP} = \\overline{AR} = x$, $\\overline{BP} = \\overline{BQ} = y$, $\\overline{CQ} = \\overline{CR} = z$라고 하면 $x + y = 9$, $y + z = 11$, $z + x = 8$이에요. 더하면 $x + y + z = 14$이므로 $\\overline{BQ} = y = 14 - 8 = 6$이에요.",
      },
    },
    {
      id: "circumscribed-quad",
      title: "원에 외접하는 사각형",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "네 변이 모두 원 O에 접하는 사각형 ABCD에서 $\\overline{AB} = 8$, $\\overline{BC} = 11$, $\\overline{CD} = 10$이에요. $\\overline{DA}$의 길이는 얼마일까요?",
        figure: {
          anim: "M3FigTangentialPolygon",
          params: { sides: 4 },
          alt: "사각형 ABCD 안에 네 변에 모두 닿는 원 O가 있어요. A는 왼쪽 위, B는 왼쪽 아래, C는 오른쪽 아래, D는 오른쪽 위에 있어요. 변 AB의 길이는 8, 변 BC의 길이는 11, 변 CD의 길이는 10이라고 적혀 있고, 변 DA에 물음표가 표시돼 있어요.",
        },
        answer: 7,
        hints: ["꼭짓점마다 같은 길이의 접선 조각이 두 개씩 있어요.", "$\\overline{AB} + \\overline{CD}$와 $\\overline{BC} + \\overline{DA}$에는 같은 조각들이 들어가요."],
        explain: "네 꼭짓점에서 그은 접선의 길이를 $a$, $b$, $c$, $d$라고 하면 $\\overline{AB} + \\overline{CD} = (a + b) + (c + d)$, $\\overline{BC} + \\overline{DA} = (b + c) + (d + a)$로 같아요. 그래서 $8 + 10 = 11 + \\overline{DA}$, $\\overline{DA} = 7$이에요.",
      },
    },
    {
      id: "third-tangent-perimeter",
      title: "세 번째 접선과 둘레",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "점 P에서 원 O에 그은 두 접선의 접점이 A, B이고 $\\overline{PA} = 8\\text{ cm}$예요. 호 AB 위의 점 C(원에서 P에 가까운 쪽)에서 원에 접선을 그어 $\\overline{PA}$, $\\overline{PB}$와 만나는 점을 각각 D, E라고 할 때, $\\triangle PDE$의 둘레의 길이는 몇 cm일까요?",
        figure: {
          anim: "M3FigThirdTangent",
          alt: "원 O의 왼쪽 바깥에 점 P가 있고, P에서 원에 그은 두 접선이 위쪽 접점 A와 아래쪽 접점 B에서 원에 닿아요. P에 가까운 쪽 호 AB 위의 점 C에서 그은 접선이 선분 PA와 점 D에서, 선분 PB와 점 E에서 만나요. PA의 길이는 8 cm라고 적혀 있고, 삼각형 PDE가 굵게 칠해져 있어요.",
        },
        answer: 16,
        unit: "cm",
        hints: [
          "점 D도 원 밖의 점이에요. D에서 원에 그은 두 접선은 무엇과 무엇인가요?",
          "$\\overline{DE} = \\overline{DC} + \\overline{CE}$로 나눠서 각각 같은 길이의 선분으로 바꿔 보세요.",
        ],
        explain: "D에서 그은 두 접선이므로 $\\overline{DC} = \\overline{DA}$, E에서 그은 두 접선이므로 $\\overline{EC} = \\overline{EB}$예요. 그래서 둘레는 $\\overline{PD} + \\overline{DC} + \\overline{CE} + \\overline{EP} = (\\overline{PD} + \\overline{DA}) + (\\overline{EB} + \\overline{EP}) = \\overline{PA} + \\overline{PB} = 8 + 8 = 16\\text{ (cm)}$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "street",
      actors: [{ who: "junho", mood: "surprised", pose: "point" }, { who: "minseo", mood: "happy" }],
      lines: [
        { who: "junho", text: "60°가 아니라 딱 90°네! 바퀴가 굴러도, 닿는\u00a0점의 바퀴살은 늘 그래." },
        { who: "minseo", text: "도로가 접선이니까. 접선은 접점을 지나는 반지름에 수직이야." },
      ],
    },
    {
      scene: "street",
      actors: [{ who: "doyun", mood: "happy" }, { who: "harin", mood: "happy", pose: "point" }],
      lines: [
        { who: "doyun", text: "그럼 작은 킥보드 바퀴도, 커다란 버스 바퀴도 90°겠다." },
        { who: "harin", text: "원이 크든 작든 접점에서는 언제나 직각이구나!" },
      ],
    },
  ],
  summary: {
    picture: { anim: "M3TangentSqueeze" },
    tex: "\\begin{gathered} \\overline{OT} \\perp (\\text{접선}) \\\\ \\overline{PA} = \\overline{PB} \\end{gathered}",
    line: "접선은 접점을 지나는 반지름에 수직이고, 원 밖의 한 점에서 그은 두 접선의 길이는 같아요.",
  },
};

export default lesson;
