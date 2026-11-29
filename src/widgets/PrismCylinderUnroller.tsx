"use client";
/**
 * 기둥 펼치고 쌓기(중1 기둥의 겉넓이와 부피).
 * - 펼치기: 각기둥·원기둥의 옆면을 펼치면 가로가 '밑면의 둘레', 세로가 '높이'인 직사각형이 된다.
 *   옆면 띠의 아래 변(= 밑면의 둘레)을 파란 선으로 칠해, 둘레가 곧게 펴지는 것을 보여 준다.
 * - 쌓기: 밑면을 높이 1씩 쌓아 올리면 부피 = (밑넓이) × (높이).
 *
 * params
 * - base: "rect" | "tri" | "circle" (기본 "rect"). tri는 세 변이 3, 4, 5인 직각삼각형
 * - bases: 고를 수 있는 밑면(기본 전부)
 * - a, b: 직사각형 밑면의 가로·세로(1~6, 기본 3, 2), r: 원의 반지름(1~4, 기본 2), h: 높이(1~8, 기본 4)
 * - mode: "net" | "stack" (기본 "net"), modes: 고를 수 있는 모드(기본 둘 다)
 * - unfold: 처음 펼친 정도 0~1(기본 0)
 * - lock: true 또는 ["a","b","r","h","base"]
 *
 * onState: { base, a, b, r, h, mode, unfold, layers, baseArea, perimeter, lateral, surface, volume, pi }
 *   pi = true면 baseArea·perimeter·lateral·surface·volume은 π의 계수(원기둥)
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Label,
  Readout,
  Segmented,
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
import { ConvexMesh, OrbitPad, PainterMesh, newell, prismMesh, toCam, type PFace, type V3, type View3 } from "@/widgets/PolyhedronTurntable";

export const meta: WidgetMeta = {
  title: "기둥 펼치고 쌓기",
  description: "각기둥·원기둥의 옆면을 펼쳐 겉넓이를, 밑면을 한 층씩 쌓아 부피를 구하는 방법을 찾아요.",
  strand: "geometry",
  lab: true,
};

type BaseId = "rect" | "tri" | "circle";
type Mode = "net" | "stack";
type Params = {
  base?: BaseId;
  bases?: BaseId[];
  a?: number;
  b?: number;
  r?: number;
  h?: number;
  mode?: Mode;
  modes?: Mode[];
  unfold?: number;
  lock?: boolean | string[];
};

export interface PrismCylinderState {
  base: BaseId;
  a: number;
  b: number;
  r: number;
  h: number;
  mode: Mode;
  unfold: number;
  layers: number;
  baseArea: number;
  perimeter: number;
  lateral: number;
  surface: number;
  volume: number;
  /** true면 넓이·둘레·부피 값은 π의 계수 */
  pi: boolean;
}

const BASE_LABEL: Record<BaseId, string> = { rect: "사각기둥", tri: "삼각기둥", circle: "원기둥" };
const NC = 48;

/** 밑면 점들(xz). 첫 변이 앞쪽(+z)에서 +x 방향으로 놓인다. */
function basePoints(base: BaseId, a: number, b: number, r: number): Vec2[] {
  if (base === "rect")
    return [
      [-a / 2, b / 2],
      [a / 2, b / 2],
      [a / 2, -b / 2],
      [-a / 2, -b / 2],
    ];
  if (base === "tri")
    return [
      [-1.5, 2],
      [1.5, 2],
      [-1.5, -2],
    ];
  return Array.from({ length: NC }, (_, i) => {
    const ph = -Math.PI / NC + (2 * Math.PI * i) / NC;
    return [r * Math.sin(ph), r * Math.cos(ph)] as Vec2;
  });
}

