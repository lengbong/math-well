"use client";
/**
 * 프로필(아이) 관리. 한 PC를 여러 아이가 번갈아 쓴다.
 *
 * - 프로필 목록: localStorage `mathwell:profiles`
 * - 아이마다 기록: `mathwell:progress:<id>`, 튜터 대화: `mathwell:tutor:<id>:<개념 id>`
 * - 이번 탭에서 누가 쓰는지: sessionStorage `mathwell:picked`
 *   (프로필이 둘 이상이면 새 탭을 열 때마다 "누가 공부하나요?"를 묻는다)
 * - 주인 없는 기록 `mathwell:progress`: 공유받은 레슨 링크로 처음 온 학생(손님)이 이름을 정하기 전에 한 것과
 *   프로필 기능 전에 쌓인 것. 튜터 대화(`mathwell:tutor:_:<개념 id>`, 예전 `mathwell:tutor:<개념 id>`)와 함께 처음 만든 프로필이 물려받는다.
 * - 탭이 여럿이면 목록도 기록도 다른 탭의 변화를 바로 받아들이고, 옛것으로 덮어쓰지 않는다(cell.ts).
 */
import { create } from "zustand";
import { GRADES } from "@/content/curriculum";
import type { GradeId } from "@/content/types";
import { isoToDay } from "@/lib/review/dates";
import { Cell, type Change } from "./cell";
import { itemKeys, probeStorage, readItem, removeItem, tabStore, writeItem } from "./storage";
import { closeRecord, moveRecord, openRecord, peekRecord, recordKey, syncRecord, useProgress } from "./store";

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
  /** 이름·학년·색을 마지막으로 정한 때(ms). 기기 사이에서 더 나중에 고친 쪽을 따른다(lib/sync). 없으면 0으로 본다 */
  editedAt?: number;
}

export const MAX_PROFILES = 6;
export const NAME_MAX = 10;

const PROFILES_KEY = "mathwell:profiles";
const PICKED_KEY = "mathwell:picked";
/** "아이 추가"·"다른 사람" 으로 고르기 화면을 일부러 연 경우(아이가 한 명이어도 자동으로 고르지 않는다) */
const FORCE_PICK_KEY = "mathwell:pick";
/** 주인 없는 기록(손님·프로필 기능 전). 이름을 정하면 그 아이의 칸으로 옮긴다 */
const GUEST_PROGRESS = "mathwell:progress";
/** 손님의 튜터 대화 칸에 프로필 id 대신 들어가는 말 */
export const GUEST_ID = "_";
export const progressKey = (id: string) => `mathwell:progress:${id}`;
export const tutorKey = (profileId: string, conceptId: string) => `mathwell:tutor:${profileId}:${conceptId}`;

type Phase = "loading" | "pick" | "ready";

/** 프로필 목록 칸에 담는 것 */
interface Family {
  profiles: Profile[];
  /** 마지막으로 쓴 아이(고르기 화면에서 앞에 보여 준다) */
  lastId: string | null;
}

/** 목록에는 없는데 남아 있는 기록(목록이 깨졌거나 사라졌을 때). 등록 화면에서 "이어 하기"를 권한다 */
export interface Leftover {
  id: string;
  xp: number;
  mastered: number;
  /** 마지막으로 공부한 날(YYYY-MM-DD) */
  lastDay: string | null;
}

export interface NewProfile {
  name: string;
  grade: ProfileGrade;
  color: ProfileColor;
  /** 남아 있는 기록을 이어 할 때 그 기록의 id(Leftover.id) */
  recordId?: string;
}

/** step = 첫 단계를 마쳤을 때, master = 개념을 익혔을 때, self = 학생이 머리줄에서 눌렀을 때 */
export type AskReason = "step" | "master" | "self";

