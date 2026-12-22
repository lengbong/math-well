"use client";
/**
 * 오답 노트(/review/notes). 두 번 이상 틀렸거나, 틀리고 힌트를 보았거나, 힌트를 2개 이상 연 문제와 풀지 못하고
 * 나간 문제가 모인다. 한 번 틀리고 힌트 없이 바로 맞힌 문제는 들어오지 않는다(규칙은 lib/review/note.ts).
 * 다시 풀어 깨끗하게(틀리지 않고 힌트 1개 이하) 연달아 두 번 맞히면 노트에서 빠진다.
 * 이 화면에서 연 문제는 빠진 뒤에도 화면을 떠날 때까지 목록에 남겨 "정복했어요"를 보여 준다.
 */
import Link from "@/components/common/Link";
import { useState } from "react";
import { getConcept } from "@/content/graph";
import { MdInline } from "@/components/common/Md";
import { LessonStyles } from "@/components/lesson/LessonStyles";
import { QuestionCard } from "@/components/lesson/QuestionCard";
import { ArrowRightIcon, NoteIcon } from "@/components/shell/icons";
import { XP, useProgress, type AttemptEvent, type QuestionStat } from "@/lib/progress/store";
import { isClean } from "@/lib/review/note";
import { findQuestion } from "@/lib/review/questions";
import { clearedCount } from "@/lib/review/schedule";
import { ConceptTag } from "./ConceptTag";
import { useLessons, useReviewStatus } from "./hooks";

type Row = { conceptId: string; key: string };
const rowId = (r: Row) => `${r.conceptId}|${r.key}`;

