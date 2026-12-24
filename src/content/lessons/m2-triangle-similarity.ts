/**
 * 삼각형의 닮음 조건(중2 도형의 닮음).
 * 위젯: SimilarTriangleMaker(조건만 맞춰 삼각형을 만들고 나머지가 저절로 맞는지 보기),
 *       ShadowHeightFinder(그림자로 높이 재기)
 */
import type { Lesson } from "@/content/types";
import type { SimilarTriangleMakerState } from "@/widgets/SimilarTriangleMaker";

const maker = (s: unknown): SimilarTriangleMakerState | null => (s && typeof s === "object" && "similar" in s && "complete" in s ? (s as SimilarTriangleMakerState) : null);

const lesson: Lesson = {
  conceptId: "m2-triangle-similarity",

  hook: {
    title: "막대 하나로 피라미드의 높이를 재다",
    comic: [
      {
        scene: "outdoors",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "surprised" }],
        prop: { item: "book", label: "탈레스 이야기" },
        lines: [
          { who: "doyun", text: "탈레스는 막대 하나와 그림자로 피라미드의 높이를 쟀대." },
          { who: "harin", text: "꼭대기까지 올라가지도 않고? 어떻게?" },
        ],
      },
      {
        scene: "outdoors",
        narration: "막대와 피라미드가 만드는 두 삼각형",
        actors: [{ who: "junho", mood: "thinking", pose: "point" }, { who: "minseo", mood: "thinking" }],
        lines: [
          { who: "junho", text: "모양이 같은지 확인하려면 변 셋, 각 셋을 다 재야 할걸!" },
          { who: "minseo", text: "피라미드의 변은 잴\u00a0수가\u00a0없어. 각 하나만 같으면 되지 않을까?" },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "pago", mood: "neutral" }],
        lines: [{ who: "pago", text: "두 삼각형의 모양이 같다고 하려면, 적어도 무엇이 같아야 할까요?" }],
      },
    ],
    md: `아래에서 꼭짓점 D를 끌어 **두 각만** $\\triangle ABC$와 같게 맞춰 보세요. 맞추라고 하지 않은 나머지는 어떻게 되나요?`,
    widget: { widget: "SimilarTriangleMaker", params: { mode: "AA", ef: 6 } },
  },

  steps: [
    {
      id: "sss",
      title: "세 쌍의 변의 길이의 비가 같으면 (SSS 닮음)",
      blocks: [
        {
          type: "text",
          md: "변 $EF$의 길이는 변 $BC$의 2배로 정해 두었어요. 꼭짓점 D를 끌어 나머지 두 변도 $\\triangle ABC$의 대응변의 **딱 2배**가 되게 맞춰 보세요. 각은 하나도 재지 않아요.",
        },
        {
          type: "widget",
          widget: "SimilarTriangleMaker",
          params: { mode: "SSS", ef: 8 },
          caption: "세 변의 비를 모두 맞추는 순간, 아래 '나머지' 줄의 세 각은 어떻게 되나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "세 쌍의 대응변의 길이의 비를 모두 같게 맞췄을 때, 세 쌍의 대응각은 어떻게 되었나요?",
            choices: ["모두 달라졌어요", "한 쌍만 같아졌어요", "세 쌍 모두 같아졌어요", "그때그때 달라요"],
            answer: 2,
            hints: ["위젯에서 D를 끌어 조건을 맞춘 뒤 아래 줄의 ∠D, ∠E, ∠F를 보세요."],
            explain: "세 변의 길이가 정해지면 삼각형은 하나로 정해져요(SSS 합동). $\\triangle ABC$를 2배로 확대한 삼각형과 $\\triangle DEF$는 세 변의 길이가 같아 합동이고, 그래서 세 각도 모두 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "SSS 닮음",
          md: "**세 쌍의 대응변의 길이의 비가 같으면** 두 삼각형은 닮음이에요.\n\n$a : a' = b : b' = c : c'$",
        },
      ],
    },
    {
      id: "sas",
      title: "두 쌍의 변의 길이의 비와 끼인각이 같으면 (SAS 닮음)",
      blocks: [
        {
          type: "text",
          md: "이번에는 변을 두 쌍만 맞춰요. 대신 두 변 사이에 **끼인각** $\\angle E$를 $\\angle B$와 같게 맞춰요. 변 $EF$는 변 $BC$의 1.5배예요.",
        },
        {
          type: "widget",
          widget: "SimilarTriangleMaker",
          params: { mode: "SAS", ef: 6 },
          caption: "'D가 놓일 수 있는 자리 보기'를 켜 보세요. ∠E가 정해지면 D는 어느 선 위에 있어야 하나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\triangle ABC$와 $\\triangle DEF$에서 $\\overline{AB} : \\overline{DE} = \\overline{BC} : \\overline{EF} = 2 : 3$이에요. 어떤 각이 같으면 SAS 닮음이라고 할 수 있을까요?",
            choices: ["$\\angle A = \\angle D$", "$\\angle B = \\angle E$", "$\\angle C = \\angle F$", "어떤 각이든 한 쌍만 같으면 돼요"],
            answer: 1,
            hints: ["변 AB와 변 BC가 함께 지나는 꼭짓점을 찾아보세요."],
            explain: "변 $AB$와 변 $BC$의 끼인각은 $\\angle B$, 변 $DE$와 변 $EF$의 끼인각은 $\\angle E$예요. 끼인각이 아닌 각이 같을 때는 닮음이 아닐 수도 있어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "SAS 닮음",
          md: "**두 쌍의 대응변의 길이의 비가 같고, 그 끼인각의 크기가 같으면** 두 삼각형은 닮음이에요.",
        },
      ],
    },
    {
      id: "aa",
      title: "두 쌍의 각이 같으면 (AA 닮음)",
      blocks: [
        {
          type: "text",
          md: "이번에는 변의 길이를 하나도 맞추지 않아요. $\\angle E$와 $\\angle F$만 $\\angle B$, $\\angle C$와 같게 만들어 보세요. 변 $EF$의 길이를 슬라이더로 바꿔 가며 여러 번 해 보세요.",
        },
        {
          type: "widget",
          widget: "SimilarTriangleMaker",
          params: { mode: "AA", ef: 5, adjust: true },
          caption: "EF의 길이를 바꿔도, 두 각만 맞추면 세 변의 비가 늘 같아지나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\triangle ABC$에서 $\\angle A = 50^\\circ$, $\\angle B = 60^\\circ$이고, $\\triangle DEF$에서 $\\angle D = 50^\\circ$, $\\angle F = 70^\\circ$예요. 두 삼각형은 닮음일까요?",
            choices: ["닮음이에요. $\\triangle ABC \\backsim \\triangle DEF$", "닮음이에요. $\\triangle ABC \\backsim \\triangle DFE$", "각이 한 쌍만 같아서 닮음이 아니에요", "변의 길이를 몰라서 알 수 없어요"],
            answer: 0,
            hints: ["$\\triangle ABC$의 나머지 한 각 $\\angle C$를 구해 보세요.", "크기가 같은 각끼리 대응점이에요."],
            explain: "$\\angle C = 180^\\circ - (50^\\circ + 60^\\circ) = 70^\\circ$예요. $\\angle A = \\angle D = 50^\\circ$, $\\angle C = \\angle F = 70^\\circ$로 두 쌍의 각이 같으니 AA 닮음이에요. A↔D, C↔F이므로 B↔E이고, $\\triangle ABC \\backsim \\triangle DEF$로 써요.",
          },
        },
        {
          type: "anim",
          anim: "M2TwoAnglesFit",
          caption: "두 각만 같은 작은 삼각형을 큰 삼각형의 구석에 넣고 키우면 어디서 꼭 맞는지 보세요.",
        },
        {
          type: "check",
          key: "aa.see",
          question: {
            kind: "numeric",
            prompt: "그림의 작은 삼각형 ABC는 $\\overline{AB} = 2.5$, $\\overline{BC} = 4$예요. $\\angle E$와 $\\angle F$는 그대로 두고 변 $EF$의 길이만 12로 바꾸어 $\\triangle DEF$를 다시 그렸어요. $\\overline{DE}$의 길이는 얼마일까요?",
            answer: 7.5,
            hints: ["두 각이 그대로이니 $\\triangle ABC$를 키우면 새 $\\triangle DEF$에도 꼭 맞아요.", "변 $BC$를 몇 배로 키워야 변 $EF$와 같아지나요?"],
            explain: "변 $EF$는 변 $BC$의 $12 \\div 4 = 3$(배)예요. 두 각이 같으면 세 변의 비가 모두 같으니 변 $DE$도 변 $AB$의 3배, $2.5 \\times 3 = 7.5$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "AA 닮음",
          md: "**두 쌍의 대응각의 크기가 각각 같으면** 두 삼각형은 닮음이에요. 세 내각의 합이 $180^\\circ$라서 두 각이 같으면 나머지 한 각도 저절로 같아요.",
        },
      ],
    },
    {
      id: "one-angle",
      title: "각 하나만 같으면?",
      blocks: [
        {
          type: "text",
          md: "두 각이면 충분했어요. 그럼 각 **하나**만 같아도 될까요? 직접 반례를 만들어 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "$\\angle E$를 $\\angle B$와 같게 맞추되, $\\triangle ABC$와 **닮음이 아닌** 삼각형 DEF를 만들어 보세요.",
            widget: "SimilarTriangleMaker",
            params: { mode: "A", ef: 6, loci: true },
            goal: (s) => {
              const t = maker(s);
              return !!t && t.mode === "A" && t.complete && !t.similar;
            },
            hints: ["점선 위에 D를 올리면 ∠E가 ∠B와 같아져요.", "점선 위에서 D를 위아래로 옮겨 보세요. ∠F가 계속 바뀌어요."],
            explain: "$\\angle E = \\angle B$인 점 D는 점선(반직선) 위 어디에나 놓을 수 있어요. 그 가운데 딱 한 곳에서만 닮음이 되고, 나머지 자리에서는 $\\angle F$와 변의 길이의 비가 달라져요. 각 하나로는 삼각형의 모양이 정해지지 않아요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "닮음 조건이 아닌 것",
          md: `- **한 쌍의 각만** 같을 때: 모양이 다른 삼각형을 얼마든지 만들 수 있어요.
- 두 쌍의 변의 길이의 비가 같고 **끼인각이 아닌 각**이 같을 때: 닮음이 아닐 수 있어요.

닮음 조건을 쓸 때는 SSS, SAS, AA 가운데 어느 것인지 꼭 확인하세요.`,
        },
      ],
    },
    {
      id: "shadow",
      title: "닮음으로 닿을 수 없는 높이 재기",
      blocks: [
        {
          type: "text",
          md: "햇빛은 아주 먼 곳에서 오기 때문에 가까이 있는 두 물체에는 나란하게(평행하게) 비쳐요. 그래서 같은 시각에 땅에 수직으로 선 막대와 나무는 햇빛, 그림자와 함께 **닮은 직각삼각형**을 만들어요. 막대 그림자의 끝을 끌어 해의 높이를 바꿔 보세요.",
        },
        {
          type: "widget",
          widget: "ShadowHeightFinder",
          params: { tree: 6, stick: 2, shadow: 3 },
          caption: "해의 높이가 달라져도 변하지 않는 것은 무엇인가요? 나무의 높이를 어림한 뒤 확인해 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "같은 시각에 높이가 1 m인 막대의 그림자가 1.5 m, 나무의 그림자가 9 m였어요. 나무의 높이는 몇 m일까요?",
            answer: 6,
            unit: "m",
            hints: ["막대와 나무가 만드는 두 직각삼각형은 AA 닮음이에요.", "$1 : 1.5 = (\\text{나무의 높이}) : 9$"],
            explain: "두 직각삼각형은 직각과 햇빛이 땅과 이루는 각이 각각 같아서 AA 닮음이에요. $1 : 1.5 = h : 9$에서 $1.5h = 9$이므로 $h = 6\\text{ m}$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "직접 잴 수 없는 길이도 **닮은 삼각형을 찾으면** 비례식으로 구할 수 있어요. 닮음을 찾을 때 가장 자주 쓰는 조건은 AA 닮음이에요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-aa-enough",
      question: "합동은 ASA처럼 변이 꼭 있어야 하는데, 닮음은 왜 각 두 개(AA)만으로 충분해요?",
      answer: [
        {
          type: "text",
          md: "합동은 모양과 **크기**가 모두 같아야 해서, 크기를 정해 줄 변의 길이가 적어도 하나 필요해요. 닮음은 **모양만** 같으면 되니 크기를 정할 필요가 없어요. 삼각형의 모양은 각이 정하고, 두 각을 알면 세 번째 각도 정해지니 각 두 개면 충분해요.",
        },
      ],
      children: [
        {
          id: "why-aa-gives-ratio",
          question: "두 각이 같으면 왜 변의 길이의 비까지 저절로 같아져요?",
          answer: [
            {
              type: "text",
              md: "$\\triangle ABC$를 변 $BC$가 변 $EF$와 길이가 같아질 때까지 확대했다고 생각해 보세요. 확대해도 각은 그대로이니, 확대한 삼각형과 $\\triangle DEF$는 한 변의 길이가 같고 그 양 끝각이 각각 같아요. 그러면 ASA 합동이에요. $\\triangle DEF$가 $\\triangle ABC$를 확대한 것과 합동이니, 정의에 따라 두 삼각형은 닮음이고 세 변의 비가 모두 같아요.",
            },
          ],
          leadsTo: "m1-triangle-congruence",
        },
      ],
    },
    {
      id: "why-not-one-angle",
      question: "삼각형은 각만 같으면 닮음인데, 사각형은 왜 각이 다 같아도 닮음이 아닐 수 있어요?",
      answer: [
        {
          type: "text",
          md: "삼각형은 세 각이 정해지면 모양이 한 가지로 굳어요. 변 하나를 늘이려면 각이 반드시 바뀌어야 하기 때문이에요. 사각형은 달라요. 직사각형을 가로로만 늘여도 네 각은 여전히 $90^\\circ$예요. 각을 그대로 둔 채 변의 길이의 비를 바꿀 수 있어서, 각만으로는 모양이 정해지지 않아요.",
        },
      ],
      children: [
        {
          id: "why-triangle-rigid-shape",
          question: "삼각형은 왜 각을 그대로 두고 변 하나만 늘일 수 없어요?",
          answer: [
            {
              type: "text",
              md: "변 $BC$와 양 끝각 $\\angle B$, $\\angle C$가 정해지면 꼭짓점 A는 두 반직선이 만나는 한 점으로 정해져요. 그러니 변 $AB$만 따로 늘일 방법이 없어요. 변 $BC$를 늘이면 A도 따라 멀어지면서 세 변이 모두 같은 비율로 늘어나요.",
            },
            { type: "widget", widget: "SimilarTriangleMaker", params: { mode: "AA", ef: 4, adjust: true, loci: true }, caption: "EF의 길이를 바꾸면 D가 놓일 자리가 어떻게 따라 움직이나요?" },
          ],
          leadsTo: "m2-similarity",
        },
      ],
    },
    {
      id: "why-included-angle",
      question: "SAS 닮음에서 왜 꼭 '끼인각'이어야 해요?",
      answer: [
        {
          type: "text",
          md: "끼인각 $\\angle E$가 정해지면 D는 한 반직선 위에 있어야 하고, 변 $DE$의 길이까지 정해지면 그 반직선 위의 한 점으로 딱 정해져요. 하지만 끼인각이 아닌 각이 같을 때는 조건을 만족하는 삼각형이 두 가지 생길 수 있어요. 합동에서 SSA가 조건이 되지 못했던 것과 같은 까닭이에요.",
        },
      ],
      children: [
        {
          id: "why-ssa-two",
          question: "끼인각이 아니면 왜 삼각형이 두 가지 생겨요?",
          answer: [
            {
              type: "text",
              md: "한 각을 만드는 반직선과, 다른 꼭짓점을 중심으로 한 원이 두 점에서 만날 수 있기 때문이에요. 두 변과 끼이지 않은 각이 주어진 삼각형을 직접 만들어 보면 모양이 다른 삼각형이 두 개 나와요.",
            },
            { type: "widget", widget: "TriangleDeterminer", params: { mode: "SSA", a: 6, b: 4, B: 40, loci: true }, caption: "조건을 만족하는 A의 자리가 몇 군데인가요?" },
          ],
          leadsTo: "m1-triangle-congruence",
        },
      ],
    },
    {
      id: "why-shadow-similar",
      question: "그림자로 높이를 잴 때, 두 삼각형이 닮음인 걸 어떻게 알아요?",
      answer: [
        {
          type: "text",
          md: "막대와 나무는 모두 땅에 수직으로 서 있으니 두 삼각형에 직각이 하나씩 있어요. 그리고 햇빛이 땅과 이루는 각이 두 곳에서 같아요. 두 쌍의 각이 같으니 AA 닮음이에요.",
        },
      ],
      children: [
        {
          id: "why-sun-angle-equal",
          question: "햇빛이 땅과 이루는 각은 왜 두 곳에서 같아요?",
          answer: [
            {
              type: "text",
              md: "해는 아주 멀리 있어서 가까운 두 곳에 닿는 햇빛은 평행하다고 볼 수 있어요. 평평한 땅을 한 직선으로 보면, 평행한 두 햇빛이 이 직선과 만나서 생기는 **동위각**의 크기는 같아요.",
            },
          ],
          leadsTo: "m1-parallel-lines",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "which-condition",
      title: "어떤 닮음 조건일까",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$\\triangle ABC$의 세 변의 길이는 $\\overline{AB} = 4$, $\\overline{BC} = 6$, $\\overline{CA} = 8$이고, $\\triangle DEF$의 세 변의 길이는 $\\overline{DE} = 6$, $\\overline{EF} = 9$, $\\overline{FD} = 12$예요. 두 삼각형은 어떤 조건으로 닮음일까요?",
        choices: ["SSS 닮음", "SAS 닮음", "AA 닮음", "닮음이 아니에요"],
        answer: 0,
        hints: ["대응변끼리 길이의 비를 세 쌍 모두 구해 보세요."],
        explain: "$4 : 6 = 6 : 9 = 8 : 12 = 2 : 3$으로 세 쌍의 대응변의 길이의 비가 같으니 SSS 닮음이에요.",
      },
    },
    {
      id: "aa-side",
      title: "닮은 삼각형에서 변의 길이",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\triangle ABC$와 $\\triangle DEF$에서 $\\angle A = \\angle D = 70^\\circ$, $\\angle B = \\angle E = 50^\\circ$예요. $\\overline{AB} = 6\\text{ cm}$, $\\overline{DE} = 9\\text{ cm}$, $\\overline{BC} = 8\\text{ cm}$일 때 $\\overline{EF}$의 길이는 몇 cm일까요?",
        answer: 12,
        unit: "cm",
        hints: ["두 쌍의 각이 같으니 AA 닮음이에요. 닮음비를 먼저 구해요.", "변 BC의 대응변은 변 EF예요."],
        explain: "AA 닮음이고 닮음비는 $\\overline{AB} : \\overline{DE} = 6 : 9 = 2 : 3$이에요. $2 : 3 = 8 : \\overline{EF}$에서 $\\overline{EF} = 12\\text{ cm}$예요.",
      },
    },
    {
      id: "shrink-sss",
      title: "절반 크기로 줄이기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "변 $EF$의 길이가 변 $BC$의 절반이에요. 꼭짓점 D를 끌어 $\\triangle ABC$와 닮음비가 $2 : 1$인 삼각형 DEF를 완성해 보세요.",
        widget: "SimilarTriangleMaker",
        params: { mode: "SSS", ef: 2, lock: ["loci"] },
        goal: (s) => {
          const t = maker(s);
          return !!t && t.similar && t.ef === 2;
        },
        hints: ["세 쌍의 변의 길이의 비가 모두 같아야 해요. DE ÷ AB와 FD ÷ CA가 모두 0.5가 되는 자리를 찾아요.", "$\\overline{AB} = 2.5$, $\\overline{CA} = 3.5$이니 $\\overline{DE} = 1.25$, $\\overline{FD} = 1.75$가 되어야 해요."],
        explain: "닮음비가 $2 : 1$이면 $\\triangle DEF$의 모든 변이 $\\triangle ABC$의 대응변의 절반이에요. $\\overline{DE} = 1.25$, $\\overline{FD} = 1.75$가 되는 자리는 변 $EF$ 위쪽에 한 곳뿐이고, 그때 세 각도 모두 같아져요(SSS 닮음).",
      },
    },
    {
      id: "not-similar",
      title: "닮음이라고 할 수 없는 것",
      level: 2,
      question: {
        kind: "choice",
        prompt: "$\\triangle ABC$와 $\\triangle DEF$에 대하여 다음 조건이 주어졌어요. 두 삼각형이 닮음이라고 **할 수 없는** 것은 무엇일까요?",
        choices: [
          "$\\angle A = \\angle D$, $\\angle C = \\angle F$",
          "$\\overline{AB} : \\overline{DE} = \\overline{AC} : \\overline{DF} = 2 : 3$, $\\angle A = \\angle D$",
          "$\\overline{AB} : \\overline{DE} = \\overline{AC} : \\overline{DF} = 2 : 3$, $\\angle B = \\angle E$",
          "$\\overline{AB} : \\overline{DE} = \\overline{BC} : \\overline{EF} = \\overline{CA} : \\overline{FD} = 2 : 3$",
        ],
        answer: 2,
        hints: ["변 AB와 변 AC의 끼인각이 무엇인지 확인해 보세요."],
        explain: "변 $AB$와 변 $AC$의 끼인각은 $\\angle A$예요. 셋째 보기는 끼인각이 아닌 $\\angle B$가 같다고 했으니 SAS 닮음이 아니고, 닮음이라고 할 수 없어요. 첫째는 AA, 둘째는 SAS, 넷째는 SSS 닮음이에요.",
      },
    },
    {
      id: "building-shadow",
      title: "건물의 높이",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "키가 1.6 m인 지호의 그림자의 길이가 2 m일 때, 같은 시각에 옆 건물의 그림자의 길이는 15 m였어요. 건물의 높이는 몇 m일까요?",
        answer: 12,
        unit: "m",
        hints: ["지호와 건물이 만드는 두 직각삼각형은 닮음이에요.", "$1.6 : 2 = (\\text{건물의 높이}) : 15$"],
        explain: "$1.6 : 2 = h : 15$에서 $2h = 24$이므로 $h = 12\\text{ m}$예요.",
      },
    },
    {
      id: "altitude-in-right-triangle",
      title: "직각삼각형 속의 닮음",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\angle A = 90^\\circ$인 직각삼각형 ABC에서 꼭짓점 A에서 빗변 BC에 내린 수선의 발을 D라고 해요. $\\overline{AB} = 6\\text{ cm}$, $\\overline{BC} = 9\\text{ cm}$일 때 $\\overline{BD}$의 길이는 몇 cm일까요?",
        figure: { anim: "M2FigRightAltitude", params: { ab: 6, bc: 9 }, alt: "직각삼각형 ABC가 빗변 BC를 아래로 하고 놓여 있어요. 직각인 꼭짓점 A에서 빗변 BC에 수선을 내려 만난 점이 D예요. 변 AB에 6 cm, 빗변 BC에 9 cm가 적혀 있고, 선분 BD에 물음표가 있어요." },
        answer: 4,
        unit: "cm",
        hints: ["$\\triangle ABC$와 $\\triangle DBA$를 비교해 보세요. 두 삼각형 모두 직각이 있고, $\\angle B$를 함께 가져요.", "$\\triangle ABC \\backsim \\triangle DBA$에서 $\\overline{AB} : \\overline{DB} = \\overline{BC} : \\overline{BA}$예요."],
        explain: "$\\triangle ABC$와 $\\triangle DBA$에서 $\\angle BAC = \\angle BDA = 90^\\circ$이고 $\\angle B$는 공통이므로 AA 닮음이에요. 대응변끼리 $\\overline{AB} : \\overline{DB} = \\overline{BC} : \\overline{BA}$, 곧 $6 : \\overline{BD} = 9 : 6$이에요. $9 \\times \\overline{BD} = 36$이므로 $\\overline{BD} = 4\\text{ cm}$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "outdoors",
      actors: [{ who: "junho", mood: "surprised" }, { who: "minseo", mood: "neutral" }],
      prop: { anim: "M2TwoAnglesFit" },
      lines: [
        { who: "junho", text: "여섯 군데를 다 잴 필요가 없었네! 두 각만 맞으면 모양이 저절로 같아져." },
        { who: "minseo", text: "각이 하나만 같을 땐 모양이 달라지기도 했어. 두 각은 있어야 해." },
      ],
    },
    {
      scene: "outdoors",
      actors: [{ who: "doyun", mood: "happy", pose: "cheer" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "pago", text: "막대와 피라미드가 그림자와 만드는 두 삼각형은 직각과 햇빛의 각이 같아 AA 닮음이에요." },
        { who: "doyun", text: "그래서 막대 하나와 그림자만 재면 됐던 거구나!" },
      ],
    },
  ],
  summary: {
    picture: { anim: "M2TwoAnglesFit" },
    line: "세 쌍의 변의 비가 같거나, 두 쌍의 변의 비와 끼인각이 같거나, 두 쌍의 각이 같으면 닮음이에요.",
  },
};

export default lesson;
