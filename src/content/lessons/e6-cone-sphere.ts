/**
 * 원뿔과 구(초6 원기둥, 원뿔, 구 단원).
 * 레슨 내내 한 그림: "종이 한 장을 축에 붙여 한 바퀴 돌리기". 직각삼각형 → 원뿔, 반원 → 구.
 * 색: 주황 선 = 모선(= 돌린 종이의 빗변), 빨간 점선 = 높이(돌리는 축 위), 파란 선 = 반지름.
 * 원뿔의 꼭짓점·모선·높이, 구의 중심·반지름을 찾고(ConeSphereSpinner), 앞·위에서 본 모양으로 원기둥과 견준다(E6RoundViews).
 * 종이의 세 변이 원뿔의 어디가 되는지, 모선이 왜 높이보다 긴지는 E6ConeSpinSlant: 3·4·5 cm 종이를 돌려 원뿔을 만들고 모선을 똑바로 세워 본다.
 */
import type { Lesson } from "@/content/types";
import type { ConeSphereSpinnerState } from "@/widgets/ConeSphereSpinner";

const spin = (s: unknown): ConeSphereSpinnerState | null =>
  s && typeof s === "object" && "mode" in s && "angle" in s ? (s as ConeSphereSpinnerState) : null;

const lesson: Lesson = {
  conceptId: "e6-cone-sphere",

  hook: {
    title: "종이 한 장을 돌리면",
    comic: [
      {
        scene: "classroom",
        narration: "수학 시간, 막대에 종이 붙이기",
        actors: [{ who: "doyun", mood: "happy" }],
        prop: { anim: "E6ConeSpinSlant", t: 0, params: { closeup: true } },
        lines: [{ who: "doyun", text: "직각삼각형 종이의 4\u00a0cm\u00a0변을 막대에 붙였어. 막대를\u00a0비벼 빙글빙글 돌려 볼게!" }],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "happy", pose: "think" }, { who: "doyun", mood: "thinking" }],
        lines: [
          { who: "harin", text: "꼭대기가 뾰족해! 세모를 돌렸으니까 삼각뿔이 되는 거지?" },
          { who: "doyun", text: "삼각뿔이면 바닥도 세모여야 하는데, 정말 세모가 될까?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "pago", mood: "neutral" }],
        lines: [
          { who: "junho", text: "나는 반원 종이도 돌려 볼래!" },
          { who: "pago", text: "직각삼각형과 반원이 한\u00a0바퀴 돌며 지나간 자리는 어떤 입체가 될까요?" },
        ],
      },
    ],
    md: "아래에서 종이 모양을 직각삼각형, 반원으로 바꿔 가며 한 바퀴씩 돌려 보세요.",
    widget: { widget: "ConeSphereSpinner", params: { mode: "cone", modes: ["cylinder", "cone", "sphere"], radius: 3, height: 4, names: false } },
  },

  steps: [
    {
      id: "spin",
      title: "돌려서 만드는 원뿔과 구",
      blocks: [
        {
          type: "widget",
          widget: "ConeSphereSpinner",
          params: { mode: "sphere", modes: ["cylinder", "cone", "sphere"], radius: 3, height: 4, names: false },
          caption: "종이 모양을 직각삼각형, 반원으로 바꿔 가며 [한 바퀴 돌리기]를 눌러 보세요. 종이가 지나간 자리는 어떤 모양이 되나요?",
        },
        {
          type: "text",
          md: "**직각삼각형** 종이를 직각을 낀 한 변을 축으로 돌리면, 바닥은 둥근 원이고 위는 뾰족한 입체가 생겨요. 이런 입체를 **원뿔**이라고 해요. **반원** 종이를 지름을 축으로 돌리면 공 모양이 생겨요. 이런 입체를 **구**라고 해요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "반원 모양 종이를 지름을 축으로 한 바퀴 돌리면 어떤 입체가 될까요?",
            choices: ["원기둥", "원뿔", "구", "반구"],
            answer: 2,
            hints: ["위젯에서 반원을 골라 끝까지 돌려 보세요."],
            explain: "반원의 둥근 테두리가 지나간 자리가 공 모양의 겉면이 되어 **구**가 돼요. 직사각형은 원기둥, 직각삼각형은 원뿔이 돼요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "직사각형 → 원기둥, 직각삼각형 → 원뿔, 반원 → 구.\n세 입체 모두 돌리는 축을 기준으로 둥글게 생겼어요.",
        },
      ],
    },
    {
      id: "cone-parts",
      title: "원뿔의 꼭짓점, 모선, 높이",
      blocks: [
        {
          type: "widget",
          widget: "ConeSphereSpinner",
          params: { mode: "cone", radius: 3, height: 4, angle: 360 },
          caption: "주황 선(모선)과 빨간 점선(높이)을 견줘 보세요. 반지름과 높이를 바꿔도 모선이 늘 더 긴가요?",
        },
        {
          type: "anim",
          anim: "E6ConeSpinSlant",
          caption: "종이의 세 변이 원뿔의 어디가 되는지 보고, 모선 하나를 똑바로 세워 꼭짓점의 높이와 견줘 보세요.",
        },
        {
          type: "check",
          key: "cone-parts.see",
          question: {
            kind: "choice",
            prompt: "그림과 똑같은 종이를 이번에는 **3 cm인 변**을 막대에 붙여 한 바퀴 돌렸어요. 어떤 원뿔이 될까요?",
            choices: ["높이 4 cm, 밑면의 반지름 3 cm", "높이 3 cm, 밑면의 반지름 4 cm", "높이 3 cm, 밑면의 반지름 5 cm", "높이 5 cm, 밑면의 반지름 4 cm"],
            answer: 1,
            hints: ["그림에서 막대에 붙인 변은 원뿔의 무엇이 되었나요?", "이번에는 4 cm인 변이 바닥 변이에요. 5 cm인 빗변은 그대로 모선이 돼요."],
            explain: "막대에 붙인 3 cm 변이 높이, 바닥 변이 된 4 cm 변이 밑면의 반지름이 돼요. 빗변 5 cm는 이번에도 모선이에요. 처음 원뿔보다 낮고 넓어요.",
          },
        },
        {
          type: "text",
          md: "원뿔에서 평평한 원 모양의 면을 **밑면**, 옆을 둘러싼 굽은 면을 **옆면**, 뾰족한 점을 **원뿔의 꼭짓점**이라고 해요. 원뿔의 꼭짓점과 밑면의 둘레 위 한 점을 이은 선분(**주황 선**)을 **모선**이라고 해요. 모선은 돌린 직각삼각형 종이의 빗변이에요.",
        },
        {
          type: "text",
          md: "원뿔의 꼭짓점에서 밑면에 **수직인** 선분의 길이(**빨간 점선**)가 **높이**예요. 높이는 원뿔의 안쪽, 돌리는 축 위에 있어요. 종이에서 축에 붙인 변이 높이가 되고, 바닥 변(파란 선)이 밑면의 반지름이 돼요.",
        },
        {
          type: "check",
          key: "cone-parts.3",
          question: {
            kind: "choice",
            prompt: "원뿔의 모선과 높이를 비교하면 어느 쪽이 더 길까요?",
            choices: ["모선이 더 길어요", "높이가 더 길어요", "늘 같아요", "원뿔마다 달라요"],
            answer: 0,
            hints: ["위젯에서 반지름과 높이를 여러 가지로 바꿔 모선의 길이를 보세요."],
            explain: "높이는 꼭짓점에서 밑면으로 **곧장 수직으로** 내려간 길이라서 가장 짧아요. 모선은 비스듬히 내려가니 늘 높이보다 길어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "원뿔: 밑면 1개(원), 굽은 옆면, 원뿔의 꼭짓점 1개.\n모선 = 꼭짓점과 밑면 둘레의 한 점을 이은 선분, 높이 = 꼭짓점에서 밑면에 수직인 선분의 길이.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "모선을 높이로 착각하지 마세요",
          md: "원뿔 모양 고깔의 옆면을 따라 잰 길이는 모선이에요. 높이를 재려면 꼭짓점에서 바닥까지 **수직으로** 재야 해요. 그래서 고깔을 바닥에 세우고 자를 꼿꼿이 세워 재요.",
        },
        {
          type: "check",
          // compare 단계에서 옮겨 왔다(밑면·꼭짓점을 배우는 이 단계의 그림과 맞는 자리). 기록 키는 옛 자리 그대로
          key: "compare.3",
          question: {
            kind: "choice",
            prompt: "원뿔과 각뿔의 같은 점은 무엇일까요?",
            choices: ["밑면이 1개이고, 뾰족한 꼭짓점이 있어요", "밑면이 다각형이에요", "옆면이 모두 삼각형이에요", "모서리가 있어요"],
            answer: 0,
            hints: ["각뿔의 밑면은 다각형, 원뿔의 밑면은 원이에요. 개수는 어떤가요?"],
            explain: "원뿔과 각뿔은 둘 다 밑면이 1개이고 뾰족한 꼭짓점이 있어요. 각뿔은 밑면이 다각형이고 옆면이 삼각형이지만, 원뿔은 밑면이 원이고 옆면이 굽은 면이에요.",
          },
        },
      ],
    },
    {
      id: "many-generators",
      title: "모선은 몇 개일까",
      blocks: [
        {
          type: "widget",
          widget: "ConeSphereSpinner",
          params: { mode: "cone", radius: 3, height: 4, names: false, generators: true },
          caption: "돌리기 슬라이더를 조금씩 움직여 보세요. 주황 종이의 빗변이 머문 자리마다 모선이 생겨요. 빗변의 길이가 바뀌나요?",
        },
        {
          type: "text",
          md: "주황 직각삼각형 종이의 빗변이 바로 모선이에요. 종이가 머무는 자리마다 모선이 하나씩 생겨요. 같은 빗변이 돌아간 자리니까 어느 자리에서나 길이가 같아요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "한 원뿔에서 그을 수 있는 모선의 개수와 길이에 대해 옳은 것은?",
            choices: ["1개뿐이에요", "4개이고 길이가 모두 달라요", "셀 수 없이 많고 길이가 모두 같아요", "셀 수 없이 많고 길이가 모두 달라요"],
            answer: 2,
            hints: ["밑면의 둘레 위에 점을 몇 개나 찍을 수 있을까요?", "모선은 모두 같은 종이의 빗변이 돌아간 자리예요."],
            explain: "밑면의 둘레 위에는 점을 셀 수 없이 많이 찍을 수 있으니 모선도 셀 수 없이 많아요. 모두 같은 빗변이 돌아간 자리라서 길이가 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "한 원뿔의 모선은 **셀 수 없이 많고**, 길이가 **모두 같아요**.",
        },
      ],
    },
    {
      id: "sphere",
      title: "구의 중심과 반지름",
      blocks: [
        {
          type: "widget",
          widget: "ConeSphereSpinner",
          params: { mode: "sphere", radius: 3, angle: 360 },
          caption: "검은 점(구의 중심)과 파란 선(구의 반지름)을 보세요. 반원의 중심은 구의 어디가 되었나요? 반지름을 바꿔 보세요.",
        },
        {
          type: "text",
          md: "반원을 돌려 만든 구에서, 가장 안쪽의 검은 점을 **구의 중심**이라고 해요. 구의 중심에서 구의 겉면의 한 점을 이은 선분(**파란 선**)을 **구의 반지름**이라고 해요.",
        },
        {
          type: "text",
          md: "반원을 돌려 만들었으니 반원의 중심이 구의 중심이 되고, 반원의 반지름이 구의 반지름이 돼요. 구의 반지름도 셀 수 없이 많고 길이가 모두 같아요. 지름은 반지름의 2배예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "반지름이 6 cm인 반원을 지름을 축으로 한 바퀴 돌려 구를 만들었어요. 이 구의 지름은 몇 cm일까요?",
            figure: {
              anim: "E6FigSpinPaper",
              params: { paper: "semicircle", radius: 6 },
              alt: "왼쪽에 반지름이 6 cm인 반원 종이가 지름을 축으로 막대에 붙어 있고, 막대가 돌아가는 방향이 화살표로 그려져 있어요. 오른쪽에는 돌려서 만든 구가 있고, 구의 지름에 물음표가 있어요.",
            },
            answer: 12,
            unit: "cm",
            hints: ["구의 반지름은 반원의 반지름과 같아요."],
            explain: "구의 반지름은 6 cm이고, 지름은 그 2배인 12 cm예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "구는 어느 방향에서 봐도 **원** 모양이에요. 구에는 밑면도, 꼭짓점도, 모서리도 없어요.",
        },
      ],
    },
    {
      id: "compare",
      title: "원기둥, 원뿔, 구 비교하기",
      blocks: [
        {
          type: "widget",
          widget: "E6RoundViews",
          params: { solid: "cylinder", elev: 30 },
          caption: "[앞에서 보기]와 [위에서 보기]를 눌러 보세요. 입체를 원기둥, 원뿔, 구로 바꿔 가며 주황 테두리 모양을 견줘 보세요.",
        },
        {
          type: "text",
          md: "**주황 테두리**가 그 방향에서 본 모양이에요. 앞에서 보면 원기둥은 직사각형, 원뿔은 삼각형, 구는 원이에요. 위에서 보면 셋 다 원이 돼요. 구만은 보는 방향을 어떻게 바꿔도 늘 원이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "앞에서 본 모양과 위에서 본 모양이 **모두 원**인 입체는 무엇일까요?",
            choices: ["원기둥", "원뿔", "구", "그런 입체는 없어요"],
            answer: 2,
            hints: ["위젯에서 입체를 하나씩 골라 [앞에서 보기]와 [위에서 보기]를 눌러 보세요.", "위에서 보면 셋 다 원이에요. 앞에서 본 모양이 다른 것을 빼 보세요."],
            explain: "위에서 보면 셋 다 원이지만, 앞에서 보면 원기둥은 직사각형, 원뿔은 삼각형이에요. 구만 앞에서 봐도 원이에요.",
          },
        },
        {
          type: "text",
          md: "- 원기둥: 밑면 2개, 꼭짓점 없음, 앞에서 보면 직사각형\n- 원뿔: 밑면 1개, 꼭짓점 1개, 앞에서 보면 삼각형\n- 구: 밑면 없음, 꼭짓점 없음, 어디서 보든 원",
        },
        {
          type: "callout",
          tone: "idea",
          md: "원기둥·원뿔·구는 모두 **굽은 면**이 있어서 굴릴 수 있어요. 원기둥과 원뿔은 위에서 보면 원이고, 구는 어느 쪽에서 보든 원이에요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-slant-longer",
      question: "모선은 왜 늘 높이보다 길어요?",
      answer: [
        {
          type: "text",
          md: "원뿔의 꼭짓점에서 밑면까지 가는 길 가운데 **가장 짧은 길**은 곧장 수직으로 내려가는 길, 곧 높이예요. 모선은 비스듬히 돌아가는 길이라 그보다 길어요. 미끄럼틀의 비스듬한 판이 꼭대기 높이보다 긴 것과 같아요.",
        },
      ],
      children: [
        {
          id: "why-slant-change",
          question: "밑면의 반지름을 키우면 모선은 어떻게 돼요?",
          answer: [
            {
              type: "text",
              md: "높이가 그대로일 때 반지름을 키우면 원뿔이 납작해지면서 모선이 길어져요. 높이 4 cm인 원뿔에서 반지름이 3 cm면 모선은 5 cm, 반지름이 4 cm면 모선은 약 5.7 cm예요. 위젯에서 확인해 보세요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-cone-not-pyramid",
      question: "원뿔은 각뿔이라고 할 수 있어요?",
      answer: [
        {
          type: "text",
          md: "아니에요. 각뿔은 밑면이 다각형이고 옆면이 모두 삼각형이에요. 원뿔은 밑면이 원이고 옆면이 굽은 면 하나라서 각뿔이 아니에요. 뾰족한 꼭짓점이 하나 있고 밑면이 하나라는 점은 같아요.",
        },
      ],
      children: [
        {
          id: "why-many-sided-pyramid",
          question: "각뿔 밑면의 변을 아주 많이 늘리면요?",
          answer: [
            {
              type: "text",
              md: "밑면이 정십각형, 정백각형…으로 변이 많아질수록 원에 가까워지고 옆면의 삼각형들도 아주 가늘어져서 원뿔처럼 보여요. 그래도 변이 몇 개든 각뿔은 각뿔이에요.",
            },
          ],
          leadsTo: "e6-pyramid",
        },
      ],
    },
    {
      id: "why-sphere-no-base",
      question: "구에는 왜 밑면도 꼭짓점도 없어요?",
      answer: [
        {
          type: "text",
          md: "밑면은 평평한 면인데, 구의 겉면은 어디나 똑같이 굽어 있어서 평평한 곳이 없어요. 뾰족한 곳도 없어서 꼭짓점도 없어요. 그래서 구는 어느 방향으로든 굴러가요.",
        },
      ],
      children: [
        {
          id: "why-sphere-cut",
          question: "구를 자르면 어떤 모양이 나와요?",
          answer: [
            {
              type: "text",
              md: "어느 방향으로 자르든 자른 면은 **원**이에요. 구의 중심을 지나게 자르면 가장 큰 원이 나오고, 그 원의 반지름은 구의 반지름과 같아요. 수박을 반으로 가르면 단면이 원인 것처럼요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-use",
      question: "원뿔과 구는 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "주변에서 가장 많이 보는 둥근 모양이라서예요. 공과 구슬은 구라서 어느 쪽으로든 잘 굴러가고, 깔때기와 고깔은 원뿔이라서 아래로 갈수록 좁아져 물이나 모래를 한 곳으로 모아요. 도자기를 물레에 돌려 빚듯이, 실제로 많은 물건이 **돌려서** 만들어져요.",
        },
      ],
      children: [
        {
          id: "why-use-lathe",
          question: "돌려서 만든다는 게 무슨 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "물레나 선반(나무·쇠를 돌리며 깎는 기계)은 재료를 축에 끼워 빙글빙글 돌리면서 깎거나 빚어요. 그래서 축에서 같은 거리에 있는 곳은 모두 똑같이 깎여, 위에서 보면 원인 모양이 나와요. 이 레슨에서 종이를 축에 붙여 돌린 것과 같은 생각이에요.",
            },
          ],
          leadsTo: "e6-cylinder",
        },
      ],
    },
    {
      id: "why-semicircle-sphere",
      question: "왜 반원을 돌리면 구가 돼요?",
      answer: [
        {
          type: "text",
          md: "반원의 둥근 테두리 위 점들은 모두 반원의 중심에서 같은 거리(반지름)에 있어요. 지름을 축으로 돌려도 중심은 축 위에 있어서 움직이지 않으니, 돌아간 점들도 모두 중심에서 같은 거리에 있어요. 한 점에서 같은 거리에 있는 점들이 모인 겉면이 바로 구예요.",
        },
      ],
      children: [
        {
          id: "why-rect-cylinder",
          question: "직사각형을 돌리면 왜 원기둥이 돼요?",
          answer: [
            {
              type: "text",
              md: "축에 붙지 않은 맞은편 변은 축에서 늘 같은 거리에 있어서, 돌리면 둥근 옆면을 만들어요. 위아래 변은 돌면서 원 모양의 두 밑면을 만들고요. 축에 붙인 변의 길이가 원기둥의 높이가 돼요.",
            },
          ],
          leadsTo: "e6-cylinder",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "cone-bases",
      title: "원뿔의 밑면",
      level: 1,
      question: {
        kind: "choice",
        prompt: "원뿔의 밑면은 몇 개일까요?",
        choices: ["0개", "1개", "2개", "셀 수 없이 많아요"],
        answer: 1,
        hints: ["원기둥은 2개였어요. 원뿔은 위가 뾰족해요."],
        explain: "원뿔의 밑면은 원 모양 1개예요. 위쪽은 뾰족한 꼭짓점이에요.",
      },
    },
    {
      id: "sphere-diameter",
      title: "구의 지름",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "반지름이 7 cm인 구의 지름은 몇 cm일까요?",
        answer: 14,
        unit: "cm",
        hints: ["지름은 반지름의 2배예요."],
        explain: "$7 \\times 2 = 14$ cm예요.",
      },
    },
    {
      id: "make-cone-5",
      title: "모선 5 cm 원뿔 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "높이는 4 cm로 정해져 있어요. 밑면의 반지름을 맞춰 **모선의 길이가 5 cm**인 원뿔을 만들고, 한 바퀴를 다 돌려 완성해 보세요.",
        widget: "ConeSphereSpinner",
        params: { mode: "cone", radius: 1, height: 4, lock: ["height"] },
        goal: (s) => {
          const c = spin(s);
          return !!c && c.mode === "cone" && c.height === 4 && c.radius === 3 && c.complete;
        },
        hints: ["반지름을 하나씩 바꾸며 모선의 길이를 읽어 보세요.", "모선은 높이 4 cm보다 길고, 반지름이 커질수록 길어져요."],
        explain: "반지름이 3 cm일 때 모선이 꼭 5 cm예요. 높이 4 cm, 반지름 3 cm, 모선 5 cm인 직각삼각형을 돌린 원뿔이에요.",
      },
    },
    {
      id: "spin-triangle",
      title: "삼각형을 돌리면",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "직각을 낀 두 변이 8 cm와 6 cm인 직각삼각형을 8 cm인 변을 축으로 한 바퀴 돌렸어요. 생긴 원뿔의 밑면의 지름은 몇 cm일까요?",
        figure: {
          anim: "E6FigSpinPaper",
          params: { paper: "triangle", height: 8, radius: 6 },
          alt: "직각삼각형 종이가 막대에 붙어 있어요. 직각을 낀 두 변 가운데 막대에 붙은 세로 변이 8 cm, 바닥 쪽 가로 변이 6 cm이고, 막대가 돌아가는 방향이 화살표로 그려져 있어요.",
        },
        answer: 12,
        unit: "cm",
        hints: ["축이 된 변은 원뿔의 높이가 돼요. 다른 변은?", "6 cm인 변은 밑면의 반지름이 돼요."],
        explain: "축이 된 8 cm는 높이, 6 cm인 변은 밑면의 반지름이 돼요. 지름은 $6 \\times 2 = 12$ cm예요.",
      },
    },
    {
      id: "same-view",
      title: "어디서 봐도 같은 모양",
      level: 3,
      question: {
        kind: "choice",
        prompt: "앞, 옆, 위 어느 쪽에서 보아도 모양이 똑같은 입체는 무엇일까요?",
        choices: ["원기둥", "원뿔", "구", "정사각뿔"],
        answer: 2,
        hints: ["원기둥을 앞에서 보면 직사각형, 위에서 보면 원이에요."],
        explain: "구는 어느 쪽에서 보아도 원이에요. 원기둥은 앞·옆에서 보면 직사각형, 원뿔은 삼각형이라서 위에서 본 원과 달라요.",
      },
    },
    {
      id: "sphere-in-cylinder",
      title: "꼭 맞는 통",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "반지름이 5 cm인 공을 원기둥 모양 통에 넣었더니 옆면과 위아래 밑면에 꼭 맞았어요. 통의 높이는 몇 cm일까요?",
        figure: {
          anim: "E6FigCylinder",
          params: { view: "ball", r: 5, h: 10, lineLabel: "5 cm" },
          alt: "원기둥 모양 통 안에 공이 옆면과 위아래 밑면에 꼭 닿게 들어 있어요. 공의 반지름에 5 cm라고 적혀 있고, 통의 높이에 물음표가 있어요.",
        },
        answer: 10,
        unit: "cm",
        hints: ["공이 위아래 밑면에 꼭 닿으니 통의 높이는 공의 무엇과 같을까요?"],
        explain: "공이 위아래에 꼭 닿으니 통의 높이는 공의 지름과 같아요. $5 \\times 2 = 10$ cm예요. 통 밑면의 지름도 10 cm예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "surprised" }],
      lines: [
        { who: "doyun", text: "봐, 바닥 변의 끝이 빙\u00a0돌면서 원을 그렸어." },
        { who: "harin", text: "바닥이 세모가 아니라 원이네! 삼각뿔이 아니라 **원뿔**이구나." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "junho", mood: "happy", pose: "point" }, { who: "minseo", mood: "happy", pose: "think" }],
      lines: [
        { who: "junho", text: "내 반원은 공처럼 둥근 구가 됐어!" },
        { who: "minseo", text: "빗변은 원뿔의 모선이 됐네. 재 보니까 높이보다 길어." },
      ],
    },
  ],

  summary: {
    picture: { anim: "E6ConeSpinSlant" },
    line: "직각삼각형을 돌리면 원뿔, 반원을 돌리면 구예요. 원뿔의 모선은 늘 높이보다 길어요.",
  },
};

export default lesson;
