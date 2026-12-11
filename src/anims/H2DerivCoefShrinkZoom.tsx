/**
 * 고2 미분계수 — Q를 P로(q-to-p). 떨어지는 공 s = 5t²에서 P는 2초, Q는 (2 + h)초.
 * h를 1 → 0.5 → 0.1로 줄이면 걸린 시간(초록)과 떨어진 거리(보라)가 함께 0을 향해 작아진다.
 * 작아진 삼각형을 P를 중심으로 10배씩 확대하면(×10, ×100, ×1000) 다시 같은 크기로 보이고, 모양은 거의 그대로다.
 * 오른쪽 표: h와 주황 직선의 기울기 20 + 5h — 25, 22.5, 20.5, 20.05, 20.005 → 20.
 * 마지막에 다시 멀리서 보면 기울기 20인 점선이 P를 지난다(접선이라는 이름은 다음 단계에서 붙인다).
 * '한 순간은 0초라 속력도 0'이라는 생각에 답한다: 시간도 거리도 0에 다가가지만 나눈 값은 20에 모인다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Axes, C, Dot, Fade, Label, Line, MathLabel, Panel, Plot, clamp01, coordWindow, lerp, seg, type CoordWindow, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, shrink: 3, zoom: 6.5, limit: 14.2, end: 18.5 };

export const meta: AnimMeta = {
  title: "Q를 P로 보내며 10배씩 확대하면, 걸린 시간과 떨어진 거리는 0에 다가가도 주황 직선의 기울기는 20에 모인다",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "P는 2초, Q는 3초예요. 1초 동안 $25$ m를 떨어졌으니 주황 직선의 기울기는 $25$예요." },
    { at: T.shrink, caption: "Q를 P로 데려가면 걸린 시간도 떨어진 거리도 줄어요. 기울기는 $22.5$, $20.5$가 돼요." },
    { at: T.zoom, caption: "작아진 삼각형을 $10$배씩 확대해요. 시간과 거리는 작아져도 모양은 거의 그대로예요." },
    { at: T.limit, caption: "시간도 거리도 $0$에 다가가지만 기울기는 $20$에 모여요. 점선은 기울기가 $20$인 직선이에요." },
  ],
  still: T.end,
};

/* ───── 수 ───── */

const fall = (t: number) => 5 * t * t;
const A = 2; // P의 시각
const SA = fall(A); // 20

/** h의 정거장 — 표와 변의 글은 정확한 소수로 적는다 */
const STOPS = [
  { h: 1, hs: "1", ds: "25", rate: "25" },
  { h: 0.5, hs: "0.5", ds: "11.25", rate: "22.5" },
  { h: 0.1, hs: "0.1", ds: "2.05", rate: "20.5" },
  { h: 0.01, hs: "0.01", ds: "0.2005", rate: "20.05" },
  { h: 0.001, hs: "0.001", ds: "0.020005", rate: "20.005" },
];
/** h가 다음 정거장으로 가는 시간 */
const MOVES: [number, number][] = [
  [3.3, 4.2],
  [4.9, 5.8],
  [8.6, 9.4],
  [11.4, 12.2],
];
/** 변의 글을 보이는 때 [나타남, 사라짐] — 정거장마다 */
const SHOW: [number, number][] = [
  [-1, 3.3],
  [4.2, 4.9],
  [8.0, 8.6],
  [10.8, 11.4],
  [13.6, 15.3],
];
/** 표의 줄이 나타나는 때 */
const ROW_AT = [-1, 4.2, 5.8, 9.4, 12.2];

const hAt = (t: number) => MOVES.reduce((h, [a, b], i) => lerp(h, STOPS[i + 1].h, seg(t, a, b)), STOPS[0].h);
/** 확대 정도(10의 거듭제곱 지수): 0 → 1 → 2 → 3, 마지막에 다시 0 */
const zoomAt = (t: number) => seg(t, 6.9, 8.0) + seg(t, 9.8, 10.8) + seg(t, 12.6, 13.6) - 3 * seg(t, 15.3, 16.5);

