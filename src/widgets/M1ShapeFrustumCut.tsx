"use client";
/**
 * 각뿔 자르기(중1 다면체): 각뿔을 밑면에 평행한 평면으로 잘라 위를 들어 올리면
 * 아래에 각뿔대가 남는다. 옆면의 삼각형이 꼭대기를 잃고 사다리꼴이 되는 것을 본다.
 *
 * params
 * - n: 밑면의 변의 수 3~8 (기본 4)
 * - cut: 자르는 높이(전체 높이에 대한 비율 0.2~0.8, 기본 0.5)
 * - lifted: 처음부터 윗부분을 들어 올린 상태(기본 false)
 * - lock: true 또는 ["n"]
 *
 * onState: { n, cut, lifted, name }
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Polygon,
  Readout,
  Slider,
  Stage,
  Stepper,
  Toggle,
  WidgetFrame,
  clamp,
  gcd,
  isLocked,
  useReportState,
  withDefaults,
  type Tone,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "각뿔 자르기",
  description: "각뿔을 밑면에 평행하게 잘라 윗부분을 들어 올리면 각뿔대가 남아요. 옆면이 사다리꼴이 되는 것을 봐요.",
  strand: "geometry",
  lab: true,
};

type Params = { n?: number; cut?: number; lifted?: boolean; lock?: boolean | string[] };
export interface FrustumCutState {
  n: number;
  cut: number;
  lifted: boolean;
  name: string;
}

type V3 = [number, number, number];
const NAME: Record<number, string> = { 3: "삼각", 4: "사각", 5: "오각", 6: "육각", 7: "칠각", 8: "팔각" };
const RB = 2.1, H = 3.4, PHI = 0.33, TILT = 0.32, LIFT = 1.1;
const VIEW: V3 = [0, -TILT, 1];

const proj = ([x, y, z]: V3): Vec2 => {
  const xr = x * Math.cos(PHI) - z * Math.sin(PHI);
  const zr = x * Math.sin(PHI) + z * Math.cos(PHI);
  return [xr, y - 1.6 + TILT * zr];
};
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const rot = (v: V3): V3 => [v[0] * Math.cos(PHI) - v[2] * Math.sin(PHI), v[1], v[0] * Math.sin(PHI) + v[2] * Math.cos(PHI)];

/** 자르는 높이(전체 높이에 대한 비율)를 기약분수로: 0.5 → "전체의 1/2" */
const cutLabel = (v: number) => {
  const num = Math.round(v * 10);
  const g = gcd(num, 10);
  return `전체의 ${num / g}/${10 / g}`;
};

type Face = { pts: V3[]; tone: Tone; fill: number; key: string };

/** 면을 뒤(점선) → 앞(채움) 순서로 그린다 */
function Faces({ faces, center }: { faces: Face[]; center: V3 }) {
  const withVis = faces.map((f) => {
    let nrm = cross(sub(f.pts[1], f.pts[0]), sub(f.pts[2], f.pts[0]));
    const c: V3 = [0, 1, 2].map((k) => f.pts.reduce((s, p) => s + p[k], 0) / f.pts.length) as V3;
    if (dot(nrm, sub(c, center)) < 0) nrm = [-nrm[0], -nrm[1], -nrm[2]];
    return { ...f, front: dot(rot(nrm), VIEW) < 0 };
  });
  return (
    <>
      {withVis.filter((f) => !f.front).map((f) => (
        <Polygon key={`b${f.key}`} points={f.pts.map(proj)} tone="soft" weight={1.25} dashed fillOpacity={0} />
      ))}
      {withVis.filter((f) => f.front).map((f) => (
        <Polygon key={`f${f.key}`} points={f.pts.map(proj)} tone={f.tone} fillTone={f.tone} weight={2} fillOpacity={f.fill} />
      ))}
    </>
  );
}

