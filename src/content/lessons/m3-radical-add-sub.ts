/**
 * 근호를 포함한 식의 덧셈과 뺄셈(중3).
 * 위젯: RadicalRodTrack(√2, √3, √8 … 길이의 막대를 이어 붙여 같은 근호끼리 모으기)
 * 분배법칙까지만 쓴다. (a+√b)² 같은 곱셈 공식은 다항식의 곱셈 단원 몫이라 다루지 않는다.
 */
import type { Lesson } from "@/content/types";
import type { RadicalRodTrackState } from "@/widgets/RadicalRodTrack";

const track = (s: unknown): RadicalRodTrackState | null => (s && typeof s === "object" && "coeffs" in s && "matches" in s ? (s as RadicalRodTrackState) : null);

const lesson: Lesson = {
  conceptId: "m3-radical-add-sub",

  hook: {
    title: "√2 + √3 = √5일까?",
    comic: [
      {
        scene: "classroom",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }],
        prop: { item: "paper", label: "$\\sqrt{2} \\times \\sqrt{3} = \\sqrt{6}$" },
        lines: [{ who: "minseo", text: "곱셈은 근호 안끼리 곱하면 됐지." }],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "doyun", mood: "happy" }],
        prop: { item: "paper", label: "$\\sqrt{2} + \\sqrt{3} = \\sqrt{5}$" },
        lines: [
          { who: "junho", text: "덧셈도 근호 안끼리 더하면 끝!" },
          { who: "doyun", text: "오, 곱셈이랑 규칙이 똑같아서 깔끔하네." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "pago", pose: "peek", mood: "thinking" }],
        lines: [
          { who: "harin", text: "곱셈에서 되는 게 덧셈에서도 될까?" },
          { who: "pago", text: "$\\sqrt{2} + \\sqrt{3}$, 정말 $\\sqrt{5}$와 같을까요?" },
        ],
      },
    ],
    md: "아래에 길이가 $\\sqrt{2}$인 막대와 $\\sqrt{3}$인 막대를 이어 붙여 두었어요. 위의 $\\sqrt{5}$ 막대와 길이를 견줘 보세요.",
    widget: { widget: "RadicalRodTrack", params: { rods: [2, 3], start: [2, 3], compare: 5, maxLength: 4 } },
  },

  steps: [
    {
      id: "like-terms",
      title: "같은 근호끼리 모으기",
      blocks: [
        {
          type: "text",
          md: "$\\sqrt{2}$ 막대 세 개와 $\\sqrt{3}$ 막대 두 개를 섞어서 이어 붙여 보세요. 맨 아래 줄은 같은 근호끼리 모아서 다시 그린 거예요.",
        },
        {
          type: "widget",
          widget: "RadicalRodTrack",
          params: { rods: [2, 3], maxLength: 8 },
          caption: "√2 막대끼리, √3 막대끼리 몇 개씩 모였나요? 더 줄일 수 있나요?",
        },
        {
          type: "text",
          md: "$\\sqrt{2}$를 문자 $x$처럼 생각하면 $2x + 3x = 5x$인 것처럼 $2\\sqrt{2} + 3\\sqrt{2} = 5\\sqrt{2}$예요. 하지만 $\\sqrt{2}$와 $\\sqrt{3}$은 $x$와 $y$처럼 서로 다른 것이라 $3\\sqrt{2} + 2\\sqrt{3}$은 더 간단히 할 수 없어요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$4\\sqrt{3} + 2\\sqrt{3} - \\sqrt{3} = \\square\\sqrt{3}$일 때 $\\square$에 알맞은 수를 구해 보세요.",
            answer: 5,
            hints: ["$4x + 2x - x$를 계산하듯 해 보세요."],
            explain: "$4\\sqrt{3} + 2\\sqrt{3} - \\sqrt{3} = (4 + 2 - 1)\\sqrt{3} = 5\\sqrt{3}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "근호 안의 수가 같으면 동류항처럼 계산해요.\n\n$m\\sqrt{a} + n\\sqrt{a} = (m + n)\\sqrt{a}$, $\\quad m\\sqrt{a} - n\\sqrt{a} = (m - n)\\sqrt{a}$ ($a > 0$)",
        },
      ],
    },
    {
      id: "not-merge",
      title: "√2 + √3은 √5가 아니에요",
      blocks: [
        {
          type: "text",
          md: "도입의 막대를 다시 봐요. $\\sqrt{2} + \\sqrt{3}$ 막대는 $\\sqrt{5}$ 막대보다 분명히 길어요. 막대를 더 붙이거나 지우면서 비교 막대와 견줘 보세요.",
        },
        {
          type: "widget",
          widget: "RadicalRodTrack",
          params: { rods: [2, 3], start: [2, 3], compare: 5, maxLength: 6 },
          caption: "√2 + √3의 길이는 약 얼마인가요? √5는요?",
        },
        {
          type: "anim",
          anim: "M3RootSumTriangle",
          caption: "두 막대를 직각으로 세우면 빗변이 √5예요. 꺾인 길과 곧은 빗변을 견줘 보세요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} \\sqrt{2} + \\sqrt{3} \\approx 1.414 + 1.732 = 3.146 \\\\ \\sqrt{5} \\approx 2.236 \\end{gathered}",
        },
        {
          type: "check",
          key: "not-merge.3",
          question: {
            kind: "choice",
            prompt: "다음 가운데 옳은 것은 어느 것일까요?",
            choices: ["$\\sqrt{2} + \\sqrt{3} = \\sqrt{5}$", "$\\sqrt{9} + \\sqrt{16} = \\sqrt{25}$", "$2\\sqrt{5} - \\sqrt{5} = \\sqrt{5}$", "$\\sqrt{6} - \\sqrt{2} = \\sqrt{4}$"],
            answer: 2,
            hints: ["근호를 벗길 수 있는 식은 직접 계산해 보세요.", "근호 안이 같은 것끼리만 모을 수 있어요."],
            explain: "$\\sqrt{9} + \\sqrt{16} = 3 + 4 = 7$인데 $\\sqrt{25} = 5$라 틀려요. $\\sqrt{2} + \\sqrt{3}$, $\\sqrt{6} - \\sqrt{2}$는 근호 안이 달라 더 간단히 할 수 없어요. $2\\sqrt{5} - \\sqrt{5} = (2 - 1)\\sqrt{5} = \\sqrt{5}$만 옳아요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$\\sqrt{a} + \\sqrt{b} \\ne \\sqrt{a + b}$, $\\;\\sqrt{a} - \\sqrt{b} \\ne \\sqrt{a - b}$예요. 근호 안끼리 더하거나 빼면 안 돼요. 곱셈·나눗셈과 달리, 덧셈·뺄셈은 **근호 안이 같은 것끼리만** 모아요.",
        },
      ],
    },
    {
      id: "simplify-first",
      title: "근호 안을 먼저 간단히",
      blocks: [
        {
          type: "text",
          md: "$\\sqrt{8}$과 $\\sqrt{2}$는 근호 안이 달라 보여요. 그런데 $\\sqrt{8}$ 막대 하나와 $\\sqrt{2}$ 막대 두 개를 나란히 놓아 보면 어떨까요? $\\sqrt{8}$, $\\sqrt{18}$ 막대를 놓고 맨 아래 줄을 보세요.",
        },
        {
          type: "widget",
          widget: "RadicalRodTrack",
          params: { rods: [2, 8, 18], start: [8], maxLength: 8 },
          caption: "√8 막대는 √2 막대 몇 개와 길이가 같나요? √18은요?",
        },
        {
          type: "math",
          tex: "\\begin{gathered} \\sqrt{8} + \\sqrt{18} = 2\\sqrt{2} + 3\\sqrt{2} \\\\ = 5\\sqrt{2} \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\sqrt{12} + \\sqrt{27} = \\square\\sqrt{3}$일 때 $\\square$에 알맞은 수를 구해 보세요.",
            answer: 5,
            hints: ["$12 = 2^2 \\times 3$, $27 = 3^2 \\times 3$이에요."],
            explain: "$\\sqrt{12} = 2\\sqrt{3}$, $\\sqrt{27} = 3\\sqrt{3}$이므로 $2\\sqrt{3} + 3\\sqrt{3} = 5\\sqrt{3}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "근호 안에 제곱인 인수가 있으면 먼저 $a\\sqrt{b}$ 꼴로 바꿔요. 그러면 숨어 있던 **같은 근호**가 드러나서 모을 수 있어요.",
        },
      ],
    },
    {
      id: "subtract",
      title: "뺄셈도 같은 방법으로",
      blocks: [
        {
          type: "text",
          md: "막대를 빼면 그만큼 거꾸로 돌아와요. $\\sqrt{50}$ 막대에서 $\\sqrt{8}$ 막대를 빼 보세요. 남은 길이는 $\\sqrt{2}$ 막대 몇 개인가요?",
        },
        {
          type: "widget",
          widget: "RadicalRodTrack",
          params: { rods: [2, 8, 50], start: [50], subtract: true, maxLength: 8 },
          caption: "√50 − √8을 간단히 하면 무엇인가요?",
        },
        {
          type: "math",
          tex: "\\begin{gathered} \\sqrt{50} - \\sqrt{8} = 5\\sqrt{2} - 2\\sqrt{2} \\\\ = 3\\sqrt{2} \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\sqrt{50} - \\sqrt{18} = \\square\\sqrt{2}$일 때 $\\square$에 알맞은 수를 구해 보세요.",
            answer: 2,
            hints: ["$\\sqrt{50}$과 $\\sqrt{18}$을 각각 $a\\sqrt{2}$ 꼴로 바꿔요."],
            explain: "$\\sqrt{50} = 5\\sqrt{2}$, $\\sqrt{18} = 3\\sqrt{2}$이므로 $5\\sqrt{2} - 3\\sqrt{2} = 2\\sqrt{2}$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "덧셈과 뺄셈의 순서는 늘 같아요. **① 근호 안을 간단히 → ② 근호 안이 같은 것끼리 모으기.**",
        },
      ],
    },
    {
      id: "mixed",
      title: "곱셈·나눗셈이 섞인 식",
      blocks: [
        {
          type: "text",
          md: "곱셈과 나눗셈이 섞여 있으면 수의 계산처럼 **곱셈·나눗셈을 먼저** 해요. 괄호 앞에 근호가 곱해져 있으면 분배법칙을 써요. 분모에 근호가 있으면 유리화해요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} \\sqrt{12} + \\frac{6}{\\sqrt{3}} = 2\\sqrt{3} + \\frac{6\\sqrt{3}}{3} \\\\ = 2\\sqrt{3} + 2\\sqrt{3} = 4\\sqrt{3} \\end{gathered}",
        },
        {
          type: "widget",
          widget: "RadicalRodTrack",
          params: { rods: [3, 12, 27], target: [[4, 3]], maxLength: 8 },
          caption: "목표 길이 4√3을 막대로 만들어 보세요. 몇 가지 방법이 있나요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\sqrt{2}(\\sqrt{8} + \\sqrt{18})$의 값을 구해 보세요.",
            answer: 10,
            hints: ["분배법칙으로 $\\sqrt{2} \\times \\sqrt{8} + \\sqrt{2} \\times \\sqrt{18}$이에요.", "$\\sqrt{16}$과 $\\sqrt{36}$은 얼마인가요?"],
            explain: "$\\sqrt{2}(\\sqrt{8} + \\sqrt{18}) = \\sqrt{16} + \\sqrt{36} = 4 + 6 = 10$이에요. 괄호 안을 먼저 $2\\sqrt{2} + 3\\sqrt{2} = 5\\sqrt{2}$로 모아도 $\\sqrt{2} \\times 5\\sqrt{2} = 5 \\times 2 = 10$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "근호를 포함한 식의 혼합 계산: **① 괄호는 분배법칙으로 풀기 → ② 곱셈·나눗셈 → ③ 근호 안 간단히, 분모 유리화 → ④ 같은 근호끼리 덧셈·뺄셈.**",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-not-root5",
      question: "√2 + √3은 왜 √5가 아니에요?",
      answer: [
        {
          type: "text",
          md: "막대로 재 보면 $\\sqrt{2} + \\sqrt{3} \\approx 3.146$, $\\sqrt{5} \\approx 2.236$으로 길이가 달라요. 직각을 낀 두 변이 $\\sqrt{2}$, $\\sqrt{3}$인 직각삼각형을 생각하면 빗변이 $\\sqrt{(\\sqrt{2})^2 + (\\sqrt{3})^2} = \\sqrt{5}$예요. 빗변 하나는 두 변을 이은 길이보다 짧아요.",
        },
      ],
      children: [
        {
          id: "why-leave-it",
          question: "그럼 √2 + √3은 답을 어떻게 써요?",
          answer: [
            {
              type: "text",
              md: "$\\sqrt{2} + \\sqrt{3}$ 그대로가 답이에요. 이것도 수직선 위의 한 점인 **하나의 실수**예요. $x + y$를 더 줄일 수 없는 것과 같아요. 크기가 궁금하면 어림값 $3.146\\cdots$로 알 수 있어요.",
            },
          ],
          leadsTo: "m3-irrational-real",
        },
      ],
      leadsTo: "m2-pythagorean",
    },
    {
      id: "why-like-letter",
      question: "√2를 왜 문자처럼 다뤄도 돼요?",
      answer: [
        {
          type: "text",
          md: "$2\\sqrt{2} + 3\\sqrt{2}$는 $2 \\times \\sqrt{2} + 3 \\times \\sqrt{2}$예요. 분배법칙에 따라 $(2 + 3) \\times \\sqrt{2} = 5\\sqrt{2}$예요. 분배법칙은 어떤 수에서나 성립하니 $\\sqrt{2}$에서도 성립해요. 문자 $x$로 동류항을 모은 것과 똑같은 원리예요.",
        },
      ],
      children: [
        {
          id: "why-root-times-root",
          question: "그럼 √2 × √2도 문자처럼 (√2)²으로 두면 돼요?",
          answer: [
            {
              type: "text",
              md: "그렇게 써도 되지만 $(\\sqrt{2})^2 = 2$라서 더 간단히 할 수 있어요. 이 점이 문자와 달라요. $x \\times x = x^2$은 더 줄일 수 없지만, 근호는 제곱하면 근호가 벗겨져요.",
            },
          ],
          leadsTo: "m3-square-root",
        },
      ],
      leadsTo: "m1-linear-expression",
    },
    {
      id: "why-simplify-first",
      question: "√8 + √2에서 왜 √8부터 바꿔요?",
      answer: [
        {
          type: "text",
          md: "$\\sqrt{8}$ 속에 $\\sqrt{2}$가 숨어 있기 때문이에요. $\\sqrt{8} = \\sqrt{2^2 \\times 2} = 2\\sqrt{2}$로 바꾸면 $2\\sqrt{2} + \\sqrt{2} = 3\\sqrt{2}$로 모을 수 있어요. 바꾸지 않으면 근호 안이 달라 보여서 모을 수 없는 것처럼 보여요.",
        },
      ],
      children: [
        {
          id: "why-hidden-check",
          question: "숨은 같은 근호가 있는지 어떻게 알아요?",
          answer: [
            {
              type: "text",
              md: "근호 안을 소인수분해해서 제곱인 인수를 모두 꺼내 보면 돼요. 꺼내고 남은 근호 안의 수가 같으면 같은 근호예요. $\\sqrt{12} = 2\\sqrt{3}$과 $\\sqrt{75} = 5\\sqrt{3}$은 둘 다 $\\sqrt{3}$이 남아요.",
            },
          ],
          leadsTo: "m3-radical-mul-div",
        },
      ],
    },
    {
      id: "why-rational-irrational-sum",
      question: "무리수끼리 더하면 늘 무리수예요?",
      answer: [
        {
          type: "text",
          md: "아니에요. $\\sqrt{2}$와 $-\\sqrt{2}$는 둘 다 무리수인데 더하면 $0$이에요. $(3 + \\sqrt{2}) + (1 - \\sqrt{2}) = 4$처럼 유리수가 되기도 해요. 근호 부분이 서로 지워지면 유리수가 남아요.",
        },
      ],
      children: [
        {
          id: "why-rational-plus-irrational",
          question: "유리수와 무리수를 더하면요?",
          answer: [
            {
              type: "text",
              md: "그때는 늘 무리수예요. $2 + \\sqrt{3}$이 유리수 $r$이라면 $\\sqrt{3} = r - 2$도 유리수가 되어야 하는데, $\\sqrt{3}$은 유리수가 아니에요.",
            },
          ],
          leadsTo: "m3-irrational-real",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "like-sum",
      title: "같은 근호끼리",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$5\\sqrt{7} - 2\\sqrt{7} + \\sqrt{7} = \\square\\sqrt{7}$일 때 $\\square$에 알맞은 수를 구해 보세요.",
        answer: 4,
        hints: ["$5x - 2x + x$처럼 계산해요."],
        explain: "$(5 - 2 + 1)\\sqrt{7} = 4\\sqrt{7}$이에요.",
      },
    },
    {
      id: "root2-root8",
      title: "√2 + √8",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$\\sqrt{2} + \\sqrt{8}$을 간단히 한 것은 어느 것일까요?",
        choices: ["$\\sqrt{10}$", "$3\\sqrt{2}$", "$4\\sqrt{2}$", "$2\\sqrt{2}$"],
        answer: 1,
        hints: ["$\\sqrt{8}$을 $a\\sqrt{2}$ 꼴로 바꿔 보세요."],
        explain: "$\\sqrt{8} = 2\\sqrt{2}$이므로 $\\sqrt{2} + 2\\sqrt{2} = 3\\sqrt{2}$예요. 근호 안끼리 더한 $\\sqrt{10}$은 틀려요.",
      },
    },
    {
      id: "three-rods-50",
      title: "막대 세 개로 √50",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$\\sqrt{2}$, $\\sqrt{8}$ 막대만 써서, 막대 **세 개**로 길이가 $\\sqrt{50}$이 되게 만들어 보세요.",
        widget: "RadicalRodTrack",
        params: { rods: [2, 8], target: [[1, 50]], maxRods: 3, maxLength: 8 },
        goal: (s) => {
          const t = track(s);
          return !!t && t.matches && t.count === 3;
        },
        hints: ["$\\sqrt{50}$은 $\\sqrt{2}$ 몇 개인가요?", "$\\sqrt{8}$ 막대 하나는 $\\sqrt{2}$ 막대 두 개와 같아요."],
        explain: "$\\sqrt{50} = 5\\sqrt{2}$예요. $\\sqrt{8} = 2\\sqrt{2}$이므로 $\\sqrt{8} + \\sqrt{8} + \\sqrt{2} = 2\\sqrt{2} + 2\\sqrt{2} + \\sqrt{2} = 5\\sqrt{2}$예요.",
      },
    },
    {
      id: "three-terms",
      title: "세 근호의 계산",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\sqrt{48} - \\sqrt{27} + \\sqrt{12} = \\square\\sqrt{3}$일 때 $\\square$에 알맞은 수를 구해 보세요.",
        answer: 3,
        hints: ["세 수를 모두 $a\\sqrt{3}$ 꼴로 바꿔요.", "$48 = 4^2 \\times 3$이에요."],
        explain: "$\\sqrt{48} = 4\\sqrt{3}$, $\\sqrt{27} = 3\\sqrt{3}$, $\\sqrt{12} = 2\\sqrt{3}$이므로 $(4 - 3 + 2)\\sqrt{3} = 3\\sqrt{3}$이에요.",
      },
    },
    {
      id: "with-rationalize",
      title: "유리화가 섞인 뺄셈",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\sqrt{18} - \\dfrac{4}{\\sqrt{2}} = \\square\\sqrt{2}$일 때 $\\square$에 알맞은 수를 구해 보세요.",
        answer: 1,
        hints: ["$\\dfrac{4}{\\sqrt{2}}$의 분모를 먼저 유리화해요.", "$\\dfrac{4\\sqrt{2}}{2} = 2\\sqrt{2}$예요."],
        explain: "$\\sqrt{18} = 3\\sqrt{2}$이고 $\\dfrac{4}{\\sqrt{2}} = \\dfrac{4\\sqrt{2}}{2} = 2\\sqrt{2}$이므로 $3\\sqrt{2} - 2\\sqrt{2} = \\sqrt{2}$, 곧 $1\\sqrt{2}$예요.",
      },
    },
    {
      id: "a-plus-b",
      title: "유리수 부분과 무리수 부분",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\sqrt{3}(\\sqrt{6} - \\sqrt{3}) + \\dfrac{6}{\\sqrt{2}} = a\\sqrt{2} + b$일 때, 유리수 $a$, $b$에 대하여 $a + b$의 값을 구해 보세요.",
        answer: 3,
        hints: ["분배법칙으로 $\\sqrt{3} \\times \\sqrt{6} - \\sqrt{3} \\times \\sqrt{3}$을 계산해요.", "$\\sqrt{18} = 3\\sqrt{2}$, $\\dfrac{6}{\\sqrt{2}} = 3\\sqrt{2}$예요."],
        explain: "$\\sqrt{3}(\\sqrt{6} - \\sqrt{3}) = \\sqrt{18} - 3 = 3\\sqrt{2} - 3$이고, $\\dfrac{6}{\\sqrt{2}} = \\dfrac{6\\sqrt{2}}{2} = 3\\sqrt{2}$예요. 더하면 $6\\sqrt{2} - 3$이라 $a = 6$, $b = -3$, $a + b = 3$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "junho", mood: "surprised" }, { who: "minseo", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "$\\sqrt{2} + \\sqrt{3} > \\sqrt{5}$" },
      lines: [
        { who: "junho", text: "직각으로 세우니까 $\\sqrt{5}$는 곧은 빗변이었어!" },
        { who: "minseo", text: "꺾인 길 $\\sqrt{2} + \\sqrt{3}$이 더 길어. 같을 수가 없지." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "harin", text: "그럼 $2\\sqrt{2} + 3\\sqrt{2}$는 어떻게 해?" },
        { who: "pago", text: "근호 안이 같으면 $x$처럼 모아서 $5\\sqrt{2}$예요. 다르면 그대로 둬요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M3RootSumTriangle" },
    tex: "m\\sqrt{a} + n\\sqrt{a} = (m + n)\\sqrt{a}",
    line: "근호 안이 같은 것끼리만 동류항처럼 더하고 빼요. 근호 안끼리 더하면 안 돼요.",
  },
};

export default lesson;
