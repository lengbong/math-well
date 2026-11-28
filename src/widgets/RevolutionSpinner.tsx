"use client";
/**
 * 회전체 만들기(중1): 회전축 옆의 평면도형을 축 둘레로 돌려 입체를 만든다.
 * 꼭짓점을 끌어 도형을 바꾸면 회전체도 바뀌고, 단면(축에 수직 / 축을 품은)도 볼 수 있다.
 *
 * params
 * - shape: "rect" | "tri" | "trap" | "semi" | "hole" | "kite" (기본 "rect")
 * - shapes: 고를 수 있는 도형(기본 전부)
 * - points: 처음 도형의 꼭짓점 [[x, y], …] (x = 축에서 떨어진 거리, 0~4.5, y 0~5). shape보다 우선
 * - sweep: 처음 돌린 각(도, 기본 0)
 * - editable: 꼭짓점 끌기(기본 true)
 * - section: 단면 보기 허용(기본 true)
 *
 * onState: { shape, points, sweep, complete, solid, name, r, r2, h, section, cutY, cutRadii }
 *   solid: "cylinder" | "cone" | "frustum" | "sphere" | "doubleCone" | "hollow" | "other"
 *   r: 원기둥·원뿔·구의 반지름(원뿔대는 아랫면), r2: 원뿔대의 윗면 반지름, h: 높이
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  KitButton,
  Label,
  Polygon,
  Readout,
  Segment,
  Segmented,
  Slider,
  Stage,
  WidgetFrame,
  clamp,
  fmtNum,
  inBox,
  useAnimation,
  useReportState,
  useStage,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";
import { OrbitPad, PainterMesh, dot3, newell, toCam, type PFace, type V3, type View3 } from "@/widgets/PolyhedronTurntable";

export const meta: WidgetMeta = {
  title: "회전체 만들기",
  description: "평면도형을 회전축 둘레로 돌려 원기둥·원뿔·원뿔대·구를 만들고, 단면의 모양을 살펴요.",
  strand: "geometry",
  lab: true,
};

type ShapeId = "rect" | "tri" | "trap" | "semi" | "hole" | "kite";
type Section = "none" | "perp" | "axial";
const SHAPES: Record<ShapeId, { label: string; pts?: Vec2[] }> = {
  rect: { label: "직사각형", pts: [[0, 0.5], [3, 0.5], [3, 4.5], [0, 4.5]] },
  tri: { label: "직각삼각형", pts: [[0, 0.5], [3, 0.5], [0, 4.5]] },
  trap: { label: "사다리꼴", pts: [[0, 0.5], [3, 0.5], [1.5, 4.5], [0, 4.5]] },
  semi: { label: "반원" },
  hole: { label: "떨어진 직사각형", pts: [[1, 1], [3, 1], [3, 4], [1, 4]] },
  kite: { label: "삼각형", pts: [[0, 0.5], [3, 2.5], [0, 4.5]] },
};
const ALL_SHAPES = Object.keys(SHAPES) as ShapeId[];
const XMAX = 4.5, YMAX = 5, CY = 2.5;
const DEG = Math.PI / 180;

type Params = {
  shape?: ShapeId;
  shapes?: ShapeId[];
  points?: Vec2[];
  sweep?: number;
  editable?: boolean;
  section?: boolean;
};

export interface RevolutionState {
  shape: ShapeId;
  points: Vec2[];
  sweep: number;
  complete: boolean;
  solid: string;
  name: string;
  r: number | null;
  r2: number | null;
  h: number | null;
  section: Section;
  cutY: number;
  /** 축에 수직인 단면: [안쪽 반지름, 바깥 반지름] 쌍들 */
  cutRadii: [number, number][];
}

const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
const signedArea = (P: Vec2[]) => P.reduce((s, p, i) => s + p[0] * P[(i + 1) % P.length][1] - P[(i + 1) % P.length][0] * p[1], 0) / 2;

/** 반원(지름이 축 위): 아래 끝에서 바깥을 돌아 위 끝으로(시계 반대 방향) */
function semiPts(rho: number): Vec2[] {
  const m = 28;
  return Array.from({ length: m + 1 }, (_, i) => {
    const a = -Math.PI / 2 + (Math.PI * i) / m;
    return [Math.max(0, rho * Math.cos(a)), CY + rho * Math.sin(a)] as Vec2;
  });
}

