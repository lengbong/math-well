"use client";
/**
 * 기기 간 맞추기. 로그인한 계정의 아이 프로필과 학습 기록을 서버와 맞춘다.
 *
 * 한 번 맞출 때: 서버의 줄을 모두 읽고 → 프로필 목록을 맞추고(plan.ts) → 아이마다 기록을 합치고(store.absorbRecord —
 * 탭 사이와 같은 규칙: 한 번 한 것은 없어지지 않는다) → 서버에 없는 것이 있는 아이만 다시 올린다.
 * 두 기기가 거의 동시에 올리면 나중 것이 서버에 남지만, 밀린 기기는 자기 기록을 그대로 들고 있다가 다음에 다시 합쳐 올린다.
 *
 * 맞춘 흔적은 `mathwell:sync`에 둔다: 어느 계정과(owner), 어느 아이들을(known), 언제(at).
 */
import { create } from "zustand";
import { MAX_PROFILES, currentProfiles, mergeProfiles, progressKey, useProfiles, type Profile } from "@/lib/progress/profiles";
import { absorbRecord, emptyProgress, parseSaved } from "@/lib/progress/store";
import { expireSession, readSession } from "./auth";
import { planSync } from "./plan";
import { RemoteError, deleteAllRows, fetchRows, upsertRows, type RowWrite } from "./remote";

const KEY = "mathwell:sync";

interface Trace {
  owner: string | null;
  known: string[];
  at: number;
}

function readTrace(): Trace {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Trace> | null;
    if (d && typeof d === "object") {
      return { owner: typeof d.owner === "string" ? d.owner : null, known: Array.isArray(d.known) ? d.known.filter((x) => typeof x === "string") : [], at: Number(d.at) || 0 };
    }
  } catch {
    /* 없음·깨짐 */
  }
  return { owner: null, known: [], at: 0 };
}

function writeTrace(t: Trace) {
  try {
    localStorage.setItem(KEY, JSON.stringify(t));
  } catch {
    /* 저장 막힘 */
  }
}

export type SyncState =
  /** 아직 맞춘 적 없음(또는 로그인 전) */
  | "idle"
  | "syncing"
  | "ok"
  /** 연결이 안 돼 미뤘다(다음에 다시 한다) */
  | "offline"
  | "error"
  /** 이 기기의 기록이 다른 계정과 맞춰 온 것이라, 합쳐도 되는지 물어야 한다 */
  | "foreign";

export const useSyncStatus = create<{ state: SyncState; at: number; skipped: number }>()(() => ({ state: "idle", at: 0, skipped: 0 }));

const meta = (p: Profile) => ({ name: p.name, grade: p.grade, gradeYear: p.gradeYear, color: p.color, createdAt: p.createdAt, editedAt: p.editedAt ?? 0 });

