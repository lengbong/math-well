/**
 * 제곱근의 뜻과 성질(중3).
 * 위젯: SquareRootHunter(제곱해서 목표 수가 되는 수를 수직선에서 모두 찾기),
 *       RootSquareTilt(모눈 위 기울어진 정사각형의 넓이와 한 변 / 넓이에 따른 한 변의 길이)
 * 이 단원에서 처음으로 근호를 쓴다. 무리수라는 말은 다음 레슨(m3-irrational-real)에서 정의하므로 여기서는 쓰지 않는다.
 */
import type { Lesson } from "@/content/types";
import type { RootSquareTiltState } from "@/widgets/RootSquareTilt";

const tilt = (s: unknown): RootSquareTiltState | null => (s && typeof s === "object" && "area" in s && "natural" in s ? (s as RootSquareTiltState) : null);

const lesson: Lesson = {
  conceptId: "m3-square-root",

  hook: {
    title: "넓이가 2인 정사각형",
    comic: [
      {
        scene: "classroom",
        narration: "색종이 접기 시간",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }],
        prop: { item: "paper", label: "한 변 2 · 넓이 4" },
        lines: [{ who: "doyun", text: "네 귀퉁이를 가운데로 접으면 넓이가 절반인 2야!" }],
      },
      {
        scene: "classroom",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }, { who: "harin", mood: "thinking", pose: "think" }],
        lines: [
          { who: "minseo", text: "넓이가 반이 됐으니 한\u00a0변도 반이야. 2의 반, 1!" },
          { who: "harin", text: "왜? 한 변이 1이면 넓이도 1이잖아." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "thinking", pose: "think" }, { who: "minseo", mood: "surprised" }],
        lines: [{ who: "doyun", text: "그럼 제곱해서 딱 2가 되는 수는 대체 뭘까?" }],
      },
    ],
    md: "아래 모눈의 기울어진 정사각형도 넓이가 2예요. 점을 끌어 다른 정사각형도 만들어 보고, 한 변이 자연수가 되는 것은 어떤 때인지 찾아보세요.",
    widget: { widget: "RootSquareTilt", params: { mode: "tilt", a: 1, b: 1, showRoot: false } },
  },

  steps: [
    {
      id: "two-roots",
      title: "제곱해서 9가 되는 수",
      blocks: [
        {
          type: "text",
          md: "$3^2 = 9$예요. 그런데 제곱해서 $9$가 되는 수가 $3$ 하나뿐일까요? 점을 수직선의 **양쪽**으로 움직여 모두 찾아보세요.",
        },
        {
          type: "widget",
          widget: "SquareRootHunter",
          params: { target: 9, min: -5, max: 5, step: 0.5, start: 1 },
          caption: "제곱해서 9가 되는 수는 몇 개인가요?",
        },
        {
          type: "text",
          md: "어떤 수 $x$를 제곱하여 $a$가 될 때, 즉 $x^2 = a$일 때 $x$를 $a$의 **제곱근**이라고 해요. $3^2 = 9$이고 $(-3)^2 = 9$이니 $9$의 제곱근은 $3$과 $-3$이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$0.25$의 제곱근 가운데 **음수**인 것을 써 보세요.",
            answer: -0.5,
            hints: ["제곱해서 $0.25$가 되는 양수부터 찾아보세요.", "$0.5 \\times 0.5$를 계산해 보세요."],
            explain: "$0.5^2 = 0.25$이고 $(-0.5)^2 = 0.25$예요. 그래서 $0.25$의 제곱근은 $0.5$와 $-0.5$이고, 음수인 것은 $-0.5$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "양수의 제곱근은 **양수와 음수 두 개**이고, 두 수의 절댓값은 같아요. $0$의 제곱근은 $0$ 하나뿐이에요. 양수도 음수도 제곱하면 양수가 되니, **음수의 제곱근은 없어요**.",
        },
      ],
    },
    {
      id: "radical",
      title: "근호 √ 를 써요",
      blocks: [
        {
          type: "text",
          md: "넓이가 $2$, $5$, $10$인 정사각형의 한 변은 자연수가 아니에요. 제곱해서 $5$가 되는 수를 소수나 분수로 딱 떨어지게 쓰기도 어려워요. 그래서 새 기호를 써요. 점을 끌어 여러 정사각형을 만들어 보세요.",
        },
        {
          type: "widget",
          widget: "RootSquareTilt",
          params: { mode: "tilt", a: 1, b: 2 },
          caption: "한 변이 근호 없이 자연수로 나오는 정사각형은 넓이가 어떤 수일 때인가요?",
        },
        {
          type: "anim",
          anim: "M3SquareRootFold",
          caption: "색종이로 넓이가 2인 정사각형을 만들고, 그 한 변을 자에 대 봐요.",
        },
        {
          type: "check",
          key: "radical.see",
          question: {
            kind: "numeric",
            prompt: "이번에는 한 변이 $4$인 색종이의 네 귀퉁이를 똑같은 방법으로 접었어요. 가운데 정사각형의 한 변을 $\\sqrt{\\square}$라고 쓸 때 $\\square$에 알맞은 수를 구해 보세요.",
            answer: 8,
            hints: ["가운데 정사각형의 넓이는 처음 색종이의 절반이에요.", "한 변은 제곱해서 그 넓이가 되는 양수예요."],
            explain: "처음 넓이는 $4 \\times 4 = 16$이고 가운데 정사각형은 그 절반인 $8$이에요. 한 변은 제곱해서 $8$이 되는 양수이니 $\\sqrt{8}$이에요.",
          },
        },
        {
          type: "text",
          md: "양수 $a$의 제곱근 가운데 양수인 것을 $\\sqrt{a}$, 음수인 것을 $-\\sqrt{a}$로 나타내요. 기호 $\\sqrt{\\phantom{a}}$를 **근호**라 하고, $\\sqrt{a}$를 **제곱근 $a$** 또는 **루트 $a$**라고 읽어요. 두 수를 한꺼번에 $\\pm\\sqrt{a}$로 쓰기도 해요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} 5\\text{의 제곱근} \\;=\\; \\pm\\sqrt{5} \\\\ \\text{제곱근 } 5 \\;=\\; \\sqrt{5} \\end{gathered}",
        },
        {
          type: "check",
          key: "radical.4",
          question: {
            kind: "choice",
            prompt: "'제곱근 $16$'과 같은 것은 어느 것일까요?",
            choices: ["$4$", "$-4$", "$\\pm 4$", "$8$"],
            answer: 0,
            hints: ["'16의 제곱근'과 '제곱근 16'은 서로 달라요.", "제곱근 $16$은 $\\sqrt{16}$이에요. 근호는 양의 제곱근을 나타내요."],
            explain: "제곱근 $16$은 $\\sqrt{16}$, 즉 $16$의 양의 제곱근이라서 $4$예요. 한편 '$16$의 제곱근'은 $\\pm 4$, 두 개예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "**'$a$의 제곱근'**은 두 개($\\pm\\sqrt{a}$), **'제곱근 $a$'**는 하나($\\sqrt{a}$)예요. 또 $\\sqrt{9} = 3$처럼 근호 안이 제곱수이면 근호를 쓰지 않고 나타낼 수 있어요.",
        },
      ],
    },
    {
      id: "properties",
      title: "제곱근의 성질",
      blocks: [
        {
          type: "text",
          md: "한 변이 $\\sqrt{a}$인 정사각형의 넓이는 얼마일까요? 넓이를 바꿔 가며 한 변과 넓이를 함께 보세요.",
        },
        {
          type: "widget",
          widget: "RootSquareTilt",
          params: { mode: "area", n: 7, max: 20 },
          caption: "한 변이 √7인 정사각형의 넓이는 얼마인가요?",
        },
        {
          type: "text",
          md: "$\\sqrt{a}$와 $-\\sqrt{a}$는 $a$의 제곱근이니 **제곱하면 $a$**예요. 거꾸로 $3^2$과 $(-3)^2$은 모두 $9$이니, 근호를 씌우면 둘 다 $\\sqrt{9} = 3$이에요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} (\\sqrt{a})^2 = a, \\quad (-\\sqrt{a})^2 = a \\\\ \\sqrt{a^2} = a, \\quad \\sqrt{(-a)^2} = a \\quad (a > 0) \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$(\\sqrt{7})^2 + \\sqrt{(-4)^2}$의 값을 구해 보세요.",
            answer: 11,
            hints: ["$(\\sqrt{7})^2$은 넓이가 몇인 정사각형인가요?", "$(-4)^2$을 먼저 계산한 뒤 근호를 씌워요."],
            explain: "$(\\sqrt{7})^2 = 7$이고, $\\sqrt{(-4)^2} = \\sqrt{16} = 4$예요. 그래서 $7 + 4 = 11$이에요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$a < 0$일 때 $\\sqrt{a^2}$과 같은 것은 어느 것일까요?",
            choices: ["$a$", "$-a$", "$a^2$", "없어요"],
            answer: 1,
            hints: ["$a = -3$을 넣어 보세요.", "$\\sqrt{(-3)^2} = \\sqrt{9}$는 양수예요. $-3$에 무엇을 해야 그 값이 되나요?"],
            explain: "$a = -3$이면 $\\sqrt{a^2} = \\sqrt{9} = 3 = -(-3) = -a$예요. 근호는 늘 $0$ 이상의 값을 나타내므로, $a$가 음수이면 $\\sqrt{a^2} = -a$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$\\sqrt{a^2}$은 **$a$의 절댓값**과 같아요. $a \\ge 0$이면 $\\sqrt{a^2} = a$, $a < 0$이면 $\\sqrt{a^2} = -a$예요.",
        },
      ],
    },
    {
      id: "compare",
      title: "제곱근의 크기 비교",
      blocks: [
        {
          type: "text",
          md: "넓이가 커지면 한 변도 길어져요. 넓이를 하나씩 늘리며 한 변이 어느 두 자연수 사이에 있는지 살펴보세요.",
        },
        {
          type: "widget",
          widget: "RootSquareTilt",
          params: { mode: "area", n: 3, max: 30 },
          caption: "√10은 어느 두 자연수 사이에 있나요? √15와 4는 어느 쪽이 큰가요?",
        },
        {
          type: "text",
          md: "$a > 0$, $b > 0$일 때, $a < b$이면 $\\sqrt{a} < \\sqrt{b}$예요. 자연수와 비교할 때는 $4 = \\sqrt{16}$처럼 **근호를 씌운 꼴로 바꿔** 근호 안끼리 비교하면 돼요. 음수끼리는 크기가 거꾸로라서 $-\\sqrt{a} > -\\sqrt{b}$예요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "두 수 $-\\sqrt{5}$와 $-2$ 가운데 더 큰 수는 어느 것일까요?",
            choices: ["$-\\sqrt{5}$", "$-2$", "두 수는 같아요"],
            answer: 1,
            hints: ["$2$를 근호를 쓴 꼴로 바꿔 보세요.", "$\\sqrt{4} < \\sqrt{5}$예요. 음수가 되면 크기는 어떻게 되나요?"],
            explain: "$2 = \\sqrt{4}$이고 $\\sqrt{4} < \\sqrt{5}$예요. 음수로 바꾸면 크기가 뒤집혀 $-\\sqrt{4} > -\\sqrt{5}$, 즉 $-2 > -\\sqrt{5}$예요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\sqrt{30}$보다 작은 자연수는 모두 몇 개일까요?",
            answer: 5,
            unit: "개",
            hints: ["$\\sqrt{30}$은 어느 두 자연수 사이에 있나요?", "$5^2 = 25$, $6^2 = 36$이에요."],
            explain: "$25 < 30 < 36$이라서 $5 < \\sqrt{30} < 6$이에요. $\\sqrt{30}$보다 작은 자연수는 $1, 2, 3, 4, 5$로 $5$개예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "제곱근의 크기는 **근호 안의 수**로 비교해요. $k^2 < a < (k+1)^2$이면 $k < \\sqrt{a} < k + 1$이에요.",
        },
      ],
    },
    {
      id: "not-on-ticks",
      title: "눈금으로는 잡히지 않는 수",
      blocks: [
        {
          type: "text",
          md: "이제 처음 질문으로 돌아가요. 넓이가 $2$인 정사각형의 한 변 $\\sqrt{2}$는 얼마일까요? 이번에는 점이 $0.1$씩 움직여요. 제곱해서 꼭 $2$가 되는 눈금이 있는지 찾아보세요.",
        },
        {
          type: "widget",
          widget: "SquareRootHunter",
          params: { target: 2, min: 0, max: 2, step: 0.1, start: 1 },
          caption: "1.4²과 1.5²은 2보다 작은가요, 큰가요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\sqrt{2}$에 대해 옳은 것은 어느 것일까요?",
            choices: ["$\\sqrt{2} = 1.4$", "$\\sqrt{2} = 1.5$", "$1.4 < \\sqrt{2} < 1.5$", "$1.5 < \\sqrt{2} < 2$"],
            answer: 2,
            hints: ["$1.4^2$과 $1.5^2$을 계산해 보세요."],
            explain: "$1.4^2 = 1.96 < 2$이고 $1.5^2 = 2.25 > 2$예요. 그래서 $1.4 < \\sqrt{2} < 1.5$예요. 더 잘게 나눠도 딱 맞는 눈금이 나올지는 다음 레슨에서 알아봐요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$\\sqrt{2}$는 $1.4$와 $1.5$ 사이에 있지만, 소수 첫째 자리 눈금에서는 딱 맞는 자리가 없어요. 이 수가 어떤 수인지는 **무리수와 실수**에서 끝까지 파고들어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-two",
      question: "√9는 3 하나인데, 왜 9의 제곱근은 두 개라고 해요?",
      answer: [
        {
          type: "text",
          md: "말이 달라요. '$9$의 제곱근'은 **제곱해서 $9$가 되는 수 모두**라서 $3$과 $-3$이에요. 기호 $\\sqrt{9}$는 그 가운데 **양수인 것 하나**만 가리키기로 약속했어요. 그래서 $\\sqrt{9} = 3$, $-\\sqrt{9} = -3$이에요.",
        },
      ],
      children: [
        {
          id: "why-negative-square",
          question: "(−3)²은 왜 −9가 아니라 9예요?",
          answer: [
            {
              type: "text",
              md: "$(-3)^2 = (-3) \\times (-3)$이고, 음수끼리 곱하면 양수예요. 그래서 $9$예요. 괄호 없이 쓴 $-3^2$은 $-(3^2) = -9$라서 다른 수예요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
    {
      id: "why-no-negative",
      question: "음수의 제곱근은 왜 없어요?",
      answer: [
        {
          type: "text",
          md: `제곱해서 $-4$가 되는 수를 찾아봐요.

- 양수를 제곱하면 양수예요.
- 음수를 제곱해도 양수예요.
- $0$을 제곱하면 $0$이에요.

어떤 수를 넣어도 음수가 나오지 않아요. 그래서 지금까지 배운 수 가운데에는 음수의 제곱근이 없어요.`,
        },
      ],
      children: [
        {
          id: "why-forever",
          question: "그럼 영원히 없는 거예요?",
          answer: [
            {
              type: "text",
              md: "지금 아는 수 안에서는 없어요. 고등학교에서는 제곱하면 $-1$이 되는 **새로운 수**를 약속해서 수의 범위를 넓혀요. 자연수에서 음수로, 정수에서 분수로 넓혀 온 것처럼요.",
            },
          ],
          leadsTo: "m1-integers",
        },
      ],
    },
    {
      id: "why-abs",
      question: "√((−3)²)은 왜 −3이 아니라 3이에요?",
      answer: [
        {
          type: "text",
          md: "안쪽부터 계산하면 $(-3)^2 = 9$이고, $\\sqrt{9}$는 $9$의 **양의** 제곱근이라 $3$이에요. 근호가 붙은 수는 $0$이거나 양수예요. 그래서 $\\sqrt{(-3)^2}$이 음수 $-3$이 될 수는 없어요.",
        },
      ],
      children: [
        {
          id: "why-cases",
          question: "그럼 √(a²)은 왜 a의 부호에 따라 나눠 써요?",
          answer: [
            {
              type: "text",
              md: "$a$가 양수인지 음수인지 모르기 때문이에요. 결과는 늘 $0$ 이상이어야 하니, $a \\ge 0$이면 $a$ 그대로, $a < 0$이면 부호를 바꾼 $-a$예요. 결국 $\\sqrt{a^2}$은 $a$의 **절댓값**이에요.",
            },
          ],
          leadsTo: "m1-absolute-value",
        },
      ],
    },
    {
      id: "why-pythagoras",
      question: "제곱근은 어디에 쓰여요?",
      answer: [
        {
          type: "text",
          md: "길이를 구할 때 자주 나와요. 직각을 낀 두 변이 $1$, $2$인 직각삼각형의 빗변을 $c$라 하면 $c^2 = 1^2 + 2^2 = 5$예요. 빗변의 길이는 $c > 0$이니 $c = \\sqrt{5}$예요. 중2에서는 이런 길이를 '제곱하면 5가 되는 수'라고만 말했는데, 이제 수로 쓸 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-tilted-area",
          question: "기울어진 정사각형의 넓이는 어떻게 바로 알아요?",
          answer: [
            {
              type: "text",
              md: "둘러싼 큰 정사각형에서 귀퉁이의 직각삼각형 네 개를 빼면 돼요. 이것이 바로 피타고라스 정리를 확인한 방법이에요. 한 변이 가로로 $1$, 세로로 $2$ 가는 정사각형이면 $3 \\times 3 - 4 \\times 1 = 5$예요.",
            },
          ],
          leadsTo: "m2-pythagorean",
        },
      ],
    },
    {
      id: "why-symbol",
      question: "√ 기호는 누가 만들었어요?",
      answer: [
        {
          type: "callout",
          tone: "history",
          md: "근호 $\\sqrt{\\phantom{a}}$는 1525년 독일의 루돌프(Christoph Rudolff)가 쓴 대수학 책에 인쇄되어 나온 것이 처음으로 알려져 있어요. 근호 위에 가로줄을 이어 근호 안을 묶는 방식은 1637년 데카르트의 책에서 볼 수 있어요. 이 기호가 라틴어 radix(뿌리)의 r에서 왔다는 이야기가 널리 퍼져 있지만, 확실한 것은 아니에요.",
        },
      ],
      children: [
        {
          id: "why-root-name",
          question: "근호의 '근'은 무슨 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "'근(根)'은 뿌리라는 뜻이에요. 영어로도 제곱근을 square root(제곱의 뿌리)라고 해요. $3$을 제곱해서 $9$가 자라났다고 보면, $3$은 $9$의 뿌리인 셈이에요. 제곱근을 구하는 것은 제곱하기를 거꾸로 하는 일이에요.",
            },
          ],
          leadsTo: "m1-prime-factorization",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "roots-of-64",
      title: "64의 제곱근",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$64$의 제곱근은 어느 것일까요?",
        choices: ["$8$", "$-8$", "$\\pm 8$", "$32$"],
        answer: 2,
        hints: ["제곱해서 $64$가 되는 수를 **모두** 찾아요."],
        explain: "$8^2 = 64$, $(-8)^2 = 64$이므로 $64$의 제곱근은 $\\pm 8$이에요. '제곱근 $64$'라고 물었다면 $\\sqrt{64} = 8$이에요.",
      },
    },
    {
      id: "square-of-roots",
      title: "제곱하면 다시",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$(\\sqrt{6})^2 + (-\\sqrt{3})^2$의 값을 구해 보세요.",
        answer: 9,
        hints: ["$a$의 제곱근을 제곱하면 $a$예요. 음의 제곱근도 마찬가지예요."],
        explain: "$(\\sqrt{6})^2 = 6$, $(-\\sqrt{3})^2 = 3$이므로 $6 + 3 = 9$예요.",
      },
    },
    {
      id: "area-ten",
      title: "넓이가 10인 정사각형",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "꼭짓점이 모눈점 위에 있는 정사각형 가운데 **한 변이 $\\sqrt{10}$**인 것을 만들어 보세요.",
        widget: "RootSquareTilt",
        params: { mode: "tilt", a: 1, b: 1, lock: ["enclose"] },
        goal: (s) => {
          const t = tilt(s);
          return !!t && t.mode === "tilt" && t.area === 10;
        },
        hints: ["한 변이 $\\sqrt{10}$이면 넓이는 얼마인가요?", "넓이는 (가로)$^2$ + (세로)$^2$이에요. 제곱해서 더해 $10$이 되는 두 자연수는?"],
        explain: "한 변이 $\\sqrt{10}$이면 넓이는 $(\\sqrt{10})^2 = 10$이에요. $1^2 + 3^2 = 10$이므로 한 변이 가로로 $1$, 세로로 $3$ 가는 정사각형(또는 그 반대)을 만들면 돼요.",
      },
    },
    {
      id: "largest",
      title: "가장 큰 수",
      level: 2,
      question: {
        kind: "choice",
        prompt: "다음 가운데 가장 큰 수는 어느 것일까요?",
        choices: ["$3$", "$\\sqrt{10}$", "$\\sqrt{8}$", "$\\dfrac{10}{3}$"],
        answer: 3,
        hints: ["모두 양수예요. 각각 제곱하면 얼마인가요?", "$\\left(\\dfrac{10}{3}\\right)^2 = \\dfrac{100}{9}$이에요."],
        explain: "제곱하면 $3^2 = 9$, $(\\sqrt{10})^2 = 10$, $(\\sqrt{8})^2 = 8$, $\\left(\\dfrac{10}{3}\\right)^2 = \\dfrac{100}{9} = 11.1\\cdots$이에요. 양수끼리는 제곱이 큰 수가 더 크니 $\\dfrac{10}{3}$이 가장 커요.",
      },
    },
    {
      id: "make-natural",
      title: "자연수가 되게",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\sqrt{12x}$가 자연수가 되도록 하는 가장 작은 자연수 $x$를 구해 보세요.",
        answer: 3,
        hints: ["$\\sqrt{12x}$가 자연수이려면 $12x$가 어떤 수여야 하나요?", "$12$를 소인수분해해 보세요. 제곱수는 소인수의 지수가 모두 짝수예요."],
        explain: "$12 = 2^2 \\times 3$이에요. $12x$가 제곱수가 되려면 지수가 홀수인 $3$을 하나 더 곱해야 해요. $x = 3$이면 $12 \\times 3 = 36 = 6^2$이라 $\\sqrt{36} = 6$이에요.",
      },
    },
    {
      id: "sum-of-x",
      title: "자연수가 되는 x 모두",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\sqrt{40 - x}$가 자연수가 되도록 하는 자연수 $x$를 **모두 더한** 값을 구해 보세요.",
        answer: 149,
        hints: ["$40 - x$는 어떤 수여야 하나요? $x$가 자연수이니 $40 - x$는 $40$보다 작아요.", "$40 - x$가 될 수 있는 제곱수는 $1, 4, 9, 16, 25, 36$이에요."],
        explain: "$40 - x$가 $40$보다 작은 제곱수 $1, 4, 9, 16, 25, 36$이어야 해요. 그때 $x$는 $39, 36, 31, 24, 15, 4$이고, 모두 더하면 $39 + 36 + 31 + 24 + 15 + 4 = 149$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "surprised", pose: "think" }, { who: "harin", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "$1.4^2 < 2 < 1.5^2$" },
      lines: [
        { who: "minseo", text: "한 변은 반인 1이 아니라 $\\sqrt{2}$였어." },
        { who: "harin", text: "$1.4$보다 길고 $1.5$보다 짧은 길이네!" },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "doyun", text: "$-\\sqrt{2}$도 제곱하면 2가 되잖아!" },
        { who: "pago", text: "그래서 2의 제곱근은 $\\pm\\sqrt{2}$, 두 개예요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M3SquareRootFold" },
    tex: "\\begin{gathered} x^2 = a \\;\\Rightarrow\\; x = \\pm\\sqrt{a} \\\\ (a > 0) \\end{gathered}",
    line: "제곱해서 a가 되는 수가 a의 제곱근이에요. 양수 a의 제곱근은 양수·음수 두 개예요.",
  },
};

export default lesson;
