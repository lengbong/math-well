import type { PracticeSet } from "@/content/types";
import { choice, josa, need, numeric, pickOne, range, sum, type Rng } from "@/lib/practice";

type Pair = [number, number];
const REL = ["양의 상관관계", "음의 상관관계", "상관관계가 없어요"];
const pairsTex = (ps: Pair[]) => ps.map(([x, y]) => `$(${x}, ${y})$`).join(", ");
/** (수학 점수, 과학 점수) n쌍. 5점 단위, 대체로 함께 커지게 만든다 */
function scores(r: Rng, n: number): Pair[] {
  const out: Pair[] = [];
  const seen = new Set<string>();
  while (out.length < n) {
    const x = r.int(11, 20) * 5;
    const y = Math.min(100, Math.max(50, x + r.int(-4, 4) * 5));
    if (seen.has(`${x},${y}`)) continue;
    seen.add(`${x},${y}`);
    out.push([x, y]);
  }
  return out;
}

const SUBJECTS: [string, string][] = [
  ["국어 점수", "영어 점수"],
  ["수학 점수", "과학 점수"],
  ["왼손 악력", "오른손 악력"],
  ["하루 운동 시간", "하루 게임 시간"],
  ["1차 달리기 기록", "2차 달리기 기록"],
  ["제기차기 횟수", "줄넘기 횟수"],
  ["한 달 동안 읽은 책의 수", "한 달 동안 본 영화의 수"],
  ["변량 $x$", "변량 $y$"],
];
const SHAPES: { text: string; rel: number; why: string }[] = [
  { text: "점들이 왼쪽 아래에서 오른쪽 위로 향하는 직선 주위에 모여 있었어요", rel: 0, why: "오른쪽으로 갈수록 점이 위로 올라가니, 한쪽 값이 커질 때 다른 쪽 값도 대체로 커져요." },
  { text: "점들이 왼쪽 위에서 오른쪽 아래로 향하는 직선 주위에 모여 있었어요", rel: 1, why: "오른쪽으로 갈수록 점이 아래로 내려가니, 한쪽 값이 커질 때 다른 쪽 값은 대체로 작아져요." },
  { text: "점들이 어느 한 방향으로 향하지 않고 고르게 흩어져 있었어요", rel: 2, why: "한쪽 값이 커질 때 다른 쪽 값이 커지는지 작아지는지 분명하지 않아요." },
  { text: "두 평균선으로 나눈 네 칸 가운데 오른쪽 위 칸과 왼쪽 아래 칸에 점이 많았어요", rel: 0, why: "오른쪽 위와 왼쪽 아래 칸에 점이 많으면 점들이 오른쪽 위로 향하는 모양이에요." },
  { text: "두 평균선으로 나눈 네 칸 가운데 왼쪽 위 칸과 오른쪽 아래 칸에 점이 많았어요", rel: 1, why: "왼쪽 위와 오른쪽 아래 칸에 점이 많으면 점들이 오른쪽 아래로 향하는 모양이에요." },
  { text: "두 평균선으로 나눈 네 칸에 점이 비슷한 개수씩 고르게 흩어져 있었어요", rel: 2, why: "네 칸에 고르게 흩어져 있으면 점들이 어느 쪽으로도 기울지 않아요." },
];

