"use client";
/**
 * 계정(부모·보호자) 로그인. 이메일과 비밀번호로 Supabase Auth에 직접 묻는다(라이브러리 없이 fetch).
 * 로그인 표(session)는 이 기기의 localStorage `mathwell:account`에 둔다. 한 시간마다 새로 받아 이어 쓴다.
 * 로그인해야 앱을 쓸 수 있다(components/profile/ProfileGate.tsx가 막는다). 로그인하면 기록을 다른 기기와도 맞춘다.
 */
import { useSyncExternalStore } from "react";
import { SYNC_KEY, SYNC_URL } from "./config";

export interface Session {
  userId: string;
  email: string;
  accessToken: string;
  refreshToken: string;
  /** 만료 시각(초, epoch) */
  expiresAt: number;
}

const KEY = "mathwell:account";
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: Session | null } = { raw: null, value: null };
/** 저장이 막힌 브라우저에서는 이번 방문 동안만 */
let memory: string | null = null;

function parse(raw: string | null): Session | null {
  try {
    const d = JSON.parse(raw ?? "null") as Partial<Session> | null;
    if (d && typeof d.userId === "string" && typeof d.accessToken === "string" && typeof d.refreshToken === "string") {
      return { userId: d.userId, email: String(d.email ?? ""), accessToken: d.accessToken, refreshToken: d.refreshToken, expiresAt: Number(d.expiresAt) || 0 };
    }
  } catch {
    /* 깨진 값 */
  }
  return null;
}

export function readSession(): Session | null {
  let raw = memory;
  try {
    raw = localStorage.getItem(KEY) ?? memory;
  } catch {
    /* 막힘 */
  }
  if (raw !== cache.raw) cache = { raw, value: parse(raw) };
  return cache.value;
}

