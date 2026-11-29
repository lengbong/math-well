"use client";
/**
 * 프로필(아이) 관리. 한 PC를 여러 아이가 번갈아 쓴다.
 *
 * - 프로필 목록: localStorage `mathwell:profiles`
 * - 아이마다 기록: `mathwell:progress:<id>`, 튜터 대화: `mathwell:tutor:<id>:<개념 id>`
 * - 이번 탭에서 누가 쓰는지: sessionStorage `mathwell:picked`
 *   (프로필이 둘 이상이면 새 탭을 열 때마다 "누가 공부하나요?"를 묻는다)
 * - 프로필 기능 전에 쌓인 기록(`mathwell:progress`, `mathwell:tutor:<개념 id>`)은 처음 만든 프로필이 물려받는다.
 */
import { create } from "zustand";
import { GRADES } from "@/content/curriculum";
import type { GradeId } from "@/content/types";
import { emptyProgress, useProgress } from "./store";

export type ProfileColor = "brand" | "number" | "algebra" | "function" | "geometry" | "data";
export const PROFILE_COLORS: ProfileColor[] = ["brand", "function", "geometry", "algebra", "data", "number"];

/* ───────── 학년: 초5도 고를 수 있고, 3월마다 저절로 올라간다 ───────── */

/** 프로필 학년. 콘텐츠는 초6부터지만, 초5는 초6 단원 앞의 "기초 다지기"(초5 내용)부터 시작한다. */
export type ProfileGrade = "e5" | GradeId;
export const PROFILE_GRADES: { id: ProfileGrade; short: string; label: string }[] = [
  { id: "e5", short: "초5", label: "초등 5학년" },
  ...GRADES.map((g) => ({ id: g.id, short: g.short, label: g.label })),
];
const gradeIdx = (g: ProfileGrade) => Math.max(0, PROFILE_GRADES.findIndex((x) => x.id === g));
export const gradeInfo = (g: ProfileGrade) => PROFILE_GRADES[gradeIdx(g)];

/** 학년도: 3월에 시작한다(1~2월은 앞 해 학년도). */
export const schoolYear = (d = new Date()) => (d.getMonth() >= 2 ? d.getFullYear() : d.getFullYear() - 1);

/** 오늘 기준 학년: 정해 둔 학년에서 학년도가 바뀐 만큼 올린다(고3에서 멈춘다). */
export function currentGrade(p: Pick<Profile, "grade" | "gradeYear">): ProfileGrade {
  const i = gradeIdx(p.grade) + Math.max(0, schoolYear() - p.gradeYear);
  return PROFILE_GRADES[Math.min(i, PROFILE_GRADES.length - 1)].id;
}

/** 추천·시작점에 쓸 콘텐츠 학년(초5 → 초6의 기초 다지기부터) */
export const contentGrade = (g: ProfileGrade): GradeId => (g === "e5" ? "e6" : g);

export interface Profile {
  id: string;
  name: string;
  /** gradeYear 학년도에 정한 학년. 지금 학년은 currentGrade()로 구한다. */
  grade: ProfileGrade;
  gradeYear: number;
  color: ProfileColor;
  createdAt: string;
}

export const MAX_PROFILES = 6;
export const NAME_MAX = 10;

const PROFILES_KEY = "mathwell:profiles";
const PICKED_KEY = "mathwell:picked";
/** "아이 추가"·"다른 사람" 으로 고르기 화면을 일부러 연 경우(아이가 한 명이어도 자동으로 고르지 않는다) */
const FORCE_PICK_KEY = "mathwell:pick";
const LEGACY_PROGRESS = "mathwell:progress";
export const progressKey = (id: string) => `mathwell:progress:${id}`;
export const tutorKey = (profileId: string, conceptId: string) => `mathwell:tutor:${profileId}:${conceptId}`;

type Phase = "loading" | "pick" | "ready";

interface Stored {
  v: 1;
  profiles: Profile[];
  lastId: string | null;
}

interface State {
  phase: Phase;
  profiles: Profile[];
  activeId: string | null;
  /** 마지막으로 쓴 아이(고르기 화면에서 앞에 보여 준다) */
  lastId: string | null;
  boot: () => Promise<void>;
  /** 처음 고를 때(고르기 화면에서). 이미 다른 아이가 쓰던 화면이면 switchTo를 쓴다. */
  choose: (id: string) => Promise<void>;
  /** 쓰던 중에 다른 아이로 바꾸기: 화면에 남은 상태가 섞이지 않게 새로 연다. */
  switchTo: (id: string) => void;
  /** 고르기 화면으로 돌아가기 */
  requestPick: () => void;
  add: (input: { name: string; grade: ProfileGrade; color: ProfileColor }) => Promise<Profile>;
  update: (id: string, patch: Partial<Pick<Profile, "name" | "grade" | "color">>) => void;
  remove: (id: string) => void;
}

/* ───────── 저장소 도우미(막힌 브라우저에서도 죽지 않게) ───────── */