/** 펼치기: 옆면 띠와 두 밑면(첫 옆면의 위·아래 변에 붙어 90°·t 만큼 젖혀짐) */
function netFaces(B: Vec2[], h: number, t: number, smooth: boolean): PFace[] {
  const n = B.length;
  const L = B.map((p, i) => Math.hypot(B[(i + 1) % n][0] - p[0], B[(i + 1) % n][1] - p[1]));
  const dir = B.map((p, i) => {
    const q = B[(i + 1) % n];
    return [(q[0] - p[0]) / L[i], (q[1] - p[1]) / L[i]] as Vec2;
  });
  const turn = dir.map((d, i) => {
    const e = dir[(i + 1) % n];
    return Math.atan2(d[0] * e[1] - d[1] * e[0], d[0] * e[0] + d[1] * e[1]);
  });
  const Q: Vec2[] = [B[0]];
  let d = dir[0];
  for (let i = 0; i < n; i++) {
    Q.push([Q[i][0] + L[i] * d[0], Q[i][1] + L[i] * d[1]]);
    const a = turn[i] * (1 - t);
    d = [d[0] * Math.cos(a) - d[1] * Math.sin(a), d[0] * Math.sin(a) + d[1] * Math.cos(a)];
  }
  const y0 = -h / 2, y1 = h / 2;
  const faces: PFace[] = [];
  const open = t > 0.001;
  for (let i = 0; i < n; i++) {
    const p = Q[i], q = Q[i + 1];
    faces.push({
      pts: [
        [p[0], y0, p[1]],
        [q[0], y0, q[1]],
        [q[0], y1, q[1]],
        [p[0], y1, p[1]],
      ],
      edges: [true, smooth ? open && i === n - 1 : true, true, smooth ? open && i === 0 : true],
    });
  }
  // 밑면: 첫 변(B0→B1) 둘레로 젖힌다
  const e = dir[0];
  const c = B.reduce((s, v) => [s[0] + v[0] / n, s[1] + v[1] / n], [0, 0]);
  let nin: Vec2 = [-e[1], e[0]];
  if ((c[0] - B[0][0]) * nin[0] + (c[1] - B[0][1]) * nin[1] < 0) nin = [e[1], -e[0]];
  const th = (Math.PI / 2) * t;
  const flap = (y: number, sign: 1 | -1): V3[] =>
    B.map(([x, z]) => {
      const rx = x - B[0][0], rz = z - B[0][1];
      const u = rx * e[0] + rz * e[1];
      const w = rx * nin[0] + rz * nin[1];
      return [B[0][0] + u * e[0] + w * Math.cos(th) * nin[0], y + sign * w * Math.sin(th), B[0][1] + u * e[1] + w * Math.cos(th) * nin[1]];
    });
  faces.push({ pts: flap(y0, -1), color: "--color-gold", edges: true, bias: 0.001 });
  faces.push({ pts: flap(y1, 1), color: "--color-gold", edges: true, bias: 0.001 });
  return faces;
}

function stackFaces(B: Vec2[], h: number, layers: number, smooth: boolean): PFace[] {
  const faces: PFace[] = [];
  const n = B.length;
  const y0 = -h / 2;
  const full = Math.floor(layers + 1e-9);
  const parts: [number, number][] = [];
  for (let k = 0; k < full; k++) parts.push([y0 + k, y0 + k + 1]);
  if (layers - full > 1e-6) parts.push([y0 + full, y0 + layers]);
  parts.forEach(([ya, yb]) => {
    for (let i = 0; i < n; i++) {
      const p = B[i], q = B[(i + 1) % n];
      faces.push({
        pts: [
          [p[0], ya, p[1]],
          [q[0], ya, q[1]],
          [q[0], yb, q[1]],
          [p[0], yb, p[1]],
        ],
        color: "--color-brand",
        edges: [true, !smooth, true, !smooth],
        strength: 0.9,
      });
    }
    faces.push({ pts: B.map(([x, z]) => [x, yb, z] as V3), color: "--color-brand", edges: true, strength: 0.9 });
    faces.push({ pts: B.map(([x, z]) => [x, ya, z] as V3), color: "--color-brand", edges: true, strength: 0.9 });
  });
  return faces;
}

