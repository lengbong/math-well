"use client";
/** 서버의 기록 표(mathwell_records)를 읽고 쓴다. 본인 줄만 보이고 쓸 수 있다(서버의 행 수준 보안). */
import { accessToken, readSession } from "./auth";
import { SYNC_KEY, SYNC_TABLE, SYNC_URL } from "./config";
import type { RemoteRow } from "./plan";

/** offline = 연결 안 됨, auth = 로그인이 풀림, server = 서버가 거절 */
export class RemoteError extends Error {
  constructor(public kind: "offline" | "auth" | "server") {
    super(kind);
  }
}

async function call(path: string, init: { method?: string; body?: unknown; prefer?: string; keepalive?: boolean } = {}): Promise<unknown> {
  const token = await accessToken();
  if (!token) throw new RemoteError(readSession() ? "offline" : "auth");
  let res: Response;
  try {
    res = await fetch(`${SYNC_URL}/rest/v1/${SYNC_TABLE}${path}`, {
      method: init.method ?? "GET",
      keepalive: init.keepalive,
      headers: {
        apikey: SYNC_KEY,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        ...(init.prefer ? { Prefer: init.prefer } : {}),
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
  } catch {
    throw new RemoteError("offline");
  }
  if (res.status === 401) throw new RemoteError("auth");
  if (!res.ok) throw new RemoteError("server");
  return res.status === 204 ? null : res.json().catch(() => null);
}

export async function fetchRows(): Promise<RemoteRow[]> {
  const rows = await call("?select=profile_id,profile,data,replaced_at,deleted");
  if (!Array.isArray(rows)) throw new RemoteError("server");
  return (rows as Record<string, unknown>[])
    .filter((r) => typeof r.profile_id === "string")
    .map((r) => ({
      profile_id: r.profile_id as string,
      profile: r.profile,
      data: r.data,
      replaced_at: Number(r.replaced_at) || 0,
      deleted: r.deleted === true,
    }));
}

export interface RowWrite {
  profile_id: string;
  profile: unknown;
  data: unknown;
  replaced_at: number;
  deleted: boolean;
}

/** 줄을 넣거나(없으면) 바꾼다 */
export async function upsertRows(rows: RowWrite[], keepalive = false): Promise<void> {
  const userId = readSession()?.userId;
  if (!rows.length || !userId) return;
  await call("?on_conflict=user_id,profile_id", {
    method: "POST",
    prefer: "resolution=merge-duplicates,return=minimal",
    body: rows.map((r) => ({ ...r, user_id: userId })),
    keepalive,
  });
}

/** 서버에 올린 내 기록을 모두 지운다(계정과 이 기기의 기록은 그대로) */
export async function deleteAllRows(): Promise<void> {
  const userId = readSession()?.userId;
  if (!userId) throw new RemoteError("auth");
  await call(`?user_id=eq.${userId}`, { method: "DELETE", prefer: "return=minimal" });
}
