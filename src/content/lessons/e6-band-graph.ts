/**
 * 띠그래프(초6 여러 가지 그래프). 자료 수 → 백분율 → 띠 나누기.
 * 경계를 끌어 한 명씩 옮기고(합계 그대로), 표로 자료 수를 바꾸며(합계가 바뀜) 백분율이 어떻게 변하는지 본다.
 * 위젯: BandPieGraph
 */
import type { Lesson } from "@/content/types";
import type { BandPieGraphState } from "@/widgets/BandPieGraph";

const bg = (s: unknown): BandPieGraphState | null =>
  s && typeof s === "object" && "counts" in s && "total" in s ? (s as BandPieGraphState) : null;

/** 반 친구 20명에게 물은 '가장 좋아하는 급식 메뉴'(예시 자료) */
const LUNCH = [
  { name: "떡볶이", count: 8 },
  { name: "짜장면", count: 5 },
  { name: "돈가스", count: 4 },
  { name: "카레", count: 3 },
];

const lesson: Lesson = {
  conceptId: "e6-band-graph",

  hook: {
    title: "우리 반이 좋아하는 급식 메뉴",
    comic: [
      {
        scene: "classroom",
        narration: "급식 메뉴 신청을 앞두고",
        actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "teacher", name: "영양 선생님", mood: "neutral" }],
        prop: { item: "barChart", label: "우리 반 20명" },
        lines: [
          { who: "minseo", text: "떡볶이 8명, 짜장면 5명, 돈가스 4명, 카레 3명이에요." },
          { who: "teacher", text: "떡볶이를 고른 학생은 반 **전체의 몇 %**일까?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "happy", pose: "cheer" }, { who: "junho", mood: "thinking", pose: "think" }],
        lines: [
          { who: "doyun", text: "8명이니까 8%요!" },
          { who: "junho", text: "8%면 100명 중에 8명이잖아. 우리\u00a0반은 20명인데?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "teacher", name: "영양 선생님", mood: "thinking" }, { who: "harin", mood: "thinking" }],
        lines: [{ who: "teacher", text: "반 전체를 긴 띠 하나로 보면, 떡볶이는 띠의 얼마를 차지할까?" }],
      },
    ],
    md: "조사 결과를 **긴 띠 하나**에 나누어 나타냈어요. 경계를 끌어 보며 띠에서 떡볶이 부분이 얼마쯤인지 살펴보세요.",
    widget: { widget: "BandPieGraph", params: { items: LUNCH, title: "가장 좋아하는 급식 메뉴", edit: "drag" } },
  },

  steps: [
    {
      id: "to-percent",
      title: "자료를 백분율로",
      blocks: [
        {
          type: "widget",
          widget: "E6RatioGridBandPie",
          params: { items: LUNCH, min: 0, max: 1, title: "가장 좋아하는 급식 메뉴" },
          caption: "백분율 레슨의 100칸 모눈이에요. 슬라이더를 끌어 모눈을 한 줄로 쭉 펴 보세요. 떡볶이(분홍)는 몇 칸인가요?",
        },
        {
          type: "anim",
          anim: "E6BandLunchLine",
          caption: "반 20명이 100칸짜리 띠 하나를 똑같이 나누어 가져요. 한 명은 몇 칸일까요?",
        },
        {
          type: "check",
          key: "to-percent.see",
          question: {
            kind: "numeric",
            prompt: "다른 반은 **25명**이에요. 25명이 똑같은 100칸 띠를 똑같이 나누어 가지면, 비빔밥을 고른 8명은 띠의 몇 %를 차지할까요?",
            answer: 32,
            unit: "%",
            hints: ["25명이 100칸을 똑같이 나누면 한 명은 몇 칸일까요?", "한 명이 4칸이에요. 8명은 몇 칸일까요?"],
            explain: "한 명이 $100 \\div 25 = 4$칸이니 8명은 $8 \\times 4 = 32$칸, 곧 **32%**예요. 같은 8명이어도 전체가 20명일 때(40%)와 달라요.",
          },
        },
        {
          type: "text",
          md: "반 20명을 100칸에 놓으면 한 명이 5칸이에요. 떡볶이 8명은 분홍 40칸, 짜장면 5명은 파랑 25칸이에요. 모눈을 한 줄로 펴도 **칸 수는 그대로**라서, 긴 띠에서도 떡볶이는 40칸, 곧 40%를 차지해요. 칸 수는 백분율을 구하는 식으로도 구할 수 있어요.",
        },
        { type: "math", tex: "\\text{떡볶이: } \\frac{8}{20} \\times 100 = 40\\,(\\%)" },
        {
          type: "check",
          key: "to-percent.3",
          question: {
            kind: "numeric",
            prompt: "짜장면을 좋아하는 학생 5명은 반 전체 20명의 몇 %일까요?",
            answer: 25,
            unit: "%",
            hints: ["기준량은 전체 20명, 비교하는 양은 5명이에요.", "$\\frac{5}{20}$에 100을 곱해요."],
            explain: "$\\frac{5}{20} \\times 100 = 25$이니 25%예요. 띠에서도 파란 짜장면 부분이 눈금 40에서 65까지, 곧 25칸을 차지해요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "띠그래프",
          md: "전체에 대한 각 부분의 비율을 **띠 모양**에 나타낸 그래프를 **띠그래프**라고 해요. 100칸 모눈을 한 줄로 편 것과 같아서 띠 전체가 100%이고, 각 부분의 길이가 그 항목의 백분율만큼이에요.",
        },
      ],
    },
    {
      id: "drag-boundary",
      title: "경계를 끌어 한 명씩 옮기기",
      blocks: [
        {
          type: "widget",
          widget: "BandPieGraph",
          params: { items: LUNCH, edit: "drag" },
          caption: "띠에서 떡볶이와 짜장면 사이의 경계를 끌어 한 칸 옮겨 보세요. 두 항목의 백분율은 어떻게 바뀌나요?",
        },
        {
          type: "text",
          md: "경계를 끌면 한 항목의 학생이 옆 항목으로 한 명씩 옮겨 가요. 전체는 20명 그대로예요. 경계를 한 칸 옮길 때마다 백분율이 얼마씩 바뀌는지 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "전체가 20명일 때, 한 명은 전체의 몇 %일까요?",
            answer: 5,
            unit: "%",
            hints: ["한 명의 비율은 $\\frac{1}{20}$이에요.", "$\\frac{1}{20}$에 100을 곱해요."],
            explain: "$\\frac{1}{20} \\times 100 = 5$이니 한 명은 5%예요. 그래서 경계는 5%씩 움직이고, 한쪽이 5% 늘면 옆쪽은 5% 줄어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "어느 항목이 늘면 다른 항목이 그만큼 줄어서 **백분율의 합계는 늘 100%**예요. 띠그래프는 전체를 나누어 가지는 모습을 보여 줘요.",
        },
      ],
    },
    {
      id: "total-changes",
      title: "전체가 바뀌면",
      blocks: [
        {
          type: "widget",
          widget: "BandPieGraph",
          params: { items: LUNCH, edit: "table" },
          caption: "전학 온 친구 5명이 모두 떡볶이를 좋아한대요. 표의 + 버튼으로 떡볶이를 13명으로 늘려 보세요. 짜장면은 여전히 5명이에요. 백분율도 그대로인가요?",
        },
        {
          type: "text",
          md: "떡볶이만 5명 늘었고 다른 메뉴의 사람 수는 그대로예요. 그런데 띠에서 다른 메뉴가 차지하는 길이는 어떻게 되었나요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "떡볶이 13명, 짜장면 5명, 돈가스 4명, 카레 3명이 되었어요. 떡볶이를 좋아하는 학생은 전체의 몇 %일까요?",
            answer: 52,
            unit: "%",
            hints: ["먼저 전체 학생 수를 다시 구해요.", "전체는 25명이에요. $\\frac{13}{25}$에 100을 곱해요."],
            explain: "전체는 $13 + 5 + 4 + 3 = 25$(명)이에요. $\\frac{13}{25} \\times 100 = 52$이니 52%예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "짜장면은 5명 그대로인데 백분율은 25%에서 20%로 줄었어요. 전체(기준량)가 커졌기 때문이에요. 백분율은 **전체가 바뀌면 모든 항목이 함께 바뀌어요.**",
        },
      ],
    },
    {
      id: "compare-bands",
      title: "두 반을 띠그래프로 견주기",
      blocks: [
        {
          type: "widget",
          widget: "BandPieGraph",
          params: {
            items: LUNCH,
            label: "우리 반(20명)",
            compare: {
              label: "옆 반(25명)",
              items: [
                { name: "떡볶이", count: 10 },
                { name: "짜장면", count: 5 },
                { name: "돈가스", count: 7 },
                { name: "카레", count: 3 },
              ],
            },
            edit: "none",
          },
          caption: "옆 반 25명에게도 같은 질문을 했어요. 두 띠에서 떡볶이 부분의 길이를 견주어 보세요.",
        },
        {
          type: "text",
          md: "학생 수가 다른 두 반인데도 두 띠의 전체 길이는 똑같아요. 띠 전체가 언제나 100%이기 때문이에요. 이렇게 나란히 놓으면 무엇이 보일까요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "우리 반은 떡볶이를 좋아하는 학생이 8명, 옆 반은 10명이에요. 반 전체에 대한 떡볶이를 좋아하는 학생의 **비율**은 어느 반이 더 높을까요?",
            choices: ["우리 반", "옆 반", "두 반이 같아요", "학생 수가 달라서 견줄 수 없어요"],
            answer: 2,
            hints: ["두 반의 떡볶이 백분율을 각각 구해 보세요.", "우리 반은 $\\frac{8}{20}$, 옆 반은 $\\frac{10}{25}$이에요."],
            explain: "우리 반은 $\\frac{8}{20} \\times 100 = 40$(%), 옆 반은 $\\frac{10}{25} \\times 100 = 40$(%)으로 같아요. 사람 수는 옆 반이 많지만 반 전체에서 차지하는 비율은 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "띠그래프는 **전체의 크기가 달라도** 각 부분의 비율을 바로 견줄 수 있어요. 두 띠의 길이를 똑같이 그리기 때문이에요.",
        },
      ],
    },
    {
      id: "how-to-draw",
      title: "띠그래프 그리는 순서",
      blocks: [
        {
          type: "widget",
          widget: "BandPieGraph",
          params: {
            title: "방과 후에 하고 싶은 활동",
            items: [
              { name: "축구", count: 7 },
              { name: "그리기", count: 6 },
              { name: "독서", count: 3 },
              { name: "기타", count: 4 },
            ],
          },
          caption: "수가 적은 여러 항목은 '기타'로 묶어요. 기타는 보통 맨 끝에 놓아요.",
        },
        {
          type: "text",
          md: `띠그래프는 이런 순서로 그려요.

- ① 자료를 보고 각 항목의 **백분율**을 구해요.
- ② 백분율의 **합계가 100%**인지 확인해요.
- ③ 각 항목의 백분율만큼 선을 그어 **띠를 나누어요.**
- ④ 나눈 부분에 항목의 **내용과 백분율**을 써요.
- ⑤ 띠그래프의 **제목**을 써요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "한 달 용돈 20000원 가운데 간식에 8000원, 저축에 6000원, 학용품에 4000원, 그 밖에 2000원을 썼어요. 띠그래프에서 **저축**은 몇 %로 나타낼까요?",
            answer: 30,
            unit: "%",
            hints: ["기준량은 용돈 전체 20000원이에요.", "$\\frac{6000}{20000}$을 간단히 한 뒤 100을 곱해요."],
            explain: "$\\frac{6000}{20000} = \\frac{3}{10}$이고 100을 곱하면 30%예요. 간식 40%, 저축 30%, 학용품 20%, 그 밖 10%로 합계가 100%인지도 확인해요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "백분율이 자연수로 딱 떨어지지 않으면 어림해서 쓰는데, 그러다 합계가 99%나 101%가 될 수 있어요. 그럴 때는 합계가 **100%가 되도록** 한 항목을 조금 고쳐 맞춰요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-hundred",
      question: "띠그래프의 백분율을 다 더하면 왜 꼭 100%예요?",
      answer: [
        {
          type: "text",
          md: "모든 항목의 기준량이 **같은 전체**이기 때문이에요. 항목들의 사람 수를 다 더하면 전체 사람 수가 되고, 전체에 대한 전체의 비율은 1, 곧 100%예요.",
        },
      ],
      children: [
        {
          id: "why-percent-base",
          question: "백분율을 구할 때 왜 100을 곱해요?",
          answer: [
            {
              type: "text",
              md: "비율 $\\frac{8}{20} = 0.4$는 '기준량을 1로 볼 때 0.4'라는 뜻이에요. 기준량을 **100으로 볼 때**의 값으로 바꾸려고 100을 곱해요. 그래서 0.4는 40%예요.",
            },
          ],
          leadsTo: "e6-percent",
        },
      ],
    },
    {
      id: "why-not-bar",
      question: "막대그래프가 있는데 왜 띠그래프를 따로 써요?",
      answer: [
        {
          type: "text",
          md: "막대그래프는 **양(몇 명인지)**을 견주기 좋고, 띠그래프는 **전체에 대한 비율**을 보기 좋아요. '떡볶이가 짜장면보다 3명 많다'는 막대그래프가, '떡볶이가 전체의 $\\frac{2}{5}$쯤이다'는 띠그래프가 잘 보여 줘요.",
        },
      ],
      children: [
        {
          id: "why-count-from-band",
          question: "띠그래프만 보고 사람 수를 알 수 있어요?",
          answer: [
            {
              type: "text",
              md: "띠그래프에는 비율만 있어서 **전체가 몇 명인지 알아야** 사람 수를 구할 수 있어요. 전체 20명에서 25%라면 $20 \\times \\frac{25}{100} = 5$(명)이에요. 비율에 기준량을 곱하면 비교하는 양이 나와요.",
            },
          ],
          leadsTo: "e6-ratio",
        },
      ],
    },
    {
      id: "why-same-percent",
      question: "백분율이 높으면 사람 수도 더 많은 거 아니에요?",
      answer: [
        {
          type: "text",
          md: "전체가 같을 때만 그래요. 우리 반(20명)은 짜장면이 5명으로 25%, 옆 반(25명)은 짜장면이 5명으로 20%예요. 사람 수는 같은데 백분율은 우리 반이 더 높아요.",
        },
      ],
      children: [
        {
          id: "why-different-count-same-percent",
          question: "반대로 사람 수가 달라도 백분율이 같을 수 있어요?",
          answer: [
            {
              type: "text",
              md: "있어요. 떡볶이는 우리 반 8명, 옆 반 10명으로 사람 수가 다르지만 둘 다 40%예요. 백분율은 '몇 명'이 아니라 '**전체의 얼마**'를 말해 주니까요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-band-length",
      question: "띠의 전체 길이는 아무렇게나 정해도 돼요?",
      answer: [
        {
          type: "text",
          md: "네. 띠 전체가 100%라는 것만 지키면 길이는 자유예요. 다만 나누기 쉽게 정하면 편해요. 띠를 10 cm로 그리면 1%가 1 mm, 20 cm로 그리면 1%가 2 mm예요.",
        },
      ],
      children: [
        {
          id: "why-compare-same-length",
          question: "두 띠그래프를 견줄 때도 길이가 달라도 돼요?",
          answer: [
            {
              type: "text",
              md: "견줄 때는 **같은 길이**로 그려야 해요. 길이가 다르면 같은 40%도 한쪽이 더 길어 보여서 눈이 속아요. 그래서 두 반을 견줄 때 띠 두 개를 똑같은 길이로 나란히 그렸어요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "fifty-percent",
      title: "50명 가운데 12명",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "전교 어린이회 50명 가운데 12명이 체육 대회 종목으로 피구를 골랐어요. 피구를 고른 어린이는 전체의 몇 %일까요?",
        answer: 24,
        unit: "%",
        hints: ["$\\frac{12}{50}$에 100을 곱해요."],
        explain: "$\\frac{12}{50} \\times 100 = 24$이니 24%예요.",
      },
    },
    {
      id: "read-band",
      title: "띠그래프 읽기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "'우리 반이 좋아하는 계절'을 나타낸 띠그래프에서 봄 30%, 여름 25%, 가을 35%, 겨울 10%였어요. 가장 많은 학생이 좋아하는 계절은 무엇일까요?",
        choices: ["봄", "여름", "가을", "겨울"],
        answer: 2,
        hints: ["띠에서 가장 긴 부분, 곧 백분율이 가장 큰 항목을 찾아요."],
        explain: "백분율이 가장 큰 항목은 가을(35%)이에요. 같은 반의 자료이니 전체가 같아서, 백분율이 클수록 학생 수도 많아요.",
      },
    },
    {
      id: "drag-to-target",
      title: "띠를 목표대로 나누기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "반 20명의 띠그래프예요. 경계를 끌어 **떡볶이 35%, 짜장면 25%, 돈가스 25%, 카레 15%**가 되게 만들어 보세요.",
        widget: "BandPieGraph",
        params: { items: LUNCH, edit: "drag" },
        goal: (s) => {
          const st = bg(s);
          if (!st) return false;
          const c = st.counts;
          return st.total === 20 && c["떡볶이"] === 7 && c["짜장면"] === 5 && c["돈가스"] === 5 && c["카레"] === 3;
        },
        hints: ["20명에서 한 명은 5%예요. 35%는 몇 명일까요?", "떡볶이는 7명, 돈가스는 5명이 되어야 해요. 어느 경계를 어느 쪽으로 옮기면 될까요?"],
        explain: "20명의 35%는 7명, 25%는 5명, 15%는 3명이에요. 떡볶이·짜장면 경계를 왼쪽으로 한 칸 옮겨 떡볶이 7명·짜장면 6명을 만들고, 짜장면·돈가스 경계를 왼쪽으로 한 칸 옮겨 짜장면 5명·돈가스 5명을 만들면 돼요.",
      },
    },
    {
      id: "band-cm",
      title: "몇 cm로 그릴까?",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "전체 길이가 20 cm인 띠그래프를 그리려고 해요. 25%를 차지하는 항목은 몇 cm로 그려야 할까요?",
        answer: 5,
        unit: "cm",
        hints: ["띠 전체 20 cm가 100%예요.", "25%는 전체의 $\\frac{25}{100} = \\frac{1}{4}$이에요."],
        explain: "25%는 전체의 $\\frac{1}{4}$이니 $20 \\times \\frac{1}{4} = 5$(cm)예요. 1%가 0.2 cm라고 보고 $25 \\times 0.2 = 5$(cm)로 구해도 돼요.",
      },
    },
    {
      id: "two-classes-soccer",
      title: "백분율과 사람 수",
      level: 3,
      question: {
        kind: "choice",
        prompt: "1반(20명)과 2반(25명)의 띠그래프에서 축구를 좋아하는 학생은 1반이 30%, 2반이 28%예요. 축구를 좋아하는 학생 수를 바르게 견준 것은 무엇일까요?",
        choices: ["1반이 1명 더 많아요", "2반이 1명 더 많아요", "두 반이 같아요", "1반이 2명 더 많아요"],
        answer: 1,
        hints: ["백분율에 각 반의 전체 학생 수를 곱해 사람 수를 구해 보세요.", "1반은 $20 \\times \\frac{30}{100}$, 2반은 $25 \\times \\frac{28}{100}$이에요."],
        explain: "1반은 $20 \\times \\frac{30}{100} = 6$(명), 2반은 $25 \\times \\frac{28}{100} = 7$(명)이에요. 백분율은 1반이 높지만 사람 수는 2반이 1명 더 많아요. 전체가 다르면 백분율만으로 사람 수를 견줄 수 없어요.",
      },
    },
    {
      id: "make-forty",
      title: "25명에서 40% 만들기",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "표의 −/+로 자료 수를 바꿔서, 전체가 **25명**이면서 떡볶이가 정확히 **40%**인 자료를 만들어 보세요.",
        widget: "BandPieGraph",
        params: { items: LUNCH, edit: "table" },
        goal: (s) => {
          const st = bg(s);
          return !!st && st.total === 25 && st.counts["떡볶이"] === 10;
        },
        hints: ["25명의 40%는 몇 명일까요?", "떡볶이를 10명으로 만들고, 나머지 항목을 바꿔 전체를 25명으로 맞춰요."],
        explain: "25명의 40%는 $25 \\times \\frac{40}{100} = 10$(명)이에요. 떡볶이를 10명으로 하고 나머지 세 메뉴의 합이 15명이 되게 하면 돼요. 예: 짜장면 7명, 돈가스 5명, 카레 3명.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "junho", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "떡볶이 40칸 = 40%" },
      lines: [
        { who: "doyun", text: "한\u00a0명이 5칸이니까 8명은 40칸, 8%가 아니라 40%네!" },
        { who: "junho", text: "띠의 반에는 조금 못 미치는구나." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "teacher", name: "영양 선생님", mood: "happy" }, { who: "minseo", mood: "happy" }],
      lines: [
        { who: "teacher", text: "전체의 40%라니, 떡볶이를 넉넉히 신청해야겠구나." },
        { who: "minseo", text: "이렇게 띠로 나눈 게 띠그래프예요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "E6BandLunchLine" },
    tex: "\\frac{8}{20} \\times 100 = 40\\,(\\%)",
    line: "띠그래프는 띠 전체를 100%로 보고, 각 항목을 백분율만큼 나눈 그래프예요.",
  },
};

export default lesson;