function writeSession(s: Session | null) {
  memory = s ? JSON.stringify(s) : null;
  try {
    if (memory) localStorage.setItem(KEY, memory);
    else localStorage.removeItem(KEY);
  } catch {
    /* 막힘 */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => (e.key === KEY || e.key === null) && l();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
};

/** 로그인한 계정(없으면 null). 서버에서 그릴 때와 처음 붙을 때는 null */
export function useSession(): Session | null {
  return useSyncExternalStore(subscribe, readSession, () => null);
}

/* ───────── 서버에 묻기 ───────── */

/** 화면에 그대로 보여 줄 수 있는 오류 */
export class AuthError extends Error {
  constructor(
    message: string,
    public code: string,
  ) {
    super(message);
  }
}

const MESSAGES: Record<string, string> = {
  invalid_credentials: "이메일이나 비밀번호가 맞지 않아요.",
  email_not_confirmed: "아직 메일 확인이 안 됐어요. 받은 메일의 링크를 누른 뒤 다시 로그인해 주세요.",
  user_already_exists: "이미 가입한 이메일이에요. 로그인해 주세요.",
  email_exists: "이미 가입한 이메일이에요. 로그인해 주세요.",
  weak_password: "비밀번호가 너무 쉬워요. 8자 이상으로 다르게 정해 주세요.",
  same_password: "전과 다른 비밀번호를 정해 주세요.",
  over_email_send_rate_limit: "확인 메일을 너무 자주 보냈어요. 한 시간쯤 뒤에 다시 해 주세요.",
  over_request_rate_limit: "잠깐 너무 많이 시도했어요. 조금 뒤에 다시 해 주세요.",
  signup_disabled: "지금은 새로 가입할 수 없어요.",
  email_address_invalid: "이메일 주소를 다시 확인해 주세요.",
  validation_failed: "이메일 주소와 비밀번호를 다시 확인해 주세요.",
};

async function ask(path: string, init: { method?: string; body?: unknown; token?: string } = {}): Promise<Record<string, unknown>> {
  let res: Response;
  try {
    res = await fetch(`${SYNC_URL}/auth/v1/${path}`, {
      method: init.method ?? "POST",
      headers: {
        apikey: SYNC_KEY,
        "Content-Type": "application/json",
        ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}),
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
  } catch {
    throw new AuthError("서버에 닿지 못했어요. 인터넷 연결을 확인해 주세요.", "offline");
  }
  let data: Record<string, unknown> = {};
  try {
    data = (await res.json()) as Record<string, unknown>;
  } catch {
    /* 본문 없음(로그아웃 등) */
  }
  if (res.ok) return data;
  const code = String(data.error_code ?? data.error ?? data.code ?? res.status);
  const rate = res.status === 429 ? (code.includes("email") ? "over_email_send_rate_limit" : "over_request_rate_limit") : code;
  throw new AuthError(MESSAGES[rate] ?? "잘 안 됐어요. 잠시 뒤에 다시 해 주세요.", rate);
}

function toSession(d: Record<string, unknown>): Session | null {
  const user = d.user as { id?: unknown; email?: unknown } | undefined;
  if (typeof d.access_token !== "string" || typeof d.refresh_token !== "string" || typeof user?.id !== "string") return null;
  const expiresAt = Number(d.expires_at) || Math.floor(Date.now() / 1000) + (Number(d.expires_in) || 3600);
  return { userId: user.id, email: String(user.email ?? ""), accessToken: d.access_token, refreshToken: d.refresh_token, expiresAt };
}

/** 메일의 링크를 누르면 돌아올 곳(내 기록 화면). Supabase의 Redirect URLs에 이 주소가 있어야 한다 */
const backHere = () => `${location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/me/`;

export const PASSWORD_MIN = 8;

/** 가입. 메일 확인이 필요하면 "confirm"(로그인은 아직), 바로 되면 "in" */
export async function signUp(email: string, password: string): Promise<"confirm" | "in"> {
  const d = await ask(`signup?redirect_to=${encodeURIComponent(backHere())}`, {
    body: { email: email.trim(), password, data: { app: "mathwell" } },
  });
  const s = toSession(d);
  if (s) writeSession(s);
  return s ? "in" : "confirm";
}

export async function signIn(email: string, password: string): Promise<void> {
  const s = toSession(await ask("token?grant_type=password", { body: { email: email.trim(), password } }));
  if (!s) throw new AuthError("잘 안 됐어요. 잠시 뒤에 다시 해 주세요.", "no_session");
  writeSession(s);
}

/** 이 기기에서만 로그아웃한다(다른 기기는 그대로). 기기의 기록은 지우지 않는다 */
export async function signOut(): Promise<void> {
  const s = readSession();
  writeSession(null);
  if (s) await ask("logout?scope=local", { token: s.accessToken }).catch(() => {});
}

export async function sendPasswordReset(email: string): Promise<void> {
  await ask(`recover?redirect_to=${encodeURIComponent(backHere())}`, { body: { email: email.trim() } });
}

/** 로그인한 채로 새 비밀번호를 정한다(재설정 메일의 링크로 돌아왔을 때) */
export async function setPassword(password: string): Promise<void> {
  const token = await accessToken();
  if (!token) throw new AuthError("다시 로그인해 주세요.", "no_session");
  await ask("user", { method: "PUT", token, body: { password } });
}

let expiredHandler: (() => void) | null = null;
/** 로그인이 저절로 풀렸을 때(직접 로그아웃한 것이 아닐 때) 부를 함수를 정한다 */
export const onSessionExpired = (f: (() => void) | null) => void (expiredHandler = f);

/** 서버가 표를 더 받아 주지 않는다: 이 기기의 로그인을 풀고 알린다. 기록은 건드리지 않는다 */
export function expireSession() {
  if (!readSession()) return;
  writeSession(null);
  expiredHandler?.();
}

let refreshing: Promise<string | null> | null = null;

/** 쓸 수 있는 표를 돌려준다(만료가 가까우면 새로 받는다). 로그인이 풀렸으면 null */
export async function accessToken(): Promise<string | null> {
  const s = readSession();
  if (!s) return null;
  if (s.expiresAt - Date.now() / 1000 > 90) return s.accessToken;
  refreshing ??= (async () => {
    try {
      const next = toSession(await ask("token?grant_type=refresh_token", { body: { refresh_token: s.refreshToken } }));
      if (!next) return null;
      writeSession(next);
      return next.accessToken;
    } catch (e) {
      // 다른 탭이 먼저 새로 받았으면 그 표를 쓴다
      const now = readSession();
      if (now && now.refreshToken !== s.refreshToken && now.expiresAt - Date.now() / 1000 > 90) return now.accessToken;
      // 서버가 표를 받아 주지 않으면(만료·다른 곳에서 로그아웃) 로그인이 풀린 것이다. 연결이 안 된 것뿐이면 그대로 둔다
      if (e instanceof AuthError && e.code !== "offline" && !e.code.includes("rate_limit")) expireSession();
      return null;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

/**
 * 메일의 링크(가입 확인·비밀번호 재설정)로 돌아왔으면 주소 끝(#access_token=…)의 표로 로그인한다.
 * 무엇으로 돌아왔는지("signup" | "recovery" | …)를 돌려주고, 주소에서 표를 지운다. 해당이 없으면 null
 */
export async function takeSessionFromUrl(): Promise<string | null> {
  if (!location.hash.includes("access_token=")) return null;
  const q = new URLSearchParams(location.hash.slice(1));
  const access = q.get("access_token");
  const refresh = q.get("refresh_token");
  history.replaceState(null, "", location.pathname + location.search);
  if (!access || !refresh) return null;
  try {
    const user = await ask("user", { method: "GET", token: access });
    if (typeof user.id !== "string") return null;
    const expiresAt = Number(q.get("expires_at")) || Math.floor(Date.now() / 1000) + (Number(q.get("expires_in")) || 3600);
    writeSession({ userId: user.id, email: String(user.email ?? ""), accessToken: access, refreshToken: refresh, expiresAt });
    return q.get("type") ?? "signup";
  } catch {
    return null;
  }
}
