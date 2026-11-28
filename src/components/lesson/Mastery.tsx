"use client";
import Link from "next/link";
import type { Concept } from "@/content/types";
import { READY_IDS } from "@/content/lessons/registry.gen";
import { XP } from "@/lib/progress/store";
import { STRAND_STYLE } from "./strand";

/** 익힘 달성 표시. celebrate면 물결이 몇 번 퍼진다(CSS만). */
export function Mastery({ celebrate, nexts }: { celebrate: boolean; nexts: Concept[] }) {
  return (
    <section
      aria-labelledby="mastery-title"
      className={`relative overflow-hidden rounded-card border border-good bg-good-soft p-5 sm:p-6 ${celebrate ? "mw-rise" : ""}`}
      role={celebrate ? "status" : undefined}
    >
      {celebrate && (
        <div className="pointer-events-none absolute -top-16 -right-16 size-56" aria-hidden>
          {[0, 0.45, 0.9].map((d) => (
            <span key={d} className="mw-ripple absolute inset-0 rounded-full border-2 border-good" style={{ animationDelay: `${d}s` }} />
          ))}
        </div>
      )}
      <p className="text-sm font-semibold text-good">{celebrate ? `익혔어요! +${XP.master} XP` : "익힌 개념이에요"}</p>
      <h2 id="mastery-title" className="mt-1 text-xl font-bold text-ink">
        {celebrate ? "우물 하나를 바닥까지 팠어요" : "언제든 다시 와서 만져 봐도 좋아요"}
      </h2>
      {nexts.length > 0 && (
        <>
          <p className="mt-3 text-sm text-ink-soft">이 개념을 딛고 올라가는 다음 개념</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {nexts.map((n) => {
              const ready = READY_IDS.includes(n.id);
              return (
                <Link
                  key={n.id}
                  href={`/concept/${n.id}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-medium text-ink transition hover:border-brand hover:text-brand-deep focus-visible:outline-2 focus-visible:outline-brand"
                >
                  <span className={`size-2 rounded-full ${STRAND_STYLE[n.strand].bg}`} aria-hidden />
                  {n.title}
                  {!ready && <span className="text-xs font-normal text-ink-faint">준비 중</span>}
                  <span aria-hidden>→</span>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
