"use client";
/**
 * 학습 기록 저장소. v1은 브라우저(localStorage)에만 저장한다.
 * 나중에 계정 동기화를 붙일 때는 ProgressData를 그대로 서버에 올리면 된다
 * (exportData / importData가 그 경계다).
 */
import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ConceptStatus = "new" | "learning" | "mastered";

export interface ConceptProgress {
  stepsDone: string[];
  /** 맞힌 본문 확인 문제 키 */
  checksDone: string[];
  challengesDone: string[];
  /** 열어 본 "왜?" 노드 id */
  whysOpened: string[];
  mastered: boolean;
  firstVisited: string;
  lastVisited: string;
}

export interface ProgressData {
  version: 1;
  concepts: Record<string, ConceptProgress>;
  xp: number;
  /** 날짜(YYYY-MM-DD) → 그날 얻은 xp */
  days: Record<string, number>;
  /** 실험실에서 써 본 위젯 이름 */
  widgetsTried: string[];
  /** AI 튜터에게 물어본 횟수 */
  tutorAsks: number;
}

export const XP = { step: 5, check: 5, why: 2, challenge: { 1: 10, 2: 20, 3: 30 }, master: 50 } as const;

interface Actions {
  visit: (conceptId: string) => void;
  completeStep: (conceptId: string, stepId: string) => void;
  completeCheck: (conceptId: string, checkKey: string) => void;
  completeChallenge: (conceptId: string, challengeId: string, level: 1 | 2 | 3) => void;
  openWhy: (conceptId: string, whyId: string) => void;
  /** 레슨 화면이 "모든 단계 + 도전 과제 절반 이상"을 확인하고 부른다 */
  markMastered: (conceptId: string) => void;
  tryWidget: (name: string) => void;
  countTutorAsk: () => void;
  exportData: () => ProgressData;
  importData: (data: ProgressData) => void;
  reset: () => void;
}

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const empty = (): ProgressData => ({ version: 1, concepts: {}, xp: 0, days: {}, widgetsTried: [], tutorAsks: 0 });
const blank = (): ConceptProgress => {
  const t = new Date().toISOString();
  return { stepsDone: [], checksDone: [], challengesDone: [], whysOpened: [], mastered: false, firstVisited: t, lastVisited: t };
};

type State = ProgressData & Actions;

export const useProgress = create<State>()(
  persist(
    (set, get) => {
      /** 개념 기록의 배열 필드에 항목을 한 번만 더하고, 처음일 때만 xp를 준다 */
      const addOnce = (
        conceptId: string,
        field: "stepsDone" | "checksDone" | "challengesDone" | "whysOpened",
        item: string,
        xp: number,
      ) =>
        set((s) => {
          const c = s.concepts[conceptId] ?? blank();
          if (c[field].includes(item)) return s;
          const day = today();
          return {
            concepts: { ...s.concepts, [conceptId]: { ...c, [field]: [...c[field], item], lastVisited: new Date().toISOString() } },
            xp: s.xp + xp,
            days: { ...s.days, [day]: (s.days[day] ?? 0) + xp },
          };
        });

      return {
        ...empty(),
        visit: (id) =>
          set((s) => ({
            concepts: { ...s.concepts, [id]: { ...(s.concepts[id] ?? blank()), lastVisited: new Date().toISOString() } },
          })),
        completeStep: (id, stepId) => addOnce(id, "stepsDone", stepId, XP.step),
        completeCheck: (id, key) => addOnce(id, "checksDone", key, XP.check),
        completeChallenge: (id, chId, level) => addOnce(id, "challengesDone", chId, XP.challenge[level]),
        openWhy: (id, whyId) => addOnce(id, "whysOpened", whyId, XP.why),
        markMastered: (id) =>
          set((s) => {
            const c = s.concepts[id] ?? blank();
            if (c.mastered) return s;
            const day = today();
            return {
              concepts: { ...s.concepts, [id]: { ...c, mastered: true } },
              xp: s.xp + XP.master,
              days: { ...s.days, [day]: (s.days[day] ?? 0) + XP.master },
            };
          }),
        tryWidget: (name) => set((s) => (s.widgetsTried.includes(name) ? s : { widgetsTried: [...s.widgetsTried, name] })),
        countTutorAsk: () => set((s) => ({ tutorAsks: s.tutorAsks + 1 })),
        exportData: () => {
          const { version, concepts, xp, days, widgetsTried, tutorAsks } = get();
          return { version, concepts, xp, days, widgetsTried, tutorAsks };
        },
        importData: (data) => {
          if (data?.version !== 1 || typeof data.concepts !== "object") throw new Error("알 수 없는 기록 형식이에요");
          set({ ...empty(), ...data });
        },
        reset: () => set(empty()),
      };
    },
    { name: "mathwell:progress", version: 1, skipHydration: true },
  ),
);

/** localStorage에서 기록을 읽어 왔는지. false인 동안은 기록에 의존하는 UI를 비워 둔다(SSR 불일치 방지). */
export function useProgressReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.resolve(useProgress.persist.rehydrate()).then(() => setReady(true));
  }, []);
  return ready;
}

/* ───────── 파생 값 ───────── */

export const statusOf = (c: ConceptProgress | undefined): ConceptStatus =>
  !c ? "new" : c.mastered ? "mastered" : "learning";

/** 오늘까지 이어진 연속 학습일(오늘 아직 안 했으면 어제까지를 센다) */
export function streakOf(days: Record<string, number>): number {
  const d = new Date();
  const key = (x: Date) =>
    `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  if (!days[key(d)]) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days[key(d)]) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/** 레벨: 필요한 xp가 조금씩 늘어난다. 레벨 n에 도달하려면 50·n·(n-1) xp */
export function levelOf(xp: number) {
  const level = Math.floor((1 + Math.sqrt(1 + (4 * xp) / 50)) / 2);
  const base = 50 * level * (level - 1);
  const next = 50 * (level + 1) * level;
  return { level, into: xp - base, span: next - base };
}
