/**
 * 무리수와 실수(중3).
 * 위젯: RootDigitHunter(√n의 자릿수를 한 칸씩 좁혀 찾기), FactorTreeBuilder(재사용: p²과 2q²의 소인수 개수 비교),
 *       RootCompassLine(대각선을 돌려 수직선 위에 무리수 나타내기)
 * 중2 m2-repeating-decimal-to-fraction(순환소수는 모두 분수)에서 이어진다: √2는 분수가 아니다 → 유한소수도 순환소수도 아니다.
 */
import type { Lesson } from "@/content/types";
import type { RootCompassLineState } from "@/widgets/RootCompassLine";
import type { RootDigitHunterState } from "@/widgets/RootDigitHunter";

const compass = (s: unknown): RootCompassLineState | null => (s && typeof s === "object" && "r2" in s && "side" in s ? (s as RootCompassLineState) : null);
const digits = (s: unknown): RootDigitHunterState | null => (s && typeof s === "object" && "places" in s && "digits" in s ? (s as RootDigitHunterState) : null);

const lesson: Lesson = {
  conceptId: "m3-irrational-real",

  hook: {
    title: "분수로 나타낼 수 없는 길이",
    comic: [
      {
        scene: "plain",
        narration: "아주 먼 옛날, 고대 그리스",
        actors: [{ who: "scholar", name: "피타고라스 학파", mood: "proud", pose: "point" }],
        prop: { item: "paper", label: "모든 길이 = 분수" },
        lines: [{ who: "scholar", text: "세상의 모든 길이는 두 자연수의 비로 나타낼 수 있지!" }],
      },
      {
        scene: "classroom",
        narration: "한 변이 1인 정사각형의 대각선",
        actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "minseo", mood: "thinking", pose: "think" }],
        prop: { item: "calculator", label: "√2 → 1.414213562" },
        lines: [
          { who: "junho", text: "$\\sqrt{2}$를 눌렀더니 여기서 끝! 그럼 분수네." },
          { who: "minseo", text: "화면 칸이 모자라서 잘린 건 아닐까?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "thinking" }, { who: "pago", pose: "point", mood: "neutral" }],
        lines: [{ who: "pago", text: "$\\sqrt{2}$의 소수는 언젠가 끝날까요, 되풀이될까요?" }],
      },
    ],
    md: "아래에서 $\\sqrt{2}$의 소수를 한 자리씩 직접 찾아봐요. 칸을 좁힐 때마다 숫자가 끝나는지, 같은 토막이 되풀이되는지 살펴보세요.",
    widget: { widget: "RootDigitHunter", params: { n: 2, places: 3 } },
  },

  steps: [
    {
      id: "digits",
      title: "√2의 자릿수 사냥",
      blocks: [
        {
          type: "text",
          md: "$1^2 = 1 < 2 < 4 = 2^2$이니 $\\sqrt{2}$는 $1$과 $2$ 사이에 있어요. 그 칸을 10칸으로 나눠 다음 자리를 찾고, 또 그 칸을 10칸으로 나눠요. 숫자를 골라 제곱해 보며 $\\sqrt{2}$가 들어 있는 칸을 찾아보세요.",
        },
        {
          type: "widget",
          widget: "RootDigitHunter",
          params: { n: 2, places: 4 },
          caption: "칸의 끝이 딱 √2가 되는 때가 있나요?",
        },
        {
          type: "text",
          md: "계속하면 $\\sqrt{2} = 1.41421356\\cdots$이에요. 컴퓨터로 수억 자리까지 구해도 끝나지 않고, 같은 토막이 되풀이되지도 않아요. 하지만 몇 자리를 봤다고 해서 '영원히 그렇다'고 말할 수는 없어요. 다음 단계에서 그 까닭을 밝혀요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\sqrt{5}$의 소수 첫째 자리 숫자를 구해 보세요.",
            answer: 2,
            hints: ["$\\sqrt{5}$의 정수 부분은 $2$예요.", "$2.2^2$과 $2.3^2$을 계산해 보세요."],
            explain: "$2.2^2 = 4.84 < 5$이고 $2.3^2 = 5.29 > 5$이니 $2.2 < \\sqrt{5} < 2.3$이에요. 소수 첫째 자리 숫자는 $2$예요. ($\\sqrt{5} = 2.2360\\cdots$)",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "제곱해 보며 칸을 좁히면 $\\sqrt{2}$의 소수를 원하는 자리까지 구할 수 있어요. 그런데 칸의 끝이 딱 $\\sqrt{2}$가 되는 때는 오지 않아요.",
        },
      ],
    },
    {
      id: "not-fraction",
      title: "√2는 분수가 될 수 없어요",
      blocks: [
        {
          type: "text",
          md: "$\\sqrt{2}$가 기약분수 $\\dfrac{p}{q}$($p$, $q$는 자연수)라고 해 봐요. 양변을 제곱하면 $2 = \\dfrac{p^2}{q^2}$, 곧 $p^2 = 2q^2$이에요. 정말 이런 두 자연수가 있을까요? 소인수분해로 확인해요. $144 = 12^2$과 $288 = 2 \\times 12^2$을 각각 소인수분해해 보세요.",
        },
        {
          type: "widget",
          widget: "FactorTreeBuilder",
          params: { n: 144, min: 4, max: 400 },
          caption: "144에서 소인수 2는 몇 번 나오나요? 수를 288로 바꾸면요?",
        },
        {
          type: "anim",
          anim: "M3RootTwoPairs",
          caption: "제곱수와, 제곱수에 2를 곱한 수의 소인수를 짝지어 보세요.",
        },
        {
          type: "check",
          key: "not-fraction.see",
          question: {
            kind: "numeric",
            prompt: "이번에는 $q = 10$이에요. $2q^2$을 소인수분해하면 소인수 $2$는 모두 몇 번 나올까요?",
            answer: 3,
            unit: "번",
            hints: ["$10$을 소인수분해한 다음, 제곱하면 타일이 두 벌이 돼요.", "$2q^2$은 $q^2$에 $2$를 하나 더 곱한 수예요."],
            explain: "$10 = 2 \\times 5$라서 $q^2$에는 $2$가 두 번 나와요. 여기에 $2$를 하나 더 곱하면 $2q^2 = 200 = 2^3 \\times 5^2$이라 $2$가 $3$번, 곧 홀수 번 나와요.",
          },
        },
        {
          type: "text",
          md: `처음에 넣어 본 $144$와 $288$로 정리해 봐요.

- $144 = 2^4 \\times 3^2$: 제곱수는 같은 수를 두 번 곱한 것이라 **모든 소인수가 짝수 번** 나와요.
- $288 = 2^5 \\times 3^2$: 제곱수에 $2$를 한 번 더 곱했으니 **2가 홀수 번** 나와요.

$p^2$에서는 $2$가 짝수 번, $2q^2$에서는 $2$가 홀수 번 나와요. 소인수분해의 결과는 한 가지뿐이니 두 수는 절대 같을 수 없어요. 그래서 $p^2 = 2q^2$인 자연수 $p$, $q$는 없어요.`,
        },
        {
          type: "check",
          key: "not-fraction.3",
          question: {
            kind: "choice",
            prompt: "$p^2 = 2q^2$을 만족하는 자연수 $p$, $q$가 **없는** 까닭으로 알맞은 것은 어느 것일까요?",
            choices: [
              "$p$와 $q$가 너무 커서 찾을 수 없기 때문이에요.",
              "$p^2$에는 소인수 $2$가 짝수 번, $2q^2$에는 홀수 번 들어 있기 때문이에요.",
              "$p$와 $q$가 모두 홀수이기 때문이에요.",
              "$\\sqrt{2}$의 소수가 끝나지 않기 때문이에요.",
            ],
            answer: 1,
            hints: ["제곱수를 소인수분해하면 지수가 어떤가요?", "$2q^2$은 제곱수 $q^2$에 $2$를 한 번 더 곱한 수예요."],
            explain: "제곱수 $p^2$은 소인수 $2$를 짝수 번($0$번 포함) 가지고, $2q^2$은 $q^2$의 짝수 번에 하나를 더해 홀수 번 가져요. 소인수분해는 한 가지로만 되므로 두 수가 같을 수 없어요. 그래서 $\\sqrt{2}$는 분수로 나타낼 수 없어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$\\sqrt{2}$는 분수로 나타낼 수 없어요. 그런데 중2에서 **유한소수와 순환소수는 모두 분수**라는 것을 확인했어요. 그러니 $\\sqrt{2}$는 유한소수도 순환소수도 아닌, **순환하지 않는 무한소수**예요.",
        },
      ],
    },
    {
      id: "number-line",
      title: "수직선 위의 √2",
      blocks: [
        {
          type: "text",
          md: "분수가 아니어도 $\\sqrt{2}$는 분명한 길이예요. 한 변이 $1$인 정사각형의 대각선이니까요. 대각선 끝을 컴퍼스처럼 돌려 수직선에 내려놓아 보세요. 오른쪽에도, 왼쪽에도요.",
        },
        {
          type: "widget",
          widget: "RootCompassLine",
          params: { s: 0, a: 1, b: 1 },
          caption: "오른쪽에 내려놓은 점과 왼쪽에 내려놓은 점의 좌표는 무엇인가요? 중심을 옮기면 어떻게 되나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "중심을 $-1$에 두고 한 변이 $1$인 정사각형의 대각선을 **오른쪽**으로 돌려 내려놓았어요. 이 점의 좌표는 어느 것일까요?",
            choices: ["$\\sqrt{2}$", "$-1 + \\sqrt{2}$", "$-1 - \\sqrt{2}$", "$1 - \\sqrt{2}$"],
            answer: 1,
            hints: ["돌린 선분의 길이는 대각선의 길이와 같아요.", "$-1$에서 오른쪽으로 $\\sqrt{2}$만큼 간 점이에요."],
            explain: "대각선의 길이는 $\\sqrt{1^2 + 1^2} = \\sqrt{2}$이고, 중심 $-1$에서 오른쪽으로 그만큼 갔으니 $-1 + \\sqrt{2}$예요. 어림하면 $0.414\\cdots$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "분수로 나타낼 수 없는 수도 **수직선 위의 한 점**으로 나타낼 수 있어요. 직각삼각형의 빗변을 이용하면 $\\sqrt{5}$, $1 - \\sqrt{2}$ 같은 점도 정확히 찍을 수 있어요.",
        },
      ],
    },
    {
      id: "real",
      title: "무리수와 실수",
      blocks: [
        {
          type: "text",
          md: "$\\dfrac{(\\text{정수})}{(0\\text{이 아닌 정수})}$ 꼴로 나타낼 수 있는 수를 **유리수**, 유리수가 아닌 수를 **무리수**라고 해요. 무리수를 소수로 나타내면 **순환하지 않는 무한소수**예요. 유리수와 무리수를 통틀어 **실수**라고 해요. 직사각형의 크기와 중심을 바꿔 여러 무리수를 수직선에 찍어 보세요.",
        },
        {
          type: "widget",
          widget: "RootCompassLine",
          params: { s: 1, a: 2, b: 1 },
          caption: "1 + √5와 1 − √5를 찍어 보세요. 두 점 사이에는 수가 몇 개나 있을까요?",
        },
        {
          type: "math",
          tex: "\\begin{gathered} \\text{실수} \\begin{cases} \\text{유리수} \\\\ \\text{무리수} \\end{cases} \\\\[6pt] \\text{유리수의 예: } 3,\\; -\\tfrac{1}{2},\\; 0.\\dot{3} \\\\ \\text{무리수의 예: } \\sqrt{2},\\; -\\sqrt{5},\\; \\pi \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 가운데 무리수는 어느 것일까요?",
            choices: ["$\\sqrt{16}$", "$0.\\dot{1}\\dot{2}$", "$\\sqrt{7}$", "$-\\sqrt{\\dfrac{9}{4}}$"],
            answer: 2,
            hints: ["근호를 벗길 수 있는 수가 있나요?", "순환소수는 분수로 나타낼 수 있어요."],
            explain: "$\\sqrt{16} = 4$, $0.\\dot{1}\\dot{2} = \\dfrac{12}{99} = \\dfrac{4}{33}$, $-\\sqrt{\\dfrac{9}{4}} = -\\dfrac{3}{2}$은 유리수예요. $7$은 제곱수가 아니라서 $\\sqrt{7}$은 무리수예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "수직선 위의 모든 점은 실수 하나에 대응하고, 모든 실수는 수직선 위의 점 하나에 대응해요. 유리수만으로는 수직선에 $\\sqrt{2}$ 같은 빈자리가 남지만, **실수로는 수직선이 빈틈없이 채워져요**. 서로 다른 두 실수 사이에는 무수히 많은 실수가 있어요.",
        },
        {
          type: "callout",
          tone: "story",
          title: "A4 용지 속의 √2",
          md: "A4 용지는 $210\\,\\text{mm} \\times 297\\,\\text{mm}$예요. 긴 변이 짧은 변의 약 $1.414$배, 곧 약 $\\sqrt{2}$배예요. 이 비율이면 반으로 접어도(A5) 모양이 똑같이 유지돼요. 그래서 종이 규격에 이 비율을 써요.",
        },
      ],
    },
    {
      id: "compare",
      title: "실수의 대소 관계",
      blocks: [
        {
          type: "text",
          md: "$1 + \\sqrt{2}$와 $3$ 가운데 어느 쪽이 클까요? 수직선에 $1 + \\sqrt{2}$를 찍어 $3$과 비교해 보세요.",
        },
        {
          type: "widget",
          widget: "RootCompassLine",
          params: { s: 1, a: 1, b: 1 },
          caption: "1 + √2는 3의 왼쪽에 있나요, 오른쪽에 있나요?",
        },
        {
          type: "text",
          md: "그림 없이도 비교할 수 있어요. 두 실수 $a$, $b$의 **차**를 보면 돼요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} (1 + \\sqrt{2}) - 3 = \\sqrt{2} - 2 \\\\ = \\sqrt{2} - \\sqrt{4} < 0 \\\\ \\Rightarrow\\; 1 + \\sqrt{2} < 3 \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\sqrt{5} + 1$과 $3$의 크기를 바르게 비교한 것은 어느 것일까요?",
            choices: ["$\\sqrt{5} + 1 > 3$", "$\\sqrt{5} + 1 < 3$", "$\\sqrt{5} + 1 = 3$"],
            answer: 0,
            hints: ["$(\\sqrt{5} + 1) - 3$의 부호를 알아보세요.", "$\\sqrt{5} - 2 = \\sqrt{5} - \\sqrt{4}$예요."],
            explain: "$(\\sqrt{5} + 1) - 3 = \\sqrt{5} - 2 = \\sqrt{5} - \\sqrt{4} > 0$이므로 $\\sqrt{5} + 1 > 3$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "두 실수 $a$, $b$에 대하여 $a - b > 0$이면 $a > b$, $a - b = 0$이면 $a = b$, $a - b < 0$이면 $a < b$예요. 수직선에서는 **오른쪽에 있는 수가 더 커요**.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-never-repeat",
      question: "√2의 숫자를 아주 많이 구하면 언젠가 되풀이되지 않을까요?",
      answer: [
        {
          type: "text",
          md: "되풀이된다면 $\\sqrt{2}$는 순환소수예요. 순환소수는 꼬리 맞춰 빼기로 언제나 분수가 되니, $\\sqrt{2}$도 분수가 되어야 해요. 그런데 $\\sqrt{2}$는 분수가 될 수 없다는 것을 소인수분해로 보였어요. 그러니 아무리 멀리 가도 순환마디는 나타나지 않아요.",
        },
      ],
      children: [
        {
          id: "why-calculator",
          question: "계산기에는 1.414213562로 끝나던데요?",
          answer: [
            {
              type: "text",
              md: "화면의 칸이 모자라서 거기서 자른 어림값이에요. 실제로 $1.414213562^2 = 1.999999998\\cdots$이라 $2$가 아니에요. 유한소수는 분수이니 $\\sqrt{2}$가 될 수 없어요.",
            },
          ],
          leadsTo: "m2-repeating-decimal-to-fraction",
        },
      ],
    },
    {
      id: "why-proof",
      question: "p² = 2q²이 안 된다는 것을 어떻게 확신해요? 큰 수에서는 될 수도 있잖아요.",
      answer: [
        {
          type: "text",
          md: "수를 하나하나 확인한 것이 아니라 **모든 자연수에 대해** 따졌어요. 어떤 자연수든 제곱하면 소인수의 지수가 모두 두 배가 되어 짝수예요. $2q^2$은 거기에 $2$를 하나 더 곱했으니 $2$의 지수가 홀수예요. 크기와 상관없이 늘 그래요.",
        },
      ],
      children: [
        {
          id: "why-unique",
          question: "소인수분해가 한 가지뿐이라는 게 왜 중요해요?",
          answer: [
            {
              type: "text",
              md: "만약 한 수를 두 가지로 소인수분해할 수 있다면, 한쪽은 $2$가 짝수 번이고 다른 쪽은 홀수 번일 수도 있겠지요. 소인수분해는 순서만 다를 뿐 결과가 하나라서, $2$의 개수가 다르면 서로 다른 수라고 확신할 수 있어요.",
            },
          ],
          leadsTo: "m1-prime-factorization",
        },
        {
          id: "why-other-roots",
          question: "√3, √5도 같은 방법으로 보일 수 있어요?",
          answer: [
            {
              type: "text",
              md: "네. $p^2 = 3q^2$이면 소인수 $3$이 왼쪽에는 짝수 번, 오른쪽에는 홀수 번이에요. 일반적으로 자연수 $n$이 제곱수가 아니면 $\\sqrt{n}$은 무리수예요.",
            },
          ],
          leadsTo: "m3-square-root",
        },
      ],
    },
    {
      id: "why-pi",
      question: "π도 무리수예요? 3.14 아니에요?",
      answer: [
        {
          type: "text",
          md: "$3.14$는 어림값이에요. $\\pi = 3.14159265\\cdots$는 순환하지 않는 무한소수, 곧 무리수예요. 이 사실은 18세기에 람베르트가 처음 증명했어요. 증명은 $\\sqrt{2}$보다 훨씬 어려워서 중학교에서는 다루지 않아요.",
        },
      ],
      children: [
        {
          id: "why-pi-measure",
          question: "그럼 원주율은 어떻게 처음 알게 됐어요?",
          answer: [
            {
              type: "text",
              md: "원의 둘레를 지름으로 나눈 값이 원의 크기와 상관없이 일정하다는 데서 시작해요. 원 안과 밖에 다각형을 그려 그 값을 점점 좁혀 갔어요. $\\sqrt{2}$의 칸을 좁혀 간 것과 비슷한 생각이에요.",
            },
          ],
          leadsTo: "e6-circumference",
        },
      ],
    },
    {
      id: "why-gaps",
      question: "유리수 사이에는 늘 또 유리수가 있는데, 어떻게 수직선에 빈틈이 있어요?",
      answer: [
        {
          type: "text",
          md: "두 유리수 사이에 무수히 많은 유리수가 있는 것은 맞아요. 그래도 $\\sqrt{2}$의 자리에는 유리수가 하나도 없어요. 유리수가 아무리 빽빽해도 $\\sqrt{2}$, $\\sqrt{3}$, $\\pi$ 같은 자리가 비어 있고, 무리수가 그 자리를 채워요.",
        },
      ],
      children: [
        {
          id: "why-between",
          question: "두 유리수 사이의 유리수는 어떻게 찾아요?",
          answer: [
            {
              type: "text",
              md: "두 수를 더해 $2$로 나누면 그 한가운데 수가 나와요. 예를 들어 $\\dfrac{1}{3}$과 $\\dfrac{1}{2}$ 사이에는 $\\dfrac{5}{12}$가 있어요. 이것을 끝없이 되풀이할 수 있어요.",
            },
          ],
          leadsTo: "m1-integers",
        },
      ],
    },
    {
      id: "why-all-roots",
      question: "근호가 있으면 모두 무리수예요?",
      answer: [
        {
          type: "text",
          md: "아니에요. $\\sqrt{4} = 2$, $\\sqrt{\\dfrac{9}{4}} = \\dfrac{3}{2}$, $\\sqrt{0.09} = 0.3$처럼 근호를 벗길 수 있으면 유리수예요. 근호가 붙었는지가 아니라, **분수로 나타낼 수 있는지**로 판단해요.",
        },
      ],
      children: [
        {
          id: "why-sum-irrational",
          question: "1 + √2도 무리수예요?",
          answer: [
            {
              type: "text",
              md: "네. $1 + \\sqrt{2}$가 유리수 $r$이라면 $\\sqrt{2} = r - 1$도 유리수가 되어야 해요. 그런데 $\\sqrt{2}$는 유리수가 아니니 $1 + \\sqrt{2}$도 무리수예요.",
            },
          ],
          leadsTo: "m1-integer-add-sub",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "pick-irrational",
      title: "무리수 고르기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "다음 가운데 무리수는 어느 것일까요?",
        choices: ["$\\sqrt{0.04}$", "$\\sqrt{12}$", "$-\\sqrt{25}$", "$0.\\dot{3}$"],
        answer: 1,
        hints: ["근호를 벗길 수 있는지 확인해 보세요."],
        explain: "$\\sqrt{0.04} = 0.2$, $-\\sqrt{25} = -5$, $0.\\dot{3} = \\dfrac{1}{3}$은 유리수예요. $12$는 제곱수가 아니라서 $\\sqrt{12}$는 무리수예요.",
      },
    },
    {
      id: "count-irrational",
      title: "무리수는 몇 개",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "다음 수 가운데 무리수는 몇 개일까요?\n\n$\\sqrt{3}$, $\\sqrt{16}$, $\\pi$, $0.\\dot{1}$, $-\\sqrt{\\dfrac{1}{4}}$, $1 + \\sqrt{2}$",
        answer: 3,
        unit: "개",
        hints: ["$\\sqrt{16}$과 $-\\sqrt{\\dfrac{1}{4}}$은 근호를 벗길 수 있어요.", "순환소수는 유리수예요."],
        explain: "$\\sqrt{16} = 4$, $0.\\dot{1} = \\dfrac{1}{9}$, $-\\sqrt{\\dfrac{1}{4}} = -\\dfrac{1}{2}$은 유리수예요. 무리수는 $\\sqrt{3}$, $\\pi$, $1 + \\sqrt{2}$로 $3$개예요.",
      },
    },
    {
      id: "plot-two-minus-root5",
      title: "2 − √5를 찍어라",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "수직선 위에 $2 - \\sqrt{5}$를 나타내는 점을 찍어 보세요.",
        widget: "RootCompassLine",
        params: { s: 0, a: 1, b: 1 },
        goal: (s) => {
          const t = compass(s);
          return !!t && t.s === 2 && t.r2 === 5 && t.side === "left";
        },
        hints: ["대각선의 길이가 $\\sqrt{5}$가 되려면 직사각형의 가로, 세로가 얼마여야 하나요?", "중심을 $2$에 두고, 왼쪽으로 돌려요."],
        explain: "가로 $2$, 세로 $1$(또는 가로 $1$, 세로 $2$)인 직사각형의 대각선은 $\\sqrt{2^2 + 1^2} = \\sqrt{5}$예요. 중심을 $2$에 두고 왼쪽으로 돌리면 $2 - \\sqrt{5} \\approx -0.236$에 닿아요.",
      },
    },
    {
      id: "true-inequality",
      title: "옳은 부등식",
      level: 2,
      question: {
        kind: "choice",
        prompt: "다음 가운데 옳은 것은 어느 것일까요?",
        choices: ["$2 < \\sqrt{3}$", "$\\sqrt{5} - 1 > 1$", "$3 - \\sqrt{2} < 1$", "$\\sqrt{6} + 1 < 3$"],
        answer: 1,
        hints: ["두 수의 차의 부호를 보세요.", "$\\sqrt{5} - 1 - 1 = \\sqrt{5} - 2$예요."],
        explain: "$2 = \\sqrt{4} > \\sqrt{3}$이라 첫째는 틀려요. $(\\sqrt{5} - 1) - 1 = \\sqrt{5} - \\sqrt{4} > 0$이라 둘째는 옳아요. $(3 - \\sqrt{2}) - 1 = \\sqrt{4} - \\sqrt{2} > 0$이라 셋째는 틀리고, $(\\sqrt{6} + 1) - 3 = \\sqrt{6} - \\sqrt{4} > 0$이라 넷째도 틀려요.",
      },
    },
    {
      id: "root7-digits",
      title: "√7을 소수 셋째 자리까지",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "칸을 좁혀 가며 $\\sqrt{7}$을 **소수 셋째 자리까지** 찾아보세요.",
        widget: "RootDigitHunter",
        params: { n: 7, places: 3 },
        goal: (s) => {
          const t = digits(s);
          return !!t && t.n === 7 && t.places >= 3;
        },
        hints: ["$2^2 = 4 < 7 < 9 = 3^2$이에요.", "$2.6^2 = 6.76$, $2.7^2 = 7.29$예요. 다음 자리도 같은 방법으로 찾아요."],
        explain: "$2.645^2 = 6.996025 < 7 < 2.646^2 = 7.001316$이라 $\\sqrt{7} = 2.645\\cdots$예요.",
      },
    },
    {
      id: "count-to-50",
      title: "1부터 50까지",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$1$부터 $50$까지의 자연수 $n$ 가운데 $\\sqrt{n}$이 무리수가 되는 것은 몇 개일까요?",
        answer: 43,
        unit: "개",
        hints: ["$\\sqrt{n}$이 유리수가 되는 $n$은 어떤 수인가요?", "자연수 $n$이 제곱수가 아니면 $\\sqrt{n}$은 무리수예요."],
        explain: "$\\sqrt{n}$이 유리수가 되는 것은 $n$이 제곱수 $1, 4, 9, 16, 25, 36, 49$일 때로 $7$개예요. 나머지 $50 - 7 = 43$개는 제곱수가 아니라서 $\\sqrt{n}$이 무리수예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "happy" }, { who: "junho", mood: "surprised", pose: "point" }],
      prop: { item: "paper", label: "$p^2 \\ne 2q^2$" },
      lines: [
        { who: "minseo", text: "$2q^2$에는 짝 없는 2가 남아서 $p^2$이 될 수 없어." },
        { who: "junho", text: "그럼 $\\sqrt{2}$는 분수가 아니네. 소수가 끝나지도, 되풀이되지도 않아!" },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "harin", text: "그래도 수직선 위에는 딱 한 점으로 있어!" },
        { who: "pago", text: "분수가 되는 유리수와 안\u00a0되는 무리수, 모두 실수예요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M3RootTwoPairs" },
    line: "분수로 나타낼 수 없는 수가 무리수예요. 유리수와 무리수를 모두 모으면 실수예요.",
  },
};

export default lesson;
