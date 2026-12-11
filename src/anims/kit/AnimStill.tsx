"use client";
import { animSize, stillTime, useAnimModule } from "./load";

/** 움직이는 그림의 한 장면을 정지 그림으로(만화 소품·한 장 정리 카드) */
export function AnimStill({
  anim,
  t,
  params,
  className,
  label,
}: {
  anim: string;
  t?: number;
  params?: Record<string, unknown>;
  className?: string;
  /** 화면 낭독기용(기본: meta.title) */
  label?: string;
}) {
  const mod = useAnimModule(anim);
  if (mod === null) return <div className="rounded-card border border-dashed border-line p-4 text-sm text-ink-faint">그림 “{anim}”을 찾지 못했어요.</div>;
  if (!mod) return <div className={`aspect-[16/10] animate-pulse rounded-card bg-sunken ${className ?? ""}`} aria-label="불러오는 중" />;
  const [w, h] = animSize(mod);
  const Scene = mod.default;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label ?? mod.meta.title} className={className ?? "block h-auto w-full"}>
      <Scene t={t ?? stillTime(mod)} params={params} />
    </svg>
  );
}
