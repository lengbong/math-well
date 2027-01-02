"use client";
/**
 * 학습 기록 저장소. v1은 브라우저(localStorage)에만 저장한다.
 * 기록은 프로필(아이)마다 따로 `mathwell:progress:<프로필 id>`에 둔다. 어느 칸을 쓸지는 profiles.ts가 정한다.
 * 나중에 계정 동기화를 붙일 때는 ProgressData를 그대로 서버에 올리면 된다
 * (exportData / importData가 그 경계다).
 */
import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { addDays, todayKey } from "@/lib/review/dates";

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
  /**
   * 문제마다의 풀이 기록(복습·오답 노트용). 없을 수 있다(예전 기록).
   * 키: 도전 과제는 `c:<도전 id>`, 본문 확인 문제는 `k:<블록 경로>`(checksDone의 키와 같은 경로).
   */
  qs?: Record<string, QuestionStat>;
  /** 문제 풀이(개념마다 50문제) 기록. 문제 번호는 0부터. 없으면 아직 안 푼 것 */
  practice?: PracticeProgress;
  /** 간격 반복 복습 일정. 익히면 생긴다. 없으면(예전 기록) 익힌 개념은 lastVisited 다음 날을 복습일로 본다. */
  review?: ReviewSchedule;
}

export interface PracticeProgress {
  /** 맞힌 문제 번호 */
  done: number[];
  /** 틀린 적이 있는 문제 번호(맞힌 뒤에도 남는다 — "틀렸던 문제 다시 풀기"에 쓴다) */
  miss: number[];
}

/** 한 문제의 기록. 작게 저장하려고 기본값(없음·0)인 칸은 넣지 않는다. */
export interface QuestionStat {
  /** 1 = 처음 맞히기 전에 틀린 적이 있어요 */
  miss?: 1;
  /** 한 번에 열어 본 힌트 수의 최댓값 */
  hints?: number;
  /** 마지막으로 맞힌 날(YYYY-MM-DD) */
  ok?: string;
  /** 1 = 오답 노트에 들어 있어요(틀렸거나 힌트를 2개 이상 열었을 때) */
  note?: 1;
  /** 오답 노트에 있는 동안 깨끗하게(틀리지 않고 힌트 1개 이하) 연달아 맞힌 횟수. 2가 되면 빠진다 */
  run?: number;
  /** 오답 노트에서 빠진(정복한) 마지막 날 */
  cleared?: string;
}

export interface ReviewSchedule {
  /** REVIEW_INTERVALS의 몇 번째 간격에 있는지(0 = 1일) */
  stage: number;
  /** 다음 복습일(YYYY-MM-DD). 이 날이 되면 "오늘의 복습"에 나온다 */
  due: string;
  /** 마지막으로 복습한 날 */
  last?: string;
  /** 복습한 날들(최근 것만 조금) */
  log?: string[];
}

/** 복습 간격(일): 익힘 → 1일 → 3일 → 7일 → 21일 → 60일 → 이후 60일마다. 복습에서 놓치면 처음(1일)으로. */
export const REVIEW_INTERVALS = [1, 3, 7, 21, 60] as const;

/** QuestionCard가 알려 주는 풀이 사건 */
export type AttemptEvent =
  | { t: "miss" }
  | { t: "hint"; n: number }
  | { t: "solved"; wrong: number; hints: number }
  /** 복습에서 "넘어갈게요"(놓친 것으로 본다) */
  | { t: "skip" };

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

export const XP = { step: 5, check: 5, why: 2, challenge: { 1: 10, 2: 20, 3: 30 }, master: 50, review: 3, practice: 2 } as const;