/* ───── 그래프 칸 ───── */

const BOX = [36, 18, 236, 250] as const;
const G0 = coordWindow({ x: [-0.1, 3.4], y: [-3, 52], box: BOX });
const P0: Pt = G0.P(A, SA);
/** 확대할 때 P가 옮겨 가는 자리(왼쪽 아래) */
const PT: Pt = [84, 226];

/** 확대 지수 k에서의 창 — P를 중심으로 10^k배 */
function camera(k: number): CoordWindow {
  const z = Math.pow(10, k);
  const p = clamp01(k);
  const px = lerp(P0[0], PT[0], p);
  const py = lerp(P0[1], PT[1], p);
  const ux = G0.ux * z;
  const uy = G0.uy * z;
  const [left, top, w, h] = BOX;
  return coordWindow({
    x: [A + (left - px) / ux, A + (left + w - px) / ux],
    y: [SA - (top + h - py) / uy, SA + (py - top) / uy],
    box: BOX,
  });
}

/** P를 지나고 기울기가 m인 직선 중 창 안(가로축 위)의 부분 */
function lineIn(G: CoordWindow, m: number): [Pt, Pt] {
  const ta = A + (Math.max(G.y[0], 0) - SA) / m;
  const tb = A + (G.y[1] - SA) / m;
  const a = Math.max(G.x[0], Math.min(ta, tb));
  const b = Math.min(G.x[1], Math.max(ta, tb));
  return [G.P(a, SA + m * (a - A)), G.P(b, SA + m * (b - A))];
}

/* ───── 표 ───── */

const COL_H = 358;
const COL_ARROW = 375;
const COL_RATE = 392;
const ROW_Y = [86, 118, 150, 182, 214];
const FINAL_Y = 254;

