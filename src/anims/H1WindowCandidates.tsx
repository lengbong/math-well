/**
 * 고1 이차함수의 최대·최소 — 범위(창문) 안에서 가장 높은 곳과 가장 낮은 곳이 왜 양 끝과 꼭짓점에서만 나오는가.
 * 포물선 y = (x − 1)² − 2(파랑)와 창문 0 ≤ x ≤ 3(청록)은 레슨 위젯과 같은 식·범위다.
 * 1) 점이 창문 안을 걸으면 꼭짓점까지는 내려가기만, 그 뒤로는 올라가기만 한다.
 * 2) 꼭짓점을 지나는 축 x = 1에서 나누면 조각마다 한 방향뿐이라, 조각에서 가장 높고 낮은 곳은 조각의 두 끝이다.
 *    조각의 끝은 왼쪽 끝 (0, −1) · 꼭짓점 (1, −2) · 오른쪽 끝 (3, 2) 세 곳뿐이다.
 * 3) 왼쪽 조각을 축에 대고 접으면(x → 2 − x) 오른쪽 조각의 1 ≤ x ≤ 2 부분에 꼭 겹친다(포물선은 축에 대해 대칭).
 *    오른쪽 조각은 x = 3까지 더 가서 왼쪽 끝의 높이 −1보다 더 높이(2까지) 올라간다.
 * 4) 그래서 최솟값은 꼭짓점의 −2, 최댓값은 축에서 더 먼 끝 x = 3의 2.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Dot, Label, Line, MathLabel, alpha, clamp, coordWindow, ease, lerp, mix, pulse, r2, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, cut: 4.4, fold: 8.6, marks: 12.6, end: 15.6 };

export const meta: AnimMeta = {
  title:
    "포물선 y = (x − 1)² − 2의 0 ≤ x ≤ 3 부분을 점이 걸으면 꼭짓점까지 내려갔다가 올라가요. 꼭짓점에서 나눈 두 조각의 끝인 왼쪽 끝, 꼭짓점, 오른쪽 끝만 후보이고, 왼쪽 조각을 축에 대고 접으면 오른쪽 조각에 겹쳐 축에서 더 먼 오른쪽 끝이 최댓값 2, 꼭짓점이 최솟값 −2가 돼요",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "점이 창문 $0 \\le x \\le 3$ 안의 포물선을 걸어요. 꼭짓점까지는 내려가기만, 그다음엔 올라가기만 해요." },
    { at: T.cut, caption: "꼭짓점을 지나는 축에서 나누면 조각마다 한 방향뿐이에요. 가장 높고 낮은 곳은 조각의 끝 세 곳 중에 있어요." },
    { at: T.fold, caption: "왼쪽 조각을 축에 대고 접으면 오른쪽 조각에 꼭 겹쳐요. 오른쪽 조각은 축에서 더 멀리 가서 더 올라가요." },
    { at: T.marks, caption: "그래서 최솟값은 꼭짓점의 $-2$, 최댓값은 축에서 더 먼 오른쪽 끝의 $2$예요." },
  ],
};

/* ───── 수 ───── */

const f = (x: number) => (x - 1) * (x - 1) - 2;
const df = (x: number) => 2 * (x - 1);
/** 창문(범위)의 양 끝과 축(꼭짓점의 x) */
const LO = 0;
const HI = 3;
const AX = 1;

/* ───── 그래프 ───── */

const W = coordWindow({ x: [-0.6, 3.6], y: [-3.1, 3.0], box: [20, 26, 440, 262] });
const AXIS_Y = W.Y(0);
const BAND_HALO = mix(C.paper, C.brand, 0.08);

/** a ≤ x ≤ b의 곡선(창 위아래 밖으로 나가는 곳은 잘라서) */
function curvePath(a: number, b: number, n = 120): string {
  const [lo, hi] = W.y;
  const inside = (y: number) => y >= lo && y <= hi;
  const pt = (x: number, y: number) => `${r2(W.X(x))} ${r2(W.Y(y))}`;
  let d = "";
  let px = a;
  let py = f(a);
  if (inside(py)) d += `M${pt(px, py)}`;
  for (let i = 1; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    const y = f(x);
    const pin = inside(py);
    const now = inside(y);
    if (pin && now) d += `L${pt(x, y)}`;
    else if (pin !== now) {
      const edge = (pin ? y : py) > hi ? hi : lo;
      const xe = px + ((edge - py) / (y - py)) * (x - px);
      d += pin ? `L${pt(xe, edge)}` : `M${pt(xe, edge)}L${pt(x, y)}`;
    }
    px = x;
    py = y;
  }
  return d;
}