export default function PrismCylinderUnroller({ params, onState }: WidgetProps<Params, PrismCylinderState>) {
  const p = withDefaults(params, {
    base: "rect" as string,
    bases: ["rect", "tri", "circle"] as string[],
    a: 3,
    b: 2,
    r: 2,
    h: 4,
    mode: "net" as string,
    modes: ["net", "stack"] as string[],
    unfold: 0,
    lock: false as boolean | string[],
  });
  const bases = (p.bases as BaseId[]).filter((x) => x in BASE_LABEL);
  const modes = (p.modes as Mode[]).filter((x) => x === "net" || x === "stack");
  const [base, setBase] = useState<BaseId>((p.base as BaseId) in BASE_LABEL ? (p.base as BaseId) : "rect");
  const [a, setA] = useState(clamp(Math.round(p.a), 1, 6));
  const [b, setB] = useState(clamp(Math.round(p.b), 1, 6));
  const [r, setR] = useState(clamp(Math.round(p.r), 1, 4));
  const [h, setH] = useState(clamp(Math.round(p.h), 1, 8));
  const [mode, setMode] = useState<Mode>(p.mode === "stack" ? "stack" : "net");
  const [unfold, setUnfold] = useState(clamp(p.unfold, 0, 1));
  const [layers, setLayers] = useState(0);
  const [view, setView] = useState<View3>({ yaw: -28, pitch: 24 });

  const pi = base === "circle";
  // 값(원기둥은 π의 계수)
  const baseArea = base === "rect" ? a * b : base === "tri" ? 6 : r * r;
  const perimeter = base === "rect" ? 2 * (a + b) : base === "tri" ? 12 : 2 * r;
  const lateral = perimeter * h;
  const surface = 2 * baseArea + lateral;
  const L = Math.min(layers, h);
  const volume = baseArea * h;

  useReportState(onState, { base, a, b, r, h, mode, unfold, layers: L, baseArea, perimeter, lateral, surface, volume, pi });

  const B = basePoints(base, a, b, r);
  const smooth = base === "circle";

  // 화면 맞춤: 펼치기는 지금 모양과 다 펼친 모양을 모두 담도록, 쌓기는 가장 큰 기둥에 맞춘 고정 눈금
  const faces = mode === "net" ? netFaces(B, h, unfold, smooth) : stackFaces(B, h, L, smooth);
  const container = mode === "stack" ? prismMesh(B, -h / 2, h / 2) : null;
  const fitPts = mode === "net" ? [...faces, ...netFaces(B, h, 1, smooth), ...netFaces(B, h, 0, smooth)].flatMap((f) => f.pts) : container!.verts;
  const cam = fitPts.map((q) => toCam(q, view));
  const xs = cam.map((c) => c[0]), ys = cam.map((c) => c[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = mode === "net" ? Math.min(9.2 / (x1 - x0 || 1), 6.2 / (y1 - y0 || 1), 0.9) : Math.min(6 / (x1 - x0 || 1), 5.6 / (y1 - y0 || 1), 0.8);
  const offset: Vec2 = [-((x0 + x1) / 2) * scale, -((y0 + y1) / 2) * scale];

  const num = (v: number) => (pi ? (v === 0 ? "0" : `${v === 1 ? "" : fmtNum(v)}\\pi`) : fmtNum(v));
  const lockOf = (k: string) => isLocked(p.lock, k);
  const unit2 = "\\,\\text{cm}^2";
  const unit3 = "\\,\\text{cm}^3";

  return (
    <WidgetFrame
      hint="그림을 좌우로 끌면 돌아가요"
      readout={
        mode === "net" ? (
          <>
            <Readout label="밑넓이" tone="number">
              <Tex>{num(baseArea) + unit2}</Tex>
            </Readout>
            <Readout label="옆넓이 = 파란 둘레 × 높이" tone="geometry">
              <Tex>{`${pi ? `${fmtNum(perimeter)}\\pi` : fmtNum(perimeter)} \\times ${h} = ${num(lateral)}${unit2}`}</Tex>
            </Readout>
            <Readout label="겉넓이 = 밑넓이 × 2 + 옆넓이" tone="brand" emphasis>
              <Tex>{num(surface) + unit2}</Tex>
            </Readout>
          </>
        ) : (
          <>
            <Readout label="밑넓이" tone="number">
              <Tex>{num(baseArea) + unit2}</Tex>
            </Readout>
            <Readout label="쌓은 높이">{fmtNum(L)} cm</Readout>
            <Readout label="쌓은 부피 = 밑넓이 × 쌓은 높이" tone="brand" emphasis>
              <Tex>{`${num(baseArea)} \\times ${fmtNum(L)} = ${num(baseArea * L)}${unit3}`}</Tex>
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
                { value: "net", label: "펼치기 (겉넓이)" },
                { value: "stack", label: "쌓기 (부피)" },
              ]}
            />
          )}
          {bases.length > 1 && !lockOf("base") && (
            <Segmented label="기둥" value={base} onChange={setBase} tone="geometry" options={bases.map((x) => ({ value: x, label: BASE_LABEL[x] }))} />
          )}
          {mode === "net" ? (
            <Slider label="펼치기" value={unfold} onChange={setUnfold} min={0} max={1} step={0.05} format={(v) => `${Math.round(v * 100)}%`} tone="geometry" />
          ) : (
            <Slider label="쌓은 높이" value={L} onChange={setLayers} min={0} max={h} step={0.5} unit="cm" tone="brand" />
          )}
          {base === "rect" && !lockOf("a") && <Slider label="가로" value={a} onChange={setA} min={1} max={6} unit="cm" />}
          {base === "rect" && !lockOf("b") && <Slider label="세로" value={b} onChange={setB} min={1} max={6} unit="cm" />}
          {base === "circle" && !lockOf("r") && <Slider label="밑면의 반지름" value={r} onChange={setR} min={1} max={4} unit="cm" />}
          {!lockOf("h") && (
            <Slider
              label="높이"
              value={h}
              onChange={(v) => {
                setH(v);
                setLayers((x) => Math.min(x, v));
              }}
              min={1}
              max={8}
              unit="cm"
            />
          )}
        </>
      }
      footer={
        base === "tri" ? <span className="text-xs text-ink-faint">밑면은 세 변의 길이가 3 cm, 4 cm, 5 cm인 직각삼각형이에요(밑넓이 6 cm²).</span> : undefined
      }
    >
      <Stage xMin={-5} xMax={5} yMin={-3.4} yMax={3.4} maxHeight={340} label={`${BASE_LABEL[base]} ${mode === "net" ? "전개도" : "부피 쌓기"}`}>
        <OrbitPad view={view} onChange={setView} />
        {container && (
          <ConvexMesh
            verts={container.verts}
            faces={container.faces}
            view={view}
            scale={scale}
            offset={offset}
            glass
            smooth={(fi) => (smooth && fi >= 2 ? "side" : null)}
            edgeWeight={1.3}
          />
        )}
        <PainterMesh faces={faces} view={view} scale={scale} offset={offset} />
        {mode === "net" && <PerimeterLine sides={faces.slice(0, B.length)} view={view} scale={scale} offset={offset} />}
        {mode === "net" && unfold > 0.97 && <NetLabels B={B} h={h} base={base} a={a} b={b} r={r} view={view} scale={scale} offset={offset} />}
      </Stage>
    </WidgetFrame>
  );
}

