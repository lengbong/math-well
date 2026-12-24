/**
 * 삼각형의 두 변의 중점을 이은 선분과 무게중심(중2 도형의 닮음).
 * 위젯: TriangleMidCentroid(중점을 이은 선분 / 균형점 찾기 / 중선과 무게중심),
 *       ParallelCutRatio(중점을 지나는 평행선)
 */
import type { Lesson } from "@/content/types";
import type { TriangleMidCentroidState } from "@/widgets/TriangleMidCentroid";
import type { ParallelCutRatioState } from "@/widgets/ParallelCutRatio";

const tri = (s: unknown): TriangleMidCentroidState | null => (s && typeof s === "object" && "balanced" in s && "mn" in s ? (s as TriangleMidCentroidState) : null);
const cut = (s: unknown): ParallelCutRatioState | null => (s && typeof s === "object" && "nt" in s && "parallel" in s ? (s as ParallelCutRatioState) : null);

const lesson: Lesson = {
  conceptId: "m2-midpoint-centroid",

  hook: {
    title: "삼각형 판을 연필 끝 하나로 받치려면",
    comic: [
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "worried" }, { who: "harin", mood: "neutral" }],
        prop: { item: "paper", label: "두꺼운 종이" },
        lines: [{ who: "doyun", text: "두꺼운 종이 삼각형을 연필\u00a0끝 하나로 받치려는데, 자꾸 한쪽으로 떨어져." }],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "happy", pose: "think" }, { who: "doyun", mood: "neutral" }],
        lines: [
          { who: "harin", text: "왜 떨어질까? 아, 높이의 딱 절반을 받치면 위아래 무게가 같겠다!" },
          { who: "doyun", text: "오, 그럴듯한데. 해 보자." },
        ],
      },
      {
        scene: "classroom",
        narration: "높이의 절반을 받쳐 봤더니",
        actors: [{ who: "doyun", mood: "surprised" }, { who: "harin", mood: "worried" }],
        lines: [
          { who: "doyun", text: "어, 넓은 아래쪽으로 기울어 버렸어." },
          { who: "harin", text: "높이의 절반인데 왜 안 맞지?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "pago", mood: "thinking" }, { who: "harin", mood: "thinking" }],
        lines: [{ who: "pago", text: "판이 어느 쪽으로도 기울지 않는 단 한 점은 어떻게 찾을까요?" }],
      },
    ],
    md: `판이 기우는 쪽을 보여 주는 화살표를 따라 받침점 P를 옮겨, 판이 기울지 않는 자리를 찾아보세요. 그 자리는 삼각형의 어디쯤인가요?`,
    widget: { widget: "TriangleMidCentroid", params: { mode: "balance", lock: ["shape"] } },
  },

  steps: [
    {
      id: "midsegment",
      title: "두 변의 중점을 이으면",
      blocks: [
        {
          type: "text",
          md: "$\\triangle ABC$에서 변 $AB$의 중점을 M, 변 $AC$의 중점을 N이라고 해요. 꼭짓점을 이리저리 끌어 삼각형의 모양을 바꾸면서 선분 $MN$과 변 $BC$를 비교해 보세요.",
        },
        {
          type: "widget",
          widget: "TriangleMidCentroid",
          params: { mode: "midsegment", lock: ["medial"] },
          caption: "삼각형이 뾰족해지든 납작해지든, MN ÷ BC의 값은 어떻게 되나요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\triangle ABC$에서 두 변 $AB$, $AC$의 중점을 각각 M, N이라고 해요. $\\overline{BC} = 10\\text{ cm}$일 때 $\\overline{MN}$의 길이는 몇 cm일까요?",
            answer: 5,
            unit: "cm",
            hints: ["위젯에서 MN ÷ BC의 값이 얼마였나요?"],
            explain: "두 변의 중점을 이은 선분의 길이는 나머지 한 변의 길이의 절반이에요. $\\overline{MN} = \\frac{1}{2} \\times 10 = 5\\text{ (cm)}$예요.",
          },
        },
        {
          type: "anim",
          anim: "M2MidpointDouble",
          caption: "작은 삼각형 AMN을 A를 중심으로 두 배로 키우고 MN을 그대로 내려 BC에 대면 어떻게 되는지 보세요.",
        },
        {
          type: "check",
          key: "midsegment.see",
          question: {
            kind: "numeric",
            prompt: "이번에는 변 $AB$, $AC$ 위에 $\\overline{AB} = 3\\,\\overline{AP}$, $\\overline{AC} = 3\\,\\overline{AQ}$가 되는 점 P, Q를 잡았어요. 그림처럼 작은 삼각형 APQ를 A를 중심으로 키워 $\\triangle ABC$에 꼭 맞췄어요. $\\overline{BC} = 18\\text{ cm}$일 때 $\\overline{PQ}$의 길이는 몇 cm일까요?",
            answer: 6,
            unit: "cm",
            hints: ["점 P가 점 B까지 가려면 A에서 떨어진 거리가 몇 배가 되어야 하나요?", "변 $AP$가 늘어난 만큼 $\\overline{PQ}$도 똑같은 배로 늘어나 변 $BC$가 돼요."],
            explain: "$\\overline{AB}$가 $\\overline{AP}$의 3배이니 $\\triangle APQ$를 세 배로 키우면 $\\triangle ABC$에 꼭 맞아요. $\\overline{PQ}$도 세 배가 되어 변 $BC$가 되니 $\\overline{PQ} = 18 \\div 3 = 6\\text{ (cm)}$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "삼각형의 두 변의 중점을 이은 선분의 성질",
          md: "$\\triangle ABC$에서 $\\overline{AM} = \\overline{MB}$, $\\overline{AN} = \\overline{NC}$이면\n\n$\\overline{MN} \\parallel \\overline{BC}$, $\\quad \\overline{MN} = \\dfrac{1}{2}\\,\\overline{BC}$",
        },
      ],
    },
    {
      id: "why-half",
      title: "까닭: 닮음비가 1 : 2인 두 삼각형",
      blocks: [
        {
          type: "text",
          md: `M, N이 중점이면 $\\overline{AM} : \\overline{MB} = \\overline{AN} : \\overline{NC} = 1 : 1$이에요. 두 변을 같은 비로 나누니 $\\overline{MN} \\parallel \\overline{BC}$예요. 그리고 $\\triangle AMN \\backsim \\triangle ABC$이고 닮음비가 $\\overline{AM} : \\overline{AB} = 1 : 2$라서 $\\overline{MN}$은 $\\overline{BC}$의 절반이에요.

거꾸로도 생각해 볼 수 있어요. 아래에서 점 D는 변 $AB$의 **중점**에 고정되어 있어요. 점 E를 움직여 $\\overline{DE} \\parallel \\overline{BC}$가 되게 해 보세요. 그때 E는 변 $AC$의 어디에 있나요?`,
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "점 E를 끌어 $\\overline{DE} \\parallel \\overline{BC}$가 되게 해 보세요.",
            widget: "ParallelCutRatio",
            params: { mode: "free", t: 0.5, s: 0.25, lock: ["D"] },
            goal: (s) => {
              const c = cut(s);
              return !!c && c.mode === "free" && c.parallel && c.nt === 6;
            },
            hints: ["AD : DB = 1 : 1이에요. AE : EC도 같은 비가 되어야 해요."],
            explain: "$\\overline{AE} : \\overline{EC} = 1 : 1$, 곧 E가 변 $AC$의 중점일 때만 평행해요. 한 변의 중점을 지나고 다른 한 변에 평행한 직선은 나머지 변의 중점을 지나요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$\\triangle ABC$에서 변 $AB$의 중점 M을 지나고 변 $BC$에 평행한 직선이 변 $AC$와 만나는 점을 N이라고 하면, **N은 변 $AC$의 중점**이에요. 곧 $\\overline{AN} = \\overline{NC}$예요.",
        },
      ],
    },
    {
      id: "medial",
      title: "세 중점을 모두 이으면",
      blocks: [
        {
          type: "text",
          md: "이번에는 세 변의 중점을 모두 이어 보세요. 삼각형이 네 조각으로 나뉘어요. 네 조각의 모양과 크기를 비교해 보세요.",
        },
        {
          type: "widget",
          widget: "TriangleMidCentroid",
          params: { mode: "midsegment", medial: true, A: [4, 6.5], B: [1, 1], C: [9, 2] },
          caption: "가운데 삼각형 MNL의 세 변은 각각 어느 변의 절반인가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "세 변의 길이가 7 cm, 8 cm, 9 cm인 삼각형이 있어요. 세 변의 중점을 이어서 만든 삼각형의 둘레의 길이는 몇 cm일까요?",
            answer: 12,
            unit: "cm",
            hints: ["가운데 삼각형의 각 변은 처음 삼각형의 한 변의 절반이에요."],
            explain: "세 변이 각각 $\\frac{7}{2}$, $\\frac{8}{2}$, $\\frac{9}{2}$이므로 둘레는 $\\frac{7 + 8 + 9}{2} = 12\\text{ (cm)}$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "세 변의 중점을 이으면 처음 삼각형과 닮음비가 $1 : 2$인 삼각형 네 개가 생겨요. 네 삼각형은 세 변의 길이가 각각 같아서 서로 **합동**이에요.",
        },
      ],
    },
    {
      id: "median",
      title: "중선과 무게중심",
      blocks: [
        {
          type: "text",
          md: "삼각형의 한 꼭짓점과 그 대변의 중점을 이은 선분을 **중선**이라고 해요. 한 삼각형에는 중선이 세 개 있어요. 아래에서 중선의 수를 하나씩 늘려 보고, 삼각형의 모양도 바꿔 보세요.",
        },
        {
          type: "widget",
          widget: "TriangleMidCentroid",
          params: { mode: "centroid", medians: 1, lock: ["areas"] },
          caption: "세 번째 중선은 앞의 두 중선이 만난 점을 지나가나요? AG와 GD의 길이도 비교해 보세요.",
        },
        {
          type: "anim",
          anim: "M2CentroidStrips",
          caption: "판을 가는 띠로 자르면 띠마다의 균형점이 어디에 모이고, 그 점이 중선을 어떻게 나누는지 보세요.",
        },
        {
          type: "check",
          key: "median.2",
          question: {
            kind: "numeric",
            prompt: "$\\triangle ABC$의 무게중심을 G, 중선 $AD$의 길이를 9 cm라고 할 때, $\\overline{AG}$의 길이는 몇 cm일까요?",
            answer: 6,
            unit: "cm",
            hints: ["무게중심은 중선을 꼭짓점 쪽에서부터 2 : 1로 나눠요.", "중선 전체를 3칸으로 보면 AG는 몇 칸인가요?"],
            explain: "$\\overline{AG} : \\overline{GD} = 2 : 1$이므로 $\\overline{AG} = 9 \\times \\frac{2}{3} = 6\\text{ (cm)}$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "삼각형의 무게중심",
          md: `- 삼각형의 세 중선은 한 점에서 만나요. 이 점을 **무게중심**이라고 해요.
- 무게중심은 세 중선의 길이를 각 꼭짓점으로부터 **$2 : 1$**로 나눠요.`,
        },
        {
          type: "callout",
          tone: "warn",
          title: "2 : 1의 방향",
          md: "긴 쪽이 **꼭짓점 쪽**이에요. $\\overline{AG} : \\overline{GD} = 2 : 1$이지 $1 : 2$가 아니에요. 그리고 $\\overline{AG}$는 중선 전체의 $\\frac{2}{3}$이지 $\\frac{1}{2}$이 아니에요.",
        },
      ],
    },
    {
      id: "balance",
      title: "무게중심과 넓이",
      blocks: [
        {
          type: "text",
          md: "처음에 찾았던 균형점이 바로 무게중심이에요. 이번에는 세 중선이 삼각형을 나눈 여섯 조각을 살펴봐요. 삼각형의 모양을 바꿔도 여섯 조각의 넓이는 어떤가요?",
        },
        {
          type: "widget",
          widget: "TriangleMidCentroid",
          params: { mode: "centroid", medians: 3, areas: true, lock: ["medians", "areas"] },
          caption: "여섯 조각은 모양이 서로 다른데도 넓이가 같아요. 왜 그럴까요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "넓이가 $36\\text{ cm}^2$인 $\\triangle ABC$의 무게중심을 G라고 할 때, $\\triangle GBC$의 넓이는 몇 $\\text{cm}^2$일까요?",
            answer: 12,
            unit: "cm²",
            hints: ["세 중선은 삼각형을 넓이가 같은 여섯 조각으로 나눠요.", "$\\triangle GBC$는 그 가운데 몇 조각인가요?"],
            explain: "여섯 조각의 넓이는 각각 $36 \\div 6 = 6\\text{ (cm}^2)$이고, $\\triangle GBC$는 두 조각이므로 $12\\text{ cm}^2$예요. $\\triangle GAB$, $\\triangle GBC$, $\\triangle GCA$의 넓이는 모두 전체의 $\\frac{1}{3}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "중선은 삼각형의 넓이를 **이등분**해요. 밑변의 길이가 같고 높이가 같은 두 삼각형으로 나누기 때문이에요. 세 중선을 모두 그으면 넓이가 같은 여섯 개의 삼각형이 생겨요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-half-length",
      question: "두 변의 중점을 이으면 왜 꼭 나머지 변의 절반이에요?",
      answer: [
        {
          type: "text",
          md: "$\\triangle AMN$과 $\\triangle ABC$를 비교해 보세요. $\\overline{AM} : \\overline{AB} = \\overline{AN} : \\overline{AC} = 1 : 2$이고 끼인각 $\\angle A$가 공통이니 SAS 닮음이에요. 닮음비가 $1 : 2$이므로 대응변인 $\\overline{MN}$과 $\\overline{BC}$의 길이의 비도 $1 : 2$예요.",
        },
      ],
      children: [
        {
          id: "why-also-parallel",
          question: "길이가 절반인 건 알겠는데, 왜 평행하기까지 해요?",
          answer: [
            {
              type: "text",
              md: "닮은 삼각형은 대응각의 크기가 같아서 $\\angle AMN = \\angle ABC$예요. 이 두 각은 직선 $AB$가 두 직선 $MN$, $BC$와 만나서 생긴 동위각이에요. 동위각의 크기가 같으니 $\\overline{MN} \\parallel \\overline{BC}$예요.",
            },
          ],
          leadsTo: "m2-parallel-line-ratio",
        },
      ],
    },
    {
      id: "why-concurrent",
      question: "세 중선이 왜 한 점에서 만나요? 우연 아니에요?",
      answer: [
        {
          type: "text",
          md: `먼저 두 중선 $BE$, $CF$가 만나는 점을 G라고 해요(E, F는 변 $AC$, $AB$의 중점). 두 변의 중점을 이은 선분의 성질에서 $\\overline{FE} \\parallel \\overline{BC}$이고 $\\overline{FE} = \\frac{1}{2}\\overline{BC}$예요.

$\\triangle GEF$와 $\\triangle GBC$는 엇각이 같아서 AA 닮음이고 닮음비가 $1 : 2$예요. 그래서 $\\overline{BG} : \\overline{GE} = 2 : 1$이에요. 같은 방법으로 중선 $AD$도 중선 $BE$를 $2 : 1$로 나누는 점에서 만나요. 선분 $BE$를 B에서부터 $2 : 1$로 나누는 점은 하나뿐이니, 세 중선은 같은 점 G를 지나요.`,
        },
        { type: "widget", widget: "TriangleMidCentroid", params: { mode: "centroid", medians: 2, lock: ["areas"] }, caption: "모양을 어떻게 바꿔도 세 번째 중선이 G를 지나는지 확인해 보세요." },
      ],
      children: [
        {
          id: "why-two-to-one",
          question: "왜 하필 2 : 1이에요? 1 : 1이면 더 깔끔할 텐데요.",
          answer: [
            {
              type: "text",
              md: "$2 : 1$은 중점을 이은 선분이 대변의 **절반**이라는 데서 나와요. $\\triangle GBC$와 $\\triangle GEF$의 닮음비가 $\\overline{BC} : \\overline{FE} = 2 : 1$이니, G에서 B까지와 G에서 E까지의 거리의 비도 $2 : 1$이 돼요. 절반이라는 성질이 그대로 옮겨 온 거예요.",
            },
          ],
          leadsTo: "m2-triangle-similarity",
        },
      ],
    },
    {
      id: "why-balance",
      question: "왜 세 중선이 만나는 점에서 판이 균형을 잡아요?",
      answer: [
        {
          type: "text",
          md: "삼각형 판을 변 $BC$에 평행한 아주 가는 띠로 잘게 썰었다고 생각해 보세요. 띠 하나하나는 가운데를 받치면 균형이 잡혀요. 그런데 이 띠들의 가운데 점은 모두 중선 $AD$ 위에 있어요. 그래서 중선 $AD$를 따라 자를 대고 받치면 판이 좌우로 기울지 않아요. 다른 중선에서도 마찬가지이니, 두 중선이 만나는 점 하나만 받쳐도 균형이 잡혀요.",
        },
      ],
      children: [
        {
          id: "why-strip-midpoints",
          question: "띠의 가운데 점이 왜 모두 중선 위에 있어요?",
          answer: [
            {
              type: "text",
              md: "변 $BC$에 평행한 선분 $PQ$를 그으면(P는 변 $AB$ 위, Q는 변 $AC$ 위) 중선 $AD$와 만나는 점 R에 대하여 $\\overline{PR} : \\overline{BD} = \\overline{AR} : \\overline{AD} = \\overline{RQ} : \\overline{DC}$예요. $\\overline{BD} = \\overline{DC}$이므로 $\\overline{PR} = \\overline{RQ}$, 곧 R은 선분 $PQ$의 중점이에요.",
            },
          ],
          leadsTo: "m2-parallel-line-ratio",
        },
        {
          id: "why-area-bisect",
          question: "넓이를 반으로 나누는 직선은 모두 무게중심을 지나요?",
          answer: [
            {
              type: "text",
              md: "아니에요. 중선은 넓이를 이등분하고 무게중심을 지나지만, 넓이를 이등분하는 직선이 모두 무게중심을 지나는 것은 아니에요. 예를 들어 무게중심을 지나고 변 $BC$에 평행한 직선은 삼각형을 위쪽의 작은 삼각형과 아래쪽 사다리꼴로 나누는데, 위쪽 삼각형은 전체 삼각형에 비해 밑변도 $\\frac{2}{3}$배, 높이도 $\\frac{2}{3}$배예요. 그래서 넓이는 전체의 $\\frac{2}{3} \\times \\frac{2}{3} = \\frac{4}{9}$로, 절반보다 작아요.",
            },
          ],
          leadsTo: "e6-polygon-area",
        },
      ],
    },
    {
      id: "why-different-centers",
      question: "외심, 내심도 삼각형의 '중심'이라던데, 무게중심과 뭐가 달라요?",
      answer: [
        {
          type: "text",
          md: `만드는 방법과 성질이 달라요.

- **외심**: 세 변의 수직이등분선이 만나는 점. 세 꼭짓점까지의 거리가 같아요.
- **내심**: 세 내각의 이등분선이 만나는 점. 세 변까지의 거리가 같아요.
- **무게중심**: 세 중선이 만나는 점. 중선을 $2 : 1$로 나눠요.

보통은 세 점이 서로 다른 자리에 있고, 정삼각형에서는 세 점이 한 점으로 겹쳐요.`,
        },
      ],
      children: [
        {
          id: "why-centroid-inside",
          question: "외심은 삼각형 밖에 있을 때도 있던데, 무게중심도 그래요?",
          answer: [
            {
              type: "text",
              md: "무게중심은 언제나 삼각형의 안쪽에 있어요. 중선은 꼭짓점과 대변 위의 점을 이은 선분이라 삼각형 안에 있고, 무게중심은 그 중선 위의 점이기 때문이에요. 외심은 둔각삼각형에서 삼각형 밖에 있어요.",
            },
          ],
          leadsTo: "m2-circumcenter-incenter",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "mn-length",
      title: "중점을 이은 선분",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\triangle ABC$에서 두 변 $AB$, $AC$의 중점을 각각 M, N이라고 해요. $\\overline{MN} = 7\\text{ cm}$일 때 $\\overline{BC}$의 길이는 몇 cm일까요?",
        answer: 14,
        unit: "cm",
        hints: ["$\\overline{MN}$은 $\\overline{BC}$의 절반이에요."],
        explain: "$\\overline{MN} = \\frac{1}{2}\\overline{BC}$이므로 $\\overline{BC} = 2 \\times 7 = 14\\text{ (cm)}$예요.",
      },
    },
    {
      id: "gd-length",
      title: "중선 위의 무게중심",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\triangle ABC$의 무게중심을 G라고 해요. 중선 $AD$의 길이가 12 cm일 때 $\\overline{GD}$의 길이는 몇 cm일까요?",
        answer: 4,
        unit: "cm",
        hints: ["$\\overline{AG} : \\overline{GD} = 2 : 1$이에요. $\\overline{GD}$는 중선 전체의 몇 분의 몇인가요?"],
        explain: "$\\overline{GD}$는 중선 전체의 $\\frac{1}{3}$이므로 $12 \\times \\frac{1}{3} = 4\\text{ (cm)}$예요.",
      },
    },
    {
      id: "find-balance",
      title: "균형점 찾기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "이번에는 길쭉하게 기운 삼각형 판이에요. 받침점 P를 끌어 판이 균형을 잡는 자리를 찾아보세요.",
        widget: "TriangleMidCentroid",
        params: { mode: "balance", A: [8, 6.5], B: [1, 2.5], C: [9, 0.5], lock: ["shape", "medians"] },
        goal: (s) => {
          const t = tri(s);
          return !!t && t.mode === "balance" && t.balanced;
        },
        hints: ["화살표가 가리키는 쪽이 무거운 쪽이에요. 그쪽으로 P를 옮겨요.", "마음속으로 중선 두 개를 그어 보세요. 꼭짓점과 맞은편 변의 한가운데를 잇는 선이에요."],
        explain: "균형점은 세 중선이 만나는 무게중심이에요. 각 중선을 꼭짓점에서부터 $2 : 1$로 나누는 자리에 있어요.",
      },
    },
    {
      id: "make-mn",
      title: "MN의 길이 맞추기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "꼭짓점을 끌어 삼각형의 모양을 바꿔서, 두 변의 중점을 이은 선분 $MN$의 길이가 **3.5**가 되게 해 보세요.",
        widget: "TriangleMidCentroid",
        params: { mode: "midsegment", lock: ["medial"] },
        goal: (s) => {
          const t = tri(s);
          return !!t && t.mode === "midsegment" && Math.abs(t.mn - 3.5) < 1e-9;
        },
        hints: ["MN의 길이를 정하는 것은 어느 변인가요? 꼭짓점 A를 움직이면 MN의 길이가 바뀌나요?", "BC의 길이가 얼마가 되어야 할까요?"],
        explain: "$\\overline{MN} = \\frac{1}{2}\\overline{BC}$이므로 $\\overline{BC} = 7$이 되게 B나 C를 옮기면 돼요. 꼭짓점 A는 어디에 있든 상관없어요.",
      },
    },
    {
      id: "medial-perimeter",
      title: "가운데 삼각형의 둘레",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\triangle ABC$에서 $\\overline{AB} = 8\\text{ cm}$, $\\overline{BC} = 10\\text{ cm}$, $\\overline{CA} = 12\\text{ cm}$예요. 세 변의 중점을 이어서 만든 삼각형의 둘레의 길이는 몇 cm일까요?",
        answer: 15,
        unit: "cm",
        hints: ["가운데 삼각형의 세 변은 각각 처음 삼각형의 세 변의 절반이에요."],
        explain: "세 변이 4 cm, 5 cm, 6 cm이므로 둘레는 $4 + 5 + 6 = 15\\text{ (cm)}$예요.",
      },
    },
    {
      id: "parallel-through-g",
      title: "무게중심을 지나는 평행선",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\triangle ABC$에서 $\\overline{BC} = 12\\text{ cm}$예요. 무게중심 G를 지나고 변 $BC$에 평행한 직선이 두 변 $AB$, $AC$와 만나는 점을 각각 P, Q라고 할 때, $\\overline{PQ}$의 길이는 몇 cm일까요?",
        figure: { anim: "M2FigParallelCut", params: { left: [2, 1], names: ["P", "Q"], g: true, baseLabel: "12 cm", cutLabel: "?" }, alt: "삼각형 ABC 안에 무게중심 G가 있고, G를 지나 변 BC와 평행한 선분이 변 AB와 P에서, 변 AC와 Q에서 만나요. 변 BC에 12 cm가 적혀 있고, 선분 PQ에 물음표가 있어요." },
        answer: 8,
        unit: "cm",
        hints: ["중선 $AD$를 그어 보세요. $\\overline{AG} : \\overline{AD}$는 얼마인가요?", "$\\triangle APQ \\backsim \\triangle ABC$이고 닮음비는 $\\overline{AG} : \\overline{AD}$와 같아요."],
        explain: "중선 $AD$에서 $\\overline{AG} : \\overline{AD} = 2 : 3$이에요. $\\overline{PQ} \\parallel \\overline{BC}$이므로 $\\triangle APG \\backsim \\triangle ABD$에서 $\\overline{AP} : \\overline{AB} = 2 : 3$이고, $\\triangle APQ \\backsim \\triangle ABC$의 닮음비도 $2 : 3$이에요. 따라서 $\\overline{PQ} = 12 \\times \\frac{2}{3} = 8\\text{ (cm)}$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "surprised" }],
      prop: { anim: "M2CentroidStrips" },
      lines: [{ who: "harin", text: "띠의 가운데 점이 모두 중선 위에 있네. 절반이 아니라 아래에서 3분의 1 높이였어!" }],
    },
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "happy", pose: "cheer" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "doyun", text: "세 중선이 만나는 데를 받치니까 정말 가만히 있어!" },
        { who: "pago", text: "그 점이 무게중심이에요. 세 중선을 $2 : 1$로 나눠요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M2CentroidStrips" },
    line: "중점을 이은 선분은 나머지 변과 평행하고 길이가 절반이에요. 세 중선은 무게중심에서 2 : 1로 나뉘어요.",
  },
};

export default lesson;