interface State extends Family {
  /** ready인데 activeId가 없으면 손님(이름을 정하지 않고 공유받은 레슨을 보는 중) */
  phase: Phase;
  activeId: string | null;
  leftovers: Leftover[];
  /** 손님으로 한 것이 있어, 이름을 정하면 그대로 이어지는지 */
  guestWork: boolean;
  /** 이 탭에서 쓰던 아이가 다른 탭에서 지워졌으면 그 이름 */
  removed: string | null;
  /** 손님에게 이름을 묻는 창(왜 묻는지). null이면 닫혀 있다 */
  asking: AskReason | null;
  boot: () => Promise<void>;
  /** 처음 고를 때(고르기 화면에서). 이미 다른 아이가 쓰던 화면이면 switchTo를 쓴다. */
  choose: (id: string) => Promise<void>;
  /** 쓰던 중에 다른 아이로 바꾸기: 화면에 남은 상태가 섞이지 않게 새로 연다. */
  switchTo: (id: string) => void;
  /** 고르기 화면으로 돌아가기 */
  requestPick: () => void;
  add: (input: NewProfile) => Promise<Profile>;
  update: (id: string, patch: Partial<Pick<Profile, "name" | "grade" | "color">>) => void;
  remove: (id: string) => void;
  /** 이름을 정하지 않고 들어오기(canBeGuest일 때만) */
  startGuest: () => void;
  /** 손님이 레슨 밖으로 나가면 등록 화면으로. 한 것은 그대로 들고 있다. */
  stopGuest: () => void;
  setAsking: (asking: AskReason | null) => void;
}

/* ───────── 프로필 목록 칸 ───────── */

const family = new Cell<Family>({
  empty: () => ({ profiles: [], lastId: null }),
  encode: ({ profiles, lastId }) => JSON.stringify({ v: 1, profiles, lastId }),
  decode: (raw) => {
    const d = JSON.parse(raw) as { v?: unknown; profiles?: unknown; lastId?: unknown } | null;
    if (d?.v !== 1 || !Array.isArray(d.profiles)) return null;
    const profiles = (d.profiles as Profile[])
      .filter((p) => p && typeof p.id === "string" && typeof p.name === "string")
      .map((p) => ({ ...p, gradeYear: Number.isFinite(p.gradeYear) ? p.gradeYear : schoolYear() }));
    const lastId = profiles.find((p) => p.id === d.lastId)?.id ?? null;
    return { value: { profiles, lastId }, lossy: profiles.length !== d.profiles.length };
  },
  // 저장된 목록이 맞다. 그 위에 저장하지 못한 것만 다시 한다(추가·고치기·지우기는 id로 하는 일이라 다시 해도 된다).
  combine: (_mine, theirs, unsaved) => unsaved.reduce((v, run) => run(v), theirs),
});

/** 화면에 보이는 목록을 저장된 목록에 맞춘다 */
function refresh() {
  const { profiles, lastId } = family.value;
  const guest = profiles.length ? null : recordKey() === GUEST_PROGRESS ? useProgress.getState() : peekRecord(GUEST_PROGRESS);
  useProfiles.setState({ profiles, lastId, leftovers: findLeftovers(profiles), guestWork: !!guest?.xp });
}

function editFamily(run: Change<Family>) {
  syncProfiles();
  family.change(run);
  refresh();
}

/** 목록에는 없는데 남아 있는 기록들(최근 것부터) */
function findLeftovers(profiles: Profile[]): Leftover[] {
  const found: Leftover[] = [];
  for (const k of itemKeys()) {
    const id = k.match(/^mathwell:progress:([^:_][^:]*)$/)?.[1];
    if (!id || profiles.some((p) => p.id === id)) continue;
    const d = peekRecord(k);
    if (!d || (!d.xp && !Object.keys(d.concepts).length)) continue;
    const seen = Object.values(d.concepts).map((c) => isoToDay(c.lastVisited) ?? "");
    const lastDay = [...Object.keys(d.days), ...seen].sort().at(-1) || null;
    found.push({ id, xp: d.xp, mastered: Object.values(d.concepts).filter((c) => c.mastered).length, lastDay });
  }
  return found.sort((a, b) => (b.lastDay ?? "").localeCompare(a.lastDay ?? ""));
}

/* ───────── 다른 탭과 맞추기 ───────── */

/** 다른 탭이 목록을 바꿨으면 받아들인다 */
function syncProfiles() {
  if (family.pull()) followFamily();
}

/** 기록을 쓰기 직전에(store.ts). 목록이 저장되어 있지 않으면 함께 쓴다 — 기록만 남고 누구 것인지 모르게 되지 않도록 */
export function beforeRecordWrite() {
  syncProfiles();
  family.flush();
}

