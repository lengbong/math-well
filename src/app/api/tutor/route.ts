import Anthropic from "@anthropic-ai/sdk";
import { buildTutorSystemPrompt } from "@/lib/tutor/prompt";
import { STREAM_SIGNAL, TUTOR_LIMITS, type TutorErrorCode } from "@/lib/tutor/protocol";
import { recentMessages, validateTutorRequest } from "@/lib/tutor/validate";

/**
 * POST /api/tutor — AI 튜터 스트리밍 응답.
 * 본문: { conceptId, messages: {role, content}[], context?: { stepTitle?, whyPath? } }
 * 성공: 200 text/plain 스트림(조각을 이어 붙이면 답). 도중 문제는 끝에 `\u001e{"code"}`.
 * 실패: 4xx/5xx JSON { code }.
 */

const DEFAULT_MODEL = "claude-sonnet-5-5";
/**
 * 출력 토큰 상한(적응형 사고에 쓰이는 몫 포함). 답은 프롬프트로 짧게 유도하고,
 * 이 값은 한 번의 요청이 쓸 수 있는 비용의 천장이다. 너무 낮추면 답이 중간에 잘린다.
 */
const MAX_TOKENS = 6000;
/**
 * 서버 쪽 거절 대체(fallbacks: "default")를 받아 주는 모델들.
 * TUTOR_MODEL을 다른 모델로 바꾸면 대체 없이 거절을 그대로 아이에게 안내한다.
 */
const FALLBACK_MODELS = new Set([
  "claude-sonnet-5-5",
  "claude-opus-5-5",
  "claude-opus-5",
  "claude-fable-5-1",
  "claude-fable-5-2",
]);

const fail = (status: number, code: TutorErrorCode, headers?: HeadersInit) =>
  Response.json({ code }, { status, headers: { "Cache-Control": "no-store", ...headers } });

let client: Anthropic | null = null;
const getClient = (apiKey: string) => (client ??= new Anthropic({ apiKey, maxRetries: 1, timeout: 60_000 }));

/** 다른 사이트의 페이지가 이 경로를 대신 불러 키를 쓰는 일을 막는다(브라우저는 Origin을 붙인다). */
function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // curl 등 브라우저 밖 요청. 이 방어는 브라우저 기준이다.
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** 본문을 상한까지만 읽는다. Content-Length를 믿지 않고 실제 바이트를 센다. */
async function readBody(req: Request, limit: number): Promise<string | null> {
  const declared = Number(req.headers.get("content-length") ?? "0");
  if (declared > limit) return null;
  if (!req.body) return "";
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel().catch(() => {});
      return null;
    }
    chunks.push(value);
  }
  const buf = new Uint8Array(size);
  let off = 0;
  for (const c of chunks) {
    buf.set(c, off);
    off += c.byteLength;
  }
  return new TextDecoder().decode(buf);
}

function upstreamError(err: unknown): { status: number; code: TutorErrorCode } {
  // 구체적인 것부터: 연결·중단 오류도 APIError의 하위 클래스다.
  if (err instanceof Anthropic.APIConnectionError) return { status: 502, code: "upstream" };
  if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError)
    return { status: 503, code: "auth_failed" };
  if (err instanceof Anthropic.RateLimitError) return { status: 429, code: "rate_limited" };
  if (err instanceof Anthropic.APIError) return { status: 502, code: "upstream" };
  return { status: 502, code: "upstream" };
}

export async function POST(req: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return fail(503, "no_key");

  if (!sameOrigin(req)) return fail(403, "forbidden_origin");
  if (!(req.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json"))
    return fail(415, "bad_content_type");

  const raw = await readBody(req, TUTOR_LIMITS.bodyBytes);
  if (raw === null) return fail(413, "too_large");

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail(400, "bad_json");
  }

  const v = validateTutorRequest(body);
  if (!v.ok) return fail(v.code === "unknown_concept" ? 404 : 400, v.code);
  const { conceptId, messages, context } = v.value;

  const recent = recentMessages(messages);
  if (!recent.length) return fail(400, "bad_request");

  const model = process.env.TUTOR_MODEL?.trim() || DEFAULT_MODEL;
  const withFallback = FALLBACK_MODELS.has(model);

  // 아이가 창을 닫거나 중지를 누르면 req.signal이 끊기고, Claude 호출도 함께 멈춘다.
  const stream = getClient(apiKey).beta.messages.stream(
    {
      model,
      max_tokens: MAX_TOKENS,
      system: buildTutorSystemPrompt(conceptId, context),
      messages: recent,
      // 짧은 대화형 답: 낮은 노력으로 충분하고 빠르다. 사고는 적응형(모델이 필요할 때만).
      output_config: { effort: "low" },
      // 대화가 이어질수록 앞부분을 캐시에서 읽어 비용을 줄인다.
      cache_control: { type: "ephemeral" },
      ...(withFallback ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
    },
    { signal: req.signal },
  );

  const events = stream[Symbol.asyncIterator]();

  // 첫 이벤트까지 기다려서, 시작 전에 난 오류(키 오류·속도 제한 등)는 제대로 된 상태 코드로 돌려준다.
  let first: IteratorResult<Anthropic.Beta.Messages.BetaRawMessageStreamEvent>;
  try {
    first = await events.next();
  } catch (err) {
    if (req.signal.aborted) return new Response(null, { status: 499 });
    const { status, code } = upstreamError(err);
    console.error("[tutor] upstream error before stream", code, err instanceof Error ? err.message : err);
    return fail(status, code);
  }

  const enc = new TextEncoder();
  const body$ = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (s: string) => controller.enqueue(enc.encode(s));
      const signal = (code: TutorErrorCode) => send(`${STREAM_SIGNAL}${JSON.stringify({ code })}`);
      let sawText = false;
      let stopReason: string | null = null;
      const handle = (ev: Anthropic.Beta.Messages.BetaRawMessageStreamEvent) => {
        if (ev.type === "content_block_start" && ev.content_block.type === "fallback" && sawText) {
          // 거절 뒤 다른 모델이 이어서 답한다. 앞의 조각과 섞이지 않게 문단을 나눈다.
          send("\n\n");
        } else if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") {
          sawText = true;
          send(ev.delta.text);
        } else if (ev.type === "message_delta") {
          stopReason = ev.delta.stop_reason ?? stopReason;
        }
      };
      try {
        if (!first.done) handle(first.value);
        for (let r = await events.next(); !r.done; r = await events.next()) handle(r.value);
        if (stopReason === "refusal") signal("refused");
      } catch (err) {
        if (!req.signal.aborted) {
          const { code } = upstreamError(err);
          console.error("[tutor] stream interrupted", code, err instanceof Error ? err.message : err);
          signal(code === "upstream" ? "interrupted" : code);
        }
      } finally {
        try {
          controller.close();
        } catch {
          /* 이미 닫힘(클라이언트가 끊음) */
        }
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(body$, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
