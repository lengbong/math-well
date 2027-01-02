"use client";
/**
 * 레슨 화면의 몸통. 개념(concept)은 서버에서 받은 id로 그래프에서 찾고,
 * 레슨은 함수(퍼즐 goal)를 품고 있어서 브라우저에서 lessonLoaders로 불러온다.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Challenge, Lesson, WhyNode } from "@/content/types";
import { getConcept, nextOf } from "@/content/graph";
import { lessonLoaders } from "@/content/lessons/registry.gen";
import { Practice } from "./Practice";
import { PRACTICE_IDS } from "@/content/practice/registry.gen";
import { PRACTICE_COUNT } from "@/lib/practice/build";
import { Md } from "@/components/common/Md";
import { WidgetHost } from "@/components/common/WidgetHost";
import type { TutorContext } from "@/components/tutor/TutorPanel";
import { useProgress, useProgressReady, type AttemptEvent } from "@/lib/progress/store";
import { challengeKey } from "@/lib/review/questions";
import { sfx } from "@/lib/sound";
import { Challenges } from "./Challenges";
import { LessonContext, type LessonCtx } from "./LessonContext";
import { LessonHeader, Trail } from "./LessonHeader";
import { LessonStyles } from "./LessonStyles";
import { Mastery } from "./Mastery";
import { StepFlow } from "./StepFlow";
import { TutorAside, TutorOpenButton, TutorSheet, useIsDesktop } from "./TutorDock";
import { useTrail } from "./useTrail";
import { WhyTree } from "./WhyTree";

const EMPTY: string[] = [];

/** 익힘 기준: 모든 단계 + 도전 과제 절반 이상(올림) */
export function meetsMastery(lesson: Lesson, stepsDone: string[], challengesDone: string[]) {
  const allSteps = lesson.steps.every((s) => stepsDone.includes(s.id));
  const solved = lesson.challenges.filter((c) => challengesDone.includes(c.id)).length;
  return allSteps && solved >= Math.ceil(lesson.challenges.length / 2);
}

