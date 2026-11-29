"use client";
/**
 * 어느 쪽에서 볼까: 원기둥·원뿔·구를 앞에서부터 위에서까지 보는 방향을 바꿔 가며 본다.
 * 주황 테두리 = 그 방향에서 본 모양(그림자 같은 겉모양). 앞에서 보면 직사각형·삼각형·원,
 * 위에서 보면 셋 다 원이 된다. 구는 어느 쪽에서 보아도 원이다.
 *
 * 화면: 바닥이 xy 평면, 위가 z. 보는 방향의 높이각 e(0° = 앞, 90° = 위)로 평행 투영: (x, y, z) → (x, z·cos e + y·sin e).
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Segmented, Slider, Stage, WidgetFrame, isLocked, josa, tone, useReportState, useStage, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "어느 쪽에서 볼까",
  description: "원기둥·원뿔·구를 앞에서, 비스듬히, 위에서 보며 보이는 모양을 견줘 봐요.",
  strand: "geometry",
  lab: true,
};

type Solid = "cylinder" | "cone" | "sphere";

export interface E6RoundViewsParams {
  solid?: Solid;
  /** 고를 수 있는 입체. 기본 셋 다 */
  solids?: Solid[];
  /** 처음 보는 방향(도): 0 = 앞, 90 = 위. 기본 30 */
  elev?: number;
  /** 잠금: "solid", "elev" */
  lock?: boolean | string[];
}

export interface E6RoundViewsState {
  solid: Solid;
  elev: number;
  view: "front" | "top" | "slant";
  /** 앞이나 위에서 본 모양의 이름(비스듬하면 null) */
  shape: string | null;
}

const NAME: Record<Solid, string> = { cylinder: "원기둥", cone: "원뿔", sphere: "구" };
const SHAPE: Record<Solid, { front: string; top: string }> = {
  cylinder: { front: "직사각형", top: "원" },
  cone: { front: "삼각형", top: "원" },
  sphere: { front: "원", top: "원" },
};
const R = 2, H = 5; // 앞에서 본 원기둥이 정사각형처럼 보이지 않게 높이를 지름보다 넉넉히
type P2 = [number, number];

export default function E6RoundViews({ params, onState }: WidgetProps<E6RoundViewsParams, E6RoundViewsState>) {
  const p = withDefaults(params as Record<string, unknown> | undefined, {
    solid: "cylinder" as string,
    solids: ["cylinder", "cone", "sphere"] as Solid[],
    elev: 30,
    lock: false as boolean | string[],
  });
  const ok = (v: unknown): v is Solid => v === "cylinder" || v === "cone" || v === "sphere";
  const [solid, setSolid] = useState<Solid>(ok(p.solid) ? p.solid : "cylinder");
  const [elev, setElev] = useState(Math.max(0, Math.min(90, p.elev)));
  const view: E6RoundViewsState["view"] = elev <= 0 ? "front" : elev >= 90 ? "top" : "slant";
  const shape = view === "slant" ? null : SHAPE[solid][view];
  useReportState(onState, { solid, elev, view, shape });
  const L = (k: string) => isLocked(p.lock, k);
  const list = p.solids.filter(ok);

  return (
    <WidgetFrame
      hint="보는 방향을 앞에서 위로 바꿔 보세요. 주황 테두리가 보이는 모양이에요"
      readout={
        <>
          <Readout label="보는 쪽">{view === "front" ? "앞에서" : view === "top" ? "위에서" : `비스듬히(${elev}°)`}</Readout>
          <Readout label={`${NAME[solid]}의 모양`} tone={shape ? "gold" : "soft"} emphasis={!!shape}>
            {shape ?? "앞이나 위에서 보세요"}
          </Readout>
        </>
      }
      controls={
        <>
          {list.length > 1 && !L("solid") && (
            <Segmented label="입체" value={solid} onChange={setSolid} tone="geometry" options={list.map((v) => ({ value: v, label: NAME[v] }))} />
          )}
          {!L("elev") && (
            <div className="flex w-full flex-wrap items-end gap-3">
              <Slider label="보는 방향" value={elev} onChange={setElev} min={0} max={90} step={5} tone="gold" format={(v) => (v <= 0 ? "앞" : v >= 90 ? "위" : `${v}°`)} />
              <KitButton onClick={() => setElev(0)}>앞에서 보기</KitButton>
              <KitButton onClick={() => setElev(90)}>위에서 보기</KitButton>
            </div>
          )}
        </>
      }
    >
      <Stage xMin={-R - 0.6} xMax={R + 0.6} yMin={-R - 0.4} yMax={Math.hypot(H, R) + 0.3} maxHeight={300} padding={6} label={`${josa(NAME[solid], "을/를")} ${view === "front" ? "앞에서" : view === "top" ? "위에서" : `${elev}도 위에서 비스듬히`} 본 모양`}>
        <Drawing solid={solid} elev={elev} />
      </Stage>
    </WidgetFrame>
  );
}

