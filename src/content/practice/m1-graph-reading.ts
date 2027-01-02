import type { PracticeSet } from "@/content/types";
import { choice, comma, josa, need, numeric, pickOne, type Rng } from "@/lib/practice";

type P = [number, number];
const pt = ([x, y]: P) => `$(${x}, ${y})$`;
/** "점 (0, 0), (3, 240), (9, 0)을" — 마지막 점 뒤에 조사를 붙인다 */
const path = (ps: P[], pair: `${string}/${string}`) => `점 ${ps.slice(0, -1).map(pt).join(", ")}, ${josa(pt(ps[ps.length - 1]), pair)}`;
const span = (a: P, b: P) => `${a[0]}분~${b[0]}분`;
const WALK = "가로축은 집을 나선 뒤 흐른 시간(분), 세로축은 집에서 떨어진 거리(m)인 그래프";
const NAMES = ["하린", "준우", "서아", "도윤", "지유", "민재", "나은", "시후"];

/** 산책: 걷기 → 쉬기 → 더 멀리 걷기 → 쉬기 → 집으로. 점 6개 */
function stroll(r: Rng): { ps: P[]; rest1: number; rest2: number } {
  const t1 = r.int(2, 5);
  const d1 = t1 * r.pick([50, 60, 80, 100]);
  const rest1 = r.int(1, 4);
  const t2 = r.int(2, 4);
  const d2 = d1 + t2 * r.pick([50, 60, 80, 100]);
  const rest2 = r.int(1, 4);
  const back = r.pick([50, 60, 80, 100, 120]);
  need(d2 % back === 0 && rest1 !== rest2);
  const a = t1 + rest1;
  const b = a + t2;
  const c = b + rest2;
  return { ps: [[0, 0], [t1, d1], [a, d1], [b, d2], [c, d2], [c + d2 / back, 0]], rest1, rest2 };
}

const SHAPES = ["오른쪽 위로 올라가요", "가로로 평평해요", "오른쪽 아래로 내려가요", "세로로 곧게 서요"];
const SITUATIONS: { y: string; when: string; shape: number; why: string }[] = [
  { y: "물통에 든 물의 양", when: "수도를 잠가 둔 동안", shape: 1, why: "시간은 흐르지만 물의 양은 그대로예요. 점이 오른쪽으로만 움직이니 그래프가 가로로 평평해요." },
  { y: "물통에 든 물의 양", when: "마개를 열어 물이 빠지는 동안", shape: 2, why: "시간이 흐르면서 물의 양이 줄어드니 그래프는 오른쪽 아래로 내려가요." },
  { y: "집에서 떨어진 거리", when: "집 쪽으로 걸어오는 동안", shape: 2, why: "시간이 흐를수록 집에서 떨어진 거리가 줄어들어요. 그래서 그래프는 오른쪽 아래로 내려가요." },
  { y: "집에서 떨어진 거리", when: "공원 의자에 앉아 쉬는 동안", shape: 1, why: "쉬는 동안에는 집에서 떨어진 거리가 변하지 않아요. 시간만 흐르니 그래프가 가로로 평평해요." },
  { y: "집에서 떨어진 거리", when: "집에서 점점 멀어지며 걷는 동안", shape: 0, why: "시간이 흐를수록 집에서 떨어진 거리가 늘어나요. 그래서 그래프는 오른쪽 위로 올라가요." },
  { y: "양초의 길이", when: "양초에 불을 붙여 타는 동안", shape: 2, why: "양초는 탈수록 짧아져요. 시간이 흐르면서 길이가 줄어드니 그래프는 오른쪽 아래로 내려가요." },
  { y: "휴대 전화의 배터리 잔량", when: "충전기에 꽂아 충전하는 동안", shape: 0, why: "충전하는 동안 배터리 잔량이 늘어나요. 그래서 그래프는 오른쪽 위로 올라가요." },
  { y: "욕조에 담긴 물의 높이", when: "수도를 틀어 물을 받는 동안", shape: 0, why: "물을 받으면 물의 높이가 높아져요. 시간이 흐를수록 값이 늘어나니 그래프는 오른쪽 위로 올라가요." },
  { y: "저금통에 든 돈", when: "돈을 넣지도 꺼내지도 않은 일주일 동안", shape: 1, why: "저금통에 든 돈이 변하지 않아요. 시간만 흐르니 그래프가 가로로 평평해요." },
  { y: "해바라기의 키", when: "해바라기가 쑥쑥 자라는 동안", shape: 0, why: "자라는 동안 키가 커져요. 시간이 흐를수록 값이 늘어나니 그래프는 오른쪽 위로 올라가요." },
  { y: "주차장에 서 있는 자동차의 수", when: "들어오는 차 없이 차들이 빠져나가기만 하는 동안", shape: 2, why: "자동차의 수가 줄어들기만 해요. 그래서 그래프는 오른쪽 아래로 내려가요." },
  { y: "승강기가 떠 있는 높이", when: "승강기가 한 층에 멈춰 서 있는 동안", shape: 1, why: "멈춰 있는 동안 높이는 변하지 않아요. 시간만 흐르니 그래프가 가로로 평평해요." },
  { y: "자동차에 남은 기름의 양", when: "기름을 넣지 않고 달리는 동안", shape: 2, why: "달릴수록 기름이 줄어들어요. 그래서 그래프는 오른쪽 아래로 내려가요." },
];

