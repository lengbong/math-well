/**
 * 나누어떨어지지 않는 나눗셈 — 초6 소수의 나눗셈.
 * 핵심: 나머지가 되풀이되면 몫의 숫자도 끝없이 되풀이된다. 그래서 필요한 자리까지 반올림해 나타내고,
 * 물건을 담는 문제처럼 몫이 자연수여야 하면 몫과 남는 양을 구한다.
 * 그림: 앞 레슨의 나눠 주기 판(주황 1, 파란 0.1, 초록 0.01)으로 "쪼개도 늘 같은 개수가 남는" 것을 먼저 보고,
 * 몫 반올림 돋보기(주황 점 = 몫, 회색 점선 = 한가운데)로 더 가까운 쪽을 고른다. 남는 양은 재기 막대의 빨간 부분.
 */
import type { Lesson } from "@/content/types";
import type { QuotientRounderState } from "@/widgets/QuotientRounder";
import type { DecimalMeasureBarState } from "@/widgets/DecimalMeasureBar";

const rounder = (s: unknown): QuotientRounderState | null =>
  s && typeof s === "object" && "place" in s && "rounded" in s ? (s as QuotientRounderState) : null;
const bar = (s: unknown): DecimalMeasureBarState | null =>
  s && typeof s === "object" && "whole" in s && "remainder" in s ? (s as DecimalMeasureBarState) : null;