export default function M1ShapeFrustumCut({ params, onState }: WidgetProps<Params, FrustumCutState>) {
  const p = withDefaults(params, { n: 4, cut: 0.5, lifted: false, lock: false as boolean | string[] });
  const [n, setN] = useState(clamp(Math.round(p.n), 3, 8));
  const [cut, setCut] = useState(clamp(Math.round(p.cut * 10) / 10, 0.2, 0.8));
  const [lifted, setLifted] = useState(p.lifted);
  const lockN = isLocked(p.lock, "n");
  const name = `${NAME[n]}뿔대`;
  useReportState(onState, { n, cut, lifted, name });

  const base: V3[] = Array.from({ length: n }, (_, i) => {
    const th = Math.PI / 2 + Math.PI / n + (2 * Math.PI * i) / n;
    return [RB * Math.cos(th), 0, RB * Math.sin(th)];
  });
  const hc = H * cut;
  const k = 1 - cut; // 자른 면의 크기 비율
  const top: V3[] = base.map(([x, , z]) => [x * k, hc, z * k]);
  const lift = lifted ? LIFT : 0;
  const up = (v: V3): V3 => [v[0], v[1] + lift, v[2]];
  const apex: V3 = [0, H + lift, 0];

  // 가장 앞에 보이는 옆면 하나를 진하게(사다리꼴 ↔ 삼각형 비교)
  let hi = 0, best = -Infinity;
  for (let i = 0; i < n; i++) {
    const m = rot([(base[i][0] + base[(i + 1) % n][0]) / 2, 0, (base[i][2] + base[(i + 1) % n][2]) / 2]);
    const score = -m[2] - Math.abs(m[0]) * 0.3;
    if (score > best) [best, hi] = [score, i];
  }

  const lower: Face[] = [
    { pts: base, tone: "gold", fill: 0.35, key: "base" },
    { pts: top, tone: "gold", fill: 0.35, key: "cutface" },
    ...base.map((b, i): Face => ({
      pts: [b, base[(i + 1) % n], top[(i + 1) % n], top[i]],
      tone: "geometry",
      fill: i === hi ? 0.45 : 0.18,
      key: `s${i}`,
    })),
  ];
  const upper: Face[] = [
    { pts: top.map(up), tone: "gold", fill: 0.3, key: "ucut" },
    ...top.map((t, i): Face => ({
      pts: [up(t), up(top[(i + 1) % n]), apex],
      tone: "function",
      fill: i === hi ? 0.4 : 0.15,
      key: `u${i}`,
    })),
  ];

  return (
    <WidgetFrame
      hint="자르는 높이를 바꾸고, 윗부분을 들어 올려 보세요"
      readout={
        lifted ? (
          <>
            <Readout label="아래" tone="geometry" emphasis>
              {name} · 옆면은 사다리꼴
            </Readout>
            <Readout label="위" tone="function">
              작은 {NAME[n]}뿔 · 옆면은 삼각형
            </Readout>
          </>
        ) : (
          <Readout label="지금" tone="ink">
            {NAME[n]}뿔 · 옆면은 삼각형
          </Readout>
        )
      }
      controls={
        <>
          {!lockN && <Stepper label="밑면의 변의 수" value={n} onChange={setN} min={3} max={8} />}
          <Slider label="자르는 높이" value={cut} onChange={setCut} min={0.2} max={0.8} step={0.1} tone="gold" format={cutLabel} />
          <Toggle label="윗부분 들어 올리기" checked={lifted} onChange={setLifted} tone="function" />
        </>
      }
    >
      <Stage xMin={-3} xMax={3} yMin={-2.6} yMax={3.4} maxHeight={360} label={lifted ? `${NAME[n]}뿔을 잘라 위를 들어 올린 모습. 아래는 ${name}` : `${NAME[n]}뿔과 자르는 평면`}>
        <Faces faces={lower} center={[0, hc / 2, 0]} />
        {lifted ? (
          <Faces faces={upper} center={[0, hc + lift + (H - hc) / 3, 0]} />
        ) : (
          <>
            {/* 자르는 평면: 아래 입체 위, 위 입체 아래에 깐다 */}
            <Polygon
              points={[[-2.6, hc, -2.2], [2.6, hc, -2.2], [2.6, hc, 2.2], [-2.6, hc, 2.2]].map((v) => proj(v as V3))}
              tone="gold"
              fillTone="gold"
              dashed
              weight={1.5}
              fillOpacity={0.12}
            />
            <Faces faces={upper.slice(1)} center={[0, hc + (H - hc) / 3, 0]} />
          </>
        )}
      </Stage>
    </WidgetFrame>
  );
}
