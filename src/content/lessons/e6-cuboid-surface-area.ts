/**
 * 직육면체의 겉넓이(초6). 레슨 내내 한 그림: "겉넓이 = 상자 겉면을 포장지로 빠짐없이 칠한 넓이".
 * 위젯: CuboidSurfacePainter(면 칠하기, 마주 보는 면 짝, 전개도로 펼치기).
 * 색: 앞·뒤 = 초록(가로 × 높이), 위·아래 = 파랑(가로 × 세로), 오른쪽·왼쪽 = 주황(세로 × 높이).
 * 움직이는 그림 E6CuboidSurfacePairs(pairs): 보이는 세 면과 숨은 세 면을 떼어 펼쳐 같은 면끼리 세 쌍임을 보인다.
 * 정지 그림: E6GiftBareBack(도입 3컷, 세 면만 싼 상자를 돌려 본 모습). 문제 그림: E6FigCuboid(치수가 적힌 겨냥도).
 */
import type { Lesson } from "@/content/types";
import type { CuboidSurfaceState } from "@/widgets/CuboidSurfacePainter";

const cub = (s: unknown): CuboidSurfaceState | null => (s && typeof s === "object" && "surface" in s && "painted" in s ? (s as CuboidSurfaceState) : null);

const lesson: Lesson = {
  conceptId: "e6-cuboid-surface-area",

  hook: {
    title: "포장지는 얼마나 필요할까?",
    comic: [
      {
        scene: "home",
        narration: "친구 생일 선물을 싸는 날",
        actors: [{ who: "harin", mood: "happy", pose: "point" }],
        prop: { item: "box", label: "선물 상자" },
        lines: [{ who: "harin", text: "상자를 재 보니 가로 4, 세로 3, 높이 2\u00a0cm야. 포장지로 예쁘게 싸자!" }],
      },
      {
        scene: "home",
        actors: [{ who: "junho", mood: "happy" }, { who: "harin", mood: "neutral" }],
        lines: [
          { who: "junho", text: "보이는 면이 세 개네. ${12+8+6=26},$ 26\u00a0cm²만 자르면 돼!" },
          { who: "harin", text: "좋아, 그만큼만 잘라서 싸 보자." },
        ],
      },
      {
        scene: "home",
        narration: "다 싼 상자를 돌려 보니",
        actors: [{ who: "junho", mood: "surprised" }],
        prop: { anim: "E6GiftBareBack" },
        lines: [{ who: "junho", text: "앗, 뒤쪽이 훤히 비었어!" }],
      },
      {
        scene: "home",
        actors: [{ who: "junho", mood: "worried" }, { who: "harin", mood: "thinking", pose: "think" }],
        lines: [{ who: "harin", text: "빈틈없이 다 싸려면 포장지가 몇\u00a0cm² 있어야 할까?" }],
      },
    ],
    md: "아래 상자를 끌어 돌려 가며 면을 하나씩 눌러 칠해 보세요. 면은 모두 몇 개이고, 칠한 넓이는 어떻게 늘어나나요?",
    widget: { widget: "CuboidSurfacePainter", params: { a: 4, b: 3, c: 2, lock: true, unfold: false, allButton: false } },
  },

  steps: [
    {
      id: "six-faces",
      title: "여섯 면을 모두 칠하면",
      blocks: [
        {
          type: "text",
          md: "포장지는 상자의 **겉면 전체**를 덮어야 해요. 아래 상자에서 지금 보이는 면은 몇 개인가요? 끌어서 돌려 보면 숨어 있던 면이 나와요.",
        },
        {
          type: "widget",
          widget: "CuboidSurfacePainter",
          params: { a: 4, b: 3, c: 2, lock: true, unfold: false, allButton: false },
          caption: "보이는 세 면만 칠하면 겉넓이일까요? 끌어서 돌려 뒤쪽·아래쪽 면도 칠해 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "직육면체를 돌려 가며 **여섯 면을 모두** 칠해 보세요.",
            widget: "CuboidSurfacePainter",
            params: { a: 3, b: 2, c: 2, lock: true, unfold: false, allButton: false },
            goal: (s) => {
              const m = cub(s);
              return !!m && m.painted === 6;
            },
            hints: ["처음 보이는 면은 세 개뿐이에요.", "옆으로 끌면 뒷면과 옆면이, 위아래로 끌면 아랫면이 보여요."],
            explain: "앞, 뒤, 위, 아래, 왼쪽, 오른쪽 여섯 면이에요. 모두 칠한 넓이 $6 + 6 + 6 + 6 + 4 + 4 = 32$(cm²)가 이 상자의 겉넓이예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "직육면체의 **여섯 면의 넓이를 모두 더한 것**을 **겉넓이**라고 해요. 상자를 겹치지 않게 포장할 때 드는 포장지의 넓이가 바로 겉넓이예요. 보이지 않는 면까지 빠짐없이!",
        },
      ],
    },
    {
      id: "pairs",
      title: "마주 보는 면은 짝꿍",
      blocks: [
        {
          type: "widget",
          widget: "CuboidSurfacePainter",
          params: { a: 4, b: 3, c: 2, pairs: true, areas: true, unfold: false },
          caption: "상자를 돌려 뒤쪽 면의 넓이도 보세요. 같은 색끼리 넓이가 같나요? 크기를 바꿔도 그런가요?",
        },
        {
          type: "anim",
          anim: "E6CuboidSurfacePairs",
          caption: "도입의 선물 상자예요. 보이는 세 면과 숨은 세 면을 떼어 펼쳐서 넓이를 견주어 보세요.",
        },
        {
          type: "check",
          key: "pairs.see",
          question: {
            kind: "choice",
            // 예: 3, 3, 2 상자(9 + 6 + 6 = 21)
            prompt: "다른 상자에서 보이는 세 면의 넓이를 더했더니 21 cm²였어요. 이 상자의 겉넓이는 몇 cm²일까요?",
            choices: ["21 cm²", "42 cm²", "126 cm²", "숨은 면을 재기 전에는 알 수 없어요"],
            answer: 1,
            hints: ["그림에서 숨은 세 면은 보이는 세 면과 어떻게 짝을 이뤘나요?", "보이는 면마다 넓이가 같은 짝이 하나씩 더 있어요."],
            explain: "숨은 세 면은 보이는 세 면과 하나씩 짝을 이뤄 넓이가 같아요. 숨은 면도 모두 21 cm²이니 겉넓이는 $21 \\times 2 = 42$(cm²)예요. 숨은 면을 따로 재지 않아도 돼요.",
          },
        },
        {
          type: "text",
          md: "마주 보는 두 면은 같은 색으로 칠해져 있고, 넓이도 같아요. 모양과 크기가 같은 **합동**이기 때문이에요. 그래서 여섯 면은 **세 쌍**이에요.\n\n- **파란 면**(위·아래): 가로 × 세로\n- **초록 면**(앞·뒤): 가로 × 높이\n- **주황 면**(오른쪽·왼쪽): 세로 × 높이",
        },
        {
          type: "math",
          tex: "\\begin{gathered} (\\text{겉넓이}) \\\\ = (\\text{가로} \\times \\text{세로} + \\text{가로} \\times \\text{높이} \\\\ + \\text{세로} \\times \\text{높이}) \\times 2 \\end{gathered}",
        },
        {
          type: "check",
          key: "pairs.3",
          question: {
            kind: "numeric",
            prompt: "가로 5 cm, 세로 3 cm, 높이 2 cm인 직육면체의 겉넓이는 몇 cm²일까요?",
            figure: {
              anim: "E6FigCuboid",
              params: { w: 5, d: 3, h: 2, labels: { w: "5 cm", d: "3 cm", h: "2 cm" } },
              alt: "직육면체의 겨냥도예요. 가로 5 cm, 세로 3 cm, 높이 2 cm가 모서리 하나씩에 적혀 있고, 보이지 않는 모서리는 점선이에요.",
            },
            answer: 62,
            unit: "cm²",
            hints: ["파랑·초록·주황 세 면의 넓이를 먼저 구해요: $5 \\times 3$, $5 \\times 2$, $3 \\times 2$.", "세 넓이의 합에 2를 곱해요."],
            explain: "파란 면 $5 \\times 3 = 15$, 초록 면 $5 \\times 2 = 10$, 주황 면 $3 \\times 2 = 6$. 세 면의 합은 31이고, 짝이 하나씩 더 있으니 $31 \\times 2 = 62$(cm²)예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "파랑, 초록, 주황 **세 면의 넓이를 더한 뒤 2배** 하면 겉넓이예요. 이 세 면은 한 꼭짓점에서 만나는 세 면이에요.",
        },
      ],
    },
    {
      id: "net-view",
      title: "펼쳐서 보기: 밑면 두 개와 옆면 한 줄",
      blocks: [
        {
          type: "text",
          md: "슬라이더로 상자를 펼쳐 전개도로 만들어 보세요. 가운데 줄의 네 면(옆면)은 이어져서 **큰 직사각형 하나**가 돼요.",
        },
        {
          type: "widget",
          widget: "CuboidSurfacePainter",
          params: { a: 4, b: 3, c: 2, lock: true, pairs: true, areas: true, unfoldStart: 0.35 },
          caption: "다 펼친 뒤, 가운데 긴 직사각형의 가로는 어느 길이들을 더한 것인지 찾아보세요.",
        },
        {
          type: "text",
          md: "파란 위·아래 면을 밑면으로 보면, 초록·주황 옆면 네 개가 이어진 큰 직사각형의 가로는 **밑면의 둘레** $4 + 3 + 4 + 3 = 14$(cm), 세로는 **높이** 2 cm예요.",
        },
        { type: "math", tex: "\\begin{gathered} (\\text{겉넓이}) = (\\text{한 밑면의 넓이}) \\times 2 \\\\ + (\\text{밑면의 둘레}) \\times (\\text{높이}) \\end{gathered}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "가로 4 cm, 세로 3 cm, 높이 2 cm인 직육면체의 겉넓이를 '밑면 두 개 + 옆면'으로 구하면 몇 cm²일까요?",
            answer: 52,
            unit: "cm²",
            hints: ["한 밑면의 넓이는 $4 \\times 3$이에요.", "옆면 전체는 $14 \\times 2$예요."],
            explain:
              "밑면 두 개는 $12 \\times 2 = 24$, 옆면은 $14 \\times 2 = 28$이니 $24 + 28 = 52$(cm²)예요. 세 쌍으로 구한 $(12 + 6 + 8) \\times 2 = 52$와 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "겉넓이를 구하는 방법은 여러 가지지만, 모두 **여섯 면을 한 번씩** 더한다는 점은 같아요.",
        },
      ],
    },
    {
      id: "cube",
      title: "정육면체는 더 간단해요",
      blocks: [
        {
          type: "text",
          md: "가로, 세로, 높이를 모두 같게 만들어 보세요. 정육면체는 여섯 면이 **모두 합동인 정사각형**이에요.",
        },
        {
          type: "widget",
          widget: "CuboidSurfacePainter",
          params: { a: 3, b: 3, c: 3, areas: true, pairs: true, unfold: true },
          caption: "정육면체를 만들면 여섯 면의 넓이가 어떻게 되나요?",
        },
        { type: "math", tex: "\\begin{gathered} (\\text{정육면체의 겉넓이}) \\\\ = (\\text{한 면의 넓이}) \\times 6 \\end{gathered}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "한 모서리가 4 cm인 정육면체의 겉넓이는 몇 cm²일까요?",
            figure: {
              anim: "E6FigCuboid",
              params: { w: 4, d: 4, h: 4, labels: { w: "4 cm" } },
              alt: "정육면체의 겨냥도예요. 모서리 하나에 4 cm가 적혀 있고, 보이지 않는 모서리는 점선이에요.",
            },
            answer: 96,
            unit: "cm²",
            hints: ["한 면의 넓이는 $4 \\times 4$예요."],
            explain: "한 면은 $4 \\times 4 = 16$(cm²), 여섯 면이니 $16 \\times 6 = 96$(cm²)예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "겉넓이에 **6**을 곱하는 것은 정육면체일 때만이에요. 직육면체는 면의 넓이가 쌍마다 달라서 한 면 × 6을 하면 틀려요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use-surface",
      question: "겉넓이는 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "겉을 덮거나 칠하는 일에는 모두 겉넓이가 필요해요. 선물 상자를 쌀 포장지, 상자 모양 방의 벽과 천장에 바를 페인트나 벽지, 우유갑을 만들 종이의 양을 미리 알 수 있어요. 공장에서 상자를 만들 때 종이를 덜 쓰는 모양을 고르는 것도 겉넓이 계산이에요.",
        },
      ],
      children: [
        {
          id: "why-use-vs-volume",
          question: "부피랑은 뭐가 달라요?",
          answer: [
            {
              type: "text",
              md: "부피는 상자 **안에 무엇이 얼마나 들어가는지**(쌓기나무 개수), 겉넓이는 상자 **겉을 덮는 데 얼마나 드는지**(포장지 칸 수)예요. 같은 상자라도 묻는 것이 달라요. 물을 담을 때는 부피, 포장할 때는 겉넓이를 구해요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-times-two",
      question: "왜 세 면만 더하고 2를 곱해요?",
      answer: [
        {
          type: "text",
          md: "직육면체에서 마주 보는 면은 합동이라 넓이가 같아요. 앞과 뒤, 위와 아래, 왼쪽과 오른쪽이 짝이에요. 한 꼭짓점에서 만나는 세 면은 각 짝에서 하나씩 고른 것이니, 그 세 면을 더해 2배 하면 여섯 면을 모두 더한 것과 같아요.",
        },
      ],
      children: [
        {
          id: "why-opposite-congruent",
          question: "마주 보는 면은 왜 꼭 합동이에요?",
          answer: [
            {
              type: "text",
              md: "직육면체의 앞면과 뒷면은 둘 다 가로와 높이로 만든 직사각형이에요. 같은 두 길이로 만든 직사각형이니 포개면 꼭 맞아요. 다른 짝도 마찬가지예요.",
            },
          ],
          leadsTo: "e6-cuboid-net",
        },
      ],
    },
    {
      id: "why-cm2",
      question: "겉넓이는 왜 cm³가 아니라 cm²예요?",
      answer: [
        {
          type: "text",
          md: "겉넓이는 상자의 **겉면**, 곧 종이처럼 얇은 면들의 넓이예요. 상자를 펼치면 평평한 전개도가 되죠. 평면의 넓이이니 1 cm² 정사각형이 몇 개 깔리는지로 재요. 상자 안의 공간(부피)을 잴 때만 cm³를 써요.",
        },
      ],
      children: [
        {
          id: "why-grid-count",
          question: "면에 그어진 눈금은 왜 있어요?",
          answer: [
            {
              type: "text",
              md: "눈금 한 칸이 1 cm²예요. 가로 4칸, 세로 3칸인 면은 칸이 $4 \\times 3 = 12$개라서 넓이가 12 cm²예요. 직사각형의 넓이 공식이 바로 이 칸을 센 것이에요.",
            },
          ],
          leadsTo: "e6-polygon-area",
        },
      ],
    },
    {
      id: "why-same-volume-diff-surface",
      question: "부피가 같으면 겉넓이도 같아요?",
      answer: [
        {
          type: "text",
          md: "아니에요. 쌓기나무 12개로 $1 \\times 2 \\times 6$ 상자를 만들면 겉넓이가 40 cm², $2 \\times 2 \\times 3$ 상자를 만들면 32 cm²예요. 같은 부피라도 **정육면체에 가까울수록** 겉넓이가 작아져요.",
        },
      ],
      children: [
        {
          id: "why-cube-small",
          question: "왜 납작하거나 길쭉하면 겉넓이가 커져요?",
          answer: [
            {
              type: "text",
              md: "길쭉하게 늘어놓으면 쌓기나무끼리 맞닿는 면이 줄고 바깥으로 드러나는 면이 늘어요. 똘똘 뭉치면 서로 맞닿아 숨는 면이 많아져서 겉으로 드러난 넓이가 줄어요.",
            },
            {
              type: "callout",
              tone: "story",
              md: "추운 날 몸을 웅크리면 바깥 공기에 닿는 겉넓이가 줄어 덜 추워요. 각설탕이 가루 설탕보다 천천히 녹는 것도 물에 닿는 겉넓이가 작아서예요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "cube-3",
      title: "정육면체의 겉넓이",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "한 모서리가 3 cm인 정육면체의 겉넓이는 몇 cm²일까요?",
        answer: 54,
        unit: "cm²",
        hints: ["한 면의 넓이를 구한 뒤, 면이 몇 개인지 생각해요."],
        explain: "한 면은 $3 \\times 3 = 9$(cm²), 여섯 면이니 $9 \\times 6 = 54$(cm²)예요.",
      },
    },
    {
      id: "cuboid-432",
      title: "직육면체의 겉넓이",
      level: 1,
      question: {
        kind: "numeric",
        // 도입·마무리의 선물 상자(4, 3, 2 → 52)와 다른 상자
        prompt: "가로 5 cm, 세로 4 cm, 높이 2 cm인 직육면체의 겉넓이는 몇 cm²일까요?",
        figure: {
          anim: "E6FigCuboid",
          params: { w: 5, d: 4, h: 2, labels: { w: "5 cm", d: "4 cm", h: "2 cm" } },
          alt: "직육면체의 겨냥도예요. 가로 5 cm, 세로 4 cm, 높이 2 cm가 모서리 하나씩에 적혀 있고, 보이지 않는 모서리는 점선이에요.",
        },
        answer: 76,
        unit: "cm²",
        hints: ["세 면의 넓이: $5 \\times 4$, $4 \\times 2$, $5 \\times 2$", "세 넓이를 더해 2를 곱해요."],
        explain: "$(20 + 8 + 10) \\times 2 = 38 \\times 2 = 76$(cm²)예요.",
      },
    },
    {
      id: "make-62",
      title: "포장지 62 cm²",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "포장지 62 cm²로 겹치지 않게 꼭 맞게 쌀 수 있는 상자를 만들어 보세요. 겉넓이가 **62 cm²**가 되도록 가로, 세로, 높이를 정해요.",
        widget: "CuboidSurfacePainter",
        params: { a: 4, b: 3, c: 2, showSurface: true },
        goal: (s) => {
          const m = cub(s);
          return !!m && m.surface === 62;
        },
        hints: [
          "겉넓이가 62이면, 한 꼭짓점에서 만나는 세 면의 넓이의 합은 $62 \\div 2 = 31$이에요.",
          "길이 하나를 1이나 2로 정해 놓고 나머지 둘을 찾아보세요. 예를 들어 가로 5, 세로 3이라면?",
        ],
        explain:
          "세 면의 합이 31이면 돼요. 길이가 6 cm 이하인 자연수 가운데서는 세 길이가 2, 3, 5일 때뿐이에요: $2 \\times 3 + 3 \\times 5 + 2 \\times 5 = 6 + 15 + 10 = 31$. 가로·세로·높이에 어떤 순서로 넣어도 겉넓이는 $31 \\times 2 = 62$(cm²)예요.",
      },
    },
    {
      id: "cube-from-surface",
      title: "겉넓이로 모서리 찾기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "겉넓이가 150 cm²인 정육면체의 한 모서리는 몇 cm일까요?",
        figure: {
          anim: "E6FigCuboid",
          params: { w: 1, d: 1, h: 1, labels: { w: "?" }, note: "겉넓이 150 cm²" },
          alt: "정육면체의 겨냥도예요. 아래에 겉넓이 150 cm²가 적혀 있고, 모서리 하나에 물음표가 있어요.",
        },
        answer: 5,
        unit: "cm",
        hints: ["정육면체의 여섯 면은 넓이가 모두 같아요. 한 면의 넓이는?", "한 면이 25 cm²인 정사각형의 한 변은?"],
        explain: "한 면의 넓이는 $150 \\div 6 = 25$(cm²)이고, $5 \\times 5 = 25$이니 한 모서리는 **5 cm**예요.",
      },
    },
    {
      id: "least-wrap",
      title: "포장지를 가장 적게",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "1 cm³ 쌓기나무 **12개**가 꼭 맞게 들어가는(부피 12 cm³) 상자 가운데 포장지가 **가장 적게** 드는 상자를 만들어 보세요.",
        widget: "CuboidSurfacePainter",
        params: { a: 1, b: 2, c: 6, showSurface: true, showVolume: true },
        goal: (s) => {
          const m = cub(s);
          return !!m && m.volume === 12 && m.surface === 32;
        },
        hints: [
          "부피가 12가 되는 세 길이의 곱을 모두 찾아보세요: $1 \\times 2 \\times 6$, $1 \\times 3 \\times 4$, …",
          "정육면체에 가까울수록 겉넓이가 작아요.",
        ],
        explain:
          "부피 12인 상자는 $1 \\times 2 \\times 6$(겉넓이 40), $1 \\times 3 \\times 4$(38), $2 \\times 2 \\times 3$(32) 등이 있어요. 가장 정육면체에 가까운 $2 \\times 2 \\times 3$이 **32 cm²**로 가장 작아요.",
      },
    },
  ],

  outro: [
    {
      scene: "home",
      actors: [{ who: "harin", mood: "happy" }, { who: "junho", mood: "surprised" }],
      lines: [
        { who: "harin", text: "이번엔 뒤쪽까지 딱 맞게 쌌어!" },
        { who: "junho", text: "숨은 세 면을 빼먹었던 거네. 26의 두 배, 52\u00a0cm²였어." },
      ],
    },
    {
      scene: "home",
      actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "pago", mood: "happy" }],
      prop: { item: "box" },
      lines: [
        { who: "junho", text: "마주 보는 면끼리 같으니까 세 면만 재서 2배!" },
        { who: "pago", text: "그게 바로 상자의 겉넓이예요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "E6CuboidSurfacePairs" },
    tex: "\\begin{gathered} (\\text{겉넓이}) \\\\ {=} (\\text{가로} \\times \\text{세로} + \\text{가로} \\times \\text{높이} \\\\ + \\text{세로} \\times \\text{높이}) \\times 2 \\end{gathered}",
    line: "겉넓이는 여섯 면의 넓이의 합이에요. 마주 보는 면끼리 같아서 세 면의 넓이를 더해 2배 해요.",
  },
};

export default lesson;
