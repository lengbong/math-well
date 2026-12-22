/**
 * 평균(기초 다지기, 초5 내용). 막대의 칸을 옮겨 높이를 고르게 맞추는 데서 출발해
 * "모두 더해 자료 수로 나누기", 평균으로 비교하기, 평균에서 거꾸로 자료 값 찾기로 이어진다.
 * 한 가지 그림을 끝까지 쓴다: 평균 = 분홍 칸(자료)을 옮겨 막대를 평평하게 고른 높이(주황 점선).
 * '더해서 나누기'는 칸을 한 줄로 모았다가(합계) 막대마다 한 칸씩 나누어 주는 그림(E6BasicNumPoolShare)으로 보인다.
 * 위젯: AverageLeveler, E6BasicNumPoolShare
 * 움직이는 그림: E6BooksPerPerson(도입의 두 모둠 — 우리 4명 8·4·5·7권, 옆 5명 7·3·6·4·5권의 책을 한 줄로 모으면 24권 < 25권,
 * 한 사람에 한 권씩 나누면 6권 > 5권. 합계와 평균의 크기가 뒤바뀌는 것을 본다). 만화·위젯·그림이 같은 수를 쓴다.
 */
import type { Lesson } from "@/content/types";
import type { AverageLevelerState } from "@/widgets/AverageLeveler";

const lv = (s: unknown): AverageLevelerState | null =>
  s && typeof s === "object" && "values" in s && "mean" in s ? (s as AverageLevelerState) : null;

const FRIENDS = ["민서", "지우", "하준", "서연"];
const DAYS = ["월", "화", "수", "목", "금"];

