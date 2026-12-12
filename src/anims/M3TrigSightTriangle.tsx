/**
 * 중3 삼각비의 활용 — 올려본각과 거리로 건물의 높이 구하기(elevation, 올려본각의 뜻 바로 앞).
 * 눈높이 1.5 m인 사람이 건물에서 20 m 떨어져 꼭대기를 올려본각 30°로 본다.
 * 같은 30°라도 10 m 앞에서 보면 시선이 꼭대기 아래(약 7.27 m)에 닿는다 — 각만으로는 높이가 정해지지 않는다.
 * 눈높이 위의 높이 20 tan 30° ≈ 20 × 0.5774 = 11.548, 여기에 1.5를 더해 약 13.05 m.
 * 색은 레슨 위젯(TrigElevationSurveyor)과 같게: 수평선·거리 보라, 시선 초록, 눈높이 위의 높이 금색.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dim, Dot, Fade, MathLabel, RightAngle, arcPath, ease, lerp, mix, pts, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { scene: 0, sight: 3.0, closer: 6.8, tan: 11.4, add: 15.0, end: 18.5 };

export const meta: AnimMeta = {
  title: "건물까지의 거리와 꼭대기를 올려본각을 알면 건물의 높이를 구할 수 있어요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.scene, caption: "눈높이에서 건물 벽까지 수평선을 그었어요. 건물까지의 거리는 $20\\text{ m}$예요." },
    { at: T.sight, caption: "꼭대기를 바라보는 시선과 수평선이 이루는 각이 올려본각이에요. 여기서는 $30^\\circ$예요." },
    { at: T.closer, caption: "같은 $30^\\circ$라도 $10\\text{ m}$ 앞에서 보면 시선이 꼭대기보다 아래에 닿아요." },
    { at: T.tan, caption: "직각삼각형에서 눈높이 위의 높이는 $20 \\tan 30^\\circ \\approx 11.548$이에요." },
    { at: T.add, caption: "눈높이 $1.5\\text{ m}$를 더하면 건물의 높이는 약 $13.05\\text{ m}$예요. 거리와 올려본각으로 구했어요." },
  ],
  still: T.end,
};

/* ───── 자리(1 m = 14) ───── */

const S = 14;
const GY = 266; // 땅
const EYE = 1.5 * S; // 눈높이
const D_FAR = 20;
const D_NEAR = 10;
const BX = 350; // 건물의 왼쪽 벽
const BW = 44;
const PX = BX - D_FAR * S; // 사람(20 m)
const TAN30 = Math.tan(Math.PI / 6);
const UP = D_FAR * TAN30 * S; // 눈높이 위의 높이(픽셀)
const EY = GY - EYE; // 눈높이의 y
const TOP = EY - UP; // 꼭대기의 y
const E: Pt = [PX, EY];
const F: Pt = [BX, EY];
const TP: Pt = [BX, TOP];
const NEAR_X = BX - D_NEAR * S;
const NEAR_HIT: Pt = [BX, EY - D_NEAR * TAN30 * S];
const MX = BX + BW + 12; // 오른쪽 재는 선

const DIST = C.algebra;
const SIGHT = C.geometry;
const HIGH = C.gold;
const WINDOWS = [0.2, 0.4, 0.6, 0.8].flatMap((fy) => [0.25, 0.62].map((fx) => [BX + BW * fx, GY - (GY - TOP) * fy] as Pt));

/* ───── 움직임 ───── */

const eyeLine = (t: number) => seg(t, 0.4, 1.4, ease.inOut);
const distIn = (t: number) => seg(t, 1.4, 1.9);
const sight = (t: number) => seg(t, 3.3, 4.4, ease.inOut);
const angleIn = (t: number) => seg(t, 4.4, 5.0);
const ghostIn = (t: number) => seg(t, 7.0, 7.3) - seg(t, 11.5, 11.9);
const ghostWalk = (t: number) => seg(t, 7.3, 8.7, ease.inOut);
const ghostLook = (t: number) => seg(t, 8.8, 9.8, ease.inOut);
const ghostDim = (t: number) => seg(t, 9.8, 10.3) - seg(t, 11.5, 11.9);
const farDim = (t: number) => distIn(t) - seg(t, 7.0, 7.3) + seg(t, 11.6, 11.9);
const tri = (t: number) => seg(t, 11.9, 12.5);
const upLine = (t: number) => seg(t, 12.5, 13.4, ease.inOut);
const line1 = (t: number) => seg(t, 13.4, 14.0);
const eyePart = (t: number) => seg(t, 15.3, 16.0, ease.inOut);
const line2 = (t: number) => seg(t, 16.3, 16.9);

/** 사람(발 x, 눈높이가 EY) */
function Person({ x, opacity = 1 }: { x: number; opacity?: number }) {
  return (
    <g transform={`translate(${r2(x)} ${GY})`} opacity={opacity}>
      <circle cx={0} cy={-EYE - 1} r={4.5} style={{ fill: C.ink }} />
      <path d="M0 -13 V-5 M0 -5 L-4 0 M0 -5 L4 0 M-5 -10 L5 -10" style={{ stroke: C.ink, strokeWidth: 2.6, strokeLinecap: "round", fill: "none" }} />
    </g>
  );
}

