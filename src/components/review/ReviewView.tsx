"use client";
/**
 * 오늘의 복습(/review). 복습할 때가 된 개념에서 문제를 골라 짧은 세트로 푼다.
 * 세트는 "시작하기"를 누를 때 한 번 정해지고(풀면서 기록이 바뀌어도 그대로), 개념의 문제를 다 풀면
 * 그 개념의 다음 복습일이 정해진다. 틀려도 벌점은 없다. 오답 노트에 담는다는 말은 저장된 기록을 보고 한다
 * (한 번 틀리고 바로 맞힌 문제는 담지 않는다 — lib/review/note.ts).
 */
import Link from "@/components/common/Link";
import { useSearchParams } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { CONCEPTS } from "@/content/concepts";
import { READY_IDS } from "@/content/lessons/registry.gen";
import { MdInline } from "@/components/common/Md";
import { QuestionCard } from "@/components/lesson/QuestionCard";
import { LessonStyles } from "@/components/lesson/LessonStyles";
import { ArrowRightIcon, NoteIcon, ReviewIcon } from "@/components/shell/icons";
import { contentGrade, currentGrade, useActiveProfile } from "@/lib/progress/profiles";
import { REVIEW_INTERVALS, XP, useProgress, type AttemptEvent } from "@/lib/progress/store";
import { recommend } from "@/lib/recommend";
import { dayLabel, relativeDay, todayKey } from "@/lib/review/dates";
import { buildSet, conceptsInFirstSet, perConcept, type ReviewItem } from "@/lib/review/pick";
import { isClean } from "@/lib/review/note";
import { inNotes, scheduleOf } from "@/lib/review/schedule";
import { sfx } from "@/lib/sound";
import { ConceptTag } from "./ConceptTag";
import { useLessons, useReviewStatus } from "./hooks";

const READY = new Set(READY_IDS);

interface Result {
  solved: boolean;
  /** 틀리지 않고 힌트 1개 이하로 맞힘(기억하고 있다). 아니면 복습 간격을 처음으로 */
  clean: boolean;
}

const itemId = (it: Pick<ReviewItem, "conceptId" | "key">) => `${it.conceptId}|${it.key}`;

export function ReviewView() {
  const status = useReviewStatus();
  const autostart = useSearchParams().get("start") === "1";
  const [run, setRun] = useState<{ items: ReviewItem[]; round: number } | null>(null);
  const setIds = conceptsInFirstSet(status.due);
  const noteConcepts = status.notes.map((n) => n.conceptId);
  const { loaded, lessons } = useLessons(status.due.length ? [...setIds, ...noteConcepts] : []);

  const start = () => {
    const concepts = useProgress.getState().concepts;
    const items = buildSet(setIds, lessons, concepts, todayKey());
    if (items.length) setRun((r) => ({ items, round: (r?.round ?? 0) + 1 }));
  };

  // 홈의 "바로 시작"(?start=1)으로 왔으면 레슨을 불러오는 대로 시작한다
  const [autoDone, setAutoDone] = useState(false);
  if (autostart && !autoDone && !run && status.ready && loaded && status.due.length) {
    setAutoDone(true);
    const concepts = useProgress.getState().concepts;
    const items = buildSet(setIds, lessons, concepts, todayKey());
    if (items.length) setRun({ items, round: 1 });
  }

  if (!status.ready || (status.due.length > 0 && !loaded && !run)) return <Skeleton />;
  if (run) return <RunSet key={run.round} items={run.items} onAgain={start} onClose={() => setRun(null)} />;
  if (!status.due.length) return <Empty next={status.next} notes={status.notes.length} />;

  const total = Math.min(10, setIds.length * perConcept(status.due.length));
  return (
    <section aria-labelledby="today-h" className="rounded-card border border-line bg-surface p-5 shadow-card sm:p-7">
      <p className="flex items-center gap-1.5 text-sm font-semibold text-brand">
        <ReviewIcon className="h-4 w-4" />
        {dayLabel(status.today)}
      </p>
      <h2 id="today-h" className="mt-1 text-2xl font-bold tracking-tight text-ink">
        다시 만날 개념이 {status.due.length}개 있어요
      </h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
        익힌 것도 시간이 지나면 흐려져요. 잊을 때쯤 한 번씩 꺼내 보면 오래 남아요. 개념마다 {perConcept(status.due.length)}문제씩, 짧게 풀어 봐요.
        틀려도 괜찮아요. 더 봐 두면 좋은 문제만 오답 노트에 모아 둘게요.
      </p>
      <ul className="mt-5 flex flex-wrap gap-2">
        {setIds.map((id) => (
          <li key={id} className="max-w-full rounded-full border border-line bg-paper px-3 py-1.5">
            <ConceptTag id={id} />
          </li>
        ))}
      </ul>
      {status.due.length > setIds.length && (
        <p className="mt-2 text-xs text-ink-faint">나머지 {status.due.length - setIds.length}개는 이번 세트를 마치고 이어서 할 수 있어요.</p>
      )}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={start}
          className="flex h-12 items-center gap-2 rounded-xl bg-brand px-6 font-semibold text-surface shadow-card transition hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          복습 시작하기
          <ArrowRightIcon />
        </button>
        <span className="text-sm text-ink-soft">
          {total}문제 · 맞힐 때마다 +{XP.review} XP
        </span>
      </div>
    </section>
  );
}

