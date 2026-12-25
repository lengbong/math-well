"use client";
/**
 * 학습 기록 저장소. v1은 브라우저(localStorage)에만 저장한다.
 * 기록은 프로필(아이)마다 따로 `mathwell:progress:<프로필 id>`에 둔다. 어느 칸을 쓸지는 profiles.ts가 정한다.
 * 나중에 계정 동기화를 붙일 때는 ProgressData를 그대로 서버에 올리면 된다
 * (exportData / importData가 그 경계다).
 */
import { create } from "zustand";
import { addDays, todayKey } from "@/lib/review/dates";
import { applyAttempt, tidyStat } from "@/lib/review/note";
import { Cell, type Change } from "./cell";
import { mergeProgress } from "./merge";
import { beforeRecordWrite } from "./profiles";
import { readItem, writeRecord } from "./storage";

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
  /** 간격 반복 복습 일정. 익히면 생긴다. 없으면(예전 기록) 익힌 개념은 lastVisited 다음 날을 복습일로 본다. */
  review?: ReviewSchedule;
}

/** 한 문제의 기록. 작게 저장하려고 기본값(없음·0)인 칸은 넣지 않는다. */
export interface QuestionStat {
  /** 1 = 처음 맞히기 전에 틀린 적이 있어요 */
  miss?: 1;
  /** 한 번에 열어 본 힌트 수의 최댓값 */
  hints?: number;
  /** 마지막으로 맞힌 날(YYYY-MM-DD) */
  ok?: string;
  /** 1 = 오답 노트에 들어 있어요. 넣고 빼는 규칙은 lib/review/note.ts */
  note?: 1;
  /** 1 = 노트에 이번 실수로 막 들어왔어요(전부터 있던 문제가 아님). 바로 고쳐 맞히면 도로 뺀다. 없을 수 있다(예전 기록) */
  fresh?: 1;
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
  /** 틀렸다. 한 문제를 푸는 동안 처음 틀릴 때 한 번만 온다(몇 번 틀렸는지는 solved의 wrong) */
  | { t: "miss" }
  | { t: "hint"; n: number }
  | { t: "solved"; wrong: number; hints: number }
  /** 복습에서 "잘 모르겠어요, 풀이 볼게요"(놓친 것으로 본다) */
  | { t: "skip" }
  /** 힌트를 다 쓰고도 막혀 "풀이 같이 보기"를 열었다(놓친 것으로 본다 — 맞힌 것으로 세지 않고 오답 노트로) */
  | { t: "reveal" };

/** 단원 평가 한 단원의 기록. 점수는 100점 만점(맞힌 문제 수 ÷ 문제 수) */
export interface TestRecord {
  /** 가장 높았던 점수 */
  best: number;
  /** 마지막으로 본 점수 */
  last: number;
  /** 마지막으로 본 날(YYYY-MM-DD) */
  day: string;
  /** 본 횟수 */
  n: number;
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
  /** 단원 평가 기록. 키는 단원 id(lib/review/units.ts — 그 단원 첫 개념의 id). 없을 수 있다(예전 기록) */
  tests?: Record<string, TestRecord>;
}

export const XP = { step: 5, check: 5, why: 2, challenge: { 1: 10, 2: 20, 3: 30 }, master: 50, review: 3 } as const;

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
  /** 오늘의 복습에서 이 개념 문제를 다 풀었을 때. remembered=false면 간격을 처음으로 */
  finishReview: (conceptId: string, remembered: boolean) => void;
  /** 단원 평가를 끝까지 풀었을 때. score는 100점 만점 */
  finishTest: (unitId: string, score: number) => void;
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
const now = () => new Date().toISOString();
const blank = (t = now()): ConceptProgress => {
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
      // 복습·오답 노트 기록(없을 수 있는 칸). 모양이 맞는 것만 옮긴다.
      if (isRecord(raw.qs)) {
        const qs: Record<string, QuestionStat> = {};
        for (const [k, q] of Object.entries(raw.qs)) if (isRecord(q)) qs[k] = tidyStat(q as QuestionStat);
        concepts[id].qs = qs;
      }
      if (isRecord(raw.review) && typeof raw.review.due === "string" && typeof raw.review.stage === "number") {
        concepts[id].review = raw.review as unknown as ReviewSchedule;
      }
    }
  }
  const days: ProgressData["days"] = {};
  if (isRecord(d.days)) for (const [k, v] of Object.entries(d.days)) if (num(v) > 0) days[k] = num(v);
  const out: ProgressData = { version: 1, concepts, xp: num(d.xp), days, widgetsTried: strings(d.widgetsTried), tutorAsks: num(d.tutorAsks) };
  if (isRecord(d.tests)) {
    const pct = (v: unknown) => Math.max(0, Math.min(100, Math.round(num(v))));
    const tests: Record<string, TestRecord> = {};
    for (const [k, t] of Object.entries(d.tests)) {
      if (!isRecord(t) || typeof t.day !== "string") continue;
      tests[k] = { best: Math.max(pct(t.best), pct(t.last)), last: pct(t.last), day: t.day, n: Math.max(1, Math.round(num(t.n))) };
    }
    if (Object.keys(tests).length) out.tests = tests;
  }
  return out;
}

