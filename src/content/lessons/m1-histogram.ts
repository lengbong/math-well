/**
 * 히스토그램과 도수분포다각형 — 중1 자료의 정리와 해석.
 * 그림 하나로 끝까지: 친구 한 명 = 가로축 아래 점 하나. 점들을 계급 상자에 모아 쌓은 것이 분홍 막대(히스토그램),
 * 막대 윗변 가운데를 이은 것이 파란 꺾은선(도수분포다각형). 앞 개념의 '카드를 칸에 넣기'를 막대로 세운 그림이다.
 * 위젯: HistogramBinWidth(계급의 크기를 바꾸며 모양 비교 / 막대 높이를 끌어 직접 그리기),
 *       RelativeFrequencyCompare(두 반의 도수분포다각형 겹쳐 보기, 도수 보기로 고정).
 */
import type { Lesson } from "@/content/types";
import type { HistogramState } from "@/widgets/HistogramBinWidth";

const st = (s: unknown): HistogramState | null =>
  s && typeof s === "object" && "classes" in s && "width" in s && "emptyInside" in s ? (s as HistogramState) : null;
const freqsOf = (s: unknown) => st(s)?.classes.map((c) => c.freq) ?? null;
const eqArr = (a: number[] | null, b: number[]) => !!a && a.length === b.length && a.every((v, i) => v === b[i]);

