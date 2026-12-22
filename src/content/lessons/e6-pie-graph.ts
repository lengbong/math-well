/**
 * 원그래프와 그래프 고르기(초6 여러 가지 그래프).
 * 띠를 둥글게 이은 원그래프를 원 둘레 눈금으로 나누고, 같은 자료를 막대·띠·원으로 바꿔 보며
 * 목적에 맞는 그래프를 고르고 그래프가 말하는 것을 판단한다.
 * 위젯: BandPieGraph
 */
import type { Lesson } from "@/content/types";
import type { BandPieGraphState } from "@/widgets/BandPieGraph";

const bg = (s: unknown): BandPieGraphState | null =>
  s && typeof s === "object" && "counts" in s && "total" in s ? (s as BandPieGraphState) : null;

/** 반 친구 25명의 등교 방법(예시 자료) */
const SCHOOL_WAY = [
  { name: "걸어서", count: 12 },
  { name: "자전거", count: 5 },
  { name: "버스", count: 5 },
  { name: "자동차", count: 3 },
];

/** 반 친구 20명이 가장 좋아하는 운동(예시 자료) */
const SPORTS = [
  { name: "축구", count: 8 },
  { name: "피구", count: 6 },
  { name: "줄넘기", count: 4 },
  { name: "배드민턴", count: 2 },
];

