/**
 * 부채꼴의 호의 길이와 넓이(중1, 평면도형의 성질).
 * 위젯: SectorArcExplorer
 * 레슨 내내 한 그림: 부채꼴 = 피자 한 조각. "이 조각은 피자 한 판의 몇 분의 몇?"이 모든 공식의 뿌리다.
 * 문제 그림: M1FigClockHand(분침이 지나간 길), M1FigSectorPerimeter(둘레가 주어진 부채꼴).
 * 색: 부채꼴(넓이) 주황, 호 파랑, 중심각 초록, 현·활꼴 분홍.
 */
import type { Lesson } from "@/content/types";
import type { SectorArcState } from "@/widgets/SectorArcExplorer";

const sector = (s: unknown): SectorArcState | null =>
  s && typeof s === "object" && "arcPi" in s && "areaPi" in s ? (s as SectorArcState) : null;
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;

const lesson: Lesson = {
  conceptId: "m1-sector",

  hook: {
    title: "피자 한 조각은 얼마나 클까?",
    comic: [
      {
        scene: "shop",
        narration: "피자 가게에서",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "junho", mood: "happy" }],
        prop: { item: "pizza", label: "8조각" },
        lines: [
          { who: "doyun", text: "반지름 12 cm 피자를 똑같이 8조각으로 잘랐어. 한 조각의 둥근 테두리는 몇 cm일까?" },
          { who: "junho", text: "난 두\u00a0배로 넓게 자른 조각 먹을래!" },
        ],
      },
      {
        scene: "shop",
        actors: [{ who: "harin", mood: "thinking" }, { who: "junho", mood: "thinking", pose: "think" }],
        lines: [
          { who: "harin", text: "두\u00a0배로 벌리면 넓이는 네\u00a0배 아니야? 정사각형은 변이 두\u00a0배면 넓이가 네\u00a0배잖아." },
          { who: "junho", text: "그런가? 근데 조각을 넓혀도 반지름은 그대로 12 cm인데?" },
        ],
      },
      {
        scene: "shop",
        actors: [{ who: "harin", mood: "surprised" }, { who: "pago", mood: "neutral", pose: "point" }],
        lines: [{ who: "pago", text: "두\u00a0배로 벌린 조각은 처음 조각을 몇\u00a0개 붙인 것과 같을까요?" }],
      },
    ],
    md: "피자 조각처럼 끝이 뾰족한 이 모양을 **부채꼴**이라고 해요. 아래 점 B를 끌어 조각을 넓혔다 좁혀 보며, 조각 몇 개로 피자 한 판이 채워지는지 보세요.",
    widget: { widget: "SectorArcExplorer", params: { r: 6, rMax: 6, angle: 45, show: ["copies"], lock: ["r"] } },
  },

  steps: [
    {
      id: "names",
      title: "부채꼴의 이름들",
      blocks: [
        {
          type: "widget",
          widget: "SectorArcExplorer",
          params: { r: 5, rMax: 6, angle: 100, show: ["chord"], labels: true, lock: ["r"] },
          caption: "피자 한 조각처럼 생긴 그림에 이름표가 붙어 있어요. 점 B를 끌어 중심각을 180°로 만들면 이름표들이 어떻게 되나요?",
        },
        {
          type: "text",
          md: `피자 한 조각으로 이름을 익혀요. 피자의 가운데가 원의 중심 O, 조각의 두 칼자국이 반지름 OA, OB예요.

- **파란 굽은 선**(피자의 둥근 테두리)이 **호 AB**예요. $\\overset{\\frown}{AB}$로 써요.
- 주황과 분홍을 합친 **조각 전체**(두 반지름과 호로 둘러싸인 도형)가 **부채꼴 AOB**예요.
- 조각 끝 뾰족한 곳의 **초록 각** ∠AOB가 **중심각**이에요.
- 두 점 A, B를 곧게 이은 **분홍 선분**이 **현 AB**, 현과 호 사이의 **분홍 부분**이 **활꼴**이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "중심각이 180°인 부채꼴에 대해 바르게 말한 것은 무엇일까요?",
            choices: ["현이 없어요", "현이 원의 지름이고, 부채꼴과 활꼴이 같아요", "호의 길이가 원의 둘레와 같아요", "넓이가 원의 넓이와 같아요"],
            answer: 1,
            hints: ["점 B를 끌어 A의 정반대 쪽에 놓아 보세요.", "그때 현 AB는 중심 O를 지나요."],
            explain:
              "중심각이 180°이면 A, O, B가 한 직선 위에 있어서 현 AB는 지름이 돼요. 그래서 부채꼴과 활꼴이 똑같은 **반원**이 되고, 호의 길이는 원의 둘레의 절반, 넓이는 원의 넓이의 절반이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "부채꼴의 구성",
          md: "부채꼴 = 반지름 두 개 + 호 하나. 두 반지름 사이의 각이 **중심각**이에요. 반원은 중심각이 180°인 부채꼴이에요.",
        },
      ],
    },
    {
      id: "proportional",
      title: "중심각이 2배, 3배가 되면?",
      blocks: [
        {
          type: "text",
          md: "중심각이 30°인 부채꼴을 만들고 **'지금 부채꼴 기억하기'**를 눌러요. 그다음 중심각을 60°, 90°, 120°로 바꿔 보며 호의 길이와 넓이가 몇 배가 되는지 보세요.",
        },
        {
          type: "widget",
          widget: "SectorArcExplorer",
          params: { r: 4, angle: 30, show: ["arc", "area", "memory", "copies"] },
          caption: "중심각을 2배로 하면 호와 넓이는 몇 배가 되나요? 반지름까지 바꾸면 어떻게 되나요?",
        },
        {
          type: "anim",
          anim: "M1PizzaSliceCopies",
          caption: "도입의 피자 조각을 하나씩 돌려 붙여 보세요. 중심각이 2배, 3배가 되면 호와 넓이는 어떻게 되나요?",
        },
        {
          type: "check",
          // 움직이는 그림 바로 뒤로 옮겼다. 기록 키는 옛 자리 그대로
          key: "proportional.2",
          question: {
            kind: "numeric",
            prompt: "한 원에서 중심각이 40°인 부채꼴의 넓이가 $5\\,\\text{cm}^2$예요. 같은 원에서 중심각이 120°인 부채꼴의 넓이는 몇 $\\text{cm}^2$일까요?",
            answer: 15,
            unit: "cm²",
            hints: ["120°는 40°의 몇 배인가요?", "중심각이 3배이면 넓이도 3배예요."],
            explain: "$120 \\div 40 = 3$이니 중심각이 3배예요. 넓이도 중심각에 정비례하므로 $5 \\times 3 = 15\\,(\\text{cm}^2)$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "정비례",
          md: "한 원에서 부채꼴의 **호의 길이와 넓이는 각각 중심각의 크기에 정비례**해요. 중심각이 같으면 호의 길이와 넓이도 같아요.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "현은 정비례하지 않아요",
          md: "중심각이 2배가 되어도 **현의 길이는 2배가 되지 않아요**(2배보다 짧아요). 또 정비례는 **같은 원(반지름이 같은 원)** 안에서만 성립해요. 반지름이 다르면 중심각이 같아도 호의 길이가 달라요.",
        },
      ],
    },
    {
      id: "arc-length",
      title: "호의 길이 구하기",
      blocks: [
        {
          type: "text",
          md: "중심각이 60°인 조각은 피자 한 판(360°)의 몇 분의 몇일까요? 아래 막대에서 **초록**(중심각 ÷ 360°)과 **파랑**(호 ÷ 원의 둘레)이 늘 똑같이 움직이는지 보세요.",
        },
        {
          type: "widget",
          widget: "SectorArcExplorer",
          params: { r: 6, angle: 60, show: ["arc", "ratio"] },
          caption: "반지름 6, 중심각 60°이면 호의 길이는 원의 둘레의 몇 분의 몇인가요?",
        },
        { type: "math", tex: "(\\text{호}) = (\\text{원의 둘레}) \\times (\\text{몇 분의 몇})" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "반지름이 6 cm, 중심각이 60°인 부채꼴의 호의 길이는 $\\square\\pi$ cm예요. □에 알맞은 수를 쓰세요.",
            answer: 2,
            unit: "π",
            hints: ["원의 둘레는 $2\\pi \\times 6 = 12\\pi$예요.", "60°는 360°의 $\\frac{1}{6}$이에요."],
            explain: "$l = 2\\pi \\times 6 \\times \\frac{60}{360} = 12\\pi \\times \\frac{1}{6} = 2\\pi\\,(\\text{cm})$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "원의 둘레는 $2\\pi r$, 중심각이 $x°$인 조각은 한 판의 $\\frac{x}{360}$이에요. 그래서 반지름이 $r$, 중심각이 $x°$인 부채꼴의 호의 길이는 $l = 2\\pi r \\times \\frac{x}{360}$이에요. 원주율 $\\pi$는 어림하지 않고 그대로 남겨 써요.",
        },
      ],
    },
    {
      id: "area",
      title: "부채꼴의 넓이 구하기",
      blocks: [
        {
          type: "text",
          md: "넓이도 같은 생각이에요. 중심각이 90°인 조각은 피자 한 판의 몇 분의 몇일까요? **주황 막대**(넓이 ÷ 원의 넓이)를 보세요.",
        },
        {
          type: "widget",
          widget: "SectorArcExplorer",
          params: { r: 4, angle: 90, show: ["area", "ratio"] },
          caption: "중심각이 90°이면 넓이는 원의 넓이의 몇 분의 몇인가요?",
        },
        { type: "math", tex: "S = \\underbrace{\\pi r^2}_{\\text{원의 넓이}} \\times \\underbrace{\\frac{x}{360}}_{\\text{몇 분의 몇}}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "반지름이 4 cm, 중심각이 90°인 부채꼴의 넓이는 $\\square\\pi\\,\\text{cm}^2$예요. □에 알맞은 수를 쓰세요.",
            answer: 4,
            unit: "π",
            hints: ["원의 넓이는 $\\pi \\times 4^2 = 16\\pi$예요.", "90°는 360°의 $\\frac{1}{4}$이에요."],
            explain: "$S = \\pi \\times 4^2 \\times \\frac{90}{360} = 16\\pi \\times \\frac{1}{4} = 4\\pi\\,(\\text{cm}^2)$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "넓이 공식에서 $r^2$을 $2r$로 쓰는 실수가 많아요. 반지름이 4이면 $r^2 = 16$이지 8이 아니에요. 넓이는 '반지름 × 반지름'에서 나와요.",
        },
      ],
    },
    {
      id: "half-rl",
      title: "호의 길이로 넓이 구하기",
      blocks: [
        {
          type: "widget",
          widget: "SectorArcExplorer",
          params: { r: 6, angle: 120, show: ["arc", "area", "fan"], pieces: 4 },
          caption: "피자 조각을 가느다란 삼각형으로 잘라 보세요. 조각 수를 늘릴수록 삼각형들의 넓이 합은 부채꼴의 넓이에 어떻게 다가가나요?",
        },
        {
          type: "anim",
          anim: "M1SectorToTriangle",
          caption: "가느다란 조각들을 세워 늘어놓고 꼭짓점을 한 점으로 모아 보세요. 어떤 삼각형이 되나요?",
        },
        {
          type: "check",
          // 움직이는 그림 바로 뒤로 옮겼다. 기록 키는 옛 자리 그대로
          key: "half-rl.3",
          question: {
            kind: "numeric",
            prompt: "반지름이 8 cm, 호의 길이가 $5\\pi$ cm인 부채꼴의 넓이는 $\\square\\pi\\,\\text{cm}^2$예요. □에 알맞은 수를 쓰세요.",
            answer: 20,
            unit: "π",
            hints: ["중심각을 몰라도 돼요. $S = \\frac{1}{2} r l$을 써 보세요."],
            explain: "$S = \\frac{1}{2} \\times 8 \\times 5\\pi = 20\\pi\\,(\\text{cm}^2)$예요.",
          },
        },
        {
          type: "text",
          md: "잘게 자를수록 삼각형 하나하나의 **높이는 반지름 $r$에 가까워지고**, **밑변들을 이은 꺾은선은 파란 호** $l$에 가까워져요. 그래서 삼각형들의 넓이를 모두 더한 값은 밑변이 $l$, 높이가 $r$인 삼각형 하나의 넓이 $\\frac{1}{2} \\times l \\times r$에 가까워지고, 끝없이 잘게 자르면 부채꼴의 넓이와 같아져요.",
        },
        { type: "math", tex: "S = \\frac{1}{2} \\times r \\times l" },
        {
          type: "callout",
          tone: "idea",
          md: "반지름이 $r$, 호의 길이가 $l$인 부채꼴의 넓이는 $S = \\frac{1}{2} r l$이에요. 중심각을 몰라도 넓이를 구할 수 있어요. 식으로도 확인돼요: $\\pi r^2 \\times \\frac{x}{360}$에서 $r$ 하나를 앞으로 꺼내면 $\\frac{1}{2} \\times r \\times \\left(2\\pi r \\times \\frac{x}{360}\\right)$이고, 괄호 안이 바로 호의 길이예요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use-sector",
      question: "부채꼴의 넓이와 호의 길이는 어디에 써요?",
      answer: [
        {
          type: "text",
          md: `피자·케이크를 몇 조각으로 나눌 때 한 조각의 크기, 시계 바늘 끝이 지나간 길, 와이퍼가 닦는 유리의 넓이, 스프링클러가 물을 뿌리는 땅의 넓이가 모두 부채꼴이에요.

원뿔 모양 고깔모자를 종이로 만들 때도 펼친 모양이 부채꼴이라, 호의 길이로 모자 입구의 둘레를 맞춰요. 원그래프에서 각 부분의 크기도 중심각에 정비례해서 그려요.`,
        },
      ],
      children: [
        {
          id: "why-pie-chart",
          question: "원그래프도 부채꼴이에요?",
          answer: [
            {
              type: "text",
              md: "네. 전체의 25%인 항목은 중심각을 $360° \\times \\frac{25}{100} = 90°$로 그려요. 넓이가 중심각에 정비례하니, 조각의 넓이가 비율을 그대로 보여 줘요.",
            },
          ],
          leadsTo: "e6-pie-graph",
        },
      ],
    },
    {
      id: "why-proportional",
      question: "왜 호의 길이와 넓이가 중심각에 정비례해요?",
      answer: [
        {
          type: "text",
          md: `한 원에서 중심각이 1°인 부채꼴들은 돌려서 겹치면 꼭 포개져요. 중심각이 $x°$인 부채꼴은 이 1°짜리 부채꼴을 $x$개 이어 붙인 거예요.

그래서 중심각이 2배가 되면 붙인 조각도 2배, 호의 길이와 넓이도 2배가 돼요.`,
        },
      ],
      children: [
        {
          id: "why-chord-not",
          question: "그런데 현의 길이는 왜 2배가 안 돼요?",
          answer: [
            {
              type: "text",
              md: `중심각이 60°인 부채꼴 두 개를 붙여 120°를 만들면, 호는 두 호를 그대로 이어 붙인 것이라 2배예요. 하지만 큰 현은 작은 현 두 개를 이은 꺾은선의 **지름길**이에요.

삼각형에서 두 변의 길이의 합은 나머지 한 변보다 길어요. 그래서 큰 현은 작은 현 두 개의 합보다 짧아요.`,
            },
          ],
        },
        {
          id: "why-what-proportion",
          question: "정비례가 정확히 뭐였죠?",
          answer: [
            {
              type: "text",
              md: "한 양이 2배, 3배, …가 될 때 다른 양도 2배, 3배, …가 되는 관계예요. 중심각 $x$와 호의 길이 $l$ 사이에는 $l = (\\text{일정한 수}) \\times x$ 꼴의 관계가 있어요. 반지름이 $r$이면 그 일정한 수는 $\\frac{2\\pi r}{360}$이에요.",
            },
          ],
          leadsTo: "m1-direct-proportion",
        },
      ],
    },
    {
      id: "why-keep-pi",
      question: "왜 3.14를 곱하지 않고 π로 남겨 둬요?",
      answer: [
        {
          type: "text",
          md: `$\\pi$는 $3.141592\\cdots$처럼 끝없이 이어지는 소수라서 3.14는 어림한 값이에요. $\\pi$를 그대로 두면 **정확한 값**을 쓸 수 있어요.

게다가 계산도 간단해요. $12\\pi \\times \\frac{1}{6} = 2\\pi$처럼 $\\pi$ 앞의 수만 계산하면 되거든요.`,
        },
      ],
      children: [
        {
          id: "why-what-pi",
          question: "π가 원래 무엇이었죠?",
          answer: [
            {
              type: "text",
              md: "원의 둘레를 지름으로 나눈 값이 **원주율**이고, 어떤 원이든 그 값이 같아요. 이 값을 그리스 문자 $\\pi$(파이)로 나타내요. 그래서 원의 둘레는 $(\\text{지름}) \\times \\pi = 2\\pi r$이에요.",
            },
            {
              type: "callout",
              tone: "history",
              md: "원주율을 $\\pi$로 나타내는 방법은 18세기에 수학자 오일러가 즐겨 쓰면서 널리 퍼졌어요.",
            },
          ],
          leadsTo: "e6-circumference",
        },
      ],
    },
    {
      id: "why-half-rl",
      question: "부채꼴 넓이가 왜 ½ × 반지름 × 호의 길이랑 같아요?",
      answer: [
        {
          type: "text",
          md: `부채꼴을 아주 가느다란 부채꼴 여러 개로 잘라 보세요. 조각 하나하나는 높이가 거의 $r$인 **가느다란 삼각형**과 같아요.

이 삼각형들의 밑변을 모두 합하면 호의 길이 $l$이니, 넓이를 모두 더하면 $\\frac{1}{2} \\times l \\times r$이 돼요.`,
        },
      ],
      children: [
        {
          id: "why-circle-same",
          question: "원의 넓이를 구할 때도 이렇게 잘랐던 것 같아요.",
          answer: [
            {
              type: "text",
              md: "맞아요. 원을 잘게 잘라 엇갈려 붙이면 가로가 둘레의 절반 $\\pi r$, 세로가 $r$인 직사각형에 가까워져서 넓이가 $\\pi r^2$이었죠. 원 전체에 $S = \\frac{1}{2} r l$을 쓰면 $\\frac{1}{2} \\times r \\times 2\\pi r = \\pi r^2$으로 똑같아요.",
            },
          ],
          leadsTo: "e6-circle-area",
        },
      ],
    },
    {
      id: "why-semicircle",
      question: "원 전체도 부채꼴이라고 할 수 있어요?",
      answer: [
        {
          type: "text",
          md: "중심각이 360°이면 공식은 $2\\pi r \\times \\frac{360}{360} = 2\\pi r$, $\\pi r^2 \\times \\frac{360}{360} = \\pi r^2$으로 원의 둘레와 넓이가 나와요. 그래서 **원은 부채꼴 공식이 360°일 때의 경우**라고 생각할 수 있어요. 공식이 원에서 출발했으니 당연한 결과예요.",
        },
      ],
      children: [
        {
          id: "why-bigger-180",
          question: "중심각이 180°보다 큰 부채꼴도 있어요?",
          answer: [
            {
              type: "text",
              md: "있어요. 피자에서 한 조각을 빼고 남은 부분이 바로 중심각이 180°보다 큰 부채꼴이에요. 공식도 그대로 써요. 반지름이 6이고 중심각이 270°이면 넓이는 $36\\pi \\times \\frac{270}{360} = 27\\pi$예요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "arc-120",
      title: "호의 길이",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "반지름이 6 cm, 중심각이 120°인 부채꼴의 호의 길이는 $\\square\\pi$ cm예요. □에 알맞은 수를 쓰세요.",
        answer: 4,
        unit: "π",
        hints: ["120°짜리 조각은 피자 한 판(360°)의 몇 분의 몇인가요? $\\frac{1}{3}$이에요.", "원의 둘레 $2\\pi \\times 6 = 12\\pi$의 $\\frac{1}{3}$을 구해요."],
        explain: "$2\\pi \\times 6 \\times \\frac{120}{360} = 12\\pi \\times \\frac{1}{3} = 4\\pi\\,(\\text{cm})$예요.",
      },
    },
    {
      id: "area-72",
      title: "부채꼴의 넓이",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "반지름이 10 cm, 중심각이 72°인 부채꼴의 넓이는 $\\square\\pi\\,\\text{cm}^2$예요. □에 알맞은 수를 쓰세요.",
        answer: 20,
        unit: "π",
        hints: ["72°짜리 조각은 피자 한 판(360°)의 몇 분의 몇인가요? $360 \\div 72 = 5$이니 $\\frac{1}{5}$이에요.", "원의 넓이 $\\pi \\times 10^2 = 100\\pi$의 $\\frac{1}{5}$을 구해요."],
        explain: "$\\pi \\times 10^2 \\times \\frac{72}{360} = 100\\pi \\times \\frac{1}{5} = 20\\pi\\,(\\text{cm}^2)$예요.",
      },
    },
    {
      id: "make-arc-5pi",
      title: "호의 길이 5π 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "반지름이 6인 원에서 호의 길이가 **$5\\pi$**인 부채꼴을 만들어 보세요.",
        widget: "SectorArcExplorer",
        params: { r: 6, angle: 60, show: ["arc"], lock: ["r"] },
        goal: (s) => {
          const m = sector(s);
          return !!m && m.r === 6 && near(m.arcPi, 5);
        },
        hints: ["원의 둘레는 $12\\pi$예요. $5\\pi$는 그중 몇 분의 몇인가요?", "$\\frac{5}{12}$만큼이니 중심각은 $360° \\times \\frac{5}{12}$예요."],
        explain: "$2\\pi \\times 6 \\times \\frac{x}{360} = 5\\pi$에서 $\\frac{x}{360} = \\frac{5}{12}$, 곧 $x = 150$이에요. 중심각이 150°일 때 호의 길이가 $5\\pi$예요.",
      },
    },
    {
      id: "clock-hand",
      title: "분침이 지나간 길",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "길이가 9 cm인 분침이 20분 동안 움직였어요. 분침의 끝이 지나간 길이는 $\\square\\pi$ cm예요. □에 알맞은 수를 쓰세요.",
        figure: {
          anim: "M1FigClockHand",
          alt: "시계에 길이 9 cm인 분침이 있어요. 12를 가리키던 처음 자리는 점선, 20분 뒤의 자리는 실선이에요. 분침의 끝이 지나간 둥근 길에 물음표가 있어요.",
        },
        answer: 6,
        unit: "π",
        hints: ["분침은 60분에 한 바퀴(360°) 돌아요. 20분이면 몇 도일까요?", "20분은 한 바퀴의 $\\frac{1}{3}$이니 중심각 120°예요."],
        explain: "20분 동안 분침은 $360° \\times \\frac{20}{60} = 120°$ 돌아요. 반지름이 9 cm이니 $2\\pi \\times 9 \\times \\frac{120}{360} = 6\\pi\\,(\\text{cm})$예요.",
      },
    },
    {
      id: "arc-and-area",
      title: "두 조건을 한꺼번에",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "반지름과 중심각을 모두 바꿔서 **호의 길이가 $4\\pi$이고 넓이가 $12\\pi$**인 부채꼴을 만들어 보세요.",
        widget: "SectorArcExplorer",
        params: { r: 4, angle: 60, show: ["arc", "area"] },
        goal: (s) => {
          const m = sector(s);
          return !!m && near(m.arcPi, 4) && near(m.areaPi, 12);
        },
        hints: ["$S = \\frac{1}{2} r l$을 쓰면 반지름을 먼저 알 수 있어요.", "$12\\pi = \\frac{1}{2} \\times r \\times 4\\pi$이니 반지름은 6이에요. 이제 호의 길이를 $4\\pi$로 맞춰요."],
        explain:
          "$S = \\frac{1}{2} r l$에서 $12\\pi = \\frac{1}{2} \\times r \\times 4\\pi$, 곧 $r = 6$이에요. 반지름 6에서 $2\\pi \\times 6 \\times \\frac{x}{360} = 4\\pi$이니 $x = 120$이에요. 반지름 6, 중심각 120°예요.",
      },
    },
    {
      id: "perimeter-to-area",
      title: "둘레로 넓이 구하기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "반지름이 6 cm인 부채꼴의 둘레의 길이가 $(12 + 4\\pi)$ cm예요. 이 부채꼴의 넓이는 $\\square\\pi\\,\\text{cm}^2$예요. □에 알맞은 수를 쓰세요.",
        figure: {
          anim: "M1FigSectorPerimeter",
          alt: "부채꼴의 두 반지름과 호가 한 바퀴 굵은 선으로 둘러 있어요. 반지름에 6 cm가 적혀 있고, 아래에 둘레의 길이가 12 더하기 4파이 cm라고 적혀 있어요. 부채꼴 안에는 넓이와 물음표가 있어요.",
        },
        answer: 12,
        unit: "π",
        hints: ["부채꼴의 둘레는 반지름 두 개와 호 하나예요.", "호의 길이는 $4\\pi$ cm예요. 이제 $S = \\frac{1}{2} r l$을 써요."],
        explain: "둘레 = $6 + 6 + l = 12 + 4\\pi$이니 호의 길이 $l = 4\\pi$ cm예요. 넓이는 $\\frac{1}{2} \\times 6 \\times 4\\pi = 12\\pi\\,(\\text{cm}^2)$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "shop",
      actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "junho", mood: "happy" }],
      lines: [
        { who: "harin", text: "처음 조각 두\u00a0개를 붙인 거였어! 넓이는 네\u00a0배가 아니라 두\u00a0배네." },
        { who: "junho", text: "정사각형은 가로세로가 다 늘지만, 조각은 옆으로만 벌어진 거구나." },
      ],
    },
    {
      scene: "shop",
      actors: [{ who: "doyun", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "doyun", text: "한 조각의 테두리도 피자 둘레 $24\\pi$\u00a0cm의 8분의\u00a01이니까 $3\\pi$\u00a0cm야." },
        { who: "pago", text: "한 원에서는 호의 길이도 넓이도 중심각에 정비례해요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M1PizzaSliceCopies" },
    tex: "\\begin{gathered} l = 2\\pi r \\times \\frac{x}{360} \\\\ S = \\pi r^2 \\times \\frac{x}{360} = \\frac{1}{2} r l \\end{gathered}",
    line: "중심각이 $x^\\circ$인 부채꼴은 원의 $\\frac{x}{360}$이라 호의 길이와 넓이도 원의 $\\frac{x}{360}$이에요.",
  },
};

export default lesson;
