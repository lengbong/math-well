"use client";
/**
 * 정다면체 꼭짓점 만들기(중1): 한 꼭짓점에 같은 정다각형을 여러 개 모아 보고,
 * 각의 합이 360°보다 작을 때만 접어서 입체의 꼭짓점이 된다는 것을 확인한다.
 * 그래서 가능한 조합은 다섯 가지뿐 → 정다면체는 다섯 가지.
 *
 * params
 * - sides: 정다각형의 변의 수 3~6 (기본 3)
 * - count: 한 꼭짓점에 모이는 면의 수 3~6 (기본 3)
 * - fold: 처음 접힌 정도 0~1 (기본 0)
 * - lock: true 또는 ["sides","count"]
 *
 * onState: { sides, count, angleSum, gap, canFold, fold, folded, solid, found }
 *   (gap = 360 − angleSum, folded = 끝까지 접었는지, solid = 정다면체 이름 또는 null, found = 접어서 찾은 이름들)
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Readout,
  Segmented,
  Slider,
  Stage,
  Stepper,
  Toggle,
  WidgetFrame,
  clamp,
  isLocked,
  useReportState,
  useStage,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";
import {
  ConvexMesh,
  OrbitPad,
  PainterMesh,
  REGULAR_INFO,
  add3,
  dot3,
  mul3,
  regularMesh,
  sub3,
  toCam,
  unit3,
  type PFace,
  type RegularId,
  type V3,
  type View3,
} from "@/widgets/PolyhedronTurntable";

export const meta: WidgetMeta = {
  title: "정다면체 꼭짓점 만들기",
  description: "한 꼭짓점에 정다각형을 모아 접어 보며 정다면체가 왜 다섯 가지뿐인지 확인해요.",
  strand: "geometry",
  lab: true,
};

type Params = { sides?: number; count?: number; fold?: number; lock?: boolean | string[] };

export interface RegularVertexState {
  sides: number;
  count: number;
  angleSum: number;
  gap: number;
  canFold: boolean;
  fold: number;
  folded: boolean;
  solid: string | null;
  found: string[];
}

const POLY_NAME: Record<number, string> = { 3: "정삼각형", 4: "정사각형", 5: "정오각형", 6: "정육각형" };
const COMBO: Record<string, RegularId> = { "3-3": "tetra", "3-4": "octa", "3-5": "icosa", "4-3": "cube", "5-3": "dodeca" };
const ORDER: RegularId[] = ["tetra", "cube", "octa", "dodeca", "icosa"];
const DEG = Math.PI / 180;
const S = 1.45; // 변의 길이(그림 단위)

/** 한 꼭짓점에 모인 면들. psi: 모서리가 아래쪽(−y)과 이루는 각(라디안). 90°면 평평하다. */
function cornerFaces(n: number, k: number, t: number): { faces: V3[][]; delta: number } {
  const a = ((n - 2) * Math.PI) / n; // 정다각형의 한 내각
  const sum = k * a;
  let psi = Math.PI / 2;
  if (sum < 2 * Math.PI - 1e-9 && t > 0) {
    const c2 = Math.cos((2 * Math.PI) / k);
    const cc = (Math.cos(a) - c2) / (1 - c2); // cos²ψ (완전히 접혔을 때)
    const psiC = Math.acos(Math.sqrt(clamp(cc, 0, 1)));
    psi = Math.PI / 2 - t * (Math.PI / 2 - psiC);
  }
  const sp = Math.sin(psi), cp = Math.cos(psi);
  const cd = sp * sp < 1e-9 ? 1 : (Math.cos(a) - cp * cp) / (sp * sp);
  const delta = Math.acos(clamp(cd, -1, 1));
  const a0 = 1.5 * Math.PI - (k * delta) / 2; // 틈이 앞쪽(+z, 화면 아래)에 오게
  const edge = (j: number): V3 => {
    const al = a0 + j * delta;
    return [sp * Math.cos(al), -cp, sp * Math.sin(al)];
  };
  const ext = (2 * Math.PI) / n;
  const local: Vec2[] = [[0, 0]];
  for (let i = 1; i < n; i++) {
    const [x, y] = local[i - 1];
    local.push([x + S * Math.cos((i - 1) * ext), y + S * Math.sin((i - 1) * ext)]);
  }
  const faces: V3[][] = [];
  for (let j = 0; j < k; j++) {
    const u = edge(j);
    const e1 = edge(j + 1);
    const w = unit3(sub3(e1, mul3(u, dot3(e1, u))));
    faces.push(local.map(([x, y]) => add3(mul3(u, x), mul3(w, y))));
  }
  return { faces, delta };
}

