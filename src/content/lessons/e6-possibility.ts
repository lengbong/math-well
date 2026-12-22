/**
 * 일이 일어날 가능성(기초 다지기, 초5 내용).
 * 회전판·주머니를 실제로 여러 번 돌려 보며 가능성을 말(불가능하다 … 확실하다)과 수(0, 1/2, 1)로 나타낸다.
 * 위젯: ChanceSpinner
 * 움직이는 그림: E6SpinnerRoll(도입의 청소 당번 회전판을 줄 위에서 한 바퀴 굴리면 테두리가 칸마다 찍혀 줄 전체가 회전판 한 바퀴가 된다.
 * 왼쪽 끝 0, 가운데 1/2, 오른쪽 끝 1 — 4칸 중 1칸인 청소는 1/4이라 '~아닐 것 같다', 결과가 둘이어도 반반이 아니다).
 */
import type { Lesson } from "@/content/types";
import type { ChanceSpinnerState } from "@/widgets/ChanceSpinner";

const cs = (s: unknown): ChanceSpinnerState | null =>
  s && typeof s === "object" && "items" in s && "total" in s ? (s as ChanceSpinnerState) : null;
const countOf = (st: ChanceSpinnerState, name: string) => st.items.find((it) => it.name === name)?.count ?? 0;