function Drawing({ solid, elev }: { solid: Solid; elev: number }) {
  const s = useStage();
  const e = (elev * Math.PI) / 180;
  const ce = Math.cos(e), se = Math.sin(e);
  const N = 72;
  const gold = tone("gold"), fn = tone("function");
  const path = (pts: P2[], close = true) => pts.map((v, i) => `${i ? "L" : "M"}${s.sx(v[0])} ${s.sy(v[1])}`).join("") + (close ? "Z" : "");
  /** 높이 z인 수평 원(반지름 r) 위 각 a의 점 */
  const ring = (a: number, z: number, r = R): P2 => [r * Math.cos(a), z * ce + r * Math.sin(a) * se];
  const arc = (a0: number, a1: number, z: number, r = R): P2[] => Array.from({ length: N + 1 }, (_, i) => ring(a0 + ((a1 - a0) * i) / N, z, r));
  const body = (pct: number) => ({ fill: `color-mix(in oklab, var(--color-strand-geometry) ${pct}%, var(--color-surface))` });

  if (solid === "cylinder") {
    const outline = [...arc(Math.PI, 2 * Math.PI, 0), ...arc(0, Math.PI, H)];
    return (
      <g>
        {se > 0.02 && <path d={path(arc(0, Math.PI, 0), false)} className="stroke-ink-faint" strokeWidth={1.2} strokeDasharray="4 4" fill="none" />}
        <path d={path(outline)} style={body(38)} />
        {se > 0.02 && <path d={path(arc(0, 2 * Math.PI, H))} className={`${fn.fillSoft} stroke-ink-soft`} strokeWidth={1.2} />}
        <path d={path(outline)} fill="none" className={gold.stroke} strokeWidth={3.5} strokeLinejoin="round" />
      </g>
    );
  }
  if (solid === "cone") {
    const A: P2 = [0, H * ce];
    const b = R * se;
    const inside = A[1] <= b + 1e-9; // 꼭짓점이 밑면 원 안쪽에 보이면 겉모양은 밑면 원
    let outline: P2[];
    let backArc: P2[] = [];
    if (inside) outline = arc(0, 2 * Math.PI, 0);
    else {
      const a1 = Math.asin(b / A[1]); // 접점(오른쪽), 왼쪽은 π − a1
      outline = [...arc(Math.PI - a1, 2 * Math.PI + a1, 0), A];
      backArc = arc(a1, Math.PI - a1, 0);
    }
    return (
      <g>
        {backArc.length > 0 && se > 0.02 && <path d={path(backArc, false)} className="stroke-ink-faint" strokeWidth={1.2} strokeDasharray="4 4" fill="none" />}
        <path d={path(outline)} style={body(38)} />
        {inside && (
          <>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <path key={i} d={path([A, ring((Math.PI * i) / 3, 0)], false)} className="stroke-ink-faint" strokeWidth={1} fill="none" />
            ))}
          </>
        )}
        <circle cx={s.sx(A[0])} cy={s.sy(A[1])} r={4} className="fill-ink" />
        <path d={path(outline)} fill="none" className={gold.stroke} strokeWidth={3.5} strokeLinejoin="round" />
      </g>
    );
  }
  // 구: 중심 높이 R
  const cy = R * ce;
  const circle = Array.from({ length: N }, (_, i): P2 => [R * Math.cos((2 * Math.PI * i) / N), cy + R * Math.sin((2 * Math.PI * i) / N)]);
  const eq = (a0: number, a1: number) => Array.from({ length: N + 1 }, (_, i): P2 => {
    const a = a0 + ((a1 - a0) * i) / N;
    return [R * Math.cos(a), cy + R * Math.sin(a) * se];
  });
  return (
    <g>
      <path d={path(circle)} style={body(32)} />
      {/* 적도(구의 중심을 지나는 수평 원): 3차원 느낌을 위한 옅은 선 */}
      {se < 0.98 && <path d={path(eq(Math.PI, 2 * Math.PI), false)} className="stroke-ink-faint" strokeWidth={1.2} fill="none" />}
      {se > 0.02 && se < 0.98 && <path d={path(eq(0, Math.PI), false)} className="stroke-ink-faint" strokeWidth={1} strokeDasharray="4 4" fill="none" />}
      <circle cx={s.sx(0)} cy={s.sy(cy)} r={3} className="fill-ink-soft" />
      <path d={path(circle)} fill="none" className={gold.stroke} strokeWidth={3.5} />
    </g>
  );
}
