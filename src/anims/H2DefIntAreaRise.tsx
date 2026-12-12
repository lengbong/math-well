/**
 * 고2 정적분 — '넓이가 왜 F(b) − F(a)인가'를 위아래 두 그래프로 본다.
 * 위: 꽃밭의 휘어진 변 y = x²(파랑)과 그 아래 넓이(파랑 칠). 아래: 미분하면 x²이 되는 F(x) = ⅓x³(보라).
 * 끝을 x = 2.5에서 h = 0.3만큼 밀면 넓이는 높이 f(2.5)인 얇은 막대(주황)만큼, F는 기울기 f(2.5)인 접선(주황)을 따라
 * 같은 만큼(약 f(x) × h) 오른다 — 두 무대의 주황이 같은 양이다.
 * 끝을 0에서 3까지 밀면 쌓인 넓이(파랑)와 F가 x = 0에서부터 오른 높이(보라 막대)가 같은 수로 자라, 끝에서 둘 다 9.
 * 그래서 꽃밭 넓이 = F(3) − F(0) = 9 − 0 = 9.
 * 두 무대는 가로(x) 눈금을 맞춘다. 세로는 두 무대 모두 0~9를 같은 길이로 그린다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Axes, Brace, C, Dot, alpha, Label, Line, MathLabel, Plot, coordWindow, lerp, pts, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { cover: 0, step: 2.8, sweep: 7.4, end: 11.8, dur: 15 };

export const meta: AnimMeta = {
  title: "곡선 아래 넓이와 F의 높이는 같은 빠르기 f(x)로 자라서, 꽃밭 넓이는 F(3) − F(0) = 9이다",
  strand: "function",
  duration: T.dur,
  chapters: [
    { at: T.cover, caption: "위는 꽃밭의 곡선 $y = x^2$, 아래는 미분하면 $x^2$이 되는 $F(x) = \\frac{1}{3}x^3$이에요." },
    { at: T.step, caption: "끝을 $h$만큼 밀면 넓이는 높이 $f(x)$인 얇은 막대만큼 늘고, $F$는 기울기 $f(x)$로 그만큼 올라요." },
    { at: T.sweep, caption: "끝을 0부터 3까지 밀면 쌓인 넓이와 $F$가 오른 높이가 늘 같은 수로 자라요." },
    { at: T.end, caption: "꽃밭 넓이는 $F$가 $x = 0$부터 $x = 3$까지 오른 높이, $F(3) - F(0) = 9$예요." },
  ],
  still: T.dur,
};

const XR = [-0.25, 3.35] as const;
const TOP = coordWindow({ x: XR, y: [-0.8, 9.8], box: [40, 6, 290, 124] });
const BOT = coordWindow({ x: XR, y: [-0.8, 9.8], box: [40, 156, 290, 118] });
const f = (x: number) => x * x;
const F = (x: number) => (x * x * x) / 3;
const B = 3;
/** 조금 밀어 볼 자리와 폭 */
const X0 = 2.5;
const H = 0.3;
/** 오른쪽 글 자리 */
const RX = 404;
const TICKS = [1, 2, 3];

/** 곡선 y = f(x) 아래, from~to의 넓이 다각형 */
function areaPts(from: number, to: number): Pt[] {
  const out: Pt[] = [TOP.P(from, 0)];
  const n = Math.max(2, Math.ceil((to - from) * 40));
  for (let i = 0; i <= n; i++) {
    const x = from + ((to - from) * i) / n;
    out.push(TOP.P(x, f(x)));
  }
  out.push(TOP.P(to, 0));
  return out;
}

const fmt = (v: number) => (v >= 8.995 ? "9" : (Math.round(v * 100) / 100).toFixed(2));

