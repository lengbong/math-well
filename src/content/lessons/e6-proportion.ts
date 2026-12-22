/**
 * 비례식 — 초6 비례식과 비례배분.
 * 핵심: 비율이 같은 두 비를 등호로 이은 식이 비례식이고, 그때 외항의 곱과 내항의 곱이 같다.
 * 비례식 저울에서 한 항을 움직이면 두 비율이 같아지는 바로 그 순간 두 곱의 막대도 같아진다.
 * 왜 같은지는 칸 그림(E6PropCrossGrid)으로 본다: 두 곱 모두 "앞의 비 두 수의 곱" 묶음이 몇 개 모인 것이다.
 * 색: 외항 = 보라(#7c3aed, strand-algebra), 내항 = 파랑(#2563eb, strand-function). 위젯의 호·막대와 같다.
 */
import type { Lesson } from "@/content/types";
import type { ProportionCrossCheckState } from "@/widgets/ProportionCrossCheck";
import type { RatioMixerState } from "@/widgets/RatioMixer";

const prop = (s: unknown): ProportionCrossCheckState | null =>
  s && typeof s === "object" && "terms" in s && "isProportion" in s ? (s as ProportionCrossCheckState) : null;
const mix = (s: unknown): RatioMixerState | null => (s && typeof s === "object" && "a" in s && "b" in s ? (s as RatioMixerState) : null);

/** 글 속 수식 색: 위젯의 보라(외항)·파랑(내항)과 같은 색 */
const O = (t: string | number) => `\\textcolor{#7c3aed}{${t}}`;
const I = (t: string | number) => `\\textcolor{#2563eb}{${t}}`;

