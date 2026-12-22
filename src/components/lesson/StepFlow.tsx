"use client";
/**
 * 단계 흐름: 한 번에 한 단계에 집중한다.
 * 지난 단계는 접혀 있고 다시 열 수 있다. 앞으로 올 단계는 제목만 흐리게 보인다.
 */
import { useEffect, useRef, useState } from "react";
import type { LessonStep } from "@/content/types";
import { Blocks } from "./Blocks";
import { sfx } from "@/lib/sound";
import { Pago } from "@/story";
import { WRAP_TITLE_ID } from "./LessonWrap";

/** 선생님과 함께 수업 중일 때 선생님이 어디까지 칠판에 꺼냈는지 */
export interface TeacherBoard {
  /** 선생님이 다루는 단계(도입·마무리면 null) */
  step: number | null;
  /** 그 단계에서 꺼낸 마지막 블록 번호(-1 = 아직 없음) */
  revealUpTo: number;
  /** 단계 설명이 끝나 "다음 단계"를 기다리는 중 */
  atEnd: boolean;
}

export function StepFlow({
  steps,
  current,
  done,
  onNext,
  teacher,
}: {
  steps: LessonStep[];
  /** 지금 집중하는 단계 번호(steps.length면 모두 마침) */
  current: number;
  done: string[];
  /** 지금 단계를 마치고 다음으로 */
  onNext: () => void;
  /** 선생님과 함께 수업 중이면 블록을 선생님이 꺼낸 만큼만 보이고, 단계 설명이 끝나야 "다음 단계"가 나온다 */
  teacher?: TeacherBoard;
}) {
  const [peek, setPeek] = useState<string[]>([]);
  const focusRef = useRef<HTMLHeadingElement>(null);
  const shown = useRef(current);

  // "다음"을 누르면 새 단계 제목으로 초점과 화면을 옮긴다(처음 그릴 때는 그대로).
  // 마지막 단계를 마치면 바로 아래 마무리(이야기의 끝·한 장 정리)로 데려간다.
  useEffect(() => {
    if (shown.current === current) return;
    shown.current = current;
    if (current >= steps.length) {
      const raf = requestAnimationFrame(() => {
        const wrap = document.getElementById(WRAP_TITLE_ID);
        if (!wrap) return;
        wrap.focus({ preventScroll: true });
        wrap.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      return () => cancelAnimationFrame(raf);
    }
    focusRef.current?.focus({ preventScroll: true });
    focusRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [current, steps.length]);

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
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-good-soft text-xs font-bold text-good-deep">✓</span>
                  <span className="min-w-0 flex-1 wrap-break-word">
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
            // 선생님이 이 단계를 다루면 꺼낸 만큼만, 아직 도입 중이면 아무것도(이 단계가 아니면 전부)
            const limit = !teacher ? undefined : teacher.step === i ? teacher.revealUpTo + 1 : teacher.step === null ? 0 : undefined;
            // 도입 이야기 중에는 숨기고, 이 단계를 설명 중이면 설명이 끝난 뒤에
            const canNext = !teacher || (teacher.step === i ? teacher.atEnd : teacher.step !== null);
            return (
              <li key={s.id} data-teacher-at={`${s.id}.start`} className="rounded-card bg-surface p-4 shadow-card ring-1 ring-brand sm:p-6">
                <p className="text-xs font-semibold text-brand">
                  {i + 1}단계 / {steps.length}
                </p>
                <h3 ref={focusRef} tabIndex={-1} className="mt-1 scroll-mt-24 text-xl font-bold wrap-break-word text-ink outline-none sm:text-2xl">
                  {s.title}
                </h3>
                <div className="mt-4">
                  <Blocks blocks={s.blocks} path={s.id} limit={limit} />
                  {limit === 0 && (
                    <p className="rounded-card border border-dashed border-line px-4 py-6 text-center text-sm text-ink-soft">
                      {teacher?.step === null ? "도입 이야기가 끝나면 선생님이 여기에 하나씩 꺼내 설명해요." : "선생님이 하나씩 꺼내 설명해요."}
                    </p>
                  )}
                </div>
                <div className="mt-6 flex justify-end" data-teacher-at={`${s.id}.end`}>
                  {canNext ? (
                    <button
                      type="button"
                      onClick={onNext}
                      className="min-h-11 rounded-full bg-brand px-6 font-semibold text-surface transition hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                      {last ? "단계 모두 마치기 ✓" : "다음 단계 →"}
                    </button>
                  ) : (
                    <p className="text-sm text-ink-faint">선생님 설명이 끝나면 &lsquo;다음 단계&rsquo;가 나와요.</p>
                  )}
                </div>
              </li>
            );
          }
          return (
            <li key={s.id} className="flex items-center gap-3 rounded-card border border-dashed border-line px-4 py-2.5 text-ink-faint">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-sunken text-xs tabular-nums">{i + 1}</span>
              <span className="min-w-0 wrap-break-word">{s.title}</span>
            </li>
          );
        })}
      </ol>
      {allDone && (
        <div className="mt-4 flex items-center gap-3 rounded-card bg-good-soft px-4 py-3">
          <span className="flex shrink-0" aria-hidden>
            <Pago size={48} mood="happy" pose="cheer" />
          </span>
          <p className="text-sm text-ink" role="status">
            단계를 모두 마쳤어요. 아래 <b>마무리</b>에서 이야기의 끝과 한 장 정리를 보고, 궁금한 게 남았다면 <b>왜?</b>로 파고들고,{" "}
            <b>도전 과제</b>로 확인해 봐요.
          </p>
        </div>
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
