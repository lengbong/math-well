/**
 * 고3 좌표공간 — 두 점 사이의 거리 = 상자의 대각선(distance, 거리 공식을 말로 쓰기 바로 앞).
 * 위젯 H3SpaceCoordBox와 같은 색: x축 주황(number), y축 파랑(function), z축 초록(geometry),
 * 바닥 대각선 보라(algebra), 두 점 사이 분홍(data). 상자는 위젯의 distance 예와 같은 2 × 2 × 1.
 * 1) O에서 x → y → z 순서로 걸어 드론 D(2, 2, 1)에 간다.
 * 2) O와 D를 맞은편 꼭짓점으로 하는 상자. 분홍 OD가 구할 거리.
 * 3) 바닥에서 피타고라스: 보라 대각선² = 2² + 2² = 8.
 * 4) 보라 대각선 ⊥ 높이 → OD² = 8 + 1² = 9.
 * 5) OD = 3, (거리)² = 가로² + 세로² + 높이².
 * 투영: 수학 좌표(x, y, z — z가 위)를 수평으로 돌리고 위에서 내려다본 평행 투영.
 * OD가 앞뒤로 눕지 않게, OD에 거의 수직인 쪽에서 본다(x축이 오른쪽 아래, y축이 오른쪽 위).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import {
  C,
  Dot,
  Fade,
  Label,
  MathLabel,
  alpha,
  lerpPoint,
  mix,
  pts,
  r2,
  seg,
  type Pt,
} from "@/anims/kit";

/** 장면 시각(초) */
const T = { walk: 0, box: 4, floor: 7.5, up: 11.5, sum: 15, end: 19 };

export const meta: AnimMeta = {
  title:
    "원점 O와 점 D(2, 2, 1)을 맞은편 꼭짓점으로 하는 상자에서 피타고라스 정리를 두 번 쓰면 OD의 제곱은 2² + 2² + 1² = 9, OD = 3이에요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    {
      at: T.walk,
      caption:
        "원점 O에서 x축으로 2, y축으로 2, z축으로 1만큼 가면 드론 D$(2, 2, 1)$에 닿아요.",
    },
    {
      at: T.box,
      caption:
        "O와 D를 맞은편 꼭짓점으로 하는 상자를 그려요. 분홍 OD가 구할 거리예요.",
    },
    {
      at: T.floor,
      caption:
        "먼저 바닥에서: 가로 2, 세로 2라 보라 대각선의 제곱은 $2^2 + 2^2 = 8$이에요.",
    },
    {
      at: T.up,
      caption:
        "보라 대각선과 높이 1은 수직이에요. 그래서 $OD^2 = 8 + 1^2 = 9$예요.",
    },
    {
      at: T.sum,
      caption:
        "$OD = 3$이에요. 피타고라스를 두 번 쓰면 (거리)$^2$ = 가로$^2$ + 세로$^2$ + 높이$^2$예요.",
    },
  ],
  still: T.end,
};

/* ───── 투영 ───── */

type V3 = readonly [number, number, number];
const DEG = Math.PI / 180;
const YAW = 50 * DEG;
const PITCH = 28 * DEG;
const S = 70; // 수학 1 = 70
const CX = 64;
const CY = 206;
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

/* ───── 도형(수학 좌표) ───── */

const O3: V3 = [0, 0, 0];
const X2: V3 = [2, 0, 0];
const XY: V3 = [2, 2, 0];
const D3: V3 = [2, 2, 1];
const pO = P(O3),
  pX = P(X2),
  pXY = P(XY),
  pD = P(D3);

const AXIS_END: V3[] = [
  [3, 0, 0],
  [0, 3.8, 0],
  [0, 0, 2.2],
];
const AXIS_COLOR = [C.number, C.function, C.geometry];
const AXIS_NAME = ["x", "y", "z"];

