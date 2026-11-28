"use client";
/**
 * 학습 기록 저장소. v1은 브라우저(localStorage)에만 저장한다.
 * 기록은 프로필(아이)마다 따로 `mathwell:progress:<프로필 id>`에 둔다. 어느 칸을 쓸지는 profiles.ts가 정한다.
 * 나중에 계정 동기화를 붙일 때는 ProgressData를 그대로 서버에 올리면 된다
 * (exportData / importData가 그 경계다).
 */
import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";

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

export const emptyProgress = (): ProgressData => ({ version: 1, concepts: {}, xp: 0, days: {}, widgetsTried: [], tutorAsks: 0 });
const blank = (): ConceptProgress => {
  const t = new Date().toISOString();
  return { stepsDone: [], checksDone: [], challengesDone: [], whysOpened: [], mastered: false, firstVisited: t, lastVisited: t };
};

type State = ProgressData & Actions;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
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
