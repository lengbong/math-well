/**
 * 복소수와 그 연산(고1 공통수학1). 레슨 내내 한 그림: "× (−1) = 반 바퀴 뒤집기, × i = 90° 돌리기".
 * 복소수 a + bi는 평면 위의 점이고, 실수부분은 주황 가로 막대, 허수부분은 보라 세로 막대로 칠한다.
 */
import type { Lesson } from "@/content/types";
import type { ComplexTurnPlaneState } from "@/widgets/ComplexTurnPlane";

const cx = (s: unknown): ComplexTurnPlaneState | null =>
  s && typeof s === "object" && "re" in s && "im" in s && "mode" in s ? (s as ComplexTurnPlaneState) : null;

const lesson: Lesson = {
  conceptId: "h1-complex-number",

  hook: {
    title: "제곱해서 −1이 되는 수가 있을까요?",
    comic: [
      {
        scene: "classroom",
        narration: "제곱해서 $-1$이 되는 수 찾기",
        actors: [{ who: "doyun", mood: "surprised" }, { who: "junho", mood: "proud", pose: "point" }],
        prop: { item: "calculator", label: "Error" },
        lines: [
          { who: "doyun", text: "계산기에 $\\sqrt{-1}$을 넣었더니 Error가 떠." },
          { who: "junho", text: "마이너스만 루트 밖으로 빼면 $-\\sqrt{1}$, 곧 $-1$이지!" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "thinking", pose: "think" }, { who: "harin", mood: "thinking" }],
        lines: [
          { who: "doyun", text: "$-1$은 제곱하면 1이잖아. $-1$이 안 나오는데?" },
          { who: "harin", text: "$-1$을 곱하면 반\u00a0바퀴 돌지. 절반만 돌면 어디일까?" },
        ],
      },
    ],
    md: "아래에서 [× (−1)]을 한 번, 또 한 번 눌러 2가 0을 중심으로 어떻게 도는지 보세요.",
    widget: { widget: "ComplexTurnPlane", params: { mode: "turn", a: 2, b: 0, buttons: ["-1"] } },
  },

  steps: [
    {
      id: "half-turn",
      title: "반 바퀴의 절반, i",
      blocks: [
        {
          type: "text",
          md: "수직선은 가로줄 하나예요. 원점에서 **세로줄**을 하나 더 그리면, 화살표를 반 바퀴(180°)가 아니라 **90°만** 돌릴 수 있어요. 1에서 시작해 [× i]를 한 번, 그리고 한 번 더 눌러 보세요.",
        },
        {
          type: "widget",
          widget: "ComplexTurnPlane",
          params: { mode: "turn", a: 1, b: 0, buttons: ["i"] },
          caption: "× i를 두 번 누르면 화살표는 어디를 가리키나요? × (−1)을 한 번 한 것과 같은 자리인가요?",
        },
        {
          type: "anim",
          anim: "H1ComplexQuarterTurn",
          caption: "반 바퀴를 두 번, 그리고 반 바퀴의 절반을 두 번 돌려 봐요. 1은 어디를 지나나요?",
        },
        {
          type: "check",
          key: "half-turn.see",
          question: {
            kind: "choice",
            prompt: "이번에는 화살표가 $-2$를 가리켜요. 여기에 $i$를 한 번 곱하면 화살표의 끝은 0에서 어느 쪽으로 2칸인 곳에 있을까요?",
            choices: ["위쪽", "아래쪽", "오른쪽", "왼쪽 그대로"],
            answer: 1,
            hints: ["그림에서 $i$를 곱할 때마다 화살표는 오른쪽 → 위 → 왼쪽으로 돌았어요.", "같은 방향으로 90° 더 돌면, 왼쪽 다음은 어디일까요? 길이는 그대로예요."],
            explain: "$i$를 곱하면 길이는 그대로 두고 시계 반대 방향으로 90° 돌아요. 왼쪽을 가리키던 화살표는 **아래쪽**을 가리켜요.",
          },
        },
        {
          type: "text",
          md: "90° 돌리기를 두 번 하면 180°, 곧 반 바퀴라서 **× i를 두 번 한 것 = × (−1)**이에요. 1에서 시작하면 $1 \\times i \\times i = -1$, 곧 $i$를 제곱하면 −1이에요. 이렇게 '제곱해서 −1이 되는 수'로 새로 정한 수를 **i**라 하고, **허수단위**라고 불러요.",
        },
        { type: "math", tex: "i^{2} = -1" },
        {
          type: "check",
          key: "half-turn.4",
          question: {
            kind: "choice",
            prompt: "1에서 시작해 [× i]를 **한 번** 누르면 화살표는 어느 쪽을 가리키나요?",
            choices: ["오른쪽 (1)", "위쪽 (i)", "왼쪽 (−1)", "아래쪽 (−i)"],
            answer: 1,
            hints: ["× i는 시계 반대 방향(왼쪽으로 도는 쪽)으로 90° 돌리기예요.", "오른쪽을 가리키던 화살표를 왼쪽으로 90° 돌리면 위를 가리켜요."],
            explain: "오른쪽(1)을 가리키던 화살표가 90° 돌아 **위쪽**을 가리켜요. 그 자리가 $1 \\times i = i$예요. 한 번 더 돌리면 왼쪽, 곧 $i^{2} = -1$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**i는 제곱하면 −1이 되는 수**예요: $i^{2} = -1$. 그림으로는 **왼쪽으로 90° 돌리기**예요. 그래서 $\\sqrt{-1} = i$라고도 써요.",
        },
        {
          type: "text",
          md: "이제 음수의 제곱근도 쓸 수 있어요. $a > 0$일 때 $\\sqrt{-a} = \\sqrt{a}\\,i$예요. 예를 들어 $\\sqrt{-4} = 2i$는 세로줄에서 **위로 2칸**인 점이고, $-4$의 제곱근은 $2i$와 $-2i$(아래로 2칸) 두 개예요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "$\\sqrt{-2} \\times \\sqrt{-3}$을 $\\sqrt{6}$으로 하면 틀려요. **먼저 i로 바꿔요**: $\\sqrt{2}\\,i \\times \\sqrt{3}\\,i = \\sqrt{6}\\,i^{2} = -\\sqrt{6}$. $\\sqrt{a}\\sqrt{b} = \\sqrt{ab}$는 a, b가 **둘 다 음수일 때는** 성립하지 않아요.",
        },
      ],
    },
    {
      id: "powers-of-i",
      title: "네 번 돌면 제자리",
      blocks: [
        {
          type: "text",
          md: "이번에는 [× i]를 세 번, 네 번, 다섯 번 눌러 보세요. 화살표가 오른쪽 → 위 → 왼쪽 → 아래 → 다시 오른쪽으로, 한 바퀴를 돌아요.",
        },
        {
          type: "widget",
          widget: "ComplexTurnPlane",
          params: { mode: "turn", a: 1, b: 0, buttons: ["i"] },
          caption: "× i를 4번 누르면 어디로 돌아오나요? 그다음 5번째는 몇 번째와 같은 자리인가요?",
        },
        { type: "math", tex: "i^{1} = i, \\quad i^{2} = -1" },
        { type: "math", tex: "i^{3} = -i, \\quad i^{4} = 1" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$i^{10}$은 실수예요. 그 값을 써 보세요. (음수는 앞에 - 를 붙여 써요.)",
            answer: -1,
            hints: ["4번 돌면 제자리예요. 10번 중 4번씩 묶으면 몇 번이 남나요?", "10 = 4 × 2 + 2예요. 남은 2번만 돌리면 돼요."],
            explain: "10 = 4 × 2 + 2라서 두 바퀴를 돌아 제자리에 온 뒤 90°를 두 번 더 돌아요. 그래서 $i^{10} = i^{2} = -1$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "i의 거듭제곱은 **i, −1, −i, 1**이 네 번마다 되풀이돼요. 지수를 4로 나눈 **나머지**만 보면 돼요. 예: $i^{7} = i^{3} = -i$",
        },
      ],
    },
    {
      id: "complex-point",
      title: "복소수는 평면 위의 점",
      blocks: [
        {
          type: "text",
          md: "이제 화살표가 가리킬 수 있는 곳은 가로줄 위만이 아니에요. **오른쪽으로 3칸, 위로 2칸** 간 점을 $3 + 2i$라고 써요. **주황 막대**(가로로 간 만큼)가 **실수부분**, **보라 막대**(세로로 간 만큼)가 **허수부분**이에요.",
        },
        {
          type: "widget",
          widget: "ComplexTurnPlane",
          params: { mode: "point", a: 3, b: 2 },
          caption: "점을 끌어 보라 막대를 없애 보세요(허수부분 0). 점은 어느 줄 위에 놓이나요? 주황 막대를 없애면요?",
        },
        {
          type: "text",
          md: "실수 $a$, $b$로 $a + bi$ 꼴로 쓴 수를 **복소수**라고 해요. 이때 $a$를 실수부분, $b$를 허수부분이라고 해요($bi$가 아니라 $b$예요).\n\n- 허수부분이 0이면($b = 0$) 가로줄 위의 점, 곧 우리가 알던 **실수**예요.\n- 허수부분이 0이 아니면($b \\neq 0$) **허수**예요.\n- 허수 중 실수부분이 0인 것($a = 0$)은 세로줄 위에 있고, **순허수**라고 해요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "점을 **$-2 + 3i$** 자리(초록 고리)로 옮겨 보세요.",
            widget: "ComplexTurnPlane",
            params: { mode: "point", a: 1, b: 1, target: [-2, 3] },
            goal: (s) => {
              const c = cx(s);
              return !!c && c.mode === "point" && c.a === -2 && c.b === 3;
            },
            hints: ["실수부분 −2는 주황 막대가 **왼쪽으로** 2칸이에요.", "허수부분 3은 보라 막대가 위로 3칸이에요."],
            explain: "왼쪽으로 2칸(실수부분 −2), 위로 3칸(허수부분 3)인 점이 $-2 + 3i$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "복소수 $a + bi$는 **실수부분 a와 허수부분 b로 정해지는 평면 위의 점**이에요. 그래서 두 복소수가 **서로 같다**는 것은 같은 점이라는 뜻, 곧 실수부분끼리, 허수부분끼리 각각 같다는 뜻이에요.",
        },
        { type: "math", tex: "a + bi = c + di \\iff a = c,\\ b = d" },
        {
          type: "callout",
          tone: "warn",
          md: "허수끼리는 **크기를 비교하지 않아요.** $3 + 2i$와 $1 + 5i$ 중 어느 쪽이 '더 크다'고 정하지 않아요. 수직선은 오른쪽일수록 크지만, 평면의 점에는 그런 한 줄짜리 순서가 없어요.",
        },
      ],
    },
    {
      id: "add-sub",
      title: "더하기·빼기는 화살표 이어 붙이기",
      blocks: [
        {
          type: "text",
          md: "$(2 + i) + (1 + 2i)$는 첫째 화살표 끝에 둘째 화살표를 **이어 붙인 곳**이에요. 가로로는 2칸 가고 1칸 더(주황), 세로로는 1칸 가고 2칸 더(보라) 가요.",
        },
        {
          type: "widget",
          widget: "ComplexTurnPlane",
          params: { mode: "add", a: 2, b: 1, c: 1, d: 2 },
          caption: "둘째 수를 바꿔 보세요. [빼기]를 고르면 둘째 화살표는 어떻게 바뀌나요?",
        },
        { type: "math", tex: "(2 + i) + (1 + 2i)" },
        { type: "math", tex: "= (2 + 1) + (1 + 2)i = 3 + 3i" },
        {
          type: "text",
          md: "빼기는 둘째 화살표를 **반 바퀴 뒤집어서**(× (−1)) 이어 붙여요. 실수부분끼리 빼고, 허수부분끼리 빼는 것과 같아요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$(5 - 3i) - (2 - 4i)$를 $a + bi$ 꼴로 나타낼 때, 허수부분 $b$의 값은?",
            answer: 1,
            hints: ["허수부분끼리 빼요: $(-3) - (-4)$", "음수를 빼는 것은 양수를 더하는 것과 같아요."],
            explain: "실수부분은 $5 - 2 = 3$, 허수부분은 $(-3) - (-4) = -3 + 4 = 1$이에요. 그래서 $3 + i$이고 $b = 1$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "복소수의 덧셈과 뺄셈은 **실수부분끼리, 허수부분끼리** 해요. $i$를 문자 $x$처럼 보고 **동류항**(같은 문자가 붙은 항)끼리 모으는 것과 같아요.",
        },
      ],
    },
    {
      id: "multiply",
      title: "곱하기: i × i 칸만 뒤집혀요",
      blocks: [
        {
          type: "text",
          md: "$(2 + i)(3 + 2i)$는 다항식의 곱처럼 칸을 나눠 하나씩 곱해요. 다른 칸은 그대로인데, **i × i 칸**만 $i^{2} = -1$이라서 부호가 뒤집히고 실수(주황) 칸으로 옮겨 가요.",
        },
        {
          type: "widget",
          widget: "ComplexTurnPlane",
          params: { mode: "multiply", a: 2, b: 1, c: 3, d: 2, limit: 3 },
          caption: "테두리 칸(i × i)의 부호를 보세요. 수를 바꿔도 그 칸은 늘 실수가 되나요?",
        },
        { type: "math", tex: "(2 + i)(3 + 2i) = 6 + 4i + 3i + 2i^{2}" },
        { type: "math", tex: "= 6 + 7i - 2 = 4 + 7i" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$(1 + 2i)(3 - i)$를 계산해 $a + bi$ 꼴로 나타낼 때, 실수부분 $a$의 값은?",
            answer: 5,
            hints: ["네 칸을 곱해요: $1 \\times 3$, $1 \\times (-i)$, $2i \\times 3$, $2i \\times (-i)$", "$2i \\times (-i) = -2i^{2} = 2$예요. 이 칸은 실수예요."],
            explain: "$3 - i + 6i - 2i^{2} = 3 + 5i + 2 = 5 + 5i$예요. 실수 칸은 $3$과 $-2i^{2} = 2$라서 $a = 5$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "곱셈은 **분배법칙으로 펼친 뒤 $i^{2}$을 $-1$로 바꿔요.** 그러면 늘 다시 $a + bi$ 꼴이 돼요.",
        },
        { type: "math", tex: "(a + bi)(c + di)" },
        { type: "math", tex: "= (ac - bd) + (ad + bc)i" },
      ],
    },
    {
      id: "conjugate-division",
      title: "거울에 비친 수와 나눗셈",
      blocks: [
        {
          type: "text",
          md: "$3 + 2i$를 가로줄(실수축)에 거울처럼 비친 점은 $3 - 2i$예요. 허수부분의 부호만 바꾼 이 수를 **켤레복소수**라 하고, 위에 줄을 그어 $\\overline{3 + 2i} = 3 - 2i$로 써요.",
        },
        {
          type: "widget",
          widget: "ComplexTurnPlane",
          params: { mode: "conjugate", a: 3, b: 2 },
          caption: "z와 거울에 비친 수를 더하면, 곱하면 어떤 수가 나오나요? i가 남나요?",
        },
        {
          type: "text",
          md: "곱하면 $(3 + 2i)(3 - 2i) = 9 - 4i^{2} = 9 + 4 = 13$처럼 **i가 사라지고 실수만 남아요.** 그래서 분모에 i가 있으면, **분모의 켤레복소수를 분모와 분자에 똑같이 곱해** 분모를 실수로 만들어요. 중학교에서 분모의 √를 없애던 '분모의 유리화'와 같은 생각이에요.",
        },
        { type: "math", tex: "\\frac{1 + i}{1 - i} = \\frac{(1 + i)(1 + i)}{(1 - i)(1 + i)}" },
        { type: "math", tex: "= \\frac{2i}{2} = i" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\dfrac{5}{2 + i}$를 $a + bi$ 꼴로 나타낸 것은?",
            choices: ["$2 + i$", "$2 - i$", "$\\frac{5}{2} - 5i$", "$10 - 5i$"],
            answer: 1,
            hints: ["분모 $2 + i$의 켤레복소수 $2 - i$를 분모와 분자에 곱해요.", "분모는 $(2 + i)(2 - i) = 4 - i^{2} = 5$가 돼요."],
            explain: "$\\frac{5(2 - i)}{(2 + i)(2 - i)} = \\frac{5(2 - i)}{5} = 2 - i$예요.",
          },
        },
        {
          type: "callout",
          tone: "history",
          md: "16세기 이탈리아의 카르다노는 삼차방정식을 풀다가 계산 중간에 음수의 제곱근을 써야 했어요. '상상의 수(imaginary)'라는 이름은 17세기 데카르트가 붙였고, 기호 $i$는 18세기 오일러가 썼어요. 복소수를 평면 위의 점으로 그리는 생각은 18세기 말부터 19세기 초에 베셀, 아르강, 가우스 같은 수학자들이 내놓았어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-real",
      question: "제곱해서 −1이 되는 수, 그냥 지어낸 거 아니에요?",
      answer: [
        {
          type: "text",
          md: "지어낸 것은 맞아요. 그런데 **음수도 처음에는 지어낸 수**였어요. '0보다 작은 수'는 오랫동안 이상한 수였지만, 빚이나 영하의 기온을 나타내는 데 쓸모가 있어서 수로 받아들여졌어요.\n\ni도 마찬가지예요. '90° 돌리기'라는 분명한 그림이 있고, 덧셈·곱셈 규칙이 서로 어긋나지 않아요. 그래서 수학과 과학에서 아주 많이 써요.",
        },
      ],
      children: [
        {
          id: "why-neg-flip",
          question: "−1을 곱하면 왜 반 바퀴 도는 거예요?",
          answer: [
            {
              type: "text",
              md: "−1을 곱하면 3은 −3으로, −2는 2로 가요. 0을 사이에 두고 **맞은편, 같은 거리**로 옮겨지죠. 화살표로 보면 0을 중심으로 180° 돈 것과 같아요. 그래서 −1을 두 번 곱하면 제자리예요: $(-1) \\times (-1) = 1$",
            },
            { type: "widget", widget: "ComplexTurnPlane", params: { mode: "turn", a: 3, b: 0, buttons: ["-1"] }, caption: "× (−1)을 두 번 누르면 어디로 돌아오나요?" },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "- **방정식**: 바로 다음 레슨에서, 실수에서는 해가 없던 이차방정식 $x^{2} + 1 = 0$, $x^{2} + 2x + 5 = 0$ 같은 것도 모두 해를 갖게 돼요.\n- **전기**: 집 콘센트의 전기(교류)는 방향이 1초에 수십 번 바뀌어요. 이것을 '빙글빙글 도는 화살표'로 보면 계산이 쉬워져서 전기공학에서 복소수를 늘 써요. 전류를 $i$로 쓰기 때문에 허수단위는 $j$로 쓰기도 해요.\n- **소리·영상·통신**: 소리를 여러 떨림으로 나누는 계산, 사진 압축, 휴대폰 신호 처리에도 복소수가 들어가요.",
        },
      ],
      children: [
        {
          id: "why-rotate-any",
          question: "× i는 1 말고 다른 점도 정말 90° 돌려요?",
          answer: [
            {
              type: "text",
              md: "네. $3 + i$에 $i$를 곱하면 $3i + i^{2} = -1 + 3i$예요. 좌표로 보면 **(3, 1)이 (−1, 3)으로** 가요. '오른쪽 3, 위 1'이던 화살표가 '위 3, 왼쪽 1'로 바뀌었으니, 같은 직각삼각형을 90° 세워 놓은 모양이에요. 길이는 그대로, 방향만 90° 돌았어요.\n\n그래서 화살표를 돌리고 싶으면 **i를 한 번 곱하면** 끝이에요. 전기공학에서 복소수를 쓰는 까닭이에요.",
            },
            { type: "widget", widget: "ComplexTurnPlane", params: { mode: "turn", a: 3, b: 1, buttons: ["i"] }, caption: "× i를 눌러 보세요. 주황 막대와 보라 막대의 길이가 서로 자리를 바꾸나요?" },
          ],
          leadsTo: "m1-coordinate-plane",
        },
      ],
    },
    {
      id: "why-two-roots",
      question: "√−1은 i인데, −i도 제곱하면 −1 아니에요?",
      answer: [
        {
          type: "text",
          md: "맞아요. $(-i)^{2} = (-1)^{2} \\times i^{2} = 1 \\times (-1) = -1$이에요. 그래서 **−1의 제곱근은 $i$와 $-i$ 두 개**예요. 그림으로는 $-i$를 곱하는 것이 **반대쪽(시계 방향)으로 90° 돌리기**라서, 두 번 하면 역시 반 바퀴, 곧 −1이에요. 4의 제곱근이 2와 −2 두 개인 것과 같아요. 그중 $\\sqrt{-1}$이라고 쓰면 $i$를 뜻하기로 약속해요.",
        },
      ],
      children: [
        {
          id: "why-sqrt-mult",
          question: "그럼 √−2 × √−3은 왜 √6이 아니에요?",
          answer: [
            {
              type: "text",
              md: "$\\sqrt{-2} = \\sqrt{2}\\,i$, $\\sqrt{-3} = \\sqrt{3}\\,i$로 바꾸면 곱은 $\\sqrt{6}\\,i^{2} = -\\sqrt{6}$이에요. i가 두 번 곱해지면서 **반 바퀴가 한 번 더** 돌아간 거예요. $\\sqrt{a}\\sqrt{b} = \\sqrt{ab}$는 원래 $a, b \\geq 0$일 때 만든 규칙이라, 음수 두 개에 그대로 쓰면 이 뒤집힘을 놓쳐요.",
            },
          ],
          leadsTo: "m3-radical-mul-div",
        },
        {
          id: "why-sqrt-two",
          question: "제곱근이 왜 늘 두 개예요?",
          answer: [
            {
              type: "text",
              md: "어떤 수 $r$를 제곱해서 $a$가 되면, 부호를 바꾼 $-r$도 제곱하면 $(-r)^{2} = r^{2} = a$예요. 그래서 0이 아닌 수의 제곱근은 늘 **부호만 다른 두 개**가 짝으로 있어요.",
            },
          ],
          leadsTo: "m3-square-root",
        },
      ],
    },
    {
      id: "why-conjugate",
      question: "분모에 있는 i는 왜 없애야 해요?",
      answer: [
        {
          type: "text",
          md: "$a + bi$ 꼴로 써야 **실수부분과 허수부분을 바로 읽을 수 있어요.** 그래야 평면 위 어디에 있는 점인지 보이고, 두 수가 같은지도 바로 비교할 수 있어요. $\\frac{5}{2 + i}$만 보고는 그 점이 어디인지 알기 어렵지만, $2 - i$로 바꾸면 '오른쪽 2, 아래 1'이 보여요.",
        },
      ],
      children: [
        {
          id: "why-conj-real",
          question: "켤레복소수를 곱하면 왜 i가 사라져요?",
          answer: [
            {
              type: "text",
              md: "합차 공식 $(x + y)(x - y) = x^{2} - y^{2}$을 쓰면 $(a + bi)(a - bi) = a^{2} - b^{2}i^{2}$이에요. 여기서 $i^{2} = -1$이라 빼기가 더하기로 바뀌어 $a^{2} + b^{2}$, 곧 **실수**만 남아요. 가운데의 $abi$ 두 개는 부호가 반대라 서로 지워져요.",
            },
          ],
          leadsTo: "m3-factorization-formulas",
          children: [
            {
              id: "why-rationalize",
              question: "분모의 유리화랑 정말 같은 거예요?",
              answer: [
                {
                  type: "text",
                  md: "네. $\\frac{1}{\\sqrt{3} + 1}$에서 분모와 분자에 $\\sqrt{3} - 1$을 곱하면 분모가 $3 - 1 = 2$로 √가 사라졌죠. 복소수에서는 √ 대신 i를 없애는 것뿐이에요. 둘 다 **합차 공식으로 골칫거리를 제곱시켜 없애는** 방법이에요.",
                },
              ],
              leadsTo: "m3-radical-mul-div",
            },
          ],
        },
      ],
    },
    {
      id: "why-no-order",
      question: "허수는 왜 크기를 비교할 수 없어요?",
      answer: [
        {
          type: "text",
          md: "만약 $i > 0$이라고 정하면, 양변에 양수 $i$를 곱해 $i^{2} > 0$, 곧 $-1 > 0$이 되어 말이 안 돼요. 반대로 $i < 0$이라고 정하면, 양변에 음수 $i$를 곱할 때 부등호 방향이 바뀌어 또 $i^{2} > 0$, 곧 $-1 > 0$이에요. **어느 쪽으로 정해도 모순**이라 대소를 정하지 않아요.",
        },
      ],
      children: [
        {
          id: "why-ineq-flip",
          question: "음수를 곱하면 왜 부등호 방향이 바뀌어요?",
          answer: [
            {
              type: "text",
              md: "$2 < 3$에 −1을 곱하면 −2와 −3이에요. −1을 곱하면 수직선에서 0을 중심으로 반 바퀴 뒤집히니, 오른쪽에 있던 3이 더 왼쪽인 −3으로 가요. 그래서 $-2 > -3$, 순서가 뒤바뀌어요.",
            },
          ],
          leadsTo: "m2-inequality",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "i-sum",
      title: "네 번 돌기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$i + i^{2} + i^{3} + i^{4}$의 값은?",
        answer: 0,
        hints: ["하나씩 바꿔요: $i$, $-1$, $-i$, $1$", "$i$와 $-i$, $-1$과 $1$이 짝을 이뤄요."],
        explain: "$i + (-1) + (-i) + 1 = 0$이에요. 화살표로 보면 위·왼쪽·아래·오른쪽 화살표를 모두 이어 붙이면 제자리로 돌아와요.",
      },
    },
    {
      id: "read-parts",
      title: "부분 읽기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "복소수 $4 - 3i$의 실수부분과 허수부분을 바르게 말한 것은?",
        choices: ["실수부분 4, 허수부분 3", "실수부분 4, 허수부분 −3", "실수부분 −3, 허수부분 4", "실수부분 4, 허수부분 −3i"],
        answer: 1,
        hints: ["$4 - 3i = 4 + (-3)i$로 써 봐요.", "허수부분은 i 앞에 곱해진 **실수**예요(i는 빼고)."],
        explain: "$4 - 3i = 4 + (-3)i$이니 실수부분은 4, 허수부분은 i 앞의 수 $-3$이에요. 그림으로는 오른쪽으로 4칸(주황), 아래로 3칸(보라)이에요.",
      },
    },
    {
      id: "reach-minus-i",
      title: "두 번 만에 −i로",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "1에서 출발해 버튼을 **딱 두 번만** 눌러 화살표가 $-i$(초록 고리)를 가리키게 해 보세요. 틀리면 [처음으로]를 눌러요.",
        widget: "ComplexTurnPlane",
        params: { mode: "turn", a: 1, b: 0, target: [0, -1] },
        goal: (s) => {
          const c = cx(s);
          return !!c && c.mode === "turn" && c.re === 0 && c.im === -1 && c.iPresses + c.flips === 2;
        },
        hints: ["× i만 쓰면 세 번 눌러야 해요(270°). 두 번으로 줄이려면 다른 버튼을 섞어요.", "반 바퀴(180°)와 90°를 하나씩 쓰면 몇 도 돌까요?"],
        explain: "× i 한 번(90°)과 × (−1) 한 번(180°)이면 270°를 돌아 아래쪽에 닿아요. 순서는 어느 쪽이든 돼요: $1 \\times i \\times (-1) = -i$. 그래서 $i^{3} = i^{2} \\times i = -i$예요.",
      },
    },
    {
      id: "equal-complex",
      title: "같은 점 찾기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "실수 $x$, $y$가 $(x + 2) + (y - 1)i = 5 + 3i$를 만족할 때, $x + y$의 값은?",
        answer: 7,
        hints: ["두 복소수가 같으면 실수부분끼리, 허수부분끼리 같아요.", "$x + 2 = 5$, $y - 1 = 3$"],
        explain: "실수부분끼리 $x + 2 = 5$라서 $x = 3$, 허수부분끼리 $y - 1 = 3$이라서 $y = 4$예요. 그래서 $x + y = 7$이에요.",
      },
    },
    {
      id: "divide-boss",
      title: "분모의 i 없애기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$z = \\dfrac{1 + 3i}{1 - i}$일 때, $z$의 실수부분과 허수부분의 합은?",
        answer: 1,
        hints: ["분모 $1 - i$의 켤레복소수 $1 + i$를 분모와 분자에 곱해요.", "분자: $(1 + 3i)(1 + i) = 1 + i + 3i + 3i^{2}$, 분모: $(1 - i)(1 + i) = 2$"],
        explain: "분자는 $1 + 4i + 3i^{2} = 1 + 4i - 3 = -2 + 4i$, 분모는 $1 - i^{2} = 2$예요. 그래서 $z = -1 + 2i$이고, 실수부분 $-1$과 허수부분 $2$의 합은 $1$이에요.",
      },
    },
    {
      id: "power-boss",
      title: "(1 + i)의 열 제곱",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$(1 + i)^{10}$을 $a + bi$ 꼴로 나타낼 때, 허수부분 $b$의 값은?",
        answer: 32,
        hints: ["먼저 $(1 + i)^{2}$을 계산해 보세요. 아주 간단해져요.", "$(1 + i)^{2} = 2i$이니 $(1 + i)^{10} = (2i)^{5}$이에요."],
        explain: "$(1 + i)^{2} = 1 + 2i + i^{2} = 2i$예요. 그래서 $(1 + i)^{10} = (2i)^{5} = 32\\,i^{5} = 32i$ ($i^{5} = i^{4} \\times i = i$)이고, $b = 32$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised" }],
      lines: [
        { who: "harin", text: "절반만 돌면 수직선 밖 위쪽에 닿아. 거기가 $i$야!" },
        { who: "junho", text: "$-\\sqrt{1}$은 제곱하면 1이라 아니었구나." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "doyun", text: "계산기는 수직선 위의 수만 알아서 Error가 났구나." },
        { who: "pago", text: "맞아요. 90°씩 두 번 돌면 $-1$이니 $i^{2} = -1$이에요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H1ComplexQuarterTurn", t: 15.6 },
    tex: "i^{2} = -1",
    line: "$i$를 곱하면 90° 돌아요. 두 번 돌면 반 바퀴라 $-1$을 곱한 것과 같아요.",
  },
};

export default lesson;