/** 바닥(xy평면)의 한 조각 */
const FLOOR: Pt[] = [P([0, 0, 0]), P([3, 0, 0]), P([3, 3, 0]), P([0, 3, 0])];

/** 상자 모서리: 보이는 것 / 가려진 것(꼭짓점 (0, 2, 0)에 붙은 두 모서리) — 좌표축 위의 모서리는 축이 그린다 */
const BOX_SOLID: [V3, V3][] = [
  [
    [2, 0, 0],
    [2, 0, 1],
  ],
  [
    [2, 2, 0],
    [2, 2, 1],
  ],
  [
    [0, 0, 1],
    [2, 0, 1],
  ],
  [
    [2, 0, 1],
    [2, 2, 1],
  ],
  [
    [2, 2, 1],
    [0, 2, 1],
  ],
  [
    [0, 2, 1],
    [0, 0, 1],
  ],
];
const BOX_HIDDEN: [V3, V3][] = [
  [
    [0, 2, 0],
    [2, 2, 0],
  ],
  [
    [0, 2, 0],
    [0, 2, 1],
  ],
];

/** 3D 직각 표시 */
function Mark3({
  at,
  u,
  v,
  k = 0.28,
  color,
}: {
  at: V3;
  u: V3;
  v: V3;
  k?: number;
  color: string;
}) {
  const a: V3 = [at[0] + u[0] * k, at[1] + u[1] * k, at[2] + u[2] * k];
  const b: V3 = [a[0] + v[0] * k, a[1] + v[1] * k, a[2] + v[2] * k];
  const c: V3 = [at[0] + v[0] * k, at[1] + v[1] * k, at[2] + v[2] * k];
  return (
    <g>
      <polygon
        points={pts([P(at), P(a), P(b), P(c)])}
        style={{ fill: alpha(color, 0.18), stroke: "none" }}
      />
      <polyline
        points={pts([P(a), P(b), P(c)])}
        fill="none"
        strokeLinejoin="round"
        style={{ stroke: color, strokeWidth: 2.2 }}
      />
    </g>
  );
}

const R2 = Math.SQRT1_2;

/** 선분을 그리는 중(p: 0 → 1) */
function Grow({
  a,
  b,
  p,
  color,
  width = 4.5,
  dashed,
}: {
  a: Pt;
  b: Pt;
  p: number;
  color: string;
  width?: number;
  dashed?: boolean;
}) {
  if (p <= 0) return null;
  const e = lerpPoint(a, b, p);
  return (
    <line
      x1={a[0]}
      y1={a[1]}
      x2={r2(e[0])}
      y2={r2(e[1])}
      strokeLinecap="round"
      strokeDasharray={dashed ? "8 6" : undefined}
      style={{ stroke: color, strokeWidth: width }}
    />
  );
}

