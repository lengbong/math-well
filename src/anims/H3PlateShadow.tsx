/**
 * 고3 정사영 — 판의 그림자 넓이는 판의 cos θ배(area, 넓이 규칙을 말로 쓰기 바로 앞).
 * 위젯 H3SpaceShadow(plate)와 같은 판: 경첩 방향 4, 경첩에 수직인 방향 3. 판 파랑, 그림자 회색, 빛 금색 점선.
 * 1) 판을 경첩에서 θ만큼 들고 위에서 수직으로 비춘다 → 바닥의 회색이 정사영.
 * 2) 경첩 방향의 변 4는 바닥과 평행 → 그림자도 4.
 * 3) 경첩에 수직인 변 3은 막대처럼 θ만큼 기운다 → 그림자 3cos θ. 오른쪽에 경첩 방향으로 본 직각삼각형.
 * 4) 넓이: 판 4 × 3, 그림자 4 × 3cos θ → cos θ배.
 * 5) 원 판도 경첩과 평행한 띠로 자르면 띠마다 폭만 cos θ배 → S′ = S cos θ.
 * 투영: 수학 좌표(x, y, z — z가 위)를 수평으로 돌리고 위에서 내려다본 평행 투영.
 * x는 보는 사람 쪽(판이 들리는 쪽), y는 경첩 방향.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import {
  Arrow,
  C,
  Fade,
  Label,
  MathLabel,
  alpha,
  lerp,
  mix,
  pts,
  r2,
  seg,
  stagger,
  type Pt,
} from "@/anims/kit";

/** 장면 시각(초) */
const T = { lift: 0, hinge: 3.5, side: 7, area: 11, strips: 14.5, end: 20 };

export const meta: AnimMeta = {
  title:
    "경첩에서 θ만큼 들린 판의 그림자는 경첩 방향으로는 그대로이고 경첩에 수직인 방향으로만 cos θ배라서 넓이가 판의 cos θ배예요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    {
      at: T.lift,
      caption:
        "판을 경첩에서 $\\theta$만큼 들고 위에서 수직으로 빛을 비춰요. 바닥의 회색이 판의 정사영이에요.",
    },
    {
      at: T.hinge,
      caption: "경첩 방향의 변 4는 바닥과 평행해서 그림자도 4 그대로예요.",
    },
    {
      at: T.side,
      caption:
        "경첩에 수직인 변 3은 막대처럼 바닥과 $\\theta$를 이뤄요. 옆에서 보면 그림자는 $3\\cos\\theta$예요.",
    },
    {
      at: T.area,
      caption:
        "판의 넓이는 $4 \\times 3$, 그림자 넓이는 $4 \\times 3\\cos\\theta$예요. 넓이도 $\\cos\\theta$배예요.",
    },
    {
      at: T.strips,
      caption:
        "원 판도 경첩과 평행한 띠로 자르면 띠마다 폭만 $\\cos\\theta$배예요. 어떤 모양이든 $S' = S\\cos\\theta$예요.",
    },
  ],
  still: T.end,
};

/* ───── 투영 ───── */

type V3 = readonly [number, number, number];
const DEG = Math.PI / 180;
const YAW = -32 * DEG;
const PITCH = 26 * DEG;
const S = 48; // 수학 1 = 48
const CX = 208;
const CY = 172;
const cy = Math.cos(YAW),
  sy = Math.sin(YAW),
  cp = Math.cos(PITCH),
  sp = Math.sin(PITCH);
const P = (v: V3): Pt => {
  const x1 = v[1] * cy + v[0] * sy;
  const z1 = -v[1] * sy + v[0] * cy;
  const up = v[2] * cp - z1 * sp;
  return [r2(CX + S * x1), r2(CY - S * up)];
};

/* ───── 판(수학 좌표) ───── */

const W = 3; // 경첩에 수직인 변
const HALF = 2; // 경첩 방향 변의 절반(변 4)
const TH0 = 30 * DEG;
const TH1 = 56 * DEG;

