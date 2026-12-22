"use client";

import Link from "@/components/common/Link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Md } from "@/components/common/Md";
import { getConcept } from "@/content/graph";
import { useProgress } from "@/lib/progress/store";
import { askTutor, loadConversation, saveConversation, STORED_MESSAGES, TutorError } from "@/lib/tutor/client";
import { TUTOR_LIMITS, type TutorMessage } from "@/lib/tutor/protocol";
import { useTutorConnected } from "@/lib/tutor/settings";

export interface TutorContext {
  /** 지금 보고 있는 단계 제목 */
  stepTitle?: string;
  /** 방금 열어 본 "왜?" 질문들 */
  whyPath?: string[];
  /** 처음 열릴 때 입력창에 미리 넣을 질문 */
  seedQuestion?: string;
}

type Problem = { code: string; status?: number } | null;

const NO_KEY_TEXT = "튜터가 아직 연결되지 않았어요. 준비된 '왜?' 설명과 뿌리 개념을 먼저 살펴보세요.";

function problemText(p: NonNullable<Problem>): string {
  switch (p.code) {
    case "no_key":
      return NO_KEY_TEXT;
    case "auth_failed":
      return "튜터 열쇠(API 키)가 맞지 않아요. 부모님께 설정을 확인해 달라고 해 주세요.";
    case "rate_limited":
      return "지금 질문이 많이 몰렸어요. 잠시 뒤에 다시 물어봐 주세요.";
    case "refused":
      return "이 질문에는 튜터가 답하기 어려워요. 지금 배우는 수학 이야기로 다시 물어봐 줄래요?";
    case "network":
      return "인터넷 연결을 확인하고 다시 시도해 주세요.";
    case "bad_request":
    case "too_large":
      return "질문이 너무 길거나 대화가 너무 길어졌어요. 짧게 나눠 묻거나 새 대화를 시작해 주세요.";
    case "unknown_concept":
      return "이 개념은 아직 튜터가 알지 못해요.";
    case "interrupted":
      return "답을 받다가 연결이 끊겼어요. 다시 시도해 주세요.";
    default:
      return "튜터와 이야기하는 중에 문제가 생겼어요. 잠시 뒤에 다시 시도해 주세요.";
  }
}

/** 맥락에 맞는 시작 질문 3개. `fill`은 바로 보내지 않고 입력창에 채워 아이가 이어 쓰게 한다. */
function starters(context?: TutorContext): { label: string; text: string; fill?: boolean }[] {
  const lastWhy = context?.whyPath?.[context.whyPath.length - 1];
  const step = context?.stepTitle;
  return [
    lastWhy
      ? { label: "'왜?' 답이 아직 헷갈려요", text: `"${lastWhy}"의 설명을 읽었는데 아직 잘 모르겠어요.` }
      : { label: "이걸 왜 배워요?", text: "이걸 왜 배워요? 어디에 쓰여요?" },
    step
      ? { label: "더 쉬운 예로 설명해 주세요", text: `"${step}" 부분을 더 쉬운 예로 설명해 주세요.` }
      : { label: "더 쉬운 예로 설명해 주세요", text: "더 쉬운 예로 설명해 주세요." },
    { label: "제가 이해한 게 맞는지 봐 주세요", text: "제가 이해한 건 이거예요: ", fill: true },
  ];
}

/** AI 튜터 패널. 부모가 정한 영역(옆 패널·아래 시트)을 꽉 채운다. */
export function TutorPanel({
  conceptId,
  context,
  onClose,
}: {
  conceptId: string;
  context?: TutorContext;
  onClose?: () => void;
}) {
  // 개념이 바뀌면 대화 상태를 통째로 새로 시작한다.
  return <TutorConversation key={conceptId} conceptId={conceptId} context={context} onClose={onClose} />;
}

