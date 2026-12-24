/**
 * 거듭제곱근(고2 대수). 레슨 내내 한 그림: "수 = 같은 타일을 곱한 줄".
 * 64 = [2][2][2][2][2][2]. 줄을 똑같이 n묶음으로 나누면 한 묶음이 n제곱근이다(n번 곱하면 다시 64).
 * 타일로 똑같이 나눠지지 않는 수는 y = xⁿ 곡선과 가로줄 y = a가 만나는 곳에서 읽는다.
 * 색: 타일 = 주황(첫째 밑)·보라(둘째 밑), 고른 한 묶음 = 초록, 다시 나눈 작은 묶음 = 청록, 곡선 = 파랑, 가로줄 = 주황.
 */
import type { Lesson } from "@/content/types";
import type { H2ExpLogTilesState } from "@/widgets/H2ExpLogTiles";
import type { H2ExpLogCurveState } from "@/widgets/H2ExpLogCurve";

const tiles = (s: unknown): H2ExpLogTilesState | null =>
  s && typeof s === "object" && "mode" in s && "divisible" in s ? (s as H2ExpLogTilesState) : null;
const curve = (s: unknown): H2ExpLogCurveState | null =>
  s && typeof s === "object" && "mode" in s && "roots" in s ? (s as H2ExpLogCurveState) : null;