/** 생활 속 두 변량과 상관관계(0: 양, 1: 음, 2: 없음) */
const REAL: { pair: string; rel: number; why: string }[] = [
  { pair: "키와 앉은키", rel: 0, why: "키가 큰 사람은 앉은키도 대체로 커요." },
  { pair: "공부한 시간과 시험 점수", rel: 0, why: "공부한 시간이 길수록 점수가 대체로 높아요." },
  { pair: "여름철 하루 최고 기온과 에어컨 판매량", rel: 0, why: "기온이 높을수록 에어컨이 대체로 더 많이 팔려요." },
  { pair: "여름철 하루 최고 기온과 아이스크림 판매량", rel: 0, why: "더운 날일수록 아이스크림이 대체로 더 많이 팔려요." },
  { pair: "자동차가 달린 거리와 사용한 연료의 양", rel: 0, why: "멀리 달릴수록 연료를 대체로 더 많이 써요." },
  { pair: "가족 수와 한 달 동안 먹는 쌀의 양", rel: 0, why: "가족이 많을수록 쌀을 대체로 더 많이 먹어요." },
  { pair: "발 길이와 신발 치수", rel: 0, why: "발이 길수록 대체로 큰 신발을 신어요." },
  { pair: "집에서 학교까지의 거리와 통학 시간", rel: 0, why: "학교가 멀수록 통학 시간이 대체로 길어요." },
  { pair: "자동차가 달린 거리와 남은 연료의 양", rel: 1, why: "멀리 달릴수록 남은 연료는 대체로 적어요." },
  { pair: "산의 높이와 그 높이에서의 기온", rel: 1, why: "높이 올라갈수록 기온은 대체로 낮아져요." },
  { pair: "하루 최고 기온과 따뜻한 음료 판매량", rel: 1, why: "기온이 높을수록 따뜻한 음료는 대체로 적게 팔려요." },
  { pair: "겨울철 하루 평균 기온과 난방에 쓴 연료의 양", rel: 1, why: "기온이 높은 날일수록 난방을 대체로 덜 해요." },
  { pair: "물건의 가격과 그 물건이 팔린 개수", rel: 1, why: "가격이 비쌀수록 대체로 적게 팔려요." },
  { pair: "스마트폰을 쓴 시간과 남은 배터리의 양", rel: 1, why: "오래 쓸수록 남은 배터리는 대체로 적어요." },
  { pair: "하루 동안 잠잔 시간과 깨어 있던 시간", rel: 1, why: "하루는 24시간이라 잠잔 시간이 길수록 깨어 있던 시간은 짧아요." },
  { pair: "한 학기 동안의 결석 일수와 출석 일수", rel: 1, why: "결석한 날이 많을수록 출석한 날은 적어요." },
  { pair: "출석 번호와 키", rel: 2, why: "출석 번호가 크다고 키가 크거나 작을 까닭이 없어요." },
  { pair: "발 크기와 수학 점수", rel: 2, why: "발이 크다고 수학 점수가 높거나 낮을 까닭이 없어요." },
  { pair: "몸무게와 국어 점수", rel: 2, why: "몸무게가 많이 나간다고 국어 점수가 높거나 낮을 까닭이 없어요." },
  { pair: "생일의 날짜와 50 m 달리기 기록", rel: 2, why: "생일이 며칠인지는 달리기 기록과 관계가 없어요." },
  { pair: "이름의 글자 수와 몸무게", rel: 2, why: "이름이 길다고 몸무게가 많이 나가거나 적게 나갈 까닭이 없어요." },
  { pair: "전화번호의 끝자리 수와 영어 점수", rel: 2, why: "전화번호 끝자리는 영어 점수와 관계가 없어요." },
  { pair: "머리카락의 길이와 시력", rel: 2, why: "머리카락이 길다고 시력이 좋거나 나쁠 까닭이 없어요." },
  { pair: "사물함 번호와 한 달 용돈", rel: 2, why: "사물함 번호가 크다고 용돈이 많거나 적을 까닭이 없어요." },
];