function TutorConversation({
  conceptId,
  context,
  onClose,
}: {
  conceptId: string;
  context?: TutorContext;
  onClose?: () => void;
}) {
  const concept = getConcept(conceptId);
  const countTutorAsk = useProgress((s) => s.countTutorAsk);
  const connected = useTutorConnected();

  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [input, setInput] = useState(context?.seedQuestion ?? "");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem>(null);

  const abortRef = useRef<AbortController | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const stickRef = useRef(true);

  // 저장된 대화 복원(브라우저에서만).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage는 마운트 뒤에만 읽을 수 있다
    setMessages(loadConversation(conceptId));
    setLoaded(true);
  }, [conceptId]);

  // 응답이 끝날 때마다 저장. 스트리밍 중에는 조각마다 쓰지 않는다.
  useEffect(() => {
    if (loaded && !busy) saveConversation(conceptId, messages);
  }, [conceptId, messages, busy, loaded]);

  // 부모가 새 seedQuestion을 주면 입력창에 채운다.
  const seed = context?.seedQuestion;
  const [lastSeed, setLastSeed] = useState(seed);
  if (seed !== lastSeed) {
    setLastSeed(seed);
    if (seed) setInput(seed);
  }
  useEffect(() => {
    if (seed) inputRef.current?.focus();
  }, [seed]);

  // 떠날 때 진행 중인 요청을 멈춘다.
  useEffect(() => () => abortRef.current?.abort(), []);

  // 아래에 붙어 있을 때만 새 글을 따라 내려간다(위로 올려 읽는 중이면 그대로 둔다).
  useEffect(() => {
    const el = listRef.current;
    if (el && stickRef.current) el.scrollTop = el.scrollHeight;
  }, [messages, problem]);
  const onScroll = () => {
    const el = listRef.current;
    if (el) stickRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
  };

  const requestContext =
    context?.stepTitle || context?.whyPath?.length
      ? { stepTitle: context.stepTitle, whyPath: context.whyPath?.slice(-TUTOR_LIMITS.whyPath) }
      : undefined;

  const run = async (history: TutorMessage[]) => {
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setBusy(true);
    setProblem(null);
    stickRef.current = true;
    setMessages([...history, { role: "assistant", content: "" }]);
    const setAnswer = (text: string) =>
      setMessages((prev) => {
        const next = prev.slice();
        next[next.length - 1] = { role: "assistant", content: text };
        return next;
      });
    try {
      await askTutor({ conceptId, messages: history, context: requestContext, signal: ctrl.signal, onText: setAnswer });
      // "묻는 용기" 배지는 튜터가 실제로 답한 질문만 센다(연결 안 됨·오류로 끝난 질문은 세지 않는다)
      if (!ctrl.signal.aborted) countTutorAsk();
    } catch (err) {
      if (!ctrl.signal.aborted) {
        const e = err instanceof TutorError ? err : new TutorError("network");
        setProblem({ code: e.code, status: e.status });
      }
    } finally {
      // 비어 있는 튜터 답(시작 전 오류·바로 중지)은 지운다.
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        return last?.role === "assistant" && !last.content.trim() ? prev.slice(0, -1) : prev;
      });
      if (abortRef.current === ctrl) abortRef.current = null;
      setBusy(false);
    }
  };

  const send = (raw: string) => {
    const text = raw.trim().slice(0, TUTOR_LIMITS.userChars);
    if (!text || busy || !connected) return;
    setInput("");
    const next: TutorMessage[] = [...messages, { role: "user", content: text }];
    void run(next.slice(-STORED_MESSAGES));
  };

  const retry = () => {
    if (busy) return;
    const last = messages[messages.length - 1];
    if (last?.role === "user") void run(messages);
    else setProblem(null);
  };

  const stop = () => abortRef.current?.abort();

  const reset = () => {
    abortRef.current?.abort();
    setMessages([]);
    setProblem(null);
    setInput("");
    saveConversation(conceptId, []);
    inputRef.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Enter" || e.shiftKey) return;
    // 한글 조합 중의 Enter(조합 확정)는 보내지 않는다. Safari는 keyCode 229로만 알려 준다.
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    send(input);
  };

  const pickStarter = (s: { text: string; fill?: boolean }) => {
    if (s.fill) {
      setInput(s.text);
      requestAnimationFrame(() => {
        const el = inputRef.current;
        if (el) {
          el.focus();
          el.setSelectionRange(el.value.length, el.value.length);
        }
      });
    } else send(s.text);
  };

  // 설정이 없으면 묻기 전부터 안내한다
  const shown: Problem = problem ?? (connected ? null : { code: "no_key" });
  const noKey = shown?.code === "no_key" || shown?.code === "auth_failed";
  const empty = loaded && messages.length === 0;
  const lastIsUser = messages[messages.length - 1]?.role === "user";
  const nearLimit = input.length > TUTOR_LIMITS.userChars - 200;

  return (
    <section aria-label="AI 튜터" className="flex h-full min-h-0 w-full flex-col bg-surface text-ink">
      {/* 머리 */}
      <header className="flex shrink-0 items-center gap-2 border-b border-line px-4 py-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold">AI 튜터</h2>
          {concept && <p className="truncate text-xs text-ink-faint">{concept.title}</p>}
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={reset}
            className="rounded-lg px-2.5 py-1.5 text-xs text-ink-soft hover:bg-sunken focus-visible:outline-2 focus-visible:outline-brand"
          >
            새 대화
          </button>
        )}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="튜터 닫기"
            className="grid size-9 place-items-center rounded-lg text-ink-soft hover:bg-sunken focus-visible:outline-2 focus-visible:outline-brand"
          >
            <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
              <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </header>

      {/* 대화 */}
      <div
        ref={listRef}
        onScroll={onScroll}
        role="log"
        aria-live="polite"
        aria-busy={busy}
        className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4"
      >
        {empty && !noKey && (
          <div className="space-y-3">
            <p className="text-sm leading-relaxed text-ink-soft">
              준비된 설명으로 풀리지 않는 게 있으면 물어보세요. 튜터는 답을 바로 알려 주기보다, 함께 한 걸음씩 생각해
              봐요.
            </p>
            <div className="flex flex-col items-start gap-2">
              {starters(context).map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => pickStarter(s)}
                  disabled={busy || !connected}
                  className="rounded-full border border-line bg-paper px-3 py-1.5 text-left text-sm text-ink-soft hover:border-brand hover:text-brand-deep focus-visible:outline-2 focus-visible:outline-brand disabled:opacity-50"
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="flex justify-end">
              <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-brand-soft px-3.5 py-2 text-sm leading-relaxed text-ink">
                {m.content}
              </p>
            </div>
          ) : (
            <div key={i} className="text-sm leading-relaxed">
              <p className="mb-1 text-xs font-medium text-brand">튜터</p>
              {m.content ? (
                <Md className="break-words">{m.content}</Md>
              ) : (
                <p className="text-ink-faint" aria-label="튜터가 생각하는 중">
                  <span className="inline-block animate-pulse">생각하는 중…</span>
                </p>
              )}
            </div>
          ),
        )}

        {shown && (
          <div
            role="alert"
            className={`rounded-card px-3.5 py-3 text-sm leading-relaxed ${noKey ? "bg-sunken text-ink-soft" : "bg-bad-soft text-ink"}`}
          >
            <p>{problemText(shown)}</p>
            {noKey && (
              <p className="mt-1.5 text-xs">
                부모님:{" "}
                <Link href="/me#tutor" className="font-medium text-brand-deep underline">
                  내 기록 → AI 튜터 설정
                </Link>
                에서 연결할 수 있어요.
              </p>
            )}
            {!noKey && lastIsUser && !busy && (
              <button
                type="button"
                onClick={retry}
                className="mt-2 rounded-lg border border-line bg-surface px-3 py-1 text-xs font-medium text-ink hover:border-brand focus-visible:outline-2 focus-visible:outline-brand"
              >
                다시 시도
              </button>
            )}
          </div>
        )}
      </div>

      {/* 입력 */}
      <div className="shrink-0 border-t border-line px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex items-end gap-2"
        >
          <label htmlFor={`tutor-input-${conceptId}`} className="sr-only">
            튜터에게 물어보기
          </label>
          <textarea
            id={`tutor-input-${conceptId}`}
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={!connected}
            maxLength={TUTOR_LIMITS.userChars}
            rows={2}
            placeholder={noKey ? "튜터가 아직 연결되지 않았어요" : "궁금한 걸 적어 보세요"}
            title="Enter 보내기 · Shift+Enter 줄바꿈"
            className="max-h-40 min-h-11 flex-1 resize-none rounded-xl border border-line bg-paper px-3 py-2 text-sm leading-relaxed text-ink placeholder:text-ink-faint focus:border-brand focus:outline-none disabled:cursor-not-allowed disabled:bg-sunken"
          />
          {busy ? (
            <button
              type="button"
              onClick={stop}
              className="h-11 shrink-0 rounded-xl border border-line bg-surface px-3.5 text-sm font-medium text-ink hover:bg-sunken focus-visible:outline-2 focus-visible:outline-brand"
            >
              중지
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim() || !connected}
              className="h-11 shrink-0 rounded-xl bg-brand px-3.5 text-sm font-medium text-surface hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-40"
            >
              보내기
            </button>
          )}
        </form>
        <p className="mt-1.5 flex justify-between gap-2 text-[11px] text-ink-faint">
          <span>AI가 틀릴 수 있어요. 이상하면 레슨 설명과 비교해 보세요.</span>
          {nearLimit && (
            <span className="shrink-0 tabular-nums">
              {input.length}/{TUTOR_LIMITS.userChars}
            </span>
          )}
        </p>
      </div>
    </section>
  );
}
