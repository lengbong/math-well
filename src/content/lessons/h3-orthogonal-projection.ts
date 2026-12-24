/**
 * 정사영(고3 기하, 공간도형).
 * 레슨 내내 쓰는 그림: 한낮의 그림자. 빛이 바닥에 수직으로 내리쬘 때(주황 점선) 생기는
 * 그림자(회색)가 정사영이다. 분홍 막대의 그림자 길이 = 막대 × cos θ,
 * 파랑 판의 그림자 넓이 = 판 × cos θ(경첩 방향은 그대로, 경첩에 수직인 방향만 cos θ배).
 * 위젯: H3SpaceShadow(segment / plate), H3SpaceCubeLines(정육면체 속 단면)
 */
import type { Lesson } from "@/content/types";
import type { H3SpaceShadowState } from "@/widgets/H3SpaceShadow";

const st = (s: unknown): H3SpaceShadowState | null => (s && typeof s === "object" && "Sp" in s ? (s as H3SpaceShadowState) : null);

const lesson: Lesson = {
  conceptId: "h3-orthogonal-projection",

  hook: {
    title: "한낮의 그림자",
    md: "아래 그림에서 빛은 위에서 똑바로 내려와요. 분홍 막대를 세웠다 눕혔다 하며 각 $\\theta$에 따라 그림자가 어떻게 바뀌는지 보세요.",
    widget: { widget: "H3SpaceShadow", params: { mode: "segment", theta: 20, cos: false } },
    comic: [
      {
        scene: "sports",
        narration: "해가 머리 위에 온 한낮",
        actors: [{ who: "doyun", mood: "happy" }, { who: "harin" }],
        lines: [
          { who: "doyun", text: "막대를 바닥과 나란히 들면 그림자도 막대랑 길이가 같네." },
          { who: "harin", text: "한쪽 끝을 들어 올리면 그림자가 짧아져." },
        ],
      },
      {
        scene: "sports",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "neutral", pose: "think" }],
        lines: [
          { who: "doyun", text: "$45^\\circ$로 세우면 $90^\\circ$의 반이니까, 그림자도 딱 절반이겠다." },
          { who: "harin", text: "난 절반보다 길 것 같아. 조금 들었을 땐 거의 안 줄던데?" },
        ],
      },
      {
        scene: "sports",
        actors: [{ who: "minseo", mood: "thinking" }],
        lines: [{ who: "minseo", text: "각이 커지면 그림자는 줄어. 막대가 바닥과 이루는 각과 그림자 길이는 어떤 관계일까?" }],
      },
    ],
  },

  steps: [
    {
      id: "what-is",
      title: "정사영: 수직으로 비친 그림자",
      blocks: [
        {
          type: "widget",
          widget: "H3SpaceShadow",
          params: { mode: "segment", theta: 40, cos: false },
          caption: "B에서 주황 점선을 따라 수직으로 내려간 점이 B′이에요. 막대 위의 다른 점들도 이렇게 내려가면 어디에 모일까요?",
        },
        {
          type: "text",
          md: `점 B에서 바닥에 수선을 내렸을 때 그 **수선의 발** B′을 점 B의 바닥 위로의 **정사영**이라고 해요. 수직으로 비친 그림자라는 뜻이에요.

도형의 정사영은 도형 위의 모든 점을 이렇게 내려 얻은 점들의 모임이에요. 막대 AB의 정사영은 바닥 위의 선분 AB′이에요(A는 바닥에 있으니 그대로예요).`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "바닥에 **수직으로** 세운 막대의 바닥 위로의 정사영은 무엇일까요?",
            choices: ["점", "막대와 길이가 같은 선분", "막대보다 긴 선분", "정사영이 생기지 않아요"],
            answer: 0,
            hints: ["위젯에서 $\\theta$를 $90^\\circ$로 올려 보세요.", "막대 위의 모든 점이 수직으로 내려가면 바닥의 같은 곳에 떨어져요."],
            explain: "수직으로 선 막대의 모든 점은 바로 아래의 한 점(밑동)으로 내려가요. 그래서 정사영은 점이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "점 P의 평면 $\\alpha$ 위로의 정사영 = P에서 $\\alpha$에 내린 **수선의 발**. 도형의 정사영 = 도형의 모든 점의 정사영을 모은 것.",
        },
      ],
    },
    {
      id: "length",
      title: "그림자의 길이: cos θ배",
      blocks: [
        {
          type: "widget",
          widget: "H3SpaceShadow",
          params: { mode: "segment", theta: 30 },
          caption: "θ를 30°, 45°, 60°로 바꾸며 '그림자 ÷ 막대'를 보세요. 중3에서 배운 어떤 값과 같나요?",
        },
        {
          type: "text",
          md: `분홍 막대 AB, 회색 그림자 AB′, 주황 점선 BB′은 B′에서 직각인 **직각삼각형**을 만들어요. A에서의 각이 $\\theta$이니, 중3에서 배운 삼각비로

$\\cos\\theta = \\dfrac{\\text{밑변}}{\\text{빗변}} = \\dfrac{AB'}{AB}$

예요. 그래서 그림자 길이는 막대 길이의 $\\cos\\theta$배예요. 이때 $\\theta$를 **직선 AB와 바닥이 이루는 각**이라고 해요. 직선과 그 정사영이 이루는 각이에요.`,
        },
        { type: "math", tex: "\\overline{AB'} = \\overline{AB}\\cos\\theta" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "길이가 10인 선분이 평면과 $60^\\circ$의 각을 이뤄요. 이 선분의 평면 위로의 정사영의 길이는 얼마일까요?",
            answer: 5,
            hints: ["정사영의 길이 = (선분의 길이) $\\times \\cos\\theta$예요.", "$\\cos 60^\\circ = \\frac{1}{2}$이에요."],
            explain: "$10 \\times \\cos 60^\\circ = 10 \\times \\frac{1}{2} = 5$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "선분의 길이 $l$, 평면과 이루는 각 $\\theta$ → 정사영의 길이 $l' = l\\cos\\theta$. ($\\theta = 0^\\circ$이면 그대로, $90^\\circ$이면 점)\n선분의 끝이 평면에 닿지 않아도, 양 끝의 정사영 A′, B′에 대해 $\\overline{A'B'} = \\overline{AB}\\cos\\theta$예요.",
        },
      ],
    },
    {
      id: "area",
      title: "판의 그림자: 넓이도 cos θ배",
      blocks: [
        {
          type: "widget",
          widget: "H3SpaceShadow",
          params: { mode: "plate", theta: 30 },
          caption: "판을 들어 올려 보세요. 그림자의 세로(경첩 방향)와 가로(경첩에 수직인 방향) 중 어느 쪽이 줄어드나요?",
        },
        {
          type: "anim",
          anim: "H3PlateShadow",
          caption: "판의 두 변이 그림자에서 각각 어떻게 되는지, 그리고 원 판은 어떤지 보세요.",
        },
        {
          type: "check",
          key: "area.2",
          question: {
            kind: "numeric",
            prompt: "넓이가 20인 직사각형 판이 바닥과 $60^\\circ$의 각을 이뤄요. 판의 바닥 위로의 정사영의 넓이는 얼마일까요?",
            answer: 10,
            hints: ["정사영의 넓이 = (판의 넓이) $\\times \\cos\\theta$예요."],
            explain: "$20 \\times \\cos 60^\\circ = 20 \\times \\frac{1}{2} = 10$이에요.",
          },
        },
        {
          type: "text",
          md: `그림의 판으로 돌아가요. 직사각형 판이 경첩을 축으로 바닥과 $\\theta$의 각을 이루며 들려 있어요. 이때 $\\theta$는 앞에서 배운 **두 평면이 이루는 각**이에요.

- 경첩 방향의 변(4)은 바닥과 평행해서 그림자도 그대로 4예요.
- 경첩에 수직인 변(3)은 바닥과 $\\theta$를 이루니 그림자는 $3\\cos\\theta$예요.

그래서 그림자 넓이는 $4 \\times 3\\cos\\theta = 12\\cos\\theta$, 판 넓이의 $\\cos\\theta$배예요.`,
        },
        {
          type: "callout",
          tone: "idea",
          md: "경첩 방향은 그대로, 경첩에 수직인 방향만 $\\cos\\theta$배 → 넓이는 $\\cos\\theta$배.",
        },
      ],
    },
    {
      id: "any-shape",
      title: "모양이 달라도 늘 cos θ배",
      blocks: [
        {
          type: "widget",
          widget: "H3SpaceShadow",
          params: { mode: "plate", theta: 45, shape: "triangle", shapes: ["rect", "triangle", "circle"] },
          caption: "판의 모양을 삼각형, 원으로 바꿔 보세요. 'S′ ÷ S'는 모양에 따라 달라지나요?",
        },
        {
          type: "text",
          md: `어떤 모양의 판이든 경첩과 평행하게 **아주 가는 띠**로 잘게 자른다고 생각해 보세요. 띠 하나하나의 길이는 그대로이고 폭만 $\\cos\\theta$배가 돼요. 띠를 모두 모으면 넓이도 $\\cos\\theta$배예요.

원 판의 그림자는 한쪽으로만 눌린 모양, 곧 **타원**이 돼요. 그래도 넓이는 원의 $\\cos\\theta$배예요.`,
        },
        { type: "math", tex: "S' = S\\cos\\theta" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "넓이가 6인 삼각형 판이 바닥과 $30^\\circ$의 각을 이뤄요. 정사영의 넓이는 무엇일까요?",
            choices: ["$3\\sqrt{3}$", "$3$", "$3\\sqrt{2}$", "$6$"],
            answer: 0,
            hints: ["$\\cos 30^\\circ = \\frac{\\sqrt{3}}{2}$이에요."],
            explain: "$6 \\times \\cos 30^\\circ = 6 \\times \\frac{\\sqrt{3}}{2} = 3\\sqrt{3}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "넓이가 $S$인 평면도형이 평면 $\\alpha$와 $\\theta$의 각을 이루면, $\\alpha$ 위로의 정사영의 넓이는 $S' = S\\cos\\theta$.",
        },
      ],
    },
    {
      id: "reverse",
      title: "거꾸로 쓰기: 그림자로 각을 알아내요",
      blocks: [
        {
          type: "widget",
          widget: "H3SpaceCubeLines",
          params: { plane: ["A", "F", "H"], lines: ["AF", "FH", "AH", "BD"], pick: false, shadow: true },
          caption: "'빛 비추기'를 켜서 초록 삼각형 AFH를 아랫면에 수직으로 비춰 보세요. F와 H는 어디로 떨어지나요? 그림자는 어떤 삼각형인가요?",
        },
        {
          type: "text",
          md: `두 평면이 이루는 각을 직접 찾기 어려울 때는 넓이를 써요. $S' = S\\cos\\theta$를 거꾸로 보면

$\\cos\\theta = \\dfrac{S'}{S}$

예요. 한 모서리가 2인 정육면체에서 삼각형 AFH의 세 변은 모두 면의 대각선이라, 한 변이 $2\\sqrt{2}$인 정삼각형이에요. 한 변이 $a$인 정삼각형의 넓이는 $\\frac{\\sqrt{3}}{4}a^2$이니 $S = \\frac{\\sqrt{3}}{4} \\times 8 = 2\\sqrt{3}$이에요. 그림에서 F는 B로, H는 D로 떨어지니 그림자는 삼각형 ABD이고 $S' = \\frac{1}{2} \\times 2 \\times 2 = 2$예요. 그래서 평면 AFH와 아랫면이 이루는 각은 $\\cos\\theta = \\frac{2}{2\\sqrt{3}} = \\frac{\\sqrt{3}}{3}$을 만족해요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "넓이가 8인 도형의 평면 $\\alpha$ 위로의 정사영의 넓이가 4예요. 도형이 있는 평면과 $\\alpha$가 이루는 각은 몇 도일까요?",
            answer: 60,
            unit: "°",
            hints: ["$\\cos\\theta = \\frac{S'}{S}$예요.", "$\\cos\\theta = \\frac{1}{2}$인 예각은요?"],
            explain: "$\\cos\\theta = \\frac{4}{8} = \\frac{1}{2}$이므로 $\\theta = 60^\\circ$예요.",
          },
        },
        {
          type: "callout",
          tone: "story",
          title: "설계도의 평면도",
          md: "건축 설계도의 평면도는 건물을 위에서 수직으로 내려다본 그림, 곧 바닥 위로의 정사영이에요. 기울어진 지붕은 평면도에서 실제보다 작게 그려져요. 거꾸로, 지붕의 실제 넓이는 평면도에서 잰 넓이를 $\\cos\\theta$로 나눠 구할 수 있어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-cos",
      question: "왜 sin이 아니고 cos예요?",
      answer: [
        {
          type: "text",
          md: "막대, 그림자, 수직 점선이 만드는 직각삼각형에서 막대는 빗변, 그림자는 각 $\\theta$에 **붙어 있는** 변(밑변)이에요. 밑변 ÷ 빗변이 $\\cos\\theta$예요. 마주 보는 변인 수직 점선(높이)이 막대의 $\\sin\\theta$배예요.",
        },
      ],
      children: [
        {
          id: "why-trig-ratio",
          question: "삼각비를 다시 짚어 주세요.",
          answer: [
            {
              type: "text",
              md: "직각삼각형에서 한 예각 $\\theta$에 대해 $\\sin\\theta = \\frac{\\text{높이}}{\\text{빗변}}$, $\\cos\\theta = \\frac{\\text{밑변}}{\\text{빗변}}$, $\\tan\\theta = \\frac{\\text{높이}}{\\text{밑변}}$이에요. 크기가 달라도 모양이 같은(닮은) 직각삼각형이면 이 비는 같아요.",
            },
          ],
          leadsTo: "m3-trig-ratio",
        },
      ],
    },
    {
      id: "why-90",
      question: "θ가 90°이면 그림자는 어떻게 돼요?",
      answer: [
        {
          type: "text",
          md: "$\\cos 90^\\circ = 0$이라 길이도 넓이도 0이에요. 막대는 점으로, 판은 선분으로 그림자가 생겨요. 판을 바닥에 수직으로 세우면 위에서는 판의 가장자리만 보이는 것과 같아요. 반대로 $\\theta = 0^\\circ$이면 $\\cos 0^\\circ = 1$이라 그대로예요.",
        },
      ],
      children: [
        {
          id: "why-special-angles",
          question: "cos 30°, cos 45°, cos 60° 값은 어떻게 기억해요?",
          answer: [
            {
              type: "text",
              md: "정삼각형을 반으로 자른 삼각형(변 1, $\\sqrt{3}$, 2)과 직각이등변삼각형(변 1, 1, $\\sqrt{2}$)을 떠올려요. $\\cos 30^\\circ = \\frac{\\sqrt{3}}{2}$, $\\cos 45^\\circ = \\frac{\\sqrt{2}}{2}$, $\\cos 60^\\circ = \\frac{1}{2}$이에요.",
            },
          ],
          leadsTo: "m3-trig-special-angles",
        },
      ],
    },
    {
      id: "why-same-ratio",
      question: "모양이 달라도 왜 똑같이 cos θ배예요?",
      answer: [
        {
          type: "text",
          md: "그림자는 한 방향(경첩에 수직인 방향)으로만 $\\cos\\theta$배 눌리고, 경첩 방향으로는 그대로예요. 어떤 모양이든 경첩과 평행한 가는 띠로 자르면 띠마다 길이는 그대로, 폭만 $\\cos\\theta$배가 되니 전체 넓이도 $\\cos\\theta$배예요.",
        },
      ],
      children: [
        {
          id: "why-strip-area",
          question: "가는 띠로 잘라 넓이를 구하는 생각은 어디서 나와요?",
          answer: [
            {
              type: "text",
              md: "직사각형 넓이가 가로 × 세로라는 것에서 나와요. 아주 가는 띠는 거의 직사각형이라 (길이) × (폭)으로 넓이를 구할 수 있어요. 적분으로 넓이를 구할 때도 이렇게 잘게 잘라 더해요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-evening",
      question: "저녁의 긴 그림자도 정사영이에요?",
      answer: [
        {
          type: "text",
          md: "아니에요. 저녁에는 햇빛이 비스듬히 들어와서 그림자가 오히려 물체보다 길어질 수도 있어요. 정사영은 빛이 바닥에 **수직으로** 비칠 때의 그림자만 말해요. 그래서 정사영의 길이는 원래 길이보다 길어지는 일이 없어요($\\cos\\theta \\le 1$).",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "입체를 평면에 옮겨 그릴 때(평면도, 지도, 컴퓨터 화면의 3D 그림) 모두 정사영의 원리를 써요. 기울어진 지붕이나 경사로의 실제 넓이·길이를 위에서 잰 값으로 구할 때, 두 평면이 이루는 각을 넓이 비로 찾을 때도 써요.",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warmup-length",
      title: "몸풀기: 막대의 그림자",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "길이가 6인 선분이 평면과 $60^\\circ$의 각을 이뤄요. 정사영의 길이는 얼마일까요?",
        answer: 3,
        hints: ["(길이) $\\times \\cos 60^\\circ$를 계산해요."],
        explain: "$6 \\times \\cos 60^\\circ = 6 \\times \\frac{1}{2} = 3$이에요.",
      },
    },
    {
      id: "warmup-area",
      title: "몸풀기: 판의 그림자",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "넓이가 10인 판이 바닥과 $60^\\circ$의 각을 이뤄요. 바닥 위로의 정사영의 넓이는 얼마일까요?",
        answer: 5,
        hints: ["(넓이) $\\times \\cos 60^\\circ$를 계산해요."],
        explain: "$10 \\times \\cos 60^\\circ = 10 \\times \\frac{1}{2} = 5$예요.",
      },
    },
    {
      id: "half-shadow",
      title: "그림자를 절반으로",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "넓이가 12인 직사각형 판을 들어 올려 그림자 넓이가 **정확히 6**이 되게 해 보세요.",
        widget: "H3SpaceShadow",
        params: { mode: "plate", theta: 20, cos: false },
        goal: (s) => {
          const t = st(s);
          return !!t && t.mode === "plate" && t.Sp === 6;
        },
        hints: ["그림자 넓이 = $12\\cos\\theta$예요.", "$\\cos\\theta = \\frac{1}{2}$이 되는 각을 찾아요."],
        explain: "$12\\cos\\theta = 6$에서 $\\cos\\theta = \\frac{1}{2}$, $\\theta = 60^\\circ$예요.",
      },
    },
    {
      id: "find-angle",
      title: "그림자로 각 찾기",
      level: 2,
      question: {
        kind: "choice",
        prompt: "넓이가 8인 삼각형의 평면 $\\alpha$ 위로의 정사영의 넓이가 $4\\sqrt{2}$예요. 삼각형이 있는 평면과 $\\alpha$가 이루는 각은 무엇일까요?",
        choices: ["$45^\\circ$", "$30^\\circ$", "$60^\\circ$", "$90^\\circ$"],
        answer: 0,
        hints: ["$\\cos\\theta = \\frac{S'}{S}$예요.", "$\\frac{4\\sqrt{2}}{8} = \\frac{\\sqrt{2}}{2}$예요."],
        explain: "$\\cos\\theta = \\frac{4\\sqrt{2}}{8} = \\frac{\\sqrt{2}}{2}$이므로 $\\theta = 45^\\circ$예요.",
      },
    },
    {
      id: "boss-cube-section",
      title: "보스: 모서리 중점을 지나는 단면",
      level: 3,
      question: {
        kind: "choice",
        prompt: "한 모서리의 길이가 2인 정육면체 ABCD-EFGH에서 모서리 AE의 중점을 M이라 해요. 평면 BDM과 평면 ABCD가 이루는 각을 $\\theta$라 할 때, $\\cos\\theta$의 값은 무엇일까요?",
        figure: {
          anim: "H3FigCube",
          params: { planes: ["ABCD", "BDM"], mid: "AE", edge: 2 },
          alt: "한 모서리에 2라고 적힌 정육면체 ABCD-EFGH가 있어요. ABCD는 아랫면이고 A, B, C, D 바로 위에 E, F, G, H가 있어요. 모서리 AE의 한가운데에 점 M이 있고, 아랫면 ABCD와 세 점 B, D, M을 이은 삼각형이 서로 다른 색으로 칠해져 있어요.",
        },
        choices: ["$\\dfrac{\\sqrt{6}}{3}$", "$\\dfrac{\\sqrt{3}}{3}$", "$\\dfrac{\\sqrt{2}}{2}$", "$\\dfrac{1}{2}$"],
        answer: 0,
        hints: [
          "삼각형 BDM을 평면 ABCD 위로 정사영하면 M은 A로 떨어져요. 그림자는 삼각형 ABD이고 넓이는 2예요.",
          "정사각형 ABCD의 중심을 O라 하면 $AO \\perp BD$이고 $MA \\perp$ (평면 ABCD)예요. 삼수선 정리로 $MO \\perp BD$이니 MO가 삼각형 BDM의 높이예요.",
        ],
        explain: "정사각형 ABCD의 중심을 O라 하면 $AO = \\sqrt{2}$, $AM = 1$이고 삼수선 정리로 $MO \\perp BD$예요. $MO = \\sqrt{2 + 1} = \\sqrt{3}$이라 $S = \\frac{1}{2} \\times 2\\sqrt{2} \\times \\sqrt{3} = \\sqrt{6}$이에요. 정사영은 삼각형 ABD라 $S' = 2$예요. $\\cos\\theta = \\frac{2}{\\sqrt{6}} = \\frac{\\sqrt{6}}{3}$이에요. (직각삼각형 MAO에서 $\\cos\\theta = \\frac{AO}{MO} = \\frac{\\sqrt{2}}{\\sqrt{3}}$로 확인해도 같아요.)",
      },
    },
  ],

  outro: [
    {
      scene: "sports",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "harin", mood: "happy" }],
      lines: [
        { who: "doyun", text: "각이 반이라고 그림자도 반은 아니구나. $45^\\circ$면 $\\cos 45^\\circ$배, 약 0.71배야." },
        { who: "harin", text: "조금 들면 거의 안 줄던 것도 $\\cos\\theta$ 때문이었어." },
      ],
    },
    {
      scene: "sports",
      actors: [{ who: "minseo", mood: "happy" }, { who: "pago", pose: "peek" }],
      lines: [
        { who: "minseo", text: "그림자 길이는 막대의 $\\cos\\theta$배, 판이면 넓이도 $\\cos\\theta$배야." },
        { who: "pago", text: "수직으로 비춘 그 그림자를 정사영이라고 해요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H3PlateShadow" },
    tex: "\\begin{gathered} l' = l\\cos\\theta \\\\ S' = S\\cos\\theta \\end{gathered}",
    line: "수직으로 비친 그림자(정사영)는 길이도 넓이도 원래의 $\\cos\\theta$배예요.",
  },
};

export default lesson;
