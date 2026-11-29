/**
 * 행렬의 곱셈 — 공통수학1 행렬.
 * 수량표 × 가격표로 "행과 열을 짝지어 곱해 더한다"는 약속이 왜 나왔는지 본다:
 * 행 하나 × 열 하나 → 표 전체를 한 번에 → 곱할 수 있는 꼴 → 순서를 바꾸면(교환법칙이 성립하지 않는 예).
 * 행과 열이 각각 2를 넘지 않는 범위에서, 연산의 성질은 법칙으로 일반화하지 않고 예로만 확인한다.
 * 위젯: PriceQuantityMatrix(새 위젯)
 */
import type { Lesson } from "@/content/types";
import type { PriceQuantityMatrixState } from "@/widgets/PriceQuantityMatrix";

const pq = (s: unknown): PriceQuantityMatrixState | null =>
  s && typeof s === "object" && "product" in s && "filled" in s && "commute" in s ? (s as PriceQuantityMatrixState) : null;
/** KaTeX 행렬 */
const M = (rows: (number | string)[][]) => `\\begin{pmatrix} ${rows.map((r) => r.join(" & ")).join(" \\\\ ")} \\end{pmatrix}`;

/** 분식 주문: 수량표(사람 × 음식), 가격표(음식 × 매점, 단위 천 원) */
const ORDER = {
  a: [
    [2, 1],
    [1, 3],
  ],
  b: [
    [3, 2],
    [4, 5],
  ],
  aName: "수량표",
  bName: "가격표",
  cName: "낼 돈",
  rowNames: ["민지", "준호"],
  midNames: ["김밥", "라면"],
  colNames: ["가", "나"],
  unit: "천 원",
};

