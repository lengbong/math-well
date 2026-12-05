import { getConcept } from "@/content/graph";
import { TUTOR_LIMITS as L, type TutorMessage, type TutorRequest, type TutorRequestContext } from "./protocol";

export type Validated =
  | { ok: true; value: TutorRequest }
  | { ok: false; code: "bad_request" | "unknown_concept"; detail: string };

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** 맥락 문자열은 시스템 프롬프트에 들어가므로 줄바꿈·제어 문자를 없애고 길이를 자른다. */
const cleanLine = (s: string, max: number = L.contextChars) =>
  s
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

/** 본문(JSON을 읽은 값)을 검사해 튜터 요청으로 바꾼다. 모르는 필드는 버린다. */
export function validateTutorRequest(body: unknown): Validated {
  const bad = (detail: string): Validated => ({ ok: false, code: "bad_request", detail });
  if (!isObj(body)) return bad("body must be an object");

  const { conceptId, messages, context } = body;
  if (typeof conceptId !== "string" || !conceptId || conceptId.length > L.conceptId) return bad("conceptId");
  if (!getConcept(conceptId)) return { ok: false, code: "unknown_concept", detail: conceptId };

  if (!Array.isArray(messages) || messages.length === 0) return bad("messages must be a non-empty array");
  if (messages.length > L.messages) return bad(`at most ${L.messages} messages`);

  const out: TutorMessage[] = [];
  for (const [i, m] of messages.entries()) {
    if (!isObj(m)) return bad(`messages[${i}]`);
    const { role, content } = m;
    if (role !== "user" && role !== "assistant") return bad(`messages[${i}].role`);
    if (typeof content !== "string") return bad(`messages[${i}].content`);
    const max = role === "user" ? L.userChars : L.assistantChars;
    if (content.length > max) return bad(`messages[${i}].content longer than ${max}`);
    if (role === "user" && !content.trim()) return bad(`messages[${i}].content is empty`);
    out.push({ role, content });
  }
  if (out[out.length - 1].role !== "user") return bad("last message must be from user");

  let ctx: TutorRequestContext | undefined;
  if (context !== undefined && context !== null) {
    if (!isObj(context)) return bad("context");
    const { stepTitle, whyPath, mode, problem } = context;
    ctx = {};
    if (stepTitle !== undefined) {
      if (typeof stepTitle !== "string") return bad("context.stepTitle");
      const t = cleanLine(stepTitle);
      if (t) ctx.stepTitle = t;
    }
    if (whyPath !== undefined) {
      if (!Array.isArray(whyPath) || whyPath.length > L.whyPath || !whyPath.every((q) => typeof q === "string"))
        return bad("context.whyPath");
      const qs = (whyPath as string[]).map((q) => cleanLine(q)).filter(Boolean);
      if (qs.length) ctx.whyPath = qs;
    }
    if (mode !== undefined) {
      if (mode !== "class") return bad("context.mode");
      ctx.mode = mode;
    }
    if (problem !== undefined) {
      if (typeof problem !== "string") return bad("context.problem");
      const t = cleanLine(problem, L.problemChars);
      if (t) ctx.problem = t;
    }
  }

  return { ok: true, value: { conceptId, messages: out, context: ctx } };
}

/**
 * Claude에게 보낼 최근 메시지만 고른다. 첫 메시지는 user여야 하고,
 * 빈 튜터 답(중지 등으로 비어 있는 것)은 빼며, 같은 역할이 이어지면 하나로 합친다.
 */
export function recentMessages(messages: TutorMessage[], n: number = L.sendRecent): TutorMessage[] {
  const merged: TutorMessage[] = [];
  for (const m of messages) {
    if (!m.content.trim()) continue;
    const last = merged[merged.length - 1];
    if (last && last.role === m.role) last.content += `\n\n${m.content}`;
    else merged.push({ ...m });
  }
  let recent = merged.slice(-n);
  while (recent.length && recent[0].role !== "user") recent = recent.slice(1);
  return recent;
}
