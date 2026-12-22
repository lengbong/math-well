/**
 * 규칙과 대응(기초 다지기, 초5 내용).
 * 탁자·나이·막대 그림을 키우며 대응표를 채우고, □와 ○를 쓴 식으로 대응 관계를 세워 확인한다.
 * 위젯: CorrespondenceBuilder
 * 움직이는 그림: E6JoinedTables(도입의 탁자 — 붙일 때마다 맞닿는 쪽 의자 2개가 빠져 2개씩만 는다.
 * 남는 의자는 탁자마다 위아래 2개와 양 끝 2개, 그래서 ○ = □ × 2 + 2이고 탁자 9개면 20명).
 */
import type { Lesson } from "@/content/types";
import type { CorrespondenceBuilderState } from "@/widgets/CorrespondenceBuilder";

const cb = (s: unknown): CorrespondenceBuilderState | null =>
  s && typeof s === "object" && "ruleCorrect" in s && "visited" in s ? (s as CorrespondenceBuilderState) : null;
const found = (s: unknown) => {
  const st = cb(s);
  return !!st && st.ruleCorrect && st.visited.length >= 3;
};

const lesson: Lesson = {
  conceptId: "e6-correspondence",

  hook: {
    title: "탁자를 이어 붙이면 몇 명이 앉을까?",
    comic: [
      {
        scene: "classroom",
        narration: "미술 시간, 탁자를 잇는 날",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "minseo", mood: "neutral" }],
        lines: [
          { who: "doyun", text: "탁자를 한 줄로 길게 이어 붙여서 다 같이 앉자." },
          { who: "minseo", text: "네모난 탁자 하나에는 4명이 앉을 수 있어." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "minseo", mood: "proud", pose: "point" }, { who: "doyun", mood: "surprised" }],
        lines: [
          { who: "minseo", text: "우리 반은 20명이니까 $20 \\div 4 = 5$,\n탁자 5개면 딱 맞아." },
          { who: "doyun", text: "두 개를 붙여 봤는데 6명밖에 못 앉던데?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "minseo", mood: "worried" }],
        lines: [{ who: "harin", text: "왜 8명이 아니지? 한\u00a0줄로 붙인 탁자에 20명이 앉으려면 몇\u00a0개가 필요해?" }],
      },
    ],
    md: "아래에서 탁자 수를 바꿔 보며, 탁자를 하나 붙일 때마다 의자가 몇 개씩 늘어나는지 세어 보세요.",
    widget: { widget: "CorrespondenceBuilder", params: { scene: "joined", guess: false } },
  },

  steps: [
    {
      id: "change-together",
      title: "함께 변하는 두 양",
      blocks: [
        {
          type: "widget",
          widget: "CorrespondenceBuilder",
          params: { scene: "tables", guess: false },
          caption: "+ 버튼으로 탁자를 하나씩 늘려 보세요. 의자는 몇 개씩 늘어나나요? 아래 표에 무엇이 쌓이나요?",
        },
        {
          type: "text",
          md: "이번에는 탁자를 붙이지 않고 **따로따로** 놓았어요. 탁자마다 파란 의자가 4개씩 둘러 놓여 있어요. 탁자 수를 바꿀 때마다 아래 표에 '탁자 수 → 의자 수'가 한 칸씩 채워져요. 이런 표를 **대응표**라고 해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "탁자를 따로따로 놓을 때, 탁자가 5개면 의자는 몇 개일까요?",
            answer: 20,
            unit: "개",
            hints: ["표에서 탁자 수와 의자 수 사이의 규칙을 찾아보세요.", "의자 수는 탁자 수의 몇 배인가요?"],
            explain: "탁자 하나에 의자가 4개씩이니, 의자 수는 늘 탁자 수의 4배예요. 탁자 5개면 $5 \\times 4 = 20$(개)예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "대응 관계",
          md: "탁자 수가 변하면 의자 수도 **일정한 규칙에 따라** 함께 변해요. 이렇게 한 양이 변할 때 다른 양이 그에 따라 정해지는 관계를 **대응 관계**라고 해요.",
        },
      ],
    },
    {
      id: "rule-as-formula",
      title: "규칙을 식으로 나타내기",
      blocks: [
        {
          type: "check",
          // 그림(퍼즐)이 글보다 먼저 오게 옮겼다. 기록 키는 옛 자리 그대로
          key: "rule-as-formula.1",
          question: {
            kind: "puzzle",
            prompt: "탁자 수를 **□**, 의자 수를 **○**라고 해요. 표를 **세 칸 이상** 채우고, 아래에서 '○ = □ …' 식을 만들어 모든 칸에 ✓가 붙게 해 보세요.",
            widget: "CorrespondenceBuilder",
            params: { scene: "tables" },
            goal: found,
            hints: ["탁자 수에 어떤 계산을 하면 의자 수가 될까요?", "탁자 1개 → 의자 4개, 2개 → 8개, 3개 → 12개. 더하기일까요, 곱하기일까요?"],
            explain: "의자 수는 탁자 수의 4배이니 **○ = □ × 4**예요. 거꾸로 탁자 수는 의자 수를 4로 나눈 것이니 **□ = ○ ÷ 4**라고 써도 같은 관계예요.",
          },
        },
        {
          type: "text",
          md: "이렇게 기호를 쓰면 탁자가 몇 개든 한 줄의 식으로 쓸 수 있어요. 식으로 계산한 값이 표의 값과 같으면 ✓, 다르면 ✗가 붙어요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "두 양 사이의 대응 관계는 □, ○, △, ☆ 같은 **기호를 써서 식으로** 나타낼 수 있어요. 기호마다 무엇을 나타내는지 먼저 정해 두어요. 예: □는 탁자 수, ○는 의자 수.",
        },
      ],
    },
    {
      id: "age-rule",
      title: "더하기 규칙도 있어요",
      blocks: [
        {
          type: "widget",
          widget: "CorrespondenceBuilder",
          params: { scene: "candles" },
          caption: "내 나이를 바꾸면 언니의 초는 몇 개가 되나요? 첫 칸(1살 → 4살)만 보면 '× 4'일 수도 있어 보여요. 다른 칸에서도 맞나요?",
        },
        {
          type: "text",
          md: "언니는 나보다 3살 많아요. 그림에서 언니 케이크의 초는 늘 내 초보다 **3개 더** 많아요. 내 나이(□)가 1 늘면 언니 나이(○)도 1 늘어요. 표를 채우고 식도 세워 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "내 나이를 □, 언니 나이를 ○라고 할 때, 두 양 사이의 대응 관계를 바르게 나타낸 식은 무엇일까요?",
            choices: ["○ = □ + 3", "○ = □ × 3", "□ = ○ + 3", "○ = □ × 4"],
            answer: 0,
            hints: ["내가 1살 늘 때 언니는 몇 살 늘어나나요?", "언니는 늘 나보다 3살 많아요. 몇 배가 아니라 몇 살 '더'예요."],
            explain: "언니 나이는 내 나이보다 늘 3 많으니 **○ = □ + 3**이에요. 내 나이로 보면 **□ = ○ − 3**이라고 써도 같아요. 1살 → 4살만 보면 × 4 같지만, 2살 → 5살에서 × 4가 맞지 않아요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "표의 **한 칸만 보고** 규칙을 정하면 틀리기 쉬워요. 1 → 4는 '× 4'일 수도, '+ 3'일 수도 있어요. 여러 칸에서 맞는지 꼭 확인해요.",
        },
      ],
    },
    {
      id: "joined-tables",
      title: "이어 붙인 탁자의 규칙",
      blocks: [
        {
          type: "widget",
          widget: "CorrespondenceBuilder",
          params: { scene: "joined" },
          caption: "탁자를 늘려 보세요. 파란 의자와 주황 의자는 각각 몇 개씩 늘어나나요?",
        },
        {
          type: "anim",
          anim: "E6JoinedTables",
          caption: "탁자를 하나씩 이어 붙여요. 붙일 때마다 어떤 의자가 빠지고, 어떤 의자가 남는지 보세요.",
        },
        {
          type: "check",
          key: "joined-tables.2",
          question: {
            kind: "numeric",
            prompt: "탁자를 한 줄로 이어 붙일 때, 탁자가 10개면 의자는 몇 개일까요?",
            answer: 22,
            unit: "개",
            hints: ["탁자 하나마다 위아래로 의자가 몇 개씩 있나요?", "위아래 의자에 양 끝 의자 2개를 더해요."],
            explain: "탁자마다 위아래로 2개씩이니 $10 \\times 2 = 20$(개), 양 끝에 2개를 더해 $20 + 2 = 22$(개)예요. 식으로는 **○ = □ × 2 + 2**예요. 그래서 도입의 20명은 □ × 2 + 2 = 20이 되는 □, 곧 탁자 9개면 모두 앉을 수 있어요.",
          },
        },
        {
          type: "text",
          md: "탁자를 이어 붙이면 붙는 곳의 의자 자리가 사라져요. **파란 의자는 탁자마다 위아래 2개씩**, **주황 의자는 양 끝에 늘 2개**라서 계산을 두 번 해요. 이 단계 맨 위 판에서 '한 번 더 계산'을 켜고, 방금 찾은 식 **○ = □ × 2 + 2**가 표의 모든 칸에 맞는지 확인해 보세요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "규칙은 표의 수만 보고 짐작할 수도 있지만, **그림에서 까닭을 찾으면** 확실해져요. '탁자마다 2개 + 양 끝 2개'처럼 까닭을 알면 표에 없는 100개도 바로 계산할 수 있어요.",
        },
      ],
    },
    {
      id: "rule-machine",
      title: "규칙 상자의 비밀",
      blocks: [
        {
          type: "check",
          // 그림(퍼즐)이 글보다 먼저 오게 옮겼다. 기록 키는 옛 자리 그대로
          key: "rule-machine.1",
          question: {
            kind: "puzzle",
            prompt: "수를 넣으면 감춰진 규칙에 따라 다른 수가 나오는 상자예요. 수를 **세 개 이상** 넣어 대응표를 채우고, 모든 칸에 ✓가 붙는 식을 찾아보세요.",
            widget: "CorrespondenceBuilder",
            params: { scene: "machine", rule: { op1: "×", k: 3, op2: "-", c: 1 } },
            goal: found,
            hints: [
              "넣는 수가 1씩 커질 때 나오는 수는 얼마씩 커지나요?",
              "3씩 커진다면 '× 3'이 들어 있을 거예요. 그다음 무엇을 더하거나 빼야 할까요?",
            ],
            explain: "넣는 수가 1 커질 때마다 나오는 수는 3씩 커지니 □ × 3이 들어 있어요. 1을 넣으면 2가 나오는데 $1 \\times 3 = 3$이니 1을 빼야 해요. 그래서 규칙은 **○ = □ × 3 − 1**이에요.",
          },
        },
        {
          type: "text",
          md: "규칙이 감춰져 있어도, 수를 여러 개 넣어 보고 대응표를 채우면 규칙을 알아낼 수 있어요. 넣는 수가 1씩 커질 때 나오는 수가 얼마씩 커지는지가 실마리예요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "대응 관계를 식으로 나타내면 **어떤 □에 대해서도 ○를 바로 구할 수 있어요.** 넣는 수가 50이어도 $50 \\times 3 - 1 = 149$처럼 상자를 돌려 보지 않고 알 수 있어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-symbols",
      question: "왜 □, ○ 같은 기호를 써요?",
      answer: [
        {
          type: "text",
          md: "탁자 수는 1개일 수도, 7개일 수도 있어요. **변하는 수를 하나의 기호로** 나타내면, '탁자가 1개일 때, 2개일 때, …'를 일일이 말하지 않고 한 줄의 식으로 모두 말할 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-reverse",
          question: "○ = □ × 4 대신 □ = ○ ÷ 4라고 써도 돼요?",
          answer: [
            {
              type: "text",
              md: "돼요. 둘은 **같은 대응 관계**를 다른 쪽에서 본 식이에요. 탁자 수를 알 때는 ○ = □ × 4가, 의자 수를 알 때는 □ = ○ ÷ 4가 쓰기 편해요.",
            },
          ],
          children: [
            {
              id: "why-multiple",
              question: "탁자를 따로 놓으면 의자 수는 왜 늘 4의 배수예요?",
              answer: [
                {
                  type: "text",
                  md: "○ = □ × 4이니 의자 수는 늘 '어떤 자연수 × 4'예요. 4를 몇 배 한 수가 바로 **4의 배수**예요. 그래서 의자가 18개가 되는 일은 없어요. 18은 4의 배수가 아니니까요.",
                },
              ],
              leadsTo: "e6-divisors-multiples",
            },
          ],
        },
      ],
    },
    {
      id: "why-check-many",
      question: "표의 한두 칸만 맞으면 규칙을 찾은 거 아니에요?",
      answer: [
        {
          type: "text",
          md: "아니에요. 1 → 4는 '× 4'에도, '+ 3'에도 맞아요. 한 칸에 맞는 식은 여러 개라서 **여러 칸에서 함께 맞는지** 확인해야 해요.",
        },
      ],
      children: [
        {
          id: "why-how-many",
          question: "그럼 몇 칸을 확인하면 확실해요?",
          answer: [
            {
              type: "text",
              md: "칸을 아무리 많이 확인해도 표 밖의 수까지 장담하기는 어려워요. 그래서 **상황에서 까닭을 찾는 것**이 중요해요. '탁자 하나에 의자가 4개씩'이라는 까닭을 알면, 탁자가 몇 개든 ○ = □ × 4라고 확신할 수 있어요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-joined",
      question: "탁자를 이어 붙이면 왜 4배가 아니에요?",
      answer: [
        {
          type: "text",
          md: "탁자 두 개를 붙이면 맞닿은 쪽에 의자를 놓을 수 없어요. 붙일 때마다 의자 자리가 2개씩 사라지는 셈이에요. 그래서 탁자가 하나 늘 때 의자는 4개가 아니라 **2개씩만** 늘어요.",
        },
      ],
      children: [
        {
          id: "why-plus-two",
          question: "□ × 2 + 2에서 '+ 2'는 어디에서 나와요?",
          answer: [
            {
              type: "text",
              md: "줄의 **양 끝**, 그림의 주황 의자예요. 탁자마다 위와 아래에 파란 의자가 하나씩 있어서 □ × 2이고, 줄의 맨 왼쪽과 맨 오른쪽에 주황 의자가 하나씩 더 있어서 + 2예요. 탁자가 몇 개든 끝은 늘 두 곳뿐이에요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-not-always",
      question: "두 양이 함께 변하면 늘 식으로 나타낼 수 있어요?",
      answer: [
        {
          type: "text",
          md: "아니에요. 나이가 들면 키도 크지만, 키를 나이로 딱 정하는 식은 없어요. 같은 나이여도 키는 사람마다 달라요. 한 양이 정해지면 다른 양이 **규칙에 따라 하나로 정해질 때** 대응 관계를 식으로 나타낼 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-later",
          question: "이런 대응 관계는 나중에 어디에서 또 배워요?",
          answer: [
            {
              type: "text",
              md: "6학년의 비례식, 중학교의 **함수**로 이어져요. 중학교에서는 □, ○ 대신 문자를 쓰고, 대응 관계를 그래프로도 그려요. 지금 만든 대응표가 그 첫걸음이에요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "tricycle",
      title: "세발자전거 바퀴",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "세발자전거 수를 □, 바퀴 수를 ○라고 하면 ○ = □ × 3이에요. 세발자전거가 7대이면 바퀴는 몇 개일까요?",
        answer: 21,
        unit: "개",
        hints: ["식의 □ 자리에 7을 넣어요."],
        explain: "○ = 7 × 3 = 21이니 바퀴는 21개예요.",
      },
    },
    {
      id: "read-table",
      title: "표 보고 식 세우기",
      level: 1,
      question: {
        kind: "choice",
        prompt: `□와 ○ 사이의 대응표예요.
□: 1, 2, 3, 4
○: 6, 7, 8, 9
두 양 사이의 대응 관계를 나타낸 식은 무엇일까요?`,
        choices: ["○ = □ × 6", "○ = □ + 5", "○ = □ + 6", "□ = ○ + 5"],
        answer: 1,
        hints: ["□가 1 커질 때 ○는 얼마 커지나요?", "모든 칸에서 ○는 □보다 얼마만큼 큰가요?"],
        explain: "모든 칸에서 ○는 □보다 5 커요($1 + 5 = 6$, $4 + 5 = 9$). 그래서 ○ = □ + 5예요. '× 6'은 첫 칸에서만 맞아요.",
      },
    },
    {
      id: "duck-legs",
      title: "오리는 몇 마리?",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "연못에 있는 오리의 수를 □, 오리 다리 수를 ○라고 할 때 ○ = □ × 2예요. 오리 다리가 모두 36개라면 오리는 몇 마리일까요?",
        answer: 18,
        unit: "마리",
        hints: ["이번에는 ○를 알고 □를 구해야 해요.", "□ = ○ ÷ 2로 바꿔 생각해 보세요."],
        explain: "□ = ○ ÷ 2 = 36 ÷ 2 = 18이니 오리는 18마리예요.",
      },
    },
    {
      id: "stick-squares",
      title: "막대로 만든 정사각형",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "막대로 정사각형을 옆으로 이어 만들어요. 정사각형 수(□)와 막대 수(○) 사이의 규칙을 찾아 **모든 칸에 ✓가 붙는 식**을 만들어 보세요. (표는 세 칸 이상 채워요.)",
        widget: "CorrespondenceBuilder",
        params: { scene: "sticks" },
        goal: found,
        hints: ["정사각형이 하나 늘 때 막대는 몇 개씩 늘어나나요?", "맨 처음 정사각형은 막대 4개인데, 그다음부터는 3개씩 더 필요해요. 그럼 '× 3' 뒤에 무엇을 해야 할까요?"],
        explain: "정사각형마다 파란 막대가 3개씩 늘고, 맨 왼쪽 주황 세로 막대 1개가 더 있어요. 그래서 ○ = □ × 3 + 1이에요. 정사각형 1개면 $1 \\times 3 + 1 = 4$(개), 5개면 $5 \\times 3 + 1 = 16$(개)예요.",
      },
    },
    {
      id: "thirty-friends",
      title: "30명이 앉으려면",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "네모난 탁자를 한 줄로 이어 붙이면 탁자 수(□)와 의자 수(○) 사이에 ○ = □ × 2 + 2인 관계가 있어요. 30명이 모두 앉으려면 탁자를 적어도 몇 개 이어 붙여야 할까요?",
        answer: 14,
        unit: "개",
        hints: ["○가 30이 되려면 □ × 2는 얼마여야 할까요?", "□ × 2 + 2 = 30이면 □ × 2 = 28이에요."],
        explain: "□ × 2 + 2 = 30이 되려면 □ × 2 = 28, □ = 14예요. 탁자 14개면 의자가 $14 \\times 2 + 2 = 30$(개)로 딱 맞아요. 13개면 28개뿐이라 모자라요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "doyun", mood: "happy" }],
      lines: [
        { who: "minseo", text: "붙일 때마다 2개씩 빠지니까 5개로는 12명밖에 못 앉네." },
        { who: "doyun", text: "탁자 9개면 $9 \\times 2 + 2 = 20$, 딱 20명이네!" },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "harin", text: "까닭을 알았으니 몇\u00a0개든 식에 넣으면 되겠다!" },
        { who: "pago", text: "그림에서 까닭을 찾으면 규칙을 식으로 쓸 수 있어요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "E6JoinedTables" },
    line: "한 양이 변할 때 다른 양이 규칙에 따라 정해지면 대응 관계예요. □, ○로 식을 세워요.",
  },
};

export default lesson;
