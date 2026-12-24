/**
 * 포물선(고3 기하, 이차곡선).
 * 레슨 내내 쓰는 그림: "핀 하나와 자 하나". 초점 F에 꽂은 핀까지의 파란 줄 PF와,
 * 준선(자)까지 수직으로 잰 주황 줄 PH. 두 줄이 같은 점에 초록 도장을 찍어 모으면 포물선이 된다.
 * 위젯: H3ConicParabolaPin(trace: 도장 모으기 / shape: 열리는 쪽·p·꼭짓점 옮기기)
 */
import type { Lesson } from "@/content/types";
import type { H3ConicParabolaPinState } from "@/widgets/H3ConicParabolaPin";

const st = (s: unknown): H3ConicParabolaPinState | null =>
  s && typeof s === "object" && "found" in s && "axis" in s ? (s as H3ConicParabolaPinState) : null;

const lesson: Lesson = {
  conceptId: "h3-parabola",

  hook: {
    title: "빛을 한 점에 모으는 거울",
    comic: [
      {
        scene: "street",
        narration: "옥상의 위성 안테나",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised" }],
        prop: { item: "building" },
        lines: [
          { who: "doyun", text: "저 안테나 접시는 멀리서\u00a0온 전파를 한\u00a0점에 모아. 전조등 거울도 그렇대." },
          { who: "junho", text: "한\u00a0점에? 대체 어떻게 휘었길래?" },
        ],
      },
      {
        scene: "street",
        actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "doyun", mood: "neutral", pose: "think" }],
        lines: [
          { who: "harin", text: "원을 잘라 낸 모양이겠지? 원은 중심에서 어디나 똑같이 머니까." },
          { who: "doyun", text: "전조등 안쪽은 가장자리로 갈수록 덜\u00a0휘던데. 원은 아닐걸." },
        ],
      },
      {
        scene: "street",
        actors: [{ who: "minseo", mood: "neutral" }, { who: "junho", mood: "thinking", pose: "think" }],
        lines: [
          { who: "minseo", text: "핀 하나와 자 하나면 그린대. 핀까지와 자까지의 거리가 같은\u00a0점을 찍어서." },
          { who: "junho", text: "그런 점을 잔뜩 찍어 이으면 원일까, 다른 모양일까?" },
        ],
      },
    ],
    md: "아래에서 점 P를 끌어 보세요. 핀 F까지의 **파란 줄**과 자(준선)까지의 **주황 줄**이 똑같아지는 곳을 찾을 수 있나요?",
    widget: { widget: "H3ConicParabolaPin", params: { mode: "trace", P: [2, 1] } },
  },

  steps: [
    {
      id: "stamp",
      title: "두 줄이 같은 곳에 도장 찍기",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "점 P를 끌어 **파란 줄 PF와 주황 줄 PH의 길이가 같은 곳**을 찾아 도장을 **5개** 모아 보세요.",
            widget: "H3ConicParabolaPin",
            params: { mode: "trace", P: [2, 1] },
            goal: (s) => {
              const t = st(s);
              return !!t && t.mode === "trace" && t.found >= 5;
            },
            hints: [
              "원점 O는 핀과 자의 딱 한가운데예요. 두 줄이 모두 1이에요.",
              "(1, 2)에서는 주황 줄이 1 + 1 = 2칸이에요. 파란 줄은요? 위아래로 대칭인 곳도 찾아봐요.",
            ],
            explain: "(0, 0), (1, 2), (1, −2), (4, 4), (4, −4), (0.25, 1), (2.25, 3) 같은 점에서 두 줄이 같아요. 이 점들은 자를 등지고 핀을 감싸는 하나의 곡선 위에 놓여요. '곡선 보기'를 켜 확인해 보세요.",
          },
        },
        {
          type: "anim",
          anim: "H3ParabolaCompassStamps",
          caption: "핀까지의 길이와 자까지의 길이가 같은 곳을 하나씩 찾아 도장을 찍는 모습을 보세요.",
        },
        {
          type: "check",
          key: "stamp.2",
          question: {
            kind: "numeric",
            prompt: "핀 F가 $(3, 0)$, 자(준선)가 직선 $x = -3$이에요. 두 줄이 같은 곡선 위의 점 P의 $x$좌표가 5일 때, 파란 줄 PF의 길이는 얼마일까요?",
            answer: 8,
            hints: ["파란 줄은 재기 어렵지만, 주황 줄은 가로 칸만 세면 돼요.", "$x = 5$에서 $x = -3$까지는 몇 칸인가요?"],
            explain: "주황 줄 PH는 자 $x = -3$에서 $x = 5$까지 $5 - (-3) = 8$이에요. 곡선 위에서는 두 줄이 같으니 $\\overline{PF} = 8$이에요.",
          },
        },
        {
          type: "text",
          md: `그림 속 두 줄을 다시 볼게요. 파란 줄은 P에서 핀 F까지의 거리예요. 주황 줄은 P에서 자(직선)까지의 거리인데, 늘 **자에 수직으로** 재요. 점과 직선 사이의 거리는 수선의 길이니까요(고1).

도장들은 자에서 먼 쪽으로 활짝 벌어진 곡선을 그려요. 중학교에서 본 이차함수의 그래프 모양, 바로 **포물선**이에요.`,
        },
        {
          type: "callout",
          tone: "idea",
          title: "포물선의 정의",
          md: "평면 위의 한 점 F와 F를 지나지 않는 한 직선 $l$에서 **같은 거리에 있는 점들의 집합**을 **포물선**이라고 해요. F를 **초점**(핀), $l$을 **준선**(자)이라고 불러요.\n초점을 지나고 준선에 수직인 직선이 포물선의 **축**, 축과 포물선이 만나는 점이 **꼭짓점**이에요. 꼭짓점은 초점과 준선의 한가운데에 있어요.",
        },
      ],
    },
    {
      id: "equation",
      title: "두 줄이 같다는 걸 식으로: y² = 4px",
      blocks: [
        {
          type: "widget",
          widget: "H3ConicParabolaPin",
          params: { mode: "shape", p: 1, lock: ["dir"] },
          caption: "|p|를 바꿔 보세요. 초점 F와 준선은 어디로 움직이나요? 식에서 x 앞의 수는 p의 몇 배인가요?",
        },
        {
          type: "text",
          md: `꼭짓점을 원점에 두고, 초점을 $F(p, 0)$, 준선을 $x = -p$라 해요. 곡선 위의 점 $P(x, y)$에서 파란 줄과 주황 줄은 이래요.`,
        },
        { type: "math", tex: "\\overline{PF} = \\sqrt{(x-p)^2 + y^2}" },
        { type: "math", tex: "\\overline{PH} = x + p" },
        {
          type: "text",
          md: "두 줄이 같으니 양변을 제곱해요. $(x-p)^2 + y^2 = (x+p)^2$을 펼치면 $x^2$과 $p^2$이 양쪽에서 지워지고 $-2px + y^2 = 2px$만 남아요.",
        },
        { type: "math", tex: "y^2 = 4px" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "포물선 $y^2 = 8x$의 초점의 $x$좌표는 얼마일까요?",
            answer: 2,
            hints: ["$y^2 = 4px$와 맞대 봐요. $4p$가 8이에요."],
            explain: "$4p = 8$이니 $p = 2$예요. 초점은 $(2, 0)$, 준선은 $x = -2$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "오른쪽으로 열린 포물선",
          md: "초점이 $(p, 0)$, 준선이 $x = -p$인 포물선: $y^2 = 4px$\n식에서 $x$ 앞의 수를 4로 나누면 $p$, 곧 **꼭짓점에서 초점까지의 거리**예요.",
        },
      ],
    },
    {
      id: "four-ways",
      title: "왼쪽, 위, 아래로 열린 포물선",
      blocks: [
        {
          type: "widget",
          widget: "H3ConicParabolaPin",
          params: { mode: "shape", p: 1 },
          caption: "'열리는 쪽'을 위로 바꿔 보세요. 식에서 x와 y가 어떻게 바뀌나요? 아래로 바꾸면 p의 부호는요?",
        },
        {
          type: "text",
          md: `$p$가 음수면 초점이 왼쪽으로 가서 포물선이 **왼쪽**으로 열려요. 식은 그대로 $y^2 = 4px$예요.

직선 $y = x$를 따라 그림을 접은 것처럼 $x$와 $y$의 역할을 바꾸면 **위아래로** 열린 포물선이 돼요. 초점 $(0, p)$, 준선 $y = -p$이고 식은 $x^2 = 4py$예요. 이 식을 $y = \\dfrac{1}{4p}x^2$으로 고치면, 중학교에서 배운 이차함수 $y = ax^2$이 보여요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "이차함수 $y = \\dfrac{1}{4}x^2$의 그래프도 포물선이에요. 초점의 $y$좌표는 얼마일까요?",
            answer: 1,
            hints: ["양변에 4를 곱하면 $x^2 = 4y$예요.", "$x^2 = 4py$와 맞대면 $p$는?"],
            explain: "$x^2 = 4y$이니 $4p = 4$, $p = 1$이에요. 초점은 $(0, 1)$, 준선은 $y = -1$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "두 가지 꼴",
          md: "- $y^2 = 4px$: 초점 $(p, 0)$, 준선 $x = -p$. $p > 0$이면 오른쪽, $p < 0$이면 왼쪽으로 열려요\n- $x^2 = 4py$: 초점 $(0, p)$, 준선 $y = -p$. $p > 0$이면 위, $p < 0$이면 아래로 열려요",
        },
      ],
    },
    {
      id: "shift",
      title: "꼭짓점을 옮긴 포물선",
      blocks: [
        {
          type: "widget",
          widget: "H3ConicParabolaPin",
          params: { mode: "shape", p: 1, shift: true },
          caption: "m과 n으로 꼭짓점을 옮겨 보세요. 초점과 준선도 함께 따라오나요? 식에서는 x, y가 무엇으로 바뀌나요?",
        },
        {
          type: "text",
          md: `핀과 자를 통째로 오른쪽으로 $m$, 위로 $n$만큼 옮기면 포물선도 모양 그대로 따라와요. 도형의 평행이동(고1)처럼 식의 $x$ 자리에 $x - m$, $y$ 자리에 $y - n$을 넣어요.`,
        },
        { type: "math", tex: "(y - n)^2 = 4p(x - m)" },
        {
          type: "text",
          md: "꼭짓점은 $(m, n)$, 초점은 꼭짓점에서 오른쪽으로 $p$만큼 간 $(m + p, n)$, 준선은 $x = m - p$예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "포물선 $(y - 1)^2 = 8(x + 2)$의 초점의 $x$좌표는 얼마일까요?",
            answer: 0,
            hints: ["꼭짓점부터 찾아요. $x + 2 = x - (-2)$예요.", "$4p = 8$이니 꼭짓점에서 오른쪽으로 몇 칸 가면 초점인가요?"],
            explain: "꼭짓점은 $(-2, 1)$, $p = 2$예요. 초점은 꼭짓점에서 오른쪽으로 2만큼 간 $(0, 1)$이라 $x$좌표는 0이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "부호 조심",
          md: "$(y - 1)^2 = 8(x + 2)$의 꼭짓점은 $(2, 1)$이 아니라 $(-2, 1)$이에요. $x + 2 = 0$이 되는 $x$, 곧 $-2$가 꼭짓점의 $x$좌표예요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-perpendicular",
      question: "준선까지의 거리는 왜 꼭 수직으로 재요?",
      answer: [
        {
          type: "text",
          md: "점에서 직선까지 가는 길은 여러 개지만, 그중 **가장 짧은 길**이 수선이에요. 그래서 '점과 직선 사이의 거리'는 수선의 길이로 정해요. 비스듬히 재면 같은 점이라도 재는 방향마다 길이가 달라져서 하나로 정해지지 않아요.",
        },
      ],
      children: [
        {
          id: "why-shortest",
          question: "수선이 가장 짧은 건 어떻게 알아요?",
          answer: [
            {
              type: "text",
              md: "P에서 자에 내린 수선의 발을 H, 자 위의 다른 점을 Q라 하면 삼각형 PHQ는 H가 직각인 직각삼각형이에요. 빗변 PQ는 늘 다른 변 PH보다 길어요(피타고라스 정리).",
            },
          ],
          leadsTo: "h1-point-line-distance",
        },
      ],
    },
    {
      id: "why-same-as-quadratic",
      question: "중학교에서 y = ax²의 그래프를 포물선이라고 했는데, 같은 거예요?",
      answer: [
        {
          type: "text",
          md: "네, 같아요. $y = ax^2$을 $x^2 = \\dfrac{1}{a}y$로 고치면 $x^2 = 4py$에서 $4p = \\dfrac{1}{a}$, 곧 $p = \\dfrac{1}{4a}$인 포물선이에요. 예를 들어 $y = x^2$의 초점은 $\\left(0, \\dfrac{1}{4}\\right)$, 준선은 $y = -\\dfrac{1}{4}$이에요. 중학교에서는 모양만 봤고, 이제 '핀과 자'라는 그리는 규칙을 안 거예요.",
        },
      ],
      children: [
        {
          id: "why-shifted-quadratic",
          question: "그럼 y = 2(x − 1)² + 3 같은 그래프도 초점이 있어요?",
          answer: [
            {
              type: "text",
              md: "있어요. $y - 3 = 2(x - 1)^2$, 곧 $(x - 1)^2 = \\dfrac{1}{2}(y - 3)$이에요. 꼭짓점 $(1, 3)$인 $x^2 = \\dfrac{1}{2}y$를 옮긴 것이니 $4p = \\dfrac{1}{2}$, $p = \\dfrac{1}{8}$이고 초점은 $\\left(1, 3 + \\dfrac{1}{8}\\right)$이에요.",
            },
          ],
          leadsTo: "m3-quadratic-translation",
        },
      ],
      leadsTo: "m3-quadratic-function",
    },
    {
      id: "why-square",
      question: "식을 만들 때 양변을 제곱해도 괜찮아요?",
      answer: [
        {
          type: "text",
          md: "괜찮아요. 파란 줄과 주황 줄은 길이라서 둘 다 0 이상이에요. 0 이상인 두 수는 제곱이 같으면 원래도 같아요. 거꾸로 $y^2 = 4px$를 만족하면 $\\overline{PF}^2 = \\overline{PH}^2$이라 다시 두 줄이 같아요. 그래서 식과 '두 줄이 같다'는 규칙은 정확히 같은 점들을 가리켜요.",
        },
      ],
      children: [
        {
          id: "why-square-negative",
          question: "음수가 섞이면 왜 안 돼요?",
          answer: [
            {
              type: "text",
              md: "$(-2)^2 = 2^2 = 4$이지만 $-2 \\ne 2$예요. 부호가 다를 수 있으면 제곱이 같아도 원래 수는 다를 수 있어요. 거리는 음수가 아니라서 이런 일이 생기지 않아요.",
            },
          ],
          leadsTo: "m3-square-root",
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 포물선은 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "포물선 모양 거울은 축과 나란히 들어온 빛이나 전파를 모두 **초점 한 곳**으로 반사해요. 그래서 위성 안테나는 수신기를 초점에 두고, 태양열 조리기는 냄비를 초점에 둬요. 거꾸로 전조등과 손전등은 초점에 전구를 두어 빛을 곧게 멀리 보내요.\n\n공기의 저항을 무시하면 비스듬히 던진 공이 그리는 길도 포물선이에요.",
        },
      ],
      children: [
        {
          id: "why-reflect",
          question: "빛이 왜 하필 초점으로 모여요?",
          answer: [
            {
              type: "text",
              md: "포물선 위의 점 P에서 곡선에 접하는 직선(접선)이, 파란 줄 PF와 주황 줄 PH가 이루는 각을 똑같이 둘로 나누기 때문이에요. 거울에 부딪친 빛은 접선과 같은 각으로 튕겨 나가니, 주황 줄 방향(축과 나란히)으로 들어온 빛은 파란 줄을 따라 F로 가요. 증명은 '이차곡선의 접선' 레슨에서 해요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "pf-from-ruler",
      title: "핀까지의 거리를 자로 재기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "포물선 $y^2 = 4x$ 위의 점 $P(9, 6)$에서 초점까지의 거리는 얼마일까요?",
        answer: 10,
        hints: ["$4p = 4$라 초점은 $(1, 0)$, 준선은 $x = -1$이에요.", "파란 줄 대신 주황 줄(준선까지)을 세어 봐요."],
        explain: "준선 $x = -1$에서 $x = 9$까지 $9 + 1 = 10$이니 주황 줄이 10이에요. 포물선 위에서는 두 줄이 같아서 초점까지도 10이에요. 직접 재도 $\\sqrt{(9-1)^2 + 6^2} = 10$이에요.",
      },
    },
    {
      id: "directrix",
      title: "자는 어디에?",
      level: 1,
      question: {
        kind: "choice",
        prompt: "포물선 $y^2 = 12x$의 준선은 어느 것일까요?",
        choices: ["$x = -3$", "$x = 3$", "$x = -12$", "$y = -3$"],
        answer: 0,
        hints: ["$4p = 12$예요. 초점은 $(p, 0)$이고 준선은 꼭짓점을 사이에 두고 반대쪽이에요."],
        explain: "$4p = 12$에서 $p = 3$이에요. 초점은 $(3, 0)$, 준선은 꼭짓점(원점)의 반대쪽 $x = -3$이에요.",
      },
    },
    {
      id: "focus-below",
      title: "초점이 아래에 있는 포물선",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "꼭짓점이 원점이고 **초점이 $(0, -2)$**인 포물선을 만들어 보세요.",
        widget: "H3ConicParabolaPin",
        params: { mode: "shape", p: 1 },
        goal: (s) => {
          const t = st(s);
          return !!t && t.mode === "shape" && t.axis === "y" && t.p === -2 && t.m === 0 && t.n === 0;
        },
        hints: ["초점이 꼭짓점의 아래에 있으면 포물선은 어느 쪽으로 열리나요?", "꼭짓점에서 초점까지의 거리 $|p|$는 2칸이에요."],
        explain: "아래로 열리고 $p = -2$인 포물선 $x^2 = -8y$예요. 준선은 꼭짓점의 반대쪽 $y = 2$예요.",
      },
    },
    {
      id: "point-at-ten",
      title: "핀에서 10만큼 떨어진 점",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "초점이 $(2, 0)$, 준선이 $x = -2$인 포물선 위의 점 중 초점까지의 거리가 10인 점이 있어요. 이 점의 $y$좌표가 양수일 때, 그 값은 얼마일까요?",
        answer: 8,
        hints: ["주황 줄도 10이에요. 그러면 $x$좌표는?", "포물선의 식은 $y^2 = 8x$예요."],
        explain: "주황 줄 $x + 2 = 10$에서 $x = 8$이에요. $y^2 = 4 \\cdot 2 \\cdot 8 = 64$이니 양수 $y = 8$이에요. 확인: $\\sqrt{(8-2)^2 + 8^2} = \\sqrt{100} = 10$이에요.",
      },
    },
    {
      id: "move-vertex",
      title: "꼭짓점과 초점을 맞춰라",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "꼭짓점이 $(1, 2)$이고 초점이 $(3, 2)$인 포물선을 만들어 보세요.",
        widget: "H3ConicParabolaPin",
        params: { mode: "shape", p: 1, shift: true },
        goal: (s) => {
          const t = st(s);
          return !!t && t.mode === "shape" && t.axis === "x" && t.p === 2 && t.m === 1 && t.n === 2;
        },
        hints: ["초점은 꼭짓점의 어느 쪽에, 몇 칸 떨어져 있나요?", "꼭짓점을 $(1, 2)$로 옮기려면 $m$과 $n$은?"],
        explain: "초점이 꼭짓점의 오른쪽 2칸에 있으니 오른쪽으로 열리고 $p = 2$예요. 꼭짓점이 $(1, 2)$이니 $(y - 2)^2 = 8(x - 1)$이고, 준선은 $x = -1$이에요.",
      },
    },
    {
      id: "shortest-trip",
      title: "핀을 거쳐 가는 가장 짧은 길",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "포물선 $y^2 = 4x$ 위를 움직이는 점 P와 초점 F, 점 $A(3, 1)$에 대해 $\\overline{PA} + \\overline{PF}$의 최솟값은 얼마일까요?",
        figure: {
          anim: "H3FigParabolaTwoStrings",
          alt: "오른쪽으로 열린 포물선이 있고, 초점 F는 x축 위에, 점 A(3, 1)은 포물선의 안쪽에 있어요. 포물선 위쪽의 점 P가 A와 F에 선분으로 이어져 있어요.",
        },
        answer: 4,
        hints: [
          "파란 줄 PF를 주황 줄 PH(준선까지)로 바꿔 생각해 봐요.",
          "$\\overline{PA} + \\overline{PH}$는 A에서 P를 거쳐 준선 $x = -1$까지 가는 길이에요. 언제 가장 짧을까요?",
        ],
        explain: "포물선 위에서 $\\overline{PF} = \\overline{PH}$예요. 그래서 $\\overline{PA} + \\overline{PF} = \\overline{PA} + \\overline{PH}$이고, 이 길은 A에서 준선에 곧게 수직으로 내려갈 때 가장 짧아요. A에서 준선 $x = -1$까지 $3 + 1 = 4$이고, 이때 P는 $\\left(\\dfrac{1}{4}, 1\\right)$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "street",
      actors: [{ who: "harin", mood: "surprised" }, { who: "doyun", mood: "happy", pose: "point" }],
      prop: { item: "building" },
      lines: [
        { who: "harin", text: "원은 핀 하나면 되는데, 이건 자까지 있어야 그려져. 포물선이었어!" },
        { who: "doyun", text: "전파가 모이는 한\u00a0점이 바로 그 핀이고." },
      ],
    },
    {
      scene: "street",
      actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "minseo", mood: "happy" }],
      lines: [
        { who: "junho", text: "내가 찍은 도장마다 파란\u00a0줄이랑 주황\u00a0줄이 똑같았어!" },
        { who: "minseo", text: "초점과 준선에서 같은\u00a0거리인 점들을 모은 게 포물선이네." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H3ParabolaCompassStamps" },
    tex: "\\begin{gathered} \\text{초점 } F(p, 0), \\ \\text{준선 } x = -p \\\\ y^2 = 4px \\end{gathered}",
    line: "초점까지의 거리와 준선까지의 거리가 같은 점들이 포물선이에요.",
  },
};

export default lesson;
