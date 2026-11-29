/**
 * 두 직선의 평행과 수직(고1, 공통수학2 직선의 방정식).
 * 흐름: 평행(기울기가 같다) → 수직이 되는 순간의 기울기의 곱 → 90° 돌린 삼각형으로 이유 보기 → 수직인 직선의 방정식 → 일반형에서.
 * 위젯: PerpendicularSlopeTurner, TwoLineCrossing(왜?)
 */
import type { Lesson } from "@/content/types";
import type { PerpendicularSlopeTurnerState } from "@/widgets/PerpendicularSlopeTurner";

const turn = (s: unknown): PerpendicularSlopeTurnerState | null => (s && typeof s === "object" && "perpendicular" in s && "parallel" in s && "d2" in s ? (s as PerpendicularSlopeTurnerState) : null);

const lesson: Lesson = {
  conceptId: "h1-parallel-perpendicular",

  hook: {
    title: "각도기 없이 직각 찾기",
    md: `목수는 직각자를 대어 보고, 측량 기사는 기계를 세워요. 좌표평면에서는 각도기도 직각자도 필요 없어요. **기울기 두 개**만 있으면 두 직선이 직각으로 만나는지 알 수 있어요.

직선 $l$은 고정되어 있어요. 직선 $m$의 손잡이를 끌어 돌리다 보면 두 직선이 수직이 되는 순간이 있어요. 그때 두 기울기를 곱한 값을 보세요. 다른 자리에서 수직을 만들어도 같은 값인가요?`,
    widget: { widget: "PerpendicularSlopeTurner", params: { d1: [2, 1], d2: [2, 2], lock: ["l", "rotated"] } },
  },

  steps: [
    {
      id: "parallel",
      title: "평행: 기울기가 같아요",
      blocks: [
        {
          type: "text",
          md: "두 직선이 서로 다른 점을 지나요. 손잡이를 끌어 두 직선이 **만나지 않게** 해 보세요. 그때 두 기울기는 어떤가요?",
        },
        {
          type: "widget",
          widget: "PerpendicularSlopeTurner",
          params: { o1: [0, -2], d1: [2, 1], o2: [0, 2], d2: [1, 2], showProduct: false, lock: ["rotated"] },
          caption: "기울기는 같은데 두 직선이 겹쳐 버리는 경우도 만들 수 있나요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "두 직선의 평행 조건",
          md: `두 직선 $y = mx + n$, $y = m'x + n'$에서

- 두 직선이 **평행**하면 $m = m'$, $n \\neq n'$이에요.
- 거꾸로 $m = m'$, $n \\neq n'$이면 두 직선은 평행해요.

$m = m'$이고 $n = n'$이면 두 직선은 일치해요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "점 $(2, 1)$을 지나고 직선 $y = 3x - 4$에 평행한 직선의 $y$절편은 얼마일까요?",
            answer: -5,
            hints: ["평행한 직선은 기울기가 같아요.", "$y - 1 = 3(x - 2)$를 정리해요."],
            explain: "기울기가 3이고 점 $(2, 1)$을 지나니 $y - 1 = 3(x - 2)$, 곧 $y = 3x - 5$예요. $y$절편은 $-5$예요.",
          },
        },
      ],
    },
    {
      id: "perpendicular-product",
      title: "수직: 곱이 −1이 되는 순간",
      blocks: [
        {
          type: "text",
          md: "이번에는 두 직선을 모두 돌릴 수 있어요. 직선 $l$의 기울기를 정한 다음, 직선 $m$을 돌려 수직으로 만들어 보세요. $l$을 바꿔 가며 여러 번 해 보세요.",
        },
        {
          type: "widget",
          widget: "PerpendicularSlopeTurner",
          params: { d1: [3, 2], d2: [1, 3], lock: ["rotated"] },
          caption: "l의 기울기가 2/3일 때 수직인 m의 기울기는 얼마인가요? l이 3이면요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "두 직선의 수직 조건",
          md: `두 직선 $y = mx + n$, $y = m'x + n'$에서

- 두 직선이 **수직**이면 $mm' = -1$이에요.
- 거꾸로 $mm' = -1$이면 두 직선은 수직이에요.

기울기가 $m$ ($m \\neq 0$)인 직선에 수직인 직선의 기울기는 $-\\frac{1}{m}$이에요. 역수로 뒤집고 부호를 바꿔요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "직선 $y = \\frac{2}{5}x + 1$에 수직인 직선의 기울기는 얼마일까요? (분수로 답해도 돼요.)",
            answer: -5 / 2,
            hints: ["곱해서 $-1$이 되는 수를 찾아요.", "$\\frac{2}{5}$의 역수에 부호를 바꿔요."],
            explain: "$\\frac{2}{5} \\times m' = -1$에서 $m' = -\\frac{5}{2}$예요.",
          },
        },
      ],
    },
    {
      id: "rotate-triangle",
      title: "왜 −1일까요? 삼각형을 돌려 봐요",
      blocks: [
        {
          type: "text",
          md: "직선 $l$의 기울기를 나타내는 직각삼각형(옆으로 4, 위로 1)을 통째로 90° 돌렸어요. 돌린 삼각형의 빗변은 $l$에 수직이에요. 그런데 돌리면서 **옆으로 간 길이와 위로 간 길이가 서로 자리를 바꿨어요.** 하나는 방향도 반대가 됐어요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "직선 $l$은 고정되어 있어요(기울기 $\\frac{1}{4}$). 직선 $m$의 손잡이를 옮겨 $l$에 수직인 직선을 만들어 보세요. 점선으로 그린 돌린 삼각형이 길잡이예요.",
            widget: "PerpendicularSlopeTurner",
            params: { d1: [4, 1], d2: [2, 2], rotated: true, lock: ["l", "rotated"] },
            goal: (s) => {
              const g = turn(s);
              return !!g && g.perpendicular;
            },
            hints: ["돌린 삼각형의 빗변을 따라 직선 $m$이 놓이면 돼요.", "돌린 삼각형의 끝 점은 원점에서 왼쪽으로 1, 위로 4만큼 간 곳이에요."],
            explain: "옆으로 4, 위로 1인 삼각형을 90° 돌리면 옆으로 $-1$, 위로 4인 삼각형이 돼요. 손잡이를 $(-1, 4)$에 놓으면 $m$의 기울기는 $\\frac{4}{-1} = -4$이고, $\\frac{1}{4} \\times (-4) = -1$이에요. $(1, -4)$에 놓아도 같은 직선이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "옆으로 $p$, 위로 $q$인 삼각형을 90° 돌리면 옆으로 $-q$, 위로 $p$인 삼각형이 돼요. 기울기는 $\\frac{q}{p}$에서 $\\frac{p}{-q}$로 바뀌고, 둘을 곱하면 $\\frac{q}{p} \\times \\frac{p}{-q} = -1$이에요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "$mm' = -1$은 두 직선이 **모두 기울기를 가질 때**의 조건이에요. $x$축에 평행한 직선 $y = 2$와 $y$축에 평행한 직선 $x = 3$은 수직이지만, $x = 3$에는 기울기가 없어서 곱을 계산할 수 없어요. 이 경우는 그림으로 바로 판단해요.",
        },
      ],
    },
    {
      id: "perpendicular-line",
      title: "수직인 직선의 방정식",
      blocks: [
        {
          type: "text",
          md: "이제 \"어떤 점을 지나고 주어진 직선에 수직인 직선\"을 식으로 쓸 수 있어요. 순서는 늘 같아요. 주어진 직선의 기울기를 읽고, 역수로 뒤집어 부호를 바꾸고, 한 점과 기울기로 식을 세워요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} y = 2x + 3 \\text{ 에 수직, 점 } (4, 1) \\\\ y - 1 = -\\tfrac{1}{2}(x - 4) \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "점 $(3, -2)$를 지나고 직선 $y = -\\frac{3}{4}x + 1$에 수직인 직선의 방정식은 무엇일까요?",
            choices: ["$y = \\frac{4}{3}x - 6$", "$y = -\\frac{4}{3}x + 2$", "$y = \\frac{3}{4}x - \\frac{17}{4}$", "$y = \\frac{4}{3}x + 2$"],
            answer: 0,
            hints: ["수직인 직선의 기울기는 $-\\frac{3}{4}$의 역수에 부호를 바꾼 수예요.", "$y - (-2) = \\frac{4}{3}(x - 3)$을 정리해요."],
            explain: "수직인 직선의 기울기는 $\\frac{4}{3}$이에요. $y + 2 = \\frac{4}{3}(x - 3)$에서 $y = \\frac{4}{3}x - 4 - 2 = \\frac{4}{3}x - 6$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "선분의 **수직이등분선**도 같은 방법으로 구해요. 선분의 중점을 지나고, 선분과 수직인 직선이에요. 중점은 앞 단원의 공식으로, 기울기는 수직 조건으로 구해요.",
        },
      ],
    },
    {
      id: "general-form",
      title: "ax + by + c = 0 꼴일 때",
      blocks: [
        {
          type: "text",
          md: "직선이 $ax + by + c = 0$ 꼴로 주어지면 $y$에 대하여 풀어 기울기를 읽으면 돼요. $2x - 3y + 1 = 0$의 기울기는 $\\frac{2}{3}$, $3x + 2y - 5 = 0$의 기울기는 $-\\frac{3}{2}$이에요. 곱이 $-1$이니 두 직선은 수직이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "두 직선 $x + ay + 1 = 0$, $2x - 4y + 3 = 0$이 평행할 때, $a$의 값은 얼마일까요?",
            answer: -2,
            hints: ["두 직선의 기울기를 각각 구해요. 뒤 직선의 기울기는 $\\frac{1}{2}$이에요.", "앞 직선은 $y = -\\frac{1}{a}x - \\frac{1}{a}$예요."],
            explain: "뒤 직선은 $y = \\frac{1}{2}x + \\frac{3}{4}$이라 기울기가 $\\frac{1}{2}$이에요. 앞 직선의 기울기 $-\\frac{1}{a}$이 이것과 같으니 $a = -2$예요. 이때 앞 직선은 $y = \\frac{1}{2}x + \\frac{1}{2}$이라 $y$절편이 달라서, 일치가 아니라 평행이 맞아요.",
          },
        },
        {
          type: "reveal",
          label: "더 알아보기: 계수만으로 수직 판단하기",
          blocks: [
            {
              type: "text",
              md: "두 직선 $ax + by + c = 0$, $a'x + b'y + c' = 0$의 기울기는 $-\\frac{a}{b}$, $-\\frac{a'}{b'}$이에요. 곱이 $-1$이라는 조건을 정리하면 $aa' + bb' = 0$이에요. 이 식은 한 직선이 $y$축에 평행한 경우에도 그대로 성립해요. $2x - 3y + 1 = 0$과 $3x + 2y - 5 = 0$에서는 $2 \\times 3 + (-3) \\times 2 = 0$이에요.",
            },
          ],
        },
        {
          type: "callout",
          tone: "warn",
          md: "기울기가 같다는 것만 확인하고 \"평행\"이라고 답하면 틀릴 수 있어요. $y$절편까지 같으면 두 직선은 **일치**해요. 평행을 물으면 $y$절편이 다른지도 꼭 확인해요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-parallel",
      question: "기울기가 같으면 왜 평행해요?",
      answer: [
        {
          type: "text",
          md: "기울기가 같은 두 직선은 $x$가 변할 때 똑같은 빠르기로 오르내려요. 그래서 같은 $x$에서 잰 두 직선 사이의 세로 간격 $n - n'$이 줄지도 늘지도 않아요. 간격이 0이 되는 곳이 없으니 만나지 않아요.",
        },
      ],
      children: [
        {
          id: "why-parallel-angle",
          question: "각으로도 설명할 수 있어요?",
          answer: [
            {
              type: "text",
              md: "기울기가 같은 두 직선은 $x$축과 이루는 각의 크기가 같아요. $x$축을 두 직선과 만나는 한 직선으로 보면 이 두 각은 동위각이고, 동위각의 크기가 같으면 두 직선은 평행해요.",
            },
          ],
          leadsTo: "m1-parallel-lines",
        },
      ],
    },
    {
      id: "why-minus-one",
      question: "수직이면 곱이 −1이라는 걸 계산으로 보일 수 있어요?",
      answer: [
        {
          type: "text",
          md: "두 직선을 원점을 지나게 옮겨 $y = mx$, $y = m'x$로 놓아요. 평행이동해도 두 직선이 이루는 각은 변하지 않아요. 두 직선 위에 $x$좌표가 1인 점 $\\mathrm{A}(1, m)$, $\\mathrm{B}(1, m')$을 잡아요. 두 직선이 수직이면 삼각형 OAB는 $\\angle \\mathrm{O} = 90°$인 직각삼각형이니 피타고라스 정리가 성립해요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} (1 + m^2) + (1 + m'^2) = (m - m')^2 \\\\ 2 = -2mm' \\\\ mm' = -1 \\end{gathered}",
        },
      ],
      children: [
        {
          id: "why-converse",
          question: "거꾸로 곱이 −1이면 꼭 수직이에요?",
          answer: [
            {
              type: "text",
              md: "네. 위의 계산을 거꾸로 따라가면 $mm' = -1$일 때 $\\overline{\\mathrm{OA}}^2 + \\overline{\\mathrm{OB}}^2 = \\overline{\\mathrm{AB}}^2$이 성립해요. 세 변의 길이가 이 관계를 만족하는 삼각형은 직각삼각형이에요. 그래서 $\\angle \\mathrm{O} = 90°$이고 두 직선은 수직이에요.",
            },
          ],
          leadsTo: "m2-pythagorean",
        },
        {
          id: "why-distance-used",
          question: "세 변의 길이는 어떻게 구했어요?",
          answer: [
            {
              type: "text",
              md: "두 점 사이의 거리 공식이에요. $\\overline{\\mathrm{OA}}^2 = 1^2 + m^2$, $\\overline{\\mathrm{OB}}^2 = 1^2 + m'^2$이고, A와 B는 $x$좌표가 같으니 $\\overline{\\mathrm{AB}}^2 = (m - m')^2$이에요.",
            },
          ],
          leadsTo: "h1-distance-points",
        },
      ],
    },
    {
      id: "why-sign-flip",
      question: "왜 역수로 뒤집는 것만으로는 안 되고 부호까지 바꿔요?",
      answer: [
        {
          type: "text",
          md: "기울기가 양수인 직선은 오른쪽 위로 향해요. 그 직선과 직각으로 만나려면 오른쪽 아래로 향해야 하니 기울기가 음수여야 해요. 부호가 같은 두 기울기의 곱은 양수라서 $-1$이 될 수 없어요. 역수로 뒤집는 것은 가파른 직선에 수직인 직선이 완만하다는 뜻이에요.",
        },
      ],
      leadsTo: "m2-slope",
    },
    {
      id: "why-zero-slope",
      question: "기울기가 0인 직선에 수직인 직선의 기울기는요? −1/0이에요?",
      answer: [
        {
          type: "text",
          md: "0으로는 나눌 수 없으니 $-\\frac{1}{m}$이라는 공식을 쓸 수 없어요. 기울기가 0인 직선은 $x$축에 평행하고, 거기에 수직인 직선은 $y$축에 평행해요. 그런 직선은 기울기가 없고 방정식은 $x = k$ 꼴이에요.",
        },
      ],
      leadsTo: "h1-line-equation",
    },
    {
      id: "why-parallel-vs-same",
      question: "평행과 일치는 왜 구별해요? 어차피 기울기가 같잖아요.",
      answer: [
        {
          type: "text",
          md: "만나는 점의 개수가 전혀 달라요. 평행한 두 직선은 만나는 점이 없고, 일치하는 두 직선은 모든 점에서 만나요. 두 직선의 방정식을 연립방정식으로 보면 평행일 때는 해가 없고, 일치일 때는 해가 무수히 많아요. 아래에서 한 직선의 $y$절편을 바꿔 확인해 보세요.",
        },
        { type: "widget", widget: "TwoLineCrossing", params: { l1: [2, 1], l2: [2, -3], lock: ["l1"], probe: false } },
      ],
      leadsTo: "m2-graph-simultaneous",
    },
  ],

  challenges: [
    {
      id: "parallel-intercept",
      title: "평행한 직선",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "점 $(1, 2)$를 지나고 직선 $y = -4x + 1$에 평행한 직선의 $y$절편은 얼마일까요?",
        answer: 6,
        hints: ["기울기가 $-4$인 직선이에요."],
        explain: "$y - 2 = -4(x - 1)$에서 $y = -4x + 6$이에요. $y$절편은 6이에요.",
      },
    },
    {
      id: "perpendicular-slope",
      title: "수직인 직선의 기울기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "기울기가 $-\\frac{3}{4}$인 직선에 수직인 직선의 기울기는 얼마일까요? (분수로 답해도 돼요.)",
        answer: 4 / 3,
        hints: ["역수로 뒤집고 부호를 바꿔요."],
        explain: "$-\\frac{3}{4} \\times m' = -1$에서 $m' = \\frac{4}{3}$이에요.",
      },
    },
    {
      id: "make-perpendicular",
      title: "한 점을 지나는 수선",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "직선 $l$은 원점을 지나고 기울기가 $-\\frac{2}{3}$이에요. 직선 $m$은 점 $(1, 2)$를 지나요. 손잡이를 옮겨 $m$이 $l$에 수직이 되게 해 보세요. (기울기의 곱은 가려 두었어요.)",
        widget: "PerpendicularSlopeTurner",
        params: { d1: [3, -2], o2: [1, 2], d2: [2, 0], showProduct: false, lock: ["l", "rotated"] },
        goal: (s) => {
          const g = turn(s);
          return !!g && g.perpendicular;
        },
        hints: ["$l$에 수직인 직선의 기울기는 $\\frac{3}{2}$이에요.", "점 $(1, 2)$에서 오른쪽으로 2, 위로 3만큼 간 곳을 찾아보세요."],
        explain: "$-\\frac{2}{3} \\times m' = -1$에서 $m' = \\frac{3}{2}$이에요. 점 $(1, 2)$에서 오른쪽으로 2, 위로 3 간 $(3, 5)$에 손잡이를 놓으면 돼요. 반대쪽 $(-1, -1)$도 같은 직선이에요.",
      },
    },
    {
      id: "make-parallel",
      title: "한 점을 지나는 평행선",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "직선 $l$은 $y = \\frac{1}{2}x - 1$이에요. 직선 $m$은 점 $(-2, 3)$을 지나요. 손잡이를 옮겨 $m$이 $l$과 평행하게 해 보세요.",
        widget: "PerpendicularSlopeTurner",
        params: { o1: [0, -1], d1: [2, 1], o2: [-2, 3], d2: [3, -1], showProduct: false, lock: ["l", "rotated"] },
        goal: (s) => {
          const g = turn(s);
          return !!g && g.parallel;
        },
        hints: ["평행하려면 기울기가 $\\frac{1}{2}$이어야 해요.", "점 $(-2, 3)$에서 오른쪽으로 2, 위로 1만큼 간 곳을 찾아보세요."],
        explain: "기울기가 $\\frac{1}{2}$이 되도록 점 $(-2, 3)$에서 오른쪽으로 2, 위로 1 간 $(0, 4)$에 손잡이를 놓아요. 이 직선은 $y = \\frac{1}{2}x + 4$이고, $y$절편이 달라 $l$과 평행해요.",
      },
    },
    {
      id: "general-perpendicular",
      title: "일반형에서 수직",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "두 직선 $ax + 2y - 1 = 0$, $3x - y + 4 = 0$이 수직일 때, $a$의 값은 얼마일까요? (분수로 답해도 돼요.)",
        answer: 2 / 3,
        hints: ["두 직선의 기울기는 각각 $-\\frac{a}{2}$, $3$이에요.", "$-\\frac{a}{2} \\times 3 = -1$을 풀어요."],
        explain: "앞 직선은 $y = -\\frac{a}{2}x + \\frac{1}{2}$, 뒤 직선은 $y = 3x + 4$예요. $-\\frac{a}{2} \\times 3 = -1$에서 $a = \\frac{2}{3}$이에요.",
      },
    },
    {
      id: "perpendicular-bisector",
      title: "선분의 수직이등분선",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "두 점 $\\mathrm{A}(-1, 2)$, $\\mathrm{B}(3, 4)$를 이은 선분 AB의 수직이등분선의 $y$절편은 얼마일까요?",
        answer: 5,
        hints: ["수직이등분선은 선분 AB의 중점을 지나요.", "직선 AB의 기울기를 구해 수직인 직선의 기울기를 찾아요."],
        explain: "선분 AB의 중점은 $\\left(\\frac{-1 + 3}{2}, \\frac{2 + 4}{2}\\right) = (1, 3)$이에요. 직선 AB의 기울기는 $\\frac{4 - 2}{3 - (-1)} = \\frac{1}{2}$이니 수직인 직선의 기울기는 $-2$예요. $y - 3 = -2(x - 1)$에서 $y = -2x + 5$이고, $y$절편은 5예요.",
      },
    },
  ],
};

export default lesson;
