/**
 * 초6 분수의 나눗셈 ③: 분수의 나눗셈을 분수의 곱셈(역수)으로.
 * 위젯: ReciprocalBars(한 칸 → 한 통 가득), E6FracDivReciprocal(1을 만드는 짝), FractionMeasurer(통분 방법과 견주기)
 * 레슨 내내 한 그림: "통의 몇 칸을 채운 양 → ÷(칸 수)로 한 칸 → ×(통 칸 수)로 한 통 가득".
 * 색: 채운 양(나누어지는 수) = 주황(strand-number), 칸 수(나누는 수와 그 역수) = 보라(strand-algebra). 수식에서도 같은 색.
 */
import type { Lesson } from "@/content/types";
import type { ReciprocalBarsState } from "@/widgets/ReciprocalBars";

const recip = (s: unknown): ReciprocalBarsState | null =>
  s && typeof s === "object" && "perOne" in s && Array.isArray((s as ReciprocalBarsState).perOne) ? (s as ReciprocalBarsState) : null;

// 위젯 색 토큰과 같은 색(globals.css의 --color-strand-number / --color-strand-algebra)
const O = (t: string) => `\\textcolor{#d97706}{${t}}`;
const P = (t: string) => `\\textcolor{#7c3aed}{${t}}`;
// E6FracDivReciprocal의 '곱하는 수'(②·③ 줄) = 파랑(--color-strand-function)
const B = (t: string) => `\\textcolor{#2563eb}{${t}}`;