const CONTEXTS = [
  { y: "집에서 떨어진 거리(m)", what: "집에서 떨어진 거리", x: "집을 나선 뒤 흐른 시간(분)", step: 50, lo: 2, hi: 18, opts: ["집에서 멀어지고 있어요", "한곳에 머물러 있어요", "집 쪽으로 오고 있어요", "집 안에 있어요"] },
  { y: "물통에 든 물의 양(L)", what: "물의 양", x: "시간(분)", step: 1, lo: 5, hi: 60, opts: ["물통에 물을 받고 있어요", "물의 양이 변하지 않아요", "물통에서 물이 빠지고 있어요", "물통이 텅 비어 있어요"] },
  { y: "교실의 기온(℃)", what: "기온", x: "시간(분)", step: 1, lo: 5, hi: 30, opts: ["기온이 오르고 있어요", "기온이 변하지 않아요", "기온이 내려가고 있어요", "기온이 0 ℃예요"] },
  { y: "휴대 전화의 배터리 잔량(%)", what: "배터리 잔량", x: "시간(분)", step: 5, lo: 2, hi: 19, opts: ["충전하고 있어요", "잔량이 변하지 않아요", "배터리를 쓰고 있어요", "배터리가 다 닳았어요"] },
];

type Vessel = { q: string; ok: string; bad: string[]; why: string; hint: string };
const G = {
  line: "처음부터 끝까지 똑같이 올라가는 곧은 선",
  steepToFlat: "처음엔 가파르다가 점점 완만해지는 곡선",
  flatToSteep: "처음엔 완만하다가 점점 가팔라지는 곡선",
  twoFlatSteep: "완만한 곧은 선 뒤에 가파른 곧은 선",
  twoSteepFlat: "가파른 곧은 선 뒤에 완만한 곧은 선",
  s: "가파르다가 완만해졌다가 다시 가팔라지는 곡선",
};
const V = {
  cyl: "원기둥 모양 그릇",
  wide: "위로 갈수록 넓어지는 그릇",
  narrow: "위로 갈수록 좁아지는 그릇",
  bigSmall: "아래는 넓고 위는 좁은 두 단 그릇",
  smallBig: "아래는 좁고 위는 넓은 두 단 그릇",
  bulge: "가운데가 볼록한 병",
};
const HINT_V = "그릇의 폭이 좁은 곳에서는 물의 높이가 빨리 올라 그래프가 가파르고, 넓은 곳에서는 천천히 올라 완만해요.";
const POUR = "물을 일정한 빠르기로 부을 때";
const VESSELS: Vessel[] = [
  { q: `${V.cyl}에 ${POUR}, 물의 높이 그래프는 어떤 모양일까요?`, ok: G.line, bad: [G.steepToFlat, G.flatToSteep, G.twoFlatSteep], hint: HINT_V, why: "원기둥은 어느 높이에서나 폭이 같아요. 물의 높이가 늘 같은 빠르기로 올라가니 그래프는 곧은 선 하나예요." },
  { q: `${V.wide}에 ${POUR}, 물의 높이 그래프는 어떤 모양일까요?`, ok: G.steepToFlat, bad: [G.line, G.flatToSteep, G.twoSteepFlat], hint: HINT_V, why: "아래가 좁아 처음에는 높이가 빨리 올라 그래프가 가팔라요. 위로 갈수록 넓어져 높이가 점점 천천히 오르니 그래프가 조금씩 완만해지는 곡선이에요." },
  { q: `${V.narrow}에 ${POUR}, 물의 높이 그래프는 어떤 모양일까요?`, ok: G.flatToSteep, bad: [G.line, G.steepToFlat, G.twoFlatSteep], hint: HINT_V, why: "아래가 넓어 처음에는 높이가 천천히 올라 그래프가 완만해요. 위로 갈수록 좁아져 높이가 점점 빨리 오르니 그래프가 조금씩 가팔라지는 곡선이에요." },
  { q: `폭이 넓은 원기둥 위에 폭이 좁은 원기둥을 얹은 두 단 그릇에 ${POUR}, 물의 높이 그래프는 어떤 모양일까요?`, ok: G.twoFlatSteep, bad: [G.twoSteepFlat, G.line, G.flatToSteep], hint: HINT_V, why: "넓은 아랫단에서는 높이가 천천히 올라 완만한 곧은 선, 좁은 윗단에서는 빨리 올라 가파른 곧은 선이에요. 각 단의 폭이 일정해서 곡선이 아니라 곧은 선 두 개가 이어져요." },
  { q: `폭이 좁은 원기둥 위에 폭이 넓은 원기둥을 얹은 두 단 그릇에 ${POUR}, 물의 높이 그래프는 어떤 모양일까요?`, ok: G.twoSteepFlat, bad: [G.twoFlatSteep, G.line, G.steepToFlat], hint: HINT_V, why: "좁은 아랫단에서는 높이가 빨리 올라 가파른 곧은 선, 넓은 윗단에서는 천천히 올라 완만한 곧은 선이에요. 각 단의 폭이 일정해서 곧은 선 두 개가 이어져요." },
  { q: `${V.bulge}에 ${POUR}, 물의 높이 그래프는 어떤 모양일까요?`, ok: G.s, bad: [G.line, G.steepToFlat, G.flatToSteep], hint: HINT_V, why: "아래와 위는 좁고 가운데는 넓어요. 높이가 빠르게 → 천천히 → 빠르게 오르니 그래프는 가파르다가 완만해졌다가 다시 가팔라져요." },
  { q: `${POUR} 물의 높이 그래프가 **처음엔 가파르다가 점점 완만해지는 곡선**이었어요. 어떤 그릇일까요?`, ok: V.wide, bad: [V.cyl, V.narrow, V.smallBig], hint: HINT_V, why: "처음에 가파르니 아래가 좁고, 점점 완만해지니 위로 갈수록 조금씩 넓어지는 그릇이에요. 곡선이므로 폭이 갑자기가 아니라 조금씩 변해요." },
  { q: `${POUR} 물의 높이 그래프가 **처음엔 완만하다가 점점 가팔라지는 곡선**이었어요. 어떤 그릇일까요?`, ok: V.narrow, bad: [V.cyl, V.wide, V.bigSmall], hint: HINT_V, why: "처음에 완만하니 아래가 넓고, 점점 가팔라지니 위로 갈수록 조금씩 좁아지는 그릇이에요. 곡선이므로 폭이 조금씩 변해요." },
  { q: `${POUR} 물의 높이 그래프가 **완만한 곧은 선 뒤에 가파른 곧은 선**이 이어진 모양이었어요. 어떤 그릇일까요?`, ok: V.bigSmall, bad: [V.smallBig, V.cyl, V.narrow], hint: HINT_V, why: "처음엔 넓은 부분이라 천천히(완만), 좁은 부분에 닿으면 빨리(가파르게) 올라요. 곧은 선 두 개이니 폭이 일정한 단이 두 개예요." },
  { q: `${POUR} 물의 높이 그래프가 **가파른 곧은 선 뒤에 완만한 곧은 선**이 이어진 모양이었어요. 어떤 그릇일까요?`, ok: V.smallBig, bad: [V.bigSmall, V.cyl, V.wide], hint: HINT_V, why: "처음엔 좁은 부분이라 빨리(가파르게), 넓은 부분에 닿으면 천천히(완만하게) 올라요. 곧은 선 두 개이니 폭이 일정한 단이 두 개예요." },
  { q: `${POUR} 물의 높이 그래프가 **처음부터 끝까지 똑같이 올라가는 곧은 선 하나**였어요. 어떤 그릇일까요?`, ok: V.cyl, bad: [V.wide, V.narrow, V.bulge], hint: HINT_V, why: "그래프가 곧은 선 하나이면 물의 높이가 늘 같은 빠르기로 오른 거예요. 어느 높이에서나 폭이 같은 원기둥 모양 그릇이에요." },
  { q: `${POUR} 물의 높이 그래프가 **가파르다가 완만해졌다가 다시 가팔라지는 곡선**이었어요. 어떤 그릇일까요?`, ok: V.bulge, bad: [V.cyl, V.wide, V.narrow], hint: HINT_V, why: "높이가 빠르게 → 천천히 → 빠르게 올랐으니 폭이 좁다가 넓어졌다가 다시 좁아지는 그릇이에요. 가운데가 볼록한 병이에요." },
  { q: "높이가 같은 원기둥 모양 그릇 두 개가 있어요. 폭이 넓은 그릇 가와 폭이 좁은 그릇 나에 같은 빠르기로 물을 부을 때, 물의 높이 그래프를 바르게 견준 것은 무엇일까요?", ok: "나의 그래프가 더 가팔라요", bad: ["가의 그래프가 더 가팔라요", "두 그래프가 똑같아요", "가의 그래프만 곡선이 돼요"], hint: HINT_V, why: "같은 양의 물을 부어도 폭이 좁은 그릇에서 물의 높이가 더 빨리 올라요. 그래서 좁은 그릇 나의 그래프가 더 가팔라요. 둘 다 원기둥이라 곧은 선이에요." },
];

