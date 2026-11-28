/**
 * 나누어떨어지지 않는 나눗셈 — 초6 소수의 나눗셈.
 * 핵심: 나머지가 되풀이되면 몫의 숫자도 끝없이 되풀이된다. 그래서 필요한 자리까지 반올림해 나타내고,
 * 물건을 담는 문제처럼 몫이 자연수여야 하면 몫과 남는 양을 구한다.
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
    title: "물 10 L를 세 병에",
    md: `물 **10 L**를 병 3개에 똑같이 나누어 담으려고 해요. 한 병에 몇 L씩 담으면 될까요?

$10 \\div 3$을 계산해 보면 3이 나오고 1이 남아요. 0을 내려 쓰면 또 3, 또 1이 남고… 아무리 계속해도 끝나지 않아요.
그럼 물병에는 뭐라고 적어야 할까요? 아래에서 한 자리씩 더 구해 보며 무슨 일이 일어나는지 보세요.`,
    widget: { widget: "QuotientRounder", params: { dividend: 10, divisor: 3, place: 1 } },
  },

  steps: [
    {
      id: "endless-quotient",
      title: "끝나지 않는 몫",
      blocks: [
        {
          type: "text",
          md: "$2 \\div 3$을 한 자리씩 구해 보세요. 아래 기록에서 **남은 수**를 눈여겨보세요.",
        },
        {
          type: "widget",
          widget: "QuotientRounder",
          params: { dividend: 2, divisor: 3, place: 1, lock: ["place"] },
          caption: "남은 수가 앞에서 나온 수와 같아지면 그다음엔 어떤 일이 생길까요?",
        },
        {
          type: "text",
          md: "남은 수가 계속 2예요. 0을 내려 쓰면 늘 $20 \\div 3$을 하게 되니 몫의 숫자도 늘 6이에요. 그래서 $2 \\div 3 = 0.666\\cdots$처럼 **끝없이 이어져요.**",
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
          type: "callout",
          tone: "idea",
          md: "나머지가 앞에서 나온 수와 같아지면 같은 계산이 되풀이되어 **몫의 숫자도 끝없이 되풀이돼요.** 이런 나눗셈은 몫을 끝까지 쓸 수 없어요.",
        },
      ],
    },
    {
      id: "round-quotient",
      title: "반올림하여 나타내기",
      blocks: [
        {
          type: "text",
          md: `끝없는 몫은 **반올림**해서 필요한 자리까지만 나타내요. 반올림은 구하려는 자리 바로 아래 숫자가 0~4이면 버리고, 5~9이면 올리는 방법이에요.
$7 \\div 6$의 몫을 구하고, 반올림할 자리를 바꿔 가며 돋보기를 보세요.`,
        },
        {
          type: "widget",
          widget: "QuotientRounder",
          params: { dividend: 7, divisor: 6, place: 1 },
          caption: "몫은 두 후보 가운데 어느 쪽에 더 가까운가요? 노란 '한가운데' 선과 견주어 보세요.",
        },
        {
          type: "text",
          md: "$7 \\div 6 = 1.1666\\cdots$이에요. 소수 첫째 자리까지 나타내면 둘째 자리 숫자가 6이라 올려서 $1.2$, 소수 둘째 자리까지 나타내면 셋째 자리 숫자가 6이라 올려서 $1.17$이에요.",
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
          md: "반올림하려면 **구하려는 자리보다 한 자리 아래 숫자**를 알아야 해요. 그 숫자를 보고 올릴지 버릴지 정하니까요.",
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
          md: "몫을 반올림하여 **소수 ■째 자리까지** 나타내려면, 몫을 그보다 **한 자리 아래**까지 구한 뒤 그 숫자로 반올림해요.",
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
          caption: "쌀의 양을 바꿔 보세요. 남는 양이 3 kg보다 많아질 수 있나요?",
        },
        {
          type: "text",
          md: "3 kg씩 5봉지에 담으면 15 kg이고 **0.7 kg**이 남아요. 맞게 구했는지는 $3 \\times 5 + 0.7 = 15.7$로 확인해요.",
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
};

export default lesson;