export default function RegularPolyhedronVertex({ params, onState }: WidgetProps<Params, RegularVertexState>) {
  const p = withDefaults(params, { sides: 3, count: 3, fold: 0, lock: false as boolean | string[] });
  const [n, setN] = useState(clamp(Math.round(p.sides), 3, 6));
  const [k, setK] = useState(clamp(Math.round(p.count), 3, 6));
  const [fold, setFold] = useState(clamp(p.fold, 0, 1));
  const [yaw, setYaw] = useState(0);
  const [whole, setWhole] = useState(false);
  const [wholeView, setWholeView] = useState<View3>({ yaw: 20, pitch: 20 });
  const [found, setFound] = useState<RegularId[]>([]);

  const angle = ((n - 2) * 180) / n;
  const sum = angle * k;
  const gap = 360 - sum;
  const canFold = gap > 1e-9;
  const id = COMBO[`${n}-${k}`] ?? null;
  const t = canFold ? fold : 0;
  const folded = canFold && t >= 0.999;
  const showWhole = whole && !!id;

  const setFoldAndRecord = (v: number) => {
    setFold(v);
    if (v >= 0.999 && id && !found.includes(id)) setFound((f) => [...f, id]);
  };
  const changeN = (v: number) => {
    setN(v);
    setFold(0);
    setWhole(false);
  };
  const changeK = (v: number) => {
    setK(v);
    setFold(0);
    setWhole(false);
  };

  useReportState(onState, {
    sides: n,
    count: k,
    angleSum: sum,
    gap,
    canFold,
    fold: t,
    folded,
    solid: id ? REGULAR_INFO[id].name : null,
    found: ORDER.filter((r) => found.includes(r)).map((r) => REGULAR_INFO[r].name),
  });

  const view: View3 = { yaw, pitch: 90 - 58 * t };
  const { faces } = cornerFaces(n, k, t);
  const pfaces: PFace[] = faces.map((pts, j) => ({ pts, edges: true, color: j % 2 ? "--color-strand-geometry" : "--color-strand-function", strength: 0.9 }));
  const lockN = isLocked(p.lock, "sides");
  const lockK = isLocked(p.lock, "count");

  const status = !canFold
    ? gap === 0
      ? "틈이 없어 평평해요. 접을 수 없으니 꼭짓점이 생기지 않아요."
      : `${-gap}°만큼 겹쳐요. 이렇게는 꼭짓점을 만들 수 없어요.`
    : folded
      ? id
        ? `꼭짓점 완성! 이렇게 모이는 정다면체는 ${REGULAR_INFO[id].name}예요.`
        : "꼭짓점 완성!"
      : `${gap}°의 틈이 남아요. 접기를 끌어 틈을 닫아 보세요.`;

  return (
    <WidgetFrame
      hint={showWhole ? "그림을 좌우로 끌면 돌아가요" : canFold ? "접기 슬라이더를 끝까지 끌어 보세요" : undefined}
      readout={
        <>
          <Readout label="한 꼭짓점의 각의 합" tone={canFold ? "geometry" : "bad"} emphasis>
            {angle}° × {k} = {sum}°
          </Readout>
          <Readout label={gap >= 0 ? "남는 틈" : "겹침"} tone={canFold ? "good" : "bad"}>
            {Math.abs(gap)}°
          </Readout>
        </>
      }
      controls={
        <>
          {!lockN && (
            <Segmented label="면의 모양" value={n} onChange={changeN} tone="geometry" options={[3, 4, 5, 6].map((v) => ({ value: v, label: POLY_NAME[v] }))} />
          )}
          {!lockK && <Stepper label="한 꼭짓점에 모이는 면" value={k} onChange={changeK} min={3} max={6} unit="개" tone="geometry" />}
          <Slider label="접기" value={t} onChange={setFoldAndRecord} min={0} max={1} step={0.05} disabled={!canFold || showWhole} format={(v) => `${Math.round(v * 100)}%`} tone="geometry" />
          {id && <Toggle label="완성된 정다면체 보기" checked={whole} onChange={setWhole} tone="geometry" />}
        </>
      }
      footer={
        <div className="grid gap-2">
          <p className={canFold ? "text-ink" : "text-bad"} aria-live="polite">
            {status}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-ink-faint">접어서 찾은 정다면체</span>
            {ORDER.map((r) => (
              <span
                key={r}
                className={`rounded-full px-2.5 py-1 text-xs ${found.includes(r) ? "bg-strand-geometry-soft font-semibold text-strand-geometry" : "bg-sunken text-ink-faint"}`}
              >
                {found.includes(r) ? REGULAR_INFO[r].name : "?"}
              </span>
            ))}
            <span className="text-xs text-ink-faint">{found.length}/5</span>
          </div>
        </div>
      }
    >
      <Stage xMin={-3.4} xMax={3.4} yMin={-3.2} yMax={3.2} maxHeight={360} label={`${POLY_NAME[n]} ${k}개를 한 꼭짓점에 모은 그림`}>
        {showWhole && id ? (
          <>
            <OrbitPad view={wholeView} onChange={setWholeView} />
            <ConvexMesh {...regularMesh(id, 2.4)} view={wholeView} />
          </>
        ) : (
          <>
            <OrbitPad view={view} onChange={(v) => setYaw(v.yaw)} label="꼭짓점 돌려 보기" />
            <g opacity={canFold ? 1 : 0.85}>
              <PainterMesh faces={pfaces} view={view} />
            </g>
            {t < 0.02 && <GapWedge gap={gap} sum={sum} view={view} />}
            <VertexDot view={view} />
          </>
        )}
      </Stage>
    </WidgetFrame>
  );
}

