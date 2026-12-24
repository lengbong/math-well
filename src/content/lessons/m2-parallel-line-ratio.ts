/**
 * 평행선과 선분의 길이의 비(중2 도형의 닮음).
 * 위젯: ParallelCutRatio(삼각형의 한 변에 평행한 선 / 따로 움직이는 두 점 / 평행한 세 직선)
 */
import type { Lesson } from "@/content/types";
import type { ParallelCutRatioState } from "@/widgets/ParallelCutRatio";

const cut = (s: unknown): ParallelCutRatioState | null => (s && typeof s === "object" && "nt" in s && "parallel" in s ? (s as ParallelCutRatioState) : null);

const lesson: Lesson = {
  conceptId: "m2-parallel-line-ratio",

  hook: {
    title: "자 없이 종이 띠를 삼등분하는 법",
    comic: [
      {
        scene: "classroom",
        narration: "종이 띠를 삼등분하려고 해요",
        actors: [{ who: "harin", mood: "happy" }, { who: "doyun", mood: "neutral", pose: "point" }],
        prop: { item: "paper", label: "종이 띠" },
        lines: [
          { who: "harin", text: "줄 공책에 띠를 비스듬히 올려서 양\u00a0끝을 줄에 맞추면 똑같이 나뉜대!" },
          { who: "doyun", text: "비스듬히 놓으면 도막이 줄 간격보다 길어지잖아. 똑같이는 안 나뉠걸." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "junho", mood: "happy", pose: "cheer" }],
        lines: [
          { who: "harin", text: "길어지는 건 맞는데, 왜 도막마다 다르게 길어진다는 거지?" },
          { who: "junho", text: "일단 올려 보자! 비스듬히 놓아도 세 도막의 길이가 정말 같을까?" },
        ],
      },
    ],
    md: `공책의 줄처럼 평행한 세 직선 사이에 두 선분이 놓여 있어요. 가운데 직선 m을 움직이고 선분을 기울여도 변하지 않는 것이 있나요?`,
    widget: { widget: "ParallelCutRatio", params: { mode: "lines", t: 1 / 3 } },
  },

  steps: [
    {
      id: "triangle",
      title: "삼각형의 한 변에 평행한 선",
      blocks: [
        {
          type: "text",
          md: "$\\triangle ABC$의 변 $AB$ 위의 점 D를 지나고 변 $BC$에 평행한 직선이 변 $AC$와 만나는 점을 E라고 해요. 점 D를 위아래로 끌어 보세요. 꼭짓점 A를 옮겨 삼각형의 모양도 바꿔 보세요.",
        },
        {
          type: "widget",
          widget: "ParallelCutRatio",
          params: { mode: "parallel", t: 0.5 },
          caption: "AD, DB, AE, EC의 길이는 모두 다른데, AD : DB와 AE : EC는 어떤가요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\overline{BC} \\parallel \\overline{DE}$가 되도록 점 D를 움직일 때, 늘 성립하는 것은 무엇일까요?",
            choices: ["$\\overline{AD} = \\overline{AE}$", "$\\overline{AD} : \\overline{DB} = \\overline{AE} : \\overline{EC}$", "$\\overline{DB} = \\overline{EC}$", "$\\overline{AD} + \\overline{DB} = \\overline{AE} + \\overline{EC}$"],
            answer: 1,
            hints: ["위젯 아래의 두 비를 비교해 보세요. 꼭짓점 A를 옮겨도 그대로인가요?"],
            explain: "변 $AB$와 변 $AC$의 길이가 달라서 나뉜 선분의 길이는 서로 다르지만, 나뉘는 **비**는 늘 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "삼각형에서 평행선과 선분의 길이의 비",
          md: `$\\triangle ABC$에서 변 $AB$, $AC$ 위의 점 D, E에 대하여 $\\overline{BC} \\parallel \\overline{DE}$이면

- $\\overline{AB} : \\overline{AD} = \\overline{AC} : \\overline{AE} = \\overline{BC} : \\overline{DE}$
- $\\overline{AD} : \\overline{DB} = \\overline{AE} : \\overline{EC}$`,
        },
      ],
    },
    {
      id: "why-similar",
      title: "까닭은 닮은 삼각형",
      blocks: [
        {
          type: "text",
          md: `$\\overline{BC} \\parallel \\overline{DE}$이면 동위각의 크기가 같으니 $\\angle ADE = \\angle ABC$예요. $\\angle A$는 두 삼각형이 함께 가진 각이에요. 그래서 $\\triangle ADE \\backsim \\triangle ABC$ (AA 닮음)이고, 대응변의 길이의 비가 모두 같아요.`,
        },
        { type: "math", tex: "\\overline{AD} : \\overline{AB} = \\overline{AE} : \\overline{AC} = \\overline{DE} : \\overline{BC}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\triangle ABC$에서 $\\overline{BC} \\parallel \\overline{DE}$이고 $\\overline{AD} = 4$, $\\overline{DB} = 2$, $\\overline{BC} = 9$예요. $\\overline{DE}$의 길이는 얼마일까요?",
            figure: { anim: "M2FigParallelCut", params: { left: [4, 2], leftLabel: ["4", "2"], baseLabel: "9", cutLabel: "?" }, alt: "삼각형 ABC의 변 AB 위에 점 D, 변 AC 위에 점 E가 있고 선분 DE는 변 BC와 평행해요. 선분 AD에 4, 선분 DB에 2, 변 BC에 9가 적혀 있고, 선분 DE에 물음표가 있어요." },
            answer: 6,
            hints: ["$\\overline{DE}$와 $\\overline{BC}$는 닮은 두 삼각형 $\\triangle ADE$와 $\\triangle ABC$의 대응변이에요.", "닮음비는 $\\overline{AD} : \\overline{AB}$예요. $\\overline{AB}$는 얼마인가요?"],
            explain: "$\\overline{AB} = 4 + 2 = 6$이므로 닮음비는 $\\overline{AD} : \\overline{AB} = 4 : 6 = 2 : 3$이에요. $\\overline{DE} : 9 = 2 : 3$에서 $\\overline{DE} = 6$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "DE : BC는 AD : DB가 아니에요",
          md: "위 문제에서 $\\overline{AD} : \\overline{DB} = 2 : 1$이라고 $\\overline{DE} : \\overline{BC}$도 $2 : 1$로 두면 틀려요. $\\overline{DE}$와 $\\overline{BC}$는 **삼각형의 변**이니, 삼각형의 변끼리인 $\\overline{AD} : \\overline{AB}$와 짝을 지어야 해요. $\\overline{DB}$는 $\\triangle ADE$의 변도, $\\triangle ABC$의 변도 아니에요.",
        },
      ],
    },
    {
      id: "converse",
      title: "거꾸로: 같은 비로 나누면 평행해요",
      blocks: [
        {
          type: "text",
          md: "이번에는 점 D와 E가 따로 움직여요. 점 D는 $\\overline{AD} : \\overline{DB} = 2 : 1$인 자리에 고정되어 있어요. 점 E를 움직여 선분 $DE$를 변 $BC$와 평행하게 만들어 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "점 E를 끌어 $\\overline{DE} \\parallel \\overline{BC}$가 되게 해 보세요.",
            widget: "ParallelCutRatio",
            params: { mode: "free", t: 2 / 3, s: 0.25, lock: ["D"] },
            goal: (s) => {
              const c = cut(s);
              return !!c && c.mode === "free" && c.parallel;
            },
            hints: ["두 비 AD : DB와 AE : EC를 비교하면서 움직여 보세요.", "AE : EC도 2 : 1이 되는 자리를 찾아요."],
            explain: "$\\overline{AE} : \\overline{EC}$가 $\\overline{AD} : \\overline{DB}$와 같은 $2 : 1$이 되는 순간 선분 $DE$가 변 $BC$와 평행해져요. 꼭짓점 A를 옮겨도 마찬가지예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$\\triangle ABC$에서 변 $AB$, $AC$ 위의 점 D, E에 대하여 $\\overline{AD} : \\overline{DB} = \\overline{AE} : \\overline{EC}$이면 $\\overline{BC} \\parallel \\overline{DE}$예요. $\\overline{AB} : \\overline{AD} = \\overline{AC} : \\overline{AE}$일 때도 마찬가지예요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\triangle ABC$의 변 $AB$, $AC$ 위에 점 D, E가 있어요. $\\overline{BC} \\parallel \\overline{DE}$인 것은 무엇일까요?",
            choices: [
              "$\\overline{AD} = 3$, $\\overline{DB} = 2$, $\\overline{AE} = 4$, $\\overline{EC} = 3$",
              "$\\overline{AD} = 6$, $\\overline{DB} = 4$, $\\overline{AE} = 9$, $\\overline{EC} = 6$",
              "$\\overline{AD} = 5$, $\\overline{DB} = 3$, $\\overline{AE} = 6$, $\\overline{EC} = 4$",
              "$\\overline{AD} = 4$, $\\overline{DB} = 4$, $\\overline{AE} = 5$, $\\overline{EC} = 6$",
            ],
            answer: 1,
            hints: ["보기마다 $\\overline{AD} : \\overline{DB}$와 $\\overline{AE} : \\overline{EC}$를 가장 간단한 자연수의 비로 나타내 비교해요."],
            explain: "둘째 보기는 $6 : 4 = 3 : 2$, $9 : 6 = 3 : 2$로 두 비가 같아서 평행해요. 나머지는 $3 : 2$와 $4 : 3$, $5 : 3$과 $3 : 2$, $1 : 1$과 $5 : 6$으로 서로 달라요.",
          },
        },
      ],
    },
    {
      id: "three-lines",
      title: "평행한 세 직선 사이의 선분",
      blocks: [
        {
          type: "text",
          md: "삼각형이 없어도 같은 일이 일어나요. 평행한 세 직선 $l$, $m$, $n$이 다른 두 직선과 만날 때, 평행선 사이에 생기는 선분의 길이를 비교해 보세요. 두 직선의 끝점을 끌어 기울기를 바꿔도 좋아요.",
        },
        {
          type: "widget",
          widget: "ParallelCutRatio",
          params: { mode: "lines", t: 0.5 },
          caption: "두 직선을 서로 엇갈리게 놓아도 a : b와 a′ : b′이 같은가요?",
        },
        {
          type: "anim",
          anim: "M2NotebookStrip",
          caption: "공책 줄에 띠를 비스듬히 놓고 첫 도막을 한 칸씩 밀면 줄이 띠를 어떻게 나누는지 보세요.",
        },
        {
          type: "check",
          key: "three-lines.2",
          question: {
            kind: "numeric",
            prompt: "평행한 세 직선 $l$, $m$, $n$이 두 직선과 만나서 생긴 선분의 길이가 한 직선에서는 위부터 4, 6이고, 다른 직선에서는 위부터 6, $x$예요. $x$의 값은 얼마일까요?",
            answer: 9,
            hints: ["$4 : 6 = 6 : x$예요."],
            explain: "평행선 사이의 선분의 길이의 비는 같으므로 $4 : 6 = 6 : x$예요. $4x = 36$에서 $x = 9$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "평행선 사이의 선분의 길이의 비",
          md: "세 개 이상의 평행선이 다른 두 직선과 만날 때, **평행선 사이에 생기는 선분의 길이의 비는 같아요.** 간격이 같은 평행선은 어떤 선분이든 똑같은 길이로 나눠요. 공책 줄로 종이 띠를 삼등분할 수 있는 까닭이에요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-parallel-gives-ratio",
      question: "왜 평행하기만 하면 두 변이 같은 비로 나뉘어요?",
      answer: [
        {
          type: "text",
          md: "평행하면 닮은 삼각형이 생기기 때문이에요. $\\overline{BC} \\parallel \\overline{DE}$이면 $\\angle ADE = \\angle ABC$(동위각)이고 $\\angle A$는 공통이라서 $\\triangle ADE \\backsim \\triangle ABC$예요. 그래서 $\\overline{AD} : \\overline{AB} = \\overline{AE} : \\overline{AC}$예요. 전체에 대한 비가 같으니 나머지 부분끼리의 비 $\\overline{AD} : \\overline{DB}$와 $\\overline{AE} : \\overline{EC}$도 같아요.",
        },
      ],
      children: [
        {
          id: "why-rest-ratio",
          question: "전체에 대한 비가 같으면 왜 나머지 부분의 비도 같아요?",
          answer: [
            {
              type: "text",
              md: "예를 들어 $\\overline{AD} : \\overline{AB} = 2 : 5$라면 변 $AB$를 5칸으로 나눴을 때 $\\overline{AD}$가 2칸, 나머지 $\\overline{DB}$가 3칸이에요. 변 $AC$도 $\\overline{AE} : \\overline{AC} = 2 : 5$이니 $\\overline{AE}$가 2칸, $\\overline{EC}$가 3칸이에요(한 칸의 길이는 변마다 달라요). 두 변 모두 $2 : 3$으로 나뉘어요.",
            },
          ],
          leadsTo: "e6-proportion",
        },
        {
          id: "why-corresponding-angles",
          question: "평행하면 왜 동위각의 크기가 같아요?",
          answer: [
            {
              type: "text",
              md: "평행한 두 직선이 다른 한 직선과 만날 때 동위각의 크기는 서로 같아요. 여기서는 평행한 두 직선 $DE$, $BC$가 직선 $AB$와 만나서 생긴 $\\angle ADE$와 $\\angle ABC$가 동위각이에요.",
            },
          ],
          leadsTo: "m1-parallel-lines",
        },
      ],
    },
    {
      id: "why-not-de-bc",
      question: "AD : DB = DE : BC라고 쓰면 왜 틀려요?",
      answer: [
        {
          type: "text",
          md: "닮음에서 비가 같은 것은 **대응변끼리**예요. $\\triangle ADE$의 변은 $\\overline{AD}$, $\\overline{AE}$, $\\overline{DE}$이고, $\\triangle ABC$의 변은 $\\overline{AB}$, $\\overline{AC}$, $\\overline{BC}$예요. $\\overline{DB}$는 어느 삼각형의 변도 아니라서 $\\overline{DE} : \\overline{BC}$와 짝이 될 수 없어요.",
        },
        { type: "widget", widget: "ParallelCutRatio", params: { mode: "parallel", t: 2 / 3 }, caption: "AD : DB = 2 : 1일 때 DE와 BC의 길이를 직접 비교해 보세요. 2 : 1인가요, 2 : 3인가요?" },
      ],
      children: [
        {
          id: "why-corresponding-sides",
          question: "어떤 변끼리 대응변인지는 어떻게 찾아요?",
          answer: [
            {
              type: "text",
              md: "크기가 같은 각을 먼저 찾고, **같은 각과 마주 보는 변**끼리 짝을 지어요. $\\triangle ADE \\backsim \\triangle ABC$에서 공통인 $\\angle A$와 마주 보는 변이 $\\overline{DE}$와 $\\overline{BC}$예요. 기호의 순서(A↔A, D↔B, E↔C)대로 읽어도 돼요.",
            },
          ],
          leadsTo: "m2-triangle-similarity",
        },
      ],
    },
    {
      id: "why-converse",
      question: "거꾸로, 같은 비로 나누면 왜 평행해져요?",
      answer: [
        {
          type: "text",
          md: "$\\overline{AD} : \\overline{AB} = \\overline{AE} : \\overline{AC}$이고 그 끼인각 $\\angle A$가 공통이니 $\\triangle ADE \\backsim \\triangle ABC$ (SAS 닮음)예요. 닮은 삼각형의 대응각은 같으니 $\\angle ADE = \\angle ABC$예요. 동위각의 크기가 같으면 두 직선은 평행하므로 $\\overline{DE} \\parallel \\overline{BC}$예요.",
        },
      ],
      children: [
        {
          id: "why-equal-angles-parallel",
          question: "동위각이 같으면 평행하다는 건 어디서 나왔어요?",
          answer: [
            {
              type: "text",
              md: "중학교 1학년에서 배운 평행선의 성질이에요. 평행하면 동위각이 같고, 거꾸로 동위각이 같으면 두 직선은 평행해요.",
            },
          ],
          leadsTo: "m1-parallel-lines",
        },
      ],
    },
    {
      id: "why-three-lines",
      question: "평행한 세 직선에는 삼각형이 없는데 왜 비가 같아요?",
      answer: [
        {
          type: "text",
          md: "삼각형을 만들 수 있어요. 한 직선을 그대로 **평행하게 밀어서** 다른 직선과 맨 위 직선 $l$ 위의 같은 점에서 만나게 해 보세요. 그러면 두 직선과 직선 $n$으로 삼각형이 생기고, 직선 $m$은 그 삼각형의 한 변에 평행한 선이 돼요. 삼각형에서 배운 성질을 그대로 쓸 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-slide-keeps-length",
          question: "직선을 평행하게 밀어도 선분의 길이가 안 변해요?",
          answer: [
            {
              type: "text",
              md: "네. 밀기 전의 선분과 민 뒤의 선분, 그리고 평행한 두 직선이 **평행사변형**을 만들어요. 평행사변형에서 마주 보는 두 변의 길이는 같으니, 평행선 사이에 낀 선분의 길이는 밀어도 그대로예요.",
            },
          ],
          leadsTo: "m2-parallelogram",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "find-ec",
      title: "나뉜 선분의 길이",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\triangle ABC$에서 $\\overline{BC} \\parallel \\overline{DE}$이고 $\\overline{AD} = 6$, $\\overline{DB} = 3$, $\\overline{AE} = 8$이에요. $\\overline{EC}$의 길이는 얼마일까요?",
        answer: 4,
        hints: ["$\\overline{AD} : \\overline{DB} = \\overline{AE} : \\overline{EC}$예요."],
        explain: "$6 : 3 = 8 : \\overline{EC}$에서 $6 \\times \\overline{EC} = 24$이므로 $\\overline{EC} = 4$예요.",
      },
    },
    {
      id: "three-lines-x",
      title: "평행선 사이의 길이",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "평행한 세 직선이 두 직선과 만나요. 한 직선에 생긴 두 선분의 길이는 위부터 3, 5이고, 다른 직선에 생긴 두 선분의 길이는 위부터 $x$, 10이에요. $x$의 값은 얼마일까요?",
        figure: { anim: "M2FigParallelCut", params: { view: "lines", left: [3, 5], right: [6, 10], leftLabel: ["3", "5"], rightLabel: ["x", "10"] }, alt: "가로로 놓인 평행한 세 직선을 기울기가 다른 두 직선이 지나가요. 왼쪽 직선에서 평행선 사이의 두 선분에 위부터 3, 5가, 오른쪽 직선의 두 선분에는 위부터 x, 10이 적혀 있어요." },
        answer: 6,
        hints: ["$3 : 5 = x : 10$이에요."],
        explain: "$3 : 5 = x : 10$에서 $5x = 30$이므로 $x = 6$이에요.",
      },
    },
    {
      id: "set-one-to-three",
      title: "1 : 3으로 나누기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "가운데 직선 m을 움직여, 두 직선이 모두 위에서부터 $1 : 3$으로 나뉘게 해 보세요.",
        widget: "ParallelCutRatio",
        params: { mode: "lines", t: 0.5 },
        goal: (s) => {
          const c = cut(s);
          return !!c && c.mode === "lines" && c.ratio[0] === 1 && c.ratio[1] === 3;
        },
        hints: ["위쪽 선분이 아래쪽 선분보다 짧아야 해요. m을 위로 올려 보세요.", "a : b가 1 : 3이 되면 a′ : b′도 함께 1 : 3이 돼요."],
        explain: "직선 m이 l과 n 사이를 $1 : 3$으로 나누는 높이에 오면, 그 사이를 지나는 어떤 선분이든 $1 : 3$으로 나뉘어요.",
      },
    },
    {
      id: "find-de",
      title: "평행한 선분의 길이",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\triangle ABC$에서 $\\overline{BC} \\parallel \\overline{DE}$이고 $\\overline{AD} = 4$, $\\overline{AB} = 10$, $\\overline{BC} = 15$예요. $\\overline{DE}$의 길이는 얼마일까요?",
        answer: 6,
        hints: ["$\\overline{AD} : \\overline{AB} = \\overline{DE} : \\overline{BC}$예요."],
        explain: "$4 : 10 = \\overline{DE} : 15$에서 $10 \\times \\overline{DE} = 60$이므로 $\\overline{DE} = 6$이에요.",
      },
    },
    {
      id: "trap-db",
      title: "함정 조심",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\triangle ABC$에서 $\\overline{BC} \\parallel \\overline{DE}$이고 $\\overline{AD} = 6$, $\\overline{DB} = 4$, $\\overline{DE} = 9$예요. $\\overline{BC}$의 길이는 얼마일까요?",
        answer: 15,
        hints: ["$\\overline{DE} : \\overline{BC}$와 짝이 되는 비는 $\\overline{AD} : \\overline{DB}$가 아니에요.", "$\\overline{AB}$의 길이를 먼저 구해요."],
        explain: "$\\overline{AB} = 6 + 4 = 10$이에요. $\\overline{AD} : \\overline{AB} = \\overline{DE} : \\overline{BC}$이므로 $6 : 10 = 9 : \\overline{BC}$, $6 \\times \\overline{BC} = 90$에서 $\\overline{BC} = 15$예요. ($6 : 4 = 9 : \\overline{BC}$로 풀어 6이라고 하면 틀려요.)",
      },
    },
    {
      id: "trapezoid",
      title: "사다리꼴 속의 평행선",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\overline{AD} \\parallel \\overline{BC}$인 사다리꼴 ABCD에서 $\\overline{AD} = 6$, $\\overline{BC} = 12$예요. 변 $AB$ 위의 점 E는 $\\overline{AE} : \\overline{EB} = 1 : 2$이고, 점 E를 지나 변 $BC$에 평행한 직선이 변 $DC$와 만나는 점을 F라고 해요. $\\overline{EF}$의 길이는 얼마일까요?",
        figure: { anim: "M2FigParallelCut", params: { view: "trapezoid", left: [1, 2], top: 0.5, leftLabel: ["①", "②"], topLabel: "6", baseLabel: "12", cutLabel: "?" }, alt: "윗변이 AD, 아랫변이 BC인 사다리꼴 ABCD예요. 변 AB 위의 점 E와 변 DC 위의 점 F를 이은 선분 EF가 두 변 AD, BC와 평행해요. AD에 6, BC에 12가 적혀 있고, AE와 EB가 1 대 2로 나뉘어 있어요. 선분 EF에 물음표가 있어요." },
        answer: 8,
        hints: ["대각선 $AC$를 그어 $\\overline{EF}$와 만나는 점을 G라고 해 보세요. 삼각형이 두 개 생겨요.", "$\\triangle ABC$에서 $\\overline{EG}$를, $\\triangle ACD$에서 $\\overline{GF}$를 각각 구해 더해요."],
        explain: "대각선 $AC$와 $\\overline{EF}$의 교점을 G라고 해요. $\\triangle ABC$에서 $\\overline{EG} \\parallel \\overline{BC}$이므로 $\\overline{EG} : 12 = \\overline{AE} : \\overline{AB} = 1 : 3$, $\\overline{EG} = 4$예요. 평행선 사이의 선분의 길이의 비에서 $\\overline{DF} : \\overline{FC} = 1 : 2$이므로 $\\triangle ACD$에서 $\\overline{GF} : 6 = \\overline{CF} : \\overline{CD} = 2 : 3$, $\\overline{GF} = 4$예요. 따라서 $\\overline{EF} = 4 + 4 = 8$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "harin", mood: "happy" }],
      prop: { anim: "M2NotebookStrip" },
      lines: [
        { who: "doyun", text: "길어지긴 해도 세 도막이 똑같이 길어지는 거였네!" },
        { who: "harin", text: "첫 도막을 한 칸씩 밀면 다음 줄에 꼭 맞으니까." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "junho", text: "그럼 다섯 도막도 되겠다. 공책 줄 여섯 개에 걸치면 되잖아!" },
        { who: "pago", text: "네, 평행선 사이의 선분의 길이의 비는 늘 같으니까요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M2NotebookStrip" },
    line: "삼각형의 한 변에 평행한 선은 다른 두 변을 같은 비로 나눠요. 평행선 사이의 선분의 길이의 비도 같아요.",
  },
};

export default lesson;