export default function H2DefIntAreaRise({ t }: AnimProps) {
  const names = seg(t, 0.3, 0.9);
  // 조금 밀기
  const zoomOut = 1 - seg(t, T.sweep, T.sweep + 0.4);
  const before = seg(t, T.step + 0.1, T.step + 0.5) * zoomOut;
  const strip = seg(t, T.step + 0.5, T.step + 1.0) * zoomOut;
  const stripLabel = seg(t, T.step + 0.9, T.step + 1.3) * zoomOut;
  const tangent = seg(t, T.step + 1.5, T.step + 2.1);
  const rise = seg(t, T.step + 2.1, T.step + 2.7);
  const riseLabel = seg(t, T.step + 2.6, T.step + 3.1) * zoomOut;
  // 끝까지 밀기
  const sweepOn = seg(t, T.sweep + 0.3, T.sweep + 0.6);
  const e = lerp(0, B, seg(t, T.sweep + 0.6, T.sweep + 3.9));
  const sum = seg(t, T.end + 0.1, T.end + 0.7);

  const xs = TOP.X(X0);
  const xe = TOP.X(X0 + H);
  const yTop = TOP.Y(f(X0));
  const p0 = BOT.P(X0, F(X0));
  const p1: Pt = [xe, BOT.Y(F(X0) + f(X0) * H)];
  const tanFrom = BOT.P(X0 - 0.5, F(X0) - f(X0) * 0.5);
  const tanTo = BOT.P(X0 + 0.55, F(X0) + f(X0) * 0.55);

  // 오른쪽 글: 조금 밀 때(≈ f(x)×h) → 끝까지 밀 때(수) → 끝(F(3) − F(0))
  const showStepText = seg(t, T.step + 1.0, T.step + 1.4) * zoomOut;
  const showStepText2 = seg(t, T.step + 2.6, T.step + 3.0) * zoomOut;
  const showNum = sweepOn;

  return (
    <g>
      <Axes win={TOP} color={C.inkSoft} width={1.5} xLabel="x" xTicks={TICKS} />
      <Axes win={BOT} color={C.inkSoft} width={1.5} xLabel="x" xTicks={TICKS} />

      {/* 위: 꽃밭 곡선과 넓이 */}
      <Line from={TOP.P(B, 0)} to={TOP.P(B, f(B))} color={C.inkFaint} width={1.5} dashed />
      {before > 0.001 && <polygon points={pts(areaPts(0, X0))} opacity={r2(before)} style={{ fill: alpha(C.function, 0.2) }} />}
      {sweepOn > 0.001 && e > 0.001 && <polygon points={pts(areaPts(0, e))} opacity={r2(sweepOn)} style={{ fill: alpha(C.function, 0.2) }} />}
      {strip > 0.001 && (
        <g opacity={r2(strip)}>
          <rect x={r2(xs)} y={r2(yTop)} width={r2(xe - xs)} height={r2(TOP.Y(0) - yTop)} style={{ fill: C.goldSoft, stroke: C.gold, strokeWidth: 2 }} />
        </g>
      )}
      <Plot win={TOP} f={f} from={0} to={B} color={C.function} width={3} />
      {sweepOn > 0.001 && e > 0.001 && <Line from={TOP.P(e, 0)} to={TOP.P(e, f(e))} color={C.gold} width={3} opacity={r2(sweepOn * (1 - sum))} />}
      {stripLabel > 0.001 && (
        <g opacity={r2(stripLabel)}>
          <MathLabel tex="f(x)" x={xe + 6} y={(yTop + TOP.Y(0)) / 2} size={20} anchor="start" valign="middle" color={C.gold} />
          <MathLabel tex="h" x={(xs + xe) / 2} y={TOP.Y(0) + 26} size={20} valign="middle" color={C.gold} />
        </g>
      )}
      <MathLabel tex="y = x^2" x={TOP.X(0) + 16} y={TOP.Y(7.4)} size={20} anchor="start" valign="middle" color={C.function} opacity={r2(names)} />
      {sum > 0.001 && <MathLabel tex="9" x={TOP.X(2.35)} y={TOP.Y(1.7)} size={26} color={C.function} opacity={r2(sum)} />}

      {/* 아래: F(x) = x³/3 */}
      <Plot win={BOT} f={F} from={0} to={B} color={C.algebra} width={3} />
      {tangent > 0.001 && (
        <g opacity={r2(zoomOut)}>
          <Line from={tanFrom} to={tanTo} color={C.gold} width={2} progress={tangent} />
          <Dot at={p0} r={5} color={C.algebra} opacity={r2(tangent)} />
          {rise > 0.001 && (
            <g opacity={r2(rise)}>
              <Line from={p0} to={[xe, p0[1]]} color={C.gold} width={1.6} dashed />
              <Line from={[xe, p0[1]]} to={p1} color={C.gold} width={3.5} progress={rise} />
            </g>
          )}
          {riseLabel > 0.001 && (
            <g opacity={r2(riseLabel)}>
              <MathLabel tex="f(x) \times h" x={xe + 8} y={(p0[1] + p1[1]) / 2 + 2} size={20} anchor="start" valign="middle" color={C.gold} />
              <MathLabel tex="h" x={(xs + xe) / 2} y={p0[1] + 16} size={20} valign="middle" color={C.gold} />
            </g>
          )}
        </g>
      )}
      {sweepOn > 0.001 && e > 0.001 && (
        <g opacity={r2(sweepOn)}>
          <Line from={BOT.P(e, 0)} to={BOT.P(e, F(e))} color={C.algebra} width={5} opacity={0.45} />
          <Dot at={BOT.P(e, F(e))} r={5.5} color={C.algebra} />
        </g>
      )}
      {sum > 0.001 && <Brace from={[BOT.X(B) + 10, BOT.Y(0)]} to={[BOT.X(B) + 10, BOT.Y(F(B))]} depth={10} color={C.algebra} width={2} opacity={r2(sum)} />}
      <MathLabel tex="F(x) = \frac{1}{3}x^3" x={BOT.X(0) + 16} y={BOT.Y(7.2)} size={20} anchor="start" valign="middle" color={C.algebra} opacity={r2(names)} />

      {/* 오른쪽 글 */}
      {showStepText > 0.001 && (
        <g opacity={r2(showStepText)}>
          <Label x={RX} y={60} size={18} color={C.inkSoft}>
            늘어난 넓이
          </Label>
          <MathLabel tex="\approx f(x) \times h" x={RX} y={86} size={20} color={C.gold} />
        </g>
      )}
      {showStepText2 > 0.001 && (
        <g opacity={r2(showStepText2)}>
          <Label x={RX} y={222} size={18} color={C.inkSoft}>
            F가 오른 높이
          </Label>
          <MathLabel tex="\approx f(x) \times h" x={RX} y={248} size={20} color={C.gold} />
        </g>
      )}
      {showNum > 0.001 && (
        <g opacity={r2(showNum)}>
          <Label x={RX} y={60} size={18} color={C.inkSoft}>
            쌓인 넓이
          </Label>
          <MathLabel tex={fmt(F(e))} x={RX} y={86} size={24} color={C.function} />
          <Label x={RX} y={222} size={18} color={C.inkSoft}>
            F가 오른 높이
          </Label>
          <MathLabel tex={fmt(F(e) - F(0))} x={RX} y={248} size={24} color={C.algebra} opacity={r2(1 - sum)} />
          <MathLabel tex="F(3) - F(0)" x={RX} y={248} size={20} color={C.algebra} opacity={r2(sum)} />
          <MathLabel tex="= 9 - 0 = 9" x={RX} y={274} size={20} color={C.algebra} opacity={r2(sum)} />
        </g>
      )}
    </g>
  );
}
