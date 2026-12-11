/**
 * 중3 완전제곱식 — x² + 6x에 무엇을 더하면 정사각형이 될까?
 * 막대 6개를 오른쪽에 다 붙이면 가로 x + 6, 세로 x라서 정사각형이 아니다.
 * 6 × 6 = 36칸을 채워 (x + 6)²을 만들려면 아래에도 막대 6개가 더 있어야 한다(유령 점선) — 36은 틀린 답.
 * 막대를 3개씩 나눠 오른쪽과 아래에 붙이면 모서리에 3 × 3칸이 비고, 1 타일 9개로 채우면 (x + 3)².
 * 더할 수 = (막대 수의 절반)². 색은 레슨 위젯(PerfectSquareCompleter)과 같게: x² 보라, x 막대 파랑, 1 타일 금색.
 * 수 1 = 18, x = 95(정수배가 아니게).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Fade, Label, MathLabel, alpha, ease, lerp, mix, pts, pulse, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { one: 0, ghost: 3.4, split: 7.4, fill: 11.2, read: 14.6, end: 18.4 };

export const meta: AnimMeta = {
  title: "x² + 6x의 막대 6개를 한쪽에 다 붙이면 정사각형이 아니고, 3개씩 나눠 붙인 뒤 모서리 3 × 3칸을 1 타일 9개로 채우면 (x + 3)²이 돼요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.one, caption: "$x^2$ 타일 오른쪽에 막대 6개를 다 붙이면 가로 $x + 6$, 세로 $x$예요. 정사각형이 아니에요." },
    { at: T.ghost, caption: "$6 \\times 6 = 36$칸을 채워 $(x + 6)^2$을 만들려면 아래에도 막대 6개가 더 있어야 해요." },
    { at: T.split, caption: "막대를 3개씩 나눠 오른쪽과 아래에 붙여요. 모서리에 $3 \\times 3$칸이 비어요." },
    { at: T.fill, caption: "빈칸 9개를 1 타일로 채우면 한 변이 $x + 3$인 정사각형이 돼요." },
    { at: T.read, caption: "막대 수의 절반 3이 한 변에 붙고, 그 제곱 $3^2 = 9$가 모서리 타일 수예요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const U = 18; // 수 1
const XL = 95; // x
const X0 = 132; // x² 타일 왼쪽
const Y0 = 56; // x² 타일 위
const XM = X0 + XL;
const YM = Y0 + XL;
const BARS = 6;
const HALF = BARS / 2;

const SQ = C.algebra;
const BAR = C.function;
const ONE = C.gold;

/** 식 */
const EQ_X = 305;

/** 가운데와 돌린 각도(도) */
type Pose = { x: number; y: number; r: number };

const colPose = (c: number): Pose => ({ x: XM + U / 2 + c * U, y: Y0 + XL / 2, r: 0 });
const rowPose = (r: number): Pose => ({ x: X0 + XL / 2, y: YM + U / 2 + r * U, r: 90 });