const lesson: Lesson = {
  conceptId: "e6-proportion",

  hook: {
    title: "지도로 실제 거리 알아내기",
    comic: [
      {
        scene: "outdoors",
        narration: "캠핑장 안내 지도 앞",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "neutral" }],
        prop: { item: "map", label: "지도 2 cm = 실제 3 km" },
        lines: [
          { who: "doyun", text: "지도에서 매점까지 재어 보니 **10\u00a0cm**야." },
          { who: "harin", text: "지도의 2\u00a0cm가 실제로 3\u00a0km래." },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "minseo", mood: "thinking", pose: "think" }, { who: "junho", mood: "surprised" }],
        lines: [
          { who: "minseo", text: "2에 1을 더하면 3이니까, 10\u00a0cm는 **11\u00a0km**야." },
          { who: "junho", text: "어? 그것보다 훨씬 멀 것 같은데…" },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "doyun", mood: "worried" }, { who: "harin", mood: "thinking" }],
        lines: [{ who: "doyun", text: "걸어갈 건데, 매점까지 실제로는 몇\u00a0km일까?" }],
      },
    ],
    md: "지도 거리와 실제 거리의 비는 어디서나 같아요. 아래 저울에서 넷째 항을 움직여 $2 : 3$과 비율이 같은 $10 : □$를 찾아보세요.",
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
          type: "anim",
          anim: "E6MapScaleWalk",
          caption: "지도의 2 cm가 실제로 3 km예요. 지도의 10 cm 안에 2 cm가 몇 개 들어가는지 세어 보세요.",
        },
        {
          type: "check",
          key: "what-is-proportion.see",
          question: {
            kind: "numeric",
            prompt: "같은 지도에서 캠핑장 입구까지 8 cm예요. 실제 거리는 몇 km일까요?",
            answer: 12,
            unit: "km",
            hints: ["8 cm 안에 2 cm가 몇 개 들어갈까요?", "2 cm가 4개예요. 실제로는 3 km가 몇 개일까요?"],
            explain: "8 cm는 2 cm가 4개이니 실제 거리도 3 km가 4개, 곧 **12 km**예요. 6 cm가 늘었다고 $3 + 6 = 9$ km로 더하면 안 돼요.",
          },
        },
        {
          type: "widget",
          widget: "ProportionCrossCheck",
          params: { terms: [3, 4, 6, 8], unknown: 3, start: 5, min: 1, max: 16, showProducts: false },
          caption: "원액 : 물이 3 : 4인 주스와 6 : □인 주스가 있어요. 슬라이더로 넷째 항을 움직여 ≠가 =로 바뀌는 곳을 찾아보세요. 그때 두 비율은 얼마인가요?",
        },
        {
          type: "text",
          md: "넷째 항이 8일 때 $3 : 4$와 $6 : 8$의 비율이 $\\frac{3}{4}$으로 같아져요. 원액과 물을 두 배씩 넣은 것이라 두 주스의 맛이 같아요. 이렇게 **비율이 같은 두 비를 등호(=)로 나타낸 식**을 **비례식**이라고 해요.",
        },
        { type: "math", tex: "\\underset{\\text{외항}}{\\textcolor{#7c3aed}{3}} : \\underset{\\text{내항}}{\\textcolor{#2563eb}{4}} = \\underset{\\text{내항}}{\\textcolor{#2563eb}{6}} : \\underset{\\text{외항}}{\\textcolor{#7c3aed}{8}}" },
        {
          type: "text",
          md: `위젯의 **보라 호**가 잇는 바깥쪽 두 항 $${O(3)}$과 $${O(8)}$을 **외항**, **파란 호**가 잇는 안쪽 두 항 $${I(4)}$와 $${I(6)}$을 **내항**이라고 해요.`,
        },
        {
          type: "check",
          // 앞에 움직이는 그림이 들어와 자리가 하나 밀렸다. 기록 키는 옛 자리 그대로
          key: "what-is-proportion.4",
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
          type: "widget",
          widget: "ProportionCrossCheck",
          params: { terms: [3, 4, 6, 8], unknown: 2, start: 3, min: 1, max: 12 },
          caption: "셋째 항을 움직이며 아래 두 막대를 보세요. 보라 막대(**외항의 곱**)와 파란 막대(**내항의 곱**)의 길이가 같아지는 순간, 위의 식은 어떻게 되나요?",
        },
        {
          type: "widget",
          widget: "E6PropCrossGrid",
          params: { a: 3, b: 4, k: 2, kMax: 4 },
          caption: "셋째 항이 6일 때만 두 막대가 같았죠? 그때의 3 : 4 = 6 : 8에서 두 곱을 칸 그림으로 그렸어요. 굵은 테두리 묶음 하나는 몇 칸이고, 몇 개 있나요? '몇 배'를 바꿔도 두 그림의 칸 수가 같은가요?",
        },
        {
          type: "check",
          // 첫 글을 위젯 설명글로 합쳐 자리가 하나 당겨졌다. 기록 키는 옛 자리 그대로
          key: "cross-products.3",
          question: {
            kind: "numeric",
            prompt: "비례식 $2 : 7 = 6 : 21$에서 외항의 곱은 얼마일까요?",
            answer: 42,
            hints: ["외항은 바깥쪽에 있는 두 항이에요.", "2와 21을 곱해요."],
            explain: "외항은 2와 21이니 외항의 곱은 $2 \\times 21 = 42$예요. 내항의 곱도 $7 \\times 6 = 42$로 같아요.",
          },
        },
        {
          type: "text",
          md: `$3 : 4 = 6 : 8$에서 뒤의 비는 앞의 비의 두 배예요($6 = 3 \\times 2$, $8 = 4 \\times 2$).
그래서 보라 그림 $${O(3)} \\times ${O(8)}$도, 파란 그림 $${I(4)} \\times ${I(6)}$도 **3 × 4 = 12칸 묶음이 2개**예요. 둘 다 24칸이라 같아요. 몇 배를 해도 묶음 수만 함께 늘어날 뿐이에요.`,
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
          type: "widget",
          widget: "ProportionCrossCheck",
          params: { terms: [4, 5, 24, 30], unknown: 2, start: 10, min: 1, max: 40 },
          caption: "4 : 5 = □ : 30이에요. 슬라이더로 셋째 항을 움직여 두 막대가 같아지는 곳을 찾아보세요.",
        },
        {
          type: "text",
          md: `셋째 항이 24일 때 두 막대가 같아져요. 슬라이더 없이도 찾을 수 있어요. 보라 막대(외항의 곱)는 $${O(4)} \\times ${O(30)} = 120$으로 정해져 있으니, 파란 막대(내항의 곱) $${I(5)} \\times ${I("□")}$도 120이 되어야 해요.`,
        },
        { type: "math", tex: "\\begin{gathered} 5 \\times □ = 4 \\times 30 = 120 \\\\ \\Longrightarrow\\quad □ = 120 \\div 5 = 24 \\end{gathered}" },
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
      id: "why-where-used",
      question: "비례식은 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "'이만큼일 때 저만큼이면, 이만큼일 때는?'을 구할 때마다 써요. 4인분 재료로 6인분을 만들 때, 지도에서 잰 거리로 실제 거리를 알아낼 때, 사진을 같은 모양으로 크게 뽑을 때 모두 비례식이 숨어 있어요.",
        },
      ],
      children: [
        {
          id: "why-just-times",
          question: "그냥 '몇 배'로 생각하면 안 돼요?",
          answer: [
            {
              type: "text",
              md: "돼요. 비례식은 바로 그 '몇 배' 생각을 식으로 쓴 거예요. $3 : 4 = □ : 12$에서 4가 12로 3배이니 □도 $3 \\times 3 = 9$예요. 다만 $4 : 6 = 10 : □$처럼 몇 배인지(2.5배) 잘 안 보일 때는 외항의 곱과 내항의 곱을 쓰면 편해요.",
            },
          ],
          leadsTo: "e6-ratio-properties",
        },
      ],
    },
    {
      id: "why-cross-equal",
      question: "왜 외항의 곱과 내항의 곱이 같아요?",
      answer: [
        {
          type: "text",
          md: "비례식 $2 : 3 = 8 : 12$에서 뒤의 비는 앞의 비의 두 항에 4를 곱한 것이에요. 외항의 곱은 $2 \\times (3 \\times 4)$, 내항의 곱은 $3 \\times (2 \\times 4)$예요. 둘 다 2, 3, 4를 한 번씩 곱한 것이라 같아요. 2단계의 칸 그림으로 보면 두 곱 모두 '2 × 3 = 6칸 묶음이 4개'예요.",
        },
      ],
      children: [
        {
          id: "why-converse",
          question: "곱이 같으면 언제나 비례식이에요?",
          answer: [
            {
              type: "text",
              md: "네, 0이 아닌 수들이라면 그래요. $2 \\times 9 = 3 \\times 6 = 18$이니 $2 : 3 = 6 : 9$는 비례식이에요. 실제로 두 비율이 $\\frac{2}{3}$와 $\\frac{6}{9}$으로 같아요. 그래서 곱을 비교하면 비율을 구하지 않고도 비례식인지 알 수 있어요.",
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
          md: "등호는 '양쪽의 값이 같다'는 뜻이에요. 비례식에서 같은 것은 두 비의 **비율**이에요. $2 : 3$과 $4 : 6$은 수는 달라도 비율 $\\frac{2}{3}$가 같으니 등호로 이어요.",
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
        explain: "$4 \\times □ = 6 \\times 10 = 60$이니 $□ = 15$예요. 두 비율도 $\\frac{4}{6} = \\frac{10}{15} = \\frac{2}{3}$로 같아요.",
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
        explain: "$1 : 25000 = 6 : □$에서 $□ = 150000$, 곧 150000 cm예요. 100 cm = 1 m이니 150000 cm = 1500 m = **1.5 km**예요.",
      },
    },
  ],

  outro: [
    {
      scene: "outdoors",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "junho", mood: "happy", pose: "point" }],
      prop: { item: "map", label: "10 cm → 15 km" },
      lines: [
        { who: "minseo", text: "2\u00a0cm가 5개니까 3\u00a0km도 5개, 15\u00a0km! 1을 더하는 게 아니었어." },
        { who: "junho", text: "11 km보다 훨씬 멀구나!" },
      ],
    },
    {
      scene: "outdoors",
      actors: [{ who: "doyun", mood: "worried", pose: "think" }, { who: "harin", mood: "happy" }],
      lines: [
        { who: "doyun", text: "15\u00a0km면 걸어가긴 무리야. 자전거 빌리자!" },
        { who: "harin", text: "$2 : 3 = 10 : 15$처럼 쓴 식이 비례식이래." },
      ],
    },
  ],

  summary: {
    picture: { anim: "E6MapScaleWalk" },
    tex: "\\begin{gathered} 2 : 3 = 10 : 15 \\\\ 2 \\times 15 = 3 \\times 10 \\end{gathered}",
    line: "비율이 같은 두 비를 등호로 이은 식이 비례식이에요. 외항의 곱과 내항의 곱은 같아요.",
  },
};

export default lesson;
