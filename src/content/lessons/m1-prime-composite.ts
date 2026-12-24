/**
 * 소수와 합성수(중1). 레슨 내내 쓰는 그림은 하나: 타일 n장으로 만드는 직사각형.
 * 줄 수와 한 줄의 칸 수 = 약수, 한 줄로밖에 못 놓으면(초록 타일) 소수, 여러 모양이 나오면(주황 타일) 합성수.
 * 그다음 에라토스테네스의 체로 소수를 걸러 내고, "왜 7까지만?"도 타일 직사각형의 짧은 변으로 설명한다.
 */
import type { Lesson } from "@/content/types";
import type { EratosthenesSieveState } from "@/widgets/EratosthenesSieve";
import type { PrimeTileRectanglesState } from "@/widgets/PrimeTileRectangles";

const sieve = (s: unknown): EratosthenesSieveState | null =>
  s && typeof s === "object" && "circled" in s && "remaining" in s ? (s as EratosthenesSieveState) : null;
const tiles = (s: unknown): PrimeTileRectanglesState | null =>
  s && typeof s === "object" && "divisors" in s && "shapes" in s ? (s as PrimeTileRectanglesState) : null;

const lesson: Lesson = {
  conceptId: "m1-prime-composite",

  hook: {
    title: "타일 12장과 타일 13장",
    comic: [
      {
        scene: "workshop",
        narration: "타일로 받침 만들기",
        actors: [{ who: "doyun", mood: "happy" }, { who: "minseo", mood: "neutral", pose: "point" }],
        prop: { item: "box", label: "타일 12장" },
        lines: [
          { who: "doyun", text: "정사각형 타일 12장을 남김없이 써서 직사각형을 만들자." },
          { who: "minseo", text: "$1 \\times 12$, $2 \\times 6$, $3 \\times 4$, 세 가지가 돼." },
        ],
      },
      {
        scene: "workshop",
        narration: "타일이 한 장 더 생겼어요",
        actors: [{ who: "doyun", mood: "happy", pose: "cheer" }],
        prop: { item: "box", label: "타일 13장" },
        lines: [{ who: "doyun", text: "13장이면 한 장 늘었으니까 받침 모양도 늘겠지!" }],
      },
      {
        scene: "workshop",
        actors: [{ who: "minseo", mood: "thinking", pose: "point" }, { who: "doyun", mood: "surprised" }],
        lines: [
          { who: "minseo", text: "2줄로 놓으니 한 장이 남아. 3줄로 놓아도 그래." },
          { who: "doyun", text: "어? 왜 자꾸 남지?" },
        ],
      },
      {
        scene: "workshop",
        actors: [{ who: "junho", mood: "thinking", pose: "think" }, { who: "minseo", mood: "neutral" }],
        lines: [{ who: "junho", text: "그럼 13장으로는 직사각형을 몇\u00a0가지나 만들 수 있는 거야?" }],
      },
    ],
    md: "아래에서 타일 개수를 12에서 13으로 바꿔 보며 직사각형이 몇 가지인지 견주어 보세요.",
    widget: { widget: "PrimeTileRectangles", params: { n: 12 } },
  },

  steps: [
    {
      id: "one-rectangle",
      title: "한 줄로밖에 못 놓는 수",
      blocks: [
        {
          type: "text",
          md: "타일 개수를 1부터 하나씩 늘려 보세요. 어떤 수는 직사각형이 여러 개(**주황 타일**) 나오는데, 어떤 수는 한 줄로 길게 늘어놓는 **한 가지**(**초록 타일**)밖에 안 나와요.",
        },
        {
          type: "widget",
          widget: "PrimeTileRectangles",
          params: { n: 2, min: 1, max: 30 },
          caption: "초록 타일이 나오는 수를 적어 보세요. 2, 3, 5, 7, … 다음은 무엇일까요?",
        },
        {
          type: "anim",
          anim: "M1PrimeTileRows",
          caption: "같은 줄 수로 놓을 때 12장과 13장이 어떻게 다른지, 남는 타일을 보세요.",
        },
        {
          type: "check",
          key: "one-rectangle.3",
          question: {
            kind: "choice",
            prompt: "타일을 남김없이 써서 직사각형을 **한 가지로밖에** 만들 수 없는 개수는 어느 것일까요?",
            choices: ["21장", "23장", "25장", "27장"],
            answer: 1,
            hints: ["한 줄이 아닌 다른 모양이 되려면, 1과 자기 자신이 아닌 약수가 있어야 해요.", "21, 25, 27을 3이나 5로 나누어 보세요."],
            explain: "$21 = 3 \\times 7$, $25 = 5 \\times 5$, $27 = 3 \\times 9$라서 다른 모양도 만들 수 있어요. 23은 1과 23 말고는 약수가 없어서 1 × 23 한 가지뿐이에요.",
          },
        },
        {
          type: "text",
          md: "12장을 3줄로 놓으면 한 줄에 4칸이에요. 3과 4는 모두 12를 나누어떨어지게 하는 수, 곧 12의 **약수**예요. 이렇게 직사각형의 줄 수와 칸 수는 언제나 타일 개수의 약수예요.\n\n그래서 13장처럼 한 줄(1 × 13)밖에 안 되는 수는 약수가 **1과 자기 자신, 두 개뿐**이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "직사각형을 한 가지로만 만들 수 있는 수 = 약수가 **1과 자기 자신뿐**인 수예요.",
        },
      ],
    },
    {
      id: "define",
      title: "소수와 합성수",
      blocks: [
        {
          type: "widget",
          widget: "PrimeTileRectangles",
          params: { n: 1, min: 1, max: 36 },
          caption: "1장부터 10장까지 넘겨 보세요. 초록이 되는 수, 주황이 되는 수, 둘 다 아닌 수(1)는 무엇인가요?",
        },
        {
          type: "text",
          md: `방금 본 두 무리에 이름을 붙여요.

- **소수**: 1보다 큰 자연수 가운데 약수가 **1과 자기 자신뿐**인 수. 타일이 초록으로, 한 줄로만 놓여요. 2, 3, 5, 7, 11, 13, …
- **합성수**: 1보다 큰 자연수 가운데 소수가 아닌 수. 약수가 **3개 이상**이라 주황 타일로 모양이 여러 개 나와요. 4, 6, 8, 9, 10, …`,
        },
        {
          type: "callout",
          tone: "warn",
          title: "1은 어느 쪽도 아니에요",
          md: "1의 약수는 1 하나뿐이에요. 약수가 2개가 아니니 소수가 아니고, 3개 이상도 아니니 합성수도 아니에요. 그래서 자연수는 **1, 소수, 합성수** 세 무리로 나뉘어요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "1부터 20까지의 자연수 가운데 소수는 모두 몇 개일까요?",
            answer: 8,
            unit: "개",
            hints: ["1은 소수가 아니에요.", "짝수 가운데 소수는 2 하나뿐이에요. 홀수 3, 5, 7, 9, …를 하나씩 확인해 보세요."],
            explain: "2, 3, 5, 7, 11, 13, 17, 19로 8개예요. 9 = 3 × 3, 15 = 3 × 5는 합성수예요.",
          },
        },
        {
          type: "callout",
          tone: "story",
          title: "이름이 같은 두 '소수'",
          md: "0.5 같은 수도 '소수'라고 부르죠. 한자가 달라요. 0.5는 작을 소(小) 자를 쓴 **소수(小數)**, 오늘 배우는 것은 바탕 소(素) 자를 쓴 **소수(素數)**예요. 모든 자연수를 만드는 '바탕이 되는 수'라는 뜻이에요.",
        },
      ],
    },
    {
      id: "sieve",
      title: "에라토스테네스의 체",
      blocks: [
        {
          type: "text",
          md: `100장까지 타일을 하나하나 놓아 보기는 힘들어요. 대신 수를 거르는 **체**를 써 봐요. 아래 판에서 **2**를 눌러 보세요. 2는 동그라미가 쳐지고, 2의 배수는 모두 지워져요. 그다음엔 남은 수 가운데 가장 작은 수를 또 눌러요.`,
        },
        {
          type: "widget",
          widget: "EratosthenesSieve",
          params: { max: 100 },
          caption: "2, 3, 5, 7을 차례로 눌러 보세요. 그다음 남은 가장 작은 수는 무엇이고, 그 수는 소수인가요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "1부터 100까지에서 2, 3, 5, 7의 배수만 지웠는데, 남은 수(1 빼고)가 **모두 소수**였어요. 왜 11의 배수는 더 지우지 않아도 될까요?",
            choices: [
              "11은 소수가 아니라서",
              "11의 배수는 100까지 하나도 없어서",
              "100 이하의 합성수는 모두 1보다 크고 10 이하인 약수를 가져서 이미 지워졌기 때문에",
              "11의 배수는 모두 홀수라서",
            ],
            answer: 2,
            hints: ["11의 배수 22, 33, 44, …는 지금 어떤 상태인지 체에서 찾아보세요.", "합성수 타일은 2줄 이상의 직사각형으로 놓을 수 있어요. 11줄 × 11칸이면 타일이 몇 장 필요할까요?"],
            explain:
              "합성수는 타일로 2줄 이상의 직사각형을 만들 수 있어요. 그 직사각형을 눕혀 줄 수가 칸 수보다 작게 놓아 볼게요. 줄 수가 11 이상이면 칸 수도 11 이상이라 타일이 $11 \\times 11 = 121$장 넘게 필요해요. 그러니 100 이하의 합성수는 줄 수가 **10 이하**인 직사각형이 꼭 있고, 그 줄 수는 2, 3, 5, 7 가운데 하나로 나누어떨어져요. 그래서 이미 지워졌어요. 22, 33처럼 11의 배수도 2나 3의 배수로 먼저 지워져 있어요.",
          },
        },
        {
          type: "callout",
          tone: "history",
          title: "에라토스테네스",
          md: "이 방법은 고대 그리스의 수학자 **에라토스테네스**의 이름을 따서 '에라토스테네스의 체'라고 불러요. 그는 알렉산드리아 도서관에서 일했고, 그림자 길이로 지구의 둘레를 잰 것으로도 유명해요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "체에서 **남은 수 가운데 가장 작은 수는 늘 소수**예요. 그 수보다 작은 약수가 있었다면 벌써 지워졌을 테니까요. 100까지의 소수는 모두 **25개**예요.",
        },
      ],
    },
    {
      id: "pattern",
      title: "소수는 어디에 숨어 있을까",
      blocks: [
        {
          type: "text",
          md: "이번에는 한 줄에 **6개씩** 늘어놓고 체를 다시 써 보세요. 2와 3을 빼면 소수들이 어느 세로줄에 모이나요?",
        },
        {
          type: "widget",
          widget: "EratosthenesSieve",
          params: { max: 60, cols: 6, lock: ["cols"] },
          caption: "2, 3, 5, 7을 고른 뒤 남은 수 모두 동그라미를 눌러 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "한 줄에 6개씩 놓았을 때, 5 이상의 소수는 모두 어느 세로줄에 있었나요?",
            choices: ["1번째와 5번째 줄", "2번째와 4번째 줄", "3번째와 6번째 줄", "모든 줄에 고르게"],
            answer: 0,
            hints: ["2번째·4번째·6번째 줄의 수는 모두 무엇의 배수인가요?", "3번째 줄의 수는 3, 9, 15, 21, …이에요."],
            explain:
              "2번째·4번째·6번째 줄은 모두 짝수, 3번째 줄은 모두 3의 배수라서 2와 3을 빼면 소수가 없어요. 그래서 5 이상의 소수는 6으로 나눈 나머지가 1이거나 5인 1번째·5번째 줄에만 있어요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "거꾸로는 성립하지 않아요. 1번째·5번째 줄에도 25, 35, 49, 55 같은 **합성수**가 섞여 있어요. 이 줄에 있다고 모두 소수인 것은 아니에요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-one-not-prime",
      question: "왜 1은 소수가 아니에요?",
      answer: [
        {
          type: "text",
          md: "소수는 '약수가 **딱 2개**(1과 자기 자신)인 수'예요. 1은 1과 자기 자신이 같은 수라서 약수가 1 **하나뿐**이에요. 약속한 조건에 맞지 않으니 소수가 아니에요.",
        },
        { type: "widget", widget: "PrimeTileRectangles", params: { n: 1, min: 1, max: 12 }, caption: "1장과 2장을 견주어 보세요. 약수의 개수가 어떻게 다른가요?" },
      ],
      children: [
        {
          id: "why-one-define",
          question: "1도 그냥 소수라고 정하면 안 돼요?",
          answer: [
            {
              type: "text",
              md: `정할 수는 있지만 그러면 불편해져요. 소수는 곱해서 모든 자연수를 만드는 '벽돌'이에요. 6은 $2 \\times 3$으로 딱 한 가지로 쪼개져요.

그런데 1도 소수라면 $6 = 2 \\times 3 = 1 \\times 2 \\times 3 = 1 \\times 1 \\times 2 \\times 3 = \\cdots$처럼 쪼개는 방법이 끝없이 생겨요. 1은 곱해도 아무것도 바꾸지 않으니 벽돌 노릇을 못 해요.`,
            },
            {
              type: "callout",
              tone: "history",
              md: "옛날에는 1을 소수로 친 수학자도 있었어요. 하지만 '자연수를 소수의 곱으로 나타내는 방법은 한 가지뿐'이라는 성질을 깔끔하게 쓰려고 오늘날에는 1을 소수에서 빼기로 약속했어요.",
            },
          ],
        },
        {
          id: "why-one-only",
          question: "약수가 하나뿐인 수는 1밖에 없어요?",
          answer: [
            {
              type: "text",
              md: "네. 1보다 큰 자연수는 적어도 1과 자기 자신, 서로 다른 약수를 2개 가져요. 타일로 보면 한 줄로 늘어놓는 모양은 언제나 있어요. 약수가 1개인 수는 1뿐이에요. 약수를 찾는 방법이 흐릿하면 뿌리 개념을 다시 만져 보세요.",
            },
          ],
          leadsTo: "e6-divisors-multiples",
        },
      ],
    },
    {
      id: "why-two-even",
      question: "왜 짝수 가운데 소수는 2뿐이에요?",
      answer: [
        {
          type: "text",
          md: "짝수는 모두 2의 배수예요. 4, 6, 8, …은 1과 자기 자신 말고도 **2**라는 약수가 있어서 약수가 3개 이상이에요. 2만은 자기 자신이 2라서 약수가 1과 2, 두 개뿐이에요.",
        },
      ],
      children: [
        {
          id: "why-odd-prime",
          question: "그럼 홀수는 모두 소수예요?",
          answer: [
            {
              type: "text",
              md: "아니에요. $9 = 3 \\times 3$, $15 = 3 \\times 5$, $21 = 3 \\times 7$, $25 = 5 \\times 5$는 홀수지만 합성수예요. 짝수가 아니라는 것은 '2로 나누어떨어지지 않는다'는 것만 알려 줘요.",
            },
          ],
          children: [
            {
              id: "why-check-odd",
              question: "홀수가 소수인지는 어떻게 빨리 알아봐요?",
              answer: [
                {
                  type: "text",
                  md: "3, 5, 7, … 처럼 작은 소수로 차례로 나누어 봐요. 나누는 수를 두 번 곱한 값이 그 수보다 커질 때까지 한 번도 나누어떨어지지 않으면 소수예요. 예를 들어 97은 2, 3, 5, 7로 나누어떨어지지 않고 $11 \\times 11 = 121 > 97$이니 소수예요.",
                },
              ],
              leadsTo: "e6-divisors-multiples",
            },
          ],
        },
      ],
    },
    {
      id: "why-smallest-left",
      question: "체에서 남은 가장 작은 수는 왜 꼭 소수예요?",
      answer: [
        {
          type: "text",
          md: `2, 3, 5를 고른 뒤 남은 가장 작은 수는 7이에요. 7이 합성수였다면 1과 7 말고 **더 작은 약수**가 있었을 거예요. 그 약수는 2, 3, 4, 5, 6 가운데 하나이고, 이 수들은 모두 2, 3, 5 가운데 하나로 나누어떨어져요.

그러면 7도 2, 3, 5 가운데 하나의 배수라서 벌써 지워졌어야 해요. 남아 있다는 것은 7이 합성수가 아니라는 뜻, 곧 **소수**라는 뜻이에요. 어느 단계에서 남은 가장 작은 수든 똑같이 따질 수 있어요.`,
        },
      ],
      children: [
        {
          id: "why-stop-at-7",
          question: "100까지는 왜 7까지만 걸러도 돼요?",
          answer: [
            {
              type: "text",
              md: "100 이하의 합성수를 두 수의 곱으로 쓰면, 두 수가 둘 다 11 이상일 수는 없어요. $11 \\times 11 = 121$로 100을 넘으니까요. 타일로 말하면 직사각형의 짧은 변이 10줄 이하예요. 그래서 합성수에는 1이 아닌 10 이하의 약수가 꼭 있고, 그 약수는 2, 3, 5, 7 가운데 하나로 나누어떨어져요. 결국 2, 3, 5, 7의 배수만 지우면 합성수가 모두 지워져요.",
            },
            { type: "widget", widget: "EratosthenesSieve", params: { max: 100 }, caption: "7까지 고른 뒤 ‘남은 수 모두 동그라미’가 눌리는지 보세요." },
          ],
        },
      ],
    },
    {
      id: "why-endless",
      question: "소수는 끝이 있어요?",
      answer: [
        {
          type: "text",
          md: `끝이 없어요. 소수를 몇 개 골라 모두 곱한 뒤 1을 더해 볼게요. $2 \\times 3 \\times 5 \\times 7 + 1 = 211$은 2, 3, 5, 7 어느 것으로 나누어도 나머지가 1이에요.

이런 수는 그 자체가 새 소수이거나, 고른 소수들에 없던 **새 소수**를 약수로 가져요. 소수를 아무리 많이 모아도 늘 하나를 더 찾을 수 있다는 뜻이에요.`,
        },
        {
          type: "callout",
          tone: "history",
          md: "소수가 끝없이 많다는 것은 2000년도 더 전에 고대 그리스의 **유클리드**가 쓴 책 《원론》에 이미 증명되어 있어요.",
        },
      ],
      children: [
        {
          id: "why-new-prime",
          question: "곱하고 1을 더한 수가 소수가 아닐 때도 있어요?",
          answer: [
            {
              type: "text",
              md: "있어요. $2 \\times 3 \\times 5 \\times 7 \\times 11 \\times 13 + 1 = 30031 = 59 \\times 509$예요. 그래도 59와 509는 처음 고른 소수 목록에 없던 **새 소수**예요. 그래서 '새 소수가 하나는 나온다'는 결론은 그대로예요.",
            },
          ],
        },
        {
          id: "why-biggest-prime",
          question: "지금까지 찾은 가장 큰 소수는 얼마나 커요?",
          answer: [
            {
              type: "text",
              md: "사람들은 컴퓨터로 점점 더 큰 소수를 찾아 기록을 바꾸고 있어요. 지금까지 찾은 것 가운데에는 **4000만 자리가 넘는** 소수도 있어요. 소수는 끝이 없으니 기록도 끝나지 않아요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-learn-primes",
      question: "소수는 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: `소수는 모든 자연수를 만드는 **벽돌**이에요. 다음 레슨에서는 수를 소수 벽돌로 쪼개고(소인수분해), 그다음엔 두 수가 함께 가진 벽돌로 **최대공약수와 최소공배수**를 구해요. 타일 깔기, 모둠 나누기, 버스 시간 맞추기가 모두 여기에 기대요.

생활 속에도 있어요. 인터넷에서 비밀번호나 카드 번호를 지키는 암호 가운데에는 아주 큰 소수 두 개를 곱한 수를 쓰는 것이 있어요.`,
        },
      ],
      children: [
        {
          id: "why-cicada",
          question: "자연에도 소수가 있어요?",
          answer: [
            {
              type: "text",
              md: "북아메리카에는 땅속에서 **13년** 또는 **17년**을 지낸 뒤 한꺼번에 나오는 매미가 있어요. 13과 17은 소수예요. 주기가 소수이면 다른 주기(예를 들어 천적이 늘어나는 주기)와 잘 겹치지 않는다는 설명이 있어요. 왜 그런지는 최소공배수를 배우면 알 수 있어요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "which-prime",
      title: "소수를 찾아라",
      level: 1,
      question: {
        kind: "choice",
        prompt: "다음 가운데 소수는 어느 것일까요?",
        choices: ["21", "27", "29", "35"],
        answer: 2,
        hints: ["타일로 놓는다고 생각해 보세요. 2줄, 3줄, 5줄로 남김없이 놓을 수 있는 수는 소수가 아니에요.", "21, 27은 3줄로, 35는 5줄로 놓아 보세요."],
        explain: "$21 = 3 \\times 7$, $27 = 3 \\times 9$, $35 = 5 \\times 7$이라서 3줄이나 5줄 직사각형을 만들 수 있어요(합성수). 29는 2, 3, 5로 나누어떨어지지 않고 $6 \\times 6 = 36 > 29$이니 한 줄로밖에 못 놓는 소수예요.",
      },
    },
    {
      id: "count-20-40",
      title: "20과 40 사이",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "20보다 크고 40보다 작은 소수는 모두 몇 개일까요?",
        answer: 4,
        unit: "개",
        hints: ["짝수와 5의 배수는 빼고 생각해요.", "남은 21, 23, 27, 29, 31, 33, 37, 39를 3과 7로 나누어 보세요."],
        explain: "21, 27, 33, 39는 3의 배수예요. 남은 23, 29, 31, 37 네 개가 소수예요.",
      },
    },
    {
      id: "sieve-50",
      title: "50까지 체로 거르기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "에라토스테네스의 체로 50까지의 소수를 **모두** 동그라미 쳐 보세요.",
        widget: "EratosthenesSieve",
        params: { max: 50 },
        goal: (s) => {
          const v = sieve(s);
          return !!v && v.max === 50 && v.allPrimesCircled;
        },
        hints: ["2부터 시작해서 남은 수 가운데 가장 작은 수를 차례로 골라요.", "어느 수까지 고르면 ‘남은 수 모두 동그라미’를 쓸 수 있을까요? 그 수를 두 번 곱해 50과 견주어 보세요."],
        explain: "2, 3, 5, 7의 배수를 지우면 남은 수는 모두 소수예요. 50 이하의 합성수는 타일 직사각형의 짧은 변이 7줄 이하라서($8 \\times 8 = 64 > 50$) 2, 3, 5, 7 가운데 하나의 배수로 이미 지워졌거든요. 50까지의 소수는 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47로 15개예요.",
      },
    },
    {
      id: "true-statement",
      title: "옳은 말 고르기",
      level: 2,
      question: {
        kind: "choice",
        prompt: "다음 가운데 **옳은** 것은 어느 것일까요?",
        choices: ["모든 소수는 홀수예요.", "합성수의 약수는 3개 이상이에요.", "1은 가장 작은 소수예요.", "두 소수를 더하면 항상 짝수예요."],
        answer: 1,
        hints: ["2를 떠올려 보세요.", "틀린 보기마다 맞지 않는 예를 하나씩 찾아보세요."],
        explain: "2는 짝수인 소수라서 첫째는 틀려요. 1은 소수가 아니라서 셋째도 틀려요. $2 + 3 = 5$는 홀수라서 넷째도 틀려요. 합성수는 1과 자기 자신 말고도 약수가 있으니 약수가 3개 이상이에요.",
      },
    },
    {
      id: "square-three-ways",
      title: "세 가지 모양, 그중 하나는 정사각형",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "타일을 남김없이 써서 직사각형을 **정확히 3가지** 만들 수 있고, 그 가운데 하나는 **정사각형**이 되는 타일 개수를 찾아보세요. (36장 이하)",
        widget: "PrimeTileRectangles",
        params: { n: 12, min: 1, max: 36 },
        goal: (s) => {
          const t = tiles(s);
          return !!t && t.shapes === 3 && t.divisors.length % 2 === 1;
        },
        hints: [
          "정사각형이 만들어지면 약수의 개수는 짝수일까요, 홀수일까요? 4, 9, 16의 약수를 세어 보세요.",
          "모양이 3가지이고 정사각형이 하나 있으면 약수는 5개예요. 약수가 5개인 수를 찾아요.",
        ],
        explain:
          "약수는 보통 16 = 1 × 16, 2 × 8처럼 서로 다른 두 수가 짝을 지어 나오지만, 정사각형 4 × 4가 되는 짝은 약수가 4 하나뿐이라 약수의 개수가 홀수가 돼요. 모양 3가지에 정사각형이 하나면 약수는 $2 + 2 + 1 = 5$개, 36 이하에서는 16(1, 2, 4, 8, 16)뿐이에요. 1 × 16, 2 × 8, 4 × 4로 3가지예요.",
      },
    },
  ],

  outro: [
    {
      scene: "workshop",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "minseo", mood: "happy", pose: "point" }],
      prop: { item: "box", label: "타일 13장" },
      lines: [
        { who: "doyun", text: "한 장 늘었다고 모양이 느는 게 아니었네. $1 \\times 13$뿐이야." },
        { who: "minseo", text: "2줄부터 12줄까지는 꼭\u00a0맞는 게 없었어." },
      ],
    },
    {
      scene: "workshop",
      actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "junho", text: "약수가 1과 자기\u00a0자신뿐이면 한 줄밖에 안 되는구나!" },
        { who: "pago", text: "그런 수를 **소수**라고 해요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M1PrimeTileRows" },
    line: "약수가 1과 자기 자신뿐이면 소수, 3개 이상이면 합성수예요. 1은 둘 다 아니에요.",
  },
};

export default lesson;