const lesson: Lesson = {
  conceptId: "e6-reciprocal-division",

  hook: {
    title: "설탕 한 통은 몇 kg일까요?",
    comic: [
      {
        scene: "kitchen",
        narration: "쿠키 굽는 날",
        actors: [{ who: "doyun", mood: "happy" }, { who: "minseo", mood: "neutral" }],
        prop: { item: "scale", count: 1, label: "설탕 $\\frac{3}{4}$ kg" },
        lines: [{ who: "doyun", text: "설탕 $\\frac{3}{4}$ kg을 통에 부었더니 $\\frac{2}{5}$만 찼어." }],
      },
      {
        scene: "kitchen",
        actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "minseo", mood: "surprised" }],
        lines: [
          { who: "junho", text: "통의 $\\frac{2}{5}$니까 곱하기! $\\frac{3}{4} \\times \\frac{2}{5} = \\frac{3}{10}$ kg이야." },
          { who: "minseo", text: "가득 채운 통이 지금보다 가볍다고?" },
        ],
      },
      {
        scene: "kitchen",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "pago", pose: "peek", mood: "thinking" }],
        lines: [
          { who: "harin", text: "그럼 $\\frac{2}{5}$로 나눠야 하나? 분수로는 어떻게 나눠?" },
          { who: "pago", text: "통을 가득 채우면 설탕은 몇 kg일까요?" },
        ],
      },
    ],
    md: "아래 통의 **주황 칸**이 지금 부은 설탕이에요. 단계를 하나씩 눌러 한 칸, 그다음 통 가득을 구해 보세요.",
    widget: { widget: "ReciprocalBars", params: { a: 3, b: 4, c: 2, d: 5, lock: ["a", "b", "c", "d"] } },
  },

  steps: [
    {
      id: "one-part-then-whole",
      title: "한 칸을 구하고, 가득 채우기",
      blocks: [
        {
          type: "widget",
          widget: "ReciprocalBars",
          params: { a: 3, b: 4, c: 2, d: 5 },
          caption: "①→②→③을 차례로 눌러 보세요. 보라 테두리가 무엇을 구하는지 따라가 보세요.",
        },
        {
          type: "text",
          md: "통을 5칸으로 나누면 설탕은 그중 **주황 2칸**을 채우고 있어요.\n① **2칸**에 $\\frac{3}{4}$ kg → ② **1칸**에는 $\\frac{3}{4} \\div 2$ → ③ **5칸**(통 가득)에는 그 5배.\n채운 칸 수와 통 칸 수를 바꿔도 늘 '÷(채운 칸 수), ×(통 칸 수)'예요.",
        },
        { type: "math", tex: `\\begin{aligned} ${O("\\tfrac{3}{4}")} \\div ${P("\\tfrac{2}{5}")} &= ${O("\\tfrac{3}{4}")} \\div ${P("2")} \\times ${P("5")} \\\\ &= \\frac{3}{8} \\times 5 = \\frac{15}{8} = 1\\frac{7}{8} \\end{aligned}` },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "물 $\\frac{2}{3}$ L가 병의 $\\frac{4}{7}$를 채웠어요. 병 하나 가득이면 몇 L일까요?",
            answer: 7 / 6,
            unit: "L",
            hints: ["먼저 병의 $\\frac{1}{7}$, 곧 한 칸에 든 물을 구해요: $\\frac{2}{3} \\div 4$", "한 칸의 7배가 병 가득이에요."],
            explain: "한 칸은 $\\frac{2}{3} \\div 4 = \\frac{2}{12} = \\frac{1}{6}$ L이고, 7칸이면 $\\frac{1}{6} \\times 7 = \\frac{7}{6} = 1\\frac{1}{6}$ L예요. 식으로는 $\\frac{2}{3} \\div \\frac{4}{7} = \\frac{2}{3} \\times \\frac{7}{4} = \\frac{14}{12} = \\frac{7}{6}$이에요.",
          },
        },
        {
          type: "anim",
          anim: "E6SugarTinFlip",
          caption: "통의 한 칸을 구하고 다섯 칸을 채우는 동안, 식의 2와 5가 어디로 가는지 보세요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$\\div \\frac{2}{5}$는 '**2로 나누고 5를 곱하기**'와 같아요. 나누는 분수의 분자로 나누고, 분모를 곱해요.",
        },
      ],
    },
    {
      id: "reciprocal",
      title: "뒤집은 수: 역수",
      blocks: [
        {
          type: "widget",
          widget: "E6FracDivReciprocal",
          params: { c: 2, d: 5, p: 1, q: 1 },
          caption: "보라 막대 2/5에 무엇을 곱하면 딱 1이 될까요? 먼저 '곱하는 수의 분모'를 2로 해 보세요(② 줄에 한 칸이 생겨요). 그다음 '곱하는 수의 분자'를 올려 맨 아래 파란 막대를 점선 1에 맞춰 보세요.",
        },
        {
          type: "text",
          md: "② **÷2**로 보라 막대를 둘로 나누면 진한 파랑 한 몫이 $\\frac{1}{5}$(한 칸)이에요. ③ **×5**로 그 한 칸을 5개 이어 붙이면 딱 1이에요. 1단계의 '2로 나누고 5를 곱하기'와 같은 일이고, 한 번에 쓰면 '$\\frac{5}{2}$를 곱하기'예요.",
        },
        { type: "math", tex: `\\div ${B("2")} \\times ${B("5")} = \\times ${B("\\frac{5}{2}")}` },
        {
          type: "text",
          md: "$\\frac{2}{5}$와 $\\frac{5}{2}$처럼 **곱해서 1이 되는 두 수**를 서로의 **역수**라고 해요. '1을 만드는 짝'이에요. 분수의 분자와 분모를 **뒤집으면** 역수가 돼요. 위젯에서 처음 분수를 바꿔 다른 짝도 찾아보세요.",
        },
        { type: "math", tex: "\\frac{2}{5} \\times \\frac{5}{2} = \\frac{10}{10} = 1 \\qquad 3 \\times \\frac{1}{3} = 1" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\frac{3}{7}$의 역수는 무엇일까요?",
            choices: ["$\\frac{3}{7}$", "$\\frac{7}{3}$", "$\\frac{4}{7}$", "$\\frac{1}{7}$"],
            answer: 1,
            hints: ["분자와 분모를 바꿔 보세요.", "곱해서 1이 되는지 확인해 보세요."],
            explain: "$\\frac{3}{7}$의 분자와 분모를 바꾸면 $\\frac{7}{3}$이에요. $\\frac{3}{7} \\times \\frac{7}{3} = \\frac{21}{21} = 1$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "역수",
          md: "두 수를 곱해서 **1**이 되면 서로 역수예요. $\\frac{\\blacktriangle}{\\bullet}$의 역수는 $\\frac{\\bullet}{\\blacktriangle}$, 자연수 5의 역수는 $\\frac{1}{5}$이에요.",
        },
      ],
    },
    {
      id: "multiply-by-reciprocal",
      title: "나눗셈을 곱셈으로 바꾸기",
      blocks: [
        {
          type: "widget",
          widget: "ReciprocalBars",
          params: { a: 5, b: 6, c: 3, d: 4, name: "물", unit: "L", container: "병" },
          caption: "물 5/6 L가 병의 3/4을 채웠어요. ①→②→③을 눌러 보고, ③단계의 식에서 ÷가 ×로 바뀌는 곳을 찾아보세요.",
        },
        {
          type: "text",
          md: "③단계 식에 '$\\div 3 \\times 4$'가 '$\\times \\frac{4}{3}$'로 바뀌어 있어요. 그래서 어떤 분수로 나누든 **나누는 수의 역수를 곱하면** 돼요. ÷를 ×로 바꾸고, **나누는 수만** 뒤집어요.",
        },
        { type: "math", tex: `${O("\\frac{5}{6}")} \\div ${P("\\frac{3}{4}")} = ${O("\\frac{5}{6}")} \\times ${P("\\frac{4}{3}")} = \\frac{10}{9}` },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\frac{5}{6} \\div \\frac{3}{4}$을 계산해 보세요.",
            answer: 10 / 9,
            hints: ["$\\frac{3}{4}$의 역수를 곱해요.", "$\\frac{5}{6} \\times \\frac{4}{3}$를 계산하고 약분해요."],
            explain: "$\\frac{5}{6} \\div \\frac{3}{4} = \\frac{5}{6} \\times \\frac{4}{3} = \\frac{20}{18} = \\frac{10}{9} = 1\\frac{1}{9}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "뒤집는 것은 **나누는 수(÷ 뒤의 수)**뿐이에요. 앞의 수를 뒤집거나, 뒤집고 나서 ÷를 ×로 바꾸지 않는 실수가 많아요.\n$\\frac{5}{6} \\div \\frac{3}{4} \\neq \\frac{6}{5} \\times \\frac{3}{4}$, $\\frac{5}{6} \\div \\frac{3}{4} \\neq \\frac{5}{6} \\div \\frac{4}{3}$",
        },
      ],
    },
    {
      id: "same-as-common",
      title: "통분하는 방법과 같은 답일까?",
      blocks: [
        {
          type: "widget",
          widget: "FractionMeasurer",
          params: { a: 2, b: 3, c: 3, d: 4, copies: 1, common: true, lock: ["a", "b", "c", "d"] },
          caption: "앞 개념의 '컵으로 덜어 내기' 그림이에요. 물 2/3 L를 3/4 L 컵으로 덜어요. 같은 크기 조각(1/12)으로 보면 몇 조각 안에 몇 조각이 들어가나요?",
        },
        {
          type: "text",
          md: "$\\frac{2}{3} \\div \\frac{3}{4}$을 두 방법으로 계산해 봐요. 컵 $\\frac{3}{4}$ L가 물 $\\frac{2}{3}$ L보다 커서 한 번도 다 못 채워요.",
        },
        { type: "math", tex: "\\text{통분: } \\frac{8}{12} \\div \\frac{9}{12} = 8 \\div 9 = \\frac{8}{9}" },
        { type: "math", tex: "\\text{역수: } \\frac{2}{3} \\times \\frac{4}{3} = \\frac{8}{9}" },
        {
          type: "text",
          md: "통분할 때 분자는 $2 \\times 4$와 $3 \\times 3$이 되었어요. 결국 $(2 \\times 4) \\div (3 \\times 3)$을 계산한 거예요. 역수를 곱해도 분자에 $2 \\times 4$, 분모에 $3 \\times 3$이 와요. **같은 계산을 다른 순서로 한 것**이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\frac{3}{5} \\div \\frac{9}{10}$를 계산해 보세요. 어느 방법을 써도 좋아요.",
            answer: 2 / 3,
            hints: ["역수를 곱하면 $\\frac{3}{5} \\times \\frac{10}{9}$이에요.", "곱하기 전에 약분하면 편해요: 3과 9, 5와 10."],
            explain: "$\\frac{3}{5} \\times \\frac{10}{9} = \\frac{30}{45} = \\frac{2}{3}$이에요. 통분하면 $\\frac{6}{10} \\div \\frac{9}{10} = 6 \\div 9 = \\frac{2}{3}$로 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "통분해서 분자끼리 나누는 방법과 역수를 곱하는 방법은 **언제나 같은 답**이에요. 역수를 곱하면 통분하지 않아도 되고, 곱하기 전에 약분할 수도 있어서 빨라요.",
        },
      ],
    },
    {
      id: "naturals-and-mixed",
      title: "자연수·대분수도 한 가지 방법으로",
      blocks: [
        {
          type: "widget",
          widget: "ReciprocalBars",
          params: { a: 4, b: 1, c: 2, d: 3 },
          caption: "설탕 4 kg이 통의 2/3을 채웠어요. ①→②→③을 눌러 한 통 가득을 구해 보세요.",
        },
        {
          type: "text",
          md: "③단계 식은 $4 \\div \\frac{2}{3} = 4 \\times \\frac{3}{2} = 6$이에요. 나누어지는 수가 자연수여도 방법은 같아요. 자연수는 분모가 1인 분수로, 대분수는 **가분수로 바꾼 뒤** 나누는 수의 역수를 곱해요.",
        },
        { type: "math", tex: "2\\frac{1}{4} \\div 1\\frac{1}{2} = \\frac{9}{4} \\times \\frac{2}{3} = \\frac{3}{2}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$1\\frac{3}{5} \\div \\frac{2}{3}$를 계산해 보세요.",
            answer: 12 / 5,
            hints: ["$1\\frac{3}{5}$을 가분수로 바꿔요.", "$\\frac{8}{5} \\times \\frac{3}{2}$을 계산해요."],
            explain: "$1\\frac{3}{5} = \\frac{8}{5}$이니 $\\frac{8}{5} \\times \\frac{3}{2} = \\frac{24}{10} = \\frac{12}{5} = 2\\frac{2}{5}$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "대분수는 **가분수로 바꾼 다음** 뒤집어요. $1\\frac{1}{2}$의 역수는 $\\frac{3}{2}$을 뒤집은 $\\frac{2}{3}$이에요. $1\\frac{2}{1}$처럼 분수 부분만 뒤집으면 안 돼요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "(자연수) ÷ (자연수), (분수) ÷ (자연수), (분수) ÷ (분수) 모두 '**나누는 수의 역수를 곱한다**' 하나로 계산할 수 있어요. $\\frac{3}{4} \\div 2 = \\frac{3}{4} \\times \\frac{1}{2}$도 같은 규칙이에요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-flip",
      question: "왜 분수의 나눗셈은 뒤집어서 곱해요?",
      answer: [
        {
          type: "text",
          md: "$\\div \\frac{2}{5}$는 '$\\frac{2}{5}$만큼에 이만큼이면 **1만큼에는** 얼마?'를 구하는 일이에요. 먼저 2로 나눠 $\\frac{1}{5}$만큼(한 칸)을 구하고, 5를 곱해 1만큼(다섯 칸)을 구해요. '÷2, ×5'를 한 번에 쓰면 $\\times \\frac{5}{2}$, 곧 뒤집어서 곱하기예요.",
        },
      ],
      children: [
        {
          id: "why-find-one",
          question: "나눗셈이 왜 '1만큼에 얼마'를 구하는 거예요?",
          answer: [
            {
              type: "text",
              md: "자연수로 생각해 봐요. 사탕 6개가 2봉지에 들어 있으면 1봉지에는 $6 \\div 2 = 3$개예요. '2만큼에 6이면 1만큼에 3'이죠. 분수로 나눌 때도 똑같이 '나누는 수만큼에 나누어지는 수가 있으면, 1만큼에는?'을 묻는 거예요.",
            },
          ],
          leadsTo: "e6-fraction-div-natural",
        },
        {
          id: "why-same-as-common",
          question: "통분해서 나누는 방법이랑 정말 같은 답이 나와요?",
          answer: [
            {
              type: "text",
              md: "네. $\\frac{2}{3} \\div \\frac{3}{4}$을 12로 통분하면 $\\frac{2 \\times 4}{12} \\div \\frac{3 \\times 3}{12}$이라 분자끼리 나누면 $\\frac{2 \\times 4}{3 \\times 3}$이에요. 역수를 곱한 $\\frac{2}{3} \\times \\frac{4}{3}$도 $\\frac{2 \\times 4}{3 \\times 3}$이에요. 어떤 분수로 해 봐도 이렇게 같은 식이 나와요.",
            },
          ],
          leadsTo: "e6-fraction-division",
        },
      ],
    },
    {
      id: "why-product-one",
      question: "역수끼리 곱하면 왜 1이에요?",
      answer: [
        {
          type: "text",
          md: "분자와 분모를 바꿨으니, 곱하면 분자의 곱과 분모의 곱이 **같은 수**가 돼요. $\\frac{2}{5} \\times \\frac{5}{2} = \\frac{2 \\times 5}{5 \\times 2} = \\frac{10}{10} = 1$. 분자와 분모가 같은 분수는 1이에요.",
        },
      ],
      children: [
        {
          id: "why-zero-reciprocal",
          question: "0의 역수는 뭐예요?",
          answer: [
            {
              type: "text",
              md: "없어요. 0에 어떤 수를 곱해도 0이라서, 곱해서 1이 되는 수를 찾을 수 없어요. 그래서 '0으로 나누기'도 역수를 곱하는 방법으로 바꿀 수 없어요. 0으로 나누지 않기로 하는 까닭 가운데 하나예요.",
            },
          ],
          leadsTo: "e6-fraction-multiplication",
        },
      ],
    },
    {
      id: "why-not-first",
      question: "앞의 수를 뒤집으면 왜 안 돼요?",
      answer: [
        {
          type: "text",
          md: "뒤집는 까닭은 **나누는 수를 1로 만들기** 위해서예요. 나누는 수 $\\frac{2}{5}$에 $\\frac{5}{2}$를 곱하면 1이 되죠. 나누어지는 수는 상관이 없어요. $\\frac{3}{4} \\div \\frac{2}{5}$를 $\\frac{4}{3} \\times \\frac{2}{5} = \\frac{8}{15}$로 하면 답이 완전히 달라져요.",
        },
      ],
      children: [
        {
          id: "why-order-matters",
          question: "나눗셈은 왜 순서를 바꾸면 답이 달라져요?",
          answer: [
            {
              type: "text",
              md: "'6을 2로 나누기'와 '2를 6으로 나누기'는 다른 이야기예요. $6 \\div 2 = 3$이지만 $2 \\div 6 = \\frac{2}{6} = \\frac{1}{3}$이에요. 두 몫은 서로 역수예요. 곱셈은 순서를 바꿔도 같지만 나눗셈은 그렇지 않아요.",
            },
          ],
          leadsTo: "e6-fraction-div-natural",
        },
      ],
    },
    {
      id: "why-natural-too",
      question: "자연수로 나눌 때도 뒤집어 곱해도 돼요?",
      answer: [
        {
          type: "text",
          md: "돼요. 자연수 2는 $\\frac{2}{1}$이고 역수는 $\\frac{1}{2}$이에요. $\\frac{3}{4} \\div 2 = \\frac{3}{4} \\times \\frac{1}{2} = \\frac{3}{8}$. 앞에서 배운 '÷(자연수)는 ×(단위분수)'가 사실 이 규칙의 한 경우였어요.",
        },
      ],
      children: [
        {
          id: "why-unit-fraction",
          question: "그럼 1/3로 나누는 건 3을 곱하는 거예요?",
          answer: [
            {
              type: "text",
              md: "맞아요! $\\frac{1}{3}$의 역수는 3이에요. '2 L를 $\\frac{1}{3}$ L씩 담으면 몇 컵?'은 1 L마다 3컵이니 $2 \\times 3 = 6$컵이에요. 몇 번 들어가나로 봐도, 역수로 봐도 같아요.",
            },
          ],
          leadsTo: "e6-fraction-division",
        },
      ],
    },
    {
      id: "why-where-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "'**이만큼에 얼마면, 1만큼에는 얼마?**'를 물을 때마다 써요. 페인트 $\\frac{4}{5}$ L로 벽 $2\\frac{2}{3}$ m²를 칠했다면 1 L로는? $\\frac{2}{3}$시간에 책 20쪽을 읽었다면 1시간에는? 모두 분수로 나누는 계산이고, 역수를 곱하면 한 번에 풀려요.",
        },
        {
          type: "callout",
          tone: "story",
          md: "중학교에서 배우는 수(유리수)의 나눗셈도 '나누는 수의 역수를 곱한다'로 계산해요. 지금 배우는 규칙이 그대로 이어져요.",
        },
      ],
      children: [
        {
          id: "why-not-always-common",
          question: "통분해서 나누는 방법만 알면 안 돼요?",
          answer: [
            {
              type: "text",
              md: "그래도 답은 맞아요. 하지만 분모가 크면 통분이 힘들어요. 역수를 곱하면 통분할 필요가 없고, 곱하기 전에 약분도 할 수 있어서 계산이 짧아져요.",
            },
          ],
          leadsTo: "e6-fraction-division",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "reciprocal-mixed",
      title: "대분수의 역수",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$1\\frac{2}{3}$의 역수는 무엇일까요?",
        choices: ["$\\frac{3}{5}$", "$1\\frac{3}{2}$", "$\\frac{3}{2}$", "$\\frac{5}{3}$"],
        answer: 0,
        hints: ["먼저 대분수를 가분수로 바꿔요."],
        explain: "$1\\frac{2}{3} = \\frac{5}{3}$이니 역수는 $\\frac{3}{5}$이에요. $\\frac{5}{3} \\times \\frac{3}{5} = 1$로 확인할 수 있어요.",
      },
    },
    {
      id: "seven-eighths",
      title: "역수를 곱해 계산하기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\frac{7}{8} \\div \\frac{7}{12}$을 계산해 보세요.",
        answer: 3 / 2,
        hints: ["$\\frac{7}{12}$의 역수를 곱해요."],
        explain: "$\\frac{7}{8} \\times \\frac{12}{7} = \\frac{84}{56} = \\frac{3}{2} = 1\\frac{1}{2}$이에요. 곱하기 전에 7끼리, 12와 8을 4로 약분하면 $\\frac{3}{2}$이 바로 나와요.",
      },
    },
    {
      id: "find-divisor",
      title: "한 통이 1과 8분의 7 kg이 되려면",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "설탕 $\\frac{3}{4}$ kg이 통의 몇 분의 몇을 채웠더니, 통 하나 가득이면 $\\frac{15}{8}$ kg이었어요. 통에서 **채운 부분**을 알맞게 정해 보세요.",
        widget: "ReciprocalBars",
        params: { a: 3, b: 4, c: 1, d: 2, stage: 2, lock: ["a", "b"] },
        goal: (s) => {
          const r = recip(s);
          return !!r && r.a === 3 && r.b === 4 && r.perOne[0] * 8 === r.perOne[1] * 15;
        },
        hints: ["$\\frac{3}{4} \\div \\square = \\frac{15}{8}$이에요. 통 가득이 $\\frac{3}{4}$의 몇 배인가요?", "$\\frac{15}{8} \\div \\frac{3}{4} = \\frac{5}{2}$배예요. 채운 부분은 통의 몇 분의 몇일까요?"],
        explain: "통 가득은 $\\frac{3}{4}$의 $\\frac{5}{2}$배이니, 채운 부분은 그 역수인 $\\frac{2}{5}$예요. 확인: $\\frac{3}{4} \\div \\frac{2}{5} = \\frac{3}{4} \\times \\frac{5}{2} = \\frac{15}{8}$. 10칸 중 4칸이어도 크기가 같아서 맞아요.",
      },
    },
    {
      id: "paint",
      title: "페인트 1 L로 칠하는 넓이",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "페인트 $\\frac{4}{5}$ L로 벽 $2\\frac{2}{3}$ m²를 칠했어요. 페인트 1 L로는 벽을 몇 m² 칠할 수 있을까요?",
        answer: 10 / 3,
        unit: "m²",
        hints: ["$\\frac{4}{5}$ L에 $2\\frac{2}{3}$ m²이면 1 L에는? 넓이를 페인트 양으로 나눠요.", "$2\\frac{2}{3} \\div \\frac{4}{5} = \\frac{8}{3} \\times \\frac{5}{4}$"],
        explain: "$2\\frac{2}{3} \\div \\frac{4}{5} = \\frac{8}{3} \\times \\frac{5}{4} = \\frac{40}{12} = \\frac{10}{3} = 3\\frac{1}{3}$ m²예요.",
      },
    },
    {
      id: "wrong-divide",
      title: "잘못 계산한 수 바로잡기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "어떤 수에 $\\frac{3}{4}$을 곱해야 할 것을 잘못하여 $\\frac{3}{4}$으로 나누었더니 $2\\frac{2}{3}$이 되었어요. 바르게 계산한 값은 얼마일까요?",
        answer: 3 / 2,
        hints: ["먼저 어떤 수를 구해요. 나눗셈을 거꾸로 하면 곱셈이에요.", "어떤 수 $= 2\\frac{2}{3} \\times \\frac{3}{4}$"],
        explain: "어떤 수는 $2\\frac{2}{3} \\times \\frac{3}{4} = \\frac{8}{3} \\times \\frac{3}{4} = 2$예요. 바르게 계산하면 $2 \\times \\frac{3}{4} = \\frac{3}{2} = 1\\frac{1}{2}$이에요.",
      },
    },
    {
      id: "bigger-quotient",
      title: "몫이 더 커지는 수",
      level: 3,
      question: {
        kind: "choice",
        prompt: "$\\frac{4}{5} \\div \\square$의 몫이 $\\frac{4}{5}$보다 **커지는** 수는 무엇일까요?",
        choices: ["$\\frac{5}{4}$", "$1$", "$\\frac{7}{8}$", "$\\frac{3}{2}$"],
        answer: 2,
        hints: ["$\\div \\square$는 $\\square$의 역수를 곱하는 것이에요.", "역수가 1보다 커야 곱했을 때 커져요. 역수가 1보다 크려면 □는?"],
        explain: "$\\div \\frac{7}{8}$은 $\\times \\frac{8}{7}$이고 $\\frac{8}{7}$은 1보다 커서 몫이 커져요. 1로 나누면 그대로, $\\frac{5}{4}$와 $\\frac{3}{2}$으로 나누면 역수가 1보다 작아 몫이 작아져요.",
      },
    },
  ],

  outro: [
    {
      scene: "kitchen",
      actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised" }],
      prop: { item: "paper", label: "$\\frac{3}{4} \\div \\frac{2}{5} = \\frac{15}{8}$" },
      lines: [
        { who: "harin", text: "한 칸이 $\\frac{3}{8}$ kg이니 다섯\u00a0칸이면 $\\frac{15}{8}$ kg이야." },
        { who: "junho", text: "$\\frac{3}{10}$이 아니라 $1\\frac{7}{8}$ kg! 가득 채우니 더 무겁네." },
      ],
    },
    {
      scene: "kitchen",
      actors: [{ who: "doyun", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [{ who: "pago", text: "$\\div \\frac{2}{5}$는 $\\times \\frac{5}{2}$와 같아요. 나누는\u00a0분수를 뒤집어 곱했어요." }],
    },
  ],
  summary: {
    picture: { anim: "E6SugarTinFlip" },
    tex: "\\frac{\\blacktriangle}{\\blacksquare} \\div \\frac{\\bullet}{\\bigstar} = \\frac{\\blacktriangle}{\\blacksquare} \\times \\frac{\\bigstar}{\\bullet}",
    line: "분수로 나누기는 나누는 수의 역수를 곱하는 것과 같아요. 나누는 수만 뒤집어요.",
  },
};

export default lesson;
