"use client";
/**
 * 원기둥 펼치기: 원기둥의 옆면을 한 모선을 따라 잘라 펴고, 두 밑면을 위아래로 젖혀 전개도를 만든다.
 *
 * 옆면: 뒤쪽 모선(0, r)을 고정하고 휘어진 정도 κ = (1 − t)/r 로 둔다. 고정선에서 둘레를 따라 잰 길이 s인 점은
 *   x = sin(κs)/κ,  y = r − (1 − cos(κs))/κ    (t = 0이면 원, t = 1이면 평면 y = r 위의 x = s)
 * 그래서 펴는 동안 옆면의 가로 길이(둘레)는 늘 2·π·r로 그대로다.
 * 밑면: 고정선 위·아래 끝에서 x축과 나란한 접선을 경첩으로 t·90° 젖힌다.
 * 화면: 평행 투영(위에서 비스듬히). 좌우로 끌면 돌아간다.
 */
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  KitButton,
  Readout,
  Slider,
  Stage,
  WidgetFrame,
  clamp,
  fmtNum,
  isLocked,
  tone,
  useReducedMotion,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "원기둥 펼치기",
  description: "원기둥의 옆면을 펴고 밑면을 젖혀 전개도를 만들며, 옆면의 가로가 무엇과 같은지 봐요.",
  strand: "geometry",
  lab: true,
};

export interface CylinderUnrollerParams {
  /** 밑면의 반지름(cm). 기본 2 */
  radius?: number;
  /** 높이(cm). 기본 4 */
  height?: number;
  minRadius?: number;
  maxRadius?: number;
  maxHeight?: number;
  /** 슬라이더 간격. 기본 0.5 */
  step?: number;
  /** 처음 펼친 정도 0..1. 기본 0 */
  unroll?: number;
  /** 원주율로 쓸 수. 기본 3.14 */
  pi?: number;
  /** 다 폈을 때 길이 표시. 기본 true */
  labels?: boolean;
  /** 잠금: "radius", "height", "unroll" */
  lock?: boolean | string[];
}

export interface CylinderUnrollerState {
  radius: number;
  height: number;
  unroll: number;
  /** 옆면(직사각형)의 가로 = 지름 × pi */
  sideWidth: number;
  /** 옆면의 세로 = 높이 */
  sideHeight: number;
}

type V3 = [number, number, number];
const N = 48;
/** 옆면 띠의 색: 기하 갈래 색을 바탕색과 섞어 밝기를 낸다(불투명이라 뒤가 비치지 않는다) */
const shadeFill = (shade: number) => `color-mix(in oklab, var(--color-strand-geometry) ${Math.round(28 + 40 * clamp(shade, 0, 1))}%, var(--color-surface))`;

function projector(yaw: number, elev: number) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), ce = Math.cos(elev), se = Math.sin(elev);
  return (p: V3): V3 => {
    const x1 = p[0] * cy - p[1] * sy;
    const y1 = p[0] * sy + p[1] * cy;
    return [x1, p[2] * ce + y1 * se, y1 * ce - p[2] * se];
  };
}

