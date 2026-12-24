/**
 * 그래프의 해석(중1, 좌표평면과 그래프).
 * 위젯: StoryGraphBuilder(이야기 그래프: 산책·물통), VesselFillGraph(그릇에 물 붓기)
 * 레슨 내내 한 그림: 그래프 = 시간이 흐르며 오른쪽으로 걸어가는 점이 남긴 발자국.
 * 한 칸(1분) 갈 때 점이 위로 가면 파란 선(늘어남), 그대로면 주황 선(그대로), 아래로 가면 보라 선(줄어듦).
 */
import type { Lesson } from "@/content/types";
import type { StoryGraphBuilderState } from "@/widgets/StoryGraphBuilder";
import type { VesselFillGraphState } from "@/widgets/VesselFillGraph";

const story = (s: unknown): StoryGraphBuilderState | null =>
  s && typeof s === "object" && "segments" in s && "matchesTarget" in s ? (s as StoryGraphBuilderState) : null;
const vessel = (s: unknown): VesselFillGraphState | null =>
  s && typeof s === "object" && "vessel" in s && "full" in s ? (s as VesselFillGraphState) : null;

const lesson: Lesson = {
  conceptId: "m1-graph-reading",

  hook: {
    title: "말 없이 들려주는 이야기",
    comic: [
      {
        scene: "home",
        narration: "일요일 아침",
        actors: [{ who: "harin" }, { who: "kid", name: "민지", mood: "happy" }],
        prop: { item: "paper", label: "7분 산책 그래프" },
        lines: [
          { who: "harin", text: "민지야, 아침 산책은 어땠어?" },
          { who: "kid", text: "말 대신 이 그래프로 들려줄게!" },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "junho", mood: "happy", pose: "point" }, { who: "doyun", mood: "happy", pose: "point" }],
        lines: [
          { who: "junho", text: "쭉 올라갔다가 내려왔네. 언덕을 넘은 거구나!" },
          { who: "doyun", text: "세로축이 '집에서 떨어진 거리'라던데?" },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "kid", name: "민지", mood: "happy", pose: "point" }, { who: "junho", mood: "thinking" }, { who: "doyun", mood: "thinking" }],
        lines: [{ who: "kid", text: "내가 언제 걷고, 쉬고, 서둘렀는지 그래프만 보고 알 수 있겠어?" }],
      },
    ],
    md: "가로는 **집을 나선 뒤 흐른 시간**, 세로는 **집에서 떨어진 거리**예요. ▶를 누르거나 시간 막대를 움직여, 점이 오른쪽으로 걸어가며 남기는 발자국(선)을 따라가 보세요.",
    widget: { widget: "StoryGraphBuilder", params: { scene: "walk", segments: [1, 1, 0, 2, 0, -2, -2], lock: true } },
  },

  steps: [
    {
      id: "variables-and-graph",
      title: "변하는 두 양을 그림으로",
      blocks: [
        {
          type: "widget",
          widget: "StoryGraphBuilder",
          params: { scene: "tank", segments: [2, 1], yMax: 8 },
          caption: "물통에 물을 받아요. 단추를 눌러 1분씩 이야기를 이어 가 보세요. 수도를 잠그면 발자국(선)은 어느 쪽으로 가나요?",
        },
        {
          type: "text",
          md: `물을 받는 동안 **시간**(가로)도 변하고 **물의 양**(세로)도 변해요. 시간을 $x$분, 물의 양을 $y$ L라 하면 매 순간 "몇 분일 때 몇 L"라는 순서쌍 $(x, y)$가 생겨요.
그래프 위의 점은 바로 이 순서쌍이에요. 점이 한 칸(1분)씩 오른쪽으로 걸어가며 그때의 물의 양만큼 높이 찍혀요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "수도를 잠가 둔 1분 동안 그래프는 어떤 모양일까요?",
            choices: ["오른쪽 위로 올라가요", "가로로 평평해요", "오른쪽 아래로 내려가요", "세로로 곧게 서요"],
            answer: 1,
            hints: ["잠가 둔 동안 물의 양이 변하나요?", "시간은 흐르는데 물의 양은 그대로예요. 점이 어느 쪽으로만 움직일까요?"],
            explain: "시간(x)은 흐르지만 물의 양(y)은 그대로예요. 점이 오른쪽으로만 움직이니 그래프가 **가로로 평평**해요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "변수와 그래프",
          md: "$x, y$처럼 여러 가지로 변하는 값을 나타내는 문자를 **변수**라고 해요. 두 변수 $x, y$의 순서쌍 $(x, y)$를 좌표평면 위에 모두 나타낸 것을 그 관계의 **그래프**라고 해요. 그래프는 점, 직선, 곡선 등으로 나타나요.",
        },
      ],
    },
    {
      id: "up-flat-down",
      title: "올라가고, 평평하고, 내려가고",
      blocks: [
        {
          type: "text",
          md: "이번에는 산책 이야기를 직접 만들어 보세요. 걷기, 쉬기, 돌아오기를 섞어 보며 그래프의 모양이 어떻게 바뀌는지 살펴보세요.",
        },
        {
          type: "widget",
          widget: "StoryGraphBuilder",
          params: { scene: "walk", segments: [1] },
          caption: "집으로 돌아오는 동안 그래프는 어느 쪽으로 기울어지나요?",
        },
        {
          type: "anim",
          anim: "M1WalkDistanceGraph",
          caption: "민지가 공원에 다녀와요. 평평한 길과 그래프를 나란히 놓고, 멀어질 때·쉴 때·돌아올 때 점이 어디로 가는지 보세요.",
        },
        {
          type: "check",
          key: "up-flat-down.see",
          question: {
            kind: "choice",
            prompt: "세로축을 **공원**에서 떨어진 거리로 바꿨어요. 민지가 공원에서 집으로 걸어오는 동안 그래프는 어떤 모양일까요?",
            choices: ["오른쪽 위로 올라가요", "가로로 평평해요", "오른쪽 아래로 내려가요"],
            answer: 0,
            hints: ["이번에 재는 거리는 어디에서부터인가요?", "집으로 걸어올수록 공원에서는 가까워질까요, 멀어질까요?"],
            explain: "집으로 올수록 공원에서는 멀어져요. 거리가 늘어나니 그래프는 **오른쪽 위로 올라가요**.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: `시간에 따라 변하는 양의 그래프에서 점이 한 칸 오른쪽으로 갈 때

- **파란 선**처럼 오른쪽 위로 올라가면: 그 양이 **늘어나요**(집에서 멀어져요).
- **주황 선**처럼 가로로 평평하면: 그 양이 **변하지 않아요**(같은 거리에 머물러요).
- **보라 선**처럼 오른쪽 아래로 내려가면: 그 양이 **줄어들어요**(집에 가까워져요).`,
        },
        {
          type: "callout",
          tone: "warn",
          md: "그래프가 내려간다고 민지가 **언덕을 내려가는** 것은 아니에요. 세로축이 무엇을 나타내는지 먼저 읽어야 해요. 여기서 세로축은 높이가 아니라 **집에서 떨어진 거리**예요.",
        },
        {
          type: "check",
          key: "up-flat-down.4",
          question: {
            kind: "choice",
            prompt: "산책 그래프에서 오른쪽 아래로 내려가는 부분은 무엇을 뜻할까요?",
            choices: ["민지가 쉬고 있어요", "민지가 집에서 멀어지고 있어요", "민지가 집 쪽으로 오고 있어요", "민지가 언덕을 내려가고 있어요"],
            answer: 2,
            hints: ["세로축은 '집에서 떨어진 거리'예요.", "그 거리가 줄어든다는 것은 어떤 뜻일까요?"],
            explain: "시간이 흐를수록 집에서 떨어진 거리가 줄어들어요. 곧 **집 쪽으로 오고 있다**는 뜻이에요.",
          },
        },
      ],
    },
    {
      id: "steepness",
      title: "가파를수록 빠르다",
      blocks: [
        {
          type: "text",
          md: "걷기와 뛰기는 둘 다 그래프가 올라가요. 그런데 모양이 똑같을까요? 1분 동안 걸을 때와 뛸 때 그래프를 나란히 만들어 견주어 보세요.",
        },
        {
          type: "widget",
          widget: "StoryGraphBuilder",
          params: { scene: "walk", segments: [1, 2] },
          caption: "같은 1분 동안 세로로 더 많이 올라간 쪽은 어느 것인가요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: "가로로 한 칸(1분) 가는 동안 세로로 **많이** 올라갈수록 그래프는 **가파르고**, 조금 올라갈수록 **완만해요**. 걸을 때는 한 칸에 100 m, 뛸 때는 한 칸에 200 m를 올라가요. 그래서 그래프가 기울어진 정도를 보면 얼마나 빠르게 변하는지 알 수 있어요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "점선으로 그려진 목표 그래프와 똑같은 산책 이야기를 만들어 보세요.",
            widget: "StoryGraphBuilder",
            params: { scene: "walk", segments: [], target: [2, 0, -1, -1] },
            goal: (s) => {
              const g = story(s);
              return !!g && g.matchesTarget === true;
            },
            hints: ["첫 1분 동안 점선이 얼마나 가파르게 올라가는지 보세요. 걷기일까요, 뛰기일까요?", "평평한 부분 다음에는 완만하게 두 번 내려가요."],
            explain: "뛰어서 200 m 멀어지고(가파르게 올라감), 1분 쉬고(평평), 2분 동안 걸어서 집에 돌아오면(완만하게 내려감) 목표 그래프와 같아요.",
          },
        },
      ],
    },
    {
      id: "reading-a-story",
      title: "그래프에서 이야기 읽어 내기",
      blocks: [
        {
          type: "text",
          md: "도입에서 본 민지의 산책 그래프를 다시 읽어 봐요. 시간 막대를 움직이며 그래프의 각 부분이 어떤 이야기인지 말해 보세요.",
        },
        {
          type: "widget",
          widget: "StoryGraphBuilder",
          params: { scene: "walk", segments: [1, 1, 0, 2, 0, -2, -2], lock: true },
          caption: "민지는 집에서 가장 멀리 몇 m까지 갔나요? 쉰 시간은 모두 몇 분인가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "민지가 집에서 가장 멀리 떨어졌을 때의 거리는 몇 m일까요?",
            answer: 400,
            unit: "m",
            hints: ["그래프에서 가장 높은 곳을 찾아요.", "세로축 눈금을 읽어요."],
            explain: "그래프가 가장 높은 곳은 4분부터 5분까지이고, 세로축 눈금은 400이에요. 민지는 집에서 400 m 떨어진 곳까지 갔어요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "민지가 멈춰서 쉰 시간은 모두 몇 분일까요?",
            answer: 2,
            unit: "분",
            hints: ["그래프가 가로로 평평한 부분을 모두 찾아요.", "평평한 부분이 두 군데예요. 각각 몇 분 동안인가요?"],
            explain: "2분~3분과 4분~5분, 두 번 평평해요. 1분씩 두 번이니 모두 2분 쉬었어요.",
          },
        },
        {
          type: "callout",
          tone: "story",
          title: "뉴스 속 그래프",
          md: "기온 그래프, 주가 그래프, 인구 그래프도 같은 방법으로 읽어요. 먼저 **두 축이 무엇인지** 읽고, 그다음 **올라가는지·평평한지·내려가는지**, 마지막으로 **얼마나 가파른지** 보면 이야기가 들려요.",
        },
      ],
    },
    {
      id: "curved-graphs",
      title: "휘어진 그래프: 그릇에 물 붓기",
      blocks: [
        {
          type: "text",
          md: "모양이 다른 그릇에 물을 **일정한 빠르기로** 부어요. 그릇마다 물의 높이 그래프가 어떻게 다른지 그릇을 바꿔 가며 보세요.",
        },
        {
          type: "widget",
          widget: "VesselFillGraph",
          params: { vessels: ["cylinder", "wideTop", "wideBottom", "twoStep"], compare: true },
          caption: "그릇이 넓은 곳을 채울 때와 좁은 곳을 채울 때, 높이는 어떻게 오르나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "물을 일정하게 부을 때, 물의 높이 그래프가 **처음에는 가파르다가 점점 완만해지는** 그릇은 어느 것일까요?",
            choices: ["원기둥 모양 그릇", "위로 갈수록 넓어지는 그릇", "위로 갈수록 좁아지는 그릇", "어떤 그릇이든 똑같아요"],
            answer: 1,
            hints: ["좁은 곳은 조금만 부어도 높이가 많이 올라가요.", "처음엔 좁고 나중엔 넓은 그릇을 찾아요."],
            explain: "아래가 좁으면 처음에 높이가 빨리 올라 그래프가 가파르고, 위로 갈수록 넓어져 같은 양을 부어도 높이가 조금씩 올라 완만해져요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "그래프는 곧은 선만 있는 게 아니에요. 변하는 빠르기가 조금씩 바뀌면 그래프는 **곡선**이 돼요. 곡선이 점점 가팔라지면 점점 빨리, 점점 완만해지면 점점 천천히 변한다는 뜻이에요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-where-used",
      question: "그래프 읽기는 어디에 써요? 왜 배워요?",
      answer: [
        {
          type: "text",
          md: "뉴스의 기온·미세먼지 그래프, 휴대 전화의 걸음 수와 배터리 그래프, 키 성장 곡선처럼 **변하는 양**은 대부분 그래프로 보여 줘요. 숫자 표를 한 줄씩 읽지 않아도 '언제 늘었고, 언제 그대로였고, 언제 빨리 변했는지'를 한눈에 알 수 있어요. 다음에 배우는 정비례·반비례도 그래프로 그려서 모양을 봐요.",
        },
      ],
    },
    {
      id: "why-flat-means-still",
      question: "그래프가 평평하면 정말 멈춰 있는 거예요?",
      answer: [
        {
          type: "text",
          md: "꼭 그렇지는 않아요. 평평하다는 것은 세로축의 양, 곧 **집에서 떨어진 거리**가 변하지 않는다는 뜻이에요. 집을 중심으로 동그랗게 돌고 있어도 거리는 같으니 그래프는 평평해요. 그래프는 세로축이 나타내는 양만 알려 줘요.",
        },
      ],
      children: [
        {
          id: "why-axis-first",
          question: "그럼 그래프를 읽을 때 무엇부터 봐야 해요?",
          answer: [
            {
              type: "text",
              md: "**가로축과 세로축이 무엇인지, 단위가 무엇인지**부터 봐요. 같은 모양의 그래프라도 세로축이 '거리'이면 이동 이야기, '물의 양'이면 물통 이야기, '기온'이면 날씨 이야기가 돼요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-steep-fast",
      question: "왜 가파를수록 빨라요?",
      answer: [
        {
          type: "text",
          md: "가로로 1칸(1분) 가는 동안 세로로 얼마나 올라가는지 보세요. 걸을 때는 100 m, 뛸 때는 200 m 올라가요. **같은 시간에 더 많이 변하면** 선이 더 높이 올라가니 가팔라 보여요.",
        },
      ],
      children: [
        {
          id: "why-speed-number",
          question: "빠르기를 수로 나타낼 수도 있어요?",
          answer: [
            {
              type: "text",
              md: "네. '1분 동안 몇 m를 가는지'로 나타내요. 3분 동안 600 m를 갔다면 $600 \\div 3 = 200$이니 1분에 200 m예요. 걸린 시간에 대한 간 거리의 **비율**이에요.",
            },
          ],
          leadsTo: "e6-ratio",
        },
      ],
    },
    {
      id: "why-time-horizontal",
      question: "왜 시간은 늘 가로축에 놓아요?",
      answer: [
        {
          type: "text",
          md: "시간이 흐르는 것에 따라 다른 양이 정해지는 경우가 많아서, **먼저 정해지는 쪽(시간)**을 가로축 $x$에, **그에 따라 정해지는 쪽**을 세로축 $y$에 두는 것이 약속처럼 쓰여요. 그러면 왼쪽에서 오른쪽으로 읽는 것이 곧 시간의 흐름이 돼요.",
        },
      ],
      children: [
        {
          id: "why-correspondence",
          question: "'따라 정해진다'는 게 무슨 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "한 양이 정해지면 다른 양이 하나로 정해지는 관계예요. 초등학교에서 '탁자 수에 따라 의자 수가 정해진다'처럼 두 양의 **대응 관계**를 표로 나타냈던 것과 같아요. 그 표의 짝을 좌표평면에 찍은 것이 그래프예요.",
            },
          ],
          leadsTo: "e6-correspondence",
        },
      ],
    },
    {
      id: "why-no-backwards",
      question: "그래프가 세로로 곧게 서거나 왼쪽으로 꺾일 수는 없어요?",
      answer: [
        {
          type: "text",
          md: "시간–거리 그래프에서는 없어요. 세로로 곧게 선 선은 **시간이 전혀 흐르지 않았는데** 거리가 바뀌었다는 뜻이에요. 순간 이동이죠! 왼쪽으로 꺾이면 시간이 거꾸로 흐른 것이 되고요. 그래서 이런 그래프에서 한 시각에는 점이 하나뿐이에요.",
        },
      ],
      children: [
        {
          id: "why-one-point",
          question: "한 시각에 점이 두 개면 무엇이 이상해요?",
          answer: [
            {
              type: "text",
              md: "같은 순간에 민지가 집에서 100 m 떨어진 곳과 300 m 떨어진 곳에 **동시에** 있다는 뜻이 돼요. 한 사람이 한순간에 두 곳에 있을 수는 없지요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-dots-or-lines",
      question: "어떤 그래프는 점만 찍고, 어떤 그래프는 선으로 이어요. 왜요?",
      answer: [
        {
          type: "text",
          md: "$x$가 띄엄띄엄한 값만 가질 때는 점으로만 나타내요. 예를 들어 '공책 수'는 1권, 2권처럼 셀 수 있어서 1.5권은 없어요. 시간처럼 끊김 없이 흐르는 양이면 그 사이의 모든 순간에도 값이 있으니 선으로 이어요.",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "draining-shape",
      title: "물이 빠질 때",
      level: 1,
      question: {
        kind: "choice",
        prompt: "가로축은 시간, 세로축은 물통의 물의 양인 그래프가 있어요. 물이 빠지고 있는 동안 그래프는 어떤 모양일까요?",
        choices: ["오른쪽 위로 올라가요", "가로로 평평해요", "오른쪽 아래로 내려가요", "세로로 곧게 서요"],
        answer: 2,
        hints: ["물이 빠지면 물의 양은 어떻게 변하나요?"],
        explain: "시간이 흐르면서 물의 양이 줄어드니 그래프는 **오른쪽 아래로 내려가요**.",
      },
    },
    {
      id: "read-speed",
      title: "1분에 몇 m?",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "집에서 출발한 시간–거리 그래프가 점 $(0, 0)$에서 점 $(4, 600)$까지 곧게 올라가요. (가로축은 시간(분), 세로축은 거리(m)예요.) 1분 동안 몇 m씩 간 걸까요?",
        answer: 150,
        unit: "m",
        hints: ["4분 동안 모두 몇 m를 갔나요?", "곧은 선이니 1분마다 똑같은 거리를 가요."],
        explain: "4분 동안 600 m를 일정하게 갔으니 1분에 $600 \\div 4 = 150$ m씩 갔어요.",
      },
    },
    {
      id: "build-tank-story",
      title: "물통 이야기 맞추기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "점선 목표 그래프와 똑같아지도록 물통 이야기를 1분씩 만들어 보세요.",
        widget: "StoryGraphBuilder",
        params: { scene: "tank", segments: [], target: [2, 2, 0, -1, -1, -2] },
        goal: (s) => {
          const g = story(s);
          return !!g && g.matchesTarget === true;
        },
        hints: ["처음 2분은 1분에 몇 L씩 늘어나나요? 세게 틀었을까요, 약하게 틀었을까요?", "내려가는 부분은 기울어진 정도가 두 가지예요. 완만한 부분과 가파른 부분을 구별해요."],
        explain: "수도를 세게 2분(4 L까지), 잠그고 1분, 조금 빼기 2분(2 L까지), 많이 빼기 1분(0 L)이면 목표 그래프와 같아요.",
      },
    },
    {
      id: "narrow-top",
      title: "그래프가 알려 주는 그릇",
      level: 2,
      question: {
        kind: "choice",
        prompt: "물을 일정하게 부었더니 물의 높이 그래프가 **처음에는 완만하게, 중간부터 갑자기 가파르게** 올라가는 곧은 선 두 개로 되어 있었어요. 어떤 그릇일까요?",
        choices: ["원기둥 하나로 된 그릇", "아래는 넓고 위는 좁은 두 단 그릇", "아래는 좁고 위는 넓은 두 단 그릇", "가운데가 볼록한 병"],
        answer: 1,
        hints: ["완만하다 = 높이가 천천히 오른다 = 넓은 곳을 채우고 있어요.", "곧은 선이라는 것은 그 부분의 넓이가 일정하다는 뜻이에요."],
        explain: "처음엔 넓은 부분이라 천천히(완만), 좁은 부분에 닿으면 빨리(가파르게) 올라요. 각 부분의 넓이가 일정해서 그래프가 곧은 선 두 개로 이어져요.",
      },
    },
    {
      id: "which-vessel",
      title: "점선 그래프의 그릇 찾기",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "점선 그래프를 만드는 그릇을 골라, 물을 **끝까지** 채워 확인해 보세요.",
        widget: "VesselFillGraph",
        params: { target: "bulb", vessel: "cylinder" },
        goal: (s) => {
          const v = vessel(s);
          return !!v && v.matchesTarget === true && v.full;
        },
        hints: [
          "점선은 처음에 가파르고, 가운데에서 완만해졌다가, 끝에서 다시 가팔라져요.",
          "가파르다 = 좁은 곳, 완만하다 = 넓은 곳이에요. 아래와 위가 좁고 가운데가 넓은 그릇은?",
        ],
        explain: "가운데가 볼록한 병은 아래와 위가 좁고 가운데가 넓어요. 그래서 높이가 '빠르게 → 천천히 → 빠르게' 올라 점선과 같은 S자 모양 그래프가 돼요.",
      },
    },
    {
      id: "story-to-graph",
      title: "이야기를 그래프로",
      level: 3,
      question: {
        kind: "choice",
        prompt: "지호는 집에서 출발해 일정하게 걸어 도서관에 갔어요. 도서관에서 책을 읽은 뒤, 갈 때보다 빠르게 뛰어서 집에 왔어요. 가로축이 시간, 세로축이 집에서 떨어진 거리일 때 알맞은 그래프는 무엇일까요?",
        choices: [
          "완만하게 올라감 → 평평함 → 완만하게 내려감",
          "완만하게 올라감 → 평평함 → 가파르게 내려감",
          "가파르게 올라감 → 평평함 → 완만하게 내려감",
          "완만하게 올라감 → 가파르게 올라감 → 평평함",
        ],
        answer: 1,
        hints: ["세 부분(가기, 책 읽기, 돌아오기)으로 나눠 생각해요.", "돌아올 때가 더 빠르니, 내려가는 부분이 올라가는 부분보다 어떻게 보일까요?"],
        explain: "걸어서 갈 때는 거리가 늘어나니 올라가고, 책을 읽는 동안은 거리가 그대로라 평평하고, 뛰어서 돌아올 때는 거리가 빠르게 줄어드니 **가파르게 내려가요**.",
      },
    },
  ],

  outro: [
    {
      scene: "home",
      actors: [
        { who: "junho", mood: "surprised" },
        { who: "kid", name: "민지", mood: "happy" },
      ],
      lines: [
        { who: "junho", text: "언덕이 아니었어! 올라가면 멀어지고, 내려가면 집으로 오는 거구나." },
        { who: "kid", text: "평평한 두 곳에서는 쉬었어. 가파른 곳은 뛰었을 때고!" },
      ],
      prop: { item: "paper", label: "7분 산책 그래프" },
    },
    {
      scene: "home",
      actors: [
        { who: "doyun", mood: "happy" },
        { who: "harin", mood: "happy", pose: "point" },
      ],
      lines: [
        { who: "doyun", text: "걷고, 쉬고, 뛰고, 쉬고, 뛰어서 돌아왔네." },
        { who: "harin", text: "축이 무엇인지 먼저 읽으니까 7분 이야기가 다 들려!" },
      ],
    },
  ],

  summary: {
    picture: { anim: "M1WalkDistanceGraph" },
    line: "그래프가 올라가면 양이 늘고, 평평하면 그대로, 내려가면 줄어요. 먼저 두 축이 무엇인지 읽어요.",
  },
};

export default lesson;
