/**
 * 이차곡선의 접선(고3 기하, 이차곡선).
 * 레슨 내내 쓰는 그림: "직선을 밀어 스치는 순간"(고1 원과 직선 레슨과 같은 그림).
 * 직선을 밀면 곡선과 만나는 분홍 점이 2개 → 1개 → 0개. 대입한 이차방정식의 판별식 D = 0인 순간이 접선이다.
 * 곡선 위의 점에서의 접선은 "식에 점의 좌표를 반씩 끼우기": 주황 x₁은 x 앞에, 보라 y₁은 y 앞에.
 * 위젯: H3ConicTangentTouch(slide: 직선 밀기 / point: 곡선 위의 점에서의 접선)
 */
import type { Lesson } from "@/content/types";
import type { H3ConicTangentTouchState } from "@/widgets/H3ConicTangentTouch";

const st = (s: unknown): H3ConicTangentTouchState | null =>
  s && typeof s === "object" && "tangent" in s && "curve" in s ? (s as H3ConicTangentTouchState) : null;

const lesson: Lesson = {
  conceptId: "h3-conic-tangent",

  hook: {
    title: "트랙을 벗어난 자동차",
    comic: [
      {
        scene: "sports",
        narration: "자동차 경주를 보던 날",
        actors: [{ who: "harin", mood: "surprised", pose: "point" }, { who: "doyun", mood: "neutral" }],
        prop: { item: "car" },
        lines: [
          { who: "harin", text: "저 차, 미끄러지더니 타원 트랙 밖으로 곧게 나가 버렸어!" },
          { who: "doyun", text: "달리던 방향 그대로야. 트랙을 딱 한\u00a0점에서 스치는 직선이지." },
        ],
      },
      {
        scene: "sports",
        actors: [{ who: "doyun", mood: "happy" }, { who: "minseo", mood: "thinking", pose: "think" }],
        lines: [
          { who: "doyun", text: "살짝 스쳐도 닿은 건 닿은 거잖아. 만났으니까 판별식은 양수야." },
          { who: "minseo", text: "두\u00a0점에서 만날 때도 양수인데, 그럼 둘은 어떻게 구별해?" },
        ],
      },
      {
        scene: "sports",
        actors: [{ who: "junho", mood: "neutral", pose: "point" }, { who: "harin", mood: "thinking" }],
        lines: [{ who: "junho", text: "직선을 슬슬 밀어 보자. 딱 한\u00a0점에서 스치는 순간, 판별식 $D$는 얼마일까?" }],
      },
    ],
    md: "아래에서 직선을 위아래로 밀어 보세요. 타원과 만나는 분홍 점이 2개에서 0개로 바뀌는 사이, 딱 **한 점**에서 스치는 순간을 찾아요.",
    widget: { widget: "H3ConicTangentTouch", params: { curve: "ellipse", aa: 12, bb: 4, m: 1, k: 0 } },
  },

  steps: [
    {
      id: "touch",
      title: "직선을 밀어 스치는 순간 찾기",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "타원 $\\dfrac{x^2}{12} + \\dfrac{y^2}{4} = 1$에 접하고 기울기가 1인 직선을 만들어 보세요. $k$를 옮겨 만나는 점이 **딱 하나**가 되게 해요.",
            widget: "H3ConicTangentTouch",
            params: { curve: "ellipse", aa: 12, bb: 4, m: 1, k: 0, lock: ["m"] },
            goal: (s) => {
              const t = st(s);
              return !!t && t.mode === "slide" && t.curve === "ellipse" && t.m === 1 && t.tangent;
            },
            hints: ["분홍 점 두 개가 점점 가까워지다가 하나로 겹치는 순간을 찾아요.", "판별식 $D$가 0이 되는 순간이에요. $k$는 양수로도, 음수로도 돼요."],
            explain: "$k = 4$ 또는 $k = -4$일 때 접해요. $y = x + 4$는 점 $(-3, 1)$에서 타원을 스쳐요.",
          },
        },
        {
          type: "text",
          md: `분홍 점은 타원 위에도, 직선 위에도 있는 점이에요. 그러니 직선의 식 $y = x + k$를 타원의 식에 넣어요. 양변에 12를 곱해 정리하면 $x$의 이차방정식이 돼요.`,
        },
        { type: "math", tex: "x^2 + 3(x + k)^2 = 12" },
        { type: "math", tex: "4x^2 + 6kx + 3k^2 - 12 = 0" },
        {
          type: "anim",
          anim: "H3ConicTangentMerge",
          caption: "직선을 위로 밀 때 타원과 만나는 점과 아래 이차식의 근이 함께 움직이는 모습을 보세요.",
        },
        {
          type: "check",
          key: "touch.see",
          question: {
            kind: "choice",
            prompt: "스치던 직선을 다시 아래로 밀어 $k = 2$에서 멈췄어요. 이때 타원과 만나는 점의 $x$좌표를 **모두** 쓴 것은 어느 것일까요?",
            choices: ["$x = -3$", "$x = -3$, $x = 0$", "$x = 0$, $x = 3$", "만나는 점이 없어요"],
            answer: 1,
            hints: ["만나는 점의 $x$좌표는 그림 바로 앞에 쓴 이차방정식의 근이에요. 그 식의 $k$에 2를 넣어 보세요.", "$4x^2 + 12x = 0$을 인수분해해요."],
            explain: "$4x^2 + 6kx + 3k^2 - 12 = 0$에 $k = 2$를 넣으면 $4x^2 + 12x = 4x(x + 3) = 0$이에요. 근은 $-3$과 $0$이고, 직선은 타원과 $(-3, -1)$, $(0, 2)$ 두 점에서 만나요.",
          },
        },
        {
          type: "text",
          md: "직선의 식을 넣은 이차방정식의 실근이 분홍 점의 $x$좌표예요. 두 점이 하나로 겹치는 순간은 실근이 하나(중근)인 순간, 곧 판별식이 0인 순간이에요. $\\dfrac{D}{4} = 9k^2 - 4(3k^2 - 12) = 48 - 3k^2 = 0$에서 $k = \\pm 4$예요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "판별식으로 보는 위치 관계",
          md: "직선의 식을 곡선의 식에 넣은 이차방정식에서\n\n- $D > 0$: 서로 다른 두 점에서 만나요\n- $D = 0$: 한 점에서 **접해요**(접선)\n- $D < 0$: 만나지 않아요",
        },
      ],
    },
    {
      id: "not-every-one",
      title: "한 점에서 만나도 접선이 아닐 때",
      blocks: [
        {
          type: "widget",
          widget: "H3ConicTangentTouch",
          params: { curve: "parabola", p: 1, m: 1, k: 3 },
          caption: "기울기 m을 0으로 만들어 보세요. 직선이 포물선과 한 점에서만 만나는데, 스치나요, 뚫고 지나가나요? 대입한 식은 어떻게 되나요?",
        },
        {
          type: "text",
          md: `포물선 $y^2 = 4x$와 가로 직선 $y = 2$는 점 $(1, 2)$ 한 곳에서만 만나요. 그런데 직선은 포물선을 **뚫고** 안쪽으로 들어가요. 대입하면 $4 = 4x$로 $x^2$항이 없는 **일차방정식**이 되어, 판별식을 쓸 수 없어요.

접선은 '두 교점이 한 점으로 겹친 것'이에요. 그래서 대입한 식이 **이차방정식이고** 판별식이 0일 때만 접선이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "포물선 $y^2 = 4x$와 직선 $y = 2$는 한 점에서 만나요. 이 직선은 포물선의 접선일까요?",
            choices: ["아니요, 포물선을 뚫고 지나가요", "네, 한 점에서 만나니 접선이에요", "만나지 않아요", "알 수 없어요"],
            answer: 0,
            hints: ["위 그림에서 $m = 0$, $k = 2$로 만들어 직선이 곡선의 안쪽으로 들어가는지 보세요."],
            explain: "대입하면 $4 = 4x$, 곧 $x = 1$로 일차방정식이에요. 두 교점이 겹친 것이 아니라 한 번 뚫고 지나가는 것이라 접선이 아니에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "한 점에서 만나는 것 ≠ 접하는 것",
          md: "- 포물선의 **축과 나란한** 직선은 한 점에서 만나지만 뚫고 지나가요\n- 쌍곡선의 **점근선과 나란한** 직선(점근선 자신은 빼고)도 한 점에서 만나지만 뚫고 지나가요\n\n두 경우 모두 대입하면 $x^2$항이 사라져요.",
        },
      ],
    },
    {
      id: "slope-formula",
      title: "기울기가 m인 접선",
      blocks: [
        {
          type: "widget",
          widget: "H3ConicTangentTouch",
          params: { curve: "parabola", p: 2, m: 2, k: -2, lock: ["m"] },
          caption: "포물선 y² = 8x에 접하고 기울기가 2인 직선을 찾아보세요. 이번에는 접선이 몇 개인가요?",
        },
        {
          type: "text",
          md: `$y = mx + k$를 $y^2 = 4px$에 넣으면 $m^2x^2 + (2mk - 4p)x + k^2 = 0$이에요. $\\dfrac{D}{4} = (mk - 2p)^2 - m^2k^2 = 4p^2 - 4pmk = 0$에서 $k = \\dfrac{p}{m}$이에요. 포물선은 한쪽으로만 열려 있어서 기울기마다 접선이 **하나**예요.

같은 방법으로 타원과 쌍곡선도 구할 수 있어요. 이 둘은 양쪽에서 하나씩 스쳐서 접선이 **두 개**예요. 다만 쌍곡선은 직선이 점근선보다 가파를 때만 스쳐요.`,
        },
        { type: "text", md: "포물선 $y^2 = 4px$에 접하고 기울기가 $m$인 직선:" },
        { type: "math", tex: "y = mx + \\dfrac{p}{m}" },
        { type: "text", md: "타원 $\\dfrac{x^2}{a^2} + \\dfrac{y^2}{b^2} = 1$에 접하고 기울기가 $m$인 직선:" },
        { type: "math", tex: "y = mx \\pm \\sqrt{a^2m^2 + b^2}" },
        { type: "text", md: "쌍곡선 $\\dfrac{x^2}{a^2} - \\dfrac{y^2}{b^2} = 1$에 접하고 기울기가 $m$인 직선($a^2m^2 > b^2$일 때):" },
        { type: "math", tex: "y = mx \\pm \\sqrt{a^2m^2 - b^2}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "포물선 $y^2 = 8x$에 접하고 기울기가 2인 직선의 $y$절편은 얼마일까요?",
            answer: 1,
            hints: ["$4p = 8$이에요.", "$k = \\dfrac{p}{m}$에 넣어요."],
            explain: "$p = 2$, $m = 2$이니 $k = \\dfrac{2}{2} = 1$, 접선은 $y = 2x + 1$이에요. 대입하면 $4x^2 - 4x + 1 = (2x - 1)^2 = 0$으로 중근이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "공식이 기억나지 않으면 언제든 처음 방법으로 돌아가요: $y = mx + k$를 넣고 판별식 $= 0$.\n타원의 접선 공식에서 $a = b = r$로 두면 원의 접선 $y = mx \\pm r\\sqrt{m^2 + 1}$이 나와요.",
        },
      ],
    },
    {
      id: "at-point",
      title: "곡선 위의 점에서의 접선: 좌표 끼워 넣기",
      blocks: [
        {
          type: "widget",
          widget: "H3ConicTangentTouch",
          params: { curve: "ellipse", aa: 4, bb: 3, mode: "point", T: [1, 1.5], view: [-5, 5, -4, 4] },
          caption: "점 T를 타원을 따라 옮겨 보세요. 접선의 식에 T의 주황 x₁과 보라 y₁이 어디에 들어가나요?",
        },
        {
          type: "text",
          md: `원 $x^2 + y^2 = r^2$ 위의 점 $(x_1, y_1)$에서의 접선은 $x_1x + y_1y = r^2$이었어요(고1). $x^2 = x \\cdot x$의 한쪽 $x$를 **주황 $x_1$**으로, $y^2$의 한쪽 $y$를 **보라 $y_1$**으로 바꾼 꼴이에요.

이차곡선도 똑같이 하면 접선이 돼요. 포물선의 $4px$처럼 $x$가 하나뿐인 항은 $x$를 $\\dfrac{x + x_1}{2}$로 바꿔요.`,
        },
        { type: "math", tex: "\\text{타원: }\\dfrac{x_1x}{a^2} + \\dfrac{y_1y}{b^2} = 1" },
        { type: "math", tex: "\\text{쌍곡선: }\\dfrac{x_1x}{a^2} - \\dfrac{y_1y}{b^2} = 1" },
        { type: "math", tex: "\\text{포물선: }y_1y = 2p(x + x_1)" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "타원 $\\dfrac{x^2}{8} + \\dfrac{y^2}{2} = 1$ 위의 점 $(2, 1)$에서의 접선의 $y$절편은 얼마일까요?",
            answer: 2,
            hints: ["접선은 $\\dfrac{2x}{8} + \\dfrac{1 \\cdot y}{2} = 1$이에요.", "$y$절편은 $x = 0$일 때의 $y$예요."],
            explain: "접선은 $\\dfrac{x}{4} + \\dfrac{y}{2} = 1$이에요. $x = 0$이면 $\\dfrac{y}{2} = 1$이니 $y$절편은 2예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "곡선 위의 점일 때만",
          md: "끼워 넣기는 $(x_1, y_1)$이 **곡선 위의 점**일 때만 접선을 줘요. 곡선 밖의 점에서 그은 접선은 $y = mx + k$로 놓고 그 점을 지나는 조건과 판별식 $= 0$을 함께 풀어요(보스 문제).",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-one-point",
      question: "한 점에서 만나면 다 접선 아니에요?",
      answer: [
        {
          type: "text",
          md: "원에서는 그랬지만 이차곡선에서는 아니에요. 포물선의 축과 나란한 직선, 쌍곡선의 점근선과 나란한 직선은 한 점에서 만나도 곡선을 **가로질러요**. 접선은 '만나는 두 점이 하나로 겹친' 직선이라서, 대입한 식이 이차방정식이고 그 근이 **중근**이어야 해요.",
        },
      ],
      children: [
        {
          id: "why-double-root",
          question: "중근이 왜 '두 점이 겹친 것'이에요?",
          answer: [
            {
              type: "text",
              md: "$D > 0$일 때 두 근은 $\\dfrac{-b \\pm \\sqrt{D}}{2a}$예요. 직선을 밀어 $D$를 0에 가깝게 하면 $\\pm\\sqrt{D}$가 0에 가까워져 두 근이 점점 붙고, $D = 0$에서 하나로 겹쳐요. 그림의 분홍 점 두 개가 다가와 하나가 되는 장면이 바로 이거예요.",
            },
          ],
          leadsTo: "h1-discriminant",
        },
      ],
    },
    {
      id: "why-substitute-half",
      question: "x²를 x₁x로 바꾸면 왜 접선이 돼요?",
      answer: [
        {
          type: "text",
          md: "타원으로 확인해 봐요. 직선 $\\dfrac{x_1x}{a^2} + \\dfrac{y_1y}{b^2} = 1$은 $(x_1, y_1)$을 지나요(넣으면 타원의 식 그대로라 1). 이제 타원 위의 **다른** 점 $(x, y)$를 잡으면 $\\dfrac{(x - x_1)^2}{a^2} + \\dfrac{(y - y_1)^2}{b^2} > 0$이에요. 이것을 펼치고 두 점이 타원 위에 있다는 걸 쓰면 $2 - 2\\left(\\dfrac{x_1x}{a^2} + \\dfrac{y_1y}{b^2}\\right) > 0$이 돼요.\n\n곧 타원 위의 다른 점은 모두 직선의 식을 만족하지 않아요. 직선이 타원과 $(x_1, y_1)$ 한 점에서만 만나니 접선이에요.",
        },
      ],
      children: [
        {
          id: "why-circle-tangent",
          question: "원의 접선 x₁x + y₁y = r²은 어떻게 나왔었어요?",
          answer: [
            {
              type: "text",
              md: "원에서는 접선이 반지름에 수직이라는 성질로 구했어요. 반지름의 기울기가 $\\dfrac{y_1}{x_1}$이니 접선의 기울기는 $-\\dfrac{x_1}{y_1}$이고, 정리하면 $x_1x + y_1y = r^2$이에요. 타원은 반지름과 수직이라는 성질이 없어서 위처럼 다른 방법으로 확인해요.",
            },
          ],
          leadsTo: "h1-circle-line",
        },
      ],
    },
    {
      id: "why-reflect",
      question: "포물선 안테나는 왜 전파를 초점에 모아요?",
      answer: [
        {
          type: "text",
          md: "포물선 $y^2 = 4px$ 위의 점 P에서, 초점 F까지의 파란 줄과 준선까지의 주황 줄 PH의 길이가 같아요. 그런데 P에서의 접선 $y_1y = 2p(x + x_1)$은 선분 FH의 **수직이등분선**이에요(FH의 중점 $\\left(0, \\dfrac{y_1}{2}\\right)$을 지나고 FH에 수직). 그래서 접선은 각 FPH를 똑같이 둘로 나눠요.\n\n축과 나란히 들어온 전파(주황 줄 PH를 P 너머로 늘인 길을 따라 오는 전파)는 접선과 같은 각으로 반사되어 파란 줄을 따라 F로 가요.",
        },
      ],
      children: [
        {
          id: "why-bisector",
          question: "수직이등분선이 왜 각을 이등분해요?",
          answer: [
            {
              type: "text",
              md: "$\\overline{PF} = \\overline{PH}$라서 삼각형 PFH는 이등변삼각형이에요. 이등변삼각형에서 꼭지각 P와 밑변 FH의 중점을 잇는 선은 밑변에 수직이고 꼭지각을 이등분해요. 접선이 바로 그 선이에요.",
            },
          ],
          leadsTo: "m2-isosceles-triangle",
        },
      ],
      leadsTo: "h3-parabola",
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 이차곡선의 접선은 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "곡면 거울과 안테나, 전조등을 설계할 때 빛이 어디로 반사될지 알려면 그 점에서의 접선을 알아야 해요. 빛은 접선과 같은 각으로 튕겨 나가기 때문이에요. 궤도를 돌던 물체가 힘을 잃고 날아가는 방향도 접선 방향이에요.\n\n또 '대입하고 판별식'이라는 방법 하나로 원, 포물선, 타원, 쌍곡선의 접선을 모두 구할 수 있다는 것도 이 단원에서 배우는 중요한 생각이에요.",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "parabola-point",
      title: "포물선 위의 점에서",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "포물선 $y^2 = 4x$ 위의 점 $(1, 2)$에서의 접선의 기울기는 얼마일까요?",
        answer: 1,
        hints: ["$4p = 4$라 $p = 1$이에요. 접선은 $y_1y = 2p(x + x_1)$이에요."],
        explain: "접선은 $2y = 2(x + 1)$, 곧 $y = x + 1$이라 기울기는 1이에요. 판별식으로 확인해도 $(x + 1)^2 = 4x$, 곧 $(x - 1)^2 = 0$으로 중근이에요.",
      },
    },
    {
      id: "too-far",
      title: "더 멀리 민 직선",
      level: 1,
      question: {
        kind: "choice",
        prompt: "타원 $\\dfrac{x^2}{12} + \\dfrac{y^2}{4} = 1$과 직선 $y = x + 5$는 어떻게 만날까요?",
        choices: ["만나지 않아요", "한 점에서 접해요", "서로 다른 두 점에서 만나요", "알 수 없어요"],
        answer: 0,
        hints: ["첫 단계에서 기울기 1인 직선은 $k = 4$일 때 스쳤어요. $k = 5$는 그보다 더 밀어낸 거예요."],
        explain: "$k = 4$에서 스친 직선을 더 바깥으로 민 것이라 타원과 만나지 않아요. 판별식으로도 $\\dfrac{D}{4} = 48 - 3 \\cdot 25 < 0$이에요.",
      },
    },
    {
      id: "hyperbola-slope-two",
      title: "쌍곡선을 스치는 직선",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "쌍곡선 $x^2 - \\dfrac{y^2}{3} = 1$에 접하고 기울기가 2인 직선을 만들어 보세요.",
        widget: "H3ConicTangentTouch",
        params: { curve: "hyperbola", aa: 1, bb: 3, m: 2, k: 0, lock: ["m"] },
        goal: (s) => {
          const t = st(s);
          return !!t && t.mode === "slide" && t.curve === "hyperbola" && t.m === 2 && t.tangent;
        },
        hints: ["$k$를 조금씩 바꾸며 분홍 점 두 개가 하나로 겹치는 곳을 찾아요.", "공식으로는 $k^2 = a^2m^2 - b^2$이에요."],
        explain: "$k^2 = 1 \\cdot 4 - 3 = 1$이니 $y = 2x + 1$ 또는 $y = 2x - 1$이에요. $y = 2x - 1$은 점 $(2, 3)$에서 쌍곡선에 접해요.",
      },
    },
    {
      id: "x-intercept",
      title: "접선이 x축과 만나는 곳",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "타원 $\\dfrac{x^2}{8} + \\dfrac{y^2}{2} = 1$ 위의 점 $(2, -1)$에서의 접선이 $x$축과 만나는 점의 $x$좌표는 얼마일까요?",
        answer: 4,
        hints: ["좌표를 끼워 넣으면 $\\dfrac{2x}{8} + \\dfrac{(-1)y}{2} = 1$이에요.", "$x$축 위에서는 $y = 0$이에요."],
        explain: "접선은 $\\dfrac{x}{4} - \\dfrac{y}{2} = 1$이에요. $y = 0$을 넣으면 $x = 4$예요.",
      },
    },
    {
      id: "from-directrix",
      title: "준선 위의 점에서 그은 두 접선",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "점 $(-1, 0)$에서 포물선 $y^2 = 4x$에 그은 두 접선의 기울기를 곱하면 얼마일까요?",
        answer: -1,
        hints: [
          "기울기가 $m$인 접선은 $y = mx + \\dfrac{1}{m}$이에요.",
          "이 직선이 $(-1, 0)$을 지나야 해요. $0 = -m + \\dfrac{1}{m}$을 풀어요.",
        ],
        explain: "$0 = -m + \\dfrac{1}{m}$에서 $m^2 = 1$, $m = \\pm 1$이에요. 곱은 $-1$이라 두 접선은 서로 수직이에요. $(-1, 0)$은 준선 $x = -1$ 위의 점인데, 준선 위의 어느 점에서 그어도 두 접선은 수직이 돼요.",
      },
    },
    {
      id: "integer-k",
      title: "타원과 만나는 정수 k",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "직선 $y = x + k$가 타원 $\\dfrac{x^2}{12} + \\dfrac{y^2}{4} = 1$과 **만나도록** 하는 정수 $k$는 모두 몇 개일까요? (접하는 것도 만나는 거예요.)",
        answer: 9,
        hints: ["첫 단계의 판별식 $\\dfrac{D}{4} = 48 - 3k^2$을 써요.", "만나려면 $D \\ge 0$이어야 해요."],
        explain: "$48 - 3k^2 \\ge 0$에서 $k^2 \\le 16$, $-4 \\le k \\le 4$예요. 정수는 $-4$부터 4까지 9개예요.",
      },
    },
  ],

  outro: [
    {
      scene: "sports",
      actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "doyun", mood: "surprised" }],
      lines: [
        { who: "junho", text: "밀어 보니까 두\u00a0점이 하나로 겹치는 순간에 $D = 0$이었어!" },
        { who: "doyun", text: "닿았다고 다 양수가 아니었네. 양수면 두\u00a0점, 스치면 0." },
      ],
    },
    {
      scene: "sports",
      actors: [{ who: "harin", mood: "happy" }, { who: "pago", mood: "proud" }],
      prop: { item: "car" },
      lines: [
        { who: "harin", text: "그럼 저 차가 나간 길도 $D = 0$인 직선이겠네!" },
        { who: "pago", text: "트랙을 벗어나며 달린 그 직선이 바로 타원의 접선이에요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H3ConicTangentMerge" },
    tex: "\\begin{gathered} \\dfrac{x^2}{12} + \\dfrac{y^2}{4} = 1, \\quad y = x + k \\\\[4pt] 4x^2 + 6kx + 3k^2 - 12 = 0 \\\\[4pt] \\dfrac{D}{4} = 48 - 3k^2 = 0 \\;\\Rightarrow\\; k = \\pm 4 \\end{gathered}",
    line: "직선의 식을 넣은 이차방정식이 중근을 가질 때, 곧 $D = 0$일 때 접선이에요.",
  },
};

export default lesson;