export function LessonView({ id, from }: { id: string; from: string | null }) {
  const concept = getConcept(id)!;
  const trail = useTrail(id, from);
  const ready = useProgressReady();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let alive = true;
    const load = lessonLoaders[id];
    if (!load) return;
    load()
      .then((m) => alive && setLesson(m.default))
      .catch(() => alive && setLoadError(true));
    return () => {
      alive = false;
    };
  }, [id]);

  const cp = useProgress((s) => s.concepts[id]);
  const stepsDone = cp?.stepsDone ?? EMPTY;
  const checksDone = cp?.checksDone ?? EMPTY;
  const challengesDone = cp?.challengesDone ?? EMPTY;
  const whysOpened = cp?.whysOpened ?? EMPTY;

  useEffect(() => {
    if (ready) useProgress.getState().visit(id);
  }, [ready, id]);

  // 예전 기록이 이미 기준을 넘었는데 표시가 없으면 조용히 맞춰 둔다
  useEffect(() => {
    if (!ready || !lesson) return;
    const c = useProgress.getState().concepts[id];
    if (c && !c.mastered && meetsMastery(lesson, c.stepsDone, c.challengesDone)) useProgress.getState().markMastered(id);
  }, [ready, lesson, id]);

  const [celebrate, setCelebrate] = useState(false);
  const checkMastery = useCallback(() => {
    if (!lesson) return;
    const c = useProgress.getState().concepts[id];
    if (c && !c.mastered && meetsMastery(lesson, c.stepsDone, c.challengesDone)) {
      useProgress.getState().markMastered(id);
      setCelebrate(true);
      sfx.master();
    }
  }, [lesson, id]);

  /* ── 단계 ── */
  const [currentOverride, setCurrent] = useState<number | null>(null);
  const firstOpen = lesson ? lesson.steps.findIndex((s) => !stepsDone.includes(s.id)) : 0;
  const current = currentOverride ?? (firstOpen < 0 ? (lesson?.steps.length ?? 0) : firstOpen);
  const onNext = () => {
    if (!lesson) return;
    const s = lesson.steps[current];
    if (s) sfx.step(current === lesson.steps.length - 1);
    if (s) useProgress.getState().completeStep(id, s.id);
    setCurrent(current + 1);
    checkMastery();
  };

  /* ── 튜터 ── */
  const isDesktop = useIsDesktop();
  const [tutorOpen, setTutorOpen] = useState(false);
  const [panelKey, setPanelKey] = useState(0);
  const [seed, setSeed] = useState<string | undefined>();
  const [whyPath, setWhyPath] = useState<string[] | undefined>();
  const askTutor = useCallback((q?: string, path?: string[]) => {
    if (q) {
      setSeed(q);
      setPanelKey((k) => k + 1);
    }
    if (path) setWhyPath(path);
    setTutorOpen(true);
  }, []);
  const closeTutor = useCallback(() => setTutorOpen(false), []);
  const stepTitle = lesson?.steps[current]?.title;
  const tutorContext: TutorContext = useMemo(() => ({ stepTitle, whyPath, seedQuestion: seed }), [stepTitle, whyPath, seed]);

  const ctx: LessonCtx = useMemo(
    () => ({
      conceptId: id,
      checksDone,
      onCheckSolved: (key) => useProgress.getState().completeCheck(id, key),
      askTutor,
    }),
    [id, checksDone, askTutor],
  );

  const onOpenWhy = (node: WhyNode, path: string[]) => {
    useProgress.getState().openWhy(id, node.id);
    setWhyPath(path);
  };
  const onSolve = (ch: Challenge) => {
    sfx.challenge(ch.level);
    useProgress.getState().completeChallenge(id, ch.id, ch.level);
    checkMastery();
  };
  const onAttempt = (ch: Challenge, ev: AttemptEvent) => useProgress.getState().recordAttempt(id, challengeKey(ch.id), ev);

  const [hookOpen, setHookOpen] = useState<boolean | null>(null);
  const showHook = hookOpen ?? stepsDone.length === 0;
  const mastered = !!cp?.mastered;

  return (
    <LessonContext.Provider value={ctx}>
      <LessonStyles />
      <main className="mx-auto flex w-full max-w-6xl flex-1 gap-6 px-4 pt-6 pb-28 sm:px-6 lg:pb-12">
        <div className="mx-auto w-full max-w-3xl min-w-0 flex-1">
          <Trail trail={trail} current={concept} />
          <LessonHeader concept={concept} />

          {loadError && <p className="rounded-card bg-bad-soft p-4 text-sm text-ink">레슨을 불러오지 못했어요. 새로고침해 볼까요?</p>}
          {!loadError && (!lesson || !ready) && <Skeleton />}

          {lesson && ready && (
            <>
              <section aria-labelledby="hook-title" className="mb-8">
                {showHook ? (
                  <div className="rounded-card border border-gold bg-gold-soft p-4 sm:p-6">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-gold">도입</p>
                        <h2 id="hook-title" className="mt-1 text-xl font-bold text-ink">
                          {lesson.hook.title}
                        </h2>
                      </div>
                      {stepsDone.length > 0 && (
                        <button type="button" onClick={() => (sfx.fold(false), setHookOpen(false))} className="min-h-11 rounded-full px-3 text-sm text-ink-soft hover:bg-surface">
                          접기
                        </button>
                      )}
                    </div>
                    <Md className="mt-3 text-[1.02rem] text-ink" linkFrom={id}>{lesson.hook.md}</Md>
                    {lesson.hook.widget && (
                      <div className="mt-4">
                        <WidgetHost widget={lesson.hook.widget.widget} params={lesson.hook.widget.params} />
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => (sfx.fold(true), setHookOpen(true))}
                    className="flex min-h-11 w-full items-center gap-2 rounded-card border border-line bg-surface px-4 py-2 text-left text-sm text-ink-soft hover:bg-sunken focus-visible:outline-2 focus-visible:outline-brand"
                  >
                    <span className="font-semibold text-gold">도입</span>
                    <span id="hook-title" className="flex-1">
                      {lesson.hook.title}
                    </span>
                    <span className="text-xs text-ink-faint">다시 보기</span>
                  </button>
                )}
              </section>

              <section aria-labelledby="steps-title" className="mb-10">
                <h2 id="steps-title" className="mb-3 text-lg font-bold text-ink">
                  탐구하기
                </h2>
                <StepFlow steps={lesson.steps} current={current} done={stepsDone} onNext={onNext} />
              </section>

              {lesson.whys.length > 0 && (
                <section aria-labelledby="whys-title" className="mb-10">
                  <h2 id="whys-title" className="text-lg font-bold text-ink">
                    왜? 파고들기
                  </h2>
                  <p className="mt-1 mb-3 text-sm text-ink-soft">궁금한 질문을 눌러 보세요. 답 아래에 더 깊은 “왜?”가 기다리고 있어요.</p>
                  <WhyTree whys={lesson.whys} opened={whysOpened} onOpen={onOpenWhy} />
                </section>
              )}

              {lesson.challenges.length > 0 && (
                <section aria-labelledby="ch-title" className="mb-10">
                  <h2 id="ch-title" className="mb-1 text-lg font-bold text-ink">
                    도전 과제
                  </h2>
                  <Challenges challenges={lesson.challenges} done={challengesDone} onSolve={onSolve} onAttempt={onAttempt} />
                </section>
              )}

              {PRACTICE_IDS.includes(id) && (
                <section aria-labelledby="practice-title" className="mb-10">
                  <h2 id="practice-title" className="text-lg font-bold text-ink">
                    문제 풀이
                  </h2>
                  <p className="mt-1 mb-3 text-sm text-ink-soft">쉬운 유형부터 차례로 {PRACTICE_COUNT}문제예요. 틀려도 괜찮아요. 힌트를 보고 다시 풀 수 있어요.</p>
                  <Practice key={id} conceptId={id} />
                </section>
              )}

              {mastered && <Mastery celebrate={celebrate} nexts={nextOf(id)} />}
            </>
          )}
        </div>

        {tutorOpen && isDesktop && <TutorAside conceptId={id} context={tutorContext} panelKey={panelKey} onClose={closeTutor} />}
      </main>

      {!tutorOpen && <TutorOpenButton onClick={() => askTutor()} />}
      {tutorOpen && !isDesktop && <TutorSheet conceptId={id} context={tutorContext} panelKey={panelKey} onClose={closeTutor} />}
    </LessonContext.Provider>
  );
}

function Skeleton() {
  return (
    <div className="space-y-3" aria-label="레슨을 불러오는 중">
      <div className="h-40 animate-pulse rounded-card bg-sunken" />
      <div className="h-64 animate-pulse rounded-card bg-sunken" />
    </div>
  );
}