/** 상관관계와 인과관계 */
const CAUSE: { found: string; ok: string; wrong: string[]; why: string }[] = [
  {
    found: "어느 바닷가 마을에서 하루 아이스크림 판매량과 물놀이 사고 건수",
    ok: "더운 날에 두 변량이 함께 늘어난 것으로 볼 수 있어요",
    wrong: ["아이스크림을 먹으면 물놀이 사고가 나요", "아이스크림 판매를 막으면 사고가 반드시 줄어요"],
    why: "날이 더우면 아이스크림도 많이 팔리고 물놀이하는 사람도 많아져요. 더운 날씨가 두 변량을 함께 키운 거예요.",
  },
  {
    found: "어느 도시에서 화재 현장에 출동한 소방차 수와 화재 피해 금액",
    ok: "큰불일수록 두 변량이 함께 커진 것으로 볼 수 있어요",
    wrong: ["소방차가 많이 가서 피해가 커졌어요", "소방차를 덜 보내면 피해가 반드시 줄어요"],
    why: "불이 클수록 소방차가 많이 출동하고 피해 금액도 커요. 불의 크기가 두 변량을 함께 키운 거예요.",
  },
  {
    found: "어느 초등학교 전교생의 발 크기와 아는 낱말의 수",
    ok: "학년이 높을수록 두 변량이 함께 커진 것으로 볼 수 있어요",
    wrong: ["발이 커지면 낱말을 많이 알게 돼요", "큰 신발을 신으면 낱말을 반드시 더 많이 알게 돼요"],
    why: "학년이 올라가면 발도 자라고 아는 낱말도 늘어요. 나이가 두 변량을 함께 키운 거예요.",
  },
  {
    found: "여러 도시의 편의점 수와 교통사고 건수",
    ok: "인구가 많은 도시일수록 두 변량이 함께 큰 것으로 볼 수 있어요",
    wrong: ["편의점이 교통사고를 일으켜요", "편의점을 없애면 교통사고가 반드시 줄어요"],
    why: "사람이 많은 도시에는 편의점도 많고 차도 많아 사고도 많아요. 인구가 두 변량을 함께 키운 거예요.",
  },
  {
    found: "어느 도시에서 하루 우산 판매량과 도로가 막힌 시간",
    ok: "비 오는 날에 두 변량이 함께 늘어난 것으로 볼 수 있어요",
    wrong: ["우산을 사는 사람이 길을 막아요", "우산을 팔지 않으면 길이 반드시 덜 막혀요"],
    why: "비가 오면 우산도 많이 팔리고 길도 많이 막혀요. 비가 두 변량을 함께 키운 거예요.",
  },
  {
    found: "여러 학교의 선생님 수와 급식에서 남은 음식의 양",
    ok: "학생이 많은 학교일수록 두 변량이 함께 큰 것으로 볼 수 있어요",
    wrong: ["선생님이 많아서 음식이 많이 남아요", "선생님 수를 줄이면 남는 음식이 반드시 줄어요"],
    why: "학생이 많은 학교에는 선생님도 많고 급식도 많이 만들어 남는 양도 많아요. 학생 수가 두 변량을 함께 키운 거예요.",
  },
  {
    found: "어느 도시에서 하루 에어컨 판매량과 수영장 이용객 수",
    ok: "기온이 높은 날에 두 변량이 함께 늘어난 것으로 볼 수 있어요",
    wrong: ["에어컨을 사면 수영장에 가고 싶어져요", "에어컨을 팔지 않으면 수영장 이용객이 반드시 줄어요"],
    why: "더운 날에는 에어컨도 많이 팔리고 수영장에도 사람이 몰려요. 기온이 두 변량을 함께 키운 거예요.",
  },
  {
    found: "여러 도시의 병원 수와 한 해 감기 환자 수",
    ok: "인구가 많은 도시일수록 두 변량이 함께 큰 것으로 볼 수 있어요",
    wrong: ["병원이 많아서 감기에 많이 걸려요", "병원을 줄이면 감기 환자가 반드시 줄어요"],
    why: "사람이 많은 도시에는 병원도 많고 감기에 걸리는 사람도 많아요. 인구가 두 변량을 함께 키운 거예요.",
  },
  {
    found: "어느 가게에서 하루 난로 판매량과 그날 동네 병원을 찾은 감기 환자 수",
    ok: "추운 날에 두 변량이 함께 늘어난 것으로 볼 수 있어요",
    wrong: ["난로를 사면 감기에 걸려요", "난로를 팔지 않으면 감기 환자가 반드시 줄어요"],
    why: "날이 추우면 난로도 많이 팔리고 감기 환자도 늘어요. 추운 날씨가 두 변량을 함께 키운 거예요.",
  },
  {
    found: "어느 마을에서 하루 선크림 판매량과 모기에 물려 약국을 찾은 사람 수",
    ok: "여름철 더운 날에 두 변량이 함께 늘어난 것으로 볼 수 있어요",
    wrong: ["선크림을 바르면 모기에 잘 물려요", "선크림을 팔지 않으면 모기에 물리는 사람이 반드시 줄어요"],
    why: "여름에는 햇볕이 강해 선크림이 많이 팔리고 모기도 많아요. 계절이 두 변량을 함께 키운 거예요.",
  },
  {
    found: "여러 가정의 자동차 수와 한 해 동안 간 여행 횟수",
    ok: "소득이 많은 가정일수록 두 변량이 함께 큰 것으로 볼 수 있어요",
    wrong: ["자동차가 여행을 가게 만드는 것이 확실해요", "자동차를 팔면 여행 횟수가 반드시 줄어요"],
    why: "소득이 많으면 자동차도 여러 대 사고 여행도 자주 갈 수 있어요. 소득이 두 변량을 함께 키웠을 수 있어요.",
  },
];

