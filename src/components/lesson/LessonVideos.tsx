"use client";
/**
 * 함께 볼 영상. 레슨만으로 이해가 안 될 때 다른 선생님의 설명을 유튜브로 듣는다.
 * 누르기 전에는 유튜브에서 아무것도 받지 않는다(썸네일도 두지 않는다). 한 번에 하나만 열린다.
 */
import { useState } from "react";
import type { LessonVideo } from "@/content/types";

/** 쿠키를 남기지 않는 주소로, 끝난 뒤 추천은 같은 채널 것만 */
const embedUrl = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1&hl=ko`;
const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
const searchUrl = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

const LINK =
  "inline-flex min-h-11 items-center rounded-full px-3 text-sm text-ink-soft underline underline-offset-2 hover:text-brand-deep focus-visible:outline-2 focus-visible:outline-brand";

export function LessonVideos({ videos, query }: { videos: LessonVideo[]; /** 더 찾아볼 때의 검색어 */ query: string }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <>
      <ul className="space-y-2">
        {videos.map((v) => {
          const on = open === v.id;
          const panelId = `video-${v.id}`;
          return (
            <li key={v.id} className="overflow-hidden rounded-card border border-line bg-surface">
              <button
                type="button"
                aria-expanded={on}
                aria-controls={panelId}
                onClick={() => setOpen(on ? null : v.id)}
                className="flex min-h-11 w-full items-center gap-3 px-3 py-2.5 text-left transition hover:bg-sunken focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-deep" aria-hidden>
                  <svg viewBox="0 0 24 24" className="size-5" fill="currentColor">
                    {on ? <path d="M6 6h12v12H6z" /> : <path d="M8 5v14l11-7z" />}
                  </svg>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 font-medium wrap-break-word text-ink">{v.title}</span>
                  <span className="mt-0.5 block text-sm text-ink-soft">
                    {v.channel} · {Math.max(1, Math.round(v.seconds / 60))}분
                  </span>
                </span>
                {on && <span className="shrink-0 text-sm text-ink-soft">닫기</span>}
              </button>
              {on && (
                <div id={panelId} className="border-t border-line">
                  <iframe
                    className="block aspect-video w-full bg-sunken"
                    src={embedUrl(v.id)}
                    title={`영상: ${v.title}`}
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                    // 유튜브는 어느 사이트에서 트는지 모르면 재생하지 않는다(오류 153)
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                  <a href={watchUrl(v.id)} target="_blank" rel="noopener" className={LINK}>
                    재생이 안 되면 유튜브에서 보기 ↗
                  </a>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <a href={searchUrl(query)} target="_blank" rel="noopener" className={`mt-1 ${LINK}`}>
        유튜브에서 더 찾아보기 ↗
      </a>
    </>
  );
}
