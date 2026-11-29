"use client";
/**
 * 사각뿔 펼치기(중1 뿔의 겉넓이).
 * 정사각형 밑면(주황) 위에 합동인 이등변삼각형 옆면(초록) 4개가 기대어 있다.
 * 펼치기를 끌면 옆면이 밑변을 축으로 바깥쪽으로 젖혀져 전개도가 된다.
 * 밑면은 1개뿐이라 겉넓이 = 밑넓이 + 옆넓이(삼각형 4개).
 *
 * params
 * - a: 밑면의 한 변(2~6, 기본 4), s: 옆면 삼각형의 높이(2~8, 기본 5). 늘 s > a/2(그래야 접어서 뿔이 된다)
 * - unfold: 처음 펼친 정도 0~1(기본 0)
 * - lock: true 또는 ["a","s"]
 *
 * onState: { a, s, unfold, baseArea, faceArea, lateral, surface }
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Label,
  Readout,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  fmtNum,
  isLocked,
  useReportState,
  useStage,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";
import { OrbitPad, PainterMesh, toCam, type PFace, type V3, type View3 } from "@/widgets/PolyhedronTurntable";

export const meta: WidgetMeta = {
  title: "사각뿔 펼치기",
  description: "사각뿔의 옆면을 펼쳐 밑면 1개와 삼각형 옆면 4개로 겉넓이를 구해요.",
  strand: "geometry",
  lab: true,
};

type Params = { a?: number; s?: number; unfold?: number; lock?: boolean | string[] };

export interface M1MeasurePyramidNetState {
  a: number;
  s: number;
  unfold: number;
  baseArea: number;
  faceArea: number;
  lateral: number;
  surface: number;
}

/** 옆면 k(0: 앞, 1: 오른쪽, 2: 뒤, 3: 왼쪽)의 세 점. th = 옆면이 밑면과 이루는 각(접힘 φ0 → 펼침 π) */
function sideFace(a: number, s: number, th: number, k: number): V3[] {
  const h = a / 2;
  // 앞쪽(+z) 옆면을 만든 뒤 y축으로 k × 90° 돌린다
  const p0: V3 = [-h, 0, h], p1: V3 = [h, 0, h];
  const apex: V3 = [0, s * Math.sin(th), h - s * Math.cos(th)];
  const rot = (q: V3): V3 => {
    const ang = (-Math.PI / 2) * k;
    const c = Math.cos(ang), sn = Math.sin(ang);
    return [q[0] * c + q[2] * sn, q[1], -q[0] * sn + q[2] * c];
  };
  return [rot(p0), rot(p1), rot(apex)];
}

function pyramidFaces(a: number, s: number, u: number): PFace[] {
  const phi0 = Math.acos(clamp(a / 2 / s, -1, 1));
  const th = phi0 + (Math.PI - phi0) * u;
  const h = a / 2;
  const faces: PFace[] = [
    {
      pts: [
        [-h, 0, h],
        [h, 0, h],
        [h, 0, -h],
        [-h, 0, -h],
      ],
      color: "--color-gold",
      edges: true,
      bias: -0.001,
    },
  ];
  for (let k = 0; k < 4; k++) faces.push({ pts: sideFace(a, s, th, k), edges: true, strength: 1 });
  return faces;
}