/** 판 위의 점(u: 경첩에서 떨어진 거리, v: 경첩 방향) → 들린 판 / 그림자 */
const onPlate = (u: number, v: number, th: number): V3 => [
  u * Math.cos(th),
  v,
  u * Math.sin(th),
];
const onShadow = (u: number, v: number, th: number): V3 => [
  u * Math.cos(th),
  v,
  0,
];

const FLOOR: Pt[] = [
  P([-0.7, -2.9, 0]),
  P([-0.7, 2.9, 0]),
  P([2.95, 2.9, 0]),
  P([2.95, -2.9, 0]),
];
const HINGE_A = P([0, -2.7, 0]);
const HINGE_B = P([0, 2.7, 0]);

/* ───── 옆에서 본 모습(경첩 방향으로 본 직각삼각형) ───── */

const SIDE_K = 38; // 수학 1 = 38
const SIDE_A: Pt = [386, 206]; // 경첩
const sideFoot = (th: number): Pt => [
  r2(SIDE_A[0] + SIDE_K * W * Math.cos(th)),
  SIDE_A[1],
];
const sideTop = (th: number): Pt => [
  r2(SIDE_A[0] + SIDE_K * W * Math.cos(th)),
  r2(SIDE_A[1] - SIDE_K * W * Math.sin(th)),
];

/* ───── 원 판(5장) ───── */

const RC = 1.4;
const UC = 1.5;
const CIRCLE = Array.from({ length: 64 }, (_, i) => {
  const a = (2 * Math.PI * i) / 64;
  return [UC + RC * Math.cos(a), RC * Math.sin(a)] as const;
});
const halfChord = (u: number) =>
  Math.sqrt(Math.max(0, RC * RC - (u - UC) * (u - UC)));
const STRIP: [number, number] = [1.3, 1.7];
const CHORDS = [0.3, 0.7, 1.1, STRIP[0], STRIP[1], 1.9, 2.3, 2.7];
/** 띠(경첩과 평행) 한 칸의 테두리 */
const STRIP_PTS = (() => {
  const n = 6;
  const right = Array.from({ length: n + 1 }, (_, i) => {
    const u = lerp(STRIP[0], STRIP[1], i / n);
    return [u, halfChord(u)] as const;
  });
  const left = right.map(([u, v]) => [u, -v] as const).reverse();
  return [...right, ...left];
})();

const thetaAt = (t: number) => lerp(TH0, TH1, seg(t, 0.3, 2.9));