async function run(adopt: boolean): Promise<void> {
  const session = readSession();
  const { phase, activeId } = useProfiles.getState();
  // 이름을 정하지 않고 레슨을 보는 손님은 맞출 프로필이 없다
  if (!session || phase === "loading" || (phase === "ready" && !activeId)) return;
  let trace = readTrace();
  if (trace.owner && trace.owner !== session.userId) {
    if (currentProfiles().length && !adopt) {
      useSyncStatus.setState({ state: "foreign" });
      return;
    }
    trace = { owner: null, known: [], at: 0 };
  }
  useSyncStatus.setState({ state: "syncing" });

  const rows = await fetchRows();
  if (readSession()?.userId !== session.userId) return; // 그 사이 로그아웃·다른 계정
  const byId = new Map(rows.map((r) => [r.profile_id, r]));
  // 목록에서 사라졌는데 기록 칸이 남아 있는 아이는 여기서 지운 것이 아니다(지울 때는 기록 칸부터 지운다) —
  // 목록이 깨졌거나 사라진 것이다. 지움 표시를 올리지 않고, 서버의 이름·학년으로 되살려 남은 기록과 합친다
  const orphaned = new Set(useProfiles.getState().leftovers.map((l) => l.id));
  const plan = planSync(currentProfiles(), rows, trace.known.filter((id) => !orphaned.has(id)));

  // 서버에만 있는 아이: 자리가 있는 만큼만 더한다(기록을 먼저 쓰고 목록에 올린다)
  const room = Math.max(0, MAX_PROFILES - currentProfiles().length);
  const adding = plan.addLocal.slice(0, room);
  const skipped = new Set(plan.addLocal.slice(room).map((p) => p.id));
  for (const p of adding) {
    const row = byId.get(p.id)!;
    absorbRecord(progressKey(p.id), parseSaved(row.data, row.replaced_at));
  }
  for (const id of mergeProfiles([...adding, ...plan.updateLocal])) skipped.add(id);

  const locals = new Map(currentProfiles().map((p) => [p.id, p]));
  const writes: RowWrite[] = [];
  for (const id of plan.records) {
    const profile = locals.get(id);
    if (!profile || skipped.has(id)) continue;
    const row = byId.get(id);
    const { mine, push } = absorbRecord(progressKey(id), row ? parseSaved(row.data, row.replaced_at) : null);
    if (!row || push || plan.pushProfile.includes(id)) {
      writes.push({ profile_id: id, profile: meta(profile), data: mine?.data ?? emptyProgress(), replaced_at: mine?.replacedAt ?? 0, deleted: false });
    }
  }
  // 이 기기에서 지운 아이: 서버의 기록을 비우고 지움 표시만 남긴다
  for (const id of plan.tombstone) writes.push({ profile_id: id, profile: byId.get(id)?.profile ?? {}, data: {}, replaced_at: byId.get(id)?.replaced_at ?? 0, deleted: true });
  await upsertRows(writes);

  const gone = new Set(plan.removeLocal);
  writeTrace({ owner: session.userId, known: [...locals.keys()].filter((id) => !skipped.has(id) && !gone.has(id)), at: Date.now() });
  useSyncStatus.setState({ state: "ok", at: Date.now(), skipped: skipped.size });
  // 다른 기기에서 지운 아이는 마지막에 지운다(지금 쓰는 아이면 화면이 새로 열린다)
  for (const id of plan.removeLocal) useProfiles.getState().remove(id);
}

let running: Promise<void> | null = null;
let again = false;
let timer: ReturnType<typeof setTimeout> | undefined;

/** 지금 맞춘다. 이미 맞추는 중이면 끝난 뒤 한 번 더 한다. adopt = 다른 계정과 맞춰 온 기기의 기록을 이 계정에 합친다 */
export function syncNow(adopt = false): Promise<void> {
  clearTimeout(timer);
  timer = undefined;
  if (running) {
    again = true;
    return running;
  }
  running = (async () => {
    try {
      await run(adopt);
    } catch (e) {
      const kind = e instanceof RemoteError ? e.kind : "server";
      // 로그인이 풀렸으면 계정 화면이 다시 로그인하라고 알린다
      if (kind === "auth") expireSession();
      useSyncStatus.setState({ state: kind === "offline" ? "offline" : kind === "auth" ? "idle" : "error" });
    } finally {
      running = null;
      if (again) {
        again = false;
        syncSoon(1000);
      }
    }
  })();
  return running;
}

/** 조금 뒤에 맞춘다(여러 번 불러도 한 번만). 공부하는 동안 문제마다 서버에 가지 않으려고 모아서 한다 */
export function syncSoon(ms: number) {
  if (!readSession()) return;
  if (timer !== undefined) return;
  timer = setTimeout(() => {
    timer = undefined;
    void syncNow();
  }, ms);
}

/** 미뤄 둔 것이 있으면 지금 한다(화면을 떠날 때) */
export function flushSync() {
  if (timer !== undefined) void syncNow();
}

/** 마지막으로 맞춘 때(ms). 맞춘 적 없으면 0 */
export const lastSyncAt = () => readTrace().at;

/** 서버에 올린 기록을 모두 지우고, 이 기기는 처음 맞추는 것처럼 되돌린다(로그아웃은 부르는 쪽이 한다) */
export async function eraseRemote(): Promise<void> {
  await deleteAllRows();
  writeTrace({ owner: null, known: [], at: 0 });
  useSyncStatus.setState({ state: "idle", at: 0, skipped: 0 });
}
