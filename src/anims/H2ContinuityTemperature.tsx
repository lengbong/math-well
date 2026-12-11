/**
 * 고2 함수의 연속 — 사잇값 정리(ivt). 아침 9시 10℃ → 낮 2시 20℃, 그 사이에 15℃인 순간이 반드시 있을까?
 * 한 시간마다 잰 기록(10, 11, 13, 16, 18, 20℃)에는 15℃가 없다. 펜을 떼지 않고 기록을 이으면(파랑) 15℃ 선을 꼭 지나고,
 * 기록 사이에서 오르내려도(보라) 15℃ 선을 지난다(여러 번일 수도). 펜을 떼고 뛰어넘을 때(빨간 점선)만 15℃를 건너뛴다.
 * 왼쪽 온도계는 그래프와 같은 눈금이라, 펜의 높이(그 시각의 기온)를 그대로 보여 준다.
 * 그래프는 기록을 지나는 단조 3차 보간(파랑), 그 위에 sin 굴곡을 더한 곡선(보라), 15℃ 근처를 잘라 띄운 곡선(회색)이다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Fade, Label, Line, coordWindow, ease, lerp, pathOf, pts, r2, seg, type Color, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { rec: 0, pen: 3.5, wiggle: 8, jump: 12, insight: 15.5, end: 19 };

export const meta: AnimMeta = {
  title: "끊기지 않고 10℃에서 20℃로 오른 기온 그래프는 15℃ 선을 반드시 지난다",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.rec, caption: "9시에 $10$℃, 낮 2시에 $20$℃예요. 한 시간마다 잰 기록에는 $15$℃가 없어요." },
    { at: T.pen, caption: "기온은 끊기지 않고 변해요. 펜을 떼지 않고 기록을 이으면 $15$℃ 선을 지나요." },
    { at: T.wiggle, caption: "기록 사이에서 오르내렸어도 $15$℃ 선을 지나요. 여러 번 지날 수도 있어요." },
    { at: T.jump, caption: "펜을 떼고 뛰어넘어야만 $15$℃를 건너뛸 수 있어요. 기온은 그렇게 뛰지 않아요." },
    { at: T.insight, caption: "끊기지 않은 그래프는 $10$과 $20$ 사이의 모든 높이를 적어도 한 번 지나요." },
  ],
  still: T.end,
};

/* ───── 기록과 곡선 ───── */

/** 한 시간마다 잰 기온(시각 9~14시) */
const REC: Pt[] = [
  [9, 10],
  [10, 11],
  [11, 13],
  [12, 16],
  [13, 18],
  [14, 20],
];

/** 단조 3차 보간의 기울기(Fritsch–Carlson: 이웃한 두 기울기의 평균, 끝은 한쪽 기울기) */
const SLOPES: number[] = REC.map((_, i) => {
  const left = i > 0 ? REC[i][1] - REC[i - 1][1] : null;
  const right = i < REC.length - 1 ? REC[i + 1][1] - REC[i][1] : null;
  if (left == null) return right ?? 0;
  if (right == null) return left;
  return (left + right) / 2;
});

/** 파랑: 기록을 지나는 매끄러운 곡선 */
function tempA(x: number): number {
  const i = Math.min(REC.length - 2, Math.max(0, Math.floor(x - 9)));
  const [x0, y0] = REC[i];
  const [, y1] = REC[i + 1];
  const u = x - x0;
  const h00 = 2 * u ** 3 - 3 * u ** 2 + 1;
  const h10 = u ** 3 - 2 * u ** 2 + u;
  const h01 = -2 * u ** 3 + 3 * u ** 2;
  const h11 = u ** 3 - u ** 2;
  return h00 * y0 + h10 * SLOPES[i] + h01 * y1 + h11 * SLOPES[i + 1];
}

/** 보라: 11~13시 사이에서 오르내린 곡선(정각에는 기록과 같다) */
const WIGGLE = 3;
const tempB = (x: number) => tempA(x) + (x > 11 && x < 13 ? WIGGLE * Math.sin(Math.PI * (x - 11)) : 0);