export default function H3PlateShadow({ t }: AnimProps) {
  const th = thetaAt(t);

  const rectPlate = [
    onPlate(0, -HALF, th),
    onPlate(W, -HALF, th),
    onPlate(W, HALF, th),
    onPlate(0, HALF, th),
  ].map(P);
  const rectShadow = [
    onShadow(0, -HALF, th),
    onShadow(W, -HALF, th),
    onShadow(W, HALF, th),
    onShadow(0, HALF, th),
  ].map(P);

  // 2장: 경첩 방향의 변
  const hingeEdge = seg(t, 3.7, 4.2);
  const hingeLabel = seg(t, 4.3, 4.8);
  // 3장: 경첩에 수직인 변 + 옆에서 본 모습
  const sideEdge = seg(t, 7.2, 7.7);
  const inset = seg(t, 7.9, 8.4);
  const insetDrop = seg(t, 8.5, 8.9);
  const insetLabel = seg(t, 9.1, 9.6);
  // 4장: 넓이
  const areaOn = seg(t, 11.2, 11.7);
  const areaLabel = seg(t, 11.9, 12.4);
  // 5장: 원 판과 띠
  const rectOut = seg(t, 14.7, 15.2);
  const circleOn = seg(t, 15.3, 15.8);
  const stripOn = seg(t, 17.2, 17.6);
  const stripDrop = seg(t, 17.7, 18.1);
  const formula = seg(t, 18.4, 18.9);

  const rectFill = 1 - 0.75 * rectOut;
  const keep = 1 - rectOut;
  const edgeLabel = hingeLabel * (1 - seg(t, 11.2, 11.6)) * keep;

  const pFarL = P(onPlate(W, -HALF, th));
  const sFarL = P(onShadow(W, -HALF, th));
  const pFarR = P(onPlate(W, HALF, th));
  const sFarR = P(onShadow(W, HALF, th));
  const hingeL = P([0, -HALF, 0]);

  // 판 위의 가운데
  const plateMid = P(onPlate(W / 2, 0, th));

  const circlePlate = CIRCLE.map(([u, v]) => P(onPlate(u, v, th)));
  const circleShadow = CIRCLE.map(([u, v]) => P(onShadow(u, v, th)));
  const stripPlate = STRIP_PTS.map(([u, v]) => P(onPlate(u, v, th)));
  const stripShadow = STRIP_PTS.map(([u, v]) => P(onShadow(u, v, th)));

  // 옆에서 본 직각삼각형
  const sF = sideFoot(th),
    sT = sideTop(th);
  const ARC_R = 30;
  const arc = Array.from({ length: 13 }, (_, i) => {
    const a = (th * i) / 12;
    return [
      r2(SIDE_A[0] + ARC_R * Math.cos(a)),
      r2(SIDE_A[1] - ARC_R * Math.sin(a)),
    ] as Pt;
  });

  // 빛(위에서 수직으로)
  const RAY_X = [CX - 110, CX - 20, CX + 70];

  return (
    <g>
      {/* 바닥 */}
      <polygon
        points={pts(FLOOR)}
        strokeLinejoin="round"
        style={{
          fill: mix(C.paper, C.geometrySoft, 0.6),
          stroke: C.geometry,
          strokeWidth: 1.5,
        }}
      />

      {/* 빛 */}
      {RAY_X.map((x) => (
        <Arrow
          key={x}
          from={[x, 6]}
          to={[x, 36]}
          color={C.gold}
          width={2}
          dashed
        />
      ))}
      <Label x={CX + 84} y={20} size={18} anchor="start" color={C.gold}>
        빛(수직)
      </Label>

      {/* 그림자(직사각형) */}
      <polygon
        points={pts(rectShadow)}
        strokeLinejoin="round"
        opacity={rectFill}
        style={{
          fill: alpha(C.ink, 0.22 + 0.13 * areaOn),
          stroke: alpha(C.ink, 0.5),
          strokeWidth: 1.5,
        }}
      />

      {/* 그림자(원 → 타원) */}
      <Fade show={circleOn}>
        <polygon
          points={pts(circleShadow)}
          strokeLinejoin="round"
          style={{
            fill: alpha(C.ink, 0.28),
            stroke: C.inkSoft,
            strokeWidth: 1.5,
          }}
        />
      </Fade>

      {/* 경첩 */}
      <line
        x1={HINGE_A[0]}
        y1={HINGE_A[1]}
        x2={HINGE_B[0]}
        y2={HINGE_B[1]}
        strokeLinecap="round"
        style={{ stroke: C.ink, strokeWidth: 3 }}
      />
      <Label
        x={HINGE_B[0] + 6}
        y={HINGE_B[1] - 12}
        size={18}
        anchor="start"
        color={C.ink}
      >
        경첩
      </Label>

      {/* 빛이 판의 모서리에서 바닥으로 */}
      <g opacity={keep}>
        {[
          [pFarL, sFarL],
          [pFarR, sFarR],
        ].map(([a, b], i) => (
          <line
            key={i}
            x1={a[0]}
            y1={a[1]}
            x2={b[0]}
            y2={b[1]}
            strokeDasharray="6 5"
            opacity={i === 0 ? 0.55 + 0.45 * sideEdge : 0.55}
            style={{ stroke: C.gold, strokeWidth: 2 }}
          />
        ))}
      </g>

      {/* 그림자의 두 변: 경첩 방향(2장) · 경첩에 수직(3장) */}
      <Fade show={hingeEdge * keep}>
        <line
          x1={sFarL[0]}
          y1={sFarL[1]}
          x2={sFarR[0]}
          y2={sFarR[1]}
          strokeLinecap="round"
          style={{ stroke: C.ink, strokeWidth: 4 }}
        />
      </Fade>
      <Fade show={sideEdge * keep}>
        <line
          x1={hingeL[0]}
          y1={hingeL[1]}
          x2={sFarL[0]}
          y2={sFarL[1]}
          strokeLinecap="round"
          style={{ stroke: C.ink, strokeWidth: 4 }}
        />
      </Fade>

      {/* 판(직사각형) */}
      <polygon
        points={pts(rectPlate)}
        strokeLinejoin="round"
        style={{
          fill: alpha(C.functionSoft, (0.75 + 0.2 * areaOn) * rectFill),
          stroke: C.function,
          strokeWidth: 2,
          strokeOpacity: 1 - 0.6 * rectOut,
        }}
      />
      <Fade show={hingeEdge * keep}>
        <line
          x1={pFarL[0]}
          y1={pFarL[1]}
          x2={pFarR[0]}
          y2={pFarR[1]}
          strokeLinecap="round"
          style={{ stroke: C.function, strokeWidth: 4.5 }}
        />
      </Fade>
      <Fade show={sideEdge * keep}>
        <line
          x1={hingeL[0]}
          y1={hingeL[1]}
          x2={pFarL[0]}
          y2={pFarL[1]}
          strokeLinecap="round"
          style={{ stroke: C.data, strokeWidth: 4.5 }}
        />
      </Fade>

      {/* 원 판 */}
      <Fade show={circleOn}>
        <polygon
          points={pts(circlePlate)}
          strokeLinejoin="round"
          style={{
            fill: alpha(C.functionSoft, 0.85),
            stroke: C.function,
            strokeWidth: 2,
          }}
        />
      </Fade>
      {CHORDS.map((u, i) => {
        const show = stagger(t, 15.9, 0.12, 0.35, i);
        if (show <= 0) return null;
        const w = halfChord(u);
        const a = P(onPlate(u, -w, th)),
          b = P(onPlate(u, w, th));
        const c = P(onShadow(u, -w, th)),
          d = P(onShadow(u, w, th));
        return (
          <g key={u} opacity={r2(show)}>
            <line
              x1={a[0]}
              y1={a[1]}
              x2={b[0]}
              y2={b[1]}
              style={{ stroke: C.function, strokeWidth: 1.5 }}
            />
            <line
              x1={c[0]}
              y1={c[1]}
              x2={d[0]}
              y2={d[1]}
              style={{ stroke: C.inkSoft, strokeWidth: 1.5 }}
            />
          </g>
        );
      })}
      <Fade show={stripOn}>
        <polygon
          points={pts(stripPlate)}
          strokeLinejoin="round"
          style={{ fill: alpha(C.data, 0.55), stroke: C.data, strokeWidth: 2 }}
        />
        <polygon
          points={pts(stripShadow)}
          strokeLinejoin="round"
          style={{ fill: alpha(C.data, 0.55), stroke: C.data, strokeWidth: 2 }}
        />
      </Fade>
      <Fade show={stripDrop}>
        {STRIP.map((u) => {
          const w = halfChord(u);
          const a = P(onPlate(u, w, th)),
            b = P(onShadow(u, w, th));
          return (
            <line
              key={u}
              x1={a[0]}
              y1={a[1]}
              x2={b[0]}
              y2={b[1]}
              strokeDasharray="5 4"
              style={{ stroke: C.gold, strokeWidth: 2 }}
            />
          );
        })}
      </Fade>

      {/* 길이 글자 */}
      <Fade show={edgeLabel}>
        <Label
          x={(pFarL[0] + pFarR[0]) / 2 + 10}
          y={(pFarL[1] + pFarR[1]) / 2 - 16}
          size={20}
          color={C.function}
          weight="bold"
        >
          4
        </Label>
        <Label
          x={(sFarL[0] + sFarR[0]) / 2 + 8}
          y={(sFarL[1] + sFarR[1]) / 2 + 18}
          size={20}
          color={C.ink}
          weight="bold"
        >
          4
        </Label>
      </Fade>
      <Fade show={areaLabel * keep}>
        <MathLabel
          tex="4 \times 3"
          x={plateMid[0]}
          y={plateMid[1]}
          size={22}
          color={C.function}
        />
        <MathLabel
          tex="4 \times 3\cos\theta"
          x={(sFarL[0] + sFarR[0]) / 2 + 10}
          y={(sFarL[1] + sFarR[1]) / 2 + 36}
          size={22}
          color={C.ink}
        />
      </Fade>

      {/* 옆에서 본 모습 */}
      <Fade show={inset * keep}>
        <Label x={420} y={66} size={18} color={C.inkSoft}>
          옆에서 보면
        </Label>
        <line
          x1={SIDE_A[0] - 8}
          y1={SIDE_A[1]}
          x2={SIDE_A[0] + 84}
          y2={SIDE_A[1]}
          style={{ stroke: C.geometry, strokeWidth: 2 }}
        />
        <polygon
          points={pts([SIDE_A, sF, sT])}
          style={{ fill: alpha(C.functionSoft, 0.6), stroke: "none" }}
        />
        <line
          x1={SIDE_A[0]}
          y1={SIDE_A[1]}
          x2={sF[0]}
          y2={sF[1]}
          strokeLinecap="round"
          style={{ stroke: C.ink, strokeWidth: 4 }}
        />
        <line
          x1={SIDE_A[0]}
          y1={SIDE_A[1]}
          x2={sT[0]}
          y2={sT[1]}
          strokeLinecap="round"
          style={{ stroke: C.data, strokeWidth: 4.5 }}
        />
        <polyline
          points={pts(arc)}
          fill="none"
          style={{ stroke: C.gold, strokeWidth: 2.5 }}
        />
        <MathLabel
          tex="\theta"
          x={SIDE_A[0] + 42}
          y={SIDE_A[1] - 12}
          size={22}
          color={C.gold}
        />
      </Fade>
      <Fade show={insetDrop * keep}>
        <line
          x1={sT[0]}
          y1={sT[1]}
          x2={sF[0]}
          y2={sF[1]}
          strokeDasharray="6 5"
          style={{ stroke: C.gold, strokeWidth: 2.5 }}
        />
        <polyline
          points={pts([
            [sF[0] - 12, sF[1]],
            [sF[0] - 12, sF[1] - 12],
            [sF[0], sF[1] - 12],
          ])}
          fill="none"
          style={{ stroke: C.gold, strokeWidth: 2 }}
        />
      </Fade>
      <Fade show={insetLabel * keep}>
        <Label
          x={(SIDE_A[0] + sT[0]) / 2 - 10}
          y={(SIDE_A[1] + sT[1]) / 2 - 6}
          size={20}
          anchor="end"
          color={C.data}
          weight="bold"
        >
          3
        </Label>
        <MathLabel
          tex="3\cos\theta"
          x={(SIDE_A[0] + sF[0]) / 2 + 4}
          y={SIDE_A[1] + 22}
          size={22}
          color={C.ink}
        />
      </Fade>

      {/* 5장: 넓이 이름과 식 */}
      <Fade show={formula}>
        <MathLabel
          tex="S"
          x={P(onPlate(UC + 0.3, -RC - 0.3, th))[0] - 2}
          y={P(onPlate(UC + 0.3, -RC - 0.3, th))[1]}
          size={24}
          anchor="end"
          color={C.function}
        />
        <MathLabel
          tex="S'"
          x={P(onShadow(UC + RC + 0.45, -1.1, th))[0]}
          y={P(onShadow(UC + RC + 0.45, -1.1, th))[1] + 4}
          size={24}
          anchor="end"
          color={C.ink}
        />
        <MathLabel
          tex="S' = S\cos\theta"
          x={468}
          y={150}
          size={24}
          anchor="end"
          color={C.ink}
        />
      </Fade>
    </g>
  );
}
