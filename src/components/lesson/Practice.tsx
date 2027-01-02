"use client";
/**
 * 문제 풀이: 개념마다 50문제. 문제 틀(`src/content/practice/<개념>.ts`)에서 찍어 낸 문제를 한 문제씩 푼다.
 * 익힘 기준과는 상관없다(익힘은 단계 + 도전 과제). 맞힌 번호와 틀렸던 번호를 기록한다.
 */
import { useEffect, useMemo, useState } from "react";
import type { PracticeSet } from "@/content/types";
import { practiceLoaders } from "@/content/practice/registry.gen";
import { buildPractice, type BuiltQuestion } from "@/lib/practice/build";
import { XP, useProgress } from "@/lib/progress/store";
import { QuestionCard } from "./QuestionCard";
import { LEVEL_LABEL } from "./strand";
import { sfx } from "@/lib/sound";

const EMPTY: number[] = [];
const LEVEL_STYLE = { 1: "bg-good-soft text-good", 2: "bg-brand-soft text-brand-deep", 3: "bg-gold-soft text-gold" } as const;

export function Practice({ conceptId }: { conceptId: string }) {
  const done = useProgress((s) => s.concepts[conceptId]?.practice?.done) ?? EMPTY;
  const miss = useProgress((s) => s.concepts[conceptId]?.practice?.miss) ?? EMPTY;
  const [open, setOpen] = useState(false);
  const [set, setSet] = useState<PracticeSet | null>(null);
  const [failed, setFailed] = useState(false);
  const [at, setAt] = useState<number | null>(null);

  useEffect(() => {
    if (!open || set) return;
    let alive = true;
    practiceLoaders[conceptId]?.()
      .then((m) => alive && setSet(m.default))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [open, set, conceptId]);

  const built = useMemo<BuiltQuestion[] | null>(() => {
    if (!set) return null;
    try {
      return buildPractice(set);
    } catch {
      return null;
    }
  }, [set]);
  const total = built?.length ?? 50;
  const solved = done.filter((n) => n < total).length;

  // 처음 열면 안 푼 첫 문제에서 시작한다
  const firstOpen = built ? built.findIndex((b) => !done.includes(b.n)) : 0;
  const current = at ?? (firstOpen < 0 ? 0 : firstOpen);
  const item = built?.[current];
  const go = (n: number) => (sfx.fold(true), setAt(n));
  const nextOpen = built?.find((b) => b.n > current && !done.includes(b.n)) ?? built?.find((b) => !done.includes(b.n));

  return (
    <div className="rounded-card border border-line bg-surface">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => (sfx.fold(!open), setOpen(!open))}
        className="flex min-h-14 w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-card px-4 py-3 text-left transition hover:bg-sunken focus-visible:outline-2 focus-visible:outline-brand"
      >
        <span className="flex-1 text-sm text-ink-soft">
          <b className="tabular-nums text-ink">{solved}</b>/{total}문제 해결
          {miss.length > 0 && <span> · 틀렸던 문제 {miss.length}개</span>}
        </span>
        <span className="shrink-0 rounded-full bg-brand px-3 py-1.5 text-sm font-medium text-surface">
          {open ? "접기" : solved === 0 ? "풀어 보기" : solved >= total ? "다시 보기" : "이어 풀기"}
        </span>
        <span className="h-1.5 w-full overflow-hidden rounded-full bg-sunken" aria-hidden>
          <span className="block h-full rounded-full bg-good transition-all" style={{ width: `${(solved / total) * 100}%` }} />
        </span>
      </button>

      {open && (
        <div className="border-t border-line p-3 sm:p-4">
          {failed || (set && !built) ? (
            <p className="text-sm text-ink-soft">문제를 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요.</p>
          ) : !built || !item ? (
            <div className="h-40 animate-pulse rounded-card bg-sunken" aria-label="문제를 불러오는 중" />
          ) : (
            <>
              <ol className="mb-4 grid grid-cols-10 gap-1" aria-label="문제 번호">
                {built.map((b) => {
                  const isDone = done.includes(b.n);
                  const missed = miss.includes(b.n);
                  const here = b.n === current;
                  return (
                    <li key={b.n}>
                      <button
                        type="button"
                        onClick={() => go(b.n)}
                        aria-current={here ? "true" : undefined}
                        aria-label={`${b.n + 1}번${isDone ? ", 맞힘" : ""}${missed ? ", 틀린 적 있음" : ""}`}
                        className={[
                          "grid h-9 w-full place-items-center rounded-lg border text-xs font-medium tabular-nums transition focus-visible:outline-2 focus-visible:outline-brand",
                          isDone
                            ? missed
                              ? "border-gold bg-gold-soft text-gold"
                              : "border-good bg-good-soft text-good"
                            : missed
                              ? "border-gold bg-surface text-gold"
                              : "border-line bg-surface text-ink-soft hover:border-brand",
                          here ? "ring-2 ring-brand ring-offset-1" : "",
                        ].join(" ")}
                      >
                        {b.n + 1}
                      </button>
                    </li>
                  );
                })}
              </ol>
              <p className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-faint">
                <span className="inline-flex items-center gap-1">
                  <span className="size-3 rounded border border-good bg-good-soft" aria-hidden /> 맞힘
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="size-3 rounded border border-gold bg-gold-soft" aria-hidden /> 틀린 적 있음
                </span>
              </p>

              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold tabular-nums text-ink">
                  {current + 1}번 <span className="font-normal text-ink-faint">/ {total}</span>
                </span>
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${LEVEL_STYLE[item.template.level]}`}>{LEVEL_LABEL[item.template.level]}</span>
                <span className="text-sm text-ink-soft">{item.template.title}</span>
                {!done.includes(item.n) && <span className="ml-auto text-xs tabular-nums text-ink-faint">+{XP.practice} XP</span>}
              </div>

              <QuestionCard
                key={item.n}
                question={item.question}
                solvedBefore={done.includes(item.n)}
                onSolved={() => {
                  // 맞힌 뒤에도 이 문제(풀이)에 머문다. 자리를 붙박지 않으면 '안 푼 첫 문제'로 넘어가 버린다
                  setAt(item.n);
                  useProgress.getState().solvePractice(conceptId, item.n);
                }}
                onAttempt={(ev) => ev.t === "miss" && useProgress.getState().missPractice(conceptId, item.n)}
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={current === 0}
                  onClick={() => go(current - 1)}
                  className="min-h-11 rounded-full px-4 text-sm text-ink-soft transition hover:bg-sunken focus-visible:outline-2 focus-visible:outline-brand disabled:opacity-40"
                >
                  ← 이전
                </button>
                {solved >= total ? (
                  <span className="text-sm font-medium text-good">50문제를 모두 풀었어요!</span>
                ) : (
                  nextOpen &&
                  nextOpen.n !== current && (
                    <button
                      type="button"
                      onClick={() => go(nextOpen.n)}
                      className="min-h-11 rounded-full px-4 text-sm text-brand-deep transition hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-brand"
                    >
                      안 푼 문제로 ({nextOpen.n + 1}번)
                    </button>
                  )
                )}
                <button
                  type="button"
                  disabled={current >= total - 1}
                  onClick={() => go(current + 1)}
                  className="min-h-11 rounded-full bg-brand px-4 text-sm font-medium text-surface transition hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-40"
                >
                  다음 →
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