const lesson: Lesson = {
  conceptId: "h2-nth-root",

  hook: {
    title: "부피가 64인 정육면체의 한 변은?",
    comic: [
      {
        scene: "workshop",
        narration: "정육면체 상자 만들기",
        actors: [{ who: "doyun", mood: "happy" }, { who: "minseo", mood: "thinking" }],
        prop: { item: "box", label: "한 변 2" },
        lines: [
          { who: "doyun", text: "한 변이 2면 부피는 $2 \\times 2 \\times 2 = 8$이야." },
          { who: "minseo", text: "그럼 부피가 64인 상자는 한 변이 얼마지?" },
        ],
      },
      {
        scene: "workshop",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }, { who: "harin", mood: "thinking", pose: "think" }],
        lines: [
          { who: "minseo", text: "세 번 곱한 게 64니까 $64 \\div 3$. 약 21.3이야." },
          { who: "harin", text: "$21 \\times 21 \\times 21$은 9000이 넘는데?" },
        ],
      },
      {
        scene: "workshop",
        actors: [{ who: "doyun", mood: "thinking", pose: "think" }, { who: "minseo", mood: "worried" }],
        lines: [
          { who: "doyun", text: "세 번 곱해서 64가 되는 수는 뭘까?" },
        ],
      },
    ],
    md: `아래 줄은 64를 **2 타일 6장을 곱한 줄**로 놓은 거예요. 똑같이 두 묶음으로 나누면 한 묶음은 8인데, 세 묶음으로 나누면 한 묶음은 얼마일까요?`,
    widget: { widget: "H2ExpLogTiles", params: { mode: "root", factors: [[2, 6]], n: 2, nMax: 6 } },
  },

  steps: [
    {
      id: "split-groups",
      title: "똑같이 n묶음으로 나누기",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpLogTiles",
          params: { mode: "root", factors: [[2, 6]], n: 2, nMax: 6 },
          caption: "64는 2 타일 6장을 곱한 줄이에요. **묶음 수 n**을 2, 3, 6으로 바꿔 보세요. 초록 한 묶음은 각각 얼마인가요? n = 4일 때는 왜 안 나눠지나요?",
        },
        {
          type: "anim",
          anim: "H2NthRootTiles",
          caption: "묶음끼리 곱하면 다시 64가 돼요. 한 묶음이 정사각형, 정육면체의 한 변이 되는 것을 보세요.",
        },
        {
          type: "check",
          key: "split-groups.see",
          question: {
            kind: "numeric",
            prompt: "100만(1000000)은 **10 타일 6장**을 곱한 줄이에요. 똑같이 **세 묶음**으로 나누면 한 묶음은 얼마인가요?",
            answer: 100,
            hints: ["타일 6장을 세 묶음으로 나누면 한 묶음에 몇 장인가요?", "한 묶음에 든 10 타일을 곱해요."],
            explain: "한 묶음에는 10 타일 2장, 곧 $10 \\times 10 = 100$이 들어가요. 확인: $100 \\times 100 \\times 100 = 1000000$",
          },
        },
        {
          type: "text",
          md: "다시 64의 줄을 볼게요. 묶음은 모두 똑같으니, 묶음 n개를 모두 곱하면 처음 줄 전체, 곧 64가 돼요. 그러니 **초록 한 묶음은 n번 곱해서 64가 되는 수**예요.\n\n- 두 묶음: 한 묶음 8. $8 \\times 8 = 8^{2} = 64$\n- 세 묶음: 한 묶음 4. $4 \\times 4 \\times 4 = 4^{3} = 64$\n- 여섯 묶음: 한 묶음 2. $2^{6} = 64$\n\n네 묶음은 타일 6장을 4로 똑같이 나눌 수 없어서 안 돼요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "**n번 곱해서 a가 되는 수**, 곧 $x^{n} = a$를 만족하는 $x$를 **a의 n제곱근**이라고 해요(n은 2 이상의 자연수). 2제곱근은 제곱근, 3제곱근은 **세제곱근**, 4제곱근은 **네제곱근**이라고 읽고, 이것들을 통틀어 **거듭제곱근**이라고 해요. 그림으로는 **a의 줄을 똑같이 n묶음으로 나눈 한 묶음**이에요.",
        },
        {
          type: "check",
          key: "split-groups.3",
          question: {
            kind: "puzzle",
            prompt: "729는 **3 타일 6장**의 줄이에요. 묶음 수를 바꿔 **한 묶음이 9**가 되게 해 보세요.",
            widget: "H2ExpLogTiles",
            params: { mode: "root", factors: [[3, 6]], n: 2, nMax: 6 },
            goal: (s) => {
              const t = tiles(s);
              return !!t && t.mode === "root" && t.divisible && t.value === 9;
            },
            hints: ["9 = 3 × 3이니, 한 묶음에 3 타일이 2장 있어야 해요.", "6장을 2장씩 나누면 몇 묶음이 되나요?"],
            explain: "6장을 2장씩 나누면 **3묶음**이고, 한 묶음은 $3 \\times 3 = 9$예요. 묶음 3개를 곱하면 $9 \\times 9 \\times 9 = 729$이니, 9는 729의 **세제곱근**이에요.",
          },
        },
      ],
    },
    {
      id: "curve",
      title: "똑같이 안 나눠지면: 곡선에서 찾기",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpLogCurve",
          params: { mode: "root", n: 3, a: 2, lock: ["n"] },
          caption: "**파란 곡선**과 **주황 가로줄**(높이 2)이 만나는 **초록 점**의 x좌표를 읽어 보세요. 가로줄을 8, 1로도 옮겨 보세요. 초록 점의 x좌표를 세 번 곱하면 가로줄의 높이가 되나요?",
        },
        {
          type: "text",
          md: "부피가 2인 정육면체의 한 변은 세 번 곱해서 2가 되는 수예요. 그런데 2는 타일 **1장**뿐이라 세 묶음으로 나눌 수 없어요. 그래서 곡선을 써요.\n\n**파란 곡선**은 x를 세 번 곱한 값을 높이로 찍어 이은 선이에요. 이것을 식으로 $y = x^{3}$이라고 써요. **주황 가로줄**은 높이가 2인 곳이에요. 둘이 만나는 **초록 점**은 '세 번 곱한 높이가 딱 2'인 곳이라, 그 x좌표를 세 번 곱하면 2예요.\n\n초록 점은 $x \\approx 1.26$에 있어요. 정수는 아니지만 $1.26 \\times 1.26 \\times 1.26 \\approx 2$예요. 부피가 2인 정육면체의 한 변은 **약 1.26**이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "위 그림에서 가로줄을 높이 5로 옮기면, 곡선 $y = x^{3}$과 만나는 점의 x좌표에 가장 가까운 것은?",
            choices: ["1.3", "1.7", "2.5", "5"],
            answer: 1,
            hints: ["$1^{3} = 1$, $2^{3} = 8$이니 답은 1과 2 사이예요.", "$1.7 \\times 1.7 \\times 1.7$을 계산해 보세요."],
            explain: "$1.7^{3} = 4.913$으로 5에 가장 가까워요. 실제 값은 약 1.71이에요. 5의 세제곱근은 정수가 아니지만, 곡선과 가로줄이 만나는 점으로 분명히 있어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "a의 n제곱근 중 실수인 것은 **곡선 $y = x^{n}$과 가로줄 $y = a$가 만나는 점의 x좌표**예요. 타일로 똑같이 나눠지지 않아도, 만나는 점이 있으면 곡선에서 찾을 수 있어요.",
        },
        {
          type: "callout",
          tone: "history",
          md: "고대 그리스에는 '정육면체 모양 제단의 부피를 2배로 만들라'는 이야기가 전해져요. 그래서 이 문제를 **델로스의 문제**라고 불러요. 한 변을 2의 세제곱근배로 늘리면 되지만, 그리스 사람들이 즐겨 쓴 눈금 없는 자와 컴퍼스만으로는 그 길이를 작도할 수 없다는 것이 19세기에 증명됐어요.",
        },
      ],
    },
    {
      id: "how-many",
      title: "몇 개일까: 홀수 번과 짝수 번",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpLogCurve",
          params: { mode: "root", n: 2, a: 4 },
          caption: "n과 가로줄 높이 a를 모두 바꿔 보세요. 특히 **a를 0보다 아래로** 내려 보세요. n이 짝수(2, 4, 6)일 때와 홀수(3, 5)일 때 초록 점은 몇 개인가요?",
        },
        {
          type: "text",
          md: "- **n이 짝수**: 곡선이 U자 모양이라 0보다 아래로 내려가지 않아요. a가 양수면 두 점(부호만 다른 두 수), a = 0이면 한 점(0), a가 음수면 만나지 않아요.\n- **n이 홀수**: 곡선이 왼쪽 아래에서 오른쪽 위로 끝까지 이어져요. 가로줄을 어디에 두어도 **딱 한 점**에서 만나요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "−8의 세제곱근 중 실수인 것은?",
            choices: ["없다", "2", "−2", "2와 −2"],
            answer: 2,
            hints: ["3은 홀수예요. 홀수 번 곱한 곡선은 가로줄과 몇 점에서 만나나요?", "음수를 세 번 곱하면 부호가 어떻게 되나요?"],
            explain: "$(-2) \\times (-2) \\times (-2) = -8$이에요. 3은 홀수라 만나는 점이 하나뿐이니, 실수인 세제곱근은 **−2 하나**예요. $2^{3} = 8$이라 2는 아니에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "실수 a의 n제곱근 중 **실수인 것**의 개수\n\n- n이 홀수: a가 무엇이든 **1개**\n- n이 짝수: a > 0이면 **2개**(양수 하나, 음수 하나), a = 0이면 1개(0), a < 0이면 **없어요**",
        },
        {
          type: "callout",
          tone: "warn",
          md: "고1에서 배운 **복소수**까지 넓히면, a가 0이 아닐 때 $x^{n} = a$의 해는 n개예요. 예를 들어 1의 세제곱근은 복소수까지 세면 3개지만, 그중 실수는 1 하나예요. 이 레슨에서는 그림에 보이는 **실수인 것**만 다뤄요.",
        },
      ],
    },
    {
      id: "symbol",
      title: "기호 ⁿ√a: 한 수를 가리키는 이름",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpLogCurve",
          params: { mode: "root", n: 4, a: 16 },
          caption: "초록 점마다 붙은 이름이 값 표시줄에 나와요. n = 4, a = 16일 때 두 점의 이름은 무엇인가요? n = 3, a = −8이면요?",
        },
        {
          type: "text",
          md: "중학교에서 9의 제곱근 두 개 중 양수를 $\\sqrt{9}$, 음수를 $-\\sqrt{9}$로 썼어요. n제곱근도 똑같이, 루트 기호 왼쪽 위에 n을 작게 붙여 $\\sqrt[n]{a}$로 써요.\n\n- n이 **홀수**면 초록 점이 하나라서, 그 수를 $\\sqrt[n]{a}$로 써요. 예: $\\sqrt[3]{-8} = -2$\n- n이 **짝수**이고 a > 0이면 두 점 중 **양수**를 $\\sqrt[n]{a}$, 음수를 $-\\sqrt[n]{a}$로 써요. 예: $\\sqrt[4]{16} = 2$, $-\\sqrt[4]{16} = -2$\n- 그리고 $\\sqrt[n]{0} = 0$이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\sqrt[3]{-27}$의 값은? (음수는 앞에 - 를 붙여 써요.)",
            answer: -3,
            hints: ["세 번 곱해서 −27이 되는 실수를 찾아요.", "$3^{3} = 27$이에요. 부호를 −로 만들려면요?"],
            explain: "$(-3)^{3} = -27$이라서 $\\sqrt[3]{-27} = -3$이에요. 3은 홀수라 음수의 세제곱근도 실수로 하나 있어요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "'**16의 네제곱근 중 실수인 것**'은 2와 −2 **두 개**예요. 하지만 기호 $\\sqrt[4]{16}$은 그중 **양수 2 하나**만 가리켜요. 그래서 $\\sqrt[4]{16} = \\pm 2$라고 쓰면 틀려요.",
        },
      ],
    },
    {
      id: "product-rule",
      title: "곱하기: 묶음끼리 합치기",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpLogTiles",
          params: { mode: "root", factors: [[2, 3], [3, 3]], n: 2, nMax: 3 },
          caption: "216 = 8 × 27은 **주황 2 타일 3장**(= 8)과 **보라 3 타일 3장**(= 27)의 줄이에요. 똑같이 세 묶음으로 나눠 보세요. 한 묶음에 주황과 보라가 몇 장씩 들어가나요?",
        },
        {
          type: "text",
          md: "두 묶음으로는 주황 3장, 보라 3장을 똑같이 나눌 수 없지만, 세 묶음으로는 나눠져요. 한 묶음에는 주황 2 하나, 보라 3 하나가 들어가요. 주황 쪽만 보면 $\\sqrt[3]{8} = 2$, 보라 쪽만 보면 $\\sqrt[3]{27} = 3$이고, 한 묶음 전체는 $2 \\times 3 = 6$이에요.",
        },
        { type: "math", tex: "\\sqrt[3]{8} \\times \\sqrt[3]{27} = \\sqrt[3]{216} = 6" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\sqrt[3]{4} \\times \\sqrt[3]{16}$의 값은?",
            answer: 4,
            hints: ["두 수를 하나의 세제곱근 안에 넣어 곱해요: $\\sqrt[3]{4 \\times 16}$", "$4 \\times 16 = 64$예요. 64를 세 묶음으로 나누면?"],
            explain: "$\\sqrt[3]{4} \\times \\sqrt[3]{16} = \\sqrt[3]{64} = 4$예요. $\\sqrt[3]{4}$와 $\\sqrt[3]{16}$은 각각 정수가 아니지만, 곱하면 깔끔한 4가 돼요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "a > 0, b > 0이고 n이 2 이상의 자연수일 때\n\n$\\sqrt[n]{a}\\,\\sqrt[n]{b} = \\sqrt[n]{ab}$, $\\dfrac{\\sqrt[n]{a}}{\\sqrt[n]{b}} = \\sqrt[n]{\\dfrac{a}{b}}$\n\n두 줄을 이어 붙인 뒤 n묶음으로 나눠도, 따로 나눈 묶음끼리 합쳐도 같아요.",
        },
      ],
    },
    {
      id: "nested",
      title: "묶음을 다시 나누기",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpLogTiles",
          params: { mode: "root", factors: [[2, 6]], n: 2, nMax: 3, again: true },
          caption: "64를 두 묶음으로 나눈 초록 한 묶음(8)을, **[한 묶음을 다시 나누기]**로 다시 세 묶음으로 나눠 보세요. 작은 **청록 묶음**은 처음 줄을 모두 몇 묶음으로 나눈 것과 같나요?",
        },
        {
          type: "text",
          md: "두 묶음으로 나눈 뒤 각각을 다시 세 묶음으로 나누면, 처음 줄을 $2 \\times 3 = 6$묶음으로 나눈 것과 같아요. 청록 묶음은 2 타일 1장, 곧 2예요. 처음 한 묶음은 $\\sqrt{64} = 8$이고, 그것을 세 묶음으로 나눈 것은 $\\sqrt[3]{8} = 2$예요.",
        },
        { type: "math", tex: "\\sqrt[3]{\\sqrt{64}} = \\sqrt[6]{64} = 2" },
        {
          type: "callout",
          tone: "idea",
          md: "a > 0이고 m, n이 2 이상의 자연수일 때\n\n$\\sqrt[m]{\\sqrt[n]{a}} = \\sqrt[mn]{a}$\n\n나누고 또 나누면 묶음 수가 곱해져요. 한 묶음을 여러 개 가져오는 성질 $(\\sqrt[n]{a})^{m} = \\sqrt[n]{a^{m}}$은 다음 레슨 '지수의 확장'에서 같은 타일 그림으로 봐요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-vs-square-root",
      question: "중학교에서 배운 제곱근이랑 뭐가 달라요?",
      answer: [
        {
          type: "text",
          md: "같은 생각을 넓힌 거예요. 제곱근은 '**두 번** 곱해서 a', 세제곱근은 '**세 번** 곱해서 a', n제곱근은 '**n번** 곱해서 a'가 되는 수예요. 제곱근은 n제곱근에서 n = 2인 경우일 뿐이라, $\\sqrt[2]{a}$의 2를 생략해 $\\sqrt{a}$로 써요.",
        },
      ],
      children: [
        {
          id: "why-square-root-two",
          question: "제곱근은 왜 늘 두 개였어요?",
          answer: [
            {
              type: "text",
              md: "$3^{2} = 9$이고 $(-3)^{2} = 9$예요. 부호만 바꾼 수를 두 번 곱하면 −가 두 번 곱해져 +가 되니, 양수의 제곱근은 늘 **부호만 다른 두 개**예요. 짝수 번 곱하는 네제곱근, 여섯제곱근도 같은 까닭으로 실수인 것이 두 개예요.",
            },
          ],
          leadsTo: "m3-square-root",
        },
        {
          id: "why-tiles-work",
          question: "타일을 묶음으로 나누는 게 왜 n제곱근이 돼요?",
          answer: [
            {
              type: "text",
              md: "64 = $2^{6}$을 세 묶음으로 나누면 한 묶음은 $2^{2}$이에요. 묶음 세 개를 곱하면 $2^{2} \\times 2^{2} \\times 2^{2} = 2^{2 \\times 3} = 2^{6}$, 다시 64예요. 지수법칙 $(a^{m})^{n} = a^{mn}$을 거꾸로 쓴 거예요.",
            },
          ],
          leadsTo: "m2-exponent-laws",
        },
      ],
    },
    {
      id: "why-even-negative",
      question: "짝수 번 곱하는 n제곱근은 왜 음수에는 없어요?",
      answer: [
        {
          type: "text",
          md: "어떤 실수든 **짝수 번** 곱하면 0 이상이 돼요. 양수는 곱해도 양수고, 음수는 두 개씩 짝지어 곱하면 양수가 되니까요. 그래서 $x^{4} = -16$이 되는 실수 x는 없어요. 곡선 $y = x^{4}$이 x축 아래로 내려가지 않는 것도 이 때문이에요.",
        },
      ],
      children: [
        {
          id: "why-neg-times-neg",
          question: "음수 × 음수는 왜 양수예요?",
          answer: [
            {
              type: "text",
              md: "−1을 곱하는 것은 수직선에서 0을 중심으로 **반 바퀴 돌리기**예요. 반 바퀴를 두 번 돌면 제자리라서 $(-1) \\times (-1) = 1$이에요. 그래서 음수가 짝수 개 곱해지면 부호가 양수로 돌아와요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
        {
          id: "why-complex-root",
          question: "그럼 √−4 같은 건 정말 없어요?",
          answer: [
            {
              type: "text",
              md: "**실수**에는 없어요. 하지만 고1에서 배운 복소수까지 넓히면 $\\sqrt{-4} = 2i$가 있어요. 이 레슨의 곡선 그림은 실수만 보여 주는 그림이라, 짝수 번 곱하는 곡선이 음수 높이와 만나지 않는 거예요.",
            },
          ],
          leadsTo: "h1-complex-number",
        },
      ],
    },
    {
      id: "why-condition",
      question: "성질에 왜 a > 0, b > 0 조건이 붙어요?",
      answer: [
        {
          type: "text",
          md: "음수가 끼면 성질이 깨질 수 있어서예요. 예를 들어 $\\sqrt{-2} \\times \\sqrt{-3}$은 실수가 아니라서 $\\sqrt{(-2) \\times (-3)} = \\sqrt{6}$처럼 계산할 수 없어요(복소수로 계산하면 $-\\sqrt{6}$이 돼요). 안심하고 쓰려고 양수일 때만 성질을 약속해요.",
        },
      ],
      children: [
        {
          id: "why-sqrt-mult",
          question: "√a × √b = √ab는 어떻게 알았어요?",
          answer: [
            {
              type: "text",
              md: "$\\sqrt{a}\\sqrt{b}$를 제곱하면 $(\\sqrt{a})^{2}(\\sqrt{b})^{2} = ab$예요. 그리고 $\\sqrt{a}\\sqrt{b}$는 양수예요. 제곱해서 ab가 되는 양수는 $\\sqrt{ab}$뿐이니 둘은 같아요. n제곱근의 성질도 똑같이 'n제곱해 보기'로 확인할 수 있어요.",
            },
          ],
          leadsTo: "m3-radical-mul-div",
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "- **부피와 길이**: 부피가 k배인 정육면체의 한 변은 $\\sqrt[3]{k}$배예요.\n- **평균 성장률**: 3년 만에 2배가 된 저금은 해마다 같은 비율로 늘었다면 1년에 $\\sqrt[3]{2} \\approx 1.26$배, 곧 약 26%씩 늘어난 거예요.\n- **음악**: 피아노에서 한 옥타브 위의 음은 진동수가 2배예요. 평균율은 이 사이를 **12개의 같은 비율**로 나눠서, 반음 하나는 진동수가 $\\sqrt[12]{2} \\approx 1.06$배예요.",
        },
      ],
      children: [
        {
          id: "why-growth",
          question: "3년에 2배면 1년에 1/3씩(약 33%) 느는 거 아니에요?",
          answer: [
            {
              type: "text",
              md: "늘어나는 것이 **곱하기**로 쌓이기 때문에 그렇지 않아요. 해마다 1/3씩 늘면 1년에 약 1.33배라서, 3년 뒤에는 $1.33 \\times 1.33 \\times 1.33 \\approx 2.35$배로 2배를 넘어요. 1년에 r배씩 3년이면 $r \\times r \\times r = 2$가 되어야 하니 $r = \\sqrt[3]{2} \\approx 1.26$, 곧 약 26%씩이에요. 확인: $1.26 \\times 1.26 \\times 1.26 \\approx 2.0$",
            },
          ],
          leadsTo: "m2-exponent-laws",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "cube-root-125",
      title: "세 묶음",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\sqrt[3]{125}$의 값은?",
        answer: 5,
        hints: ["125를 같은 수 타일로 늘어놓아 보세요. 125 = 5 × 25예요.", "125는 5 타일 몇 장인가요? 그것을 세 묶음으로 나누면?"],
        explain: "125 = 5 × 5 × 5, 곧 5 타일 3장이에요. 세 묶음으로 나누면 한 묶음은 5라서 $\\sqrt[3]{125} = 5$예요.",
      },
    },
    {
      id: "sixth-root-64",
      title: "여섯 묶음",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "64의 여섯제곱근 중 양수인 것, 곧 $\\sqrt[6]{64}$의 값은?",
        answer: 2,
        hints: ["64는 2 타일 몇 장의 줄이었나요?", "타일 6장을 여섯 묶음으로 나누면 한 묶음에 몇 장인가요?"],
        explain: "64 = 2 타일 6장이에요. 여섯 묶음으로 나누면 한 묶음은 2 타일 1장이라 $\\sqrt[6]{64} = 2$예요. 확인: $2^{6} = 64$",
      },
    },
    {
      id: "meet-at-minus-two",
      title: "한 점, x = −2",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "n과 가로줄 높이 a를 바꿔, 곡선 $y = x^{n}$과 가로줄이 **딱 한 점**에서 만나고 그 점의 x좌표가 **−2**(초록 고리)가 되게 해 보세요.",
        widget: "H2ExpLogCurve",
        params: { mode: "root", n: 2, a: 4, targetX: -2 },
        goal: (s) => {
          const c = curve(s);
          return !!c && c.mode === "root" && c.count === 1 && c.roots[0] === -2;
        },
        hints: ["n이 짝수면 a > 0일 때 만나는 점이 두 개예요. 한 점에서만 만나려면 n이 어때야 하나요?", "−2를 세 번 곱하면 얼마인가요? 그 높이에 가로줄을 놓아요."],
        explain: "n이 홀수여야 만나는 점이 하나예요. n = 3이면 $(-2)^{3} = -8$이니 a = −8로 놓으면 돼요. 그래서 $\\sqrt[3]{-8} = -2$예요. (n = 5면 $(-2)^{5} = -32$라 그림의 범위를 벗어나요.)",
      },
    },
    {
      id: "mixed-roots",
      title: "섞어서 계산하기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\sqrt[3]{-8} + \\sqrt[4]{81} - \\sqrt[5]{32}$의 값은?",
        answer: -1,
        hints: ["하나씩 구해요. 세 번 곱해 −8, 네 번 곱해 81, 다섯 번 곱해 32가 되는 수는?", "$\\sqrt[3]{-8} = -2$, $\\sqrt[4]{81} = 3$이에요."],
        explain: "$\\sqrt[3]{-8} = -2$, $\\sqrt[4]{81} = 3$, $\\sqrt[5]{32} = 2$라서 $-2 + 3 - 2 = -1$이에요.",
      },
    },
    {
      id: "count-real-roots",
      title: "실수인 거듭제곱근 세기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "2 이상 10 이하인 자연수 n에 대해, $n - 6$의 n제곱근 중 실수인 것의 개수를 $f(n)$이라 해요. $f(2) + f(3) + \\cdots + f(10)$의 값은?",
        answer: 9,
        hints: [
          "n마다 $n - 6$이 음수인지, 0인지, 양수인지와 n이 홀수인지 짝수인지를 함께 봐요.",
          "n이 홀수면 늘 1개예요. n이 짝수면 $n - 6 < 0$일 때 0개, $= 0$일 때 1개, $> 0$일 때 2개예요.",
        ],
        explain:
          "홀수 n = 3, 5, 7, 9는 각각 1개라 4개예요. 짝수는 n = 2($-4$), n = 4($-2$)가 0개, n = 6($0$)이 1개, n = 8($2$), n = 10($4$)이 각각 2개라 5개예요. 합은 $4 + 5 = 9$예요.",
      },
    },
    {
      id: "nested-boss",
      title: "묶음 다시 나누기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\sqrt[3]{\\sqrt{64}} + \\sqrt[4]{8} \\times \\sqrt[4]{2}$의 값은?",
        answer: 4,
        hints: ["$\\sqrt[3]{\\sqrt{64}}$는 64를 2묶음으로 나눈 뒤 다시 3묶음으로 나눈 것이에요.", "$\\sqrt[4]{8} \\times \\sqrt[4]{2} = \\sqrt[4]{16}$이에요."],
        explain: "$\\sqrt[3]{\\sqrt{64}} = \\sqrt[6]{64} = 2$, $\\sqrt[4]{8} \\times \\sqrt[4]{2} = \\sqrt[4]{16} = 2$라서 합은 $2 + 2 = 4$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "workshop",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "harin", mood: "happy", pose: "point" }],
      lines: [
        { who: "minseo", text: "64를 3으로 나눌 게 아니라, 타일 줄을 똑같이 세\u00a0묶음으로 나누는 거였네." },
        { who: "harin", text: "그럼 한\u00a0변은 4야! $4 \\times 4 \\times 4 = 64$" },
      ],
    },
    {
      scene: "workshop",
      actors: [{ who: "doyun", mood: "happy", pose: "cheer" }, { who: "minseo", mood: "happy" }],
      lines: [
        { who: "doyun", text: "세 번 곱해 64가 되는 4, 이게 64의 세제곱근이구나." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H2NthRootTiles" },
    tex: "x^{n} = a \\;\\Rightarrow\\; x\\text{는 } a\\text{의 } n\\text{제곱근}",
    line: "n번 곱해서 a가 되는 수가 a의 n제곱근이에요. a의 줄을 똑같이 n묶음으로 나눈 한 묶음이에요.",
  },
};

export default lesson;