/* ───────── 저장: 같은 아이의 탭이 여럿이어도 서로의 기록을 지우지 않는다(cell.ts) ───────── */

interface Saved {
  data: ProgressData;
  /** 통째로 바꾼(초기화·가져오기) 때(ms). 더 나중에 바꾼 쪽이 이긴다 — 합치면 지운 기록이 다른 탭 때문에 되살아난다 */
  replacedAt: number;
}

const isEmpty = (d: ProgressData) => !d.xp && !Object.keys(d.concepts).length && !d.widgetsTried.length && !d.tutorAsks;

const record = new Cell<Saved>({
  empty: () => ({ data: emptyProgress(), replacedAt: 0 }),
  // {state, version}은 예전(zustand persist)부터의 형식이다. 바꾸지 않는다.
  encode: ({ data, replacedAt }) => JSON.stringify({ state: data, version: 1, ...(replacedAt ? { replacedAt } : {}) }),
  decode: (raw) => {
    const d: unknown = JSON.parse(raw);
    if (!isRecord(d) || !isRecord(d.state) || (typeof d.version === "number" && d.version !== 1)) return null;
    // JSON으로는 읽혀도 모양이 망가져 있을 수 있다(concepts: null 등). 읽을 때도 가져오기와 같은 검사를 거친다.
    const data = sanitizeProgress(d.state);
    const lossy = !isRecord(d.state.concepts) || Object.keys(d.state.concepts).length !== Object.keys(data.concepts).length;
    return { value: { data, replacedAt: num(d.replacedAt) }, lossy };
  },
  combine: (mine, theirs, unsaved) => {
    if (theirs.replacedAt > mine.replacedAt) return theirs;
    if (theirs.replacedAt < mine.replacedAt) return mine;
    // 새로 고치지 않은 예전 화면은 언제 초기화했는지 적지 않는다. 텅 빈 기록을 쓰는 것은 초기화뿐이다.
    if (isEmpty(theirs.data)) return theirs;
    const redone = unsaved.reduce((v, run) => run(v), theirs);
    const data = mergeProgress(mine.data, redone.data);
    return data === redone.data ? redone : { ...redone, data };
  },
});

let elsewhere = false;
/** 지금 알리는 변화가 다른 탭에서 온 것(또는 다른 아이의 기록을 연 것)인지. 구독자가 축하를 하지 않으려고 본다. */
export const isFromElsewhere = () => elsewhere;

function publish(fromElsewhere: boolean) {
  elsewhere = fromElsewhere;
  try {
    // tests는 없을 수 있는 칸이다. 적어 주지 않으면 초기화한 뒤에도 화면에 옛 값이 남는다(setState는 덧씌운다)
    useProgress.setState({ ...record.value.data, tests: record.value.data.tests });
  } finally {
    elsewhere = false;
  }
}

/** 다른 탭이 한 것을 받아들인다 */
export function syncRecord() {
  if (record.pull()) publish(true);
}

function commit(run: Change<Saved>) {
  // 목록 먼저: 이 아이가 다른 탭에서 지워졌으면 기록 칸에서 손을 뗀다
  beforeRecordWrite();
  syncRecord();
  if (record.change(run)) publish(false);
  else record.flush();
}

/** 기록을 고친다. 다른 탭의 기록 위에 다시 할 수 있으니 때(날짜)는 바깥에서 정해 온다. 바꿀 것이 없으면 s를 그대로 돌려준다 */
const edit = (run: (s: ProgressData) => Partial<ProgressData>) =>
  commit((r) => {
    const patch = run(r.data);
    return patch === r.data ? r : { ...r, data: { ...r.data, ...patch } };
  });