const lesson: Lesson = {
  conceptId: "m1-histogram",

  hook: {
    title: "줄넘기 대회, 어떤 모양일까?",
    comic: [
      {
        scene: "sports",
        narration: "줄넘기 대회 예선, 30명",
        actors: [{ who: "doyun", mood: "happy" }, { who: "minseo", mood: "neutral" }],
        lines: [
          { who: "doyun", text: "처음 해 보는 친구도, 몇\u00a0년째 하는 친구도 나왔대!" },
          { who: "minseo", text: "1분 기록을 20회씩 묶어서 막대로 그려 봤어." },
        ],
      },
      {
        scene: "sports",
        actors: [{ who: "minseo", mood: "thinking", pose: "point" }, { who: "harin", mood: "surprised" }],
        lines: [
          { who: "minseo", text: "60~80회 막대에 6명이니까, 한가운데 70회쯤이 많겠지." },
          { who: "harin", text: "막대만 보고 그걸 어떻게 알아?" },
        ],
      },
      {
        scene: "sports",
        actors: [{ who: "minseo", mood: "thinking", pose: "think" }, { who: "pago", mood: "thinking", pose: "peek" }],
        lines: [{ who: "pago", text: "같은 30명을 10회씩 다시 묶으면 어떤 모양이 될까요?" }],
      },
    ],
    md: "막대 밑의 점 하나가 친구 한 명이에요. **계급의 크기**를 바꿔 보며 70회대 막대를 살펴보세요.",
    widget: { widget: "HistogramBinWidth", params: { width: 20, layerToggles: false } },
  },

  steps: [
    {
      id: "draw-histogram",
      title: "도수분포표를 막대로: 히스토그램",
      blocks: [
        {
          type: "check",
          key: "draw-histogram.1",
          question: {
            kind: "puzzle",
            prompt: "앞에서 카드를 상자에 넣어 만든 줄넘기 도수분포표는 50 이상 60 미만부터 차례로 **2, 6, 7, 4, 1**명이었어요. 막대 꼭대기의 손잡이를 위아래로 끌어 상자마다 들어간 사람 수만큼 막대를 세워 히스토그램을 그려 보세요.",
            widget: "HistogramBinWidth",
            params: { mode: "build", start: 50, width: 10, count: 5, freqs: [0, 0, 0, 0, 0], yMax: 8, layerToggles: false },
            goal: (s) => eqArr(freqsOf(s), [2, 6, 7, 4, 1]),
            hints: ["가로축에서 50과 60 사이 막대가 '50 이상 60 미만' 계급이에요.", "손잡이를 누른 채 위로 끌면 도수가 늘어요. Tab으로 골라 화살표 키를 써도 돼요."],
            explain: "50~60에 2, 60~70에 6, 70~80에 7, 80~90에 4, 90~100에 1이에요. 직사각형들이 틈 없이 붙어 있는 건 계급이 빈틈없이 이어져 있기 때문이에요.",
          },
        },
        {
          type: "text",
          md: "상자에 들어간 사람 수가 그대로 막대의 높이가 됐어요. 상자(계급)가 가로축에 빈틈없이 이어져 있어서 막대 사이에도 틈이 없어요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "이렇게 가로축에 **계급의 양 끝 값**, 세로축에 **도수**를 적고 계급마다 직사각형을 세운 그래프를 **히스토그램**이라고 해요. 직사각형의 **가로는 계급의 크기**로 모두 같고, **세로는 도수**예요. 그래서 직사각형의 넓이는 도수에 정비례하고, 가장 높은 막대가 도수가 가장 큰 계급이에요.",
        },
      ],
    },
    {
      id: "bin-width",
      title: "계급의 크기를 바꾸면 인상이 달라져요",
      blocks: [
        {
          type: "widget",
          widget: "HistogramBinWidth",
          params: { width: 20, layerToggles: false },
          caption: "도입의 줄넘기 대회 30명이에요. 가로축 아래 점 하나가 한 명이에요. 계급의 크기를 2로 하면 어떤가요? 10으로 하면 70회대에 무슨 일이 보이나요? 20으로 하면 그 모습이 남아 있나요?",
        },
        {
          type: "text",
          md: "점(사람)은 하나도 바뀌지 않았어요. 바뀐 건 **상자의 너비**, 곧 계급의 크기뿐이에요. 그런데도 분홍 막대의 모양은 크게 달라져요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "계급의 크기가 **10**일 때는 잘 보이는데, **20**일 때는 잘 보이지 않는 특징은 무엇일까요?",
            choices: [
              "전체 인원이 30명이에요",
              "70회 이상 80회 미만인 친구가 한 명도 없어요",
              "가장 적은 기록이 44회예요",
              "계급의 개수가 4개예요",
            ],
            answer: 1,
            hints: ["크기 10일 때 막대가 없는 계급을 찾아보세요.", "크기 20이면 그 빈 계급이 이웃 계급과 한 막대로 합쳐져요."],
            explain:
              "크기 10이면 70~80 계급이 텅 비어 있어서 기록이 두 무리(70회 미만, 80회 이상)로 나뉜 게 보여요. 크기 20이면 60~80 계급 하나로 합쳐져 6명이 되면서 그 '골짜기'가 사라져요.",
          },
        },
        { type: "anim", anim: "M1HistogramRebin" },
        {
          type: "check",
          key: "bin-width.see",
          question: {
            kind: "choice",
            prompt: "다른 기록을 10회씩 담았더니 40 이상 50 미만부터 차례로 **3, 0, 4, 2명**이었어요. 40 이상부터 20회씩 다시 담으면 어떻게 될까요?",
            choices: [
              "3명, 6명 막대 두 개가 되고 빈자리는 보이지 않아요",
              "3명, 0명, 6명으로 빈자리가 그대로 보여요",
              "9명 막대 하나만 남아요",
              "2명, 0명, 2명, 1명으로 높이가 절반이 돼요",
            ],
            answer: 0,
            hints: ["이웃한 두 상자의 사람들이 한 상자에 모여요.", "40 이상 60 미만에는 3명과 0명이 함께 들어가요."],
            explain: "40 이상 60 미만은 $3 + 0 = 3$(명), 60 이상 80 미만은 $4 + 2 = 6$(명)이에요. 0명이던 자리는 3명 막대 속에 가려져요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "계급의 크기가 **너무 작으면** 막대가 들쭉날쭉해 전체 모양이 안 보이고, **너무 크면** 막대 몇 개로 뭉뚱그려져 특징이 묻혀요. 보통 계급의 개수가 **5~15개** 정도가 되게 정해요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "같은 자료라도 계급의 크기에 따라 전혀 다른 그림이 나올 수 있어요. 히스토그램을 볼 때는 **계급의 크기부터** 확인하세요.",
        },
      ],
    },
    {
      id: "polygon",
      title: "도수분포다각형",
      blocks: [
        {
          type: "widget",
          widget: "HistogramBinWidth",
          params: { width: 10, polygon: true },
          caption: "파란 꺾은선의 점은 분홍 막대의 어디에 찍혀 있나요? '히스토그램' 스위치를 꺼 보세요. 꺾은선만으로도 모양이 보이나요? 양 끝의 점은 어디에 있나요?",
        },
        {
          type: "text",
          md: `파란 점은 각 막대 **윗변의 가운데**에 찍혀 있고, 차례로 선분으로 이어져 있어요. 양 끝에서는 **도수가 0인 계급이 하나씩 더 있다고 생각**해 가로축 위의 점까지 내려와요. 이렇게 그린 꺾은선 그래프를 **도수분포다각형**이라고 해요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "계급의 크기가 10일 때, 도수분포다각형의 **점은 모두 몇 개**일까요? 위젯에서 세어 봐도 좋아요.",
            answer: 10,
            unit: "개",
            hints: ["계급마다 점이 하나씩, 그리고 양 끝에 하나씩 더 있어요.", "크기 10일 때 계급의 개수는 읽기 값에 보여요."],
            explain: "계급이 8개(40~50부터 110~120까지)라서 점이 8개, 양 끝에 도수 0인 계급의 점이 2개 더 있어 모두 10개예요. 도수가 0인 70~80 계급에도 점이 가로축 위에 찍혀요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "도수분포다각형은 막대 대신 **점과 선**으로 분포를 보여 줘요. 막대가 없으니 그래프 두 개를 **한 그림에 겹쳐** 그리기 좋아요.",
        },
      ],
    },
    {
      id: "same-area",
      title: "넓이가 같아요",
      blocks: [
        {
          type: "widget",
          widget: "HistogramBinWidth",
          params: { width: 10, polygon: true, showArea: true },
          caption: "파란 꺾은선이 분홍 막대의 위쪽 모서리를 비스듬히 잘라 내는 곳과, 막대 밖으로 나가 빈 곳을 덮는 곳을 찾아보세요. 이웃한 두 곳은 크기가 같은 삼각형 모양이에요. 계급의 크기를 바꾸면 '막대 넓이의 합'은 어떻게 되나요?",
        },
        {
          type: "text",
          md: "막대 하나의 넓이는 (계급의 크기) × (도수)예요. 그래서 막대 넓이를 모두 더하면 $(\\text{계급의 크기}) \\times (\\text{도수의 총합})$이에요. 꺾은선은 잘라 낸 만큼 다시 덮으니, 도수분포다각형과 가로축으로 둘러싸인 넓이도 **이것과 똑같아요.**",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "계급의 크기를 **5**로 바꾸면, 줄넘기 대회 30명의 히스토그램에서 직사각형 넓이의 합은 얼마일까요?",
            answer: 150,
            hints: ["넓이의 합 = 계급의 크기 × 도수의 총합", "도수의 총합은 계급의 크기를 바꿔도 30명 그대로예요."],
            explain: "$5 \\times 30 = 150$이에요. 직사각형 하나의 넓이는 $5 \\times (\\text{도수})$이니, 모두 더하면 $5 \\times (\\text{도수의 총합})$이 돼요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**(도수분포다각형과 가로축으로 둘러싸인 넓이) = (히스토그램의 넓이) = (계급의 크기) × (도수의 총합)**. 꺾은선이 잘라 낸 삼각형과 새로 덮은 삼각형이 짝마다 합동이라서 넓이가 그대로예요.",
        },
      ],
    },
    {
      id: "compare-two",
      title: "두 반을 겹쳐 보기",
      blocks: [
        {
          type: "widget",
          widget: "RelativeFrequencyCompare",
          params: {
            a: { name: "1반", freqs: [2, 5, 9, 6, 3] },
            b: { name: "2반", freqs: [6, 9, 5, 3, 2] },
            lockView: true,
            table: false,
          },
          caption: "가상의 1반과 2반, 25명씩의 하루 독서 시간이에요. 두 꺾은선의 봉우리는 각각 어디에 있나요? 어느 반 그래프가 더 오른쪽으로 치우쳐 있나요?",
        },
        {
          type: "text",
          md: "도수분포다각형은 선이라서 두 반을 **한 그림에 겹쳐** 그려도 서로 가리지 않아요. 막대 그래프 두 개였다면 막대가 겹쳐 보기 어려웠을 거예요. 오른쪽일수록 독서 시간이 길어요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "두 그래프를 보면, 하루 독서 시간이 **더 긴 편**인 반은 어디일까요?",
            choices: ["1반", "2반", "똑같아요", "알 수 없어요"],
            answer: 0,
            hints: ["가로축의 오른쪽일수록 독서 시간이 길어요. 봉우리가 더 오른쪽인 반은?"],
            explain:
              "1반의 봉우리는 30~40분, 2반의 봉우리는 20~30분이에요. 1반 그래프가 전체적으로 오른쪽에 있으니 1반이 독서 시간이 더 긴 편이에요. 두 반의 인원이 25명으로 같아서 이렇게 바로 견줄 수 있었어요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "두 반의 인원이 **다르면** 도수로 그린 그래프를 그대로 겹쳐 비교하면 안 돼요. 인원이 많은 쪽이 늘 높아 보이거든요. 이때 쓰는 방법이 다음 개념인 **상대도수**예요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-where-use",
      question: "히스토그램은 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "자료가 '어디에 몰려 있고 얼마나 퍼져 있는지'를 한눈에 보고 싶을 때 써요. 학생들의 키나 몸무게, 시험 점수, 버스를 기다린 시간처럼 수가 많은 자료에서 봉우리가 어디인지, 봉우리가 하나인지 둘인지, 한쪽으로 길게 늘어졌는지가 막대 모양으로 바로 보여요.",
        },
      ],
    },
    {
      id: "why-not-bar",
      question: "히스토그램이랑 막대그래프는 뭐가 달라요?",
      answer: [
        {
          type: "text",
          md: "막대그래프의 가로축은 '좋아하는 과일'처럼 **따로따로인 항목**이라 막대 사이를 띄워요. 히스토그램의 가로축은 **이어진 수의 구간**(계급)이라서 막대가 틈 없이 붙어 있어요. 또 히스토그램은 막대의 **넓이**가 도수에 정비례한다는 것도 중요해요.",
        },
      ],
      children: [
        {
          id: "why-no-gap",
          question: "왜 막대 사이에 틈이 없어요?",
          answer: [
            {
              type: "text",
              md: "'60 이상 70 미만'이 끝나는 70에서 곧바로 '70 이상 80 미만'이 시작해요. 계급 사이에 빈 수가 없으니 막대도 빈틈없이 이어져요. 막대 사이를 띄우면 그 사이 값을 가진 자료가 없는 것처럼 보이게 돼요.",
            },
          ],
          leadsTo: "m1-stem-leaf-frequency",
        },
      ],
    },
    {
      id: "why-zero-ends",
      question: "도수분포다각형은 왜 양 끝에 도수 0인 계급을 붙여요?",
      answer: [
        {
          type: "text",
          md: "꺾은선을 가로축까지 내려 **닫힌 도형**으로 만들기 위해서예요. 그래야 꺾은선과 가로축으로 둘러싸인 넓이가 히스토그램의 넓이와 같아져요. 양 끝에서 내려오지 않으면 넓이가 모자라요.",
        },
      ],
      children: [
        {
          id: "why-area-equal",
          question: "넓이가 왜 정확히 같아요?",
          answer: [
            {
              type: "text",
              md: "이웃한 두 막대를 보세요. 두 윗변의 가운데를 잇는 선분은 높은 막대의 모서리에서 직각삼각형 하나를 **잘라 내고**, 낮은 막대 위에 직각삼각형 하나를 **덧붙여요**. 두 삼각형은 밑변이 둘 다 계급의 크기의 절반이고, 높이도 둘 다 두 막대 높이 차의 절반이라 **합동**이에요. 양 끝에서도 똑같은 일이 일어나요.",
            },
            {
              type: "text",
              md: "잘라 낸 만큼 덧붙이니 전체 넓이는 그대로예요. 삼각형과 직사각형의 넓이 구하는 법을 떠올리면 더 분명해져요.",
            },
          ],
          leadsTo: "e6-polygon-area",
        },
      ],
    },
    {
      id: "why-width-choice",
      question: "계급의 크기는 어떻게 정해요? 정답이 있어요?",
      answer: [
        {
          type: "text",
          md: "딱 하나의 정답은 없어요. 보통 계급의 개수가 5~15개가 되도록, 그리고 5나 10처럼 읽기 쉬운 수로 정해요. 중요한 건 위젯에서 본 것처럼 **크기에 따라 보이는 특징이 달라진다**는 걸 아는 거예요.",
        },
      ],
      children: [
        {
          id: "why-trick",
          question: "그럼 계급의 크기를 일부러 골라서 속일 수도 있어요?",
          answer: [
            {
              type: "text",
              md: "네, 그럴 수 있어요. 골짜기를 감추고 싶으면 계급을 크게, 들쭉날쭉해 보이게 하고 싶으면 아주 작게 잡으면 돼요. 그래서 히스토그램을 볼 때는 '계급의 크기가 얼마지?', '다르게 나누면 어떻게 보일까?' 하고 스스로 물어보는 습관이 좋아요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-polygon-use",
      question: "히스토그램이 있는데 도수분포다각형은 왜 또 그려요?",
      answer: [
        {
          type: "text",
          md: "두 자료를 **한 그림에서 비교**하기 좋아서예요. 히스토그램 두 개를 겹치면 막대가 서로 가리지만, 꺾은선 두 개는 겹쳐도 잘 보여요. 1반과 2반을 겹쳐 본 것처럼 봉우리의 위치나 퍼진 정도를 바로 견줄 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-different-size",
          question: "인원이 다른 두 집단도 겹쳐서 비교해도 돼요?",
          answer: [
            {
              type: "text",
              md: "도수 그대로는 곤란해요. 25명인 반과 200명인 학년을 겹치면 200명 쪽 꺾은선이 늘 훨씬 위에 있어서 모양을 견줄 수가 없어요. 각 도수를 전체 인원으로 나눈 **비율**로 바꿔야 공평해져요. 이 생각이 다음 개념인 상대도수예요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "what-height",
      title: "막대의 높이",
      level: 1,
      question: {
        kind: "choice",
        prompt: "히스토그램에서 각 직사각형의 **세로의 길이**가 나타내는 것은 무엇일까요?",
        choices: ["계급의 크기", "도수", "계급의 개수", "도수의 총합"],
        answer: 1,
        hints: ["가로는 계급의 크기예요. 그럼 세로는?"],
        explain: "직사각형의 가로는 계급의 크기, 세로는 그 계급의 **도수**예요.",
      },
    },
    {
      id: "count-points",
      title: "다각형의 점",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "계급이 5개인 도수분포표로 도수분포다각형을 그렸어요. 꺾은선의 점은 모두 몇 개일까요?",
        answer: 7,
        unit: "개",
        hints: ["양 끝에 도수가 0인 계급을 하나씩 더 생각해요."],
        explain: "계급마다 점이 하나씩 5개, 양 끝에 도수 0인 계급의 점이 2개 더 있어 $5 + 2 = 7$(개)예요.",
      },
    },
    {
      id: "find-valley",
      title: "골짜기를 찾아라",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "계급의 개수가 **5개 이상 15개 이하**이면서, 기록이 있는 계급들 **사이에 도수가 0인 계급**이 보이도록 계급의 크기를 골라 보세요.",
        widget: "HistogramBinWidth",
        params: { width: 20, polygon: true },
        goal: (s) => {
          const m = st(s);
          return !!m && m.mode === "data" && m.classCount >= 5 && m.classCount <= 15 && m.emptyInside > 0;
        },
        hints: ["크기마다 '계급의 개수'를 읽어 보세요.", "계급이 너무 잘게 나뉘면 15개를 넘어요. 너무 크면 빈 계급이 이웃과 합쳐져요."],
        explain: "크기 10이면 계급이 8개이고 70~80 계급이 비어요. 크기 2(37개)와 5(16개)는 계급이 15개를 넘고, 크기 20(4개)은 빈 계급이 이웃 계급과 합쳐져 사라져요.",
      },
    },
    {
      id: "polygon-area",
      title: "다각형의 넓이",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "계급의 크기가 10이고 도수의 총합이 25인 도수분포다각형이 있어요. 이 다각형과 가로축으로 둘러싸인 부분의 넓이는 얼마일까요?",
        answer: 250,
        hints: ["도수분포다각형과 가로축으로 둘러싸인 넓이는 히스토그램의 넓이와 같아요."],
        explain: "히스토그램의 넓이와 같으니 $10 \\times 25 = 250$이에요.",
      },
    },
    {
      id: "area-double",
      title: "계급을 두 배로",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "계급의 크기가 5인 히스토그램의 넓이가 150이에요. 같은 자료를 계급의 크기 **10**으로 다시 정리해 히스토그램을 그리면 넓이는 얼마일까요?",
        answer: 300,
        hints: ["먼저 넓이 150에서 도수의 총합을 구해요.", "도수의 총합은 계급을 바꿔도 그대로예요."],
        explain: "$150 = 5 \\times (\\text{도수의 총합})$이니 도수의 총합은 30이에요. 크기 10으로 그리면 넓이는 $10 \\times 30 = 300$이에요. 막대 높이는 계급마다 달라지지만 넓이의 합은 계급의 크기에 정비례해요.",
      },
    },
    {
      id: "symmetric",
      title: "좌우 대칭 히스토그램",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "도수의 총합이 **20**이고, 도수분포다각형이 가운데 계급을 기준으로 **좌우 대칭**이며, **가운데 계급의 도수가 가장 큰** 히스토그램을 만들어 보세요.",
        widget: "HistogramBinWidth",
        params: { mode: "build", start: 40, width: 10, count: 5, freqs: [1, 1, 1, 1, 1], yMax: 10, polygon: true, layerToggles: false },
        goal: (s) => {
          const f = freqsOf(s);
          if (!f || f.length !== 5) return false;
          const total = f.reduce((a, b) => a + b, 0);
          return total === 20 && f[0] === f[4] && f[1] === f[3] && f[2] > f[1] && f[2] > f[0];
        },
        hints: ["좌우 대칭이면 1번째와 5번째, 2번째와 4번째 도수가 같아요.", "양쪽 짝의 합은 늘 짝수예요. 그럼 가운데 도수는 짝수일까요, 홀수일까요?"],
        explain:
          "예를 들어 2, 4, 8, 4, 2명이면 총합 20, 좌우 대칭, 가운데 8이 가장 커요. 양쪽 짝이 두 번씩 들어가니 가운데 도수는 20에서 짝수를 뺀 **짝수**여야 해요. 0, 5, 10, 5, 0이나 1, 4, 10, 4, 1도 답이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "sports",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "harin", mood: "happy" }],
      lines: [
        { who: "minseo", text: "10회씩 담으니 70회대는 0명이었어! 막대 속은 안 보였던 거구나." },
        { who: "harin", text: "같은 30명인데 상자 너비만 바꿔도 그림이 달라지네." },
      ],
    },
    {
      scene: "sports",
      actors: [{ who: "doyun", mood: "happy" }, { who: "minseo", mood: "happy" }],
      lines: [{ who: "minseo", text: "앞으로 히스토그램은 계급의 크기부터 확인할게." }],
    },
  ],
  summary: {
    picture: { anim: "M1HistogramRebin" },
    line: "막대의 높이는 도수예요. 같은 자료도 계급의 크기에 따라 모양이 달라 보여요.",
  },
};

export default lesson;
