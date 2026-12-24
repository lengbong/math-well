/**
 * 일반각과 호도법(고2 대수, 삼각함수).
 * 레슨 내내 쓰는 그림: "반지름 끈을 원에 감기". 반지름과 길이가 같은 초록 끈을 원둘레에 감으면,
 * 감은 끈의 수가 곧 각의 크기(라디안)다. 끈 1개 = 1 라디안(약 57.3°), 반 바퀴 = 끈 π개 = 180°.
 * 일반각은 "시초선에서 동경(바늘)을 몇 바퀴, 어느 방향으로 돌렸나"로 본다.
 * 색: 끈·호·시초선 = 초록(geometry), 동경 = 청록(brand), 목표 동경 = 주황(gold).
 * 위젯: H2TrigRadianWrap(wrap: 끈 감기 / general: 동경 돌리기)
 */
import type { Lesson } from "@/content/types";
import type { H2TrigRadianWrapState } from "@/widgets/H2TrigRadianWrap";

const st = (s: unknown): H2TrigRadianWrapState | null => (s && typeof s === "object" && "mode" in s ? (s as H2TrigRadianWrapState) : null);
const wrapT = (s: unknown) => {
  const w = st(s);
  return w && w.mode === "wrap" ? w.t : null;
};
const gen = (s: unknown) => {
  const g = st(s);
  return g && g.mode === "general" ? g : null;
};

