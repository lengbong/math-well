/**
 * 이계도함수와 오목·볼록(고3 미적분II, 도함수의 활용).
 * 그림 언어: 아래로 볼록 = 물을 담는 컵 ∪(초록), 위로 볼록 = 엎어 놓은 컵·뚜껑 ∩(주황).
 *   파란 접선 = 밤길을 달리는 자동차의 헤드라이트. 컵 구간에서는 반시계(왼쪽)로, 뚜껑 구간에서는 시계(오른쪽)로 돈다.
 *   보라 그래프 = 기울기 f′의 그래프. 컵에서는 올라가고 뚜껑에서는 내려간다 → f″의 부호.
 * 흐름: 컵과 뚜껑 → 접선이 도는 방향 = 기울기가 커지나 → 이계도함수 → 변곡점 → 이계도함수로 극대·극소 판정
 * 위젯: H3DiffMethodConcavity
 */
import type { Lesson } from "@/content/types";
import type { H3DiffMethodConcavityState } from "@/widgets/H3DiffMethodConcavity";

const conc = (s: unknown): H3DiffMethodConcavityState | null =>
  s && typeof s === "object" && "concave" in s && "inflection" in s ? (s as H3DiffMethodConcavityState) : null;

const lesson: Lesson = {
  conceptId: "h3-second-derivative",

  hook: {
    title: "헤드라이트는 어느 쪽으로 돌까?",
    comic: [
      {
        scene: "night",
        narration: "밤, 오르락내리락하는 길",
        actors: [{ who: "minseo", mood: "neutral" }, { who: "doyun", mood: "happy", pose: "point" }],
        prop: { item: "car" },
        lines: [
          { who: "doyun", text: "저 차 좀 봐. 불빛은 늘 차가 가는 쪽을 비춰." },
          { who: "minseo", text: "길의 접선 방향이네. 길이 굽으면 불빛도 따라 돌고." },
        ],
      },
      {
        scene: "night",
        actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "minseo", mood: "thinking" }],
        lines: [
          { who: "junho", text: "손전등으로 흉내 내 볼게! 내리막은 이쪽으로만 쭉, 오르막은 반대쪽으로만 쭉!" },
          { who: "minseo", text: "저 차는 다 내려가기도 전에 벌써 반대로 돌던데?" },
        ],
      },
      {
        scene: "night",
        actors: [{ who: "junho", mood: "surprised" }, { who: "doyun", mood: "thinking", pose: "think" }],
        lines: [{ who: "doyun", text: "불빛이 도는 방향이 바뀌는 곳이 바닥이 아니면, 길의 어떤 자리일까?" }],
      },
    ],
    md: "점 P를 왼쪽 끝부터 천천히 옮기며 파란 접선(불빛)이 어느 쪽으로 도는지 보세요. 도는 방향이 바뀌는 곳이 있나요?",
    widget: { widget: "H3DiffMethodConcavity", params: { fn: "cubic", x: -1, colors: false, slopeGraph: false } },
  },

  steps: [
    {
      id: "cup-and-lid",
      title: "컵과 뚜껑",
      blocks: [
        {
          type: "widget",
          widget: "H3DiffMethodConcavity",
          params: { fn: "cubic", x: -0.5, q: 0.5, chord: true, slopeGraph: false },
          caption: "P와 Q를 둘 다 주황 구간에, 그다음엔 둘 다 초록 구간에 놓아 보세요. 그 사이의 곡선은 분홍 선분 PQ보다 위에 있나요, 아래에 있나요?",
        },
        {
          type: "text",
          md: "주황 구간은 엎어 놓은 컵이나 **뚜껑 ∩** 모양이에요. 이 구간의 두 점을 이으면 곡선이 선분보다 **위**에 있어요. 초록 구간은 물을 담는 **컵 ∪** 모양이고, 곡선이 선분보다 **아래**에 있어요.\n\n교과서에서는 컵 모양을 **아래로 볼록**, 뚜껑 모양을 **위로 볼록**이라고 해요. 볼록 튀어나온 쪽이 아래인지 위인지를 말하는 거예요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "아래로 볼록 · 위로 볼록",
          md: "어떤 구간에서 곡선 위의 두 점 P, Q를 어떻게 잡아도 그 사이의 곡선이 선분 PQ보다 **아래쪽**에 있으면 그 구간에서 **아래로 볼록**(컵), **위쪽**에 있으면 **위로 볼록**(뚜껑)이라고 해요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "위 그림의 곡선 $y = x^3 - 3x^2 + 1$에서 물을 담을 수 있는 컵 모양(초록)인 곳은 어디일까요?",
            choices: ["$x < 1$인 곳", "$x > 1$인 곳", "$0 < x < 2$인 곳", "모든 곳"],
            answer: 1,
            hints: ["초록으로 칠해진 쪽을 찾아요.", "색이 바뀌는 자리의 $x$좌표는 1이에요."],
            explain: "초록(아래로 볼록)은 $x > 1$인 쪽이에요. $x < 1$인 쪽은 주황(위로 볼록)이에요.",
          },
        },
      ],
    },
    {
      id: "turning-tangent",
      title: "접선이 도는 방향 = 기울기가 커지나",
      blocks: [
        {
          type: "widget",
          widget: "H3DiffMethodConcavity",
          params: { fn: "cubic", x: -1 },
          caption: "P를 왼쪽에서 오른쪽으로 옮기며 아래 보라 그래프(기울기)를 보세요. 초록 구간에서 보라 그래프는 올라가나요, 내려가나요?",
        },
        {
          type: "anim",
          anim: "H3ConcaveHeadlightDial",
          caption: "차가 달리는 동안 불빛이 어느 쪽으로 도는지, 기울기와 함께 지켜보세요.",
        },
        {
          type: "check",
          key: "turning-tangent.see",
          question: {
            kind: "choice",
            prompt: "다른 내리막길에서는 앞으로 갈수록 불빛의 기울기가 $-1$, $-2$, $-5$로 바뀌었어요. 이 길은 어떤 모양일까요?",
            choices: ["컵(아래로 볼록)", "뚜껑(위로 볼록)", "내리막이라 둘 다 아니에요"],
            answer: 1,
            hints: ["$-1$, $-2$, $-5$는 커지는 수일까요, 작아지는 수일까요?", "불빛이 점점 더 아래를 비춰요. 그림의 어느 구간과 같은가요?"],
            explain: "$-1 > -2 > -5$이니 기울기는 **작아지고** 있어요. 불빛이 시계 방향으로 돌며 점점 더 아래를 비추는 뚜껑 모양이에요. 내리막에도 뚜껑과 컵이 둘 다 있을 수 있어요.",
          },
        },
        {
          type: "text",
          md: "맨 위 그림의 곡선으로 돌아가 정리해 볼게요. 초록(컵) 구간에서는 파란 접선이 **시계 반대 방향**으로 돌아요. 접선이 점점 더 들려서 기울기가 **커진다**는 뜻이에요. 그래서 아래 보라 그래프 $y = f'(x)$가 올라가요.\n\n주황(뚜껑) 구간에서는 반대로 접선이 시계 방향으로 돌고 기울기가 **작아져요.** 보라 그래프가 내려가요.\n\n접선과 견주면 선분과는 반대예요. 컵 구간에서는 곡선이 접선보다 **위**에, 뚜껑 구간에서는 접선보다 **아래**에 있어요. 그림에서 확인해 보세요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "**아래로 볼록** ⟺ 기울기 $f'(x)$가 **증가**\n**위로 볼록** ⟺ 기울기 $f'(x)$가 **감소**",
        },
        {
          type: "check",
          key: "turning-tangent.3",
          question: {
            kind: "choice",
            prompt: "어떤 구간에서 접선의 기울기가 $-3, -1, 0, 2, 5$로 점점 커져요. 이 구간에서 곡선은 어떤 모양일까요?",
            choices: ["아래로 볼록(컵)", "위로 볼록(뚜껑)", "직선", "알 수 없어요"],
            answer: 0,
            hints: ["기울기가 커지면 접선은 시계 반대 방향으로 돌아요."],
            explain: "기울기가 증가하니 아래로 볼록이에요. 처음엔 내려가다가(기울기 음수) 바닥을 지나 올라가는(기울기 양수) 컵 모양이에요.",
          },
        },
      ],
    },
    {
      id: "second-derivative",
      title: "기울기의 기울기: 이계도함수",
      blocks: [
        {
          type: "widget",
          widget: "H3DiffMethodConcavity",
          params: { fn: "quartic", x: -2 },
          caption: "보라 기울기 그래프가 올라가는 곳(그 그래프의 기울기가 양수인 곳)에서 위쪽 곡선은 무슨 색인가요? 값 표시줄의 f″(x)의 부호도 보세요.",
        },
        {
          type: "text",
          md: "기울기 $f'(x)$가 커지는지 작아지는지는 **$f'(x)$를 한 번 더 미분**한 값의 부호로 알 수 있어요. 도함수가 양수이면 증가, 음수이면 감소였으니까요.\n\n이렇게 도함수를 한 번 더 미분한 함수를 **이계도함수**라고 해요. 보라 그래프의 기울기인 셈이에요.",
        },
        { type: "math", tex: "f''(x) = \\{f'(x)\\}'" },
        {
          type: "callout",
          tone: "idea",
          title: "이계도함수와 볼록",
          md: "$f''(x)$를 $y''$, $\\dfrac{d^2y}{dx^2}$로도 써요.\n어떤 구간에서 $f''(x) > 0$이면 그 구간에서 **아래로 볼록**, $f''(x) < 0$이면 **위로 볼록**이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$f(x) = \\frac{1}{4}x^4 - \\frac{3}{2}x^2$일 때 $f''(2)$의 값은 얼마일까요?",
            answer: 9,
            hints: ["먼저 $f'(x) = x^3 - 3x$예요.", "한 번 더 미분하면 $f''(x) = 3x^2 - 3$이에요."],
            explain: "$f''(x) = 3x^2 - 3$이니 $f''(2) = 12 - 3 = 9$예요. 양수이므로 $x = 2$ 근처에서 그래프는 아래로 볼록이에요. 그림에서도 초록이에요.",
          },
        },
      ],
    },
    {
      id: "inflection",
      title: "변곡점: 볼록한 방향이 바뀌는 자리",
      blocks: [
        {
          type: "widget",
          widget: "H3DiffMethodConcavity",
          params: { fn: "quartic", x: -2, marks: true },
          caption: "분홍 점에 P를 놓아 보세요. 그 자리에서 파란 접선은 곡선을 어떻게 지나나요? 보라 기울기 그래프는요?",
        },
        {
          type: "text",
          md: "분홍 점에서는 곡선의 색이 초록 ↔ 주황으로 바뀌어요. 헤드라이트가 왼쪽으로 돌다가 오른쪽으로 돌기 시작하는(또는 그 반대) 자리예요. 이 점에서 접선은 곡선을 **뚫고 지나가요.**\n\n보라 기울기 그래프로 보면 올라가다 내려가는 꼭대기(또는 그 반대)라서, 이 자리에서 $f''(x) = 0$이 돼요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "변곡점",
          md: "곡선이 아래로 볼록에서 위로 볼록으로, 또는 위로 볼록에서 아래로 볼록으로 바뀌는 점을 **변곡점**이라고 해요.\n$f''(a) = 0$이고 $x = a$의 좌우에서 $f''(x)$의 **부호가 바뀌면** 점 $(a, f(a))$는 변곡점이에요.",
        },
        {
          type: "reveal",
          label: "f″(a) = 0이면 언제나 변곡점일까? (y = x⁴로 확인)",
          blocks: [
            {
              type: "widget",
              widget: "H3DiffMethodConcavity",
              params: { fn: "x4", x: -1 },
              caption: "P를 x = 0에 놓아 보세요. f″(0) = 0인데 색이 바뀌나요?",
            },
            {
              type: "callout",
              tone: "warn",
              md: "$y = x^4$은 $f''(x) = 12x^2$이라 $f''(0) = 0$이지만, 0의 좌우에서 $f''(x)$가 모두 양수예요. 계속 아래로 볼록이라 **변곡점이 아니에요.** $f''(a) = 0$은 '후보'일 뿐이고, 부호가 바뀌는지 꼭 확인해요.",
            },
          ],
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "곡선 $y = x^3 - 3x^2 + 1$의 변곡점의 $y$좌표는 얼마일까요?",
            answer: -1,
            hints: ["$y'' = 6x - 6$이 0이 되는 $x$를 찾고, 좌우에서 부호가 바뀌는지 봐요.", "$x = 1$을 원래 식에 넣어요."],
            explain: "$y'' = 6x - 6 = 0$에서 $x = 1$이고, $x < 1$이면 음수, $x > 1$이면 양수라 부호가 바뀌어요. $y = 1 - 3 + 1 = -1$이니 변곡점은 $(1, -1)$이에요.",
          },
        },
      ],
    },
    {
      id: "max-min-test",
      title: "컵의 바닥, 뚜껑의 꼭대기",
      blocks: [
        {
          type: "widget",
          widget: "H3DiffMethodConcavity",
          params: { fn: "cubic", x: -0.5, marks: true },
          caption: "접선이 가로선이 되는 두 곳(속이 빈 점)에 P를 놓아 보세요. 한 곳은 뚜껑의 꼭대기, 한 곳은 컵의 바닥이에요. 그때 f″의 부호는?",
        },
        {
          type: "text",
          md: "$x = 0$에서는 접선이 가로선($f'(0) = 0$)이고 그 근처가 **뚜껑**($f''(0) < 0$)이라 그 점이 꼭대기, 곧 **극대**예요. $x = 2$에서는 접선이 가로선이고 근처가 **컵**($f''(2) > 0$)이라 바닥, 곧 **극소**예요.\n\n증감표를 그리지 않아도 $f''$의 부호만으로 극대·극소를 가릴 수 있어요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "이계도함수를 이용한 극대·극소의 판정",
          md: "$f'(a) = 0$이고\n- $f''(a) < 0$이면 $f(a)$는 **극댓값**(뚜껑의 꼭대기)\n- $f''(a) > 0$이면 $f(a)$는 **극솟값**(컵의 바닥)",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$f(x) = x^3 - 3x$는 $f'(1) = 0$이에요. $f''(1)$을 구해서 $x = 1$에서 어떻게 되는지 골라 보세요.",
            choices: ["극대", "극소", "변곡점", "판정할 수 없어요"],
            answer: 1,
            hints: ["$f''(x) = 6x$예요.", "$f''(1) = 6 > 0$이면 컵의 바닥이에요."],
            explain: "$f''(x) = 6x$이니 $f''(1) = 6 > 0$이에요. 접선이 가로선이고 근처가 아래로 볼록(컵)이라 $x = 1$에서 극소예요. 극솟값은 $f(1) = -2$예요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "'변화의 변화'를 읽을 수 있어요. 자동차의 위치를 시간으로 미분하면 속도, 속도를 한 번 더 미분하면 **가속도**예요. 가속 페달을 밟으면 속도가 커지고(가속도 양수), 브레이크를 밟으면 속도가 줄어요(가속도 음수).\n\n뉴스에서 \"아직 늘고 있지만 **증가세가 꺾였다**\"는 말은 그래프가 올라가면서 아래로 볼록에서 위로 볼록으로 바뀌었다, 곧 변곡점을 지났다는 뜻이에요.",
        },
      ],
      children: [
        {
          id: "why-acceleration",
          question: "가속도가 왜 이계도함수예요?",
          answer: [
            {
              type: "text",
              md: "위치 $x(t)$를 미분한 $x'(t)$가 속도(위치의 변화율)이고, 가속도는 **속도의 변화율**이에요. 그러니 속도 $x'(t)$를 한 번 더 미분한 $x''(t)$가 가속도예요. 위치에서 보면 두 번 미분한 셈이에요.",
            },
          ],
          leadsTo: "h2-derivative-application",
        },
      ],
    },
    {
      id: "why-name",
      question: "왜 '아래로 볼록'이라고 방향을 붙여 말해요?",
      answer: [
        {
          type: "text",
          md: "같은 컵 모양도 위에서 보면 오목하고 아래에서 보면 볼록해요. '오목하다', '볼록하다'만으로는 어느 쪽에서 본 건지 헷갈려서, 교과서는 **볼록 튀어나온 방향**을 붙여 '아래로 볼록', '위로 볼록'이라고 말해요.",
        },
      ],
      children: [
        {
          id: "why-tangent-below",
          question: "아래로 볼록이면 왜 곡선이 접선보다 위에 있어요?",
          answer: [
            {
              type: "text",
              md: "접점을 지나 오른쪽으로 가면 곡선의 기울기가 접선의 기울기보다 점점 커지니 곡선이 접선 위로 올라가요. 왼쪽으로 가면 곡선의 기울기가 접선의 기울기보다 작아서, 왼쪽으로 갈 때 곡선은 접선만큼 내려가지 못해요(또는 접선보다 더 올라가요). 그래서 양쪽 모두 곡선이 접선보다 위에 있고, 컵은 접선 위에 놓여요.",
            },
          ],
          leadsTo: "h2-tangent-line",
        },
      ],
    },
    {
      id: "why-sign-change",
      question: "f″(a) = 0이면 변곡점 아니에요?",
      answer: [
        {
          type: "text",
          md: "꼭 그렇지는 않아요. $y = x^4$은 $f''(0) = 0$이지만 0의 좌우 모두 아래로 볼록이에요. 변곡점은 **볼록한 방향이 바뀌는** 점이라서, $f''$의 부호가 바뀌어야 해요.",
        },
      ],
      children: [
        {
          id: "why-candidate",
          question: "그럼 f″(a) = 0은 왜 구해요?",
          answer: [
            {
              type: "text",
              md: "부호가 바뀌려면 그 사이에서 0을 지나야 하니(이계도함수가 연속일 때) $f''(a) = 0$인 곳이 변곡점의 **후보**예요. 극값을 찾을 때 $f'(a) = 0$인 곳을 후보로 찾고 좌우의 부호를 확인했던 것과 같은 방법이에요.",
            },
          ],
          leadsTo: "h2-monotonic-extrema",
        },
      ],
    },
    {
      id: "why-positive-cup",
      question: "f″(x) > 0이면 왜 아래로 볼록이에요?",
      answer: [
        {
          type: "text",
          md: "$f''(x)$는 $f'(x)$의 도함수예요. 도함수가 양수인 구간에서는 원래 함수가 증가하니, $f''(x) > 0$이면 **기울기 $f'(x)$가 증가**해요. 기울기가 점점 커지면 접선이 시계 반대 방향으로 돌면서 곡선이 컵 모양으로 휘어요.",
        },
      ],
      children: [
        {
          id: "why-derivative-increase",
          question: "도함수가 양수이면 왜 증가해요?",
          answer: [
            {
              type: "text",
              md: "도함수는 그 점에서의 접선의 기울기예요. 어디서나 기울기가 양수이면 어느 점에서든 오른쪽으로 갈수록 올라가니 함수가 증가해요. 미적분Ⅰ에서 배운 '$f'(x) > 0$이면 증가'예요.",
            },
          ],
          leadsTo: "h2-monotonic-extrema",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warm-cup",
      title: "컵일까 뚜껑일까",
      level: 1,
      question: {
        kind: "choice",
        prompt: "어떤 구간에서 곡선 위의 점 P를 오른쪽으로 옮기면 파란 접선이 **시계 방향**으로 돌아요. 이 구간에서 곡선은 어떤 모양일까요?",
        choices: ["아래로 볼록(컵)", "위로 볼록(뚜껑)"],
        answer: 1,
        hints: ["시계 방향으로 돌면 접선의 기울기는 커질까요, 작아질까요?"],
        explain: "시계 방향으로 돌면 기울기가 작아져요. 기울기가 감소하는 곳은 위로 볼록(뚜껑)이에요.",
      },
    },
    {
      id: "warm-second",
      title: "두 번 미분",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$f(x) = x^3$일 때 $f''(2)$의 값은 얼마일까요?",
        answer: 12,
        hints: ["$f'(x) = 3x^2$이에요.", "$f''(x) = 6x$예요."],
        explain: "$f'(x) = 3x^2$, $f''(x) = 6x$이니 $f''(2) = 12$예요.",
      },
    },
    {
      id: "find-inflection",
      title: "변곡점에 세워라",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "곡선 $y = xe^{-x}$ 위에서 점 P를 옮겨 **변곡점**에 놓아 보세요. (색이 바뀌는 곳, 기울기 그래프의 바닥을 찾아요.)",
        widget: "H3DiffMethodConcavity",
        params: { fn: "xexp", x: 0.5 },
        goal: (s) => {
          const c = conc(s);
          return !!c && c.fn === "xexp" && c.inflection;
        },
        hints: ["초록과 주황이 만나는 곳을 찾아요.", "$y'' = (x - 2)e^{-x}$예요. 언제 0이 되나요?"],
        explain: "$y' = (1 - x)e^{-x}$, $y'' = (x - 2)e^{-x}$예요. $e^{-x} > 0$이니 $y''$의 부호는 $x - 2$의 부호와 같아서 $x = 2$에서 바뀌어요. 변곡점은 $(2, 2e^{-2})$예요.",
      },
    },
    {
      id: "find-a",
      title: "변곡점이 x = 1이 되게",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "곡선 $y = x^3 + ax^2 + 3$의 변곡점의 $x$좌표가 1일 때, 상수 $a$의 값은 얼마일까요?",
        answer: -3,
        hints: ["$y'' = 6x + 2a$예요.", "$x = 1$에서 $y'' = 0$이어야 해요."],
        explain: "$y'' = 6x + 2a$이고 이것은 일차식이라 0이 되는 곳에서 부호가 바뀌어요. $6 + 2a = 0$이니 $a = -3$이에요.",
      },
    },
    {
      id: "boss-two-inflections",
      title: "변곡점 두 개",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "곡선 $y = x^4 - 6x^3 + 12x^2 - 5$의 변곡점은 두 개예요. 두 변곡점의 $y$좌표의 합은 얼마일까요?",
        answer: 13,
        hints: ["$y'' = 12x^2 - 36x + 24 = 12(x - 1)(x - 2)$예요.", "$x = 1$, $x = 2$의 좌우에서 $y''$의 부호가 바뀌는지 확인하고, 원래 식에 넣어요."],
        explain: "$y'' = 12(x - 1)(x - 2)$는 $x = 1$, $x = 2$에서 부호가 바뀌어요(+ → − → +). $x = 1$이면 $y = 1 - 6 + 12 - 5 = 2$, $x = 2$이면 $y = 16 - 48 + 48 - 5 = 11$이니 합은 13이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "night",
      actors: [{ who: "doyun", mood: "happy" }, { who: "junho", mood: "surprised", pose: "think" }],
      lines: [
        { who: "junho", text: "내리막 한가운데 $x = 1$에서 벌써 반대로 돌았어. 내리막인지는 상관없었네." },
        { who: "doyun", text: "기울기가 작아지다가 거기서부터 커지니까 불빛이 되돌아온 거지." },
      ],
    },
    {
      scene: "night",
      actors: [{ who: "minseo", mood: "happy", pose: "think" }, { who: "junho", mood: "happy", pose: "cheer" }],
      lines: [
        { who: "minseo", text: "뚜껑이 컵으로 바뀌는 그 자리가 변곡점이야." },
        { who: "junho", text: "이제 손전등 없이 $f''$의 부호만 보면 되겠다!" },
      ],
    },
  ],
  summary: {
    picture: { anim: "H3ConcaveHeadlightDial" },
    tex: "\\begin{gathered} f''(x) > 0 \\implies \\text{아래로 볼록} \\\\ f''(x) < 0 \\implies \\text{위로 볼록} \\end{gathered}",
    line: "기울기가 커지면 아래로 볼록, 작아지면 위로 볼록이에요. 그 변화를 $f''$의 부호가 알려 줘요.",
  },
};

export default lesson;
