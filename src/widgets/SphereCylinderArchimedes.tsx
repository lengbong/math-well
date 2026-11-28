"use client";
/**
 * 구와 원기둥(중1, 아르키메데스): 구가 꼭 맞게 들어가는 원기둥(밑면의 반지름 r, 높이 2r)과 견준다.
 * - 부피: 물이 가득 찬 원기둥에 구를 넣었다 빼면 원기둥의 1/3만 남는다 → 구의 부피 = 원기둥의 2/3 = 4/3 πr³.
 * - 겉넓이: 같은 두 평면 사이의 구의 띠와 원기둥 옆면의 띠는 넓이가 같다 → 구의 겉넓이 = 원기둥의 옆넓이 = 4πr².
 *
 * params
 * - mode: "volume" | "surface" (기본 "volume"), modes: 고를 수 있는 모드(기본 둘 다)
 * - r: 반지름(1~5, 기본 3), lockR
 *
 * onState: { mode, r, sphereY, sphereOut, submerged, level, waterFrac, spilledFrac, z1, z2, bandPi, cylPi, spherePi }
 *   sphereY = 구의 중심 높이(원기둥 바닥 기준), waterFrac = 남은 물 ÷ 원기둥 부피, bandPi = 띠 넓이 ÷ π
 */
import { useId, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  KitButton,
  Readout,
  Segmented,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  onVertical,
  texFrac,
  useReportState,
  useStage,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";
import { ConvexMesh, circlePts, prismMesh, toCam, type View3 } from "@/widgets/PolyhedronTurntable";
import { texPi } from "@/widgets/SectorArcExplorer";

export const meta: WidgetMeta = {
  title: "구와 원기둥",
  description: "구가 꼭 맞는 원기둥에 물을 채우고 구를 넣었다 빼 보며 구의 부피와 겉넓이를 원기둥과 견줘요.",
  strand: "geometry",
  lab: true,
};

type Mode = "volume" | "surface";
type Params = { mode?: Mode; modes?: Mode[]; r?: number; lockR?: boolean };

export interface SphereCylinderState {
  mode: Mode;
  r: number;
  sphereY: number;
  sphereOut: boolean;
  submerged: boolean;
  level: number;
  waterFrac: number;
  spilledFrac: number;
  z1: number;
  z2: number;
  bandPi: number;
  cylPi: number;
  spherePi: number;
}

const VIEW: View3 = { yaw: 0, pitch: 12 };

/** 반지름 r, 중심 높이 c인 구 가운데 높이 L 아래 부분의 부피 ÷ π */
const capBelow = (r: number, c: number, L: number) => {
  const d = clamp(L - (c - r), 0, 2 * r);
  return (d * d * (3 * r - d)) / 3;
};

/** 물(부피 W ÷ π)과 구가 함께 있을 때 수면 높이(원기둥 높이 2r를 넘을 수 있음) */
function solveLevel(r: number, c: number, W: number) {
  let lo = 0, hi = 4 * r + W / (r * r) + 1;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (r * r * mid - capBelow(r, c, mid) < W) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export default function SphereCylinderArchimedes({ params, onState }: WidgetProps<Params, SphereCylinderState>) {
  const p = withDefaults(params, { mode: "volume" as string, modes: ["volume", "surface"] as string[], r: 3, lockR: false });
  const modes = (p.modes as Mode[]).filter((m) => m === "volume" || m === "surface");
  const [mode, setMode] = useState<Mode>(p.mode === "surface" ? "surface" : "volume");
  const [r, setR] = useState(clamp(Math.round(p.r), 1, 5));
  const [c, setC] = useState(3 * clamp(Math.round(p.r), 1, 5)); // 구의 중심 높이: 3r(밖) ~ r(바닥)
  const [W, setW] = useState(2 * clamp(Math.round(p.r), 1, 5) ** 3); // 물의 부피 ÷ π
  const [z1, setZ1] = useState(-1);
  const [z2, setZ2] = useState(1);

  const cyl = 2 * r * r * r;
  const moveSphere = (nc: number) => {
    const cc = clamp(nc, r, 3 * r);
    setC(cc);
    const L = solveLevel(r, cc, W);
    if (L > 2 * r) setW(r * r * 2 * r - capBelow(r, cc, 2 * r)); // 넘친 만큼 줄어든다
  };
  const refill = () => {
    setC(3 * r);
    setW(2 * r * r * r);
  };
  const changeR = (v: number) => {
    setR(v);
    setC(3 * v);
    setW(2 * v * v * v);
    setZ1(-Math.min(1, v));
    setZ2(Math.min(1, v));
  };

  const level = Math.min(2 * r, solveLevel(r, c, W));
  const waterFrac = cleanFloat(W / cyl);
  const spilledFrac = cleanFloat(1 - W / cyl);
  const sphereOut = c >= 3 * r - 1e-9;
  const submerged = c <= r + 1e-9;
  const lo = Math.min(z1, z2), hi = Math.max(z1, z2);
  const bandPi = cleanFloat(2 * r * (hi - lo));

  useReportState(onState, {
    mode,
    r,
    sphereY: c,
    sphereOut,
    submerged,
    level,
    waterFrac,
    spilledFrac,
    z1: lo,
    z2: hi,
    bandPi,
    cylPi: cyl,
    spherePi: cleanFloat((4 * r ** 3) / 3),
  });

  const fracTex = (v: number) => {
    const t = texFrac(v, { maxDen: 12 });
    return /frac|^\d+$/.test(t) ? t : fmtNum(v, { digits: 2 });
  };
  const sink = cleanFloat((3 * r - c) / (2 * r));

  return (
    <WidgetFrame
      hint={mode === "volume" ? "구를 위아래로 끌어 물속에 넣었다 빼 보세요" : "두 평면의 높이를 바꿔 보세요"}
      readout={
        mode === "volume" ? (
          <>
            <Readout label="남은 물" tone="brand" emphasis>
              원기둥의 <Tex>{fracTex(waterFrac)}</Tex>
            </Readout>
            <Readout label="넘친 물" tone="bad">
              원기둥의 <Tex>{fracTex(spilledFrac)}</Tex>
            </Readout>
            <Readout label="수면 높이">
              {fmtNum(level)} / {2 * r}
            </Readout>
          </>
        ) : (
          <>
            <Readout label="띠의 높이">{fmtNum(hi - lo)}</Readout>
            <Readout label="구의 띠" tone="brand">
              <Tex>{texPi(bandPi)}</Tex>
            </Readout>
            <Readout label="원기둥 옆면의 띠" tone="geometry">
              <Tex>{texPi(bandPi)}</Tex>
            </Readout>
          </>
        )
      }
      controls={
        <>
          {modes.length > 1 && (
            <Segmented
              label="보기"
              value={mode}
              onChange={setMode}
              tone="geometry"
              options={[
                { value: "volume", label: "부피 (물 넘치기)" },
                { value: "surface", label: "겉넓이 (띠 견주기)" },
              ]}
            />
          )}
          {!p.lockR && <Slider label="반지름 r" value={r} onChange={changeR} min={1} max={5} tone="geometry" />}
          {mode === "volume" ? (
            <>
              <Slider label="구 내리기" value={sink} onChange={(v) => moveSphere(3 * r - 2 * r * v)} min={0} max={1} step={0.05} format={(v) => `${Math.round(v * 100)}%`} tone="brand" />
              <KitButton onClick={refill}>물 다시 채우기</KitButton>
            </>
          ) : (
            <>
              <Slider label="아래 평면" value={z1} onChange={setZ1} min={-r} max={r} step={0.5} tone="brand" />
              <Slider label="위 평면" value={z2} onChange={setZ2} min={-r} max={r} step={0.5} tone="brand" />
            </>
          )}
        </>
      }
      footer={
        mode === "volume" ? (
          <div className="grid gap-1.5">
            <VolBar label="원뿔" frac={1 / 3} tex={texPi((2 * r ** 3) / 3)} />
            <VolBar label="구" frac={2 / 3} tex={texPi((4 * r ** 3) / 3)} strong />
            <VolBar label="원기둥" frac={1} tex={texPi(cyl)} />
            <p className="text-xs text-ink-faint">밑면의 반지름이 r, 높이가 2r인 원뿔·원기둥과 반지름 r인 구의 부피</p>
          </div>
        ) : (
          <p className="text-sm">
            두 평면을 맨 아래(−r)와 맨 위(r)로 벌리면 구 전체: <Tex>{`2\\pi \\times ${r} \\times ${2 * r} = ${texPi(4 * r * r)} = 4\\pi r^2`}</Tex>
          </p>
        )
      }
    >
      {mode === "volume" ? (
        <VolumeScene r={r} c={c} level={level} onMove={moveSphere} />
      ) : (
        <SurfaceScene r={r} z1={lo} z2={hi} />
      )}
    </WidgetFrame>
  );
}

function VolBar({ label, frac, tex, strong }: { label: string; frac: number; tex: string; strong?: boolean }) {
  return (
    <div className="grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-2 text-xs">
      <span className={strong ? "font-semibold text-ink" : "text-ink-soft"}>{label}</span>
      <span className="relative h-3 overflow-hidden rounded-full bg-sunken">
        <span className={`absolute inset-y-0 left-0 rounded-full ${strong ? "bg-brand" : "bg-strand-geometry"}`} style={{ width: `${frac * 100}%` }} />
      </span>
      <span className="text-ink">
        <Tex>{tex}</Tex>
      </span>
    </div>
  );
}

/* ───────── 부피: 물이 찬 원기둥에 구 넣기 ───────── */

function VolumeScene({ r, c, level, onMove }: { r: number; c: number; level: number; onMove: (c: number) => void }) {
  // 원기둥 바닥 y=0 ~ 위 2r, 구는 3r까지 올라간다. 그림 단위 = r에 맞춰 늘 같은 크기
  const k = 1 / r; // 정규화: 반지름이 늘 1로 보이게
  const tank = prismMesh(circlePts(1, 48), -2, 0);
  const water = level > 1e-3 ? prismMesh(circlePts(0.999, 48), -2, -2 + level * k) : null;
  const smooth = (fi: number) => (fi >= 2 ? "side" : null);
  const cy = -2 + c * k; // 구 중심(그림 좌표)
  return (
    <Stage xMin={-2.6} xMax={2.6} yMin={-2.6} yMax={2.4} maxHeight={340} label="물이 담긴 원기둥과 구">
      <ConvexMesh {...tank} view={VIEW} glass smooth={smooth} hidden="dashed" edgeWeight={1.3} />
      <SphereBall cy={cy} />
      {water && <ConvexMesh {...water} view={VIEW} faceColor={() => "--color-brand"} smooth={smooth} hidden="none" edgeWeight={0.8} opacity={0.62} strength={1.4} />}
      <ConvexMesh {...tank} view={VIEW} glass smooth={smooth} hidden="none" edgeWeight={1.5} opacity={0.9} />
      <DragPoint
        x={0}
        y={toCam([0, cy, 0], VIEW)[1]}
        onChange={([, y]) => onMove((y / Math.cos(VIEW.pitch * (Math.PI / 180)) + 2) * r)}
        constrain={onVertical(0, toCam([0, -1, 0], VIEW)[1], toCam([0, 1, 0], VIEW)[1])}
        label="구"
        keyStep={0.1}
        valueText={() => `구의 중심 높이 ${fmtNum(c)}`}
        tone="brand"
        radius={6}
      />
    </Stage>
  );
}

function SphereBall({ cy }: { cy: number }) {
  const s = useStage();
  const id = `mwsph${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const ctr = toCam([0, cy, 0], VIEW);
  const [x, y] = s.toSvg([ctr[0], ctr[1]]);
  const rad = s.unitX;
  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="75%">
          <stop offset="0%" style={{ stopColor: "var(--color-surface)" }} />
          <stop offset="100%" style={{ stopColor: "var(--color-gold)" }} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={rad} fill={`url(#${id})`} className="stroke-ink-soft" strokeWidth={1.5} />
      <ellipse cx={x} cy={y} rx={rad} ry={rad * Math.sin(VIEW.pitch * (Math.PI / 180))} className="fill-none stroke-ink-faint" strokeWidth={1} strokeDasharray="4 3" />
    </g>
  );
}

/* ───────── 겉넓이: 같은 두 평면 사이의 띠 ───────── */

function SurfaceScene({ r, z1, z2 }: { r: number; z1: number; z2: number }) {
  return (
    <Stage xMin={-4.4} xMax={4.4} yMin={-1.7} yMax={1.7} maxHeight={300} label="구와 원기둥에서 같은 두 평면 사이의 띠">
      <BandPair r={r} z1={z1} z2={z2} />
    </Stage>
  );
}

function BandPair({ r, z1, z2 }: { r: number; z1: number; z2: number }) {
  const s = useStage();
  const P = (x: number, y: number, z: number, dx: number): Vec2 => {
    const c = toCam([x, y, z], VIEW);
    return s.toSvg([c[0] + dx, c[1]]);
  };
  const path = (pts: Vec2[]) => pts.map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(2)} ${q[1].toFixed(2)}`).join("") + "Z";
  const N = 32;
  const a = z1 / r, bb = z2 / r; // 반지름 1로 정규화한 높이
  const sx = -2.1, cx = 2.1; // 구, 원기둥의 가운데
  const ring = (rad: number, y: number, dx: number, from = 0, to = 2 * Math.PI) =>
    Array.from({ length: N + 1 }, (_, i) => {
      const t = from + ((to - from) * i) / N;
      return P(rad * Math.cos(t), y, rad * Math.sin(t), dx);
    });
  // 구의 띠(앞쪽): 위 위도선 앞 반 → 오른쪽 옆 → 아래 위도선 앞 반 → 왼쪽 옆
  const rho = (y: number) => Math.sqrt(Math.max(0, 1 - y * y));
  const side = (y0: number, y1: number, sign: 1 | -1, dx: number) =>
    Array.from({ length: N + 1 }, (_, i) => {
      const y = y0 + ((y1 - y0) * i) / N;
      return P(sign * rho(y), y, 0, dx);
    });
  const sphereBand = [...ring(rho(bb), bb, sx, Math.PI, 0), ...side(bb, a, 1, sx), ...ring(rho(a), a, sx, 0, Math.PI), ...side(a, bb, -1, sx)];
  const cylBand = [...ring(1, bb, cx, Math.PI, 0), P(1, a, 0, cx), ...ring(1, a, cx, 0, Math.PI), P(-1, bb, 0, cx)];
  const [scx, scy] = P(0, 0, 0, sx);
  const unit = s.unitX;
  const cylOutline = [...ring(1, -1, cx, Math.PI, 0), ...ring(1, 1, cx, 0, -Math.PI)];
  return (
    <g pointerEvents="none">
      {/* 원기둥 */}
      <path d={path(cylOutline)} className="fill-strand-geometry-soft stroke-ink-soft" strokeWidth={1.5} />
      <path d={path(ring(1, 1, cx))} className="fill-surface stroke-ink-soft" strokeWidth={1.5} />
      <path d={path(cylBand)} className="fill-strand-geometry" fillOpacity={0.45} />
      {/* 구 */}
      <circle cx={scx} cy={scy} r={unit} className="fill-gold-soft stroke-ink-soft" strokeWidth={1.5} />
      <path d={path(sphereBand)} className="fill-brand" fillOpacity={0.45} />
      {/* 두 평면 */}
      {[a, bb].map((y, i) => (
        <g key={i}>
          <line x1={P(-1.35, y, 0, sx)[0]} y1={P(0, y, 0, sx)[1]} x2={P(1.35, y, 0, cx)[0]} y2={P(0, y, 0, cx)[1]} className="stroke-brand" strokeWidth={1.2} strokeDasharray="6 4" />
          <path d={path(ring(rho(y), y, sx))} className="fill-none stroke-brand" strokeWidth={1.2} />
          <path d={path(ring(1, y, cx))} className="fill-none stroke-strand-geometry" strokeWidth={1.2} />
        </g>
      ))}
      <text x={scx} y={s.toSvg([0, -1.55])[1]} textAnchor="middle" fontSize={13} className="fill-ink-soft">
        구
      </text>
      <text x={P(0, 0, 0, cx)[0]} y={s.toSvg([0, -1.55])[1]} textAnchor="middle" fontSize={13} className="fill-ink-soft">
        원기둥 (높이 2r)
      </text>
    </g>
  );
}