const set: PracticeSet = {
  conceptId: "m3-scatter-correlation",
  templates: [
    {
      id: "read-shape",
      title: "산점도의 모양 읽기",
      level: 1,
      make: (r) => {
        const [a, b] = r.pick(SUBJECTS);
        const s = r.pick(SHAPES);
        return pickOne({
          prompt: `어느 반 학생들의 ${josa(a, "과/와")} ${josa(b, "을/를")} 조사해 산점도를 그렸더니, ${s.text}. 두 변량 사이의 관계는 무엇일까요?`,
          choices: REL,
          correct: REL[s.rel],
          hints: ["오른쪽으로 갈수록(가로축의 값이 커질수록) 점이 위로 가는지 아래로 가는지 생각해요."],
          explain: `${s.why} 그래서 ${s.rel === 2 ? "두 변량 사이에는 상관관계가 없어요" : `**${REL[s.rel]}**예요`}.`,
        });
      },
    },
    {
      id: "real-pair",
      title: "생활 속 두 변량의 상관관계",
      level: 1,
      make: (r) => {
        const p = r.pick(REAL);
        return pickOne({
          prompt: `다음 두 변량 사이에는 어떤 상관관계가 있을 것으로 보이나요?\n\n${p.pair}`,
          choices: REL,
          correct: REL[p.rel],
          hints: ["한쪽 값이 커질 때 다른 쪽 값이 대체로 커지는지, 작아지는지, 알 수 없는지 생각해요."],
          explain: `${p.why} 그래서 ${p.rel === 2 ? "상관관계가 없을 것으로 보여요" : `**${REL[p.rel]}**가 있을 것으로 보여요`}.`,
        });
      },
    },
    {
      id: "count-both",
      title: "두 변량이 모두 기준 이상인 점 세기",
      level: 1,
      make: (r) => {
        const ps = scores(r, 8);
        const t = r.pick([70, 75, 80, 85]);
        const hit = ps.filter(([x, y]) => x >= t && y >= t);
        const onlyOne = ps.filter(([x, y]) => x >= t !== y >= t);
        need(hit.length >= 2 && hit.length <= 6 && onlyOne.length >= 1);
        return numeric({
          prompt: `학생 8명의 (수학 점수, 과학 점수)가 다음과 같아요. 산점도에서 수학과 과학이 **모두 ${t}점 이상**인 학생은 몇 명일까요?\n\n${pairsTex(ps)}`,
          answer: hit.length,
          unit: "명",
          hints: [`순서쌍의 앞의 수와 뒤의 수가 둘 다 ${t} 이상인 것만 세요.`],
          explain: `${hit.map(([x, y]) => `(${x}, ${y})`).join(", ")}의 **${hit.length}명**이에요. (${onlyOne[0][0]}, ${onlyOne[0][1]})처럼 한 과목만 ${t}점 이상인 학생은 세지 않아요.`,
        });
      },
    },
    {
      id: "count-compare",
      title: "두 변량을 비교해 점 세기",
      level: 2,
      make: (r) => {
        const ps = scores(r, 8);
        const kind = r.int(0, 2);
        const test = [(p: Pair) => p[1] > p[0], (p: Pair) => p[0] > p[1], (p: Pair) => p[0] === p[1]][kind];
        const text = ["과학 점수가 수학 점수보다 높은", "수학 점수가 과학 점수보다 높은", "수학 점수와 과학 점수가 같은"][kind];
        const where = ["$y > x$인 점, 곧 두 점수가 같은 점들을 이은 대각선보다 위쪽에 있는 점", "$x > y$인 점, 곧 두 점수가 같은 점들을 이은 대각선보다 아래쪽에 있는 점", "$x = y$인 점, 곧 대각선 위에 있는 점"][kind];
        const hit = ps.filter(test);
        need(hit.length >= 1 && hit.length <= 6 && ps.some((p) => p[0] === p[1]));
        return numeric({
          prompt: `학생 8명의 (수학 점수, 과학 점수)가 다음과 같아요. ${text} 학생은 몇 명일까요?\n\n${pairsTex(ps)}`,
          answer: hit.length,
          unit: "명",
          hints: ["순서쌍마다 앞의 수(수학)와 뒤의 수(과학)를 비교해요.", "두 점수가 같은 학생을 잘못 세지 않게 조심해요."],
          explain: `${hit.map(([x, y]) => `(${x}, ${y})`).join(", ")}의 **${hit.length}명**이에요. 산점도에서는 (수학, 과학)을 $(x, y)$라 할 때 ${where}을 센 것과 같아요.`,
        });
      },
    },
    {
      id: "direction-from-data",
      title: "자료로 상관관계 알아보기",
      level: 2,
      make: (r) => {
        const rel = r.int(0, 2);
        let ps: Pair[];
        if (rel === 2) {
          const xs = r.sample(range(1, 9), 3);
          const [lo, hi] = [r.int(1, 3), r.int(7, 9)];
          ps = xs.flatMap((x): Pair[] => [[x, lo], [x, hi]]);
        } else {
          const xs = r.sample(range(1, 9), 6);
          const base = r.int(1, 3);
          ps = xs.map((x): Pair => [x, rel === 0 ? base + x + r.int(-1, 1) : base + 10 - x + r.int(-1, 1)]);
        }
        ps = r.shuffle(ps);
        const sorted = [...ps].sort((p, q) => p[0] - q[0] || p[1] - q[1]);
        const why = [
          "$x$의 값이 커질수록 $y$의 값도 대체로 커져요. 점들이 오른쪽 위로 향하니 **양의 상관관계**예요.",
          "$x$의 값이 커질수록 $y$의 값은 대체로 작아져요. 점들이 오른쪽 아래로 향하니 **음의 상관관계**예요.",
          "$x$의 값이 같아도 $y$의 값이 크기도 하고 작기도 해서, $x$가 커질 때 $y$가 커진다고도 작아진다고도 할 수 없어요. 상관관계가 없어요.",
        ][rel];
        return pickOne({
          prompt: `두 변량 $x$, $y$의 순서쌍 $(x, y)$가 다음과 같아요. 산점도를 그리면 두 변량 사이의 관계는 무엇일까요?\n\n${pairsTex(ps)}`,
          choices: REL,
          correct: REL[rel],
          hints: ["순서쌍을 $x$의 값이 작은 것부터 다시 늘어놓아요.", "$x$가 커질 때 $y$가 대체로 커지는지, 작아지는지, 어느 쪽도 아닌지 살펴봐요."],
          explain: `$x$가 작은 것부터 놓으면 ${pairsTex(sorted)}예요. ${why}`,
        });
      },
    },
    {
      id: "sum-percent",
      title: "조건에 맞는 점의 비율",
      level: 2,
      make: (r) => {
        const ps = scores(r, 8);
        const t = r.pick([140, 150, 160, 170]);
        const hit = ps.filter(([x, y]) => x + y >= t);
        need(hit.length % 2 === 0 && hit.length >= 2 && hit.length <= 6 && ps.some(([x, y]) => x + y === t - 5 || x + y === t - 10));
        const pct = (hit.length / 8) * 100;
        return numeric({
          prompt: `학생 8명의 (수학 점수, 과학 점수)가 다음과 같아요. 두 과목 점수의 **합이 ${t}점 이상**인 학생은 전체의 몇 %일까요?\n\n${pairsTex(ps)}`,
          answer: pct,
          unit: "%",
          hints: ["순서쌍마다 두 수를 더해 봐요.", "조건에 맞는 학생 수를 전체 8명으로 나눠요."],
          explain: `합이 ${t}점 이상인 학생은 ${hit.map(([x, y]) => `(${x}, ${y})`).join(", ")}의 ${hit.length}명이에요. 전체의 $\\dfrac{${hit.length}}{8} \\times 100 = ${pct}$(%)예요.`,
        });
      },
    },
    {
      id: "not-causation",
      title: "상관관계와 인과관계",
      level: 2,
      make: (r) => {
        const c = r.pick(CAUSE);
        return choice(r, {
          prompt: `${c.found} 사이에 양의 상관관계가 나타났어요. 가장 알맞은 해석은 무엇일까요?`,
          correct: c.ok,
          wrong: [...c.wrong, "두 변량 사이에는 아무 관계가 없어요"],
          hints: ["두 변량을 함께 커지게 하는 다른 까닭은 없는지 생각해요.", "상관관계가 있다고 해서 한쪽이 다른 쪽의 원인이라고 할 수는 없어요."],
          explain: `${c.why} 상관관계가 있다고 해서 한쪽이 다른 쪽의 원인인 것은 아니에요.`,
        });
      },
    },
    {
      id: "subset-mean",
      title: "조건에 맞는 점들의 평균",
      level: 3,
      make: (r) => {
        const ps = scores(r, 8);
        const t = r.pick([75, 80, 85]);
        const hit = ps.filter(([x]) => x >= t);
        const total = sum(hit.map((p) => p[1]));
        need(hit.length >= 3 && hit.length <= 5 && total % hit.length === 0 && new Set(hit.map((p) => p[1])).size >= 2);
        return numeric({
          prompt: `학생 8명의 (수학 점수, 과학 점수)가 다음과 같아요. 수학 점수가 ${t}점 이상인 학생들의 **과학 점수**의 평균은 몇 점일까요?\n\n${pairsTex(ps)}`,
          answer: total / hit.length,
          unit: "점",
          hints: [`먼저 앞의 수(수학)가 ${t} 이상인 순서쌍만 골라요.`, "고른 순서쌍의 뒤의 수(과학)만 더해서 학생 수로 나눠요."],
          explain: `수학이 ${t}점 이상인 학생은 ${hit.map(([x, y]) => `(${x}, ${y})`).join(", ")}의 ${hit.length}명이에요. 이 학생들의 과학 점수의 평균은 $(${hit.map((p) => p[1]).join(" + ")}) \\div ${hit.length} = ${total / hit.length}$(점)이에요.`,
        });
      },
    },
    {
      id: "above-both-means",
      title: "두 평균보다 모두 높은 점 세기",
      level: 3,
      make: (r) => {
        const five = scores(r, 5);
        // 여섯 번째 학생의 점수를 골라 두 평균이 5점 단위로 떨어지게 한다
        const fit = (known: number[]) => r.pick(range(10, 20).filter((v) => (sum(known) / 5 + v) % 6 === 0)) * 5;
        const last: Pair = [fit(five.map((p) => p[0])), fit(five.map((p) => p[1]))];
        const ps = r.shuffle([...five, last]);
        const [mx, my] = [sum(ps.map((p) => p[0])) / 6, sum(ps.map((p) => p[1])) / 6];
        const hit = ps.filter(([x, y]) => x > mx && y > my);
        need(new Set(ps.map((p) => p.join())).size === 6 && hit.length >= 1 && hit.length <= 4 && ps.some(([x, y]) => x > mx !== y > my));
        return numeric({
          prompt: `학생 6명의 (수학 점수, 과학 점수)가 다음과 같아요. 수학 점수와 과학 점수가 **모두 그 과목의 평균보다 높은** 학생은 몇 명일까요?\n\n${pairsTex(ps)}`,
          answer: hit.length,
          unit: "명",
          hints: ["먼저 수학 점수의 평균과 과학 점수의 평균을 따로 구해요.", "앞의 수는 수학 평균보다, 뒤의 수는 과학 평균보다 큰 순서쌍만 세요."],
          explain: `수학 평균은 $${sum(ps.map((p) => p[0]))} \\div 6 = ${mx}$(점), 과학 평균은 $${sum(ps.map((p) => p[1]))} \\div 6 = ${my}$(점)이에요. 두 점수가 모두 평균보다 높은 학생은 ${hit.map(([x, y]) => `(${x}, ${y})`).join(", ")}의 **${hit.length}명**이에요. 산점도에서 두 평균선으로 나눈 네 칸 가운데 오른쪽 위 칸에 있는 점이에요.`,
        });
      },
    },
  ],
};
export default set;