/** 기록을 통째로 바꾼다. 다른 탭의 기록과 합치지 않는다 */
const replace = (data: ProgressData) => {
  const at = Date.now();
  commit((r) => ({ data, replacedAt: Math.max(at, r.replacedAt + 1) }));
};

/* 어느 칸을 쓸지는 profiles.ts가 정한다. 정하기 전에는 아무 칸도 건드리지 않는다. */

export const recordKey = () => record.key;

/** 그 칸의 기록을 연다. 이미 열려 있으면 그대로 이어 쓴다(저장이 막힌 브라우저에서는 화면의 기록이 하나뿐인 사본이다). */
export function openRecord(key: string) {
  if (record.key === key) return syncRecord();
  record.open(key);
  publish(true);
}

/** 기록 칸에서 손을 뗀다(더 쓰지 않는다) */
export function closeRecord() {
  record.close();
  publish(true);
}

/** 들고 있는 기록을 다른 칸으로 옮긴다. 그 칸에 저장까지 되었으면 true */
export function moveRecord(key: string): boolean {
  const saved = record.moveTo(key);
  publish(true);
  return saved;
}

/* ───────── 다른 기기와 맞추기(lib/sync) ───────── */

/** 기기 사이를 오가는 기록 한 벌 */
export type SavedRecord = Saved;

/** 받아 온 JSON을 기록으로(모양이 아니면 null). 저장된 기록을 읽을 때와 같은 검사를 거친다 */
export function parseSaved(data: unknown, replacedAt: unknown): SavedRecord | null {
  if (!isRecord(data) || !isRecord(data.concepts)) return null;
  return { data: sanitizeProgress(data), replacedAt: Math.max(0, Math.round(num(replacedAt))) };
}

function readSaved(key: string): SavedRecord | null {
  const raw = readItem(key);
  if (!raw) return null;
  try {
    const d: unknown = JSON.parse(raw);
    if (!isRecord(d) || !isRecord(d.state) || (typeof d.version === "number" && d.version !== 1)) return null;
    return { data: sanitizeProgress(d.state), replacedAt: num(d.replacedAt) };
  } catch {
    return null;
  }
}

/**
 * 다른 기기의 기록(theirs)을 이 기기의 그 칸에 받아들인다. 규칙은 탭 사이와 같다:
 * 통째로 바꾼(초기화·가져오기) 때가 더 나중인 쪽이 이기고, 같으면 합친다(한 번 한 것은 없어지지 않는다).
 * 받아들인 뒤 이 기기의 기록과, 그것을 다른 기기에도 올려야 하는지(theirs에 없는 것이 있는지)를 돌려준다.
 * 지금 열려 있는 칸이면 화면도 따라온다(다른 탭이 고친 것처럼 — 축하는 하지 않는다).
 */
export function absorbRecord(key: string, theirs: SavedRecord | null): { mine: SavedRecord | null; push: boolean } {
  if (record.key === key) {
    syncRecord();
    record.flush();
  }
  const stored = record.key === key ? record.value : readSaved(key);
  if (!theirs) return { mine: stored, push: !!stored };
  let mine: SavedRecord;
  if (!stored || theirs.replacedAt > stored.replacedAt) mine = theirs;
  else if (theirs.replacedAt < stored.replacedAt) mine = stored;
  else {
    const data = mergeProgress(theirs.data, stored.data);
    mine = data === stored.data ? stored : { ...stored, data };
  }
  if (mine !== stored) {
    if (!writeRecord(key, JSON.stringify({ state: mine.data, version: 1, ...(mine.replacedAt ? { replacedAt: mine.replacedAt } : {}) }))) {
      return { mine: stored, push: false };
    }
    if (record.key === key) syncRecord();
  }
  const push = mine.replacedAt > theirs.replacedAt || (mine !== theirs && mergeProgress(mine.data, theirs.data) !== theirs.data);
  return { mine, push };
}

/** 열지 않고 읽기만 한다. 없거나 읽을 수 없으면 null */
export function peekRecord(key: string): ProgressData | null {
  const raw = readItem(key);
  if (!raw) return null;
  try {
    const d = JSON.parse(raw) as { state?: unknown; version?: unknown } | null;
    return isRecord(d?.state) && (typeof d.version !== "number" || d.version === 1) ? sanitizeProgress(d.state) : null;
  } catch {
    return null;
  }
}

