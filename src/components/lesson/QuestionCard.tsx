"use client";
/**
 * 문제 엔진: choice / numeric / puzzle. 고르기·수 입력 문제는 글 아래에 그림(figure)을 둘 수 있다.
 * 오답에 벌점은 없다. 부드러운 말 + 힌트를 하나씩 연다. 맞히면 풀이(explain)를 보여 준다.
 * 한 번 틀리고 힌트 없이 바로 맞힌 문제는 오답 노트에 넣지 않는다(lib/review/note.ts).
 * 힌트를 다 열고도 한 번 더 막히면 "풀이 같이 보기"가 열린다 — 풀이를 본 문제는 맞힌 것으로 세지 않고
 * 오답 노트로 간다(같은 자리에서는 다시 풀지 않는다. 다음에 다시 만나면 기록된다).
 */
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { Question, QuestionFigure } from "@/content/types";
import type { AttemptEvent } from "@/lib/progress/store";
import { AnimStill } from "@/anims/kit";
import { Md } from "@/components/common/Md";
import { WidgetHost } from "@/components/common/WidgetHost";
import { checkNumeric } from "./answer";
import { sfx } from "@/lib/sound";
import { Pago } from "@/story";

/** 틀렸을 때 파고의 말 — 힌트가 남았으면 힌트 쪽으로, 다 열었으면 풀이 쪽으로 이끈다(문제 내용과 상관없는 말만) */
const NUDGE_HINTS_LEFT = [
  "아깝지만 아직이에요. 한 번 더 생각해 볼까요?",
  "괜찮아요, 틀리면서 알게 돼요. 아래 힌트를 열어 봐요.",
  "조금만 더요! 문제를 천천히 다시 읽어 봐요.",
];
const NUDGE_NO_HINTS = [
  "힌트를 처음부터 하나씩 다시 따라가 볼까요?",
  "막히면 '풀이 같이 보기'로 함께 풀어 봐요.",
];
/** 힌트를 다 연 뒤 처음 틀렸을 때 — 이때 "풀이 같이 보기"가 나타난다 */
const NUDGE_REVEAL = "여기까지 혼자 온 것도 잘했어요. 막히면 '풀이 같이 보기'를 눌러도 괜찮아요.";

/** 힌트를 다 연 뒤 몇 번 더 막히면 "풀이 같이 보기"를 여는지(힌트가 없는 문제는 두 번) */
const revealAfter = (hintCount: number) => (hintCount === 0 ? 2 : 1);

export function nudgeFor(wrongBefore: number, hintsLeft: number, triesAfterHints: number, hintCount: number): string {
  if (hintsLeft > 0) return NUDGE_HINTS_LEFT[wrongBefore % NUDGE_HINTS_LEFT.length];
  const need = revealAfter(hintCount);
  if (triesAfterHints < need) return NUDGE_HINTS_LEFT[0];
  if (triesAfterHints === need) return NUDGE_REVEAL;
  if (hintCount === 0) return NUDGE_NO_HINTS[1];
  return NUDGE_NO_HINTS[triesAfterHints % NUDGE_NO_HINTS.length];
}

