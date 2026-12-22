/**
 * 브라우저 쪽 튜터 도구: 대화 저장(localStorage)과 튜터 스트림 읽기.
 * 사이트는 GitHub Pages(정적 파일)라 서버가 없다. 묻는 길은 두 가지:
 *  1) 부모님이 설정에서 넣은 API 키가 있으면 브라우저가 Anthropic API를 바로 부른다(direct.ts).
 *  2) 빌드 때 NEXT_PUBLIC_TUTOR_URL(키를 숨긴 중계 서버)이 주어졌으면 그 주소로 묻는다.
 * 둘 다 없으면 "아직 연결되지 않음"으로 처리하고 나머지 기능은 그대로 쓴다.
 */
import { GUEST_ID, tutorKey, useProfiles } from "@/lib/progress/profiles";
import { DirectTutorError, streamDirect } from "./direct";
import { readTutorSettings } from "./settings";
import {
  STREAM_SIGNAL,
  TUTOR_LIMITS,
  type TutorErrorCode,
  type TutorMessage,
  type TutorRequestContext,
} from "./protocol";

/* ───────── 저장 ───────── */

/** 개념별로 남겨 두는 최대 메시지 수(오래된 것부터 버린다) */
export const STORED_MESSAGES = 40;
const key = (conceptId: string) => tutorKey(useProfiles.getState().activeId ?? GUEST_ID, conceptId);

interface Stored {
  v: 1;
  messages: TutorMessage[];
}

export function loadConversation(conceptId: string): TutorMessage[] {
  try {
    const raw = localStorage.getItem(key(conceptId));
    if (!raw) return [];
    const data = JSON.parse(raw) as Stored;
    if (data?.v !== 1 || !Array.isArray(data.messages)) return [];
    return data.messages
      .filter(
        (m): m is TutorMessage => !!m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string",
      )
      .slice(-STORED_MESSAGES);
  } catch {
    return [];
  }
}

export function saveConversation(conceptId: string, messages: TutorMessage[]) {
  try {
    const kept = messages
      .filter((m) => m.content.trim())
      .slice(-STORED_MESSAGES)
      .map((m) => ({
        role: m.role,
        content: m.content.slice(0, m.role === "user" ? TUTOR_LIMITS.userChars : TUTOR_LIMITS.assistantChars),
      }));
    if (!kept.length) localStorage.removeItem(key(conceptId));
    else localStorage.setItem(key(conceptId), JSON.stringify({ v: 1, messages: kept } satisfies Stored));
  } catch {
    /* 저장 공간이 꽉 찼거나 막힘: 대화는 화면에서만 이어진다 */
  }
}

/* ───────── 스트림 ───────── */

export class TutorError extends Error {
  constructor(
    public code: TutorErrorCode | "network",
    public status?: number,
  ) {
    super(code);
  }
}

/** 서버에 보낼 메시지: 상한 안쪽의 최근 것만, 마지막은 user. */
function outgoing(messages: TutorMessage[]): TutorMessage[] {
  const clean = messages
    .filter((m) => m.content.trim())
    .map((m) => ({
      role: m.role,
      content: m.content.slice(0, m.role === "user" ? TUTOR_LIMITS.userChars : TUTOR_LIMITS.assistantChars),
    }));
  let recent = clean.slice(-TUTOR_LIMITS.sendRecent);
  while (recent.length && recent[0].role !== "user") recent = recent.slice(1);
  return recent;
}

/**
 * 튜터에게 묻고, 답 조각이 올 때마다 지금까지의 전체 답으로 onText를 부른다.
 * 끝나면 최종 답을 돌려준다. 오류는 TutorError로 던진다(중지는 AbortError).
 * 스트림 도중 문제가 생기면 그때까지의 답을 onText로 남기고 TutorError를 던진다(partial에 답).
 */
export async function askTutor(opts: {
  conceptId: string;
  messages: TutorMessage[];
  context?: TutorRequestContext;
  signal: AbortSignal;
  onText: (full: string) => void;
}): Promise<string> {
  const settings = readTutorSettings();
  if (settings) {
    try {
      return await streamDirect({
        apiKey: settings.apiKey,
        model: settings.model,
        conceptId: opts.conceptId,
        messages: outgoing(opts.messages),
        context: opts.context,
        signal: opts.signal,
        onText: opts.onText,
      });
    } catch (err) {
      if (err instanceof DirectTutorError) {
        if (err.partial) opts.onText(err.partial);
        throw Object.assign(new TutorError(err.code), err.partial ? { partial: err.partial } : {});
      }
      throw err; // 중지(AbortError 등)
    }
  }

  const url = process.env.NEXT_PUBLIC_TUTOR_URL;
  if (!url) throw new TutorError("no_key", 503);
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        conceptId: opts.conceptId,
        messages: outgoing(opts.messages),
        context: opts.context,
      }),
      signal: opts.signal,
    });
  } catch (err) {
    if (opts.signal.aborted) throw err;
    throw new TutorError("network");
  }

  if (!res.ok || !res.body) {
    let code: TutorErrorCode = "upstream";
    try {
      const j = (await res.json()) as { code?: TutorErrorCode };
      if (j?.code) code = j.code;
    } catch {
      /* JSON이 아닌 오류 */
    }
    throw new TutorError(code, res.status);
  }

  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let text = "";
  for (;;) {
    let r: ReadableStreamReadResult<Uint8Array>;
    try {
      r = await reader.read();
    } catch (err) {
      if (opts.signal.aborted) throw err;
      throw Object.assign(new TutorError("interrupted"), { partial: visible(text) });
    }
    if (r.done) break;
    text += dec.decode(r.value, { stream: true });
    opts.onText(visible(text));
  }
  text += dec.decode();

  const at = text.indexOf(STREAM_SIGNAL);
  if (at >= 0) {
    let code: TutorErrorCode = "interrupted";
    try {
      code = (JSON.parse(text.slice(at + 1)) as { code: TutorErrorCode }).code ?? code;
    } catch {
      /* 신호가 잘림 */
    }
    const partial = text.slice(0, at);
    opts.onText(partial);
    throw Object.assign(new TutorError(code), { partial });
  }
  opts.onText(text);
  return text;
}

/** 제어 신호가 오는 중이면 그 앞까지만 보여 준다. */
const visible = (s: string) => {
  const at = s.indexOf(STREAM_SIGNAL);
  return at >= 0 ? s.slice(0, at) : s;
};
