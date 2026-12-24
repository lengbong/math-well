/**
 * 삼각형의 합동 조건(중1 기본 도형).
 * 한 가지 그림을 끝까지 쓴다: 합동 = 완전히 포개기(M1FigOverlay), 합동 조건 = "꼭짓점 A가 놓일 자리가 몇 군데인가"(TriangleDeterminer).
 * 자리가 딱 하나면 삼각형이 하나로 정해지고, 그 조건이 같은 두 삼각형은 포개어진다.
 * 문제 그림: M1FigTwoTriangles(대응각·한 변과 두 각), M1FigBisectingSegments(서로의 중점에서 만나는 두 선분).
 * 색: 대응변 AB·DE 청록, BC·EF 주황, CA·FD 초록(M1FigOverlay).
 */
import type { Lesson } from "@/content/types";
import type { TriangleDeterminerState } from "@/widgets/TriangleDeterminer";
import type { M1FigOverlayState } from "@/widgets/M1FigOverlay";

const tri = (s: unknown): TriangleDeterminerState | null => (s && typeof s === "object" && "solutions" in s ? (s as TriangleDeterminerState) : null);
const overlay = (s: unknown): M1FigOverlayState | null => (s && typeof s === "object" && "fitted" in s ? (s as M1FigOverlayState) : null);

