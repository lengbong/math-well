/**
 * 행렬의 곱셈 — 고1 공통수학1 행렬.
 * 그림 비유(레슨 내내 같다): 주문표(사람 × 메뉴, 분홍 A) × 가격표(메뉴 × 가격, 파랑 B) = 낼 돈(청록 AB).
 * 결과 칸을 누르면 주문표의 한 행과 가격표의 한 열이 금색으로 빛나고, 짝이 되는 칸에 ①②… 번호가 붙는다.
 * 계산 줄에서도 같은 번호, 같은 색(분홍 × 파랑)으로 보인다.
 * 단계: 한 행 × 한 열 → 행렬 × 행렬(직접 채우기) → 곱할 수 있는 꼴 → 순서를 바꾸면 달라요 → 곱해도 그대로인 E와 거듭제곱.
 * 위젯: MatrixOrderReceipt(새로 만듦)
 */
import type { Lesson } from "@/content/types";
import type { MatrixReceiptState } from "@/widgets/MatrixOrderReceipt";

const rc = (s: unknown): MatrixReceiptState | null =>
  s && typeof s === "object" && "ab" in s && "ba" in s && "fillCorrect" in s && "commute" in s ? (s as MatrixReceiptState) : null;

const ORDER = [
  [2, 1],
  [1, 3],
];
const PRICE = [[3000], [2000]];
const NAMES = { aRowNames: ["지민", "서준"], aColNames: ["떡볶이", "김밥"], unit: "원" };

