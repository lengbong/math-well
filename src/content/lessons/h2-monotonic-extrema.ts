/**
 * 함수의 증가·감소와 극값(고2, 미적분Ⅰ).
 * 그림 비유: "산길 걷기". 파란 산길 y = f(x) 위를 주황 점(걷는 사람)이 걷고, 손에 든 보라 자(접선)가 오르막이면 위로,
 *   내리막이면 아래로 기운다. 오르막은 초록, 내리막은 빨강. 아래 보라 그래프 y = f′(x)는 자의 기울기를 모은 것.
 *   꼭대기 = 극대, 골짜기 = 극소(분홍 ▲▼).
 * 흐름: 자의 기울기 부호 = 오르막·내리막 → 기울기 그래프의 부호 띠 → 부호가 바뀌는 곳 = 꼭대기·골짜기
 *   → 평평해도 극값이 아닐 수 있다 → 증감표로 정리.
 * 위젯: H2DerivUseSlopeWalker, H2DerivUseSignTable
 */
import type { Lesson } from "@/content/types";
import type { H2DerivUseSlopeWalkerState } from "@/widgets/H2DerivUseSlopeWalker";
import type { H2DerivUseSignTableState } from "@/widgets/H2DerivUseSignTable";

const walker = (s: unknown): H2DerivUseSlopeWalkerState | null =>
  s && typeof s === "object" && "trend" in s && "slope" in s ? (s as H2DerivUseSlopeWalkerState) : null;
const table = (s: unknown): H2DerivUseSignTableState | null =>
  s && typeof s === "object" && "signs" in s && "correct" in s ? (s as H2DerivUseSignTableState) : null;