function classify(shape: ShapeId, P: Vec2[], rho: number) {
  const none = { solid: "other", name: "회전체", r: null as number | null, r2: null as number | null, h: null as number | null };
  if (shape === "semi") return { solid: "sphere", name: "구", r: rho, r2: null, h: null };
  const n = P.length;
  const ax = P.map((p) => near(p[0], 0));
  const axCount = ax.filter(Boolean).length;
  if (axCount === 0) return { ...none, solid: "hollow", name: "가운데가 뚫린 회전체" };
  if (axCount !== 2) return none;
  const i = ax.indexOf(true);
  const j = ax.indexOf(true, i + 1);
  const adjacent = j - i === 1 || (i === 0 && j === n - 1);
  if (!adjacent) return none;
  const A1 = P[i], A2 = P[j];
  if (near(A1[1], A2[1])) return none;
  const h = Math.abs(A1[1] - A2[1]);
  const others = P.filter((_, k) => !ax[k]);
  if (n === 3) {
    const Q = others[0];
    if (near(Q[1], A1[1]) || near(Q[1], A2[1])) return { solid: "cone", name: "원뿔", r: Q[0], r2: null, h };
    const lo = Math.min(A1[1], A2[1]), hi = Math.max(A1[1], A2[1]);
    if (Q[1] > lo && Q[1] < hi) return { ...none, solid: "doubleCone", name: "원뿔 두 개를 붙인 모양" };
    return none;
  }
  if (n === 4) {
    // 축 위 점과 이웃한 바깥 점이 같은 높이여야 한다
    const nb = (k: number) => [P[(k + 1) % n], P[(k + n - 1) % n]].find((q) => !near(q[0], 0))!;
    const Q1 = nb(i), Q2 = nb(j);
    if (!near(Q1[1], A1[1]) || !near(Q2[1], A2[1])) return none;
    const [bot, top] = A1[1] < A2[1] ? [Q1, Q2] : [Q2, Q1];
    if (near(Q1[0], Q2[0])) return { solid: "cylinder", name: "원기둥", r: Q1[0], r2: null, h };
    return { solid: "frustum", name: "원뿔대", r: bot[0], r2: top[0], h };
  }
  return none;
}

/** 가로선 y = y0 과 도형이 만나는 구간(축에서의 거리) */
function cutIntervals(P: Vec2[], y0: number): [number, number][] {
  const xs: number[] = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length];
    if ((a[1] <= y0 && b[1] > y0) || (b[1] <= y0 && a[1] > y0)) xs.push(a[0] + ((y0 - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
  }
  xs.sort((p, q) => p - q);
  const out: [number, number][] = [];
  for (let i = 0; i + 1 < xs.length; i += 2) if (xs[i + 1] - xs[i] > 1e-6) out.push([Math.max(0, xs[i]), xs[i + 1]]);
  return out;
}

const W = (p: Vec2, phi: number): V3 => [p[0] * Math.cos(phi), p[1] - CY, p[0] * Math.sin(phi)];

function buildFaces(P: Vec2[], sweep: number, corners: boolean[]): PFace[] {
  const faces: PFace[] = [];
  const Phi = sweep * DEG;
  if (sweep <= 0) return faces;
  const m = Math.max(2, Math.ceil(sweep / 7.5));
  const full = sweep >= 360 - 1e-9;
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length];
    if (near(a[0], 0) && near(b[0], 0)) continue;
    const dx = b[0] - a[0], dy = b[1] - a[1];
    for (let j = 0; j < m; j++) {
      const p0 = (Phi * j) / m, p1 = (Phi * (j + 1)) / m;
      let pts: V3[] = [W(a, p0), W(b, p0), W(b, p1), W(a, p1)];
      let ed = [j === 0 && !full, corners[(i + 1) % P.length], j === m - 1 && !full, corners[i]];
      const pm = (p0 + p1) / 2;
      const out: V3 = [dy * Math.cos(pm), -dx, dy * Math.sin(pm)];
      if (dot3(newell(pts), out) < 0) {
        pts = [pts[0], pts[3], pts[2], pts[1]];
        ed = [ed[3], ed[2], ed[1], ed[0]];
      }
      faces.push({ pts, edges: ed });
    }
  }
  if (!full) {
    // 돌리기 전·후의 평면도형(뚜껑)
    const cap = (phi: number, outward: V3) => {
      let pts = P.map((p) => W(p, phi));
      if (dot3(newell(pts), outward) < 0) pts = [...pts].reverse();
      faces.push({ pts, color: "--color-gold", edges: true, strength: 1.1 });
    };
    cap(0, [0, 0, -1]);
    cap(Phi, [-Math.sin(Phi), 0, Math.cos(Phi)]);
  }
  return faces;
}

