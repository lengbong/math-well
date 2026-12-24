/**
 * 원과 직선의 위치 관계(고1 공통수학2, 원의 방정식).
 * 레슨 내내 쓰는 그림: "중심에서 직선까지의 틈". 중심에서 직선에 내린 파란 수선(거리 d)과
 * 같은 방향으로 그은 초록 반지름 r을 겹쳐 잰다. 파란 틈이 초록보다 짧으면 두 점, 같으면 한 점(접선), 길면 0개.
 * 식으로 보면: 직선을 원의 식에 대입한 x의 이차식 그래프(포물선)가 x축과 만나는 점의 수 = 판별식의 부호.
 * 위젯: CircleMeetGap(slide: 직선 옮기기 · 기울이기, quad: 대입한 이차식 그래프 / tangent: 원 위의 점에서의 접선)
 */
import type { Lesson } from "@/content/types";
import type { CircleMeetGapState } from "@/widgets/CircleMeetGap";

const st = (s: unknown): CircleMeetGapState | null => (s && typeof s === "object" && "count" in s && "slopeT" in s ? (s as CircleMeetGapState) : null);

const lesson: Lesson = {
  conceptId: "h1-circle-line",

  hook: {
    title: "호숫가를 지나는 도로",
    comic: [
      {
        scene: "park",
        narration: "호숫가에 곧은 도로를 새로 내요",
        actors: [{ who: "minseo", pose: "point" }, { who: "doyun", mood: "thinking" }],
        prop: { item: "map", label: "위로 5칸, 반지름 3칸" },
        lines: [
          { who: "minseo", text: "호수 중심에서 도로까지 위로 5칸, 반지름은 3칸. 2칸 떨어졌네." },
          { who: "doyun", text: "비스듬한 도로인데, 위로 잰 길이가 떨어진 거리 맞아?" },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "doyun", mood: "neutral" }, { who: "harin", mood: "thinking", pose: "think" }],
        lines: [
          { who: "doyun", text: "호수를 가로지르면 다리를, 스치면 전망대를 짓는대." },
          { who: "harin", text: "가로지를지 스칠지, 무엇과 무엇을 비교하면 알 수 있을까?" },
        ],
      },
    ],
    md: `아래 그림에서 원이 호수, 직선이 도로예요. 슬라이더로 도로를 옮기고 기울이며, 만나는 점이 **2개 → 1개 → 0개**로 바뀌는 순간 파란 틈 $d$와 초록 반지름 $r$을 비교해 보세요.`,
    widget: { widget: "CircleMeetGap", params: { mode: "slide", rr: 9, m: 1, k: 5 } },
  },

  steps: [
    {
      id: "count-by-gap",
      title: "파란 틈과 초록 반지름 비교하기",
      blocks: [
        {
          type: "widget",
          widget: "CircleMeetGap",
          params: { mode: "slide", rr: 9, m: 0, k: 1.5, lock: ["m"] },
          caption: "가로 직선을 위로 올려 보세요. 초록 반지름 끝이 파란 점선 밖으로 삐져나와 있을 때와, 파란 점선이 더 길 때 만나는 점은 몇 개인가요?",
        },
        {
          type: "text",
          md: `중심 O에서 직선에 **수직으로** 내린 파란 점선의 길이가 중심과 직선 사이의 거리 $d$예요(파란 틈). 같은 방향으로 그은 초록 막대는 반지름 $r$이에요.

초록이 파란 틈보다 길면 원이 직선 너머까지 뻗어 있어서 직선이 원을 **뚫고** 지나가요. 둘이 똑같으면 딱 **스치고**, 파란 틈이 더 길면 원이 직선에 **닿지 못해요**. 중3에서 배운 원과 접선 이야기 그대로예요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "반지름이 4인 원의 중심과 직선 사이의 거리가 3이에요. 원과 직선은 몇 개의 점에서 만날까요?",
            choices: ["서로 다른 두 점", "한 점(접해요)", "만나지 않아요", "알 수 없어요"],
            answer: 0,
            hints: ["파란 틈 $d = 3$과 초록 반지름 $r = 4$ 중 어느 쪽이 긴가요?"],
            explain: "$d = 3 < r = 4$라서 반지름이 직선 너머까지 뻗어요. 원과 직선은 서로 다른 두 점에서 만나요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "틈으로 보는 위치 관계",
          md: "- $d < r$: 서로 다른 두 점에서 만나요\n- $d = r$: 한 점에서 만나요(**접해요**). 이 직선이 **접선**\n- $d > r$: 만나지 않아요",
        },
      ],
    },
    {
      id: "slanted-gap",
      title: "비스듬한 직선의 틈 재기",
      blocks: [
        {
          type: "widget",
          widget: "CircleMeetGap",
          params: { mode: "slide", rr: 9, m: 1, k: 2 },
          caption: "기울기 m도 바꿔 보세요. 직선이 비스듬해도 파란 틈은 늘 직선에 수직이에요. k를 그대로 두고 m만 바꾸면 틈은 어떻게 되나요?",
        },
        {
          type: "text",
          md: `직선이 비스듬하면 틈 $d$를 눈으로 세기 어려워요. 그럴 때 **점과 직선 사이의 거리** 공식을 써요. 직선을 $ax + by + c = 0$ 꼴로 쓰고, 중심 $(x_1, y_1)$을 넣어요.`,
        },
        { type: "math", tex: "d = \\dfrac{|ax_1 + by_1 + c|}{\\sqrt{a^2 + b^2}}" },
        {
          type: "text",
          md: "예를 들어 원 $x^2 + y^2 = 9$와 직선 $y = x + 2$, 곧 $x - y + 2 = 0$이면 $d = \\dfrac{|0 - 0 + 2|}{\\sqrt{1 + 1}} = \\sqrt{2}$예요. 약 1.41로 반지름 3보다 짧으니 두 점에서 만나요. 위 그림의 처음 모습이 바로 이 경우예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "원점과 직선 $4x + 3y - 15 = 0$ 사이의 거리는 얼마일까요?",
            answer: 3,
            hints: ["$(x_1, y_1) = (0, 0)$을 넣으면 분자는 $|-15|$예요.", "분모는 $\\sqrt{4^2 + 3^2}$이에요."],
            explain: "$d = \\dfrac{|4 \\cdot 0 + 3 \\cdot 0 - 15|}{\\sqrt{16 + 9}} = \\dfrac{15}{5} = 3$이에요. 그래서 이 직선은 반지름이 3인 원 $x^2 + y^2 = 9$에 접해요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "원과 직선이 몇 점에서 만나는지 보려면, **중심과 직선 사이의 거리 $d$**를 공식으로 구해 반지름 $r$과 비교해요.",
        },
      ],
    },
    {
      id: "substitute",
      title: "식으로 보기: 대입하면 포물선이 나와요",
      blocks: [
        {
          type: "widget",
          widget: "CircleMeetGap",
          params: { mode: "slide", rr: 9, m: 1, k: 3, quad: true },
          caption: "아래 포물선은 직선의 식을 원의 식에 넣어 만든 이차식이에요. 위 그림의 교점 개수와 포물선이 x축과 만나는 점의 개수를 비교해 보세요.",
        },
        {
          type: "text",
          md: "교점은 원 위에도, 직선 위에도 있는 점이에요. 그러니 직선의 식 $y = x + 3$을 원의 식 $x^2 + y^2 = 9$의 $y$ 자리에 넣어요.",
        },
        { type: "math", tex: "x^2 + (x + 3)^2 = 9" },
        { type: "math", tex: "2x^2 + 6x = 0" },
        {
          type: "anim",
          anim: "H1CircleLineValue",
          caption: "직선 위의 점 Q를 원의 식에 넣은 값을 아래에 찍었어요. 값이 0인 곳과 가장 낮은 곳이 위 그림의 어디인지 보세요.",
        },
        {
          type: "check",
          key: "substitute.see",
          question: {
            kind: "numeric",
            prompt: "반지름 $r = 3$은 그대로 두고 직선을 다시 중심 쪽으로 밀어, 중심에서 직선까지의 거리가 $d = 2$가 됐어요. 이때 포물선의 꼭짓점의 높이는 얼마일까요?",
            answer: -5,
            hints: ["꼭짓점은 $\\overline{OQ}$가 가장 짧을 때, 곧 Q가 수선의 발에 있을 때 찍혀요.", "그때 $\\overline{OQ} = 2$예요. 넣은 값 $\\overline{OQ}^2 - 3^2$을 계산해요."],
            explain: "수선의 발에서 $\\overline{OQ} = d = 2$이니 넣은 값은 $2^2 - 3^2 = -5$예요. 꼭짓점이 $x$축보다 아래에 있으니 포물선은 $x$축과 두 번 만나고, 직선도 원과 두 점에서 만나요.",
          },
        },
        {
          type: "text",
          md: `처음 직선 $y = x + 3$으로 돌아가 $2x^2 + 6x = 0$을 풀어 봐요. $2x(x + 3) = 0$이니 $x = 0$ 또는 $x = -3$이고, 교점은 $(0, 3)$, $(-3, 0)$이에요. 이 이차방정식의 **실근이 곧 교점의 $x$좌표**예요. 아래 포물선이 $x$축과 만나는 분홍 점이 위 그림의 교점과 같은 세로줄에 있는 까닭이에요.

그래서 교점의 개수는 이차방정식의 **판별식** $D$로도 알 수 있어요. 판별식, 곧 $ax^2 + bx + c = 0$의 실근이 몇 개인지 알려 주는 수 $D = b^2 - 4ac$예요. 포물선이 $x$축을 두 번 지나면($D > 0$) 두 점, 스치면($D = 0$) 한 점, 떠 있으면($D < 0$) 0개예요.`,
        },
        {
          type: "check",
          key: "substitute.5",
          question: {
            kind: "numeric",
            prompt: "원 $x^2 + y^2 = 2$와 직선 $y = x + k$가 접할 때, 양수 $k$의 값은 얼마일까요?",
            answer: 2,
            hints: [
              "$y = x + k$를 대입하면 $2x^2 + 2kx + k^2 - 2 = 0$이에요.",
              "접하면 실근이 하나(중근)예요. $D = (2k)^2 - 4 \\cdot 2 \\cdot (k^2 - 2) = 0$을 풀어요.",
            ],
            explain: "$D = 4k^2 - 8k^2 + 16 = 16 - 4k^2 = 0$이니 $k^2 = 4$, 양수 $k = 2$예요. 거리로 확인하면 $d = \\dfrac{|k|}{\\sqrt{2}} = \\sqrt{2}$로 반지름 $\\sqrt{2}$와 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "두 가지 방법, 같은 답",
          md: "- 거리: $d < r$ / $d = r$ / $d > r$\n- 판별식(대입한 이차방정식): $D > 0$ / $D = 0$ / $D < 0$\n\n각 줄의 왼쪽부터 차례로 두 점, 한 점(접함), 0개예요.",
        },
      ],
    },
    {
      id: "tangent-slope",
      title: "기울기가 주어진 접선",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "원 $x^2 + y^2 = 5$에 접하고 기울기가 2인 직선을 만들어 보세요. $k$를 옮겨 만나는 점이 **딱 하나**가 되게 해요.",
            widget: "CircleMeetGap",
            params: { mode: "slide", rr: 5, m: 2, k: 1, lock: ["m"], quad: true },
            goal: (s) => {
              const t = st(s);
              return !!t && t.mode === "slide" && t.m === 2 && t.tangent;
            },
            hints: ["파란 틈이 초록 반지름 $\\sqrt{5}$와 같아질 때까지 $k$를 키워 보세요.", "아래 포물선의 꼭짓점이 $x$축에 딱 닿는 순간이에요."],
            explain: "$y = 2x + 5$ 또는 $y = 2x - 5$일 때 접해요. 거리로 확인하면 $d = \\dfrac{|k|}{\\sqrt{2^2 + 1}} = \\dfrac{5}{\\sqrt{5}} = \\sqrt{5}$예요.",
          },
        },
        {
          type: "text",
          md: "퍼즐에서 찾은 $k = \\pm 5$를 거리로 다시 셈해 봐요. 직선 $y = mx + k$와 원점 사이의 거리는 $\\dfrac{|k|}{\\sqrt{m^2 + 1}}$이고, 이것이 $r$과 같아야 접해요. 그래서 $|k| = r\\sqrt{m^2 + 1}$이에요.",
        },
        { type: "math", tex: "y = mx \\pm r\\sqrt{m^2 + 1}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "원 $x^2 + y^2 = 8$에 접하고 기울기가 1인 직선은 두 개예요. 그중 $y$절편이 양수인 직선의 $y$절편은 얼마일까요?",
            answer: 4,
            hints: ["$r = \\sqrt{8}$, $m = 1$을 공식에 넣어 봐요.", "$\\sqrt{8} \\times \\sqrt{2} = \\sqrt{16}$이에요."],
            explain: "$y = x \\pm \\sqrt{8} \\cdot \\sqrt{1 + 1} = x \\pm 4$예요. 양수인 $y$절편은 4예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "기울기가 m인 접선",
          md: "원 $x^2 + y^2 = r^2$에 접하고 기울기가 $m$인 직선은 **두 개**: $y = mx \\pm r\\sqrt{m^2 + 1}$\n원의 위아래(양쪽)에서 하나씩 스치기 때문이에요.",
        },
      ],
    },
    {
      id: "tangent-point",
      title: "원 위의 점에서 그은 접선",
      blocks: [
        {
          type: "widget",
          widget: "CircleMeetGap",
          params: { mode: "tangent", rr: 25, T: [3, 4] },
          caption: "점 T를 원을 따라 옮겨 보세요. 초록 반지름의 기울기와 접선의 기울기를 곱하면 늘 얼마인가요? 접선의 식에 T의 좌표가 어떻게 들어가나요?",
        },
        {
          type: "text",
          md: `접선은 접점을 지나는 반지름에 **수직**이에요(중3). 수직인 두 직선은 기울기의 곱이 $-1$이에요. T$(x_1, y_1)$이면 초록 반지름의 기울기는 $\\dfrac{y_1}{x_1}$, 접선의 기울기는 $-\\dfrac{x_1}{y_1}$이에요.

T를 지나고 기울기가 $-\\dfrac{x_1}{y_1}$인 직선을 정리하면, 놀랍게도 T의 **주황 좌표는 $x$ 앞에, 보라 좌표는 $y$ 앞에** 하나씩 붙은 꼴이 돼요. 오른쪽은 $x_1^2 + y_1^2$인데, T가 원 위에 있으니 이 값은 초록 $r^2$이에요.`,
        },
        { type: "math", tex: "x_1 x + y_1 y = r^2" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "원 $x^2 + y^2 = 10$ 위의 점 $(1, 3)$에서 그은 접선의 $y$절편은 얼마일까요?",
            answer: 10 / 3,
            hints: ["접선은 $1 \\cdot x + 3 \\cdot y = 10$이에요.", "$y$절편은 $x = 0$일 때의 $y$ 값이에요."],
            explain: "접선은 $x + 3y = 10$이에요. $x = 0$이면 $3y = 10$이니 $y$절편은 $\\dfrac{10}{3}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "원 위의 점일 때만",
          md: "$x_1 x + y_1 y = r^2$은 $(x_1, y_1)$이 **원 위의 점**일 때만 접선이에요. 원 $x^2 + y^2 = 5$ 밖의 점 $(0, 5)$에서 접선을 그을 때 이 식에 넣으면 안 돼요. 그럴 땐 $y = mx + 5$로 놓고 '틈 = 반지름'을 풀어요(보스 문제).",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-two-methods",
      question: "거리로 해도 되고 판별식으로 해도 된다는데, 왜 답이 똑같이 나와요?",
      answer: [
        {
          type: "text",
          md: "대입해서 만든 이차식은 사실 '**직선 위의 점에서 중심까지의 거리² − r²**'이에요(원의 식 $x^2 + y^2 - r^2$에 직선 위의 점을 넣은 것이니까요). 직선 위의 점 가운데 중심에 가장 가까운 점은 수선의 발이고, 그때 거리²은 $d^2$이에요. 그래서 포물선의 꼭짓점 높이가 정확히 $d^2 - r^2$이에요.\n\n$d < r$이면 꼭짓점이 $x$축 아래라 두 번 지나고($D > 0$), $d = r$이면 딱 닿고($D = 0$), $d > r$이면 떠 있어요($D < 0$). 같은 사실을 다른 그림으로 본 거예요.",
        },
      ],
      children: [
        {
          id: "why-which-method",
          question: "그럼 어느 방법을 쓰는 게 좋아요?",
          answer: [
            {
              type: "text",
              md: "원이라면 거리 쪽이 계산이 짧아요. 판별식은 원이 아닌 곡선(포물선 등)과 직선이 만나는지 볼 때도 쓸 수 있는 더 넓은 방법이에요. 교점의 좌표까지 구해야 하면 대입해서 푸는 수밖에 없어요.",
            },
          ],
          leadsTo: "h1-discriminant",
        },
        {
          id: "why-distance-formula",
          question: "점과 직선 사이의 거리 공식은 어디서 나와요?",
          answer: [
            {
              type: "text",
              md: "점에서 직선에 수선을 내리고, 그 발까지의 길이를 두 점 사이의 거리로 계산해 정리한 거예요. 수선이 가장 짧은 길이라서 '점과 직선 사이의 거리'로 정해요.",
            },
          ],
          leadsTo: "h1-point-line-distance",
        },
      ],
    },
    {
      id: "why-perpendicular",
      question: "접선은 왜 반지름과 꼭 수직이에요?",
      answer: [
        {
          type: "text",
          md: "직선이 T에서 원에 접한다는 건, 직선 위의 다른 점은 모두 원 밖에 있다는 뜻이에요. 그러면 직선 위에서 중심에 가장 가까운 점이 T예요. 한 점에서 직선까지 가장 짧은 길은 **수선**이니, 반지름 OT가 접선에 수직이에요. 파란 틈과 초록 반지름이 겹치는 순간이 바로 이 그림이에요.",
        },
      ],
      children: [
        {
          id: "why-product-minus-one",
          question: "수직이면 왜 기울기의 곱이 −1이에요?",
          answer: [
            {
              type: "text",
              md: "반지름의 계단이 가로 $x_1$, 세로 $y_1$이에요. 이 계단을 90° 돌리면 가로 $-y_1$, 세로 $x_1$인 계단이 되고, 이게 접선 방향이에요. 기울기는 $\\dfrac{y_1}{x_1}$과 $\\dfrac{x_1}{-y_1}$이라 곱하면 $-1$이에요.",
            },
          ],
          leadsTo: "h1-parallel-perpendicular",
        },
        {
          id: "why-tangent-m3",
          question: "중3에서 배운 증명을 다시 보고 싶어요",
          answer: [
            {
              type: "text",
              md: "접선이 OT와 수직이 아니라면, O에서 직선에 내린 수선의 발 H는 T가 아니에요. H를 사이에 두고 T의 반대쪽에 $\\overline{HT'} = \\overline{HT}$인 점 T′을 잡으면 T′도 원 위에 있어서, 직선이 원과 두 점에서 만나요. 접선이라는 데에 어긋나요.",
            },
          ],
          leadsTo: "m3-tangent-line",
        },
      ],
    },
    {
      id: "why-vertical-tangent",
      question: "T가 (5, 0)이면 접선의 기울기가 없다는데, x₁x + y₁y = r²는 그때도 맞아요?",
      answer: [
        {
          type: "text",
          md: "네. $5x + 0 \\cdot y = 25$, 곧 $x = 5$예요. 원의 오른쪽 끝에서 세로로 선 직선이고, 그림에서도 맞아요. 기울기 공식 $-\\dfrac{x_1}{y_1}$은 $y_1 = 0$이면 0으로 나누게 되어 못 쓰지만, $x_1 x + y_1 y = r^2$ 꼴은 이런 경우까지 한꺼번에 담아요.",
        },
      ],
      children: [
        {
          id: "why-vertical-no-slope",
          question: "세로로 선 직선은 왜 기울기가 없어요?",
          answer: [
            {
              type: "text",
              md: "기울기는 (세로 변화) ÷ (가로 변화)예요. 세로선 위에서는 가로로 전혀 움직이지 않아서 가로 변화가 0이고, 0으로는 나눌 수 없어요.",
            },
          ],
          leadsTo: "m2-slope",
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 원과 직선의 관계는 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "게임에서 공이 벽에 부딪혔는지 알아볼 때 써요. 공의 중심에서 벽(직선)까지의 거리가 반지름 이하가 되는 순간이 부딪힌 순간이에요. 로봇 청소기가 벽을 따라 돌 때도 같은 계산을 해요.\n\n도로나 철도를 설계할 때는 곧은 길과 둥근 커브를 **접선**으로 이어요. 이음매에서 방향이 갑자기 꺾이지 않아 차가 매끄럽게 달릴 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-use-wall",
          question: "공이 벽에 닿는 순간을 어떻게 식으로 써요?",
          answer: [
            {
              type: "text",
              md: "벽을 $ax + by + c = 0$, 공의 중심을 $(x_1, y_1)$, 반지름을 $r$이라 하면 '닿았다'는 $\\dfrac{|ax_1 + by_1 + c|}{\\sqrt{a^2 + b^2}} \\le r$이에요. 점과 직선 사이의 거리 공식 하나로 끝나요.",
            },
          ],
          leadsTo: "h1-point-line-distance",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "count-high-line",
      title: "높이 지나는 직선",
      level: 1,
      question: {
        kind: "choice",
        prompt: "원 $x^2 + y^2 = 9$와 직선 $y = 4$는 어떻게 만날까요?",
        choices: ["서로 다른 두 점에서 만나요", "한 점에서 만나요(접해요)", "만나지 않아요", "알 수 없어요"],
        answer: 2,
        hints: ["가로 직선 $y = 4$와 중심 O 사이의 파란 틈은 몇 칸인가요? 반지름은요?"],
        explain: "중심과 직선 $y = 4$ 사이의 거리는 4이고 반지름은 3이에요. $d = 4 > r = 3$이라 만나지 않아요.",
      },
    },
    {
      id: "tangent-at-point",
      title: "접점의 좌표를 붙이기만",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "원 $x^2 + y^2 = 25$ 위의 점 $(3, 4)$에서 그은 접선을 $3x + 4y = k$로 나타낼 때, $k$의 값은 얼마일까요?",
        answer: 25,
        hints: ["접선의 식은 $x_1 x + y_1 y = r^2$이에요. 오른쪽에는 무엇이 오나요?"],
        explain: "$x_1 = 3$, $y_1 = 4$, $r^2 = 25$이니 접선은 $3x + 4y = 25$예요. 점 $(3, 4)$를 넣으면 $9 + 16 = 25$로 맞아요.",
      },
    },
    {
      id: "slope-three-quarters",
      title: "기울기가 3/4인 접선",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "점 T를 원 $x^2 + y^2 = 25$ 위에서 옮겨, T에서의 접선의 기울기가 $\\dfrac{3}{4}$이 되게 해 보세요.",
        widget: "CircleMeetGap",
        params: { mode: "tangent", rr: 25, T: [5, 0] },
        goal: (s) => {
          const t = st(s);
          return !!t && t.mode === "tangent" && t.slopeT !== null && Math.abs(t.slopeT - 0.75) < 1e-6;
        },
        hints: [
          "접선과 초록 반지름은 수직이라 기울기의 곱이 $-1$이에요. 반지름의 기울기는 얼마여야 하나요?",
          "반지름의 기울기가 $-\\dfrac{4}{3}$이려면, 계단이 가로 3칸에 세로로 4칸 **내려가야** 해요(또는 그 반대 방향).",
        ],
        explain: "반지름의 기울기가 $-\\dfrac{4}{3}$이어야 해요. T$(3, -4)$ 또는 T$(-3, 4)$예요. 예를 들어 T$(3, -4)$에서의 접선은 $3x - 4y = 25$, 곧 $y = \\dfrac{3}{4}x - \\dfrac{25}{4}$예요.",
      },
    },
    {
      id: "integer-k",
      title: "두 점에서 만나는 정수 k",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "원 $x^2 + y^2 = 4$와 직선 $y = x + k$가 서로 다른 두 점에서 만나도록 하는 **정수** $k$는 모두 몇 개일까요?",
        answer: 5,
        hints: ["파란 틈은 $d = \\dfrac{|k|}{\\sqrt{2}}$예요. 이게 반지름 2보다 짧아야 해요.", "$|k| < 2\\sqrt{2}$이고, $2\\sqrt{2}$는 약 2.83이에요."],
        explain: "$\\dfrac{|k|}{\\sqrt{2}} < 2$에서 $|k| < 2\\sqrt{2} \\approx 2.83$이에요. 정수 $k$는 $-2, -1, 0, 1, 2$로 5개예요.",
      },
    },
    {
      id: "chord-length",
      title: "직선이 자른 현의 길이",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "원 $x^2 + y^2 = 25$와 직선 $3x - 4y + 15 = 0$이 두 점 A, B에서 만나요. 선분 AB의 길이는 얼마일까요?",
        figure: {
          anim: "H1FigCircleLines",
          params: { mode: "chord" },
          alt: "중심이 O인 원을 오른쪽 위로 올라가는 직선 3x − 4y + 15 = 0이 가로질러 두 점 A, B에서 만나요. 원 안쪽의 선분 AB에 물음표가 있어요.",
        },
        answer: 8,
        hints: [
          "먼저 파란 틈 $d$를 구해요. 공식에 $(0, 0)$을 넣어요.",
          "중심, 수선의 발, 교점 A가 직각삼각형을 만들어요. 빗변은 반지름 5예요.",
        ],
        explain: "$d = \\dfrac{|15|}{\\sqrt{9 + 16}} = 3$이에요. 수선의 발에서 A까지는 $\\sqrt{5^2 - 3^2} = 4$이고, 수선은 현을 이등분하니 $\\overline{AB} = 2 \\times 4 = 8$이에요.",
      },
    },
    {
      id: "outside-point",
      title: "원 밖의 점에서 그은 두 접선",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "점 $(0, 5)$에서 원 $x^2 + y^2 = 5$에 그은 두 접선의 기울기를 곱하면 얼마일까요?",
        figure: {
          anim: "H1FigCircleLines",
          params: { mode: "tangents" },
          alt: "좌표평면에 중심이 원점인 원이 있고, 원 위쪽 y축 위의 점 (0, 5)에서 두 직선이 왼쪽 아래와 오른쪽 아래로 뻗어 원의 양옆에 닿아요. 두 직선 옆에 물음표가 하나씩 있어요.",
        },
        answer: -4,
        hints: [
          "점 $(0, 5)$를 지나는 직선을 $y = mx + 5$, 곧 $mx - y + 5 = 0$으로 놓아요.",
          "원점까지의 거리 $\\dfrac{5}{\\sqrt{m^2 + 1}}$이 반지름 $\\sqrt{5}$와 같아야 해요.",
        ],
        explain: "$\\dfrac{5}{\\sqrt{m^2 + 1}} = \\sqrt{5}$에서 $\\sqrt{m^2 + 1} = \\sqrt{5}$, $m^2 = 4$, $m = 2$ 또는 $-2$예요. 곱은 $-4$예요. 위의 '기울기가 주어진 접선' 퍼즐에서 본 $y = 2x + 5$가 그중 하나예요.",
      },
    },
  ],

  outro: [
    {
      scene: "park",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "doyun", mood: "happy", pose: "point" }],
      prop: { item: "map", label: "호수와 도로" },
      lines: [
        { who: "minseo", text: "재는 방향이 틀렸구나. 도로에 수직으로 잰 틈이 진짜 거리야." },
        { who: "doyun", text: "그 틈 $d$가 반지름 $r$보다 짧으면 다리, 같으면 전망대네." },
      ],
    },
    {
      scene: "park",
      actors: [{ who: "harin", mood: "happy", pose: "cheer" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "harin", text: "도로의 식을 호수의 식에 넣고 판별식을 봐도 답이 같아!" },
        { who: "pago", text: "넣은 값의 꼭짓점 높이가 $d^2 - r^2$이라서 그래요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H1CircleLineValue" },
    line: "중심과 직선 사이의 거리가 반지름보다 짧으면 두 점, 같으면 한 점, 길면 만나지 않아요.",
  },
};

export default lesson;
