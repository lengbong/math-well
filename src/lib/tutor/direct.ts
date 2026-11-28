"use client";
/**
 * 브라우저에서 Anthropic API를 바로 부르는 튜터(GitHub Pages용, 서버 없음).
 * 키는 부모님이 설정에서 넣은 것(localStorage). SDK는 처음 물을 때만 불러온다.
 */
import type Anthropic from "@anthropic-ai/sdk";
import { buildTutorSystemPrompt } from "./prompt";
import type { TutorErrorCode, TutorMessage, TutorRequestContext } from "./protocol";
import type { TutorModelId } from "./settings";

/**
 * 출력 토큰 상한(적응형 사고 몫 포함). 답은 프롬프트로 짧게 유도하고,
 * 이 값은 한 번의 질문이 쓸 수 있는 비용의 천장이다. 너무 낮추면 답이 중간에 잘린다.
 */
const MAX_TOKENS = 6000;

/** 서버 쪽 거절 대체(fallbacks: "default")를 받아 주는 모델. Haiku 5.5에는 없다. */
const FALLBACK_MODELS = new Set<string>(["claude-opus-5-5", "claude-sonnet-5-5"]);

export class DirectTutorError extends Error {
  constructor(
    public code: TutorErrorCode | "network",
    public partial?: string,
  ) {
    super(code);
  }
}

type SDK = typeof import("@anthropic-ai/sdk");
let sdk: Promise<SDK> | null = null;
const loadSdk = () => (sdk ??= import("@anthropic-ai/sdk"));

const clientFor = (A: SDK["default"], apiKey: string) =>
  new A({ apiKey, dangerouslyAllowBrowser: true, maxRetries: 1, timeout: 60_000 });

function codeOf(A: SDK["default"], err: unknown): TutorErrorCode | "network" {
  // 구체적인 것부터: 연결 오류도 APIError의 하위 클래스다.
  if (err instanceof A.APIConnectionError) return "network";
  if (err instanceof A.AuthenticationError || err instanceof A.PermissionDeniedError) return "auth_failed";
  if (err instanceof A.RateLimitError) return "rate_limited";
  return "upstream";
}

/**
 * 튜터에게 묻고, 답 조각이 올 때마다 지금까지의 전체 답으로 onText를 부른다. 끝나면 최종 답을 돌려준다.
 * 중지는 그대로 다시 던진다(signal.aborted로 구분). 그 밖의 문제는 DirectTutorError(partial에 그때까지의 답).
 */
export async function streamDirect(opts: {
  apiKey: string;
  model: TutorModelId;
  conceptId: string;
  messages: TutorMessage[];
  context?: TutorRequestContext;
  signal: AbortSignal;
  onText: (full: string) => void;
}): Promise<string> {
  const { default: A } = await loadSdk();
  const withFallback = FALLBACK_MODELS.has(opts.model);
  const stream = clientFor(A, opts.apiKey).beta.messages.stream(
    {
      model: opts.model,
      max_tokens: MAX_TOKENS,
      system: buildTutorSystemPrompt(opts.conceptId, opts.context),
      messages: opts.messages,
      // 짧은 대화형 답: 낮은 노력으로 충분하고 빠르다. 사고는 적응형(모델이 필요할 때만).
      output_config: { effort: "low" },
      // 대화가 이어질수록 앞부분을 캐시에서 읽어 비용을 줄인다.
      cache_control: { type: "ephemeral" },
      ...(withFallback ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
    },
    { signal: opts.signal },
  );

  let text = "";
  let stopReason: string | null = null;
  try {
    for await (const ev of stream as AsyncIterable<Anthropic.Beta.Messages.BetaRawMessageStreamEvent>) {
      if (ev.type === "content_block_start" && ev.content_block.type === "fallback" && text) {
        // 거절 뒤 다른 모델이 이어서 답한다. 앞의 조각과 섞이지 않게 문단을 나눈다.
        text += "\n\n";
      } else if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") {
        text += ev.delta.text;
        opts.onText(text);
      } else if (ev.type === "message_delta") {
        stopReason = ev.delta.stop_reason ?? stopReason;
      }
    }
  } catch (err) {
    if (opts.signal.aborted) throw err;
    throw new DirectTutorError(text ? (codeOf(A, err) === "upstream" ? "interrupted" : codeOf(A, err)) : codeOf(A, err), text || undefined);
  }
  if (stopReason === "refusal") throw new DirectTutorError("refused", text || undefined);
  return text;
}

/** 설정 화면의 "연결 확인": 답을 만들지 않는(비용 없는) 모델 조회로 키가 맞는지 본다. */
export async function checkKey(apiKey: string, model: TutorModelId): Promise<"ok" | "auth_failed" | "network" | "upstream"> {
  const { default: A } = await loadSdk();
  try {
    await clientFor(A, apiKey).models.retrieve(model);
    return "ok";
  } catch (err) {
    const c = codeOf(A, err);
    return c === "auth_failed" || c === "network" ? c : "upstream";
  }
}
