/**
 * 비례식 — 초6 비례식과 비례배분.
 * 핵심: 비율이 같은 두 비를 등호로 이은 식이 비례식이고, 그때 외항의 곱과 내항의 곱이 같다.
 * 비례식 저울에서 한 항을 움직이면 두 비율이 같아지는 바로 그 순간 두 곱의 막대도 같아진다.
 */
import type { Lesson } from "@/content/types";
import type { ProportionCrossCheckState } from "@/widgets/ProportionCrossCheck";
import type { RatioMixerState } from "@/widgets/RatioMixer";

const prop = (s: unknown): ProportionCrossCheckState | null =>
  s && typeof s === "object" && "terms" in s && "isProportion" in s ? (s as ProportionCrossCheckState) : null;
const mix = (s: unknown): RatioMixerState | null => (s && typeof s === "object" && "a" in s && "b" in s ? (s as RatioMixerState) : null);

const lesson: Lesson = {
  conceptId: "e6-proportion",

  hook: {
    title: "지도로 실제 거리 알아내기",
    md: `캠핑장 안내 지도에 '지도에서 **2 cm**는 실제로 **3 km**'라고 적혀 있어요. 지도에서 재어 보니 매점까지 **10 cm**예요. 실제로는 몇 km를 걸어야 할까요?

지도 거리와 실제 거리의 비는 어디서나 같아요. 그러니 $2 : 3$과 비율이 같은 $10 : □$를 찾으면 돼요.
아래 저울에서 넷째 항을 움직여 두 비의 비율이 같아지는 곳을 찾아보세요.`,
    widget: {
      widget: "ProportionCrossCheck",
      params: { terms: [2, 3, 10, 15], unknown: 3, start: 9, min: 1, max: 25, showProducts: false, labels: ["지도(cm)", "실제(km)", "지도(cm)", "실제(km)"] },
    },
  },

  steps: [
    {
      id: "what-is-proportion",
      title: "비례식과 외항·내항",
      blocks: [
        {
          type: "text",
          md: "$2 : 3$과 $4 : 6$은 비율이 $\\frac{2}{3}$으로 같아요. 이렇게 **비율이 같은 두 비를 등호(=)로 나타낸 식**을 **비례식**이라고 해요.",
        },
        { type: "math", tex: "\\underset{\\text{외항}}{2} : \\underset{\\text{내항}}{3} = \\underset{\\text{내항}}{4} : \\underset{\\text{외항}}{6}" },
        {
          type: "text",
          md: "비례식에서 바깥쪽에 있는 두 항 2와 6을 **외항**, 안쪽에 있는 두 항 3과 4를 **내항**이라고 해요.",
        },
        {
          type: "widget",
          widget: "ProportionCrossCheck",
          params: { terms: [3, 4, 6, 8], unknown: 3, start: 5, min: 1, max: 16, showProducts: false },
          caption: "넷째 항이 얼마일 때 비례식이 되나요? 그때 두 비율은 얼마인가요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "비례식인 것은 어느 것일까요?",
            choices: ["$2 : 5 = 4 : 8$", "$3 : 4 = 4 : 3$", "$3 : 4 = 6 : 8$", "$1 : 2 = 2 : 3$"],
            answer: 2,
            hints: ["두 비의 비율을 각각 구해 같은지 봐요.", "$3 : 4$와 $6 : 8$의 비율은?"],
            explain: "$3 : 4$의 비율은 $\\frac{3}{4}$, $6 : 8$의 비율은 $\\frac{6}{8} = \\frac{3}{4}$으로 같아서 비례식이에요. 다른 보기는 두 비율이 달라요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**비례식**은 비율이 같은 두 비를 등호로 이은 식이에요. 바깥쪽 두 항은 **외항**, 안쪽 두 항은 **내항**이에요.",
        },
      ],
    },
    {
      id: "cross-products",
      title: "외항의 곱과 내항의 곱",
      blocks: [
        {
          type: "text",
          md: "이번에는 셋째 항을 움직이며 아래 두 막대, **외항의 곱**과 **내항의 곱**을 보세요.",
        },
        {
          type: "widget",
          widget: "ProportionCrossCheck",
          params: { terms: [3, 4, 6, 8], unknown: 2, start: 3, min: 1, max: 12 },
          caption: "두 막대의 길이가 같아지는 순간, 위의 식은 어떻게 되나요?",
        },
        {
          type: "text",
          md: `셋째 항이 6일 때만 두 막대가 같고, 바로 그때 비례식이 돼요.
$3 : 4 = 6 : 8$에서 $6 = 3 \\times 2$, $8 = 4 \\times 2$예요. 그래서 외항의 곱 $3 \\times 8$과 내항의 곱 $4 \\times 6$은 모두 $3 \\times 4 \\times 2$로 같아요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "비례식 $2 : 7 = 6 : 21$에서 외항의 곱은 얼마일까요?",
            answer: 42,
            hints: ["외항은 바깥쪽에 있는 두 항이에요.", "2와 21을 곱해요."],
            explain: "외항은 2와 21이니 외항의 곱은 $2 \\times 21 = 42$예요. 내항의 곱도 $7 \\times 6 = 42$로 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "비례식의 성질",
          md: "비례식에서 **외항의 곱과 내항의 곱은 같아요.** 거꾸로 외항의 곱과 내항의 곱이 같으면 그 식은 비례식이에요.",
        },
      ],
    },
    {
      id: "find-unknown",
      title: "모르는 항 찾기",
      blocks: [
        {
          type: "text",
          md: "비례식의 한 항을 모를 때 이 성질로 찾을 수 있어요. $4 : 5 = □ : 30$이라면 외항의 곱 $4 \\times 30$과 내항의 곱 $5 \\times □$가 같아야 해요.",
        },
        { type: "math", tex: "\\begin{gathered} 5 \\times □ = 4 \\times 30 = 120 \\\\ \\Longrightarrow\\quad □ = 120 \\div 5 = 24 \\end{gathered}" },
        {
          type: "widget",
          widget: "ProportionCrossCheck",
          params: { terms: [4, 5, 24, 30], unknown: 2, start: 10, min: 1, max: 40 },
          caption: "셋째 항을 24에 맞춰 두 곱이 같아지는지 확인해 보세요.",
        },
        {
          type: "text",
          md: "비의 성질로 풀 수도 있어요. 후항 5가 30이 되려면 6을 곱해야 하니, 전항도 $4 \\times 6 = 24$예요. 배수 관계가 바로 보이면 비의 성질이, 잘 안 보이면 곱의 성질이 편해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$3 : 8 = 12 : □$에서 □에 알맞은 수를 구해 보세요.",
            answer: 32,
            hints: ["외항의 곱과 내항의 곱이 같아요: $3 \\times □ = 8 \\times 12$", "$8 \\times 12 = 96$이에요. 3을 곱해서 96이 되는 수는?"],
            explain: "$3 \\times □ = 8 \\times 12 = 96$이니 $□ = 96 \\div 3 = 32$예요. 전항 3이 12로 4배가 되었으니 후항도 $8 \\times 4 = 32$라고 해도 같아요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "외항과 내항을 섞어 곱하면 안 돼요. $4 : 5 = □ : 30$에서 $4 \\times 5$와 $□ \\times 30$을 같다고 놓으면 틀린 답이 나와요. **바깥끼리, 안끼리** 곱해요.",
        },
      ],
    },
    {
      id: "real-life",
      title: "생활 속 비례식",
      blocks: [
        {
          type: "text",
          md: "견본 주스는 원액 : 물 = $3 : 4$예요. 물을 **12컵** 넣는다면 원액은 몇 컵 넣어야 맛이 같을까요? 비례식으로 쓰면 $3 : 4 = □ : 12$예요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "물은 12컵으로 정해져 있어요. 원액을 알맞게 넣어 견본($3 : 4$)과 맛이 같게 만들어 보세요.",
            widget: "RatioMixer",
            params: { a: 2, b: 12, lockB: true, compare: { a: 3, b: 4 }, show: ["ratio"] },
            goal: (s) => {
              const m = mix(s);
              return !!m && m.a * 4 === m.b * 3;
            },
            hints: ["$3 : 4 = □ : 12$에서 외항의 곱과 내항의 곱이 같아요.", "$4 \\times □ = 3 \\times 12 = 36$이에요."],
            explain: "$4 \\times □ = 3 \\times 12 = 36$이니 $□ = 9$, 원액은 **9컵**이에요. 물이 4컵에서 12컵으로 3배가 되었으니 원액도 3배라고 생각해도 같아요.",
          },
        },
        {
          type: "text",
          md: "도입의 지도 문제도 $2 : 3 = 10 : □$예요. $2 \\times □ = 3 \\times 10 = 30$이니 $□ = 15$, 매점까지 실제로 **15 km**예요.",
        },
        {
          type: "callout",
          tone: "story",
          title: "축척",
          md: "지도에는 실제 거리를 얼마나 줄였는지 나타내는 **축척**이 적혀 있어요. 축척이 $1 : 50000$이면 지도에서 1 cm가 실제로는 50000 cm, 곧 500 m라는 뜻이에요. 지도 거리 : 실제 거리가 늘 같으니 비례식으로 실제 거리를 구할 수 있어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-cross-equal",
      question: "왜 외항의 곱과 내항의 곱이 같아요?",
      answer: [
        {
          type: "text",
          md: "비례식 $2 : 3 = 8 : 12$에서 뒤의 비는 앞의 비의 두 항에 4를 곱한 것이에요. 외항의 곱은 $2 \\times (3 \\times 4)$, 내항의 곱은 $3 \\times (2 \\times 4)$예요. 둘 다 2, 3, 4를 한 번씩 곱한 것이라 같아요.",
        },
      ],
      children: [
        {
          id: "why-converse",
          question: "곱이 같으면 언제나 비례식이에요?",
          answer: [
            {
              type: "text",
              md: "네, 0이 아닌 수들이라면 그래요. $2 \\times 9 = 3 \\times 6 = 18$이니 $2 : 3 = 6 : 9$는 비례식이에요. 실제로 두 비율이 $\\frac{2}{3}$과 $\\frac{6}{9}$로 같아요. 그래서 곱을 비교하면 비율을 구하지 않고도 비례식인지 알 수 있어요.",
            },
          ],
          children: [
            {
              id: "why-not-whole-multiple",
              question: "뒤의 비가 앞의 비의 자연수배가 아니어도 돼요?",
              answer: [
                {
                  type: "text",
                  md: "돼요. $4 : 6 = 10 : 15$는 4가 10이 되려면 2.5를 곱해야 해요. 그래도 두 항에 똑같이 2.5를 곱했으니 비율이 같고, 외항의 곱 60과 내항의 곱 60도 같아요. 비의 성질은 0이 아닌 어떤 수를 곱해도 성립해요.",
                },
              ],
              leadsTo: "e6-ratio-properties",
            },
          ],
        },
      ],
    },
    {
      id: "why-equal-sign",
      question: "비 사이에 등호를 써도 돼요?",
      answer: [
        {
          type: "text",
          md: "등호는 '양쪽의 값이 같다'는 뜻이에요. 비례식에서 같은 것은 두 비의 **비율**이에요. $2 : 3$과 $4 : 6$은 수는 달라도 비율 $\\frac{2}{3}$이 같으니 등호로 이어요.",
        },
      ],
      children: [
        {
          id: "why-swap-order",
          question: "$2 : 3 = 3 : 2$라고 쓰면요?",
          answer: [
            {
              type: "text",
              md: "틀린 식이에요. $2 : 3$의 비율은 $\\frac{2}{3}$, $3 : 2$의 비율은 $\\frac{3}{2}$이라 달라요. 외항의 곱 4와 내항의 곱 9도 달라요. 비는 앞뒤 순서가 중요해요.",
            },
          ],
          leadsTo: "e6-ratio",
        },
      ],
    },
    {
      id: "why-two-methods",
      question: "비의 성질로 풀까, 곱으로 풀까요?",
      answer: [
        {
          type: "text",
          md: "둘 다 맞는 방법이에요. $3 : 5 = □ : 20$처럼 5가 20이 되는 '몇 배'가 바로 보이면 비의 성질로 푸는 게 빨라요. $4 : 6 = 10 : □$처럼 몇 배인지 잘 안 보이면 외항의 곱과 내항의 곱으로 $4 \\times □ = 60$, $□ = 15$를 구해요.",
        },
      ],
      children: [
        {
          id: "why-check-answer",
          question: "답이 맞는지 어떻게 확인해요?",
          answer: [
            {
              type: "text",
              md: "구한 수를 넣어 외항의 곱과 내항의 곱이 같은지 보면 돼요. $4 : 6 = 10 : 15$에서 $4 \\times 15 = 60$, $6 \\times 10 = 60$이니 맞아요.",
            },
          ],
          leadsTo: "e6-ratio-properties",
        },
      ],
    },
    {
      id: "why-map",
      question: "지도 거리와 실제 거리는 왜 비례식이 돼요?",
      answer: [
        {
          type: "text",
          md: "지도는 실제 땅을 **어디서나 같은 비율로** 줄여 그린 그림이에요. 그래서 어느 두 곳을 재어도 지도 거리 : 실제 거리의 비율이 같아요. 비율이 같은 두 비이니 비례식으로 쓸 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-scale-meaning",
          question: "축척 1 : 50000은 단위가 없어요?",
          answer: [
            {
              type: "text",
              md: "축척은 **같은 단위**로 잰 길이의 비라서 단위를 붙이지 않아요. 지도에서 1 cm가 실제 50000 cm라는 뜻이고, 1 mm로 재면 실제 50000 mm라는 뜻도 돼요. 실제 거리를 m나 km로 말할 때는 단위를 바꿔 줘요.",
            },
          ],
          leadsTo: "e6-ratio",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "find-inner",
      title: "내항 찾기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "비례식 $5 : 2 = 15 : 6$에서 내항을 모두 고른 것은 어느 것일까요?",
        choices: ["5와 6", "2와 15", "5와 15", "2와 6"],
        answer: 1,
        hints: ["내항은 안쪽에 있는 두 항이에요."],
        explain: "안쪽에 있는 2와 15가 내항, 바깥쪽에 있는 5와 6이 외항이에요. 내항의 곱 30과 외항의 곱 30이 같아요.",
      },
    },
    {
      id: "fill-24",
      title: "□ 채우기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$6 : 5 = □ : 20$에서 □에 알맞은 수를 구해 보세요.",
        answer: 24,
        hints: ["후항 5가 20으로 몇 배가 되었나요?", "전항도 같은 배만큼 커져요."],
        explain: "후항이 5에서 20으로 4배가 되었으니 전항도 $6 \\times 4 = 24$예요. 확인: $6 \\times 20 = 120$, $5 \\times 24 = 120$.",
      },
    },
    {
      id: "balance-15",
      title: "곱을 맞춰라",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$4 : 6 = 10 : □$가 비례식이 되도록 넷째 항을 맞춰 보세요.",
        widget: "ProportionCrossCheck",
        params: { terms: [4, 6, 10, 15], unknown: 3, start: 9, min: 1, max: 30 },
        goal: (s) => {
          const p = prop(s);
          return !!p && p.isProportion && p.terms[3] === 15;
        },
        hints: ["외항의 곱 $4 \\times □$와 내항의 곱 $6 \\times 10$이 같아야 해요.", "$4 \\times □ = 60$이 되는 수는?"],
        explain: "$4 \\times □ = 6 \\times 10 = 60$이니 $□ = 15$예요. 두 비율도 $\\frac{4}{6} = \\frac{10}{15} = \\frac{2}{3}$으로 같아요.",
      },
    },
    {
      id: "cookie-sugar",
      title: "쿠키 반죽",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "쿠키 반죽에 밀가루 300 g마다 설탕 40 g을 넣어요. 밀가루를 750 g 쓴다면 설탕은 몇 g 넣어야 할까요?",
        answer: 100,
        unit: "g",
        hints: ["$300 : 40 = 750 : □$로 비례식을 세워요.", "$300 \\times □ = 40 \\times 750 = 30000$이에요."],
        explain: "$300 : 40 = 750 : □$에서 $300 \\times □ = 40 \\times 750 = 30000$이니 $□ = 100$, 설탕은 **100 g**이에요. $300 : 40$을 간단히 한 $15 : 2$로 풀어도 같아요.",
      },
    },
    {
      id: "map-scale",
      title: "축척 지도",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "축척이 $1 : 25000$인 지도에서 학교와 도서관 사이가 6 cm예요. 실제 거리는 몇 km일까요?",
        answer: 1.5,
        unit: "km",
        hints: ["$1 : 25000 = 6 : □$에서 □를 cm로 먼저 구해요.", "1 km = 1000 m = 100000 cm예요."],
        explain: "$1 : 25000 = 6 : □$에서 $□ = 150000$(cm)이에요. 100 cm = 1 m이니 150000 cm = 1500 m = **1.5 km**예요.",
      },
    },
  ],
};

export default lesson;
