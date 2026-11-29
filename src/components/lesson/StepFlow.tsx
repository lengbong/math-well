"use client";
/**
 * 단계 흐름: 한 번에 한 단계에 집중한다.
 * 지난 단계는 접혀 있고 다시 열 수 있다. 앞으로 올 단계는 제목만 흐리게 보인다.
 */
import { useEffect, useRef, useState } from "react";
import type { LessonStep } from "@/content/types";
import { Blocks } from "./Blocks";
import { sfx } from "@/lib/sound";

export function StepFlow({
  steps,
  current,
  done,
  onNext,
}: {
  steps: LessonStep[];
  /** 지금 집중하는 단계 번호(steps.length면 모두 마침) */
  current: number;
  done: string[];
  /** 지금 단계를 마치고 다음으로 */
  onNext: () => void;
}) {
  const [peek, setPeek] = useState<string[]>([]);
  const focusRef = useRef<HTMLHeadingElement>(null);
  const shown = useRef(current);

  // "다음"을 누르면 새 단계 제목으로 초점과 화면을 옮긴다(처음 그릴 때는 그대로)
  useEffect(() => {
    if (shown.current === current) return;
    shown.current = current;
    focusRef.current?.focus({ preventScroll: true });
    focusRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [current]);

  const allDone = current >= steps.length;
  const togglePeek = (id: string) => (sfx.fold(!peek.includes(id)), setPeek((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])));

  return (
    <div>
      <Progress steps={steps} current={current} done={done} />
      <ol className="mt-4 space-y-3">
        {steps.map((s, i) => {
          if (i < current) {
            const open = peek.includes(s.id);
            return (
              <li key={s.id} className="rounded-card border border-line bg-surface">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => togglePeek(s.id)}
                  className="flex min-h-11 w-full items-center gap-3 rounded-card px-4 py-2 text-left text-ink-soft transition hover:bg-sunken focus-visible:outline-2 focus-visible:outline-brand"
                >
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-good-soft text-xs font-bold text-good">✓</span>
                  <span className="flex-1">
                    {i + 1}. {s.title}
                  </span>
                  <span className="text-xs text-ink-faint">{open ? "접기" : "다시 보기"}</span>
                </button>
                {open && (
                  <div className="border-t border-line px-4 py-4">
                    <Blocks blocks={s.blocks} path={s.id} />
                  </div>
                )}
              </li>
            );
          }
          if (i === current) {
            const last = i === steps.length - 1;
            return (
              <li key={s.id} className="rounded-card bg-surface p-4 shadow-card ring-1 ring-brand sm:p-6">
                <p className="text-xs font-semibold text-brand">
                  {i + 1}단계 / {steps.length}
                </p>
                <h3 ref={focusRef} tabIndex={-1} className="mt-1 scroll-mt-24 text-xl font-bold text-ink outline-none sm:text-2xl">
                  {s.title}
                </h3>
                <div className="mt-4">
                  <Blocks blocks={s.blocks} path={s.id} />
                </div>
                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    onClick={onNext}
                    className="min-h-11 rounded-full bg-brand px-6 font-semibold text-surface transition hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                  >
                    {last ? "단계 모두 마치기 ✓" : "다음 단계 →"}
                  </button>
                </div>
              </li>
            );
          }
          return (
            <li key={s.id} className="flex items-center gap-3 rounded-card border border-dashed border-line px-4 py-2.5 text-ink-faint">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-sunken text-xs tabular-nums">{i + 1}</span>
              {s.title}
            </li>
          );
        })}
      </ol>
      {allDone && (
        <p className="mt-4 rounded-card bg-good-soft px-4 py-3 text-sm text-ink" role="status">
          단계를 모두 마쳤어요. 궁금한 게 남았다면 아래 <b>왜?</b>로 파고들고, <b>도전 과제</b>로 확인해 봐요.
        </p>
      )}
    </div>
  );
}

function Progress({ steps, current, done }: { steps: LessonStep[]; current: number; done: string[] }) {
  const n = steps.filter((s) => done.includes(s.id)).length;
  return (
    <div className="flex items-center gap-3" aria-label={`단계 ${steps.length}개 중 ${n}개 마침`}>
      <div className="flex flex-1 gap-1">
        {steps.map((s, i) => (
          <span
            key={s.id}
            className={`h-1.5 flex-1 rounded-full transition-colors ${done.includes(s.id) ? "bg-brand" : i === current ? "bg-brand-soft ring-1 ring-brand" : "bg-sunken"}`}
          />
        ))}
      </div>
      <span className="text-xs tabular-nums text-ink-soft">
        {n}/{steps.length}
      </span>
    </div>
  );
}