const ls = {
  get: (k: string) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* 저장 공간 없음 */
    }
  },
  del: (k: string) => {
    try {
      localStorage.removeItem(k);
    } catch {
      /* 무시 */
    }
  },
  keys: (): string[] => {
    try {
      return Object.keys(localStorage);
    } catch {
      return [];
    }
  },
};
const ss = {
  get: (k: string) => {
    try {
      return sessionStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string) => {
    try {
      sessionStorage.setItem(k, v);
    } catch {
      /* 무시 */
    }
  },
  del: (k: string) => {
    try {
      sessionStorage.removeItem(k);
    } catch {
      /* 무시 */
    }
  },
};

function readStored(): Stored {
  try {
    const d = JSON.parse(ls.get(PROFILES_KEY) ?? "null") as Stored | null;
    if (d?.v === 1 && Array.isArray(d.profiles)) {
      const profiles = d.profiles
        .filter((p) => p && typeof p.id === "string" && typeof p.name === "string")
        .map((p) => ({ ...p, gradeYear: Number.isFinite(p.gradeYear) ? p.gradeYear : schoolYear() }));
      return { v: 1, profiles, lastId: profiles.some((p) => p.id === d.lastId) ? d.lastId : null };
    }
  } catch {
    /* 깨진 값 */
  }
  return { v: 1, profiles: [], lastId: null };
}

const writeStored = (profiles: Profile[], lastId: string | null) =>
  ls.set(PROFILES_KEY, JSON.stringify({ v: 1, profiles, lastId } satisfies Stored));

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/** 그 아이의 기록 칸으로 바꿔 읽어 온다. 칸이 비어 있으면 빈 기록으로 시작한다. */
async function loadProgressFor(id: string) {
  const name = progressKey(id);
  useProgress.persist.setOptions({ name });
  if (ls.get(name)) await useProgress.persist.rehydrate();
  else useProgress.setState(emptyProgress());
}

/** 프로필 기능 전의 기록을 이 프로필로 옮긴다(처음 만든 프로필만). */
function adoptLegacy(id: string) {
  const legacy = ls.get(LEGACY_PROGRESS);
  if (legacy && !ls.get(progressKey(id))) {
    ls.set(progressKey(id), legacy);
    ls.del(LEGACY_PROGRESS);
  }
  for (const k of ls.keys()) {
    const m = k.match(/^mathwell:tutor:([^:]+)$/); // 예전 형식: mathwell:tutor:<개념 id>
    if (!m) continue;
    const v = ls.get(k);
    if (v) ls.set(tutorKey(id, m[1]), v);
    ls.del(k);
  }
}

/** 고르기 화면에서 보여 줄 레벨 계산용: 그 아이의 xp만 살짝 읽는다. */
export function peekXp(id: string): number {
  try {
    const d = JSON.parse(ls.get(progressKey(id)) ?? "null") as { state?: { xp?: number } } | null;
    return Number(d?.state?.xp) || 0;
  } catch {
    return 0;
  }
}

export const useProfiles = create<State>()((set, get) => ({
  phase: "loading",
  profiles: [],
  activeId: null,
  lastId: null,

  boot: async () => {
    if (get().phase !== "loading") return;
    const { profiles, lastId } = readStored();
    set({ profiles, lastId });
    const picked = ss.get(PICKED_KEY);
    const forced = ss.get(FORCE_PICK_KEY) === "1";
    const target = forced
      ? null
      : profiles.length === 1
        ? profiles[0].id
        : (profiles.find((p) => p.id === picked)?.id ?? null);
    if (target) await get().choose(target);
    else set({ phase: "pick" });
  },

  choose: async (id) => {
    if (!get().profiles.some((p) => p.id === id)) return;
    await loadProgressFor(id);
    ss.set(PICKED_KEY, id);
    ss.del(FORCE_PICK_KEY);
    writeStored(get().profiles, id);
    set({ activeId: id, lastId: id, phase: "ready" });
  },

  switchTo: (id) => {
    if (id === get().activeId) return;
    ss.set(PICKED_KEY, id);
    writeStored(get().profiles, id);
    location.reload();
  },

  requestPick: () => {
    ss.del(PICKED_KEY);
    ss.set(FORCE_PICK_KEY, "1");
    if (get().phase === "ready") location.reload();
    else set({ phase: "pick" });
  },

  add: async ({ name, grade, color }) => {
    const p: Profile = {
      id: newId(),
      name: name.trim().slice(0, NAME_MAX) || "이름 없음",
      grade,
      gradeYear: schoolYear(),
      color,
      createdAt: new Date().toISOString(),
    };
    const first = get().profiles.length === 0;
    const profiles = [...get().profiles, p].slice(0, MAX_PROFILES);
    if (first) adoptLegacy(p.id);
    writeStored(profiles, get().lastId);
    set({ profiles });
    return p;
  },

  update: (id, patch) => {
    const profiles = get().profiles.map((p) =>
      p.id === id
        ? { ...p, ...patch, ...(patch.grade ? { gradeYear: schoolYear() } : {}), name: patch.name !== undefined ? patch.name.trim().slice(0, NAME_MAX) || p.name : p.name }
        : p,
    );
    writeStored(profiles, get().lastId);
    set({ profiles });
  },

  remove: (id) => {
    const profiles = get().profiles.filter((p) => p.id !== id);
    ls.del(progressKey(id));
    for (const k of ls.keys()) if (k.startsWith(`mathwell:tutor:${id}:`)) ls.del(k);
    const lastId = get().lastId === id ? null : get().lastId;
    writeStored(profiles, lastId);
    set({ profiles, lastId });
    if (get().activeId === id) {
      ss.del(PICKED_KEY);
      location.reload();
    }
  },
}));

/** 프로필을 고르고 그 아이의 기록을 읽어 왔는지. */
export function useProgressReady() {
  return useProfiles((s) => s.phase === "ready");
}

/** 지금 공부하는 아이(고르기 전이면 null) */
export function useActiveProfile(): Profile | null {
  return useProfiles((s) => s.profiles.find((p) => p.id === s.activeId) ?? null);
}
