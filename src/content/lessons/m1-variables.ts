/**
 * 문자의 사용과 식의 값(중1).
 * 문자를 "아직 모르는 수가 든 상자"로 만나게 한다: MysteryBoxExpression.
 */
import type { Lesson } from "@/content/types";
import type { MysteryBoxState } from "@/widgets/MysteryBoxExpression";

const box = (s: unknown): MysteryBoxState | null =>
  s && typeof s === "object" && "x" in s && "left" in s ? (s as MysteryBoxState) : null;

const lesson: Lesson = {
  conceptId: "m1-variables",

  hook: {
    title: "열어 보기 전의 과자 상자",
    comic: [
      {
        scene: "shop",
        narration: "과자 상자는 아직 안 열었어요",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }],
        prop: { item: "box", count: 3, label: "상자 3개 + 낱개 2개" },
        lines: [{ who: "doyun", text: "과자 상자 3개랑 낱개 2개 샀어. 상자마다 똑같이 들었대!" }],
      },
      {
        scene: "shop",
        actors: [{ who: "junho", mood: "proud", pose: "cheer" }, { who: "minseo", mood: "thinking" }],
        lines: [
          { who: "junho", text: "상자 3개에 낱개 2개, 합쳐서 과자 5개!", kind: "shout" },
          { who: "minseo", text: "그건 상자랑 낱개를 센 거잖아. 상자 안에는 몇 개야?" },
        ],
      },
      {
        scene: "shop",
        actors: [{ who: "junho", mood: "worried", pose: "think" }, { who: "pago", pose: "peek", mood: "thinking" }],
        lines: [
          { who: "junho", text: "열어 보기 전엔 모르지…", kind: "think" },
          { who: "pago", text: "상자를 열지 않고도 과자 수를 말할 수 있을까요?" },
        ],
      },
    ],
    md: "아래 상자에 과자를 넣고 뚜껑을 닫으면 **x**라는 이름표만 보여요. 상자 속 수를 바꿔도 변하지 않는 것은 무엇일까요?",
    widget: {
      widget: "MysteryBoxExpression",
      params: { left: "3x+2", picture: true, min: 1, max: 10, x: 4, names: { box: "상자", one: "낱개", unit: "개" }, log: false },
    },
  },

  steps: [
    {
      id: "letter-as-box",
      title: "문자는 수가 든 상자",
      blocks: [
        {
          type: "widget",
          widget: "MysteryBoxExpression",
          params: { left: "3x+2", picture: true, min: 1, max: 10, x: 2, names: { box: "상자", one: "낱개", unit: "개" } },
          caption: "보라 상자에 넣는 수를 여러 번 바꾸고 뚜껑을 열어 보세요. 세 상자에는 언제나 같은 수가 들어가나요?",
        },
        {
          type: "anim",
          anim: "M1LetterBoxes",
          caption: "상자를 열 때마다 바뀌는 것과 그대로인 것을 찾아보세요.",
        },
        {
          type: "text",
          md: `보라 상자 3개와 주황 낱개 2개를 그대로 식으로 옮기면 "(상자 하나에 든 수) × 3 + 2"예요. 상자 하나에 든 수를 아직 모르니, 그 자리에 상자에 붙은 이름표 $x$를 써요. 이 이름표를 **문자**라고 해요.

그러면 과자는 모두 $3 \\times x + 2$개예요. 상자에 4개가 들었든 7개가 들었든 이 식은 늘 맞아요. 뚜껑을 열면 그때 $x$ 자리에 수가 들어가요.`,
        },
        {
          type: "check",
          key: "letter-as-box.2",
          question: {
            kind: "numeric",
            prompt: "상자를 열어 보니 하나에 과자가 **6개**씩 들어 있었어요. 과자는 모두 몇 개일까요?",
            answer: 20,
            unit: "개",
            hints: ["식 $3 \\times x + 2$의 $x$ 자리에 6을 넣어요.", "$3 \\times 6$을 먼저 계산하고 2를 더해요."],
            explain: "$x$에 6을 넣으면 $3 \\times 6 + 2 = 18 + 2 = 20$이에요. 상자 3개에 18개, 낱개 2개를 더해 20개예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "문자",
          md: `**문자**는 아직 모르는 수나 바뀌는 수를 대신하는 상자예요. 상자 속 수를 몰라도 수량 사이의 관계는 식으로 쓸 수 있어요.
한 식 안에서 **같은 문자에는 같은 수**가 들어가요.`,
        },
      ],
    },
    {
      id: "rule-with-letters",
      title: "문자로 규칙 쓰기",
      blocks: [
        {
          type: "widget",
          widget: "MysteryBoxExpression",
          params: { left: "4a", letter: "a", min: 1, max: 10, x: 3, showOmit: true },
          caption: "정사각형의 한 변의 길이를 보라 상자 a에 담았어요. a를 1, 2, 3, …으로 바꿔 보세요. 표에 쌓이는 둘레는 언제나 한 변의 몇 배인가요?",
        },
        {
          type: "text",
          md: `정사각형의 한 변이 1 cm면 둘레는 $1 \\times 4 = 4$ cm, 2 cm면 $2 \\times 4 = 8$ cm예요. 표에 쌓인 둘레도 그랬어요.

한 변이 몇 cm든 통하는 식을 하나로 쓸 수 있을까요?`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "한 개에 700원인 빵 $x$개와 1000원짜리 우유 1개를 샀어요. 내야 할 돈을 식으로 나타낸 것은 무엇일까요?",
            choices: ["$700 + x + 1000$ (원)", "$700 \\times x + 1000$ (원)", "$(700 + 1000) \\times x$ (원)", "$1700 \\times x$ (원)"],
            answer: 1,
            hints: ["빵이 1개, 2개, 3개일 때 빵값을 먼저 말로 계산해 봐요.", "빵값은 (한 개 값) × (개수)예요. 우유는 1개뿐이에요."],
            explain: "빵값은 $700 \\times x$원이고, 우유 1000원을 더하면 $700 \\times x + 1000$(원)이에요. $x = 2$를 넣으면 $1400 + 1000 = 2400$원으로 실제 계산과 맞아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: `표에서 둘레는 늘 한 변의 4배였어요. 그래서 한 변이 $a$ cm인 정사각형의 둘레는 $4 \\times a$ cm예요. 문자를 쓰면 **어떤 수가 와도 통하는 규칙**을 한 줄로 적을 수 있어요.
식을 세울 때는 **수를 몇 개 넣어 계산해 본 뒤**, 바뀌는 수 자리에 문자를 놓으면 돼요. 빵이 2개면 $700 \\times 2$, 3개면 $700 \\times 3$… 그래서 $x$개면 $700 \\times x$예요.`,
        },
      ],
    },
    {
      id: "omit-times",
      title: "곱셈 기호를 생략하는 약속",
      blocks: [
        {
          type: "widget",
          widget: "M1AlgOmitPicture",
          params: {},
          caption: "문자 a는 길이가 a인 보라 막대예요. 여섯 카드를 하나씩 골라 그림을 보세요. 그림에 붙인 짧은 이름에서 수는 문자의 앞과 뒤 중 어디에 오나요?",
        },
        {
          type: "text",
          md: "문자 $x$와 곱셈 기호 $\\times$는 생김새가 비슷해서 헷갈리기 쉬워요. 그래서 문자가 든 곱셈은 그림에 붙인 이름처럼 **곱셈 기호를 빼고 짧게** 쓰기로 약속했어요.",
        },
        {
          type: "text",
          md: `그림에서 본 것을 약속으로 정리하면 이래요.

- 막대 3개: 수와 문자의 곱은 **수를 앞에** → $a \\times 3 = 3a$
- 막대 1개: 1과의 곱은 **1을 생략** → $1 \\times a = a$, 같은 까닭으로 $(-1) \\times a = -a$
- 직사각형: 문자끼리는 **알파벳 순서로** → $b \\times a = ab$
- 정사각형: 같은 문자의 곱은 **거듭제곱으로** → $a \\times a = a^2$
- 3조각 중 하나: 나눗셈은 **분수 꼴로** → $a \\div 3 = \\frac{a}{3}$`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$b \\times a \\times (-2)$를 곱셈 기호를 생략하여 나타낸 것은 무엇일까요?",
            choices: ["$ba(-2)$", "$-2ab$", "$-2ba$", "$ab - 2$"],
            answer: 1,
            hints: ["수는 맨 앞에 써요.", "문자끼리는 알파벳 순서로 써요."],
            explain: "수 $-2$를 맨 앞에, 문자는 알파벳 순서대로 $a$, $b$를 써서 $-2ab$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: `$0.1 \\times a$는 $0.1a$예요. **$0.a$로 쓰면 안 돼요.** 1을 생략하는 건 계수가 딱 1일 때뿐이에요.
또 $3 \\times a + 2$에서 곱셈만 생략해 $3a + 2$가 돼요. 덧셈 기호는 생략하지 않아요.`,
        },
      ],
    },
    {
      id: "substitute",
      title: "상자에 수를 넣어 식의 값 구하기",
      blocks: [
        {
          type: "widget",
          widget: "MysteryBoxExpression",
          params: { left: "5-2x", min: -5, max: 5, x: 2 },
          caption: "상자에 2, 1, 0을 넣은 다음 −1, −3 같은 음수도 넣어 보세요. 음수를 넣으면 상자 둘레에 무엇이 생기나요?",
        },
        {
          type: "text",
          md: `방금 한 것처럼 식의 문자 자리에 수를 넣는 것을 **대입**이라 하고, 넣어서 계산한 결과를 **식의 값**이라고 해요. $x = 2$를 대입하면 식 $5 - 2x$의 값은 $5 - 2 \\times 2 = 1$이에요.

음수를 넣었을 때 상자 둘레에 빨간 괄호가 생긴 것을 보았나요?`,
        },
        {
          type: "callout",
          tone: "warn",
          title: "음수를 대입할 때는 괄호",
          md: `$2x$에 $x = -3$을 대입하면 $2 \\times (-3) = -6$이에요. 괄호 없이 $2 - 3$이라고 쓰면 전혀 다른 식이 돼요.
$x^2$에 $x = -2$를 넣을 때도 $(-2)^2 = 4$예요. $-2^2$은 $-(2 \\times 2) = -4$라서 다른 값이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "식 $5 - 2x$의 값이 **11**이 되도록 상자에 알맞은 수를 넣어 보세요.",
            widget: "MysteryBoxExpression",
            params: { left: "5-2x", min: -5, max: 5, x: 2 },
            goal: (s) => {
              const b = box(s);
              return !!b && b.left === 11;
            },
            hints: ["양수를 넣으면 값이 5보다 작아져요. 값을 키우려면 어떤 수를 넣어야 할까요?", "$-2x$가 $+6$이 되려면 $x$는 얼마여야 할까요?"],
            explain: "$x = -3$을 넣으면 $5 - 2 \\times (-3) = 5 + 6 = 11$이에요. 음수를 빼는 셈이 되어 값이 커져요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "식의 값 구하기: ① 생략된 곱셈 기호를 다시 쓰고 ② 문자 자리에 수를 넣되 **음수는 괄호로 감싸고** ③ 계산 순서대로 계산해요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use-letters",
      question: "문자는 어디에 써요? 왜 배워요?",
      answer: [
        {
          type: "text",
          md: "가게 계산대는 '(한 개 값) × (개수)'라는 규칙 하나로 어떤 물건이든 계산해요. 넓이 공식, 택시 요금, 휴대폰 요금처럼 **어떤 수가 와도 통하는 규칙**은 모두 문자로 쓴 식이에요. 문자 하나로 수천 가지 경우를 한 줄에 담을 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-box-before",
          question: "초등학교 때도 이런 걸 했어요?",
          answer: [
            {
              type: "text",
              md: "했어요. 규칙과 대응에서 '△ = □ × 4'처럼 □와 △로 두 양의 관계를 썼죠. 그 □, △ 자리에 이름표 $a$, $x$를 붙인 것이 문자예요. 이름만 바뀌었을 뿐 같은 생각이에요.",
            },
          ],
          leadsTo: "e6-correspondence",
        },
      ],
    },
    {
      id: "why-x",
      question: "왜 하필 x를 써요?",
      answer: [
        {
          type: "text",
          md: "꼭 $x$가 아니어도 돼요. $a$, $n$, $t$ 무엇을 써도 뜻은 같아요. 다만 많은 사람이 모르는 수에 $x$를 쓰다 보니 익숙한 약속이 되었어요. 길이는 $l$, 시간은 $t$처럼 뜻에 맞는 첫 글자를 쓰기도 해요.",
        },
        {
          type: "callout",
          tone: "history",
          md: "16세기 프랑스의 비에트는 문자로 수를 나타내는 방법을 체계적으로 썼어요. 그 뒤 1637년 데카르트가 『기하학』에서 모르는 양에는 $x, y, z$, 아는 양에는 $a, b, c$를 쓰면서 이 습관이 널리 퍼졌어요.",
        },
      ],
      children: [
        {
          id: "why-different-letters",
          question: "문자가 다르면 꼭 다른 수예요?",
          answer: [
            {
              type: "text",
              md: "아니에요. $x$와 $y$는 이름표가 다른 상자일 뿐이라, 우연히 같은 수가 들어 있을 수도 있어요. 하지만 **같은 식 안의 같은 문자**에는 반드시 같은 수가 들어가요. $x + x$에서 앞의 $x$가 3이면 뒤의 $x$도 3이에요.",
            },
          ],
          children: [
            {
              id: "why-same-letter",
              question: "왜 같은 문자에는 같은 수를 넣어야 해요?",
              answer: [
                {
                  type: "text",
                  md: "같은 문자는 **같은 양**을 가리키기로 한 약속이기 때문이에요. 과자 상자 식 $3x + 2$에서 세 상자가 모두 똑같이 들어 있어서 같은 $x$를 썼어요. 상자마다 개수가 다르다면 처음부터 다른 문자를 써야 해요.",
                },
              ],
              leadsTo: "m1-integer-mul-div",
            },
          ],
        },
      ],
    },
    {
      id: "why-omit",
      question: "왜 곱셈 기호를 빼고 써요?",
      answer: [
        {
          type: "text",
          md: "$x \\times x \\times 3$처럼 쓰면 문자 $x$와 곱셈 기호 $\\times$가 뒤섞여 읽기 어려워요. 기호를 빼면 $3x^2$로 짧고 또렷해져요. 식이 길어질수록 이 약속이 큰 도움이 돼요.",
        },
      ],
      children: [
        {
          id: "why-number-first",
          question: "왜 수를 문자 앞에 써요?",
          answer: [
            {
              type: "text",
              md: "$a3$이라고 쓰면 $a$에 3이 붙은 이름처럼 보이거나 $a^3$과 헷갈려요. 그래서 **수를 앞에** 두기로 약속했어요. 곱셈은 순서를 바꿔도 결과가 같으니, $a \\times 3$을 $3 \\times a$로 바꿔 써도 아무 문제가 없어요.",
            },
          ],
          children: [
            {
              id: "why-commutative",
              question: "a × 3과 3 × a가 정말 같아요?",
              answer: [
                {
                  type: "text",
                  md: "곱셈의 **교환법칙** 덕분이에요. $a$에 어떤 수를 넣어도 $a \\times 3 = 3 \\times a$예요. $a = -2$를 넣으면 $(-2) \\times 3 = -6$, $3 \\times (-2) = -6$으로 음수에서도 그대로예요.",
                },
              ],
              leadsTo: "m1-integer-mul-div",
            },
          ],
        },
      ],
    },
    {
      id: "why-parentheses",
      question: "음수를 대입할 때 왜 괄호를 꼭 써요?",
      answer: [
        {
          type: "text",
          md: "곱셈 기호를 생략했던 자리에 수가 들어가면 기호를 되살려야 해요. $2x$에 $-3$을 넣을 때 괄호 없이 쓰면 $2 - 3$, 곧 **뺄셈**처럼 보여요. 괄호는 \"이 $-3$ 전체가 상자 속 수예요\"라고 묶어 주는 표시예요.",
        },
      ],
      children: [
        {
          id: "why-square-negative",
          question: "(−3)²과 −3²은 왜 값이 달라요?",
          answer: [
            {
              type: "text",
              md: "$(-3)^2$은 괄호 속 $-3$을 두 번 곱해 $(-3) \\times (-3) = 9$예요. $-3^2$은 $3^2$에만 제곱이 붙고 앞에 $-$가 있어서 $-(3 \\times 3) = -9$예요. 괄호가 '무엇을 제곱하는지'를 정해 줘요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
    {
      id: "why-fraction-division",
      question: "왜 나눗셈은 분수로 써요?",
      answer: [
        {
          type: "text",
          md: "곱셈 기호를 생략하는데 나눗셈 기호만 남아 있으면 $a \\div 3b$처럼 어디까지 나누는지 헷갈려요. 분수로 쓰면 $\\frac{a}{3b}$처럼 나뉘는 것과 나누는 것이 한눈에 보여요.",
        },
      ],
      children: [
        {
          id: "why-divide-reciprocal",
          question: "a ÷ 3이 왜 a × 1/3과 같아요?",
          answer: [
            {
              type: "text",
              md: "어떤 수로 나누는 것은 그 수의 **역수를 곱하는 것**과 같기 때문이에요. 그래서 $a \\div 3 = a \\times \\frac{1}{3} = \\frac{a}{3}$이에요. 분수 꼴은 이 사실을 그대로 적은 거예요.",
            },
          ],
          leadsTo: "e6-reciprocal-division",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "omit-xy3",
      title: "곱셈 기호 생략",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$x \\times y \\times 3$을 곱셈 기호를 생략하여 나타내면 무엇일까요?",
        choices: ["$xy3$", "$3xy$", "$x3y$", "$3 + xy$"],
        answer: 1,
        hints: ["수와 문자의 곱에서 수는 어디에 쓰기로 했나요?"],
        explain: "수 3을 맨 앞에, 문자는 알파벳 순서로 써서 $3xy$예요.",
      },
    },
    {
      id: "value-3x7",
      title: "식의 값",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$x = -2$일 때, $3x + 7$의 값을 구해 보세요.",
        answer: 1,
        hints: ["$3x$는 $3 \\times x$예요. 음수를 넣을 때는 괄호를 써요."],
        explain: "$3 \\times (-2) + 7 = -6 + 7 = 1$이에요.",
      },
    },
    {
      id: "change-money",
      title: "거스름돈",
      level: 2,
      question: {
        kind: "choice",
        prompt: "한 권에 $a$원인 공책 3권을 사고 5000원을 냈어요. 거스름돈을 식으로 나타낸 것은 무엇일까요?",
        choices: ["$(5000 - 3a)$원", "$(3a - 5000)$원", "$(5000 - a + 3)$원", "$\\frac{5000}{3a}$원"],
        answer: 0,
        hints: ["공책값부터 식으로 써 봐요.", "거스름돈 = (낸 돈) − (물건값)"],
        explain: "공책값은 $a \\times 3 = 3a$(원)이고, 거스름돈은 $5000 - 3a$(원)이에요. 예를 들어 $a = 1200$이면 $5000 - 3600 = 1400$원이에요.",
      },
    },
    {
      id: "biggest-value",
      title: "가장 큰 값 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$x$에는 −5부터 5까지의 정수를 넣을 수 있어요. 식 $7 - 3x$의 값이 **가장 커지도록** 상자에 수를 넣어 보세요.",
        widget: "MysteryBoxExpression",
        params: { left: "7-3x", min: -5, max: 5, x: 0 },
        goal: (s) => {
          const b = box(s);
          return !!b && b.x === -5;
        },
        hints: ["$x$에 1을 넣을 때와 −1을 넣을 때 값을 견주어 보세요.", "$x$가 1 작아질 때마다 값은 어떻게 변하나요?"],
        explain: "$x$가 1 작아질 때마다 $-3x$가 3씩 커져요. 그래서 가장 작은 수 $-5$를 넣을 때 $7 - 3 \\times (-5) = 7 + 15 = 22$로 가장 커요.",
      },
    },
    {
      id: "value-fraction",
      title: "분수를 대입하기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$a = -\\frac{1}{2}$일 때, $4a^2 - 2a$의 값을 구해 보세요.",
        answer: 2,
        hints: ["$a^2$은 $a \\times a$예요. 괄호를 써서 대입해요.", "$\\left(-\\frac{1}{2}\\right)^2 = \\frac{1}{4}$이에요."],
        explain: "$4 \\times \\left(-\\frac{1}{2}\\right)^2 - 2 \\times \\left(-\\frac{1}{2}\\right) = 4 \\times \\frac{1}{4} + 1 = 1 + 1 = 2$예요.",
      },
    },
    {
      id: "new-rectangle",
      title: "모양이 바뀐 직사각형",
      level: 3,
      question: {
        kind: "choice",
        prompt: "가로가 $a$ cm, 세로가 $b$ cm인 직사각형이 있어요. 가로를 2 cm 늘리고 세로를 절반으로 줄인 직사각형의 넓이를 식으로 나타낸 것은 무엇일까요?",
        choices: ["$\\frac{(a + 2)b}{2}$ cm²", "$\\frac{a + 2b}{2}$ cm²", "$\\left(a + 2 + \\frac{b}{2}\\right)$ cm²", "$\\left(2a + \\frac{b}{2}\\right)$ cm²"],
        answer: 0,
        hints: ["새 가로와 새 세로를 각각 식으로 써 봐요.", "새 가로는 $a + 2$, 새 세로는 $b \\div 2$예요. 넓이는 가로 × 세로예요."],
        explain: "새 가로는 $(a + 2)$ cm, 새 세로는 $\\frac{b}{2}$ cm라서 넓이는 $(a + 2) \\times \\frac{b}{2} = \\frac{(a + 2)b}{2}$ (cm²)예요. $a = 4$, $b = 6$을 넣으면 $6 \\times 3 = 18$로 확인돼요.",
      },
    },
  ],

  outro: [
    {
      scene: "shop",
      actors: [{ who: "junho", mood: "surprised", pose: "point" }, { who: "minseo", mood: "happy" }],
      prop: { item: "paper", label: "$3 \\times x + 2$" },
      lines: [
        { who: "junho", text: "상자 하나에 $x$개면 과자는 $3 \\times x + 2$개구나!" },
        { who: "minseo", text: "4개씩이면 14개, 7개씩이면 23개야." },
      ],
    },
    {
      scene: "shop",
      actors: [{ who: "doyun", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [{ who: "pago", text: "모르는 수는 문자로 두고, 알게 되면 그 자리에 넣으면 돼요." }],
    },
  ],
  summary: {
    picture: { anim: "M1LetterBoxes" },
    line: "모르는 수 자리에 문자를 쓰면 어떤 수가 와도 통하는 식이 돼요.",
  },
};

export default lesson;
