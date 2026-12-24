/**
 * 원과 현(중3 원의 성질).
 * 위젯: CircleChordBisector(현의 두 끝을 끌어 중심에서 내린 수선이 현을 이등분하는지 보고, 두 현을 비교하고, 깨진 원판의 중심을 찾는다)
 */
import type { Lesson } from "@/content/types";
import type { CircleChordBisectorState } from "@/widgets/CircleChordBisector";

const ch = (s: unknown): CircleChordBisectorState | null => (s && typeof s === "object" && "sameLength" in s ? (s as CircleChordBisectorState) : null);

const lesson: Lesson = {
  conceptId: "m3-chord-properties",

  hook: {
    title: "깨진 접시 조각으로 원래 접시를 그리려면",
    comic: [
      {
        scene: "outdoors",
        narration: "역사 체험 학습장",
        actors: [{ who: "doyun", mood: "surprised", pose: "cheer" }, { who: "minseo", mood: "neutral" }],
        lines: [
          { who: "doyun", text: "흙 속에서 접시 조각이 나왔어! 원래 접시를 다시 그려 볼까?" },
          { who: "minseo", text: "컴퍼스로 그리려면 원의 중심부터 알아야 해." },
        ],
        prop: { item: "compass" },
      },
      {
        scene: "outdoors",
        actors: [{ who: "minseo", mood: "happy" }, { who: "junho", mood: "thinking" }],
        lines: [
          { who: "minseo", text: "조각 양\u00a0끝을 잇고 자로 쟀어. 그 선의 한가운데가 중심이야." },
          { who: "junho", text: "거기에 컴퍼스를 대니까 왠지 이상해. 조각이랑 안\u00a0맞아!" },
        ],
        prop: { anim: "M3ChordFoldHalf", params: { closeup: true } },
      },
      {
        scene: "outdoors",
        actors: [{ who: "minseo", mood: "worried" }, { who: "harin", mood: "thinking", pose: "think" }],
        lines: [
          { who: "minseo", text: "분명히 딱 한가운데를 찍었는데…" },
          { who: "harin", text: "그럼 진짜 중심은 거기서 어느\u00a0쪽으로 가야 나올까?" },
        ],
      },
    ],
    md: "조각 위의 점 P를 끌어 원래 원의 중심을 찾아보세요. 눈대중으로 어렵다면 어떤 선을 그어야 도움이 될까요?",
    widget: { widget: "CircleChordBisector", params: { mode: "center" } },
  },

  steps: [
    {
      id: "chord-arc",
      title: "현과 호, 다시 보기",
      blocks: [
        {
          type: "text",
          md: `원 위의 두 점 A, B를 이은 선분을 **현 AB**라고 해요. 두 점 사이의 원의 일부는 **호 AB**($\\overset{\\frown}{AB}$)예요. 중1 부채꼴에서 만난 이름들이에요.

현은 짧게도, 길게도 만들 수 있어요. 아래에서 A와 B를 끌어 **가장 긴 현**을 만들어 보세요.`,
        },
        {
          type: "widget",
          widget: "CircleChordBisector",
          params: { mode: "chord", A: 200, B: 290, foot: false, radii: false, lock: ["foot"] },
          caption: "현 AB가 가장 길어질 때, 현은 원의 어디를 지나나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "반지름의 길이가 5인 원에서 가장 긴 현의 길이는 얼마일까요?",
            choices: ["5", "8", "10", "정할 수 없어요"],
            answer: 2,
            hints: ["위젯에서 현 AB가 가장 길 때 현이 중심 O를 지나나요?"],
            explain: "가장 긴 현은 원의 중심을 지나는 현, 곧 **지름**이에요. 길이는 반지름의 2배인 $5 \\times 2 = 10$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "원 위의 두 점을 이은 선분이 **현**이에요. 원의 중심을 지나는 현이 **지름**이고, 지름은 그 원에서 가장 긴 현이에요.",
        },
      ],
    },
    {
      id: "perpendicular-bisects",
      title: "중심에서 현에 수선을 내리면",
      blocks: [
        {
          type: "text",
          md: "이번에는 중심 O에서 현 AB에 **수선**을 그었어요. 수선이 현과 만나는 점(수선의 발)이 M이에요. A와 B를 여러 곳으로 옮기며 $\\overline{AM}$과 $\\overline{BM}$을 비교해 보세요. 격자점에 맞춰 놓으면 길이가 자연수가 되기도 해요.",
        },
        {
          type: "widget",
          widget: "CircleChordBisector",
          params: { mode: "chord", lock: ["foot"] },
          caption: "현을 길게도, 짧게도, 비스듬하게도 만들어 보세요. AM과 BM은 언제 달라지나요?",
        },
        {
          type: "anim",
          anim: "M3ChordFoldHalf",
          caption: "중심에서 내린 수선이 현을 어떻게 나누는지, 선 OM을 따라 접어서 확인해 봐요.",
        },
        {
          type: "check",
          key: "perpendicular-bisects.2",
          question: {
            kind: "numeric",
            prompt: "반지름의 길이가 5 cm인 원 O에서 중심 O와 현 AB 사이의 거리 $\\overline{OM}$이 3 cm예요. 현 AB의 길이는 몇 cm일까요?",
            answer: 8,
            unit: "cm",
            hints: ["$\\triangle OAM$은 $\\angle OMA = 90^\\circ$인 직각삼각형이고, 빗변은 반지름 OA예요.", "피타고라스 정리로 $\\overline{AM}$을 먼저 구해요. 현 AB는 $\\overline{AM}$의 몇 배인가요?"],
            explain: "$\\triangle OAM$에서 $\\overline{AM}^2 = 5^2 - 3^2 = 16$이므로 $\\overline{AM} = 4\\text{ cm}$예요. 수선은 현을 이등분하니 $\\overline{AB} = 2\\overline{AM} = 8\\text{ cm}$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "현의 수직이등분",
          md: "원의 중심에서 현에 내린 수선은 그 **현을 이등분**해요. $\\overline{OM} \\perp \\overline{AB}$이면 $\\overline{AM} = \\overline{BM}$이에요.",
        },
      ],
    },
    {
      id: "why-bisect",
      title: "왜 이등분될까요",
      blocks: [
        {
          type: "text",
          md: "위젯에서 점선으로 그린 두 반지름 OA, OB를 보세요. 수선 OM이 $\\triangle OAB$를 두 직각삼각형 $\\triangle OAM$과 $\\triangle OBM$으로 나눠요. 두 삼각형에서",
        },
        {
          type: "math",
          tex: "\\begin{gathered} \\angle OMA = \\angle OMB = 90^\\circ \\\\ \\overline{OA} = \\overline{OB}\\ (\\text{반지름}) \\\\ \\overline{OM}\\text{은 공통} \\end{gathered}",
        },
        {
          type: "text",
          md: "빗변과 다른 한 변의 길이가 각각 같으니 $\\triangle OAM \\equiv \\triangle OBM$(RHS 합동)이고, 대응하는 변 $\\overline{AM} = \\overline{BM}$이에요.\n\n거꾸로 생각해 볼 수도 있어요. 중심 O는 두 점 A, B에서 같은 거리($\\overline{OA} = \\overline{OB}$)에 있으니, 선분 AB의 **수직이등분선 위**에 있어요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "위의 증명에서 $\\triangle OAM \\equiv \\triangle OBM$을 보일 때 쓴 합동 조건은 무엇일까요?",
            choices: ["SSS 합동", "ASA 합동", "RHA 합동", "RHS 합동"],
            answer: 3,
            hints: ["두 삼각형은 모두 직각삼각형이에요. 같다고 확인한 것이 변인가요, 각인가요?"],
            explain: "직각삼각형에서 **빗변**($\\overline{OA} = \\overline{OB}$)과 **다른 한 변**($\\overline{OM}$ 공통)의 길이가 같으니 RHS 합동이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "중심에서 현에 내린 수선은 현을 이등분해요. 그리고 **현의 수직이등분선은 원의 중심을 지나요.** 두 문장은 같은 그림을 다른 쪽에서 본 거예요.",
        },
      ],
    },
    {
      id: "find-center",
      title: "깨진 원판의 중심 찾기",
      blocks: [
        {
          type: "text",
          md: "이제 도입의 접시 조각으로 돌아가요. 현의 수직이등분선은 원의 중심을 지나요. 그런데 직선 하나 위에는 점이 끝없이 많아요. 중심을 **한 점**으로 정하려면 어떻게 해야 할까요?",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "점 P를 끌어 깨진 원판의 원래 중심을 찾아보세요. 중심에 닿으면 원래 원이 다시 그려져요.",
            widget: "CircleChordBisector",
            params: { mode: "center" },
            goal: (s) => {
              const c = ch(s);
              return !!c && c.mode === "center" && c.atCenter;
            },
            hints: [
              "'두 현의 수직이등분선 보기'를 켜 보세요. 원의 중심은 각 수직이등분선 위에 있어요.",
              "두 수직이등분선 위에 동시에 있는 점은 몇 개인가요? P를 그곳으로 옮겨 보세요.",
            ],
            explain: "현 AB의 수직이등분선과 현 CD의 수직이등분선은 둘 다 중심을 지나요. 그래서 두 직선이 **만나는 점**이 원래 원의 중심이에요. 거기서 조각 위의 점까지의 거리가 반지름이에요.",
          },
        },
        {
          type: "callout",
          tone: "story",
          title: "조각에서 전체를",
          md: "깨진 그릇이나 바퀴 조각처럼 원의 일부만 남았을 때도, 테두리 위에 현을 두 개 긋고 각각의 수직이등분선을 작도하면 원래 원의 중심과 반지름을 알 수 있어요. 자와 컴퍼스만 있으면 돼요.",
        },
      ],
    },
    {
      id: "equal-distance",
      title: "중심에서 같은 거리에 있는 두 현",
      blocks: [
        {
          type: "text",
          md: "현이 두 개 있어요. 중심 O에서 현 AB, CD에 내린 수선의 발이 각각 M, N이에요. 네 점을 끌어 $\\overline{OM} = \\overline{ON}$이 되게 하거나, 두 현의 길이가 같아지게 해 보세요. 이때 다른 하나는 어떻게 되나요?",
        },
        {
          type: "widget",
          widget: "CircleChordBisector",
          params: { mode: "two", A: 216.8698976458, B: 323.1301023542, C: 60, D: 150 },
          caption: "격자점 (4, 3), (−4, 3)에 C, D를 놓아 보세요. OM과 ON, AB와 CD는 어떤가요?",
        },
        {
          type: "anim",
          anim: "M3ChordSameDistance",
          caption: "현을 중심 둘레로 돌리고, 중심 쪽으로 옮겨 보며 거리와 길이를 비교해요.",
        },
        {
          type: "check",
          key: "equal-distance.see",
          question: {
            kind: "choice",
            prompt: "그림의 마지막 장면에서 현 CD를 중심 O에서 더 멀리 옮겨, 수선의 발 N이 점선 원 **바깥**으로 나가게 했어요. 현 CD는 현 AB와 비교해 어떻게 될까요?",
            choices: ["AB보다 길어요", "AB보다 짧아요", "AB와 길이가 같아요"],
            answer: 1,
            hints: ["그림에서 N이 점선 원 안쪽으로 들어갔을 때 CD의 길이는 어떻게 바뀌었나요?", "CD를 계속 밀어 원의 가장자리까지 가져가면 어떤 모양이 되는지 떠올려 보세요."],
            explain: "직각삼각형 OCN에서 빗변 OC는 반지름이라 그대로예요. $\\overline{ON}$이 길어지면 $\\overline{CN}$은 짧아지니, 중심에서 멀어질수록 현은 짧아져요.",
          },
        },
        {
          type: "check",
          key: "equal-distance.2",
          question: {
            kind: "numeric",
            prompt: "원 O에서 $\\overline{OM} \\perp \\overline{AB}$, $\\overline{ON} \\perp \\overline{CD}$이고 $\\overline{OM} = \\overline{ON} = 4\\text{ cm}$, $\\overline{AB} = 6\\text{ cm}$예요. $\\overline{CD}$는 몇 cm일까요?",
            answer: 6,
            unit: "cm",
            hints: ["두 현이 중심에서 같은 거리에 있어요."],
            explain: "원의 중심에서 같은 거리에 있는 두 현의 길이는 같아요. 그래서 $\\overline{CD} = \\overline{AB} = 6\\text{ cm}$예요.",
          },
        },
        {
          type: "text",
          md: "까닭도 RHS 합동이에요. $\\overline{OM} = \\overline{ON}$이면 $\\triangle OAM$과 $\\triangle OCN$에서 빗변이 반지름으로 같고 $\\overline{OM} = \\overline{ON}$이니 합동이에요. 그래서 $\\overline{AM} = \\overline{CN}$이고, 그 두 배인 $\\overline{AB} = \\overline{CD}$예요. 길이가 같은 두 현에서 거꾸로 따라가면 $\\overline{OM} = \\overline{ON}$도 나와요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "현의 길이와 중심까지의 거리",
          md: `- 원의 중심에서 **같은 거리에 있는 두 현의 길이는 같아요.**
- 거꾸로, **길이가 같은 두 현은 원의 중심에서 같은 거리에 있어요.**`,
        },
        {
          type: "callout",
          tone: "warn",
          title: "'중심과 현 사이의 거리'는 수선의 길이",
          md: "중심에서 현까지의 거리는 중심에서 현에 내린 **수선의 길이**($\\overline{OM}$)예요. 중심에서 현의 끝 점까지의 길이($\\overline{OA}$)는 언제나 반지름이라 현마다 다르지 않아요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-foot-midpoint",
      question: "수선의 발이 왜 꼭 현의 한가운데에 와요? 현이 비스듬해도요?",
      answer: [
        {
          type: "text",
          md: "현이 어떤 방향이든 두 반지름 OA, OB는 길이가 같아요. 그래서 $\\triangle OAB$는 늘 $\\overline{OA} = \\overline{OB}$인 이등변삼각형이고, 중심에서 내린 수선은 이 이등변삼각형을 똑같은 두 직각삼각형으로 나눠요. 기울어진 정도는 상관없어요.",
        },
      ],
      children: [
        {
          id: "why-rhs-again",
          question: "RHS 합동이 뭐였죠? 왜 두 변만 같아도 돼요?",
          answer: [
            {
              type: "text",
              md: "두 직각삼각형에서 **빗변의 길이**와 **다른 한 변의 길이**가 각각 같으면 두 삼각형은 합동이에요. 직각이 이미 같다는 정보가 있어서, 보통 삼각형보다 조건이 하나 적어도 돼요.",
            },
          ],
          leadsTo: "m2-right-triangle-congruence",
        },
        {
          id: "why-isosceles-view",
          question: "이등변삼각형으로 보면 더 쉽다고요?",
          answer: [
            {
              type: "text",
              md: "네. 이등변삼각형의 꼭지각의 이등분선은 밑변을 수직이등분해요. $\\triangle OAB$에서 꼭지각 $\\angle AOB$의 이등분선이 바로 중심에서 현에 내린 수선이에요. 그래서 $\\overline{AM} = \\overline{BM}$이에요.",
            },
          ],
          leadsTo: "m2-isosceles-triangle",
        },
      ],
    },
    {
      id: "why-longer-closer",
      question: "현이 길수록 중심에 가까워진다는 게 정말이에요?",
      answer: [
        {
          type: "text",
          md: "네. 반지름을 $r$, 중심과 현 사이의 거리를 $d$라고 하면 직각삼각형 OAM에서 아래 식이 늘 성립해요. $r$는 정해져 있으니 $d$가 작아질수록 $\\overline{AM}$이 커지고, 현 $\\overline{AB} = 2\\overline{AM}$도 길어져요.",
        },
        { type: "math", tex: "\\overline{AM}^2 + d^2 = r^2" },
        { type: "widget", widget: "CircleChordBisector", params: { mode: "chord", A: 240, B: 300, lock: ["foot"] }, caption: "A와 B를 하나씩 위쪽으로 옮겨 OM을 줄여 보세요. 현 AB는 어떻게 되나요?" },
      ],
      children: [
        {
          id: "why-pythagoras-chord",
          question: "그 식은 어디서 나온 거예요?",
          answer: [
            {
              type: "text",
              md: "$\\triangle OAM$은 $\\angle OMA = 90^\\circ$인 직각삼각형이고 빗변은 반지름 OA예요. 피타고라스 정리에 따라 (빗변)$^2$ = (나머지 두 변의 제곱의 합)이에요.",
            },
          ],
          leadsTo: "m2-pythagorean",
        },
        {
          id: "why-diameter-longest",
          question: "그럼 지름이 가장 긴 현인 것도 이 식으로 설명돼요?",
          answer: [
            {
              type: "text",
              md: "네. $d$는 0보다 작을 수 없으니 $\\overline{AM}^2 = r^2 - d^2 \\le r^2$, 곧 $\\overline{AM} \\le r$이에요. 그래서 현의 길이는 $2r$를 넘지 못하고, $d = 0$일 때(현이 중심을 지날 때) 딱 $2r$, 곧 지름이 돼요.",
            },
          ],
          leadsTo: "m1-sector",
        },
      ],
    },
    {
      id: "why-two-chords",
      question: "깨진 조각에서 중심을 찾을 때 왜 현을 두 개나 그어야 해요?",
      answer: [
        {
          type: "text",
          md: "현 하나의 수직이등분선은 중심이 그 직선 위 **어딘가**에 있다는 것만 알려 줘요. 현을 하나 더 그으면 중심이 놓일 직선이 하나 더 생기고, 두 직선은 한 점에서만 만나요. 그 점이 중심이에요.",
        },
      ],
      children: [
        {
          id: "why-unique-circle",
          question: "세 점을 지나는 원은 하나뿐이에요?",
          answer: [
            {
              type: "text",
              md: "한 직선 위에 있지 않은 세 점 A, B, C를 지나는 원은 하나뿐이에요. 그 원의 중심은 세 점에서 같은 거리에 있어야 하니, 삼각형 ABC의 **외심**이에요. 외심은 하나로 정해지므로 원도 하나예요. 깨진 조각 위에 세 점만 찍어도 원래 원이 정해지는 까닭이에요.",
            },
          ],
          leadsTo: "m2-circumcenter-incenter",
        },
      ],
    },
    {
      id: "why-equal-length-equal-distance",
      question: "길이가 같은 두 현은 왜 중심에서 같은 거리에 있어요?",
      answer: [
        {
          type: "text",
          md: "$\\overline{AB} = \\overline{CD}$이면 그 절반도 같아서 $\\overline{AM} = \\overline{CN}$이에요. $\\triangle OAM$과 $\\triangle OCN$은 빗변(반지름)과 다른 한 변이 같은 직각삼각형이니 RHS 합동이고, 그래서 $\\overline{OM} = \\overline{ON}$이에요.",
        },
      ],
      children: [
        {
          id: "why-chord-central-angle",
          question: "길이가 같은 두 현은 중심각도 같아요?",
          answer: [
            {
              type: "text",
              md: "네. $\\triangle OAB$와 $\\triangle OCD$는 세 변의 길이가 각각 같으니(반지름 두 개와 현) SSS 합동이에요. 그래서 $\\angle AOB = \\angle COD$예요. 다만 현의 길이는 중심각에 정비례하지 않는다는 점은 기억해 두세요.",
            },
          ],
          leadsTo: "m1-triangle-congruence",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "chord-from-radius",
      title: "현의 길이 구하기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "반지름의 길이가 13 cm인 원 O에서 중심과 현 AB 사이의 거리가 5 cm예요. 현 AB의 길이는 몇 cm일까요?",
        answer: 24,
        unit: "cm",
        hints: ["중심에서 현에 수선 OM을 그으면 직각삼각형 OAM이 생겨요.", "$\\overline{AM}$을 구한 다음, 현은 그 몇 배인지 생각해 보세요."],
        explain: "$\\overline{AM}^2 = 13^2 - 5^2 = 169 - 25 = 144$이므로 $\\overline{AM} = 12\\text{ cm}$예요. 수선은 현을 이등분하니 $\\overline{AB} = 2 \\times 12 = 24\\text{ (cm)}$예요.",
      },
    },
    {
      id: "always-true",
      title: "언제나 옳은 것",
      level: 1,
      question: {
        kind: "choice",
        prompt: "원 O의 중심에서 현 AB에 내린 수선의 발을 M이라고 해요. **언제나** 옳은 것은 무엇일까요?",
        choices: ["$\\overline{OM} = \\overline{AM}$", "$\\overline{AM} = \\overline{BM}$", "$\\overline{OA} = \\overline{AB}$", "$\\angle OAM = 45^\\circ$"],
        answer: 1,
        hints: ["위젯에서 현을 여러 모양으로 바꿨을 때 늘 같았던 두 길이는 무엇이었나요?"],
        explain: "중심에서 현에 내린 수선은 현을 이등분하므로 $\\overline{AM} = \\overline{BM}$이에요. 나머지는 현의 위치에 따라 맞기도 하고 틀리기도 해요.",
      },
    },
    {
      id: "radius-from-chord",
      title: "반지름 거꾸로 구하기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "원 O에서 길이가 16 cm인 현 AB가 중심으로부터 6 cm 떨어져 있어요. 이 원의 반지름의 길이는 몇 cm일까요?",
        answer: 10,
        unit: "cm",
        hints: ["수선의 발 M은 현 AB의 중점이에요. $\\overline{AM}$은 몇 cm인가요?", "구하려는 반지름 OA는 직각삼각형 OAM의 빗변이에요."],
        explain: "$\\overline{AM} = 16 \\div 2 = 8\\text{ cm}$이고, $\\overline{OA}^2 = 8^2 + 6^2 = 100$이므로 반지름은 $10\\text{ cm}$예요.",
      },
    },
    {
      id: "match-chords",
      title: "같은 길이의 현 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "점 C, D를 끌어 현 CD의 길이를 현 AB와 같게 만들어 보세요. 그때 $\\overline{OM}$과 $\\overline{ON}$도 비교해 보세요.",
        widget: "CircleChordBisector",
        params: { mode: "two", A: 200, B: 320, C: 30, D: 100, lattice: false, snapDeg: 5, lock: ["A", "B"] },
        goal: (s) => {
          const c = ch(s);
          return !!c && c.mode === "two" && c.sameLength;
        },
        hints: ["현의 길이를 바꾸려면 중심과의 거리 ON을 어떻게 해야 하나요?", "ON이 OM과 같아지도록 C와 D 사이를 벌리거나 좁혀 보세요."],
        explain: "현 CD가 현 AB와 길이가 같아지는 순간 $\\overline{ON} = \\overline{OM}$이 돼요. 길이가 같은 두 현은 중심에서 같은 거리에 있어요. 이때 $\\angle COD = \\angle AOB = 120^\\circ$이기도 해요.",
      },
    },
    {
      id: "isosceles-from-chords",
      title: "같은 거리의 현과 삼각형",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "원 O에 내접하는 $\\triangle ABC$에서 중심 O와 두 현 AB, AC 사이의 거리가 같아요. $\\angle BAC = 50^\\circ$일 때 $\\angle ABC$는 몇 도일까요?",
        figure: {
          anim: "M3FigCircleTriangle",
          params: { mode: "distances" },
          alt: "원 O 안에 세 꼭짓점이 모두 원 위에 있는 삼각형 ABC가 조금 기울어져 있어요. 중심 O에서 두 현 AB, AC에 내린 수선이 그어져 있고, 두 수선의 길이가 같다는 표시가 있어요. 각 BAC에 50도, 각 ABC에 물음표가 표시돼 있어요.",
        },
        answer: 65,
        unit: "°",
        hints: ["중심에서 같은 거리에 있는 두 현 AB, AC의 길이는 어떤가요?", "$\\triangle ABC$는 어떤 삼각형이 되나요?"],
        explain: "중심에서 같은 거리에 있으니 $\\overline{AB} = \\overline{AC}$이고, $\\triangle ABC$는 이등변삼각형이에요. 두 밑각이 같으므로 $\\angle ABC = (180^\\circ - 50^\\circ) \\div 2 = 65^\\circ$예요.",
      },
    },
    {
      id: "arch-radius",
      title: "아치 다리의 반지름",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "원의 일부 모양인 아치가 있어요. 아치 양 끝을 이은 현 AB의 길이는 8 m이고, AB의 중점 M에서 아치 꼭대기 C까지의 높이 $\\overline{MC}$는 2 m예요. 이 원의 반지름의 길이는 몇 m일까요?",
        figure: {
          anim: "M3FigArchChord",
          alt: "위로 볼록한 아치의 양 끝 A와 B를 가로로 이은 현 AB의 길이가 8 m라고 적혀 있어요. AB의 한가운데 점이 M, 아치의 꼭대기가 C이고, M에서 곧게 올라간 선분 MC의 길이는 2 m라고 적혀 있어요.",
        },
        answer: 5,
        unit: "m",
        hints: [
          "현 AB의 수직이등분선은 원의 중심 O를 지나요. 그러니 O, M, C는 한 직선 위에 있어요.",
          "반지름을 $r$ m라고 하면 $\\overline{OM} = r - 2$예요. 직각삼각형 OAM에서 식을 세워 보세요.",
        ],
        explain: "현의 수직이등분선 MC를 늘이면 중심 O를 지나요. 반지름을 $r$ m라고 하면 $\\overline{OA} = r$, $\\overline{OM} = r - 2$, $\\overline{AM} = 4$예요. $\\triangle OAM$에서 $(r - 2)^2 + 4^2 = r^2$이고, 전개하면 $-4r + 20 = 0$이므로 $r = 5\\text{ (m)}$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "outdoors",
      actors: [{ who: "minseo", mood: "surprised", pose: "point" }, { who: "harin", mood: "happy" }],
      lines: [
        { who: "minseo", text: "한가운데가 중심이 아니라, 거기서 수직으로 그은 선\u00a0위에 중심이 있었어." },
        { who: "harin", text: "현의 수직이등분선은 늘 원의 중심을 지나니까!" },
      ],
    },
    {
      scene: "outdoors",
      actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "doyun", mood: "happy" }],
      lines: [
        { who: "junho", text: "현을 하나\u00a0더 그었더니 수직이등분선 둘이 한\u00a0점에서 만나!" },
        { who: "doyun", text: "거기서 돌리니까 조각이랑 딱\u00a0맞아. 이게 원래 접시야!" },
      ],
    },
  ],
  summary: {
    picture: { anim: "M3ChordFoldHalf" },
    tex: "\\begin{gathered} \\overline{OM} \\perp \\overline{AB}\\text{이면 } \\overline{AM} = \\overline{BM} \\\\ \\overline{OM} = \\overline{ON}\\text{이면 } \\overline{AB} = \\overline{CD} \\end{gathered}",
    line: "중심에서 현에 내린 수선은 현을 이등분하고, 같은 거리의 두 현은 길이가 같아요.",
  },
};

export default lesson;
