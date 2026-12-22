"use client";
import { engine } from "#katex-engine";
import { useEffect, useMemo, useState } from "react";
import type { Lesson } from "@/content/types";
import { READY_IDS, lessonLoaders } from "@/content/lessons/registry.gen";
import { useProgress, useProgressReady } from "@/lib/progress/store";
import { todayKey } from "@/lib/review/dates";
import { dueConcepts, nextDueDay, noteItems } from "@/lib/review/schedule";

const READY = new Set(READY_IDS);

/** 오늘 복습할 개념·오답 노트 현황. 프로필 기록을 읽기 전에는 ready=false */
export function useReviewStatus() {
  const ready = useProgressReady();
  const concepts = useProgress((s) => s.concepts);
  const today = todayKey();
  return useMemo(() => {
    // 레슨 파일이 없는 개념은 문제를 낼 수 없으니 뺀다
    const due = dueConcepts(concepts, today).filter((id) => READY.has(id));
    const notes = noteItems(concepts).filter((n) => READY.has(n.conceptId));
    return { ready, today, due, notes, next: nextDueDay(concepts, today) };
  }, [ready, concepts, today]);
}

/** 레슨 여러 개를 불러온다(퍼즐의 goal 함수가 들어 있어 브라우저에서 불러야 한다) */
export function useLessons(ids: string[]) {
  const key = [...new Set(ids)].sort().join("|");
  const [state, setState] = useState<{ key: string; lessons: Record<string, Lesson> }>({ key: "", lessons: {} });
  useEffect(() => {
    let alive = true;
    const list = key ? key.split("|") : [];
    // 문제의 수식이 빈 자리로 먼저 보이지 않게 KaTeX도 함께 기다린다(못 받아도 문제는 보여 주고, 식은 Tex가 다시 받는다)
    const math = list.length ? engine.load().catch(() => {}) : null;
    Promise.all(
      list.map((id) =>
        (lessonLoaders[id]?.() ?? Promise.reject(new Error("no lesson")))
          .then((m) => [id, m.default] as const)
          .catch(() => null),
      ),
    ).then(async (rows) => {
      await math;
      if (!alive) return;
      const lessons: Record<string, Lesson> = {};
      for (const r of rows) if (r) lessons[r[0]] = r[1];
      setState({ key, lessons });
    });
    return () => {
      alive = false;
    };
  }, [key]);
  return { loaded: state.key === key, lessons: state.lessons };
}