const lesson: Lesson = {
  conceptId: "e6-possibility",

  hook: {
    title: "청소 당번 회전판",
    comic: [
      {
        scene: "classroom",
        narration: "금요일, 청소 당번 정하는 날",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }, { who: "kid", name: "민준", mood: "worried" }],
        lines: [
          { who: "minseo", text: "회전판은 크기가 같은 4칸인데, 1칸만 '청소'야." },
          { who: "kid", text: "내 차례에 청소가 나오면 어쩌지?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "kid", name: "민준", mood: "worried" }, { who: "doyun", mood: "thinking", pose: "point" }],
        lines: [
          { who: "kid", text: "청소 아니면 쉬기, 둘 중 하나니까 반반이잖아…" },
          { who: "doyun", text: "청소는 4칸 중 1칸인데?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "pago", mood: "neutral", pose: "point" }, { who: "kid", name: "민준", mood: "thinking", pose: "think" }],
        lines: [{ who: "pago", text: "청소가 나올 가능성은 정말 반반일까요?" }],
      },
    ],
    md: "아래 회전판을 직접 몇 번 돌려 보며, 청소가 얼마나 자주 나오는지 짐작해 보세요.",
    widget: {
      widget: "ChanceSpinner",
      params: {
        items: [
          { name: "청소", count: 1, tone: "function" },
          { name: "쉬기", count: 3, tone: "geometry" },
        ],
        showNumber: false,
        targetSelectable: false,
      },
    },
  },

  steps: [
    {
      id: "words",
      title: "가능성을 말로 나타내기",
      blocks: [
        {
          type: "widget",
          widget: "ChanceSpinner",
          params: {
            items: [
              { name: "분홍", count: 2 },
              { name: "파랑", count: 2 },
            ],
            editable: true,
            showNumber: false,
          },
          caption: "− + 버튼으로 칸 수를 바꿔 보세요. 분홍 칸이 0칸일 때와 파랑 칸이 0칸일 때, 아래 줄의 분홍 점은 어디에 가나요?",
        },
        {
          type: "text",
          md: "바늘이 분홍 칸에 멈추기를 얼마나 기대할 수 있는지, 그 정도를 **가능성**이라고 해요. 분홍 칸이 회전판을 많이 차지할수록 아래 줄의 분홍 점이 **확실하다** 쪽으로, 적게 차지할수록 **불가능하다** 쪽으로 가요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "1부터 6까지의 눈이 있는 주사위를 한 번 굴릴 때, **눈의 수가 7**이 나올 가능성을 말로 나타내면 무엇일까요?",
            choices: ["확실하다", "~일 것 같다", "반반이다", "불가능하다"],
            answer: 3,
            hints: ["주사위에 7이라는 눈이 있나요?"],
            explain: "주사위에는 1부터 6까지의 눈만 있어서 7은 절대로 나올 수 없어요. 그래서 가능성은 '불가능하다'예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "가능성을 나타내는 말",
          md: `가능성이 작은 쪽부터 차례로 이렇게 말해요.

- **불가능하다**: 절대로 일어나지 않아요.
- **~아닐 것 같다**: 일어나지 않을 때가 더 많을 것 같아요.
- **반반이다**: 일어날 때와 일어나지 않을 때가 똑같이 기대돼요.
- **~일 것 같다**: 일어날 때가 더 많을 것 같아요.
- **확실하다**: 반드시 일어나요.`,
        },
      ],
    },
    {
      id: "numbers",
      title: "가능성을 수로 나타내기",
      blocks: [
        {
          type: "widget",
          widget: "ChanceSpinner",
          params: {
            items: [
              { name: "분홍", count: 1 },
              { name: "파랑", count: 3 },
            ],
            editable: true,
            run: false,
          },
          caption: "칸 수를 바꿔 분홍 점을 왼쪽 끝, 가운데, 오른쪽 끝으로 보내 보세요. 분홍 칸과 파랑 칸이 똑같으면 점은 어디에 있나요?",
        },
        {
          type: "anim",
          anim: "E6SpinnerRoll",
          caption: "도입의 청소 당번 회전판을 줄 위에서 한 바퀴 굴려요. 청소 칸은 줄의 어디까지 찍히는지 보세요.",
        },
        {
          type: "check",
          key: "numbers.see",
          question: {
            kind: "numeric",
            prompt: "이번에는 크기가 같은 **5칸 중 2칸**이 '청소'인 회전판을 줄 위에서 한 바퀴 굴려요. 청소가 나올 가능성을 수로 나타내 보세요.",
            answer: 2 / 5,
            hints: ["줄 전체가 회전판 한 바퀴예요. 줄은 크기가 같은 몇 칸으로 나뉠까요?", "5칸 중 청소가 2칸이에요."],
            explain: "크기가 같은 5칸 중 청소가 2칸이라 줄의 $\\frac{2}{5}$를 차지해요. 가운데 $\\frac{1}{2}$보다 왼쪽이라 '~아닐 것 같다'예요.",
          },
        },
        {
          type: "text",
          md: "분홍·파랑 회전판 밑의 줄도 0부터 1까지의 수직선이에요. 분홍 점이 왼쪽 끝이면 **불가능하다 = 0**, 가운데면 **반반이다 = $\\frac{1}{2}$**, 오른쪽 끝이면 **확실하다 = 1**이에요. 이렇게 가능성을 말 대신 수로 나타내면 더 또렷해요.",
        },
        {
          type: "check",
          // 앞에 움직이는 그림이 들어와 자리가 하나 밀렸다. 기록 키는 옛 자리 그대로
          key: "numbers.2",
          question: {
            kind: "numeric",
            prompt: "동전 한 개를 던질 때 그림면이 나올 가능성을 수로 나타내 보세요.",
            answer: 1 / 2,
            hints: ["동전에는 그림면과 숫자면, 두 면이 있어요.", "두 면이 나올 가능성은 같아요. 그럼 말로는 무엇일까요?"],
            explain: "그림면과 숫자면이 나올 가능성은 같으니 '반반이다'예요. 수로는 $\\frac{1}{2}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "가능성은 **0부터 1까지의 수**로 나타내요. 0에 가까울수록 일어나기 어렵고, 1에 가까울수록 일어나기 쉬워요.",
        },
      ],
    },
    {
      id: "experiment",
      title: "정말로 여러 번 돌려 보기",
      blocks: [
        {
          type: "widget",
          widget: "ChanceSpinner",
          params: {
            items: [
              { name: "분홍", count: 2 },
              { name: "파랑", count: 2 },
            ],
            targetSelectable: false,
          },
          caption: "'10번'을 여러 번 눌러 보고, '100번'도 여러 번 눌러 보세요. '실험' 표시(▼)는 매번 같은 곳에 오나요? 많이 돌릴수록 어디 근처로 모이나요?",
        },
        {
          type: "text",
          md: "분홍과 파랑이 2칸씩인 회전판은 분홍이 나올 가능성이 반반이에요. 그렇다고 10번 돌리면 꼭 5번 나올까요? 위에서 직접 해 본 것처럼, 적게 돌리면 결과가 들쭉날쭉해요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "분홍과 파랑이 반반인 회전판을 10번 돌렸더니 분홍이 7번 나왔어요. 바르게 말한 것은 무엇일까요?",
            choices: [
              "회전판이 고장 났어요.",
              "그럴 수 있어요. 아주 많이 돌리면 분홍이 나온 횟수는 돌린 횟수의 반쯤에 가까워지는 경우가 많아요.",
              "다음 10번에는 분홍이 3번만 나와야 해요.",
              "이제 분홍이 나올 가능성은 반반보다 커졌어요.",
            ],
            answer: 1,
            hints: ["위 회전판으로 10번씩 여러 번 돌려 보세요. 매번 5번씩 나오나요?", "회전판은 앞에서 무엇이 나왔는지 기억할까요?"],
            explain:
              "가능성이 반반이어도 10번처럼 적게 돌리면 7번, 3번처럼 치우칠 수 있어요. 회전판은 앞의 결과를 기억하지 않으니 다음 결과를 맞춰 줄 까닭도 없어요. 다만 아주 많이 돌리면 나온 횟수는 돌린 횟수의 반쯤에 가까워지는 경우가 많아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "가능성은 **'몇 번 나온다'는 약속이 아니라 '얼마나 일어나기 쉬운지'**예요. 많이 돌릴수록 (나온 횟수) ÷ (돌린 횟수)가 가능성에 가까워지는 경향이 있어요.",
        },
      ],
    },
    {
      id: "bag",
      title: "주머니에서 구슬 꺼내기",
      blocks: [
        {
          type: "widget",
          widget: "ChanceSpinner",
          params: {
            mode: "bag",
            items: [
              { name: "분홍", count: 3 },
              { name: "파랑", count: 1 },
            ],
          },
          caption: "구슬을 몇 번 꺼내 보고, '주목할 색'을 바꿔 가며 분홍과 파랑의 가능성을 견주어 보세요.",
        },
        {
          type: "text",
          md: "이번에는 주머니예요. 분홍 구슬 3개와 파랑 구슬 1개가 들어 있어요. 안을 보지 않고 하나를 꺼냈다가 **다시 넣고** 또 꺼내요. 회전판의 칸 대신 **구슬 수**가 전체에서 차지하는 몫을 봐요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "분홍 구슬 3개, 파랑 구슬 1개가 든 주머니에서 구슬 하나를 꺼낼 때, **파랑** 구슬이 나올 가능성은 어떤 말로 나타낼 수 있을까요?",
            choices: ["불가능하다", "~아닐 것 같다", "반반이다", "~일 것 같다"],
            answer: 1,
            hints: ["구슬 4개 가운데 파랑은 몇 개인가요?", "파랑이 전체의 반보다 많은지 적은지 생각해요."],
            explain: "구슬 4개 가운데 파랑은 1개뿐이라 전체의 반보다 적어요. 꺼낼 수는 있지만 꺼내지 못할 때가 더 많을 것 같으니 '~아닐 것 같다'예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "가능성은 **전체 가운데 그 결과가 차지하는 몫**으로 정해져요. 회전판에서는 칸, 주머니에서는 구슬이 전체의 반을 넘으면 '~일 것 같다', 반보다 적으면 '~아닐 것 같다'예요.",
        },
      ],
    },
    {
      id: "design",
      title: "가능성을 설계하기",
      blocks: [
        {
          type: "check",
          // 그림(퍼즐)이 글보다 먼저 오게 옮겼다. 기록 키는 옛 자리 그대로
          key: "design.1",
          question: {
            kind: "puzzle",
            prompt: "이제 거꾸로 해 봐요. 칸 수를 바꿔서 **주황**이 나올 가능성이 **반반이다**가 되는 회전판을 직접 만들어 보세요.",
            widget: "ChanceSpinner",
            params: {
              items: [
                { name: "주황", count: 1, tone: "number" },
                { name: "파랑", count: 4, tone: "function" },
                { name: "초록", count: 1, tone: "geometry" },
              ],
              editable: true,
              targetSelectable: false,
              run: false,
            },
            goal: (s) => {
              const st = cs(s);
              return !!st && st.total > 0 && countOf(st, "주황") * 2 === st.total;
            },
            hints: ["반반이려면 주황 칸이 전체 칸의 몇 분의 몇이어야 할까요?", "주황 칸 수와 나머지 칸 수를 같게 만들어 보세요."],
            explain: "주황 칸 수와 나머지(파랑+초록) 칸 수가 같으면 주황은 전체의 반이 돼요. 예를 들어 주황 3칸, 파랑 2칸, 초록 1칸이면 6칸 중 3칸이라 가능성은 $\\frac{1}{2}$, 반반이에요.",
          },
        },
        {
          type: "text",
          md: "이렇게 원하는 가능성이 나오도록 회전판을 거꾸로 만들 수도 있어요. 전체 칸 가운데 그 색이 몇 칸인지를 맞추면 돼요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "칸 수로 가능성을 세는 것은 **모든 칸의 크기가 같을 때만** 맞아요. 한 칸이 회전판의 반을 차지하고 나머지가 작은 칸 3개라면, 칸은 4개라도 큰 칸이 나올 가능성은 반반이에요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-not-exact",
      question: "반반이라면서 왜 10번 중에 5번이 안 나와요?",
      answer: [
        {
          type: "text",
          md: "가능성은 '10번 중 꼭 5번'이라는 **약속이 아니에요.** 한 번 한 번은 무엇이 나올지 알 수 없어서, 적게 돌리면 한쪽으로 치우치기 쉬워요. 반반이라는 건 두 결과가 **똑같이 일어나기 쉽다**는 뜻이에요.",
        },
      ],
      children: [
        {
          id: "why-many-times",
          question: "아주 많이 돌리면 딱 반이 돼요?",
          answer: [
            {
              type: "text",
              md: "딱 반이 되는 일은 오히려 드물어요. 하지만 많이 돌릴수록 (나온 횟수) ÷ (돌린 횟수)가 $\\frac{1}{2}$ **근처로 모이는 경향**이 있어요. 위젯에서 100번을 여러 번 눌러 보면, 10번씩 눌렀을 때보다 결과가 덜 들쭉날쭉한 경우가 많아요.",
            },
          ],
          children: [
            {
              id: "why-ratio",
              question: "(나온 횟수) ÷ (돌린 횟수)는 무엇이에요?",
              answer: [
                {
                  type: "text",
                  md: "돌린 횟수를 기준량으로, 나온 횟수를 비교하는 양으로 본 **비율**이에요. 100번 중 48번이면 $\\frac{48}{100} = 0.48$이에요. 비율로 나타내면 10번 돌린 결과와 100번 돌린 결과를 견줄 수 있어요.",
                },
              ],
              leadsTo: "e6-ratio",
            },
          ],
        },
      ],
    },
    {
      id: "why-no-memory",
      question: "분홍이 다섯 번 연속 나왔으면, 다음엔 파랑이 나올 가능성이 커지지 않아요?",
      answer: [
        {
          type: "text",
          md: "아니에요. 회전판과 동전은 **앞에서 무엇이 나왔는지 기억하지 못해요.** 다음에 돌릴 때도 칸의 크기와 수는 그대로이니 가능성도 그대로 반반이에요.",
        },
      ],
      children: [
        {
          id: "why-evens-out",
          question: "그래도 많이 돌리면 결국 반반에 맞춰지잖아요?",
          answer: [
            {
              type: "text",
              md: "맞춰지는 까닭은 파랑이 **되갚아 주듯 더 나와서**가 아니에요. 1000번을 돌리면 처음의 다섯 번은 전체에서 아주 작은 몫이 되어 묻혀 버리기 때문이에요. 앞의 결과는 지워지지 않고, 다만 점점 작아 보일 뿐이에요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-zero-to-one",
      question: "가능성은 왜 0부터 1까지의 수로 나타내요?",
      answer: [
        {
          type: "text",
          md: "가능성은 전체 가운데 그 결과가 **차지하는 몫**이에요. 하나도 차지하지 않으면 0, 전체를 다 차지하면 1이에요. 전체보다 더 많이 차지할 수는 없으니 1보다 클 수 없어요.",
        },
      ],
      children: [
        {
          id: "why-quarter",
          question: "0, 1/2, 1 말고 다른 수도 돼요?",
          answer: [
            {
              type: "text",
              md: "돼요. 크기가 같은 4칸 중 1칸이면 전체의 $\\frac{1}{4}$이니 가능성을 $\\frac{1}{4}$로 나타낼 수 있어요. 0과 $\\frac{1}{2}$ 사이라서 말로는 '~아닐 것 같다'예요. 이렇게 수로 나타내는 방법은 중학교에서 **확률**이라는 이름으로 더 자세히 배워요.",
            },
          ],
          children: [
            {
              id: "why-same-fraction",
              question: "2칸 중 1칸이랑 4칸 중 2칸은 가능성이 같아요?",
              answer: [
                {
                  type: "text",
                  md: "같아요. $\\frac{1}{2}$과 $\\frac{2}{4}$는 크기가 같은 분수예요. 칸을 반으로 잘라 2칸을 4칸으로 만들어도 분홍이 차지하는 넓이는 그대로니까요.",
                },
              ],
              leadsTo: "e6-reduce-common-denominator",
            },
          ],
        },
      ],
    },
    {
      id: "why-size",
      question: "칸의 크기가 다르면 어떻게 해요?",
      answer: [
        {
          type: "text",
          md: "그때는 칸의 수가 아니라 **차지하는 넓이**를 봐야 해요. 바늘은 넓은 칸에 멈추기 쉬우니까요. 큰 칸을 작은 칸과 같은 크기로 잘게 나누어 세면, 크기가 같은 칸으로 생각할 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-bag-size",
          question: "주머니 속 구슬은 크기가 달라도 괜찮아요?",
          answer: [
            {
              type: "text",
              md: "구슬의 크기나 무게가 다르면 손에 잡히기 쉬운 정도가 달라질 수 있어요. 그래서 실험할 때는 **크기와 모양이 같은 구슬**을 써요. 그래야 구슬 하나하나가 꺼내질 가능성이 같다고 볼 수 있어요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-where-chance",
      question: "가능성은 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "일기 예보에서 '내일은 비가 올 가능성이 높아요'라고 하면 우산을 챙기죠. 놀이 규칙을 정할 때도 써요. 두 사람이 이길 가능성이 **반반**이 되도록 회전판이나 주사위 규칙을 만들어야 공평한 놀이가 돼요.",
        },
      ],
      children: [
        {
          id: "why-fair-game",
          question: "공평한 놀이는 어떻게 만들어요?",
          answer: [
            {
              type: "text",
              md: "내가 이기는 칸과 친구가 이기는 칸을 **똑같은 크기, 똑같은 수**로 나누면 돼요. 예를 들어 크기가 같은 6칸 중 3칸은 나, 3칸은 친구로 정하면 둘 다 가능성이 반반이에요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "dice-certain",
      title: "주사위 눈",
      level: 1,
      question: {
        kind: "choice",
        prompt: "1부터 6까지의 눈이 있는 주사위를 한 번 굴릴 때, **6 이하의 눈**이 나올 가능성을 말로 나타내면 무엇일까요?",
        choices: ["불가능하다", "반반이다", "~일 것 같다", "확실하다"],
        answer: 3,
        hints: ["주사위에서 6보다 큰 눈이 나올 수 있나요?"],
        explain: "주사위의 눈은 1, 2, 3, 4, 5, 6이고 모두 6 이하예요. 어떤 눈이 나와도 6 이하이니 가능성은 '확실하다'예요.",
      },
    },
    {
      id: "white-stones",
      title: "흰 바둑돌만 든 통",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "흰 바둑돌만 5개 들어 있는 통에서 바둑돌 하나를 꺼낼 때, **검은** 바둑돌이 나올 가능성을 수로 나타내 보세요.",
        answer: 0,
        hints: ["통 안에 검은 바둑돌이 있나요?", "절대로 일어나지 않는 일의 가능성은 어떤 수였나요?"],
        explain: "통에는 검은 바둑돌이 하나도 없으니 검은 돌을 꺼내는 일은 '불가능하다'예요. 수로는 0이에요.",
      },
    },
    {
      id: "which-spinner",
      title: "어느 회전판이 유리할까?",
      level: 2,
      question: {
        kind: "choice",
        prompt: `크기가 같은 칸으로 나뉜 회전판 두 개가 있어요.
(가) 분홍 2칸, 파랑 2칸
(나) 분홍 3칸, 파랑 5칸
분홍이 나오면 이기는 놀이라면 어느 회전판을 고르는 게 좋을까요?`,
        choices: ["(가)", "(나)", "둘 다 똑같아요", "칸 수가 달라서 알 수 없어요"],
        answer: 0,
        hints: ["분홍 칸이 각 회전판 전체의 반보다 많은지, 같은지, 적은지 따져 보세요.", "(나)는 8칸 중 3칸이에요. 반은 몇 칸일까요?"],
        explain: "(가)는 4칸 중 2칸으로 전체의 반이라 '반반이다'예요. (나)는 8칸 중 3칸으로 반(4칸)보다 적어서 '~아닐 것 같다'예요. 분홍 칸이 더 많은 (나)보다 (가)가 분홍이 나오기 더 쉬워요.",
      },
    },
    {
      id: "sure-blue",
      title: "꼭 파랑이 나오는 주머니",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "구슬을 **4개 이상** 넣으면서, 하나를 꺼낼 때 **파랑**이 나올 가능성이 **확실하다**가 되는 주머니를 만들어 보세요.",
        widget: "ChanceSpinner",
        params: {
          mode: "bag",
          items: [
            { name: "분홍", count: 2 },
            { name: "파랑", count: 1 },
          ],
          target: "파랑",
          editable: true,
          targetSelectable: false,
        },
        goal: (s) => {
          const st = cs(s);
          return !!st && st.total >= 4 && countOf(st, "파랑") === st.total;
        },
        hints: ["'확실하다'는 반드시 일어난다는 뜻이에요.", "파랑이 아닌 구슬이 하나라도 있으면 어떻게 될까요?"],
        explain: "분홍 구슬을 모두 빼고 파랑 구슬만 4개 이상 넣으면, 무엇을 꺼내도 파랑이에요. 그래서 가능성은 '확실하다', 수로 1이에요.",
      },
    },
    {
      id: "three-words",
      title: "세 가지 가능성을 한 판에",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "칸 수를 바꿔서 이런 회전판을 만들어 보세요. **분홍**은 '~일 것 같다', **파랑**은 '~아닐 것 같다', **초록**은 '불가능하다'.",
        widget: "ChanceSpinner",
        params: {
          items: [
            { name: "분홍", count: 1, tone: "data" },
            { name: "파랑", count: 1, tone: "function" },
            { name: "초록", count: 1, tone: "geometry" },
          ],
          editable: true,
          run: false,
        },
        goal: (s) => {
          const st = cs(s);
          if (!st || st.total === 0) return false;
          const pink = countOf(st, "분홍");
          const blue = countOf(st, "파랑");
          const green = countOf(st, "초록");
          return pink * 2 > st.total && blue > 0 && blue * 2 < st.total && green === 0;
        },
        hints: ["'불가능하다'인 색은 칸이 몇 칸이어야 할까요?", "분홍은 전체의 반보다 많게, 파랑은 반보다 적게(그래도 0칸은 아니게) 만들어요."],
        explain: "초록은 0칸이어야 불가능해요. 남은 칸 가운데 분홍이 반보다 많고 파랑은 1칸 이상이면서 반보다 적으면 돼요. 예를 들어 분홍 2칸, 파랑 1칸이면 분홍은 3칸 중 2칸, 파랑은 3칸 중 1칸이에요.",
      },
    },
    {
      id: "coin-streak",
      title: "네 번 연속 그림면",
      level: 3,
      question: {
        kind: "choice",
        prompt: "동전을 4번 던졌더니 4번 모두 그림면이 나왔어요. 다섯 번째에 **숫자면**이 나올 가능성은 어떻게 될까요?",
        choices: ["확실하다", "~일 것 같다", "반반이다", "~아닐 것 같다"],
        answer: 2,
        hints: ["동전은 앞에서 무엇이 나왔는지 기억할까요?", "다섯 번째에 던질 때도 동전의 두 면은 그대로예요."],
        explain: "동전은 앞의 결과를 기억하지 못해요. 다섯 번째에도 그림면과 숫자면이 나올 가능성은 같으니 '반반이다'예요. 앞에서 그림면이 많이 나왔다고 숫자면이 '나올 차례'가 되는 것은 아니에요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "kid", name: "민준", mood: "surprised" }, { who: "doyun", mood: "happy" }],
      lines: [
        { who: "kid", text: "청소 칸은 판의 $\\frac{1}{4}$뿐이네. 반반이 아니었어!" },
        { who: "doyun", text: "줄에 놓으면 반보다 왼쪽이라 '~아닐 것 같다'야." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "happy" }, { who: "kid", name: "민준", mood: "happy" }],
      lines: [
        { who: "minseo", text: "0은 아니니까 나올 수는 있어." },
        { who: "kid", text: "휴, 그래도 걱정이 좀 줄었어!" },
      ],
    },
  ],

  summary: {
    picture: { anim: "E6SpinnerRoll" },
    line: "가능성은 전체 가운데 그 결과가 차지하는 몫이에요. 그래서 0부터 1까지의 수로 나타내요.",
  },
};

export default lesson;
