/**
 * 예각의 삼각비와 삼각비의 표(중3 삼각비).
 * 위젯: TrigQuarterCircle(반지름 1인 사분원에서 sin, cos, tan를 선분의 길이로 보고 표로 읽기)
 */
import type { Lesson } from "@/content/types";
import type { TrigQuarterCircleState } from "@/widgets/TrigQuarterCircle";

const quarter = (s: unknown): TrigQuarterCircleState | null => (s && typeof s === "object" && "angle" in s && "tan" in s ? (s as TrigQuarterCircleState) : null);

const lesson: Lesson = {
  conceptId: "m3-trig-table",

  hook: {
    title: "40°의 사인은 어디서 구할까",
    comic: [
      {
        scene: "classroom",
        narration: "삼각자를 배운 다음 수학 시간",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "doyun", mood: "neutral", pose: "point" }],
        lines: [
          { who: "harin", text: "$30^\\circ$, $45^\\circ$, $60^\\circ$는 삼각자로 구했는데, $\\sin 40^\\circ$는 어떻게 구해?" },
          { who: "doyun", text: "그려서 재면 돼. 비탈이 가팔라지듯, 각이 커지면 sin, cos, tan 다 커질걸." },
        ],
        prop: { item: "protractor" },
      },
      {
        scene: "classroom",
        actors: [{ who: "minseo", mood: "thinking" }, { who: "junho", mood: "worried" }],
        lines: [
          { who: "minseo", text: "어? 삼각자로 구할 때는 $\\cos$이 작아졌잖아. 재서 빗변으로 나눠 보자." },
          { who: "junho", text: "나누기 귀찮은데, 빗변이 $1$이 되게 그리면 삼각비는 어떤 길이가 될까?" },
        ],
        prop: { item: "ruler" },
      },
    ],
    md: "아래 사분원은 반지름이 $1$이에요. 점 P를 끌어 각 x를 바꾸면서 어느 선분이 길어지고 어느 선분이 짧아지는지 보세요.",
    widget: { widget: "TrigQuarterCircle", params: { angle: 40, lock: ["table"] } },
  },

  steps: [
    {
      id: "unit-radius",
      title: "반지름이 1이면 sin과 cos이 선분이 돼요",
      blocks: [
        {
          type: "text",
          md: "원점 O를 중심으로 하는 반지름 1인 사분원 위에 점 P를 잡고, P에서 x축에 내린 수선의 발을 H라고 해요. $\\angle AOP = x$라 하면 $\\triangle POH$는 빗변 $\\overline{OP} = 1$인 직각삼각형이에요.",
        },
        {
          type: "anim",
          anim: "M3TrigUnitQuarter",
          caption: "빗변을 1로 정하면 sin x와 cos x는 어느 선분의 길이가 되나요?",
        },
        {
          type: "check",
          key: "unit-radius.see",
          question: {
            kind: "choice",
            prompt: "반지름이 $1$인 이 사분원에서 P를 다른 자리로 옮겼더니 $\\overline{OH} = 0.28$, $\\overline{PH} = 0.96$이 됐어요. 이때 $\\cos x$의 값은 얼마일까요?",
            choices: ["$0.28$", "$0.96$", "$\\dfrac{0.28}{0.96}$", "$\\dfrac{0.96}{0.28}$"],
            answer: 0,
            hints: ["P를 옮겨도 빗변 $\\overline{OP}$는 늘 반지름이라 $1$이에요.", "$\\cos x$는 (각 x를 낀 변) ÷ (빗변)이에요."],
            explain: "빗변 $\\overline{OP}$가 $1$이라서 $\\cos x = \\overline{OH} \\div 1 = 0.28$이에요. $0.96$은 각 x와 마주 보는 변 $\\overline{PH}$, 곧 $\\sin x$의 값이에요.",
          },
        },
        {
          type: "text",
          md: "그림에서 본 것을 식으로 써 봐요. 분모가 되는 빗변이 늘 $1$이라서 나눗셈이 사라져요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} \\sin x = \\frac{\\overline{PH}}{\\overline{OP}} = \\frac{\\overline{PH}}{1} = \\overline{PH} \\\\ \\cos x = \\frac{\\overline{OH}}{\\overline{OP}} = \\frac{\\overline{OH}}{1} = \\overline{OH} \\end{gathered}",
        },
        {
          type: "widget",
          widget: "TrigQuarterCircle",
          params: { angle: 20, lock: ["table"] },
          caption: "x를 0°에서 90°까지 천천히 키워 보세요. sin x와 cos x는 각각 어떻게 바뀌나요?",
        },
        {
          type: "check",
          key: "unit-radius.3",
          question: {
            kind: "choice",
            prompt: "각 x가 0°에서 90°까지 커질 때 $\\sin x$와 $\\cos x$의 값은 어떻게 바뀔까요?",
            choices: ["둘 다 커져요", "sin x는 커지고 cos x는 작아져요", "sin x는 작아지고 cos x는 커져요", "둘 다 그대로예요"],
            answer: 1,
            hints: ["P가 위로 올라갈 때 $\\overline{PH}$와 $\\overline{OH}$의 길이를 보세요."],
            explain: "P가 사분원을 따라 위로 올라가면 $\\overline{PH}$는 길어지고 $\\overline{OH}$는 짧아져요. 그래서 $\\sin x$는 커지고 $\\cos x$는 작아져요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "반지름이 1인 사분원에서 $\\sin x = \\overline{PH}$, $\\cos x = \\overline{OH}$예요. 분모가 1이 되도록 빗변을 1로 잡은 덕분이에요.",
        },
      ],
    },
    {
      id: "tangent",
      title: "tan는 접선 위의 선분이에요",
      blocks: [
        {
          type: "text",
          md: "tan는 빗변이 아닌 두 변의 비라서, 이번에는 **밑변이 1**인 직각삼각형이 필요해요. 점 A(1, 0)에서 x축에 수직인 직선을 긋고, 반직선 OP와 만나는 점을 T라고 해요. 이 직선은 A에서 사분원에 접해요.",
        },
        {
          type: "math",
          tex: "\\tan x = \\frac{\\overline{AT}}{\\overline{OA}} = \\frac{\\overline{AT}}{1} = \\overline{AT}",
        },
        {
          type: "widget",
          widget: "TrigQuarterCircle",
          params: { angle: 30, lock: ["table"] },
          caption: "x를 45°에 맞춰 보세요. 그다음 60°, 63°로 키워 보세요. tan x는 어떻게 바뀌나요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "반지름이 1인 사분원에서 $x = 45^\\circ$일 때 선분 $\\overline{AT}$의 길이는 얼마일까요?",
            answer: 1,
            hints: ["$\\overline{AT} = \\tan x$예요. $\\tan 45^\\circ$는 얼마였나요?"],
            explain: "$\\triangle AOT$는 $\\angle A = 90^\\circ$, $\\angle AOT = 45^\\circ$인 직각이등변삼각형이라 $\\overline{AT} = \\overline{OA} = 1$이에요. 곧 $\\tan 45^\\circ = 1$이에요.",
          },
        },
        {
          type: "anim",
          anim: "M3TrigTangentRise",
          caption: "x를 40°에서 45°, 60°, 80°로 키워요. 선분 AT는 어떻게 되나요?",
        },
        {
          type: "check",
          key: "tangent.see",
          question: {
            kind: "choice",
            prompt: "이번에는 P를 옮겨 $\\overline{AT}$의 길이가 꼭 $3$이 되게 했어요. 이때 x의 크기로 알맞은 것은 무엇일까요?",
            choices: ["$45^\\circ$보다 작아요", "$45^\\circ$와 $60^\\circ$ 사이예요", "$60^\\circ$와 $80^\\circ$ 사이예요", "$80^\\circ$보다 커요"],
            answer: 2,
            hints: ["$\\overline{AT}$의 길이가 곧 $\\tan x$의 값이에요.", "$3$은 그림에 적힌 어느 두 값 사이에 있나요?"],
            explain: "$x = 60^\\circ$일 때 $\\overline{AT}$는 약 $1.7321$, $x = 80^\\circ$일 때는 약 $5.6713$이에요. x가 커질수록 $\\overline{AT}$도 길어지니, 길이가 $3$이 되는 각은 그 사이에 있어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$\\tan x = \\overline{AT}$예요. x가 커지면 $\\overline{AT}$는 끝없이 길어져서, $\\tan x$는 1보다 훨씬 큰 값도 될 수 있어요.",
        },
      ],
    },
    {
      id: "zero-ninety",
      title: "0°와 90°의 삼각비",
      blocks: [
        {
          type: "text",
          md: "직각삼각형에서는 0°나 90°인 예각이 없지만, 사분원에서는 P를 양 끝까지 옮겨 볼 수 있어요. P를 A까지 내리거나 y축까지 올려 보세요.",
        },
        {
          type: "widget",
          widget: "TrigQuarterCircle",
          params: { angle: 10, lock: ["table"] },
          caption: "x = 0°일 때와 x = 90°일 때 세 선분은 각각 어떻게 되나요?",
        },
        {
          type: "math",
          tex: "\\begin{gathered} \\sin 0^\\circ = 0, \\quad \\cos 0^\\circ = 1, \\quad \\tan 0^\\circ = 0 \\\\ \\sin 90^\\circ = 1, \\quad \\cos 90^\\circ = 0 \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 그 값을 **정할 수 없는** 것은 무엇일까요?",
            choices: ["$\\sin 90^\\circ$", "$\\cos 90^\\circ$", "$\\tan 0^\\circ$", "$\\tan 90^\\circ$"],
            answer: 3,
            hints: ["x = 90°일 때 반직선 OP와 점 A를 지나는 접선이 어떻게 놓이는지 보세요."],
            explain: "x = 90°이면 반직선 OP는 y축 위에 놓여 A를 지나는 접선과 평행해요. 두 직선이 만나지 않으니 점 T가 없고, $\\tan 90^\\circ$의 값은 정할 수 없어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "0° ≤ x ≤ 90°에서",
          md: "$0 \\le \\sin x \\le 1$, $0 \\le \\cos x \\le 1$이에요. x가 커지면 $\\sin x$는 0에서 1까지 커지고, $\\cos x$는 1에서 0까지 작아져요. $\\tan x$는 0에서부터 한없이 커지고, $\\tan 90^\\circ$의 값은 정할 수 없어요.",
        },
      ],
    },
    {
      id: "read-table",
      title: "삼각비의 표 읽기",
      blocks: [
        {
          type: "text",
          md: "0°에서 90°까지 1° 간격으로 삼각비의 값을 구해 소수 넷째 자리까지 나타낸 표를 **삼각비의 표**라고 해요. 표의 값은 대부분 반올림한 **어림한 값**이에요. '삼각비의 표 보기'를 켜고 P를 옮기며 표를 읽어 보세요.",
        },
        {
          type: "widget",
          widget: "TrigQuarterCircle",
          params: { angle: 50, table: true },
          caption: "sin 52°는 얼마인가요? 거꾸로, cos x = 0.8090인 x는 몇 도인가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "삼각비의 표에서 $\\sin 52^\\circ$의 값을 읽어 보세요. (소수 넷째 자리까지)",
            answer: 0.788,
            tolerance: 0.00005,
            hints: ["각도 52°의 줄에서 사인(sin) 칸을 찾아요."],
            explain: "표에서 52°의 줄, 사인 칸을 읽으면 $\\sin 52^\\circ = 0.7880$이에요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "삼각비의 표에서 $\\cos x = 0.8090$인 x는 몇 도일까요?",
            answer: 36,
            unit: "°",
            hints: ["코사인 칸에서 0.8090을 찾고, 그 줄의 각도를 읽어요.", "cos의 값은 각이 커질수록 작아져요. 0.8090은 30°의 cos(0.8660)보다 작아요."],
            explain: "코사인 칸에서 0.8090이 있는 줄은 36°예요. 그래서 $x = 36^\\circ$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "표의 값으로 계산하면 '약'",
          md: "표의 값은 반올림한 값이라서, 표로 구한 길이는 정확한 값이 아니에요. 그래서 답을 쓸 때 '약 6.02'나 $\\approx$를 써요.",
        },
      ],
    },
    {
      id: "use-table",
      title: "표로 변의 길이 구하기",
      blocks: [
        {
          type: "text",
          md: "$\\angle C = 90^\\circ$, $\\angle A = 37^\\circ$, $\\overline{AB} = 10$인 직각삼각형에서 $\\overline{BC}$를 구해 봐요. 표에서 $\\sin 37^\\circ = 0.6018$이에요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} \\overline{BC} = 10 \\sin 37^\\circ \\\\ \\approx 10 \\times 0.6018 = 6.018 \\end{gathered}",
        },
        {
          type: "widget",
          widget: "TrigRatioExplorer",
          params: { mode: "angle", angle: 37, hyp: 6, lock: ["angle", "focus"] },
          caption: "빗변을 10으로 늘여 보세요. BC는 약 6.02가 되나요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\angle C = 90^\\circ$, $\\angle A = 37^\\circ$, $\\overline{AB} = 10$인 직각삼각형에서 $\\overline{AC}$의 길이를 구해 보세요. ($\\cos 37^\\circ = 0.7986$, 소수 셋째 자리까지)",
            answer: 7.986,
            tolerance: 0.005,
            hints: ["$\\overline{AC}$는 $\\angle A$를 낀 변이에요. 빗변과 잇는 삼각비는 cos예요."],
            explain: "$\\overline{AC} = 10 \\cos 37^\\circ \\approx 10 \\times 0.7986 = 7.986$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "어떤 예각이든 **표에서 삼각비를 찾아 곱하거나 나누면** 직각삼각형의 변의 길이를 어림할 수 있어요. 다음 개념 '삼각비의 활용'에서 높이와 거리를 이렇게 구해요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-radius-one",
      question: "왜 꼭 반지름이 1인 원을 써요?",
      answer: [
        {
          type: "text",
          md: "삼각비는 두 변의 비라서 원래는 나눗셈이 필요해요. 분모가 되는 변을 1로 잡으면 나눗셈이 사라지고, 삼각비가 선분 하나의 길이로 바로 보여요. 길이를 눈으로 비교하면 각이 커질 때 값이 어떻게 바뀌는지 한눈에 알 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-radius-two",
          question: "반지름이 2인 원에서 재면 값이 달라져요?",
          answer: [
            {
              type: "text",
              md: "선분의 길이는 2배가 되지만 빗변도 2배라서 삼각비는 같아요. 반지름이 2이면 $\\overline{PH} = 2\\sin x$예요. 같은 각으로 만든 직각삼각형은 모두 닮음이기 때문이에요.",
            },
          ],
          leadsTo: "m3-trig-ratio",
        },
      ],
    },
    {
      id: "why-tan90",
      question: "tan 90°는 왜 값이 없어요?",
      answer: [
        {
          type: "text",
          md: "사분원에서 보면, x = 90°일 때 반직선 OP가 점 A를 지나는 접선과 평행해서 점 T가 생기지 않아요. 비로 보아도 $\\tan x = \\dfrac{\\overline{PH}}{\\overline{OH}}$에서 x = 90°이면 $\\overline{OH} = 0$이라 0으로 나누게 돼요.",
        },
      ],
      children: [
        {
          id: "why-divide-zero",
          question: "0으로는 왜 나눌 수 없어요?",
          answer: [
            {
              type: "text",
              md: "$1 \\div 0 = \\square$라면 $\\square \\times 0 = 1$이어야 해요. 그런데 어떤 수에 0을 곱해도 0이라서 이런 수는 없어요. 그래서 0으로 나누는 것은 생각하지 않아요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
    {
      id: "why-table-made",
      question: "삼각비의 표는 누가, 어떻게 만들었어요? 각마다 직접 재요?",
      answer: [
        {
          type: "text",
          md: "옛날에는 원과 도형을 이용해 한 값에서 다른 값을 차례로 계산해 표를 만들었어요. 오늘날에는 계산기와 컴퓨터가 아주 정확한 값을 계산하고, 그 값을 반올림해 표에 적어요. 계산하는 방법은 고등학교에서 더 배워요.",
        },
        {
          type: "callout",
          tone: "history",
          md: "2세기 무렵 알렉산드리아의 프톨레마이오스는 책 『알마게스트』에 원의 현의 길이를 각도별로 정리한 표를 실었어요. 천문학자들이 별의 위치를 계산하려고 쓴, 오늘날 삼각비의 표의 조상이에요.",
        },
      ],
      children: [
        {
          id: "why-approx",
          question: "표의 값은 정확한 값이 아니에요?",
          answer: [
            {
              type: "text",
              md: "30°, 45°, 60°처럼 근호로 정확히 쓸 수 있는 값도 소수로는 끝없이 이어져요. 예를 들어 $\\sin 60^\\circ = \\dfrac{\\sqrt{3}}{2} = 0.8660\\cdots$이에요. 그래서 표는 소수 넷째 자리까지만 반올림해서 적어요. 0°, 90°의 0이나 1, $\\sin 30^\\circ = 0.5$처럼 정확한 값도 있어요.",
            },
          ],
          leadsTo: "m3-trig-special-angles",
        },
      ],
    },
    {
      id: "why-sin-cos-bounded",
      question: "sin x와 cos x는 왜 1보다 커지지 않아요?",
      answer: [
        {
          type: "text",
          md: "사분원에서 $\\sin x = \\overline{PH}$, $\\cos x = \\overline{OH}$인데, 두 선분은 모두 직각삼각형 POH에서 빗변 $\\overline{OP} = 1$보다 짧거나 같아요. P가 사분원 위에 있는 한 원 밖으로 나갈 수 없으니까요.",
        },
      ],
      children: [
        {
          id: "why-hyp-longest",
          question: "직각삼각형의 빗변은 왜 다른 두 변보다 길어요?",
          answer: [
            {
              type: "text",
              md: "빗변의 길이를 $c$, 다른 두 변의 길이를 $a$, $b$라 하면 피타고라스 정리에서 $c^2 = a^2 + b^2$이에요. $b^2 > 0$이니 $c^2 > a^2$, 곧 $c > a$이고, 같은 방법으로 $c > b$예요.",
            },
          ],
          leadsTo: "m2-pythagorean",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "zero-values",
      title: "0°와 45°",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\sin 0^\\circ + \\cos 0^\\circ + \\tan 45^\\circ$의 값을 구해 보세요.",
        answer: 2,
        hints: ["사분원에서 x = 0°이면 P는 A와 같은 점이에요."],
        explain: "$\\sin 0^\\circ = 0$, $\\cos 0^\\circ = 1$, $\\tan 45^\\circ = 1$이므로 $0 + 1 + 1 = 2$예요.",
      },
    },
    {
      id: "read-cos20",
      title: "표에서 찾기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "다음은 삼각비의 표에서 찾은 값들이에요. $\\cos 20^\\circ$의 값은 무엇일까요?",
        choices: ["$0.3420$", "$0.9397$", "$0.3640$", "$2.7475$"],
        answer: 1,
        hints: ["cos의 값은 0과 1 사이이고, 각이 작을수록 1에 가까워요."],
        explain: "$\\cos 20^\\circ = 0.9397$이에요. $0.3420$은 $\\sin 20^\\circ$, $0.3640$은 $\\tan 20^\\circ$, $2.7475$는 $\\tan 70^\\circ$예요.",
      },
    },
    {
      id: "tan-over-1-5",
      title: "tan가 1.5를 넘는 순간",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "점 P를 옮겨 $\\tan x$의 값이 **처음으로 1.5보다 커지는** 각 x(자연수)를 찾아보세요.",
        widget: "TrigQuarterCircle",
        params: { angle: 30, table: true },
        goal: (s) => {
          const q = quarter(s);
          return !!q && q.angle === 57;
        },
        hints: ["tan x는 x가 커질수록 커져요. 표의 탄젠트 칸을 보며 P를 옮겨요.", "55°쯤부터 1°씩 옮겨 보세요."],
        explain: "표에서 $\\tan 56^\\circ = 1.4826$, $\\tan 57^\\circ = 1.5399$예요. 1.5보다 처음으로 커지는 각은 57°예요.",
      },
    },
    {
      id: "radius-ten",
      title: "반지름이 10이면",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "반지름이 10인 사분원에서 $\\angle AOP = 40^\\circ$일 때, P에서 x축에 내린 수선 $\\overline{PH}$의 길이를 구해 보세요. ($\\sin 40^\\circ = 0.6428$, $\\cos 40^\\circ = 0.7660$, $\\tan 40^\\circ = 0.8391$)",
        figure: {
          anim: "M3FigTrigQuarterTen",
          alt: "점 O를 중심으로 하는 사분원이에요. x축 위에 점 A, 사분원 위에 점 P가 있어요. 반지름 OP에 10, 각 AOP에 40도가 적혀 있고, P에서 x축에 내린 수선 PH에 물음표가 있어요.",
        },
        answer: 6.428,
        tolerance: 0.005,
        hints: ["빗변 $\\overline{OP}$가 10인 직각삼각형 POH에서 $\\overline{PH}$는 40°와 마주 보는 변이에요."],
        explain: "$\\overline{PH} = 10 \\sin 40^\\circ \\approx 10 \\times 0.6428 = 6.428$이에요.",
      },
    },
    {
      id: "order-50",
      title: "크기 비교",
      level: 2,
      question: {
        kind: "choice",
        prompt: "$\\sin 50^\\circ$, $\\cos 50^\\circ$, $\\tan 50^\\circ$를 작은 것부터 차례로 나열한 것은 무엇일까요?",
        choices: [
          "$\\sin 50^\\circ < \\cos 50^\\circ < \\tan 50^\\circ$",
          "$\\cos 50^\\circ < \\sin 50^\\circ < \\tan 50^\\circ$",
          "$\\tan 50^\\circ < \\cos 50^\\circ < \\sin 50^\\circ$",
          "$\\cos 50^\\circ < \\tan 50^\\circ < \\sin 50^\\circ$",
        ],
        answer: 1,
        hints: ["45°일 때 sin과 cos이 같아요. 50°는 45°보다 커요.", "45°보다 큰 각의 tan는 1보다 커요."],
        explain: "45°보다 큰 각에서는 $\\overline{PH} > \\overline{OH}$라서 $\\sin 50^\\circ > \\cos 50^\\circ$이고, $\\tan 50^\\circ > \\tan 45^\\circ = 1$이에요. 표로 확인하면 $\\cos 50^\\circ = 0.6428$, $\\sin 50^\\circ = 0.7660$, $\\tan 50^\\circ = 1.1918$이에요.",
      },
    },
    {
      id: "ladder",
      title: "사다리를 옮기면",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "길이가 10 m인 사다리를 벽에 기대었더니 땅과 이루는 각이 72°였어요($\\cos 72^\\circ = 0.3090$). 사다리의 아래 끝을 벽에서 1 m 더 멀리 옮기면, 사다리가 땅과 이루는 각은 몇 도에 가장 가까울까요? 아래 표의 값을 쓰세요.\n\n$\\cos 64^\\circ = 0.4384$, $\\cos 65^\\circ = 0.4226$, $\\cos 66^\\circ = 0.4067$, $\\cos 67^\\circ = 0.3907$",
        figure: {
          anim: "M3FigTrigLadder",
          alt: "그림이 두 개예요. 왼쪽은 처음으로, 벽에 기댄 10미터 사다리가 땅과 72도를 이루고 있어요. 오른쪽은 옮긴 뒤로, 같은 10미터 사다리의 아래 끝이 벽에서 1미터 더 멀어졌고, 땅과 이루는 각에 물음표가 있어요.",
        },
        answer: 66,
        unit: "°",
        hints: ["처음 사다리 아래 끝과 벽 사이의 거리는 $10 \\cos 72^\\circ$예요.", "옮긴 뒤의 거리를 10으로 나눈 값이 새 각의 cos예요. 표에서 가장 가까운 값을 찾아요."],
        explain: "처음 거리는 $10 \\times 0.3090 = 3.09$ m이고, 1 m 옮기면 4.09 m예요. 새 각을 x라 하면 $\\cos x = \\dfrac{4.09}{10} = 0.409$예요. 표에서 0.409에 가장 가까운 값은 $\\cos 66^\\circ = 0.4067$이므로 약 66°예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "junho", mood: "happy", pose: "cheer" }],
      lines: [
        { who: "doyun", text: "다 커지는 게 아니네. $\\cos x$는 $x$가 커지면 오히려 작아져." },
        { who: "junho", text: "빗변이 $1$이니까 나눌 것도 없이 $\\overline{PH}$가 바로 $\\sin x$네!" },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "happy" }, { who: "minseo", mood: "neutral", pose: "point" }],
      lines: [
        { who: "harin", text: "$\\tan x$는 접선 위의 $\\overline{AT}$야. $90^\\circ$에 가까워지면 한없이 길어져." },
        { who: "minseo", text: "그 값을 $1^\\circ$마다 모아 둔 게 삼각비의 표야. $\\sin 40^\\circ$도 거기서 읽으면 돼." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M3TrigTangentRise", t: 7.5 },
    tex: "\\begin{gathered} \\sin x = \\overline{PH}, \\quad \\cos x = \\overline{OH} \\\\ \\tan x = \\overline{AT} \\end{gathered}",
    line: "반지름이 1인 사분원에서는 삼각비가 선분의 길이로 보여요.",
  },
};

export default lesson;