export function NotesView() {
  const { ready, notes } = useReviewStatus();
  const concepts = useProgress((s) => s.concepts);
  // 이번에 열어 본 문제(빠진 뒤에도 보여 주려고)
  const [kept, setKept] = useState<Row[]>([]);
  const rows: Row[] = [...notes.map(({ conceptId, key }) => ({ conceptId, key }))];
  for (const k of kept) if (!rows.some((r) => rowId(r) === rowId(k))) rows.push(k);
  const { loaded, lessons } = useLessons(rows.map((r) => r.conceptId));
  const [open, setOpen] = useState<string | null>(null);

  if (!ready || (rows.length > 0 && !loaded)) return <div className="h-56 animate-pulse rounded-card bg-sunken" aria-busy="true" />;

  const cleared = clearedCount(concepts);
  // 레슨이 고쳐져 사라진 문제는 보이지 않는다
  const resolved = rows
    .map((r) => {
      const lesson = lessons[r.conceptId];
      const q = lesson && findQuestion(lesson, r.key);
      return q ? { ...r, q, stat: concepts[r.conceptId]?.qs?.[r.key] ?? ({} as QuestionStat) } : null;
    })
    .filter((x): x is NonNullable<typeof x> => !!x);
  const groups = new Map<string, typeof resolved>();
  for (const r of resolved) groups.set(r.conceptId, [...(groups.get(r.conceptId) ?? []), r]);
  const waiting = resolved.filter((r) => r.stat.note).length;

  return (
    <div>
      <LessonStyles />
      <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
        <p className="max-w-xl text-sm leading-relaxed text-ink-soft">
          여러 번 틀렸거나 힌트를 여러 개 열어 본 문제, 아직 못 푼 문제가 여기 모여요. 한 번 틀려도 혼자 바로 고치면 담지 않아요.
          틀린 건 부끄러운 게 아니라 다시 볼 곳을 알려 주는 표시예요. 힌트 없이(하나까지는 괜찮아요) <b className="text-ink">두 번 연달아</b> 맞히면 노트에서 빠져요.
        </p>
        {cleared > 0 && (
          <p className="rounded-full bg-good-soft px-3 py-1 text-sm font-semibold text-good-deep">지금까지 {cleared}문제 정복</p>
        )}
      </div>

      {resolved.length === 0 ? (
        <section className="rounded-card border border-line bg-surface p-6 text-center sm:p-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-good-soft text-good-deep">
            <NoteIcon className="h-7 w-7" />
          </span>
          <h2 className="mt-4 text-xl font-bold text-ink">오답 노트가 비어 있어요</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
            {cleared > 0 ? "담겨 있던 문제를 모두 정복했어요. 멋져요!" : "레슨에서 헷갈린 문제가 생기면 여기에 모아 둘게요."}
          </p>
          <Link
            href="/review"
            className="mx-auto mt-6 flex h-11 w-fit items-center gap-2 rounded-xl border border-line bg-surface px-5 font-semibold text-ink hover:bg-sunken"
          >
            오늘의 복습 보기
            <ArrowRightIcon />
          </Link>
        </section>
      ) : (
        <>
          <p className="mb-3 text-sm text-ink-soft">
            남은 문제 <b className="text-ink tabular-nums">{waiting}</b>개
          </p>
          <div className="grid gap-6">
            {[...groups.entries()].map(([cid, list]) => (
              <section key={cid} aria-label={getConcept(cid)?.title}>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <ConceptTag id={cid} className="text-sm" />
                  <Link href={`/concept/${cid}`} className="-my-2 inline-flex min-h-11 shrink-0 items-center text-xs font-medium text-brand-deep hover:underline">
                    레슨 다시 보기
                  </Link>
                </div>
                <ul className="grid gap-2">
                  {list.map((r) => (
                    <NoteRow
                      key={rowId(r)}
                      row={r}
                      source={r.q.source}
                      question={r.q.question}
                      stat={r.stat}
                      open={open === rowId(r)}
                      onToggle={() => {
                        setOpen(open === rowId(r) ? null : rowId(r));
                        if (!kept.some((k) => rowId(k) === rowId(r))) setKept((k) => [...k, { conceptId: r.conceptId, key: r.key }]);
                      }}
                    />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function NoteRow({
  row,
  source,
  question,
  stat,
  open,
  onToggle,
}: {
  row: Row;
  source: string;
  question: Parameters<typeof QuestionCard>[0]["question"];
  stat: QuestionStat;
  open: boolean;
  onToggle: () => void;
}) {
  const [tries, setTries] = useState(0);
  const [last, setLast] = useState<"clean" | "messy" | "revealed" | null>(null);
  const out = !stat.note;
  // 노트에서 빠졌어도 정복한 적이 없으면(다른 탭에서 한 번 틀리고 바로 맞힘) 정복했다고 하지 않는다
  const conquered = out && !!stat.cleared;
  const run = stat.run ?? 0;

  const onAttempt = (ev: AttemptEvent) => {
    useProgress.getState().recordAttempt(row.conceptId, row.key, ev, { xp: XP.review });
    if (ev.t === "miss") setLast(null); // 접었다 펴서 다시 풀 때 지난번 칭찬이 남아 있지 않게
    if (ev.t === "solved") setLast(isClean(ev) ? "clean" : "messy");
    if (ev.t === "reveal") setLast("revealed");
  };

  return (
    <li className={`min-w-0 rounded-card border bg-surface ${out ? "border-good" : "border-line"}`}>
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex min-h-14 w-full items-center gap-3 rounded-card px-3 py-2.5 text-left transition hover:bg-sunken focus-visible:outline-2 focus-visible:outline-brand"
      >
        <span className="min-w-0 flex-1 text-sm font-medium wrap-break-word text-ink">
          <MdInline>{source}</MdInline>
        </span>
        {out ? (
          <span className="shrink-0 rounded-full bg-good-soft px-2 py-0.5 text-xs font-semibold text-good-deep">
            ✓ {conquered ? "정복했어요" : "맞혔어요"}
          </span>
        ) : (
          <span className="flex shrink-0 items-center gap-1 text-xs text-ink-faint" aria-label={`연달아 ${run}번 맞힘, 2번이면 빠져요`}>
            {[0, 1].map((i) => (
              <span key={i} className={`size-2.5 rounded-full ${i < run ? "bg-good" : "bg-sunken ring-1 ring-line"}`} aria-hidden />
            ))}
            <span className="ml-1">{stat.miss ? "처음에 틀림" : stat.hints && stat.hints >= 2 ? `힌트 ${stat.hints}개` : "다시 보기"}</span>
          </span>
        )}
      </button>
      {open && (
        <div className="px-3 pb-3">
          <QuestionCard key={tries} question={question} onAttempt={onAttempt} compact />
          {last && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-paper px-3 py-2" role="status">
              <p className="text-sm text-ink">
                {out
                  ? last === "messy" || !conquered
                    ? "바로 고쳐서 맞혔어요. 이 문제는 노트에 담지 않을게요."
                    : "두 번 연달아 맞혔어요. 오답 노트에서 뺐어요!"
                  : last === "revealed"
                    ? "풀이를 다 읽었으면, 처음부터 혼자 다시 풀어 봐요."
                    : last === "clean"
                      ? "깨끗하게 맞혔어요! 한 번 더 맞히면 노트에서 빠져요."
                      : "맞혔어요. 다음엔 혼자 한 번에 맞혀 봐요. 언제든 다시 풀 수 있어요."}
              </p>
              {!out && (
                <button
                  type="button"
                  onClick={() => {
                    setTries((t) => t + 1);
                    setLast(null);
                  }}
                  className="min-h-11 rounded-full bg-brand-soft px-4 text-sm font-semibold text-brand-deep hover:bg-brand hover:text-surface"
                >
                  다시 풀기
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </li>
  );
}
