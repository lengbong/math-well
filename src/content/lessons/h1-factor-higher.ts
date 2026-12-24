/**
 * 인수정리와 고차식의 인수분해(고1 공통수학1).
 * 그림은 두 가지를 이어 쓴다.
 * - 그래프의 높이(RemainderHeightGraph): 높이 0 = 나머지 0 = 인수. 그래프가 x축과 만나는 곳마다 인수 x − a가 하나씩.
 * - 조립제법 판(SyntheticDivisionBoard): 나눗셈 표에서 x를 지우고 계수만 남긴 것. 칸 색 = 차수(나눗셈 표·타일과 같게),
 *   맨 끝 주황 칸 = 나머지 = 그래프의 높이.
 */
import type { Lesson } from "@/content/types";
import type { SyntheticDivisionBoardState } from "@/widgets/SyntheticDivisionBoard";

const board = (s: unknown): SyntheticDivisionBoardState | null => (s && typeof s === "object" && "factors" in s && "complete" in s ? (s as SyntheticDivisionBoardState) : null);

const lesson: Lesson = {
  conceptId: "h1-factor-higher",

  hook: {
    title: "상자의 세 모서리 찾기",
    comic: [
      {
        scene: "home",
        narration: "도윤이네 택배 상자",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "minseo", mood: "thinking", pose: "think" }],
        prop: { item: "box", label: "$x^3 + 6x^2 + 11x + 6$" },
        lines: [
          { who: "doyun", text: "이 상자 부피 식이 이거래." },
          { who: "minseo", text: "세 모서리가 $x$에 대한 일차식이면 곱해서 이게 나오겠네." },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "minseo", mood: "proud", pose: "point" }, { who: "harin", mood: "proud", pose: "point" }],
        lines: [
          { who: "minseo", text: "상수항이 $1 \\times 1 \\times 6$이니까 ${(x + 1)^2(x + 6)}$!" },
          { who: "harin", text: "$x^2$ 앞의 6이 $2 + 2 + 2$니까 $(x + 2)^3$ 아니야?" },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "junho", mood: "worried", pose: "think" }, { who: "minseo", mood: "thinking" }],
        prop: { item: "paper", label: "$x^3 + 6x^2 + 11x + 6$" },
        lines: [
          { who: "junho", text: "둘 다 전개하니까 부피 식이랑 달라." },
          { who: "junho", text: "하나씩 전개해 보지 않고 진짜 모서리를 찾는 법은 없어?" },
        ],
      },
    ],
    md: "아래 그래프에서 점을 끌어 부피 식의 **높이가 0이 되는 곳**을 찾고 '인수 떼어 내기'를 눌러 보세요. 몇 번 뗄 수 있나요?",
    widget: { widget: "RemainderHeightGraph", params: { f: [6, 11, 6, 1], mode: "roots", a: 1, aRange: [-4, 1, 1], view: [-4.5, 1.5, -8, 12] } },
  },

  steps: [
    {
      id: "factor-theorem",
      title: "높이 0 = 나머지 0 = 인수",
      blocks: [
        {
          type: "text",
          md: "지난 레슨에서 $x = a$에서의 그래프 높이 $f(a)$가 $x - a$로 나눈 나머지라는 걸 봤어요. 그러면 **높이가 0인 곳**에서는 나머지가 0, 곧 **나누어떨어져요**.",
        },
        {
          type: "widget",
          widget: "RemainderHeightGraph",
          params: { f: [6, -7, 0, 1], a: 0, overlay: false, view: [-4.5, 4.5, -8, 14] },
          caption: "막대가 사라지는 a를 모두 찾아보세요. 그때 ‘나눗셈’ 줄의 식은 어떻게 생겼나요?",
        },
        {
          type: "anim",
          anim: "H1FactorZeroGap",
          caption: "막대 높이는 나머지예요. 막대가 0이 되는 곳에서 곡선과 식이 어떻게 되는지 보세요.",
        },
        {
          type: "check",
          key: "factor-theorem.see",
          question: {
            kind: "choice",
            prompt: "다른 다항식 $g(x)$의 그래프가 $x$축과 $x = -4$, $x = 5$에서 만나요. 다음 중 $g(x)$의 인수인 것은 무엇일까요?",
            choices: ["$x - 4$", "$x + 4$", "$x + 5$", "$x - 20$"],
            answer: 1,
            hints: ["$x$축과 만나는 곳에서는 높이 $g(a)$가 0이에요.", "인수 $x - a$에 $a$를 넣으면 0이 돼야 해요. 보기에 $-4$나 5를 넣어 봐요."],
            explain: "$g(-4) = 0$이라 $x - (-4) = x + 4$가 인수예요. $x = 5$ 쪽의 인수는 $x - 5$예요.",
          },
        },
        {
          type: "text",
          md: "앞의 $f(x) = x^3 - 7x + 6$으로 돌아가요. $a = 1$에서 막대가 사라지고 '나눗셈' 줄이 $f(x) = (x - 1)(x^2 + x - 6) + 0$이 돼요. 나머지가 0이니 $f(x) = (x - 1)(x^2 + x - 6)$, 곧 $x - 1$은 $f(x)$의 **인수**(곱해서 $f(x)$를 만드는 식)예요. $a = 2$, $a = -3$에서도 마찬가지예요.",
        },
        {
          type: "check",
          key: "factor-theorem.3",
          question: {
            kind: "choice",
            prompt: "$f(x) = x^3 - 7x + 6$에서 $f(2) = 0$이에요. 다음 중 $f(x)$의 인수는 무엇일까요?",
            choices: ["$x - 2$", "$x + 2$", "$x - 6$", "$2x$"],
            answer: 0,
            hints: ["높이가 0인 곳이 $x = 2$예요. 나누는 식이 $x - a$ 꼴이었죠."],
            explain: "$f(2) = 0$이면 $f(x)$를 $x - 2$로 나눈 나머지가 0이라 $x - 2$는 인수예요. 실제로 $x^3 - 7x + 6 = (x - 1)(x - 2)(x + 3)$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "인수정리",
          md: "$f(a) = 0$이면 $f(x)$는 $x - a$로 나누어떨어지고, $x - a$는 $f(x)$의 인수예요. 거꾸로 $x - a$가 인수이면 $f(a) = 0$이에요. 그래프로는 **$x$축과 만나는 곳마다 인수가 하나씩** 있어요.",
        },
      ],
    },
    {
      id: "candidates",
      title: "어떤 a부터 넣어 볼까?",
      blocks: [
        {
          type: "text",
          md: "아무 수나 넣어 보면 끝이 없어요. 아래 $x^3 - 2x^2 - x + 2$의 그래프에서 높이가 0인 곳을 찾아보세요. 주황 고리가 놓인 수들은 어떤 수일까요? 식의 맨 끝 수(**상수항**, 곧 $x$가 붙지 않은 수) 2와 비교해 보세요.",
        },
        {
          type: "widget",
          widget: "RemainderHeightGraph",
          params: { f: [2, -1, -2, 1], mode: "roots", a: 0, candidates: true, view: [-4.5, 4.5, -8, 10] },
          caption: "주황 고리(후보)에 점 a를 놓아 보세요. 높이가 0인 곳에서 ‘인수 떼어 내기’를 누르면 남은 식이 점선으로 보여요.",
        },
        {
          type: "text",
          md: `높이가 0인 곳은 $1$, $-1$, $2$라서 $(x - 1)(x + 1)(x - 2)$로 쪼개져요. 괄호 속 수 $-1$, $+1$, $-2$를 모두 곱하면 $(-1) \\times 1 \\times (-2) = 2$, 곧 상수항이에요.

그러니 높이가 0인 정수 $a$는 상수항을 나누어떨어지게 하는 수(**약수**)일 수밖에 없어요. 상수항 2의 약수에 부호를 붙인 $\\pm 1$, $\\pm 2$만 넣어 보면 돼요. 주황 고리가 바로 이 후보들이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$x^3 + x^2 - 4x - 4$의 인수 $x - a$를 찾을 때, 넣어 볼 **정수** $a$의 후보는 모두 몇 개일까요?",
            answer: 6,
            hints: ["상수항 $-4$의 약수(양수)는 1, 2, 4예요.", "양수와 음수를 모두 넣어 봐요."],
            explain: "후보는 $\\pm 1$, $\\pm 2$, $\\pm 4$로 6개예요. 실제로 $x^3 + x^2 - 4x - 4 = (x + 1)(x - 2)(x + 2)$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "최고차항의 계수가 1이면 $a$의 후보는 $\\pm$(상수항의 약수)예요. 계수가 1이 아니면 $\\pm$(상수항의 약수) ÷ (최고차항 계수의 약수)까지 넣어 봐요. 예를 들어 $2x^3 + \\cdots + 2$의 후보에는 $\\pm\\frac{1}{2}$도 있어요.",
        },
      ],
    },
    {
      id: "synthetic-division",
      title: "조립제법: 계수만 남긴 나눗셈",
      blocks: [
        {
          type: "text",
          md: "인수를 찾았으면 몫도 구해야 해요. 지난번 나눗셈 표에서 $x$ 글자를 모두 지우고 **계수만** 남기면 빠르게 셀 수 있어요. 이것이 **조립제법**이에요. 칸의 색은 표와 같아요(분홍 $x^3$, 보라 $x^2$, 파랑 $x$, 주황 상수).",
        },
        {
          type: "widget",
          widget: "SyntheticDivisionBoard",
          params: { f: [2, -1, -2, 1], a: 1, chain: false, candidates: false },
          caption: "‘한 칸씩’을 눌러 보세요. 맨 끝 칸(나머지)은 그래프에서 본 높이 f(1)과 같나요?",
        },
        {
          type: "text",
          md: `규칙은 세 가지뿐이에요.

- ① 맨 앞 계수를 그대로 **내려요**.
- ② 내려온 수에 $a$를 **곱해** 다음 칸 가운데에 써요.
- ③ 위아래를 **더해** 아래에 써요. ②, ③을 끝까지 되풀이해요.

맨 끝 수가 나머지, 앞의 수들이 몫의 계수예요. 아랫줄의 색이 한 칸씩 밀린 것은 몫의 차수가 하나 낮아서예요: $1, -1, -2$는 $x^2 - x - 2$.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "조립제법으로 $(x^3 + 2x^2 - 3x + 4) \\div (x - 2)$를 하면 몫과 나머지는 무엇일까요?",
            choices: ["몫 $x^2 + 4x + 5$, 나머지 14", "몫 $x^2 + 4x + 5$, 나머지 0", "몫 $x^2 - 3$, 나머지 10", "몫 $x^2 + 2x - 3$, 나머지 4"],
            answer: 0,
            hints: ["윗줄은 $1, 2, -3, 4$, 왼쪽 칸은 $a = 2$예요.", "$1$ → $2 + 2 = 4$ → $-3 + 8 = 5$ → $4 + 10 = ?$"],
            explain: "아랫줄이 $1, 4, 5, 14$라서 몫 $x^2 + 4x + 5$, 나머지 14예요. 나머지정리로 $f(2) = 8 + 8 - 6 + 4 = 14$와도 맞아요. ($x + 2$로 나누면 몫 $x^2 - 3$, 나머지 10이에요.)",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "조립제법은 $x - a$로 나누는 세로셈을 계수만으로 줄인 것이에요. 맨 끝 칸 = 나머지 = $f(a)$.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "빠진 차수는 0으로 칸을 채워요($x^3 - 8$은 $1, 0, 0, -8$). 그리고 $x + 2$로 나눌 때 왼쪽 칸에는 $-2$를 써요.",
        },
      ],
    },
    {
      id: "factor-all",
      title: "끝까지 쪼개기",
      blocks: [
        {
          type: "text",
          md: "나머지가 0이면 몫을 다시 나누면 돼요. 한 번 나눌 때마다 차수가 하나씩 내려가서, 결국 일차식들의 곱이 돼요. 이차식이 남으면 중학교 인수분해로 마무리해도 돼요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "$x^3 - 2x^2 - 5x + 6$을 일차식의 곱으로 **모두** 쪼개 보세요. 후보 단추로 $a$를 고르고, 나머지가 0이면 '몫으로 이어서 나누기'를 누르세요.",
            widget: "SyntheticDivisionBoard",
            params: { f: [6, -5, -2, 1], a: 0 },
            goal: (s) => {
              const b = board(s);
              return !!b && b.complete && b.factors.length === 2;
            },
            hints: ["상수항 6의 약수: $\\pm 1, \\pm 2, \\pm 3, \\pm 6$. 1부터 넣어 봐요.", "$x - 1$로 나눈 몫은 $x^2 - x - 6$이에요. 이것의 상수항은 $-6$이에요."],
            explain: "$a = 1$에서 나머지 0, 몫 $x^2 - x - 6$. 다시 $a = -2$(또는 3)로 나누면 나머지 0이에요. $x^3 - 2x^2 - 5x + 6 = (x - 1)(x + 2)(x - 3)$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "고차식의 인수분해 순서: ① 후보 고르기 → ② $f(a) = 0$인 $a$ 찾기(인수정리) → ③ 조립제법으로 몫 구하기 → ④ 몫으로 다시. 이차식이 남으면 인수분해 공식이나 근의 공식을 써요.",
        },
      ],
    },
    {
      id: "patterns",
      title: "공식이 보이는 식, 덩어리로 보는 식",
      blocks: [
        {
          type: "text",
          md: "$x^3 - 8$도 같은 방법으로 쪼갤 수 있어요. 상수항이 $-8$이라 후보는 $\\pm 1, \\pm 2, \\pm 4, \\pm 8$이고, $2^3 - 8 = 0$이니 $x - 2$가 인수예요.",
        },
        {
          type: "widget",
          widget: "SyntheticDivisionBoard",
          params: { f: [-8, 0, 0, 1], a: 2, chain: false, candidates: false },
          caption: "빈 차수 칸의 0을 보세요. ‘끝까지’를 누르면 몫은 무엇인가요?",
        },
        {
          type: "text",
          md: "몫은 $x^2 + 2x + 4$예요. 그래서 $x^3 - 8 = (x - 2)(x^2 + 2x + 4)$이고, 이것을 일반화한 것이 세제곱의 인수분해 공식이에요.",
        },
        { type: "math", tex: "a^3 - b^3 = (a - b)(a^2 + ab + b^2)" },
        { type: "math", tex: "a^3 + b^3 = (a + b)(a^2 - ab + b^2)" },
        {
          type: "text",
          md: "사차식 $x^4 - 5x^2 + 4$는 $x^2$을 **한 덩어리** $t$로 보면 $t^2 - 5t + 4 = (t - 1)(t - 4)$예요. 되돌리면 $(x^2 - 1)(x^2 - 4) = (x - 1)(x + 1)(x - 2)(x + 2)$예요.",
        },
        {
          type: "widget",
          widget: "RemainderHeightGraph",
          params: { f: [4, 0, -5, 0, 1], mode: "roots", a: 0, aRange: [-3, 3, 1], view: [-3.2, 3.2, -4, 7] },
          caption: "그래프가 x축과 만나는 네 곳을 찾아 모두 떼어 내 보세요. 그래프가 왼쪽과 오른쪽이 똑같은 까닭은 무엇일까요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$x^4 - 17x^2 + 16$을 $(x + p)(x + q)(x + r)(x + s)$로 인수분해할 때, $p, q, r, s$ 중 가장 큰 수는 얼마일까요?",
            answer: 4,
            hints: ["$x^2 = t$로 두면 $t^2 - 17t + 16$이에요.", "$(t - 1)(t - 16)$으로 쪼개지고, $x^2 - 16 = (x - 4)(x + 4)$예요."],
            explain: "$x^4 - 17x^2 + 16 = (x^2 - 1)(x^2 - 16) = (x - 1)(x + 1)(x - 4)(x + 4)$라서 $p, q, r, s$는 $-1, 1, -4, 4$이고 가장 큰 수는 4예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "공식이 보이면 공식으로, 같은 덩어리가 되풀이되면 한 글자로 바꿔서(치환), 둘 다 아니면 인수정리와 조립제법으로 쪼개요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-factor-theorem",
      question: "f(a) = 0이면 왜 x − a가 인수예요?",
      answer: [
        {
          type: "text",
          md: "$f(x)$를 $x - a$로 나누면 $f(x) = (x - a)Q(x) + f(a)$예요(나머지정리). $f(a) = 0$이면 나머지 부분이 사라져서 $f(x) = (x - a)Q(x)$, 곧 $x - a$를 곱한 꼴이 돼요.",
        },
      ],
      children: [
        {
          id: "why-remainder-recall",
          question: "나머지가 왜 f(a)인지 다시 보고 싶어요",
          answer: [
            {
              type: "text",
              md: "$f(x) = (x - a)Q(x) + R$에 $x = a$를 넣으면 $(x - a)$가 0이 되어 $f(a) = R$만 남아요. 그래프에서는 $x = a$의 높이였어요.",
            },
          ],
          leadsTo: "h1-remainder-theorem",
        },
      ],
    },
    {
      id: "why-divisors",
      question: "왜 상수항의 약수만 넣어 봐요?",
      answer: [
        {
          type: "text",
          md: "계수가 모두 정수이고 최고차항 계수가 1인 삼차식이 $(x - a)(x^2 + px + q)$로 정수 계수로 쪼개진다면, 상수항은 $-a \\times q$예요. 그러니 $a$는 상수항을 나누어떨어지게 하는 수, 곧 약수여야 해요. 약수가 아닌 정수는 넣어 볼 필요가 없어요.",
        },
      ],
      children: [
        {
          id: "why-divisor-meaning",
          question: "약수가 뭐였죠?",
          answer: [
            {
              type: "text",
              md: "어떤 수를 나누어떨어지게 하는 수예요. 6의 약수는 1, 2, 3, 6이에요. 음수까지 생각하면 $\\pm 1, \\pm 2, \\pm 3, \\pm 6$이 후보가 돼요.",
            },
          ],
          leadsTo: "e6-divisors-multiples",
        },
      ],
    },
    {
      id: "why-synthetic-works",
      question: "조립제법은 왜 맞아요? 세로셈은 빼는데 여기선 더하잖아요",
      answer: [
        {
          type: "text",
          md: "세로셈에서 몫의 항 × $(x - a)$를 빼면, $x$ 부분은 맨 앞 항을 지우고 $-a$ 부분은 다음 칸에서 '$-a$를 곱한 것을 빼기', 곧 '**$a$를 곱해 더하기**'가 돼요. 맨 앞 항은 늘 지워지니 적지 않고, 남는 계산만 적은 것이 조립제법이에요.",
        },
      ],
      children: [
        {
          id: "why-long-division-recall",
          question: "다항식의 세로셈 나눗셈이 기억나지 않아요",
          answer: [
            {
              type: "text",
              md: "몫을 높은 차수부터 하나씩 정하고, (몫의 항) × (나누는 식)을 빼서 남은 것을 보고 다음 항을 정하는 방법이었어요. 표로 하면 색이 같은 칸끼리 맞춰 가는 일이었어요.",
            },
          ],
          leadsTo: "h1-polynomial-operations",
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "다음 레슨의 삼차·사차방정식을 푸는 열쇠예요. 쪼개진 식을 보면 그래프가 $x$축과 어디서 만나는지도 바로 보여요. 상자의 부피 식에서 모서리 길이를 찾는 것처럼, 곱해서 만들어진 양을 원래 재료로 되돌리는 일이에요.",
        },
      ],
      children: [
        {
          id: "why-product-zero",
          question: "인수분해하면 방정식이 왜 쉬워져요?",
          answer: [
            {
              type: "text",
              md: "곱해서 0이 되려면 곱한 것 중 하나가 0이어야 하니까요. $(x - 1)(x + 2)(x - 3) = 0$이면 $x = 1$, $-2$, $3$이 바로 보여요.",
            },
          ],
          leadsTo: "m3-quadratic-equation",
        },
      ],
    },
    {
      id: "why-middle-school",
      question: "중학교에서 배운 인수분해 공식과는 무슨 관계예요?",
      answer: [
        {
          type: "text",
          md: "이차식은 공식으로 바로 쪼갰어요. 삼차 이상은 인수정리로 일차 인수를 하나씩 떼어 차수를 낮추다가, 이차식이 남으면 그때 중학교 공식을 써요. 공식은 지름길, 인수정리는 언제나 통하는 큰길이에요.",
        },
      ],
      leadsTo: "m3-factorization-formulas",
      children: [
        {
          id: "why-cube-formula",
          question: "a³ − b³ 공식은 어떻게 기억해요?",
          answer: [
            {
              type: "text",
              md: "외우지 않아도 만들 수 있어요. $x^3 - b^3$에 $x = b$를 넣으면 0이니 $x - b$가 인수예요. 조립제법으로 $1, 0, 0, -b^3$을 $b$로 나누면 몫이 $x^2 + bx + b^2$으로 나와요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "find-a-divisible",
      title: "나누어떨어지게",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$x^3 + ax^2 - x - 2$가 $x - 1$로 나누어떨어질 때 $a$의 값은 얼마일까요?",
        answer: 2,
        hints: ["나누어떨어진다 = 나머지 0 = $f(1) = 0$"],
        explain: "$f(1) = 1 + a - 1 - 2 = a - 2 = 0$이라서 $a = 2$예요.",
      },
    },
    {
      id: "which-factor",
      title: "인수 고르기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "다음 중 $x^3 - 6x^2 + 11x - 6$의 인수는 무엇일까요?",
        choices: ["$x + 1$", "$x - 2$", "$x + 2$", "$x + 3$"],
        answer: 1,
        hints: ["보기마다 나누는 식을 0으로 만드는 수를 넣어 높이(값)가 0인지 봐요."],
        explain: "$f(2) = 8 - 24 + 22 - 6 = 0$이라서 $x - 2$가 인수예요. $f(-1) = -24$, $f(-2) = -60$, $f(-3) = -120$은 0이 아니에요. 전체는 $(x - 1)(x - 2)(x - 3)$이에요.",
      },
    },
    {
      id: "synthetic-chain",
      title: "조립제법 이어 하기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$x^3 + 2x^2 - 5x - 6$을 일차식의 곱으로 모두 쪼개 보세요.",
        widget: "SyntheticDivisionBoard",
        params: { f: [-6, -5, 2, 1], a: 0 },
        goal: (s) => {
          const b = board(s);
          return !!b && b.complete && b.factors.length === 2;
        },
        hints: ["$a = 1$은 나머지가 $-8$이에요. 음수 후보도 넣어 보세요.", "$a = -1$이면 나머지가 0이에요. 몫 $x^2 + x - 6$의 후보는?"],
        explain: "$a = -1$로 나누면 몫 $x^2 + x - 6$, 다시 $a = 2$로 나누면 몫 $x + 3$이에요. $x^3 + 2x^2 - 5x - 6 = (x + 1)(x - 2)(x + 3)$.",
      },
    },
    {
      id: "square-sum",
      title: "쪼갠 뒤 계산하기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$x^3 - 7x - 6 = (x + p)(x + q)(x + r)$일 때 $p^2 + q^2 + r^2$의 값은 얼마일까요?",
        answer: 14,
        hints: ["$x^2$항이 없으니 조립제법 윗줄은 $1, 0, -7, -6$이에요.", "$f(-1) = -1 + 7 - 6 = 0$"],
        explain: "$x + 1$로 나누면 몫 $x^2 - x - 6 = (x + 2)(x - 3)$이라 $x^3 - 7x - 6 = (x + 1)(x + 2)(x - 3)$이에요. $p, q, r$는 $1, 2, -3$이니 $1 + 4 + 9 = 14$예요.",
      },
    },
    {
      id: "leading-two",
      title: "최고차항 계수가 2일 때",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$2x^3 - 3x^2 - 3x + 2$를 인수분해하면 일차식 세 개의 곱이 되고, 그중 하나는 $x$의 계수가 2인 $2x + p$ 꼴이에요. $p$의 값은 얼마일까요?",
        answer: -1,
        hints: ["후보: $\\pm 1, \\pm 2, \\pm \\frac{1}{2}$", "$f(2) = 16 - 12 - 6 + 2 = 0$이에요. 조립제법으로 몫 $2x^2 + x - 1$을 구해 쪼개요."],
        explain: "$x - 2$로 나누면 몫 $2x^2 + x - 1 = (2x - 1)(x + 1)$이에요. 그래서 $2x^3 - 3x^2 - 3x + 2 = (x - 2)(2x - 1)(x + 1)$이고 $p = -1$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "home",
      actors: [{ who: "minseo", mood: "surprised", pose: "point" }, { who: "doyun", mood: "happy" }],
      prop: { item: "paper", label: "$(x + 1)(x + 2)(x + 3)$" },
      lines: [
        { who: "minseo", text: "높이가 0인 곳이 $-1$, $-2$, $-3$이니까 $x + 1$, $x + 2$, $x + 3$이었어." },
        { who: "doyun", text: "곱해 보니 정말 부피 식이 나와." },
      ],
    },
    {
      scene: "home",
      actors: [{ who: "harin", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "harin", text: "상수항이나 $x^2$ 하나만 맞춰선 안 되는 거였네." },
        { who: "pago", text: "맞아요. $x$축과 만나는 곳마다 인수가 하나씩 있어요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H1FactorZeroGap" },
    tex: "f(a) = 0 \\Rightarrow {f(x) = (x - a)Q(x)}",
    line: "높이가 0인 곳에서는 나머지가 0이라 나누어떨어져요. $x$축과 만나는 곳마다 인수가 하나예요.",
  },
};

export default lesson;
