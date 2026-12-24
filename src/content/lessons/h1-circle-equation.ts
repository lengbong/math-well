/**
 * 원의 방정식(고1 공통수학2, 원의 방정식).
 * 레슨 내내 쓰는 그림: "말뚝에 묶인 줄". 중심 = 말뚝, 반지름 = 줄의 길이.
 * 줄이 팽팽한 자리를 모으면 원이 되고, 그 자리까지의 거리는 두 점 사이의 거리처럼 계단으로 잰다
 * (주황 가로 = x − a, 보라 세로 = y − b, 초록 줄 = r). 그래서 (주황)² + (보라)² = (초록)².
 * 위젯: CircleEqTether(probe: 점 P로 줄이 팽팽한 자리 찾기 / build: 말뚝과 줄로 원 만들고 식 읽기, 펼친 꼴)
 * 복습 위젯: PerfectSquareCompleter(완전제곱식 타일)
 */
import type { Lesson } from "@/content/types";
import type { CircleEqTetherState } from "@/widgets/CircleEqTether";

const st = (s: unknown): CircleEqTetherState | null => (s && typeof s === "object" && "where" in s && "found" in s ? (s as CircleEqTetherState) : null);

const lesson: Lesson = {
  conceptId: "h1-circle-equation",

  hook: {
    title: "말뚝에 묶인 염소",
    comic: [
      {
        scene: "park",
        narration: "체험 농장에서",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised" }],
        prop: { item: "flag", label: "말뚝" },
        lines: [
          { who: "doyun", text: "저 염소는 말뚝에 5 m 줄로 묶여 있대." },
          { who: "junho", text: "멀리 있는 풀이 더 맛있나? 줄을 끝까지 팽팽하게 당겨!" },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "harin", pose: "point" }, { who: "minseo" }],
        prop: { item: "paper", label: "가로 3 m, 세로 2 m" },
        lines: [
          { who: "harin", text: "가로랑 세로를 더해 5 m면 팽팽하겠지? 다 이으면 마름모야." },
          { who: "minseo", text: "난 거기 서면 줄이 남을 것 같은데. 비스듬히 가잖아." },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "harin", mood: "thinking" }],
        lines: [{ who: "junho", text: "내가 염소 해 볼게! 팽팽한 자리를 다 찍으면 무슨 모양일까?" }],
      },
    ],
    md: "아래 그림에서 점 P가 염소이고, 격자 한 칸은 1 m예요. 줄이 딱 팽팽한 자리를 찾을 때마다 초록 발자국이 남으니, 여러 개 찍어 모양을 짐작해 보세요.",
    widget: { widget: "CircleEqTether", params: { mode: "probe", r: 5, hideCircle: true, P: [1, 2] } },
  },

  steps: [
    {
      id: "taut-rope",
      title: "줄이 팽팽한 자리 모으기",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "점 P를 끌면 말뚝에서 P까지 **주황 가로 계단**과 **보라 세로 계단**이 그려져요. 빨간 점선이 보이면 줄이 모자란 거고, 초록 점선이 남으면 줄이 남는 거예요. 줄이 딱 팽팽한 자리를 **8군데 이상** 찾아 발자국을 남겨 보세요. 다 찾은 뒤 '원 그려 보기'를 켜 봐요.",
            widget: "CircleEqTether",
            params: { mode: "probe", r: 5, hideCircle: true, P: [1, 2] },
            goal: (s) => {
              const t = st(s);
              return !!t && t.mode === "probe" && t.found >= 8;
            },
            hints: [
              "가로 3, 세로 4인 계단이면 줄이 팽팽해요. 오른쪽 위, 왼쪽 위, 아래쪽으로도 같은 계단을 만들 수 있어요.",
              "가로 4, 세로 3도 돼요. 가로 5, 세로 0(축 위)도 돼요.",
            ],
            explain: "(3, 4), (4, 3), (5, 0), (0, 5)와 부호만 다른 점까지 모두 **12군데**예요. 이 점들은 모두 말뚝에서 5만큼 떨어져 있고, 이으면 반지름이 5인 **원**이 돼요.",
          },
        },
        {
          type: "text",
          md: `방금 찾은 발자국 하나를 보면, 주황 가로 3칸과 보라 세로 4칸이 직각으로 만나요. 그러면 초록 줄은 직각삼각형의 빗변이라 **피타고라스 정리**(중2: 직각삼각형에서 두 변의 제곱을 더하면 빗변의 제곱)로 길이를 구해요. $3^2 + 4^2 = 9 + 16 = 25 = 5^2$이니 줄의 길이는 5예요.

발자국은 모두 말뚝 O에서 **같은 거리 5**만큼 떨어져 있어요. 중학교에서 배운 원의 뜻 그대로예요. 원은 한 점(중심)에서 같은 거리에 있는 점을 모두 모은 것이에요.`,
        },
        {
          type: "callout",
          tone: "idea",
          title: "원 = 줄이 팽팽한 자리 전부",
          md: "말뚝(중심)에서 줄의 길이(반지름)만큼 떨어진 점을 **모두** 모으면 원이에요. 어떤 점이 원 위에 있는지 알고 싶으면, 그 점까지 계단을 그려 줄의 길이와 비교하면 돼요.",
        },
      ],
    },
    {
      id: "stairs",
      title: "계단으로 쓰는 원의 식",
      blocks: [
        {
          type: "widget",
          widget: "CircleEqTether",
          params: { mode: "probe", r: 5, P: [-3, -2] },
          caption: "P를 원 안, 원 위, 원 밖에 놓아 보세요. 값 표시줄의 '더하면'이 25보다 작을 때, 같을 때, 클 때는 각각 어디인가요?",
        },
        {
          type: "text",
          md: `말뚝이 원점 O에 있으면, 점 P$(x, y)$까지의 계단은 **주황 가로 $x$칸**, **보라 세로 $y$칸**이에요(왼쪽이나 아래로 가면 음수지만, 제곱하면 양수가 돼요).

줄이 팽팽하다는 말을 식으로 쓰면 (주황)² + (보라)² = (초록 줄)²이에요. 반지름이 $r$이면`,
        },
        { type: "math", tex: "x^2 + y^2 = r^2" },
        {
          type: "text",
          md: "이 식을 **원의 방정식**이라고 해요. 원 위의 점은 모두 이 식을 만족하고, 이 식을 만족하는 점은 모두 원 위에 있어요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "원 $x^2 + y^2 = 25$ 위에 있는 점은 어느 것일까요?",
            choices: ["$(3, -4)$", "$(2, 4)$", "$(5, 5)$", "$(1, 4)$"],
            answer: 0,
            hints: ["가로², 세로²을 더해서 25가 되는지 확인해요.", "$(-4)^2$은 $16$이에요. 음수도 제곱하면 양수예요."],
            explain: "$3^2 + (-4)^2 = 9 + 16 = 25$이니 $(3, -4)$는 원 위에 있어요. 나머지는 $4 + 16 = 20$, $25 + 25 = 50$, $1 + 16 = 17$이라 25가 아니에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "아래로 4칸도 길이는 4",
          md: "세로가 아래로 4칸이면 $y = -4$예요. 거리는 음수가 아니지만, $(-4)^2 = 16 = 4^2$이라 식에는 그대로 넣어도 돼요. 제곱이 부호를 지워 줘요.",
        },
      ],
    },
    {
      id: "move-stake",
      title: "말뚝을 옮기면",
      blocks: [
        {
          type: "widget",
          widget: "CircleEqTether",
          params: { mode: "probe", r: 5, center: [2, 1], P: [3, 3], view: [-4, 9, -5, 7] },
          caption: "말뚝이 C(2, 1)로 옮겨졌어요. P를 (5, 5)에 놓아 보세요. 주황 가로와 보라 세로는 각각 몇 칸인가요?",
        },
        {
          type: "anim",
          anim: "H1CircleStakeStairs",
          caption: "계단이 말뚝에서 시작할 때, 점의 좌표에서 무엇을 빼야 가로와 세로가 되는지 보세요.",
        },
        {
          type: "check",
          key: "move-stake.see",
          question: {
            kind: "choice",
            prompt: "줄은 5 그대로 두고 말뚝만 $(4, 2)$로 옮겨 박았어요. 이제 줄이 딱 팽팽해지는 점은 어느 것일까요?",
            choices: ["$(3, 4)$", "$(7, 4)$", "$(9, 7)$", "$(8, 5)$"],
            answer: 3,
            hints: ["점의 좌표에서 말뚝의 좌표를 빼면 계단의 가로와 세로예요.", "가로와 세로를 제곱해 더해서 $5^2$이 되는 점을 찾아요."],
            explain: "말뚝에서 $(8, 5)$까지 가로 $8 - 4 = 4$, 세로 $5 - 2 = 3$이고 $4^2 + 3^2 = 5^2$이에요. $(3, 4)$는 말뚝이 원점에 있을 때 팽팽한 자리예요. $(7, 4)$까지는 가로 3, 세로 2라 줄이 남아요.",
          },
        },
        {
          type: "text",
          md: `다시 말뚝이 C$(2, 1)$에 있는 그림이에요. 계단은 원점이 아니라 **말뚝에서** 시작하니까, P$(x, y)$까지 주황 가로는 $x - 2$칸, 보라 세로는 $y - 1$칸이에요. 값 표시줄의 $(5 - 2)^2$, $(5 - 1)^2$이 바로 그거예요.

그래서 중심이 $(a, b)$, 반지름이 $r$인 원은 이렇게 써요. 주황 덩이 $(x - a)^2$, 보라 덩이 $(y - b)^2$, 초록 $r^2$이에요.`,
        },
        { type: "math", tex: "(x - a)^2 + (y - b)^2 = r^2" },
        {
          type: "check",
          key: "move-stake.3",
          question: {
            kind: "numeric",
            prompt: "중심이 $(2, 1)$, 반지름이 5인 원이 점 $(5, k)$를 지나요. $k$가 양수일 때 $k$의 값은 얼마일까요?",
            answer: 5,
            hints: [
              "주황 가로는 $5 - 2 = 3$칸이에요. 줄이 5이면 보라 세로는 몇 칸이어야 하나요?",
              "$3^2 + (k - 1)^2 = 25$, 곧 $(k - 1)^2 = 16$이에요.",
            ],
            explain: "$(5 - 2)^2 + (k - 1)^2 = 25$에서 $(k - 1)^2 = 16$, $k - 1 = 4$ 또는 $-4$예요. $k = 5$ 또는 $k = -3$이고, 양수는 $k = 5$예요. 위 그림에서 P를 (5, 5)에 놓으면 줄이 팽팽해요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "원의 방정식(표준형)",
          md: "중심이 $(a, b)$이고 반지름이 $r$인 원: $(x - a)^2 + (y - b)^2 = r^2$\n특히 중심이 원점이면 $x^2 + y^2 = r^2$",
        },
      ],
    },
    {
      id: "read-equation",
      title: "식을 보고 원 그리기",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "이번에는 거꾸로 해 봐요. 말뚝 C를 끌면 **내 원**의 주황·보라 숫자가, 줄을 바꾸면 초록 숫자가 바뀌어요. **목표** 식과 같은 색끼리 맞춰서 원 $(x + 2)^2 + (y - 1)^2 = 9$를 만들어 보세요.",
            widget: "CircleEqTether",
            params: { mode: "build", center: [1, -2], r: 2, target: [-2, 1, 3] },
            goal: (s) => {
              const t = st(s);
              return !!t && t.mode === "build" && t.match;
            },
            hints: [
              "$x + 2$는 $x - (-2)$예요. 주황 덩이 안의 수는 중심의 $x$좌표와 부호가 반대예요.",
              "오른쪽의 9는 $r^2$이에요. 제곱해서 9가 되는 양수는 무엇인가요?",
            ],
            explain: "$(x + 2)^2 = (x - (-2))^2$이니 중심의 $x$좌표는 $-2$, $(y - 1)^2$이니 $y$좌표는 $1$이에요. $r^2 = 9$이니 반지름은 3이에요. 중심 $(-2, 1)$, 반지름 3인 원이에요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "원 $(x + 1)^2 + (y - 4)^2 = 7$의 중심과 반지름은 무엇일까요?",
            choices: ["중심 $(-1, 4)$, 반지름 $\\sqrt{7}$", "중심 $(1, -4)$, 반지름 $\\sqrt{7}$", "중심 $(-1, 4)$, 반지름 $7$", "중심 $(1, -4)$, 반지름 $49$"],
            answer: 0,
            hints: ["괄호 안의 수와 중심의 좌표는 부호가 반대예요.", "오른쪽 7은 반지름이 아니라 반지름의 **제곱**이에요."],
            explain: "$x + 1 = x - (-1)$, $y - 4$이니 중심은 $(-1, 4)$예요. $r^2 = 7$이니 반지름은 $\\sqrt{7}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "부호와 제곱, 두 가지 함정",
          md: "- $(x + 2)^2$을 보고 중심의 $x$좌표를 $+2$라고 하기 → 실제로는 $-2$예요. 계단의 가로는 늘 '$x$ **빼기** 말뚝 자리'예요.\n- 오른쪽 수를 반지름이라고 하기 → 오른쪽은 $r^2$이에요. $= 9$이면 반지름은 3이에요.",
        },
      ],
    },
    {
      id: "unfold",
      title: "펼쳐진 식에서 말뚝 찾기",
      blocks: [
        {
          type: "widget",
          widget: "CircleEqTether",
          params: { mode: "build", center: [1, 0], r: 3, form: "general" },
          caption: "이번엔 식을 괄호 없이 펼친 꼴로 보여 줘요. 말뚝을 오른쪽으로 한 칸씩 옮길 때 주황 x항의 수는 어떻게 바뀌나요?",
        },
        {
          type: "text",
          md: `괄호를 풀면 $(x - a)^2 = x^2 - 2ax + a^2$이에요. 그래서 펼친 식의 **주황 $x$항의 수는 말뚝 $x$좌표의 $-2$배**, 보라 $y$항도 똑같아요. 말뚝이 $x = 1$이면 $-2x$, $x = 2$이면 $-4x$예요.

거꾸로, 펼친 식을 받으면 **완전제곱식**(중3)으로 다시 묶어 말뚝을 찾아요. $x^2 + y^2 - 4x + 6y - 3 = 0$을 해 볼게요.`,
        },
        { type: "math", tex: "x^2 - 4x = (x - 2)^2 - 4" },
        { type: "math", tex: "y^2 + 6y = (y + 3)^2 - 9" },
        { type: "math", tex: "(x - 2)^2 + (y + 3)^2 = 16" },
        {
          type: "text",
          md: "세 줄째는 $-4 - 9 - 3$을 오른쪽으로 넘긴 거예요. 말뚝은 $(2, -3)$, 줄은 $\\sqrt{16} = 4$예요.",
        },
        {
          type: "reveal",
          label: "중3 복습: x² + 6x를 정사각형으로 묶기",
          blocks: [
            { type: "widget", widget: "PerfectSquareCompleter", params: { b: 6, c: 0 }, caption: "x 막대 6개를 두 변에 3개씩 나눠 붙이면 모서리에 1 타일이 몇 개 필요한가요?" },
            { type: "text", md: "모서리에 $3 \\times 3 = 9$개가 비어요. 그래서 $x^2 + 6x = (x + 3)^2 - 9$예요. $x$의 계수를 **반으로 나눠 제곱**한 만큼 더했다 빼면 돼요." },
          ],
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "원 $x^2 + y^2 - 6x + 2y + 6 = 0$의 반지름은 얼마일까요?",
            answer: 2,
            hints: ["$x^2 - 6x = (x - 3)^2 - 9$, $y^2 + 2y = (y + 1)^2 - 1$이에요.", "$(x - 3)^2 + (y + 1)^2 = 9 + 1 - 6$이에요."],
            explain: "$(x - 3)^2 - 9 + (y + 1)^2 - 1 + 6 = 0$이니 $(x - 3)^2 + (y + 1)^2 = 4$예요. 중심은 $(3, -1)$, 반지름은 $\\sqrt{4} = 2$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "펼친 꼴: x² + y² + Ax + By + C = 0",
          md: "$x$항, $y$항을 완전제곱식으로 묶어 $(x - a)^2 + (y - b)^2 = r^2$ 꼴로 바꾸면 중심과 반지름이 보여요. 지름길: 중심의 좌표는 **$x$항, $y$항의 수를 반으로 나누고 부호를 바꾼 것**이에요.\n(여기서 $A$, $B$, $C$는 그냥 수를 부르는 이름이에요. 말뚝 C와는 상관없어요.)",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-no-root",
      question: "거리는 루트(√)로 구했는데, 원의 방정식에는 왜 루트가 없어요?",
      answer: [
        {
          type: "text",
          md: "말뚝 $(a, b)$에서 점 $(x, y)$까지의 거리는 $\\sqrt{(x - a)^2 + (y - b)^2}$이고, 이게 $r$과 같아야 해요. 양쪽을 **제곱**하면 루트가 벗겨져서 $(x - a)^2 + (y - b)^2 = r^2$이 돼요. 그림으로 말하면 '줄의 길이를 비교하는 대신, 계단 위 정사각형의 넓이를 비교'한 거예요.",
        },
      ],
      children: [
        {
          id: "why-square-safe",
          question: "양쪽을 제곱해도 뜻이 안 바뀌어요?",
          answer: [
            {
              type: "text",
              md: "거리와 반지름은 둘 다 0 이상인 수예요. 0 이상인 두 수는 '같다'와 '제곱이 같다'가 똑같은 말이에요. 예를 들어 제곱이 25인 0 이상의 수는 5 하나뿐이에요. 음수까지 생각하면 $-5$도 있지만, 길이는 음수가 될 수 없어요.",
            },
          ],
          leadsTo: "m3-square-root",
        },
        {
          id: "why-pythagoras",
          question: "거리는 왜 계단과 피타고라스 정리로 구해요?",
          answer: [
            {
              type: "text",
              md: "가로 계단과 세로 계단은 직각으로 만나요. 그래서 두 점을 잇는 선분은 직각삼각형의 빗변이 되고, 빗변의 길이는 피타고라스 정리로 구해요. 이것이 두 점 사이의 거리 공식이에요.",
            },
          ],
          leadsTo: "h1-distance-points",
        },
      ],
    },
    {
      id: "why-opposite-sign",
      question: "(x + 2)²인데 왜 중심의 x좌표가 −2예요? +2 아니에요?",
      answer: [
        {
          type: "text",
          md: "주황 가로는 언제나 '**점의 $x$좌표 빼기 말뚝의 $x$좌표**'예요. 말뚝이 $x = -2$에 있으면 가로는 $x - (-2)$이고, 이것을 정리하면 $x + 2$예요. 그래서 식에 $+2$가 보이면 말뚝은 $-2$에 있어요. 점 $x = 1$을 넣어 보면 $1 + 2 = 3$으로, 말뚝 $-2$에서 1까지 정말 3칸이에요.",
        },
      ],
      children: [
        {
          id: "why-minus-negative",
          question: "빼기 음수는 왜 더하기가 돼요?",
          answer: [
            {
              type: "text",
              md: "$x - (-2)$는 '$x$와 $-2$ 사이의 칸 수'예요. 수직선에서 $-2$에서 0까지 2칸, 0에서 $x$까지 $x$칸이니 모두 $x + 2$칸이에요. 음수를 빼는 것은 그만큼 거리를 더하는 것과 같아요.",
            },
          ],
          leadsTo: "m1-integer-add-sub",
        },
      ],
    },
    {
      id: "why-always-circle",
      question: "x² + y² + Ax + By + C = 0 꼴이면 언제나 원이에요?",
      answer: [
        {
          type: "text",
          md: "아니에요. 완전제곱식으로 묶어 $(x - a)^2 + (y - b)^2 = k$가 됐을 때 오른쪽 $k$를 봐요.\n\n- $k > 0$이면 반지름 $\\sqrt{k}$인 원\n- $k = 0$이면 말뚝 한 점뿐(줄의 길이가 0)\n- $k < 0$이면 아무 점도 없어요(제곱의 합은 음수가 될 수 없으니까)\n\n예를 들어 $x^2 + y^2 - 2x + 5 = 0$은 $(x - 1)^2 + y^2 = -4$라서 그림이 없어요.",
        },
      ],
      children: [
        {
          id: "why-complete-square",
          question: "완전제곱식으로 묶는 걸 다시 알고 싶어요",
          answer: [
            {
              type: "text",
              md: "$x^2 + 6x$에 $(6 \\div 2)^2 = 9$를 더하면 $(x + 3)^2$이 돼요. 넓이로 보면 $x^2$ 정사각형 두 변에 막대 3개씩을 붙이고 모서리 $3 \\times 3$칸을 채운 것이에요. 더한 9는 다시 빼서 식의 값을 그대로 둬요: $x^2 + 6x = (x + 3)^2 - 9$.",
            },
          ],
          leadsTo: "m3-perfect-square",
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 원의 방정식은 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "'어떤 곳에서 거리가 얼마인 곳'은 모두 원이에요. 휴대폰이나 내비게이션은 기지국·위성까지의 **거리**를 재서 위치를 찾아요. 거리 하나가 정해지면 내 위치는 그 기지국을 중심으로 하는 원 위에 있고, 원 몇 개가 함께 지나는 점이 내 위치예요.\n\n게임에서도 써요. 공(중심 $(a, b)$, 반지름 $r$)에 총알 $(x, y)$이 맞았는지는 $(x - a)^2 + (y - b)^2 \\le r^2$인지만 보면 돼요. 루트를 계산하지 않아서 빨라요.",
        },
      ],
      children: [
        {
          id: "why-circles-meet",
          question: "원 두 개가 함께 지나는 점은 몇 개나 돼요?",
          answer: [
            {
              type: "text",
              md: "두 원은 많아야 두 점에서 만나요. 그래서 기지국 두 곳만으로는 후보가 두 곳 남고, 세 번째 기지국까지의 거리로 하나를 골라요. 두 원의 교점을 구할 때도 두 점 사이의 거리 공식이 바탕이에요.",
            },
          ],
          leadsTo: "h1-distance-points",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "center-radius",
      title: "식에서 중심과 반지름 읽기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "원 $(x - 3)^2 + (y + 1)^2 = 16$의 중심과 반지름은 무엇일까요?",
        choices: ["중심 $(3, -1)$, 반지름 $4$", "중심 $(-3, 1)$, 반지름 $4$", "중심 $(3, -1)$, 반지름 $16$", "중심 $(3, 1)$, 반지름 $4$"],
        answer: 0,
        hints: ["주황 덩이 $(x - 3)^2$은 말뚝이 $x = 3$에 있다는 뜻이에요. 보라 덩이 $(y + 1)^2$은요?", "16은 반지름의 제곱이에요."],
        explain: "$(x - 3)^2$이니 $x$좌표 3, $(y + 1)^2 = (y - (-1))^2$이니 $y$좌표 $-1$이에요. $r^2 = 16$이니 반지름은 4예요.",
      },
    },
    {
      id: "through-point",
      title: "지나는 점으로 반지름 구하기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "중심이 $(1, 2)$인 원이 점 $(4, 6)$을 지나요. 이 원의 반지름은 얼마일까요?",
        answer: 5,
        hints: ["말뚝 $(1, 2)$에서 $(4, 6)$까지 계단을 그려요. 가로와 세로는 각각 몇 칸인가요?"],
        explain: "가로 $4 - 1 = 3$칸, 세로 $6 - 2 = 4$칸이에요. $3^2 + 4^2 = 25$이니 반지름은 $\\sqrt{25} = 5$예요.",
      },
    },
    {
      id: "unfold-radius",
      title: "펼친 식의 반지름",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "원 $x^2 + y^2 + 8x - 2y + 8 = 0$의 반지름은 얼마일까요?",
        answer: 3,
        hints: ["$x^2 + 8x = (x + 4)^2 - 16$이에요. $y^2 - 2y$도 같은 방법으로 묶어요.", "묶고 남은 수들을 모두 오른쪽으로 넘겨요."],
        explain: "$(x + 4)^2 - 16 + (y - 1)^2 - 1 + 8 = 0$이니 $(x + 4)^2 + (y - 1)^2 = 9$예요. 중심은 $(-4, 1)$, 반지름은 3이에요.",
      },
    },
    {
      id: "build-general",
      title: "펼친 식을 보고 원 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "말뚝과 줄을 움직여 목표 원 $x^2 + y^2 + 2x - 4y - 4 = 0$을 만들어 보세요.",
        widget: "CircleEqTether",
        params: { mode: "build", center: [2, -1], r: 2, target: [-1, 2, 3], form: "general" },
        goal: (s) => {
          const t = st(s);
          return !!t && t.mode === "build" && t.match;
        },
        hints: [
          "주황 $x$항의 수는 말뚝 $x$좌표의 $-2$배예요. $+2x$이면 말뚝의 $x$좌표는?",
          "중심을 맞춘 다음, 상수항 $-4$가 되도록 줄의 길이를 바꿔 봐요.",
        ],
        explain: "$(x + 1)^2 - 1 + (y - 2)^2 - 4 - 4 = 0$이니 $(x + 1)^2 + (y - 2)^2 = 9$예요. 말뚝 $(-1, 2)$, 줄 3이에요.",
      },
    },
    {
      id: "center-on-axis",
      title: "x축 위의 말뚝",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "중심이 $x$축 위에 있고 두 점 A$(1, 3)$, B$(5, 1)$을 지나는 원이 있어요. 이 원의 반지름의 **제곱**은 얼마일까요?",
        figure: {
          anim: "H1FigCircleLines",
          params: { mode: "centerOnAxis" },
          alt: "가로로 놓인 x축 위에 중심이 있는 원이에요. 원의 위쪽에 점 A(1, 3), 오른쪽에 점 B(5, 1)이 있고, 중심에서 왼쪽 아래로 그은 반지름에 r이라고 적혀 있어요.",
        },
        answer: 10,
        hints: [
          "중심을 $(c, 0)$이라 하면, 중심에서 A까지의 줄과 B까지의 줄은 길이가 같아요.",
          "$(1 - c)^2 + 3^2 = (5 - c)^2 + 1^2$을 풀어 봐요. $c^2$은 양쪽에서 지워져요.",
        ],
        explain: "$(1 - c)^2 + 9 = (5 - c)^2 + 1$에서 $10 - 2c = 26 - 10c$, $8c = 16$, $c = 2$예요. 중심 $(2, 0)$에서 A까지 $(1 - 2)^2 + 3^2 = 10$이니 $r^2 = 10$이에요. B로 확인하면 $3^2 + 1^2 = 10$으로 같아요.",
      },
    },
    {
      id: "touch-both-axes",
      title: "두 축에 닿는 원",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "중심이 제1사분면에 있고, $x$축과 $y$축에 모두 **접하면서**(딱 한 점에서만 닿으면서) 점 $(2, 1)$을 지나는 원은 두 개예요. 두 원의 반지름의 합은 얼마일까요?",
        answer: 6,
        hints: [
          "$x$축에 딱 닿으려면 말뚝에서 $x$축까지 거리(말뚝의 높이)가 줄의 길이와 같아야 해요. $y$축도 마찬가지예요.",
          "그래서 중심은 $(r, r)$이에요. $(2 - r)^2 + (1 - r)^2 = r^2$을 정리해 봐요.",
        ],
        explain: "중심이 $(r, r)$이니 $(2 - r)^2 + (1 - r)^2 = r^2$, 곧 $r^2 - 6r + 5 = 0$, $(r - 1)(r - 5) = 0$이에요. 반지름은 1 또는 5이고 합은 6이에요. 확인: 중심 $(1, 1)$에서 $(2, 1)$까지 1, 중심 $(5, 5)$에서 $(2, 1)$까지 $\\sqrt{9 + 16} = 5$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "park",
      actors: [{ who: "harin", mood: "surprised" }, { who: "minseo", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "가로² + 세로² = 줄²" },
      lines: [
        { who: "harin", text: "가로 3 m, 세로 2 m에서는 줄이 남았어. 그냥 더하는 게 아니네!" },
        { who: "minseo", text: "줄은 계단의 빗변이니까, 제곱해서 더해야 해." },
      ],
    },
    {
      scene: "park",
      actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "doyun", mood: "proud" }],
      prop: { item: "flag", label: "말뚝" },
      lines: [
        { who: "junho", text: "내 발자국을 다 모으니까 말뚝이 중심인 원이야!" },
        { who: "doyun", text: "말뚝을 원점에 두면 식은 $x^2 + y^2 = 5^2$이네." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H1CircleStakeStairs" },
    tex: "(x - a)^2 + (y - b)^2 = r^2",
    line: "원 위의 점은 말뚝에서 그린 계단의 가로²\u00a0+\u00a0세로²이 늘 줄²과 같아요.",
  },
};

export default lesson;
