/**
 * 비례배분 — 초6 비례식과 비례배분.
 * 핵심: 전체를 a : b로 나누려면 전체를 (a + b)묶음으로 똑같이 나눈 뒤 a묶음, b묶음씩 가진다.
 * 칸막이를 끌어 몫의 비가 목표 비와 같아지는 곳을 찾으면 (a + b)칸 눈금에 닿는다.
 * 레슨 내내 같은 그림: 전체 = 한 줄 띠, 칸막이 왼쪽(주황) = 앞사람 몫, 오른쪽(파랑) = 뒷사람 몫, 점선 = 묶음.
 * 색: 앞의 몫 = 주황(#d97706, strand-number), 뒤의 몫 = 파랑(#2563eb, strand-function).
 */
import type { Lesson } from "@/content/types";
import type { ShareSplitterState } from "@/widgets/ShareSplitter";
import type { RatioMixerState } from "@/widgets/RatioMixer";

const split = (s: unknown): ShareSplitterState | null =>
  s && typeof s === "object" && "first" in s && "matches" in s ? (s as ShareSplitterState) : null;
const mix = (s: unknown): RatioMixerState | null => (s && typeof s === "object" && "a" in s && "b" in s ? (s as RatioMixerState) : null);

/** 글 속 수식 색: 위젯 띠의 주황(앞의 몫)·파랑(뒤의 몫)과 같은 색 */
const P = (t: string | number) => `\\textcolor{#d97706}{${t}}`;
const Q = (t: string | number) => `\\textcolor{#2563eb}{${t}}`;