/** 평평할 때 틈(초록)이나 겹침(빨강)을 부채꼴로 표시 */
function GapWedge({ gap, sum, view }: { gap: number; sum: number; view: View3 }) {
  const s = useStage();
  if (Math.abs(gap) < 1e-9) return null;
  const a0 = 1.5 * Math.PI - (sum * DEG) / 2; // 첫 모서리
  const r = 0.75;
  // 틈: 마지막 모서리(a0 + sum)부터 첫 모서리(a0 + 360)까지 / 겹침: 첫 모서리부터 a0 + (sum − 360)까지
  const from = gap > 0 ? a0 + sum * DEG : a0;
  const to = gap > 0 ? a0 + 2 * Math.PI : a0 + (sum - 360) * DEG;
  const steps = 24;
  const pts: Vec2[] = [s.toSvg([0, 0])];
  for (let i = 0; i <= steps; i++) {
    const al = from + ((to - from) * i) / steps;
    const c = toCam([r * Math.cos(al), 0, r * Math.sin(al)], view);
    pts.push(s.toSvg([c[0], c[1]]));
  }
  const mid = (from + to) / 2;
  const lc = toCam([(r + 0.55) * Math.cos(mid), 0, (r + 0.55) * Math.sin(mid)], view);
  const [lx, ly] = s.toSvg([lc[0], lc[1]]);
  const good = gap > 0;
  return (
    <g pointerEvents="none">
      <path d={pts.map((q, i) => `${i ? "L" : "M"}${q[0]} ${q[1]}`).join("") + "Z"} className={good ? "fill-good stroke-good" : "fill-bad stroke-bad"} fillOpacity={0.25} strokeWidth={1.5} />
      <text x={lx} y={ly + 4} textAnchor="middle" fontSize={13} fontWeight={600} className={`${good ? "fill-good" : "fill-bad"} stroke-surface`} strokeWidth={3.5} paintOrder="stroke">
        {good ? `틈 ${gap}°` : `겹침 ${-gap}°`}
      </text>
    </g>
  );
}

function VertexDot({ view }: { view: View3 }) {
  const s = useStage();
  const c = toCam([0, 0, 0], view);
  const [x, y] = s.toSvg([c[0], c[1]]);
  return <circle cx={x} cy={y} r={5} className="fill-ink stroke-surface" strokeWidth={2} pointerEvents="none" />;
}
