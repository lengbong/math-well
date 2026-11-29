/**
 * 여러 가지 방정식(고1 공통수학1): 삼차·사차방정식(인수분해, 치환)과 연립이차방정식.
 * HigherDegreeRootSplitter로 근 하나를 찾을 때마다 차수를 내리고,
 * LineCurveMeetFinder로 일차식의 직선 위를 걸으며 이차식까지 참이 되는 자리를 찾는다(= 대입).
 */
import type { Lesson } from "@/content/types";
import type { HigherDegreeRootSplitterState } from "@/widgets/HigherDegreeRootSplitter";
import type { LineCurveMeetState } from "@/widgets/LineCurveMeetFinder";

const split = (s: unknown): HigherDegreeRootSplitterState | null =>
  s && typeof s === "object" && "factors" in s && "quotient" in s ? (s as HigherDegreeRootSplitterState) : null;
const meet = (s: unknown): LineCurveMeetState | null => (s && typeof s === "object" && "found" in s && "hit" in s ? (s as LineCurveMeetState) : null);

const lesson: Lesson = {
  conceptId: "h1-higher-degree-equation",

  hook: {
    title: "부피가 60인 상자",
    md: `가로, 세로, 높이가 각각 $x$, $x + 1$, $x + 2$인 상자가 있어요. 부피가 60이 되려면 $x$는 얼마여야 할까요? 식으로 쓰면 $x(x + 1)(x + 2) = 60$, 전개해서 정리하면 이렇게 돼요.

$$x^3 + 3x^2 + 2x - 60 = 0$$

$x^3$이 들어 있어서 이차방정식의 근의 공식은 쓸 수 없어요. 그래도 아래에서 $x$에 정수를 넣다 보면 좌변이 0이 되는 수를 하나 찾을 수 있어요. 그 수를 찾은 다음에는 무슨 일이 생기나요?`,
    widget: { widget: "HigherDegreeRootSplitter", params: { coeffs: [1, 3, 2, -60], x: 0, min: -6, max: 6, yRange: [-80, 80] } },
  },

  steps: [
    {
      id: "cubic-factor",
      title: "근 하나를 찾으면 차수가 내려가요",
      blocks: [
        {
          type: "text",
          md: "다항식 $f(x)$에 대해 $f(x) = 0$이 삼차식이면 **삼차방정식**, 사차식이면 **사차방정식**이라고 해요. 푸는 열쇠는 인수정리예요. $f(\\alpha) = 0$이면 $f(x)$는 $x - \\alpha$로 나누어떨어져요. 그러면 삼차식이 (일차식) × (이차식)으로 쪼개져요.",
        },
        {
          type: "widget",
          widget: "HigherDegreeRootSplitter",
          params: { coeffs: [1, -6, 11, -6], x: 0 },
          caption: "0이 되는 수를 찾아 나눠 보세요. 한 번 나눈 뒤 남은 식은 몇 차식인가요?",
        },
        {
          type: "math",
          tex: "\\begin{aligned} x^3 - 6x^2 + 11x - 6 &= 0 \\\\ (x - 1)(x^2 - 5x + 6) &= 0 \\\\ (x - 1)(x - 2)(x - 3) &= 0 \\end{aligned}",
        },
        {
          type: "text",
          md: "곱이 0이면 인수 중 하나가 0이니까 $x = 1$ 또는 $x = 2$ 또는 $x = 3$이에요. 넣어 볼 수는 아무 수나 고르지 않아요. 최고차항의 계수가 1이면 **상수항의 약수**($\\pm 1, \\pm 2, \\pm 3, \\pm 6$)부터 넣어 봐요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "삼차방정식 $x^3 - 2x^2 - 5x + 6 = 0$의 근을 하나 찾아 나누고, 남은 식이 이차식이 되게 해 보세요.",
            widget: "HigherDegreeRootSplitter",
            params: { coeffs: [1, -2, -5, 6], x: 0 },
            goal: (s) => {
              const m = split(s);
              return !!m && m.done && m.factors.length >= 1;
            },
            hints: ["상수항 6의 약수 $\\pm 1, \\pm 2, \\pm 3, \\pm 6$ 중에서 찾아요.", "$x = 1$을 넣으면 $1 - 2 - 5 + 6$이에요."],
            explain: "$f(1) = 1 - 2 - 5 + 6 = 0$이라서 $x - 1$로 나누어떨어져요. $x^3 - 2x^2 - 5x + 6 = (x - 1)(x^2 - x - 6) = (x - 1)(x + 2)(x - 3)$이니까 근은 $x = -2, 1, 3$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "삼차방정식 푸는 순서",
          md: `① $f(\\alpha) = 0$인 $\\alpha$를 상수항의 약수에서 찾기
② 조립제법으로 $f(x) = (x - \\alpha)Q(x)$로 쪼개기
③ 이차방정식 $Q(x) = 0$ 풀기`,
        },
      ],
    },
    {
      id: "complex-roots",
      title: "남은 이차식이 인수분해되지 않을 때",
      blocks: [
        {
          type: "text",
          md: "쪼개고 남은 이차방정식은 이미 풀 줄 알아요. 인수분해가 안 되면 근의 공식을 쓰고, 판별식이 음수면 허근이 나와요. $x^3 = 1$, 곧 $x^3 - 1 = 0$을 풀어 보세요.",
        },
        {
          type: "widget",
          widget: "HigherDegreeRootSplitter",
          params: { coeffs: [1, 0, 0, -1], x: 0, min: -4, max: 4, yRange: [-10, 10] },
          caption: "그래프는 x축과 몇 번 만나나요? 근은 모두 몇 개인가요?",
        },
        {
          type: "math",
          tex: "\\begin{gathered} (x - 1)(x^2 + x + 1) = 0 \\\\ x = 1 \\ \\text{또는}\\ x = \\frac{-1 \\pm \\sqrt{3}i}{2} \\end{gathered}",
        },
        {
          type: "text",
          md: "세제곱해서 1이 되는 수는 1 하나가 아니라 복소수 범위에서 세 개예요. 그래프에는 실근만 보여요. 그래프가 $x$축과 한 번만 만나면 실근은 하나이고, 나머지 둘은 허근이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "삼차방정식 $x^3 + x - 2 = 0$의 실근은 몇 개일까요?",
            answer: 1,
            unit: "개",
            hints: ["$x = 1$을 넣어 보세요.", "$(x - 1)(x^2 + x + 2) = 0$이에요. $x^2 + x + 2 = 0$의 판별식의 부호는요?"],
            explain: "$f(1) = 1 + 1 - 2 = 0$이라서 $(x - 1)(x^2 + x + 2) = 0$이에요. $x^2 + x + 2 = 0$의 판별식은 $1 - 8 = -7 < 0$이라 허근 2개를 가져요. 그래서 실근은 $x = 1$ 하나예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "삼차방정식은 복소수 범위에서 근이 **3개**, 사차방정식은 **4개**예요(중근은 겹친 만큼 세요). 그중 실근만 그래프가 $x$축과 만나는 점으로 보여요.",
        },
      ],
    },
    {
      id: "quartic",
      title: "사차방정식: 두 번 나누거나, 치환하거나",
      blocks: [
        {
          type: "text",
          md: "사차방정식도 같은 방법이에요. 근을 하나 찾아 나누면 삼차식이 남고, 한 번 더 나누면 이차식이 남아요.",
        },
        {
          type: "widget",
          widget: "HigherDegreeRootSplitter",
          params: { coeffs: [1, 1, -7, -1, 6], x: 0, yRange: [-20, 20] },
          caption: "두 번 나눠 보세요. 두 번째로 넣어 볼 수는 어느 식의 상수항에서 고르나요?",
        },
        {
          type: "text",
          md: "$x^4 - 5x^2 + 4 = 0$처럼 $x^4$, $x^2$, 상수항만 있으면 더 빠른 길이 있어요. $x^2 = X$로 **치환**하면 $X$에 대한 이차방정식이 돼요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} X^2 - 5X + 4 = 0 \\\\ (X - 1)(X - 4) = 0 \\\\ x^2 = 1 \\ \\text{또는}\\ x^2 = 4 \\end{gathered}",
        },
        {
          type: "text",
          md: "그래서 $x = \\pm 1$ 또는 $x = \\pm 2$예요. $X$를 구한 데서 멈추지 말고 $x$까지 돌아가야 해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "사차방정식 $x^4 - 13x^2 + 36 = 0$의 근 중 가장 큰 것을 구해 보세요.",
            answer: 3,
            hints: ["$x^2 = X$로 놓으면 $X^2 - 13X + 36 = 0$이에요.", "$X = 4$ 또는 $X = 9$예요. $x$는요?"],
            explain: "$x^2 = X$로 놓으면 $(X - 4)(X - 9) = 0$이라서 $x^2 = 4$ 또는 $x^2 = 9$예요. 근은 $x = \\pm 2, \\pm 3$이고 가장 큰 것은 3이에요.",
          },
        },
        {
          type: "reveal",
          label: "치환해도 인수분해가 안 되면?",
          blocks: [
            {
              type: "text",
              md: "$x^4 + x^2 + 1 = 0$은 $X^2 + X + 1$이 유리수 범위에서 인수분해되지 않아요. 이럴 때는 $x^2$을 더하고 빼서 $A^2 - B^2$ 꼴을 만들어요.",
            },
            {
              type: "math",
              tex: "\\begin{aligned} x^4 + x^2 + 1 &= (x^4 + 2x^2 + 1) - x^2 \\\\ &= (x^2 + 1)^2 - x^2 \\\\ &= (x^2 + x + 1)(x^2 - x + 1) \\end{aligned}",
            },
            {
              type: "text",
              md: "이제 이차방정식 두 개를 풀면 $x = \\frac{-1 \\pm \\sqrt{3}i}{2}$ 또는 $x = \\frac{1 \\pm \\sqrt{3}i}{2}$예요.",
            },
          ],
        },
        {
          type: "callout",
          tone: "warn",
          md: "치환해서 $X = 4$를 얻고 답을 $x = 4$라고 쓰는 실수가 많아요. $X$는 $x^2$이었으니 $x^2 = 4$, 곧 $x = \\pm 2$예요. $X = -3$처럼 음수가 나와도 버리지 않아요. $x^2 = -3$이면 $x = \\pm\\sqrt{3}i$예요.",
        },
      ],
    },
    {
      id: "linear-quadratic",
      title: "연립이차방정식: 일차식을 이차식에 대입해요",
      blocks: [
        {
          type: "text",
          md: "미지수가 2개인 연립방정식에서 차수가 가장 높은 방정식이 이차방정식이면 **연립이차방정식**이라고 해요. 먼저 일차방정식과 이차방정식이 하나씩 있는 경우예요. 일차방정식 $x - y = 1$을 만족하는 점은 직선 위에만 있어요. 그 직선 위에서만 점을 움직여 보세요.",
        },
        {
          type: "widget",
          widget: "LineCurveMeetFinder",
          params: { line: [1, -1, 1], curve: "circle", n: 25, x: 0 },
          caption: "두 방정식이 모두 참이 되는 점은 몇 개인가요? 어디에 있나요?",
        },
        {
          type: "text",
          md: "점을 직선 위에서만 움직인 것은 $y = x - 1$을 이차방정식에 **대입**한 것과 같아요. 미지수가 $x$ 하나인 이차방정식이 돼요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} x^2 + (x - 1)^2 = 25 \\\\ x^2 - x - 12 = 0 \\\\ x = 4 \\ \\text{또는}\\ x = -3 \\end{gathered}",
        },
        {
          type: "text",
          md: "$y = x - 1$에 넣으면 해는 $x = 4, y = 3$ 또는 $x = -3, y = -4$예요. 해는 $x$와 $y$를 **짝지어** 써요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "연립방정식 $x + y = 5$, $xy = 6$의 해를 직선 위에서 모두 찾아보세요.",
            widget: "LineCurveMeetFinder",
            params: { line: [1, 1, 5], curve: "product", n: 6, x: 0, view: [-3, 8, -3, 8] },
            goal: (s) => {
              const m = meet(s);
              return !!m && m.found.length === 2;
            },
            hints: ["$y = 5 - x$를 $xy = 6$에 대입하면 $x(5 - x) = 6$이에요.", "$x^2 - 5x + 6 = 0$을 풀어요. 해는 두 쌍이에요."],
            explain: "$y = 5 - x$를 대입하면 $x(5 - x) = 6$, 곧 $x^2 - 5x + 6 = 0$이라서 $x = 2$ 또는 $x = 3$이에요. 해는 $x = 2, y = 3$ 또는 $x = 3, y = 2$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "일차방정식을 한 문자에 대해 풀어 이차방정식에 **대입**하면 미지수가 하나인 이차방정식이 돼요. 직선과 곡선이 만나는 점이 해라서 해는 보통 두 쌍이에요.",
        },
      ],
    },
    {
      id: "two-quadratics",
      title: "이차방정식이 두 개일 때",
      blocks: [
        {
          type: "text",
          md: "두 방정식이 모두 이차방정식이면 대입할 일차식이 없어요. 이럴 때는 한 방정식을 **인수분해**해서 일차식을 만들어요.",
        },
        {
          type: "math",
          tex: "\\begin{cases} x^2 - 3xy + 2y^2 = 0 \\\\ x^2 + y^2 = 20 \\end{cases}",
        },
        {
          type: "text",
          md: "첫 식은 $(x - y)(x - 2y) = 0$이라서 $x = y$ 또는 $x = 2y$예요. 일차식과 이차식의 연립방정식 두 개로 나뉘었어요. 아래는 그중 $x - 2y = 0$과 $x^2 + y^2 = 20$을 묶은 거예요.",
        },
        {
          type: "widget",
          widget: "LineCurveMeetFinder",
          params: { line: [1, -2, 0], curve: "circle", n: 20, x: 0, step: 2 },
          caption: "x = 2y일 때의 해 두 쌍을 찾아보세요.",
        },
        {
          type: "text",
          md: "$x = 2y$를 대입하면 $5y^2 = 20$이라 $y = \\pm 2$이고, 해는 $(4, 2)$, $(-4, -2)$예요. $x = y$를 대입하면 $2y^2 = 20$이라 $y = \\pm\\sqrt{10}$이고, 해는 $(\\sqrt{10}, \\sqrt{10})$, $(-\\sqrt{10}, -\\sqrt{10})$이에요. 모두 네 쌍이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "연립방정식 $x^2 - y^2 = 0$, $x^2 + 2y^2 = 27$의 해는 모두 몇 쌍일까요?",
            answer: 4,
            unit: "쌍",
            hints: ["$x^2 - y^2 = (x - y)(x + y)$예요.", "$y = x$일 때와 $y = -x$일 때를 각각 둘째 식에 대입해요."],
            explain: "$(x - y)(x + y) = 0$이라서 $y = x$ 또는 $y = -x$예요. 어느 쪽이든 대입하면 $3x^2 = 27$, $x = \\pm 3$이에요. $y = x$이면 $(3, 3)$, $(-3, -3)$, $y = -x$이면 $(3, -3)$, $(-3, 3)$이라서 모두 4쌍이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "어려운 방정식은 **이미 풀 줄 아는 방정식으로 바꿔요**. 삼차·사차방정식은 인수분해로 차수를 내리고, 연립이차방정식은 대입으로 미지수를 줄여요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-no-formula",
      question: "삼차방정식은 왜 근의 공식으로 안 풀어요?",
      answer: [
        {
          type: "text",
          md: "삼차방정식에도 근의 공식이 있어요. 다만 세제곱근 안에 제곱근이 들어가는 긴 식이라서, 실근이 세 개인 쉬운 방정식도 공식에 넣으면 허수를 거쳐야 답이 나와요. 그래서 학교에서는 인수분해로 풀 수 있는 방정식만 다뤄요.",
        },
        {
          type: "callout",
          tone: "history",
          md: "삼차방정식의 일반적인 풀이는 16세기 이탈리아에서 발견됐고, 카르다노가 1545년에 낸 책 『아르스 마그나』로 널리 알려졌어요. 같은 책에 사차방정식의 풀이도 실려 있어요.",
        },
      ],
      leadsTo: "m3-quadratic-formula",
      children: [
        {
          id: "why-quintic",
          question: "그럼 오차방정식에도 공식이 있어요?",
          answer: [
            {
              type: "text",
              md: "없어요. 계수의 사칙연산과 거듭제곱근만으로 쓰는 일반적인 근의 공식은 오차 이상에서는 만들 수 없다는 것을 19세기에 아벨이 증명했어요. 근이 없다는 뜻은 아니에요. 근은 있지만 그런 꼴의 공식으로 쓸 수 없다는 뜻이에요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-divisible",
      question: "f(α) = 0이면 왜 x − α로 나누어떨어져요?",
      answer: [
        {
          type: "text",
          md: "$f(x)$를 $x - \\alpha$로 나눈 몫을 $Q(x)$, 나머지를 $R$이라 하면 $f(x) = (x - \\alpha)Q(x) + R$이에요. 여기에 $x = \\alpha$를 넣으면 $f(\\alpha) = R$이에요. 그러니 $f(\\alpha) = 0$이면 나머지가 0, 곧 나누어떨어져요.",
        },
      ],
      leadsTo: "h1-factor-higher",
      children: [
        {
          id: "why-constant-divisors",
          question: "넣어 볼 수를 왜 상수항의 약수에서 골라요?",
          answer: [
            {
              type: "text",
              md: "$x^3 - 6x^2 + 11x - 6 = (x - a)(x - b)(x - c)$로 인수분해된다면 전개했을 때 상수항은 $-abc$예요. 그러니 정수인 근 $a, b, c$는 모두 상수항 $-6$의 약수예요. 약수를 다 넣어도 0이 안 되면 정수인 근은 없는 거예요.",
            },
          ],
          leadsTo: "h1-remainder-theorem",
        },
      ],
    },
    {
      id: "why-three-roots",
      question: "그래프는 x축과 한 번만 만나는데 왜 근이 3개라고 해요?",
      answer: [
        {
          type: "text",
          md: "그래프에는 **실근**만 보여요. $x^3 - 1 = (x - 1)(x^2 + x + 1)$에서 $x^2 + x + 1 = 0$의 두 근은 허수라서 좌표평면의 $x$축 위에 찍을 수 없어요. 복소수까지 세면 일차식 하나와 이차식 하나에서 근이 $1 + 2 = 3$개 나와요.",
        },
      ],
      leadsTo: "h1-complex-number",
      children: [
        {
          id: "why-at-least-one-real",
          question: "삼차방정식에 실근이 하나도 없을 수는 없어요?",
          answer: [
            {
              type: "text",
              md: "계수가 실수이면 실근이 적어도 하나 있어요. 삼차함수의 그래프는 한쪽 끝은 아래로, 다른 쪽 끝은 위로 끝없이 뻗으면서 끊어지지 않아요. 그러니 어디선가 $x$축을 꼭 지나요. 그 근으로 나누면 이차식이 남고, 이차방정식의 허근은 판별식이 음수일 때 두 개가 함께 나와요. 그래서 실근은 1개 또는 3개예요.",
            },
          ],
          leadsTo: "h1-discriminant",
        },
      ],
    },
    {
      id: "why-pairs",
      question: "연립이차방정식은 왜 해가 여러 쌍이에요?",
      answer: [
        {
          type: "text",
          md: "연립일차방정식은 직선과 직선이 만나는 점이라 해가 보통 한 쌍이었어요. 연립이차방정식은 직선과 곡선이 만나는 점이에요. 직선은 원 같은 곡선을 두 번 지날 수 있어요. 식으로 보면 대입한 결과가 이차방정식이라서 $x$가 두 개 나오는 거예요.",
        },
      ],
      leadsTo: "m2-simultaneous-equations",
      children: [
        {
          id: "why-no-real-pair",
          question: "해가 한 쌍이거나 없을 수도 있어요?",
          answer: [
            {
              type: "text",
              md: "네. $x + y = 10$, $x^2 + y^2 = 25$는 대입하면 $2x^2 - 20x + 75 = 0$이에요. 판별식이 $400 - 600 < 0$이라 실수인 해가 없어요. 직선이 원에서 멀리 떨어져 만나지 않는 경우예요. 판별식이 0이면 직선이 곡선에 접해서 해가 한 쌍이에요.",
            },
          ],
          leadsTo: "h1-discriminant",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "common-factor",
      title: "묶어서 풀기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "삼차방정식 $x^3 - 4x = 0$의 근 중 가장 큰 것을 구해 보세요.",
        answer: 2,
        hints: ["모든 항에 $x$가 있어요. 공통인수로 묶어 보세요."],
        explain: "$x(x^2 - 4) = x(x + 2)(x - 2) = 0$이라서 $x = -2, 0, 2$예요. 가장 큰 근은 2예요.",
      },
    },
    {
      id: "cubic-roots",
      title: "삼차방정식의 세 근",
      level: 1,
      question: {
        kind: "choice",
        prompt: "삼차방정식 $x^3 - 7x + 6 = 0$의 근을 모두 고른 것은 무엇일까요?",
        choices: ["$x = 1, 2, 3$", "$x = -3, 1, 2$", "$x = -2, -1, 3$", "$x = -1, 2, 3$"],
        answer: 1,
        hints: ["$x = 1$을 넣어 보세요.", "$(x - 1)(x^2 + x - 6) = 0$이에요."],
        explain: "$f(1) = 1 - 7 + 6 = 0$이라서 $x^3 - 7x + 6 = (x - 1)(x^2 + x - 6) = (x - 1)(x - 2)(x + 3)$이에요. 근은 $x = -3, 1, 2$예요.",
      },
    },
    {
      id: "quartic-split",
      title: "사차식을 끝까지 쪼개기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "사차방정식 $x^4 - 2x^3 - 7x^2 + 8x + 12 = 0$에서 근을 세 번 찾아 나눠, 남은 식이 일차식이 되게 해 보세요.",
        widget: "HigherDegreeRootSplitter",
        params: { coeffs: [1, -2, -7, 8, 12], x: 0, yRange: [-30, 30] },
        goal: (s) => {
          const m = split(s);
          return !!m && m.degree === 1 && m.factors.length === 3;
        },
        hints: ["상수항 12의 약수에서 찾아요. $x = -1$을 넣으면 $1 + 2 - 7 - 8 + 12$예요.", "한 번 나눈 뒤에는 남은 식의 상수항을 보고 다음 수를 골라요."],
        explain: "$(x + 1)(x - 3) = x^2 - 2x - 3$, $(x + 2)(x - 2) = x^2 - 4$이고 둘을 곱하면 $x^4 - 2x^3 - 7x^2 + 8x + 12$예요. 그래서 $(x + 2)(x + 1)(x - 2)(x - 3) = 0$이고 근은 $x = -2, -1, 2, 3$이에요.",
      },
    },
    {
      id: "substitute-block",
      title: "덩어리를 치환하기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "방정식 $(x^2 + x)^2 - 8(x^2 + x) + 12 = 0$의 근 중 가장 작은 것을 구해 보세요.",
        answer: -3,
        hints: ["$x^2 + x = X$로 놓으면 $X^2 - 8X + 12 = 0$이에요.", "$X = 2$ 또는 $X = 6$이에요. 각각 $x$에 대한 이차방정식을 풀어요."],
        explain: "$x^2 + x = X$로 놓으면 $(X - 2)(X - 6) = 0$이에요. $x^2 + x - 2 = 0$에서 $x = -2, 1$이고, $x^2 + x - 6 = 0$에서 $x = -3, 2$예요. 가장 작은 근은 $-3$이에요.",
      },
    },
    {
      id: "rectangle-diagonal",
      title: "둘레와 대각선",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "둘레의 길이가 28 cm이고 대각선의 길이가 10 cm인 직사각형이 있어요. 긴 변의 길이를 구해 보세요.",
        answer: 8,
        unit: "cm",
        hints: ["가로를 $x$, 세로를 $y$라 하면 $x + y = 14$, $x^2 + y^2 = 100$이에요.", "$y = 14 - x$를 대입하면 $x^2 - 14x + 48 = 0$이에요."],
        explain: "가로를 $x$, 세로를 $y$라 하면 $2(x + y) = 28$에서 $x + y = 14$이고, 피타고라스 정리에서 $x^2 + y^2 = 100$이에요. $y = 14 - x$를 대입하면 $2x^2 - 28x + 96 = 0$, 곧 $x^2 - 14x + 48 = 0$이라서 $x = 6$ 또는 $x = 8$이에요. 두 변은 6 cm, 8 cm이고 긴 변은 8 cm예요.",
      },
    },
    {
      id: "known-root",
      title: "한 근이 주어졌을 때",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "삼차방정식 $x^3 + kx^2 - 5x + 6 = 0$의 한 근이 1일 때, 나머지 두 근 중 큰 것을 구해 보세요. ($k$는 상수예요.)",
        answer: 3,
        hints: ["$x = 1$을 대입해 $k$부터 구해요.", "$k = -2$예요. $x^3 - 2x^2 - 5x + 6$을 $x - 1$로 나눠요."],
        explain: "$x = 1$을 대입하면 $1 + k - 5 + 6 = 0$이라서 $k = -2$예요. $x^3 - 2x^2 - 5x + 6 = (x - 1)(x^2 - x - 6) = (x - 1)(x + 2)(x - 3)$이니까 나머지 두 근은 $-2$, $3$이고 큰 것은 3이에요.",
      },
    },
  ],
};

export default lesson;
