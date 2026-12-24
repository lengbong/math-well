/**
 * 확률의 뜻 — 중2 확률.
 * 상대도수가 가까워지는 값 → (사건이 일어나는 경우의 수) ÷ (모든 경우의 수) → "똑같이 일어난다"는 조건 → 0 이상 1 이하.
 * 위젯: SampleSpaceGrid(두 주사위·두 동전의 경우의 표, 실험 포함), ChanceSpinner(회전판 실험, 초6 위젯 재사용)
 * 움직이는 그림: M2ProbabilitySumPiles(두 주사위의 36칸을 같은 합끼리 쌓으면 높이가 1, 2, …, 6, …, 2, 1칸 —
 * 합은 11가지여도 똑같이 나오지 않는다. 합이 7일 확률 6/36, 합이 2일 확률 1/36). 만화의 보드게임, 도입 위젯(합을 적은 표), 그림이 같은 표를 쓴다.
 */
import type { Lesson } from "@/content/types";
import type { SampleSpaceGridState } from "@/widgets/SampleSpaceGrid";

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
  conceptId: "m2-probability",

  hook: {
    title: "어느 수에 걸까?",
    comic: [
      {
        scene: "home",
        narration: "주사위 두 개로 하는 보드게임",
        actors: [{ who: "minseo", mood: "happy" }, { who: "doyun", mood: "happy" }],
        prop: { item: "dice", count: 2 },
        lines: [{ who: "minseo", text: "던지기 전에 두 눈의 합을 맞히면 한\u00a0번 더 던진대." }],
      },
      {
        scene: "home",
        actors: [{ who: "doyun", mood: "neutral", pose: "point" }, { who: "minseo", mood: "neutral", pose: "think" }],
        lines: [
          { who: "doyun", text: "합은 2부터 12까지 11가지니까 다 똑같아. 난\u00a012!" },
          { who: "minseo", text: "똑같을까? 12는 둘\u00a0다 6이어야만 나와." },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "junho", mood: "thinking", pose: "think" }, { who: "doyun", mood: "neutral" }],
        lines: [{ who: "junho", text: "그럼 난 어디에 걸지? 합마다 나오는 정도가 다를까?" }],
      },
    ],
    md: "아래에서 **100번**, **1000번**을 눌러 실제로 던져 보세요. 칸마다 나온 횟수가 적혀요.",
    widget: {
      widget: "SampleSpaceGrid",
      params: { cellLabel: "sum", run: true, headerSelect: false },
    },
  },

  steps: [
    {
      id: "frequency",
      title: "많이 해 보면 가까워지는 값",
      blocks: [
        {
          type: "text",
          md: "똑같은 크기의 4칸 중 분홍이 1칸인 회전판이에요. 한 번 돌려서는 무엇이 나올지 알 수 없어요. 하지만 **100번**을 여러 번 눌러 보면, 분홍이 나온 **상대도수**(나온 횟수 ÷ 돌린 횟수)가 어떤 값 근처로 모여요.",
        },
        {
          type: "widget",
          widget: "ChanceSpinner",
          params: {
            items: [
              { name: "분홍", count: 1 },
              { name: "파랑", count: 3 },
            ],
            targetSelectable: false,
          },
          caption: "돌린 횟수가 늘어날수록 '실험' 표시(▼)는 어디로 다가가나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "이 회전판을 아주 많이 돌리면, 분홍이 나온 상대도수는 어떤 값에 가까워질까요?",
            choices: ["$\\frac{1}{2}$", "$\\frac{1}{3}$", "$\\frac{1}{4}$", "돌릴 때마다 달라서 알 수 없어요"],
            answer: 2,
            hints: ["회전판 전체에서 분홍 칸이 차지하는 몫을 생각해요."],
            explain: "크기가 같은 4칸 중 분홍은 1칸이에요. 많이 돌릴수록 분홍이 나온 상대도수는 $\\frac{1}{4} = 0.25$에 가까워져요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "확률",
          md: "같은 조건에서 실험이나 관찰을 여러 번 되풀이할 때, 어떤 사건이 일어나는 **상대도수가 일정한 값에 가까워지면** 이 값을 그 사건이 일어날 **확률**이라고 해요.",
        },
      ],
    },
    {
      id: "counting",
      title: "던져 보지 않고 확률 구하기",
      blocks: [
        {
          type: "text",
          md: "수천 번 던지지 않고도 확률을 알 수 있어요. 주사위 두 개를 던지면 36칸이 **모두 똑같은 정도로** 나와요. 그러니 어떤 사건이 차지하는 칸이 전체의 얼마만큼인지만 세면 돼요. 칸을 칠해 보세요.",
        },
        {
          type: "widget",
          widget: "SampleSpaceGrid",
          params: { labelChoices: ["pair", "sum"], cellLabel: "sum" },
          caption: "합이 7인 칸을 모두 칠해 보세요. 확률은 얼마인가요? 합이 2인 칸은요?",
        },
        { type: "anim", anim: "M2ProbabilitySumPiles", caption: "36칸을 같은 합끼리 쌓으면 합마다 높이가 어떻게 다른지 보세요." },
        {
          type: "check",
          key: "counting.see",
          question: {
            kind: "choice",
            prompt: "두 눈의 수의 **차**는 0, 1, 2, 3, 4, 5의 6가지예요. 주사위 두 개를 던질 때 차가 **5**일 확률은 얼마일까요?",
            choices: ["$\\frac{1}{6}$", "$\\frac{1}{36}$", "$\\frac{2}{36}$", "$\\frac{5}{36}$"],
            answer: 2,
            hints: ["가짓수 6으로 나누면 안 돼요. 똑같이 나오는 것은 36칸이에요.", "차가 5가 되는 칸을 모두 찾아보세요. 어느 주사위가 6인지도 따져요."],
            explain: "차가 5인 칸은 (1, 6)과 (6, 1)의 2칸이에요. 36칸은 똑같이 나오니 확률은 $\\frac{2}{36}$예요. 차가 6가지라고 해서 $\\frac{1}{6}$씩인 것은 아니에요.",
          },
        },
        {
          type: "text",
          md: "이렇게 칸을 세어 나누는 것을 식으로 쓰면 이래요.",
        },
        {
          type: "math",
          tex: "p = \\frac{(\\text{사건 A가 일어나는 경우의 수})}{(\\text{모든 경우의 수})} = \\frac{a}{n}",
        },
        {
          type: "check",
          key: "counting.3",
          question: {
            kind: "numeric",
            prompt: "서로 다른 주사위 두 개를 동시에 던질 때, 두 눈의 수의 합이 **8**일 확률을 구해 보세요. (분수로 써도 돼요. 예: 1/6)",
            answer: 5 / 36,
            hints: ["모든 경우의 수는 $6 \\times 6$이에요.", "합이 8인 경우를 (2, 6)부터 차례로 찾아 세어 보세요. 위 표에 칠해 봐도 좋아요."],
            explain: "모든 경우의 수는 36이에요. 합이 8인 경우는 (2, 6), (3, 5), (4, 4), (5, 3), (6, 2)의 5가지예요. 그래서 확률은 $\\frac{5}{36}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "어떤 실험에서 일어나는 모든 경우의 수가 $n$이고 **각 경우가 일어날 가능성이 모두 같을 때**, 사건 A가 일어나는 경우의 수가 $a$이면 사건 A가 일어날 확률은 $p = \\frac{a}{n}$이에요.\n합이 7인 칸은 6칸, 합이 2인 칸은 1칸이니, 합이 7일 확률은 합이 2일 확률의 6배예요.",
        },
      ],
    },
    {
      id: "equally-likely",
      title: "'똑같이 일어난다'가 빠지면",
      blocks: [
        {
          type: "text",
          md: "동전 두 개를 던져요. 지호는 이렇게 말해요. \"앞면이 2개, 1개, 0개 나오는 3가지 경우가 있으니까, 앞면이 1개 나올 확률은 $\\frac{1}{3}$이야.\"\n칸을 칠하고 **1000번**을 눌러 지호의 말이 맞는지 확인해 보세요.",
        },
        {
          type: "widget",
          widget: "SampleSpaceGrid",
          params: {
            rows: ["앞", "뒤"],
            cols: ["앞", "뒤"],
            rowName: "동전 A",
            colName: "동전 B",
            cellLabel: "concat",
            run: true,
            headerSelect: false,
          },
          caption: "앞면이 1개인 칸은 몇 칸인가요? 실험의 상대도수는 1/3과 1/2 중 어디에 가깝나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "서로 다른 동전 두 개를 동시에 던질 때, **앞면이 한 개만** 나올 확률은 얼마일까요?",
            choices: ["$\\frac{1}{4}$", "$\\frac{1}{3}$", "$\\frac{1}{2}$", "$\\frac{2}{3}$"],
            answer: 2,
            hints: ["모든 경우는 (앞, 앞), (앞, 뒤), (뒤, 앞), (뒤, 뒤)예요.", "이 가운데 앞면이 한 개인 경우를 세어 보세요."],
            explain: "똑같이 일어나는 경우는 (앞, 앞), (앞, 뒤), (뒤, 앞), (뒤, 뒤)의 4가지예요. 앞면이 한 개인 경우는 (앞, 뒤), (뒤, 앞)의 2가지이니 확률은 $\\frac{2}{4} = \\frac{1}{2}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "'앞면 2개, 1개, 0개'는 3가지이지만 **똑같은 정도로 일어나지 않아요**. 앞면 1개는 두 칸을 차지하니까요. $\\frac{a}{n}$으로 확률을 구할 때는 반드시 **각 경우가 일어날 가능성이 같은지** 먼저 확인해요.",
        },
      ],
    },
    {
      id: "zero-one",
      title: "확률은 0부터 1까지",
      blocks: [
        {
          type: "text",
          md: "칠할 수 있는 칸은 가장 적으면 0칸, 가장 많으면 36칸 전부예요. 그러면 확률은 어떤 범위의 수가 될까요? 한 칸도 칠하지 않을 때와 모두 칠할 때의 확률을 확인해 보세요.",
        },
        {
          type: "widget",
          widget: "SampleSpaceGrid",
          params: { cellLabel: "sum" },
          caption: "줄 머리의 수를 누르면 한 줄이 통째로 칠해져요. 확률이 1보다 커지게 만들 수 있나요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "서로 다른 주사위 두 개를 던질 때, 두 눈의 수의 합이 **13**일 확률을 구해 보세요.",
            answer: 0,
            hints: ["두 눈의 수의 합은 가장 클 때 얼마인가요?"],
            explain: "두 눈의 수의 합은 가장 커도 $6 + 6 = 12$예요. 합이 13인 경우는 0가지이니 확률은 $\\frac{0}{36} = 0$이에요. 절대로 일어나지 않는 사건의 확률은 0이에요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "서로 다른 주사위 두 개를 던질 때, 두 눈의 수의 합이 **12 이하**일 확률을 구해 보세요.",
            answer: 1,
            hints: ["36칸 가운데 합이 12 이하가 아닌 칸이 있나요?"],
            explain: "36가지 경우 모두 합이 12 이하예요. 확률은 $\\frac{36}{36} = 1$이에요. 반드시 일어나는 사건의 확률은 1이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "확률의 성질",
          md: `- 어떤 사건이 일어날 확률을 $p$라고 하면 $0 \\le p \\le 1$이에요.
- **절대로 일어나지 않는** 사건의 확률은 0이에요.
- **반드시 일어나는** 사건의 확률은 1이에요.`,
        },
      ],
    },
    {
      id: "use",
      title: "여러 장면에서 확률 구하기",
      blocks: [
        {
          type: "text",
          md: "주사위가 아니어도 방법은 같아요. ① 모든 경우의 수를 세고(똑같이 일어나는지 확인), ② 사건이 일어나는 경우의 수를 세고, ③ 나눠요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "모양과 크기가 같은 빨간 공 3개와 파란 공 5개가 든 주머니에서 공 한 개를 꺼낼 때, **빨간 공**이 나올 확률을 구해 보세요.",
            answer: 3 / 8,
            hints: ["공은 모두 몇 개인가요? 공 하나하나가 꺼내질 가능성은 같아요."],
            explain: "공은 모두 $3 + 5 = 8$개이고 그중 빨간 공은 3개예요. 확률은 $\\frac{3}{8}$이에요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "서로 다른 주사위 A, B를 던질 때 **두 눈의 수가 서로 같은** 칸을 모두 칠해서, 그 확률을 구해 보세요.",
            widget: "SampleSpaceGrid",
            params: { headerSelect: false },
            goal: (s) => {
              const g = grid(s);
              return !!g && sameSet(g.a, diceCells((x, y) => x === y));
            },
            hints: ["(1, 1)처럼 두 눈이 같은 칸은 표의 어디에 늘어서 있나요?"],
            explain: "두 눈의 수가 같은 경우는 (1, 1), (2, 2), (3, 3), (4, 4), (5, 5), (6, 6)의 6가지예요. 확률은 $\\frac{6}{36} = \\frac{1}{6}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "history",
          title: "편지에서 시작된 확률",
          md: "확률을 수학으로 다루기 시작한 계기 가운데 하나는 놀이였어요. 1654년 프랑스의 수학자 파스칼과 페르마는 '도중에 멈춘 내기의 판돈을 어떻게 나누어야 공평한가'라는 문제를 두고 편지를 주고받았고, 이 편지들은 확률론의 출발점으로 꼽혀요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-not-guaranteed",
      question: "확률이 1/6이면 여섯 번 던지면 꼭 한 번은 나와요?",
      answer: [
        {
          type: "text",
          md: "아니에요. 여섯 번 던져서 한 번도 안 나올 수도, 세 번 나올 수도 있어요. 확률 $\\frac{1}{6}$은 '6번 중 꼭 1번'이라는 약속이 아니라, **아주 많이 던지면 전체의 6분의 1쯤 나온다**는 뜻이에요.",
        },
      ],
      children: [
        {
          id: "why-useful",
          question: "한 번의 결과도 못 맞히는데 확률이 무슨 쓸모예요?",
          answer: [
            {
              type: "text",
              md: "한 번은 못 맞혀도 **여러 번의 결과는 꽤 정확히** 내다볼 수 있어요. 보험 회사는 한 사람에게 사고가 날지는 모르지만, 수많은 가입자 가운데 사고가 나는 비율은 어림할 수 있어요. 일기 예보의 '비 올 확률'도, 어느 쪽이 유리한 선택인지 견주는 데 쓰여요.",
            },
          ],
          children: [
            {
              id: "why-relative-frequency",
              question: "상대도수가 무엇이었죠?",
              answer: [
                {
                  type: "text",
                  md: "전체 횟수에 대한 그 사건이 일어난 횟수의 비율이에요. 600번 던져 1의 눈이 96번 나왔다면 상대도수는 $\\frac{96}{600} = 0.16$이에요. 횟수가 달라도 견줄 수 있게 해 주는 값이에요.",
                },
              ],
              leadsTo: "m1-relative-frequency",
            },
          ],
        },
      ],
    },
    {
      id: "why-equally-likely",
      question: "왜 '각 경우가 똑같이 일어난다'는 조건이 꼭 필요해요?",
      answer: [
        {
          type: "text",
          md: "이 조건이 없으면 이상한 답이 나와요. 복권은 '당첨된다, 안 된다'의 2가지 경우뿐이지만 당첨될 확률이 $\\frac{1}{2}$은 아니에요. 두 경우가 일어나는 정도가 전혀 다르기 때문이에요. 경우의 수로 나누는 계산은 **칸의 크기가 모두 같을 때만** 전체에서 차지하는 몫과 같아져요.",
        },
      ],
      children: [
        {
          id: "why-how-know",
          question: "똑같이 일어나는지는 어떻게 알아요?",
          answer: [
            {
              type: "text",
              md: "주사위나 동전처럼 **모양이 고르게 생긴 것**은 어느 면이 특별히 잘 나올 까닭이 없으니 똑같다고 봐요. 윷가락처럼 한쪽은 둥글고 한쪽은 평평한 것은 그렇게 볼 수 없어요. 이럴 때는 실제로 여러 번 던져 얻은 상대도수로 확률을 어림해요.",
            },
          ],
          leadsTo: "e6-possibility",
        },
      ],
    },
    {
      id: "why-at-most-one",
      question: "확률은 왜 1보다 클 수 없어요?",
      answer: [
        {
          type: "text",
          md: "사건이 일어나는 경우는 모든 경우 가운데 **일부**예요. 36칸짜리 표에서 37칸을 칠할 수는 없어요. 분자 $a$가 분모 $n$보다 클 수 없으니 $\\frac{a}{n}$은 1 이하예요. 같은 까닭으로 칠한 칸이 0칸보다 적을 수 없으니 0 이상이에요.",
        },
      ],
      children: [
        {
          id: "why-percent",
          question: "'비 올 확률 70 %'처럼 백분율로 말해도 돼요?",
          answer: [
            {
              type: "text",
              md: "돼요. 확률은 비율이라서 분수, 소수, 백분율로 모두 나타낼 수 있어요. $\\frac{7}{10} = 0.7 = 70\\,\\%$는 같은 확률이에요. 확률 1은 100 %, 확률 0은 0 %예요.",
            },
          ],
          leadsTo: "e6-percent",
        },
      ],
    },
    {
      id: "why-ordered",
      question: "합이 3인 건 '1과 2' 한 가지인데, 왜 (1, 2)와 (2, 1)을 따로 세요?",
      answer: [
        {
          type: "text",
          md: "따로 세지 않으면 실험과 맞지 않아요. 맨 위 표에서 1000번을 던져 보면 합이 3인 횟수가 합이 2인 횟수의 **2배쯤** 나와요. 합이 2는 (1, 1) 한 칸뿐이지만 합이 3은 (1, 2), (2, 1) 두 칸이기 때문이에요. 두 주사위를 구별해서 센 36칸이라야 모든 칸이 똑같이 일어나요.",
        },
      ],
      children: [
        {
          id: "why-count-first",
          question: "36가지는 어떻게 센 거예요?",
          answer: [
            {
              type: "text",
              md: "주사위 A의 눈 6가지 **각각에 대해** 주사위 B의 눈이 6가지예요. 곱의 법칙으로 $6 \\times 6 = 36$가지예요.",
            },
          ],
          leadsTo: "m2-counting",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "multiple-of-three",
      title: "3의 배수 카드",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "1부터 10까지의 자연수가 하나씩 적힌 카드 10장 중에서 한 장을 뽑을 때, **3의 배수**가 나올 확률을 구해 보세요.",
        answer: 3 / 10,
        hints: ["1부터 10까지에서 3의 배수를 모두 적어 보세요."],
        explain: "모든 경우의 수는 10이고, 3의 배수는 3, 6, 9의 3가지예요. 확률은 $\\frac{3}{10}$이에요.",
      },
    },
    {
      id: "no-red-ball",
      title: "없는 공 꺼내기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "흰 공 4개와 검은 공 6개가 든 주머니에서 공 한 개를 꺼낼 때, **빨간 공**이 나올 확률은 얼마일까요?",
        choices: ["0", "$\\frac{1}{10}$", "$\\frac{1}{2}$", "1"],
        answer: 0,
        hints: ["주머니 안에 빨간 공이 있나요?"],
        explain: "주머니에 빨간 공이 없으니 빨간 공이 나오는 경우는 0가지예요. 절대로 일어나지 않는 사건의 확률은 0이에요.",
      },
    },
    {
      id: "sum-at-most-five",
      title: "합이 5 이하",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "서로 다른 주사위 두 개를 동시에 던질 때, 두 눈의 수의 합이 **5 이하**일 확률을 구해 보세요.",
        answer: 5 / 18,
        hints: ["합이 2, 3, 4, 5인 경우를 각각 세어 보세요.", "합이 2인 경우는 1가지, 합이 3인 경우는 2가지예요. 이어서 세어 봐요."],
        explain: "합이 2인 경우 1가지, 3인 경우 2가지, 4인 경우 3가지, 5인 경우 4가지로 모두 $1 + 2 + 3 + 4 = 10$가지예요. 확률은 $\\frac{10}{36} = \\frac{5}{18}$이에요.",
      },
    },
    {
      id: "product-twelve",
      title: "곱이 12인 칸",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "서로 다른 주사위 A, B를 던질 때 **두 눈의 수의 곱이 12**인 칸을 빠짐없이 칠해 보세요. 확률은 얼마가 되나요?",
        widget: "SampleSpaceGrid",
        params: { headerSelect: false },
        goal: (s) => {
          const g = grid(s);
          return !!g && sameSet(g.a, diceCells((x, y) => x * y === 12));
        },
        hints: ["곱해서 12가 되는 두 수를 찾아요. 단, 둘 다 6 이하여야 해요.", "(2, 6)을 찾았다면 순서를 바꾼 것도 있어요."],
        explain: "곱이 12인 경우는 (2, 6), (3, 4), (4, 3), (6, 2)의 4가지예요. 확률은 $\\frac{4}{36} = \\frac{1}{9}$이에요.",
      },
    },
    {
      id: "three-coins",
      title: "동전 세 개",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "서로 다른 동전 세 개를 동시에 던질 때, **앞면이 정확히 2개** 나올 확률을 구해 보세요.",
        answer: 3 / 8,
        hints: ["모든 경우의 수는 $2 \\times 2 \\times 2$예요.", "뒷면이 나오는 동전이 어느 것인지로 경우를 나눠 보세요."],
        explain: "모든 경우의 수는 $2 \\times 2 \\times 2 = 8$이에요. 앞면이 2개인 경우는 (앞, 앞, 뒤), (앞, 뒤, 앞), (뒤, 앞, 앞)의 3가지예요. 확률은 $\\frac{3}{8}$이에요.",
      },
    },
    {
      id: "sum-multiple-of-four",
      title: "합이 4의 배수",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "서로 다른 주사위 A, B를 던질 때 **두 눈의 수의 합이 4의 배수**인 칸을 빠짐없이 칠해 보세요. 확률을 기약분수로 말할 수 있나요?",
        widget: "SampleSpaceGrid",
        params: { headerSelect: false },
        goal: (s) => {
          const g = grid(s);
          return !!g && sameSet(g.a, diceCells((x, y) => (x + y) % 4 === 0));
        },
        hints: ["합은 2부터 12까지예요. 이 가운데 4의 배수는 무엇인가요?", "합이 4인 칸, 8인 칸, 12인 칸을 차례로 칠해요."],
        explain: "합이 4의 배수인 경우는 합이 4인 3가지, 합이 8인 5가지, 합이 12인 1가지예요. 세 사건은 동시에 일어나지 않으니 $3 + 5 + 1 = 9$가지이고, 확률은 $\\frac{9}{36} = \\frac{1}{4}$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "home",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "minseo", mood: "happy" }],
      lines: [
        { who: "doyun", text: "12인 칸은 36칸 중 1칸뿐이네. 다 똑같은 게 아니었어." },
        { who: "minseo", text: "7인 칸은 6칸이야. 12보다 6배나 잘 나와." },
      ],
    },
    {
      scene: "home",
      actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "junho", text: "좋아, 다음 판엔 7이다!" },
        { who: "pago", text: "똑같이 나오는 건 36칸이에요. 그 칸을 세어서 나눠요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "M2ProbabilitySumPiles" },
    tex: "\\begin{gathered} p = \\frac{a}{n} \\\\ 0 \\le p \\le 1 \\end{gathered}",
    line: "모든 경우가 똑같이 일어날 때, 사건의 경우의 수를 모든 경우의 수로 나눠요.",
  },
};

export default lesson;
