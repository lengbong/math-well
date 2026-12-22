"use client";
/**
 * 레슨 화면이 "선생님과 함께" 수업을 켜고 끄는 훅.
 *
 * 선생님 대본(src/content/teacher/<개념 id>.ts)이 있는 개념에서만 쓸 수 있다. 대본은 레슨처럼 브라우저에서 불러온다.
 * 수업은 단추를 누를 때 시작한다(start — 누르는 순간 안에서 목소리를 연다). 페이지에 들어올 때 저절로 시작하지 않는다.
 */
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { Lesson, TeacherScript } from "@/content/types";
import { TEACHER_IDS, teacherLoaders } from "@/content/teacher/registry.gen";
import { classView, type ClassEvent, type ClassView } from "@/lib/teacher/classroom";
import { buildClassPlan } from "@/lib/teacher/plan";
import { ClassSession, type SessionSnapshot } from "./session";
import { TeacherVoice } from "./voice";

const noSubscribe = () => () => {};
const noSnapshot = () => null;

export interface TeacherClass {
  /** 이 개념에 선생님 대본이 있고 불러왔다 */
  available: boolean;
  /** 대본이 있는 개념인데 아직 받는 중이다(못 받으면 false — 혼자 공부하기만) */
  pending: boolean;
  /** 수업 중 */
  session: ClassSession | null;
  snap: SessionSnapshot | null;
  view: ClassView | null;
  /** 3D 칠판에 적을 줄 */
  board: string[];
  /** 수업 시작(누르는 처리 안에서 부른다). step = 레슨의 지금 단계, fresh = 처음부터(도입부터) */
  start: (step: number, fresh: boolean) => void;
  end: () => void;
  /** 수업 중일 때만 선생님에게 보낸다 */
  send: (ev: ClassEvent) => void;
}

export function useTeacherClass(conceptId: string, lesson: Lesson | null, fallbackTitle: string): TeacherClass {
  const hasScript = TEACHER_IDS.includes(conceptId);
  const [loaded, setLoaded] = useState<TeacherScript | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!hasScript) return;
    let alive = true;
    teacherLoaders[conceptId]()
      .then((m) => alive && setLoaded(m.default))
      .catch(() => alive && setFailed(true)); // 대본을 못 불러오면 혼자 공부하기만
    return () => {
      alive = false;
    };
  }, [conceptId, hasScript]);
  const script = loaded?.conceptId === conceptId ? loaded : null;

  const plan = useMemo(() => (lesson && script ? buildClassPlan(lesson, script) : null), [lesson, script]);

  const [started, setStarted] = useState<ClassSession | null>(null);
  // 다른 개념으로 옮겨 가면 그 수업은 끝난 것으로 본다
  const session = started && started.plan.conceptId === conceptId ? started : null;
  useEffect(() => {
    if (!started) return;
    return () => started.dispose();
  }, [started]);
  useEffect(() => {
    if (started && started.plan.conceptId !== conceptId) started.dispose();
  }, [started, conceptId]);

  const snap = useSyncExternalStore(session?.subscribe ?? noSubscribe, session?.getSnapshot ?? noSnapshot, noSnapshot);
  const view = useMemo(() => (snap && session ? classView(session.plan, snap.cls) : null), [snap, session]);

  const start = useCallback(
    (step: number, fresh: boolean) => {
      if (!plan) return;
      const voice = new TeacherVoice();
      voice.unlock();
      const s = new ClassSession(plan, voice);
      setStarted(s);
      s.send({ t: "start", step, fresh });
    },
    [plan],
  );

  const end = useCallback(() => {
    started?.end();
    setStarted(null);
  }, [started]);

  const send = useCallback((ev: ClassEvent) => session?.send(ev), [session]);

  const board = useMemo(() => script?.board ?? [fallbackTitle], [script, fallbackTitle]);

  return { available: !!plan, pending: hasScript && !plan && !failed, session, snap, view, board, start, end, send };
}