type Feedback = { text: string; tone: "nudge" | "info" };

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
  revealed: forceReveal = false,
}: {
  question: Question;
  onSolved?: () => void;
  /** 바깥에서 풀이를 펼친다(복습의 "잘 모르겠어요"). 이때 기록은 부른 쪽이 한다 */
  revealed?: boolean;
  /** 틀릴 때마다(처음만이 아니라). 선생님과 함께 수업에서 선생님이 반응한다 */
  onWrong?: () => void;
  /** 풀이 기록용 사건(처음 틀림, 힌트 열기, 맞힘, 풀이 보기). 복습·오답 노트가 이것으로 쌓인다 */
  onAttempt?: (ev: AttemptEvent) => void;
  /** 기록상 이미 맞힌 문제인지(표시만 하고 다시 풀 수 있다) */
  solvedBefore?: boolean;
  compact?: boolean;
}) {
  const [solved, setSolved] = useState(false);
  const [wrong, setWrong] = useState(0);
  const [hintsShown, setHintsShown] = useState(0);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  // 힌트를 다 연 뒤에 해 본 횟수(틀림·어림한 값, 퍼즐은 다시 만져 본 것)
  const [triesAfterHints, setTriesAfterHints] = useState(0);
  const [revealedSelf, setRevealed] = useState(false);
  const revealed = !solved && (revealedSelf || forceReveal);
  const hints = question.hints ?? [];
  const allHints = hintsShown >= hints.length;
  // 퍼즐 위젯이 안 나오면 "해 볼" 수가 없으니, 힌트를 다 열면 바로 풀이를 볼 수 있게 한다
  const [broken, setBroken] = useState(false);
  const canReveal = !solved && !revealed && allHints && (broken || triesAfterHints >= revealAfter(hints.length));
  const fbId = useId();
  const pagoSize = compact ? 32 : 36;
  // 맞힌 순간의 틀린 수·힌트 수를 기록하려고 최신 값을 따로 들고 있는다(퍼즐 타이머가 옛 콜백을 부를 수 있어서)
  const tally = useRef({ wrong: 0, hints: 0, solved: false, tried: new Set<string>() });
  const revealedRef = useRef(false);
  useEffect(() => {
    revealedRef.current = revealed;
  }, [revealed]);
  const attemptRef = useRef(onAttempt);
  useEffect(() => {
    attemptRef.current = onAttempt;
  }, [onAttempt]);

  const succeed = useCallback(() => {
    // 풀이를 펼친 뒤에 늦게 온 퍼즐 성공은 세지 않는다
    if (revealedRef.current) return;
    setSolved(true);
    setFeedback(null);
    sfx.correct();
    if (!tally.current.solved) {
      tally.current.solved = true;
      attemptRef.current?.({ t: "solved", wrong: tally.current.wrong, hints: tally.current.hints });
    }
    onSolved?.();
  }, [onSolved]);

  /** 힌트를 다 연 뒤에 한 번 더 해 봤다 */
  const triedAfterHints = () => {
    const n = allHints ? triesAfterHints + 1 : triesAfterHints;
    if (allHints) setTriesAfterHints(n);
    return n;
  };

  /** answer = 낸 답. 같은 오답을 또 낸 것(두 번 누름)은 기록에 한 번 틀린 것으로 센다 */
  const fail = (answer: string) => {
    const tries = triedAfterHints();
    setFeedback({ text: nudgeFor(wrong, hints.length - hintsShown, tries, hints.length), tone: "nudge" });
    setWrong((w) => w + 1);
    sfx.wrong();
    const t = tally.current;
    if (!t.tried.has(answer)) {
      t.tried.add(answer);
      if (t.wrong++ === 0) attemptRef.current?.({ t: "miss" });
    }
    onWrong?.();
  };

  /** 틀린 게 아닌 안내(쓰는 법이 다름, 어림한 값). near는 막힌 것으로는 센다 */
  const inform = (msg: string, near: boolean) => {
    const tries = near ? triedAfterHints() : triesAfterHints;
    const opens = near && tries === revealAfter(hints.length);
    setFeedback({ text: opens ? `${msg} 막히면 '풀이 같이 보기'를 눌러도 괜찮아요.` : msg, tone: "info" });
  };

  const reveal = () => {
    revealedRef.current = true;
    setRevealed(true);
    setFeedback(null);
    sfx.hint(hints.length + 1);
    attemptRef.current?.({ t: "reveal" });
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
          className={`mt-0.5 shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${
            solved ? "bg-good-soft text-good-deep" : revealed ? "bg-sunken text-ink-soft" : "bg-brand-soft text-brand-deep"
          }`}
        >
          {solved ? "맞았어요" : revealed ? "풀이를 봤어요" : question.kind === "puzzle" ? "퍼즐" : "생각해 봐요"}
        </span>
        {solvedBefore && !solved && !revealed && <span className="mt-0.5 text-xs text-ink-faint">전에 맞힌 문제예요</span>}
      </div>
      <Md className="mt-2 text-ink">{question.prompt}</Md>
      {question.kind !== "puzzle" && question.figure && <Figure figure={question.figure} />}

      <div className="mt-3">
        {question.kind === "choice" && (
          <Choice q={question} solved={solved} revealed={revealed} onRight={succeed} onWrong={fail} describedBy={fbId} />
        )}
        {question.kind === "numeric" && (
          <Numeric q={question} solved={solved} revealed={revealed} onRight={succeed} onWrong={fail} onInform={inform} describedBy={fbId} />
        )}
        {question.kind === "puzzle" && (
          <Puzzle q={question} solved={solved} revealed={revealed} onRight={succeed} onTry={allHints ? () => void triedAfterHints() : undefined} onFail={setBroken} broken={broken} />
        )}
      </div>

      <div id={fbId} aria-live="polite">
        {feedback && !solved && !revealed && (
          <div className="mw-say mt-3 flex items-end gap-2">
            <span className="flex shrink-0" aria-hidden>
              {/* 형식 안내·어림한 값은 틀린 게 아니라서 걱정하지 않는다 */}
              <Pago size={pagoSize} mood={feedback.tone === "nudge" ? "worried" : "thinking"} />
            </span>
            <p className={`${SAY} mb-1 rounded-bl-md`}>{feedback.text}</p>
          </div>
        )}
        {revealed && (
          <div className="mw-say mt-3 flex items-end gap-2">
            <span className="flex shrink-0" aria-hidden>
              <Pago size={pagoSize} mood="happy" pose="point" />
            </span>
            <p className={`${SAY} mb-1 rounded-bl-md`}>
              같이 천천히 따라가 봐요. 이 문제는 오답 노트에 담아 둘게요 — 다음에 다시 만나면 그때 풀어 봐요.
            </p>
          </div>
        )}
      </div>

      {!solved && !revealed && hints.length > 0 && (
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

      {canReveal && (
        <div className="mt-2">
          <button
            type="button"
            onClick={reveal}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-sm font-medium text-ink-soft transition hover:border-brand hover:text-brand-deep focus-visible:outline-2 focus-visible:outline-brand"
          >
            풀이 같이 보기
          </button>
        </div>
      )}

      {solved && (
        <div className="mt-3 rounded-xl bg-good-soft px-3 py-2 text-sm text-ink" role="status">
          <p className="mb-1 text-xs font-semibold text-good-deep">풀이</p>
          <Md>{question.explain}</Md>
        </div>
      )}
      {revealed && (
        <div className="mt-3 rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink" role="status" data-revealed>
          <p className="mb-1 text-xs font-semibold text-ink-soft">같이 보는 풀이</p>
          <Md>{question.explain}</Md>
        </div>
      )}
    </div>
  );
}

/* ───────── 문제 그림 ───────── */

/**
 * 문제 글과 답하는 곳 사이의 정지 그림(움직이는 그림의 한 장면). 그림(svg)이 role="img"와 글 설명(alt)을 갖는다.
 * 바탕은 플레이어와 같은 paper — 그림 속 글자의 테두리가 이 색이다.
 */
function Figure({ figure }: { figure: QuestionFigure }) {
  return (
    <div className="mx-auto mt-3 w-full max-w-[360px] overflow-hidden rounded-xl border border-line bg-paper" data-question-figure={figure.anim}>
      <AnimStill anim={figure.anim} t={figure.t} params={figure.params} label={figure.alt} retry />
    </div>
  );
}

/* ───────── 고르기 ───────── */

function Choice({
  q,
  solved,
  revealed,
  onRight,
  onWrong,
  describedBy,
}: {
  q: Extract<Question, { kind: "choice" }>;
  solved: boolean;
  /** 풀이를 펼쳤으면 더 고르지 않고 정답 자리만 알려 준다 */
  revealed: boolean;
  onRight: () => void;
  onWrong: (answer: string) => void;
  describedBy: string;
}) {
  const [tried, setTried] = useState<number[]>([]);
  return (
    <div className="grid gap-2 sm:grid-cols-2" role="group" aria-describedby={describedBy}>
      {q.choices.map((c, i) => {
        const isAnswer = i === q.answer;
        const crossed = tried.includes(i) && !isAnswer;
        const right = solved && isAnswer;
        const shownAnswer = revealed && isAnswer;
        return (
          <button
            key={i}
            type="button"
            disabled={solved || revealed}
            onClick={() => {
              if (isAnswer) onRight();
              else {
                if (!tried.includes(i)) setTried((t) => [...t, i]);
                onWrong(String(i));
              }
            }}
            className={[
              "flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-left transition focus-visible:outline-2 focus-visible:outline-brand max-[360px]:gap-1.5 max-[360px]:px-2",
              // 연립방정식처럼 여러 줄 수식은 좁은 폭에서 번호를 위에 두어야 카드 안에 들어온다
              "max-[360px]:has-[.mtable]:flex-col max-[360px]:has-[.mtable]:items-start max-[360px]:has-[.mtable]:text-[15px]",
              right
                ? "border-good bg-good-soft font-medium"
                : shownAnswer
                  ? "border-ink-soft bg-surface font-medium"
                  : crossed
                    ? "border-line bg-sunken text-ink-faint"
                    : revealed
                      ? "border-line bg-surface"
                      : "border-line bg-surface hover:border-brand hover:bg-brand-soft",
              (solved && !right) || (revealed && !shownAnswer) ? "opacity-60" : "",
            ].join(" ")}
            aria-pressed={right || crossed}
          >
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-sunken text-xs font-semibold text-ink-soft">
              {right ? "✓" : String.fromCharCode(0x2460 + i)}
            </span>
            <Md className={crossed ? "line-through decoration-ink-mute" : ""}>{c}</Md>
            {shownAnswer && <span className="ml-auto shrink-0 text-xs font-semibold text-ink-soft">정답</span>}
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
  revealed,
  onRight,
  onWrong,
  onInform,
  describedBy,
}: {
  q: Extract<Question, { kind: "numeric" }>;
  solved: boolean;
  revealed: boolean;
  onRight: () => void;
  onWrong: (answer: string) => void;
  /** 틀린 게 아닌 안내: 쓰는 법이 다르거나(near=false) 어림한 값(near=true) */
  onInform: (msg: string, near: boolean) => void;
  describedBy: string;
}) {
  const [value, setValue] = useState("");
  const id = useId();
  const locked = solved || revealed;
  const submit = () => {
    const v = checkNumeric(value, q);
    if (v.kind === "right") onRight();
    else if (v.kind === "wrong") onWrong(value.trim());
    else onInform(v.msg, v.kind === "near");
  };
  return (
    <form
      className="flex flex-wrap items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!locked) submit();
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
          disabled={locked}
          onChange={(e) => setValue(e.target.value)}
          // 답이 자연수·정수인 문제(각도·개수·넓이…)에는 분수 예시를 보이지 않는다
          placeholder={Number.isInteger(q.answer) ? "답을 써요" : "예: 3/4 또는 0.75"}
          aria-describedby={describedBy}
          className={`h-11 w-40 rounded-xl bg-transparent px-3 text-base tabular-nums outline-none placeholder:text-ink-faint ${revealed ? "text-ink-faint" : "disabled:text-good-deep"}`}
        />
        {q.unit && <span className="pr-3 text-ink-soft">{q.unit}</span>}
      </div>
      {!locked && (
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

function Puzzle({
  q,
  solved,
  revealed,
  onRight,
  onTry,
  onFail,
  broken,
}: {
  q: Extract<Question, { kind: "puzzle" }>;
  solved: boolean;
  revealed: boolean;
  onRight: () => void;
  /** 위젯을 새로 만지기 시작할 때마다(힌트를 다 연 뒤 "다시 해 봤다"로 센다) */
  onTry?: () => void;
  onFail: (failed: boolean) => void;
  broken: boolean;
}) {
  // 아이가 직접 만지기 전의 상태(처음 값)로는 성공하지 않는다
  const touched = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [near, setNear] = useState(false);
  const goal = q.goal;

  const onState = useCallback(
    (state: unknown) => {
      if (solved || revealed) return;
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
    [goal, onRight, solved, revealed],
  );

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const touch = () => {
    touched.current = true;
  };
  // 한 번 끌거나 누르는 것을 "한 번 해 봄"으로 센다(키보드는 누를 때마다라서 세지 않는다)
  const tryOnce = () => {
    touch();
    onTry?.();
  };

  return (
    <div
      onPointerDown={tryOnce}
      onKeyDown={touch}
      onChange={touch}
      className={solved || revealed ? "pointer-events-none opacity-90" : ""}
      inert={revealed || undefined}
    >
      <WidgetHost widget={q.widget} params={q.params} onState={onState} onFail={onFail} />
      {!solved && !revealed && (
        <p className="mt-2 text-xs text-ink-faint" aria-live="polite">
          {broken
            ? "지금은 직접 해 볼 수 없어요. 힌트를 열어 보면 풀이도 같이 볼 수 있어요."
            : near
              ? "오, 거의 다 됐어요…"
              : "위젯을 직접 움직여 목표를 만들어 보세요. 맞으면 저절로 알려 줄게요."}
        </p>
      )}
    </div>
  );
}
