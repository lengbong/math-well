"use client";
/**
 * 문제 엔진: choice / numeric / puzzle.
 * 오답에 벌점은 없다. 부드러운 말 + 힌트를 하나씩 연다. 맞히면 풀이(explain)를 보여 준다.
 */
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { Question } from "@/content/types";
import type { AttemptEvent } from "@/lib/progress/store";
import { Md } from "@/components/common/Md";
import { WidgetHost } from "@/components/common/WidgetHost";
import { closeEnough, parseNumeric } from "./answer";
import { sfx } from "@/lib/sound";
import { Pago } from "@/story";

const NUDGES = [
  "아깝지만 아직이에요. 한 번 더 생각해 볼까요?",
  "괜찮아요, 틀리면서 알게 돼요. 힌트를 열어 봐도 좋아요.",
  "조금만 더요! 무엇을 무엇으로 나누는지 다시 살펴봐요.",
];

/**
 * 파고의 말풍선. 격려는 보통 말(SAY), 힌트는 파고의 헤드램프 빛 색(HINT).
 * 파고 쪽 아래 모서리(마지막 풍선)는 따로 덜 둥글게 한다.
 */
const SAY = "max-w-full rounded-2xl border border-line bg-paper px-3 py-2 text-sm text-ink";
const HINT = "max-w-full rounded-2xl border border-gold/35 bg-gold-soft px-3 py-2 text-sm text-ink";

/** 퍼즐 목표가 이만큼(ms) 유지되면 성공으로 본다(슬라이더가 스쳐 지나가는 것은 세지 않는다) */
const PUZZLE_HOLD = 600;