export default function M1MeasurePyramidNet({ params, onState }: WidgetProps<Params, M1MeasurePyramidNetState>) {
  const p = withDefaults(params, { a: 4, s: 5, unfold: 0, lock: false as boolean | string[] });
  const a0 = clamp(Math.round(p.a), 2, 6);
  const [a, setA0] = useState(a0);
  const [s, setS0] = useState(clamp(Math.round(p.s), Math.floor(a0 / 2) + 1, 8));
  const [u, setU] = useState(clamp(p.unfold, 0, 1));
  const [view, setView] = useState<View3>({ yaw: -25, pitch: 28 });
  // s > a/2 이어야 접힌다
  const setA = (v: number) => {
    setA0(v);
    if (s <= v / 2) setS0(Math.floor(v / 2) + 1);
  };
  const setS = (v: number) => {
    if (v <= a / 2) return;
    setS0(v);
  };

  const baseArea = a * a;
  const faceArea = (a * s) / 2;
  const lateral = faceArea * 4;
  const surface = baseArea + lateral;
  useReportState(onState, { a, s, unfold: u, baseArea, faceArea, lateral, surface });

  const v: View3 = { yaw: view.yaw, pitch: view.pitch + (70 - view.pitch) * u * 0.6 };
  const faces = pyramidFaces(a, s, u);
  const fit = [...pyramidFaces(a, s, 0), ...pyramidFaces(a, s, 1), ...faces].flatMap((f) => f.pts).map((q) => toCam(q, v));
  const xs = fit.map((c) => c[0]), ys = fit.map((c) => c[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = Math.min(8.6 / (x1 - x0 || 1), 6 / (y1 - y0 || 1), 1.1);
  const offset: Vec2 = [-((x0 + x1) / 2) * scale, -((y0 + y1) / 2) * scale];
  const lockA = isLocked(p.lock, "a");
  const lockS = isLocked(p.lock, "s");
  const u2 = "\\,\\text{cm}^2";

  return (
    <WidgetFrame
      hint="펼치기를 끌어 보세요. 그림을 좌우로 끌면 돌아가요"
      readout={
        <>
          <Readout label="주황 밑면 (1개)" tone="number">
            <Tex>{`${a} \\times ${a} = ${baseArea}${u2}`}</Tex>
          </Readout>
          <Readout label="초록 옆면 (4개)" tone="geometry">
            <Tex>{`\\tfrac{1}{2} \\times ${a} \\times ${s} \\times 4 = ${fmtNum(lateral)}${u2}`}</Tex>
          </Readout>
          <Readout label="겉넓이 = 밑넓이 + 옆넓이" tone="brand" emphasis>
            <Tex>{`${baseArea} + ${fmtNum(lateral)} = ${fmtNum(surface)}${u2}`}</Tex>
          </Readout>
        </>
      }
      controls={
        <>
          <Slider label="펼치기" value={u} onChange={setU} min={0} max={1} step={0.05} format={(x) => `${Math.round(x * 100)}%`} tone="geometry" />
          {!lockA && <Slider label="밑면의 한 변" value={a} onChange={setA} min={2} max={6} unit="cm" tone="number" />}
          {!lockS && <Slider label="옆면 삼각형의 높이" value={s} onChange={setS} min={2} max={8} unit="cm" tone="geometry" />}
        </>
      }
      footer={<span className="text-xs text-ink-faint">옆면 삼각형의 높이가 밑면 한 변의 절반보다 길어야 접어서 뿔이 돼요.</span>}
    >
      <Stage xMin={-5} xMax={5} yMin={-3.4} yMax={3.4} maxHeight={340} label={`밑면의 한 변 ${a} cm, 옆면 삼각형의 높이 ${s} cm인 사각뿔 전개도`}>
        <OrbitPad view={view} onChange={setView} label="사각뿔 돌려 보기" />
        <PainterMesh faces={faces} view={v} scale={scale} offset={offset} />
        {u > 0.97 && <NetLabels a={a} s={s} view={v} scale={scale} offset={offset} />}
      </Stage>
    </WidgetFrame>
  );
}

function NetLabels({ a, s, view, scale, offset }: { a: number; s: number; view: View3; scale: number; offset: Vec2 }) {
  const st = useStage();
  const at = (q: V3): Vec2 => {
    const c = toCam(q, view);
    return [offset[0] + c[0] * scale, offset[1] + c[1] * scale];
  };
  const h = a / 2;
  const edgeMid = at([0, 0, h]);
  const apex = at([0, 0, h + s]);
  const heightMid = at([0, 0, h + s / 2]);
  const [ex, ey] = st.toSvg(edgeMid), [ax, ay] = st.toSvg(apex);
  return (
    <>
      <line x1={ex} y1={ey} x2={ax} y2={ay} className="stroke-ink-soft" strokeWidth={1.5} strokeDasharray="4 3" pointerEvents="none" />
      <Label x={heightMid[0]} y={heightMid[1]} place="e" gap={6} size={13} weight="bold" tone="geometry">
        {`높이 ${s}`}
      </Label>
      <Label x={at([0, 0, 0])[0]} y={at([0, 0, 0])[1]} size={13} weight="bold" tone="number">
        {`${a} × ${a}`}
      </Label>
    </>
  );
}