const lesson: Lesson = {
  conceptId: "e6-average",

  hook: {
    title: "어느 모둠이 책을 더 많이 읽었을까?",
    comic: [
      {
        scene: "classroom",
        narration: "한 달 독서 기록을 세는 날",
        actors: [{ who: "minseo", mood: "proud" }, { who: "kid", name: "태오", mood: "proud", pose: "point" }],
        prop: { item: "book", count: 3 },
        lines: [
          { who: "minseo", text: "우리 모둠 4명은 지난달에 책을 모두 24권 읽었어." },
          { who: "kid", text: "우리 모둠 5명은 25권! 우리가 더 많이 읽었지!" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "neutral" }, { who: "junho", mood: "surprised", pose: "point" }],
        lines: [
          { who: "harin", text: "25가 24보다 크니까 태오네가 이긴 거지?" },
          { who: "junho", text: "잠깐, 태오네는 한 명 더 많잖아!" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "minseo", mood: "thinking", pose: "think" }, { who: "kid", name: "태오", mood: "worried" }],
        lines: [{ who: "minseo", text: "사람 수가 다른 두\u00a0모둠, 누가 더 많이 읽었다고 해야 할까?" }],
      },
    ],
    md: "먼저 민서네 모둠의 막대를 만져 보세요. 높은 막대의 칸을 낮은 막대로 옮겨서 **모두 같은 높이**로 만들 수 있을까요?",
    widget: {
      widget: "AverageLeveler",
      params: { values: [8, 4, 5, 7], names: FRIENDS, unit: "권", axisLabel: "읽은 책(권)", showLine: false, showMean: false },
    },
  },

  steps: [
    {
      id: "level-out",
      title: "높이를 고르게 맞추기",
      blocks: [
        {
          type: "text",
          md: "**분홍 칸** 하나는 책 한 권이에요. 민서가 지우에게 책 한 권을 '빌려준다'고 생각하고 칸을 옮겨 보세요. 칸을 옮겨도 **모둠 전체의 책 수는 그대로**예요.",
        },
        {
          type: "widget",
          widget: "AverageLeveler",
          params: { values: [8, 4, 5, 7], names: FRIENDS, unit: "권", axisLabel: "읽은 책(권)", showLine: false, lineToggle: true, showMean: false },
          caption: "모두 같은 높이가 되면 몇 권일까요? 다 맞춘 뒤 '평균 선 보기'를 켜 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "네 막대의 높이를 모두 같게 맞추면 한 사람당 몇 권이 되나요?",
            answer: 6,
            unit: "권",
            hints: ["가장 높은 민서(8권)에서 가장 낮은 지우(4권)로 옮겨 보세요.", "모두 같아질 때까지 옮긴 뒤 막대 높이를 읽어요."],
            explain: "민서에게서 2칸을 지우에게, 서연에게서 1칸을 하준에게 옮기면 네 막대가 모두 6칸이 돼요. 그래서 한 사람당 6권꼴이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "평균",
          md: "자료의 값을 **고르게 맞추었을 때의 값**을 **평균**이라고 해요. 우리 모둠이 읽은 책 수의 평균은 6권이에요. 평균은 자료 전체를 **하나의 수로 대표**해요.",
        },
      ],
    },
    {
      id: "add-and-divide",
      title: "옮기지 않고 평균 구하기",
      blocks: [
        {
          type: "text",
          md: `칸을 하나하나 옮기는 건 자료가 많으면 힘들어요. 더 빠른 방법이 있어요.
아래는 지후가 닷새 동안 게임을 한 시간이에요. 분홍 칸 하나가 10분이에요. ①→②→③을 차례로 눌러 보세요.`,
        },
        {
          type: "widget",
          widget: "E6BasicNumPoolShare",
          params: { values: [4, 2, 6, 3, 5], names: DAYS, unit: "분", unitSize: 10 },
          caption: "②에서 모은 칸은 몇 개인가요? ③에서 하루에 몇 칸씩 돌아가나요? 한 날을 0칸으로 바꿔 보면 어떻게 되나요?",
        },
        {
          type: "text",
          md: "②는 **한데 모으기**예요. 칸이 $4 + 2 + 6 + 3 + 5 = 20$(칸), 곧 $40 + 20 + 60 + 30 + 50 = 200$(분)이에요. 이것이 **합계**예요.\n③은 **똑같이 나누기**예요. 20칸을 5일에 한 칸씩 돌려 주면 4칸씩, 곧 $200 \\div 5 = 40$(분)이에요. 하루 평균 40분이에요.",
        },
        { type: "math", tex: "\\begin{gathered} (\\text{평균}) = (\\text{자료 값을 모두 더한 수}) \\\\ \\div (\\text{자료의 수}) \\end{gathered}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "도윤이의 줄넘기 기록은 25번, 30번, 28번, 33번이에요. 줄넘기 기록의 평균은 몇 번일까요?",
            answer: 29,
            unit: "번",
            hints: ["먼저 네 기록을 모두 더해 보세요.", "합계를 기록의 수 4로 나눠요."],
            explain: "$25 + 30 + 28 + 33 = 116$(번)이고, $116 \\div 4 = 29$이니 평균은 29번이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "게임을 하나도 안 한 날(0분)이 있어도 그날은 **자료의 수에 넣어요.** 위에서 한 날을 0칸으로 바꿔도 ③에서 그날 막대도 칸을 똑같이 받았죠? 0분을 빼고 나누면 실제보다 평균이 커져요.",
        },
      ],
    },
    {
      id: "compare-groups",
      title: "평균으로 견주기",
      blocks: [
        {
          type: "text",
          md: "이제 도입의 질문으로 돌아가요. 옆 모둠 5명이 읽은 책 수를 막대로 나타냈어요. 합계는 25권으로 우리 모둠(24권)보다 많아요.",
        },
        {
          type: "widget",
          widget: "AverageLeveler",
          params: { values: [7, 3, 6, 4, 5], names: ["유나", "태오", "다인", "준서", "하은"], unit: "권", axisLabel: "읽은 책(권)" },
          caption: "옆 모둠 막대도 고르게 맞춰 보세요. 한 사람당 몇 권이 되나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "우리 모둠(4명, 모두 24권)과 옆 모둠(5명, 모두 25권) 가운데 한 사람이 읽은 책이 **평균적으로** 더 많은 쪽은 어디일까요?",
            choices: ["우리 모둠", "옆 모둠", "똑같아요", "사람 수가 달라서 견줄 수 없어요"],
            answer: 0,
            hints: ["두 모둠의 평균을 각각 구해 보세요.", "우리 모둠은 $24 \\div 4$, 옆 모둠은 $25 \\div 5$예요."],
            explain: "우리 모둠의 평균은 $24 \\div 4 = 6$(권), 옆 모둠의 평균은 $25 \\div 5 = 5$(권)이에요. 합계는 옆 모둠이 많지만, 한 사람당으로 보면 우리 모둠이 더 많이 읽었어요.",
          },
        },
        {
          type: "anim",
          anim: "E6BooksPerPerson",
          caption: "두 모둠의 책을 한 줄로 모았다가 한 사람에 한 권씩 나눠요. 어느 쪽 막대가 더 높아지나요?",
        },
        {
          type: "check",
          key: "compare-groups.see",
          question: {
            kind: "choice",
            prompt: "3명이 모두 21권을 읽은 새 모둠도 견주어요. 한 사람당 가장 많이 읽은 모둠은 어디일까요?",
            choices: ["우리 모둠(4명, 24권)", "옆 모둠(5명, 25권)", "새 모둠(3명, 21권)"],
            answer: 2,
            hints: ["그림처럼 모둠마다 책을 사람 수만큼 똑같이 나눠 보세요.", "새 모둠은 $21 \\div 3$이에요."],
            explain: "한 사람당 우리 모둠은 6권, 옆 모둠은 5권, 새 모둠은 $21 \\div 3 = 7$(권)이에요. 합계가 가장 적은 새 모둠이 한 사람당은 가장 많아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "자료의 수가 다른 두 모둠은 합계 대신 **평균**으로 견주면 공평해요. 평균은 '한 사람당', '하루당'처럼 **하나에 얼마꼴**인지를 알려 줘요.",
        },
      ],
    },
    {
      id: "work-backwards",
      title: "평균에서 거꾸로 찾기",
      blocks: [
        {
          type: "text",
          md: "서아는 나흘 동안 훌라후프 돌리기를 했어요. 사흘 동안은 8번, 12번, 9번 돌렸어요. 나흘 동안의 평균을 **10번**으로 만들려면 넷째 날에 몇 번 돌려야 할까요?",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "넷째 날 막대를 위아래로 끌어 나흘 동안의 평균이 **10번**이 되게 만들어 보세요.",
            widget: "AverageLeveler",
            params: { values: [8, 12, 9, 4], names: ["첫째 날", "둘째 날", "셋째 날", "넷째 날"], unit: "번", mode: "set", max: 16, axisLabel: "돌린 횟수(번)", lock: ["첫째 날", "둘째 날", "셋째 날"] },
            goal: (s) => {
              const m = lv(s);
              return !!m && m.total === 40;
            },
            hints: ["평균이 10번이 되려면 나흘 동안의 합계는 몇 번이어야 할까요?", "합계 = 평균 × 날수예요. 이미 돌린 횟수를 빼 보세요."],
            explain: "평균이 10번이려면 합계가 $10 \\times 4 = 40$(번)이어야 해요. 사흘 동안 $8 + 12 + 9 = 29$(번) 돌렸으니 넷째 날에는 $40 - 29 = 11$(번) 돌리면 돼요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "평균에 자료의 수를 곱하면 **합계**가 돼요. $(\\text{합계}) = (\\text{평균}) \\times (\\text{자료의 수})$. 그래서 평균과 자료의 수를 알면 모르는 자료 하나를 거꾸로 찾을 수 있어요.",
        },
      ],
    },
    {
      id: "one-value-moves",
      title: "값 하나가 바뀌면 평균은?",
      blocks: [
        {
          type: "text",
          md: "막대 하나를 위로 끌어 올려 보세요. 주황 평균 선은 얼마나 따라 올라갈까요?",
        },
        {
          type: "widget",
          widget: "AverageLeveler",
          params: { values: [5, 6, 4, 7, 3], names: ["가", "나", "다", "라", "마"], mode: "set", max: 15, unit: "점" },
          caption: "한 막대를 5칸 올리면 평균은 몇 칸 올라가나요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "자료가 5개 있어요. 그중 하나의 값만 5만큼 커지면 평균은 얼마만큼 커질까요?",
            answer: 1,
            hints: ["값 하나가 5 커지면 합계는 얼마나 커지나요?", "늘어난 합계를 다시 5개로 똑같이 나눠요."],
            explain: "합계가 5 커지고, 이것을 자료 5개에 똑같이 나누면 하나에 $5 \\div 5 = 1$씩이에요. 그래서 평균은 1만큼 커져요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "처음 자료의 평균은 5점이지만, 5점인 사람은 '가' 한 명뿐이에요. 평균이 5점이라고 해서 모두가 5점인 것은 아니에요. 평균보다 높은 자료도, 낮은 자료도 있어요. 평균은 그것들을 **고르게 했을 때**의 값이에요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-add-divide",
      question: "평균은 왜 다 더한 다음에 나눠요?",
      answer: [
        {
          type: "text",
          md: "막대 높이를 고르게 맞추는 일은 **모두 한데 모아서 똑같이 나누어 주는 일**과 같아요. 다 더하는 것이 '한데 모으기', 자료의 수로 나누는 것이 '똑같이 나누기'예요.",
        },
      ],
      children: [
        {
          id: "why-moving-same",
          question: "칸을 옮기는 것과 더해서 나누는 것이 왜 답이 같아요?",
          answer: [
            {
              type: "text",
              md: "칸을 옮겨도 **전체 칸 수(합계)는 그대로**예요. 고르게 맞춘 뒤에는 모든 막대가 같은 높이니까, 그 높이에 막대 수를 곱하면 합계가 돼요. 거꾸로 합계를 막대 수로 나누면 그 높이가 나와요.",
            },
          ],
        },
        {
          id: "why-not-divisible",
          question: "똑같이 나누어떨어지지 않으면요?",
          answer: [
            {
              type: "text",
              md: "칸을 통째로 옮겨서는 딱 맞출 수 없어요. 남는 칸을 잘게 쪼개 나누어 주면 돼요. 책 7권을 2명이 고르게 나누면 한 사람당 $7 \\div 2 = 3.5$(권)이에요. 평균은 이렇게 **소수가 될 수 있어요.**",
            },
          ],
          leadsTo: "e6-decimal-div-natural",
        },
      ],
    },
    {
      id: "why-not-in-data",
      question: "평균이 자료에 없는 값이어도 돼요?",
      answer: [
        {
          type: "text",
          md: "돼요. 자료가 8, 4, 5, 7이어도 평균은 6이에요. 6이라는 자료는 없지만 네 값을 고르게 하면 6이에요. 가족 수의 평균이 3.4명처럼 실제로 있을 수 없는 수가 나오기도 해요. 평균은 **대표하는 값**이지, 누군가의 진짜 값이 아니거든요.",
        },
      ],
      children: [
        {
          id: "why-between",
          question: "평균이 가장 큰 값보다 커질 수도 있어요?",
          answer: [
            {
              type: "text",
              md: "아니에요. 고르게 맞출 때는 높은 막대에서 덜어 낮은 막대를 채우니까, 다 맞춘 높이는 **가장 낮은 막대와 가장 높은 막대 사이**예요. 평균이 가장 큰 값보다 크게 나왔다면 계산을 다시 확인해 보세요.",
            },
          ],
        },
        {
          id: "why-whole-mean",
          question: "평균이 자연수로 딱 떨어지는 때는 언제예요?",
          answer: [
            {
              type: "text",
              md: "합계가 자료의 수로 **나누어떨어질 때**예요. 다시 말해 합계가 자료 수의 **배수**일 때예요. 합계 24, 자료 4개면 24는 4의 배수라서 평균이 6으로 딱 떨어져요.",
            },
          ],
          leadsTo: "e6-divisors-multiples",
        },
      ],
    },
    {
      id: "why-zero-counts",
      question: "0인 자료도 개수에 넣어야 해요?",
      answer: [
        {
          type: "text",
          md: "네. 게임을 안 한 날도 '하루'예요. 0분인 날을 빼면 게임을 한 날만의 평균이 되어 실제보다 커져요. 40, 0, 50분이면 평균은 $90 \\div 3 = 30$(분)이지, $90 \\div 2 = 45$(분)가 아니에요.",
        },
      ],
      children: [
        {
          id: "why-missing",
          question: "그럼 결석해서 기록이 아예 없는 날은요?",
          answer: [
            {
              type: "text",
              md: "그건 달라요. **0은 재어 보니 0이었다**는 자료이고, 기록이 없는 날은 **재지 않은** 날이에요. 재지 않은 날은 자료에 넣지 않고, 기록이 있는 날만 더해서 그 날수로 나눠요. 무엇을 자료로 셀지 먼저 정하는 게 중요해요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-not-total",
      question: "왜 합계로 비교하면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "사람 수가 다르면 공평하지 않아요. 5명인 모둠은 4명인 모둠보다 한 명이 더 읽으니까 합계가 커지기 쉬워요. '한 사람당 몇 권꼴인지', 곧 평균으로 맞춰야 견줄 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-same-size",
          question: "사람 수가 같으면 합계로 비교해도 돼요?",
          answer: [
            {
              type: "text",
              md: "네, 그때는 결론이 같아요. 두 모둠이 모두 4명이면 평균은 합계를 똑같이 4로 나눈 값이니, 합계가 큰 쪽이 평균도 커요. 사람 수가 다를 때 평균이 특히 쓸모 있어요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-use-average",
      question: "평균은 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "'하나에 얼마꼴'이 궁금할 때 써요. 일기 예보의 **평균 기온**, 우리 반 **평균 키**, 한 달 동안 **하루 평균** 걸은 걸음 수처럼요. 자료가 많아도 막대를 평평하게 고른 높이 하나만 말하면 전체를 짐작할 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-average-not-enough",
          question: "평균만 알면 다 알 수 있어요?",
          answer: [
            {
              type: "text",
              md: "아니에요. 막대 높이가 5, 5, 5, 5여도, 1, 9, 2, 8이어도 평균은 똑같이 5예요. 평평하게 고르기 **전의 모양**은 평균만으로는 알 수 없어요. 그래서 평균과 함께 가장 큰 값, 가장 작은 값을 보기도 해요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "pages-mean",
      title: "읽은 쪽수의 평균",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "하린이는 사흘 동안 동화책을 20쪽, 35쪽, 26쪽 읽었어요. 하루에 읽은 쪽수의 평균은 몇 쪽일까요?",
        answer: 27,
        unit: "쪽",
        hints: ["세 날의 쪽수를 모두 더해요.", "합계를 날수 3으로 나눠요."],
        explain: "$20 + 35 + 26 = 81$(쪽)이고 $81 \\div 3 = 27$이니 평균은 27쪽이에요.",
      },
    },
    {
      id: "level-puzzle",
      title: "막대 고르게 하기",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "네 친구가 모은 스티커 수예요. 칸을 옮겨 네 막대를 **모두 같은 높이**로 만들어 보세요.",
        widget: "AverageLeveler",
        params: { values: [2, 9, 4, 5], names: ["가온", "나래", "다솜", "라희"], unit: "장", showMean: false, showLine: false },
        goal: (s) => {
          const m = lv(s);
          return !!m && m.leveled;
        },
        hints: ["가장 높은 막대에서 가장 낮은 막대로 옮겨 보세요.", "모두 모으면 20장이에요. 4명이 똑같이 나누면 한 사람당 몇 장일까요?"],
        explain: "스티커는 모두 $2 + 9 + 4 + 5 = 20$(장)이에요. 네 막대를 고르게 하면 $20 \\div 4 = 5$(장)씩이 돼요. 그래서 평균은 5장이에요.",
      },
    },
    {
      id: "allowance-week4",
      title: "넷째 주 용돈",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "준이는 4주 동안 쓴 용돈의 평균이 3500원이에요. 첫째 주에 3000원, 둘째 주에 4000원, 셋째 주에 2500원을 썼다면 넷째 주에는 얼마를 썼을까요?",
        answer: 4500,
        unit: "원",
        hints: ["4주 동안 쓴 돈의 합계는 평균 × 4예요.", "합계에서 세 주 동안 쓴 돈을 빼요."],
        explain: "합계는 $3500 \\times 4 = 14000$(원)이에요. 세 주 동안 $3000 + 4000 + 2500 = 9500$(원)을 썼으니 넷째 주에는 $14000 - 9500 = 4500$(원)을 썼어요.",
      },
    },
    {
      id: "friday-game",
      title: "금요일 게임 시간",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "지후는 하루 게임 시간의 평균을 **40분**으로 지키기로 했어요. 월~목의 기록을 보고 금요일 막대를 알맞게 정해 보세요. (한 칸 = 10분)",
        widget: "AverageLeveler",
        params: {
          values: [5, 3, 4, 2, 1],
          names: DAYS,
          unit: "분",
          unitSize: 10,
          mode: "set",
          max: 9,
          axisLabel: "게임 시간(분)",
          lock: ["월", "화", "수", "목"],
        },
        goal: (s) => {
          const m = lv(s);
          return !!m && m.mean === 40;
        },
        hints: ["닷새 동안의 평균이 40분이려면 합계는 몇 분이어야 할까요?", "월~목에 한 시간을 모두 더해 합계에서 빼 보세요."],
        explain: "합계는 $40 \\times 5 = 200$(분)이어야 해요. 월~목에 $50 + 30 + 40 + 20 = 140$(분) 했으니 금요일은 $200 - 140 = 60$(분)이에요.",
      },
    },
    {
      id: "new-friend",
      title: "새로 온 친구",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "모둠 4명의 줄넘기 기록 평균은 25번이에요. 새 친구가 모둠에 들어와 5명의 평균이 26번이 되었어요. 새 친구의 줄넘기 기록은 몇 번일까요?",
        answer: 30,
        unit: "번",
        hints: ["4명의 기록 합계와 5명의 기록 합계를 각각 구해 보세요.", "두 합계의 차이가 새 친구의 기록이에요."],
        explain: "4명의 합계는 $25 \\times 4 = 100$(번), 5명의 합계는 $26 \\times 5 = 130$(번)이에요. 늘어난 $130 - 100 = 30$(번)이 새 친구의 기록이에요. 새 친구가 원래 평균 25번보다 5번 많아서, 그 5번을 5명이 나누어 가져 평균이 1번 올랐다고 볼 수도 있어요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "surprised" }, { who: "kid", name: "태오", mood: "neutral" }],
      lines: [
        { who: "harin", text: "고르게 나누니 민서네는 한\u00a0사람당 6권, 태오네는 5권이네!" },
        { who: "kid", text: "합계는 우리가 많아도, 한 사람당은 1권 적구나." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "junho", mood: "proud" }, { who: "minseo", mood: "happy", pose: "point" }],
      lines: [
        { who: "junho", text: "거 봐, 사람 수를 따져야 한다니까!" },
        { who: "minseo", text: "평균은 한\u00a0사람당 몇\u00a0권꼴인지 알려 줘." },
      ],
    },
  ],

  summary: {
    picture: { anim: "E6BooksPerPerson" },
    tex: "\\begin{gathered} (\\text{평균}) \\\\ = (\\text{합계}) \\div (\\text{자료의 수}) \\end{gathered}",
    line: "평균은 자료를 고르게 맞춘 값이에요. 사람 수가 다르면 합계 대신 평균으로 견줘요.",
  },
};

export default lesson;
