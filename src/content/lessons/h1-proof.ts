/**
 * 명제의 증명과 절대부등식(고1 공통수학2). "항상 그렇다"를 확신하는 방법인 증명,
 * 대우를 이용한 증명과 귀류법(√2는 무리수), 그리고 절대부등식.
 * 산술평균과 기하평균의 관계는 직사각형 넷과 가운데 빈 정사각형, 반원 속 두 선분으로 먼저 본다.
 */
import type { Lesson } from "@/content/types";
import type { AmGmAreaCompareState } from "@/widgets/AmGmAreaCompare";

const amgm = (s: unknown): AmGmAreaCompareState | null =>
  s && typeof s === "object" && "product" in s && "sum" in s && "hole" in s ? (s as AmGmAreaCompareState) : null;

const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

const lesson: Lesson = {
  conceptId: "h1-proof",

  hook: {
    title: "빈틈은 언제 사라질까",
    md: `한 변의 길이가 $a + b$인 정사각형 안에 가로 $a$, 세로 $b$인 직사각형 넷을 바람개비처럼 놓았어요. 가운데에 빈 곳이 남아요.

$a$와 $b$를 바꿔 보세요. 직사각형 넷이 큰 정사각형을 **넘치는** 일이 있을까요? 빈 곳이 사라지는 때는 언제인가요?

몇 번 해 보면 짐작이 생겨요. 하지만 모든 양수 $a$, $b$를 다 넣어 볼 수는 없어요. '**항상** 그렇다'는 어떻게 확신할 수 있을까요?`,
    widget: { widget: "AmGmAreaCompare", params: { a: 5, b: 2, view: "square", lock: ["view"] } },
  },

  steps: [
    {
      id: "what-is-proof",
      title: "정의, 증명, 정리",
      blocks: [
        {
          type: "text",
          md: `용어의 뜻을 명확하게 정한 문장을 **정의**라고 해요. 정의와 이미 옳다고 밝혀진 성질을 근거로 어떤 명제가 참임을 논리적으로 밝히는 과정을 **증명**이라 하고, 증명된 참인 명제 가운데 기본이 되는 것을 **정리**라고 해요.`,
        },
        {
          type: "callout",
          tone: "history",
          title: "마흔 번 맞고 깨지는 규칙",
          md: "오일러는 식 $n^{2} + n + 41$에 $n = 0, 1, 2, \\cdots, 39$를 넣으면 모두 소수가 나온다는 것을 알아냈어요. 마흔 번을 연달아 맞았지만 $n = 40$에서는 $40^{2} + 40 + 41 = 1681 = 41^{2}$으로 소수가 아니에요. 예를 많이 확인하는 것은 증명이 아니에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 가운데 **정의**인 것은 어느 것일까요?",
            choices: [
              "이등변삼각형의 두 밑각의 크기는 같다.",
              "두 변의 길이가 같은 삼각형을 이등변삼각형이라고 한다.",
              "삼각형의 세 내각의 크기의 합은 180°이다.",
              "직각삼각형에서 빗변의 길이의 제곱은 나머지 두 변의 길이의 제곱의 합과 같다.",
            ],
            answer: 1,
            hints: ["용어의 뜻을 정한 문장을 찾아요.", "나머지는 뜻을 정한 것이 아니라, 증명해서 얻은 성질이에요."],
            explain: "'이등변삼각형'이라는 말의 뜻을 정한 둘째 문장이 정의예요. 나머지는 정의로부터 증명한 성질, 곧 정리예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**증명**은 가정에서 출발해 정의와 이미 밝혀진 성질만으로 결론에 닿는 길이에요. 예를 드는 것과 달리 **모든 경우를 한꺼번에** 덮어요.",
        },
      ],
    },
    {
      id: "by-contrapositive",
      title: "대우를 이용한 증명",
      blocks: [
        {
          type: "text",
          md: "자연수 $n$에 대하여 명제 '$n^{2}$이 짝수이면 $n$은 짝수이다'를 증명하려고 해요. $n^{2}$이 짝수라는 것에서 바로 출발하기는 어려워요. '대우'를 눌러 어떤 명제로 바뀌는지 보세요.",
        },
        {
          type: "widget",
          widget: "ConditionVennSorter",
          params: { mode: "prop", p: "sqeven", q: "even", universe: upTo(10), forms: true },
          caption: "카드 10장에서는 참이에요. 대우는 어떤 수에서 출발하는 명제인가요?",
        },
        {
          type: "text",
          md: `명제와 대우는 참·거짓이 같으니 **대우가 참임을 보이면** 돼요.

**대우**: $n$이 홀수이면 $n^{2}$은 홀수이다.

$n$이 홀수이면 $n = 2k - 1$($k$는 자연수)로 쓸 수 있어요.`,
        },
        {
          type: "math",
          tex: "\\begin{aligned} n^{2} &= (2k - 1)^{2} = 4k^{2} - 4k + 1 \\\\ &= 2(2k^{2} - 2k) + 1 \\end{aligned}",
        },
        {
          type: "text",
          md: "$2k^{2} - 2k$는 0 또는 자연수이니 $n^{2}$은 홀수예요. 대우가 참이므로 원래 명제도 참이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "자연수 $n$에 대하여 명제 '$n^{2}$이 3의 배수이면 $n$은 3의 배수이다'를 대우를 이용하여 증명하려고 해요. 무엇을 보이면 될까요?",
            choices: [
              "$n$이 3의 배수이면 $n^{2}$은 3의 배수이다.",
              "$n^{2}$이 3의 배수가 아니면 $n$은 3의 배수가 아니다.",
              "$n$이 3의 배수가 아니면 $n^{2}$은 3의 배수가 아니다.",
              "$n$이 3의 배수가 아니면 $n^{2}$은 3의 배수이다.",
            ],
            answer: 2,
            hints: ["대우는 가정과 결론을 각각 부정하고 자리를 바꾼 명제예요."],
            explain: "대우는 '$n$이 3의 배수가 아니면 $n^{2}$은 3의 배수가 아니다'예요. 첫째는 역, 둘째는 부정만 하고 자리를 바꾸지 않은 것이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "결론을 부정한 쪽이 **식으로 쓰기 쉬울 때** 대우를 이용해요. '짝수이다', '0이 아니다', '적어도 하나는 ~이다' 같은 결론에서 자주 써요.",
        },
      ],
    },
    {
      id: "by-contradiction",
      title: "귀류법",
      blocks: [
        {
          type: "text",
          md: "$\\sqrt{2}$를 소수로 나타내면 끝없이 이어져요. 자리를 더 찾아보세요.",
        },
        {
          type: "widget",
          widget: "RootDigitHunter",
          params: { n: 2, places: 3 },
          caption: "아무리 찾아도 딱 떨어지지 않아요. 하지만 '아직 못 찾은 것'과 '없는 것'은 같은 말일까요?",
        },
        {
          type: "text",
          md: `'$\\sqrt{2}$는 유리수가 아니다'처럼 **없음**을 말하는 명제는 직접 보이기 어려워요. 이럴 때는 **결론을 부정하면 모순이 생김**을 보여요. 이 방법을 **귀류법**이라고 해요.

**증명** $\\sqrt{2}$가 유리수라고 가정해요. 그러면 서로소인 두 자연수 $m$, $n$으로 $\\sqrt{2} = \\dfrac{n}{m}$이라 쓸 수 있어요.`,
        },
        {
          type: "math",
          tex: "\\sqrt{2} = \\frac{n}{m} \\ \\Rightarrow\\ 2 = \\frac{n^{2}}{m^{2}} \\ \\Rightarrow\\ n^{2} = 2m^{2}",
        },
        {
          type: "text",
          md: `$n^{2}$이 짝수이니 앞 단계에서 증명한 대로 $n$도 짝수예요. $n = 2k$로 놓으면 $4k^{2} = 2m^{2}$, 곧 $m^{2} = 2k^{2}$이에요. 그러면 $m^{2}$도 짝수이니 $m$도 짝수예요.

$m$, $n$이 모두 짝수이면 공약수 2가 있어요. 이것은 $m$, $n$이 **서로소라는 가정에 모순**이에요. 따라서 $\\sqrt{2}$는 유리수가 아니에요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "명제 '$\\sqrt{3}$은 무리수이다'를 귀류법으로 증명할 때, 맨 처음에 하는 일은 무엇일까요?",
            choices: ["$\\sqrt{3}$이 무리수라고 가정한다.", "$\\sqrt{3}$이 유리수라고 가정한다.", "$\\sqrt{3}$의 소수 부분을 계속 구한다.", "$\\sqrt{3} = 1.732$로 놓는다."],
            answer: 1,
            hints: ["귀류법은 결론을 부정하는 데서 출발해요."],
            explain: "결론 '무리수이다'를 부정하여 '유리수이다'라고 가정하고, 그 가정에서 모순을 이끌어 내요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**귀류법**: 결론을 부정한다 → 논리적으로 따라간다 → 모순에 닿는다 → 그러니 결론의 부정이 틀렸다. 명제는 참 아니면 거짓이니, 부정이 거짓이면 원래 명제가 참이에요.",
        },
      ],
    },
    {
      id: "absolute-inequality",
      title: "절대부등식",
      blocks: [
        {
          type: "text",
          md: "부등식 $x > 3$은 $x$의 값에 따라 참이기도 거짓이기도 해요. 그런데 $x^{2} - 2x + 2 > 0$은 어떨까요? 아래 그래프는 $y = (x - 1)^{2} + 1$이에요. 꼭짓점을 옮기며 그래프가 $x$축에 닿거나 아래로 내려가는 때를 찾아보세요.",
        },
        {
          type: "widget",
          widget: "GraphPlotter",
          params: { mode: "vertex", a: 1, p: 1, q: 1, view: [-5, 5, -3, 7], table: false, lock: ["a"] },
          caption: "q가 어떤 값일 때 모든 x에서 y > 0인가요? p를 바꾸면 달라지나요?",
        },
        {
          type: "text",
          md: `문자에 **어떤 실수를 넣어도 항상 성립하는** 부등식을 **절대부등식**이라고 해요.

$x^{2} - 2x + 2 = (x - 1)^{2} + 1$이고, 실수를 제곱한 값은 0 이상이니 $(x - 1)^{2} + 1 \\geq 1 > 0$이에요. 넣어 보지 않고도 모든 실수에서 성립함을 알 수 있어요.`,
        },
        {
          type: "text",
          md: `절대부등식을 증명할 때 쓰는 기본 성질이에요. $a$, $b$가 실수일 때,

- $a > b \\iff a - b > 0$
- $a^{2} \\geq 0$
- $a^{2} + b^{2} = 0 \\iff a = b = 0$
- $a > 0$, $b > 0$일 때, $a > b \\iff a^{2} > b^{2}$`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$x$가 실수일 때, 다음 가운데 **절대부등식**인 것은 어느 것일까요?",
            choices: ["$x^{2} > 0$", "$x^{2} + 4 \\geq 4x$", "$2x > x$", "$x^{2} \\geq x$"],
            answer: 1,
            hints: ["성립하지 않는 $x$가 하나라도 있으면 절대부등식이 아니에요. $0$, 음수, $\\frac{1}{2}$ 같은 값을 넣어 보세요.", "$x^{2} + 4 - 4x$를 완전제곱식으로 바꿔 보세요."],
            explain: "$x^{2} + 4 - 4x = (x - 2)^{2} \\geq 0$이니 모든 실수에서 성립해요. $x^{2} > 0$은 $x = 0$에서, $2x > x$는 $x = -1$에서, $x^{2} \\geq x$는 $x = \\frac{1}{2}$에서 성립하지 않아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$A \\geq B$를 증명하려면 **$A - B$를 만들어 0 이상임**을 보여요. 완전제곱식으로 묶을 수 있으면 끝이에요.",
        },
      ],
    },
    {
      id: "am-gm",
      title: "산술평균과 기하평균의 관계",
      blocks: [
        {
          type: "text",
          md: "다시 처음 그림이에요. 큰 정사각형의 넓이는 $(a + b)^{2}$, 직사각형 넷의 넓이는 $4ab$, 가운데 빈 곳의 넓이는 $(a - b)^{2}$이에요. '반원' 그림으로도 바꿔 보세요.",
        },
        {
          type: "widget",
          widget: "AmGmAreaCompare",
          params: { a: 6, b: 2, view: "square" },
          caption: "빈 곳의 넓이가 음수가 될 수 있나요? 반원에서 금색 수선이 점선 반지름보다 길어질 수 있나요?",
        },
        {
          type: "text",
          md: "두 양수 $a$, $b$에 대하여 $\\dfrac{a + b}{2}$를 **산술평균**, $\\sqrt{ab}$를 **기하평균**이라고 해요. 그림에서 본 것을 식으로 증명해요.",
        },
        {
          type: "math",
          tex: "a + b - 2\\sqrt{ab} = (\\sqrt{a} - \\sqrt{b})^{2} \\geq 0",
        },
        {
          type: "math",
          tex: "\\frac{a + b}{2} \\geq \\sqrt{ab}",
        },
        {
          type: "text",
          md: "등호는 $a = b$일 때 성립해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$x > 0$일 때, $x + \\dfrac{9}{x}$의 최솟값을 구해 보세요.",
            answer: 6,
            hints: ["$x$와 $\\dfrac{9}{x}$는 둘 다 양수예요. 두 수의 곱은 얼마인가요?", "$a + b \\geq 2\\sqrt{ab}$에 넣어 보세요."],
            explain: "$x + \\dfrac{9}{x} \\geq 2\\sqrt{x \\times \\dfrac{9}{x}} = 2\\sqrt{9} = 6$이에요. 등호는 $x = \\dfrac{9}{x}$, 곧 $x = 3$일 때 성립하니 최솟값은 6이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$a > 0$, $b > 0$이면 $a + b \\geq 2\\sqrt{ab}$예요. **곱이 일정하면 합의 최솟값**을, **합이 일정하면 곱의 최댓값**을 알 수 있어요. 둘 다 $a = b$일 때예요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "최솟값이라고 말하려면 **등호가 실제로 성립하는 값이 있는지** 꼭 확인해요. 그리고 이 부등식은 $a$, $b$가 모두 **양수**일 때만 쓸 수 있어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-examples-not-proof",
      question: "예를 아주 많이 확인하면 증명한 것 아니에요?",
      answer: [
        {
          type: "text",
          md: "아니에요. 자연수나 실수는 끝없이 많아서, 확인한 예가 아무리 많아도 확인하지 않은 것이 더 많아요. $n^{2} + n + 41$은 $n = 0$부터 39까지 마흔 번 연속으로 소수이다가 $n = 40$에서 $41^{2}$이 돼요. 증명은 낱낱의 예가 아니라 **문자**로 모든 경우를 한꺼번에 다뤄요.",
        },
      ],
      children: [
        {
          id: "why-counterexample-enough",
          question: "그런데 거짓임을 보일 때는 왜 예 하나로 충분해요?",
          answer: [
            {
              type: "text",
              md: "'모든 경우에 성립한다'는 주장은 한 번만 어긋나도 깨지기 때문이에요. 참임을 보이려면 모든 경우를 덮어야 하고, 거짓임을 보이려면 반례 하나면 돼요.",
            },
          ],
          leadsTo: "h1-proposition",
        },
      ],
    },
    {
      id: "why-contrapositive-proves",
      question: "대우를 증명했는데 왜 원래 명제가 증명된 거예요?",
      answer: [
        {
          type: "text",
          md: "명제와 대우는 반례가 **똑같기** 때문이에요. $p \\to q$의 반례는 '$p$이면서 $q$가 아닌 것'이고, $\\sim q \\to \\sim p$의 반례도 '$q$가 아니면서 $p$인 것'이에요. 대우가 참이라는 것은 그런 반례가 없다는 뜻이니, 원래 명제에도 반례가 없어요.",
        },
      ],
      leadsTo: "h1-necessary-sufficient",
    },
    {
      id: "why-contradiction-works",
      question: "귀류법은 틀린 것을 가정하는데, 그래도 믿을 수 있어요?",
      answer: [
        {
          type: "text",
          md: "틀린 것을 '가정'했을 뿐, 그다음 걸음은 모두 올바른 논리로 가요. 올바르게 걸었는데 말이 안 되는 곳에 닿았다면 **출발점이 틀렸다**는 뜻이에요. 명제는 참 아니면 거짓이니, '결론이 거짓'이 틀렸으면 결론은 참이에요.",
        },
      ],
      children: [
        {
          id: "why-coprime-in-proof",
          question: "√2 증명에서 왜 m, n을 서로소라고 둬요?",
          answer: [
            {
              type: "text",
              md: "유리수는 분수로 쓸 수 있고, 분수는 약분하면 **기약분수** 하나로 정해져요. 기약분수는 분모와 분자가 서로소예요. 이렇게 두어야 'm, n이 모두 짝수'가 나왔을 때 서로소와 부딪혀 모순이 돼요. 서로소라고 두지 않으면 '그럼 약분하면 되지'로 끝나 버려요.",
            },
          ],
          leadsTo: "m3-irrational-real",
        },
        {
          id: "why-two-methods-differ",
          question: "대우를 이용한 증명과 귀류법은 무엇이 달라요?",
          answer: [
            {
              type: "text",
              md: "둘 다 결론의 부정에서 출발해요. 대우를 이용한 증명은 $\\sim q$에서 출발해 꼭 **$\\sim p$에 닿아야** 해요. 귀류법은 결론을 부정한 뒤 **어떤 모순이든** 나오면 돼요. 가정과 부딪혀도 되고, 이미 아는 사실과 부딪혀도 돼요. 그래서 귀류법은 '~이면'의 꼴이 아닌 명제에도 쓸 수 있어요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-positive-only",
      question: "산술평균과 기하평균의 관계에서 왜 a, b가 양수여야 해요?",
      answer: [
        {
          type: "text",
          md: "증명에서 $\\sqrt{a}$, $\\sqrt{b}$를 썼어요. 음수의 제곱근은 실수가 아니라서 그 걸음을 뗄 수 없어요. 실제로 $a = -1$, $b = -4$이면 산술평균은 $-\\dfrac{5}{2}$, $\\sqrt{ab} = \\sqrt{4} = 2$라서 부등식이 성립하지 않아요.",
        },
      ],
      children: [
        {
          id: "why-equality-when-equal",
          question: "등호는 왜 a = b일 때만 성립해요?",
          answer: [
            {
              type: "text",
              md: "$a + b - 2\\sqrt{ab} = (\\sqrt{a} - \\sqrt{b})^{2}$이에요. 제곱이 0이 되는 것은 괄호 안이 0일 때뿐이니 $\\sqrt{a} = \\sqrt{b}$, 곧 $a = b$일 때예요. 그림에서는 가운데 빈 정사각형의 한 변 $|a - b|$가 0이 되는 순간이에요.",
            },
            { type: "widget", widget: "AmGmAreaCompare", params: { a: 5, b: 3, view: "square", lock: ["view"] }, caption: "빈 곳이 사라지게 해 보세요. 그때 a와 b는 어떤 사이인가요?" },
          ],
        },
        {
          id: "why-semicircle-height",
          question: "반원에서 수선의 길이가 왜 √(ab)예요?",
          answer: [
            {
              type: "text",
              md: "지름의 양 끝과 반원 위의 점을 이으면, 반원에 대한 원주각이라서 그 각이 90°예요. 수선은 이 직각삼각형을 닮은 두 직각삼각형으로 나눠요. 닮음비에서 $a : h = h : b$이니 $h^{2} = ab$, 곧 $h = \\sqrt{ab}$예요. 수선은 반원 안에 있으니 반지름 $\\dfrac{a + b}{2}$보다 길 수 없어요.",
            },
            { type: "widget", widget: "AmGmAreaCompare", params: { a: 8, b: 2, view: "semicircle", lock: ["view"] }, caption: "점을 끌어 수선이 가장 길어지는 곳을 찾아보세요." },
          ],
          leadsTo: "m3-inscribed-angle",
        },
      ],
    },
    {
      id: "why-use-am-gm",
      question: "산술평균과 기하평균의 관계는 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "**최댓값과 최솟값**을 구할 때 써요. 길이 20m인 울타리로 직사각형 밭을 만들면 가로와 세로의 합이 10m예요. $a + b = 10$이면 $\\sqrt{ab} \\leq 5$이니 넓이 $ab$는 25㎡를 넘을 수 없고, $a = b = 5$인 정사각형일 때 가장 넓어요.",
        },
        { type: "widget", widget: "AmGmAreaCompare", params: { a: 8, fixedSum: 10, view: "square", lock: ["view"] }, caption: "합이 10으로 고정돼 있어요. 직사각형 넷의 넓이 4ab가 가장 커지는 때는 언제인가요?" },
      ],
      children: [
        {
          id: "why-fixed-product",
          question: "거꾸로 넓이가 정해져 있으면요?",
          answer: [
            {
              type: "text",
              md: "넓이가 $ab = 36$으로 정해진 직사각형 밭에 울타리를 두르면 둘레는 $2(a + b)$예요. $a + b \\geq 2\\sqrt{36} = 12$이니 둘레는 24 이상이고, $a = b = 6$인 정사각형일 때 울타리가 가장 적게 들어요.",
            },
          ],
          leadsTo: "m3-square-root",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "min-sum",
      title: "합의 최솟값",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$a > 0$, $b > 0$이고 $ab = 16$일 때, $a + b$의 최솟값을 구해 보세요.",
        answer: 8,
        hints: ["$a + b \\geq 2\\sqrt{ab}$를 써요.", "등호가 성립하는 $a$, $b$가 있는지도 확인해요."],
        explain: "$a + b \\geq 2\\sqrt{16} = 8$이고, $a = b = 4$일 때 등호가 성립해요. 최솟값은 8이에요.",
      },
    },
    {
      id: "first-step",
      title: "증명 방법 고르기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "실수 $a$, $b$에 대하여 명제 '$ab = 0$이면 $a = 0$ 또는 $b = 0$이다'를 **대우를 이용하여** 증명하려고 해요. 무엇을 보이면 될까요?",
        choices: [
          "$a = 0$ 또는 $b = 0$이면 $ab = 0$이다.",
          "$a \\neq 0$ 또는 $b \\neq 0$이면 $ab \\neq 0$이다.",
          "$a \\neq 0$ 그리고 $b \\neq 0$이면 $ab \\neq 0$이다.",
          "$ab \\neq 0$이면 $a \\neq 0$ 그리고 $b \\neq 0$이다.",
        ],
        answer: 2,
        hints: ["'또는'의 부정은 무엇인가요?", "부정한 뒤 가정과 결론의 자리를 바꿔요."],
        explain: "'$a = 0$ 또는 $b = 0$'의 부정은 '$a \\neq 0$ 그리고 $b \\neq 0$'이에요. 대우는 '$a \\neq 0$ 그리고 $b \\neq 0$이면 $ab \\neq 0$이다'예요.",
      },
    },
    {
      id: "fence-min",
      title: "넓이는 그대로, 합은 가장 작게",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "지금 $a = 9$, $b = 4$로 $ab = 36$이에요. **$ab = 36$을 지키면서 $a + b$가 가장 작아지게** $a$와 $b$를 맞춰 보세요.",
        widget: "AmGmAreaCompare",
        params: { a: 9, b: 4, min: 1, max: 12, view: "square", lock: ["view"] },
        goal: (s) => {
          const m = amgm(s);
          return !!m && m.product === 36 && m.sum === 12;
        },
        hints: ["곱이 36인 두 자연수 짝을 모두 떠올려 합을 비교해요.", "가운데 빈 곳이 작을수록 $a$와 $b$가 가까워요. 빈 곳이 사라지면?"],
        explain: "$a + b \\geq 2\\sqrt{36} = 12$이고 등호는 $a = b = 6$일 때 성립해요. $9 + 4 = 13$, $12 + 3 = 15$보다 $6 + 6 = 12$가 작아요. 이때 가운데 빈 곳이 사라져요.",
      },
    },
    {
      id: "min-4x-9-over-x",
      title: "최솟값 구하기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$x > 0$일 때, $4x + \\dfrac{9}{x}$의 최솟값을 구해 보세요.",
        answer: 12,
        hints: ["$4x$와 $\\dfrac{9}{x}$의 곱은 $x$와 상관없이 일정해요.", "$2\\sqrt{4x \\times \\dfrac{9}{x}}$를 계산해요."],
        explain: "$4x + \\dfrac{9}{x} \\geq 2\\sqrt{4x \\times \\dfrac{9}{x}} = 2\\sqrt{36} = 12$예요. 등호는 $4x = \\dfrac{9}{x}$, 곧 $x = \\dfrac{3}{2}$일 때 성립하니 최솟값은 12예요.",
      },
    },
    {
      id: "geometric-mean-8",
      title: "기하평균 맞추기",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "$a + b = 20$으로 고정돼 있어요. 지름 위의 점을 옮겨 **기하평균 $\\sqrt{ab}$가 정확히 8**이 되게 해 보세요.",
        widget: "AmGmAreaCompare",
        params: { a: 10, fixedSum: 20, view: "semicircle", lock: ["view"] },
        goal: (s) => {
          const m = amgm(s);
          return !!m && m.sum === 20 && m.product === 64;
        },
        hints: ["$\\sqrt{ab} = 8$이면 $ab$는 얼마인가요?", "합이 20이고 곱이 64인 두 수를 찾아요. 이차방정식 $t^{2} - 20t + 64 = 0$의 두 근이에요."],
        explain: "$ab = 64$, $a + b = 20$이니 $t^{2} - 20t + 64 = (t - 4)(t - 16) = 0$에서 두 수는 4와 16이에요. 이때 산술평균은 10, 기하평균은 8로 산술평균이 더 커요.",
      },
    },
    {
      id: "shifted-am-gm",
      title: "모양을 바꿔서",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$x > 1$일 때, $x + \\dfrac{1}{x - 1}$의 최솟값을 구해 보세요.",
        answer: 3,
        hints: ["$x$와 $\\dfrac{1}{x - 1}$의 곱은 일정하지 않아요. 곱이 일정해지도록 식의 모양을 바꿔요.", "$x = (x - 1) + 1$로 쓰면 $(x - 1)$과 $\\dfrac{1}{x - 1}$이 짝이 돼요."],
        explain: "$x + \\dfrac{1}{x - 1} = (x - 1) + \\dfrac{1}{x - 1} + 1$이에요. $x - 1 > 0$이니 $(x - 1) + \\dfrac{1}{x - 1} \\geq 2\\sqrt{1} = 2$이고, 전체는 $3$ 이상이에요. 등호는 $x - 1 = \\dfrac{1}{x - 1}$, 곧 $x = 2$일 때 성립하니 최솟값은 3이에요.",
      },
    },
  ],
};

export default lesson;