interface Actions {
  visit: (conceptId: string) => void;
  completeStep: (conceptId: string, stepId: string) => void;
  completeCheck: (conceptId: string, checkKey: string) => void;
  completeChallenge: (conceptId: string, challengeId: string, level: 1 | 2 | 3) => void;
  openWhy: (conceptId: string, whyId: string) => void;
  /** 레슨 화면이 "모든 단계 + 도전 과제 절반 이상"을 확인하고 부른다 */
  markMastered: (conceptId: string) => void;
  /**
   * 문제 풀이 사건을 기록한다(오답 노트 넣고 빼기, 마지막으로 맞힌 날).
   * xp를 주면 맞혔을 때만 더한다(복습·오답 노트 다시 풀기). 레슨의 xp는 기존 completeCheck/completeChallenge가 준다.
   */
  recordAttempt: (conceptId: string, key: string, ev: AttemptEvent, opts?: { xp?: number }) => void;
  /** 문제 풀이에서 n번 문제를 틀렸을 때 */
  missPractice: (conceptId: string, n: number) => void;
  /** 문제 풀이에서 n번 문제를 맞혔을 때(처음 맞힐 때만 xp) */
  solvePractice: (conceptId: string, n: number) => void;
  /** 오늘의 복습에서 이 개념 문제를 다 풀었을 때. remembered=false면 간격을 처음으로 */
  finishReview: (conceptId: string, remembered: boolean) => void;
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

export const emptyProgress = (): ProgressData => ({ version: 1, concepts: {}, xp: 0, days: {}, widgetsTried: [], tutorAsks: 0 });
const blank = (): ConceptProgress => {
  const t = new Date().toISOString();
  return { stepsDone: [], checksDone: [], challengesDone: [], whysOpened: [], mastered: false, firstVisited: t, lastVisited: t };
};

type State = ProgressData & Actions;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const indexes = (v: unknown): number[] =>
  Array.isArray(v) ? [...new Set(v.filter((x): x is number => Number.isInteger(x) && x >= 0 && x < 1000))] : [];
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : Number(v) || 0);

/**
 * 저장된(또는 가져온) 기록에서 아는 칸만 형을 맞춰 옮긴다. 손상된 값(concepts: null, 배열 칸에 다른 값 등)이
 * 화면을 죽이지 않게 하고, 파일에 든 다른 키가 스토어의 동작을 덮어쓰지 않게 한다.
 */
function sanitizeProgress(d: Record<string, unknown>): ProgressData {
  const concepts: ProgressData["concepts"] = {};
  if (isRecord(d.concepts)) {
    for (const [id, raw] of Object.entries(d.concepts)) {
      if (!isRecord(raw)) continue;
      const base = blank();
      concepts[id] = {
        stepsDone: strings(raw.stepsDone),
        checksDone: strings(raw.checksDone),
        challengesDone: strings(raw.challengesDone),
        whysOpened: strings(raw.whysOpened),
        mastered: raw.mastered === true,
        firstVisited: typeof raw.firstVisited === "string" ? raw.firstVisited : base.firstVisited,
        lastVisited: typeof raw.lastVisited === "string" ? raw.lastVisited : base.lastVisited,
      };
      // 복습·오답 노트 기록(없을 수 있는 칸). 모양이 맞는 것만 옮긴다.
      if (isRecord(raw.qs)) {
        const qs: Record<string, QuestionStat> = {};
        for (const [k, q] of Object.entries(raw.qs)) if (isRecord(q)) qs[k] = q as QuestionStat;
        concepts[id].qs = qs;
      }
      if (isRecord(raw.practice)) concepts[id].practice = { done: indexes(raw.practice.done), miss: indexes(raw.practice.miss) };
      if (isRecord(raw.review) && typeof raw.review.due === "string" && typeof raw.review.stage === "number") {
        concepts[id].review = raw.review as unknown as ReviewSchedule;
      }
    }
  }
  const days: ProgressData["days"] = {};
  if (isRecord(d.days)) for (const [k, v] of Object.entries(d.days)) if (num(v) > 0) days[k] = num(v);
  return { version: 1, concepts, xp: num(d.xp), days, widgetsTried: strings(d.widgetsTried), tutorAsks: num(d.tutorAsks) };
}

/**
 * 막히거나 꽉 찬 localStorage에서도 죽지 않는 저장소. 쓰기에 실패하면 기록은 화면(메모리)에서만 이어진다.
 * 감싸지 않으면 저장 실패가 기록 동작(completeStep 등)과 프로필 고르기 밖으로 예외로 튀어나온다.
 */
