"use client";
/**
 * 원뿔 전개도(중1): 원뿔의 옆면을 펼치면 반지름이 모선의 길이, 호의 길이가 밑면의 둘레인 부채꼴이 된다.
 * 펼치기를 끌어 원뿔이 부채꼴로 펴지는 것을 보고, 옆넓이 = π × (밑면의 반지름) × (모선의 길이)를 찾는다.
 *
 * params
 * - r: 밑면의 반지름(1~6, 기본 2), l: 모선의 길이(2~12, 기본 6). 늘 r < l
 * - unfold: 처음 펼친 정도 0~1(기본 0)
 * - show: ["angle","lateral","surface"] 보일 값(기본 전부)
 * - lock: true 또는 ["r","l"]
 *
 * onState: { r, l, angle, lateralPi, basePi, surfacePi, unfold }  (angle = 360 × r ÷ l, 넓이는 π의 계수)
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Arc,
  Circle,
  Label,
  Point,
  Readout,
  Segment,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  fmtNum,
  isLocked,
  useReportState,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";
import { OrbitPad, PainterMesh, toCam, type PFace, type V3, type View3 } from "@/widgets/PolyhedronTurntable";
import { texPi } from "@/widgets/SectorArcExplorer";

export const meta: WidgetMeta = {
  title: "원뿔 전개도",
  description: "원뿔의 옆면을 펼치면 어떤 부채꼴이 되는지 보고, 원뿔의 겉넓이를 구하는 방법을 찾아요.",
  strand: "geometry",
  lab: true,
};

type Show = "angle" | "lateral" | "surface";
type Params = { r?: number; l?: number; unfold?: number; show?: Show[]; lock?: boolean | string[] };

export interface ConeNetState {
  r: number;
  l: number;
  /** 옆면 부채꼴의 중심각(도) */
  angle: number;
  lateralPi: number;
  basePi: number;
  surfacePi: number;
  unfold: number;
}

const DEG = Math.PI / 180;

/** 펼치는 중인 원뿔: 옆면(반지름 rho인 원뿔에 감긴 부채꼴)과 밑면 */
function coneFaces(r: number, l: number, u: number): PFace[] {
  const rho = r + (l - r) * u;
  const H = Math.sqrt(Math.max(0, l * l - rho * rho));
  const span = (2 * Math.PI * r) / rho;
  const m = Math.max(12, Math.ceil(span / (6 * DEG)));
  const apex: V3 = [0, H, 0];
  const a0 = Math.PI / 2 - span / 2;
  const rim = (j: number): V3 => {
    const a = a0 + (span * j) / m;
    return [rho * Math.cos(a), 0, rho * Math.sin(a)];
  };
  const faces: PFace[] = [];
  const open = u > 0.001;
  for (let j = 0; j < m; j++) faces.push({ pts: [apex, rim(j), rim(j + 1)], edges: [open && j === 0, true, open && j === m - 1] });
  // 밑면: 펼칠수록 부채꼴의 호 가운데 바깥쪽으로 옮겨 가 맞닿는다
  const cz = u * (rho + r);
  const disk: V3[] = Array.from({ length: 48 }, (_, i) => {
    const a = (2 * Math.PI * i) / 48;
    return [r * Math.cos(a), -0.002, cz + r * Math.sin(a)];
  });
  faces.push({ pts: disk, color: "--color-gold", edges: true });
  return faces;
}