export const useProgress = create<State>()((_, get) => {
  /** 개념 기록의 배열 필드에 항목을 한 번만 더하고, 처음일 때만 xp를 준다 */
  const addOnce = (
    conceptId: string,
    field: "stepsDone" | "checksDone" | "challengesDone" | "whysOpened",
    item: string,
    xp: number,
  ) => {
    const day = today();
    const at = now();
    edit((s) => {
      const c = s.concepts[conceptId] ?? blank(at);
      if (c[field].includes(item)) return s;
      return {
        concepts: { ...s.concepts, [conceptId]: { ...c, [field]: [...c[field], item], lastVisited: at } },
        xp: s.xp + xp,
        days: { ...s.days, [day]: (s.days[day] ?? 0) + xp },
      };
    });
  };

  return {
    ...emptyProgress(),
    visit: (id) => {
      const at = now();
      edit((s) => ({ concepts: { ...s.concepts, [id]: { ...(s.concepts[id] ?? blank(at)), lastVisited: at } } }));
    },
    completeStep: (id, stepId) => addOnce(id, "stepsDone", stepId, XP.step),
    completeCheck: (id, key) => addOnce(id, "checksDone", key, XP.check),
    completeChallenge: (id, chId, level) => addOnce(id, "challengesDone", chId, XP.challenge[level]),
    openWhy: (id, whyId) => addOnce(id, "whysOpened", whyId, XP.why),
    markMastered: (id) => {
      const day = today();
      const at = now();
      const due = addDays(todayKey(), REVIEW_INTERVALS[0]);
      edit((s) => {
        const c = s.concepts[id] ?? blank(at);
        if (c.mastered) return s;
        return {
          concepts: { ...s.concepts, [id]: { ...c, mastered: true, review: c.review ?? { stage: 0, due } } },
          xp: s.xp + XP.master,
          days: { ...s.days, [day]: (s.days[day] ?? 0) + XP.master },
        };
      });
    },
    recordAttempt: (id, key, ev, opts) => {
      const day = today();
      const at = now();
      edit((s) => {
        const c = s.concepts[id] ?? blank(at);
        const prev = c.qs?.[key];
        const q = applyAttempt(prev, ev, day);
        const gain = ev.t === "solved" ? (opts?.xp ?? 0) : 0;
        if (prev && JSON.stringify(prev) === JSON.stringify(q) && !gain) return s;
        return {
          concepts: { ...s.concepts, [id]: { ...c, qs: { ...c.qs, [key]: q } } },
          ...(gain ? { xp: s.xp + gain, days: { ...s.days, [day]: (s.days[day] ?? 0) + gain } } : {}),
        };
      });
    },
    finishReview: (id, remembered) => {
      const day = today();
      edit((s) => {
        const c = s.concepts[id];
        if (!c) return s;
        // 두 탭에서 같은 복습을 마쳐도 간격은 하루에 한 칸만 늘린다
        if (remembered && c.review?.last === day) return s;
        const last = REVIEW_INTERVALS.length - 1;
        const stage = remembered ? Math.min((c.review?.stage ?? 0) + 1, last) : 0;
        const log = [...(c.review?.log ?? []).filter((d) => d !== day), day].slice(-30);
        const review: ReviewSchedule = { stage, due: addDays(day, REVIEW_INTERVALS[stage]), last: day, log };
        return { concepts: { ...s.concepts, [id]: { ...c, review } } };
      });
    },
    finishTest: (unitId, score) => {
      const day = today();
      const last = Math.max(0, Math.min(100, Math.round(score)));
      edit((s) => {
        const prev = s.tests?.[unitId];
        return { tests: { ...s.tests, [unitId]: { best: Math.max(prev?.best ?? 0, last), last, day, n: (prev?.n ?? 0) + 1 } } };
      });
    },
    tryWidget: (name) => edit((s) => (s.widgetsTried.includes(name) ? s : { widgetsTried: [...s.widgetsTried, name] })),
    countTutorAsk: () => edit((s) => ({ tutorAsks: s.tutorAsks + 1 })),
    exportData: () => {
      const { version, concepts, xp, days, widgetsTried, tutorAsks, tests } = get();
      return { version, concepts, xp, days, widgetsTried, tutorAsks, ...(tests ? { tests } : {}) };
    },
    // 초기화·가져오기는 다른 탭의 기록과 합치지 않고 그대로 바꾼다(다른 탭도 이것을 따른다)
    importData: (data) => {
      const d: unknown = data;
      if (!isRecord(d) || d.version !== 1 || !isRecord(d.concepts)) throw new Error("알 수 없는 기록 형식이에요");
      replace(sanitizeProgress(d));
    },
    reset: () => replace(emptyProgress()),
  };
});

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