const lesson: Lesson = {
  conceptId: "e6-pie-graph",

  hook: {
    title: "우리 반은 어떻게 학교에 올까?",
    comic: [
      {
        scene: "classroom",
        narration: "학급 신문 만들기",
        actors: [{ who: "junho", mood: "happy", pose: "point" }, { who: "doyun", mood: "happy" }],
        prop: { item: "paper", label: "등교 방법 25명" },
        lines: [
          { who: "junho", text: "걸어서 12명, 자전거 5명, 버스 5명, 자동차 3명이야." },
          { who: "doyun", text: "신문 칸이 작으니까 **동그란 그래프**로 넣자!" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "minseo", mood: "thinking", pose: "point" }, { who: "doyun", mood: "thinking", pose: "think" }],
        lines: [
          { who: "minseo", text: "다른 건 5명, 3명인데 12명이잖아. 원의 반은 넘겠어." },
          { who: "doyun", text: "제일 많아도 반은 안 될 수 있지 않아?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "minseo", mood: "neutral" }],
        lines: [{ who: "harin", text: "25명이 원 하나라면, 12명은 반보다 많을까, 적을까?" }],
      },
    ],
    md: "신문에 넣을 원그래프예요. 경계를 끌어 보며 걸어서 오는 친구가 원의 반을 넘는지 짐작해 보세요.",
    widget: { widget: "BandPieGraph", params: { items: SCHOOL_WAY, view: "pie", edit: "drag", title: "우리 반의 등교 방법" } },
  },

  steps: [
    {
      id: "band-to-circle",
      title: "띠를 둥글게 이으면",
      blocks: [
        {
          type: "widget",
          widget: "E6RatioGridBandPie",
          params: { items: SCHOOL_WAY, min: 1, max: 3, title: "우리 반의 등교 방법" },
          caption: "슬라이더를 끌어 띠를 둥글게 말아 보세요. 띠 위의 눈금 100칸은 어디로 가나요? 0%였던 띠의 왼쪽 끝은 원의 어디에 놓이나요?",
        },
        {
          type: "anim",
          anim: "E6PieWalkersHalf",
          caption: "25명이 둘레 100칸짜리 원을 똑같이 나누어 가져요. 걸어서 오는 12명은 원의 반을 넘을까요?",
        },
        {
          type: "check",
          key: "band-to-circle.see",
          question: {
            kind: "numeric",
            prompt: "옆 반도 25명이에요. 25명이 원을 똑같이 나눌 때, 걸어서 오는 **14명**은 원 전체의 몇 %를 차지할까요?",
            answer: 56,
            unit: "%",
            hints: ["25명이 100칸을 똑같이 나누면 한 명은 몇 칸일까요?", "한 명이 4칸이에요. 14명은 몇 칸일까요?"],
            explain: "한 명이 4칸이니 14명은 $14 \\times 4 = 56$칸, 곧 **56%**예요. 이번에는 반원(50칸)을 넘어요.",
          },
        },
        {
          type: "text",
          md: "띠그래프의 띠를 둥글게 말아 양 끝을 이어 붙인 뒤 가운데까지 채우면 원이 돼요. 칸은 하나도 늘거나 줄지 않아서 걸어서(분홍)는 띠에서도 원에서도 48칸이에요. 띠 위의 눈금자는 **원 둘레의 눈금**이 되고, 띠의 0% 끝은 원의 **맨 위(12시)**에 와요.",
        },
        {
          type: "check",
          key: "band-to-circle.2",
          question: {
            kind: "numeric",
            prompt: "25명 가운데 걸어서 오는 12명은 원그래프에서 몇 %를 차지할까요?",
            answer: 48,
            unit: "%",
            hints: ["띠그래프와 똑같이 백분율을 구해요.", "$\\frac{12}{25}$에 100을 곱해요."],
            explain: "$\\frac{12}{25} \\times 100 = 48$이니 48%예요. 원의 반(50%)보다 조금 적어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "원그래프",
          md: "전체에 대한 각 부분의 비율을 **원 모양**에 나타낸 그래프를 **원그래프**라고 해요. 원 전체가 100%이고, 원의 중심에서 그은 선으로 각 항목의 백분율만큼 나누어요.",
        },
      ],
    },
    {
      id: "circle-ticks",
      title: "원 둘레의 눈금으로 나누기",
      blocks: [
        {
          type: "widget",
          widget: "BandPieGraph",
          params: { items: SPORTS, view: "pie", edit: "drag", title: "우리 반이 가장 좋아하는 운동" },
          caption: "경계를 끌어 축구가 원의 딱 반을 차지하게 만들어 보세요. 몇 %인가요?",
        },
        {
          type: "text",
          md: "원 둘레의 작은 눈금은 **원 둘레를 100칸으로 나눈 것**이에요. 원그래프를 그릴 때 이 눈금을 써요. 한 칸이 1%예요. 보통 맨 위(12시 방향)에서 시작해 **시계 방향**으로 백분율이 큰 항목부터 나누어요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "원그래프에서 어떤 항목이 원 전체의 $\\frac{1}{4}$을 차지해요. 이 항목은 몇 %일까요?",
            answer: 25,
            unit: "%",
            hints: ["원 전체가 100%예요.", "100%의 $\\frac{1}{4}$을 구해요."],
            explain: "원 전체 100%의 $\\frac{1}{4}$은 $100 \\div 4 = 25$(%)예요. 원을 십자 모양으로 나눈 한 조각이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "반원은 50%, 원의 $\\frac{1}{4}$은 25%예요. 원그래프는 이렇게 **'반쯤', '4분의 1쯤'**이 눈에 바로 들어와요.",
        },
      ],
    },
    {
      id: "change-data",
      title: "자료를 늘리면 원은?",
      blocks: [
        {
          type: "widget",
          widget: "BandPieGraph",
          params: { items: SPORTS, view: "pie", edit: "table" },
          caption: "옆 반과 함께 조사해서 모든 운동의 학생 수가 2배가 되었다고 해 봐요. 표의 +로 축구 16명, 피구 12명, 줄넘기 8명, 배드민턴 4명으로 바꿔 보세요. 원그래프는 어떻게 되나요?",
        },
        {
          type: "text",
          md: "항목을 하나씩 늘리는 동안에는 원그래프가 조금씩 움직여요. 모든 항목을 **2배**로 다 바꾼 뒤의 모양을 처음 모양과 견주어 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "모든 항목의 학생 수를 똑같이 2배로 늘리면 원그래프는 어떻게 될까요?",
            choices: ["모든 부분이 2배로 넓어져요", "모양이 그대로예요", "가장 큰 부분만 넓어져요", "원이 2배로 커져요"],
            answer: 1,
            hints: ["전체 학생 수도 2배가 돼요.", "축구는 $\\frac{8}{20}$에서 $\\frac{16}{40}$이 되었어요. 두 비율을 견주어 보세요."],
            explain: "각 항목도 2배, 전체도 2배가 되니 비율은 그대로예요. $\\frac{8}{20} = \\frac{16}{40} = 40\\%$. 그래서 원그래프의 모양은 바뀌지 않아요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "원그래프는 **비율만** 보여 줘요. 20명을 조사한 원그래프와 40명을 조사한 원그래프가 똑같이 생길 수 있어요. 몇 명을 조사했는지는 그래프 옆에 적힌 정보로 확인해야 해요.",
        },
      ],
    },
    {
      id: "choose-graph",
      title: "목적에 맞는 그래프 고르기",
      blocks: [
        {
          type: "widget",
          widget: "BandPieGraph",
          params: { items: SPORTS, view: "bar", views: ["bar", "band", "pie"], title: "우리 반이 가장 좋아하는 운동" },
          caption: "막대그래프, 띠그래프, 원그래프를 번갈아 눌러 보세요. '축구가 피구보다 몇 명 많은지'는 어느 그래프에서, '축구가 전체의 얼마인지'는 어느 그래프에서 잘 보이나요?",
        },
        {
          type: "text",
          md: "같은 자료도 그래프에 따라 잘 보이는 것이 달라요. 그래서 알고 싶은 것에 맞는 그래프를 골라야 해요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "그래프마다 잘하는 일",
          md: `- **그림그래프**: 지역별 수량처럼 많고 적음을 그림으로 쉽게 보여 줘요.
- **막대그래프**: 항목별 **양(수량)**을 견주기 좋아요.
- **꺾은선그래프**: 시간에 따라 **변하는 모습**을 보기 좋아요.
- **띠그래프·원그래프**: **전체에 대한 각 부분의 비율**을 보기 좋아요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "한 달 동안 매일 낮 기온을 재어 **기온이 어떻게 변했는지** 나타내려고 해요. 가장 알맞은 그래프는 무엇일까요?",
            choices: ["원그래프", "띠그래프", "꺾은선그래프", "그림그래프"],
            answer: 2,
            hints: ["'변하는 모습'을 보여 주는 그래프는 무엇이었나요?"],
            explain: "날짜에 따라 기온이 오르내리는 모습은 점을 이은 선이 기울어진 정도로 잘 보여요. 그래서 꺾은선그래프가 알맞아요. 원그래프와 띠그래프는 전체에 대한 비율을 볼 때 써요.",
          },
        },
      ],
    },
    {
      id: "judge-graph",
      title: "그래프가 말하는 것, 말하지 않는 것",
      blocks: [
        {
          type: "widget",
          widget: "BandPieGraph",
          params: {
            items: [
              { name: "게임", count: 3 },
              { name: "독서", count: 4 },
              { name: "운동", count: 3 },
            ],
            view: "pie",
            views: ["pie", "band"],
            edit: "table",
            title: "쉬는 시간에 주로 하는 일",
          },
          caption: "게임을 3명으로 둔 채 다른 항목의 수를 바꿔 전체 학생 수를 바꿔 보세요. 게임의 백분율은 어떻게 되나요?",
        },
        {
          type: "text",
          md: "원그래프의 백분율만 보고 내린 결론이 언제나 옳을까요? 원그래프를 볼 때는 '전체가 몇 명인지'를 꼭 확인해요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "학급 신문에 이런 글이 실렸어요. \"원그래프를 보면 우리 반은 게임을 좋아하는 학생이 30%, 옆 반은 25%예요. 그러니까 게임을 좋아하는 학생은 우리 반이 더 많아요.\" 이 결론은 어떤가요?",
            choices: ["맞아요. 30%가 25%보다 크니까요.", "틀려요. 옆 반이 꼭 더 많아요.", "두 반의 전체 학생 수를 모르면 알 수 없어요.", "백분율 차이가 5%이니 5명 더 많아요."],
            answer: 2,
            hints: ["우리 반이 20명, 옆 반이 28명이라면 각각 몇 명일까요?", "원그래프는 비율만 보여 준다는 것을 떠올려 봐요."],
            explain: "우리 반이 20명이면 30%는 6명, 옆 반이 28명이면 25%는 7명이라 옆 반이 더 많아요. 두 반이 똑같이 20명이면 우리 반(6명)이 더 많고요. 전체 학생 수를 모르면 사람 수는 견줄 수 없어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "그래프를 읽을 때는 **무엇을, 몇 명(몇 개)을 조사했는지**부터 확인해요. 원그래프는 '전체의 얼마'를 말해 줄 뿐, '몇 명'은 말해 주지 않아요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-circle",
      question: "띠그래프가 있는데 원그래프는 왜 또 있어요?",
      answer: [
        {
          type: "text",
          md: "둘 다 전체에 대한 비율을 나타내지만 잘 보이는 것이 조금 달라요. 원그래프는 전체를 **한 덩어리**로 보여 줘서 반(50%), 4분의 1(25%) 같은 크기가 한눈에 들어와요. 띠그래프는 **여러 개를 나란히** 놓고 견주기 좋아요.",
        },
      ],
      children: [
        {
          id: "why-when-band",
          question: "그럼 언제 띠그래프를 쓰고 언제 원그래프를 써요?",
          answer: [
            {
              type: "text",
              md: "여러 반이나 여러 해의 비율을 **견줄 때**는 띠를 같은 길이로 나란히 놓는 띠그래프가 편해요. 하나의 전체가 **어떻게 나뉘어 있는지** 보여 줄 때는 원그래프가 잘 어울려요. 정답이 하나로 정해진 것은 아니어서, 보는 사람에게 무엇을 보여 주고 싶은지로 골라요.",
            },
          ],
          leadsTo: "e6-band-graph",
        },
      ],
    },
    {
      id: "why-start-top",
      question: "원그래프는 왜 12시 방향에서 시작해요?",
      answer: [
        {
          type: "text",
          md: "모두가 같은 방식으로 읽을 수 있도록 정한 **약속**이에요. 맨 위에서 시작해 시계 방향으로 돌면, 시계를 읽듯 자연스럽게 따라갈 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-big-first",
          question: "꼭 큰 항목부터 그려야 해요?",
          answer: [
            {
              type: "text",
              md: "보통은 백분율이 큰 항목부터 그리고, **기타**는 크기와 상관없이 맨 마지막에 그려요. 하지만 1학년, 2학년, …처럼 항목에 원래 순서가 있으면 그 순서대로 그려도 좋아요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-angle",
      question: "원 둘레 눈금이 없으면 원그래프를 어떻게 그려요?",
      answer: [
        {
          type: "text",
          md: "각도기를 쓰면 돼요. 원의 중심을 한 바퀴 도는 각은 $360^\\circ$예요. 100%가 $360^\\circ$이니 **1%는 $3.6^\\circ$**예요. 25%라면 $25 \\times 3.6 = 90^\\circ$, 곧 직각만큼 나누면 돼요.",
        },
      ],
      children: [
        {
          id: "why-3-6",
          question: "1%가 왜 $3.6^\\circ$예요?",
          answer: [
            {
              type: "text",
              md: "한 바퀴 $360^\\circ$를 100칸으로 똑같이 나누면 한 칸은 $360 \\div 100 = 3.6$(°)이에요. 원 둘레 눈금 100칸 하나하나가 중심에서 보면 $3.6^\\circ$씩이에요.",
            },
          ],
          children: [
            {
              id: "why-half-180",
              question: "그럼 50%는 $180^\\circ$예요?",
              answer: [
                {
                  type: "text",
                  md: "맞아요. $50 \\times 3.6 = 180$(°)으로 일직선이 되는 각이에요. 그래서 50%인 부분은 정확히 반원이에요. 백분율을 각도로 바꾸는 것도 '기준량을 100으로 보는' 백분율의 생각을 그대로 쓴 거예요.",
                },
              ],
              leadsTo: "e6-percent",
            },
          ],
        },
      ],
    },
    {
      id: "why-no-total",
      question: "원그래프만 보고 몇 명인지 알 수 있어요?",
      answer: [
        {
          type: "text",
          md: "알 수 없어요. 원그래프는 전체를 100%로 놓고 나눈 것이라, 20명을 조사했든 200명을 조사했든 비율이 같으면 똑같이 생겨요.",
        },
      ],
      children: [
        {
          id: "why-what-written",
          question: "그럼 그래프에 무엇이 함께 적혀 있어야 해요?",
          answer: [
            {
              type: "text",
              md: "**조사한 전체 수**가 적혀 있어야 해요. 전체가 25명이고 걸어서 오는 학생이 48%라면 $25 \\times \\frac{48}{100} = 12$(명)으로 사람 수를 구할 수 있어요. 비율에 기준량을 곱하면 비교하는 양이에요.",
            },
          ],
          leadsTo: "e6-ratio",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "quarter",
      title: "원의 4분의 1",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "용돈의 쓰임을 나타낸 원그래프에서 간식이 원의 $\\frac{1}{4}$을 차지해요. 간식은 몇 %일까요?",
        answer: 25,
        unit: "%",
        hints: ["원 전체는 100%예요."],
        explain: "$100 \\times \\frac{1}{4} = 25$이니 25%예요.",
      },
    },
    {
      id: "widest",
      title: "가장 넓은 부분",
      level: 1,
      question: {
        kind: "choice",
        prompt: "원그래프에서 **가장 넓은 부분**이 뜻하는 것은 무엇일까요?",
        choices: ["조사한 사람 수가 가장 많은 그래프예요", "전체에서 차지하는 비율이 가장 큰 항목이에요", "시간이 가장 오래 걸린 항목이에요", "가장 나중에 조사한 항목이에요"],
        answer: 1,
        hints: ["원그래프는 무엇을 원 모양에 나타낸 그래프였나요?"],
        explain: "원그래프는 전체에 대한 각 부분의 비율을 나타내요. 가장 넓은 부분은 전체에서 차지하는 비율이 가장 큰 항목이에요.",
      },
    },
    {
      id: "pie-target",
      title: "원을 목표대로 나누기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "반 20명의 등교 방법 원그래프예요. 경계를 끌어 **걸어서 50%, 자전거 20%, 버스 15%, 자동차 15%**가 되게 만들어 보세요.",
        widget: "BandPieGraph",
        params: {
          items: [
            { name: "걸어서", count: 8 },
            { name: "자전거", count: 4 },
            { name: "버스", count: 5 },
            { name: "자동차", count: 3 },
          ],
          view: "pie",
          edit: "drag",
        },
        goal: (s) => {
          const st = bg(s);
          if (!st) return false;
          const c = st.counts;
          return st.total === 20 && c["걸어서"] === 10 && c["자전거"] === 4 && c["버스"] === 3 && c["자동차"] === 3;
        },
        hints: ["20명에서 한 명은 5%예요. 각 항목이 몇 명이어야 하는지 먼저 구해요.", "걸어서는 10명, 버스는 3명이 되어야 해요. 버스에서 줄어든 2명은 어디로 가야 할까요?"],
        explain: "20명의 50%는 10명, 20%는 4명, 15%는 3명이에요. 걸어서·자전거 경계를 시계 방향으로 2칸 옮겨 걸어서 10명·자전거 2명을 만들고, 자전거·버스 경계를 시계 방향으로 2칸 옮겨 자전거 4명·버스 3명을 만들면 돼요.",
      },
    },
    {
      id: "savings",
      title: "저축한 돈",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "한 달 용돈 30000원의 쓰임을 원그래프로 나타냈더니 저축이 35%였어요. 저축한 돈은 얼마일까요?",
        answer: 10500,
        unit: "원",
        hints: ["기준량은 용돈 전체 30000원이에요.", "$30000 \\times \\frac{35}{100}$를 계산해요."],
        explain: "$30000 \\times \\frac{35}{100} = 300 \\times 35 = 10500$(원)이에요.",
      },
    },
    {
      id: "same-shape-40",
      title: "40명인데 같은 원그래프",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "축구 8명, 피구 6명, 줄넘기 4명, 배드민턴 2명인 원그래프가 있어요. 표의 −/+로 자료를 바꿔 **전체가 40명이면서 원그래프의 모양은 처음과 똑같게** 만들어 보세요.",
        widget: "BandPieGraph",
        params: { items: SPORTS, view: "pie", edit: "table" },
        goal: (s) => {
          const st = bg(s);
          if (!st) return false;
          const c = st.counts;
          return st.total === 40 && c["축구"] === 16 && c["피구"] === 12 && c["줄넘기"] === 8 && c["배드민턴"] === 4;
        },
        hints: ["모양이 같으려면 각 항목의 백분율이 그대로여야 해요.", "전체가 20명에서 40명으로 2배가 되었어요. 각 항목은 어떻게 바꿔야 할까요?"],
        explain: "전체가 2배가 되었으니 각 항목도 2배로 해야 비율이 그대로예요. 축구 16명, 피구 12명, 줄넘기 8명, 배드민턴 4명이면 40%, 30%, 20%, 10%로 처음과 같아요.",
      },
    },
    {
      id: "wrong-choice",
      title: "그래프를 잘못 고른 것",
      level: 3,
      question: {
        kind: "choice",
        prompt: "나타내려는 내용과 그래프를 짝지었어요. 알맞지 **않은** 것은 무엇일까요?",
        choices: [
          "1년 동안 달마다 잰 내 키의 변화 — 꺾은선그래프",
          "반별 안경 쓴 학생 수 견주기 — 막대그래프",
          "우리 반 학생들이 좋아하는 과목의 비율 — 원그래프",
          "하루 동안 시각마다 잰 교실 온도의 변화 — 원그래프",
        ],
        answer: 3,
        hints: ["원그래프는 무엇을 나타내기 좋은 그래프였나요?", "시각마다 잰 온도를 모두 더하면 '전체'라는 뜻이 있을까요?"],
        explain: "시각에 따른 온도의 변화는 꺾은선그래프로 나타내야 해요. 온도를 모두 더한 값은 '전체'라는 뜻이 없어서, 그 비율을 원으로 나누는 것은 의미가 없어요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "doyun", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "걸어서 48칸 < 반원 50칸" },
      lines: [
        { who: "minseo", text: "48칸이라 반원 50칸에 2칸 모자라! 제일 많다고 반은 아니네." },
        { who: "doyun", text: "그래도 반 가까이는 걸어서 오는구나." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "happy", pose: "cheer" }, { who: "junho", mood: "happy" }],
      lines: [{ who: "harin", text: "원 전체가 100%라서 '반쯤'이 한눈에 보이네!" }],
    },
  ],

  summary: {
    picture: { anim: "E6PieWalkersHalf" },
    line: "원그래프는 원 전체를 100%로 보고 백분율만큼 나눈 그래프예요. 반원은 50%, 4분의 1은 25%예요.",
  },
};

export default lesson;
