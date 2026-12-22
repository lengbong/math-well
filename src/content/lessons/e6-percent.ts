/**
 * 백분율 — 초6 비와 비율.
 * e6-ratio의 마지막 단계(백분율 처음 만나기)에 이어서, 기준량을 100칸 모눈으로 옮기는 생각으로
 * 비율 ↔ 백분율 바꾸기, 백분율로 양 구하기, 할인율 구하기를 다룬다.
 */
import type { Lesson } from "@/content/types";
import type { PercentGridState } from "@/widgets/PercentGrid";

const grid = (s: unknown): PercentGridState | null =>
  s && typeof s === "object" && "percent" in s && "base" in s ? (s as PercentGridState) : null;

const lesson: Lesson = {
  conceptId: "e6-percent",

  hook: {
    title: "어느 반이 더 찬성했을까?",
    comic: [
      {
        scene: "classroom",
        narration: "축제 투표 결과",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }, { who: "doyun", mood: "neutral" }],
        prop: { item: "paper", label: "찬성 투표" },
        lines: [{ who: "minseo", text: "체육복 사진 찬성이 1반은\u00a020명\u00a0중\u00a013명, 2반은\u00a025명\u00a0중\u00a016명이야." }],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "doyun", mood: "thinking", pose: "think" }],
        lines: [
          { who: "junho", text: "16명이 13명보다 많잖아. 2반이 더 찬성했네!" },
          { who: "doyun", text: "잠깐, 2반은 사람도 더 많아." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "minseo", mood: "thinking" }],
        lines: [{ who: "harin", text: "학생 수가 다른 두 반은 어떻게 견줘야 공평해?" }],
      },
    ],
    md: "아래 모눈은 반 전체를 언제나 **100칸**으로 놓아요. 1반을 칠해 본 다음, 기준량을 25명으로 바꿔 2반도 칠해 보세요.",
    widget: { widget: "PercentGrid", params: { base: 20, part: 13, baseMin: 10, baseMax: 30 } },
  },

  steps: [
    {
      id: "into-hundred",
      title: "기준량을 100칸으로",
      blocks: [
        {
          type: "widget",
          widget: "PercentGrid",
          params: { base: 20, part: 7 },
          caption: "동그라미 하나가 학생 한 명이에요. 기준량을 50명으로 바꾸면 한 명은 몇 칸을 칠할까요? 30명이면요?",
        },
        {
          type: "text",
          md: "기준량이 20명이면 100칸을 20명이 똑같이 나누어 가지니 **한 명이 5칸**이에요. 동그라미 하나를 누를 때마다 분홍 칸이 5칸씩 늘어나죠. 기준량이 25명이면 한 명이 4칸이고요.",
        },
        {
          type: "text",
          md: `1반은 13명 × 5칸 = 65칸, 곧 **65%**예요. 2반은 16명 × 4칸 = 64칸, 곧 **64%**예요.
찬성한 사람 수는 2반이 많지만, 반 학생 수에 대한 찬성 비율은 1반이 조금 더 높아요.`,
        },
        {
          type: "anim",
          anim: "E6VoteHundredGrid",
          caption: "학생 수가 다른 두 반을 똑같은 100칸 모눈으로 옮겨 봐요. 이제 무엇을 견주면 될까요?",
        },
        {
          type: "check",
          // 움직이는 그림 바로 뒤로 옮겼다. 기록 키는 옛 자리 그대로
          key: "into-hundred.3",
          question: {
            kind: "numeric",
            prompt: "어느 동아리 25명 가운데 9명이 6학년이에요. 동아리 학생 수에 대한 6학년 학생 수의 비율을 백분율로 나타내 보세요.",
            answer: 36,
            unit: "%",
            hints: ["기준량이 25명이면 한 명은 100칸 가운데 몇 칸일까요?", "한 명이 4칸이에요. 9명은 몇 칸일까요?"],
            explain: "25명이 100칸을 나누면 한 명이 4칸이에요. 9명은 $9 \\times 4 = 36$칸이니 **36%**예요. $\\frac{9}{25} = \\frac{36}{100}$이라고 생각해도 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "백분율은 **기준량을 100으로 바꾸었을 때 비교하는 양이 얼마인지**예요. 기준량이 달라도 똑같이 100칸으로 옮기면 바로 견줄 수 있어요.",
        },
      ],
    },
    {
      id: "rate-to-percent",
      title: "비율과 백분율 오가기",
      blocks: [
        {
          type: "widget",
          widget: "PercentGrid",
          params: { mode: "amount", base: 1, unit: "", percent: 75, percentStep: 1, partLabel: "비율", restLabel: "나머지" },
          caption: "이번에는 모눈 한 판 전체가 수 1이에요. 칸 수를 바꾸면 '비율' 칸의 소수는 어떻게 바뀌나요? 50칸, 8칸이면요?",
        },
        {
          type: "text",
          md: "모눈 한 판 전체(기준량)를 **1**로 보면 1칸은 $0.01$이에요. 75칸을 칠하면 비율은 $0.75$, 칸 수로 세면 75칸, 곧 **75%**예요. 비율은 기준량을 **1**로, 백분율은 기준량을 **100**칸으로 볼 때의 값이라서 비율에 100을 곱하면 백분율, 백분율을 100으로 나누면 비율이에요.",
        },
        { type: "math", tex: "\\begin{gathered} \\frac{3}{4} = 0.75 \\;\\xrightarrow{\\times 100}\\; 75\\% \\\\ 120\\% \\;\\xrightarrow{\\div 100}\\; 1.2 \\end{gathered}" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "비율 $0.08$을 백분율로 나타내면 얼마일까요?",
            choices: ["$0.8\\%$", "$8\\%$", "$80\\%$", "$800\\%$"],
            answer: 1,
            hints: ["비율에 무엇을 곱하면 백분율이 되나요?", "$0.08 \\times 100$을 계산해요."],
            explain: "$0.08 \\times 100 = 8$이니 **8%**예요. $0.08 = \\frac{8}{100}$이라 100칸 가운데 8칸이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "백분율을 비율로 바꿀 때도 조심해요. $5\\%$는 $0.5$가 아니라 $\\frac{5}{100} = 0.05$예요. 100칸 가운데 5칸이니 $\\frac{1}{20}$밖에 안 돼요.",
        },
      ],
    },
    {
      id: "amount-from-percent",
      title: "백분율로 양 구하기",
      blocks: [
        {
          type: "widget",
          widget: "PercentGrid",
          params: { mode: "amount", base: 20000, percent: 10, percentStep: 5, partLabel: "할인 금액", restLabel: "할인된 가격" },
          caption: "20000원짜리 운동화의 가격 전체가 100칸이에요. 20% 할인, 25% 할인이면 할인 금액과 할인된 가격은 각각 얼마일까요?",
        },
        {
          type: "text",
          md: "이번에는 운동화 **가격 전체 20000원을 100칸**으로 놓았어요. 1칸은 1%이고, 1칸의 금액은 20000원의 $\\frac{1}{100}$인 200원이에요.",
        },
        {
          type: "text",
          md: "25% 할인이면 25칸이니 할인 금액은 $200 \\times 25 = 5000$원, 할인된 가격은 $20000 - 5000 = 15000$원이에요. 할인된 가격은 남은 75칸, 곧 원래 가격의 **75%**라고 생각해도 돼요.",
        },
        { type: "math", tex: "(\\text{비교하는 양}) = (\\text{기준량}) \\times \\frac{(\\text{백분율})}{100}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "15000원짜리 책을 20% 할인해서 산다면 얼마를 내야 할까요?",
            answer: 12000,
            unit: "원",
            hints: ["1%는 15000원의 $\\frac{1}{100}$인 150원이에요.", "할인 금액은 $150 \\times 20$원이에요. 원래 가격에서 빼요."],
            explain: "할인 금액은 $15000 \\times \\frac{20}{100} = 3000$원이니 내야 할 돈은 $15000 - 3000 = 12000$원이에요. 원래 가격의 80%인 $15000 \\times \\frac{80}{100} = 12000$원으로 구해도 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "기준량의 **1%는 기준량 ÷ 100**이에요. 1%가 얼마인지 알면 몇 %든 곱해서 구할 수 있어요.",
        },
      ],
    },
    {
      id: "find-rate",
      title: "할인율 거꾸로 구하기",
      blocks: [
        {
          type: "text",
          md: "이번에는 금액을 알고 %를 찾아요. 할인율은 **원래 가격에 대한 할인 금액의 비율**을 백분율로 나타낸 것이에요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "24000원짜리 가방을 **6000원** 깎아 준대요. 할인 금액이 6000원이 되도록 칸 수를 맞춰 할인율을 찾아보세요.",
            widget: "PercentGrid",
            params: { mode: "amount", base: 24000, percent: 10, percentStep: 5, partLabel: "할인 금액", restLabel: "판매 가격" },
            goal: (s) => {
              const g = grid(s);
              return !!g && g.mode === "amount" && Math.abs(g.percent - 25) < 1e-9;
            },
            hints: ["1칸(1%)은 24000원의 $\\frac{1}{100}$인 240원이에요.", "6000원은 240원짜리 칸 몇 개일까요?"],
            explain: "$\\frac{6000}{24000} = \\frac{1}{4} = 0.25$이고, 100을 곱하면 **25%**예요. 1칸이 240원이니 $6000 \\div 240 = 25$칸이라고 생각해도 같아요.",
          },
        },
        { type: "math", tex: "(\\text{할인율}) = \\frac{(\\text{할인 금액})}{(\\text{원래 가격})} \\times 100\\;(\\%)" },
        {
          type: "callout",
          tone: "warn",
          md: "할인율의 기준량은 **원래 가격**이에요. 6000원을 판매 가격 18000원으로 나누면 약 33%가 되어 틀려요. '무엇에 대한' 비율인지 먼저 따져요.",
        },
        {
          type: "callout",
          tone: "story",
          title: "생활 속 백분율 읽기",
          md: "득표율은 전체 투표수에 대한 득표수, 배터리 잔량은 가득 찼을 때에 대한 남은 양, 성공률은 시도한 횟수에 대한 성공 횟수의 비율이에요. 기준량이 무엇인지 알면 %의 뜻이 또렷해져요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-times-100",
      question: "왜 비율에 100을 곱하면 백분율이 돼요?",
      answer: [
        {
          type: "text",
          md: "비율은 기준량을 **1**로 볼 때의 값이에요. 그 1을 100칸으로 잘게 나누면, 비율 0.35는 100칸 가운데 35칸이에요. 1을 100칸으로 바꾸었으니 수도 100배가 되는 거예요.",
        },
      ],
      children: [
        {
          id: "why-fraction-hundred",
          question: "분수로 된 비율은 어떻게 바꿔요?",
          answer: [
            {
              type: "text",
              md: "분모가 100인 크기가 같은 분수로 바꾸면 분자가 바로 백분율이에요. $\\frac{7}{20} = \\frac{7 \\times 5}{20 \\times 5} = \\frac{35}{100}$이니 35%예요. 분모를 100으로 만들기 어려우면 소수로 바꾼 뒤 100을 곱해요.",
            },
          ],
          leadsTo: "e6-reduce-common-denominator",
        },
        {
          id: "why-back-to-rate",
          question: "백분율을 비율로 되돌리려면요?",
          answer: [
            {
              type: "text",
              md: "거꾸로 100으로 나누면 돼요. $64\\% = \\frac{64}{100} = 0.64$. 100칸 가운데 64칸이 1 가운데 얼마인지 구하는 것이에요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-double-discount",
      question: "10% 할인을 두 번 받으면 20% 할인 아니에요?",
      answer: [
        {
          type: "text",
          md: "아니에요. 10000원에서 10% 할인하면 9000원이에요. 여기서 다시 10% 할인하면 **9000원의 10%**인 900원만 깎여서 8100원이에요. 모두 1900원, 곧 원래 가격의 19%가 할인된 셈이에요.",
        },
      ],
      children: [
        {
          id: "why-base-changes",
          question: "두 번째 10%는 왜 더 적어요?",
          answer: [
            {
              type: "text",
              md: "**기준량이 바뀌었기 때문**이에요. 첫 번째 10%는 10000원에 대한 10%, 두 번째 10%는 9000원에 대한 10%예요. 백분율은 기준량에 따라 실제 양이 달라지니, 기준량이 다른 백분율은 그냥 더하면 안 돼요.",
            },
          ],
          leadsTo: "e6-ratio",
        },
      ],
    },
    {
      id: "why-same-percent",
      question: "같은 10%인데 왜 금액이 달라요?",
      answer: [
        {
          type: "text",
          md: "10%는 '기준량을 100칸으로 나눈 것 가운데 10칸'이라는 뜻이라, 기준량이 크면 1칸도 커요. 10000원의 10%는 1000원, 50000원의 10%는 5000원이에요. 백분율은 **얼마나 큰 부분인지**를 말해 줄 뿐, 양 자체는 기준량과 함께 봐야 알 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-more-people-lower",
          question: "그래서 찬성한 사람이 많아도 비율은 낮을 수 있어요?",
          answer: [
            {
              type: "text",
              md: "맞아요. 도입에서 2반은 16명으로 찬성한 사람이 더 많았지만, 학생 수가 25명이라 64%였어요. 1반은 13명이지만 20명 가운데라서 65%였고요. 사람 수는 뺄셈으로, 정도는 비율로 견줘요.",
            },
          ],
          leadsTo: "e6-ratio",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "fraction-to-percent",
      title: "분수를 백분율로",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "비율 $\\frac{3}{5}$을 백분율로 나타내 보세요.",
        answer: 60,
        unit: "%",
        hints: ["분모를 100으로 만들어 보세요.", "$\\frac{3}{5} = \\frac{3 \\times 20}{5 \\times 20}$이에요."],
        explain: "$\\frac{3}{5} = \\frac{60}{100}$이니 **60%**예요. 소수로 $0.6 \\times 100 = 60$이라고 해도 같아요.",
      },
    },
    {
      id: "glasses-students",
      title: "안경 쓴 학생 수",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "전교생 400명 가운데 30%가 안경을 써요. 안경을 쓴 학생은 몇 명일까요?",
        answer: 120,
        unit: "명",
        hints: ["400명의 1%는 몇 명일까요?", "400명의 1%는 4명이에요. 30%는?"],
        explain: "400명의 1%는 4명이니 30%는 $4 \\times 30 = 120$명이에요. $400 \\times \\frac{30}{100} = 120$으로 계산해도 같아요.",
      },
    },
    {
      id: "bike-percent",
      title: "35%를 만들어요",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "우리 학년 **40명** 가운데 **35%**가 자전거를 탈 줄 알아요. 자전거를 탈 줄 아는 학생 수만큼 골라 모눈을 35칸으로 만들어 보세요.",
        widget: "PercentGrid",
        params: { base: 40, part: 10, lock: ["base"], itemLabel: "학생" },
        goal: (s) => {
          const g = grid(s);
          return !!g && g.base === 40 && g.part === 14;
        },
        hints: ["40명이 100칸을 나누면 한 명은 몇 칸일까요?", "한 명이 2.5칸이에요. 35칸이 되려면 몇 명이어야 할까요?"],
        explain: "40명의 35%는 $40 \\times \\frac{35}{100} = 14$명이에요. 한 명이 2.5칸이니 $14 \\times 2.5 = 35$칸이 돼요.",
      },
    },
    {
      id: "discount-rate",
      title: "할인율은 몇 %?",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "원래 30000원인 모자를 24000원에 판대요. 할인율은 몇 %일까요?",
        answer: 20,
        unit: "%",
        hints: ["할인 금액부터 구해요.", "할인 금액 6000원을 원래 가격 30000원으로 나눈 뒤 100을 곱해요."],
        explain: "할인 금액은 $30000 - 24000 = 6000$원이에요. $\\frac{6000}{30000} = 0.2$이고 100을 곱하면 **20%**예요.",
      },
    },
    {
      id: "which-store",
      title: "어느 가게가 더 쌀까?",
      level: 3,
      question: {
        kind: "choice",
        prompt: `20000원짜리 같은 물건을 두 가게에서 팔아요.
(가) 가게: 15% 할인
(나) 가게: 2500원 할인
어느 가게에서 사는 것이 더 쌀까요?`,
        choices: ["(가) 가게", "(나) 가게", "두 가게가 같아요"],
        answer: 0,
        hints: ["(가) 가게의 할인 금액을 원으로 바꿔 보세요.", "20000원의 1%는 200원이에요. 15%는?"],
        explain: "(가) 가게의 할인 금액은 $200 \\times 15 = 3000$원이라 17000원, (나) 가게는 17500원이에요. **(가) 가게**가 500원 더 싸요.",
      },
    },
    {
      id: "double-discount",
      title: "두 번 할인",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "10000원짜리 필통을 10% 할인한 가격에서 다시 10%를 더 할인해 준대요. 마지막에 내는 돈은 얼마일까요?",
        answer: 8100,
        unit: "원",
        hints: ["먼저 10000원에서 10% 할인한 가격을 구해요.", "두 번째 할인의 기준량은 첫 번째 할인된 가격이에요."],
        explain: "첫 할인으로 $10000 - 1000 = 9000$원, 두 번째는 9000원의 10%인 900원을 깎아 $9000 - 900 = 8100$원이에요. 20% 할인(8000원)과 달라요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "junho", mood: "surprised" }, { who: "doyun", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "1반 65% · 2반 64%" },
      lines: [
        { who: "junho", text: "100칸으로 맞추니 1반 65칸, 2반 64칸… 1반이 더 높네!" },
        { who: "doyun", text: "찬성한 사람은 2반이 많아도 비율은 1반이 높아." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "minseo", mood: "happy" }],
      lines: [
        { who: "harin", text: "100을 기준으로 맞춘 비율, 그게 백분율이지?" },
        { who: "minseo", text: "응, 그래서 바로 견줄 수 있는 거야." },
      ],
    },
  ],
  summary: {
    picture: { anim: "E6VoteHundredGrid" },
    tex: "\\frac{13}{20} = \\frac{65}{100} = 65\\%",
    line: "기준량을 100으로 볼 때의 비율이 백분율이에요. 비율에 100을 곱하고 %를 붙여요.",
  },
};

export default lesson;
