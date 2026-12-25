"use client";
/**
 * 레슨 화면의 몸통. 개념(concept)은 서버에서 받은 id로 그래프에서 찾고,
 * 레슨은 함수(퍼즐 goal)를 품고 있어서 브라우저에서 lessonLoaders로 불러온다.
 * 머리말과 도입(hook)은 함수가 없어 빌드 때 HTML에 그려 둔다 — 느린 망에서도 이야기부터 읽을 수 있다.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Challenge, Lesson, LessonVideo, WhyNode } from "@/content/types";
import { CONCEPTS } from "@/content/concepts";
import { gradeOf } from "@/content/curriculum";
import { getConcept, nextOf } from "@/content/graph";
import { READY_IDS, lessonLoaders } from "@/content/lessons/registry.gen";
import { Bone } from "@/components/common/Bones";
import { Md } from "@/components/common/Md";
import { WidgetHost } from "@/components/common/WidgetHost";
import { engine } from "#katex-engine";
import { bringIntoView, teacherSpot } from "@/components/teacher/scroll";
import { TeacherAside, TeacherDock } from "@/components/teacher/TeacherPanel";
import { useTeacherClass } from "@/components/teacher/useTeacherClass";
import type { TutorContext } from "@/components/tutor/TutorPanel";
import { contentGrade, currentGrade, useActiveProfile } from "@/lib/progress/profiles";
import { useProgress, useProgressReady, type AttemptEvent } from "@/lib/progress/store";
import { followUps } from "@/lib/recommend";
import { announceMastery } from "@/lib/celebrate";
import { challengeKey } from "@/lib/review/questions";
import { useTutorConnected } from "@/lib/tutor/settings";
import { sfx } from "@/lib/sound";
import { TeacherTouch } from "./Blocks";
import { Challenges } from "./Challenges";
import { LessonContext, type LessonCtx } from "./LessonContext";
import { LessonHeader, Trail } from "./LessonHeader";
import { LessonStyles } from "./LessonStyles";
import { LessonVideos } from "./LessonVideos";
import { Mastery } from "./Mastery";
import { StepFlow } from "./StepFlow";
import { TutorAside, TutorOpenButton, TutorSheet, useIsDesktop } from "./TutorDock";
import { WhyTree } from "./WhyTree";
import { LessonWrap } from "./LessonWrap";
import { ComicStrip } from "@/story";

const EMPTY: string[] = [];
const READY = new Set(READY_IDS);

/** 익힘 기준: 모든 단계 + 도전 과제 절반 이상(올림) */
export function meetsMastery(lesson: Lesson, stepsDone: string[], challengesDone: string[]) {
  const allSteps = lesson.steps.every((s) => stepsDone.includes(s.id));
  const solved = lesson.challenges.filter((c) => challengesDone.includes(c.id)).length;
  return allSteps && solved >= Math.ceil(lesson.challenges.length / 2);
}

