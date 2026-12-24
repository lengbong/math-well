/**
 * 산포도와 표준편차 — 중3 통계(산포도).
 * 위젯: DispersionDeviationBoard(점을 끌면 편차 화살표, 편차의 제곱 막대, 분산, 표준편차가 함께 바뀐다).
 * 표준편차는 값이 자연수로 떨어지는 자료를 주로 쓰고, 그렇지 않을 때는 "제곱하여 분산이 되는 양수"로만 말한다.
 * 움직이는 그림: M3DispersionSquares(나 선수의 편차 1, 3, −5, 1을 한 변으로 하는 정사각형 넓이 1 + 9 + 25 + 1 = 36을
 * 네 정사각형에 고르게 나누면 9칸 = 분산, 그 한 변 3점 = 표준편차). 만화, 도입 위젯, 그림이 같은 두 선수의 기록을 쓴다.
 */
import type { Lesson } from "@/content/types";
import type { DispersionState } from "@/widgets/DispersionDeviationBoard";

const st = (s: unknown): DispersionState | null =>
  s && typeof s === "object" && "variance" in s && "mean" in s && "values" in s ? (s as DispersionState) : null;
const same = (a: number, b: number) => Math.abs(a - b) < 1e-9;

/** 양궁 연습: 두 선수가 4발씩 쏜 점수. 평균은 둘 다 7점 */
const ARCHER_A = { data: [8, 6, 6, 8], min: 0, max: 10, unit: "점", names: ["1발", "2발", "3발", "4발"] };
const ARCHER_B = { data: [8, 10, 2, 8], min: 0, max: 10, unit: "점", names: ["1발", "2발", "3발", "4발"] };
/** 닷새 동안 하루에 푼 수학 문제 수 */
const DAYS = ["월", "화", "수", "목", "금"];
const SOLVE = { data: [4, 6, 7, 8, 10], min: 0, max: 14, unit: "개", names: DAYS };