const lesson: Lesson = {
  conceptId: "h2-monotonic-extrema",

  hook: {
    title: "등산 앱의 고도 그래프",
    comic: [
      {
        scene: "outdoors",
        narration: "주말 등산, 고도 그래프를 보며",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }, { who: "junho", mood: "happy" }],
        prop: { item: "phone", label: "고도 그래프" },
        lines: [
          { who: "minseo", text: "꼭대기에서는 고도 그래프가 평평해. 기울기가 $0$이야." },
          { who: "junho", text: "그럼 산길의 식에서 기울기가 $0$인\u00a0곳만 찾으면, 거기가 다 꼭대기네!" },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "minseo", mood: "thinking" }, { who: "doyun", mood: "thinking", pose: "think" }],
        lines: [
          { who: "minseo", text: "아까 건너온 골짜기\u00a0바닥도 평평했어." },
          { who: "doyun", text: "그럼 평평한 곳이 꼭대기인지 골짜기인지, 뭘 보면 알 수 있을까?" },
        ],
      },
    ],
    md: "주황 점(걷는 사람)을 산길을 따라 끌어 보세요. 손에 든 보라 자는 오르막, 꼭대기, 내리막에서 각각 어떻게 기우나요?",
    widget: { widget: "H2DerivUseSlopeWalker", params: { x: -2, deriv: false, paint: false, marks: false } },
  },

  steps: [
    {
      id: "uphill",
      title: "오르막에서는 자가 위로 기울어요",
      blocks: [
        {
          type: "text",
          md: "산길은 $f(x) = x^3 - 3x$예요. 걷는 사람을 왼쪽 끝에서 오른쪽 끝까지 천천히 걸려 보세요. 보라 자의 기울기 숫자가 **양수**일 때와 **음수**일 때 산길은 각각 어떤가요?",
        },
        {
          type: "widget",
          widget: "H2DerivUseSlopeWalker",
          params: { x: -2, deriv: false, paint: false, paintToggle: true, marks: false },
          caption: "다 걸어 본 뒤 '오르막·내리막 칠하기'를 켜 보세요. 초록과 빨강은 어디인가요?",
        },
        {
          type: "text",
          md: "오른쪽으로 갈수록 높아지는 구간을 함수가 **증가**한다고 하고, 낮아지는 구간을 **감소**한다고 해요. 정확히는 그 구간의 아무 두 수 $x_1 < x_2$에 대해 $f(x_1) < f(x_2)$이면 증가, $f(x_1) > f(x_2)$이면 감소예요.\n\n오르막(초록)에서는 자의 기울기 $f'(x)$가 양수, 내리막(빨강)에서는 음수였어요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "어떤 열린구간에서\n\n- $f'(x) > 0$이면 $f(x)$는 그 구간에서 **증가**해요. (자가 위로)\n- $f'(x) < 0$이면 $f(x)$는 그 구간에서 **감소**해요. (자가 아래로)",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "위의 산길 $f(x) = x^3 - 3x$에서 $x = 0$일 때 걷는 사람은 오르막과 내리막 중 어디에 있을까요?",
            choices: ["오르막(증가)", "내리막(감소)", "평평한 곳"],
            answer: 1,
            hints: ["걷는 사람을 $x = 0$에 두고 보라 자의 기울기 숫자를 보세요.", "$f'(x) = 3x^2 - 3$에 $x = 0$을 넣어요."],
            explain: "$f'(0) = -3 < 0$이라 자가 아래로 기울어요. 그래서 $x = 0$은 내리막이에요. 실제로 $-1 < x < 1$에서 $f(x)$는 감소해요.",
          },
        },
      ],
    },
    {
      id: "slope-graph",
      title: "자의 기울기를 모은 그래프",
      blocks: [
        {
          type: "text",
          md: "이번에는 아래에 보라 그래프가 더 있어요. 걷는 사람이 $x$에 있을 때 자의 기울기를 그 $x$ 위에 점으로 찍어 모은 것, 즉 **도함수 $y = f'(x)$의 그래프**예요. 걸으면서 위아래 그림을 같이 보세요.",
        },
        {
          type: "widget",
          widget: "H2DerivUseSlopeWalker",
          params: { x: -2, marks: false },
          caption: "아래 보라 그래프가 x축 위(초록)일 때, 위의 산길은 오르막인가요 내리막인가요?",
        },
        {
          type: "text",
          md: "아래 보라 그래프가 $x$축 **위**(초록)이면 위 산길도 초록(오르막), $x$축 **아래**(빨강)이면 산길도 빨강(내리막)이에요. 그래서 높이 $f(x)$를 몰라도 $f'(x)$의 **부호**만 보면 오르내림을 알 수 있어요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "보라 그래프의 **높이**는 산길의 높이가 아니라 **기울기**예요. 보라 그래프가 내려가고 있어도 $x$축 위에 있으면 산길은 여전히 오르막이에요(덜 가파르게 오를 뿐이에요).",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "함수 $f(x) = x^2 - 4x$가 감소하는 $x$의 범위는 무엇일까요?",
            choices: ["$x < 2$", "$x > 2$", "$x < 4$", "$0 < x < 4$"],
            answer: 0,
            hints: ["$f'(x) = 2x - 4$가 음수인 곳을 찾아요."],
            explain: "$f'(x) = 2x - 4 < 0$에서 $x < 2$예요. 그래프로는 꼭짓점 $x = 2$의 왼쪽에서 포물선이 내려가요.",
          },
        },
      ],
    },
    {
      id: "peak-valley",
      title: "꼭대기와 골짜기: 극대와 극소",
      blocks: [
        {
          type: "text",
          md: "이제 분홍 표시가 켜졌어요. 걷는 사람을 분홍 ▲와 ▼에 세워 보세요. 그 바로 앞과 뒤에서 산길의 색(초록/빨강)은 어떻게 바뀌나요?",
        },
        {
          type: "widget",
          widget: "H2DerivUseSlopeWalker",
          params: { x: -2 },
          caption: "▲ 꼭대기에서 자의 기울기는 얼마인가요? 아래 보라 그래프는 그곳에서 x축을 어떻게 지나나요?",
        },
        {
          type: "anim",
          anim: "H2ExtremaRulerSigns",
          caption: "걷는 사람이 지나는 곳마다 자의 기울기 부호를 아래에 적어요. 꼭대기와 골짜기 앞뒤의 부호를 견주어 보세요.",
        },
        {
          type: "check",
          key: "peak-valley.see",
          question: {
            kind: "choice",
            prompt: "이번 산길은 $f(x) = 3x - x^3$이에요. 이 산길도 $x = 1$에서 자가 평평해요($f'(1) = 0$). 이곳은 어떤 곳일까요?",
            choices: ["골짜기", "꼭대기", "평평하지만 꼭대기도 골짜기도 아닌 곳"],
            answer: 1,
            hints: ["$f'(x) = 3 - 3x^2$이에요. $x = 1$의 앞($x = 0$)과 뒤($x = 2$)에서 자가 어느 쪽으로 기우는지 보세요.", "$f'(0) = 3$이고 $f'(2) = -9$예요."],
            explain: "$f'(0) = 3$이라 앞은 오르막, $f'(2) = -9$라 뒤는 내리막이에요. 오르막이 내리막으로 바뀌니 꼭대기예요. 그림의 산길을 위아래로 뒤집은 모양이라, 골짜기였던 $x = 1$이 꼭대기가 됐어요.",
          },
        },
        {
          type: "text",
          md: "다시 산길 $f(x) = x^3 - 3x$예요. $x = -1$에서는 오르막(초록)이 내리막(빨강)으로 바뀌어 그 **근처에서 가장 높아요.** 이런 곳에서 $f(x)$는 **극대**라고 하고, 그때의 값 $f(-1) = 2$를 **극댓값**이라고 해요. 반대로 $x = 1$처럼 내리막이 오르막으로 바뀌어 근처에서 가장 낮은 곳은 **극소**, 그 값 $f(1) = -2$는 **극솟값**이에요. 극댓값과 극솟값을 통틀어 **극값**이라고 해요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$f'(a) = 0$이고 $x = a$의 좌우에서 $f'(x)$의 부호가\n\n- 양(+)에서 음(−)으로 바뀌면 $x = a$에서 **극대**\n- 음(−)에서 양(+)으로 바뀌면 $x = a$에서 **극소**",
        },
        {
          type: "check",
          key: "peak-valley.4",
          question: {
            kind: "numeric",
            prompt: "함수 $f(x) = x^3 - 3x + 1$의 극솟값은 얼마일까요?",
            answer: -1,
            hints: ["$f'(x) = 3x^2 - 3 = 0$에서 $x = \\pm 1$이에요.", "부호가 −에서 +로 바뀌는 곳이 극소예요. 위 산길에서는 $x = 1$이었어요."],
            explain: "$f'(x) = 3(x + 1)(x - 1)$이고, $x = 1$의 왼쪽에서 음수, 오른쪽에서 양수라 극소예요. 극솟값은 $f(1) = 1 - 3 + 1 = -1$이에요. 위 산길을 1만큼 위로 올린 것이라 $-2 + 1 = -1$로 보아도 돼요.",
          },
        },
      ],
    },
    {
      id: "flat-not-peak",
      title: "평평하다고 다 꼭대기는 아니에요",
      blocks: [
        {
          type: "text",
          md: "이번 산길은 $f(x) = x^3$이에요. $x = 0$에서 자가 평평해져요($f'(0) = 0$). 그런데 이곳은 꼭대기일까요, 골짜기일까요? 걷는 사람을 $x = 0$ 앞뒤로 옮기며 색을 보세요.",
        },
        {
          type: "widget",
          widget: "H2DerivUseSlopeWalker",
          params: { coeffs: [0, 0, 0, 1], x: -1.5, view: [-1.5, 1.5, -4, 4], derivView: [-2, 8] },
          caption: "x = 0의 왼쪽과 오른쪽에서 산길의 색은 다른가요? 아래 보라 그래프는 x축을 뚫고 지나가나요, 닿기만 하나요?",
        },
        {
          type: "text",
          md: "$x = 0$의 양쪽 모두 오르막(초록)이에요. 잠깐 평평해졌다가 다시 올라갈 뿐이라 꼭대기도 골짜기도 아니에요. 아래 보라 그래프 $y = 3x^2$도 $x$축에 **닿기만** 하고 아래로 내려가지 않아요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "$f'(a) = 0$이라고 해서 $x = a$에서 반드시 극값을 갖는 것은 아니에요. **$f'(x)$의 부호가 바뀌는지** 꼭 확인해요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "함수 $f(x) = x^3 - 3x^2 + 3x$는 $f'(1) = 0$이에요. $x = 1$에서 이 함수는 어떨까요?",
            choices: ["극대", "극소", "극값을 갖지 않는다"],
            answer: 2,
            hints: ["$f'(x) = 3x^2 - 6x + 3$을 인수분해해 보세요.", "$3(x - 1)^2$의 부호는 $x = 1$의 양쪽에서 어떤가요?"],
            explain: "$f'(x) = 3(x - 1)^2$은 $x = 1$의 양쪽에서 모두 양수예요. 부호가 바뀌지 않으니 극값이 아니에요. 사실 $f(x) = (x - 1)^3 + 1$이라 $y = x^3$을 옮긴 모양이에요.",
          },
        },
      ],
    },
    {
      id: "sign-table",
      title: "증감표로 정리하기",
      blocks: [
        {
          type: "text",
          md: "지금까지 본 것을 표 하나로 정리한 것이 **증감표**예요. $f'(x) = 0$인 $x$를 기준으로 구간을 나누고, 구간마다 $f'(x)$의 부호(+/−)와 $f(x)$의 오르내림(↗/↘)을 적어요. 위의 보라 그래프를 보며 칸을 채워 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "함수 $f(x) = 2x^3 - 3x^2 - 12x$의 증감표를 완성해 보세요.",
            widget: "H2DerivUseSignTable",
            params: { coeffs: [0, -12, -3, 2] },
            goal: (s) => {
              const g = table(s);
              return !!g && g.correct;
            },
            hints: ["$f'(x) = 6x^2 - 6x - 12 = 6(x + 1)(x - 2)$이에요.", "보라 그래프가 $x$축 위인 구간은 +, 아래인 구간은 −예요. +에서 −로 바뀌는 곳이 극대예요."],
            explain: "$f'(x) = 6(x + 1)(x - 2)$이니 $x < -1$에서 +(↗), $-1 < x < 2$에서 −(↘), $x > 2$에서 +(↗)예요. 그래서 $x = -1$에서 극대, 극댓값 $f(-1) = -2 - 3 + 12 = 7$이고, $x = 2$에서 극소, 극솟값 $f(2) = 16 - 12 - 24 = -20$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "극값 구하는 순서",
          md: "1. $f'(x)$를 구해 $f'(x) = 0$인 $x$를 찾아요.\n2. 그 $x$로 구간을 나눠 $f'(x)$의 부호를 조사해요(증감표).\n3. 부호가 + → −면 극대, − → +면 극소. 함숫값을 넣어 극값을 구해요.",
        },
        {
          type: "callout",
          tone: "story",
          md: "약을 먹으면 혈액 속 약의 농도가 올라갔다가 내려가요. 농도가 가장 높아지는 때(극대)를 알면 약효가 가장 센 시각을, 농도가 내려가기 시작하는 때를 알면 다음 약을 먹을 때를 정할 수 있어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-positive-increase",
      question: "왜 $f'(x) > 0$이면 함수가 증가해요?",
      answer: [
        {
          type: "text",
          md: "구간 안의 아무 두 수 $x_1 < x_2$를 잡으면, 평균값 정리에 따라 $\\frac{f(x_2) - f(x_1)}{x_2 - x_1} = f'(c)$인 $c$가 그 사이에 있어요. $f'(c) > 0$이고 $x_2 - x_1 > 0$이니 $f(x_2) - f(x_1) > 0$, 즉 $f(x_1) < f(x_2)$예요.",
        },
      ],
      children: [
        {
          id: "why-mvt-recall",
          question: "평균값 정리가 뭐였죠?",
          answer: [
            {
              type: "text",
              md: "두 끝을 잇는 직선(평균변화율)과 기울기가 같은 접선이 그 사이 어딘가에 반드시 있다는 정리예요. '자를 점선과 나란하게 댈 수 있는 곳이 있다'는 그림이었어요.",
            },
          ],
          leadsTo: "h2-tangent-line",
        },
        {
          id: "why-converse",
          question: "거꾸로 증가하면 늘 $f'(x) > 0$이에요?",
          answer: [
            {
              type: "text",
              md: "아니에요. $f(x) = x^3$은 실수 전체에서 증가하지만 $f'(0) = 0$이에요. 미분가능한 함수가 증가하면 $f'(x) \\ge 0$까지만 말할 수 있어요. 그래서 '실수 전체에서 증가하는 조건'을 구할 때는 $f'(x) \\ge 0$을 써요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-zero-not-extremum",
      question: "$f'(a) = 0$이면 무조건 극값 아니에요?",
      answer: [
        {
          type: "text",
          md: "아니에요. $f(x) = x^3$은 $f'(0) = 0$이지만 $x = 0$의 양쪽이 모두 오르막이라 극값이 아니에요. $f'(a) = 0$은 '평평하다'는 뜻일 뿐이고, 꼭대기나 골짜기가 되려면 앞뒤에서 오르막과 내리막이 **바뀌어야** 해요.",
        },
      ],
      children: [
        {
          id: "why-sign-change-how",
          question: "부호가 바뀌는지는 어떻게 빨리 알아요?",
          answer: [
            {
              type: "text",
              md: "$f'(x)$를 인수분해해 보면 보여요. $(x - a)$가 한 번 곱해져 있으면 $x = a$를 지날 때 부호가 바뀌고, $(x - a)^2$처럼 두 번 곱해져 있으면 바뀌지 않아요. 제곱은 음수가 될 수 없으니까요.",
            },
          ],
          leadsTo: "h1-factor-higher",
        },
      ],
    },
    {
      id: "why-local-max",
      question: "극댓값이 곧 최댓값 아니에요?",
      answer: [
        {
          type: "text",
          md: "극댓값은 **그 근처에서만** 가장 큰 값이에요. $f(x) = x^3 - 3x$의 극댓값은 2지만, $x = 3$이면 $f(3) = 18$로 훨씬 커요. 동네 언덕 꼭대기가 나라에서 가장 높은 산은 아닌 것과 같아요.",
        },
      ],
      children: [
        {
          id: "why-find-max",
          question: "그럼 최댓값은 어떻게 찾아요?",
          answer: [
            {
              type: "text",
              md: "고1 이차함수에서처럼 범위의 양 끝과 범위 안의 꼭대기·골짜기를 후보로 놓고 비교해요. 다음 레슨 '도함수의 활용'에서 삼차함수로 해 봐요.",
            },
          ],
          leadsTo: "h1-quadratic-max-min",
        },
      ],
    },
    {
      id: "why-derivative-shape",
      question: "보라 그래프 $f'$은 왜 위 산길과 모양이 달라요?",
      answer: [
        {
          type: "text",
          md: "보라 그래프는 산길의 **높이**가 아니라 **기울기**를 찍은 것이라서요. 삼차함수 산길의 기울기는 이차함수라서 보라 그래프는 포물선이 돼요. 산길이 가장 가파르게 내려가는 곳($x = 0$)에서 보라 그래프가 가장 낮아요.",
        },
      ],
      children: [
        {
          id: "why-derivative-rule",
          question: "$x^3 - 3x$의 도함수는 어떻게 구했어요?",
          answer: [
            {
              type: "text",
              md: "$(x^n)' = nx^{n-1}$과 상수배·합의 미분법을 써요. $(x^3)' = 3x^2$, $(-3x)' = -3$이니 $f'(x) = 3x^2 - 3$이에요.",
            },
          ],
          leadsTo: "h2-derivative",
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "그래프를 일일이 그리지 않고도 **언제 오르고 언제 내리는지, 어디서 꺾이는지**를 식으로 알 수 있어요. 기업의 이익이 늘다가 줄기 시작하는 생산량, 약의 농도가 가장 높아지는 시각, 롤러코스터의 꼭대기와 골짜기 위치처럼 '변화가 바뀌는 순간'을 찾는 데 써요.",
        },
      ],
      children: [
        {
          id: "why-graph-sketch",
          question: "증감표로 그래프도 그릴 수 있어요?",
          answer: [
            {
              type: "text",
              md: "네. 증감표의 ↗, ↘와 극값의 점을 이어 그리면 그래프의 대략적인 모양(개형)이 나와요. 증감표 퍼즐을 다 맞혔을 때 나타난 산길이 바로 그거예요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "stand-in-valley",
      title: "골짜기에 서기",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "산길 $f(x) = x^3 - 3x$에서 걷는 사람을 **골짜기(극소)**에 세워 보세요.",
        widget: "H2DerivUseSlopeWalker",
        params: { x: -2, marks: false },
        goal: (s) => {
          const g = walker(s);
          return !!g && g.at === "min";
        },
        hints: ["아래 보라 그래프가 빨강(아래)에서 초록(위)으로 바뀌는 곳을 찾아요.", "그곳에서 보라 자는 평평해요."],
        explain: "$f'(x) = 3(x + 1)(x - 1)$은 $x = 1$에서 음에서 양으로 바뀌어요. 그래서 $x = 1$에서 극소이고 극솟값은 $f(1) = -2$예요.",
      },
    },
    {
      id: "decrease-range",
      title: "내리막의 끝",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "함수 $f(x) = x^2 - 6x$는 $x < a$에서 감소하고 $x > a$에서 증가해요. $a$의 값은 얼마일까요?",
        answer: 3,
        hints: ["$f'(x) = 2x - 6$의 부호가 바뀌는 곳을 찾아요."],
        explain: "$f'(x) = 2x - 6$은 $x < 3$에서 음수, $x > 3$에서 양수예요. 그래서 $a = 3$이고, $x = 3$은 포물선의 꼭짓점(극소)이에요.",
      },
    },
    {
      id: "extrema-sum",
      title: "극댓값과 극솟값의 합",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "함수 $f(x) = x^3 - 3x^2 - 9x + 1$의 극댓값과 극솟값의 합은 얼마일까요?",
        answer: -20,
        hints: ["$f'(x) = 3x^2 - 6x - 9 = 3(x + 1)(x - 3)$이에요.", "$x = -1$과 $x = 3$에서의 함숫값을 구해요."],
        explain: "$f'(x) = 3(x + 1)(x - 3)$이니 $x = -1$에서 극대, $x = 3$에서 극소예요. $f(-1) = -1 - 3 + 9 + 1 = 6$, $f(3) = 27 - 27 - 27 + 1 = -26$이니 합은 $6 + (-26) = -20$이에요.",
      },
    },
    {
      id: "table-negative-cubic",
      title: "거꾸로 선 산길의 증감표",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "함수 $f(x) = -x^3 + 3x^2$의 증감표를 완성해 보세요.",
        widget: "H2DerivUseSignTable",
        params: { coeffs: [0, 0, 3, -1], view: [-1.5, 3.5], derivView: [-10, 5], graphView: [-2, 6] },
        goal: (s) => {
          const g = table(s);
          return !!g && g.correct;
        },
        hints: ["$f'(x) = -3x^2 + 6x = -3x(x - 2)$이에요.", "$x^3$의 계수가 음수라서 맨 왼쪽 구간의 부호가 앞 문제와 반대예요."],
        explain: "$f'(x) = -3x(x - 2)$는 $x < 0$에서 −(↘), $0 < x < 2$에서 +(↗), $x > 2$에서 −(↘)예요. 그래서 $x = 0$에서 극소(극솟값 0), $x = 2$에서 극대(극댓값 $-8 + 12 = 4$)예요.",
      },
    },
    {
      id: "always-increasing",
      title: "늘 오르막인 산길",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "함수 $f(x) = x^3 + ax^2 + 3x$가 실수 전체에서 증가하도록 하는 정수 $a$의 개수는 얼마일까요?",
        answer: 7,
        hints: ["실수 전체에서 증가하려면 모든 $x$에 대해 $f'(x) \\ge 0$이어야 해요.", "$f'(x) = 3x^2 + 2ax + 3 \\ge 0$이 늘 성립하려면 판별식이 어때야 할까요?"],
        explain: "$f'(x) = 3x^2 + 2ax + 3 \\ge 0$이 모든 $x$에서 성립하려면 $\\frac{D}{4} = a^2 - 9 \\le 0$, 즉 $-3 \\le a \\le 3$이에요. 정수는 $-3, -2, \\dots, 3$의 7개예요. ($a = \\pm 3$이면 $f'(x) = 3(x \\pm 1)^2$이 한 점에서만 0이라 여전히 증가해요.)",
      },
    },
    {
      id: "find-max-from-min",
      title: "극솟값으로 극댓값 찾기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "함수 $f(x) = x^3 - 3x + k$의 극솟값이 0일 때, 극댓값은 얼마일까요? (단, $k$는 상수)",
        answer: 4,
        hints: ["$f'(x) = 3(x + 1)(x - 1)$이니 극소는 $x = 1$, 극대는 $x = -1$에서예요.", "$f(1) = 0$에서 $k$를 구해요."],
        explain: "$x = 1$에서 극소이니 $f(1) = 1 - 3 + k = 0$, $k = 2$예요. 극댓값은 $f(-1) = -1 + 3 + 2 = 4$예요. 산길 $x^3 - 3x$를 2만큼 올린 것이라 골짜기 $-2$가 0이, 꼭대기 2가 4가 됐어요.",
      },
    },
  ],

  outro: [
    {
      scene: "outdoors",
      actors: [{ who: "doyun", mood: "happy" }, { who: "junho", mood: "surprised", pose: "think" }],
      lines: [
        { who: "doyun", text: "평평한 곳 앞뒤에서 기울기의 부호가 바뀌는지 보면 되네!" },
        { who: "junho", text: "$y = x^3$은 잠깐 평평해도 계속 오르더라. 평평하다고 다 꼭대기가 아니었어." },
      ],
    },
    {
      scene: "outdoors",
      actors: [{ who: "minseo", mood: "happy" }, { who: "junho", mood: "happy", pose: "cheer" }],
      lines: [
        { who: "minseo", text: "$+$에서 $-$로 바뀌면 극대, $-$에서 $+$로 바뀌면 극소야." },
        { who: "junho", text: "좋아, 다음 산은 식만\u00a0보고 꼭대기부터 찾는다!" },
      ],
    },
  ],
  summary: {
    picture: { anim: "H2ExtremaRulerSigns" },
    tex: "f' > 0 \\Rightarrow \\mathord{\\nearrow},\\quad f' < 0 \\Rightarrow \\mathord{\\searrow}",
    line: "평평한 곳 앞뒤에서 기울기 부호가 ${+ \\to -}$면 극대, ${- \\to +}$면 극소예요. 안 바뀌면 극값이 아니에요.",
  },
};

export default lesson;
