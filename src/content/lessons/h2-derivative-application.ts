/**
 * 도함수의 활용(고2, 미적분Ⅰ): 최대·최소, 방정식의 실근, 부등식, 속도와 가속도.
 * 그림 비유: "곡선 위에 대는 가로선 자"와 "범위 창문"(고1 이차함수의 최대·최소와 같은 그림).
 *   - 범위 창문(청록): 후보는 양 끝과 창문 안의 꼭대기·골짜기뿐. 최댓값 주황 막대, 최솟값 분홍 막대.
 *   - 가로선 자(청록): y = k를 위아래로 옮기면 곡선과 만나는 점의 수 = 방정식 f(x) = k의 실근의 수.
 *     분홍 점선(극댓값·극솟값 높이)을 지날 때 개수가 바뀐다. 곡선이 가로선 아래로 안 내려가면 부등식 f(x) ≥ k.
 *   - 위치 그래프에 댄 보라 자의 기울기 = 속도.
 * 위젯: H2DerivUseLevelLine, H2DerivUseBoxFold, H2DerivUseMotionTrack
 */
import type { Lesson } from "@/content/types";
import type { H2DerivUseLevelLineState } from "@/widgets/H2DerivUseLevelLine";
import type { H2DerivUseMotionTrackState } from "@/widgets/H2DerivUseMotionTrack";

const level = (s: unknown): H2DerivUseLevelLineState | null =>
  s && typeof s === "object" && "mode" in s && ("count" in s || "maxAt" in s) ? (s as H2DerivUseLevelLineState) : null;
const motion = (s: unknown): H2DerivUseMotionTrackState | null =>
  s && typeof s === "object" && "dir" in s && "v" in s ? (s as H2DerivUseMotionTrackState) : null;

