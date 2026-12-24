/**
 * 삼수선 정리(고3 기하, 공간도형).
 * 레슨 내내 쓰는 그림: 가로등과 연석. 가로등 꼭대기 P(주황), 밑동 O, 바닥 위의 연석 l(파랑),
 * 연석 위의 점 H. 세 수선 = 주황 PO(바닥에 수직), 초록 OH, 분홍 PH.
 * 초록이 l에 수직이 되는 순간 분홍도 l에 수직이 된다. 삼각형 POH는 늘 O에서 직각.
 * 위젯: H3SpaceThreePerp
 */
import type { Lesson } from "@/content/types";
import type { H3SpaceThreePerpState } from "@/widgets/H3SpaceThreePerp";

const st = (s: unknown): H3SpaceThreePerpState | null => (s && typeof s === "object" && "angPH" in s ? (s as H3SpaceThreePerpState) : null);

const lesson: Lesson = {
  conceptId: "h3-three-perpendiculars",

  hook: {
    title: "가로등에서 연석까지 가장 짧은 줄",
    md: "아래 그림에서 분홍 줄 PH의 끝 H를 연석(파랑 $l$)을 따라 옮겨 보세요. 줄이 가장 짧아지는 곳에서 무슨 일이 일어나는지 보세요.",
    widget: { widget: "H3SpaceThreePerp", params: { t: 3, angles: false } },
    comic: [
      {
        scene: "street",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin" }],
        lines: [
          { who: "doyun", text: "축제 전구 줄을 가로등 꼭대기 P에서 연석까지 맬 거야." },
          { who: "harin", text: "줄이 모자라. 가장 짧게 매야 해." },
        ],
        prop: { anim: "H3StreetlampRope", t: 0 },
      },
      {
        scene: "street",
        actors: [{ who: "junho", mood: "neutral", pose: "point" }, { who: "minseo", mood: "neutral" }],
        lines: [
          { who: "junho", text: "밑동 O에서 가장 가까운 점은 바닥 얘기잖아. 줄은 비스듬하니까 따로 찾아야 해." },
          { who: "minseo", text: "가로등 높이는 어디에 묶어도 똑같은데, 정말 따로일까?" },
        ],
      },
      {
        scene: "street",
        actors: [{ who: "doyun", mood: "worried" }, { who: "pago", mood: "neutral" }],
        lines: [
          { who: "doyun", text: "한\u00a0뼘씩 옮기며 다 재 볼 시간은 없는데…" },
          { who: "pago", text: "줄을 연석의 어느 점에 묶어야 가장 짧을까요?" },
        ],
      },
    ],
  },

  steps: [
    {
      id: "right-at-O",
      title: "가로등 밑동 O는 언제나 직각",
      blocks: [
        {
          type: "widget",
          widget: "H3SpaceThreePerp",
          params: { t: 2, angles: false },
          caption: "H를 어디로 옮겨도 O에 있는 주황 직각 표시는 그대로예요. 주황 PO, 초록 OH, 분홍 PH의 길이를 보세요.",
        },
        {
          type: "text",
          md: `가로등 PO는 바닥에 수직이에요. 앞에서 배웠듯이 바닥에 수직인 직선은 **바닥 위의 모든 직선과 수직**이에요. 초록 OH도 바닥 위의 직선이니 $\\angle POH = 90^\\circ$예요.

그래서 연한 주황으로 칠한 삼각형 POH는 H가 어디에 있든 **O에서 직각인 직각삼각형**이에요. 피타고라스 정리로 $PH^2 = PO^2 + OH^2$이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "가로등의 높이 $PO = 4$, 밑동에서 연석 위의 점 H까지 $OH = 3$이에요. 줄 PH의 길이는 얼마일까요?",
            answer: 5,
            hints: ["삼각형 POH는 O에서 직각이에요.", "$PH^2 = 4^2 + 3^2$이에요."],
            explain: "$\\angle POH = 90^\\circ$이므로 $PH = \\sqrt{4^2 + 3^2} = \\sqrt{25} = 5$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$PO \\perp \\alpha$이면 $\\alpha$ 위의 어떤 점 H에 대해서도 $\\angle POH = 90^\\circ$, $PH^2 = PO^2 + OH^2$.",
        },
      ],
    },
    {
      id: "theorem",
      title: "초록이 수직이 되면 분홍도 수직",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "H를 옮겨 초록 OH가 연석 $l$과 **수직**이 되게 해 보세요. 그때 분홍 PH와 $l$이 이루는 각은 몇 도가 되나요?",
            widget: "H3SpaceThreePerp",
            params: { t: 2.5 },
            goal: (s) => {
              const t = st(s);
              return !!t && t.perp;
            },
            hints: ["값 표시줄에서 초록 OH와 $l$이 이루는 각을 보며 $90^\\circ$에 가까워지는 쪽으로 옮겨요.", "O에서 $l$에 가장 가까운 점이 어디인지 생각해 보세요."],
            explain: "H가 O에서 $l$에 내린 수선의 발에 오면 $OH \\perp l$이고, 바로 그때 $PH \\perp l$도 돼요. 이때 PH의 길이도 가장 짧아요.",
          },
        },
        {
          type: "anim",
          anim: "H3StreetlampRope",
          caption: "줄이 가장 짧아지는 곳을 찾고, 거기서 줄이 왜 연석과 수직인지 따라가 보세요.",
        },
        {
          type: "check",
          key: "theorem.see",
          question: {
            kind: "choice",
            prompt: "밑동 O와 연석 $l$은 그대로 두고, 가로등만 두 배 높은 것으로 바꿨어요. 이제 줄 PH가 가장 짧아지는 점은 연석의 어디일까요?",
            choices: ["바꾸기 전보다 O에서 더 먼 점", "가로등 높이를 알아야 정할 수 있어요", "바꾸기 전과 같은 점"],
            answer: 2,
            hints: ["$PH^2 = PO^2 + OH^2$에서 가로등을 바꾸면 달라지는 것은 어느 쪽인가요?", "새 가로등에서도 PO는 연석의 어느 점에 묶든 똑같아요. 그러면 PH의 길이는 무엇이 정하나요?"],
            explain: "PO가 길어져도 연석의 어느 점에 묶든 똑같이 더해져요. 그래서 PH가 가장 짧은 곳은 여전히 OH가 가장 짧은 점, 바꾸기 전과 같은 점이에요. 줄의 길이만 전보다 길어져요.",
          },
        },
        {
          type: "text",
          md: `점 P에서 평면에 내린 수선 PO, O에서 직선 $l$에 내린 수선 OH, P에서 $l$에 내린 수선 PH. **수선 세 개**가 한 그림에 모여 있어서 이 성질을 **삼수선 정리**라고 해요.

위젯에서 본 것을 문장으로 쓰면 이래요.`,
        },
        { type: "math", tex: "PO \\perp \\alpha,\\; OH \\perp l \\;\\Rightarrow\\; PH \\perp l" },
        {
          type: "callout",
          tone: "idea",
          title: "삼수선 정리 ①",
          md: "평면 $\\alpha$ 밖의 점 P, $\\alpha$ 위의 직선 $l$, $l$ 위의 점 H, $\\alpha$ 위의 점 O에 대하여 $PO \\perp \\alpha$이고 $OH \\perp l$이면 $PH \\perp l$이에요.",
        },
      ],
    },
    {
      id: "why-works",
      title: "왜 그럴까요: 연석이 주황 삼각형을 뚫어요",
      blocks: [
        {
          type: "widget",
          widget: "H3SpaceThreePerp",
          params: { t: 0, lock: ["t"], angles: false },
          caption: "OH ⊥ l인 상태예요. '높이 PO'를 바꾸고 그림을 돌려 보세요. 주황으로 칠한 삼각형 POH와 파랑 연석은 어떻게 만나나요?",
        },
        {
          type: "text",
          md: `연석 $l$은 두 직선과 수직이에요.

- $l \\perp PO$: PO가 바닥에 수직이니 바닥 위의 $l$과도 수직이에요.
- $l \\perp OH$: 그렇게 H를 잡았어요.

PO와 OH는 O에서 **만나는 두 직선**이고, 둘 다 주황 삼각형이 놓인 평면 POH 위에 있어요. 앞 레슨에서 배운 대로, 평면 위의 만나는 두 직선과 수직이면 그 평면에 수직이에요. 그래서 $l$은 평면 POH에 수직이고, 그 평면 위의 직선 PH와도 수직이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "위 설명에서 '$l$이 평면 POH에 수직'이라고 말하려고 확인한 두 직선은 무엇일까요?",
            choices: ["PO와 OH", "PH와 OH", "PO와 PH", "OH와 $l$"],
            answer: 0,
            hints: ["두 직선 모두 평면 POH 위에 있고, 처음부터 $l$과 수직이라고 알고 있던 것이어야 해요."],
            explain: "$l \\perp PO$(PO가 바닥에 수직), $l \\perp OH$(그렇게 잡음)이고, PO와 OH는 O에서 만나요. 그래서 $l \\perp$ (평면 POH)예요. PH는 이 결론에서 나오는 것이라 처음에 확인할 수는 없어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "삼수선 정리의 속은 앞 레슨의 판정법이에요: $l \\perp PO$, $l \\perp OH$ → $l \\perp$ (평면 POH) → $l \\perp PH$.",
        },
      ],
    },
    {
      id: "converse",
      title: "거꾸로도 성립해요",
      blocks: [
        {
          type: "widget",
          widget: "H3SpaceThreePerp",
          params: { t: -2, lengths: false },
          caption: "이번에는 분홍 PH와 l의 각을 보면서 90°를 만들어 보세요. 그때 초록 OH와 l의 각은요?",
        },
        {
          type: "text",
          md: `분홍을 먼저 수직으로 맞춰도 초록이 함께 수직이 돼요. 삼수선 정리는 세 가지 꼴로 쓸 수 있어요.

- ① $PO \\perp \\alpha$, $OH \\perp l$ 이면 $PH \\perp l$
- ② $PO \\perp \\alpha$, $PH \\perp l$ 이면 $OH \\perp l$
- ③ $PH \\perp l$, $OH \\perp l$, $PO \\perp OH$ 이면 $PO \\perp \\alpha$

③은 가로등이 똑바로 섰는지 확인하는 방법이에요. $l$은 H에서 만나는 두 직선 PH, OH와 수직이니 평면 POH에 수직이고, 그래서 PO와도 수직이에요. 이제 PO는 바닥의 만나는 두 직선 OH, $l$과 수직이니 바닥에 수직이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$PO \\perp \\alpha$이고 $PH \\perp l$이에요. 이것만으로 알 수 있는 것은 무엇일까요?",
            choices: ["$OH \\perp l$", "$PO = OH$", "$PH = OH$", "$PO \\perp PH$"],
            answer: 0,
            hints: ["위의 세 꼴 중 어느 것과 조건이 같은가요?"],
            explain: "②번 꼴이에요. $PO \\perp \\alpha$, $PH \\perp l$이면 $OH \\perp l$이에요. 길이에 대해서는 알 수 없고, $\\angle POH = 90^\\circ$이니 PO와 PH는 수직이 아니에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "③에서 $PO \\perp OH$를 빼면 안 돼요. PO가 비스듬히 기울어 있어도 $PH \\perp l$, $OH \\perp l$은 될 수 있어요. 그러면 O는 수선의 발이 아니에요.",
        },
      ],
    },
    {
      id: "distance",
      title: "공간 속 거리를 직각삼각형으로",
      blocks: [
        {
          type: "widget",
          widget: "H3SpaceThreePerp",
          params: { d: Math.SQRT2, h: 2, t: 1, tMax: 2 },
          caption: "한 모서리가 2인 정육면체에서 E(P 자리)와 대각선 BD(l 자리)라고 생각해 보세요. O는 A이고, O에서 l까지의 거리(가장 짧은 OH)는 √2예요. H를 옮겨 가장 짧은 PH를 찾아보세요.",
        },
        {
          type: "text",
          md: `점과 직선 사이의 거리는 그 점에서 직선에 내린 **수선의 길이**예요. 공간에서는 이 수선을 바로 찾기 어려워요. 삼수선 정리를 쓰면 쉬워요.

1. P에서 평면에 수선의 발 O를 내려요.
2. 평면 위에서 O에서 $l$에 수선의 발 H를 내려요(평면 도형 문제예요).
3. 그러면 $PH \\perp l$이니 거리는 $PH = \\sqrt{PO^2 + OH^2}$이에요.

정육면체 예: E에서 아랫면에 내린 수선의 발은 A, A에서 BD에 내린 수선의 발은 정사각형의 중심 M이에요. $AM = \\sqrt{2}$, $EA = 2$라서 E와 BD 사이의 거리는 $\\sqrt{4 + 2} = \\sqrt{6}$이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "평면 $\\alpha$ 밖의 점 P에서 $\\alpha$에 내린 수선의 발이 O, $PO = 6$이에요. $\\alpha$ 위의 직선 $l$과 O 사이의 거리가 8일 때, 점 P와 직선 $l$ 사이의 거리는 얼마일까요?",
            answer: 10,
            hints: ["O에서 $l$에 내린 수선의 발을 H라 하면 $OH = 8$이에요.", "삼수선 정리로 $PH \\perp l$이에요. $PH^2 = 6^2 + 8^2$이에요."],
            explain: "O에서 $l$에 수선의 발 H를 내리면 $OH = 8$이고, 삼수선 정리로 $PH \\perp l$이에요. 거리는 $PH = \\sqrt{36 + 64} = 10$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "점 P와 직선 $l$ 사이의 거리: $PH = \\sqrt{PO^2 + OH^2}$\nPO = 점과 평면 사이의 거리, OH = 수선의 발 O와 직선 $l$ 사이의 거리",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-name",
      question: "왜 이름이 '삼수선'이에요?",
      answer: [
        {
          type: "text",
          md: "수선이 세 개 나오기 때문이에요. 점 P에서 평면에 내린 수선 PO, 평면 위에서 O에서 직선 $l$에 내린 수선 OH, P에서 $l$에 내린 수선 PH. 이 셋 사이의 관계를 말하는 정리라서 '세 수선의 정리', 곧 삼수선 정리예요.",
        },
      ],
      children: [
        {
          id: "why-foot",
          question: "'수선의 발'은 뭐예요?",
          answer: [
            {
              type: "text",
              md: "한 점에서 직선이나 평면에 수직으로 내린 선이 닿는 점이에요. 가로등의 밑동 O가 꼭대기 P에서 바닥에 내린 수선의 발이에요. 평면에서 점과 직선 사이의 거리를 잴 때도 수선의 발까지의 길이를 썼어요.",
            },
          ],
          leadsTo: "h1-point-line-distance",
        },
      ],
    },
    {
      id: "why-perp-follows",
      question: "왜 OH가 수직이면 PH도 저절로 수직이에요?",
      answer: [
        {
          type: "text",
          md: "연석 $l$이 주황 삼각형이 놓인 평면 POH를 수직으로 뚫고 지나가기 때문이에요. $l$은 PO와도, OH와도 수직이고, 이 두 직선은 O에서 만나요. 그러면 $l$은 평면 POH 전체와 수직이고, 그 평면 위의 PH와도 수직이에요.",
        },
      ],
      children: [
        {
          id: "why-two-lines-again",
          question: "만나는 두 직선과 수직이면 평면과 수직이라는 건 어디서 배웠죠?",
          answer: [
            {
              type: "text",
              md: "바로 앞 레슨 '직선과 평면의 위치 관계'에서 막대를 빨강·파랑 두 직선과 수직으로 맞추면 바닥에 똑바로 선다는 것을 확인했어요.",
            },
          ],
          leadsTo: "h3-space-lines-planes",
        },
      ],
    },
    {
      id: "why-shortest",
      question: "왜 PH ⊥ l일 때 줄이 가장 짧아요?",
      answer: [
        {
          type: "text",
          md: "$PH^2 = PO^2 + OH^2$이고 PO는 바뀌지 않아요. 그러니 OH가 가장 짧을 때 PH도 가장 짧아요. 평면에서 점 O와 직선 $l$을 잇는 가장 짧은 선은 수선 OH예요. 그때 삼수선 정리로 $PH \\perp l$이에요.",
        },
      ],
      children: [
        {
          id: "why-pythagoras",
          question: "피타고라스 정리를 다시 짚어 주세요.",
          answer: [
            {
              type: "text",
              md: "직각삼각형에서 직각을 낀 두 변 위 정사각형 넓이의 합이 빗변 위 정사각형 넓이와 같아요. 삼각형 POH는 O에서 직각이라 $PO^2 + OH^2 = PH^2$이에요.",
            },
          ],
          leadsTo: "m2-pythagorean",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "공간 속 거리를 재는 일은 어렵지만, 삼수선 정리를 쓰면 **평면의 직각삼각형** 문제로 바뀌어요. 지붕 꼭대기에서 처마선까지의 거리, 산꼭대기에서 산기슭 도로까지의 거리처럼 높이와 바닥 거리만 알면 계산할 수 있어요. 다음 레슨 **정사영**에서 두 평면이 이루는 각을 찾을 때도 이 정리를 써요.",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warmup-13",
      title: "몸풀기: 줄의 길이",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "평면 $\\alpha$ 밖의 점 P에서 $\\alpha$에 내린 수선의 발이 O, $PO = 12$예요. O에서 $\\alpha$ 위의 직선 $l$에 내린 수선의 발이 H이고 $OH = 5$예요. 점 P와 직선 $l$ 사이의 거리는 얼마일까요?",
        figure: {
          anim: "H3FigFootLine",
          params: { po: 12, oh: 5 },
          alt: "평면 알파 위에 점 O와 직선 l이 있고, O 바로 위 평면 밖에 점 P가 있어요. P와 O를 이은 선분에 12, O에서 직선 l에 수직으로 그은 선분 OH에 5라고 적혀 있어요. O와 H에 직각 표시가 있어요.",
        },
        answer: 13,
        hints: ["삼수선 정리로 $PH \\perp l$이에요. 그러니 거리는 PH예요.", "$PH^2 = 12^2 + 5^2$이에요."],
        explain: "삼수선 정리로 $PH \\perp l$이라 거리는 PH예요. $PH = \\sqrt{144 + 25} = \\sqrt{169} = 13$이에요.",
      },
    },
    {
      id: "find-foot",
      title: "몸풀기: 가장 짧은 줄 묶기",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "H를 옮겨 분홍 줄 PH가 연석 $l$과 수직이 되게 해 보세요.",
        widget: "H3SpaceThreePerp",
        params: { t: -3 },
        goal: (s) => {
          const t = st(s);
          return !!t && t.perp;
        },
        hints: ["분홍 PH와 $l$이 이루는 각이 커지는 쪽으로 옮겨요.", "PH가 가장 짧아지는 곳이에요."],
        explain: "H가 O에서 $l$에 내린 수선의 발에 오면 $OH \\perp l$이고, 삼수선 정리로 $PH \\perp l$이에요.",
      },
    },
    {
      id: "rope-five",
      title: "줄 길이 5 맞추기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "O에서 연석까지의 거리는 3이에요. 줄 PH가 연석과 **수직**이면서 길이가 정확히 **5**가 되도록 H와 가로등의 높이 PO를 맞춰 보세요.",
        widget: "H3SpaceThreePerp",
        params: { t: 2, h: 2, lock: [] },
        goal: (s) => {
          const t = st(s);
          return !!t && t.perp && t.PH2 === 25;
        },
        hints: ["먼저 H를 옮겨 $PH \\perp l$이 되게 해요. 그때 $OH = 3$이에요.", "$PO^2 + 3^2 = 5^2$이 되는 PO를 찾아요."],
        explain: "$PH \\perp l$이면 $OH = 3$이고 $PH^2 = PO^2 + 9$예요. $PH = 5$이려면 $PO^2 = 16$, $PO = 4$예요.",
      },
    },
    {
      id: "cube-e-bd",
      title: "정육면체 속 거리",
      level: 2,
      question: {
        kind: "choice",
        prompt: "한 모서리의 길이가 2인 정육면체 ABCD-EFGH에서 꼭짓점 G와 아랫면의 대각선 BD 사이의 거리는 얼마일까요?",
        figure: {
          anim: "H3FigCube",
          params: { lines: ["BD"], dot: "G", edge: 2 },
          alt: "한 모서리에 2라고 적힌 정육면체 ABCD-EFGH가 있어요. ABCD는 아랫면이고 A, B, C, D 바로 위에 E, F, G, H가 있어요. 꼭짓점 G가 점으로, 아랫면의 대각선 BD가 굵은 선으로 표시돼 있어요.",
        },
        choices: ["$\\sqrt{6}$", "$2\\sqrt{2}$", "$\\sqrt{5}$", "$3$"],
        answer: 0,
        hints: ["G에서 아랫면에 내린 수선의 발은 C예요.", "C에서 BD에 내린 수선의 발은 정사각형 ABCD의 중심 M이고, $CM = \\sqrt{2}$예요. 삼수선 정리로 $GM \\perp BD$예요."],
        explain: "$GC \\perp$ (아랫면), $CM \\perp BD$(M은 정사각형의 중심)이므로 삼수선 정리로 $GM \\perp BD$예요. $GM = \\sqrt{GC^2 + CM^2} = \\sqrt{4 + 2} = \\sqrt{6}$이에요.",
      },
    },
    {
      id: "boss-triangle-area",
      title: "보스: 비스듬한 삼각형의 넓이",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "평면 $\\alpha$ 위에 한 변의 길이가 6인 정삼각형 ABC가 있어요. 점 P는 $\\alpha$ 밖에 있고 $PA \\perp \\alpha$, $PA = 3$이에요. 삼각형 PBC의 넓이는 얼마일까요?",
        figure: {
          anim: "H3FigPerpToPlane",
          alt: "평면 알파 위에 정삼각형 ABC가 놓여 있고, 꼭짓점 A에서 평면에 수직으로 세운 선분 PA의 위쪽 끝에 점 P가 있어요. PA의 길이는 3, 정삼각형의 한 변의 길이는 6이라고 적혀 있어요. P와 B, P와 C가 이어져 있고, 삼각형 PBC가 칠해져 물음표가 표시돼 있어요.",
        },
        answer: 18,
        hints: [
          "BC를 밑변으로 보고, P에서 BC까지의 거리(높이)를 구해요.",
          "A에서 BC에 내린 수선의 발 M은 BC의 중점이고 $AM = 3\\sqrt{3}$이에요. 삼수선 정리로 $PM \\perp BC$예요.",
        ],
        explain: "BC의 중점을 M이라 하면 $AM \\perp BC$, $AM = \\frac{\\sqrt{3}}{2} \\times 6 = 3\\sqrt{3}$이에요. $PA \\perp \\alpha$이므로 삼수선 정리로 $PM \\perp BC$이고 $PM = \\sqrt{3^2 + (3\\sqrt{3})^2} = \\sqrt{36} = 6$이에요. 넓이는 $\\frac{1}{2} \\times 6 \\times 6 = 18$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "street",
      actors: [{ who: "junho", mood: "surprised" }, { who: "doyun", mood: "happy", pose: "cheer" }],
      lines: [
        { who: "junho", text: "따로 찾을 필요가 없었네. O에서 가장 가까운 점이 줄도 가장 짧은 점이야!" },
        { who: "doyun", text: "거기 묶으니까 줄이 연석이랑 딱 직각이야." },
      ],
    },
    {
      scene: "street",
      actors: [{ who: "minseo", mood: "happy" }, { who: "pago", mood: "happy" }],
      lines: [
        { who: "minseo", text: "그림자 OH가 연석과 수직이면, 줄 PH도 수직이구나." },
        { who: "pago", text: "수선 세 개가 만드는 이 성질이 삼수선 정리예요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H3StreetlampRope" },
    tex: "\\begin{gathered} PO \\perp \\alpha,\\ OH \\perp l \\\\ \\implies PH \\perp l \\end{gathered}",
    line: "가로등이 바닥에 수직이면, 그림자 OH가 $l$과 수직일 때 줄 PH도 $l$과 수직이에요.",
  },
};

export default lesson;