/** 왼쪽 조각(0 ≤ x ≤ 1)을 축에 대고 접는 중의 모양: x → 1 + (x − 1)·c (c = 1이면 그대로, −1이면 다 접힘) */
function foldedPath(c: number, n = 40): string {
  let d = "";
  for (let i = 0; i <= n; i++) {
    const x = LO + ((AX - LO) * i) / n;
    d += `${i ? "L" : "M"}${r2(W.X(AX + (x - AX) * c))} ${r2(W.Y(f(x)))}`;
  }
  return d;
}

/** 곡선 위의 점에서 볼록한 쪽의 반대(안쪽)로 off만큼 띄운 장면 좌표 */
function inner(x: number, off: number): [number, number] {
  const nx = -W.uy * df(x);
  const ny = -W.ux;
  const len = Math.hypot(nx, ny);
  return [W.X(x) + (off * nx) / len, W.Y(f(x)) + (off * ny) / len];
}

const TRACK_OFF = 15;
const HEAD = 11;

/** 곡선을 따라 안쪽에 그린 방향 화살표(a에서 b까지) */
function Track({ a, b, opacity }: { a: number; b: number; opacity: number }) {
  if (b - a < 0.05 || opacity <= 0.001) return null;
  const n = 30;
  const pts = Array.from({ length: n + 1 }, (_, i) => inner(a + ((b - a) * i) / n, TRACK_OFF));
  const [ex, ey] = pts[n];
  const [qx, qy] = inner(b - 0.02, TRACK_OFF);
  const ux = (ex - qx) / Math.hypot(ex - qx, ey - qy);
  const uy = (ey - qy) / Math.hypot(ex - qx, ey - qy);
  const bx = ex - HEAD * ux;
  const by = ey - HEAD * uy;
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${r2(x)} ${r2(y)}`).join("");
  const head = `M${r2(ex)} ${r2(ey)}L${r2(bx - 5.5 * uy)} ${r2(by + 5.5 * ux)}L${r2(bx + 5.5 * uy)} ${r2(by - 5.5 * ux)}Z`;
  return (
    <g opacity={opacity}>
      <path d={d} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: C.inkSoft, strokeWidth: 2.5 }} />
      <path d={head} style={{ fill: C.inkSoft }} />
    </g>
  );
}

/** 후보 고리(속이 빈 동그라미) */
function Ring({ x, y, r = 10, color = C.ink, opacity = 1 }: { x: number; y: number; r?: number; color?: string; opacity?: number }) {
  if (opacity <= 0.001) return null;
  return <circle cx={r2(W.X(x))} cy={r2(W.Y(y))} r={r2(r)} fill="none" style={{ stroke: color, strokeWidth: 2.5, opacity }} />;
}

/* ───── 고정 자리 ───── */

const EQ_TEX = "y = (x - 1)^{2} - 2";
const LEFT_TRACK: [number, number] = [0.12, 0.9];
const RIGHT_TRACK: [number, number] = [1.1, 2.93];
const DOWN_AT = inner(0.35, 50);
const UP_AT = inner(2.35, 52);

export default function H1WindowCandidates({ t }: AnimProps) {
  // 1) 걷기
  const walk = seg(t, 0.6, 3.6);
  const wx = lerp(LO, HI, walk);
  const walkerOp = 1 - seg(t, T.cut, T.cut + 0.3);
  const tracksOp = 1 - seg(t, T.fold, T.fold + 0.3);
  const downOp = clamp((wx - 0.35) / 0.25, 0, 1) * tracksOp;
  const upOp = clamp((wx - 1.9) / 0.3, 0, 1) * tracksOp;

  // 2) 축에서 나누기 · 조각의 끝
  const axisDraw = seg(t, T.cut + 0.3, T.cut + 0.9);
  const axisLabel = seg(t, T.cut + 0.7, T.cut + 1.0);
  const glowL = pulse(t, T.cut + 1.1, 1.0);
  const glowR = pulse(t, T.cut + 2.2, 1.0);
  const ringsL = seg(t, T.cut + 1.3, T.cut + 1.6, ease.out);
  const ringR = seg(t, T.cut + 2.4, T.cut + 2.7, ease.out);

  // 3) 접기
  const ghostIn = seg(t, T.fold + 0.2, T.fold + 0.5);
  const fold = seg(t, T.fold + 0.5, T.fold + 2.0);
  const c = Math.cos(Math.PI * fold);
  const climb = seg(t, T.fold + 2.3, T.fold + 3.2);

  // 4) 최솟값 · 최댓값
  const minIn = seg(t, T.marks + 0.3, T.marks + 0.7);
  const maxIn = seg(t, T.marks + 1.0, T.marks + 1.4);

  const vX = W.X(AX);
  const vY = W.Y(f(AX));
  const mX = W.X(HI);
  const mY = W.Y(f(HI));

  return (
    <g>
      {/* 창문(청록 띠) */}
      <rect x={r2(W.X(LO))} y={W.top} width={r2(W.X(HI) - W.X(LO))} height={W.bottom - W.top} style={{ fill: alpha(C.brand, 0.08) }} />
      {[LO, HI].map((x) => (
        <line key={x} x1={r2(W.X(x))} x2={r2(W.X(x))} y1={W.top} y2={W.bottom} style={{ stroke: C.brand, strokeWidth: 1.8, strokeDasharray: "6 5" }} />
      ))}

      {/* x축 */}
      <Arrow from={[8, AXIS_Y]} to={[470, AXIS_Y]} color={C.inkSoft} width={2} headSize={9} />
      <MathLabel tex="x" x={460} y={AXIS_Y - 15} size={20} color={C.inkSoft} valign="middle" />
      {[LO, HI].map((x) => (
        <g key={`t${x}`}>
          <line x1={r2(W.X(x))} x2={r2(W.X(x))} y1={AXIS_Y - 5} y2={AXIS_Y + 5} style={{ stroke: C.brand, strokeWidth: 2 }} />
          <MathLabel tex={`${x}`} x={W.X(x) + (x === LO ? -10 : 10)} y={AXIS_Y + 17} size={20} color={C.brand} valign="middle" halo={BAND_HALO} />
        </g>
      ))}

      {/* 축(꼭짓점을 지나는 세로선) */}
      {axisDraw > 0 && <Line from={[vX, 64]} to={[vX, W.bottom]} color={C.inkSoft} width={2} dashed progress={axisDraw} />}
      {axisLabel > 0.001 && (
        <Label x={vX + 8} y={76} size={20} color={C.inkSoft} anchor="start" opacity={axisLabel} halo={BAND_HALO}>
          축
        </Label>
      )}

      {/* 포물선: 창문 밖은 옅은 점선, 창문 안은 진하게 */}
      <path d={curvePath(W.x[0], LO)} fill="none" strokeLinecap="round" style={{ stroke: C.function, strokeWidth: 2, strokeDasharray: "5 5", opacity: 0.55 }} />
      <path d={curvePath(HI, W.x[1])} fill="none" strokeLinecap="round" style={{ stroke: C.function, strokeWidth: 2, strokeDasharray: "5 5", opacity: 0.55 }} />
      {glowL > 0.001 && <path d={curvePath(LO, AX)} fill="none" strokeLinecap="round" style={{ stroke: alpha(C.function, 0.25), strokeWidth: 14, opacity: glowL }} />}
      {glowR > 0.001 && <path d={curvePath(AX, HI)} fill="none" strokeLinecap="round" style={{ stroke: alpha(C.function, 0.25), strokeWidth: 14, opacity: glowR }} />}
      <path d={curvePath(LO, HI)} fill="none" strokeLinecap="round" style={{ stroke: C.function, strokeWidth: 3.5 }} />

      {/* 접은 왼쪽 조각(비치는 띠)과 그 끝 */}
      {ghostIn > 0.001 && (
        <g opacity={ghostIn}>
          <path d={foldedPath(c)} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: alpha(C.function, 0.3), strokeWidth: 11 }} />
          <Ring x={AX + (LO - AX) * c} y={f(LO)} r={8} color={C.inkSoft} />
        </g>
      )}

      {/* 축에서 더 먼 만큼 더 올라가는 부분(금색) */}
      {climb > 0.001 && <path d={curvePath(2 * AX - LO, lerp(2 * AX - LO, HI, climb), 40)} fill="none" strokeLinecap="round" style={{ stroke: C.gold, strokeWidth: 5.5 }} />}

      {/* 방향 화살표 */}
      <Track a={LEFT_TRACK[0]} b={Math.min(LEFT_TRACK[1], wx)} opacity={tracksOp} />
      <Track a={RIGHT_TRACK[0]} b={Math.min(RIGHT_TRACK[1], wx)} opacity={tracksOp} />
      {downOp > 0.001 && (
        <Label x={DOWN_AT[0]} y={DOWN_AT[1]} size={18} color={C.inkSoft} opacity={downOp} halo={BAND_HALO}>
          내려가요
        </Label>
      )}
      {upOp > 0.001 && (
        <Label x={UP_AT[0]} y={UP_AT[1]} size={18} color={C.inkSoft} opacity={upOp} halo={BAND_HALO}>
          올라가요
        </Label>
      )}

      {/* 걷는 점 */}
      {walkerOp > 0.001 && <Dot at={[W.X(wx), W.Y(f(wx))]} r={7} color={C.ink} opacity={walkerOp} />}

      {/* 후보: 조각의 끝 세 곳 */}
      <Ring x={LO} y={f(LO)} r={6 + 4 * ringsL} opacity={ringsL} />
      <Ring x={AX} y={f(AX)} r={6 + 4 * ringsL + 3 * glowR} opacity={ringsL * (1 - minIn)} />
      <Ring x={HI} y={f(HI)} r={6 + 4 * ringR} opacity={ringR * (1 - maxIn)} />
      {ringsL > 0.001 && (
        <>
          <MathLabel tex="-1" x={W.X(LO) - 14} y={W.Y(f(LO)) + 13} size={20} anchor="end" valign="middle" opacity={ringsL} />
          {minIn < 0.999 && <MathLabel tex="-2" x={vX + 16} y={vY + 22} size={20} anchor="start" valign="middle" opacity={ringsL * (1 - minIn)} halo={BAND_HALO} />}
        </>
      )}
      {ringR > 0.001 && maxIn < 0.999 && <MathLabel tex="2" x={mX + 16} y={mY + 5} size={20} anchor="start" valign="middle" opacity={ringR * (1 - maxIn)} />}

      {/* 최솟값(보라 ▼) · 최댓값(금색 ▲) */}
      {minIn > 0.001 && (
        <g opacity={minIn}>
          <Dot at={[vX, vY]} r={7.5} color={C.algebra} />
          <path d={`M${r2(vX)} ${r2(vY + 31)}l-7 -11h14z`} style={{ fill: C.algebra }} />
          <MathLabel tex="최소\ {-2}" x={vX + 14} y={vY + 26} size={20} color={C.algebra} anchor="start" valign="middle" halo={BAND_HALO} />
        </g>
      )}
      {maxIn > 0.001 && (
        <g opacity={maxIn}>
          <Dot at={[mX, mY]} r={7.5} color={C.gold} />
          <path d={`M${r2(mX)} ${r2(mY - 31)}l-7 11h14z`} style={{ fill: C.gold }} />
          <MathLabel tex="최대\ 2" x={mX - 13} y={mY - 26} size={20} color={C.gold} anchor="end" valign="middle" halo={BAND_HALO} />
        </g>
      )}

      {/* 식 */}
      <MathLabel tex={EQ_TEX} x={W.X(LO) + 10} y={42} size={20} color={C.function} anchor="start" valign="middle" halo={BAND_HALO} />
    </g>
  );
}
