/**
 * 행렬과 그 덧셈·뺄셈·실수배 — 공통수학1 행렬.
 * 표에서 수만 떼어 낸 것이 행렬: 행·열·성분 → 서로 같은 행렬 → 덧셈과 뺄셈 → 실수배.
 * 행과 열이 각각 2를 넘지 않는 범위에서, 연산의 성질은 법칙으로 일반화하지 않고 예로만 다룬다.
 * 위젯: MatrixEntryBoard(새 위젯)
 */
import type { Lesson } from "@/content/types";
import type { MatrixEntryBoardState } from "@/widgets/MatrixEntryBoard";

const board = (s: unknown): MatrixEntryBoardState | null =>
  s && typeof s === "object" && "result" in s && "a" in s && "op" in s ? (s as MatrixEntryBoardState) : null;
const eq = (x: number[][], y: number[][]) => JSON.stringify(x) === JSON.stringify(y);
/** KaTeX 행렬 */
const M = (rows: (number | string)[][]) => `\\begin{pmatrix} ${rows.map((r) => r.join(" & ")).join(" \\\\ ")} \\end{pmatrix}`;

const lesson: Lesson = {
  conceptId: "h1-matrix",

  hook: {
    title: "표에서 수만 떼어 내면",
    md: `1반과 2반이 나눔 장터에 낼 물건을 모았어요. 1학기에는 1반이 헌 옷 5벌과 책 3권, 2반이 헌 옷 4벌과 책 6권을 모았어요. 2학기 기록도 같은 모양의 표로 적었어요.

표의 제목과 이름을 떼고 **수만 괄호로 묶은 것**이 아래 그림이에요. 한 해 동안 모은 것을 알려면 두 표를 어떻게 합쳐야 할까요? 칸을 눌러 확인해 보세요.`,
    widget: {
      widget: "MatrixEntryBoard",
      params: {
        a: [
          [5, 3],
          [4, 6],
        ],
        b: [
          [2, 4],
          [5, 1],
        ],
        op: "add",
        aName: "1학기",
        bName: "2학기",
        cName: "한 해",
        rowNames: ["1반", "2반"],
        colNames: ["헌 옷", "책"],
      },
    },
  },

  steps: [
    {
      id: "meaning",
      title: "행렬, 행, 열, 성분",
      blocks: [
        {
          type: "text",
          md: "여러 개의 수나 문자를 직사각형 모양으로 배열하여 괄호로 묶은 것을 **행렬**이라고 해요. 가로줄을 **행**, 세로줄을 **열**이라 하고, 위에서부터 제1행, 제2행, 왼쪽에서부터 제1열, 제2열이라고 불러요. 행렬을 이루는 수나 문자 하나하나는 **성분**이에요.",
        },
        {
          type: "widget",
          widget: "MatrixEntryBoard",
          params: {
            a: [
              [3, -1],
              [0, 5],
            ],
            op: "none",
          },
          caption: "칸을 누르면 그 칸이 몇 행 몇 열인지 보여요. −1은 몇 행 몇 열의 성분인가요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: "행이 $m$개, 열이 $n$개인 행렬을 **$m \\times n$ 행렬**이라고 해요. 행과 열의 수가 같은 행렬은 **정사각행렬**이에요.\n제$i$행과 제$j$열이 만나는 자리의 성분을 **$(i, j)$ 성분**이라 하고 $a_{ij}$로 나타내요. 행을 먼저, 열을 나중에 써요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "$2 \\times 2$ 행렬 $A$의 $(i, j)$ 성분이 $a_{ij} = 2i - j$예요. 점선 칸을 눌러 값을 바꿔서 행렬 $A$를 완성해 보세요.",
            widget: "MatrixEntryBoard",
            params: {
              a: [
                [0, 0],
                [0, 0],
              ],
              op: "none",
              edit: ["a"],
            },
            goal: (s) => {
              const b = board(s);
              return (
                !!b &&
                eq(b.a, [
                  [1, 0],
                  [3, 2],
                ])
              );
            },
            hints: ["$(1, 1)$ 성분은 $i = 1$, $j = 1$을 넣은 $2 \\times 1 - 1$이에요.", "$(2, 1)$ 성분은 $i = 2$, $j = 1$이에요. 행의 번호가 $i$예요."],
            explain: `$a_{11} = 2 - 1 = 1$, $a_{12} = 2 - 2 = 0$, $a_{21} = 4 - 1 = 3$, $a_{22} = 4 - 2 = 2$예요. 그래서 $A = ${M([
              [1, 0],
              [3, 2],
            ])}$이에요.`,
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$(1, 2)$ 성분과 $(2, 1)$ 성분을 바꿔 읽는 실수가 많아요. 앞의 수가 **행**(가로줄의 번호), 뒤의 수가 **열**(세로줄의 번호)이에요.",
        },
      ],
    },
    {
      id: "equal",
      title: "서로 같은 행렬",
      blocks: [
        {
          type: "text",
          md: "두 행렬의 행의 수와 열의 수가 각각 같을 때 두 행렬은 **같은 꼴**이라고 해요. 같은 꼴인 두 행렬 $A$, $B$의 **대응하는 성분이 모두 같을 때** $A$와 $B$는 서로 같다고 하고 $A = B$로 나타내요.",
        },
        {
          type: "math",
          tex: `${M([
            ["a", "b"],
            ["c", "d"],
          ])} = ${M([
            ["p", "q"],
            ["r", "s"],
          ])} \\iff \\begin{gathered} a = p,\\ b = q \\\\ c = r,\\ d = s \\end{gathered}`,
        },
        {
          type: "callout",
          tone: "idea",
          md: "행렬의 등식 하나는 **성분의 수만큼의 등식**을 한꺼번에 적은 것이에요. $2 \\times 2$ 행렬이면 등식 4개예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: `$${M([
              ["x + y", 3],
              [1, "x - y"],
            ])} = ${M([
              [5, 3],
              [1, 1],
            ])}$일 때, $x$의 값을 구해 보세요.`,
            answer: 3,
            hints: ["같은 자리의 성분끼리 같다고 놓아요.", "$x + y = 5$, $x - y = 1$이에요. 두 식을 더해 보세요."],
            explain: "대응하는 성분이 같으니 $x + y = 5$, $x - y = 1$이에요. 두 식을 더하면 $2x = 6$이라 $x = 3$이고, $y = 2$예요.",
          },
        },
      ],
    },
    {
      id: "add-sub",
      title: "덧셈과 뺄셈: 같은 자리끼리",
      blocks: [
        {
          type: "text",
          md: "같은 꼴인 두 행렬 $A$, $B$의 대응하는 성분을 더한 것을 성분으로 하는 행렬이 $A + B$, 뺀 것을 성분으로 하는 행렬이 $A - B$예요. 점선 칸의 값을 바꾸면 결과의 **어느 칸**이 따라 바뀌는지 보세요.",
        },
        {
          type: "widget",
          widget: "MatrixEntryBoard",
          params: {
            a: [
              [2, 1],
              [0, 3],
            ],
            b: [
              [1, 4],
              [2, -1],
            ],
            op: "add",
            ops: ["add", "sub"],
            edit: ["a", "b"],
          },
          caption: "성분 하나를 고치면 결과는 몇 칸이 바뀌나요? B를 A와 똑같이 만들면 A − B는 어떤 행렬이 되나요?",
        },
        {
          type: "math",
          tex: `${M([
            [2, 1],
            [0, 3],
          ])} + ${M([
            [1, 4],
            [2, -1],
          ])} = ${M([
            [3, 5],
            [2, 2],
          ])}`,
        },
        {
          type: "callout",
          tone: "idea",
          md: "행렬의 덧셈과 뺄셈은 **같은 꼴일 때만**, **같은 자리의 성분끼리** 해요. 모든 성분이 0인 행렬을 **영행렬**이라 하고 $O$로 나타내요. $A - A$는 영행렬이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: `$A = ${M([
              [4, -2],
              [1, 0],
            ])}$, $B = ${M([
              [1, 3],
              [-2, 5],
            ])}$일 때, $A - B$는 어느 것일까요?`,
            choices: [
              `$${M([
                [3, -5],
                [3, -5],
              ])}$`,
              `$${M([
                [3, 1],
                [-1, 5],
              ])}$`,
              `$${M([
                [5, 1],
                [-1, 5],
              ])}$`,
              `$${M([
                [3, -5],
                [-1, -5],
              ])}$`,
            ],
            answer: 0,
            hints: ["$(2, 1)$ 성분은 $1 - (-2)$예요. 음수를 빼는 것에 주의해요."],
            explain: "$4 - 1 = 3$, $-2 - 3 = -5$, $1 - (-2) = 3$, $0 - 5 = -5$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$1 \\times 2$ 행렬과 $2 \\times 1$ 행렬은 성분이 둘씩이어도 꼴이 달라요. 꼴이 다른 행렬끼리는 더하거나 뺄 수 없어요.",
        },
      ],
    },
    {
      id: "scalar",
      title: "실수배: 모든 성분에 똑같이",
      blocks: [
        {
          type: "text",
          md: "$A + A$는 $A$의 모든 성분을 2배 한 행렬이에요. 이것을 $2A$로 써요. 실수 $k$에 대하여 행렬 $A$의 **각 성분을 $k$배** 한 것을 성분으로 하는 행렬을 $A$의 **실수배**라 하고 $kA$로 나타내요.",
        },
        {
          type: "widget",
          widget: "MatrixEntryBoard",
          params: {
            a: [
              [2, -1],
              [0, 3],
            ],
            op: "scale",
            k: 2,
            edit: ["k"],
          },
          caption: "k를 −1로 하면 성분들이 어떻게 되나요? k를 0으로 하면요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: "실수배와 덧셈·뺄셈이 섞인 식은 **자리마다 따로** 계산하면 돼요. $2A - B$의 $(1, 2)$ 성분은 $A$와 $B$의 $(1, 2)$ 성분만 보고 $2a_{12} - b_{12}$로 구해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: `$A = ${M([
              [1, 3],
              [-2, 0],
            ])}$, $B = ${M([
              [2, -1],
              [4, 5],
            ])}$일 때, 행렬 $2A - 3B$의 $(1, 2)$ 성분을 구해 보세요.`,
            answer: 9,
            hints: ["두 행렬의 $(1, 2)$ 성분만 있으면 돼요. $A$에서는 3, $B$에서는 −1이에요."],
            explain: "$2 \\times 3 - 3 \\times (-1) = 6 + 3 = 9$예요.",
          },
        },
        {
          type: "callout",
          tone: "story",
          md: "사진 한 장은 화소마다의 밝기를 적은 커다란 표예요. 사진을 밝게 하는 것은 모든 수에 같은 수를 곱하는 실수배이고, 두 사진을 겹치는 것은 같은 자리끼리 더하는 덧셈이에요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-matrix",
      question: "표로 쓰면 되는데 왜 굳이 행렬로 써요?",
      answer: [
        {
          type: "text",
          md: "표의 수들을 **한 덩어리로 묶어 이름을 붙이면** 그 덩어리끼리 계산할 수 있기 때문이에요. '1학기 표와 2학기 표를 칸마다 더한다'를 $A + B$ 한 줄로 쓸 수 있어요. 수가 수천 개여도 식은 똑같이 짧아요.",
        },
      ],
      children: [
        {
          id: "why-matrix-equations",
          question: "연립방정식과도 관계가 있다던데요?",
          answer: [
            {
              type: "text",
              md: `연립방정식 $2x + y = 5$, $x + 3y = 5$에서 문자를 빼고 계수만 모으면 $${M([
                [2, 1],
                [1, 3],
              ])}$이라는 행렬이 돼요. 연립방정식을 푸는 일은 사실 이 수들만 가지고 하는 계산이에요. 행렬은 그렇게 계수를 한 덩어리로 다루려는 생각에서 나왔어요.`,
            },
          ],
          leadsTo: "m2-simultaneous-equations",
        },
      ],
    },
    {
      id: "why-same-shape",
      question: "왜 꼴이 다르면 더할 수 없어요?",
      answer: [
        {
          type: "text",
          md: "덧셈은 **같은 자리끼리** 더하는 것인데, 꼴이 다르면 짝이 없는 자리가 생기기 때문이에요. 표로 생각하면 '1반, 2반'의 표와 '헌 옷, 책'만 적힌 한 줄짜리 표를 칸마다 더하라는 것과 같아요. 무엇과 무엇을 더할지 정할 수 없어요.",
        },
      ],
      children: [
        {
          id: "why-not-pad",
          question: "모자란 자리를 0으로 채워서 더하면 안 돼요?",
          answer: [
            {
              type: "text",
              md: "0을 채우면 그것은 이미 **다른 행렬**이에요. $1 \\times 2$ 행렬과 $2 \\times 2$ 행렬은 서로 같은 행렬이 아니에요. 어느 쪽에 0을 채울지도 정해져 있지 않아요. 그래서 꼴이 다르면 덧셈을 정의하지 않아요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-row-first",
      question: "왜 행을 먼저, 열을 나중에 읽어요?",
      answer: [
        {
          type: "text",
          md: "수학적인 까닭이 있는 것이 아니라 **약속**이에요. 모두가 같은 순서로 읽어야 $(1, 2)$ 성분이 어느 칸인지 헷갈리지 않아요. 글을 가로로 한 줄씩 읽어 내려가듯, 먼저 몇째 줄(행)인지 정하고 그 줄에서 몇째 칸(열)인지 정한다고 생각하면 돼요.",
        },
      ],
      children: [
        {
          id: "why-coordinate-order",
          question: "좌표 (x, y)는 가로를 먼저 쓰는데 순서가 반대네요?",
          answer: [
            {
              type: "text",
              md: "맞아요. 좌표는 '가로로 얼마, 세로로 얼마'의 순서이고, 행렬의 자리는 '위에서 몇째 줄, 왼쪽에서 몇째 칸'의 순서예요. 서로 다른 약속이니 따로 기억해야 해요. 행렬에서는 **행 번호가 아래로 갈수록 커진다**는 것도 좌표와 달라요.",
            },
          ],
          leadsTo: "m1-coordinate-plane",
        },
      ],
    },
    {
      id: "why-scale-all",
      question: "실수배는 왜 모든 성분에 다 곱해요?",
      answer: [
        {
          type: "text",
          md: "$2A$가 $A + A$와 같아야 자연스럽기 때문이에요. $A + A$는 같은 자리끼리 더하니 모든 성분이 2배가 돼요. 표로 보아도 '모든 반이 물건을 2배씩 모았다'면 모든 칸이 2배가 돼요.",
        },
      ],
      children: [
        {
          id: "why-like-distribution",
          question: "2(x + y) = 2x + 2y와 비슷하네요?",
          answer: [
            {
              type: "text",
              md: "네, 같은 생각이에요. 괄호 앞의 수가 괄호 안의 모든 항에 곱해지듯, 행렬 앞의 실수는 괄호 안의 모든 성분에 곱해져요. 그래서 행렬의 덧셈·뺄셈·실수배는 일차식을 계산하던 것과 비슷한 느낌으로 할 수 있어요.",
            },
          ],
          leadsTo: "m1-linear-expression",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "sum-entry",
      title: "같은 자리끼리",
      level: 1,
      question: {
        kind: "numeric",
        prompt: `$A = ${M([
          [1, -2],
          [3, 4],
        ])}$, $B = ${M([
          [5, 0],
          [-1, 2],
        ])}$일 때, 행렬 $A + B$의 $(2, 1)$ 성분을 구해 보세요.`,
        answer: 2,
        hints: ["$(2, 1)$ 성분은 제2행, 제1열의 성분이에요."],
        explain: "$A$의 $(2, 1)$ 성분은 3, $B$의 $(2, 1)$ 성분은 $-1$이니 $3 + (-1) = 2$예요.",
      },
    },
    {
      id: "triple",
      title: "세 배",
      level: 1,
      question: {
        kind: "choice",
        prompt: `$A = ${M([
          [2, -1],
          [0, 4],
        ])}$일 때, $3A$는 어느 것일까요?`,
        choices: [
          `$${M([
            [6, -1],
            [0, 4],
          ])}$`,
          `$${M([
            [6, -3],
            [0, 12],
          ])}$`,
          `$${M([
            [5, 2],
            [3, 7],
          ])}$`,
          `$${M([
            [6, -3],
            [3, 12],
          ])}$`,
        ],
        answer: 1,
        hints: ["모든 성분에 3을 곱해요. 0에 3을 곱하면 무엇인가요?"],
        explain: "각 성분을 3배 하면 $6$, $-3$, $0$, $12$예요. 한 성분에만 곱하거나 3을 더하는 것이 아니에요.",
      },
    },
    {
      id: "find-x",
      title: "빈 행렬 채우기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: `$A + X = ${M([
          [1, 4],
          [6, 2],
        ])}$가 되도록 행렬 $X$의 성분을 맞춰 보세요.`,
        widget: "MatrixEntryBoard",
        params: {
          a: [
            [3, -1],
            [2, 5],
          ],
          b: [
            [0, 0],
            [0, 0],
          ],
          op: "add",
          bName: "X",
          edit: ["b"],
        },
        goal: (s) => {
          const b = board(s);
          return (
            !!b &&
            b.op === "add" &&
            eq(b.result, [
              [1, 4],
              [6, 2],
            ])
          );
        },
        hints: ["자리마다 따로 생각해요. $(1, 1)$ 자리에서는 $3 + \\square = 1$이에요.", "$X$는 오른쪽 행렬에서 $A$를 뺀 것이에요."],
        explain: `자리마다 $3 + x = 1$, $-1 + x = 4$, $2 + x = 6$, $5 + x = 2$를 풀면 돼요. $X = ${M([
          [-2, 5],
          [4, -3],
        ])}$이에요. 오른쪽 행렬에서 $A$를 뺀 것과 같아요.`,
      },
    },
    {
      id: "entry-sum",
      title: "성분의 합",
      level: 2,
      question: {
        kind: "numeric",
        prompt: `$A = ${M([
          [1, 2],
          [3, 0],
        ])}$, $B = ${M([
          [-1, 4],
          [2, 1],
        ])}$일 때, 행렬 $2A - B$의 모든 성분의 합을 구해 보세요.`,
        answer: 6,
        hints: ["먼저 $2A$를 구하고, 같은 자리끼리 $B$를 빼요.", "$(1, 1)$ 성분은 $2 - (-1) = 3$이에요."],
        explain: `$2A = ${M([
          [2, 4],
          [6, 0],
        ])}$이니 $2A - B = ${M([
          [3, 0],
          [4, -1],
        ])}$이에요. 성분의 합은 $3 + 0 + 4 + (-1) = 6$이에요.`,
      },
    },
    {
      id: "rule-matrix",
      title: "규칙으로 만든 행렬",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$2 \\times 2$ 행렬 $A$의 $(i, j)$ 성분이 $a_{ij} = i^2 - 2j$예요. 행렬 $A$를 완성해 보세요.",
        widget: "MatrixEntryBoard",
        params: {
          a: [
            [0, 0],
            [0, 0],
          ],
          op: "none",
          edit: ["a"],
        },
        goal: (s) => {
          const b = board(s);
          return (
            !!b &&
            eq(b.a, [
              [-1, -3],
              [2, 0],
            ])
          );
        },
        hints: ["$i$는 행의 번호, $j$는 열의 번호예요.", "$a_{21}$은 $i = 2$, $j = 1$이니 $2^2 - 2 \\times 1$이에요."],
        explain: "$a_{11} = 1 - 2 = -1$, $a_{12} = 1 - 4 = -3$, $a_{21} = 4 - 2 = 2$, $a_{22} = 4 - 4 = 0$이에요.",
      },
    },
    {
      id: "solve-x",
      title: "행렬이 들어 있는 등식",
      level: 3,
      question: {
        kind: "numeric",
        prompt: `$A = ${M([
          [4, -2],
          [1, 3],
        ])}$, $B = ${M([
          [2, 0],
          [1, -1],
        ])}$에 대하여 $2X + A = 3B$를 만족시키는 행렬 $X$의 $(2, 2)$ 성분을 구해 보세요.`,
        answer: -3,
        hints: ["$(2, 2)$ 자리만 보면 돼요. $X$의 $(2, 2)$ 성분을 $x$라 하고 등식을 세워요.", "$2x + 3 = 3 \\times (-1)$이에요."],
        explain: `$(2, 2)$ 자리에서 $2x + 3 = -3$이니 $x = -3$이에요. 모든 자리에서 같은 방법으로 풀면 $X = ${M([
          [1, 1],
          [1, -3],
        ])}$이에요.`,
      },
    },
  ],
};

export default lesson;
