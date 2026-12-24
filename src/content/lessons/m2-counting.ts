/**
 * 경우의 수 — 중2 확률 단원의 첫 개념.
 * 빠짐없이, 겹치지 않게 세기: 사건과 경우의 수 → "또는"(합의 법칙) → 수형도와 "동시에"(곱의 법칙) → 동전·주사위 → 차례로 뽑기.
 * 위젯: CaseTreeBuilder(수형도), SampleSpaceGrid(두 주사위의 36칸 표)
 * 움직이는 그림: M2CountingOutfits(도입의 상의 3벌·하의 2벌 — 옷은 3 + 2 = 5벌이지만 상의마다 하의가 2가지씩 붙어
 * 옷차림은 3 × 2 = 6가지). 만화의 6일 캠프, 도입 위젯(상의 3 × 하의 2), 그림이 같은 수를 쓴다.
 */
import type { Lesson } from "@/content/types";
import type { CaseTreeState } from "@/widgets/CaseTreeBuilder";
import type { SampleSpaceGridState } from "@/widgets/SampleSpaceGrid";

const tree = (s: unknown): CaseTreeState | null =>
  s && typeof s === "object" && "leaves" in s && "counts" in s ? (s as CaseTreeState) : null;
const grid = (s: unknown): SampleSpaceGridState | null =>
  s && typeof s === "object" && "a" in s && "b" in s && "total" in s ? (s as SampleSpaceGridState) : null;

/** 주사위 A의 눈 x, 주사위 B의 눈 y가 조건에 맞는 칸 번호(행×6+열) */
const diceCells = (pred: (x: number, y: number) => boolean) => {
  const out: number[] = [];
  for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) if (pred(x, y)) out.push((x - 1) * 6 + (y - 1));
  return out;
};
const sameSet = (got: number[], want: number[]) => got.length === want.length && want.every((i) => got.includes(i));