function followFamily() {
  const { phase, activeId, profiles: before } = useProfiles.getState();
  const { profiles } = family.value;
  if (activeId && !profiles.some((p) => p.id === activeId)) {
    const mine = before.find((p) => p.id === activeId);
    // 지울 때는 기록 칸부터 지운다(remove). 칸이 남아 있으면 지운 것이 아니라 새로 고치지 않은 예전 화면이 옛 목록을 쓴 것이다.
    if (mine && readItem(progressKey(activeId))) family.change((f) => ({ ...f, profiles: [...f.profiles, mine] }));
    else {
      closeRecord();
      tabStore.del(PICKED_KEY);
      useProfiles.setState({ phase: "pick", activeId: null, removed: mine?.name ?? null });
    }
  } else if (!activeId && phase !== "loading" && !before.length && profiles.length) {
    // 이름을 정하지 않고 쓰던 탭: 다른 탭에서 이름을 정했으면 같은 아이로 이어 간다. 둘 이상이면 누구인지 묻는다.
    if (profiles.length === 1) {
      if (recordKey() === GUEST_PROGRESS) moveRecord(progressKey(profiles[0].id));
      enter(profiles[0].id);
    } else {
      closeRecord();
      useProfiles.setState({ phase: "pick", asking: null });
    }
  }
  refresh();
}

function syncAll() {
  syncProfiles();
  syncRecord();
}

/** 다른 탭의 변화를 듣는다. 뒤로 가기로 되살아난 화면이나 얼려 둔 탭은 그동안의 알림을 못 받았으니 돌아올 때 다시 읽는다. */
function listen() {
  if (typeof window === "undefined" || !window.addEventListener) return;
  window.addEventListener("storage", (e) => {
    if (e.key === null || e.key === PROFILES_KEY || e.key === recordKey()) syncAll();
  });
  window.addEventListener("pageshow", (e) => e.persisted && syncAll());
  document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && syncAll());
}

/**
 * 다른 기기에서 온 프로필을 목록에 반영한다(lib/sync). 새 아이는 더하고(자리가 있을 때까지), 이미 있는 아이는 정보를 고친다.
 * 지우는 것은 remove로 한다. 더하지 못한(자리가 없는) 아이의 id를 돌려준다.
 */
export function mergeProfiles(incoming: Profile[]): string[] {
  const skipped: string[] = [];
  editFamily((f) => {
    let profiles = f.profiles;
    for (const p of incoming) {
      const at = profiles.findIndex((x) => x.id === p.id);
      if (at >= 0) profiles = profiles.map((x, i) => (i === at ? { ...x, ...p } : x));
      else if (profiles.length < MAX_PROFILES) profiles = [...profiles, p];
    }
    return profiles === f.profiles ? f : { ...f, profiles };
  });
  const have = new Set(family.value.profiles.map((p) => p.id));
  for (const p of incoming) if (!have.has(p.id)) skipped.push(p.id);
  return skipped;
}

/** 저장된 목록을 지금 다시 읽은 것(다른 탭의 변화까지) */
export function currentProfiles(): Profile[] {
  syncProfiles();
  return family.value.profiles;
}

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/** 이 아이로 공부를 시작한다(기록 칸을 연다) */
function enter(id: string) {
  openRecord(progressKey(id));
  tabStore.set(PICKED_KEY, id);
  tabStore.del(FORCE_PICK_KEY);
  family.change((f) => (f.lastId === id ? f : { ...f, lastId: id }));
  useProfiles.setState({ activeId: id, phase: "ready", removed: null, asking: null });
  refresh();
}

/** 주인 없는 기록과 튜터 대화를 이 프로필로 옮긴다(처음 만든 프로필만). 옮겨 쓴 것이 확인된 것만 원래 칸에서 지운다. */
function adoptGuest(id: string) {
  openRecord(GUEST_PROGRESS);
  if (moveRecord(progressKey(id))) removeItem(GUEST_PROGRESS);
  for (const k of itemKeys()) {
    // 손님: mathwell:tutor:_:<개념 id> · 프로필 기능 전: mathwell:tutor:<개념 id>
    const conceptId = k.match(/^mathwell:tutor:(?:_:)?([^:]+)$/)?.[1];
    if (!conceptId) continue;
    const v = readItem(k);
    if (!v || readItem(tutorKey(id, conceptId)) || writeItem(tutorKey(id, conceptId), v)) removeItem(k);
  }
}

/** 고르기 화면에서 보여 줄 레벨 계산용: 그 아이의 xp만 살짝 읽는다. */
export const peekXp = (id: string): number => peekRecord(progressKey(id))?.xp ?? 0;