const lesson: Lesson = {
  conceptId: "h1-matrix-multiplication",

  hook: {
    title: "어느 매점에서 사야 쌀까?",
    md: `민지는 김밥 2줄과 라면 1개, 준호는 김밥 1줄과 라면 3개를 사려고 해요. 가 매점에서는 김밥이 3천 원, 라면이 4천 원이고, 나 매점에서는 김밥이 2천 원, 라면이 5천 원이에요.

두 사람이 두 매점에서 각각 얼마를 내야 하는지, 네 가지 값을 구해야 해요. 왼쪽 **수량표**에서 사람(행)을 하나, 오른쪽 **가격표**에서 매점(열)을 하나 골라 보세요.`,
    widget: { widget: "PriceQuantityMatrix", params: ORDER },
  },

  steps: [
    {
      id: "row-times-column",
      title: "행 하나와 열 하나",
      blocks: [
        {
          type: "text",
          md: "민지가 가 매점에서 낼 돈은 (김밥 수량) × (김밥 가격) + (라면 수량) × (라면 가격)이에요. 수량은 **가로로**, 가격은 **세로로** 적혀 있어요. 같은 음식끼리 짝지어 곱하고 모두 더해요.",
        },
        {
          type: "widget",
          widget: "PriceQuantityMatrix",
          params: {
            a: [[2, 1]],
            b: [[3], [4]],
            aName: "수량",
            bName: "가격",
            cName: "낼 돈",
            rowNames: ["민지"],
            midNames: ["김밥", "라면"],
            colNames: ["가"],
            unit: "천 원",
            edit: ["a", "b"],
            min: 0,
          },
          caption: "행과 열을 고른 뒤 점선 칸의 수량이나 가격을 바꿔 보세요. 식의 어느 부분이 달라지나요?",
        },
        {
          type: "math",
          tex: `${M([["a", "b"]])} ${M([["p"], ["q"]])} = ${M([["ap + bq"]])}`,
        },
        {
          type: "callout",
          tone: "idea",
          md: "$1 \\times 2$ 행렬과 $2 \\times 1$ 행렬의 곱은 **첫째끼리, 둘째끼리 곱해서 더한 것**이에요. 행렬의 곱셈은 모두 이 계산을 되풀이하는 거예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: `$${M([[3, -1]])} ${M([[2], [5]])}$를 계산한 행렬의 성분을 구해 보세요.`,
            answer: 1,
            hints: ["첫째끼리 곱한 것과 둘째끼리 곱한 것을 더해요."],
            explain: "$3 \\times 2 + (-1) \\times 5 = 6 - 5 = 1$이에요.",
          },
        },
      ],
    },
    {
      id: "whole-table",
      title: "표 전체를 한 번에",
      blocks: [
        {
          type: "text",
          md: "사람이 둘, 매점이 둘이면 구할 값은 네 개예요. 민지의 행과 나 매점의 열로 구한 값은 결과에서 **민지의 행, 나 매점의 열** 자리에 놓여요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "행과 열을 골라 가며 '낼 돈' 행렬의 **네 칸을 모두** 채워 보세요.",
            widget: "PriceQuantityMatrix",
            params: ORDER,
            goal: (s) => {
              const m = pq(s);
              return !!m && m.allFilled && !m.swapped;
            },
            hints: ["행 하나와 열 하나를 고르면 한 칸이 채워져요.", "행 2개와 열 2개로 만들 수 있는 짝은 모두 4가지예요."],
            explain: `민지는 가 매점에서 $2 \\times 3 + 1 \\times 4 = 10$, 나 매점에서 $2 \\times 2 + 1 \\times 5 = 9$(천 원)를 내요. 준호는 가 매점에서 $1 \\times 3 + 3 \\times 4 = 15$, 나 매점에서 $1 \\times 2 + 3 \\times 5 = 17$(천 원)을 내요. 결과는 $${M([
              [10, 9],
              [15, 17],
            ])}$이에요.`,
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "행렬의 곱셈",
          md: "두 행렬 $A$, $B$의 곱 $AB$는 **$A$의 제$i$행**과 **$B$의 제$j$열**의 성분을 차례로 곱하여 더한 값을 $(i, j)$ 성분으로 하는 행렬이에요.",
        },
        {
          type: "math",
          tex: `\\begin{gathered} ${M([
            ["a", "b"],
            ["c", "d"],
          ])} ${M([
            ["p", "q"],
            ["r", "s"],
          ])} \\\\ = ${M([
            ["ap + br", "aq + bs"],
            ["cp + dr", "cq + ds"],
          ])} \\end{gathered}`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: `$A = ${M([
              [1, 2],
              [3, 4],
            ])}$, $B = ${M([
              [0, 1],
              [2, -1],
            ])}$일 때, 행렬 $AB$의 $(2, 1)$ 성분을 구해 보세요.`,
            answer: 8,
            hints: ["$(2, 1)$ 성분은 $A$의 제2행과 $B$의 제1열로 만들어요.", "$A$의 제2행은 3, 4이고 $B$의 제1열은 0, 2예요."],
            explain: "$3 \\times 0 + 4 \\times 2 = 8$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "덧셈처럼 **같은 자리끼리 곱하는 것이 아니에요**. 수량표와 가격표의 같은 자리를 곱하면 '민지의 김밥 수량 × 가 매점의 김밥 가격' 같은 값만 나오고, 라면값이 빠져 낼 돈이 되지 않아요.",
        },
      ],
    },
    {
      id: "shape",
      title: "곱할 수 있는 꼴",
      blocks: [
        {
          type: "text",
          md: "행과 열을 짝지어 곱하려면 왼쪽 행렬의 한 행에 든 성분의 수와 오른쪽 행렬의 한 열에 든 성분의 수가 같아야 해요. 곧 **왼쪽 행렬의 열의 수와 오른쪽 행렬의 행의 수가 같을 때만** 곱할 수 있어요. 아래에서 곱하는 순서를 바꿔 보세요.",
        },
        {
          type: "widget",
          widget: "PriceQuantityMatrix",
          params: {
            a: [
              [1, 2],
              [3, 4],
            ],
            b: [[2], [1]],
            swap: true,
          },
          caption: "AB는 몇 행 몇 열의 행렬인가요? 순서를 바꾼 BA는 왜 계산할 수 없나요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$m \\times k$ 행렬과 $k \\times n$ 행렬의 곱은 **$m \\times n$ 행렬**이에요. 가운데 두 수가 같아야 곱할 수 있고, 바깥의 두 수가 결과의 꼴이 돼요.\n표로 보면 수량표의 열(음식)과 가격표의 행(음식)이 같아야 짝을 지을 수 있다는 뜻이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$A$는 $2 \\times 1$ 행렬, $B$는 $1 \\times 2$ 행렬이에요. 곱 $AB$는 어떤 행렬일까요?",
            choices: ["$1 \\times 1$ 행렬", "$2 \\times 2$ 행렬", "$1 \\times 2$ 행렬", "곱할 수 없어요"],
            answer: 1,
            hints: ["$A$의 열의 수와 $B$의 행의 수를 견주어요. 둘 다 1이에요.", "결과의 행의 수는 $A$의 행의 수, 열의 수는 $B$의 열의 수예요."],
            explain: "$A$의 열의 수 1과 $B$의 행의 수 1이 같아서 곱할 수 있어요. 결과는 $A$의 행의 수 2, $B$의 열의 수 2를 따라 $2 \\times 2$ 행렬이에요. 순서를 바꾼 $BA$는 $1 \\times 1$ 행렬이에요.",
          },
        },
      ],
    },
    {
      id: "order",
      title: "순서를 바꾸면",
      blocks: [
        {
          type: "text",
          md: "수의 곱셈에서는 $2 \\times 3$과 $3 \\times 2$가 같아요. 행렬에서도 그럴까요? $AB$와 $BA$가 모두 계산되는 $2 \\times 2$ 행렬로 확인해 보세요.",
        },
        {
          type: "widget",
          widget: "PriceQuantityMatrix",
          params: {
            a: [
              [1, 2],
              [3, 4],
            ],
            b: [
              [0, 1],
              [1, 0],
            ],
            reveal: true,
            compare: true,
            swap: true,
            edit: ["b"],
          },
          caption: "AB와 BA는 같은가요? B의 성분을 바꿔 가며 두 결과가 같아지는 때가 있는지도 찾아보세요.",
        },
        {
          type: "math",
          tex: `\\begin{gathered} ${M([
            [1, 2],
            [3, 4],
          ])} ${M([
            [0, 1],
            [1, 0],
          ])} = ${M([
            [2, 1],
            [4, 3],
          ])} \\\\ ${M([
            [0, 1],
            [1, 0],
          ])} ${M([
            [1, 2],
            [3, 4],
          ])} = ${M([
            [3, 4],
            [1, 2],
          ])} \\end{gathered}`,
        },
        {
          type: "callout",
          tone: "idea",
          md: "행렬의 곱셈에서는 $AB$와 $BA$가 **같지 않을 수 있어요**. 곱하는 순서를 함부로 바꾸면 안 돼요. 같은 행렬을 두 번 곱한 $AA$는 $A^2$으로 나타내요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: `$A = ${M([
              [1, 1],
              [0, 1],
            ])}$일 때, 행렬 $A^2$의 $(1, 2)$ 성분을 구해 보세요.`,
            answer: 2,
            hints: ["$A^2 = AA$예요. 각 성분을 제곱하는 것이 아니에요.", "$A$의 제1행 1, 1과 $A$의 제2열 1, 1을 짝지어 곱해 더해요."],
            explain: `$1 \\times 1 + 1 \\times 1 = 2$예요. $A^2 = ${M([
              [1, 2],
              [0, 1],
            ])}$이에요. 성분을 하나씩 제곱한 것과는 달라요.`,
          },
        },
        {
          type: "callout",
          tone: "story",
          md: "컴퓨터 그래픽에서 도형을 돌리거나 늘리는 일은 행렬을 곱하는 것으로 처리해요. '돌린 다음 늘리기'와 '늘린 다음 돌리기'의 결과가 다르듯, 행렬을 곱하는 순서도 결과를 바꿔요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-not-entrywise",
      question: "왜 덧셈처럼 같은 자리끼리 곱하지 않아요?",
      answer: [
        {
          type: "text",
          md: "행렬의 곱셈은 **표 두 개를 이어서 쓰는 계산**을 한 번에 하려고 만든 약속이기 때문이에요. '누가 무엇을 몇 개'와 '무엇이 어디서 얼마'를 이으면 '누가 어디서 얼마'가 나와요. 이때 필요한 계산이 바로 행과 열을 짝지어 곱해 더하는 것이에요.",
        },
      ],
      children: [
        {
          id: "why-sum-of-products",
          question: "왜 곱한 것들을 더하기까지 해요?",
          answer: [
            {
              type: "text",
              md: "가운데 낀 것(음식)이 여러 가지이기 때문이에요. 민지가 낼 돈은 김밥값과 라면값을 **모두 합친 것**이에요. 음식마다 (수량) × (가격)을 구해 더해야 한 사람이 한 매점에서 낼 돈이 돼요.",
            },
          ],
          leadsTo: "h1-matrix",
        },
      ],
    },
    {
      id: "why-shape-match",
      question: "왜 왼쪽 행렬의 열의 수와 오른쪽 행렬의 행의 수가 같아야 해요?",
      answer: [
        {
          type: "text",
          md: "행 하나와 열 하나의 성분을 **하나씩 짝지어** 곱하는데, 수가 다르면 짝 없는 성분이 남기 때문이에요. 수량표에 음식이 2가지인데 가격표에 1가지 가격만 있으면 나머지 음식의 값을 계산할 수 없어요.",
        },
      ],
      children: [
        {
          id: "why-result-shape",
          question: "결과는 왜 m × n 행렬이 돼요?",
          answer: [
            {
              type: "text",
              md: "결과의 칸 하나는 '왼쪽의 행 하나'와 '오른쪽의 열 하나'의 짝으로 만들어져요. 왼쪽의 행이 $m$개, 오른쪽의 열이 $n$개이면 짝은 곱의 법칙으로 $m \\times n$가지예요. 그래서 결과의 칸도 $m$행 $n$열로 놓여요.",
            },
          ],
          leadsTo: "h1-sum-product-rule",
        },
      ],
    },
    {
      id: "why-not-commute",
      question: "왜 AB와 BA가 달라요? 수는 순서를 바꿔도 같잖아요.",
      answer: [
        {
          type: "text",
          md: "$AB$에서는 $A$의 **행**과 $B$의 **열**을 쓰고, $BA$에서는 $B$의 행과 $A$의 열을 써요. 짝짓는 성분부터 다르니 결과가 같을 까닭이 없어요. 꼴에 따라서는 한쪽만 계산되고 다른 쪽은 계산조차 안 되기도 해요.",
        },
      ],
      children: [
        {
          id: "why-sometimes-commute",
          question: "그래도 같을 때가 있어요?",
          answer: [
            {
              type: "text",
              md: `있어요. 예를 들어 $E = ${M([
                [1, 0],
                [0, 1],
              ])}$은 어떤 $2 \\times 2$ 행렬 $A$와 곱해도 $AE = EA = A$예요. 직접 계산해 확인해 보세요. '늘 다르다'가 아니라 '**같다고 믿고 순서를 바꾸면 안 된다**'가 정확한 말이에요.`,
            },
          ],
        },
      ],
    },
    {
      id: "why-useful",
      question: "이렇게 복잡한 곱셈을 어디에 써요?",
      answer: [
        {
          type: "text",
          md: `연립방정식을 한 줄로 쓸 수 있어요. $2x + y = 5$, $x + 3y = 5$는 $${M([
            [2, 1],
            [1, 3],
          ])} ${M([["x"], ["y"]])} = ${M([[5], [5]])}$와 같아요. 왼쪽을 곱셈의 약속대로 계산하면 원래 두 식이 그대로 나와요.`,
        },
      ],
      children: [
        {
          id: "why-many-at-once",
          question: "한 줄로 쓰면 뭐가 좋아요?",
          answer: [
            {
              type: "text",
              md: "식이 2개든 1000개든 **같은 모양**으로 쓰고 같은 방법으로 다룰 수 있어요. 컴퓨터가 많은 계산을 한꺼번에 처리할 때도 이 모양을 써요. 그래서 행렬의 곱셈은 컴퓨터 그래픽이나 인공지능 계산의 바탕이 돼요.",
            },
          ],
          leadsTo: "m2-simultaneous-equations",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "row-column",
      title: "행 하나, 열 하나",
      level: 1,
      question: {
        kind: "numeric",
        prompt: `$${M([[2, 3]])} ${M([[4], [-1]])}$를 계산한 행렬의 성분을 구해 보세요.`,
        answer: 5,
        hints: ["$2 \\times 4$와 $3 \\times (-1)$을 더해요."],
        explain: "$2 \\times 4 + 3 \\times (-1) = 8 - 3 = 5$예요.",
      },
    },
    {
      id: "shape-check",
      title: "곱할 수 있을까",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$A$는 $2 \\times 2$ 행렬, $B$는 $2 \\times 1$ 행렬, $C$는 $1 \\times 2$ 행렬이에요. 다음 중 **계산할 수 없는** 것은 어느 것일까요?",
        choices: ["$AB$", "$CA$", "$BA$", "$BC$"],
        answer: 2,
        hints: ["왼쪽 행렬의 열의 수와 오른쪽 행렬의 행의 수가 같아야 해요."],
        explain: "$BA$는 $B$의 열의 수가 1, $A$의 행의 수가 2로 달라서 계산할 수 없어요. $AB$는 $2 \\times 1$, $CA$는 $1 \\times 2$, $BC$는 $2 \\times 2$ 행렬이에요.",
      },
    },
    {
      id: "product-entry",
      title: "곱의 한 성분",
      level: 2,
      question: {
        kind: "numeric",
        prompt: `$A = ${M([
          [2, -1],
          [1, 3],
        ])}$, $B = ${M([
          [1, 0],
          [4, -2],
        ])}$일 때, 행렬 $AB$의 $(2, 1)$ 성분을 구해 보세요.`,
        answer: 13,
        hints: ["$A$의 제2행과 $B$의 제1열을 써요."],
        explain: "$A$의 제2행은 1, 3이고 $B$의 제1열은 1, 4예요. $1 \\times 1 + 3 \\times 4 = 13$이에요.",
      },
    },
    {
      id: "junho-order",
      title: "준호의 주문 맞히기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "준호가 주문을 바꿨더니 낼 돈이 **가 매점에서는 1만 8천 원, 나 매점에서는 1만 9천 원**이 되었어요(표에서는 18과 19). 수량표에서 준호의 김밥과 라면 수량을 고쳐서 이 결과를 만들어 보세요. (민지의 주문은 그대로 둬요.)",
        widget: "PriceQuantityMatrix",
        params: { ...ORDER, reveal: true, edit: ["a"], min: 0 },
        goal: (s) => {
          const m = pq(s);
          return !!m && !!m.product && !m.swapped && m.a[0][0] === 2 && m.a[0][1] === 1 && m.product[1][0] === 18 && m.product[1][1] === 19;
        },
        hints: ["준호의 수량은 수량표의 둘째 행이에요. 점선 칸을 누르고 값을 바꿔요.", "김밥 $x$줄, 라면 $y$개이면 $3x + 4y = 18$, $2x + 5y = 19$예요."],
        explain: "김밥 $x$줄, 라면 $y$개라 하면 $3x + 4y = 18$, $2x + 5y = 19$예요. 이 연립방정식을 풀면 $x = 2$, $y = 3$이에요. 확인하면 $3 \\times 2 + 4 \\times 3 = 18$, $2 \\times 2 + 5 \\times 3 = 19$예요.",
      },
    },
    {
      id: "make-commute",
      title: "순서를 바꿔도 같게",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: `$A = ${M([
          [1, 2],
          [0, 1],
        ])}$이에요. 지금은 $AB$와 $BA$가 달라요. $B$의 성분을 고쳐서 **$AB = BA$**가 되게 해 보세요. 단, $B$의 성분이 모두 0이면 안 돼요.`,
        widget: "PriceQuantityMatrix",
        params: {
          a: [
            [1, 2],
            [0, 1],
          ],
          b: [
            [0, 1],
            [1, 0],
          ],
          reveal: true,
          compare: true,
          edit: ["b"],
          min: -3,
          max: 3,
        },
        goal: (s) => {
          const m = pq(s);
          return !!m && m.commute && m.b.flat().some((v) => v !== 0);
        },
        hints: ["두 결과의 $(2, 1)$ 성분부터 견주어 보세요. $B$의 어느 성분이 0이어야 할까요?", "$B$의 $(2, 1)$ 성분을 0으로 한 다음, $(1, 1)$ 성분과 $(2, 2)$ 성분을 같게 해 보세요."],
        explain: `$B = ${M([
          ["p", "q"],
          ["r", "s"],
        ])}$라 하면 $AB$의 $(1, 1)$ 성분은 $p + 2r$, $BA$의 $(1, 1)$ 성분은 $p$라서 $r = 0$이어야 해요. 또 $(1, 2)$ 성분 $q + 2s$와 $2p + q$가 같으려면 $s = p$여야 해요. 예를 들어 $B = ${M([
          [1, 0],
          [0, 1],
        ])}$이나 $B = A$이면 돼요.`,
      },
    },
    {
      id: "cube",
      title: "세 번 곱하기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: `$A = ${M([
          [1, 1],
          [0, 1],
        ])}$일 때, $A^2$에 $A$를 한 번 더 곱한 행렬 $A^2A$의 $(1, 2)$ 성분을 구해 보세요.`,
        answer: 3,
        hints: [
          `먼저 $A^2 = AA$를 구해요. $A^2 = ${M([
            [1, 2],
            [0, 1],
          ])}$이에요.`,
          "$A^2$의 제1행과 $A$의 제2열을 짝지어 곱해 더해요.",
        ],
        explain: `$A^2 = ${M([
          [1, 2],
          [0, 1],
        ])}$이고, 여기에 $A$를 곱하면 $(1, 2)$ 성분은 $1 \\times 1 + 2 \\times 1 = 3$이에요. 곱할 때마다 이 성분이 1씩 커져요.`,
      },
    },
  ],
};

export default lesson;
