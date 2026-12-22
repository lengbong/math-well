"use client";
/**
 * 브라우저 저장소(localStorage)를 읽고 쓰는 한곳. 막히거나 가득 찬 브라우저에서도 죽지 않는다.
 * 학생의 기록(기록 칸·프로필 목록)을 쓰지 못하면 말없이 넘기지 않고 useStorageProblem에 남긴다 —
 * 화면(StorageNotice, 등록 화면)이 이것을 보고 "저장되지 않아요"를 알린다.
 */
import { create } from "zustand";

/** blocked = 저장소를 쓸 수 없음(비공개 창·쿠키 차단), full = 저장할 자리가 가득 참 */
export type StorageProblem = "blocked" | "full";

export const useStorageProblem = create<{ problem: StorageProblem | null }>()(() => ({ problem: null }));

const PROBE = "mathwell:probe";
/** 지금 쓰지 못하고 있는 칸들. 한 칸을 쓰게 됐다고 다른 칸의 문제까지 지우지 않으려고 칸마다 기억한다. */
const failing = new Map<string, StorageProblem>();

function report(key: string, problem: StorageProblem | null) {
  if (problem) failing.set(key, problem);
  else {
    failing.delete(key);
    failing.delete(PROBE); // 하나라도 썼으면 처음의 시험은 옛일이다
  }
  const next = [...failing.values()][0] ?? null;
  if (useStorageProblem.getState().problem !== next) useStorageProblem.setState({ problem: next });
}

/** 못 읽었으면(막힘) undefined, 칸이 없으면 null */
export function readItem(key: string): string | null | undefined {
  try {
    return localStorage.getItem(key);
  } catch {
    return undefined;
  }
}

const isQuota = (e: unknown) => {
  const name = (e as { name?: unknown } | null)?.name;
  return name === "QuotaExceededError" || name === "NS_ERROR_DOM_QUOTA_REACHED";
};

function tryWrite(key: string, value: string): StorageProblem | null {
  try {
    localStorage.setItem(key, value);
    return null;
  } catch (e) {
    try {
      // 하나도 넣지 못하는 저장소(옛 사파리의 비공개 창)도 "가득 참"이라고 말한다 — 든 것이 없으면 막힌 것이다
      return isQuota(e) && localStorage.length > 0 ? "full" : "blocked";
    } catch {
      return "blocked";
    }
  }
}

/** 없어도 되는 것을 쓴다. 되었는지만 알려 준다. */
export const writeItem = (key: string, value: string): boolean => tryWrite(key, value) === null;

/** 학생의 기록을 쓴다. 실패하면 화면이 알리도록 남긴다. */
export function writeRecord(key: string, value: string): boolean {
  const problem = tryWrite(key, value);
  report(key, problem);
  return !problem;
}

export function removeItem(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {
    /* 무시 */
  }
  report(key, null);
}

export function itemKeys(): string[] {
  try {
    return Object.keys(localStorage);
  } catch {
    return [];
  }
}

/** 처음 열 때 한 번 써 본다: 아무것도 하기 전에 저장이 안 되는 브라우저인지 안다(등록 화면에서 까닭을 알려 주려고). */
export function probeStorage() {
  const ok = writeRecord(PROBE, "1");
  if (ok) removeItem(PROBE);
}

/** 읽을 수 없는 값은 버리지 않고 다른 이름의 칸에 남겨 둔다(나중에 되살릴 수 있게). `mathwell:x` → `mathwell:broken:x` */
export const brokenKey = (key: string) => key.replace(/^mathwell:/, "mathwell:broken:");
export function keepBroken(key: string, raw: string) {
  if (raw && readItem(brokenKey(key)) !== raw) writeItem(brokenKey(key), raw);
}

/** 이 탭에서만 기억할 것(sessionStorage). 새로 고쳐도 남고 창을 닫으면 사라진다. */
export const tabStore = {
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