export default function H2DerivCoefShrinkZoom({ t }: AnimProps) {
  const h = hAt(t);
  const k = zoomAt(t);
  const G = camera(k);
  const m = 20 + 5 * h; // 주황 직선의 기울기

  const P = G.P(A, SA);
  const R = G.P(A + h, SA); // 직각의 꼭짓점
  const Q = G.P(A + h, fall(A + h));

  const axes = 1 - clamp01(k / 0.15);
  const leave = 1 - seg(t, 15.3, 15.7); // 마지막에 다시 멀리서 볼 때 Q·주황 직선은 물러난다
  const qLabel = clamp01((Q[0] - P[0] - 22) / 14) * leave;
  const stop = SHOW.findIndex(([a, b]) => t >= a && t < b + 0.2);
  const legText = stop < 0 ? 0 : seg(t, SHOW[stop][0], SHOW[stop][0] + 0.25) * (1 - seg(t, SHOW[stop][1], SHOW[stop][1] + 0.2));
  const tangent = seg(t, 14.5, 15.1);
  const tangentLabel = seg(t, 16.5, 16.8);
  const finalRow = seg(t, 16.3, 16.7);
  const badge = clamp01(k / 0.3);
  const zoomText = `확대 ×${Math.pow(10, Math.round(k))}`;

  const tLo = Math.max(G.x[0], Math.sqrt(Math.max(G.y[0], 0) / 5));
  const tHi = Math.min(G.x[1], Math.sqrt(Math.max(G.y[1], 0) / 5));
  const [s0, s1] = lineIn(G, m);
  const [g0, g1] = lineIn(G, 20);
  const tanMark = G0.P(2.5, SA + 20 * 0.5);

  return (
    <g>
      {/* ── 그래프 ── */}
      <Fade show={axes}>
        <Axes win={G0} xLabel="t(초)" yLabel="s(\text{m})" xTicks={[1, 2, 3]} yTicks={[20, 40]} />
        <Line from={[P0[0], G0.Y(0)]} to={P0} color={C.inkFaint} width={1.5} dashed />
        <Line from={[G0.X(0), P0[1]]} to={P0} color={C.inkFaint} width={1.5} dashed />
      </Fade>
      {/* 확대하면 곡선과 주황 직선이 겹친다 — 곡선을 굵게 깔고 주황 직선을 위에 */}
      <Plot win={G} f={fall} from={tLo} to={tHi} color={C.function} width={lerp(3, 6, clamp01(k))} />

      <Fade show={leave}>
        <Line from={s0} to={s1} color={C.number} width={lerp(3, 2.5, clamp01(k))} />
        <Line from={P} to={R} color={C.geometry} width={4} />
        <Line from={R} to={Q} color={C.algebra} width={4} />
        <Fade show={legText}>
          <Label x={(P[0] + R[0]) / 2} y={P[1] + 8} size={18} valign="top" weight="bold" color={C.geometry}>
            {`${STOPS[Math.max(stop, 0)].hs}초`}
          </Label>
          <Label x={R[0] + 8} y={(R[1] + Q[1]) / 2} size={18} anchor="start" weight="bold" color={C.algebra}>
            {`${STOPS[Math.max(stop, 0)].ds} m`}
          </Label>
        </Fade>
        <Dot at={Q} r={5} color={C.ink} />
        <Fade show={qLabel}>
          <MathLabel tex="Q" x={Q[0] - 8} y={Q[1] - 6} size={20} anchor="end" valign="bottom" color={C.ink} />
        </Fade>
      </Fade>

      <Line from={g0} to={g1} color={C.ink} width={2} dashed progress={tangent} />
      <Dot at={P} r={5.5} color={C.ink} />
      <MathLabel tex="P" x={P[0] - 8} y={P[1] - 10} size={20} anchor="end" valign="bottom" color={C.ink} />
      <Fade show={tangentLabel}>
        <Label x={tanMark[0] + 4} y={tanMark[1] + 14} size={18} anchor="start" valign="top" weight="bold" color={C.ink}>
          기울기 20
        </Label>
      </Fade>
      <Fade show={badge}>
        <Label x={BOX[0] + 6} y={BOX[1] + 12} size={18} anchor="start" weight="bold" color={C.gold}>
          {zoomText}
        </Label>
      </Fade>

      {/* ── 표: h와 주황 직선의 기울기 ── */}
      <MathLabel tex="h" x={COL_H} y={46} size={22} anchor="end" color={C.geometry} />
      <Label x={COL_RATE} y={46} size={18} anchor="start" weight="bold" color={C.number}>
        기울기
      </Label>
      <line x1={318} x2={466} y1={64} y2={64} style={{ stroke: C.line, strokeWidth: 1.5 }} />
      {STOPS.map((s, i) => (
        <Fade key={s.hs} show={seg(t, ROW_AT[i], ROW_AT[i] + 0.3)}>
          <MathLabel tex={s.hs} x={COL_H} y={ROW_Y[i]} size={20} anchor="end" color={C.geometry} />
          <MathLabel tex="\to" x={COL_ARROW} y={ROW_Y[i]} size={18} color={C.inkSoft} />
          <MathLabel tex={s.rate} x={COL_RATE} y={ROW_Y[i]} size={20} anchor="start" color={C.number} />
        </Fade>
      ))}
      <Fade show={finalRow}>
        <Panel x={296} y={FINAL_Y - 20} w={174} h={40} r={10} fill={C.goldSoft} stroke={C.gold} />
        <MathLabel tex="h \to 0" x={COL_H} y={FINAL_Y} size={20} anchor="end" color={C.geometry} />
        <MathLabel tex="\to" x={COL_ARROW} y={FINAL_Y} size={18} color={C.inkSoft} />
        <MathLabel tex="20" x={COL_RATE} y={FINAL_Y} size={24} anchor="start" color={C.number} />
      </Fade>
    </g>
  );
}