export default function CylinderUnroller({ params, onState }: WidgetProps<CylinderUnrollerParams, CylinderUnrollerState>) {
  const p = withDefaults(params as Record<string, unknown> | undefined, {
    radius: 2,
    height: 4,
    minRadius: 1,
    maxRadius: 4,
    maxHeight: 6,
    step: 0.5,
    unroll: 0,
    pi: 3.14,
    labels: true,
    lock: false as boolean | string[],
  });
  const [r, setR] = useState(clamp(p.radius, p.minRadius, p.maxRadius));
  const [h, setH] = useState(clamp(p.height, 1, p.maxHeight));
  const [t, setT] = useState(clamp(p.unroll, 0, 1));
  const [yaw, setYaw] = useState(0);
  const reduced = useReducedMotion();
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const sideWidth = Math.round(2 * r * p.pi * 1e6) / 1e6;
  useReportState(onState, { radius: r, height: h, unroll: Math.round(t * 1000) / 1000, sideWidth, sideHeight: h });

  const stop = () => cancelAnimationFrame(raf.current);
  const animateTo = (target: number) => {
    stop();
    if (reduced) return setT(target);
    const from = t;
    const t0 = performance.now();
    const dur = 1500 * Math.abs(target - from) + 1;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      setT(from + (target - from) * (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2));
      if (k < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  const W = Math.PI * r * 1.04 + 1.7;
  const done = t > 0.98;
  const L = (k: string) => isLocked(p.lock, k);

  return (
    <WidgetFrame
      hint="펼치기 슬라이더를 움직여 보세요. 그림을 좌우로 끌면 돌아가요"
      readout={
        <>
          <Readout label="반지름">{fmtNum(r)} cm</Readout>
          <Readout label="높이">{fmtNum(h)} cm</Readout>
          {done && p.labels && (
            <Readout label="옆면의 가로 = 원주" tone="function" emphasis>
              {fmtNum(2 * r)} × {p.pi} = {fmtNum(sideWidth, { digits: 4 })} cm
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!L("unroll") && (
            <div className="flex w-full flex-wrap items-end gap-3">
              <Slider label="펼치기" value={t} onChange={(v) => (stop(), setT(v))} min={0} max={1} step={0.01} tone="gold" format={(v) => `${Math.round(v * 100)}%`} />
              <KitButton onClick={() => animateTo(t > 0.5 ? 0 : 1)}>{t > 0.5 ? "다시 말기" : "펼치기"}</KitButton>
            </div>
          )}
          {(!L("radius") || !L("height")) && (
            <div className="grid w-full gap-x-6 sm:grid-cols-2">
              {!L("radius") && <Slider label="반지름" value={r} onChange={setR} min={p.minRadius} max={p.maxRadius} step={p.step} unit="cm" tone="function" />}
              {!L("height") && <Slider label="높이" value={h} onChange={setH} min={1} max={p.maxHeight} step={p.step} unit="cm" tone="geometry" />}
            </div>
          )}
        </>
      }
    >
      <Stage xMin={-W} xMax={W} yMin={-2 * r - 0.7} yMax={h + 2 * r + 0.5} maxHeight={380} padding={6} label={`반지름 ${r}센티미터, 높이 ${h}센티미터 원기둥 ${Math.round(t * 100)}퍼센트 펼침`}>
        <Solid r={r} h={h} t={t} yaw={yaw} setYaw={setYaw} labels={p.labels && done} />
      </Stage>
    </WidgetFrame>
  );
}

function Solid({ r, h, t, yaw, setYaw, labels }: { r: number; h: number; t: number; yaw: number; setYaw: (v: number) => void; labels: boolean }) {
  const s = useStage();
  const drag = useRef<{ id: number; x: number; yaw: number } | null>(null);
  const elev = ((24 - 18 * t) * Math.PI) / 180;
  const proj = projector(yaw, elev);
  const k = (1 - t) / r;
  const side = (sArc: number, z: number): V3 => {
    if (k < 1e-6) return [sArc, r, z];
    return [Math.sin(k * sArc) / k, r - (1 - Math.cos(k * sArc)) / k, z];
  };
  const th = (t * Math.PI) / 2;
  const disc = (a: number, top: boolean): V3 => {
    // 경첩 (0, r, z0) 기준: v = (r cos a, r sin a − r, 0) → (vx, vy cosθ, ∓vy sinθ)
    const vx = r * Math.cos(a), vy = r * Math.sin(a) - r;
    const z0 = top ? h : 0;
    return [vx, r + vy * Math.cos(th), z0 + (top ? -vy : vy) * Math.sin(th)];
  };
  const C = 2 * Math.PI * r;

  type Poly = { pts: V3[]; kind: "side" | "top" | "bottom"; shade: number };
  const polys: Poly[] = [];
  for (let i = 0; i < N; i++) {
    const s0 = -C / 2 + (C * i) / N, s1 = -C / 2 + (C * (i + 1)) / N;
    const pts = [side(s0, 0), side(s1, 0), side(s1, h), side(s0, h)];
    // 밝기: 바깥 법선이 화면 쪽을 볼수록 밝게
    const mid = (s0 + s1) / 2;
    const nx = k < 1e-6 ? 0 : Math.sin(k * mid), ny = k < 1e-6 ? 1 : Math.cos(k * mid);
    polys.push({ pts, kind: "side", shade: 0.5 + 0.5 * (nx * 0.6 - ny * 0.8) });
  }
  const ring = (top: boolean) => Array.from({ length: N }, (_, i) => disc((2 * Math.PI * i) / N, top));
  polys.push({ pts: ring(true), kind: "top", shade: 1 }, { pts: ring(false), kind: "bottom", shade: 0.6 });

  const pr = polys
    .map((q) => {
      const pp = q.pts.map(proj);
      return { ...q, pp, depth: pp.reduce((a, v) => a + v[2], 0) / pp.length };
    })
    .sort((a, b) => b.depth - a.depth);

  const path = (pp: V3[], close = true) => pp.map((v, i) => `${i ? "L" : "M"}${s.sx(v[0])} ${s.sy(v[1])}`).join("") + (close ? "Z" : "");
  const fn = tone("function"), gold = tone("gold");
  // 옆면 윗모서리(= 원주)와 위 밑면 둘레를 같은 색으로
  const topEdge = Array.from({ length: N + 1 }, (_, i) => proj(side(-C / 2 + (C * i) / N, h)));
  const topRim = [...ring(true), ring(true)[0]].map(proj);
  const seam = [proj(side(-C / 2, 0)), proj(side(-C / 2, h))];

  const onDown = (e: RPointerEvent<SVGGElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    drag.current = { id: e.pointerId, x: e.clientX, yaw };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* 무시 */
    }
  };
  const onMove = (e: RPointerEvent<SVGGElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    setYaw(clamp(d.yaw - (e.clientX - d.x) * 0.01, -1.2, 1.2));
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") setYaw(clamp(yaw + 0.15, -1.2, 1.2));
    else if (e.key === "ArrowRight") setYaw(clamp(yaw - 0.15, -1.2, 1.2));
    else return;
    e.preventDefault();
  };

  // 길이 표시 위치(다 폈을 때, 평면 y = r)
  const lab = (x: number, z: number) => proj([x, r, z]);
  const wl = lab(C / 2, 0);
  const hl = lab(C / 2, h / 2);

  return (
    <g
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      tabIndex={0}
      role="slider"
      aria-label="원기둥 돌려 보기(왼쪽·오른쪽 화살표)"
      aria-valuenow={Math.round((yaw * 180) / Math.PI)}
      aria-valuemin={-69}
      aria-valuemax={69}
      onKeyDown={onKey}
      className="cursor-grab outline-none"
      style={{ touchAction: "pan-y" }}
    >
      <rect x={0} y={0} width={s.width} height={s.height} fill="transparent" />
      {pr.map((q, i) =>
        q.kind === "side" ? (
          <path key={i} d={path(q.pp)} style={{ fill: shadeFill(q.shade), stroke: shadeFill(q.shade) }} strokeWidth={0.8} strokeLinejoin="round" />
        ) : (
          <path key={i} d={path(q.pp)} className={`${fn.fillSoft} stroke-ink-soft`} fillOpacity={0.95} strokeWidth={1} />
        ),
      )}
      {/* 원주 짝: 옆면 윗모서리 ↔ 위 밑면 둘레 */}
      <path d={path(topEdge, false)} fill="none" className={fn.stroke} strokeWidth={3} strokeLinecap="round" />
      <path d={path(topRim, false)} fill="none" className={fn.stroke} strokeWidth={3} strokeLinecap="round" />
      {/* 자른 모선 */}
      {t > 0.01 && t < 0.99 && <path d={path(seam, false)} fill="none" className={gold.stroke} strokeWidth={2} strokeDasharray="5 4" />}
      {labels && (
        <g pointerEvents="none">
          <text x={s.sx(wl[0])} y={s.sy(wl[1]) + 16} textAnchor="end" fontSize={12} className={`${fn.fill} stroke-surface`} strokeWidth={3} paintOrder="stroke">
            가로 = 원주
          </text>
          {/* 오른쪽에 자리가 모자라면(좁은 화면에서 다 펼쳤을 때) 옆면 안쪽에 쓴다 */}
          {(() => {
            const text = `높이 ${fmtNum(h)} cm`;
            const inside = s.sx(hl[0]) + 6 + 26 + text.length * 6 > s.width;
            return (
              <text x={s.sx(hl[0]) + (inside ? -6 : 6)} y={s.sy(hl[1]) + 4} textAnchor={inside ? "end" : "start"} fontSize={12} className="fill-ink stroke-surface" strokeWidth={3} paintOrder="stroke">
                {text}
              </text>
            );
          })()}
        </g>
      )}
    </g>
  );
}
