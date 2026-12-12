/**
 * 행렬과 그 덧셈·뺄셈·실수배 — 고1 공통수학1 행렬의 첫 개념.
 * 그림 비유(레슨 내내 같다): 이름표가 붙은 판매표(가게 × 메뉴)에서 이름표를 떼면 행렬.
 * 계산은 늘 "같은 자리끼리". A는 분홍, B(또는 X)는 파랑, 결과는 청록, 지금 보고 있는 자리는 금색으로 세 표에서 함께 빛난다.
 * 단계: 표 → 행렬(행·열·성분) → 같은 자리끼리 더하고 빼기 → 실수배와 영행렬 → 행렬의 방정식과 서로 같은 행렬.
 * 위젯: MatrixTableAdder(새로 만듦)
 */
import type { Lesson } from "@/content/types";
import type { MatrixTableState } from "@/widgets/MatrixTableAdder";

const mt = (s: unknown): MatrixTableState | null =>
  s && typeof s === "object" && "result" in s && "op" in s && "matchTarget" in s ? (s as MatrixTableState) : null;

const JAN = [
  [3, 5, 2],
  [4, 1, 6],
];
const FEB = [
  [2, 4, 1],
  [3, 3, 2],
];
const NAMES = { rowNames: ["1호점", "2호점"], colNames: ["떡볶이", "김밥", "순대"] };