const set: PracticeSet = {
  conceptId: "m1-graph-reading",
  templates: [
    {
      id: "situation-to-shape",
      title: "상황에 맞는 그래프 모양",
      level: 1,
      make: (r) => {
        const s = r.pick(SITUATIONS);
        return pickOne({
          prompt: `가로축은 시간, 세로축은 ${s.y}인 그래프가 있어요. ${s.when} 그래프는 어떤 모양일까요?`,
          choices: SHAPES,
          correct: SHAPES[s.shape],
          hints: ["시간이 흐르면 그래프 위의 점은 오른쪽으로 가요.", `그동안 세로축의 값(${s.y})이 늘어나는지, 그대로인지, 줄어드는지 생각해요.`],
          explain: s.why,
        });
      },
    },
    {
      id: "rate-from-origin",
      title: "1분에 얼마씩?",
      level: 1,
      make: (r) => {
        const t = r.int(3, 12);
        if (r.bool()) {
          const v = r.pick([40, 50, 60, 70, 80, 90, 120, 150, 180, 200]);
          const end: P = [t, t * v];
          return numeric({
            prompt: `집에서 출발한 시간–거리 그래프가 점 $(0, 0)$에서 점 ${pt(end)}까지 곧게 올라가요. (가로축은 시간(분), 세로축은 거리(m)예요.) 1분 동안 몇 m씩 간 걸까요?`,
            answer: v,
            unit: "m",
            hints: ["그래프가 곧으면 같은 빠르기로 간 거예요.", `${t}분 동안 ${comma(t * v)} m를 갔어요.`],
            explain: `${t}분 동안 ${comma(t * v)} m를 일정하게 갔으니 1분에 $${t * v} \\div ${t} = ${v}$(m)씩 갔어요.`,
          });
        }
        const v = r.int(2, 9);
        const end: P = [t, t * v];
        return numeric({
          prompt: `빈 물통에 물을 받는 그래프가 점 $(0, 0)$에서 점 ${pt(end)}까지 곧게 올라가요. (가로축은 시간(분), 세로축은 물의 양(L)이에요.) 1분 동안 물을 몇 L씩 받은 걸까요?`,
          answer: v,
          unit: "L",
          hints: ["그래프가 곧으면 같은 빠르기로 받은 거예요.", `${t}분 동안 ${t * v} L를 받았어요.`],
          explain: `${t}분 동안 ${t * v} L를 일정하게 받았으니 1분에 $${t * v} \\div ${t} = ${v}$(L)씩 받았어요.`,
        });
      },
    },
    {
      id: "segment-meaning",
      title: "그래프의 한 부분이 뜻하는 것",
      level: 1,
      make: (r) => {
        const c = r.pick(CONTEXTS);
        const dir = r.int(0, 2); // 0 올라감, 1 평평, 2 내려감
        const x1 = r.int(0, 12);
        const x2 = x1 + r.int(2, 8);
        const lowV = r.int(c.lo, c.hi - 1) * c.step;
        const highV = r.int(lowV / c.step + 1, c.hi) * c.step;
        const [y1, y2] = dir === 0 ? [lowV, highV] : dir === 1 ? [highV, highV] : [highV, lowV];
        const shape = ["곧게 올라가요", "가로로 평평하게 이어져요", "곧게 내려가요"][dir];
        const change = dir === 1 ? `${y1}에서 변하지 않았어요` : `${y1}에서 ${josa(y2, "으로/로")} ${dir === 0 ? "늘었어요" : "줄었어요"}`;
        return pickOne({
          prompt: `가로축은 ${c.x}, 세로축은 ${c.y}인 그래프가 점 ${pt([x1, y1])}에서 점 ${pt([x2, y2])}까지 ${shape}. 이 동안 어떤 일이 있었을까요?`,
          choices: c.opts,
          correct: c.opts[dir],
          hints: ["먼저 세로축이 무엇을 나타내는지 읽어요.", "두 점의 세로축 값이 늘었는지, 그대로인지, 줄었는지 견주어요."],
          explain: `시간이 ${x1}분에서 ${x2}분으로 흐르는 동안 ${josa(c.what, "이/가")} ${change}. 그래서 '${c.opts[dir]}'가 알맞아요. 세로축 값이 0이 아니니 '${c.opts[3]}'는 아니에요.`,
        });
      },
    },
    {
      id: "farthest",
      title: "가장 멀리 간 거리",
      level: 1,
      make: (r) => {
        const { ps } = stroll(r);
        const top = ps[3][1];
        return numeric({
          prompt: `${r.pick(NAMES)}의 산책을 나타낸, ${WALK}가 있어요. 이 그래프는 ${path(ps, "을/를")} 차례로 곧게 이은 모양이에요. 집에서 가장 멀리 떨어졌을 때의 거리는 몇 m일까요?`,
          answer: top,
          unit: "m",
          hints: ["세로축이 집에서 떨어진 거리예요.", "점들의 세로축 값(뒤의 수) 가운데 가장 큰 것을 찾아요."],
          explain: `그래프가 가장 높은 곳은 ${span(ps[3], ps[4])} 사이이고, 그때 세로축의 값은 ${josa(top, "이에요/예요")}. 집에서 ${comma(top)} m 떨어진 곳까지 갔어요.`,
        });
      },
    },
    {
      id: "rest-time",
      title: "멈춰서 쉰 시간",
      level: 2,
      make: (r) => {
        const { ps, rest1, rest2 } = stroll(r);
        return numeric({
          prompt: `${r.pick(NAMES)}의 산책을 나타낸, ${WALK}가 있어요. 이 그래프는 ${path(ps, "을/를")} 차례로 곧게 이은 모양이에요. 멈춰서 쉰 시간은 모두 몇 분일까요?`,
          answer: rest1 + rest2,
          unit: "분",
          hints: ["쉬는 동안에는 집에서 떨어진 거리가 변하지 않아요. 그래프가 평평한 곳을 찾아요.", "이웃한 두 점의 세로축 값이 같은 곳이 평평한 곳이에요."],
          explain: `세로축 값이 그대로인 곳은 ${span(ps[1], ps[2])}(${rest1}분)과 ${span(ps[3], ps[4])}(${rest2}분)이에요. 모두 $${rest1} + ${rest2} = ${rest1 + rest2}$(분) 쉬었어요.`,
        });
      },
    },
    {
      id: "fastest-part",
      title: "가장 빠르게 움직인 때",
      level: 2,
      make: (r) => {
        const [s1, s2, s3] = r.sample([40, 50, 60, 80, 100, 120, 150], 3);
        const t1 = r.int(2, 5);
        const rest = r.int(1, 4);
        const t2 = r.int(2, 5);
        const d1 = s1 * t1;
        const d2 = d1 + s2 * t2;
        need(d2 % s3 === 0 && d2 / s3 <= 12 && d2 <= 1200);
        const a = t1 + rest;
        const b = a + t2;
        const ps: P[] = [[0, 0], [t1, d1], [a, d1], [b, d2], [b + d2 / s3, 0]];
        const spans = [span(ps[0], ps[1]), span(ps[1], ps[2]), span(ps[2], ps[3]), span(ps[3], ps[4])];
        const speeds = [s1, 0, s2, s3];
        const best = speeds.indexOf(Math.max(...speeds));
        return pickOne({
          prompt: `${r.pick(NAMES)}의 산책을 나타낸, ${WALK}가 있어요. 이 그래프는 ${path(ps, "을/를")} 차례로 곧게 이은 모양이에요. 가장 빠르게 움직인 때는 언제일까요?`,
          choices: spans,
          correct: spans[best],
          hints: ["그래프가 가파를수록 빠르게 움직인 거예요. 올라가든 내려가든 같아요.", "구간마다 1분에 몇 m씩 움직였는지 구해 견주어요."],
          explain: `1분에 움직인 거리는 ${spans[0]}에 $${d1} \\div ${t1} = ${s1}$(m), ${spans[1]}에 0 m, ${spans[2]}에 $${d2 - d1} \\div ${t2} = ${s2}$(m), ${spans[3]}에 $${d2} \\div ${d2 / s3} = ${s3}$(m)예요. 가장 빠른 때는 ${spans[best]}이에요.`,
        });
      },
    },
    {
      id: "segment-rate",
      title: "구간의 빠르기",
      level: 2,
      make: (r) => {
        const t1 = r.int(2, 6);
        const rest = r.int(1, 5);
        const t3 = r.int(2, 8);
        need(t1 !== t3);
        if (r.bool()) {
          const back = r.pick([40, 50, 60, 75, 80, 90, 100, 120]);
          const d = back * t3;
          need(d % t1 === 0 && d / t1 <= 200 && d <= 900);
          const ps: P[] = [[0, 0], [t1, d], [t1 + rest, d], [t1 + rest + t3, 0]];
          return numeric({
            prompt: `${r.pick(NAMES)}의 산책을 나타낸, ${WALK}가 있어요. 이 그래프는 ${path(ps, "을/를")} 차례로 곧게 이은 모양이에요. 집으로 돌아올 때는 1분에 몇 m씩 걸었을까요?`,
            answer: back,
            unit: "m",
            hints: ["집으로 돌아오는 동안에는 그래프가 내려가요.", "돌아오는 데 걸린 시간은 가로축 값의 차예요."],
            explain: `돌아온 때는 그래프가 내려가는 ${span(ps[2], ps[3])}이에요. $${ps[3][0]} - ${ps[2][0]} = ${t3}$(분) 동안 ${comma(d)} m를 왔으니 1분에 $${d} \\div ${t3} = ${back}$(m)씩 걸었어요.`,
          });
        }
        const out = r.int(2, 9);
        const v = out * t3;
        need(v % t1 === 0 && v <= 60);
        const ps: P[] = [[0, 0], [t1, v], [t1 + rest, v], [t1 + rest + t3, 0]];
        return numeric({
          prompt: `가로축은 시간(분), 세로축은 물통에 든 물의 양(L)인 그래프가 있어요. 이 그래프는 ${path(ps, "을/를")} 차례로 곧게 이은 모양이에요. 물이 빠지는 동안에는 1분에 몇 L씩 빠졌을까요?`,
          answer: out,
          unit: "L",
          hints: ["물이 빠지는 동안에는 그래프가 내려가요.", "물이 빠지는 데 걸린 시간은 가로축 값의 차예요."],
          explain: `물이 빠진 때는 그래프가 내려가는 ${span(ps[2], ps[3])}이에요. $${ps[3][0]} - ${ps[2][0]} = ${t3}$(분) 동안 ${v} L가 빠졌으니 1분에 $${v} \\div ${t3} = ${out}$(L)씩 빠졌어요.`,
        });
      },
    },
    {
      id: "value-on-line",
      title: "그래프 위의 값 읽기",
      level: 2,
      make: (r) => {
        const rate = r.int(2, 8);
        const T = r.int(5, 12);
        const t = r.int(1, T - 1);
        const full = rate * T;
        return numeric({
          prompt: `물통에서 물을 빼는 그래프가 점 ${pt([0, full])}에서 점 ${pt([T, 0])}까지 곧게 내려가요. (가로축은 시간(분), 세로축은 남은 물의 양(L)이에요.) 물을 빼기 시작한 지 ${t}분 뒤에 남은 물은 몇 L일까요?`,
          answer: full - rate * t,
          unit: "L",
          hints: ["그래프가 곧으니 물이 1분에 똑같은 양씩 빠져요. 먼저 1분에 몇 L씩 빠지는지 구해요.", `처음 물의 양에서 ${t}분 동안 빠진 양을 빼요.`],
          explain: `${T}분 동안 ${full} L가 모두 빠졌으니 1분에 $${full} \\div ${T} = ${rate}$(L)씩 빠져요. ${t}분 동안 $${rate} \\times ${t} = ${rate * t}$(L)가 빠지니 남은 물은 $${full} - ${rate * t} = ${full - rate * t}$(L)예요.`,
        });
      },
    },
    {
      id: "total-distance",
      title: "걸은 거리 모두 더하기",
      level: 3,
      make: (r) => {
        const d1 = r.int(3, 8) * 100;
        const d2 = r.int(1, d1 / 100 - 1) * 100;
        const d3 = r.int(d2 / 100 + 1, 9) * 100;
        need(d3 !== d1);
        const ts = [r.int(3, 6), r.int(1, 4), r.int(2, 4), r.int(3, 6), r.int(4, 9)];
        const at = ts.map((_, i) => ts.slice(0, i + 1).reduce((a, b) => a + b, 0));
        const ps: P[] = [[0, 0], [at[0], d1], [at[1], d1], [at[2], d2], [at[3], d3], [at[4], 0]];
        const total = d1 + (d1 - d2) + (d3 - d2) + d3;
        return numeric({
          prompt: `${r.pick(NAMES)}의 산책을 나타낸, ${WALK}가 있어요. 이 그래프는 ${path(ps, "을/를")} 차례로 곧게 이은 모양이에요. 산책하는 동안 걸은 거리는 모두 몇 m일까요?`,
          answer: total,
          unit: "m",
          hints: ["세로축은 걸은 거리가 아니라 집에서 떨어진 거리예요.", "그래프가 올라갈 때도, 내려갈 때도 걸은 거예요. 구간마다 세로축 값이 변한 만큼을 모두 더해요."],
          explain: `집에서 멀어지며 ${d1} m, 집 쪽으로 $${d1} - ${d2} = ${d1 - d2}$(m), 다시 멀어지며 $${d3} - ${d2} = ${d3 - d2}$(m), 집까지 돌아오며 ${d3} m를 걸었어요. 모두 $${d1} + ${d1 - d2} + ${d3 - d2} + ${d3} = ${total}$(m)예요.`,
        });
      },
    },
    {
      id: "vessel-shape",
      title: "그릇 모양과 물의 높이 그래프",
      level: 3,
      make: (r) => {
        const v = r.pick(VESSELS);
        return choice(r, { prompt: v.q, correct: v.ok, wrong: v.bad, hints: [v.hint], explain: v.why });
      },
    },
  ],
};
export default set;