/* ───────── 세트 풀기 ───────── */

function RunSet({ items, onAgain, onClose }: { items: ReviewItem[]; onAgain: () => void; onClose: () => void }) {
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<Record<string, Result>>({});
  const [finished, setFinished] = useState<Record<string, boolean>>({});
  // "잘 모르겠어요"를 누른 문제 — 풀이를 펼쳐 보여 준 뒤에 넘어간다
  const [shown, setShown] = useState<Record<string, boolean>>({});
  const topRef = useRef<HTMLDivElement>(null);
  const item = items[idx];
  const done = idx >= items.length;
  const kept = useProgress((s) => !!item && inNotes(s.concepts, item));

  const record = (it: ReviewItem, r: Result) => {
    const next = { ...results, [itemId(it)]: r };
    setResults(next);
    if (it.extra) return;
    // 이 개념 문제를 다 풀었으면 다음 복습일을 정한다(하나라도 놓치면 간격을 처음으로)
    const mine = items.filter((x) => x.conceptId === it.conceptId && !x.extra);
    if (mine.every((x) => next[itemId(x)])) {
      const remembered = mine.every((x) => next[itemId(x)].clean);
      useProgress.getState().finishReview(it.conceptId, remembered);
      setFinished((f) => ({ ...f, [it.conceptId]: remembered }));
    }
  };

  const onAttempt = (it: ReviewItem) => (ev: AttemptEvent) => {
    useProgress.getState().recordAttempt(it.conceptId, it.key, ev, { xp: XP.review });
    if (ev.t === "solved") record(it, { solved: true, clean: isClean(ev) });
    // 힌트를 다 쓰고 "풀이 같이 보기"를 열었다 — 놓친 것으로 보고 "다음 문제"를 연다
    if (ev.t === "reveal") record(it, { solved: false, clean: false });
  };

  const go = () => {
    if (idx + 1 >= items.length) sfx.reviewDone();
    setIdx((i) => i + 1);
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  // 답을 모른 채 넘어가지 않게, 풀이를 펼친 다음 "다음 문제"로 간다
  const skip = (it: ReviewItem) => {
    useProgress.getState().recordAttempt(it.conceptId, it.key, { t: "skip" });
    record(it, { solved: false, clean: false });
    setShown((m) => ({ ...m, [itemId(it)]: true }));
  };

  if (done) return <Summary items={items} results={results} finished={finished} onAgain={onAgain} onClose={onClose} />;

  const r = results[itemId(item)];
  return (
    <div ref={topRef} className="scroll-mt-20">
      <LessonStyles />
      <div className="flex items-center gap-3" aria-label={`${items.length}문제 중 ${idx + 1}번째`}>
        <div className="flex flex-1 gap-1">
          {items.map((it, i) => {
            const rr = results[itemId(it)];
            return (
              <span
                key={itemId(it)}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  rr ? (rr.solved ? "bg-brand" : "bg-gold") : i === idx ? "bg-brand-soft ring-1 ring-brand" : "bg-sunken"
                }`}
              />
            );
          })}
        </div>
        <span className="text-xs text-ink-soft tabular-nums">
          {idx + 1}/{items.length}
        </span>
      </div>

      <div className="mw-fade mt-4 rounded-card bg-surface p-4 shadow-card ring-1 ring-line sm:p-6" key={itemId(item)}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <ConceptTag id={item.conceptId} />
          {item.inNote && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gold-soft px-2 py-0.5 text-xs font-semibold text-gold-deep">
              <NoteIcon className="h-3.5 w-3.5" />
              오답 노트
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-ink-soft">
          <MdInline>{item.source}</MdInline>
        </p>
        <div className="mt-3">
          <QuestionCard question={item.question} onAttempt={onAttempt(item)} revealed={!!shown[itemId(item)]} />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          {r ? (
            <p className="text-sm text-ink-soft" role="status">
              {!r.solved
                ? "풀이를 읽고 넘어가요 · 오답 노트에 담아 둘게요"
                : r.clean
                  ? `좋아요, 잘 기억하고 있어요! +${XP.review} XP`
                  : kept
                    ? `맞혔어요! +${XP.review} XP · 오답 노트에 담아 둘게요`
                    : `바로 고쳐서 맞혔어요! +${XP.review} XP`}
            </p>
          ) : (
            <button
              type="button"
              onClick={() => skip(item)}
              className="min-h-11 rounded-full px-3 text-sm text-ink-soft transition hover:bg-sunken focus-visible:outline-2 focus-visible:outline-brand"
            >
              잘 모르겠어요, 풀이 볼게요
            </button>
          )}
          {r && (
            <button
              type="button"
              onClick={go}
              className="ml-auto flex min-h-11 items-center gap-2 rounded-full bg-brand px-6 font-semibold text-surface transition hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {idx + 1 < items.length ? "다음 문제" : "결과 보기"}
              <ArrowRightIcon />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ───────── 결과 ───────── */

function Summary({
  items,
  results,
  finished,
  onAgain,
  onClose,
}: {
  items: ReviewItem[];
  results: Record<string, Result>;
  finished: Record<string, boolean>;
  onAgain: () => void;
  onClose: () => void;
}) {
  const concepts = useProgress((s) => s.concepts);
  const { due } = useReviewStatus();
  const solved = items.filter((it) => results[itemId(it)]?.solved).length;
  const missed = items.filter((it) => !results[itemId(it)]?.clean);
  const kept = missed.filter((it) => inNotes(concepts, it)).length;
  const conceptIds = [...new Set(items.filter((x) => !x.extra).map((x) => x.conceptId))];
  const today = todayKey();
  return (
    <section aria-labelledby="sum-h" className="mw-rise rounded-card border border-good bg-good-soft p-5 sm:p-7" role="status">
      <p className="text-sm font-semibold text-good-deep">복습을 마쳤어요 · +{solved * XP.review} XP</p>
      <h2 id="sum-h" className="mt-1 text-2xl font-bold tracking-tight text-ink">
        {items.length}문제 중 {solved}문제를 맞혔어요
      </h2>
      <p className="mt-1 text-sm text-ink-soft">
        {missed.length === 0
          ? "모두 깨끗하게 기억하고 있었어요. 다음 복습은 조금 더 멀리 잡아 둘게요."
          : kept === 0
            ? "헷갈린 문제도 바로 고쳐서 맞혔어요. 잊지 않게 그 개념은 조금 일찍 다시 만나요."
            : `헷갈렸던 ${kept}문제는 오답 노트에 담아 두었어요. 다시 풀어 두 번 연달아 맞히면 빠져요.`}
      </p>

      <ul className="mt-5 grid gap-2">
        {conceptIds.map((id) => {
          const s = scheduleOf(concepts[id], today);
          const remembered = finished[id];
          return (
            <li key={id} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-surface px-4 py-3">
              <ConceptTag id={id} className="flex-1" />
              <span className="text-sm text-ink-soft">
                {remembered === undefined
                  ? "다 못 풀었어요 · 다음에 이어서"
                  : remembered
                    ? "잘 기억해요"
                    : "한 번 더 다져요"}
                {s && remembered !== undefined && (
                  <>
                    {" · "}다음 복습 <b className="font-semibold text-ink">{dayLabel(s.due)}</b> ({relativeDay(s.due, today)})
                  </>
                )}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs text-ink-faint">
        복습 간격은 {REVIEW_INTERVALS.join("일 → ")}일로 점점 길어져요. 놓치면 하루 뒤부터 다시 시작해요.
      </p>

      <div className="mt-6 flex flex-wrap gap-2.5">
        {due.length > 0 ? (
          <button
            type="button"
            onClick={onAgain}
            className="flex h-12 items-center gap-2 rounded-xl bg-brand px-5 font-semibold text-surface shadow-card hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            남은 개념 {due.length}개 이어서 복습하기
            <ArrowRightIcon />
          </button>
        ) : (
          <Link
            href="/"
            className="flex h-12 items-center gap-2 rounded-xl bg-brand px-5 font-semibold text-surface shadow-card hover:bg-brand-deep"
          >
            홈으로
            <ArrowRightIcon />
          </Link>
        )}
        {kept > 0 && (
          <Link
            href="/review/notes"
            className="flex h-12 items-center gap-2 rounded-xl border border-line bg-surface px-5 font-semibold text-ink hover:bg-sunken"
          >
            <NoteIcon className="h-4 w-4" />
            오답 노트 보기
          </Link>
        )}
        {due.length === 0 && (
          <button type="button" onClick={onClose} className="h-12 rounded-xl px-4 text-sm font-medium text-ink-soft hover:bg-surface">
            닫기
          </button>
        )}
      </div>
    </section>
  );
}

/* ───────── 복습할 게 없을 때 ───────── */

function Empty({ next, notes }: { next: string | null; notes: number }) {
  const concepts = useProgress((s) => s.concepts);
  const profile = useActiveProfile();
  const grade = profile ? contentGrade(currentGrade(profile)) : undefined;
  const rec = useMemo(() => recommend(CONCEPTS, concepts, READY, { limit: 1, grade })[0], [concepts, grade]);
  const anyMastered = Object.values(concepts).some((c) => c.mastered);
  const today = todayKey();
  return (
    <div className="grid gap-4">
      <section aria-labelledby="empty-h" className="rounded-card border border-line bg-surface p-6 text-center sm:p-10">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft text-brand-deep">
          <ReviewIcon className="h-7 w-7" />
        </span>
        <h2 id="empty-h" className="mt-4 text-xl font-bold text-ink">
          {anyMastered ? "오늘은 복습할 개념이 없어요" : "아직 복습할 개념이 없어요"}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
          {anyMastered
            ? next
              ? `기억이 아직 생생할 때예요. 다음 복습은 ${dayLabel(next)}, ${relativeDay(next, today)}에 만나요.`
              : "기억이 아직 생생할 때예요. 때가 되면 여기서 알려 줄게요."
            : "개념 하나를 끝까지 익히면, 하루 뒤부터 여기서 다시 만나요. 잊을 때쯤 꺼내 보는 게 오래 기억하는 비결이에요."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Link
            href={rec ? `/concept/${rec.concept.id}` : "/map"}
            className="flex h-12 items-center gap-2 rounded-xl bg-brand px-6 font-semibold text-surface shadow-card hover:bg-brand-deep"
          >
            새 개념 배우러 가기
            <ArrowRightIcon />
          </Link>
          <Link href="/map" className="flex h-12 items-center rounded-xl border border-line bg-surface px-5 font-semibold text-ink hover:bg-sunken">
            개념 지도
          </Link>
        </div>
        {rec && <p className="mt-3 text-xs text-ink-faint">추천: {rec.concept.title}</p>}
      </section>
      {notes > 0 && (
        <Link
          href="/review/notes"
          className="group flex items-center gap-4 rounded-card border border-line bg-surface p-5 transition-shadow hover:shadow-card"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-soft text-gold-deep">
            <NoteIcon className="h-6 w-6" />
          </span>
          <span className="flex-1">
            <span className="block font-semibold text-ink">오답 노트에 {notes}문제가 기다려요</span>
            <span className="block text-sm text-ink-soft">두 번 연달아 맞히면 노트에서 빠져요.</span>
          </span>
          <ArrowRightIcon className="h-5 w-5 text-brand transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

function Skeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="복습을 준비하는 중">
      <div className="h-56 animate-pulse rounded-card bg-sunken" />
    </div>
  );
}