export const useProfiles = create<State>()((set, get) => ({
  phase: "loading",
  profiles: [],
  activeId: null,
  lastId: null,
  leftovers: [],
  guestWork: false,
  removed: null,
  asking: null,

  boot: async () => {
    if (get().phase !== "loading") return;
    probeStorage();
    listen();
    family.open(PROFILES_KEY);
    refresh();
    const { profiles } = get();
    const picked = tabStore.get(PICKED_KEY);
    const forced = tabStore.get(FORCE_PICK_KEY) === "1";
    const target = forced
      ? null
      : profiles.length === 1
        ? profiles[0].id
        : (profiles.find((p) => p.id === picked)?.id ?? null);
    if (target) {
      // 이름을 정할 때 자리가 없어 손님 기록을 옮기지 못했으면(원래 칸에 남아 있다) 이번에 옮긴다
      if (profiles.length === 1 && readItem(progressKey(target)) === null && readItem(GUEST_PROGRESS)) adoptGuest(target);
      enter(target);
    } else set({ phase: "pick" });
  },

  choose: async (id) => {
    if (get().profiles.some((p) => p.id === id)) enter(id);
  },

  switchTo: (id) => {
    if (id === get().activeId) return;
    tabStore.set(PICKED_KEY, id);
    editFamily((f) => ({ ...f, lastId: id }));
    location.reload();
  },

  requestPick: () => {
    tabStore.del(PICKED_KEY);
    tabStore.set(FORCE_PICK_KEY, "1");
    if (get().phase === "ready") location.reload();
    else set({ phase: "pick" });
  },

  add: async ({ name, grade, color, recordId }) => {
    const p: Profile = {
      id: recordId ?? newId(),
      name: name.trim().slice(0, NAME_MAX) || "이름 없음",
      grade,
      gradeYear: schoolYear(),
      color,
      createdAt: new Date().toISOString(),
      editedAt: Date.now(),
    };
    syncProfiles();
    if (!get().profiles.length) adoptGuest(p.id);
    editFamily((f) =>
      f.profiles.length >= MAX_PROFILES || f.profiles.some((x) => x.id === p.id) ? f : { ...f, profiles: [...f.profiles, p] },
    );
    return p;
  },

  update: (id, patch) =>
    editFamily((f) => ({
      ...f,
      profiles: f.profiles.map((p) =>
        p.id === id
          ? { ...p, ...patch, editedAt: Date.now(), ...(patch.grade ? { gradeYear: schoolYear() } : {}), name: patch.name !== undefined ? patch.name.trim().slice(0, NAME_MAX) || p.name : p.name }
          : p,
      ),
    })),

  remove: (id) => {
    const active = get().activeId === id;
    // 새로 고칠 때까지 남은 화면이 지운 기록을 다시 쓰지 않게 먼저 손을 뗀다
    if (active) closeRecord();
    removeItem(progressKey(id));
    for (const k of itemKeys()) if (k.startsWith(`mathwell:tutor:${id}:`)) removeItem(k);
    family.change((f) => ({ profiles: f.profiles.filter((p) => p.id !== id), lastId: f.lastId === id ? null : f.lastId }));
    refresh();
    if (active) {
      tabStore.del(PICKED_KEY);
      location.reload();
    }
  },

  startGuest: () => {
    if (!canBeGuest(get())) return;
    openRecord(GUEST_PROGRESS);
    set({ phase: "ready" });
  },

  stopGuest: () => {
    if (!isGuest(get())) return;
    set({ phase: "pick", asking: null });
    refresh();
  },

  setAsking: (asking) => set({ asking: isGuest(get()) ? asking : null }),
}));

/** 이름을 정하지 않고 레슨을 봐도 되는지: 이 브라우저에 처음 온 것이 분명할 때만(누구의 기록인지 헷갈릴 일이 없을 때) */
export const canBeGuest = (s: Pick<State, "phase" | "profiles" | "leftovers" | "removed">) =>
  s.phase === "pick" && !s.profiles.length && !s.leftovers.length && !s.removed;

const isGuest = (s: Pick<State, "phase" | "activeId">) => s.phase === "ready" && !s.activeId;

/** 이름을 정하지 않고 공유받은 레슨을 보는 중인지 */
export const useIsGuest = () => useProfiles(isGuest);

/** 프로필을 고르고 그 아이의 기록을 읽어 왔는지. */
export function useProgressReady() {
  return useProfiles((s) => s.phase === "ready");
}

/** 지금 공부하는 아이(고르기 전이면 null) */
export function useActiveProfile(): Profile | null {
  return useProfiles((s) => s.profiles.find((p) => p.id === s.activeId) ?? null);
}