const lesson: Lesson = {
  conceptId: "h2-radian",

  hook: {
    title: "자전거 바퀴에 끈 감기",
    comic: [
      {
        scene: "street",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "neutral" }],
        prop: { item: "bicycle" },
        lines: [
          { who: "doyun", text: "바퀴 반지름만큼 끈을 잘라서 테두리에 감아 봤어." },
          { who: "harin", text: "바퀴 중심에서 보면 몇\u00a0도쯤 벌어진 걸까?" },
        ],
      },
      {
        scene: "street",
        actors: [{ who: "harin", mood: "happy", pose: "think" }, { who: "junho", mood: "thinking" }],
        lines: [
          { who: "harin", text: "내 자전거는 바퀴가 더 커. 끈도 길어지니까 더 많이 벌어지겠다!" },
          { who: "junho", text: "어, 잠깐. 큰\u00a0바퀴는 감을 테두리도 더 긴데?" },
        ],
      },
      {
        scene: "street",
        actors: [{ who: "doyun", mood: "thinking", pose: "think" }],
        lines: [{ who: "doyun", kind: "think", text: "바퀴\u00a0크기가 바뀌면, 끈\u00a0하나가 만드는 각은 달라질까?" }],
      },
    ],
    md: "아래 그림에서 초록 끈을 감아 보세요. 바퀴(원)를 크게 하거나 작게 해도 끈 하나가 만드는 각이 그대로인지 지켜보세요.",
    widget: { widget: "H2TrigRadianWrap", params: { mode: "wrap", r: 2, t: 0 } },
  },

  steps: [
    {
      id: "one-string",
      title: "끈 1개가 만드는 각",
      blocks: [
        {
          type: "widget",
          widget: "H2TrigRadianWrap",
          params: { mode: "wrap", r: 1, t: 1, lock: ["t"] },
          caption: "끈 1개를 감은 채로 반지름만 바꿔 보세요. 각의 크기는 어떻게 되나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "반지름을 1에서 3으로 키웠어요. 반지름과 같은 길이의 끈 **1개**를 감았을 때 중심에서 본 각은 어떻게 될까요?",
            choices: ["그대로 약 57°예요", "3배인 약 172°가 돼요", "3분의 1인 약 19°가 돼요", "원마다 제각각이에요"],
            answer: 0,
            hints: ["값 표시줄의 '각의 크기'를 보면서 반지름 슬라이더를 움직여 봐요.", "원이 커지면 끈도 같은 비율로 길어져요."],
            explain: "원이 3배 커지면 끈(반지름)도 3배 길어져서, 원둘레에서 차지하는 몫이 똑같아요. 그래서 각은 언제나 약 57.3°예요.",
          },
        },
        {
          type: "text",
          md: `중1 때 배운 것 하나만 떠올려요. 부채꼴의 **호의 길이는 중심각에 정비례**해요. 원이 커지면 호도 끈도 함께 커지니까, '끈 몇 개만큼 감았나'는 원의 크기와 상관없이 각만으로 정해져요.

그래서 이 각에 이름을 붙였어요. 호의 길이가 반지름과 같을 때의 중심각을 **1 라디안**(radian)이라고 해요.`,
        },
        {
          type: "callout",
          tone: "idea",
          title: "1 라디안 = 끈 1개",
          md: "반지름과 같은 길이의 끈을 원에 감았을 때 생기는 중심각이 **1 라디안**이에요. 약 $57.3^\\circ$이고, 원이 크든 작든 같아요.",
        },
      ],
    },
    {
      id: "half-turn",
      title: "반 바퀴에는 끈 몇 개?",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "끈을 계속 감아서 원을 **딱 반 바퀴**(180°) 감아 보세요. 끈이 몇 개 필요한가요?",
            widget: "H2TrigRadianWrap",
            params: { mode: "wrap", r: 2, t: 1, lock: ["r"] },
            goal: (s) => {
              const t = wrapT(s);
              return t !== null && Math.abs(t - Math.PI) < 0.03;
            },
            hints: ["초록 호의 끝이 왼쪽 '반 바퀴' 자리에 닿을 때까지 감아요.", "끈 3개로는 조금 모자라요. 값 표시줄의 각이 180°에 가장 가까워지는 곳을 찾아요."],
            explain: "끈 약 $3.14$개, 곧 $\\pi$개가 필요해요. 반원의 둘레는 $\\pi r$이라서, 반지름 $r$짜리 끈이 꼭 $\\pi$개 들어가요.",
          },
        },
        {
          type: "anim",
          anim: "H2RadianStringRays",
          caption: "크기가 다른 세 원에 끈을 감을 때, 끈의 끝이 어디에 놓이는지 지켜보세요.",
        },
        {
          type: "check",
          // 그림 바로 뒤의 새 문제
          key: "half-turn.see",
          question: {
            kind: "choice",
            prompt: "세 원에 끈을 하나씩 더 이어 감아 모두 **4개**씩 감았어요. 4개째 끈의 끝은 어디에 놓일까요?",
            choices: ["아직 반 바퀴에 못 미쳐요", "딱 반 바퀴 자리예요", "반 바퀴를 지나 원의 왼쪽 아래예요", "딱 한 바퀴를 돌아 처음 자리예요"],
            answer: 2,
            hints: ["끈 3개의 끝에서 반 바퀴 자리까지는 얼마나 남아 있었나요?", "4개째 끈은 그 남은 자리를 채우고도 한참 남아요. 남은 끈은 어느 쪽으로 이어질까요?"],
            explain: "반 바퀴에는 끈이 약 3.14개 들어요. 끈 4개는 그보다 약 0.86개만큼 더 가서, 끝이 원의 왼쪽 아래에 놓여요. 원이 크든 작든 같아요.",
          },
        },
        {
          type: "text",
          md: `원둘레는 $2\\pi r$(초6: 원주 = 지름 × 원주율)이니, 반 바퀴는 $\\pi r$이에요. 반지름 $r$짜리 끈으로 재면 $\\pi$개, 약 3.14개예요. 그래서 반 바퀴의 각 $180^\\circ$는 $\\pi$ 라디안이에요.`,
        },
        { type: "math", tex: "180^\\circ = \\pi \\text{ (라디안)}" },
        {
          type: "text",
          md: "양쪽을 180으로 나누거나 $\\pi$로 나누면 두 단위를 바꾸는 법이 나와요.",
        },
        { type: "math", tex: "1^\\circ = \\frac{\\pi}{180}, \\quad 1 = \\frac{180^\\circ}{\\pi}" },
        {
          type: "callout",
          tone: "idea",
          title: "호도법",
          md: "각을 '끈 몇 개', 곧 **호의 길이 ÷ 반지름**으로 재는 방법을 **호도법**이라고 해요. 한 바퀴 $360^\\circ$는 $2\\pi$, 반 바퀴 $180^\\circ$는 $\\pi$예요. 라디안이라는 단위 이름은 보통 생략하고 $\\pi$, $\\frac{\\pi}{2}$처럼 수만 써요.",
        },
      ],
    },
    {
      id: "convert",
      title: "도를 π로 바꾸기",
      blocks: [
        {
          type: "widget",
          widget: "H2TrigRadianWrap",
          params: { mode: "general", unit: "rad", deg: 30, min: 0, max: 360, step: 15 },
          caption: "동경을 돌리며 30°, 45°, 60°, 90°가 각각 π의 몇 분의 몇인지 읽어 보세요.",
        },
        {
          type: "text",
          md: `$180^\\circ$가 $\\pi$이니, 몇 도를 바꿀 때는 **180°의 몇 배인가**만 보면 돼요. $60^\\circ$는 $180^\\circ$의 $\\frac{1}{3}$이니 $\\frac{\\pi}{3}$, $90^\\circ$는 절반이니 $\\frac{\\pi}{2}$예요.`,
        },
        { type: "math", tex: "60^\\circ = \\pi \\times \\frac{60}{180} = \\frac{\\pi}{3}" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$135^\\circ$를 호도법으로 나타낸 것은 무엇일까요?",
            choices: ["$\\frac{3}{4}\\pi$", "$\\frac{2}{3}\\pi$", "$\\frac{3}{2}\\pi$", "$135\\pi$"],
            answer: 0,
            hints: ["$135^\\circ$는 $180^\\circ$의 몇 배인지 분수로 나타내 봐요.", "$\\frac{135}{180}$를 약분해요."],
            explain: "$\\frac{135}{180} = \\frac{3}{4}$이니 $135^\\circ = \\frac{3}{4}\\pi$예요. 위 그림에서 동경을 $135^\\circ$에 두면 같은 값이 보여요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "π는 180이 아니에요",
          md: "$\\pi$는 언제나 약 3.14인 수예요. '각 $\\pi$'는 '끈 $\\pi$개만큼 감은 각'이라서 $180^\\circ$와 크기가 같은 것뿐이에요. 그래서 $\\pi = 180$이라고 쓰면 안 되고, $\\pi$ (라디안) $= 180^\\circ$처럼 단위를 붙여 생각해요.",
        },
      ],
    },
    {
      id: "general-angle",
      title: "여러 바퀴, 거꾸로 돌리기",
      blocks: [
        {
          type: "widget",
          widget: "H2TrigRadianWrap",
          params: { mode: "general", deg: 390 },
          caption: "390°와 30°의 동경을 비교해 보세요. 음의 각은 어느 방향으로 도나요?",
        },
        {
          type: "text",
          md: `이제 각을 **돌린 양**으로 봐요. 오른쪽으로 놓인 초록 반직선을 **시초선**, 그 자리에서 돌아간 청록 반직선을 **동경**(움직이는 바늘)이라고 해요.

시계 반대 방향으로 돌리면 **양의 각**, 시계 방향으로 돌리면 **음의 각**이에요. 한 바퀴를 넘겨 돌 수도 있어서 $390^\\circ$도 각이 돼요. 한 바퀴 돌고 $30^\\circ$ 더 돈 거예요.`,
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "주황 점선은 $60^\\circ$의 동경이에요. 동경이 이 점선과 겹치는 **음의 각**을 만들어 보세요.",
            widget: "H2TrigRadianWrap",
            params: { mode: "general", deg: 0, target: 60 },
            goal: (s) => {
              const g = gen(s);
              return !!g && g.sameAsTarget && g.deg < 0;
            },
            hints: ["음의 각은 시계 방향으로 돌려요. 슬라이더를 0보다 왼쪽으로 옮겨 봐요.", "시계 방향으로 $300^\\circ$를 돌면 시계 반대 방향 $60^\\circ$와 같은 자리예요."],
            explain: "$-300^\\circ$예요. $-300^\\circ = 360^\\circ \\times (-1) + 60^\\circ$라서 동경이 $60^\\circ$와 같아요. 한 바퀴 더 돈 $-660^\\circ$도 답이 돼요.",
          },
        },
        { type: "math", tex: "360^\\circ \\times n + \\alpha^\\circ" },
        {
          type: "callout",
          tone: "idea",
          title: "일반각",
          md: "동경이 $\\alpha^\\circ$의 동경과 같은 각은 모두 $360^\\circ \\times n + \\alpha^\\circ$ ($n$은 정수)로 나타내요. 이것을 **일반각**이라고 해요. 호도법으로는 $2n\\pi + \\alpha$예요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$750^\\circ$의 동경과 같은 동경을 갖는 각은 무엇일까요?",
            choices: ["$30^\\circ$", "$50^\\circ$", "$75^\\circ$", "$-30^\\circ$"],
            answer: 0,
            hints: ["$750^\\circ$에서 한 바퀴($360^\\circ$)씩 빼 봐요."],
            explain: "$750^\\circ = 360^\\circ \\times 2 + 30^\\circ$이니 두 바퀴 돌고 $30^\\circ$ 더 돈 자리예요. 동경은 $30^\\circ$와 같아요.",
          },
        },
      ],
    },
    {
      id: "arc-area",
      title: "호의 길이와 부채꼴의 넓이",
      blocks: [
        {
          type: "widget",
          widget: "H2TrigRadianWrap",
          params: { mode: "wrap", r: 2, t: 2, showSector: true },
          caption: "끈 2개를 감은 채로 반지름을 바꿔 보세요. 호의 길이는 '반지름 × 끈 수'가 맞나요?",
        },
        {
          type: "text",
          md: `중심각이 $\\theta$(끈 $\\theta$개)이면 호의 길이 $l$은 반지름 $r$짜리 끈 $\\theta$개를 이은 길이예요. 넓이도 원 전체($\\pi r^2$, 각 $2\\pi$)를 각에 정비례하게 나누면 돼요.`,
        },
        { type: "math", tex: "l = r\\theta" },
        { type: "math", tex: "S = \\pi r^2 \\times \\frac{\\theta}{2\\pi} = \\frac{1}{2}r^2\\theta" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "반지름이 3이고 중심각이 2(라디안)인 부채꼴의 넓이는 얼마일까요?",
            answer: 9,
            hints: ["$S = \\frac{1}{2}r^2\\theta$에 $r = 3$, $\\theta = 2$를 넣어요."],
            explain: "$\\frac{1}{2} \\times 3^2 \\times 2 = 9$예요. 호의 길이는 $3 \\times 2 = 6$이고, $\\frac{1}{2}rl = \\frac{1}{2} \\times 3 \\times 6 = 9$로도 구할 수 있어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "부채꼴 공식이 짧아져요",
          md: "중심각 $\\theta$를 호도법으로 쓰면 $l = r\\theta$, $S = \\frac{1}{2}r^2\\theta = \\frac{1}{2}rl$이에요. 중1 때의 $\\frac{x}{360}$ 같은 분수가 사라져요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-radian",
      question: "도(°)가 있는데 라디안은 왜 또 만들어요?",
      answer: [
        {
          type: "text",
          md: "360이라는 수는 사람이 정한 약속이에요. 라디안은 원이 가진 길이(반지름)로 각을 재서, **각 자체가 길이의 비율**이 돼요. 그래서 호의 길이가 $l = r\\theta$처럼 곱셈 한 번으로 나와요. 도로 쓰면 $l = 2\\pi r \\times \\frac{x}{360}$처럼 늘 분수가 따라붙어요.",
        },
      ],
      children: [
        {
          id: "why-radian-number",
          question: "각이 '수'라서 좋은 점이 또 있어요?",
          answer: [
            {
              type: "text",
              md: "각을 그냥 실수로 쓸 수 있어서, 다음 레슨에서 $\\sin x$의 $x$에 실수를 넣는 **함수**로 다룰 수 있어요. 그래프의 가로축에 $\\pi \\approx 3.14$, $2\\pi \\approx 6.28$처럼 수를 그대로 눈금으로 쓸 수 있어요.",
            },
          ],
          leadsTo: "m1-sector",
        },
      ],
    },
    {
      id: "why-pi-180",
      question: "π는 3.14인데 왜 180°라고 해요?",
      answer: [
        {
          type: "text",
          md: "$\\pi$는 여전히 3.14예요. '반 바퀴를 감는 데 끈이 $\\pi$개(약 3.14개) 든다'는 뜻이에요. 끈 1개가 약 $57.3^\\circ$이니 $3.14 \\times 57.3^\\circ \\approx 180^\\circ$예요.",
        },
      ],
      children: [
        {
          id: "why-circumference",
          question: "원둘레는 왜 2πr이에요?",
          answer: [
            {
              type: "text",
              md: "어떤 원이든 둘레는 지름의 약 3.14배예요. 이 일정한 비율을 원주율 $\\pi$라고 불러요. 그래서 둘레 = 지름 × $\\pi$ = $2r \\times \\pi$예요. 반 바퀴는 그 절반인 $\\pi r$이에요.",
            },
          ],
          leadsTo: "e6-circumference",
        },
      ],
    },
    {
      id: "why-negative",
      question: "음수인 각, 360°보다 큰 각이 진짜 있어요?",
      answer: [
        {
          type: "text",
          md: "각을 '벌어진 모양'이 아니라 '**돌린 양**'으로 보면 있어요. 피겨 스케이트의 3회전 점프는 $1080^\\circ$를 돌아요. 나사를 시계 방향으로 돌릴지, 반대로 돌릴지도 방향이 달라요. 그 방향을 부호(+, −)로 나타낸 거예요.",
        },
      ],
      children: [
        {
          id: "why-sign-direction",
          question: "부호로 방향을 나타낸다는 게 무슨 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "수직선에서 오른쪽을 +, 왼쪽을 −로 정한 것과 같아요. 각에서는 시계 반대 방향을 +, 시계 방향을 −로 정했어요. $-300^\\circ$는 '시계 방향으로 $300^\\circ$'라는 뜻이에요.",
            },
          ],
          leadsTo: "m1-integers",
        },
      ],
    },
    {
      id: "why-sector-area",
      question: "부채꼴의 넓이는 왜 ½r²θ예요?",
      answer: [
        {
          type: "text",
          md: "원 전체는 각이 $2\\pi$이고 넓이가 $\\pi r^2$이에요. 넓이는 각에 정비례하니 각 1(끈 1개)마다 $\\frac{\\pi r^2}{2\\pi} = \\frac{1}{2}r^2$씩이에요. 각이 $\\theta$이면 $\\frac{1}{2}r^2 \\times \\theta$예요.",
        },
      ],
      children: [
        {
          id: "why-circle-area",
          question: "원의 넓이는 왜 πr²이에요?",
          answer: [
            {
              type: "text",
              md: "원을 피자처럼 잘게 잘라 엇갈려 붙이면 직사각형에 가까워져요. 가로는 둘레의 절반 $\\pi r$, 세로는 반지름 $r$이라서 넓이는 $\\pi r \\times r = \\pi r^2$이에요.",
            },
          ],
          leadsTo: "e6-circle-area",
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "바퀴가 굴러간 거리를 바로 구할 수 있어요. 반지름 30 cm 바퀴가 10 라디안 돌면, 테두리가 땅에 닿은 길이는 $30 \\times 10 = 300$ cm예요. 바퀴, 톱니, 모터처럼 **도는 것**의 계산은 대부분 라디안으로 해요.\n\n또 다음 레슨의 삼각함수는 각을 수로 받아야 그래프를 그릴 수 있어서, 라디안이 꼭 필요해요.",
        },
      ],
      children: [
        {
          id: "why-wheel-distance",
          question: "바퀴가 돈 각과 굴러간 거리가 왜 이렇게 연결돼요?",
          answer: [
            {
              type: "text",
              md: "굴러가는 동안 테두리가 땅에 한 점씩 닿아요. 땅에 닿은 테두리의 길이가 곧 호의 길이예요. 그래서 굴러간 거리 = 호의 길이 = 반지름 × (돈 각, 라디안)이에요.",
            },
          ],
          leadsTo: "m1-sector",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "right-angle-rad",
      title: "직각을 π로",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$90^\\circ$를 호도법으로 나타낸 것은 무엇일까요?",
        choices: ["$\\frac{\\pi}{2}$", "$\\frac{\\pi}{4}$", "$2\\pi$", "$90\\pi$"],
        answer: 0,
        hints: ["$180^\\circ$가 $\\pi$예요. $90^\\circ$는 그 몇 배인가요?"],
        explain: "$90^\\circ$는 $180^\\circ$의 절반이니 $\\frac{\\pi}{2}$예요. 끈으로는 약 1.57개예요.",
      },
    },
    {
      id: "full-turn",
      title: "한 바퀴에는 끈 몇 개?",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "끈을 감아서 원을 **딱 한 바퀴**(360°) 감아 보세요.",
        widget: "H2TrigRadianWrap",
        params: { mode: "wrap", r: 1.5, t: 0.5, lock: ["r"] },
        goal: (s) => {
          const t = wrapT(s);
          return t !== null && Math.abs(t - 2 * Math.PI) < 0.03;
        },
        hints: ["반 바퀴에 끈이 $\\pi$개(약 3.14개) 들었어요. 한 바퀴는요?", "값 표시줄의 각이 $360^\\circ$에 가장 가까운 곳에서 멈춰요."],
        explain: "끈 약 6.28개, 곧 $2\\pi$개예요. 그래서 $360^\\circ = 2\\pi$예요.",
      },
    },
    {
      id: "arc-to-angle",
      title: "호의 길이로 각 구하기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "반지름이 4 cm인 부채꼴의 호의 길이가 6 cm예요. 중심각은 몇 라디안일까요?",
        figure: { anim: "H2FigSectorArc", alt: "반지름이 4 cm이고 호의 길이가 6 cm인 부채꼴이에요. 중심각에 물음표가 있어요." },
        answer: 1.5,
        hints: ["호의 길이가 반지름 끈 몇 개인지 세면 돼요.", "$l = r\\theta$에서 $6 = 4\\theta$예요."],
        explain: "$\\theta = \\frac{l}{r} = \\frac{6}{4} = 1.5$예요. 반지름 끈 1.5개만큼 감은 각이에요(약 $86^\\circ$).",
      },
    },
    {
      id: "between-turns",
      title: "한 바퀴와 두 바퀴 사이",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "주황 점선은 $-60^\\circ$의 동경이에요. 동경이 이 점선과 겹치면서 크기가 $360^\\circ$와 $720^\\circ$ 사이인 각을 만들어 보세요.",
        widget: "H2TrigRadianWrap",
        params: { mode: "general", deg: 0, target: -60 },
        goal: (s) => {
          const g = gen(s);
          return !!g && g.sameAsTarget && g.deg > 360 && g.deg < 720;
        },
        hints: ["$-60^\\circ$의 동경은 시계 반대 방향으로 몇 도 돈 자리와 같나요?", "$-60^\\circ + 360^\\circ = 300^\\circ$예요. 여기서 한 바퀴 더 돌면요?"],
        explain: "$-60^\\circ + 360^\\circ \\times 2 = 660^\\circ$예요. $660^\\circ = 360^\\circ \\times 1 + 300^\\circ$이고 $300^\\circ$의 동경은 $-60^\\circ$와 같아요.",
      },
    },
    {
      id: "same-terminal",
      title: "θ와 5θ의 동경이 같을 때",
      level: 3,
      question: {
        kind: "choice",
        prompt: "$0 < \\theta < \\pi$인 각 $\\theta$에 대하여, $\\theta$의 동경과 $5\\theta$의 동경이 일치해요. $\\theta$의 값은 무엇일까요?",
        choices: ["$\\frac{\\pi}{2}$", "$\\frac{\\pi}{4}$", "$\\frac{\\pi}{3}$", "$\\frac{2}{3}\\pi$"],
        answer: 0,
        hints: ["두 동경이 일치하면 두 각의 차는 한 바퀴($2\\pi$)의 정수배예요.", "$5\\theta - \\theta = 2n\\pi$ ($n$은 정수)를 풀어 범위에 맞는 것을 골라요."],
        explain: "$5\\theta - \\theta = 4\\theta = 2n\\pi$이니 $\\theta = \\frac{n\\pi}{2}$예요. $0 < \\theta < \\pi$에서는 $n = 1$뿐이라 $\\theta = \\frac{\\pi}{2}$예요. 확인: $5 \\times \\frac{\\pi}{2} = 2\\pi + \\frac{\\pi}{2}$라서 동경이 같아요.",
      },
    },
    {
      id: "max-sector",
      title: "둘레가 정해진 부채꼴",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "둘레(반지름 2개 + 호)가 20 cm인 부채꼴 중에서 넓이가 가장 큰 것의 넓이는 몇 cm²일까요?",
        answer: 25,
        unit: "cm²",
        hints: ["반지름을 $r$이라 하면 호의 길이는 $l = 20 - 2r$이에요.", "$S = \\frac{1}{2}rl = \\frac{1}{2}r(20 - 2r) = -r^2 + 10r$을 완전제곱식으로 바꿔 봐요."],
        explain: "$S = -r^2 + 10r = -(r - 5)^2 + 25$이니 $r = 5$일 때 넓이가 가장 크고, 그 값은 25 cm²예요. 이때 호는 $l = 10$, 중심각은 $\\theta = \\frac{10}{5} = 2$(라디안)이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "street",
      actors: [{ who: "harin", mood: "surprised" }, { who: "junho", mood: "happy", pose: "cheer" }],
      lines: [
        { who: "harin", text: "내 큰\u00a0바퀴도 끈\u00a0하나는 약 $57.3^\\circ$네. 더 벌어지지 않았어!" },
        { who: "junho", text: "반\u00a0바퀴를 감아도 둘\u00a0다 끈 3개 하고 쪼끔이야!" },
      ],
    },
    {
      scene: "street",
      actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "doyun", mood: "happy" }],
      lines: [
        { who: "minseo", text: "그게 $\\pi$개야. 끈 1개가 1 라디안이니까 반\u00a0바퀴는 $\\pi$ 라디안." },
        { who: "doyun", text: "테두리도 끈만큼 길어지니까 바퀴\u00a0크기는 상관없구나." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H2RadianStringRays" },
    tex: "180^\\circ = \\pi \\text{ (라디안)}",
    line: "원의 크기와 상관없이 반지름만큼의 끈 1개를 감은 각이 1 라디안, 반 바퀴는 끈 $\\pi$개예요.",
  },
};

export default lesson;