export default function M3TrigSightTriangle({ t }: AnimProps) {
  const s = sight(t);
  const ang = angleIn(t);
  const gIn = Math.max(0, ghostIn(t));
  const gx = lerp(PX, NEAR_X, ghostWalk(t));
  const gLook = ghostLook(t);
  const gHit: Pt = [lerp(gx, NEAR_HIT[0], gLook), lerp(EY, NEAR_HIT[1], gLook)];
  const up = upLine(t);
  const low = eyePart(t);

  return (
    <g strokeLinejoin="round">
      {/* 땅과 건물 */}
      <line x1={0} y1={GY} x2={480} y2={GY} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      <rect x={BX} y={r2(TOP)} width={BW} height={r2(GY - TOP)} style={{ fill: C.sunken, stroke: C.inkSoft, strokeWidth: 1.5 }} />
      {WINDOWS.map(([x, y], i) => (
        <rect key={i} x={r2(x)} y={r2(y - 7)} width={11} height={12} rx={1.5} style={{ fill: C.surface, stroke: C.line, strokeWidth: 1 }} />
      ))}

      {/* 직각삼각형(눈, 벽 위의 점, 꼭대기) */}
      <Fade show={tri(t)}>
        <polygon points={pts([E, F, TP])} style={{ fill: mix(C.paper, C.geometrySoft, 0.7) }} />
        <RightAngle at={F} u={E} v={TP} size={11} color={C.inkSoft} width={1.5} />
      </Fade>

      {/* 눈높이의 수평선과 거리 */}
      {eyeLine(t) > 0 && (
        <line x1={E[0] + 5} y1={EY} x2={r2(lerp(E[0] + 5, BX, eyeLine(t)))} y2={EY} style={{ stroke: DIST, strokeWidth: 2, strokeDasharray: "6 5" }} />
      )}
      <Dim from={[PX, GY]} to={[BX, GY]} offset={16} tex="20\text{ m}" size={20} color={DIST} opacity={Math.max(0, farDim(t))} />
      <Dim from={[NEAR_X, GY]} to={[BX, GY]} offset={16} tex="10\text{ m}" size={20} color={DIST} opacity={Math.max(0, ghostDim(t))} />

      {/* 시선과 올려본각 */}
      {s > 0 && <line x1={E[0]} y1={EY} x2={r2(lerp(E[0], TP[0], s))} y2={r2(lerp(EY, TP[1], s))} strokeLinecap="round" style={{ stroke: SIGHT, strokeWidth: 3 }} />}
      <Fade show={ang}>
        <path d={arcPath(E, 44, 0, Math.PI / 6, true)} style={{ fill: mix(C.paper, C.geometrySoft, 0.9), stroke: SIGHT, strokeWidth: 1.5 }} />
        <MathLabel tex="30^\circ" x={E[0] + 64 * Math.cos(0.23)} y={EY - 64 * Math.sin(0.23)} size={18} valign="middle" />
        <Dot at={TP} r={4.5} color={SIGHT} />
      </Fade>

      {/* 10 m 앞에서 같은 30°로 본 시선 */}
      {gIn > 0 && (
        <g opacity={gIn}>
          {gLook > 0 && (
            <line x1={r2(gx)} y1={EY} x2={r2(gHit[0])} y2={r2(gHit[1])} strokeLinecap="round" style={{ stroke: SIGHT, strokeWidth: 2.5, strokeDasharray: "7 5" }} />
          )}
          <path d={arcPath([gx, EY], 30, 0, Math.PI / 6, true)} style={{ fill: "none", stroke: SIGHT, strokeWidth: 1.5 }} />
          <Person x={gx} opacity={0.5} />
          {gLook > 0.98 && <Dot at={NEAR_HIT} r={4.5} color={C.inkSoft} />}
        </g>
      )}

      <Person x={PX} />
      <MathLabel tex="1.5\text{ m}" x={PX - 9} y={GY - EYE / 2} size={18} anchor="end" valign="middle" color={C.inkSoft} />

      {/* 눈높이 위의 높이 */}
      {up > 0 && <line x1={BX} y1={EY} x2={BX} y2={r2(lerp(EY, TOP, up))} strokeLinecap="round" style={{ stroke: HIGH, strokeWidth: 4.5 }} />}
      <Fade show={up}>
        <MathLabel tex="20 \tan 30^\circ" x={BX - 8} y={EY - UP * 0.42} size={20} anchor="end" valign="middle" color={C.ink} />
      </Fade>
      <Fade show={line1(t)}>
        <MathLabel tex="20 \tan 30^\circ \approx 20 \times 0.5774 = 11.548" x={16} y={26} size={22} anchor="start" valign="middle" />
        <line x1={MX} y1={EY} x2={MX} y2={r2(TOP)} strokeLinecap="round" style={{ stroke: HIGH, strokeWidth: 3 }} />
        <MathLabel tex="11.548" x={MX + 8} y={(EY + TOP) / 2} size={20} anchor="start" valign="middle" color={C.ink} />
      </Fade>

      {/* 눈높이를 더해 건물의 높이 */}
      {low > 0 && <line x1={MX} y1={EY} x2={MX} y2={r2(lerp(EY, GY, low))} strokeLinecap="round" style={{ stroke: C.inkSoft, strokeWidth: 3 }} />}
      <Fade show={low}>
        <MathLabel tex="1.5" x={MX + 8} y={GY - EYE / 2} size={20} anchor="start" valign="middle" color={C.ink} />
      </Fade>
      <Fade show={line2(t)}>
        <MathLabel tex="\text{높이} \approx 11.548 + 1.5 \approx 13.05\text{ m}" x={16} y={62} size={22} anchor="start" valign="middle" color={C.ink} />
      </Fade>
    </g>
  );
}