const lesson: Lesson = {
  conceptId: "m3-dispersion",

  hook: {
    title: "평균이 같은 두 양궁 선수",
    comic: [
      {
        scene: "sports",
        narration: "양궁부 연습, 4발씩 쏜 점수",
        actors: [{ who: "teacher", name: "감독님", mood: "thinking", pose: "think" }, { who: "doyun", mood: "neutral" }],
        lines: [
          { who: "doyun", text: "가\u00a0선수는 8,\u00a06,\u00a06,\u00a08점, 나\u00a0선수는 8,\u00a010,\u00a02,\u00a08점이에요." },
          { who: "teacher", text: "둘 다 평균 7점이네. 내일 시합엔 한\u00a0명만 나갈 수 있는데…" },
        ],
      },
      {
        scene: "sports",
        actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "minseo", mood: "thinking" }],
        lines: [
          { who: "junho", text: "평균이 같으면 실력도 같지. 가위바위보로 뽑자!" },
          { who: "minseo", text: "나\u00a0선수는 2점도 있고 10점도 있는데?" },
        ],
      },
      {
        scene: "sports",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "junho", mood: "surprised" }],
        lines: [{ who: "harin", text: "얼마나 들쭉날쭉한지도 수\u00a0하나로 나타낼 수 있을까?" }],
      },
    ],
    md: "아래는 나 선수의 기록이에요. 점을 끌어 보면서 평균에서 **얼마나 떨어져 있는지** 살펴보세요.",
    widget: { widget: "DispersionDeviationBoard", params: { ...ARCHER_B, show: ["deviation"], table: false } },
  },

  steps: [
    {
      id: "spread",
      title: "평균만으로는 모자라요",
      blocks: [
        {
          type: "text",
          md: `두 선수의 기록을 위아래로 놓아 보았어요. 점선이 평균 7점이에요. 가 선수의 점은 평균 가까이 모여 있고, 나 선수의 점은 멀리 흩어져 있어요.

평균, 중앙값 같은 **대푯값**은 자료가 어디쯤 모여 있는지를 알려 줘요. 하지만 자료가 **얼마나 흩어져 있는지**는 알려 주지 않아요. 자료가 흩어져 있는 정도를 하나의 수로 나타낸 값을 **산포도**라고 해요.`,
        },
        { type: "widget", widget: "DispersionDeviationBoard", params: { ...ARCHER_A, show: ["deviation"], table: false }, caption: "가 선수: 화살표가 짧아요" },
        { type: "widget", widget: "DispersionDeviationBoard", params: { ...ARCHER_B, show: ["deviation"], table: false }, caption: "나 선수: 화살표가 길어요. 2점을 맞힌 3발의 화살표가 특히 길지요?" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "점수가 평균 가까이에 **더 고르게 모여 있는** 선수는 누구일까요?",
            choices: ["가 선수", "나 선수", "평균이 같으니 똑같아요"],
            answer: 0,
            hints: ["두 그림에서 평균선과 점 사이의 화살표 길이를 비교해 보세요."],
            explain: "가 선수의 점수는 모두 평균 7점에서 1점씩만 떨어져 있어요. 나 선수는 2점처럼 5점이나 떨어진 기록이 있어요. 평균이 같아도 **흩어진 정도**는 가 선수가 훨씬 작아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "대푯값은 자료의 **가운데**를, 산포도는 자료가 그 가운데에서 **얼마나 흩어져 있는지**를 나타내요. 둘을 함께 봐야 자료를 제대로 알 수 있어요.",
        },
      ],
    },
    {
      id: "deviation",
      title: "편차: 평균에서 얼마나 떨어졌나",
      blocks: [
        {
          type: "text",
          md: `흩어진 정도를 재려면 먼저 변량 하나하나가 평균에서 얼마나 떨어져 있는지 알아야 해요. 변량에서 평균을 뺀 값을 그 변량의 **편차**라고 해요.

평균보다 큰 변량의 편차는 **양수**(오른쪽 화살표), 평균보다 작은 변량의 편차는 **음수**(왼쪽 화살표)예요. 평균과 같은 변량의 편차는 0이에요.`,
        },
        { type: "math", tex: "(\\text{편차}) = (\\text{변량}) - (\\text{평균})" },
        {
          type: "widget",
          widget: "DispersionDeviationBoard",
          params: { ...SOLVE, show: ["deviation"] },
          caption: "하루에 푼 문제 수예요. 점을 이리저리 옮기면서 '편차의 합'을 지켜보세요. 0이 아닌 때가 있나요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "처음 자료 4, 6, 7, 8, 10(개)에서 **4개**의 편차는 얼마일까요?",
            answer: -3,
            hints: ["먼저 평균을 구해요. 총합은 35, 변량은 5개예요.", "편차는 (변량) − (평균)이에요. 4는 평균보다 작으니 편차는 음수예요."],
            explain: "평균은 $35 \\div 5 = 7$(개)이에요. 4의 편차는 $4 - 7 = -3$이에요. 다른 편차도 구하면 $-3, -1, 0, 1, 3$이고, 모두 더하면 0이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**편차의 합은 언제나 0**이에요. 평균보다 큰 쪽의 편차와 작은 쪽의 편차가 정확히 서로 없어지기 때문이에요. 위젯에서 점을 아무리 옮겨도 '편차의 합'은 0이었지요?",
        },
      ],
    },
    {
      id: "variance",
      title: "분산: 편차를 제곱해서 평균 내기",
      blocks: [
        {
          type: "text",
          md: `편차를 그냥 더하면 늘 0이 되어 흩어진 정도를 잴 수 없어요. 그래서 편차를 **제곱**해요. 제곱하면 음수도 양수가 되어, 평균에서 멀수록 큰 값이 돼요.

편차의 제곱의 평균을 **분산**이라고 해요. 위젯 아래쪽 막대가 편차의 제곱이고, 막대 높이의 평균(점선)이 분산이에요.`,
        },
        {
          type: "math",
          tex: "\\begin{gathered}(\\text{분산}) \\\\ = \\frac{\\{(\\text{편차})^2\\text{의 총합}\\}}{(\\text{변량의 개수})}\\end{gathered}",
        },
        {
          type: "widget",
          widget: "DispersionDeviationBoard",
          params: { ...SOLVE, show: ["deviation", "square"] },
          caption: "4개인 월요일 점을 0까지 끌어 보세요. 막대 하나가 얼마나 빨리 커지나요?",
        },
        {
          type: "math",
          tex: "\\begin{aligned}&\\frac{(-3)^2+(-1)^2+0^2+1^2+3^2}{5} \\\\ &= \\frac{9+1+0+1+9}{5} = \\frac{20}{5} = 4\\end{aligned}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "가 선수의 기록 8, 6, 6, 8(점)의 분산을 구해 보세요. 평균은 7점이에요.",
            answer: 1,
            hints: ["편차는 $1, -1, -1, 1$이에요.", "편차를 제곱해 모두 더한 뒤 변량의 개수 4로 나눠요."],
            explain: "편차의 제곱은 $1, 1, 1, 1$이고 총합은 4예요. 분산은 $4 \\div 4 = 1$이에요. 같은 방법으로 나 선수는 편차가 $1, 3, -5, 1$이라 분산이 $(1+9+25+1) \\div 4 = 9$예요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "점을 옮겨서 **평균은 7개 그대로**, **분산은 2**가 되게 만들어 보세요.",
            widget: "DispersionDeviationBoard",
            params: { ...SOLVE, show: ["deviation", "square"] },
            goal: (s) => {
              const m = st(s);
              return !!m && m.n === 5 && same(m.mean, 7) && same(m.variance, 2);
            },
            hints: [
              "분산이 2이려면 편차의 제곱의 총합이 $2 \\times 5 = 10$이어야 해요. 지금은 20이에요.",
              "양 끝의 4와 10을 평균 쪽으로 한 칸씩 당겨 보세요. 평균은 그대로일까요?",
            ],
            explain:
              "자료를 5, 6, 7, 8, 9로 만들면 편차는 $-2, -1, 0, 1, 2$, 편차의 제곱의 총합은 $4+1+0+1+4 = 10$이라 분산은 $10 \\div 5 = 2$예요. 양 끝을 똑같이 당겼으니 평균 7도 그대로예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "분산은 편차의 제곱을 **더한 것에서 멈추면 안 돼요**. 그 총합을 변량의 개수로 나눠야 해요. 그래야 변량이 4개인 자료와 10개인 자료의 흩어진 정도를 공평하게 비교할 수 있어요.",
        },
      ],
    },
    {
      id: "sd",
      title: "표준편차: 단위를 되돌리기",
      blocks: [
        { type: "anim", anim: "M3DispersionSquares", caption: "편차를 제곱한 넓이를 고르게 나누고, 그 정사각형의 한 변을 재어 보세요." },
        {
          type: "check",
          key: "sd.3",
          question: {
            kind: "numeric",
            prompt: "어떤 자료의 분산이 **16**이에요. 표준편차는 얼마일까요?",
            answer: 4,
            hints: ["제곱해서 16이 되는 양수를 찾아요."],
            explain: "$4^2 = 16$이니 표준편차는 4예요. $(-4)^2$도 16이지만, 표준편차는 **양수**로 정해요.",
          },
        },
        {
          type: "text",
          md: `그런데 왜 굳이 한 변의 길이를 잴까요? 분산에는 아쉬운 점이 하나 있어요. 편차를 제곱했으니 단위도 제곱이 돼요. 점수의 분산은 '점²'처럼 어색한 단위가 되고, 값도 원래 자료보다 훨씬 커져요.

그래서 분산을 다시 원래 단위로 되돌린 값을 써요. **제곱하여 분산이 되는 양수**, 곧 분산의 양의 제곱근을 **표준편차**라고 해요.`,
        },
        { type: "math", tex: "(\\text{표준편차}) = \\sqrt{(\\text{분산})}" },
        {
          type: "widget",
          widget: "DispersionDeviationBoard",
          params: { ...ARCHER_B, show: ["deviation", "square", "sd"] },
          caption: "나 선수의 기록이에요. 분산 9의 표준편차는 3점이에요. 노란 띠(평균 ± 표준편차)는 점을 옮기면 어떻게 변하나요?",
        },
        {
          type: "reveal",
          label: "분산이 제곱수가 아니면요?",
          blocks: [
            {
              type: "text",
              md: "자료 3, 5, 7, 9, 11은 평균이 7, 편차가 $-4, -2, 0, 2, 4$라서 분산이 $40 \\div 5 = 8$이에요. 표준편차는 **제곱하여 8이 되는 양수**예요. $2^2 = 4$, $3^2 = 9$이니 2와 3 사이에 있는 수이고, 위젯에서는 약 2.83으로 보여요. 이런 수를 정확히 나타내는 방법은 제곱근 단원에서 배워요.",
            },
          ],
        },
        {
          type: "callout",
          tone: "idea",
          md: "표준편차는 원래 자료와 **단위가 같아요**. 그래서 '나 선수의 점수는 평균 7점에서 대략 3점 안팎으로 흩어져 있다'처럼 말할 수 있어요. 표준편차가 클수록 자료가 넓게 흩어져 있어요.",
        },
      ],
    },
    {
      id: "compare",
      title: "흩어진 정도 비교하기",
      blocks: [
        {
          type: "text",
          md: `이제 감독님의 고민에 답할 수 있어요. 가 선수는 표준편차 1점, 나 선수는 표준편차 3점이에요. 평균이 같다면 **표준편차가 작은 가 선수**가 더 고르게, 꾸준하게 쏘는 선수예요.

산포도를 구하는 순서를 정리하면 이래요.

- 평균을 구해요.
- 변량마다 편차 = (변량) − (평균)을 구해요.
- 편차를 제곱해 평균을 내면 분산이에요.
- 제곱하여 분산이 되는 양수가 표준편차예요.`,
        },
        {
          type: "widget",
          widget: "DispersionDeviationBoard",
          params: { ...ARCHER_A, show: ["deviation", "square", "sd"] },
          caption: "가 선수의 점을 모두 한 칸씩 오른쪽으로 옮겨 보세요. 평균과 표준편차 중 무엇이 바뀌나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "두 반의 수학 점수 평균이 모두 70점이고, 표준편차는 1반이 6점, 2반이 11점이에요. 바르게 말한 것은 무엇일까요?",
            choices: [
              "1반 점수가 평균 가까이에 더 모여 있어요",
              "2반 점수가 평균 가까이에 더 모여 있어요",
              "2반이 1반보다 점수가 높아요",
              "평균이 같으니 분포도 같아요",
            ],
            answer: 0,
            hints: ["표준편차가 작다는 것은 무엇을 뜻하나요?"],
            explain: "표준편차가 작을수록 변량이 평균 가까이에 모여 있어요. 그래서 **1반**이 더 고르게 모여 있어요. 표준편차는 점수가 높고 낮음이 아니라 **흩어진 정도**만 알려 줘요.",
          },
        },
        {
          type: "callout",
          tone: "story",
          title: "꾸준함을 재는 수",
          md: "공장에서 과자 한 봉지의 무게를 잴 때도 평균만 보지 않아요. 평균이 딱 맞아도 어떤 봉지는 많이, 어떤 봉지는 적게 담기면 곤란하지요. 무게의 표준편차가 작을수록 고르게 담긴다는 뜻이라, 품질을 살필 때 함께 확인해요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-sum-zero",
      question: "왜 편차를 그냥 평균 내면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "편차의 합은 언제나 0이라서, 편차의 평균도 언제나 0이 돼요. 가 선수든 나 선수든 0이 나오니 흩어진 정도를 구별할 수 없어요.",
        },
      ],
      children: [
        {
          id: "why-sum-zero-proof",
          question: "편차의 합은 왜 꼭 0이 돼요?",
          answer: [
            {
              type: "text",
              md: "평균은 '총합을 똑같이 나눈 값'이에요. 그래서 (평균) × (변량의 개수) = (변량의 총합)이에요. 편차를 모두 더하면 (변량의 총합) − (평균) × (변량의 개수)가 되니 0이에요.",
            },
            {
              type: "math",
              tex: "\\begin{aligned}&(4-7)+(6-7)+(7-7)+(8-7)+(10-7) \\\\ &= 35 - 7 \\times 5 = 0\\end{aligned}",
            },
          ],
          leadsTo: "m1-representative-values",
        },
      ],
    },
    {
      id: "why-square",
      question: "음수를 없애려면 그냥 부호를 떼면 되잖아요. 왜 하필 제곱해요?",
      answer: [
        {
          type: "text",
          md: "좋은 생각이에요. 편차의 절댓값을 평균 내도 흩어진 정도를 나타낼 수 있고, 실제로 그렇게 재는 방법도 있어요. 다만 교과서에서 배우는 분산과 표준편차는 제곱을 써요. 제곱은 평균에서 멀리 떨어진 값을 더 크게 반영하고, 계산하고 다루기에 좋은 성질이 많아서 통계에서 가장 널리 써요.",
        },
      ],
      children: [
        {
          id: "why-square-positive",
          question: "음수를 제곱하면 왜 양수가 돼요?",
          answer: [
            {
              type: "text",
              md: "부호가 같은 두 수의 곱은 양수예요. $(-3)^2 = (-3) \\times (-3) = 9$처럼 음수끼리 곱하면 양수가 돼요. 그래서 편차를 제곱하면 평균보다 작은 쪽도, 큰 쪽도 모두 0 이상의 값이 돼요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
        {
          id: "why-square-far",
          question: "멀리 떨어진 값을 '더 크게' 반영한다는 게 무슨 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "편차가 1이면 제곱은 1, 편차가 5면 제곱은 25예요. 거리는 5배인데 제곱은 25배예요. 위젯의 막대에서 나 선수의 2점짜리 화살 하나가 막대 25를 만들어 분산을 크게 끌어올리는 것을 볼 수 있어요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-sd",
      question: "분산으로 이미 흩어진 정도를 쟀는데, 왜 표준편차를 또 구해요?",
      answer: [
        {
          type: "text",
          md: "분산은 편차를 제곱했기 때문에 단위가 '점²', 'cm²'처럼 제곱이 돼요. 키 자료의 분산이 25cm²라고 하면 넓이처럼 들려서 어색하지요. 제곱하여 분산이 되는 양수인 표준편차는 단위가 원래 자료와 같아서, 자료와 바로 비교할 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-sd-root",
          question: "'제곱하여 분산이 되는 양수'는 어떻게 구해요?",
          answer: [
            {
              type: "text",
              md: "분산이 9, 16, 25처럼 어떤 자연수의 제곱이면 3, 4, 5처럼 바로 구할 수 있어요. 분산이 8처럼 제곱수가 아니면 그 수는 2와 3 사이의 수예요. 이런 수는 제곱근을 이용해 나타내요.",
            },
          ],
          leadsTo: "m3-square-root",
        },
      ],
    },
    {
      id: "why-sd-zero",
      question: "표준편차가 0일 수도 있어요?",
      answer: [
        {
          type: "text",
          md: "네. 모든 변량이 같으면 편차가 모두 0이라 분산도, 표준편차도 0이에요. 위젯에서 점을 모두 평균 자리로 모아 보세요. 반대로 표준편차는 음수가 될 수 없어요. 편차의 제곱은 0 이상이고, 표준편차는 양수(또는 0)로 정했으니까요.",
        },
      ],
      children: [
        {
          id: "why-shift",
          question: "모든 변량에 똑같이 5점을 더하면 표준편차도 커져요?",
          answer: [
            {
              type: "text",
              md: "아니에요. 평균도 5점 커지니 편차는 그대로예요. 그래서 분산과 표준편차도 그대로예요. 자료 전체가 통째로 옮겨 갈 뿐, 흩어진 모양은 바뀌지 않아요. 5단계 위젯에서 점을 모두 한 칸씩 옮겨 보면 확인할 수 있어요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "dev-one",
      title: "편차 구하기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "자료 $4, 6, 8, 10, 12$에서 변량 **12**의 편차를 구해 보세요.",
        answer: 4,
        hints: ["평균부터 구해요. 총합은 40이에요."],
        explain: "평균은 $40 \\div 5 = 8$이에요. 12의 편차는 $12 - 8 = 4$예요.",
      },
    },
    {
      id: "dev-missing",
      title: "보이지 않는 편차",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "변량 5개의 편차가 $-3,\\ 2,\\ x,\\ 4,\\ -1$이에요. $x$의 값을 구해 보세요.",
        answer: -2,
        hints: ["편차의 합은 언제나 얼마인가요?"],
        explain: "편차의 합은 0이에요. $-3 + 2 + x + 4 + (-1) = 0$에서 $2 + x = 0$이니 $x = -2$예요.",
      },
    },
    {
      id: "sd-eight",
      title: "여덟 명의 표준편차",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "학생 8명이 일주일 동안 도서관에 간 횟수가 $2, 4, 4, 4, 5, 5, 7, 9$(회)예요. 표준편차를 구해 보세요.",
        answer: 2,
        unit: "회",
        hints: [
          "평균은 $40 \\div 8$이에요.",
          "편차는 $-3, -1, -1, -1, 0, 0, 2, 4$예요. 제곱해서 모두 더해 보세요.",
          "분산을 구한 뒤, 제곱하여 분산이 되는 양수를 찾아요.",
        ],
        explain:
          "평균은 $40 \\div 8 = 5$(회)예요. 편차의 제곱은 $9, 1, 1, 1, 0, 0, 4, 16$이고 총합은 32예요. 분산은 $32 \\div 8 = 4$이고, $2^2 = 4$이니 표준편차는 **2회**예요.",
      },
    },
    {
      id: "shift-five",
      title: "모두에게 5점씩",
      level: 2,
      question: {
        kind: "choice",
        prompt: "수행평가 점수의 평균이 12점, 표준편차가 3점이었어요. 선생님이 모든 학생에게 5점씩 더 주었어요. 새 점수의 평균과 표준편차는 어떻게 될까요?",
        choices: ["평균 17점, 표준편차 3점", "평균 17점, 표준편차 8점", "평균 12점, 표준편차 8점", "평균 17점, 표준편차 15점"],
        answer: 0,
        hints: ["모든 변량이 5만큼 커지면 평균은 어떻게 되나요?", "평균도 5만큼 커지면 편차는 어떻게 되나요?"],
        explain:
          "모든 변량이 5점 커지니 평균도 5점 커져 17점이에요. 각 변량의 편차는 (변량 + 5) − (평균 + 5)로 그대로예요. 편차가 그대로니 분산과 표준편차도 그대로 **3점**이에요.",
      },
    },
    {
      id: "build-sd",
      title: "표준편차 2를 만들어라",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "점 5개를 옮겨서 **평균이 6**이고 **표준편차가 2**인 자료를 만들어 보세요.",
        widget: "DispersionDeviationBoard",
        params: { data: [2, 5, 6, 7, 10], min: 0, max: 12, show: ["deviation", "square", "sd"] },
        goal: (s) => {
          const m = st(s);
          return !!m && m.n === 5 && same(m.mean, 6) && same(m.variance, 4);
        },
        hints: [
          "표준편차가 2이면 분산은 $2^2 = 4$예요. 그러면 편차의 제곱의 총합은 얼마여야 할까요?",
          "편차의 제곱의 총합이 $4 \\times 5 = 20$이어야 해요. 지금은 34예요.",
          "양 끝의 2와 10을 평균 쪽으로 똑같이 당기면 평균은 6 그대로예요. 한 칸씩 당기면 총합이 얼마나 줄까요?",
        ],
        explain:
          "예를 들어 3, 5, 6, 7, 9로 만들면 평균은 $30 \\div 5 = 6$, 편차는 $-3, -1, 0, 1, 3$이에요. 편차의 제곱의 총합이 $9+1+0+1+9 = 20$이라 분산은 4, 표준편차는 2예요. 2, 7, 7, 7, 7도 편차가 $-4, 1, 1, 1, 1$이라 답이 돼요.",
      },
    },
  ],

  outro: [
    {
      scene: "sports",
      actors: [{ who: "junho", mood: "surprised" }, { who: "minseo", mood: "happy", pose: "point" }],
      lines: [
        { who: "junho", text: "평균이 같아도 다르네! 가\u00a0선수 표준편차는 1점." },
        { who: "minseo", text: "나\u00a0선수는 3점이야. 가\u00a0선수가 더 고르게 쏴." },
      ],
    },
    {
      scene: "sports",
      actors: [{ who: "teacher", name: "감독님", mood: "happy" }, { who: "harin", mood: "happy", pose: "point" }],
      lines: [
        { who: "harin", text: "가운데는 평균, 흩어진 정도는 표준편차로 보면 돼요." },
        { who: "teacher", text: "좋아, 내일 시합엔 가\u00a0선수를 내보내자." },
      ],
    },
  ],

  summary: {
    picture: { anim: "M3DispersionSquares" },
    tex: "\\begin{gathered} (\\text{분산}) = \\frac{\\{(\\text{편차})^2\\text{의 총합}\\}}{(\\text{변량의 개수})} \\\\ (\\text{표준편차}) = \\sqrt{(\\text{분산})} \\end{gathered}",
    line: "편차를 제곱해 평균 내면 분산, 제곱해서 분산이 되는 양수가 표준편차예요.",
  },
};

export default lesson;
