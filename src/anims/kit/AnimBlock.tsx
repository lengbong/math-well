"use client";
/** (임시 구현 — anim kit가 플레이어로 바꾼다) 레슨 본문의 움직이는 그림 블록 */
import { useAnimation } from "@/widgets/kit";
import { Md } from "@/components/common/Md";
import { animSize, useAnimModule } from "./load";

export function AnimBlock({ anim, params, caption }: { anim: string; params?: Record<string, unknown>; caption?: string }) {
  const mod = useAnimModule(anim);
  const duration = mod?.meta.duration ?? 1;
  const a = useAnimation({ duration });
  if (mod === null) return <div className="rounded-card border border-dashed border-line p-6 text-sm text-ink-faint">그림 “{anim}”을 찾지 못했어요.</div>;
  if (!mod) return <div className="h-56 animate-pulse rounded-card bg-sunken" aria-label="불러오는 중" />;
  const [w, h] = animSize(mod);
  const Scene = mod.default;
  const chapter = [...mod.meta.chapters].reverse().find((c) => c.at <= a.t);
  return (
    <figure className="my-4" data-anim-player={anim}>
      <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={mod.meta.title} className="block h-auto w-full rounded-card bg-surface">
        <Scene t={a.t} params={params} />
      </svg>
      <div className="mt-2 flex items-center gap-3">
        <button type="button" onClick={a.toggle} aria-label={a.playing ? "일시정지" : "재생"} className="grid size-11 place-items-center rounded-full bg-brand text-surface">
          {a.playing ? "❚❚" : "▶"}
        </button>
        {chapter && <Md className="text-sm text-ink">{chapter.caption}</Md>}
      </div>
      {caption && (
        <figcaption className="mt-2 text-center text-sm text-ink-soft">
          <Md>{caption}</Md>
        </figcaption>
      )}
    </figure>
  );
}