export default function H3DroneBoxDiagonal({ t }: AnimProps) {
  // 1장: 걷기
  const wx = seg(t, 0.3, 1.2);
  const wy = seg(t, 1.3, 2.2);
  const wz = seg(t, 2.3, 3.0);
  const dLabel = seg(t, 3.0, 3.4);
  const walker: Pt =
    wz > 0
      ? lerpPoint(pXY, pD, wz)
      : wy > 0
        ? lerpPoint(pX, pXY, wy)
        : lerpPoint(pO, pX, wx);
  const walking = t > 0.2 && t < 3.1;
  // 2장: 상자와 분홍 OD
  const box = seg(t, 4.2, 4.8);
  const odDash = seg(t, 5.0, 5.8);
  const odAsk = seg(t, 5.9, 6.3);
  // 3장: 바닥 대각선
  const purple = seg(t, 7.7, 8.5);
  const floorMark = seg(t, 8.6, 9.0);
  const purpleLabel = seg(t, 9.1, 9.5);
  // 4장: 세운 직각삼각형
  const wall = seg(t, 11.7, 12.2);
  const upMark = seg(t, 12.3, 12.7);
  const odSolid = seg(t, 12.8, 13.3);
  const eq1 = seg(t, 13.4, 13.9) * (1 - seg(t, 15.2, 15.5));
  // 5장
  const three = seg(t, 15.3, 15.7);
  const eq2 = seg(t, 15.8, 16.3);
  const eq3 = seg(t, 16.5, 17.0);

  const midOD: Pt = lerpPoint(pO, pD, 0.55);

  return (
    <g>
      {/* 바닥 */}
      <polygon
        points={pts(FLOOR)}
        strokeLinejoin="round"
        style={{
          fill: mix(C.paper, C.geometrySoft, 0.45),
          stroke: alpha(C.geometry, 0.5),
          strokeWidth: 1,
        }}
      />

      {/* 좌표축 */}
      {AXIS_END.map((e, i) => {
        const q = P(e);
        const dir: Pt = [q[0] - pO[0], q[1] - pO[1]];
        const L = Math.hypot(dir[0], dir[1]);
        const lab: Pt = [q[0] + (dir[0] / L) * 16, q[1] + (dir[1] / L) * 16];
        return (
          <g key={i}>
            <line
              x1={pO[0]}
              y1={pO[1]}
              x2={q[0]}
              y2={q[1]}
              strokeLinecap="round"
              style={{
                stroke: mix(AXIS_COLOR[i], C.paper, 0.35),
                strokeWidth: 2,
              }}
            />
            <MathLabel
              tex={AXIS_NAME[i]}
              x={r2(lab[0])}
              y={r2(lab[1])}
              size={22}
              color={AXIS_COLOR[i]}
            />
          </g>
        );
      })}

      {/* 상자 */}
      <Fade show={box}>
        {BOX_SOLID.map(([a, b], i) => {
          const pa = P(a),
            pb = P(b);
          return (
            <line
              key={i}
              x1={pa[0]}
              y1={pa[1]}
              x2={pb[0]}
              y2={pb[1]}
              style={{ stroke: C.inkSoft, strokeWidth: 1.6 }}
            />
          );
        })}
        {BOX_HIDDEN.map(([a, b], i) => {
          const pa = P(a),
            pb = P(b);
          return (
            <line
              key={i}
              x1={pa[0]}
              y1={pa[1]}
              x2={pb[0]}
              y2={pb[1]}
              strokeDasharray="5 5"
              style={{ stroke: C.inkFaint, strokeWidth: 1.6 }}
            />
          );
        })}
      </Fade>

      {/* 세운 직각삼각형 O–(2, 2, 0)–D */}
      <Fade show={wall}>
        <polygon
          points={pts([pO, pXY, pD])}
          strokeLinejoin="round"
          style={{ fill: alpha(C.dataSoft, 0.75), stroke: "none" }}
        />
      </Fade>
      {/* 바닥 직각삼각형 */}
      <Fade show={purple * (1 - 0.5 * wall)}>
        <polygon
          points={pts([pO, pX, pXY])}
          strokeLinejoin="round"
          style={{ fill: alpha(C.algebraSoft, 0.7), stroke: "none" }}
        />
      </Fade>

      {/* 걸어간 길: x(주황) → y(파랑) → z(초록) */}
      <Grow a={pO} b={pX} p={wx} color={C.number} />
      <Grow a={pX} b={pXY} p={wy} color={C.function} />
      <Grow a={pXY} b={pD} p={wz} color={C.geometry} />

      {/* 보라 바닥 대각선 */}
      <Grow a={pO} b={pXY} p={purple} color={C.algebra} width={4} />
      <Fade show={floorMark}>
        <Mark3 at={X2} u={[-1, 0, 0]} v={[0, 1, 0]} color={C.algebra} />
      </Fade>
      <Fade show={upMark}>
        <Mark3 at={XY} u={[-R2, -R2, 0]} v={[0, 0, 1]} color={C.data} />
      </Fade>

      {/* 분홍 OD */}
      {odSolid < 1 && (
        <g opacity={r2(1 - odSolid)}>
          <Grow a={pO} b={pD} p={odDash} color={C.data} width={3} dashed />
        </g>
      )}
      <Grow
        a={pO}
        b={pD}
        p={odSolid > 0 ? 1 : 0}
        color={C.data}
        width={4.5 * odSolid || 0.01}
      />

      {/* 점 */}
      <Dot at={pO} r={5} color={C.ink} />
      <Label
        x={pO[0] - 6}
        y={pO[1] + 18}
        size={20}
        anchor="end"
        color={C.ink}
        weight="bold"
      >
        O
      </Label>
      <Dot at={pD} r={7} color={C.gold} />
      <Dot at={pD} r={3} color={C.paper} />
      {walking && <Dot at={walker} r={6} color={C.gold} />}

      {/* 길이 글자 */}
      <Fade show={seg(t, 1.0, 1.3)}>
        <Label
          x={(pO[0] + pX[0]) / 2 - 4}
          y={(pO[1] + pX[1]) / 2 + 18}
          size={20}
          color={C.number}
          weight="bold"
        >
          2
        </Label>
      </Fade>
      <Fade show={seg(t, 2.0, 2.3)}>
        <Label
          x={(pX[0] + pXY[0]) / 2 + 12}
          y={(pX[1] + pXY[1]) / 2 + 12}
          size={20}
          anchor="start"
          color={C.function}
          weight="bold"
        >
          2
        </Label>
      </Fade>
      <Fade show={seg(t, 2.8, 3.1)}>
        <Label
          x={pXY[0] + 12}
          y={(pXY[1] + pD[1]) / 2 + 4}
          size={20}
          anchor="start"
          color={C.geometry}
          weight="bold"
        >
          1
        </Label>
      </Fade>
      <Fade show={1 - dLabel}>
        <Label
          x={pD[0] + 14}
          y={pD[1] - 6}
          size={20}
          anchor="start"
          color={C.ink}
          weight="bold"
        >
          D
        </Label>
      </Fade>
      <Fade show={dLabel}>
        <MathLabel
          tex="D(2, 2, 1)"
          x={pD[0] + 14}
          y={pD[1] - 8}
          size={22}
          anchor="start"
          color={C.ink}
        />
      </Fade>
      <Fade show={odAsk * (1 - three)}>
        <Label
          x={midOD[0] + 4}
          y={midOD[1] + 16}
          size={22}
          anchor="middle"
          color={C.data}
          weight="bold"
        >
          ?
        </Label>
      </Fade>
      <Fade show={three}>
        <Label
          x={midOD[0] + 4}
          y={midOD[1] + 16}
          size={22}
          anchor="middle"
          color={C.data}
          weight="bold"
        >
          3
        </Label>
      </Fade>
      <Fade show={purpleLabel}>
        <MathLabel
          tex="\sqrt{8}"
          x={(pO[0] + pX[0] + pXY[0]) / 3}
          y={(pO[1] + pX[1] + pXY[1]) / 3 + 4}
          size={22}
          color={C.algebra}
        />
      </Fade>

      {/* 식 */}
      <Fade show={eq1}>
        <MathLabel
          tex="OD^2 = 8 + 1^2 = 9"
          x={470}
          y={34}
          size={24}
          anchor="end"
          color={C.ink}
        />
      </Fade>
      <Fade show={eq2}>
        <MathLabel
          tex="OD^2 = 2^2 + 2^2 + 1^2"
          x={470}
          y={30}
          size={24}
          anchor="end"
          color={C.ink}
        />
      </Fade>
      <Fade show={eq3}>
        <MathLabel
          tex="OD = 3"
          x={470}
          y={66}
          size={24}
          anchor="end"
          color={C.data}
        />
      </Fade>
    </g>
  );
}
