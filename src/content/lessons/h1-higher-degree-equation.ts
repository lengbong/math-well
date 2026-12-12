/**
 * 여러 가지 방정식(고1 공통수학1): 삼차·사차방정식, 연립이차방정식.
 * 그림은 하나의 생각으로 묶는다: 방정식의 (실)근 = 그림이 만나는 점.
 * - 고차방정식: f(x) = 0의 실근 = 그래프가 x축과 만나는 점(RemainderHeightGraph roots 모드). 만날 때마다 인수를 하나씩 떼어 낸다.
 * - 연립방정식: 두 식의 그림(직선·원·포물선)이 만나는 점 = 해(SystemCurvePointHunt).
 */
import type { Lesson } from "@/content/types";
import type { SystemCurvePointHuntState } from "@/widgets/SystemCurvePointHunt";

const hunt = (s: unknown): SystemCurvePointHuntState | null => (s && typeof s === "object" && "found" in s && "all" in s ? (s as SystemCurvePointHuntState) : null);

const lesson: Lesson = {
  conceptId: "h1-higher-degree-equation",

  hook: {
    title: "부피가 60인 상자",
    comic: [
      {
        scene: "workshop",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "minseo", mood: "neutral" }],
        prop: { item: "box", label: "$x(x + 1)(x + 2) = 60$" },
        lines: [
          { who: "doyun", text: "모서리가 $x$, $x + 1$, $x + 2$ cm인 상자를 만들 거야." },
          { who: "minseo", text: "부피는 딱 $60\\text{ cm}^3$로 하자." },
        ],
      },
      {
        scene: "workshop",
        actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "harin", mood: "thinking", pose: "think" }],
        lines: [
          { who: "junho", text: "전개하면 삼차방정식이야. 근의 공식도 없으니 못 풀어!" },
          { who: "harin", text: "$x = 3$을 넣어 봐.\n$3 \\times 4 \\times 5 = 60$이잖아?" },
        ],
      },
      {
        scene: "workshop",
        actors: [{ who: "junho", mood: "surprised" }, { who: "pago", pose: "peek", mood: "thinking" }],
        lines: [
          { who: "junho", text: "어, 진짜네. 그럼 찾았으니 끝!" },
          { who: "pago", text: "$x = 3$ 말고 다른 답은 정말 없을까요?" },
        ],
      },
    ],
    md: "식을 정리하면 삼차방정식 $x^3 + 3x^2 + 2x - 60 = 0$이에요. 아래 그래프에서 높이가 0이 되는 곳을 모두 찾아보세요.",
    widget: { widget: "RemainderHeightGraph", params: { f: [-60, 2, 3, 1], mode: "roots", a: 0, aRange: [-1, 5, 1], view: [-1.5, 5.5, -70, 70] } },
  },

  steps: [
    {
      id: "cubic-roots",
      title: "삼차방정식: x축과 만나는 곳 찾기",
      blocks: [
        {
          type: "text",
          md: "아래는 $x^3 - 4x^2 + x + 6$의 그래프예요. 점 $a$를 주황 고리(후보)로 옮기며 **높이가 0인 곳**, 곧 그래프가 $x$축과 만나는 곳을 찾아보세요. 찾을 때마다 '인수 떼어 내기'를 눌러요.",
        },
        {
          type: "widget",
          widget: "RemainderHeightGraph",
          params: { f: [6, 1, -4, 1], mode: "roots", a: 0, candidates: true, aRange: [-3, 4, 1], view: [-2.5, 4.5, -8, 10] },
          caption: "x축과 만나는 곳을 모두 찾아 떼어 내 보세요. 식은 어떤 모양이 되나요?",
        },
        {
          type: "text",
          md: `높이가 0인 곳은 $-1$, $2$, $3$이었고, 식은 $(x + 1)(x - 2)(x - 3)$으로 쪼개졌어요. 세 괄호를 곱해 0이 되려면 셋 중 하나가 0이어야 하니, 방정식 $x^3 - 4x^2 + x + 6 = 0$의 해는 $x = -1$, $2$, $3$이에요.

이름을 붙이면: 방정식 $f(x) = 0$의 **실근**(실수인 근)은 그래프 $y = f(x)$가 **$x$축과 만나는 점의 $x$좌표**예요. 이렇게 $x^3$이 들어 있는 방정식을 **삼차방정식**, $x^4$이 들어 있는 것을 **사차방정식**이라고 해요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "삼차방정식 $x^3 - 2x^2 - 5x + 6 = 0$의 세 근의 합은 얼마일까요?",
            answer: 2,
            hints: ["상수항 6의 약수를 넣어 봐요. $x = 1$이면 $1 - 2 - 5 + 6 = 0$", "조립제법으로 나눈 몫 $x^2 - x - 6$을 인수분해해요."],
            explain: "$(x - 1)(x^2 - x - 6) = (x - 1)(x + 2)(x - 3) = 0$이라서 근은 $1$, $-2$, $3$이고 합은 2예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**삼차·사차방정식**은 인수분해해서 $(\\cdots)(\\cdots) = 0$ 꼴로 만든 뒤, 인수 하나하나를 0으로 놓아 풀어요. 인수정리와 조립제법이 그 도구예요.",
        },
      ],
    },
    {
      id: "imaginary-roots",
      title: "실근이 하나뿐인 삼차방정식",
      blocks: [
        {
          type: "text",
          md: "$x^3 = 1$, 곧 $x^3 - 1 = 0$을 풀어 봐요. 삼차식이니 근이 세 개일까요?",
        },
        {
          type: "widget",
          widget: "RemainderHeightGraph",
          params: { f: [-1, 0, 0, 1], mode: "roots", a: 0, aRange: [-3, 3, 1], view: [-3, 3, -6, 6] },
          caption: "x축과 몇 번 만나나요? 인수를 떼어 낸 뒤 남은 점선 그래프는 x축과 만나나요?",
        },
        {
          type: "text",
          md: `$x^3 - 1 = (x - 1)(x^2 + x + 1)$이에요. 남은 $x^2 + x + 1 = 0$은 판별식이 $1 - 4 = -3 < 0$이라 실근이 없고, 두 **허근**(실수가 아닌 복소수 근) $x = \\frac{-1 \\pm \\sqrt{3}i}{2}$를 가져요.

그래프는 실수만 그리니까 $x$축과 한 번만 만났어요. 복소수까지 세면 삼차방정식의 근은 언제나 3개예요(중근은 2개로 세요).`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$x^3 = 1$의 허근 하나를 $\\omega$라 할 때 $\\omega^2 + \\omega + 1$의 값은 얼마일까요?",
            answer: 0,
            hints: ["$\\omega$는 $x^3 - 1 = (x - 1)(x^2 + x + 1) = 0$의 근이에요.", "$\\omega \\ne 1$이니 어느 인수가 0일까요?"],
            explain: "$\\omega$는 1이 아니므로 $x^2 + x + 1 = 0$의 근이에요. 그래서 $\\omega^2 + \\omega + 1 = 0$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "그래프가 $x$축과 만나는 횟수 = **실근**의 개수예요. 떼어 내고 남은 이차식이 $x$축과 만나지 않으면(판별식 < 0) 그 두 근은 **허근**이에요.",
        },
      ],
    },
    {
      id: "substitution",
      title: "사차방정식: 덩어리로 바꾸기",
      blocks: [
        {
          type: "text",
          md: "사차방정식 $x^4 - 10x^2 + 9 = 0$의 그래프예요. 근을 모두 찾아 떼어 내 보세요. 그래프의 왼쪽과 오른쪽을 비교해 보세요.",
        },
        {
          type: "widget",
          widget: "RemainderHeightGraph",
          params: { f: [9, 0, -10, 0, 1], mode: "roots", a: 0, aRange: [-4, 4, 1], view: [-4.2, 4.2, -18, 14] },
          caption: "x와 −x는 제곱하면 같아서 높이도 같아요. 그래프가 좌우로 똑같은 것을 보며 근 네 개를 찾아보세요.",
        },
        {
          type: "anim",
          anim: "H1QuarticSubstituteFold",
          caption: "$x^2$을 $t$로 바꾸면 포물선이 돼요. $t$ 하나에서 $x$는 몇 개 나오나요?",
        },
        {
          type: "text",
          md: "근은 $-3$, $-1$, $1$, $3$이에요. 계산으로 찾는 길도 있어요. 이 식에는 $x^4$과 $x^2$만 있어서, $x^2$을 **한 덩어리** $t$로 보면 $t^2 - 10t + 9 = 0$, 곧 이차방정식이에요. 이렇게 바꾸는 것을 **치환**이라고 해요. $t^2 - 10t + 9 = (t - 1)(t - 9) = 0$이라서 $t = 1$ 또는 $t = 9$예요. $x^2 = 1$에서 $x = \\pm 1$, $x^2 = 9$에서 $x = \\pm 3$이에요. $t$ 하나가 $x$ 두 개(거울처럼 양쪽)로 바뀌었어요.",
        },
        {
          type: "check",
          key: "substitution.3",
          question: {
            kind: "numeric",
            prompt: "$x^4 - 13x^2 + 36 = 0$의 근 중 **양수인 근**을 모두 더하면 얼마일까요?",
            answer: 5,
            hints: ["$x^2 = t$로 두면 $t^2 - 13t + 36 = 0$이에요.", "곱해서 36, 더해서 13인 두 수는 4와 9예요."],
            explain: "$(t - 4)(t - 9) = 0$이라서 $x^2 = 4$ 또는 $x^2 = 9$, 근은 $\\pm 2$, $\\pm 3$이에요. 양수인 근의 합은 $2 + 3 = 5$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "같은 덩어리가 되풀이되는 방정식은 그 덩어리를 한 글자로 **치환**해 차수를 낮춰요. 다 푼 뒤에는 꼭 원래 문자로 되돌려요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "$t = x^2$이 음수로 나오면, 그 $t$에서는 실근이 나오지 않아요($x^2 = -1$이면 $x = \\pm i$). 실근만 묻는지, 모든 근을 묻는지 문제를 잘 읽어요.",
        },
      ],
    },
    {
      id: "system-substitute",
      title: "연립이차방정식: 두 그림이 만나는 점",
      blocks: [
        {
          type: "text",
          md: "파란 직선 ① $x - y = 1$과 분홍 원 ② $x^2 + y^2 = 13$이 있어요. 점 P를 옮기면 그 점의 $x$, $y$를 두 식에 넣은 값이 보여요. 두 식을 **함께** 만족하는 점을 찾아보세요.",
        },
        {
          type: "widget",
          widget: "SystemCurvePointHunt",
          params: {},
          caption: "점 P를 옮겨 직선 ①과 원 ②가 만나는 두 점을 모두 찾아보세요. 한 식만 맞으면 어떻게 표시되나요?",
        },
        {
          type: "text",
          md: "두 식을 함께 만족하는 점은 두 그림이 **만나는 점**이었어요. 이렇게 모르는 수가 $x$, $y$ 두 개, 식이 두 개이고 가장 높은 차수가 2인 것($x^2$, $y^2$, $xy$ 같은 항이 들어 있는 것)을 **연립이차방정식**이라고 해요.\n\n계산으로는 **일차식에서 한 문자를 정리해 대입**해요. ①에서 $y = x - 1$을 ②에 넣으면 $x$만 남은 이차방정식이 돼요. 셋째 줄은 양쪽을 2로 나눈 거예요.",
        },
        { type: "math", tex: "\\begin{aligned} x^2 + (x - 1)^2 &= 13 \\\\ 2x^2 - 2x - 12 &= 0 \\\\ x^2 - x - 6 &= 0 \\\\ (x - 3)(x + 2) &= 0 \\end{aligned}" },
        {
          type: "text",
          md: "$x = 3$이면 $y = 2$, $x = -2$이면 $y = -3$이에요. 그림에서 찾은 두 점 $(3, 2)$, $(-2, -3)$과 같아요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "연립방정식 $x + y = 4$, $x^2 + y^2 = 10$의 해 중에서 $x > y$인 해의 $x$의 값은 얼마일까요?",
            answer: 3,
            hints: ["$y = 4 - x$를 둘째 식에 넣어요.", "$x^2 + (4 - x)^2 = 10$을 정리하면 $x^2 - 4x + 3 = 0$이에요."],
            explain: "$2x^2 - 8x + 6 = 0$, 곧 $(x - 1)(x - 3) = 0$이라 해는 $(1, 3)$, $(3, 1)$이에요. $x > y$인 해는 $(3, 1)$이니 $x = 3$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "일차식과 이차식이 짝지어진 연립방정식은 **일차식을 한 문자에 대해 정리 → 이차식에 대입 → 이차방정식 풀기 → 나머지 문자 구하기** 순서로 풀어요.",
        },
      ],
    },
    {
      id: "system-factor",
      title: "두 식이 모두 이차일 때",
      blocks: [
        {
          type: "text",
          md: `$x^2 - 4y^2 = 0$과 $x^2 + y^2 = 5$를 함께 풀어 봐요. 첫째 식은 인수분해하면 $(x - 2y)(x + 2y) = 0$이에요. 곧 $x = 2y$ **또는** $x = -2y$, 그림으로는 원점을 지나는 **직선 두 개**예요.

그러니 원과 직선 두 개가 만나는 점을 찾으면 돼요.`,
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "식 ①의 두 직선과 원 ②가 만나는 점을 **모두** 찾아보세요.",
            widget: "SystemCurvePointHunt",
            params: {
              curves: [
                { kind: "linepair", l1: [1, -2, 0], l2: [1, 2, 0], tex: "x^2 - 4y^2 = 0" },
                { kind: "circle", r2: 5, tex: "x^2 + y^2 = 5" },
              ],
              view: [-4, 4, -4, 4],
              start: [0, 0],
            },
            goal: (s) => {
              const h = hunt(s);
              return !!h && h.all && h.found.length === 4;
            },
            hints: ["원점을 지나는 두 직선이 원과 각각 두 번씩 만나요.", "$x = 2y$를 원의 식에 넣으면 $5y^2 = 5$예요."],
            explain: "$x = 2y$를 넣으면 $5y^2 = 5$라서 $y = \\pm 1$, 해는 $(2, 1)$, $(-2, -1)$. $x = -2y$를 넣으면 $(-2, 1)$, $(2, -1)$. 해는 모두 4쌍이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "두 식이 모두 이차이면, **인수분해되는 식**을 찾아 일차식 두 개로 나누고 각각을 다른 식에 대입해요. 그림으로는 곡선 하나가 직선 두 개로 쪼개지는 거예요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-factor-solves",
      question: "왜 인수분해하면 방정식이 풀려요?",
      answer: [
        {
          type: "text",
          md: "곱해서 0이 되는 방법은 곱하는 것 중 하나가 0인 경우뿐이에요. $(x + 1)(x - 2)(x - 3) = 0$이면 세 괄호 중 적어도 하나가 0이라서, 어려운 삼차방정식이 쉬운 일차방정식 세 개로 바뀌어요.",
        },
      ],
      children: [
        {
          id: "why-zero-product",
          question: "곱해서 0이면 왜 꼭 하나가 0이에요?",
          answer: [
            {
              type: "text",
              md: "0이 아닌 두 수를 곱하면 0이 아니에요(예: $2 \\times 3 = 6$, $(-2) \\times 0.5 = -1$). 그러니 곱이 0이라면 어딘가에 0이 들어 있어야 해요. 중학교 이차방정식에서도 쓴 성질이에요.",
            },
          ],
          leadsTo: "m3-quadratic-equation",
        },
      ],
    },
    {
      id: "why-three-roots",
      question: "삼차방정식의 근은 왜 많아야 3개예요?",
      answer: [
        {
          type: "text",
          md: "근 하나를 찾을 때마다 $x - a$를 하나 떼어 낼 수 있고, 그때마다 차수가 하나씩 줄어요. 삼차식에서는 세 번 떼면 상수만 남으니 더 뗄 것이 없어요. 그래서 그래프도 $x$축과 많아야 세 번 만나요.",
        },
      ],
      children: [
        {
          id: "why-root-factor",
          question: "근 하나가 왜 인수 하나예요?",
          answer: [
            {
              type: "text",
              md: "인수정리 때문이에요. $f(a) = 0$이면 $f(x) = (x - a)Q(x)$로 쪼개져요. 근 = 높이가 0인 곳 = 나머지가 0인 곳이었어요.",
            },
          ],
          leadsTo: "h1-factor-higher",
        },
      ],
    },
    {
      id: "why-imaginary-where",
      question: "허근은 그래프 어디에 있어요?",
      answer: [
        {
          type: "text",
          md: "좌표평면의 $x$축에는 실수만 있어서 허근은 그래프에 보이지 않아요. 그래도 식으로는 분명히 있는 근이에요. 그래프가 $x$축과 만나지 않고 지나간 곳에 허근이 '숨어 있다'고 생각하면 돼요.",
        },
      ],
      children: [
        {
          id: "why-no-touch",
          question: "남은 이차식이 x축과 만나지 않는다는 건 어떻게 알아요?",
          answer: [
            {
              type: "text",
              md: "판별식 $b^2 - 4ac$를 보면 돼요. 음수이면 실근이 없어서 포물선이 $x$축과 만나지 않아요. $x^2 + x + 1$은 $1 - 4 = -3 < 0$이에요.",
            },
          ],
          leadsTo: "h1-discriminant",
        },
        {
          id: "why-imaginary-what",
          question: "허근, 곧 i가 들어간 수가 뭐였죠?",
          answer: [
            {
              type: "text",
              md: "제곱해서 $-1$이 되는 수 $i$를 새로 만들어 $a + bi$ 꼴로 수를 넓힌 것이 복소수예요. 실수가 아닌 복소수 근을 허근이라고 해요.",
            },
          ],
          leadsTo: "h1-complex-number",
        },
      ],
    },
    {
      id: "why-eliminate",
      question: "연립방정식에서는 왜 한 문자를 없애요?",
      answer: [
        {
          type: "text",
          md: "모르는 수가 하나인 방정식은 이미 풀 줄 알기 때문이에요. $y = x - 1$을 대입하는 것은 그림으로 보면 **직선 위를 따라 걸으면서** 원과 만나는 곳을 찾는 거예요. 직선 위의 점은 $x$만 알면 $y$가 정해지니까요.",
        },
      ],
      children: [
        {
          id: "why-substitution-recall",
          question: "대입법이 기억나지 않아요",
          answer: [
            {
              type: "text",
              md: "한 식을 '$y = \\cdots$' 꼴로 바꿔 다른 식의 $y$ 자리에 그대로 넣는 방법이에요. 중학교 연립일차방정식에서 쓴 방법과 똑같아요.",
            },
          ],
          leadsTo: "m2-simultaneous-equations",
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "상자나 물탱크처럼 세 길이가 함께 바뀌는 부피 문제는 삼차방정식이 돼요. 휴대전화가 위치를 찾을 때도 '여기서 위성(또는 기지국)까지 거리가 얼마'라는 식 여러 개를 함께 풀어요. 거리가 일정한 점은 원(공간에서는 구)이니, 원들이 만나는 점을 구하는 연립이차방정식이에요.",
        },
      ],
      children: [
        {
          id: "why-gps",
          question: "정말로 원이 만나는 점을 계산해요?",
          answer: [
            {
              type: "text",
              md: "생각은 같아요. 실제로는 3차원 공간이라 구를 쓰고, 시계 오차까지 모르는 수로 두어서 위성 4개 이상의 거리를 함께 써요. 식이 복잡해 컴퓨터가 계산을 되풀이해 답에 다가가요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "count-roots",
      title: "근의 개수",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "방정식 $x^3 - x = 0$의 서로 다른 실근은 몇 개일까요?",
        answer: 3,
        hints: ["모든 항에 $x$가 있어요. $x$로 묶어 보세요.", "$x(x^2 - 1) = x(x - 1)(x + 1)$"],
        explain: "$x(x - 1)(x + 1) = 0$이라서 근은 $0$, $1$, $-1$로 3개예요.",
      },
    },
    {
      id: "line-parabola",
      title: "직선과 포물선",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "연립방정식 $y = x + 1$, $y = x^2 - 1$의 해를 그림에서 **모두** 찾아보세요.",
        widget: "SystemCurvePointHunt",
        params: {
          curves: [
            { kind: "parabola", f: [1, 1], tex: "y = x + 1" },
            { kind: "parabola", f: [-1, 0, 1], tex: "y = x^2 - 1" },
          ],
          view: [-4, 4, -2, 6],
          start: [0, 0],
        },
        goal: (s) => {
          const h = hunt(s);
          return !!h && h.all && h.found.length === 2;
        },
        hints: ["직선과 포물선이 만나는 곳은 두 군데예요.", "$x + 1 = x^2 - 1$을 풀면 $x^2 - x - 2 = 0$이에요."],
        explain: "$x^2 - x - 2 = (x - 2)(x + 1) = 0$이라서 $x = 2$일 때 $y = 3$, $x = -1$일 때 $y = 0$이에요. 해는 $(2, 3)$, $(-1, 0)$이에요.",
      },
    },
    {
      id: "quartic-real",
      title: "실근은 몇 개?",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "사차방정식 $x^4 - 3x^2 - 4 = 0$의 실근은 몇 개일까요?",
        answer: 2,
        hints: ["$x^2 = t$로 두면 $t^2 - 3t - 4 = (t - 4)(t + 1)$이에요.", "$x^2 = -1$에서는 실수 $x$가 나올까요?"],
        explain: "$x^2 = 4$에서 $x = \\pm 2$(실근 2개), $x^2 = -1$에서 $x = \\pm i$(허근 2개)예요. 그래서 실근은 2개예요.",
      },
    },
    {
      id: "system-product",
      title: "차와 곱이 주어진 연립방정식",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "연립방정식 $x - y = 2$, $xy = 3$의 해 중에서 $x > 0$인 해에 대해 $x + y$의 값은 얼마일까요?",
        answer: 4,
        hints: ["첫째 식에서 $y = x - 2$예요.", "$x(x - 2) = 3$을 정리하면 $x^2 - 2x - 3 = 0$이에요."],
        explain: "$(x - 3)(x + 1) = 0$이라서 해는 $(3, 1)$, $(-1, -3)$이에요. $x > 0$인 해는 $(3, 1)$이니 $x + y = 4$예요.",
      },
    },
    {
      id: "third-root",
      title: "남은 한 근",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "삼차방정식 $x^3 + ax^2 + bx - 6 = 0$의 두 근이 1과 2일 때, 나머지 한 근은 얼마일까요?",
        answer: 3,
        hints: ["$x = 1$, $x = 2$를 넣으면 0이 돼요. $a$, $b$에 대한 식 두 개가 나와요.", "$a + b = 5$, $4a + 2b = -2$"],
        explain: "$1 + a + b - 6 = 0$, $8 + 4a + 2b - 6 = 0$에서 $a = -6$, $b = 11$이에요. $x^3 - 6x^2 + 11x - 6 = (x - 1)(x - 2)(x - 3)$이라 나머지 한 근은 3이에요. 인수분해한 꼴에서 상수항을 보면 $(-1)(-2)(-r) = -6$이라는 것으로도 $r = 3$을 확인할 수 있어요.",
      },
    },
    {
      id: "chunk-quartic",
      title: "덩어리 치환",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "방정식 $(x^2 + x)^2 - 8(x^2 + x) + 12 = 0$의 모든 실근의 합은 얼마일까요?",
        answer: -2,
        hints: ["$x^2 + x = t$로 두면 $t^2 - 8t + 12 = 0$이에요.", "$t = 2$와 $t = 6$ 각각에 대해 $x^2 + x = t$를 풀어요."],
        explain: "$(t - 2)(t - 6) = 0$이에요. $x^2 + x - 2 = (x + 2)(x - 1) = 0$에서 $x = -2, 1$, $x^2 + x - 6 = (x + 3)(x - 2) = 0$에서 $x = -3, 2$예요. 모두 더하면 $-2$예요.",
      },
    },
  ],
  outro: [
    {
      scene: "workshop",
      actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised" }],
      lines: [
        { who: "minseo", text: "$x - 3$을 떼어 내면 $x^2 + 6x + 20$이 남아." },
        { who: "junho", text: "판별식이 $36 - 80 < 0$이라 실근이 없네!" },
      ],
    },
    {
      scene: "workshop",
      actors: [{ who: "doyun", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "doyun", text: "그럼 상자는 $3 \\times 4 \\times 5$ 하나뿐이구나." },
        { who: "pago", text: "맞아요. 인수를 떼어 내니 아는 방정식만 남았어요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H1QuarticSubstituteFold" },
    line: "인수를 떼어 내고, 덩어리는 치환하고, 연립은 대입하면 이미 아는 방정식이 돼요.",
  },
};

export default lesson;