export default function RevolutionSpinner({ params, onState }: WidgetProps<Params, RevolutionState>) {
  const p = withDefaults(params, {
    shape: "rect" as string,
    shapes: ALL_SHAPES as string[],
    points: undefined as Vec2[] | undefined,
    sweep: 0,
    editable: true,
    section: true,
  });
  const shapes = (p.shapes as ShapeId[]).filter((s) => s in SHAPES);
  const init = (p.shape as ShapeId) in SHAPES ? (p.shape as ShapeId) : "rect";
  const validPts = (q: unknown): q is Vec2[] =>
    Array.isArray(q) && q.length >= 3 && q.every((v) => Array.isArray(v) && v.length === 2 && v.every((x) => typeof x === "number"));
  const [shape, setShape] = useState<ShapeId>(init);
  const [pts, setPts] = useState<Vec2[]>(() => (validPts(p.points) ? p.points.map((v) => [clamp(v[0], 0, XMAX), clamp(v[1], 0, YMAX)] as Vec2) : (SHAPES[init].pts ?? [])));
  const [rho, setRho] = useState(2);
  const [sweep, setSweep] = useState(clamp(p.sweep, 0, 360));
  const [view, setView] = useState<View3>({ yaw: -18, pitch: 18 });
  const [section, setSection] = useState<Section>("none");
  const [cutY, setCutY] = useState(2.5);

  const anim = useAnimation({ duration: 4.5, onFrame: (dt) => setSweep((s) => Math.min(360, s + dt * 90)) });

  const P0: Vec2[] = shape === "semi" ? semiPts(rho) : pts;
  const P = signedArea(P0) < 0 ? [...P0].reverse() : P0;
  const corners = P.map(() => shape !== "semi");
  if (shape === "semi") {
    corners[0] = true;
    corners[corners.length - 1] = true;
  }
  const full = sweep >= 360;
  const cls = classify(shape, P0, rho);
  const allowSection = p.section;
  const sec: Section = full && allowSection ? section : "none";
  const intervals = sec === "perp" ? cutIntervals(P, cutY) : [];

  useReportState(onState, {
    shape,
    points: shape === "semi" ? [] : pts,
    sweep,
    complete: full,
    solid: full ? cls.solid : "partial",
    name: full ? cls.name : "",
    r: full ? cls.r : null,
    r2: full ? cls.r2 : null,
    h: full ? cls.h : null,
    section: sec,
    cutY,
    cutRadii: intervals,
  });

  const pickShape = (s: ShapeId) => {
    setShape(s);
    if (s !== "semi") setPts(SHAPES[s].pts ?? []);
    setSweep(0);
    anim.reset();
  };
  const play = () => {
    if (sweep >= 360) setSweep(0);
    anim.reset();
    anim.play();
  };

  const faces = buildFaces(P, sweep, corners);
  const sectionText =
    sec === "perp"
      ? intervals.length === 0
        ? "자른 곳에 입체가 없어요"
        : intervals.some(([a]) => a > 1e-6)
          ? "가운데가 빈 원(고리 모양)"
          : intervals.length === 1
            ? `원 (반지름 ${fmtNum(intervals[0][1])})`
            : "원"
      : sec === "axial"
        ? "회전축을 대칭축으로 하는 선대칭도형"
        : null;

  return (
    <WidgetFrame
      hint={p.editable && shape !== "semi" ? "평면도형의 꼭짓점을 끌어 모양을 바꿔 보세요" : "입체 그림은 좌우로 끌면 돌아가요"}
      readout={
        <>
          <Readout label="돌린 각" tone="geometry">
            {Math.round(sweep)}°
          </Readout>
          <Readout label="입체" tone="geometry" emphasis={full}>
            {full ? cls.name : "돌리는 중…"}
          </Readout>
          {full && cls.solid === "cylinder" && <Readout label="밑면의 반지름 · 높이">{fmtNum(cls.r!)} · {fmtNum(cls.h!)}</Readout>}
          {full && cls.solid === "cone" && <Readout label="밑면의 반지름 · 높이">{fmtNum(cls.r!)} · {fmtNum(cls.h!)}</Readout>}
          {full && cls.solid === "frustum" && (
            <Readout label="두 밑면의 반지름 · 높이">
              {fmtNum(cls.r!)}, {fmtNum(cls.r2!)} · {fmtNum(cls.h!)}
            </Readout>
          )}
          {full && cls.solid === "sphere" && <Readout label="반지름">{fmtNum(cls.r!)}</Readout>}
          {sectionText && (
            <Readout label="단면" tone="brand">
              {sectionText}
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {shapes.length > 1 && (
            <Segmented label="평면도형" value={shape} onChange={pickShape} tone="geometry" options={shapes.map((s) => ({ value: s, label: SHAPES[s].label }))} />
          )}
          <Slider
            label="돌리기"
            value={Math.round(sweep)}
            onChange={(v) => {
              anim.pause();
              setSweep(v);
            }}
            min={0}
            max={360}
            step={15}
            unit="°"
            tone="geometry"
          />
          <KitButton variant="primary" tone="geometry" onClick={play}>
            {anim.playing ? "도는 중…" : "▶ 한 바퀴 돌리기"}
          </KitButton>
          {shape === "semi" && <Slider label="반원의 반지름" value={rho} onChange={setRho} min={1} max={2.5} step={0.5} tone="geometry" />}
          {allowSection && (
            <Segmented
              label="단면"
              value={sec}
              onChange={setSection}
              disabled={!full}
              options={[
                { value: "none", label: "단면 끄기" },
                { value: "perp", label: "축에 수직" },
                { value: "axial", label: "축을 품은" },
              ]}
            />
          )}
          {sec === "perp" && <Slider label="자르는 높이" value={cutY} onChange={setCutY} min={0.25} max={4.75} step={0.25} tone="brand" />}
        </>
      }
      footer={!full && allowSection ? <span className="text-xs text-ink-faint">한 바퀴(360°)를 다 돌리면 단면을 볼 수 있어요.</span> : undefined}
    >
      <div className="grid gap-2 sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <ProfilePanel
          shape={shape}
          pts={pts}
          setPts={setPts}
          P={P}
          rho={rho}
          editable={p.editable}
          sec={sec}
          cutY={cutY}
          intervals={intervals}
        />
        <Stage xMin={-5} xMax={5} yMin={-4} yMax={4} maxHeight={330} label={`평면도형을 ${Math.round(sweep)}도 돌린 입체`}>
          <OrbitPad view={view} onChange={setView} />
          <AxisLine view={view} />
          <PainterMesh faces={faces} view={view} cull />
          {sec === "perp" && <CutRings intervals={intervals} y={cutY - CY} view={view} />}
          {sec === "axial" && <AxialSection P={P} view={view} />}
          <AxisLine view={view} front />
        </Stage>
      </div>
    </WidgetFrame>
  );
}

/* ───────── 왼쪽: 평면도형 ───────── */

function ProfilePanel({
  shape,
  pts,
  setPts,
  P,
  rho,
  editable,
  sec,
  cutY,
  intervals,
}: {
  shape: ShapeId;
  pts: Vec2[];
  setPts: (f: (q: Vec2[]) => Vec2[]) => void;
  P: Vec2[];
  rho: number;
  editable: boolean;
  sec: Section;
  cutY: number;
  intervals: [number, number][];
}) {
  const box = inBox(0, XMAX, 0, YMAX);
  return (
    <Stage xMin={-4.8} xMax={4.8} yMin={-0.4} yMax={5.4} maxHeight={330} grid={{ step: 1 }} label="회전축 옆의 평면도형">
      <Segment from={[0, -0.4]} to={[0, 5.4]} tone="ink" weight={1.5} dashed />
      <Label x={0} y={5.25} place="w" size={12} tone="soft">
        회전축
      </Label>
      {sec === "axial" && <Polygon points={P.map(([x, y]) => [-x, y] as Vec2)} tone="brand" fillOpacity={0.15} dashed weight={1.5} />}
      <Polygon points={P} tone="gold" fillOpacity={0.35} weight={2} />
      {sec === "axial" && <Polygon points={P} tone="brand" fillOpacity={0.12} weight={1.5} />}
      {sec === "perp" && (
        <>
          <Segment from={[-4.8, cutY]} to={[4.8, cutY]} tone="brand" weight={1.2} dashed />
          {intervals.map(([a, b], i) => (
            <g key={i}>
              <Segment from={[a, cutY]} to={[b, cutY]} tone="brand" weight={4} />
              <Segment from={[-a, cutY]} to={[-b, cutY]} tone="brand" weight={4} opacity={0.4} />
            </g>
          ))}
        </>
      )}
      {editable &&
        shape !== "semi" &&
        pts.map((q, i) => (
          <DragPoint
            key={i}
            x={q[0]}
            y={q[1]}
            snap={0.5}
            constrain={box}
            label={`꼭짓점 ${i + 1}`}
            bubble={(v) => `(${fmtNum(v[0])}, ${fmtNum(v[1])})`}
            valueText={(v) => `축에서 ${fmtNum(v[0])}, 높이 ${fmtNum(v[1])}`}
            tone="geometry"
            radius={6}
            onChange={(v) => setPts((old) => old.map((o, k) => (k === i ? v : o)))}
          />
        ))}
      {shape === "semi" && <Label x={rho} y={CY} place="e" size={12} tone="soft">{`r = ${fmtNum(rho)}`}</Label>}
    </Stage>
  );
}

/* ───────── 오른쪽: 입체 ───────── */

function AxisLine({ view, front }: { view: View3; front?: boolean }) {
  const s = useStage();
  const a = toCam([0, -CY - 0.9, 0], view), b = toCam([0, YMAX - CY + 0.9, 0], view);
  const [x1, y1] = s.toSvg([a[0], a[1]]), [x2, y2] = s.toSvg([b[0], b[1]]);
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      className="stroke-ink"
      strokeWidth={front ? 1 : 1.5}
      strokeDasharray="7 5"
      opacity={front ? 0.45 : 0.8}
      pointerEvents="none"
    />
  );
}

function CutRings({ intervals, y, view }: { intervals: [number, number][]; y: number; view: View3 }) {
  const s = useStage();
  const ring = (r: number) => {
    const m = 48;
    return (
      Array.from({ length: m }, (_, i) => {
        const a = (2 * Math.PI * i) / m;
        const c = toCam([r * Math.cos(a), y, r * Math.sin(a)], view);
        const [px, py] = s.toSvg([c[0], c[1]]);
        return `${i ? "L" : "M"}${px.toFixed(2)} ${py.toFixed(2)}`;
      }).join("") + "Z"
    );
  };
  return (
    <g pointerEvents="none">
      {intervals.map(([a, b], i) => (
        <path key={i} d={ring(b) + (a > 1e-6 ? ring(a) : "")} fillRule="evenodd" className="fill-brand stroke-brand" fillOpacity={0.45} strokeWidth={2} />
      ))}
    </g>
  );
}

function AxialSection({ P, view }: { P: Vec2[]; view: View3 }) {
  const s = useStage();
  const path = (sign: 1 | -1) =>
    P.map((q, i) => {
      const c = toCam([sign * q[0], q[1] - CY, 0], view);
      const [px, py] = s.toSvg([c[0], c[1]]);
      return `${i ? "L" : "M"}${px.toFixed(2)} ${py.toFixed(2)}`;
    }).join("") + "Z";
  return (
    <g pointerEvents="none">
      <path d={path(1)} className="fill-brand stroke-brand" fillOpacity={0.45} strokeWidth={2} />
      <path d={path(-1)} className="fill-brand stroke-brand" fillOpacity={0.45} strokeWidth={2} />
    </g>
  );
}