const lesson: Lesson = {
  conceptId: "e6-proportional-distribution",

  hook: {
    title: "낸 돈만큼 나누기",
    comic: [
      {
        scene: "shop",
        narration: "과일 가게 앞",
        actors: [{ who: "minseo", mood: "happy" }, { who: "junho", mood: "happy" }],
        prop: { item: "box", label: "귤 20개" },
        lines: [
          { who: "minseo", text: "준호는 4000원, 나는 6000원을 내서 귤 한\u00a0상자를 샀어." },
          { who: "junho", text: "상자에 귤이 **20개** 들었어. 이제 나누자!" },
        ],
      },
      {
        scene: "shop",
        narration: "지나가던 하린",
        actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "minseo", mood: "worried" }],
        lines: [
          { who: "harin", text: "둘이니까 **10개**씩 나누면 되겠네!" },
          { who: "minseo", text: "난 돈을 더 많이 냈는데…" },
        ],
      },
      {
        scene: "shop",
        actors: [{ who: "junho", mood: "happy" }, { who: "pago", mood: "thinking", pose: "peek" }],
        lines: [
          { who: "junho", text: "10개면 난 좋은데…", kind: "think" },
          { who: "pago", text: "낸 돈만큼 나누려면 귤 20개를 몇 개씩 가져야 할까요?" },
        ],
      },
    ],
    md: "낸 돈의 비는 $4000 : 6000 = 2 : 3$이에요. 칸막이를 끌어 귤 20개도 $2 : 3$으로 나누어 보세요.",
    widget: { widget: "ShareSplitter", params: { total: 20, target: [2, 3], names: ["준호", "민서"], unit: "개", split: 10, allowParts: false } },
  },

  steps: [
    {
      id: "drag-divider",
      title: "칸막이로 나눠 보기",
      blocks: [
        {
          type: "widget",
          widget: "ShareSplitter",
          params: { total: 20, target: [2, 3], names: ["준호", "민서"], unit: "개", split: 10, allowParts: false },
          caption: "띠 한 칸이 귤 1개예요. 칸막이를 옮겨 주황(준호)과 파랑(민서)의 비가 2 : 3이 되는 곳을 찾아보세요. 그때 준호는 몇 개인가요?",
        },
        {
          type: "text",
          md: `칸막이를 8칸째에 놓으면 준호 $${P(8)}$개, 민서 $${Q(12)}$개예요. $${P(8)} : ${Q(12)}$의 두 항을 4로 나누면 $${P(2)} : ${Q(3)}$이고, 두 몫을 더하면 20개 그대로예요.`,
        },
        {
          type: "text",
          md: "이렇게 **전체를 주어진 비로 나누는 것**을 **비례배분**이라고 해요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "구슬 30개를 $2 : 3$으로 비례배분한 것은 어느 것일까요?",
            choices: ["10개, 20개", "12개, 18개", "15개, 15개", "2개, 28개"],
            answer: 1,
            hints: ["두 몫의 합이 30이고, 두 몫의 비가 $2 : 3$인 것을 찾아요.", "$12 : 18$을 간단히 하면?"],
            explain: "$12 + 18 = 30$이고 $12 : 18 = 2 : 3$이에요. $10 : 20 = 1 : 2$라서 맞지 않아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**비례배분**은 전체를 주어진 비로 나누는 거예요. 나눈 두 몫은 **합이 전체**이고, **비가 주어진 비**와 같아야 해요.",
        },
      ],
    },
    {
      id: "count-parts",
      title: "비의 두 수를 더한 만큼 나누기",
      blocks: [
        {
          type: "anim",
          anim: "E6TangerineShare",
          caption: "준호와 민서가 낸 돈을 2000원씩 묶어 보고, 귤 20개도 같은 수의 묶음으로 나누어 보세요.",
        },
        {
          type: "check",
          key: "count-parts.see",
          question: {
            kind: "numeric",
            prompt: "그림처럼 2000원씩 묶었더니 준호는 2묶음, 민서는 3묶음이었어요. 귤이 40개였다면 민서는 몇 개를 가질까요?",
            answer: 24,
            unit: "개",
            hints: ["돈이 모두 몇 묶음인지 세고, 귤도 같은 수의 묶음으로 나눠요.", "40개를 5묶음으로 나누면 한 묶음은 몇 개일까요?"],
            explain: "귤 40개를 5묶음으로 나누면 한 묶음에 8개예요. 민서는 3묶음이니 **24개**, 준호는 2묶음 16개예요.",
          },
        },
        {
          type: "widget",
          widget: "ShareSplitter",
          params: { total: 35, target: [3, 4], unit: "개", split: 17, parts: true },
          caption: "이번엔 구슬 35개를 3 : 4로 나눠요. 점선이 띠를 똑같은 묶음으로 나눴어요. 묶음은 몇 개이고, 한 묶음은 몇 개인가요? 칸막이를 어느 점선에 놓아야 할까요?",
        },
        {
          type: "text",
          md: `$3 : 4$로 나눈다는 것은 가가 **3묶음**, 나가 **4묶음**을 가진다는 뜻이에요. 그래서 점선이 띠를 $3 + 4 = 7$묶음으로 나눴어요.`,
        },
        {
          type: "text",
          md: `35개를 7묶음으로 나누면 한 묶음에 5개예요. 주황 가는 3묶음인 $${P(15)}$개, 파랑 나는 4묶음인 $${Q(20)}$개예요. 분수로 쓰면 가는 전체의 $${P("\\frac{3}{7}")}$, 나는 전체의 $${Q("\\frac{4}{7}")}$를 가져요.`,
        },
        { type: "math", tex: "\\begin{gathered} \\text{가} = 35 \\times \\frac{3}{3 + 4} = 15 \\\\ \\text{나} = 35 \\times \\frac{4}{3 + 4} = 20 \\end{gathered}" },
        {
          type: "check",
          // 앞에 움직이는 그림이 들어와 자리가 하나 밀렸다. 기록 키는 옛 자리 그대로
          key: "count-parts.4",
          question: {
            kind: "numeric",
            prompt: "45를 $4 : 5$로 비례배분할 때, 앞의 몫은 얼마일까요?",
            answer: 20,
            hints: ["전체를 몇 묶음으로 나눠야 할까요?", "$4 + 5 = 9$묶음이에요. 한 묶음은 $45 \\div 9$예요."],
            explain: "45를 $4 + 5 = 9$묶음으로 나누면 한 묶음은 5예요. 앞의 몫은 4묶음이니 $5 \\times 4 = 20$이에요. $45 \\times \\frac{4}{9} = 20$과 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "비례배분하는 방법",
          md: "전체를 비로 나눌 때는, **비의 두 수의 합을 분모**로 하는 분수를 전체에 곱해요.\n\n- 앞의 몫: $(\\text{전체}) \\times \\dfrac{(\\text{비의 앞의 수})}{(\\text{두 수의 합})}$\n- 뒤의 몫: $(\\text{전체}) \\times \\dfrac{(\\text{비의 뒤의 수})}{(\\text{두 수의 합})}$",
        },
      ],
    },
    {
      id: "share-money",
      title: "돈을 비례배분하기",
      blocks: [
        {
          type: "check",
          // 그림(퍼즐)이 글보다 먼저 오게 옮겼다. 기록 키는 옛 자리 그대로
          key: "share-money.1",
          question: {
            kind: "puzzle",
            prompt: "용돈 **12000원**을 형과 동생이 **$5 : 3$**으로 나누려고 해요. 띠 한 칸은 500원이에요. 칸막이를 알맞은 곳에 놓아 보세요.",
            widget: "ShareSplitter",
            params: { total: 12000, step: 500, unit: "원", names: ["형", "동생"], target: [5, 3], split: 6000 },
            goal: (s) => {
              const v = split(s);
              return !!v && v.matches === true;
            },
            hints: ["전체를 $5 + 3 = 8$묶음으로 나누면 한 묶음은 얼마일까요?", "한 묶음은 1500원이에요. 형은 5묶음이에요."],
            explain: "$12000 \\times \\frac{5}{8} = 7500$원, $12000 \\times \\frac{3}{8} = 4500$원이에요. $7500 + 4500 = 12000$, $7500 : 4500 = 5 : 3$으로 맞아요.",
          },
        },
        {
          type: "text",
          md: "수가 커져도 생각하는 방법은 같아요. 전체를 비의 두 수의 합인 $5 + 3 = 8$묶음으로 나누고, 형은 5묶음, 동생은 3묶음을 가져요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "$12000 \\times \\frac{5}{3}$처럼 분모에 **뒤의 항**을 쓰면 안 돼요. 그러면 동생 몫에 대한 형 몫의 비율을 곱한 꼴이라 전체보다 큰 20000원이 나와요. 분모는 언제나 **비의 두 수의 합**이에요.",
        },
        {
          type: "text",
          md: "다 구한 뒤에는 **두 몫을 더해 전체가 되는지** 꼭 확인해요. 더해서 전체가 안 되면 어딘가 잘못된 거예요.",
        },
      ],
    },
    {
      id: "simplify-first",
      title: "비를 먼저 간단히",
      blocks: [
        {
          type: "text",
          md: "도입에서 준호와 민서가 낸 돈은 $4000 : 6000$이었어요. 귤 20개를 $4000 + 6000 = 10000$묶음으로 나눌 수는 없죠. 그래서 비의 성질로 **가장 간단한 자연수의 비**로 바꾼 다음 나눠요. $4000 : 6000 = 2 : 3$, $0.6 : 0.4 = 3 : 2$처럼요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "원액과 물을 $0.25 : 0.75$로 섞어 **모두 12컵**을 만들려고 해요. 원액과 물의 양을 맞춰 보세요.",
            widget: "RatioMixer",
            params: { a: 6, b: 6, compare: { a: 1, b: 3 }, show: ["ratio"] },
            goal: (s) => {
              const m = mix(s);
              return !!m && m.a * 3 === m.b && m.a + m.b === 12;
            },
            hints: ["$0.25 : 0.75$를 가장 간단한 자연수의 비로 바꿔 보세요.", "$1 : 3$이에요. 12컵을 $1 + 3 = 4$묶음으로 나누면?"],
            explain: "$0.25 : 0.75 = 25 : 75 = 1 : 3$이에요. 12컵을 4묶음으로 나누면 한 묶음이 3컵이니 원액 **3컵**, 물 **9컵**이에요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "두 사람이 3000원과 4500원을 내어 공책 20권을 샀어요. 낸 돈의 비로 나누면 3000원을 낸 사람은 몇 권을 가져야 할까요?",
            answer: 8,
            unit: "권",
            hints: ["$3000 : 4500$을 가장 간단한 자연수의 비로 바꿔요.", "$2 : 3$이에요. 20권을 $2 + 3 = 5$묶음으로 나눠요."],
            explain: "$3000 : 4500 = 2 : 3$이에요. $20 \\times \\frac{2}{5} = 8$이니 **8권**, 다른 사람은 12권이에요.",
          },
        },
        {
          type: "callout",
          tone: "story",
          title: "생활 속 비례배분",
          md: "모둠이 함께 번 돈을 일한 시간의 비로 나누거나, 여러 사람이 낸 돈의 비로 물건을 나눌 때 비례배분을 써요. 나라에서 예산을 지역 인구의 비로 나누는 것도 같은 생각이에요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-where-used",
      question: "비례배분은 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "여럿이 함께 낸 돈으로 산 것을 낸 만큼 나눌 때, 함께 일해 번 돈을 일한 시간만큼 나눌 때 써요. 줄이나 끈을 정해진 비로 잘라 나눌 때도 같은 방법이에요.",
        },
      ],
      children: [
        {
          id: "why-cut-rope",
          question: "끈을 자르는 것도 비례배분이에요?",
          answer: [
            {
              type: "text",
              md: "네. 1 m(100 cm) 끈을 $2 : 3$으로 자르려면 끈을 $2 + 3 = 5$묶음, 곧 20 cm씩으로 보고 40 cm와 60 cm로 잘라요. 귤 띠에서 칸막이를 놓던 것과 똑같아요. 중학교와 고등학교에서는 선분을 주어진 비로 나누는 점을 찾을 때 이 생각을 다시 써요.",
            },
          ],
          leadsTo: "e6-ratio",
        },
      ],
    },
    {
      id: "why-sum",
      question: "왜 비의 두 수를 더한 수로 나눠요?",
      answer: [
        {
          type: "text",
          md: "$2 : 3$으로 나눈다는 건 가가 2만큼 가질 때마다 나가 3만큼 가진다는 뜻이에요. 한 번 나눌 때마다 $2 + 3 = 5$만큼씩 나가니, 전체는 **5묶음**이 되는 거예요. 그래서 가는 5묶음 가운데 2묶음, 곧 전체의 $\\frac{2}{5}$를 가져요.",
        },
      ],
      children: [
        {
          id: "why-times-fraction",
          question: "전체에 $\\frac{2}{5}$를 곱하는 건 무슨 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "'전체의 $\\frac{2}{5}$'를 구한다는 뜻이에요. $20 \\times \\frac{2}{5}$는 20을 5묶음으로 나눈 것 중 2묶음, 곧 $20 \\div 5 \\times 2 = 8$이에요. 분수의 곱셈이 '~의 얼마만큼'을 구하는 일이었던 것을 떠올려 보세요.",
            },
          ],
          leadsTo: "e6-fraction-multiplication",
        },
      ],
    },
    {
      id: "why-fair",
      question: "비례배분이 왜 공평해요?",
      answer: [
        {
          type: "text",
          md: "낸 만큼 받으니까요. 준호는 4000원으로 귤 8개, 민서는 6000원으로 12개를 받았어요. 둘 다 **500원에 귤 1개꼴**이에요. 1원당 받은 양이 같으니 누구도 손해 보지 않아요.",
        },
      ],
      children: [
        {
          id: "why-half-unfair",
          question: "반씩 나누면 누가 손해예요?",
          answer: [
            {
              type: "text",
              md: "반씩 10개면 준호는 400원에 1개꼴, 민서는 600원에 1개꼴이 돼요. 돈을 더 낸 민서가 귤 1개를 더 비싸게 산 셈이라 손해예요. 비율로 견주면 공평한지 아닌지가 또렷해져요.",
            },
          ],
          leadsTo: "e6-ratio",
        },
      ],
    },
    {
      id: "why-proportion-way",
      question: "비례식으로도 풀 수 있어요?",
      answer: [
        {
          type: "text",
          md: "네. 가의 몫과 전체의 비는 $2 : (2 + 3)$이에요. 그래서 귤 20개라면 $2 : 5 = □ : 20$이라는 비례식이 돼요. 외항의 곱과 내항의 곱이 같으니 $5 \\times □ = 40$, $□ = 8$이에요.",
        },
      ],
      children: [
        {
          id: "why-part-to-whole",
          question: "왜 $2 : 3$이 아니라 $2 : 5$를 써요?",
          answer: [
            {
              type: "text",
              md: "비례식의 뒤의 비 $□ : 20$은 '가의 몫 : 전체'예요. 그러니 앞의 비도 같은 짝인 '가 : 전체' = $2 : 5$여야 해요. $2 : 3$은 '가 : 나'라서 짝이 맞지 않아요.",
            },
          ],
          leadsTo: "e6-proportion",
        },
      ],
    },
    {
      id: "why-not-divisible",
      question: "나누어떨어지지 않으면 어떻게 해요?",
      answer: [
        {
          type: "text",
          md: "사탕 10개를 $1 : 2$로 나누면 $10 \\times \\frac{1}{3} = 3\\frac{1}{3}$개가 나와요. 사탕은 쪼갤 수 없으니 3개와 6개로 나누고 1개는 따로 정해야 해요. 돈이나 주스처럼 잘게 나눌 수 있으면 분수나 소수로 정확히 나눌 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-check-before",
          question: "미리 알 수 있는 방법이 있어요?",
          answer: [
            {
              type: "text",
              md: "전체가 **비의 두 수의 합**으로 나누어떨어지는지 보면 돼요. 10은 $1 + 2 = 3$으로 나누어떨어지지 않으니 자연수로 딱 나눌 수 없어요. 12라면 3으로 나누어떨어지니 4개와 8개로 딱 나뉘어요.",
            },
          ],
          leadsTo: "e6-divisors-multiples",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "candy-1-2",
      title: "사탕 나누기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "사탕 24개를 언니와 동생이 $2 : 1$로 나누어 가지려고 해요. 언니는 몇 개를 가질까요?",
        answer: 16,
        unit: "개",
        hints: ["전체를 $2 + 1 = 3$묶음으로 나눠요.", "한 묶음은 8개예요. 언니는 몇 묶음일까요?"],
        explain: "$24 \\times \\frac{2}{3} = 16$이니 언니는 **16개**, 동생은 8개예요.",
      },
    },
    {
      id: "check-sum",
      title: "맞게 나눈 것은?",
      level: 1,
      question: {
        kind: "choice",
        prompt: "56을 $3 : 4$로 비례배분한 것은 어느 것일까요?",
        choices: ["21, 35", "24, 32", "28, 28", "18, 24"],
        answer: 1,
        hints: ["$3 + 4 = 7$묶음으로 나누면 한 묶음은 얼마일까요?", "두 몫을 더하면 56이 되어야 해요."],
        explain: "한 묶음은 $56 \\div 7 = 8$이니 $8 \\times 3 = 24$, $8 \\times 4 = 32$예요. $24 + 32 = 56$이에요. 18, 24는 비는 맞지만 합이 42라서 틀려요.",
      },
    },
    {
      id: "split-42",
      title: "42를 4 : 3으로",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "구슬 **42개**를 가와 나가 **$4 : 3$**으로 나누도록 칸막이를 놓아 보세요.",
        widget: "ShareSplitter",
        params: { total: 42, target: [4, 3], split: 21 },
        goal: (s) => {
          const v = split(s);
          return !!v && v.matches === true && v.first === 24;
        },
        hints: ["$4 + 3 = 7$묶음으로 나눠요.", "한 묶음은 6개예요. 가는 4묶음이에요."],
        explain: "$42 \\times \\frac{4}{7} = 24$, $42 \\times \\frac{3}{7} = 18$이에요. 가 24개, 나 18개예요.",
      },
    },
    {
      id: "rectangle-perimeter",
      title: "둘레로 가로 구하기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "둘레가 64 cm인 직사각형이 있어요. 가로와 세로의 비가 $5 : 3$이라면 가로는 몇 cm일까요?",
        answer: 20,
        unit: "cm",
        hints: ["둘레는 (가로 + 세로)의 2배예요. 가로와 세로의 합은?", "가로 + 세로 = 32 cm를 $5 : 3$으로 나눠요."],
        explain: "가로와 세로의 합은 $64 \\div 2 = 32$(cm)예요. $32 \\times \\frac{5}{8} = 20$이니 가로는 **20 cm**, 세로는 12 cm예요.",
      },
    },
    {
      id: "balls-money",
      title: "낸 돈의 비로",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "두 사람이 7000원과 5000원을 내어 공 36개를 샀어요. 낸 돈의 비로 나누면 7000원을 낸 사람은 몇 개를 가져야 할까요?",
        answer: 21,
        unit: "개",
        hints: ["$7000 : 5000$을 가장 간단한 자연수의 비로 바꿔요.", "$7 : 5$예요. 36개를 $7 + 5 = 12$묶음으로 나눠요."],
        explain: "$7000 : 5000 = 7 : 5$이고 $36 \\times \\frac{7}{12} = 21$이에요. 다른 사람은 15개이고, $21 + 15 = 36$이에요.",
      },
    },
    {
      id: "marble-difference",
      title: "차이로 전체 찾기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "형과 동생이 구슬을 $5 : 3$으로 나누었더니 형이 동생보다 10개 더 많았어요. 구슬은 모두 몇 개였을까요?",
        answer: 40,
        unit: "개",
        hints: ["$5 : 3$이면 형은 동생보다 몇 묶음 더 많나요?", "2묶음이 10개이니 한 묶음은 5개예요."],
        explain: "형은 5묶음, 동생은 3묶음이라 2묶음 차이가 10개예요. 한 묶음이 5개이니 전체 8묶음은 **40개**예요. 확인: 형 25개, 동생 15개, 차이 10개.",
      },
    },
  ],

  outro: [
    {
      scene: "shop",
      actors: [{ who: "harin", mood: "surprised" }, { who: "junho", mood: "thinking" }],
      prop: { item: "paper", label: "준호 8개 · 민서 12개" },
      lines: [
        { who: "harin", text: "돈이 2묶음, 3묶음이니까 귤도 5묶음에서 2묶음, 3묶음이구나!" },
        { who: "junho", text: "난 8개, 민서는 12개. 아쉽지만 이게 맞네." },
      ],
    },
    {
      scene: "shop",
      actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "harin", mood: "happy" }],
      lines: [
        { who: "minseo", text: "둘 다 500원에 귤 1개꼴이야." },
        { who: "harin", text: "비로 나누는 비례배분, 이제 알겠어!" },
      ],
    },
  ],

  summary: {
    picture: { anim: "E6TangerineShare" },
    tex: "\\begin{gathered} 20 \\times \\frac{2}{2 + 3} = 8 \\\\ 20 \\times \\frac{3}{2 + 3} = 12 \\end{gathered}",
    line: "전체를 비의 두 수의 합만큼 묶음으로 똑같이 나누고, 비의 수만큼 묶음을 가져요.",
  },
};

export default lesson;