const safeStorage: StateStorage = {
  getItem: (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  setItem: (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* 저장 공간 없음·막힘 */
    }
  },
  removeItem: (k) => {
    try {
      localStorage.removeItem(k);
    } catch {
      /* 무시 */
    }
  },
};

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
        ...emptyProgress(),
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
              concepts: {
                ...s.concepts,
                [id]: { ...c, mastered: true, review: c.review ?? { stage: 0, due: addDays(todayKey(), REVIEW_INTERVALS[0]) } },
              },
              xp: s.xp + XP.master,
              days: { ...s.days, [day]: (s.days[day] ?? 0) + XP.master },
            };
          }),
        recordAttempt: (id, key, ev, opts) =>
          set((s) => {
            const c = s.concepts[id] ?? blank();
            const prev = c.qs?.[key];
            const q: QuestionStat = { ...prev };
            const day = today();
            let gain = 0;
            const toNote = () => {
              q.note = 1;
              delete q.run;
            };
            if (ev.t === "miss" || ev.t === "skip") {
              if (!q.ok) q.miss = 1;
              toNote();
            } else if (ev.t === "hint") {
              if (ev.n > (q.hints ?? 0)) q.hints = ev.n;
              if (ev.n >= 2) toNote();
            } else {
              q.ok = day;
              if (ev.hints > (q.hints ?? 0)) q.hints = ev.hints;
              const clean = ev.wrong === 0 && ev.hints < 2;
              if (!clean) toNote();
              else if (q.note) {
                const run = (q.run ?? 0) + 1;
                if (run >= 2) {
                  delete q.note;
                  delete q.run;
                  q.cleared = day;
                } else q.run = run;
              }
              gain = opts?.xp ?? 0;
            }
            if (prev && JSON.stringify(prev) === JSON.stringify(q) && !gain) return s;
            return {
              concepts: { ...s.concepts, [id]: { ...c, qs: { ...c.qs, [key]: q } } },
              ...(gain ? { xp: s.xp + gain, days: { ...s.days, [day]: (s.days[day] ?? 0) + gain } } : {}),
            };
          }),
        missPractice: (id, n) =>
          set((s) => {
            const c = s.concepts[id] ?? blank();
            const p = c.practice ?? { done: [], miss: [] };
            if (p.miss.includes(n)) return s;
            return { concepts: { ...s.concepts, [id]: { ...c, practice: { ...p, miss: [...p.miss, n] } } } };
          }),
        solvePractice: (id, n) =>
          set((s) => {
            const c = s.concepts[id] ?? blank();
            const p = c.practice ?? { done: [], miss: [] };
            if (p.done.includes(n)) return s;
            const day = today();
            return {
              concepts: { ...s.concepts, [id]: { ...c, practice: { ...p, done: [...p.done, n] }, lastVisited: new Date().toISOString() } },
              xp: s.xp + XP.practice,
              days: { ...s.days, [day]: (s.days[day] ?? 0) + XP.practice },
            };
          }),
        finishReview: (id, remembered) =>
          set((s) => {
            const c = s.concepts[id];
            if (!c) return s;
            const day = today();
            const last = REVIEW_INTERVALS.length - 1;
            const stage = remembered ? Math.min((c.review?.stage ?? 0) + 1, last) : 0;
            const log = [...(c.review?.log ?? []).filter((d) => d !== day), day].slice(-30);
            const review: ReviewSchedule = { stage, due: addDays(day, REVIEW_INTERVALS[stage]), last: day, log };
            return { concepts: { ...s.concepts, [id]: { ...c, review } } };
          }),
        tryWidget: (name) => set((s) => (s.widgetsTried.includes(name) ? s : { widgetsTried: [...s.widgetsTried, name] })),
        countTutorAsk: () => set((s) => ({ tutorAsks: s.tutorAsks + 1 })),
        exportData: () => {
          const { version, concepts, xp, days, widgetsTried, tutorAsks } = get();
          return { version, concepts, xp, days, widgetsTried, tutorAsks };
        },
        importData: (data) => {
          const d: unknown = data;
          if (!isRecord(d) || d.version !== 1 || !isRecord(d.concepts)) throw new Error("알 수 없는 기록 형식이에요");
          set(sanitizeProgress(d));
        },
        reset: () => set(emptyProgress()),
      };
    },
    // 이름은 프로필을 고를 때 profiles.ts가 바꾼다. 고르기 전에는 아무 칸도 건드리지 않는다.
    {
      name: "mathwell:progress:_none",
      version: 1,
      skipHydration: true,
      storage: createJSONStorage(() => safeStorage),
      // 저장된 칸이 JSON으로는 읽혀도 모양이 망가져 있을 수 있다(concepts: null 등). 읽을 때도 같은 검사를 거친다.
      merge: (persisted, current) => (isRecord(persisted) ? { ...current, ...sanitizeProgress(persisted) } : current),
    },
  ),
);

/** 프로필을 고르고 그 아이의 기록을 읽어 왔는지. false인 동안은 기록에 의존하는 UI를 비워 둔다. */
export { useProgressReady } from "./profiles";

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