/** 옆면 띠의 아래 변 = 밑면의 둘레(파란 선). 안쪽 면이 보이는(뒤쪽) 옆면의 아래 변은 가려지므로 점선으로 그린다. */
function PerimeterLine({ sides, view, scale, offset }: { sides: PFace[]; view: View3; scale: number; offset: Vec2 }) {
  const s = useStage();
  const sv = (q: V3) => {
    const c = toCam(q, view);
    const [x, y] = s.toSvg([offset[0] + c[0] * scale, offset[1] + c[1] * scale]);
    return `${x.toFixed(2)} ${y.toFixed(2)}`;
  };
  let solid = "", dashed = "";
  for (const f of sides) {
    const n = newell(f.pts.map((q) => toCam(q, view)));
    const seg = `M${sv(f.pts[0])}L${sv(f.pts[1])}`;
    if (n[2] >= -1e-9) solid += seg;
    else dashed += seg;
  }
  return (
    <g pointerEvents="none" className="fill-none stroke-strand-function" strokeLinecap="round">
      {dashed && <path d={dashed} strokeWidth={2} strokeDasharray="5 4" opacity={0.8} />}
      {solid && <path d={solid} strokeWidth={3.5} />}
    </g>
  );
}

/** 다 펼쳤을 때 치수 레이블 */
function NetLabels({ B, h, base, a, b, r, view, scale, offset }: { B: Vec2[]; h: number; base: BaseId; a: number; b: number; r: number; view: View3; scale: number; offset: Vec2 }) {
  useStage();
  const n = B.length;
  const per = B.reduce((s, p, i) => s + Math.hypot(B[(i + 1) % n][0] - p[0], B[(i + 1) % n][1] - p[1]), 0);
  const d0: Vec2 = (() => {
    const q = B[1];
    const l = Math.hypot(q[0] - B[0][0], q[1] - B[0][1]);
    return [(q[0] - B[0][0]) / l, (q[1] - B[0][1]) / l];
  })();
  const at = (s: number, y: number): Vec2 => {
    const c = toCam([B[0][0] + d0[0] * s, y, B[0][1] + d0[1] * s], view);
    return [offset[0] + c[0] * scale, offset[1] + c[1] * scale];
  };
  const mid = at(per / 2, -h / 2);
  const left = at(0, 0);
  const perText = base === "circle" ? `밑면의 둘레 ${2 * r}π cm` : base === "rect" ? `밑면의 둘레 ${2 * (a + b)} cm` : "밑면의 둘레 12 cm";
  return (
    <>
      <Label x={mid[0]} y={mid[1]} place="s" gap={10} size={13} weight="bold" tone="function">
        {perText}
      </Label>
      <Label x={left[0]} y={left[1]} place="w" gap={10} size={13} weight="bold" tone="geometry">
        {`높이 ${h} cm`}
      </Label>
    </>
  );
}

