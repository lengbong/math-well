/**
 * 작도(중1 기본 도형).
 * 위젯: CompassStraightedge(실제로 자와 컴퍼스로 작도), TriangleDeterminer(세 변의 길이 사이의 관계)
 * 비유를 끝까지 쓴다: 컴퍼스 = 길이를 집어서 옮기는 집게. 벌림을 바꾸지 않으면 어디로 옮겨도 같은 길이.
 * 각의 작도·평행선의 작도·삼각형의 작도는 모두 '길이 옮기기'를 여러 번 한 것이다.
 */
import type { Lesson } from "@/content/types";
import type { CompassStraightedgeState } from "@/widgets/CompassStraightedge";

const done = (s: unknown) => !!(s && typeof s === "object" && "done" in s && (s as CompassStraightedgeState).done);

const lesson: Lesson = {
  conceptId: "m1-construction",

  hook: {
    title: "자로 재지 않고 정삼각형 그리기",
    comic: [
      {
        scene: "classroom",
        narration: "수학 시간",
        actors: [{ who: "minseo", mood: "neutral" }, { who: "doyun", mood: "happy", pose: "point" }],
        prop: { item: "compass" },
        lines: [
          { who: "minseo", text: "눈금 없는 자와 컴퍼스로 선분 AB를 한\u00a0변으로 하는 정삼각형을 그리래." },
          { who: "doyun", text: "자를 대고 AB랑 비슷하게 그으면 되지. 거의 같잖아." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "thinking" }, { who: "minseo", mood: "thinking", pose: "think" }],
        lines: [
          { who: "harin", text: "거의 같은 거랑 꼭\u00a0같은\u00a0건 다르잖아." },
          { who: "minseo", text: "길이를 재지 않고 세\u00a0변을 꼭\u00a0같게 하려면, 컴퍼스로 무엇을 하면 될까?" },
        ],
      },
    ],
    md: "힌트: 원 위의 점은 모두 중심에서 같은 거리에 있어요. 아래 작도판에서 A를 중심으로 B를 지나는 원부터 그려 보세요.",
    widget: { widget: "CompassStraightedge", params: { task: "free" } },
  },

  steps: [
    {
      id: "tools",
      title: "작도와 두 도구",
      blocks: [
        {
          type: "widget",
          widget: "CompassStraightedge",
          params: { task: "free" },
          caption: "도구를 바꿔 가며 자유롭게 그려 보세요. 선과 원이 만나는 곳에 생기는 작은 점(교점)도 누를 수 있어요.",
        },
        {
          type: "text",
          md: `방금 쓴 두 도구가 작도의 전부예요. **눈금 없는 자**와 **컴퍼스**만 써서 도형을 그리는 것을 **작도**라고 해요.

- 눈금 없는 자: 두 점을 잇는 선분을 긋거나, 선분을 늘일 때만 써요. 눈금이 없으니 길이는 못 재요.
- 컴퍼스: 원을 그리거나, 두 다리를 벌려 **길이를 집어서** 다른 곳으로 옮길 때 써요. 길이를 옮기는 집게라고 생각하면 돼요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "작도할 때 **눈금 없는 자**로 할 수 있는 일은 무엇일까요?",
            choices: ["선분의 길이를 재요", "두 점을 지나는 선분을 그어요", "원을 그려요", "선분의 길이를 다른 곳으로 옮겨요"],
            answer: 1,
            hints: ["눈금이 없으니 길이를 잴 수는 없어요."],
            explain: "눈금 없는 자로는 두 점을 잇거나 선분을 늘이는 것만 해요. 원을 그리거나 길이를 옮기는 일은 컴퍼스가 맡아요.",
          },
        },
        {
          type: "callout",
          tone: "history",
          md: "고대 그리스의 유클리드가 쓴 책 《원론》은 자와 컴퍼스만으로 도형을 그리는 방법을 차례로 쌓아 올렸어요. 그 책의 맨 처음 문제가 바로 도입에서 본 '선분 위에 정삼각형 그리기'예요.",
        },
      ],
    },
    {
      id: "copy-segment",
      title: "길이가 같은 선분의 작도",
      blocks: [
        {
          type: "widget",
          widget: "CompassStraightedge",
          params: { task: "segment", tools: ["ruler", "transfer"] },
          caption: "'벌림 옮기기'로 A와 B를 눌러 벌림을 집은 뒤 P를 눌러 보세요. 원과 반직선이 만나는 점이 Q예요.",
        },
        {
          type: "text",
          md: `컴퍼스 다리로 A와 B 사이를 **집어서**, 벌림을 그대로 들고 P로 옮겨 원을 그렸어요. 그 원과 반직선이 만나는 점이 Q예요.

순서로 정리하면 이래요.
1. 컴퍼스로 A, B를 차례로 눌러 선분 AB의 길이를 집어요.
2. 그 벌림 그대로 P를 중심으로 원을 그려요.
3. 원과 반직선이 만나는 점이 Q예요. 이것이 **길이가 같은 선분의 작도**예요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "위의 작도에서 $\\overline{PQ} = \\overline{AB}$라고 할 수 있는 까닭은 무엇일까요?",
            choices: ["눈으로 보기에 비슷해서", "Q가 P를 중심으로 반지름이 $\\overline{AB}$인 원 위에 있어서", "Q가 반직선 위에 있어서", "자의 눈금을 읽어서"],
            answer: 1,
            hints: ["원 위의 점과 중심 사이의 거리는 언제나 무엇과 같나요?"],
            explain: "Q는 P를 중심으로 하고 반지름이 $\\overline{AB}$인 원 위의 점이에요. 원 위의 점은 중심에서 반지름만큼 떨어져 있으니 $\\overline{PQ} = \\overline{AB}$예요.",
          },
        },
        {
          type: "anim",
          anim: "M1CompassEquilateral",
          caption: "같은 벌림을 두 번 옮기면 도입의 정삼각형이 생겨요. 세 변이 왜 꼭 같은지 지켜보세요.",
        },
        {
          type: "check",
          key: "copy-segment.see",
          question: {
            kind: "choice",
            prompt: "A를 중심으로 원을 그린 뒤 컴퍼스를 B로 옮기다가, 실수로 벌림이 **조금 더 벌어졌어요.** 그대로 B를 중심으로 원을 그려 두 원이 만나는 점을 C라 하면, 삼각형 ABC의 세 변은 어떻게 될까요?",
            choices: [
              "그래도 세 변이 모두 같아요",
              "$\\overline{CA}$는 $\\overline{AB}$와 같고, $\\overline{BC}$만 더 길어요",
              "$\\overline{BC}$는 $\\overline{AB}$와 같고, $\\overline{CA}$만 더 길어요",
              "세 변의 길이가 모두 달라요",
            ],
            answer: 1,
            hints: ["점 C는 두 원 위에 모두 있어요. A를 중심으로 그린 원의 반지름은 얼마였나요?", "B를 중심으로 그린 원은 벌림이 더 벌어진 채로 그렸어요."],
            explain: "C는 A를 중심으로 그린 원 위에 있으니 $\\overline{CA} = \\overline{AB}$예요. 하지만 B를 중심으로 그린 원은 반지름이 더 커서 $\\overline{BC}$는 $\\overline{AB}$보다 길어요. 벌림을 그대로 두어야 세 변이 꼭 같아져요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "컴퍼스는 **길이를 옮기는 도구**예요. 벌림을 바꾸지 않으면 어디로 옮겨도 길이가 같아요.",
        },
      ],
    },
    {
      id: "copy-angle",
      title: "크기가 같은 각의 작도",
      blocks: [
        {
          type: "widget",
          widget: "CompassStraightedge",
          params: { task: "angle" },
          caption: "∠XOY와 같은 각을 P에 옮겨 보세요. 컴퍼스로 원을 그리면 그 벌림이 기억되고, '벌림 옮기기'로 같은 벌림의 원을 다른 곳에 그릴 수 있어요. 순서는 아래에 있어요.",
        },
        {
          type: "text",
          md: `각을 옮길 때도 컴퍼스로 **길이만 세 번** 옮겨요. 막히면 이 순서를 따라 해 보세요.

1. O를 중심으로 원을 그려 두 변과 만나는 점을 A, B라 해요.
2. **같은 벌림**으로 P를 중심으로 원을 그려 반직선과 만나는 점을 C라 해요.
3. 컴퍼스로 A와 B 사이를 집어서, C를 중심으로 원을 그려요. 2의 원과 만나는 점을 D라 해요.
4. 자로 P와 D를 이어요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "위의 작도에서 길이가 **같지 않을 수도 있는** 것은 무엇일까요?",
            choices: ["$\\overline{OA}$와 $\\overline{PC}$", "$\\overline{OB}$와 $\\overline{PD}$", "$\\overline{AB}$와 $\\overline{CD}$", "$\\overline{OA}$와 $\\overline{AB}$"],
            answer: 3,
            hints: ["같은 벌림으로 그린 원의 반지름끼리는 같아요.", "3에서 컴퍼스로 잰 길이는 무엇이었나요?"],
            explain: "$\\overline{OA}$, $\\overline{OB}$, $\\overline{PC}$, $\\overline{PD}$는 같은 벌림의 반지름이라 모두 같고, $\\overline{CD}$는 $\\overline{AB}$를 옮긴 것이라 같아요. 하지만 $\\overline{OA}$와 $\\overline{AB}$는 처음 벌림을 어떻게 잡느냐에 따라 달라요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "크기가 같은 각의 작도는 **세 변의 길이가 같은 두 삼각형** OAB와 PCD를 만드는 일이에요. 세 변이 같으면 모양이 같아서 각도 같아져요.",
        },
      ],
    },
    {
      id: "parallel-construction",
      title: "평행선의 작도",
      blocks: [
        {
          type: "widget",
          widget: "CompassStraightedge",
          params: { task: "parallel" },
          caption: "① 자로 P와 직선 l 위의 한 점을 이어요. ② 그 점에 생긴 각을 P로 옮겨요. 선을 P에서 시작해 그어야 해요.",
        },
        {
          type: "text",
          md: `평행선의 성질에서 **동위각이 같으면 두 직선은 평행**했어요. 그러니 각을 옮길 줄 알면 평행선도 그릴 수 있어요.

P를 지나는 직선을 하나 그어 l과 만나게 하면, 그 교점에 각이 생겨요. 그 각을 P의 **같은 위치(동위각 자리)**로 옮기면, 옮긴 각의 변이 l과 평행한 직선이 돼요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "이 평행선의 작도에서 이용한 평행선의 성질은 무엇일까요?",
            choices: ["동위각의 크기가 같으면 두 직선은 평행해요", "맞꼭지각의 크기는 같아요", "삼각형의 내각의 합은 180°예요", "두 점을 지나는 직선은 하나예요"],
            answer: 0,
            hints: ["P에 옮긴 각과 l 위의 각은 어떤 위치 관계인가요?"],
            explain: "P에 작도한 각과 l 위의 교점에 있는 각은 동위각이고 크기가 같아요. 동위각의 크기가 같으면 두 직선은 평행하므로, 작도한 직선은 l과 평행해요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "평행선의 작도 = **크기가 같은 각의 작도** + **동위각이 같으면 평행**",
        },
      ],
    },
    {
      id: "triangle-sides",
      title: "삼각형의 세 변 사이의 관계",
      blocks: [
        {
          type: "widget",
          widget: "TriangleDeterminer",
          params: { mode: "SSS", a: 6, b: 4, c: 3.5, adjust: true, loci: true, lock: ["loci"] },
          caption: "a를 늘리거나 b, c를 줄여 보세요. 두 원이 만나지 않게 되는 것은 언제인가요?",
        },
        {
          type: "text",
          md: `B와 C에서 컴퍼스로 두 막대 길이만큼 원을 그렸어요. 두 원이 만나야 그 자리에 꼭짓점 A를 놓을 수 있어요.

- 두 짧은 막대(b, c)의 합이 가장 긴 막대 a보다 **길면**: 두 원이 만나서 삼각형이 생겨요.
- 합이 a와 **같거나 짧으면**: 두 원이 만나지 못하거나 바닥에서 겨우 닿아서 삼각형이 안 생겨요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "세 변의 길이가 다음과 같을 때 삼각형을 만들 수 **있는** 것은 무엇일까요?",
            choices: ["2 cm, 3 cm, 6 cm", "3 cm, 4 cm, 7 cm", "4 cm, 5 cm, 8 cm", "1 cm, 1 cm, 3 cm"],
            answer: 2,
            hints: ["가장 긴 변과 나머지 두 변의 합을 비교해 보세요."],
            explain: "$8 < 4 + 5 = 9$이므로 4 cm, 5 cm, 8 cm는 삼각형이 돼요. $6 > 2 + 3$, $7 = 3 + 4$, $3 > 1 + 1$이라 나머지는 삼각형이 되지 않아요. 같을 때도 납작해져서 삼각형이 생기지 않아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "삼각형에서 **(가장 긴 변의 길이) < (나머지 두 변의 길이의 합)**이에요. 거꾸로 이 조건을 만족하면 세 길이로 삼각형을 만들 수 있어요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "삼각형을 부르는 이름",
          md: "세 꼭짓점이 A, B, C인 삼각형을 **삼각형 ABC**라 하고 $\\triangle ABC$로 써요. 위 그림에서 꼭짓점 A와 **마주 보는** 변 BC를 $\\angle A$의 **대변**, 변 BC와 마주 보는 $\\angle A$를 변 BC의 **대각**이라고 해요. 그래서 $\\angle A$의 대변의 길이를 소문자 a로 쓰곤 해요.",
        },
      ],
    },
    {
      id: "triangle-construction",
      title: "삼각형의 작도",
      blocks: [
        {
          type: "check",
          key: "triangle-construction.1",
          question: {
            kind: "puzzle",
            prompt: "주어진 세 선분 a, b, c를 세 변으로 하는 $\\triangle ABC$를 작도하세요. 변 BC는 B에서 시작하는 반직선 위에 놓아요.",
            widget: "CompassStraightedge",
            params: { task: "triangle-sss" },
            goal: done,
            hints: ["'벌림 옮기기'로 선분 a의 두 끝점을 눌러 벌림을 잰 뒤 B를 눌러요.", "같은 방법으로 B를 중심으로 반지름 c, C를 중심으로 반지름 b인 원을 그려요. 위쪽 교점이 A예요."],
            explain: "B를 중심으로 반지름 a인 원이 반직선과 만나는 점이 C, B를 중심으로 반지름 c인 원과 C를 중심으로 반지름 b인 원의 교점이 A예요. 길이를 재지 않고 컴퍼스로 옮기기만 했어요.",
          },
        },
        {
          type: "text",
          md: `앞 단계의 두 원 그림 그대로예요. 컴퍼스로 길이를 **세 번 옮기면** 삼각형이 돼요. 반직선 위에 $\\overline{BC} = a$를 먼저 옮기고, B와 C에서 각각 c, b만큼 떨어진 점을 찾으면 그 점이 A예요.

1. B에서 반직선 위에 길이 a를 옮겨 C를 정해요.
2. B를 중심으로 반지름 c, C를 중심으로 반지름 b인 원을 그려요.
3. 두 원의 교점이 A예요. 자로 AB, AC를 그어요.`,
        },
        {
          type: "reveal",
          label: "두 변과 끼인각, 한 변과 양 끝각으로도 작도해 보기",
          blocks: [
            {
              type: "text",
              md: "두 변의 길이와 그 끼인각의 크기를 알 때, 한 변의 길이와 그 양 끝각의 크기를 알 때도 삼각형을 하나로 작도할 수 있어요. 각은 '크기가 같은 각의 작도'로 옮겨요.",
            },
            { type: "widget", widget: "CompassStraightedge", params: { task: "triangle-sas" } },
            { type: "widget", widget: "CompassStraightedge", params: { task: "triangle-asa" } },
          ],
        },
        {
          type: "callout",
          tone: "idea",
          md: `삼각형이 하나로 작도되는 경우

- 세 변의 길이를 알 때
- 두 변의 길이와 그 끼인각의 크기를 알 때
- 한 변의 길이와 그 양 끝각의 크기를 알 때`,
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-no-marks",
      question: "왜 눈금 있는 자나 각도기를 쓰면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "써도 그림은 그릴 수 있어요. 하지만 눈금으로 재면 아무리 조심해도 조금씩 어긋나요. 작도는 '재지 않고도 **틀림없이** 같아지는 방법'을 찾는 거예요. 원 위의 점은 중심에서 반드시 같은 거리라는 사실처럼, 이유가 있어서 같아지는 거죠.",
        },
      ],
      children: [
        {
          id: "why-compass-exact",
          question: "컴퍼스로 옮긴 길이는 왜 정확히 같아요?",
          answer: [
            {
              type: "text",
              md: "컴퍼스의 두 다리 사이 벌림을 바꾸지 않고 그린 원은 모두 반지름이 같아요. 원은 중심에서 같은 거리에 있는 점을 모은 도형이니, 원 위 어느 점을 골라도 중심까지의 거리는 그 벌림과 같아요.",
            },
          ],
          leadsTo: "e6-circumference",
        },
      ],
    },
    {
      id: "why-equilateral",
      question: "도입에서 원 두 개의 교점을 이으면 왜 정삼각형이 돼요?",
      answer: [
        {
          type: "text",
          md: "A를 중심으로 B를 지나는 원을 그리면, 그 원 위의 교점 C는 $\\overline{AC} = \\overline{AB}$예요. B를 중심으로 A를 지나는 원 위에도 있으니 $\\overline{BC} = \\overline{BA}$예요. 그래서 $\\overline{AB} = \\overline{BC} = \\overline{CA}$, 세 변이 모두 같아요.",
        },
      ],
      children: [
        {
          id: "why-two-intersections",
          question: "교점이 위아래로 두 개인데 어느 걸 써요?",
          answer: [
            {
              type: "text",
              md: "어느 쪽을 써도 정삼각형이에요. 두 교점은 선분 AB를 사이에 두고 마주 보고 있어서, 선분 AB를 접으면 서로 포개지는 위치에 있어요. 둘을 이으면 선분 AB의 수직이등분선이 된다는 것도 알 수 있어요.",
            },
          ],
          leadsTo: "m1-points-lines-angles",
        },
      ],
    },
    {
      id: "why-triangle-inequality",
      question: "왜 가장 긴 변이 나머지 두 변의 합보다 짧아야 해요?",
      answer: [
        {
          type: "text",
          md: "B에서 C로 가는 길을 생각해 보세요. 곧장 가면 $\\overline{BC}$, A를 거쳐 돌아가면 $\\overline{BA} + \\overline{AC}$예요. 두 점을 잇는 가장 짧은 길은 선분이니 돌아가는 길이 늘 더 길어요. 그래서 $\\overline{BC} < \\overline{AB} + \\overline{AC}$예요.",
        },
      ],
      children: [
        {
          id: "why-equal-flat",
          question: "가장 긴 변이 두 변의 합과 딱 같으면요?",
          answer: [
            {
              type: "text",
              md: "그러면 A가 선분 BC 위에 놓여서 세 점이 한 직선 위에 있게 돼요. 납작하게 눌린 모양이라 삼각형이 아니에요. 3 cm, 4 cm, 7 cm로는 삼각형을 만들 수 없는 까닭이에요.",
            },
            { type: "widget", widget: "TriangleDeterminer", params: { mode: "SSS", a: 7, b: 4, c: 3.5, adjust: true, loci: true }, caption: "c를 3으로 맞춰 a = b + c로 만들어 보세요. 두 원은 어디에서 만나나요?" },
          ],
          leadsTo: "m1-points-lines-angles",
        },
      ],
    },
    {
      id: "why-angle-copy",
      question: "크기가 같은 각의 작도는 왜 각이 같아져요?",
      answer: [
        {
          type: "text",
          md: "작도에서 만든 $\\triangle OAB$와 $\\triangle PCD$는 $\\overline{OA} = \\overline{PC}$, $\\overline{OB} = \\overline{PD}$, $\\overline{AB} = \\overline{CD}$로 세 변의 길이가 같아요. 세 변의 길이가 정해지면 삼각형은 하나로 정해지니, 두 삼각형은 모양과 크기가 같고 $\\angle O$와 $\\angle P$도 같아요.",
        },
      ],
      children: [
        {
          id: "why-three-sides-fix",
          question: "세 변이 같으면 정말 모양이 하나뿐이에요?",
          answer: [
            {
              type: "text",
              md: "삼각형 작도에서 B, C를 정한 뒤 A는 두 원의 교점이었어요. BC의 한쪽에서 두 원의 교점은 하나뿐이라 A의 자리가 하나로 정해져요. 반대쪽 교점으로 만든 삼각형은 뒤집으면 포개지니 같은 모양이에요. 이 생각은 다음 레슨 '삼각형의 합동 조건'에서 이어져요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "compass-role",
      title: "컴퍼스의 일",
      level: 1,
      question: {
        kind: "choice",
        prompt: "작도에서 **컴퍼스**를 쓰는 경우를 모두 고른 것은 무엇일까요?\n(가) 원을 그릴 때 (나) 두 점을 이을 때 (다) 선분의 길이를 옮길 때",
        choices: ["(가)", "(가), (나)", "(가), (다)", "(가), (나), (다)"],
        answer: 2,
        hints: ["두 점을 잇는 것은 어느 도구의 일이었나요?"],
        explain: "컴퍼스는 원을 그리거나 선분의 길이를 재어 옮길 때 써요. 두 점을 잇는 것은 눈금 없는 자의 일이에요.",
      },
    },
    {
      id: "which-triangle",
      title: "삼각형이 되는 세 막대",
      level: 1,
      question: {
        kind: "choice",
        prompt: "길이가 다음과 같은 세 막대로 삼각형을 만들 수 **없는** 것은 무엇일까요?",
        choices: ["5 cm, 5 cm, 5 cm", "3 cm, 5 cm, 7 cm", "4 cm, 6 cm, 10 cm", "6 cm, 8 cm, 10 cm"],
        answer: 2,
        hints: ["가장 긴 막대가 나머지 두 막대의 합보다 짧아야 해요."],
        explain: "$10 = 4 + 6$이라 가장 긴 변이 나머지 두 변의 합보다 짧지 않아요. 그래서 4 cm, 6 cm, 10 cm로는 삼각형을 만들 수 없어요.",
      },
    },
    {
      id: "puzzle-segment",
      title: "길이 옮기기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "선분 AB와 길이가 같은 선분 PQ를 반직선 위에 작도하세요.",
        widget: "CompassStraightedge",
        params: { task: "segment" },
        goal: done,
        hints: ["컴퍼스나 '벌림 옮기기'로 A와 B 사이의 벌림을 재요.", "그 벌림 그대로 P를 중심으로 원을 그려요."],
        explain: "P를 중심으로 반지름이 $\\overline{AB}$인 원과 반직선의 교점이 Q예요. 원 위의 점이니 $\\overline{PQ} = \\overline{AB}$예요.",
      },
    },
    {
      id: "puzzle-angle",
      title: "각 옮기기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "점 P를 꼭짓점으로 하고 반직선을 한 변으로 하는, $\\angle XOY$와 크기가 같은 각을 반직선의 **위쪽**에 작도하세요.",
        widget: "CompassStraightedge",
        params: { task: "angle" },
        goal: done,
        hints: ["O를 중심으로 원을 그리고, 같은 벌림으로 P를 중심으로 원을 그려요.", "O 쪽 원이 두 변과 만난 두 점 사이의 벌림을 재어, P 쪽 반직선 위의 교점을 중심으로 원을 그려요. 위쪽 교점과 P를 이어요."],
        explain: "같은 반지름의 원 두 개와, 두 교점 사이의 거리를 옮긴 원으로 세 변이 같은 삼각형을 만들었어요. 그래서 P에 생긴 각은 $\\angle XOY$와 같아요.",
      },
    },
    {
      id: "puzzle-parallel",
      title: "평행선 긋기",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "점 P를 지나고 직선 l에 평행한 직선을 작도하세요. P에서 시작하는 선분을 그어야 해요.",
        widget: "CompassStraightedge",
        params: { task: "parallel" },
        goal: done,
        hints: ["먼저 자로 P와 l 위의 한 점 Q를 이어요. 이 선이 l을 가로지르는 직선이에요.", "Q에 생긴 각과 크기가 같은 각을 P에 동위각 자리로 옮겨요. 크기가 같은 각의 작도와 같은 순서예요."],
        explain: "가로지르는 직선을 하나 그은 뒤 동위각을 똑같이 작도하면, 동위각의 크기가 같아서 두 직선은 평행해요.",
      },
    },
    {
      id: "count-third-side",
      title: "셋째 변은 몇 가지?",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "두 변의 길이가 4 cm, 7 cm인 삼각형이 있어요. 나머지 한 변의 길이가 자연수(cm)일 때, 가능한 길이는 모두 몇 가지일까요?",
        answer: 7,
        unit: "가지",
        hints: ["나머지 변을 x cm라 하면, 7이 가장 길 때와 x가 가장 길 때를 나누어 생각해요.", "$7 < 4 + x$이고 $x < 4 + 7$이어야 해요."],
        explain: "$7 < 4 + x$에서 $x > 3$, $x < 4 + 7 = 11$이에요. 그래서 $x$는 4, 5, 6, 7, 8, 9, 10의 7가지예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "harin", mood: "happy" }],
      prop: { anim: "M1CompassEquilateral" },
      lines: [
        { who: "doyun", text: "벌림 그대로 원을 두\u00a0개 그리니까 세\u00a0변이 다 AB네!" },
        { who: "harin", text: "이제 ‘거의’가 아니라 ‘꼭’ 같아." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "proud" }, { who: "junho", mood: "happy", pose: "cheer" }],
      lines: [
        { who: "minseo", text: "컴퍼스는 재지 않고도 길이를 그대로 옮겨 주는 도구야." },
        { who: "junho", text: "큰 컴퍼스만 있으면 운동장에도 그리겠다!" },
      ],
    },
  ],
  summary: {
    picture: { anim: "M1CompassEquilateral" },
    line: "컴퍼스로 길이를 옮기면 재지 않고도 같은 길이의 선분, 같은 크기의 각, 삼각형을 그릴 수 있어요.",
  },
};

export default lesson;