/** 레슨 글과 수식 그리는 도구를 나란히 받는다. 못 받으면 failed — retry로 다시 받고, 인터넷이 다시 이어지면 저절로 다시 받는다 */
function useLesson(id: string) {
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [failed, setFailed] = useState(false);
  const [turn, setTurn] = useState(0);
  const retry = useCallback(() => {
    setFailed(false);
    setTurn((n) => n + 1);
  }, []);

  useEffect(() => {
    let alive = true;
    Promise.all([lessonLoaders[id](), engine.load()])
      .then(([m]) => alive && setLesson(m.default))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [id, turn]);

  useEffect(() => {
    if (!failed) return;
    window.addEventListener("online", retry);
    return () => window.removeEventListener("online", retry);
  }, [failed, retry]);

  return { lesson, failed, retry };
}

export function LessonView({ id, hook, videos }: { id: string; hook: Lesson["hook"]; videos: LessonVideo[] }) {
  const concept = getConcept(id)!;
  const ready = useProgressReady();
  const { lesson, failed, retry } = useLesson(id);

  // 선생님과 함께(대본이 있는 개념만) — 아래 단계·도전 과제 처리가 선생님에게도 알린다
  const teacher = useTeacherClass(id, lesson, concept.title);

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

  const profile = useActiveProfile();
  const grade = profile ? contentGrade(currentGrade(profile)) : undefined;
  const [celebrate, setCelebrate] = useState(false);
  const checkMastery = useCallback(() => {
    if (!lesson) return;
    const c = useProgress.getState().concepts[id];
    if (c && !c.mastered && meetsMastery(lesson, c.stepsDone, c.challengesDone)) {
      useProgress.getState().markMastered(id);
      setCelebrate(true);
      sfx.master();
      // 익힘 구역은 맨 아래라 지금 화면 밖이다 — 화면 위에 알림을 띄운다(방금 푼 풀이는 그대로 보인다)
      // 알림의 "다음"은 익힘 구역·홈의 추천과 같은 것을 고른다(바로 이어 갈 수 있는 것 먼저)
      const next = followUps(CONCEPTS, useProgress.getState().concepts, READY, id, { grade })[0];
      announceMastery({
        conceptId: id,
        title: concept.title,
        hasCard: !!lesson.summary,
        next: next ? { id: next.id, title: next.title } : null,
      });
    }
  }, [lesson, id, concept.title, grade]);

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
    teacher.send({ t: "next-step", step: current + 1 });
    checkMastery();
  };

  /* ── 튜터 ── */
  const isDesktop = useIsDesktop();
  // 튜터가 연결되지 않았으면 떠 있는 단추를 두지 않는다(눌러도 "연결되지 않았어요"뿐이라)
  const tutorConnected = useTutorConnected();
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

  /* ── 선생님과 함께(대본이 있는 개념만) ── */
  const teaching = !!teacher.session;
  const teacherAt = teacher.view?.pointAt ?? null;
  const startTeacher = () => {
    if (!lesson) return;
    // 단계를 다 마쳤으면 처음부터 다시 듣는다
    const again = current >= lesson.steps.length;
    if (again) setCurrent(0);
    setTutorOpen(false);
    teacher.start(again ? 0 : current, again || (current === 0 && stepsDone.length === 0));
  };
  // 선생님이 가리키는 자리를 화면 안으로(새로 꺼낸 블록이 그려진 다음에)
  useEffect(() => {
    if (!teacherAt) return;
    const raf = requestAnimationFrame(() => {
      const el = teacherSpot(teacherAt);
      if (el) bringIntoView(el);
    });
    return () => cancelAnimationFrame(raf);
  }, [teacherAt]);

  const teacherSession = teacher.session;
  const teacherSend = teacher.send;
  const ctx: LessonCtx = useMemo(
    () => ({
      conceptId: id,
      checksDone,
      onCheckSolved: (key) => useProgress.getState().completeCheck(id, key),
      // 수업 중에는 튜터 대신 선생님이 받는다
      askTutor: teacherSession ? (q?: string) => void (q && teacherSession.ask(q)) : askTutor,
      onTeacherEvent: teacherSession ? teacherSend : undefined,
      teacherPoint: teacherAt,
    }),
    [id, checksDone, askTutor, teacherSession, teacherSend, teacherAt],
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
  const onAttempt = (ch: Challenge, ev: AttemptEvent) => {
    useProgress.getState().recordAttempt(id, challengeKey(ch.id), ev);
    if (ev.t === "hint") teacher.send({ t: "hint", at: `c:${ch.id}`, n: ev.n });
    if (ev.t === "solved") teacher.send({ t: "solved", at: `c:${ch.id}` });
  };
  const onWrong = (ch: Challenge) => teacher.send({ t: "miss", at: `c:${ch.id}` });

  const [hookOpen, setHookOpen] = useState<boolean | null>(null);
  // 선생님이 도입 이야기를 하는 동안은 펼쳐 둔다
  const showHook = teacherAt === "hook" || (hookOpen ?? stepsDone.length === 0);
  const view = teacher.view;
  const teacherBoard =
    view && view.waitingFor !== "done" ? { step: view.step, revealUpTo: view.revealUpTo, atEnd: view.waitingFor === "next-step" } : undefined;
  const mastered = !!cp?.mastered;

  return (
    <LessonContext.Provider value={ctx}>
      <LessonStyles />
      <main className="mx-auto flex w-full max-w-6xl flex-1 gap-6 px-4 pt-6 pb-28 sm:px-6 lg:pb-12">
        <div className="mx-auto w-full max-w-3xl min-w-0 flex-1">
          <Trail current={concept} />
          <LessonHeader concept={concept} finished={!!lesson && ready && current >= lesson.steps.length} />

          {(teacher.available || teacher.pending) && !teaching && (
            <TeacherStart
              again={!!lesson && current >= lesson.steps.length}
              resume={!!lesson && current > 0 && current < lesson.steps.length}
              onStart={startTeacher}
              waiting={!teacher.available || !ready}
            />
          )}

          <section aria-labelledby="hook-title" className="mb-8">
            {/* 기록을 읽기 전(HTML만 온 때)에는 펼친 것과 접은 것을 둘 다 그려 두고, 이 레슨을 하던 학생이면 접은 것만 보인다(BeforePaint) */}
            {(!ready || showHook) && (
              <div
                // 선생님은 도입의 그림을 가리킨다(그림이 없으면 도입 전체)
                data-teacher-at={hook.widget ? undefined : "hook"}
                className={`rounded-card border border-gold bg-gold-soft p-4 sm:p-6 ${teacherAt === "hook" && !hook.widget ? "mw-teacher-point" : ""} ${ready ? "" : "mw-hook-open"}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-gold-deep">도입</p>
                    <h2 id="hook-title" className="mt-1 text-xl font-bold text-ink">
                      {hook.title}
                    </h2>
                  </div>
                  {stepsDone.length > 0 && teacherAt !== "hook" && (
                    <button type="button" onClick={() => (sfx.fold(false), setHookOpen(false))} className="min-h-11 rounded-full px-3 text-sm text-ink-soft hover:bg-surface">
                      접기
                    </button>
                  )}
                </div>
                {hook.comic?.length ? (
                  <div className="mt-3">
                    <ComicStrip panels={hook.comic} grade={concept.grade} label="도입 만화" />
                  </div>
                ) : null}
                <Md className="mt-3 text-[1.02rem] text-ink" linkFrom={id}>{hook.md}</Md>
                {hook.widget && (
                  <div data-teacher-at="hook" className={`mt-4 rounded-card ${teacherAt === "hook" ? "mw-teacher-point" : ""}`}>
                    <TeacherTouch at="hook">
                      {/* 기록을 읽기 전에는 자리만 둔다 — 접어 둘 도입의 위젯까지 받지 않게 */}
                      {ready ? <WidgetHost widget={hook.widget.widget} params={hook.widget.params} /> : <Bone className="h-56" />}
                    </TeacherTouch>
                  </div>
                )}
              </div>
            )}
            {(!ready || !showHook) && (
              <button
                type="button"
                onClick={() => (sfx.fold(true), setHookOpen(true))}
                className={`flex min-h-11 w-full items-center gap-2 rounded-card border border-line bg-surface px-4 py-2 text-left text-sm text-ink-soft hover:bg-sunken focus-visible:outline-2 focus-visible:outline-brand ${ready ? "" : "mw-hook-closed"}`}
              >
                <span className="font-semibold text-gold-deep">도입</span>
                <span id={ready ? "hook-title" : undefined} className="flex-1">
                  {hook.title}
                </span>
                <span className="text-xs text-ink-faint">다시 보기</span>
              </button>
            )}
          </section>

          {failed ? <LoadFailed onRetry={retry} /> : (!lesson || !ready) && <Skeleton />}

          {lesson && ready && (
            <>
              {/* 제목·링크·단계가 형제여야 한다: 점검(scripts/e2e)이 제목 뒤의 div에서 단계를 찾는다 */}
              <section aria-labelledby="steps-title" className="mb-10 flex flex-wrap items-center justify-between gap-x-3 [&>div]:w-full">
                <h2 id="steps-title" className="mb-3 text-lg font-bold text-ink">
                  탐구하기
                </h2>
                {videos.length > 0 && (
                  <a
                    href="#videos"
                    className="mb-3 inline-flex min-h-11 items-center text-sm text-brand-deep underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-brand"
                  >
                    어려우면 영상으로 보기 ↓
                  </a>
                )}
                <StepFlow steps={lesson.steps} current={current} done={stepsDone} onNext={onNext} teacher={teacherBoard} />
              </section>

              {current >= lesson.steps.length && <LessonWrap concept={concept} lesson={lesson} mastered={mastered} justMastered={celebrate} />}

              {videos.length > 0 && (
                <section id="videos" aria-labelledby="videos-title" className="mb-10 scroll-mt-20">
                  <h2 id="videos-title" className="text-lg font-bold text-ink">
                    영상으로 보기
                  </h2>
                  <p className="mt-1 mb-3 text-sm text-ink-soft">이해가 잘 안 되면 다른 선생님의 설명을 들어 보세요. 누르면 유튜브 영상이 여기에서 열려요.</p>
                  <LessonVideos videos={videos} query={`${gradeOf(concept.grade).label} 수학 ${concept.title}`} />
                </section>
              )}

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
                  <Challenges
                    challenges={lesson.challenges}
                    done={challengesDone}
                    onSolve={onSolve}
                    onAttempt={onAttempt}
                    onWrong={teaching ? onWrong : undefined}
                  />
                </section>
              )}

              {mastered && <Mastery celebrate={celebrate} nexts={nextOf(id)} concept={concept} summary={lesson.summary} grade={grade} />}
            </>
          )}
          {/* 아래에 붙은 선생님 화상이 레슨 끝을 가리지 않게 */}
          {teaching && !isDesktop && <div className="h-[var(--teacher-dock-h,14rem)]" aria-hidden />}
        </div>

        {teaching && isDesktop && <TeacherAside teacher={teacher} stepCount={lesson?.steps.length ?? 0} conceptId={id} />}
        {!teaching && tutorOpen && isDesktop && <TutorAside conceptId={id} context={tutorContext} panelKey={panelKey} onClose={closeTutor} />}
      </main>

      {teaching && !isDesktop && <TeacherDock teacher={teacher} stepCount={lesson?.steps.length ?? 0} conceptId={id} />}
      {!teaching && !tutorOpen && tutorConnected && <TutorOpenButton onClick={() => askTutor()} />}
      {!teaching && tutorOpen && !isDesktop && <TutorSheet conceptId={id} context={tutorContext} panelKey={panelKey} onClose={closeTutor} />}
    </LessonContext.Provider>
  );
}

/** 선생님과 함께 시작하기 — 대본이 있는 개념에만. 누르기 전에는 3D·소리를 하나도 받지 않는다 */
function TeacherStart({ again, resume, waiting, onStart }: { again: boolean; resume: boolean; waiting: boolean; onStart: () => void }) {
  return (
    <div className="mb-6 flex items-center gap-3 rounded-card border border-brand-soft bg-surface p-3 shadow-card sm:p-4">
      <svg viewBox="0 0 40 40" className="size-9 shrink-0 text-brand sm:size-10" aria-hidden>
        <rect x="9" y="5" width="28" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M14 11h10M14 16h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="9" cy="24" r="4" fill="currentColor" />
        <path d="M2 38c0-5 3-8 7-8s7 3 7 8" fill="currentColor" />
        <path d="M12 28l8-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      {/* 좁은 화면에서는 한 줄로 줄인다(도입 만화와 처음 만질 것을 위로 올리려고) */}
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-ink">선생님과 함께 배우기</p>
        <p className="mt-0.5 text-sm text-ink-soft">
          <span className="hidden sm:inline">3D 선생님이 그림과 문제를 하나씩 꺼내며 말로 설명해요. </span>소리가 나와요.
        </p>
      </div>
      <button
        type="button"
        onClick={onStart}
        // 대본을 받는 동안에도 자리를 지킨다(늦게 끼어들면 아래 도입이 밀린다)
        disabled={waiting}
        className="min-h-11 shrink-0 rounded-full bg-brand px-4 font-semibold text-surface transition hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-50 sm:px-5"
      >
        {again ? "처음부터 다시 듣기" : resume ? "이어서 수업 듣기" : "선생님과 시작하기"}
      </button>
    </div>
  );
}

/** 레슨 글을 못 받았을 때. 위의 머리말과 도입은 그대로 읽을 수 있다 */
function LoadFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-card bg-bad-soft p-4 text-ink">
      <p className="min-w-0 flex-1 basis-56 text-sm leading-relaxed">
        <span className="font-semibold">레슨을 불러오지 못했어요.</span> 인터넷이 끊겼거나 느릴 수 있어요. 다시 이어지면 저절로 열려요.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="min-h-11 rounded-full bg-brand px-5 font-semibold text-surface transition hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        다시 시도
      </button>
    </div>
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