const lesson: Lesson = {
  conceptId: "m1-triangle-congruence",

  hook: {
    title: "철탑은 왜 삼각형투성이일까?",
    comic: [
      {
        scene: "outdoors",
        narration: "송전탑 아래에서",
        actors: [{ who: "doyun", mood: "surprised", pose: "point" }, { who: "harin", mood: "thinking" }],
        lines: [
          { who: "doyun", text: "저 송전탑 좀 봐. 쇠막대가 온통 삼각형으로 엮여 있어." },
          { who: "harin", text: "왜 하필 삼각형이야? 사각형으로 엮으면 안\u00a0돼?" },
        ],
      },
      {
        scene: "classroom",
        narration: "교실로 돌아와",
        actors: [{ who: "minseo", mood: "neutral", pose: "think" }, { who: "junho", mood: "surprised" }],
        lines: [
          { who: "minseo", text: "쇠막대가 굵어서 튼튼한\u00a0거 아닐까? 사각형도 굵은 막대로 만들면 버틸 거야." },
          { who: "junho", text: "어, 내가 막대 네\u00a0개로 틀을 만들어 봤는데 막대는 멀쩡해도 밀면 찌그러지던데?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "happy" }, { who: "pago", mood: "thinking" }],
        lines: [
          { who: "junho", text: "이번엔 막대 세\u00a0개로 만들어 봐야지!" },
          { who: "pago", text: "세 막대의 길이는 그대로\u00a0두고, 모양이 다른 삼각형을 또 만들\u00a0수 있을까요?" },
        ],
      },
    ],
    md: "아래 세 막대로 직접 해 봐요. 바닥 막대 BC는 고정되어 있으니, 꼭짓점 A를 끌어 막대 길이에 맞는 삼각형을 만들어 보세요.",
    widget: { widget: "TriangleDeterminer", params: { mode: "SSS", a: 6, b: 4, c: 3.5 } },
  },

  steps: [
    {
      id: "congruence",
      title: "합동: 완전히 포개어지는 도형",
      blocks: [
        {
          type: "widget",
          widget: "M1FigOverlay",
          params: { at: [4.5, 1], rot: 120 },
          caption: "오른쪽 삼각형을 끌어 옮기고, 버튼으로 돌려서 왼쪽 삼각형에 딱 겹쳐 보세요. 같은 색 변끼리 만나야 해요.",
        },
        {
          type: "text",
          md: `방금처럼 한 도형을 **옮기고, 돌리고, 뒤집어서** 다른 도형에 빈틈없이 딱 포갤 수 있으면, 두 도형을 서로 **합동**이라고 해요. 기호로는 $\\triangle ABC \\equiv \\triangle DEF$처럼 써요.

포개었을 때 겹친 짝에도 이름이 있어요. 겹친 꼭짓점끼리(A와 D)는 **대응점**, 같은 색으로 겹친 변끼리(청록 AB와 청록 DE)는 **대응변**, 겹친 각끼리는 **대응각**이에요. 기호로 쓸 때는 대응점을 **같은 순서**로 써요. A↔D, B↔E, C↔F니까 $\\triangle ABC \\equiv \\triangle DEF$예요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\triangle ABC \\equiv \\triangle PQR$일 때, 변 BC의 대응변은 무엇일까요?",
            choices: ["$\\overline{PQ}$", "$\\overline{QR}$", "$\\overline{RP}$", "$\\overline{PR}$와 $\\overline{QR}$ 둘 다"],
            answer: 1,
            hints: ["기호에서 같은 자리에 쓴 꼭짓점끼리 대응해요. B는 Q, C는 R과 짝이에요."],
            explain: "A↔P, B↔Q, C↔R이 대응점이므로 변 BC의 대응변은 변 QR이에요. 합동이니 $\\overline{BC} = \\overline{QR}$예요.",
          },
        },
        {
          type: "text",
          md: "포개어진 짝은 크기가 같아요. $\\triangle ABC \\equiv \\triangle DEF$이면 이렇게 여섯 쌍이 같아요.",
        },
        { type: "math", tex: "\\overline{AB} = \\overline{DE},\\ \\overline{BC} = \\overline{EF},\\ \\overline{CA} = \\overline{FD}" },
        { type: "math", tex: "\\angle A = \\angle D,\\ \\angle B = \\angle E,\\ \\angle C = \\angle F" },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "이번 삼각형은 돌리기만 해서는 안 포개져요. 옮기고, 돌리고, **뒤집어서** 왼쪽 삼각형 ABC에 완전히 포개 보세요.",
            widget: "M1FigOverlay",
            params: { at: [4.5, 1], rot: 60, flip: true },
            goal: (s) => !!overlay(s)?.fitted,
            hints: ["같은 색 변끼리 겹쳐야 해요. 지금은 색의 차례(청록 → 주황 → 초록)가 왼쪽과 반대 방향으로 돌아요.", "'뒤집기'를 한 번 누른 뒤, 청록 변 DE가 청록 변 AB와 같은 방향이 될 때까지 돌리고 옮겨요."],
            explain: "뒤집으면 색의 차례가 왼쪽과 같은 방향이 되고, 돌려서 방향을 맞춘 뒤 옮기면 완전히 포개져요. 뒤집어서 포개지는 두 도형도 합동이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "합동인 두 도형은 **대응변의 길이가 같고, 대응각의 크기가 같아요.** 그런데 두 삼각형을 늘 오려서 포개 볼 수는 없어요. 여섯 가지를 다 재지 않고, **몇 가지만** 확인해도 포개어진다고 말할 수 있을까요? 다음 단계부터 찾아봐요.",
        },
      ],
    },
    {
      id: "sss",
      title: "세 변이 같으면 (SSS)",
      blocks: [
        {
          type: "widget",
          widget: "TriangleDeterminer",
          params: { mode: "SSS", a: 5.5, b: 4, c: 3 },
          caption: "막대 세 개로 삼각형 틀을 만들어요. 꼭짓점 A를 끌어 맞춰 보고, 'A가 놓일 수 있는 자리 보기'를 켜 보세요. A가 갈 수 있는 곳은 BC 위쪽에 몇 군데인가요?",
        },
        {
          type: "anim",
          anim: "M1RigidTriangleFrame",
          caption: "도입의 사각형 틀과 삼각형 틀을 밀어 보고, 삼각형의 꼭짓점 A가 놓일 수 있는 자리를 따라가 보세요.",
        },
        {
          type: "check",
          // 그림 바로 뒤의 새 문제(옛 문제는 아래 글 뒤에 그대로)
          key: "sss.see",
          question: {
            kind: "choice",
            prompt: "그림에서 밀면 찌그러지던 사각형 틀에 막대를 **하나만** 더 대서 버티게 하려고 해요. 어디에 대면 될까요?",
            choices: ["윗막대에 겹쳐 대서 더 굵게 해요", "윗막대와 아랫막대의 한가운데끼리 이어요", "마주 보는 두 꼭짓점을 비스듬히 이어요"],
            answer: 2,
            hints: ["그림에서 밀어도 꿈쩍 안 한 틀은 어떤 모양이었나요?", "막대 하나를 더 대서 사각형 안에 그 모양이 생기게 해 보세요."],
            explain: "마주 보는 두 꼭짓점을 이으면 사각형이 삼각형 두 개로 나뉘어요. 삼각형은 세 변의 길이가 정해지면 모양이 하나뿐이라 틀이 버텨요. 겹쳐 대도 이음매는 그대로 돌아가고, 한가운데끼리 이은 막대는 옆 막대와 나란히 함께 기울어요.",
          },
        },
        {
          type: "text",
          md: `이제부터 쓸 생각은 하나예요. **꼭짓점 A가 놓일 수 있는 자리가 딱 한 군데뿐이면, 삼각형은 하나로 정해져요.** 같은 조건으로 만든 삼각형은 모두 그 하나와 같으니 서로 포개어지겠죠.

삼각형 틀에서는 세 변의 길이만 정해 주었어요. 바닥 BC는 고정이에요. A가 B에서 c만큼 떨어지려면 B를 중심으로 한 원 위에, C에서 b만큼 떨어지려면 C를 중심으로 한 원 위에 있어야 해요. 두 원이 BC 위쪽에서 만나는 곳은 한 군데뿐이에요.`,
        },
        {
          type: "check",
          // 움직이는 그림과 그 확인 문제가 앞에 들어가 자리가 밀렸다. 기록 키는 옛 자리 그대로
          key: "sss.2",
          question: {
            kind: "choice",
            prompt: "세 변의 길이가 각각 같은 두 삼각형은 어떤 관계일까요?",
            choices: ["항상 합동이에요", "모양은 같지만 크기가 다를 수 있어요", "합동일 때도, 아닐 때도 있어요", "넓이만 같아요"],
            answer: 0,
            hints: ["위젯에서 A가 놓일 수 있는 자리가 BC 위쪽에 몇 개였나요?"],
            explain: "B를 중심으로 반지름 c인 원과 C를 중심으로 반지름 b인 원은 BC 위쪽에서 한 점에서만 만나요. 그래서 세 변의 길이가 정해지면 삼각형이 하나로 정해지고, 세 변이 같은 두 삼각형은 합동이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "SSS 합동",
          md: "대응하는 **세 변의 길이가 각각 같으면** 두 삼각형은 합동이에요. 철탑의 삼각형이 찌그러지지 않는 까닭이에요.",
        },
      ],
    },
    {
      id: "sas",
      title: "두 변과 끼인각이 같으면 (SAS)",
      blocks: [
        {
          type: "widget",
          widget: "TriangleDeterminer",
          params: { mode: "SAS", a: 5.5, c: 3.5, B: 50 },
          caption: "이번엔 두 변 a, c와 ∠B를 정했어요. A를 끌어 맞춰 보세요. ∠B가 정해지면 A는 어느 선 위에 있어야 할까요? 그 선 위에서 B와 c만큼 떨어진 점은 몇 개인가요?",
        },
        {
          type: "text",
          md: `∠B가 정해지면 A는 B에서 그 각만큼 벌어진 **반직선 위**에 있어야 해요. 그 반직선 위에서 B와 c만큼 떨어진 점은 **한 군데**뿐이에요. 자리가 하나니 삼각형도 하나예요.

여기서 ∠B는 변 a(BC)와 변 c(AB)가 만나는 꼭짓점의 각, 곧 두 변 사이에 끼어 있는 각이에요. 이런 각을 두 변의 **끼인각**이라고 해요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\triangle ABC$에서 변 AB와 변 BC의 **끼인각**은 무엇일까요?",
            choices: ["$\\angle A$", "$\\angle B$", "$\\angle C$", "끼인각이 없어요"],
            answer: 1,
            hints: ["두 변이 함께 지나는 꼭짓점을 찾아보세요."],
            explain: "변 AB와 변 BC는 꼭짓점 B에서 만나요. 그래서 두 변의 끼인각은 $\\angle B$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "SAS 합동",
          md: "대응하는 **두 변의 길이가 각각 같고, 그 끼인각의 크기가 같으면** 두 삼각형은 합동이에요.",
        },
      ],
    },
    {
      id: "asa",
      title: "한 변과 양 끝각이 같으면 (ASA)",
      blocks: [
        {
          type: "widget",
          widget: "TriangleDeterminer",
          params: { mode: "ASA", a: 5, B: 55, C: 45, adjust: true },
          caption: "이번엔 변 a와 ∠B, ∠C를 정했어요. A를 맞춰 본 뒤 슬라이더로 ∠B와 ∠C를 바꿔 보세요. ∠B + ∠C가 180° 이상이 되면 어떻게 되나요?",
        },
        {
          type: "text",
          md: `B에서 ∠B만큼, C에서 ∠C만큼 반직선을 그으면 A는 **두 반직선이 만나는 곳**이어야 해요. 두 반직선은 한 번만 만나니 자리가 **한 군데**뿐이에요.

∠B와 ∠C는 변 BC의 양쪽 끝에 붙은 각이라서 변 BC의 **양 끝각**이라고 해요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\overline{BC} = 5\\text{ cm}$, $\\angle B = 55°$, $\\angle C = 45°$인 삼각형 ABC에서 $\\angle A$는 몇 도일까요?",
            answer: 80,
            unit: "°",
            hints: ["삼각형의 세 내각의 합은 180°예요."],
            explain: "$\\angle A = 180° - (55° + 45°) = 80°$예요. 한 변과 양 끝각이 정해지면 나머지 각도 저절로 정해져요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "ASA 합동",
          md: "대응하는 **한 변의 길이가 같고, 그 양 끝각의 크기가 각각 같으면** 두 삼각형은 합동이에요.",
        },
      ],
    },
    {
      id: "not-enough",
      title: "이건 안 돼요: SSA와 세 각",
      blocks: [
        {
          type: "check",
          key: "not-enough.1",
          question: {
            kind: "puzzle",
            prompt: "두 변 a, b와 한 각 $\\angle B$를 정했어요. 이번에는 $\\angle B$가 두 변 사이에 **끼어 있지 않아요**(SSA). 삼각형은 하나뿐일까요? 조건을 모두 만족하는 **서로 다른 삼각형 두 개**를 찾아보세요.",
            widget: "TriangleDeterminer",
            params: { mode: "SSA", a: 6, b: 4, B: 40 },
            goal: (s) => {
              const t = tri(s);
              return !!t && t.mode === "SSA" && t.found >= 2;
            },
            hints: ["A는 ∠B를 만드는 반직선 위에 있어야 해요. 그 위에서 C까지 거리가 4인 곳을 찾아요.", "'A가 놓일 수 있는 자리 보기'를 켜면 C를 중심으로 한 원이 반직선과 두 번 만나는 게 보여요."],
            explain: "C를 중심으로 반지름 4인 원이 ∠B의 반직선과 두 점에서 만나요. 그래서 a, b, ∠B가 같은데도 모양이 다른 삼각형이 두 개 생겨요. SSA로는 합동이라고 말할 수 없어요.",
          },
        },
        {
          type: "text",
          md: "두 변 a, b와 $\\angle B$는 그대로인데 삼각형이 **두 개** 나왔어요. $\\angle B$가 두 변 사이에 끼어 있지 않으면, C에서 길이 b만큼 떨어진 점이 반직선 위에 두 군데 생길 수 있기 때문이에요.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "합동 조건이 아닌 것",
          md: `- **두 변과 끼이지 않은 각**(SSA): 삼각형이 두 개 생길 수 있어요.
- **세 각**(AAA): 세 각이 같아도 크기가 다른 삼각형을 얼마든지 만들 수 있어요. 큰 정삼각형과 작은 정삼각형을 떠올려 보세요.`,
        },
        {
          type: "callout",
          tone: "idea",
          md: "삼각형이 하나로 정해지는 세 조건(**SSS, SAS, ASA**)이 곧 삼각형의 **합동 조건**이에요. 여섯 가지를 다 재지 않아도 세 가지만 맞으면 포개어져요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-triangle-rigid",
      question: "왜 삼각형 틀은 안 찌그러지고 사각형 틀은 찌그러져요?",
      answer: [
        {
          type: "text",
          md: "세 변의 길이가 정해지면 삼각형은 하나로 정해져요(SSS). 막대 길이가 바뀌지 않는 한 모양이 바뀔 수 없어요. 사각형은 네 변의 길이가 같아도 각이 변하면서 정사각형도, 납작한 마름모도 될 수 있어요. 그래서 사각형 틀에 대각선 막대를 하나 덧대 삼각형 두 개로 만들면 튼튼해져요.",
        },
      ],
      children: [
        {
          id: "why-sss-from-construction",
          question: "세 변으로 삼각형이 하나뿐인 건 어떻게 알아요?",
          answer: [
            {
              type: "text",
              md: "작도에서 해 봤어요. 변 BC를 그은 뒤 B를 중심으로 반지름 c인 원, C를 중심으로 반지름 b인 원을 그리면 A는 두 원의 교점이에요. BC의 한쪽에서 교점은 하나뿐이고, 반대쪽 교점으로 만든 삼각형은 뒤집으면 포개져요.",
            },
          ],
          leadsTo: "m1-construction",
        },
      ],
    },
    {
      id: "why-ssa-fails",
      question: "두 변과 한 각을 아는데 왜 SSA는 합동 조건이 아니에요?",
      answer: [
        {
          type: "text",
          md: "각이 두 변 사이에 끼어 있지 않으면, A는 '각을 만드는 반직선 위'와 'C에서 b만큼 떨어진 원 위'에 동시에 있어야 해요. 원과 반직선은 두 번 만날 수 있어서 삼각형이 두 개 생길 수 있어요. 늘 하나로 정해지지 않으니 조건이 될 수 없어요.",
        },
        { type: "widget", widget: "TriangleDeterminer", params: { mode: "SSA", a: 6, b: 4, B: 40, adjust: true, loci: true }, caption: "b를 바꿔 보세요. 삼각형이 두 개, 하나, 0개가 되는 때가 모두 있나요?" },
      ],
      children: [
        {
          id: "why-ssa-sometimes",
          question: "그럼 SSA로도 하나로 정해질 때가 있어요?",
          answer: [
            {
              type: "text",
              md: "있어요. 주어진 각과 **마주 보는 변**(위에서 b)이 다른 변(a)보다 길면, B가 원 안에 들어가서, 원이 반직선과 한 번만 만나요. 그래서 삼각형이 하나뿐이에요. 위젯에서 b를 6.5나 7로 바꿔 확인해 보세요.",
            },
          ],
          children: [
            {
              id: "why-rhs",
              question: "직각삼각형은 어때요?",
              answer: [
                {
                  type: "text",
                  md: "직각삼각형에서는 직각과 마주 보는 빗변이 가장 길어요. 그래서 빗변과 다른 한 변, 그리고 직각을 알면 삼각형이 하나로 정해져요. 이것이 중학교 2학년에서 배우는 **직각삼각형의 합동 조건** 중 하나예요.",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "why-aaa-fails",
      question: "세 각이 모두 같으면 왜 합동이 아니에요?",
      answer: [
        {
          type: "text",
          md: "합동은 모양뿐 아니라 **크기**도 같아야 해요. 세 각이 60°인 정삼각형은 한 변이 1 cm일 수도, 10 m일 수도 있어요. 세 각은 모양만 정하고 크기는 정하지 못해요.",
        },
      ],
      children: [
        {
          id: "why-two-angles-enough",
          question: "그런데 각 두 개만 알아도 세 번째 각은 정해지잖아요?",
          answer: [
            {
              type: "text",
              md: "맞아요. 삼각형의 세 내각의 합이 180°라서 두 각을 알면 나머지 한 각은 저절로 정해져요. 그래서 '한 변과 두 각'을 알면, 그 변이 양 끝각 사이에 있지 않더라도 나머지 각을 구해 ASA 합동으로 바꿀 수 있어요. 하지만 변이 하나도 없으면 크기를 정할 수 없어요.",
            },
          ],
          leadsTo: "m1-parallel-lines",
        },
      ],
    },
    {
      id: "why-included",
      question: "SAS에서 꼭 '끼인각'이어야 하는 까닭은 뭐예요?",
      answer: [
        {
          type: "text",
          md: "끼인각 $\\angle B$와 변 c를 알면 A의 자리가 반직선 위 한 점으로 딱 정해지고, 변 a로 C도 정해져요. 세 꼭짓점이 모두 정해지니 삼각형이 하나예요. 각이 끼어 있지 않으면 SSA가 되어 두 개가 생길 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-included-construction",
          question: "작도할 때도 끼인각 순서가 중요했어요?",
          answer: [
            {
              type: "text",
              md: "네. 두 변과 끼인각으로 삼각형을 작도할 때는 먼저 $\\angle B$를 옮기고, 그 각의 두 변 위에 길이 a와 c를 각각 옮겨 C와 A를 정했어요. 각이 두 변 사이에 붙어 있어야 작도가 한 가지로 끝나요.",
            },
          ],
          leadsTo: "m1-construction",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "corresponding-side",
      title: "대응변 찾기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$\\triangle ABC \\equiv \\triangle DEF$일 때, 변 AC와 길이가 같은 변은 무엇일까요?",
        choices: ["$\\overline{DE}$", "$\\overline{EF}$", "$\\overline{DF}$", "알 수 없어요"],
        answer: 2,
        hints: ["A의 대응점은 D, C의 대응점은 F예요."],
        explain: "A↔D, C↔F이므로 변 AC의 대응변은 변 DF예요. 합동인 도형의 대응변은 길이가 같아요.",
      },
    },
    {
      id: "corresponding-angle",
      title: "대응각 구하기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\triangle ABC \\equiv \\triangle DEF$이고 $\\angle A = 50°$, $\\angle E = 70°$예요. $\\angle F$는 몇 도일까요?",
        figure: {
          anim: "M1FigTwoTriangles",
          params: { mode: "angle" },
          alt: "삼각형 ABC와, 같은 삼각형을 돌려 놓은 삼각형 DEF가 나란히 있어요. 각 A에 50도, 각 E에 70도, 각 F에 물음표가 표시돼 있어요.",
        },
        answer: 60,
        unit: "°",
        hints: ["$\\angle E$의 대응각은 $\\angle B$예요.", "$\\triangle ABC$에서 $\\angle C$를 구하면 $\\angle F$와 같아요."],
        explain: "$\\angle B = \\angle E = 70°$이므로 $\\angle C = 180° - (50° + 70°) = 60°$예요. $\\angle F$는 $\\angle C$의 대응각이라 60°예요.",
      },
    },
    {
      id: "ssa-unique",
      title: "SSA를 하나로",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "a = 6, $\\angle B = 40°$는 그대로 두고, **b의 길이만 바꿔서** 조건을 만족하는 삼각형이 **딱 하나**만 생기게 해 보세요.",
        widget: "TriangleDeterminer",
        params: { mode: "SSA", a: 6, b: 4, B: 40, adjust: true, loci: true, lock: ["loci"] },
        goal: (s) => {
          const t = tri(s);
          return !!t && t.mode === "SSA" && t.solutions === 1 && t.a === 6 && t.B === 40;
        },
        hints: ["지금은 C를 중심으로 한 원이 반직선과 두 번 만나요.", "b를 a보다 길게 하면 원이 반직선과 몇 번 만나나요?"],
        explain: "b가 a보다 길면(예: 6.5, 7) 원 안에 B가 들어가서, 원이 반직선과 한 번만 만나요. b = 6일 때도 한 교점은 B 자신이라 삼각형은 하나만 생겨요. 이렇게 SSA도 경우에 따라 하나로 정해지지만, 늘 그렇지는 않아서 합동 조건이 아니에요.",
      },
    },
    {
      id: "which-condition",
      title: "합동이 보장되는 것",
      level: 2,
      question: {
        kind: "choice",
        prompt: "$\\triangle ABC$와 $\\triangle DEF$에서 다음 조건이 주어질 때, 두 삼각형이 **항상 합동인** 것은 무엇일까요?",
        choices: [
          "$\\overline{AB} = \\overline{DE}$, $\\overline{BC} = \\overline{EF}$, $\\angle A = \\angle D$",
          "$\\angle A = \\angle D$, $\\angle B = \\angle E$, $\\angle C = \\angle F$",
          "$\\overline{AB} = \\overline{DE}$, $\\angle B = \\angle E$, $\\overline{BC} = \\overline{EF}$",
          "$\\overline{AB} = \\overline{DE}$, $\\overline{AC} = \\overline{DF}$, $\\angle B = \\angle E$",
        ],
        answer: 2,
        hints: ["주어진 각이 주어진 두 변 사이에 끼어 있는지 보세요."],
        explain: "AB와 BC의 끼인각이 $\\angle B$이니 셋째 보기는 SAS 합동이에요. 첫째와 넷째는 각이 끼어 있지 않은 SSA, 둘째는 세 각뿐이라 합동이 보장되지 않아요.",
      },
    },
    {
      id: "bisecting-segments",
      title: "서로를 이등분하는 두 선분",
      level: 3,
      question: {
        kind: "choice",
        prompt: "두 선분 AB와 CD가 서로의 중점 O에서 만나요. 이때 $\\triangle AOC \\equiv \\triangle BOD$예요. 어떤 합동 조건을 썼을까요?",
        figure: {
          anim: "M1FigBisectingSegments",
          alt: "두 선분 AB와 CD가 점 O에서 엇갈려 만나요. 점 A와 C, 점 B와 D를 이어 삼각형 AOC와 BOD가 마주 보고 있어요. O가 중점이라 선분 OA와 OB에 눈금 하나씩, 선분 OC와 OD에 눈금 둘씩 표시돼 있어요.",
        },
        choices: ["SSS 합동", "SAS 합동", "ASA 합동", "합동이 아니에요"],
        answer: 1,
        hints: ["O가 두 선분의 중점이니 같은 길이가 두 쌍 생겨요.", "$\\angle AOC$와 $\\angle BOD$는 어떤 관계인가요?"],
        explain: "$\\overline{OA} = \\overline{OB}$, $\\overline{OC} = \\overline{OD}$(중점)이고, 그 끼인각 $\\angle AOC$와 $\\angle BOD$는 맞꼭지각이라 같아요. 그래서 SAS 합동이에요.",
      },
    },
    {
      id: "aas",
      title: "한 변과 두 각",
      level: 3,
      question: {
        kind: "choice",
        prompt: "$\\triangle ABC$와 $\\triangle DEF$에서 $\\overline{BC} = \\overline{EF}$, $\\angle A = \\angle D$, $\\angle B = \\angle E$예요. 두 삼각형은 어떨까요?",
        figure: {
          anim: "M1FigTwoTriangles",
          params: { mode: "aas" },
          alt: "삼각형 ABC와 돌려 놓은 삼각형 DEF가 나란히 있어요. 변 BC와 변 EF에 같은 길이 표시, 각 A와 각 D에 호 하나씩, 각 B와 각 E에 호 둘씩 같은 각 표시가 있어요. 각 C와 각 F에는 표시가 없어요.",
        },
        choices: ["ASA 합동이에요", "SAS 합동이에요", "합동이 아닐 수도 있어요", "SSS 합동이에요"],
        answer: 0,
        hints: ["두 각을 알면 나머지 한 각도 알 수 있어요.", "$\\angle C$와 $\\angle F$를 비교해 보세요. 변 BC의 양 끝각은 무엇인가요?"],
        explain: "세 내각의 합이 180°이니 $\\angle C = 180° - \\angle A - \\angle B = 180° - \\angle D - \\angle E = \\angle F$예요. 그러면 $\\overline{BC} = \\overline{EF}$와 그 양 끝각 $\\angle B = \\angle E$, $\\angle C = \\angle F$가 같으니 ASA 합동이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "junho", mood: "happy" }],
      lines: [
        { who: "minseo", text: "굵기 때문이 아니었네. 세\u00a0막대의 길이가 정해지면 남은 꼭짓점 자리는 한\u00a0군데뿐이야." },
        { who: "junho", text: "어쩐지! 삼각형 틀은 아무리 밀어도 꿈쩍 안\u00a0하더라." },
      ],
    },
    {
      scene: "outdoors",
      actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "doyun", mood: "proud" }],
      lines: [
        { who: "harin", text: "그래서 송전탑이 하필 삼각형이었구나!" },
        { who: "doyun", text: "세\u00a0변이 같은 삼각형은 누가 만들어도 딱 포개지는 합동이니까." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M1RigidTriangleFrame" },
    line: "세 변이 같거나, 두 변과 끼인각이 같거나, 한 변과 양 끝각이 같으면 두 삼각형은 합동이에요.",
  },
};

export default lesson;