function corners(p: Pose, w: number, h: number): Pt[] {
  const a = (p.r * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [
    [-w / 2, -h / 2],
    [w / 2, -h / 2],
    [w / 2, h / 2],
    [-w / 2, h / 2],
  ].map(([x, y]): Pt => [p.x + x * c - y * s, p.y + x * s + y * c]);
}

const curvePose = (a: Pose, v: Pt, b: Pose, q: number): Pose => ({
  x: (1 - q) * (1 - q) * a.x + 2 * q * (1 - q) * v[0] + q * q * b.x,
  y: (1 - q) * (1 - q) * a.y + 2 * q * (1 - q) * v[1] + q * q * b.y,
  r: lerp(a.r, b.r, q),
});

/** 빈자리(점선) */
function Slot({ pose, w, h, color, fill }: { pose: Pose; w: number; h: number; color: string; fill: string }) {
  return (
    <polygon points={pts(corners(pose, w, h))} strokeDasharray="4 3" style={{ fill, stroke: color, strokeWidth: 1.6, strokeLinejoin: "round" }} />
  );
}

function Piece({ pose, w, h, color, lift }: { pose: Pose; w: number; h: number; color: string; lift: number }) {
  const poly = corners(pose, w, h);
  return (
    <g>
      {lift > 0.02 && <polygon points={pts(poly.map(([x, y]): Pt => [x + 3 * lift, y + 4 * lift]))} style={{ fill: alpha(C.ink, 0.14 * lift) }} />}
      <polygon points={pts(poly)} style={{ fill: mix(C.surface, color, 0.24), stroke: color, strokeWidth: 1.8, strokeLinejoin: "round" }} />
    </g>
  );
}

export default function M3SquareCornerFill({ t }: AnimProps) {
  // 1. 한쪽에 다 붙이기 — 가로 x + 6, 세로 x
  const sideTop = seg(t, T.one + 0.3, T.one + 0.7, ease.out);
  const sideLeft = seg(t, T.one + 0.9, T.one + 1.3, ease.out);
  const sidesOut = 1 - seg(t, T.split, T.split + 0.4);
  // 2. 36칸이면? — 아래 막대 6개가 더 필요(유령)
  const ghostOut = 1 - seg(t, T.split, T.split + 0.4);
  const ghostBars = Array.from({ length: BARS }, (_, r) => stagger(t, T.ghost + 0.3, 0.12, 0.4, r, ease.out) * ghostOut);
  const ghostBrace = seg(t, T.ghost + 1.3, T.ghost + 1.7, ease.out) * ghostOut;
  const ghostCorner = seg(t, T.ghost + 1.9, T.ghost + 2.4) * ghostOut;
  const ghostCount = seg(t, T.ghost + 2.4, T.ghost + 2.8, ease.out) * ghostOut;
  // 3. 3개씩 나누기
  const move = Array.from({ length: HALF }, (_, j) => stagger(t, T.split + 0.5, 0.25, 1.0, j));
  const holes = seg(t, T.split + 2.1, T.split + 2.5) * (1 - seg(t, T.fill + 1.3, T.fill + 1.6));
  const parts = seg(t, T.split + 2.2, T.split + 2.6, ease.out) * (1 - seg(t, T.fill + 1.6, T.fill + 1.9));
  // 4. 모서리 채우기
  const drops = Array.from({ length: HALF * HALF }, (_, k) => stagger(t, T.fill + 0.2, 0.1, 0.5, k, ease.out));
  const done = seg(t, T.fill + 1.6, T.fill + 2.0, ease.out);
  const braces = seg(t, T.fill + 1.9, T.fill + 2.3, ease.out);
  const eq1 = seg(t, T.fill + 2.3, T.fill + 2.6, ease.out);
  const eq2 = seg(t, T.fill + 2.6, T.fill + 2.9, ease.out);
  // 5. 절반의 제곱
  const glowBars = pulse(t, T.read + 0.3, 1.0);
  const half = seg(t, T.read + 0.5, T.read + 0.9, ease.out);
  const glowCorner = pulse(t, T.read + 1.6, 1.0);
  const square = seg(t, T.read + 1.8, T.read + 2.2, ease.out);

  // 막대: 0~2번은 오른쪽에 그대로, 3~5번은 아래 0~2번째 줄로(대각선에 비친 자리)
  const bars = Array.from({ length: BARS }, (_, c) => {
    if (c < HALF) return { pose: colPose(c), lift: 0, i: c };
    const j = c - HALF;
    const q = move[j];
    const via: Pt = [XM + 34 + j * U, YM + 30 + j * U];
    return { pose: curvePose(colPose(c), via, rowPose(j), q), lift: Math.sin(Math.PI * q), i: c };
  }).sort((a, b) => a.lift - b.lift);

  const XR = XM + HALF * U;
  const YB = YM + HALF * U;

  return (
    <g>
      {/* 2. 유령: 아래 막대 6개와 모서리 6 × 6칸 */}
      {ghostBars.map((p, r) => (
        <Fade key={`g${r}`} show={p}>
          <Slot pose={rowPose(r)} w={U} h={XL} color={C.bad} fill={alpha(C.bad, 0.07)} />
        </Fade>
      ))}
      <Fade show={ghostCorner}>
        {Array.from({ length: BARS * BARS }, (_, k) => (
          <rect
            key={`gc${k}`}
            x={XM + (k % BARS) * U}
            y={YM + Math.floor(k / BARS) * U}
            width={U}
            height={U}
            strokeDasharray="3 3"
            style={{ fill: alpha(ONE, 0.08), stroke: alpha(ONE, 0.7), strokeWidth: 1.2 }}
          />
        ))}
      </Fade>
      <Fade show={ghostCount}>
        <MathLabel tex="36" x={XM + (BARS * U) / 2} y={YM + (BARS * U) / 2} size={26} color={ONE} valign="middle" />
      </Fade>

      {/* 3. 모서리 빈칸 3 × 3 */}
      <Fade show={holes}>
        {Array.from({ length: HALF * HALF }, (_, k) => (
          <rect
            key={`h${k}`}
            x={XM + (k % HALF) * U}
            y={YM + Math.floor(k / HALF) * U}
            width={U}
            height={U}
            strokeDasharray="3 3"
            style={{ fill: alpha(C.bad, 0.07), stroke: C.bad, strokeWidth: 1.3 }}
          />
        ))}
      </Fade>

      {/* x² 타일 */}
      <Piece pose={{ x: X0 + XL / 2, y: Y0 + XL / 2, r: 0 }} w={XL} h={XL} color={SQ} lift={0} />
      <MathLabel tex="x^2" x={X0 + XL / 2} y={Y0 + XL / 2} size={24} color={SQ} />

      {/* 막대(들어 올린 것이 위에) */}
      {bars.map((b) => (
        <Piece key={`b${b.i}`} pose={b.pose} w={U} h={XL} color={BAR} lift={b.lift} />
      ))}

      {/* 4. 1 타일 9개(오른쪽에서 들어온다) */}
      {drops.map((p, k) => (
        <Fade key={`t${k}`} show={p}>
          <Piece
            pose={{ x: XM + U / 2 + (k % HALF) * U + 44 * (1 - p), y: YM + U / 2 + Math.floor(k / HALF) * U - 12 * Math.sin(Math.PI * p), r: 0 }}
            w={U}
            h={U}
            color={ONE}
            lift={Math.sin(Math.PI * p)}
          />
        </Fade>
      ))}

      {/* 5. 반짝: 나눈 막대(3 + 3)·모서리(3 × 3) */}
      {glowBars > 0 && (
        <g opacity={glowBars} style={{ fill: "none", stroke: BAR, strokeWidth: 5 }}>
          <rect x={XM} y={Y0} width={HALF * U} height={XL} />
          <rect x={X0} y={YM} width={XL} height={HALF * U} />
        </g>
      )}
      {glowCorner > 0 && <rect x={XM} y={YM} width={HALF * U} height={HALF * U} opacity={glowCorner} style={{ fill: "none", stroke: ONE, strokeWidth: 5 }} />}

      {/* 빈틈없는 정사각형 */}
      <Fade show={done}>
        <rect x={X0} y={Y0} width={XR - X0} height={YB - Y0} style={{ fill: "none", stroke: C.good, strokeWidth: 2.5, strokeLinejoin: "round" }} />
      </Fade>

      {/* 1·2. 변의 길이: 가로 x + 6, 세로 x (+ 모자란 6) */}
      <Fade show={sideTop * sidesOut}>
        <Brace from={[XM + BARS * U, Y0 - 6]} to={[X0, Y0 - 6]} depth={10} tex="x + 6" labelSize={22} labelColor={C.ink} />
      </Fade>
      <Fade show={sideLeft * sidesOut}>
        <Brace from={[X0 - 8, Y0 + 1]} to={[X0 - 8, YM - 2]} depth={10} tex="x" labelSize={22} labelColor={C.ink} />
      </Fade>
      <Fade show={ghostBrace}>
        <Brace from={[X0 - 8, YM + 2]} to={[X0 - 8, YM + BARS * U - 1]} depth={10} tex="6" labelSize={22} color={C.bad} labelColor={C.bad} />
      </Fade>

      {/* 3. 나눈 변: x와 3 */}
      <Fade show={parts}>
        <MathLabel tex="x" x={X0 + XL / 2} y={Y0 - 18} size={22} />
        <MathLabel tex="3" x={XM + (HALF * U) / 2} y={Y0 - 18} size={22} color={ONE} />
        <MathLabel tex="x" x={X0 - 18} y={Y0 + XL / 2} size={22} />
        <MathLabel tex="3" x={X0 - 18} y={YM + (HALF * U) / 2} size={22} color={ONE} />
      </Fade>

      {/* 4. 두 변이 같다 */}
      <Fade show={braces}>
        <Brace from={[XR, Y0 - 6]} to={[X0, Y0 - 6]} depth={10} tex="x + 3" labelSize={22} labelColor={C.ink} />
        <Brace from={[X0 - 8, Y0]} to={[X0 - 8, YB]} depth={10} tex="x + 3" labelSize={22} labelColor={C.ink} />
      </Fade>
      <Fade show={eq1}>
        <MathLabel tex="x^2 + \textcolor{function}{6x} + \textcolor{gold}{9}" x={EQ_X} y={Y0 + 34} size={26} anchor="start" />
      </Fade>
      <Fade show={eq2}>
        <MathLabel tex="= (x + 3)^2" x={EQ_X} y={Y0 + 80} size={26} anchor="start" />
      </Fade>

      {/* 5. 절반 → 제곱 */}
      <Fade show={half}>
        <Label x={EQ_X} y={Y0 + 134} size={18} color={C.inkSoft} anchor="start">
          절반
        </Label>
        <MathLabel tex="\textcolor{function}{6} \div 2 = 3" x={EQ_X + 46} y={Y0 + 134} size={24} anchor="start" />
      </Fade>
      <Fade show={square}>
        <Label x={EQ_X} y={Y0 + 178} size={18} color={C.inkSoft} anchor="start">
          제곱
        </Label>
        <MathLabel tex="3^2 = \textcolor{gold}{9}" x={EQ_X + 46} y={Y0 + 178} size={24} anchor="start" />
      </Fade>
    </g>
  );
}