const lesson: Lesson = {
  conceptId: "e6-quotient-rounding",

  hook: {
    title: "물 1 L를 세 컵에",
    comic: [
      {
        scene: "sports",
        narration: "축구 끝!",
        actors: [{ who: "doyun", mood: "happy" }, { who: "junho", mood: "neutral" }],
        prop: { item: "bottle", label: "물 1 L" },
        lines: [{ who: "doyun", text: "물 1 L, 세 컵에 똑같이 나눠 마시자." }],
      },
      {
        scene: "sports",
        actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "minseo", mood: "worried" }],
        lines: [
          { who: "junho", text: "$10 \\div 3$은 3이니까 한\u00a0컵에 0.3 L씩이면 끝!" },
          { who: "minseo", text: "0.3 L씩 세\u00a0컵이면 0.9 L야. 0.1 L가 남잖아." },
        ],
      },
      {
        scene: "sports",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "pago", pose: "peek", mood: "thinking" }],
        lines: [
          { who: "harin", text: "남은 0.1 L를 또 셋으로 나누면 이번엔 끝나?" },
          { who: "pago", text: "계속 쪼개서 나누면 언젠가 딱 끝날까요?" },
        ],
      },
    ],
    md: "앞에서 배운 나눠 주기 판으로 해 봐요. '똑같이 나눠 주기'와 '남은 것 쪼개기'를 번갈아 눌러 보세요.",
    widget: { widget: "DecimalShareBoard", params: { dividend: 1, divisor: 3, unit: "L", lock: ["dividend", "divisor"] } },
  },

  steps: [
    {
      id: "endless-quotient",
      title: "끝나지 않는 몫",
      blocks: [
        {
          type: "text",
          md: "이번에는 2 L를 3명에게 똑같이 나눠 보세요. 나눠 줄 때마다 **몇 개가 남는지** 눈여겨보세요.",
        },
        {
          type: "widget",
          widget: "DecimalShareBoard",
          params: { dividend: 2, divisor: 3, unit: "L", lock: ["dividend", "divisor"] },
          caption: "파란 막대를 나눠 줄 때 몇 개가 남나요? 초록 칸을 나눠 줄 때는요?",
        },
        {
          type: "text",
          md: "파란 0.1 막대 20개를 6개씩 주면 **2개**가 남고, 그 2개를 쪼갠 초록 0.01 칸 20개를 6개씩 주면 또 **2개**가 남아요. 몇 번을 쪼개도 '20개를 6개씩, 2개 남음'이 되풀이돼요. 그래서 몫은 $2 \\div 3 = 0.666\\cdots$처럼 6이 **끝없이 이어져요.**",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$2 \\div 3$의 몫에서 소수 다섯째 자리 숫자는 무엇일까요?",
            choices: ["3", "6", "7", "0"],
            answer: 1,
            hints: ["남은 수가 계속 같다면 몫의 숫자도 계속 같아요.", "소수 첫째, 둘째, 셋째 자리 숫자가 모두 무엇이었나요?"],
            explain: "$2 \\div 3 = 0.66666\\cdots$으로 6이 끝없이 되풀이되니 소수 다섯째 자리 숫자도 **6**이에요.",
          },
        },
        {
          type: "anim",
          anim: "E6WaterThirdsZoom",
          caption: "남은 조각을 10배로 크게 보면 처음과 같은 모양이에요. 쪼갤 때마다 몇 개가 남나요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: "남는 것(나머지)이 앞에서 나온 수와 같아지면 같은 계산이 되풀이되어 **몫의 숫자도 끝없이 되풀이돼요.** 이런 나눗셈은 몫을 끝까지 쓸 수 없어요.",
        },
        {
          type: "widget",
          widget: "QuotientRounder",
          params: { dividend: 2, divisor: 3, round: false },
          caption: "세로셈 기록으로도 볼 수 있어요. '한 자리 더 구하기'를 눌러 보세요. 남은 수가 계속 2인가요?",
        },
      ],
    },
    {
      id: "round-quotient",
      title: "반올림하여 나타내기",
      blocks: [
        {
          type: "text",
          md: "$7 \\div 6 = 1.1666\\cdots$도 끝이 없어요. 그럼 몫을 어디까지 쓸까요? 돋보기는 몫(**주황 점**)이 1.1과 1.2 사이 어디쯤 있는지 크게 보여 줘요.",
        },
        {
          type: "widget",
          widget: "QuotientRounder",
          params: { dividend: 7, divisor: 6, place: 1, start: 3 },
          caption: "주황 점은 1.1과 1.2 가운데 어느 쪽에 더 가까운가요? 회색 점선 '한가운데'와 견주어 보세요. 반올림할 자리도 바꿔 보세요.",
        },
        {
          type: "text",
          md: `주황 점이 한가운데(1.15)를 넘었으니 1.2에 더 가까워요. 이렇게 **더 가까운 쪽**을 골라 필요한 자리까지만 나타내는 것이 **반올림**이에요.
가까운 쪽은 바로 아래 자리 숫자로 알 수 있어요. 0~4이면 버리고, 5~9이면 올려요. 소수 첫째 자리까지는 둘째 자리 숫자 6을 보고 올려서 $1.2$, 소수 둘째 자리까지는 셋째 자리 숫자 6을 보고 올려서 $1.17$이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$5 \\div 7$의 몫을 반올림하여 소수 첫째 자리까지 나타내 보세요.",
            answer: 0.7,
            hints: ["소수 둘째 자리까지 먼저 구해요.", "$5 \\div 7 = 0.71\\cdots$이에요. 소수 둘째 자리 숫자 1은 올릴까요, 버릴까요?"],
            explain: "$5 \\div 7 = 0.714\\cdots$이에요. 소수 둘째 자리 숫자가 1이라 버리면 **0.7**이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$1.1666\\cdots$을 소수 첫째 자리까지 나타낼 때 뒤를 그냥 잘라 $1.1$이라고 쓰면 반올림이 아니에요. 돋보기에서 보듯 실제 몫은 $1.1$보다 $1.2$에 더 가까워요.",
        },
      ],
    },
    {
      id: "one-more-digit",
      title: "한 자리 더 구해야 하는 까닭",
      blocks: [
        {
          type: "text",
          md: "$20 \\div 7$의 몫을 **소수 둘째 자리까지** 반올림하려고 해요. 몫을 몇 자리까지 구해야 돋보기에 반올림한 답이 나타날까요? '한 자리 더 구하기'를 눌러 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "$20 \\div 7$의 몫을 반올림하여 **소수 둘째 자리까지** 나타내 보세요. 몫을 필요한 만큼 구하면 답이 나타나요.",
            widget: "QuotientRounder",
            params: { dividend: 20, divisor: 7, place: 2, lock: ["place"] },
            goal: (s) => {
              const r = rounder(s);
              return !!r && r.place === 2 && r.rounded !== null && Math.abs(r.rounded - 2.86) < 1e-9;
            },
            hints: ["소수 둘째 자리까지 나타내려면 소수 몇째 자리 숫자가 필요할까요?", "소수 셋째 자리까지 구해 보세요."],
            explain: "$20 \\div 7 = 2.857\\cdots$이에요. 소수 셋째 자리 숫자가 7이라 올리면 **2.86**이에요. 소수 셋째 자리까지 구해야 반올림할 수 있었어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "반올림하려면 **구하려는 자리보다 한 자리 아래 숫자**를 알아야 해요. 그 숫자를 보고 올릴지 버릴지 정하니까요. 소수 ■째 자리까지 나타내려면 몫을 그보다 **한 자리 아래**까지 구해요.",
        },
      ],
    },
    {
      id: "leftover",
      title: "나누어 담고 남는 양",
      blocks: [
        {
          type: "text",
          md: "쌀 **15.7 kg**을 한 봉지에 **3 kg**씩 담아요. 봉지는 몇 개가 되고 쌀은 얼마나 남을까요? 봉지 수는 $5.23\\cdots$개처럼 쓸 수 없으니 **몫을 자연수까지만** 구해요.",
        },
        {
          type: "widget",
          widget: "DecimalMeasureBar",
          params: { a: 15.7, b: 3, unit: "kg", mode: "leftover", lock: ["b"], min: 1, max: 20 },
          caption: "파란 조각 하나가 3 kg 한 봉지, 빨간 부분이 남는 쌀이에요. 쌀의 양을 바꿔 보세요. 빨간 부분이 3 kg보다 많아질 수 있나요?",
        },
        {
          type: "text",
          md: "파란 조각이 5개, 곧 3 kg씩 5봉지에 담으면 15 kg이고 빨간 부분 **0.7 kg**이 남아요. 맞게 구했는지는 $3 \\times 5 + 0.7 = 15.7$로 확인해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "끈 20.5 m를 4 m씩 자르면 몇 도막이 되고, 남는 끈은 몇 m일까요? 남는 끈의 길이를 답해 보세요.",
            answer: 0.5,
            unit: "m",
            hints: ["4 m씩 몇 도막을 자를 수 있는지 자연수로 먼저 구해요.", "$4 \\times 5 = 20$이에요. 20.5에서 20을 빼면?"],
            explain: "4 m씩 5도막을 자르면 20 m이고, $20.5 - 20 = 0.5$이니 **0.5 m**가 남아요. 확인: $4 \\times 5 + 0.5 = 20.5$.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "남는 양의 소수점을 빠뜨려 '5봉지, 7 kg 남음'이라고 쓰면 안 돼요. 남는 양은 **나누는 수(3 kg)보다 작아야** 해요. 7 kg이 남았다면 두 봉지를 더 담을 수 있었겠죠.",
        },
        {
          type: "callout",
          tone: "story",
          title: "반올림할까, 남길까?",
          md: "한 사람이 낼 돈이나 한 병에 담을 물처럼 잘게 나눌 수 있으면 **반올림**해서 나타내요. 봉지, 상자, 도막처럼 하나씩 세는 것이면 **몫을 자연수로 하고 남는 양**을 구해요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-where-used",
      question: "끝나지 않는 나눗셈은 어디서 만나요?",
      answer: [
        {
          type: "text",
          md: "생각보다 자주 만나요. 피자 1판을 3명이, 10000원을 3명이 똑같이 나누면 $10000 \\div 3 = 3333.33\\cdots$(원)이라 끝나지 않아요. 기록의 평균을 낼 때도 $10 \\div 3$처럼 끝나지 않는 몫이 흔히 나와요.",
        },
      ],
      children: [
        {
          id: "why-money-split",
          question: "그럼 10000원은 어떻게 나눠 내요?",
          answer: [
            {
              type: "text",
              md: "돈은 1원보다 작게 낼 수 없으니 상황에 맞게 정해요. 한 사람이 3333원씩 내면 1원이 모자라고, 3334원씩 내면 2원이 남아요. 그래서 '두 사람은 3333원, 한 사람은 3334원'처럼 나누기도 해요. 길이나 들이처럼 잘게 나눌 수 있는 양이면 반올림해서 나타내요.",
            },
          ],
          leadsTo: "e6-decimal-div-natural",
        },
      ],
    },
    {
      id: "why-repeat",
      question: "왜 같은 숫자가 끝없이 나와요?",
      answer: [
        {
          type: "text",
          md: "0을 내려 쓰는 단계부터는 **남은 수만이 다음 계산을 정해요.** 남은 수가 앞에서와 같으면 다음 계산도 앞에서와 똑같고, 그다음도 똑같아요. 그래서 몫의 숫자가 같은 순서로 되풀이돼요.",
        },
      ],
      children: [
        {
          id: "why-few-remainders",
          question: "남은 수는 몇 가지나 나올 수 있어요?",
          answer: [
            {
              type: "text",
              md: "남은 수는 **나누는 수보다 작아요.** 7로 나누면 남은 수는 0, 1, 2, 3, 4, 5, 6 가운데 하나예요. 계속 나누다 보면 언젠가 0이 되어 끝나거나, 앞에서 나온 수가 다시 나와 되풀이될 수밖에 없어요.",
            },
            {
              type: "text",
              md: "$20 \\div 7 = 2.857142857142\\cdots$처럼 여섯 숫자 857142가 한 덩어리로 되풀이되기도 해요. 중학교에서 이런 소수를 더 자세히 배워요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-five-up",
      question: "왜 5부터 올려요?",
      answer: [
        {
          type: "text",
          md: "반올림은 **더 가까운 쪽**을 고르는 방법이에요. 1.1과 1.2 사이를 10칸으로 나누면 1.15가 한가운데예요. 1.15보다 크면 1.2에 가깝고, 작으면 1.1에 가까워요. 아래 자리 숫자가 5 이상이면 한가운데이거나 그보다 위쪽이라 올려요.",
        },
      ],
      children: [
        {
          id: "why-exact-middle",
          question: "딱 한가운데인 1.15는요?",
          answer: [
            {
              type: "text",
              md: "1.15는 1.1과 1.2에서 똑같이 떨어져 있어서 어느 쪽도 더 가깝지 않아요. 그래서 '5는 올린다'고 **약속**해 두었어요. 약속이 있으면 누가 계산해도 같은 답이 나와요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-not-cut",
      question: "그냥 뒷자리를 잘라 버리면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "자르는 것도 어림하는 방법(**버림**)이긴 해요. 하지만 $1.1666\\cdots$을 잘라 $1.1$로 쓰면 실제 값과 약 0.07이나 차이 나요. 반올림한 $1.2$는 약 0.03만 차이 나요. 실제 몫에 가장 가깝게 나타내려면 반올림이 좋아요.",
        },
      ],
      children: [
        {
          id: "why-round-up-boat",
          question: "그럼 올림이나 버림은 언제 써요?",
          answer: [
            {
              type: "text",
              md: "상황이 정해 줘요. 25명이 4명씩 타는 보트를 타려면 $25 \\div 4 = 6.25$라서 보트 6척으로는 1명이 남으니 **7척**(올림)이 필요해요. 반대로 25000원으로 4000원짜리 책을 사면 6권까지만 살 수 있어요(버림).",
            },
          ],
        },
      ],
    },
    {
      id: "why-leftover-point",
      question: "남는 양의 소수점은 왜 그 자리에 찍어요?",
      answer: [
        {
          type: "text",
          md: "남는 양은 나누어지는 수에서 덜어 내고 **실제로 남은 양**이라서 단위가 그대로예요. 15.7 kg에서 15 kg을 덜어 냈으니 0.7 kg이 남아요. 세로셈에서도 남는 양의 소수점은 나누어지는 수의 소수점과 같은 자리에 맞춰 찍어요.",
        },
      ],
      children: [
        {
          id: "why-check-leftover",
          question: "맞게 구했는지 어떻게 확인해요?",
          answer: [
            {
              type: "text",
              md: "$(\\text{나누는 수}) \\times (\\text{몫}) + (\\text{남는 양}) = (\\text{나누어지는 수})$가 되는지 보면 돼요. 그리고 남는 양이 나누는 수보다 작은지도 꼭 확인해요.",
            },
          ],
          leadsTo: "e6-decimal-div-natural",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "round-8-3",
      title: "몫 반올림하기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$8 \\div 3$의 몫을 반올림하여 소수 첫째 자리까지 나타내 보세요.",
        answer: 2.7,
        hints: ["소수 둘째 자리까지 구해 보세요.", "$8 \\div 3 = 2.66\\cdots$이에요."],
        explain: "$8 \\div 3 = 2.666\\cdots$이에요. 소수 둘째 자리 숫자가 6이라 올리면 **2.7**이에요.",
      },
    },
    {
      id: "juice-left",
      title: "남는 음료",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "음료 13.4 L를 3 L짜리 통에 가득가득 나누어 담으려고 해요. 통을 가득 채우고 남는 음료는 몇 L일까요?",
        answer: 1.4,
        unit: "L",
        hints: ["3 L 통을 몇 개 가득 채울 수 있는지 자연수로 구해요.", "$3 \\times 4 = 12$예요."],
        explain: "3 L씩 4통이면 12 L이고 $13.4 - 12 = 1.4$이니 **1.4 L**가 남아요. 1.4는 3보다 작으니 알맞아요.",
      },
    },
    {
      id: "rice-amount",
      title: "쌀은 모두 몇 kg?",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "쌀을 한 봉지에 3 kg씩 담았더니 **6봉지**가 되고 **0.4 kg**이 남았어요. 처음 쌀의 양을 맞춰 보세요.",
        widget: "DecimalMeasureBar",
        params: { a: 10, b: 3, unit: "kg", mode: "leftover", lock: ["b"], min: 1, max: 20 },
        goal: (s) => {
          const m = bar(s);
          return !!m && m.whole === 6 && Math.abs(m.remainder - 0.4) < 1e-9;
        },
        hints: ["봉지에 담긴 쌀은 모두 몇 kg인가요?", "$3 \\times 6$에 남는 0.4를 더해요."],
        explain: "$3 \\times 6 + 0.4 = 18.4$이니 처음 쌀은 **18.4 kg**이에요.",
      },
    },
    {
      id: "which-digit",
      title: "어디까지 구할까?",
      level: 2,
      question: {
        kind: "choice",
        prompt: "몫을 반올림하여 **소수 둘째 자리까지** 나타내려고 해요. 몫을 적어도 어느 자리까지 구해야 할까요?",
        choices: ["소수 첫째 자리", "소수 둘째 자리", "소수 셋째 자리", "소수 넷째 자리"],
        answer: 2,
        hints: ["반올림할 때 어느 자리 숫자를 보고 올릴지 버릴지 정했나요?"],
        explain: "소수 둘째 자리까지 나타내려면 그 바로 아래인 **소수 셋째 자리** 숫자를 보고 반올림해요.",
      },
    },
    {
      id: "round-difference",
      title: "두 어림값의 차",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$17 \\div 6$의 몫을 반올림하여 소수 첫째 자리까지 나타낸 수와, 반올림하여 소수 둘째 자리까지 나타낸 수의 차를 구해 보세요.",
        answer: 0.03,
        hints: ["$17 \\div 6$을 소수 셋째 자리까지 구해요.", "$17 \\div 6 = 2.833\\cdots$이에요. 두 어림값을 각각 구해 큰 수에서 작은 수를 빼요."],
        explain: "$17 \\div 6 = 2.833\\cdots$이에요. 소수 첫째 자리까지는 $2.8$, 소수 둘째 자리까지는 $2.83$이에요. 차는 $2.83 - 2.8 = 0.03$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "sports",
      actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised" }],
      prop: { item: "cup", count: 3, label: "$0.333\\cdots$ L씩" },
      lines: [
        { who: "minseo", text: "쪼개서 나눠 줘도 또 1개가 남아. 계속 그래." },
        { who: "junho", text: "0.3이 아니라 $0.333\\cdots$, 3이 끝없이 이어지는구나!" },
      ],
    },
    {
      scene: "sports",
      actors: [{ who: "doyun", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [{ who: "pago", text: "끝나지 않는 몫은 필요한 자리까지 반올림해서 나타내요." }],
    },
  ],
  summary: {
    picture: { anim: "E6WaterThirdsZoom" },
    tex: "1 \\div 3 = 0.333\\cdots",
    line: "남는 수가 되풀이되면 몫도 끝없이 되풀이돼요. 필요한 자리까지 반올림해요.",
  },
};

export default lesson;