const lesson: Lesson = {
  conceptId: "h2-derivative-application",

  hook: {
    title: "종이 한 장으로 가장 큰 상자를",
    comic: [
      {
        scene: "workshop",
        narration: "동아리 바자회 준비",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "junho", mood: "neutral" }],
        prop: { item: "paper", label: "$12\\text{ cm} \\times 12\\text{ cm}$" },
        lines: [
          { who: "doyun", text: "이 $12\\text{ cm}$ 정사각형 종이로 뚜껑 없는 사탕 상자를 접자!" },
          { who: "junho", text: "네 귀퉁이를 잘라야 접히는데, 몇\u00a0cm씩 잘라?" },
        ],
      },
      {
        scene: "workshop",
        actors: [{ who: "minseo", mood: "neutral", pose: "think" }, { who: "doyun", mood: "happy" }],
        lines: [
          { who: "minseo", text: "조금 자르면 납작하고, 많이\u00a0자르면 바닥이 좁아져." },
          { who: "doyun", text: "$6\\text{ cm}$면 바닥이 없어지니까, 딱 중간인 $3\\text{ cm}$가 제일 크겠네." },
        ],
      },
      {
        scene: "workshop",
        narration: "두 상자에 사탕을 담아 보니",
        actors: [{ who: "minseo", mood: "surprised", pose: "point" }, { who: "doyun", mood: "thinking" }],
        prop: { item: "box", count: 2 },
        lines: [
          { who: "minseo", text: "$3\\text{ cm}$보다 조금 덜 자른 상자에 사탕이 더 들어가." },
          { who: "doyun", kind: "think", text: "높이는 낮아졌는데 왜 더 담기지?" },
        ],
      },
      {
        scene: "workshop",
        actors: [{ who: "pago", mood: "thinking" }, { who: "doyun", mood: "thinking", pose: "think" }],
        lines: [{ who: "pago", text: "몇\u00a0cm씩 잘라\u00a0내야 상자에 가장 많이 담길까요?" }],
      },
    ],
    md: "슬라이더로 잘라 내는 길이(빨강)를 바꾸며 부피를 견주어 보세요. 중간인 $3$ cm보다 덜 자르면 부피는 어떻게 달라지나요?",
    widget: { widget: "H2DerivUseBoxFold", params: { L: 12, x: 0.5, slope: false } },
  },

  steps: [
    {
      id: "closed-max-min",
      title: "범위 창문 속 가장 높은 곳과 낮은 곳",
      blocks: [
        {
          type: "text",
          md: "고1에서 이차함수의 최댓값·최솟값은 범위(창문)의 **양 끝**과 창문 안의 **꼭짓점**만 비교하면 됐어요. 삼차함수 $y = x^3 - 3x$에서도 그럴까요? 아래 손잡이로 창문을 옮기며 주황 막대(최대)와 분홍 막대(최소)가 어디에 서는지 보세요.",
        },
        {
          type: "widget",
          widget: "H2DerivUseLevelLine",
          params: { mode: "window", lo: -2, hi: 2 },
          caption: "후보 막대는 어디에만 서나요? 창문을 −2 ≤ x ≤ 3으로 넓히면 최댓값은 어디로 옮겨 가나요?",
        },
        {
          type: "text",
          md: "후보 막대는 창문의 양 끝과, 창문 안의 **꼭대기(극대)·골짜기(극소)**에만 서요. 그 사이에서는 곡선이 한 방향으로만 오르거나 내리니, 가장 높은 곳과 낮은 곳이 생길 수 없어요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "닫힌구간 [a, b]에서의 최댓값·최솟값",
          md: "1. $f'(x) = 0$인 $x$ 중 $a$와 $b$ 사이에 있는 것을 찾아요.\n2. 그곳의 함숫값(극값)과 양 끝의 함숫값 $f(a)$, $f(b)$를 모두 구해요.\n3. 가장 큰 것이 최댓값, 가장 작은 것이 최솟값이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "닫힌구간 $[-3, 0]$에서 함수 $f(x) = x^3 - 3x$의 최댓값은 얼마일까요?",
            answer: 2,
            hints: ["$f'(x) = 3(x + 1)(x - 1) = 0$인 $x$ 중 $-3$과 0 사이에 있는 것은 $-1$이에요.", "$f(-3)$, $f(-1)$, $f(0)$을 비교해요."],
            explain: "후보는 $f(-3) = -27 + 9 = -18$, $f(-1) = -1 + 3 = 2$, $f(0) = 0$이에요. 가장 큰 값은 극댓값과 같은 2예요(최솟값은 $-18$).",
          },
        },
      ],
    },
    {
      id: "box",
      title: "실생활 최적화: 가장 큰 상자",
      blocks: [
        {
          type: "text",
          md: "처음의 상자 문제로 돌아가요. 잘라 내는 길이를 $x$ cm라 하면 밑면은 $(12 - 2x)$ cm, 높이는 $x$ cm예요. 슬라이더를 움직이며 아래 파란 부피 그래프의 꼭대기를 찾고, 그곳에서 보라 자가 어떻게 되는지 보세요.",
        },
        {
          type: "widget",
          widget: "H2DerivUseBoxFold",
          params: { L: 12, x: 1 },
          caption: "보라 자의 기울기 V′(x)가 0이 되는 x는 몇인가요? 그때 부피는요?",
        },
        {
          type: "anim",
          anim: "H2DerivAppBoxFold",
          caption: "자르는 길이에 따라 상자와 부피 그래프가 함께 변해요. 곡선에 댄 보라 자가 평평해지는 곳은 어디인가요?",
        },
        {
          type: "check",
          key: "box.see",
          question: {
            kind: "choice",
            prompt: "이번에는 한 변이 18 cm인 종이로 똑같이 접어요. 부피는 $V(x) = x(18 - 2x)^2$이에요. 다음 중 부피가 가장 큰 상자는 몇 cm씩 잘라 낸 것일까요?",
            choices: ["2 cm", "3 cm", "4.5 cm", "6 cm"],
            answer: 1,
            hints: ["2 cm씩 잘라 내면 부피는 $2 \\times 14 \\times 14 = 392$ cm³예요. 나머지도 구해 견주어 보세요.", "중간인 4.5 cm는 $4.5 \\times 9 \\times 9 = 364.5$ cm³예요. 2 cm보다 작아요."],
            explain: "2 cm는 392, 3 cm는 $3 \\times 12 \\times 12 = 432$, 4.5 cm는 364.5, 6 cm는 $6 \\times 6 \\times 6 = 216$이라 3 cm일 때 가장 커요. 부피 곡선에 자를 대도 $x = 3$에서 평평해요($V'(3) = 0$). 종이가 달라져 꼭대기 자리는 바뀌었지만, 이번에도 중간(4.5 cm)보다 왼쪽이에요.",
          },
        },
        {
          type: "text",
          md: "다시 한 변이 12 cm인 종이예요. 그림에서 자가 평평했던 $x = 2$를 이번에는 식으로 찾아봐요.",
        },
        { type: "math", tex: "V(x) = x(12 - 2x)^2" },
        {
          type: "text",
          md: "변의 길이는 양수여야 하니 $x > 0$, $12 - 2x > 0$에서 범위는 $0 < x < 6$이에요. 전개하면 $V(x) = 4x^3 - 48x^2 + 144x$이니, 미분하면 $V'(x) = 12x^2 - 96x + 144 = 12(x - 2)(x - 6)$이에요. 범위 안에서 $V'(x) = 0$인 곳은 $x = 2$예요. 그 왼쪽에서 $V' > 0$(증가), 오른쪽에서 $V' < 0$(감소)이라 $x = 2$에서 극대이면서 최대예요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "최적화 문제를 푸는 순서",
          md: "1. 구하는 양을 한 문자 $x$의 식으로 나타내요.\n2. $x$의 범위를 정해요(길이·개수는 양수 등).\n3. 미분해 증감을 조사하고, 범위 안에서 최댓값·최솟값을 찾아요.",
        },
        {
          type: "check",
          key: "box.5",
          question: {
            kind: "numeric",
            prompt: "한 변이 12 cm인 종이로 만든 위 상자의 부피의 최댓값은 몇 cm³일까요?",
            answer: 128,
            unit: "cm³",
            hints: ["$x = 2$일 때 밑면의 한 변은 $12 - 4 = 8$ cm예요."],
            explain: "$V(2) = 2 \\times 8^2 = 128$이에요. 밑면 8 cm × 8 cm, 높이 2 cm인 상자가 가장 많이 담겨요.",
          },
        },
      ],
    },
    {
      id: "root-count",
      title: "방정식의 실근 = 가로선과 만나는 점",
      blocks: [
        {
          type: "text",
          md: "방정식 $x^3 - 3x = k$의 실근은 몇 개일까요? 식을 풀지 않고 그림으로 세어 봐요. 파란 곡선 $y = x^3 - 3x$에 청록 **가로선** $y = k$를 대고, 오른쪽 손잡이로 가로선을 위아래로 옮겨 보세요.",
        },
        {
          type: "widget",
          widget: "H2DerivUseLevelLine",
          params: { mode: "level", k: 0 },
          caption: "만나는 점이 3개, 2개, 1개가 되는 k는 각각 어디인가요? 분홍 점선과 어떤 관계가 있나요?",
        },
        {
          type: "text",
          md: "곡선의 높이가 $k$인 곳이 방정식 $f(x) = k$의 해예요. 그래서 **만나는 점의 수 = 서로 다른 실근의 수**예요. 개수는 가로선이 분홍 점선(극댓값 2, 극솟값 $-2$)을 지날 때 바뀌어요.\n\n- $-2 < k < 2$: 3개\n- $k = 2$ 또는 $k = -2$: 2개(꼭대기나 골짜기에 살짝 닿아요)\n- $k > 2$ 또는 $k < -2$: 1개",
        },
        {
          type: "callout",
          tone: "idea",
          md: "방정식 $f(x) = k$의 서로 다른 실근의 개수는 곡선 $y = f(x)$와 가로선 $y = k$의 교점의 개수예요. 극댓값·극솟값이 개수가 바뀌는 문턱이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "방정식 $x^3 - 3x - 1 = 0$의 서로 다른 실근의 개수는 얼마일까요?",
            answer: 3,
            hints: ["$x^3 - 3x = 1$로 옮기면 가로선 $y = 1$과의 교점의 개수예요.", "1은 극솟값 $-2$와 극댓값 2 사이에 있나요?"],
            explain: "$x^3 - 3x = 1$이고, $-2 < 1 < 2$라 가로선 $y = 1$은 곡선과 세 점에서 만나요. 서로 다른 실근은 3개예요.",
          },
        },
      ],
    },
    {
      id: "inequality",
      title: "부등식: 가장 낮은 곳도 가로선 위에 있으면",
      blocks: [
        {
          type: "text",
          md: "$x \\ge 0$에서 부등식 $x^3 - 3x \\ge k$가 **늘** 성립하려면 $k$는 얼마 이하여야 할까요? 이번에는 $x \\ge 0$인 부분의 곡선만 진하게 그렸어요. 가로선을 옮기며, 곡선이 가로선 아래로 내려가는 곳(빨강)이 사라지는 높이를 찾아보세요.",
        },
        {
          type: "widget",
          widget: "H2DerivUseLevelLine",
          params: { mode: "level", k: 1, from: 0 },
          caption: "빨강 부분이 하나도 없게 하는 가장 높은 가로선은 어디인가요? 그 높이는 곡선의 어떤 값과 같은가요?",
        },
        {
          type: "text",
          md: "곡선의 **가장 낮은 곳**이 가로선 위(또는 위에 닿음)에 있으면, 나머지는 모두 그보다 높으니 부등식이 늘 성립해요. $x \\ge 0$에서 $f(x) = x^3 - 3x$는 $x = 1$에서 가장 낮고, 그 값은 $-2$예요. 그래서 $k \\le -2$예요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "어떤 범위의 모든 $x$에 대해 $f(x) \\ge k$ ⟺ 그 범위에서 ($f(x)$의 최솟값) $\\ge k$.\n\n$f(x) \\ge g(x)$를 보일 때는 $h(x) = f(x) - g(x)$로 놓고 $h(x)$의 최솟값이 0 이상임을 보여요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$x \\ge 0$인 모든 실수 $x$에 대해 부등식 $x^3 - 3x + a \\ge 0$이 성립하도록 하는 실수 $a$의 최솟값은 얼마일까요?",
            answer: 2,
            hints: ["$x^3 - 3x \\ge -a$로 옮기면 위 그림과 같아요.", "$x \\ge 0$에서 $x^3 - 3x$의 최솟값은 $-2$예요."],
            explain: "$x \\ge 0$에서 $x^3 - 3x + a$의 최솟값은 $x = 1$일 때의 $-2 + a$예요. 이것이 0 이상이어야 하니 $a \\ge 2$, 최솟값은 2예요.",
          },
        },
      ],
    },
    {
      id: "velocity",
      title: "속도와 가속도: 위치 그래프에 댄 자",
      blocks: [
        {
          type: "text",
          md: "수직선 위를 움직이는 점 P의 시각 $t$에서의 위치가 $x(t) = t^3 - 6t^2 + 9t$예요. 시각을 0부터 천천히 늘려 보세요. 위 수직선의 주황 점이 어떻게 움직이고, 아래 위치 그래프에 댄 보라 자는 어떻게 기우나요?",
        },
        {
          type: "widget",
          widget: "H2DerivUseMotionTrack",
          params: { t: 0 },
          caption: "점 P가 멈췄다가 방향을 바꾸는 시각은 언제인가요? 그때 보라 자는 어떤가요?",
        },
        {
          type: "text",
          md: "위치 그래프의 접선의 기울기, 즉 위치의 순간변화율이 **속도** $v(t) = x'(t)$예요. 보라 자가 위로 기울면 $v > 0$이라 오른쪽으로, 아래로 기울면 $v < 0$이라 왼쪽으로 가요. 자가 평평한 순간($v = 0$) 점은 멈추고, 그 앞뒤로 부호가 바뀌면 방향을 바꿔요.\n\n속도의 순간변화율 $a(t) = v'(t)$를 **가속도**라고 해요.",
        },
        { type: "math", tex: "v(t) = 3t^2 - 12t + 9 = 3(t - 1)(t - 3)" },
        { type: "math", tex: "a(t) = 6t - 12" },
        {
          type: "callout",
          tone: "idea",
          md: "위치 $x(t)$ → 미분 → 속도 $v(t) = x'(t)$ → 미분 → 가속도 $a(t) = v'(t)$\n\n$v(t) = 0$이고 그 앞뒤로 $v$의 부호가 바뀌는 순간 운동 방향이 바뀌어요. 속력은 $|v(t)|$예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "위의 점 P의 시각 $t = 2$에서의 속도는 얼마일까요?",
            answer: -3,
            hints: ["$v(t) = 3t^2 - 12t + 9$에 $t = 2$를 넣어요."],
            explain: "$v(2) = 12 - 24 + 9 = -3$이에요. 음수이니 이때 P는 왼쪽(− 방향)으로 속력 3으로 움직여요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-candidates",
      question: "왜 최댓값·최솟값은 양 끝이나 극값에서만 나와요?",
      answer: [
        {
          type: "text",
          md: "$f'(x) = 0$인 점으로 범위를 나누면, 각 조각 안에서는 $f'(x)$의 부호가 하나로 정해져 곡선이 계속 오르거나 계속 내려요. 그런 조각에서 가장 높은 곳과 낮은 곳은 조각의 끝이고, 조각의 끝은 '범위의 끝' 아니면 '$f'(x) = 0$인 점'이에요.",
        },
      ],
      children: [
        {
          id: "why-quadratic-same",
          question: "이차함수에서 배운 것과 같은 거예요?",
          answer: [
            {
              type: "text",
              md: "네. 이차함수에서는 $f'(x) = 0$인 점이 꼭짓점 하나뿐이었어요. 그래서 '양 끝과 범위 안의 꼭짓점'을 비교했죠. 삼차함수에서는 그런 점이 둘까지 생길 뿐이에요.",
            },
          ],
          leadsTo: "h1-quadratic-max-min",
        },
      ],
    },
    {
      id: "why-horizontal-line",
      question: "왜 방정식의 실근이 가로선과 만나는 점이에요?",
      answer: [
        {
          type: "text",
          md: "$f(x) = k$를 만족시키는 $x$는 '곡선의 높이가 $k$인 곳'이에요. 높이가 $k$인 곳을 모두 모으면 가로선 $y = k$ 위에 놓여요. 그래서 교점의 $x$좌표가 실근이고, 교점의 수가 실근의 수예요.",
        },
      ],
      children: [
        {
          id: "why-f-equals-g",
          question: "$f(x) = g(x)$ 꼴이면 어떻게 해요?",
          answer: [
            {
              type: "text",
              md: "두 곡선 $y = f(x)$와 $y = g(x)$의 교점을 세거나, 한쪽으로 모아 $f(x) - g(x) = k$ 꼴로 만들어 가로선과의 교점을 세요. 문자 $k$만 한쪽에 따로 두면 가로선 하나를 위아래로 움직이는 그림이 돼서 편해요.",
            },
          ],
          leadsTo: "h1-quadratic-eq-function",
        },
      ],
    },
    {
      id: "why-inequality-min",
      question: "부등식을 왜 최솟값으로 증명해요?",
      answer: [
        {
          type: "text",
          md: "'모든 $x$에서 $h(x) \\ge 0$'을 하나하나 확인할 수는 없어요. 대신 **가장 낮은 값** 하나만 0 이상이면, 나머지는 그보다 높으니 모두 0 이상이에요. 확인할 것이 무한히 많은 문제를 하나로 줄이는 거예요.",
        },
      ],
      children: [
        {
          id: "why-quadratic-ineq",
          question: "이차부등식에서도 이렇게 했어요?",
          answer: [
            {
              type: "text",
              md: "네. $x^2 - 2x + 3 > 0$이 늘 성립하는 이유는 $(x - 1)^2 + 2$의 최솟값 2가 양수이기 때문이었어요. 포물선 전체가 $x$축 위에 떠 있는 그림이었죠. 삼차 이상에서는 꼭짓점 대신 미분으로 가장 낮은 곳을 찾아요.",
            },
          ],
          leadsTo: "h1-quadratic-inequality",
        },
      ],
    },
    {
      id: "why-velocity-sign",
      question: "속도가 음수라는 게 무슨 뜻이에요?",
      answer: [
        {
          type: "text",
          md: "수직선의 왼쪽(− 방향)으로 움직인다는 뜻이에요. 속도의 부호는 **방향**, 크기는 **빠르기**를 알려 줘요. 그래서 빠르기만 말하는 속력은 $|v(t)|$예요. $v = -3$과 $v = 3$은 속력이 3으로 같고 방향만 반대예요.",
        },
      ],
      children: [
        {
          id: "why-accel-negative",
          question: "가속도가 음수면 느려지는 거예요?",
          answer: [
            {
              type: "text",
              md: "꼭 그렇지 않아요. 속도와 가속도의 부호가 **같으면 빨라지고, 다르면 느려져요.** 위의 점 P는 $t = 1.5$일 때 $v = -2.25$, $a = -3$으로 둘 다 음수라, 왼쪽으로 가면서 점점 빨라지고 있어요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "'가장 좋은 선택'을 계산으로 찾을 수 있어요. 같은 재료로 가장 많이 담는 상자, 이익이 가장 큰 생산량, 연료가 가장 적게 드는 속도처럼요. 또 위치 기록만으로 속도와 가속도를 알아내서, 자동차의 급제동이나 로켓의 움직임을 분석하는 데도 써요.",
        },
      ],
      children: [
        {
          id: "why-real-range",
          question: "실생활 문제에서 범위는 왜 꼭 정해요?",
          answer: [
            {
              type: "text",
              md: "식 $V(x) = x(12 - 2x)^2$은 $x = 8$에서도 값이 나오지만, 12 cm 종이에서 8 cm씩 잘라 낼 수는 없어요. 범위 밖의 극값은 '만들 수 없는 상자'라 답이 될 수 없어서, 범위를 먼저 정하고 그 안에서만 비교해요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "two-roots",
      title: "실근을 2개로",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "가로선을 옮겨 방정식 $x^3 - 3x = k$의 서로 다른 실근이 **2개**가 되게 해 보세요.",
        widget: "H2DerivUseLevelLine",
        params: { mode: "level", k: 0 },
        goal: (s) => {
          const g = level(s);
          return !!g && g.mode === "level" && g.count === 2;
        },
        hints: ["만나는 점이 2개가 되려면 가로선이 곡선에 '살짝 닿는' 곳이 있어야 해요.", "분홍 점선의 높이를 보세요."],
        explain: "가로선이 꼭대기(극댓값 2)나 골짜기(극솟값 $-2$)에 닿으면 한 점에서는 살짝 닿고 다른 한 점에서는 뚫고 지나가 교점이 2개예요. 그래서 $k = 2$ 또는 $k = -2$예요.",
      },
    },
    {
      id: "interval-max",
      title: "창문 속 최댓값",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "닫힌구간 $[0, 3]$에서 함수 $f(x) = x^3 - 3x$의 최댓값은 얼마일까요?",
        answer: 18,
        hints: ["후보는 양 끝 $x = 0$, $x = 3$과 범위 안의 $x = 1$이에요."],
        explain: "$f(0) = 0$, $f(1) = -2$, $f(3) = 27 - 9 = 18$이니 최댓값은 18이에요. 극댓값(2)이 아니라 오른쪽 끝에서 최댓값이 나왔어요.",
      },
    },
    {
      id: "second-turn",
      title: "두 번째로 돌아서는 순간",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "위치가 $x(t) = t^3 - 6t^2 + 9t$인 점 P가 움직이기 시작한 뒤 **두 번째로 운동 방향을 바꾸는 순간**으로 시각을 맞춰 보세요.",
        widget: "H2DerivUseMotionTrack",
        params: { t: 0 },
        goal: (s) => {
          const g = motion(s);
          return !!g && g.dir === "stop" && g.t === 3;
        },
        hints: ["방향을 바꾸는 순간에는 보라 자가 평평해요($v = 0$).", "$v(t) = 3(t - 1)(t - 3)$이에요."],
        explain: "$v(t) = 3(t - 1)(t - 3)$은 $t = 1$, $t = 3$에서 0이고 그 앞뒤로 부호가 바뀌어요. 첫 번째는 $t = 1$(위치 4에서 왼쪽으로 돌아섬), 두 번째는 $t = 3$(위치 0에서 다시 오른쪽으로 돌아섬)이에요.",
      },
    },
    {
      id: "first-stop-position",
      title: "처음 멈춘 곳",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "수직선 위를 움직이는 점의 시각 $t$에서의 위치가 $x(t) = t^3 - 6t^2 + 9t$예요. 이 점이 출발한 뒤 처음으로 멈추는 순간의 위치는 얼마일까요?",
        answer: 4,
        hints: ["멈추는 순간은 $v(t) = 0$일 때예요.", "$v(t) = 3(t - 1)(t - 3)$이니 처음은 $t = 1$이에요."],
        explain: "$v(t) = 0$인 $t$는 1과 3이고, 처음은 $t = 1$이에요. 그때 위치는 $x(1) = 1 - 6 + 9 = 4$예요.",
      },
    },
    {
      id: "rect-box",
      title: "직사각형 종이 상자",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "가로 16 cm, 세로 10 cm인 직사각형 종이의 네 귀퉁이에서 한 변이 $x$ cm인 정사각형을 잘라 내고 접어 뚜껑 없는 상자를 만들어요. 상자의 부피의 최댓값은 몇 cm³일까요?",
        answer: 144,
        unit: "cm³",
        hints: ["$V(x) = x(16 - 2x)(10 - 2x)$이고 범위는 $0 < x < 5$예요.", "$V'(x) = 12x^2 - 104x + 160 = 4(3x - 20)(x - 2)$예요."],
        explain: "$V(x) = 4x^3 - 52x^2 + 160x$, $V'(x) = 4(3x - 20)(x - 2)$예요. 범위 $0 < x < 5$ 안에서 $V'(x) = 0$인 것은 $x = 2$뿐이고(20/3은 범위 밖), 그 앞뒤로 + → −라 최대예요. $V(2) = 2 \\times 12 \\times 6 = 144$예요.",
      },
    },
    {
      id: "three-roots-k",
      title: "세 실근을 갖는 k",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "방정식 $x^3 - 3x^2 - 9x + k = 0$이 서로 다른 세 실근을 갖도록 하는 정수 $k$의 개수는 얼마일까요?",
        answer: 31,
        hints: ["$x^3 - 3x^2 - 9x = -k$로 옮겨 가로선 $y = -k$와의 교점을 생각해요.", "$f(x) = x^3 - 3x^2 - 9x$의 극댓값과 극솟값을 구해요."],
        explain: "$f(x) = x^3 - 3x^2 - 9x$이면 $f'(x) = 3(x + 1)(x - 3)$이고 극댓값 $f(-1) = 5$, 극솟값 $f(3) = -27$이에요. 가로선 $y = -k$가 세 점에서 만나려면 $-27 < -k < 5$, 즉 $-5 < k < 27$이에요. 정수는 $-4$부터 26까지 31개예요.",
      },
    },
  ],

  outro: [
    {
      scene: "workshop",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "minseo", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "$V'(2) = 0$" },
      lines: [
        { who: "doyun", text: "$3\\text{ cm}$는 $108$, $2\\text{ cm}$는 $128$! 낮아져도 바닥이 넓어서 더 컸구나." },
        { who: "minseo", text: "부피 곡선에 댄 자가 평평한 꼭대기도 $x = 2$였어." },
      ],
    },
    {
      scene: "workshop",
      actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "junho", text: "그럼 $2\\text{ cm}$씩 잘라서 $8 \\times 8 \\times 2$ 상자를 접자!" },
        { who: "pago", text: "부피를 식으로 세우고 $V'(x) = 0$인 곳을 찾으면 꼭대기가 보여요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H2DerivAppBoxFold" },
    tex: "V'(2) = 0,\\quad V(2) = 128",
    line: "가장 큰 값은 범위의 양 끝이나 ${f'(x) = 0}$인 평평한 곳에서 나와요. 상자는 $2\\text{ cm}$씩 자를 때 가장 커요.",
  },
};

export default lesson;