const lesson: Lesson = {
  conceptId: "h1-matrix",

  hook: {
    title: "두 달 치 판매표를 한 번에 더하기",
    comic: [
      {
        scene: "shop",
        narration: "도윤이 이모네 분식집",
        actors: [
          { who: "chef", name: "이모", mood: "happy", pose: "stand" },
          { who: "doyun", mood: "neutral", pose: "stand" },
        ],
        lines: [
          { who: "chef", text: "1월 표랑 2월 표를 합친\u00a0표 하나만 만들어 줄래?" },
          { who: "doyun", text: "1호점·2호점에서 떡볶이, 김밥, 순대를 판 그릇\u00a0수네요." },
        ],
        prop: { item: "paper", count: 2, label: "1월 표 · 2월 표" },
      },
      {
        scene: "shop",
        actors: [
          { who: "junho", mood: "proud", pose: "point" },
          { who: "harin", mood: "thinking", pose: "think" },
        ],
        lines: [
          { who: "junho", text: "합친 표? 1월 표 옆에 2월 표를 붙이면 끝!" },
          { who: "harin", text: "그럼 1호점 김밥이 두\u00a0칸에 나뉘잖아. 그게 왜 합친 거야?" },
        ],
      },
      {
        scene: "shop",
        actors: [
          { who: "doyun", mood: "thinking", pose: "think" },
          { who: "pago", mood: "thinking", pose: "peek" },
        ],
        lines: [
          { who: "doyun", text: "이모는 김밥이 두\u00a0달 동안 몇\u00a0그릇인지 한\u00a0칸에서 보고 싶대." },
          { who: "pago", text: "합계 표의 1호점\u00a0김밥\u00a0칸에는 몇\u00a0그릇을 적어야 할까요?" },
        ],
      },
    ],
    md: "표의 칸을 하나 눌러 보세요. 1월(분홍)·2월(파랑)·합계(청록) 세 표에서 **같은 자리**가 함께 금색으로 빛나요.",
    widget: {
      widget: "MatrixTableAdder",
      params: { a: JAN, b: FEB, ...NAMES, aName: "1월", bName: "2월", resultName: "두 달 합계", op: "add", opChoice: false, viewToggle: false },
    },
  },

  steps: [
    {
      id: "table-to-matrix",
      title: "이름표를 떼면 행렬",
      blocks: [
        {
          type: "widget",
          widget: "MatrixTableAdder",
          params: { a: JAN, ...NAMES, aName: "1월", op: "none", opChoice: false, indexLabels: true },
          caption: "'행렬로 보기'를 켜 보세요. 가게·메뉴 이름표가 사라지고 수만 괄호 안에 남아요. 칸을 누르면 몇째 가로줄, 몇째 세로줄인지 보여요.",
        },
        {
          type: "text",
          md: `이렇게 수를 직사각형 모양으로 늘어놓고 괄호로 묶은 것을 **행렬**이라고 해요. 행렬 안의 수 하나하나를 **성분**이라고 해요.

가로줄을 **행**, 세로줄을 **열**이라고 해요. 위에서 첫째 가로줄이 제1행, 왼쪽에서 첫째 세로줄이 제1열이에요. 위의 행렬은 행이 2개, 열이 3개라서 **2×3 행렬**이에요.`,
        },
        {
          type: "math",
          tex: "A = \\begin{pmatrix} 3 & 5 & 2 \\\\ 4 & 1 & 6 \\end{pmatrix}",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "이번에는 길잡이 글이 없어요. 행렬 $A$에서 **제2행 제3열**에 있는 수, 곧 $(2, 3)$ 성분을 눌러 보세요.",
            widget: "MatrixTableAdder",
            params: { a: JAN, op: "none", opChoice: false, view: "matrix", viewToggle: false },
            goal: (s) => {
              const m = mt(s);
              return !!m && m.op === "none" && !!m.selected && m.selected.mat === "a" && m.selected.i === 1 && m.selected.j === 2;
            },
            hints: ["제2행은 위에서 둘째 가로줄이에요.", "그 가로줄에서 왼쪽부터 셋째 칸이에요."],
            explain: "제2행(아래 가로줄) 제3열(오른쪽 세로줄)의 수는 6이에요. 2호점의 순대 판매량이었죠. $(i, j)$ 성분은 늘 **행 번호를 먼저**, 열 번호를 나중에 써요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "행이 $m$개, 열이 $n$개인 행렬을 $m \\times n$ 행렬이라고 해요. 제$i$행 제$j$열의 성분을 $(i, j)$ 성분이라 하고 $a_{ij}$로 써요. 행과 열의 수가 같은 $n \\times n$ 행렬은 $n$차 정사각행렬이에요.",
        },
      ],
    },
    {
      id: "add-sub",
      title: "같은 자리끼리 더하고 빼요",
      blocks: [
        {
          type: "widget",
          widget: "MatrixTableAdder",
          params: { a: JAN, b: FEB, ...NAMES, aName: "1월", bName: "2월", op: "add", ops: ["add", "sub"] },
          caption: "더하기와 빼기를 바꿔 보고, 칸을 눌러 계산을 확인해 보세요. '행렬로 보기'를 켜도 계산은 그대로인가요?",
        },
        {
          type: "anim",
          anim: "H1MatrixSamePlace",
          caption: "2월의 수가 1월 표의 어느 칸으로 가는지 보세요. 꼴이 다른 두 행렬을 겹치면 어떻게 되는지도 보세요.",
        },
        {
          type: "text",
          md: `두 달 합계의 1호점 김밥 칸은 1월 김밥(분홍 5) + 2월 김밥(파랑 4) = 9예요. 다른 칸도 모두 **같은 자리끼리** 더해요. 빼기도 마찬가지예요. 2호점 김밥은 $1 - 3 = -2$, 곧 2월에 2그릇 더 팔았다는 뜻이에요.

이름표를 떼고 행렬로 봐도 같은 자리끼리 계산하는 것은 똑같아요.`,
        },
        {
          type: "check",
          key: "add-sub.2",
          question: {
            kind: "numeric",
            prompt: "$A = \\begin{pmatrix} 4 & -1 \\\\ 2 & 3 \\end{pmatrix}$, $B = \\begin{pmatrix} 1 & 5 \\\\ -2 & 0 \\end{pmatrix}$일 때, $A - B$의 $(1, 2)$ 성분을 구해 보세요.",
            answer: -6,
            hints: ["$(1, 2)$ 성분은 제1행 제2열이에요. $A$와 $B$에서 그 자리의 수를 찾아요."],
            explain: "$A$의 $(1, 2)$ 성분은 $-1$, $B$의 $(1, 2)$ 성분은 5예요. 같은 자리끼리 빼면 $-1 - 5 = -6$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "꼴이 같은 두 행렬 $A$, $B$에서 같은 자리의 성분끼리 더한 행렬이 $A + B$, 뺀 행렬이 $A - B$예요. 그림으로는 분홍 칸과 파랑 칸이 겹쳐지는 자리끼리 계산해 청록 칸을 채우는 거예요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "2×3 행렬과 3×2 행렬은 **더할 수 없어요**. 짝이 없는 자리가 생기기 때문이에요. 덧셈과 뺄셈은 행의 수와 열의 수가 각각 같은 행렬끼리만 해요.",
        },
      ],
    },
    {
      id: "scalar",
      title: "실수배: 모든 칸에 같은 수를 곱해요",
      blocks: [
        {
          type: "widget",
          widget: "MatrixTableAdder",
          params: { a: JAN, ...NAMES, aName: "1월", op: "scale", ops: ["scale"], opChoice: false, k: 2, kMin: -2, kMax: 4 },
          caption: "3월에는 모든 메뉴를 1월의 몇 배씩 팔고 싶어요. k를 바꿔 보세요. k = 0이면 어떻게 되나요?",
        },
        {
          type: "text",
          md: "1월의 2배를 팔려면 **모든 칸**에 2를 곱해요. 이것을 $2A$로 써요. $k = 0$으로 하면 모든 성분이 0이 돼요. 모든 성분이 0인 행렬을 **영행렬**이라 하고 $O$로 써요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$A = \\begin{pmatrix} 2 & -1 \\\\ -4 & 5 \\end{pmatrix}$일 때, $3A$의 $(2, 1)$ 성분을 구해 보세요.",
            answer: -12,
            hints: ["실수배는 모든 성분에 같은 수를 곱해요. 제2행 제1열의 수는 무엇인가요?"],
            explain: "$A$의 $(2, 1)$ 성분은 $-4$이니 $3A$의 $(2, 1)$ 성분은 $3 \\times (-4) = -12$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "실수 $k$에 대하여 $kA$는 $A$의 **모든 성분에 $k$를 곱한** 행렬이에요. 영행렬 $O$는 수의 0과 같은 역할을 해요: $A + O = A$, $A - A = O$.",
        },
      ],
    },
    {
      id: "matrix-equation",
      title: "행렬의 방정식도 같은 자리끼리",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "$A + X$가 오른쪽 **목표** 행렬과 같아지도록 $X$의 성분을 정해 보세요. $X$의 칸을 누르고 −/+로 바꿔요. 자리마다 ✓가 뜨는지 보세요.",
            widget: "MatrixTableAdder",
            params: {
              a: [
                [1, 3],
                [2, 0],
              ],
              b: [
                [0, 0],
                [0, 0],
              ],
              target: [
                [4, 3],
                [0, 5],
              ],
              bLetter: "X",
              editable: ["b"],
              op: "add",
              opChoice: false,
              view: "matrix",
              viewToggle: false,
              min: -9,
              max: 9,
            },
            goal: (s) => {
              const m = mt(s);
              return !!m && m.op === "add" && m.matchTarget === true;
            },
            hints: ["자리마다 따로 생각해요. $(1, 1)$ 자리는 $1 + \\square = 4$예요.", "$(2, 1)$ 자리는 $2 + \\square = 0$이에요. 음수도 돼요."],
            explain: "자리마다 $X$의 성분 = (목표의 성분) − ($A$의 성분)이에요. 그래서 $X = \\begin{pmatrix} 3 & 0 \\\\ -2 & 5 \\end{pmatrix}$예요. 행렬의 방정식 $A + X = C$는 수의 방정식처럼 $X = C - A$로 풀어요.",
          },
        },
        {
          type: "text",
          md: `네 칸이 모두 같아졌을 때 두 행렬이 **서로 같다**고 해요. 꼴이 같고, 같은 자리의 성분이 **모두** 같아야 해요. 한 칸이라도 다르면 같은 행렬이 아니에요.

그래서 행렬의 등식 하나는 자리마다 수의 등식 여러 개와 같아요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\begin{pmatrix} a & 3 \\\\ 1 & b \\end{pmatrix} = \\begin{pmatrix} 5 & 3 \\\\ 1 & -2 \\end{pmatrix}$일 때, $a + b$의 값을 구해 보세요.",
            answer: 3,
            hints: ["같은 자리의 성분끼리 같아야 해요. $(1, 1)$ 자리와 $(2, 2)$ 자리를 보세요."],
            explain: "$(1, 1)$ 자리에서 $a = 5$, $(2, 2)$ 자리에서 $b = -2$예요. 그래서 $a + b = 3$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "자리마다 수의 계산을 하니, 수의 덧셈 법칙이 행렬에서도 그대로 성립해요.\n$A + B = B + A$, $(A + B) + C = A + (B + C)$, $k(A + B) = kA + kB$",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-matrix-at-all",
      question: "표로 쓰면 되는데 왜 굳이 행렬로 써요?",
      answer: [
        {
          type: "text",
          md: "이름표를 떼고 괄호로 묶으면 수 여러 개를 **글자 하나**($A$)로 부를 수 있어요. 그러면 '1월 표 + 2월 표'를 $A + B$ 한 번으로 쓰고, 여러 칸의 계산을 한꺼번에 다룰 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-simultaneous",
          question: "연립방정식이랑은 무슨 상관이에요?",
          answer: [
            {
              type: "text",
              md: "연립방정식 $2x + 3y = 7$, $x - y = 1$에서 $x$, $y$ 앞의 수(계수)만 뽑아 늘어놓으면 $\\begin{pmatrix} 2 & 3 \\\\ 1 & -1 \\end{pmatrix}$이에요. 계수를 행렬 하나로 다루면 연립방정식을 정리된 모양으로 풀 수 있어요. 컴퓨터가 큰 연립방정식을 풀 때 이렇게 해요.",
            },
          ],
          leadsTo: "m2-simultaneous-equations",
        },
      ],
    },
    {
      id: "why-same-place",
      question: "왜 같은 자리끼리만 더해요?",
      answer: [
        {
          type: "text",
          md: "같은 자리는 **같은 가게의 같은 메뉴**라는 뜻이에요. 1호점 김밥(1월)과 1호점 김밥(2월)을 더해야 1호점 김밥의 두 달 합계가 돼요. 1호점 김밥과 2호점 순대를 더하면 아무 뜻이 없는 수가 나와요.",
        },
      ],
      children: [
        {
          id: "why-like-terms",
          question: "어디서 본 것 같은데요?",
          answer: [
            {
              type: "text",
              md: "다항식의 덧셈에서 **동류항끼리** 더한 것과 같은 생각이에요. $(3a + 5b) + (2a + 4b) = 5a + 9b$처럼 $a$는 $a$끼리, $b$는 $b$끼리 더했죠. 행렬에서는 '자리'가 문자 역할을 해요.",
            },
          ],
          leadsTo: "m2-polynomial-operations",
        },
      ],
    },
    {
      id: "why-row-first",
      question: "(i, j) 성분에서 왜 행을 먼저 써요? 행과 열이 자꾸 헷갈려요.",
      answer: [
        {
          type: "text",
          md: "모두가 같은 뜻으로 읽기 위한 **약속**이에요. 표를 읽을 때 '몇째 줄의 몇째 칸'처럼 가로줄을 먼저 말하는 것과 같아요. 행(行)은 가로로 늘어선 줄, 열(列)은 세로로 늘어선 줄이에요.",
        },
      ],
      children: [
        {
          id: "why-order-promise",
          question: "순서를 약속한 다른 예도 있어요?",
          answer: [
            {
              type: "text",
              md: "좌표평면의 순서쌍 $(x, y)$도 늘 $x$좌표를 먼저 써요. $(2, 3)$과 $(3, 2)$가 다른 점이듯, $(2, 3)$ 성분과 $(3, 2)$ 성분도 다른 자리예요.",
            },
          ],
          leadsTo: "m1-coordinate-plane",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "흑백 사진은 칸마다 밝기를 수로 적은 커다란 행렬이에요. 사진을 밝게 하려면 모든 칸에 같은 수를 더하고, 대비를 키우려면 실수배를 해요. 스프레드시트, 컴퓨터 그래픽, 인공지능도 행렬로 계산해요.",
        },
      ],
      children: [
        {
          id: "why-photo-matrix",
          question: "사진 한 장이 행렬이면 얼마나 커요?",
          answer: [
            {
              type: "text",
              md: "가로 1920칸, 세로 1080칸인 사진이면 행이 1080개, 열이 1920개인 $1080 \\times 1920$ 행렬이에요. 성분의 개수는 (행의 수) × (열의 수) $= 2073600$개로 200만 개가 넘어요. 그래도 '같은 자리끼리 더하기'는 규칙이 단순해서 컴퓨터가 아주 빨리 해요.",
            },
          ],
          leadsTo: "h1-sum-product-rule",
        },
      ],
    },
    {
      id: "why-negative",
      question: "A − B를 했더니 음수가 나왔어요. 괜찮아요?",
      answer: [
        {
          type: "text",
          md: "괜찮아요. 행렬의 성분은 음수든 분수든 어떤 실수여도 돼요. 판매표의 차에서 $-2$는 2월에 2그릇 **더** 팔았다는 뜻이에요.",
        },
      ],
      children: [
        {
          id: "why-sub-as-add",
          question: "빼기를 더하기로 바꿀 수 있어요?",
          answer: [
            {
              type: "text",
              md: "네. $A - B = A + (-1)B$예요. $B$의 모든 성분의 부호를 바꿔서 더하면 돼요. 수에서 $5 - 3 = 5 + (-3)$인 것과 같아요.",
            },
          ],
          leadsTo: "m1-integer-add-sub",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "read-shape",
      title: "꼴과 성분 읽기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$A = \\begin{pmatrix} 2 & -1 & 0 \\\\ 5 & 3 & 7 \\end{pmatrix}$에 대해 바르게 말한 것을 골라 보세요.",
        choices: ["2×3 행렬이고, $(2, 3)$ 성분은 7", "3×2 행렬이고, $(2, 3)$ 성분은 7", "2×3 행렬이고, $(2, 3)$ 성분은 0", "3×2 행렬이고, $(2, 3)$ 성분은 3"],
        answer: 0,
        hints: ["가로줄(행)이 몇 개, 세로줄(열)이 몇 개인가요?", "$(2, 3)$ 성분은 둘째 가로줄의 셋째 수예요."],
        explain: "행이 2개, 열이 3개라서 2×3 행렬이에요. 제2행은 5, 3, 7이고 그 셋째 수가 7이니 $(2, 3)$ 성분은 7이에요.",
      },
    },
    {
      id: "add-entry",
      title: "더한 행렬의 한 칸",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$A = \\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}$, $B = \\begin{pmatrix} 5 & -1 \\\\ 0 & 2 \\end{pmatrix}$일 때, $A + B$의 $(1, 2)$ 성분을 구해 보세요.",
        answer: 1,
        hints: ["두 행렬에서 제1행 제2열의 수를 찾아 더해요."],
        explain: "$A$의 $(1, 2)$ 성분 2와 $B$의 $(1, 2)$ 성분 $-1$을 더하면 $2 + (-1) = 1$이에요.",
      },
    },
    {
      id: "find-x-sub",
      title: "빼서 목표 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$A - X$가 **목표** 행렬과 같아지도록 $X$의 성분을 정해 보세요.",
        widget: "MatrixTableAdder",
        params: {
          a: [
            [5, 2],
            [1, 4],
          ],
          b: [
            [0, 0],
            [0, 0],
          ],
          target: [
            [3, 3],
            [-1, 4],
          ],
          bLetter: "X",
          editable: ["b"],
          op: "sub",
          opChoice: false,
          view: "matrix",
          viewToggle: false,
          min: -9,
          max: 9,
        },
        goal: (s) => {
          const m = mt(s);
          return !!m && m.op === "sub" && m.matchTarget === true;
        },
        hints: ["자리마다 ($A$의 성분) − □ = (목표의 성분)이에요. $(1, 1)$ 자리는 $5 - \\square = 3$이에요.", "$(1, 2)$ 자리는 $2 - \\square = 3$이에요. 빼서 커지려면 무엇을 빼야 할까요?"],
        explain: "$A - X = C$이면 $X = A - C$예요. 자리마다 빼면 $X = \\begin{pmatrix} 2 & -1 \\\\ 2 & 0 \\end{pmatrix}$이에요. 음수를 빼면 더하는 것과 같아서 $2 - (-1) = 3$이 돼요.",
      },
    },
    {
      id: "equal-matrices",
      title: "서로 같은 두 행렬",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\begin{pmatrix} x + 2 & 5 \\\\ 3 & 2y \\end{pmatrix} = \\begin{pmatrix} 7 & 5 \\\\ 3 & y + 4 \\end{pmatrix}$일 때, $x + y$의 값을 구해 보세요.",
        answer: 9,
        hints: ["같은 자리의 성분이 같다는 등식을 세워요: $x + 2 = 7$, $2y = y + 4$."],
        explain: "$(1, 1)$ 자리에서 $x + 2 = 7$이니 $x = 5$, $(2, 2)$ 자리에서 $2y = y + 4$이니 $y = 4$예요. 그래서 $x + y = 9$예요.",
      },
    },
    {
      id: "sum-and-difference",
      title: "합과 차를 알 때",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "두 행렬 $A$, $B$에 대하여 $A + B = \\begin{pmatrix} 3 & 1 \\\\ 4 & 2 \\end{pmatrix}$, $A - B = \\begin{pmatrix} 1 & 5 \\\\ 0 & -2 \\end{pmatrix}$일 때, $B$의 $(1, 2)$ 성분을 구해 보세요.",
        answer: -2,
        hints: ["두 식을 변끼리 빼면 $A$가 사라져요.", "$(A + B) - (A - B) = 2B$예요. 자리마다 계산해요."],
        explain: "$(A + B) - (A - B) = 2B$이니 $2B = \\begin{pmatrix} 2 & -4 \\\\ 4 & 4 \\end{pmatrix}$, $B = \\begin{pmatrix} 1 & -2 \\\\ 2 & 2 \\end{pmatrix}$예요. $(1, 2)$ 성분은 $-2$예요. 연립방정식을 푸는 방법(가감법)과 같아요.",
      },
    },
    {
      id: "solve-2x",
      title: "행렬 X 구하기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$A = \\begin{pmatrix} 1 & -2 \\\\ 0 & 4 \\end{pmatrix}$, $B = \\begin{pmatrix} 1 & 0 \\\\ -2 & 2 \\end{pmatrix}$일 때, $2X - A = 3B$를 만족시키는 행렬 $X$의 **모든 성분의 합**을 구해 보세요.",
        answer: 3,
        hints: ["수의 방정식처럼 $X$만 남겨요: $2X = A + 3B$.", "$3B$를 먼저 구한 다음 $A$와 같은 자리끼리 더하고, 2로 나눠요."],
        explain: "$3B = \\begin{pmatrix} 3 & 0 \\\\ -6 & 6 \\end{pmatrix}$이니 $2X = A + 3B = \\begin{pmatrix} 4 & -2 \\\\ -6 & 10 \\end{pmatrix}$이에요. 그래서 $X = \\begin{pmatrix} 2 & -1 \\\\ -3 & 5 \\end{pmatrix}$이고, 성분의 합은 $2 - 1 - 3 + 5 = 3$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "shop",
      actors: [
        { who: "junho", mood: "surprised", pose: "stand" },
        { who: "pago", mood: "happy", pose: "peek" },
      ],
      lines: [
        { who: "junho", text: "1호점 김밥은 5 + 4 = 9그릇! 옆에 붙이는 게 아니라 같은\u00a0칸끼리 더하는 거였네." },
        { who: "pago", text: "맞아요. 같은\u00a0가게의 같은\u00a0메뉴, 같은 자리끼리 더해요." },
      ],
      prop: { item: "paper", label: "5 + 4 = 9" },
    },
    {
      scene: "shop",
      actors: [
        { who: "chef", name: "이모", mood: "happy", pose: "cheer" },
        { who: "doyun", mood: "proud", pose: "point" },
      ],
      lines: [
        { who: "chef", text: "합계 표도 1월 표랑 똑같이 생겼네. 한눈에 보여!" },
        { who: "doyun", text: "가게 2개, 메뉴 3개 그대로라서 합계도 2×3 행렬이에요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H1MatrixSamePlace" },
    tex: "\\begin{aligned} &\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix} + \\begin{pmatrix} p & q \\\\ r & s \\end{pmatrix} \\\\ &= \\begin{pmatrix} a + p & b + q \\\\ c + r & d + s \\end{pmatrix} \\end{aligned}",
    line: "꼴이 같은 두 행렬은 같은 자리의 성분끼리 더하고 빼요. $kA$는 모든 성분에 $k$를 곱해요.",
  },
};

export default lesson;