const lesson: Lesson = {
  conceptId: "h1-matrix-multiplication",

  hook: {
    title: "두 사람이 낼 돈을 한 번에",
    comic: [
      {
        scene: "shop",
        narration: "이모네 분식집, 따로 내는 두 손님",
        actors: [
          { who: "chef", name: "이모", mood: "happy", pose: "stand" },
          { who: "doyun", mood: "neutral", pose: "stand" },
        ],
        lines: [
          { who: "chef", text: "지민이는 떡볶이\u00a02인분에 김밥\u00a01줄, 서준이는 떡볶이\u00a01인분에 김밥\u00a03줄이야." },
          { who: "doyun", text: "떡볶이는 3000원, 김밥은 2000원. 표로 정리해 볼게요." },
        ],
        prop: { item: "paper", count: 2, label: "주문표 · 가격표" },
      },
      {
        scene: "shop",
        actors: [
          { who: "junho", mood: "proud", pose: "point" },
          { who: "harin", mood: "thinking", pose: "think" },
        ],
        lines: [
          { who: "junho", text: "주문표는 2×2, 가격표는 2×1. 꼴이\u00a0다르니까 계산 못\u00a0해!" },
          { who: "harin", text: "계산대에서 매일 하는 계산인데? 왜 표로는 못\u00a0해?" },
        ],
      },
      {
        scene: "shop",
        actors: [
          { who: "minseo", mood: "thinking", pose: "think" },
          { who: "pago", mood: "thinking", pose: "peek" },
        ],
        lines: [
          { who: "minseo", text: "지민이 몫부터 차근차근 구해 보자. 어떤 수들이 필요하지?" },
          { who: "pago", text: "지민이가 낼 돈은 두\u00a0표의 어느\u00a0줄과 어느\u00a0줄을 짝지어 구할까요?" },
        ],
      },
    ],
    md: "주문표(분홍)와 가격표(파랑)로 두 사람이 낼 돈(청록)을 구해 보세요. 결과 칸을 누르면 **어느 줄과 어느 줄을 짝지어** 계산하는지 금색으로 빛나요.",
    widget: { widget: "MatrixOrderReceipt", params: { a: ORDER, b: PRICE, ...NAMES, viewToggle: false } },
  },

  steps: [
    {
      id: "row-times-column",
      title: "주문표의 한 행 × 가격표의 한 열",
      blocks: [
        {
          type: "widget",
          widget: "MatrixOrderReceipt",
          params: { a: ORDER, b: PRICE, ...NAMES, editable: ["a"], min: 0, max: 9 },
          caption: "결과 칸을 하나씩 눌러 보세요. 주문표의 칸을 누르면 주문 개수를 바꿀 수 있어요. 낼 돈은 어떻게 바뀌나요?",
        },
        {
          type: "anim",
          anim: "H1MatrixRowColumn",
          caption: "가격표의 열을 눕혀 주문표 위에 올려 보면, 어떤 수끼리 짝이 되는지 보여요.",
        },
        {
          type: "text",
          md: `지민이가 낼 돈은 떡볶이 값과 김밥 값을 더한 거예요. 주문표의 **지민 행**(2, 1)과 가격표의 **가격 열**(3000, 2000)에서 ①번끼리, ②번끼리 곱해 더해요.

$2 \\times 3000 + 1 \\times 2000 = 8000$(원)이에요. 서준이는 서준 행과 가격 열을 짝지어 $1 \\times 3000 + 3 \\times 2000 = 9000$(원)이에요. 이름표를 떼고 행렬로 쓰면 이렇게 돼요.`,
        },
        {
          type: "math",
          tex: "\\begin{pmatrix} 2 & 1 \\\\ 1 & 3 \\end{pmatrix}\\begin{pmatrix} 3000 \\\\ 2000 \\end{pmatrix} = \\begin{pmatrix} 8000 \\\\ 9000 \\end{pmatrix}",
        },
        {
          type: "check",
          key: "row-times-column.3",
          question: {
            kind: "numeric",
            prompt: "하윤이는 떡볶이 3인분과 김밥 2줄을 시켰어요. 같은 가격표로 하윤이가 낼 돈을 구해 보세요.",
            answer: 13000,
            unit: "원",
            hints: ["하윤 행 (3, 2)와 가격 열 (3000, 2000)에서 ①끼리, ②끼리 곱해요."],
            explain: "①끼리: $3 \\times 3000 = 9000$, ②끼리: $2 \\times 2000 = 4000$, 더하면 $9000 + 4000 = 13000$원이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**행 × 열**: 앞 행렬의 한 행과 뒤 행렬의 한 열을 늘어놓고, 짝이 되는 성분끼리(①끼리, ②끼리 …) 곱해서 **모두 더해요**. 그것이 곱의 한 성분이에요.",
        },
      ],
    },
    {
      id: "matrix-times-matrix",
      title: "가격표에 열이 둘이면: 행렬 × 행렬",
      blocks: [
        {
          type: "widget",
          widget: "MatrixOrderReceipt",
          params: {
            a: ORDER,
            b: [
              [3000, 2500],
              [2000, 1500],
            ],
            ...NAMES,
            bColNames: ["정가", "할인가"],
          },
          caption: "가격표에 '할인가' 열이 생겼어요. 결과의 오른쪽 열 칸을 눌러 보세요. 가격표의 어느 열이 빛나나요? '행렬로 보기'도 켜 보세요.",
        },
        {
          type: "text",
          md: `결과의 **제$i$행 제$j$열** 칸은 주문표의 **제$i$행**과 가격표의 **제$j$열**을 짝지어 계산해요. 지민이의 할인가는 $2 \\times 2500 + 1 \\times 1500 = 6500$(원)이에요.

이름표를 떼면 이것이 **행렬의 곱셈**이에요. 2×2 행렬끼리 곱하면 결과도 2×2 행렬이에요.`,
        },
        {
          type: "math",
          tex: "\\begin{aligned} &\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}\\begin{pmatrix} p & q \\\\ r & s \\end{pmatrix} \\\\ &= \\begin{pmatrix} ap+br & aq+bs \\\\ cp+dr & cq+ds \\end{pmatrix} \\end{aligned}",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "이번에는 직접 계산해 보세요. 결과 칸을 하나씩 누르고, 빛나는 행과 열로 계산한 값을 써 넣어 $AB$를 완성해요.",
            widget: "MatrixOrderReceipt",
            params: {
              a: [
                [1, 2],
                [3, 0],
              ],
              b: [
                [2, 1],
                [1, 4],
              ],
              view: "matrix",
              viewToggle: false,
              fill: true,
            },
            goal: (s) => {
              const r = rc(s);
              return !!r && !!r.entries && r.fillCorrect;
            },
            hints: ["$(1, 2)$ 칸은 $A$의 제1행 (1, 2)와 $B$의 제2열 (1, 4)를 짝지어요.", "$(2, 1)$ 칸은 $A$의 제2행 (3, 0)과 $B$의 제1열 (2, 1)이에요. 0을 곱한 것도 더해요."],
            explain: "$AB = \\begin{pmatrix} 1 \\cdot 2 + 2 \\cdot 1 & 1 \\cdot 1 + 2 \\cdot 4 \\\\ 3 \\cdot 2 + 0 \\cdot 1 & 3 \\cdot 1 + 0 \\cdot 4 \\end{pmatrix} = \\begin{pmatrix} 4 & 9 \\\\ 6 & 3 \\end{pmatrix}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$AB$의 $(i, j)$ 성분 = ($A$의 제$i$행)과 ($B$의 제$j$열)에서 짝이 되는 성분끼리 곱해 모두 더한 값.",
        },
      ],
    },
    {
      id: "shape-rule",
      title: "곱할 수 있는 꼴",
      blocks: [
        {
          type: "widget",
          widget: "MatrixOrderReceipt",
          params: { a: ORDER, b: PRICE, ...NAMES, view: "matrix", viewToggle: false, orderToggle: true },
          caption: "'B × A'로 순서를 바꿔 보세요. 가격표 × 주문표는 계산이 될까요? 아래의 꼴 표시에서 초록과 빨강을 보세요.",
        },
        {
          type: "text",
          md: `$AB$는 (2×**2**)(**2**×1)이라서 안쪽의 두 수가 같아요. 주문표의 메뉴 수와 가격표의 메뉴 수가 같으니 ①②의 짝이 딱 맞아요.

$BA$는 (2×**1**)(**2**×2)라서 $B$의 한 행에는 수가 1개, $A$의 한 열에는 수가 2개예요. 짝을 지을 수 없어서 **곱할 수 없어요**.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$A$가 2×3 행렬, $B$가 3×1 행렬일 때 $AB$는 어떤 꼴일까요?",
            choices: ["2×1 행렬", "3×3 행렬", "2×3 행렬", "곱할 수 없어요"],
            answer: 0,
            hints: ["(2×3)(3×1)에서 안쪽 두 수가 같은지 먼저 보세요. 결과의 행 수와 열 수는 바깥쪽 두 수예요."],
            explain: "안쪽이 3과 3으로 같아서 곱할 수 있어요. 결과는 바깥쪽 두 수를 따라 2×1 행렬이에요. 결과의 행은 $A$의 행(사람), 열은 $B$의 열(가격 종류)에서 와요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$(m \\times n)$ 행렬과 $(n \\times l)$ 행렬은 곱할 수 있고, 곱은 $(m \\times l)$ 행렬이에요. **앞 행렬의 열의 수 = 뒤 행렬의 행의 수**일 때만 곱해요.",
        },
      ],
    },
    {
      id: "order-matters",
      title: "순서를 바꾸면 달라요",
      blocks: [
        {
          type: "widget",
          widget: "MatrixOrderReceipt",
          params: {
            a: [
              [1, 1],
              [0, 1],
            ],
            b: [
              [1, 0],
              [1, 1],
            ],
            compare: true,
            editable: ["b"],
            min: -5,
            max: 5,
          },
          caption: "위는 $AB$, 아래는 $BA$예요. 두 결과가 자리마다 같은지 ✓, ✗로 보여요. $B$의 칸을 바꿔 가며 살펴보세요.",
        },
        {
          type: "text",
          md: `둘 다 2×2 행렬이라 순서를 바꿔도 곱할 수는 있어요. 그런데 $AB = \\begin{pmatrix} 2 & 1 \\\\ 1 & 1 \\end{pmatrix}$, $BA = \\begin{pmatrix} 1 & 1 \\\\ 1 & 2 \\end{pmatrix}$로 **달라요**.

$AB$는 $A$의 행과 $B$의 열을, $BA$는 $B$의 행과 $A$의 열을 짝지어요. 짝짓는 줄이 다르니 결과가 다를 수 있어요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$A = \\begin{pmatrix} 2 & 0 \\\\ 1 & 1 \\end{pmatrix}$, $B = \\begin{pmatrix} 1 & 3 \\\\ 0 & 1 \\end{pmatrix}$일 때, $BA$의 $(1, 1)$ 성분을 구해 보세요.",
            answer: 5,
            hints: ["$BA$는 $B$가 앞이에요. $B$의 제1행과 $A$의 제1열을 짝지어요."],
            explain: "$B$의 제1행 (1, 3)과 $A$의 제1열 (2, 1)에서 $1 \\times 2 + 3 \\times 1 = 5$예요. 순서를 바꾼 $AB$의 $(1, 1)$ 성분은 $2 \\times 1 + 0 \\times 0 = 2$로 달라요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "행렬의 곱셈에서는 일반적으로 $AB \\ne BA$예요. **교환법칙이 성립하지 않아요.** 그래서 순서를 함부로 바꾸면 안 돼요. 결합법칙 $(AB)C = A(BC)$와 분배법칙 $A(B + C) = AB + AC$는 성립해요.",
        },
      ],
    },
    {
      id: "identity-power",
      title: "곱해도 그대로인 행렬 E, 그리고 거듭제곱",
      blocks: [
        {
          type: "widget",
          widget: "MatrixOrderReceipt",
          params: {
            a: [
              [2, 1],
              [1, 3],
            ],
            b: [
              [1, 0],
              [0, 1],
            ],
            compare: true,
            editable: ["b"],
            min: -5,
            max: 5,
          },
          caption: "$B$의 대각선이 1, 나머지가 0이에요. $AB$와 $BA$가 모두 $A$와 같은지 보세요. $B$의 칸 하나를 바꾸면 어떻게 되나요?",
        },
        {
          type: "text",
          md: `왼쪽 위에서 오른쪽 아래로 가는 대각선의 성분이 모두 1이고 나머지가 0인 정사각행렬을 **단위행렬**이라 하고 $E$로 써요. 수의 1처럼 곱해도 그대로예요: $AE = EA = A$.

같은 행렬을 거듭 곱한 것은 수처럼 거듭제곱으로 써요: $A^2 = AA$, $A^3 = A^2A$.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$A = \\begin{pmatrix} 2 & 1 \\\\ 0 & 3 \\end{pmatrix}$일 때, $A^2$의 $(1, 2)$ 성분을 구해 보세요.",
            answer: 5,
            hints: ["$A^2 = AA$예요. 성분을 각각 제곱하는 게 아니에요.", "앞의 $A$에서 제1행 (2, 1), 뒤의 $A$에서 제2열 (1, 3)을 짝지어요."],
            explain: "제1행 (2, 1)과 제2열 (1, 3)에서 $2 \\times 1 + 1 \\times 3 = 5$예요. 성분을 각각 제곱하면 $1^2 = 1$이 되어 틀려요. $A^2 = \\begin{pmatrix} 4 & 5 \\\\ 0 & 9 \\end{pmatrix}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "단위행렬 $E$는 곱셈에서 수의 1, 영행렬 $O$는 덧셈에서 수의 0과 같은 역할을 해요. $A^2$은 **행 × 열**로 $A$를 한 번 더 곱한 것이지, 성분을 각각 제곱한 것이 아니에요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-not-same-place",
      question: "덧셈처럼 같은 자리끼리 곱하면 안 돼요? 왜 이렇게 복잡하게 곱해요?",
      answer: [
        {
          type: "text",
          md: "같은 자리끼리 곱하면 '지민의 떡볶이 개수 × 서준 칸의 가격'처럼 **뜻이 없는 수**가 나와요. 행렬의 곱은 '개수 × 가격을 메뉴마다 구해 모두 더하기'처럼 실제로 자주 하는 계산을 한 번에 하려고 이렇게 정했어요.",
        },
      ],
      children: [
        {
          id: "why-multiply-then-add",
          question: "행과 열에서는 왜 곱한 다음에 더해요?",
          answer: [
            {
              type: "text",
              md: "물건값을 계산할 때를 떠올려 보세요. 메뉴마다 (개수 × 한 개 값)을 구하고(곱하기), 메뉴별 금액을 모두 합해요(더하기). 행 × 열은 이 두 단계를 그대로 적은 거예요.",
            },
          ],
          leadsTo: "h1-matrix",
        },
      ],
    },
    {
      id: "why-ab-ne-ba",
      question: "수는 2 × 3 = 3 × 2인데, 행렬은 왜 AB와 BA가 달라요?",
      answer: [
        {
          type: "text",
          md: "$AB$는 $A$의 **행**과 $B$의 **열**을 짝짓고, $BA$는 $B$의 행과 $A$의 열을 짝지어요. 짝짓는 줄 자체가 달라지니 결과가 달라요. 주문표 × 가격표는 '낼 돈'이지만 가격표 × 주문표는 뜻이 다르거나, 아예 곱할 수 없기도 해요.",
        },
      ],
      children: [
        {
          id: "why-sometimes-equal",
          question: "그럼 AB = BA인 경우는 없어요?",
          answer: [
            {
              type: "text",
              md: "있어요. $B$가 단위행렬 $E$나 영행렬 $O$일 때, $B = A$일 때는 늘 $AB = BA$예요. 하지만 이런 특별한 경우가 아니면 대부분 달라요. 그래서 '교환법칙이 **항상** 성립하지는 않는다'고 말해요.",
            },
          ],
          leadsTo: "h1-matrix",
        },
      ],
    },
    {
      id: "why-shape",
      question: "왜 앞 행렬의 열의 수와 뒤 행렬의 행의 수가 같아야 곱할 수 있어요?",
      answer: [
        {
          type: "text",
          md: "앞 행렬의 한 행과 뒤 행렬의 한 열을 ①끼리, ②끼리 짝지어야 하는데, 두 줄의 길이가 다르면 짝이 없는 수가 남아요. 주문표의 메뉴가 3가지인데 가격표에 메뉴가 2가지만 있으면 계산을 못 하는 것과 같아요.",
        },
      ],
      children: [
        {
          id: "why-result-shape",
          question: "곱한 결과의 꼴은 어떻게 정해져요?",
          answer: [
            {
              type: "text",
              md: "결과의 행은 앞 행렬의 행(사람)마다, 열은 뒤 행렬의 열(가격 종류)마다 하나씩 생겨요. 그래서 $(m \\times n)(n \\times l)$의 결과는 $m \\times l$ 행렬이에요. 안쪽의 $n$은 짝짓는 데 쓰이고 사라져요.",
            },
          ],
          leadsTo: "h1-matrix",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "게임과 영화의 3D 그래픽은 물체를 돌리고 키울 때마다 점들의 좌표에 행렬을 곱해요. 인공지능도 입력된 수들에 '가중치'를 곱해 더하는 계산, 곧 행렬의 곱셈을 수없이 되풀이해요. 영양소 계산(먹은 양 × 영양 성분표)도 행렬의 곱이에요.",
        },
      ],
      children: [
        {
          id: "why-ai",
          question: "인공지능이 행렬을 어떻게 써요?",
          answer: [
            {
              type: "text",
              md: "예를 들어 사진의 여러 특징(밝기, 색 등)을 한 행에 늘어놓고, 특징마다 얼마나 중요한지(가중치)를 한 열에 늘어놓아 '행 × 열'을 하면 점수 하나가 나와요. 이것을 수많은 행과 열에 대해 한꺼번에 하는 것이 행렬의 곱이에요. 그래서 인공지능용 칩은 행렬 곱을 빠르게 하도록 만들어져요. 행 하나 × 열 하나는 중학교에서 본 일차식 $ax + by$에 수를 넣어 값을 구하는 것과 같은 모양이에요.",
            },
          ],
          leadsTo: "m1-linear-expression",
        },
      ],
    },
    {
      id: "why-square",
      question: "A²은 성분을 각각 제곱한 것 아니에요?",
      answer: [
        {
          type: "text",
          md: "아니에요. $A^2 = AA$로 **행 × 열**로 곱해요. $A = \\begin{pmatrix} 1 & 1 \\\\ 1 & 0 \\end{pmatrix}$이면 성분끼리 제곱하면 $A$와 같지만, $A^2 = \\begin{pmatrix} 2 & 1 \\\\ 1 & 1 \\end{pmatrix}$이에요.",
        },
      ],
      children: [
        {
          id: "why-square-formula",
          question: "그럼 (A + B)²도 A² + 2AB + B²이 아니에요?",
          answer: [
            {
              type: "text",
              md: "분배법칙으로 펼치면 $(A + B)^2 = A^2 + AB + BA + B^2$이에요. 수에서는 $ab = ba$라서 가운데를 $2ab$로 묶었지만, 행렬은 $AB \\ne BA$일 수 있어 $2AB$로 묶을 수 없어요. 곱셈 공식을 쓸 때 교환법칙을 썼다는 것을 알 수 있어요.",
            },
          ],
          leadsTo: "m3-polynomial-multiplication",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "stationery-bill",
      title: "문구점 계산",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\begin{pmatrix} 3 & 2 \\end{pmatrix}\\begin{pmatrix} 500 \\\\ 1500 \\end{pmatrix}$을 계산해 보세요. (연필 3자루와 공책 2권을 사고, 연필이 500원, 공책이 1500원일 때 낼 돈이에요.)",
        answer: 4500,
        hints: ["①끼리 $3 \\times 500$, ②끼리 $2 \\times 1500$을 곱해 더해요."],
        explain: "$3 \\times 500 + 2 \\times 1500 = 1500 + 3000 = 4500$이에요. 1×2 행렬과 2×1 행렬의 곱은 1×1 행렬 $(4500)$이에요.",
      },
    },
    {
      id: "product-shape",
      title: "곱의 꼴",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$A$가 3×2 행렬, $B$가 2×4 행렬일 때, $AB$는 어떤 꼴일까요?",
        choices: ["2×2 행렬", "3×4 행렬", "4×3 행렬", "곱할 수 없어요"],
        answer: 1,
        hints: ["(3×2)(2×4)의 안쪽 두 수가 같은지 보고, 바깥쪽 두 수를 읽어요."],
        explain: "안쪽이 2와 2로 같으니 곱할 수 있고, 결과는 바깥쪽을 따라 3×4 행렬이에요.",
      },
    },
    {
      id: "fill-2x3",
      title: "세 메뉴 영수증",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "2×3 행렬 $A$와 3×2 행렬 $B$의 곱 $AB$를 완성해 보세요. 이번에는 짝이 ①②③ 세 쌍이에요.",
        widget: "MatrixOrderReceipt",
        params: {
          a: [
            [1, 0, 2],
            [2, 1, 1],
          ],
          b: [
            [1, 2],
            [0, 1],
            [3, 1],
          ],
          view: "matrix",
          viewToggle: false,
          fill: true,
        },
        goal: (s) => {
          const r = rc(s);
          return !!r && !!r.entries && r.entries.length === 2 && r.fillCorrect;
        },
        hints: ["$(1, 1)$ 칸: $A$의 제1행 (1, 0, 2)와 $B$의 제1열 (1, 0, 3)이에요.", "세 쌍을 곱한 것을 모두 더해요. 0이 곱해진 쌍은 0이에요."],
        explain: "$AB = \\begin{pmatrix} 1 + 0 + 6 & 2 + 0 + 2 \\\\ 2 + 0 + 3 & 4 + 1 + 1 \\end{pmatrix} = \\begin{pmatrix} 7 & 4 \\\\ 5 & 6 \\end{pmatrix}$이에요. 결과는 2×2 행렬이에요.",
      },
    },
    {
      id: "ab-minus-ba",
      title: "AB − BA",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$A = \\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}$, $B = \\begin{pmatrix} 0 & 1 \\\\ 1 & 0 \\end{pmatrix}$일 때, $AB - BA$의 $(1, 1)$ 성분을 구해 보세요.",
        answer: -1,
        hints: ["$AB$의 $(1, 1)$ 성분과 $BA$의 $(1, 1)$ 성분을 따로 구해요.", "$BA$는 $B$의 제1행 (0, 1)과 $A$의 제1열 (1, 3)을 짝지어요."],
        explain: "$AB$의 $(1, 1)$ 성분은 $1 \\times 0 + 2 \\times 1 = 2$, $BA$의 $(1, 1)$ 성분은 $0 \\times 1 + 1 \\times 3 = 3$이에요. 그래서 $2 - 3 = -1$이에요. 0이 아니니 $AB \\ne BA$예요.",
      },
    },
    {
      id: "commute-hunt",
      title: "바꿔 곱해도 같은 짝 찾기",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "$A = \\begin{pmatrix} 1 & 1 \\\\ 0 & 1 \\end{pmatrix}$이에요. $B$의 칸을 바꿔서 $AB = BA$가 되게 해 보세요. 단, $B$는 $E$의 실수배(대각선이 같은 수이고 나머지가 0인 행렬)가 아니어야 해요.",
        widget: "MatrixOrderReceipt",
        params: {
          a: [
            [1, 1],
            [0, 1],
          ],
          b: [
            [1, 0],
            [1, 1],
          ],
          compare: true,
          editable: ["b"],
          min: -5,
          max: 5,
        },
        goal: (s) => {
          const r = rc(s);
          if (!r || !r.commute || r.b.length !== 2) return false;
          const [[p, q], [t, u]] = r.b;
          const scalarE = q === 0 && t === 0 && p === u;
          return !scalarE;
        },
        hints: [
          "$B = \\begin{pmatrix} p & q \\\\ t & u \\end{pmatrix}$로 두고 $AB$와 $BA$의 $(1, 1)$ 성분을 비교해 보세요. $AB$는 $p + t$, $BA$는 $p$예요.",
          "그래서 $t = 0$이어야 해요. $(1, 2)$ 성분도 비교하면 $p$와 $u$의 관계가 나와요.",
        ],
        explain: "$AB = \\begin{pmatrix} p + t & q + u \\\\ t & u \\end{pmatrix}$, $BA = \\begin{pmatrix} p & p + q \\\\ t & t + u \\end{pmatrix}$이에요. 같아지려면 $t = 0$, $u = p$예요. 곧 $B = \\begin{pmatrix} p & q \\\\ 0 & p \\end{pmatrix}$ 꼴이면 되고, $q \\ne 0$이면 $E$의 실수배가 아니에요. 예를 들어 $B = \\begin{pmatrix} 1 & 1 \\\\ 0 & 1 \\end{pmatrix}$(곧 $A$ 자신)이나 $\\begin{pmatrix} 2 & 3 \\\\ 0 & 2 \\end{pmatrix}$예요.",
      },
    },
    {
      id: "power-pattern",
      title: "거듭제곱의 규칙",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$A = \\begin{pmatrix} 1 & 2 \\\\ 0 & 1 \\end{pmatrix}$일 때, $A^5$의 $(1, 2)$ 성분을 구해 보세요.",
        answer: 10,
        hints: ["$A^2$, $A^3$을 차례로 구해 규칙을 찾아보세요.", "$A^2 = \\begin{pmatrix} 1 & 4 \\\\ 0 & 1 \\end{pmatrix}$이에요. $A$를 한 번 더 곱할 때마다 $(1, 2)$ 성분은 얼마씩 커지나요?"],
        explain: "$A^2 = \\begin{pmatrix} 1 & 4 \\\\ 0 & 1 \\end{pmatrix}$, $A^3 = A^2A = \\begin{pmatrix} 1 & 6 \\\\ 0 & 1 \\end{pmatrix}$처럼 $A$를 한 번 곱할 때마다 $(1, 2)$ 성분이 2씩 커져요. 그래서 $A^n = \\begin{pmatrix} 1 & 2n \\\\ 0 & 1 \\end{pmatrix}$이고, $A^5$의 $(1, 2)$ 성분은 10이에요.",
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
        { who: "junho", text: "꼴이 달라도 되네! 지민이는 2\u00a0×\u00a03000 + 1\u00a0×\u00a02000 = 8000원." },
        { who: "pago", text: "맞아요. 지민\u00a0행과 가격\u00a0열에서 같은 메뉴끼리 곱해 더했어요." },
      ],
    },
    {
      scene: "shop",
      actors: [
        { who: "chef", name: "이모", mood: "happy", pose: "cheer" },
        { who: "doyun", mood: "proud", pose: "point" },
      ],
      lines: [
        { who: "chef", text: "서준이는 1\u00a0×\u00a03000 + 3\u00a0×\u00a02000 = 9000원이구나." },
        { who: "doyun", text: "주문표의 메뉴도, 가격표의 메뉴도 2개라서 짝이 딱 맞았어요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H1MatrixRowColumn" },
    tex: "\\begin{aligned} &\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}\\begin{pmatrix} p & q \\\\ r & s \\end{pmatrix} \\\\ &= \\begin{pmatrix} ap+br & aq+bs \\\\ cp+dr & cq+ds \\end{pmatrix} \\end{aligned}",
    line: "앞 행렬의 행과 뒤 행렬의 열을 짝지어 곱해 더하면 곱의 한 성분이에요. $AB$와 $BA$는 다를 수 있어요.",
  },
};

export default lesson;
