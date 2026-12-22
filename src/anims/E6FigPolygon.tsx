/**
 * 초6 평면도형의 넓이 — 확인 문제·도전 과제의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 평행사변형·삼각형·사다리꼴·마름모 하나를 문제의 수(cm)로 그린다. 길이의 비율은 실제 그대로다.
 * - 넓이를 묻는 문제(area 없음): 도형을 옅게 칠하고 왼쪽 위에 "넓이 ?"를 적는다.
 * - 넓이를 알려 주고 마름모의 세로 대각선을 묻는 문제(area 있음): 왼쪽 위에 넓이를 적고 세로 대각선에 물음표를 둔다.
 * "넓이 …"는 도형 밖에 적는다 — 안에 적으면 높이나 대각선이 나눈 한 조각의 넓이로 읽힌다.
 * 높이(점선)는 직각 표시와 함께 도형의 안쪽에 긋는다 — 평행사변형·사다리꼴은 자르는 선으로 보이지 않게 꼭짓점이 아닌 곳에.
 * 풀이에서 쓰는 것(잘라 옮긴 조각, 하나 더 붙인 도형, 마름모를 감싼 직사각형)은 그리지 않는다(학생이 떠올리는 것).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dim, Label, Line, RightAngle, alpha, pts, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "넓이 문제의 도형. 밑변과 높이(또는 두 대각선)의 길이가 표시된 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 214],
};

type Shape = "parallelogram" | "triangle" | "trapezoid" | "rhombus";
interface Params {
  shape?: Shape;
  /** 밑변(사다리꼴은 아랫변, 마름모는 가로 대각선) */
  base?: number;
  /** 높이(마름모는 세로 대각선) */
  height?: number;
  /** 사다리꼴의 윗변 */
  top?: number;
  /** 위쪽 (왼쪽) 꼭짓점이 밑변의 왼쪽 끝에서 오른쪽으로 옮겨진 거리 */
  offset?: number;
  /** 마름모: 알려 준 넓이. 있으면 세로 대각선을 묻는다 */
  area?: number;
}

const GIVEN = C.geometry; // 주어진 것
const ASK = C.brand; // 묻는 것
const SIZE = 20;
/** 도형이 들어가는 자리 */
const BOX = { cx: 180, top: 32, bottom: 176, w: 268 };

const pos = (v: unknown, fallback: number, max = 30) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.min(v, max) : fallback);
const cm = (v: number) => `${v} cm`;

/** 왼쪽 위 빈자리의 "넓이 …" — 도형 전체의 넓이 */
function AreaNote({ area }: { area?: number }) {
  return (
    <Label x={14} y={26} size={SIZE} anchor="start" weight="bold" color={area == null ? ASK : GIVEN}>
      {area == null ? "넓이 ?" : `넓이 ${area} cm²`}
    </Label>
  );
}

/** 마름모: 두 대각선은 도형 밖 화살표로 잰다 */
function Rhombus({ d1, d2, area }: { d1: number; d2: number; area?: number }) {
  const S = Math.min(230 / d1, 156 / d2);
  const c: Pt = [176, 94];
  const hw = (d1 * S) / 2;
  const hh = (d2 * S) / 2;
  const L: Pt = [c[0] - hw, c[1]];
  const R: Pt = [c[0] + hw, c[1]];
  const T: Pt = [c[0], c[1] - hh];
  const B: Pt = [c[0], c[1] + hh];
  const dimY = B[1] + 22;
  const dimX = R[0] + 38;
  const askArea = area == null;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <polygon points={pts([L, B, R, T])} style={{ fill: askArea ? alpha(ASK, 0.14) : C.geometrySoft, stroke: C.ink, strokeWidth: 2.5 }} />
      <Line from={L} to={R} color={GIVEN} width={2.4} />
      <Line from={T} to={B} color={askArea ? GIVEN : ASK} width={2.4} />
      <RightAngle at={c} u={R} v={B} size={11} />
      <Dim from={[L[0], dimY]} to={[R[0], dimY]} label={cm(d1)} size={SIZE} color={GIVEN} />
      <Dim from={[dimX, T[1]]} to={[dimX, B[1]]} label={askArea ? cm(d2) : "?"} size={askArea ? SIZE : 26} color={askArea ? GIVEN : ASK} />
      <AreaNote area={area} />
    </g>
  );
}

export default function E6FigPolygon({ params }: AnimProps<Params>) {
  const shape: Shape = params?.shape ?? "parallelogram";
  const b = pos(params?.base, 6);
  const h = pos(params?.height, 4);
  if (shape === "rhombus") return <Rhombus d1={b} d2={h} area={params?.area} />;

  const o = typeof params?.offset === "number" && Number.isFinite(params.offset) ? Math.min(Math.max(params.offset, 0), 20) : 1.5;
  const top = shape === "triangle" ? 0 : shape === "trapezoid" ? pos(params?.top, 3) : b;
  const wide = Math.max(b, o + top);
  const S = Math.min(BOX.w / wide, (BOX.bottom - BOX.top) / h);
  const x0 = BOX.cx - (wide * S) / 2;
  // 납작한 도형은 자리의 세로 가운데로
  const y0 = BOX.bottom - (BOX.bottom - BOX.top - h * S) / 2;
  const P = (x: number, y: number): Pt => [x0 + x * S, y0 - y * S];

  const shapePts = shape === "triangle" ? [P(0, 0), P(b, 0), P(o, h)] : [P(0, 0), P(b, 0), P(o + top, h), P(o, h)];
  // 높이를 긋는 곳: 삼각형은 꼭짓점에서, 나머지는 평행한 두 변이 마주 보는 구간의 안쪽에서
  const lo = Math.max(0, o);
  const hi = Math.min(b, o + top);
  const hx = shape === "triangle" ? o : lo + (hi - lo) * 0.3;
  const foot = P(hx, 0);
  const head = P(hx, h);
  // 높이 글자는 도형 안의 더 넓은 쪽에, 직각 표시도 같은 쪽 발치에
  const right = b - hx >= hx;
  const side = right ? 1 : -1;
  const labelY = foot[1] + (head[1] - foot[1]) * (shape === "triangle" ? 0.38 : 0.5);

  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <polygon points={pts(shapePts)} style={{ fill: alpha(ASK, 0.14), stroke: C.ink, strokeWidth: 2.5 }} />
      <Line from={P(0, 0)} to={P(b, 0)} color={GIVEN} width={4} />
      {shape === "trapezoid" && <Line from={P(o, h)} to={P(o + top, h)} color={GIVEN} width={4} />}
      <Line from={head} to={foot} color={GIVEN} width={2.6} dashed />
      <RightAngle at={foot} u={P(right ? b : 0, 0)} v={head} size={11} color={GIVEN} />
      <Label x={foot[0] + 9 * side} y={labelY} size={SIZE} anchor={right ? "start" : "end"} color={GIVEN} halo={false}>
        {cm(h)}
      </Label>
      <Label x={(P(0, 0)[0] + P(b, 0)[0]) / 2} y={y0 + 19} size={SIZE} color={GIVEN}>
        {cm(b)}
      </Label>
      {shape === "trapezoid" && (
        <Label x={P(o + top / 2, h)[0]} y={P(0, h)[1] - 17} size={SIZE} color={GIVEN}>
          {cm(top)}
        </Label>
      )}
      <AreaNote />
    </g>
  );
}