export function QuestionCard({
  question,
  onSolved,
  solvedBefore = false,
  compact = false,
  onAttempt,
  onWrong,
}: {
  question: Question;
  onSolved?: () => void;
  /** 틀릴 때마다(처음만이 아니라). 선생님과 함께 수업에서 선생님이 반응한다 */
  onWrong?: () => void;
  /** 풀이 기록용 사건(처음 틀림, 힌트 열기, 맞힘). 복습·오답 노트가 이것으로 쌓인다 */
  onAttempt?: (ev: AttemptEvent) => void;
  /** 기록상 이미 맞힌 문제인지(표시만 하고 다시 풀 수 있다) */
  solvedBefore?: boolean;
  compact?: boolean;
}) {
  const [solved, setSolved] = useState(false);
  const [wrong, setWrong] = useState(0);
  const [hintsShown, setHintsShown] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const hints = question.hints ?? [];
  const fbId = useId();
  const pagoSize = compact ? 32 : 36;
  // 맞힌 순간의 틀린 수·힌트 수를 기록하려고 최신 값을 따로 들고 있는다(퍼즐 타이머가 옛 콜백을 부를 수 있어서)
  const tally = useRef({ wrong: 0, hints: 0, solved: false });
  const attemptRef = useRef(onAttempt);
  useEffect(() => {
    attemptRef.current = onAttempt;
  }, [onAttempt]);

  const succeed = useCallback(() => {
    setSolved(true);
    setFeedback(null);
    sfx.correct();
    if (!tally.current.solved) {
      tally.current.solved = true;
      attemptRef.current?.({ t: "solved", wrong: tally.current.wrong, hints: tally.current.hints });
    }
    onSolved?.();
  }, [onSolved]);

  const fail = (msg?: string) => {
    setFeedback(msg ?? NUDGES[wrong % NUDGES.length]);
    setWrong((w) => w + 1);
    // msg가 있는 경우는 "수로 읽을 수 없어요"(형식 안내)라 틀린 것으로 세지 않는다
    if (msg) return;
    sfx.wrong();
    if (tally.current.wrong++ === 0) attemptRef.current?.({ t: "miss" });
    onWrong?.();
  };

  const openHint = () => {
    const n = hintsShown + 1;
    setHintsShown(n);
    tally.current.hints = n;
    sfx.hint(n);
    attemptRef.current?.({ t: "hint", n });
  };

  return (
    <div className={`rounded-card border bg-surface ${solved ? "border-good" : "border-line"} ${compact ? "p-3" : "p-4"}`}>
      <div className="flex items-start gap-2">
        <span
          className={`mt-0.5 shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${solved ? "bg-good-soft text-good" : "bg-brand-soft text-brand-deep"}`}
        >
          {solved ? "맞았어요" : question.kind === "puzzle" ? "퍼즐" : "생각해 봐요"}
        </span>
        {solvedBefore && !solved && <span className="mt-0.5 text-xs text-ink-faint">전에 맞힌 문제예요</span>}
      </div>
      <Md className="mt-2 text-ink">{question.prompt}</Md>

      <div className="mt-3">
        {question.kind === "choice" && <Choice q={question} solved={solved} onRight={succeed} onWrong={() => fail()} describedBy={fbId} />}
        {question.kind === "numeric" && <Numeric q={question} solved={solved} onRight={succeed} onWrong={fail} describedBy={fbId} />}
        {question.kind === "puzzle" && <Puzzle q={question} solved={solved} onRight={succeed} />}
      </div>

      <div id={fbId} aria-live="polite">
        {feedback && !solved && (
          <div className="mw-say mt-3 flex items-end gap-2">
            <span className="flex shrink-0" aria-hidden>
              {/* "수로 읽을 수 없어요"(형식 안내)는 틀린 게 아니라서 걱정하지 않는다 */}
              <Pago size={pagoSize} mood={NUDGES.includes(feedback) ? "worried" : "thinking"} />
            </span>
            <p className={`${SAY} mb-1 rounded-bl-md`}>{feedback}</p>
          </div>
        )}
      </div>

      {!solved && hints.length > 0 && (
        <div className="mt-3">
          {/* 힌트는 파고가 말풍선으로 하나씩 건넨다. 새 힌트는 화면 낭독기가 읽는다 */}
          <div aria-live="polite" className={hintsShown > 0 ? "mb-2 flex items-end gap-2" : ""}>
            {hintsShown > 0 && (
              <span className="flex shrink-0" aria-hidden>
                <Pago size={pagoSize} mood="happy" pose="point" />
              </span>
            )}
            {hintsShown > 0 && (
              <div className="mb-1 flex min-w-0 flex-1 flex-col items-start gap-1.5">
                {hints.slice(0, hintsShown).map((h, i) => (
                  <div key={i} className={`mw-say ${HINT} ${i === hintsShown - 1 ? "rounded-bl-md" : ""}`}>
                    <span className="mb-0.5 block text-xs font-semibold text-[color-mix(in_oklab,var(--color-gold)_65%,var(--color-ink))]">
                      힌트 {i + 1}/{hints.length}
                    </span>
                    <Md>{h}</Md>
                  </div>
                ))}
              </div>
            )}
          </div>
          {hintsShown < hints.length && (
            <button
              type="button"
              onClick={openHint}
              className={`inline-flex min-h-11 items-center rounded-full px-3 text-sm transition focus-visible:outline-2 focus-visible:outline-brand ${
                wrong > 0 ? "bg-brand-soft font-medium text-brand-deep" : "text-ink-soft hover:bg-sunken"
              }`}
            >
              힌트 {hintsShown === 0 ? "보기" : "하나 더"} ({hintsShown + 1}/{hints.length})
            </button>
          )}
        </div>
      )}

      {solved && (
        <div className="mt-3 rounded-xl bg-good-soft px-3 py-2 text-sm text-ink" role="status">
          <p className="mb-1 text-xs font-semibold text-good">풀이</p>
          <Md>{question.explain}</Md>
        </div>
      )}
    </div>
  );
}

/* ───────── 고르기 ───────── */

