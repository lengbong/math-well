/**
 * 원과 직선의 위치 관계(고1 공통수학2).
 * 위젯: CircleLineDistance(직선을 기울이고 옮기며 d와 r, 판별식 D를 견주고, 원 위의 점에서의 접선을 본다),
 *       CircleTangentTouch(중3 되짚기: 직선을 옮겨 접하는 순간 찾기)
 */
import type { Lesson } from "@/content/types";
import type { CircleLineDistanceState } from "@/widgets/CircleLineDistance";

const cd = (s: unknown): CircleLineDistanceState | null => (s && typeof s === "object" && "tangent" in s && "passes" in s ? (s as CircleLineDistanceState) : null);

const lesson: Lesson = {
  conceptId: "h1-circle-line",

  hook: {
    title: "레이더에 잡힐까?",
    md: `섬에 있는 레이더는 둘레 4 km 안의 배를 찾아내요. 배 한 척이 곧은 항로를 따라 섬 근처를 지나가요. 이 배는 레이더에 잡힐까요, 스치듯 지나갈까요, 아예 안 잡힐까요?

섬을 원점, 레이더가 닿는 범위를 원, 항로를 직선으로 놓았어요. y축 위의 점을 끌어 항로를 옮겨 보세요. 원과 직선이 만나는 점의 개수는 **무엇과 무엇을 견주면** 알 수 있을까요?`,
    widget: { widget: "CircleLineDistance", params: { mode: "line", r2: 16, m: 0.75, n: 6.5, show: "distance", lock: ["m"] } },
  },

  steps: [
    {
      id: "recall",
      title: "중학교에서 본 세 가지 경우",
      blocks: [
        {
          type: "text",
          md: "원과 직선의 위치 관계는 중학교에서 그림으로 살펴봤어요. 점 H를 끌어 직선을 옮기며 만나는 점의 개수가 바뀌는 순간을 다시 찾아보세요.",
        },
        {
          type: "widget",
          widget: "CircleTangentTouch",
          params: { mode: "slide", h: 1.5 },
          caption: "만나는 점이 2개에서 1개로 바뀌는 순간, 중심과 직선 사이의 거리는 반지름과 어떤가요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "반지름의 길이가 6인 원의 중심에서 직선 $l$까지의 거리가 4예요. 원과 직선 $l$이 만나는 점은 몇 개일까요?",
            choices: ["0개", "1개", "2개", "알 수 없어요"],
            answer: 2,
            hints: ["거리 4와 반지름 6 가운데 어느 쪽이 큰가요?"],
            explain: "중심과 직선 사이의 거리가 반지름보다 짧으니 직선이 원 안쪽을 지나요. 서로 다른 두 점에서 만나요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "거리로 보는 위치 관계",
          md: `반지름의 길이를 $r$, 원의 중심과 직선 사이의 거리를 $d$라고 하면

- $d < r$: 서로 다른 두 점에서 만나요
- $d = r$: 한 점에서 만나요(접해요)
- $d > r$: 만나지 않아요`,
        },
      ],
    },
    {
      id: "distance",
      title: "좌표에서 d를 계산해요",
      blocks: [
        {
          type: "text",
          md: "좌표평면에서는 $d$를 눈으로 재지 않고 계산해요. 점 $(x_1, y_1)$과 직선 $ax + by + c = 0$ 사이의 거리는 앞에서 배운 공식으로 구해요.",
        },
        { type: "math", tex: "d = \\frac{|ax_1 + by_1 + c|}{\\sqrt{a^2 + b^2}}" },
        {
          type: "text",
          md: "원 $x^2 + y^2 = 16$과 기울기가 $\\frac{3}{4}$인 직선이에요. 직선을 옮길 때마다 위젯이 일반형과 $d$를 다시 계산해요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "y축 위의 점을 끌어 직선이 원에 **접하게** 만들어 보세요. 그때 $d$와 $r$을 확인해요.",
            widget: "CircleLineDistance",
            params: { mode: "line", r2: 16, m: 0.75, n: 6.5, show: "distance", lock: ["m"] },
            goal: (s) => {
              const t = cd(s);
              return !!t && t.mode === "line" && t.tangent;
            },
            hints: ["$d$가 반지름 4와 같아지는 자리를 찾아요.", "직선이 $3x - 4y + c = 0$ 꼴일 때 $d = \\frac{|c|}{5}$예요. $c$가 얼마면 4가 되나요?"],
            explain: "y절편이 5이면 직선은 $3x - 4y + 20 = 0$이고 $d = \\frac{20}{\\sqrt{3^2 + 4^2}} = 4 = r$이에요. y절편이 $-5$일 때도 접해요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "원 $(x - 1)^2 + (y - 2)^2 = r^2$이 직선 $3x + 4y + 4 = 0$에 접할 때, 반지름의 길이 $r$은 얼마일까요?",
            answer: 3,
            hints: ["접하면 중심과 직선 사이의 거리가 반지름의 길이와 같아요.", "중심 $(1, 2)$를 거리 공식에 넣어요."],
            explain: "중심 $(1, 2)$와 직선 사이의 거리는 $\\frac{|3 + 8 + 4|}{\\sqrt{9 + 16}} = \\frac{15}{5} = 3$이에요. 접하므로 $r = 3$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "원의 중심의 좌표와 직선의 방정식만 알면 $d$를 계산할 수 있어요. $d$와 $r$을 견주면 그림 없이도 위치 관계가 정해져요.",
        },
      ],
    },
    {
      id: "discriminant",
      title: "식을 연립해서 세는 방법",
      blocks: [
        {
          type: "text",
          md: "만나는 점은 원의 방정식과 직선의 방정식을 **동시에** 만족하는 점이에요. 직선 $y = x + k$를 원 $x^2 + y^2 = 2$에 대입하면 $x$에 대한 이차방정식이 돼요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} x^2 + (x + k)^2 = 2 \\\\ 2x^2 + 2kx + k^2 - 2 = 0 \\end{gathered}",
        },
        {
          type: "text",
          md: "이 방정식의 실근이 교점의 x좌표예요. 그래서 실근의 개수, 곧 **판별식 $D$의 부호**가 교점의 개수를 알려 줘요. 직선을 옮기며 $D$와 $d$를 함께 보세요.",
        },
        {
          type: "widget",
          widget: "CircleLineDistance",
          params: { mode: "line", r2: 2, m: 1, n: 1, show: "both", lock: ["m"], view: 5 },
          caption: "D = 0이 되는 순간 d와 r은 어떤가요? D < 0일 때는요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "원 $x^2 + y^2 = 2$와 직선 $y = x + k$가 서로 다른 두 점에서 만나도록 하는 $k$의 값의 범위는 무엇일까요?",
            choices: ["$k < -2$ 또는 $k > 2$", "$-2 < k < 2$", "$-\\sqrt{2} < k < \\sqrt{2}$", "$k = \\pm 2$"],
            answer: 1,
            hints: ["$2x^2 + 2kx + k^2 - 2 = 0$의 판별식을 구해 보세요.", "$\\frac{D}{4} = k^2 - 2(k^2 - 2)$예요. 이 값이 양수여야 해요."],
            explain: "$\\frac{D}{4} = k^2 - 2(k^2 - 2) = 4 - k^2$이에요. $4 - k^2 > 0$이므로 $-2 < k < 2$예요. 거리로 풀어도 $\\frac{|k|}{\\sqrt{2}} < \\sqrt{2}$에서 같은 답이 나와요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "판별식으로 보는 위치 관계",
          md: `직선의 방정식을 원의 방정식에 대입해 얻은 이차방정식의 판별식을 $D$라고 하면

- $D > 0$: 서로 다른 두 점에서 만나요
- $D = 0$: 한 점에서 만나요(접해요)
- $D < 0$: 만나지 않아요`,
        },
        {
          type: "callout",
          tone: "warn",
          title: "어느 방법을 쓸까",
          md: "두 방법의 결과는 늘 같아요. 원은 중심이 있으니 거리로 푸는 쪽이 계산이 짧을 때가 많아요. 판별식은 대입한 뒤 전개에서 실수하기 쉽지만, 포물선과 직선처럼 중심이 없는 도형에도 쓸 수 있어요.",
        },
      ],
    },
    {
      id: "tangent-slope",
      title: "기울기가 주어진 접선",
      blocks: [
        {
          type: "text",
          md: "원 $x^2 + y^2 = r^2$에 접하고 기울기가 $m$인 직선을 $y = mx + n$, 곧 $mx - y + n = 0$이라고 해요. 접하면 원점과 직선 사이의 거리가 $r$이에요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} \\frac{|n|}{\\sqrt{m^2 + 1}} = r \\\\ n = \\pm r\\sqrt{m^2 + 1} \\end{gathered}",
        },
        {
          type: "widget",
          widget: "CircleLineDistance",
          params: { mode: "line", r2: 5, m: 2, n: 1, show: "distance", lock: ["m"] },
          caption: "원 x² + y² = 5에 접하고 기울기가 2인 직선은 몇 개인가요? y절편은 각각 얼마인가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "원 $x^2 + y^2 = 10$에 접하고 기울기가 3인 직선은 두 개예요. 그중 y절편이 양수인 직선의 y절편은 얼마일까요?",
            answer: 10,
            hints: ["$n = \\pm r\\sqrt{m^2 + 1}$에 $r = \\sqrt{10}$, $m = 3$을 넣어요."],
            explain: "$n = \\pm\\sqrt{10} \\times \\sqrt{3^2 + 1} = \\pm 10$이에요. 두 접선은 $y = 3x + 10$과 $y = 3x - 10$이고, y절편이 양수인 것은 10이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "원 $x^2 + y^2 = r^2$에 접하고 기울기가 $m$인 접선은 $y = mx \\pm r\\sqrt{m^2 + 1}$, 두 개예요. 두 접선은 원을 사이에 두고 평행해요.",
        },
      ],
    },
    {
      id: "tangent-point",
      title: "원 위의 점에서의 접선",
      blocks: [
        {
          type: "text",
          md: "이번에는 접점이 주어진 경우예요. 원 $x^2 + y^2 = 25$ 위의 점 T를 옮기며 접선의 방정식에서 T의 좌표가 어디에 들어가는지 찾아보세요.",
        },
        {
          type: "widget",
          widget: "CircleLineDistance",
          params: { mode: "point", r2: 25, T: [3, 4] },
          caption: "접점의 좌표와 접선의 식의 계수를 견주어 보세요. OT의 기울기와 접선의 기울기를 곱하면 얼마인가요?",
        },
        {
          type: "text",
          md: "접선은 반지름 OT에 수직이에요. OT의 기울기가 $\\frac{y_1}{x_1}$이니 접선의 기울기는 $-\\frac{x_1}{y_1}$이에요. 점 $\\mathrm{T}(x_1, y_1)$을 지나는 직선의 방정식을 세워 정리하고, $x_1^2 + y_1^2 = r^2$을 쓰면 다음과 같아요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} y - y_1 = -\\frac{x_1}{y_1}(x - x_1) \\\\ x_1 x + y_1 y = x_1^2 + y_1^2 = r^2 \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "원 $x^2 + y^2 = 25$ 위의 점 $(-4, 3)$에서의 접선의 방정식은 무엇일까요?",
            choices: ["$4x + 3y = 25$", "$-4x + 3y = 25$", "$3x - 4y = 25$", "$-4x + 3y = 5$"],
            answer: 1,
            hints: ["$x_1 x + y_1 y = r^2$에 $x_1 = -4$, $y_1 = 3$을 넣어요."],
            explain: "$-4x + 3y = 25$예요. 점 $(-4, 3)$을 넣으면 $16 + 9 = 25$로 성립하고, 기울기 $\\frac{4}{3}$는 OT의 기울기 $-\\frac{3}{4}$과 곱해서 $-1$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "원 $x^2 + y^2 = r^2$ 위의 점 $(x_1, y_1)$에서의 접선의 방정식은 $x_1 x + y_1 y = r^2$이에요. 원의 방정식의 $x^2$을 $x_1 x$로, $y^2$을 $y_1 y$로 바꾼 모양이에요.",
        },
        {
          type: "reveal",
          label: "더 알아보기: 원 밖의 점에서 그은 접선",
          blocks: [
            {
              type: "text",
              md: "원 밖의 점 P에서는 접선을 두 개 그을 수 있어요. 접점을 $(x_1, y_1)$로 놓으면 접선은 $x_1 x + y_1 y = r^2$이고, 이 직선이 P를 지나요. 여기에 $x_1^2 + y_1^2 = r^2$을 연립하면 접점이 나와요. 기울기를 $m$으로 놓고 P를 지나는 직선과 중심 사이의 거리가 $r$이라는 조건으로 풀어도 돼요.",
            },
          ],
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-discriminant-counts",
      question: "판별식이 왜 만나는 점의 개수를 알려 줘요?",
      answer: [
        {
          type: "text",
          md: "교점은 두 식을 동시에 만족하는 점이에요. 직선의 식을 원의 식에 대입하면 $y$가 사라지고 $x$에 대한 이차방정식만 남아요. 이 방정식의 **실근 하나가 교점 하나의 x좌표**예요. 직선 위에서는 $x$가 정해지면 $y$도 하나로 정해지니, 실근의 개수가 곧 교점의 개수예요.",
        },
      ],
      children: [
        {
          id: "why-d-sign",
          question: "판별식의 부호로 실근의 개수를 아는 건 왜예요?",
          answer: [
            {
              type: "text",
              md: "근의 공식에서 근호 안에 들어가는 식이 $D = b^2 - 4ac$예요. $D > 0$이면 근호 앞의 $\\pm$ 때문에 서로 다른 두 실근, $D = 0$이면 중근, $D < 0$이면 실근이 없어요.",
            },
          ],
          leadsTo: "h1-discriminant",
        },
      ],
    },
    {
      id: "why-same-result",
      question: "거리로 풀든 판별식으로 풀든 왜 결과가 같아요?",
      answer: [
        {
          type: "text",
          md: "원 $x^2 + y^2 = r^2$과 직선 $y = mx + n$으로 직접 확인할 수 있어요. 대입하면 $(m^2 + 1)x^2 + 2mnx + n^2 - r^2 = 0$이고",
        },
        { type: "math", tex: "\\frac{D}{4} = r^2(m^2 + 1) - n^2" },
        {
          type: "text",
          md: "이에요. 한편 $d^2 = \\frac{n^2}{m^2 + 1}$이니 $\\frac{D}{4} = (m^2 + 1)(r^2 - d^2)$이에요. $m^2 + 1$은 늘 양수라서 $D$의 부호와 $r^2 - d^2$의 부호가 같아요. 곧 $D > 0$은 $d < r$과 같은 말이에요.",
        },
      ],
      children: [
        {
          id: "why-distance-formula",
          question: "점과 직선 사이의 거리 공식은 어디서 나왔어요?",
          answer: [
            {
              type: "text",
              md: "점에서 직선에 내린 수선의 발까지의 길이를 좌표로 계산해 정리한 식이에요. 직선에 수직인 직선의 기울기를 써서 수선의 발을 구하고, 두 점 사이의 거리를 구하면 나와요.",
            },
          ],
          leadsTo: "h1-point-line-distance",
        },
      ],
    },
    {
      id: "why-perpendicular",
      question: "접선은 왜 접점을 지나는 반지름과 수직이에요?",
      answer: [
        {
          type: "text",
          md: "접선 위의 점 가운데 원 위에 있는 것은 접점 하나뿐이고 나머지는 모두 원 밖에 있어요. 그래서 접선 위에서 중심에 가장 가까운 점이 접점이에요. 한 점에서 직선까지 가장 짧은 길은 수선이니, 반지름 OT가 접선에 수직이에요.",
        },
      ],
      children: [
        {
          id: "why-slope-product",
          question: "수직이면 왜 기울기의 곱이 −1이에요?",
          answer: [
            {
              type: "text",
              md: "기울기가 $m$인 직선을 90° 돌리면 가로로 간 만큼과 세로로 간 만큼이 서로 바뀌고 한쪽의 부호가 뒤집혀요. 그래서 수직인 직선의 기울기는 $-\\frac{1}{m}$이고, 곱하면 $-1$이에요.",
            },
          ],
          leadsTo: "h1-parallel-perpendicular",
        },
        {
          id: "why-m3-tangent",
          question: "중학교에서는 어떻게 확인했었죠?",
          answer: [
            {
              type: "text",
              md: "원 위의 점 T를 지나는 직선을 돌리며 다른 교점이 T와 겹치는 순간을 찾았어요. 그때 직선과 반지름이 이루는 각이 90°였어요.",
            },
          ],
          leadsTo: "m3-tangent-line",
        },
      ],
    },
    {
      id: "why-formula-on-axis",
      question: "접점이 축 위에 있어서 기울기를 말할 수 없을 때도 x₁x + y₁y = r²을 써도 돼요?",
      answer: [
        {
          type: "text",
          md: "써도 돼요. 접점이 $(r, 0)$이면 OT는 x축 위에 있고 접선은 y축에 평행한 직선 $x = r$이에요. 공식에 넣어 보면 $r \\cdot x + 0 \\cdot y = r^2$, 곧 $x = r$로 똑같아요. 접점이 $(0, r)$일 때도 $y = r$이 나와요. 유도할 때는 기울기를 썼지만 결과 식은 모든 접점에서 성립해요.",
        },
      ],
      leadsTo: "h1-line-equation",
    },
  ],

  challenges: [
    {
      id: "position-by-distance",
      title: "만날까, 안 만날까",
      level: 1,
      question: {
        kind: "choice",
        prompt: "원 $x^2 + y^2 = 9$와 직선 $y = x + 5$의 위치 관계는 무엇일까요?",
        choices: ["서로 다른 두 점에서 만나요", "한 점에서 만나요(접해요)", "만나지 않아요"],
        answer: 2,
        hints: ["직선을 $x - y + 5 = 0$으로 고치고 원점과의 거리를 구해요.", "$\\frac{5}{\\sqrt{2}}$와 3 가운데 어느 쪽이 큰지는 제곱해서 견줄 수 있어요."],
        explain: "$d = \\frac{|5|}{\\sqrt{1 + 1}} = \\frac{5}{\\sqrt{2}}$이고 $d^2 = 12.5 > 9 = r^2$이에요. $d > r$이므로 만나지 않아요.",
      },
    },
    {
      id: "tangent-at-point",
      title: "접점이 주어진 접선",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "원 $x^2 + y^2 = 25$ 위의 점 $(3, -4)$에서의 접선의 방정식을 $3x + by = 25$로 쓸 때, $b$의 값은 얼마일까요?",
        answer: -4,
        hints: ["$x_1 x + y_1 y = r^2$에서 $y_1$이 $y$의 계수예요."],
        explain: "$x_1 = 3$, $y_1 = -4$이므로 접선은 $3x - 4y = 25$예요. $b = -4$예요.",
      },
    },
    {
      id: "tangent-slope-half",
      title: "기울기를 정해 접하게",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "원 $(x - 2)^2 + (y - 1)^2 = 5$에 접하고 기울기가 $-\\frac{1}{2}$인 직선을 만들어 보세요.",
        widget: "CircleLineDistance",
        params: { mode: "line", center: [2, 1], r2: 5, m: 1, n: 0, show: "distance" },
        goal: (s) => {
          const t = cd(s);
          return !!t && t.mode === "line" && t.m === -0.5 && t.tangent;
        },
        hints: ["먼저 기울기를 $-\\frac{1}{2}$로 맞춰요. 직선은 $x + 2y + c = 0$ 꼴이 돼요.", "중심 $(2, 1)$과의 거리 $\\frac{|4 + c|}{\\sqrt{5}}$가 $\\sqrt{5}$가 되게 해요."],
        explain: "직선을 $x + 2y + c = 0$으로 놓으면 $\\frac{|2 + 2 + c|}{\\sqrt{5}} = \\sqrt{5}$에서 $|4 + c| = 5$, 곧 $c = 1$ 또는 $c = -9$예요. 접선은 $y = -\\frac{1}{2}x - \\frac{1}{2}$과 $y = -\\frac{1}{2}x + \\frac{9}{2}$예요.",
      },
    },
    {
      id: "count-integers",
      title: "두 점에서 만나는 k",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "원 $x^2 + y^2 = 20$과 직선 $y = 2x + k$가 서로 다른 두 점에서 만나도록 하는 **정수** $k$는 모두 몇 개일까요?",
        answer: 19,
        unit: "개",
        hints: ["원점과 직선 $2x - y + k = 0$ 사이의 거리가 $\\sqrt{20}$보다 작아야 해요.", "$\\frac{|k|}{\\sqrt{5}} < \\sqrt{20}$을 정리해요."],
        explain: "$\\frac{|k|}{\\sqrt{5}} < \\sqrt{20}$에서 $|k| < \\sqrt{100} = 10$이에요. $-10 < k < 10$인 정수는 $-9$부터 9까지 19개예요.",
      },
    },
    {
      id: "tangent-from-outside",
      title: "원 밖의 점에서 그은 접선",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "원 $x^2 + y^2 = 25$ 밖의 점 $\\mathrm{P}(7, 1)$에서 원에 그은 접선을 찾아요. 접점 T를 옮겨 접선이 **점 P를 지나게** 해 보세요.",
        widget: "CircleLineDistance",
        params: { mode: "point", r2: 25, T: [0, 5], mark: [7, 1] },
        goal: (s) => {
          const t = cd(s);
          return !!t && t.mode === "point" && t.passes;
        },
        hints: ["접점이 $(x_1, y_1)$이면 접선은 $x_1 x + y_1 y = 25$예요. 이 직선이 $(7, 1)$을 지나려면?", "$7x_1 + y_1 = 25$를 만족하는 원 위의 점을 찾아요."],
        explain: "$7x_1 + y_1 = 25$와 $x_1^2 + y_1^2 = 25$를 함께 만족하는 점은 $(3, 4)$와 $(4, -3)$이에요. 접선은 $3x + 4y = 25$와 $4x - 3y = 25$, 두 개예요.",
      },
    },
    {
      id: "chord-length",
      title: "잘린 현의 길이",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "원 $x^2 + y^2 = 25$와 직선 $3x + 4y - 15 = 0$이 만나는 두 점을 A, B라고 할 때, 현 AB의 길이는 얼마일까요?",
        answer: 8,
        hints: ["교점을 직접 구하지 않아도 돼요. 중심에서 현에 내린 수선은 현을 이등분해요.", "중심과 직선 사이의 거리 $d$, 반지름 $r$, 현의 절반으로 직각삼각형을 만들어요."],
        explain: "$d = \\frac{|-15|}{\\sqrt{9 + 16}} = 3$이에요. 중심에서 현에 내린 수선은 현을 이등분하므로 현의 절반은 $\\sqrt{5^2 - 3^2} = 4$, 현 AB의 길이는 8이에요.",
      },
    },
  ],
};

export default lesson;