export default function ConeNetSector({ params, onState }: WidgetProps<Params, ConeNetState>) {
  const p = withDefaults(params, { r: 2, l: 6, unfold: 0, show: ["angle", "lateral", "surface"] as string[], lock: false as boolean | string[] });
  const show = new Set(p.show as Show[]);
  const [r, setR0] = useState(clamp(Math.round(p.r), 1, 6));
  const [l, setL0] = useState(clamp(Math.round(p.l), Math.max(2, clamp(Math.round(p.r), 1, 6) + 1), 12));
  const [u, setU] = useState(clamp(p.unfold, 0, 1));
  const [yaw, setYaw] = useState(-20);
  const setR = (v: number) => {
    setR0(v);
    if (l <= v) setL0(v + 1);
  };
  const setL = (v: number) => {
    setL0(v);
    if (r >= v) setR0(v - 1);
  };

  const angle = (360 * r) / l;
  const lateralPi = r * l;
  const basePi = r * r;
  const surfacePi = basePi + lateralPi;
  useReportState(onState, { r, l, angle, lateralPi, basePi, surfacePi, unfold: u });

  const view: View3 = { yaw, pitch: 22 + 50 * u };
  const faces = coneFaces(r, l, u);
  // 화면 맞춤(다 펼친 모양과 원뿔 모양을 모두 담도록)
  const fit = [...coneFaces(r, l, 0), ...coneFaces(r, l, 1), ...faces].flatMap((f) => f.pts).map((q) => toCam(q, view));
  const xs = fit.map((c) => c[0]), ys = fit.map((c) => c[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = Math.min(7 / (x1 - x0 || 1), 6.4 / (y1 - y0 || 1));
  const offset: Vec2 = [-((x0 + x1) / 2) * scale, -((y0 + y1) / 2) * scale];

  const angleText = Number.isInteger(angle) ? `${angle}°` : `약 ${fmtNum(angle, { digits: 1 })}°`;
  const lockR = isLocked(p.lock, "r");
  const lockL = isLocked(p.lock, "l");

  return (
    <WidgetFrame
      hint="펼치기를 끌어 보세요. 입체 그림은 좌우로 끌면 돌아가요"
      readout={
        <>
          {show.has("angle") && (
            <Readout label="부채꼴의 중심각" tone="geometry">
              {angleText}
            </Readout>
          )}
          {show.has("lateral") && (
            <Readout label="옆넓이" tone="geometry">
              <Tex>{`\\pi \\times ${r} \\times ${l} = ${texPi(lateralPi)}`}</Tex>
            </Readout>
          )}
          {show.has("surface") && (
            <Readout label="겉넓이 = 밑넓이 + 옆넓이" tone="brand" emphasis>
              <Tex>{`${texPi(basePi)} + ${texPi(lateralPi)} = ${texPi(surfacePi)}`}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <>
          <Slider label="펼치기" value={u} onChange={setU} min={0} max={1} step={0.05} format={(v) => `${Math.round(v * 100)}%`} tone="geometry" />
          {!lockR && <Slider label="밑면의 반지름" value={r} onChange={setR} min={1} max={6} unit="cm" />}
          {!lockL && <Slider label="모선의 길이" value={l} onChange={setL} min={2} max={12} unit="cm" />}
        </>
      }
    >
      <div className="grid gap-2 sm:grid-cols-2">
        <Stage xMin={-4} xMax={4} yMin={-3.6} yMax={3.6} maxHeight={320} label={`밑면의 반지름 ${r}, 모선 ${l}인 원뿔을 펼치는 그림`}>
          <OrbitPad view={view} onChange={(v) => setYaw(v.yaw)} label="원뿔 돌려 보기" />
          <PainterMesh faces={faces} view={view} scale={scale} offset={offset} />
        </Stage>
        <FlatNet r={r} l={l} angle={angle} angleText={angleText} />
      </div>
    </WidgetFrame>
  );
}

/** 실제 모양의 전개도: 꼭짓점이 위, 부채꼴의 호 가운데에 밑면 원이 맞닿는다 */
function FlatNet({ r, l, angle, angleText }: { r: number; l: number; angle: number; angleText: string }) {
  const half = (angle / 2) * DEG;
  const from = 1.5 * Math.PI - half, to = 1.5 * Math.PI + half;
  const top = Math.max(0, -l * Math.cos(half)) + 1;
  const bottom = -l - 2 * r - 0.8;
  const xr = Math.max(half >= Math.PI / 2 ? l : l * Math.sin(half), r) + 1.2;
  const P1: Vec2 = [l * Math.cos(from), l * Math.sin(from)];
  const lab = (t: number): Vec2 => [P1[0] * t, P1[1] * t];
  return (
    <Stage xMin={-xr} xMax={xr} yMin={bottom} yMax={top} maxHeight={320} label={`중심각 ${angleText}, 반지름 ${l}인 부채꼴과 반지름 ${r}인 원으로 된 전개도`}>
      <Arc center={[0, 0]} r={l} from={from} to={to} sector tone="geometry" fillOpacity={0.25} weight={2} />
      <Arc center={[0, 0]} r={Math.min(1, l * 0.25)} from={from} to={to} tone="geometry" weight={1.2} />
      <Arc center={[0, 0]} r={l} from={from} to={to} tone="function" weight={3.5} />
      <Circle center={[0, -l - r]} r={r} fill tone="function" fillTone="gold" fillOpacity={0.35} weight={2.5} />
      <Segment from={[0, -l - r]} to={[r, -l - r]} tone="soft" weight={1.2} dashed />
      <Point x={0} y={-l - r} tone="soft" />
      <Label x={r / 2} y={-l - r} place="n" size={12} tone="soft">
        {`${r}`}
      </Label>
      <Label x={lab(0.5)[0]} y={lab(0.5)[1]} place="w" size={13} weight="bold" tone="ink">
        {`모선 ${l}`}
      </Label>
      <Label x={0} y={-Math.min(1, l * 0.25)} place="s" gap={6} size={12} weight="bold" tone="geometry">
        {angleText}
      </Label>
      <Label x={l * Math.cos(1.5 * Math.PI + half * 0.6)} y={l * Math.sin(1.5 * Math.PI + half * 0.6)} place="se" gap={6} size={12} tone="function" weight="bold">
        {`호 = ${2 * r}π`}
      </Label>
    </Stage>
  );
}
