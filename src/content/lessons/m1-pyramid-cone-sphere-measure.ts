/**
 * 뿔과 구의 겉넓이와 부피(중1, 입체도형의 성질).
 * 위젯: PolyhedronTurntable, ConeNetSector, ConeWaterPour, SphereCylinderArchimedes
 */
import type { Lesson } from "@/content/types";
import type { ConeWaterState } from "@/widgets/ConeWaterPour";
import type { SphereCylinderState } from "@/widgets/SphereCylinderArchimedes";

const pour = (s: unknown): ConeWaterState | null =>
  s && typeof s === "object" && "pours" in s && "level" in s ? (s as ConeWaterState) : null;
const sph = (s: unknown): SphereCylinderState | null =>
  s && typeof s === "object" && "waterFrac" in s && "sphereOut" in s ? (s as SphereCylinderState) : null;

const lesson: Lesson = {
  conceptId: "m1-pyramid-cone-sphere-measure",

  hook: {
    title: "콘과 컵, 어느 쪽이 더 많이 담길까?",
    md: `아이스크림 가게에서 입구의 크기와 높이가 똑같은 **콘**과 **원기둥 컵**을 팔아요. 콘은 컵 가격의 절반이에요.

콘은 아래로 갈수록 좁아지니 컵보다 적게 담기겠죠. 그런데 얼마나 적을까요? 절반이면 콘이 손해도 이득도 아니고, 절반보다 적다면 컵을 사는 게 이득이에요.

원뿔에 물을 담아 원기둥에 부어 보세요. 몇 번 부어야 가득 찰까요?`,
    widget: { widget: "ConeWaterPour", params: { shape: "cone", shapes: ["cone"], coneHeight: 6, lockHeight: true } },
  },

  steps: [
    {
      id: "pyramid-surface",
      title: "각뿔의 겉넓이",
      blocks: [
        {
          type: "text",
          md: `각뿔을 펼치면 **밑면 1개**와 **삼각형인 옆면 여러 개**가 나와요. 그래서 각뿔의 겉넓이는 밑넓이와 옆넓이를 더하면 돼요. 기둥과 달리 밑면이 **하나**예요.`,
        },
        {
          type: "widget",
          widget: "PolyhedronTurntable",
          params: { kind: "pyramid", n: 4, kinds: ["pyramid"], mark: "faces" },
          caption: "사각뿔을 돌려 보세요. 노란 밑면은 몇 개이고, 옆면은 어떤 모양인가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "밑면은 한 변이 6 cm인 정사각형이고, 옆면은 밑변 6 cm, 높이 5 cm인 합동인 이등변삼각형 4개인 사각뿔이 있어요. 겉넓이는 몇 $\\text{cm}^2$일까요?",
            answer: 96,
            unit: "cm²",
            hints: ["밑넓이는 $6 \\times 6$이에요.", "옆면 하나의 넓이는 $\\frac{1}{2} \\times 6 \\times 5$이고, 4개예요."],
            explain: "밑넓이 $6 \\times 6 = 36$, 옆넓이 $\\left(\\frac{1}{2} \\times 6 \\times 5\\right) \\times 4 = 60$이니 겉넓이는 $36 + 60 = 96\\,(\\text{cm}^2)$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "(뿔의 겉넓이) = (밑넓이) + (옆넓이). 뿔은 밑면이 하나뿐이라 2를 곱하지 않아요.",
        },
      ],
    },
    {
      id: "cone-surface",
      title: "원뿔의 겉넓이: 옆면은 부채꼴",
      blocks: [
        {
          type: "text",
          md: `원뿔의 옆면을 펼치면 **부채꼴**이 돼요. 부채꼴의 반지름은 원뿔의 **모선의 길이** $l$, 호의 길이는 밑면의 둘레 $2\\pi r$이에요.

부채꼴의 넓이 $\\frac{1}{2} \\times (\\text{반지름}) \\times (\\text{호의 길이})$를 쓰면 옆넓이가 바로 나와요.`,
        },
        {
          type: "widget",
          widget: "ConeNetSector",
          params: { r: 2, l: 6 },
          caption: "펼치기를 끝까지 끌어 보세요. 반지름이나 모선을 바꾸면 부채꼴의 중심각은 어떻게 바뀌나요?",
        },
        { type: "math", tex: "(\\text{옆넓이}) = \\frac{1}{2} \\times l \\times 2\\pi r = \\pi r l, \\qquad (\\text{겉넓이}) = \\pi r^2 + \\pi r l" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "밑면의 반지름이 3 cm, 모선의 길이가 8 cm인 원뿔의 겉넓이는 $\\square\\pi\\,\\text{cm}^2$예요. □에 알맞은 수를 쓰세요.",
            answer: 33,
            unit: "π",
            hints: ["밑넓이는 $\\pi \\times 3^2$이에요.", "옆넓이는 $\\pi \\times 3 \\times 8$이에요."],
            explain: "밑넓이 $9\\pi$, 옆넓이 $\\pi \\times 3 \\times 8 = 24\\pi$이니 겉넓이는 $9\\pi + 24\\pi = 33\\pi\\,(\\text{cm}^2)$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "옆넓이 $\\pi r l$의 $l$은 **높이가 아니라 모선의 길이**예요. 높이는 꼭짓점에서 밑면에 수직으로 내린 길이라서 모선보다 짧아요.",
        },
      ],
    },
    {
      id: "pyramid-volume",
      title: "뿔의 부피: 물 붓기 실험",
      blocks: [
        {
          type: "text",
          md: "밑면과 높이가 같은 뿔과 기둥을 준비해요. 뿔에 물을 가득 담아 기둥에 부으면 몇 번 만에 가득 찰까요? 원뿔과 사각뿔 모두 해 보세요.",
        },
        {
          type: "widget",
          widget: "ConeWaterPour",
          params: { shape: "cone", coneHeight: 6, lockHeight: true },
          caption: "한 번 부을 때마다 물 높이가 기둥의 몇 분의 몇씩 올라가나요?",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "원뿔로 물을 부어 원기둥을 **넘치지 않게 꼭 맞게** 채워 보세요.",
            widget: "ConeWaterPour",
            params: { shape: "cone", shapes: ["cone"], coneHeight: 6, lockHeight: true },
            goal: (s) => {
              const m = pour(s);
              return !!m && m.full && m.pours === 3;
            },
            hints: ["'원뿔 물 붓기'를 눌러 보세요.", "한 번에 원기둥의 $\\frac{1}{3}$씩 차요."],
            explain: "세 번 부으면 꼭 맞게 가득 차요. 원뿔 세 개의 부피가 원기둥 하나와 같으니 원뿔의 부피는 원기둥의 $\\frac{1}{3}$이에요.",
          },
        },
        { type: "math", tex: "(\\text{뿔의 부피}) = \\frac{1}{3} \\times (\\text{밑넓이}) \\times (\\text{높이}), \\qquad V_{\\text{원뿔}} = \\frac{1}{3}\\pi r^2 h" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "밑면의 반지름이 3 cm, 높이가 4 cm인 원뿔의 부피는 $\\square\\pi\\,\\text{cm}^3$예요. □에 알맞은 수를 쓰세요.",
            answer: 12,
            unit: "π",
            hints: ["같은 밑면, 같은 높이인 원기둥의 부피는 $9\\pi \\times 4 = 36\\pi$예요."],
            explain: "$\\frac{1}{3} \\times \\pi \\times 3^2 \\times 4 = \\frac{1}{3} \\times 36\\pi = 12\\pi\\,(\\text{cm}^3)$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "밑넓이와 높이가 같으면 **뿔의 부피는 기둥의 $\\frac{1}{3}$**이에요. 도입의 콘은 컵의 $\\frac{1}{3}$만 담기니, 컵 가격의 절반이면 컵을 사는 쪽이 이득이에요.",
        },
      ],
    },
    {
      id: "sphere-volume",
      title: "구의 부피: 물이 넘치는 만큼",
      blocks: [
        {
          type: "text",
          md: `반지름이 $r$인 구가 꼭 맞게 들어가는 원기둥은 밑면의 반지름이 $r$, 높이가 $2r$이에요. 이 원기둥에 물을 가득 채우고 구를 끝까지 넣었다가 다시 꺼내 보세요.

넘친 물의 양이 바로 구의 부피예요. 남은 물은 원기둥의 몇 분의 몇인가요?`,
        },
        {
          type: "widget",
          widget: "SphereCylinderArchimedes",
          params: { mode: "volume", modes: ["volume"], r: 3 },
          caption: "구를 바닥까지 내렸다가 다시 올려 보세요. 반지름을 바꿔도 남는 비율이 같나요?",
        },
        { type: "math", tex: "V_{\\text{구}} = \\frac{2}{3} \\times (\\text{원기둥의 부피}) = \\frac{2}{3} \\times \\pi r^2 \\times 2r = \\frac{4}{3}\\pi r^3" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "반지름이 3 cm인 구의 부피는 $\\square\\pi\\,\\text{cm}^3$예요. □에 알맞은 수를 쓰세요.",
            answer: 36,
            unit: "π",
            hints: ["$r^3 = 3 \\times 3 \\times 3 = 27$이에요."],
            explain: "$\\frac{4}{3} \\times \\pi \\times 27 = 36\\pi\\,(\\text{cm}^3)$예요. 꼭 맞는 원기둥($54\\pi$)의 $\\frac{2}{3}$와 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "구의 부피는 꼭 맞는 원기둥의 $\\frac{2}{3}$, 곧 $\\frac{4}{3}\\pi r^3$이에요. 같은 원기둥에 꼭 맞는 원뿔·구·원기둥의 부피의 비는 **1 : 2 : 3**이에요.",
        },
      ],
    },
    {
      id: "sphere-surface",
      title: "구의 겉넓이",
      blocks: [
        {
          type: "text",
          md: `구의 겉넓이도 같은 원기둥과 견줄 수 있어요. 높이가 같은 두 평면 사이에 끼인 **구의 띠**와 **원기둥 옆면의 띠**는 넓이가 같아요. 두 평면을 맨 위와 맨 아래까지 벌리면 구 전체와 원기둥의 옆면 전체가 돼요.`,
        },
        {
          type: "widget",
          widget: "SphereCylinderArchimedes",
          params: { mode: "surface", modes: ["surface"], r: 3 },
          caption: "두 평면을 −r과 r까지 벌려 보세요. 구의 겉넓이는 원기둥의 무엇과 같아지나요?",
        },
        { type: "math", tex: "S_{\\text{구}} = (\\text{원기둥의 옆넓이}) = 2\\pi r \\times 2r = 4\\pi r^2" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "반지름이 5 cm인 구의 겉넓이는 $\\square\\pi\\,\\text{cm}^2$예요. □에 알맞은 수를 쓰세요.",
            answer: 100,
            unit: "π",
            hints: ["$S = 4\\pi r^2$"],
            explain: "$4 \\times \\pi \\times 5^2 = 100\\pi\\,(\\text{cm}^2)$예요.",
          },
        },
        {
          type: "callout",
          tone: "story",
          title: "오렌지 껍질 실험",
          md: "오렌지의 껍질을 잘게 벗겨 오렌지와 반지름이 같은 원 위에 붙여 보면 거의 **원 4개**를 채워요. 구의 겉넓이가 $\\pi r^2$의 4배라는 것을 손으로 확인하는 실험이에요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-one-third",
      question: "왜 뿔의 부피는 기둥의 딱 1/3이에요?",
      answer: [
        {
          type: "text",
          md: "정육면체 하나는 **합동인 사각뿔 3개**로 꼭 나눌 수 있어요. 정육면체의 한 꼭짓점을 공통 꼭짓점으로 하고, 그 꼭짓점과 만나지 않는 세 면을 각각 밑면으로 삼으면 돼요. 이 사각뿔은 밑면과 높이가 정육면체와 같으니 부피가 정육면체의 $\\frac{1}{3}$이에요.",
        },
      ],
      children: [
        {
          id: "why-all-pyramids",
          question: "모든 뿔이 다 1/3이에요?",
          answer: [
            {
              type: "text",
              md: "네. 밑면이 삼각형이든 원이든 밑넓이와 높이가 같은 기둥과 견주면 뿔의 부피는 언제나 $\\frac{1}{3}$이에요. 물 붓기 실험에서 원뿔과 사각뿔이 똑같이 세 번 만에 가득 찬 것도 그 때문이에요.",
            },
          ],
          leadsTo: "m1-prism-cylinder-measure",
        },
        {
          id: "why-not-half",
          question: "보기에는 절반쯤 같은데 왜 1/3밖에 안 돼요?",
          answer: [
            {
              type: "text",
              md: "뿔은 꼭짓점 쪽으로 갈수록 단면이 빠르게 작아져요. 높이의 중간에서 자르면 단면의 반지름은 절반이지만 넓이는 $\\frac{1}{2} \\times \\frac{1}{2} = \\frac{1}{4}$밖에 안 돼요. 그래서 꼭짓점 쪽에는 생각보다 훨씬 적게 담겨요. 물 붓기에서 원뿔의 물 높이가 처음엔 천천히 내려가는 것도 넓은 윗부분에 물이 많기 때문이에요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-pirl",
      question: "원뿔의 옆넓이는 왜 πrl이에요?",
      answer: [
        {
          type: "text",
          md: "옆면을 펼친 부채꼴은 반지름이 모선의 길이 $l$이고, 호의 길이가 밑면의 둘레 $2\\pi r$이에요. 부채꼴의 넓이는 $\\frac{1}{2} \\times (\\text{반지름}) \\times (\\text{호의 길이})$이니 $\\frac{1}{2} \\times l \\times 2\\pi r = \\pi r l$이에요.",
        },
      ],
      children: [
        {
          id: "why-arc-equals",
          question: "부채꼴의 호가 왜 밑면의 둘레와 같아요?",
          answer: [
            {
              type: "text",
              md: "원뿔을 만들 때 부채꼴의 호가 밑면의 원을 한 바퀴 빙 둘러 감싸요. 꼭 맞게 감싸야 틈이나 겹침이 없으니 호의 길이와 원의 둘레가 같아요.",
            },
          ],
          leadsTo: "m1-sector",
        },
      ],
    },
    {
      id: "why-archimedes",
      question: "구의 부피와 겉넓이는 누가 처음 알아냈어요?",
      answer: [
        {
          type: "text",
          md: "고대 그리스의 **아르키메데스**예요. 그는 구가 꼭 맞게 들어가는 원기둥과 견주어, 구의 부피와 겉넓이가 모두 원기둥(밑면 포함)의 $\\frac{2}{3}$라는 것을 밝혔어요.",
        },
        {
          type: "callout",
          tone: "history",
          md: "아르키메데스는 이 발견을 무척 자랑스러워해서, 자신의 무덤에 원기둥 안에 든 구를 새겨 달라고 했다고 전해져요.",
        },
      ],
      children: [
        {
          id: "why-third-remains",
          question: "구를 넣었다 빼면 왜 꼭 1/3이 남아요?",
          answer: [
            {
              type: "text",
              md: "원기둥의 부피는 $\\pi r^2 \\times 2r = 2\\pi r^3$, 구의 부피는 $\\frac{4}{3}\\pi r^3$이에요. 남은 물은 $2\\pi r^3 - \\frac{4}{3}\\pi r^3 = \\frac{2}{3}\\pi r^3$으로 원기둥의 $\\frac{1}{3}$이에요. 반지름이 얼마든 늘 같아요.",
            },
          ],
        },
        {
          id: "why-surface-two-thirds",
          question: "겉넓이도 2/3라는 건 무슨 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "원기둥의 겉넓이는 밑넓이 $\\pi r^2$ 두 개와 옆넓이 $4\\pi r^2$을 더한 $6\\pi r^2$이에요. 구의 겉넓이 $4\\pi r^2$은 그 $\\frac{2}{3}$예요. 부피와 겉넓이가 같은 비율이라니 신기하죠.",
            },
          ],
        },
      ],
    },
    {
      id: "why-height-slant",
      question: "원뿔의 높이와 모선을 자꾸 헷갈려요.",
      answer: [
        {
          type: "text",
          md: "겉넓이(옆넓이 $\\pi r l$)에는 **모선** $l$을, 부피($\\frac{1}{3}\\pi r^2 h$)에는 **높이** $h$를 써요. 옆면을 펼치는 겉넓이는 옆면 위의 길이인 모선이, 쌓아 올리는 부피는 똑바로 선 높이가 필요하다고 기억해요.",
        },
      ],
      children: [
        {
          id: "why-find-height",
          question: "모선만 알고 높이를 모르면 부피를 못 구해요?",
          answer: [
            {
              type: "text",
              md: "높이, 밑면의 반지름, 모선은 직각삼각형의 세 변이에요. 그래서 두 길이를 알면 나머지 하나를 구할 수 있는데, 그 방법(피타고라스 정리)은 중학교 2학년에서 배워요. 지금은 문제에 주어진 높이를 써요.",
            },
          ],
          leadsTo: "m1-solid-of-revolution",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "pyramid-volume-70",
      title: "사각뿔의 부피",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "밑넓이가 $30\\,\\text{cm}^2$이고 높이가 7 cm인 사각뿔의 부피는 몇 $\\text{cm}^3$일까요?",
        answer: 70,
        unit: "cm³",
        hints: ["뿔의 부피 = $\\frac{1}{3}$ × 밑넓이 × 높이"],
        explain: "$\\frac{1}{3} \\times 30 \\times 7 = 70\\,(\\text{cm}^3)$예요.",
      },
    },
    {
      id: "sphere-surface-144",
      title: "구의 겉넓이",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "반지름이 6 cm인 구의 겉넓이는 $\\square\\pi\\,\\text{cm}^2$예요. □에 알맞은 수를 쓰세요.",
        answer: 144,
        unit: "π",
        hints: ["$S = 4\\pi r^2$"],
        explain: "$4 \\times \\pi \\times 6^2 = 144\\pi\\,(\\text{cm}^2)$예요.",
      },
    },
    {
      id: "one-pour",
      title: "한 번에 가득",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "원뿔의 **높이만** 바꿔서, 원뿔에 담은 물을 **한 번** 부었을 때 원기둥(높이 6 cm)이 꼭 맞게 가득 차게 해 보세요.",
        widget: "ConeWaterPour",
        params: { shape: "cone", shapes: ["cone"], coneHeight: 6 },
        goal: (s) => {
          const m = pour(s);
          return !!m && m.full && m.pours === 1;
        },
        hints: ["밑면이 같으면 원뿔의 부피는 같은 높이인 원기둥의 $\\frac{1}{3}$이에요.", "한 번 부을 때 오르는 물 높이는 원뿔 높이의 $\\frac{1}{3}$이에요. 6 cm가 오르려면?"],
        explain: "밑면이 같으면 한 번 부을 때 오르는 물 높이는 원뿔 높이의 $\\frac{1}{3}$이에요. 6 cm를 채우려면 원뿔의 높이가 $6 \\times 3 = 18$ cm여야 해요.",
      },
    },
    {
      id: "cone-surface-96",
      title: "원뿔의 겉넓이",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "밑면의 반지름이 6 cm, 모선의 길이가 10 cm인 원뿔의 겉넓이는 $\\square\\pi\\,\\text{cm}^2$예요. □에 알맞은 수를 쓰세요.",
        answer: 96,
        unit: "π",
        hints: ["밑넓이 $\\pi r^2$과 옆넓이 $\\pi r l$을 더해요."],
        explain: "밑넓이 $36\\pi$, 옆넓이 $\\pi \\times 6 \\times 10 = 60\\pi$이니 겉넓이는 $96\\pi\\,(\\text{cm}^2)$예요.",
      },
    },
    {
      id: "third-left",
      title: "아르키메데스의 실험",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "물이 가득 찬 원기둥에 구를 넣었다 꺼내서 **남은 물이 원기둥의 정확히 $\\frac{1}{3}$**이 되게 만들어 보세요. 구는 마지막에 원기둥 밖으로 완전히 꺼내야 해요.",
        widget: "SphereCylinderArchimedes",
        params: { mode: "volume", modes: ["volume"], r: 2 },
        goal: (s) => {
          const m = sph(s);
          return !!m && m.sphereOut && Math.abs(m.waterFrac - 1 / 3) < 1e-6;
        },
        hints: ["구를 조금만 넣으면 물이 조금만 넘쳐요. 넘친 물은 구가 잠긴 부분의 부피예요.", "구를 바닥까지 완전히 담갔다가 끝까지 꺼내 보세요."],
        explain: "구를 완전히 잠기게 하면 구의 부피만큼, 곧 원기둥의 $\\frac{2}{3}$만큼 물이 넘쳐요. 구를 꺼내면 $1 - \\frac{2}{3} = \\frac{1}{3}$이 남아요.",
      },
    },
    {
      id: "ice-cream",
      title: "아이스크림 콘",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "밑면의 반지름이 3 cm, 높이가 4 cm인 원뿔 모양 콘 위에 반지름이 3 cm인 **반구** 모양 아이스크림을 올렸어요. 콘 안과 반구를 합한 전체의 부피는 $\\square\\pi\\,\\text{cm}^3$예요. □에 알맞은 수를 쓰세요.",
        answer: 30,
        unit: "π",
        hints: ["반구는 구의 절반이에요. 구의 부피는 $\\frac{4}{3}\\pi r^3$이에요.", "원뿔의 부피는 $\\frac{1}{3}\\pi r^2 h$예요."],
        explain: "반구 $\\frac{1}{2} \\times \\frac{4}{3}\\pi \\times 27 = 18\\pi$, 원뿔 $\\frac{1}{3} \\times \\pi \\times 9 \\times 4 = 12\\pi$이니 모두 $30\\pi\\,(\\text{cm}^3)$예요.",
      },
    },
  ],
};

export default lesson;