/** f(x) = 15인 x를 [lo, hi]에서 반씩 좁혀 찾는다 */
function solve15(f: (x: number) => number, lo: number, hi: number): number {
  let a = lo;
  let b = hi;
  for (let k = 0; k < 50; k++) {
    const m = (a + b) / 2;
    if ((f(a) - 15) * (f(m) - 15) <= 0) b = m;
    else a = m;
  }
  return (a + b) / 2;
}

/** [lo, hi]에서 f가 15를 지나는 곳 모두 */
function crossings(f: (x: number) => number, lo: number, hi: number): number[] {
  const out: number[] = [];
  const n = 400;
  for (let k = 0; k < n; k++) {
    const a = lo + ((hi - lo) * k) / n;
    const b = lo + ((hi - lo) * (k + 1)) / n;
    if ((f(a) - 15) * (f(b) - 15) < 0) out.push(solve15(f, a, b));
  }
  return out;
}

/** 파랑 곡선이 15℃를 지나는 시각(11~12시 사이) */
const XJ = solve15(tempA, 11, 12);
const B_CROSS = crossings(tempB, 11, 13);

/** 회색: 15℃ 근처를 잘라 띄운 곡선 — 11시 ~ XJ는 15 − GAP까지만 오르고, XJ ~ 12시는 15 + GAP에서 시작한다(11시·12시 기록은 그대로) */
const GAP = 1.5;
const lowC = (x: number) => tempA(x) - GAP * ((x - 11) / (XJ - 11));
const highC = (x: number) => tempA(x) + GAP * ((12 - x) / (12 - XJ));

/* ───── 크기 ───── */

const G = coordWindow({ x: [9, 14], y: [8.5, 21.5], box: [124, 30, 326, 214] });
const AXIS_Y = G.bottom;
const THERMO_X = 84;
const TUBE_TOP = G.Y(21);
const TUBE_BOT = G.Y(9);
const BULB: Pt = [THERMO_X, TUBE_BOT + 12];
const HOURS = ["9시", "10시", "11시", "12시", "1시", "2시"];

/** 곡선 하나를 from~to까지 그린 path */
function curvePath(f: (x: number) => number, from: number, to: number): string {
  if (to - from < 1e-4) return "";
  const n = Math.max(2, Math.ceil((to - from) * 80));
  const list: Pt[] = [];
  for (let k = 0; k <= n; k++) {
    const x = from + ((to - from) * k) / n;
    list.push(G.P(x, f(x)));
  }
  return pathOf(list);
}

function Curve({ f, from, to, color, width = 3, opacity }: { f: (x: number) => number; from: number; to: number; color: Color; width?: number; opacity?: number }) {
  const d = curvePath(f, from, to);
  if (!d) return null;
  return <path d={d} fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={opacity} style={{ stroke: color, strokeWidth: width }} />;
}

/** 펜(끝이 그래프 위의 점) */
function Pen({ at, color }: { at: Pt; color: Color }) {
  const body: Pt[] = [
    [0, 0],
    [4, -9],
    [18, -23],
    [23, -18],
    [9, -4],
  ];
  return (
    <g>
      <polygon points={pts(body.map((p) => [at[0] + p[0], at[1] + p[1]] as Pt))} strokeLinejoin="round" style={{ fill: C.gold, stroke: C.ink, strokeWidth: 1.5 }} />
      <Dot at={at} r={4.5} color={color} />
    </g>
  );
}

/** 온도계 — 눈금은 그래프와 같다. level = 수은 높이(℃) */
function Thermometer({ level, color }: { level: number; color: Color }) {
  const top = G.Y(level);
  return (
    <g>
      <rect x={THERMO_X - 8} y={TUBE_TOP - 8} width={16} height={TUBE_BOT - TUBE_TOP + 16} rx={8} style={{ fill: C.surface, stroke: C.inkSoft, strokeWidth: 2 }} />
      <circle cx={BULB[0]} cy={BULB[1]} r={13} style={{ fill: C.surface, stroke: C.inkSoft, strokeWidth: 2 }} />
      <rect x={THERMO_X - 4} y={r2(top)} width={8} height={r2(BULB[1] - top)} rx={4} style={{ fill: color }} />
      <circle cx={BULB[0]} cy={BULB[1]} r={9} style={{ fill: color }} />
    </g>
  );
}