const lesson: Lesson = {
  conceptId: "m2-counting",

  hook: {
    title: "며칠 동안 다르게 입을 수 있을까?",
    comic: [
      {
        scene: "home",
        narration: "6일 동안의 캠프, 짐 싸는 날",
        actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "minseo", mood: "neutral" }],
        prop: { item: "calendar", label: "캠프 6일" },
        lines: [{ who: "junho", text: "상의\u00a03벌, 하의\u00a02벌! 가방이 가볍다." }],
      },
      {
        scene: "home",
        actors: [{ who: "junho", mood: "neutral", pose: "think" }, { who: "minseo", mood: "thinking", pose: "point" }],
        lines: [
          { who: "junho", text: "옷이 5벌이니까 다른 옷차림은 5가지. 하루는 또 입지 뭐." },
          { who: "minseo", text: "하루에 입는 건 위아래 두 벌인데?" },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "minseo", mood: "neutral" }, { who: "pago", mood: "thinking", pose: "point" }],
        lines: [{ who: "pago", text: "상의 하나, 하의 하나를 짝지으면 옷차림은 몇\u00a0가지일까요?" }],
      },
    ],
    md: "아래 수형도에서 **펼친 단계**를 하나씩 늘리며, 짝지어 입는 방법을 세어 보세요.",
    widget: { widget: "CaseTreeBuilder", params: { depth: 0 } },
  },

  steps: [
    {
      id: "event",
      title: "사건과 경우의 수",
      blocks: [
        {
          type: "text",
          md: `주사위를 던지는 것처럼 같은 조건에서 되풀이할 수 있는 실험이나 관찰에서 나오는 결과를 **사건**이라고 해요. 그리고 어떤 사건이 일어나는 가짓수를 **경우의 수**라고 해요.

주사위 한 개를 던질 때 '짝수의 눈이 나온다'는 사건은 2, 4, 6의 3가지로 일어나요. 그래서 경우의 수는 3이에요.`,
        },
        {
          type: "text",
          md: "주사위 두 개를 던지면 어떨까요? 아래 표의 칸 하나가 경우 하나예요. 칸의 **3,5**는 주사위 A가 3, 주사위 B가 5라는 뜻이에요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "서로 다른 주사위 A, B를 던질 때, **두 눈의 수의 차가 2**인 칸을 빠짐없이 칠해 보세요.",
            widget: "SampleSpaceGrid",
            params: { showProbability: false, headerSelect: false },
            goal: (s) => {
              const g = grid(s);
              return !!g && sameSet(g.a, diceCells((x, y) => Math.abs(x - y) === 2));
            },
            hints: ["큰 수에서 작은 수를 빼서 2가 되는 짝을 찾아요. 1과 3, 2와 4, …", "**1,3**을 칠했다면 **3,1**도 잊지 마세요. 모두 몇 칸인지 세어 보세요."],
            explain:
              "차가 2인 짝은 (1, 3), (2, 4), (3, 5), (4, 6)과 그 순서를 바꾼 (3, 1), (4, 2), (5, 3), (6, 4)예요. 그래서 경우의 수는 8이에요. 작은 쪽 눈을 1부터 차례로 키워 가며 찾으면 빠뜨리지 않아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "경우의 수를 구할 때는 **빠짐없이, 겹치지 않게** 세는 것이 전부예요. 작은 수부터 차례로, 또는 표나 그림으로 정리하면 놓치는 일이 줄어요.",
        },
      ],
    },
    {
      id: "sum-rule",
      title: "'또는'이면 더해요",
      blocks: [
        {
          type: "text",
          md: "주사위 두 개를 던질 때 두 눈의 수의 합이 **4 또는 9**인 경우는 몇 가지일까요? 합이 4인 사건과 합이 9인 사건을 색을 달리해 칠해 보세요. '칸에 적을 것'을 **합**으로 바꾸면 찾기 쉬워요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "**합이 4**인 칸을 모두 분홍으로, **합이 9**인 칸을 모두 파랑으로 칠해 보세요. '칠할 사건'을 바꿔 가며 칠해요.",
            widget: "SampleSpaceGrid",
            params: {
              events: 2,
              eventNames: ["합이 4", "합이 9"],
              labelChoices: ["pair", "sum"],
              showProbability: false,
              headerSelect: false,
            },
            goal: (s) => {
              const g = grid(s);
              return !!g && sameSet(g.a, diceCells((x, y) => x + y === 4)) && sameSet(g.b, diceCells((x, y) => x + y === 9));
            },
            hints: ["합이 4가 되는 짝: 1과 3, 2와 2, 3과 1.", "합이 9가 되려면 한쪽이 3 이상이어야 해요. 3과 6부터 차례로 찾아보세요."],
            explain:
              "합이 4인 경우는 (1, 3), (2, 2), (3, 1)의 3가지, 합이 9인 경우는 (3, 6), (4, 5), (5, 4), (6, 3)의 4가지예요. 합이 4이면서 동시에 9일 수는 없으니 겹치는 칸이 없어요. 그래서 합이 4 또는 9인 경우의 수는 $3 + 4 = 7$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "합의 법칙: 사건 A 또는 사건 B",
          md: "두 사건 A, B가 **동시에 일어나지 않을 때**, 사건 A가 일어나는 경우의 수가 $m$, 사건 B가 일어나는 경우의 수가 $n$이면\n사건 A **또는** 사건 B가 일어나는 경우의 수는 $m + n$이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "1부터 12까지의 자연수가 하나씩 적힌 카드 12장 중에서 한 장을 뽑을 때, **3의 배수 또는 5의 배수**가 나오는 경우의 수를 구해 보세요.",
            answer: 6,
            hints: ["3의 배수와 5의 배수를 각각 모두 적어 보세요.", "두 쪽에 모두 들어 있는 수가 있는지 확인해요."],
            explain: "3의 배수는 3, 6, 9, 12의 4가지, 5의 배수는 5, 10의 2가지예요. 겹치는 수(15의 배수)는 12까지에 없으니 $4 + 2 = 6$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "겹치는 경우가 있으면 그냥 더하면 안 돼요. 1부터 10까지의 카드에서 '2의 배수 또는 5의 배수'는 $5 + 2 = 7$이 아니에요. **10**이 양쪽에 다 들어 있어 두 번 세었기 때문이에요. 실제로는 2, 4, 5, 6, 8, 10의 6가지예요.",
        },
      ],
    },
    {
      id: "tree",
      title: "수형도와 '동시에'",
      blocks: [
        {
          type: "text",
          md: "상의를 고르고, **그 각각에 대해** 하의를 고르고, 또 신발을 골라요. 이렇게 가지가 뻗어 나가는 그림을 **수형도**(나뭇가지 그림)라고 해요. 가지 끝 하나가 옷차림 하나예요.",
        },
        {
          type: "widget",
          widget: "CaseTreeBuilder",
          params: {
            stages: [
              { name: "상의", options: ["빨강", "파랑", "노랑", "초록"] },
              { name: "하의", options: ["청바지", "반바지", "치마"] },
              { name: "신발", options: ["운동화", "구두"] },
            ],
            counts: [3, 2, 2],
            editable: true,
            depth: 1,
          },
          caption: "단계를 펼칠 때마다 가지 끝은 몇 배가 되나요? 상의를 한 벌 늘리면 가지 끝은 몇 개 늘어나나요?",
        },
        {
          type: "anim",
          anim: "M2CountingOutfits",
          caption: "상의 한 벌마다 하의가 몇 가지씩 붙는지, 묶음이 몇 개인지 보세요.",
        },
        {
          type: "check",
          key: "tree.2",
          question: {
            kind: "numeric",
            prompt: "상의 4벌, 하의 3벌이 있어요. 상의와 하의를 하나씩 골라 입는 경우의 수를 구해 보세요.",
            answer: 12,
            unit: "가지",
            hints: ["상의 한 벌마다 하의를 몇 가지로 고를 수 있나요?", "그림 위쪽의 수형도에서 상의 4가지, 하의 3가지, 펼친 단계 2로 맞춰 확인해 보세요."],
            explain: "상의 4벌 **각각에 대해** 하의를 3가지로 고를 수 있어요. 3개짜리 가지 묶음이 4개이니 $4 \\times 3 = 12$가지예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "곱의 법칙: 사건 A와 사건 B가 동시에",
          md: "사건 A가 일어나는 경우의 수가 $m$이고, **그 각각에 대하여** 사건 B가 일어나는 경우의 수가 $n$이면\n두 사건 A와 B가 **동시에** 일어나는 경우의 수는 $m \\times n$이에요.",
        },
        {
          type: "callout",
          tone: "story",
          title: "네 자리 비밀번호",
          md: "0부터 9까지의 숫자로 만드는 네 자리 비밀번호는 자리마다 10가지씩 고를 수 있어요. 그래서 $10 \\times 10 \\times 10 \\times 10 = 10000$가지예요. 수형도로 그리기엔 너무 많지만, 곱셈으로는 금방 세어져요.",
        },
      ],
    },
    {
      id: "coins-dice",
      title: "동전과 주사위",
      blocks: [
        {
          type: "text",
          md: "동전 한 개는 앞면, 뒷면의 2가지, 주사위 한 개는 6가지예요. 여러 개를 함께 던지면 하나하나의 결과가 **동시에** 일어나니 곱하면 돼요. 동전 세 개를 던지는 경우를 수형도로 펼쳐 보세요.",
        },
        {
          type: "widget",
          widget: "CaseTreeBuilder",
          params: {
            stages: [
              { name: "동전 1", options: ["앞", "뒤"] },
              { name: "동전 2", options: ["앞", "뒤"] },
              { name: "동전 3", options: ["앞", "뒤"] },
            ],
            depth: 1,
          },
          caption: "'경우 짚어 보기'로 하나씩 넘겨 보세요. 앞면이 두 개인 경우는 몇 가지인가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "동전 한 개와 주사위 한 개를 동시에 던질 때 일어나는 모든 경우의 수를 구해 보세요.",
            answer: 12,
            hints: ["동전의 결과는 2가지예요.", "동전의 결과 각각에 대해 주사위의 눈은 몇 가지인가요?"],
            explain: "동전 2가지 각각에 대해 주사위가 6가지이니 $2 \\times 6 = 12$가지예요. 같은 식으로 주사위 두 개는 $6 \\times 6 = 36$가지, 동전 세 개는 $2 \\times 2 \\times 2 = 8$가지예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "동전 두 개를 던질 때 (앞, 뒤)와 (뒤, 앞)은 **서로 다른 경우**예요. 첫째 동전이 앞면인 것과 둘째 동전이 앞면인 것은 다른 일이니까요. 그래서 경우는 '앞앞, 앞뒤, 뒤뒤'의 3가지가 아니라 4가지예요.",
        },
      ],
    },
    {
      id: "arrange",
      title: "차례로 뽑기: 가지가 하나씩 줄어요",
      blocks: [
        {
          type: "text",
          md: "1, 2, 3, 4가 적힌 카드 4장 중에서 2장을 뽑아 두 자리 자연수를 만들어요. 첫째 자리(십의 자리)에 쓴 카드는 둘째 자리(일의 자리)에 다시 쓸 수 없어요. 스위치를 켜고 끄며 '다시 뽑아도 될 때'와 견주어 보세요.",
        },
        {
          type: "widget",
          widget: "CaseTreeBuilder",
          params: {
            pool: ["1", "2", "3", "4", "5"],
            poolSize: 4,
            picks: 2,
            pickNames: ["첫째 자리", "둘째 자리", "셋째 자리"],
            repeatToggle: true,
            editable: true,
            depthControl: false,
          },
          caption: "뽑은 카드를 다시 쓸 수 없으면 둘째 단계의 가지는 몇 개씩인가요? 카드를 5장으로 늘리면요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "A, B, C, D 네 명을 한 줄로 세우는 경우의 수를 구해 보세요.",
            answer: 24,
            hints: ["맨 앞에 설 수 있는 사람은 4명이에요. 그다음 자리에는 몇 명이 설 수 있나요?", "자리마다 설 수 있는 사람이 한 명씩 줄어요."],
            explain: "맨 앞에 4명, 그 각각에 대해 둘째 자리에 남은 3명, 셋째 자리에 2명, 마지막에 1명이 설 수 있어요. $4 \\times 3 \\times 2 \\times 1 = 24$가지예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "한 번 뽑은 것을 다시 쓸 수 없으면 다음 단계의 가지가 **하나씩 줄어요**. 4장에서 2장을 차례로 뽑으면 $4 \\times 3 = 12$가지, 다시 써도 되면 $4 \\times 4 = 16$가지예요.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "0이 있을 때, 순서가 상관없을 때",
          md: `- 0, 1, 2, 3으로 두 자리 자연수를 만들 때 십의 자리에는 **0이 올 수 없어요**. 십의 자리 3가지, 일의 자리는 남은 3가지이니 $3 \\times 3 = 9$가지예요.
- 4명 중 회장 1명, 부회장 1명을 뽑으면 $4 \\times 3 = 12$가지예요. 하지만 자격이 같은 **대표 2명**을 뽑으면 (가, 나)와 (나, 가)가 같은 경우라서 둘씩 겹쳐요. $12 \\div 2 = 6$가지예요.`,
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-add-or-multiply",
      question: "왜 '또는'이면 더하고 '동시에'면 곱해요?",
      answer: [
        {
          type: "text",
          md: "'또는'은 **둘 중 한쪽만** 일어나면 돼요. 김밥 3종류 또는 라면 2종류 가운데 하나를 고르면 고를 수 있는 것이 한 줄로 늘어서니 $3 + 2 = 5$가지예요.\n'동시에'는 **둘 다** 정해야 해요. 김밥 하나와 라면 하나를 함께 시키면 김밥 3가지 **각각에** 라면 2가지가 붙으니 $3 \\times 2 = 6$가지예요.",
        },
      ],
      children: [
        {
          id: "why-simultaneous-word",
          question: "'동시에'는 꼭 같은 시각에 일어난다는 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "아니에요. 여기서 '동시에'는 **두 사건이 모두 일어난다**는 뜻이에요. 주사위를 한 번 던지고 조금 뒤에 또 던져도, 상의를 먼저 고르고 하의를 나중에 골라도 '동시에'라고 말해요. '잇달아', '그리고'로 바꿔 읽어도 돼요.",
            },
          ],
        },
        {
          id: "why-product-is-branches",
          question: "곱셈이 왜 가지 끝의 수와 같아요?",
          answer: [
            {
              type: "text",
              md: "곱셈은 **같은 크기의 묶음이 몇 개인지** 세는 계산이에요. 수형도에서 상의 가지 3개마다 하의 가지가 똑같이 2개씩 달리니, 2개짜리 묶음이 3개예요. 그래서 가지 끝은 $3 \\times 2$개예요. 묶음의 크기가 가지마다 같다는 것이 곱할 수 있는 까닭이에요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-draw-tree",
      question: "곱하면 되는데 수형도는 왜 그려요?",
      answer: [
        {
          type: "text",
          md: "곱의 법칙은 **가지마다 다음 가지의 수가 같을 때만** 쓸 수 있어요. 수형도는 그렇지 않을 때도 쓸 수 있는 더 기본적인 방법이에요. 그리고 수형도를 그리면 경우의 수뿐 아니라 **어떤 경우들인지**까지 보여요.",
        },
      ],
      children: [
        {
          id: "why-uneven-tree",
          question: "가지 수가 다른 건 어떤 때예요?",
          answer: [
            {
              type: "text",
              md: "가와 나가 **먼저 두 판을 이기면 끝나는** 경기를 한다고 해 봐요. 가가 두 판을 내리 이기면 셋째 판은 열리지 않아요. 이긴 사람을 차례로 적으면 '가가', '가나가', '가나나', '나가가', '나가나', '나나'의 6가지예요. 가지마다 길이가 달라서 곱셈 한 번으로는 셀 수 없고, 직접 그려서 세어야 해요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-ordered-pair",
      question: "(1, 2)와 (2, 1)은 왜 다른 경우로 세요?",
      answer: [
        {
          type: "text",
          md: "주사위 A가 1이고 B가 2인 것과, A가 2이고 B가 1인 것은 **실제로 다른 일**이에요. 빨간 주사위와 파란 주사위를 던진다고 생각하면 분명해요. 표에서도 두 경우는 서로 다른 칸이에요.",
        },
      ],
      children: [
        {
          id: "why-identical-dice",
          question: "똑같이 생긴 주사위 두 개면 같은 경우 아니에요?",
          answer: [
            {
              type: "text",
              md: "눈으로 구별하지 못해도 주사위는 여전히 두 개의 서로 다른 물건이에요. 한쪽에 몰래 점을 찍어 둔다고 나오는 결과가 달라지지는 않아요. 그래서 따로 세어야 해요. 이렇게 세어야 36가지 경우가 모두 **똑같은 정도로** 일어난다고 볼 수 있고, 다음에 배울 확률 계산이 맞아떨어져요.",
            },
          ],
          leadsTo: "e6-possibility",
        },
      ],
    },
    {
      id: "why-overlap",
      question: "겹치는 경우가 있으면 왜 그냥 더하면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "같은 경우를 **두 번 세게 되기** 때문이에요. 1부터 10까지에서 2의 배수(2, 4, 6, 8, 10)와 5의 배수(5, 10)를 따로 세어 더하면 10이 두 번 들어가요. 경우의 수는 '겹치지 않게' 세어야 하니, 합의 법칙에는 '두 사건이 동시에 일어나지 않을 때'라는 조건이 붙어요.",
        },
      ],
      children: [
        {
          id: "why-overlap-fix",
          question: "그럼 겹칠 때는 어떻게 세요?",
          answer: [
            {
              type: "text",
              md: "더한 다음 **두 번 센 만큼 빼면** 돼요. 위의 예에서는 $5 + 2 - 1 = 6$이에요. 겹치는 수는 2의 배수이면서 5의 배수인 수, 곧 2와 5의 공배수예요.",
            },
          ],
          leadsTo: "e6-divisors-multiples",
        },
      ],
    },
    {
      id: "why-zero-first",
      question: "0이 있으면 왜 맨 앞자리를 따로 생각해요?",
      answer: [
        {
          type: "text",
          md: "'03'은 두 자리 자연수가 아니라 그냥 3이기 때문이에요. 그래서 맨 앞자리에는 0을 뺀 나머지만 올 수 있어요. 0, 1, 2, 3에서 십의 자리는 1, 2, 3의 3가지예요.",
        },
      ],
      children: [
        {
          id: "why-zero-second",
          question: "그럼 일의 자리는 왜 다시 3가지예요? 하나 썼으니 2가지 아니에요?",
          answer: [
            {
              type: "text",
              md: "카드 4장 중 십의 자리에 한 장을 썼으니 **남은 카드는 3장**이에요. 이번에는 0도 쓸 수 있어요. 예를 들어 십의 자리가 1이면 일의 자리에는 0, 2, 3이 올 수 있어요. 그래서 $3 \\times 3 = 9$가지예요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "snack-menu",
      title: "분식집 차림표",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "분식집에 김밥이 4종류, 라면이 3종류 있어요. 김밥 **또는** 라면 중에서 **한 가지만** 주문하는 경우의 수를 구해 보세요.",
        answer: 7,
        unit: "가지",
        hints: ["하나만 고르는 거예요. 김밥을 고르면서 동시에 라면을 고를 수는 없어요."],
        explain: "김밥을 고르는 경우 4가지와 라면을 고르는 경우 3가지는 동시에 일어나지 않아요. 그래서 $4 + 3 = 7$가지예요.",
      },
    },
    {
      id: "tshirt-pants",
      title: "티셔츠와 바지",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "티셔츠 5벌과 바지 3벌이 있어요. 티셔츠와 바지를 하나씩 골라 입는 경우의 수를 구해 보세요.",
        answer: 15,
        unit: "가지",
        hints: ["티셔츠 한 벌마다 바지를 몇 가지로 고를 수 있나요?"],
        explain: "티셔츠 5벌 각각에 대해 바지를 3가지로 고를 수 있으니 $5 \\times 3 = 15$가지예요.",
      },
    },
    {
      id: "library-routes",
      title: "도서관 가는 길",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "집에서 학교까지 가는 길이 3가지, 학교에서 도서관까지 가는 길이 2가지 있어요. 또 집에서 학교를 거치지 않고 도서관으로 바로 가는 길이 1가지 있어요. 집에서 도서관까지 가는 방법은 모두 몇 가지일까요? (같은 곳을 두 번 지나지 않아요.)",
        answer: 7,
        unit: "가지",
        hints: ["학교를 거쳐 가는 방법과 바로 가는 방법으로 나누어 생각해요.", "학교를 거쳐 가려면 '집→학교'와 '학교→도서관'을 둘 다 골라야 해요."],
        explain: "학교를 거쳐 가는 방법은 집→학교 3가지 각각에 대해 학교→도서관 2가지이니 $3 \\times 2 = 6$가지예요. 바로 가는 방법 1가지는 이와 동시에 일어나지 않으니 더해요. $6 + 1 = 7$가지예요.",
      },
    },
    {
      id: "icecream-24",
      title: "스물네 가지 아이스크림",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "아이스크림 가게를 열어요. 맛, 토핑, 그릇의 가짓수를 정해서 주문할 수 있는 아이스크림이 **정확히 24가지**가 되게 해 보세요.",
        widget: "CaseTreeBuilder",
        params: {
          stages: [
            { name: "맛", options: ["바닐라", "초코", "딸기", "녹차"] },
            { name: "토핑", options: ["초코칩", "견과", "시럽", "젤리"] },
            { name: "그릇", options: ["컵", "콘", "와플"] },
          ],
          counts: [2, 2, 2],
          editable: true,
          depthControl: false,
        },
        goal: (s) => {
          const t = tree(s);
          return !!t && t.counts.length === 3 && t.leaves === 24;
        },
        hints: ["세 수를 곱해서 24가 되어야 해요.", "24를 세 수의 곱으로 나타내 보세요. 맛과 토핑은 4가지까지, 그릇은 3가지까지예요."],
        explain: "경우의 수는 (맛) × (토핑) × (그릇)이에요. 예를 들어 맛 4가지, 토핑 3가지, 그릇 2가지이면 $4 \\times 3 \\times 2 = 24$가지예요. 맛 4, 토핑 2, 그릇 3이나 맛 2, 토핑 4, 그릇 3도 돼요.",
      },
    },
    {
      id: "odd-product",
      title: "곱이 홀수인 칸",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "서로 다른 주사위 A, B를 던질 때, **두 눈의 수의 곱이 홀수**인 칸을 빠짐없이 칠해 보세요. 다 칠하고 나서 왜 그 개수가 되는지도 생각해 보세요.",
        widget: "SampleSpaceGrid",
        params: { showProbability: false, headerSelect: false },
        goal: (s) => {
          const g = grid(s);
          return !!g && sameSet(g.a, diceCells((x, y) => (x * y) % 2 === 1));
        },
        hints: ["곱이 홀수가 되려면 두 수가 각각 어떤 수여야 할까요?", "한쪽이라도 짝수이면 곱은 짝수예요."],
        explain: "곱이 홀수이려면 두 눈이 **모두 홀수**여야 해요. 주사위 A가 홀수인 경우 3가지(1, 3, 5) 각각에 대해 B가 홀수인 경우가 3가지이니 $3 \\times 3 = 9$가지예요. 표에서도 9칸이 칠해져요.",
      },
    },
    {
      id: "three-digit-with-zero",
      title: "0이 낀 세 자리 수",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "0, 1, 2, 3, 4가 하나씩 적힌 카드 5장 중에서 서로 다른 3장을 뽑아 만들 수 있는 **세 자리 자연수**는 모두 몇 개일까요?",
        answer: 48,
        unit: "개",
        hints: ["백의 자리에 올 수 없는 카드가 있어요.", "백의 자리를 정한 뒤 남은 카드는 몇 장인가요? 이때 0도 남아 있어요."],
        explain: "백의 자리에는 0을 뺀 4가지가 올 수 있어요. 십의 자리에는 백의 자리에 쓴 카드를 뺀 4가지(0 포함), 일의 자리에는 남은 3가지가 올 수 있어요. $4 \\times 4 \\times 3 = 48$개예요.",
      },
    },
  ],

  outro: [
    {
      scene: "home",
      actors: [{ who: "junho", mood: "surprised", pose: "cheer" }, { who: "minseo", mood: "happy" }],
      lines: [
        { who: "junho", text: "상의 한 벌마다 하의를 2가지씩 바꾸니까 6가지나 돼!" },
        { who: "minseo", text: "식으로는 $3 \\times 2 = 6$이야." },
      ],
    },
    {
      scene: "home",
      actors: [{ who: "junho", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "junho", text: "6일 내내 다르게 입겠다." },
        { who: "pago", text: "한 벌만 고르면 $3 + 2$, 위아래를\u00a0짝지으면 $3 \\times 2$예요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "M2CountingOutfits" },
    tex: "\\begin{gathered} (\\text{A 또는 B}) = m + n \\\\ (\\text{A와 B가 동시에}) = m \\times n \\end{gathered}",
    line: "겹치지 않는 '또는'은 더하고, 각각에 대해 또 고르는 '동시에'는 곱해요.",
  },
};

export default lesson;