function Choice({
  q,
  solved,
  onRight,
  onWrong,
  describedBy,
}: {
  q: Extract<Question, { kind: "choice" }>;
  solved: boolean;
  onRight: () => void;
  onWrong: () => void;
  describedBy: string;
}) {
  const [tried, setTried] = useState<number[]>([]);
  return (
    <div className="grid gap-2 sm:grid-cols-2" role="group" aria-describedby={describedBy}>
      {q.choices.map((c, i) => {
        const isAnswer = i === q.answer;
        const crossed = tried.includes(i) && !isAnswer;
        const right = solved && isAnswer;
        return (
          <button
            key={i}
            type="button"
            disabled={solved}
            onClick={() => {
              if (isAnswer) onRight();
              else {
                if (!tried.includes(i)) setTried((t) => [...t, i]);
                onWrong();
              }
            }}
            className={[
              "flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-left transition focus-visible:outline-2 focus-visible:outline-brand",
              right
                ? "border-good bg-good-soft font-medium"
                : crossed
                  ? "border-line bg-sunken text-ink-faint"
                  : "border-line bg-surface hover:border-brand hover:bg-brand-soft",
              solved && !right ? "opacity-60" : "",
            ].join(" ")}
            aria-pressed={right || crossed}
          >
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-sunken text-xs font-semibold text-ink-soft">
              {right ? "✓" : String.fromCharCode(0x2460 + i)}
            </span>
            <Md className={crossed ? "line-through decoration-ink-faint" : ""}>{c}</Md>
          </button>
        );
      })}
    </div>
  );
}

/* ───────── 수 입력 ───────── */

function Numeric({
  q,
  solved,
  onRight,
  onWrong,
  describedBy,
}: {
  q: Extract<Question, { kind: "numeric" }>;
  solved: boolean;
  onRight: () => void;
  onWrong: (msg?: string) => void;
  describedBy: string;
}) {
  const [value, setValue] = useState("");
  const id = useId();
  const submit = () => {
    const v = parseNumeric(value, q.unit);
    if (v === null) return onWrong("수로 읽을 수 없어요. 3/4처럼 분수로 쓰거나 0.75처럼 소수로 써 주세요.");
    if (closeEnough(v, q.answer, q.tolerance)) onRight();
    else onWrong();
  };
  return (
    <form
      className="flex flex-wrap items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!solved) submit();
      }}
    >
      <label htmlFor={id} className="sr-only">
        답
      </label>
      <div className="flex items-center rounded-xl border border-line bg-surface focus-within:border-brand focus-within:ring-2 focus-within:ring-brand-soft">
        <input
          id={id}
          inputMode="text"
          autoComplete="off"
          value={value}
          disabled={solved}
          onChange={(e) => setValue(e.target.value)}
          placeholder="예: 3/4 또는 0.75"
          aria-describedby={describedBy}
          className="h-11 w-40 rounded-xl bg-transparent px-3 text-base tabular-nums outline-none placeholder:text-ink-faint disabled:text-good"
        />
        {q.unit && <span className="pr-3 text-ink-soft">{q.unit}</span>}
      </div>
      {!solved && (
        <button
          type="submit"
          className="h-11 rounded-xl bg-brand px-4 font-medium text-surface transition hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-40"
          disabled={!value.trim()}
        >
          확인
        </button>
      )}
    </form>
  );
}

/* ───────── 퍼즐 ───────── */

function Puzzle({ q, solved, onRight }: { q: Extract<Question, { kind: "puzzle" }>; solved: boolean; onRight: () => void }) {
  // 아이가 직접 만지기 전의 상태(처음 값)로는 성공하지 않는다
  const touched = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [near, setNear] = useState(false);
  const goal = q.goal;

  const onState = useCallback(
    (state: unknown) => {
      if (solved) return;
      let ok = false;
      try {
        ok = !!goal(state);
      } catch {
        ok = false;
      }
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      setNear(ok && touched.current);
      if (ok && touched.current) timer.current = setTimeout(onRight, PUZZLE_HOLD);
    },
    [goal, onRight, solved],
  );

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const touch = () => {
    touched.current = true;
  };

  return (
    <div onPointerDown={touch} onKeyDown={touch} onChange={touch} className={solved ? "pointer-events-none opacity-90" : ""}>
      <WidgetHost widget={q.widget} params={q.params} onState={onState} />
      {!solved && (
        <p className="mt-2 text-xs text-ink-faint" aria-live="polite">
          {near ? "오, 거의 다 됐어요…" : "위젯을 직접 움직여 목표를 만들어 보세요. 맞으면 저절로 알려 줄게요."}
        </p>
      )}
    </div>
  );
}