export default function H2ContinuityTemperature({ t }: AnimProps) {
  /* 1. 기록과 15℃ 선 */
  const line15 = seg(t, 0.5, 1.4);

  /* 2. 파랑: 9시 → 2시 */
  const xA = lerp(9, 14, seg(t, 3.8, 7.3, ease.linear));
  const aFaint = seg(t, 8.0, 8.3) * (1 - seg(t, 15.6, 16.0)); // 다른 곡선을 볼 동안 흐리게
  const aCross = xA >= XJ ? 1 : 0;
  const aCrossShow = aCross * (1 - seg(t, 8.0, 8.3)) + seg(t, 16.0, 16.4);

  /* 3. 보라: 11시 → 1시 */
  const xB = lerp(11, 13, seg(t, 8.4, 10.9, ease.linear));
  const bShow = seg(t, 8.1, 8.35) * (1 - seg(t, 12.0, 12.3));

  /* 4. 회색: 11시 → 12시, 15℃ 근처에서 펜을 뗀다 */
  const cA = lerp(11, XJ, seg(t, 12.4, 13.2, ease.linear)); // 아래 조각
  const lift = seg(t, 13.25, 13.6); // 펜을 들어 옮김
  const cB = lerp(XJ, 12, seg(t, 13.65, 14.2, ease.linear)); // 위 조각
  const cShow = seg(t, 12.1, 12.35) * (1 - seg(t, 15.5, 15.8));

  /* 5. 깨달음 */
  const moment = seg(t, 16.0, 16.4);
  const drop = seg(t, 16.3, 16.9);

  /* 지금 펜·온도계가 따라가는 곡선 */
  let pen: { at: Pt; color: Color; show: number } | null = null;
  let level: number;
  let mercury: Color = C.function;
  if (t < T.wiggle) {
    level = tempA(xA);
    pen = { at: G.P(xA, level), color: C.function, show: seg(t, 3.5, 3.75) * (1 - seg(t, 7.35, 7.65)) };
  } else if (t < T.jump) {
    const y = tempB(xB);
    level = lerp(20, y, seg(t, 8.0, 8.35)); // 온도계가 11시 기록으로 돌아간다
    mercury = C.algebra;
    pen = { at: G.P(xB, y), color: C.algebra, show: seg(t, 8.1, 8.35) * (1 - seg(t, 11.0, 11.3)) };
  } else if (t < T.insight) {
    mercury = C.inkSoft;
    if (lift <= 0) {
      const y = lowC(cA);
      level = lerp(tempB(13), y, seg(t, 12.0, 12.35));
      pen = { at: G.P(cA, y), color: C.inkSoft, show: seg(t, 12.1, 12.35) };
    } else if (lift < 1) {
      // 펜을 들어 옮기는 동안 온도계는 15℃를 지나지 않고 한 번에 바뀐다
      level = lift < 0.5 ? 15 - GAP : 15 + GAP;
      pen = { at: G.P(XJ, lerp(15 - GAP, 15 + GAP, lift)), color: C.inkSoft, show: 1 };
    } else {
      level = highC(cB);
      pen = { at: G.P(cB, level), color: C.inkSoft, show: 1 - seg(t, 14.4, 14.7) };
    }
  } else {
    level = lerp(highC(12), 15, seg(t, 15.6, 16.0));
  }

  const aOpacity = 1 - 0.7 * aFaint;
  const hourTicks = HOURS.map((h, i) => ({ x: G.X(9 + i), h }));

  return (
    <g>
      {/* 눈금 안내선: 10℃ · 20℃ */}
      {[10, 20].map((v) => (
        <line key={v} x1={THERMO_X + 12} x2={G.right} y1={r2(G.Y(v))} y2={r2(G.Y(v))} strokeDasharray="4 6" style={{ stroke: C.line, strokeWidth: 1.2 }} />
      ))}
      {/* 15℃ 선 */}
      <Line from={[THERMO_X + 12, G.Y(15)]} to={[G.right, G.Y(15)]} color={C.gold} width={2} dashed progress={line15} />

      {/* 시간 축 */}
      <line x1={G.left - 4} x2={G.right + 6} y1={AXIS_Y} y2={AXIS_Y} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      {hourTicks.map((k) => (
        <g key={k.h}>
          <line x1={r2(k.x)} x2={r2(k.x)} y1={AXIS_Y - 5} y2={AXIS_Y + 5} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
          <Label x={k.x} y={AXIS_Y + 10} size={18} valign="top" color={C.inkSoft}>
            {k.h}
          </Label>
        </g>
      ))}

      {/* 온도계 */}
      <Thermometer level={level} color={mercury} />
      {[10, 15, 20].map((v) => (
        <g key={v}>
          <line x1={THERMO_X + 8} x2={THERMO_X + 14} y1={r2(G.Y(v))} y2={r2(G.Y(v))} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
          <Label x={THERMO_X - 14} y={G.Y(v)} size={18} anchor="end" color={v === 15 ? C.gold : C.inkSoft} weight={v === 15 ? "bold" : "medium"}>
            {`${v}℃`}
          </Label>
        </g>
      ))}

      {/* 파랑 */}
      <Curve f={tempA} from={9} to={xA} color={C.function} opacity={aOpacity < 0.999 ? r2(aOpacity) : undefined} />

      {/* 보라 */}
      <Fade show={bShow}>
        <Curve f={tempB} from={11} to={xB} color={C.algebra} />
        {B_CROSS.map((x, i) => (xB >= x ? <Dot key={i} at={G.P(x, 15)} r={5.5} color={C.gold} /> : null))}
      </Fade>

      {/* 회색과 펜을 뗀 자리 */}
      <Fade show={cShow}>
        <Curve f={lowC} from={11} to={cA} color={C.inkSoft} />
        {lift > 0 && <Line from={G.P(XJ, 15 - GAP)} to={G.P(XJ, 15 + GAP)} color={C.bad} width={2.5} dashed progress={lift} />}
        {lift >= 1 && <Curve f={highC} from={XJ} to={cB} color={C.inkSoft} />}
        <Fade show={seg(t, 13.4, 13.8)}>
          <Label x={G.X(XJ) + 12} y={G.Y(15) + 26} size={18} anchor="start" weight="bold" color={C.bad}>
            펜을 뗌
          </Label>
          {/* 온도계도 15℃를 건너뛴다 */}
          <Line from={[THERMO_X + 20, G.Y(15 - GAP)]} to={[THERMO_X + 20, G.Y(15 + GAP)]} color={C.bad} width={2.5} dashed />
        </Fade>
      </Fade>

      {/* 기록 */}
      {REC.map(([x, y]) => (
        <Dot key={x} at={G.P(x, y)} r={5} color={C.ink} />
      ))}

      {/* 파랑이 15℃를 지나는 순간 */}
      <Fade show={aCrossShow}>
        <Dot at={G.P(XJ, 15)} r={6.5} color={C.gold} />
      </Fade>
      <Line from={[G.X(XJ), G.Y(15) + 8]} to={[G.X(XJ), AXIS_Y - 6]} color={C.gold} width={1.8} dashed progress={drop} />
      <Fade show={moment}>
        <Label x={G.X(XJ) - 12} y={G.Y(15) - 24} size={18} anchor="end" weight="bold" color={C.ink}>
          15℃인 순간
        </Label>
        <circle cx={THERMO_X} cy={r2(G.Y(15))} r={10} style={{ fill: "none", stroke: C.gold, strokeWidth: 3 }} />
      </Fade>

      {pen && pen.show > 0.001 && (
        <Fade show={pen.show}>
          <Pen at={pen.at} color={pen.color} />
        </Fade>
      )}

    </g>
  );
}
