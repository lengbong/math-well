"use client";
/**
 * 단원 평가(/review/test). 단원을 고르면 그 단원 개념들의 문제를 섞어 최대 10문제를 시험처럼 푼다.
 * - 점수는 "힌트 없이 한 번에 맞힌 문제"만 센다. 틀린 문제는 그 자리에서 힌트로 다시 풀 수 있다(점수는 그대로).
 * - 풀이 기록은 레슨·복습과 같은 곳에 남는다(틀린 문제는 오답 노트 규칙을 따른다). 복습 일정은 건드리지 않는다.
 * - 끝까지 풀면 단원의 최고 점수가 기록에 남는다(`ProgressData.tests`).
 * 어느 단원을 보는지는 주소(`?u=<단원 id>`)에 둔다 — 뒤로 가기로 목록에 돌아온다.
 */
import Link from "@/components/common/Link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { CONCEPTS } from "@/content/concepts";
import { GRADES } from "@/content/curriculum";
import { READY_IDS } from "@/content/lessons/registry.gen";
import type { GradeId } from "@/content/types";
import { MdInline } from "@/components/common/Md";
import { LessonStyles } from "@/components/lesson/LessonStyles";
import { QuestionCard } from "@/components/lesson/QuestionCard";
import { ArrowRightIcon, NoteIcon, TestIcon } from "@/components/shell/icons";
import { contentGrade, currentGrade, useActiveProfile } from "@/lib/progress/profiles";
import { XP, useProgress, useProgressReady, type AttemptEvent } from "@/lib/progress/store";
import { buildTest, buildUnits, testNote, testScore, TEST_SIZE, type TestItem, type Unit } from "@/lib/review/units";
import { sfx } from "@/lib/sound";
import { ConceptTag } from "./ConceptTag";
import { useLessons } from "./hooks";

const UNITS = buildUnits(CONCEPTS, new Set(READY_IDS));
const itemId = (it: Pick<TestItem, "conceptId" | "key">) => `${it.conceptId}|${it.key}`;

export function TestView() {
  const ready = useProgressReady();
  const unitId = useSearchParams().get("u");
  const unit = UNITS.find((u) => u.id === unitId);
  if (!ready) return <div className="h-56 animate-pulse rounded-card bg-sunken" aria-busy="true" aria-label="단원 평가를 준비하는 중" />;
  return unit ? <UnitTest key={unit.id} unit={unit} /> : <UnitList />;
}

/* ───────── 단원 고르기 ───────── */

function UnitList() {
  const profile = useActiveProfile();
  const mine = profile ? contentGrade(currentGrade(profile)) : undefined;
  const [picked, setPicked] = useState<GradeId | null>(null);
  const grade = picked ?? mine ?? "e6";
  const tests = useProgress((s) => s.tests);
  const concepts = useProgress((s) => s.concepts);
  const units = UNITS.filter((u) => u.grade === grade);
  return (
    <section aria-labelledby="units-h">
      <h2 id="units-h" className="text-lg font-bold text-ink">
        어느 단원을 풀어 볼까요?
      </h2>
      <p className="mt-1 max-w-xl text-sm leading-relaxed text-ink-soft">
        단원의 문제를 섞어 {TEST_SIZE}문제쯤 시험처럼 풀어요. 끝나면 점수와 다시 볼 개념을 알려 줘요. 몇 번이든 다시 볼 수 있고, 볼 때마다 문제가 달라져요.
      </p>
      <div role="group" aria-label="학년" className="mw-scroll -mx-4 mt-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {GRADES.map((g) => (
          <button
            key={g.id}
            type="button"
            aria-pressed={g.id === grade}
            onClick={() => setPicked(g.id)}
            className={`flex h-11 shrink-0 items-center rounded-full border px-4 text-sm font-semibold transition-colors ${
              g.id === grade ? "border-brand bg-brand text-surface" : "border-line bg-surface text-ink-soft hover:border-ink-mute"
            }`}
          >
            {g.short}
          </button>
        ))}
      </div>
      <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {units.map((u) => {
          const t = tests?.[u.id];
          const learned = u.concepts.filter((c) => concepts[c.id]?.mastered).length;
          return (
            <li key={u.id}>
              <Link
                href={`/review/test?u=${u.id}`}
                className="group flex h-full min-h-20 items-center gap-3 rounded-card border border-line bg-surface p-4 transition-shadow hover:shadow-card"
              >
                <span className="min-w-0 flex-1">
                  {u.course && <span className="block text-xs font-medium text-ink-faint">{u.course}</span>}
                  <span className="block font-semibold text-ink">{u.title}</span>
                  <span className="mt-0.5 block text-xs text-ink-soft">
                    개념 {u.concepts.length}개 · 익힌 개념 {learned}개
                  </span>
                </span>
                {t ? (
                  <span className="shrink-0 text-right">
                    <span className={`block text-lg font-bold tabular-nums ${t.best >= 80 ? "text-good-deep" : "text-ink"}`}>{t.best}점</span>
                    <span className="block text-xs text-ink-faint">최고 점수</span>
                  </span>
                ) : (
                  <ArrowRightIcon className="h-5 w-5 shrink-0 text-brand transition-transform group-hover:translate-x-0.5" />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ───────── 한 단원 ───────── */

interface Result {
  solved: boolean;
  /** 힌트 없이 한 번에 맞힘(점수가 되는 것) */
  right: boolean;
}

function UnitTest({ unit }: { unit: Unit }) {
  const { loaded, lessons } = useLessons(unit.concepts.map((c) => c.id));
  const [run, setRun] = useState<{ items: TestItem[]; round: number } | null>(null);
  const record = useProgress((s) => s.tests?.[unit.id]);
  const grade = GRADES.find((g) => g.id === unit.grade)!;

  if (run) return <RunTest key={run.round} unit={unit} items={run.items} onAgain={() => start()} />;

  function start() {
    // 볼 때마다 다른 시험지: 지금 시각으로 섞는다
    const items = buildTest(unit, lessons, String(Date.now()));
    if (items.length) setRun((r) => ({ items, round: (r?.round ?? 0) + 1 }));
  }

  const count = loaded ? buildTest(unit, lessons, "count").length : TEST_SIZE;
  return (
    <section aria-labelledby="test-h" className="rounded-card border border-line bg-surface p-5 shadow-card sm:p-7">
      <p className="flex items-center gap-1.5 text-sm font-semibold text-brand">
        <TestIcon className="h-4 w-4" />
        {grade.short}
        {unit.course ? ` · ${unit.course}` : ""} · 단원 평가
      </p>
      <h2 id="test-h" className="mt-1 text-2xl font-bold tracking-tight text-ink">
        {unit.title}
      </h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
        아래 개념에서 고루 {count}문제가 나와요. <b className="font-semibold text-ink">힌트 없이 한 번에 맞힌 문제</b>만 점수가 돼요. 틀려도 그 자리에서 힌트를 보며 다시 풀 수
        있으니, 모르는 문제도 끝까지 풀어 봐요.
      </p>
      <ul className="mt-5 flex flex-wrap gap-2">
        {unit.concepts.map((c) => (
          <li key={c.id} className="max-w-full rounded-full border border-line bg-paper px-3 py-1.5">
            <ConceptTag id={c.id} />
          </li>
        ))}
      </ul>
      {record && (
        <p className="mt-4 text-sm text-ink-soft">
          지금까지 {record.n}번 봤어요 · 최고 <b className="font-semibold text-ink tabular-nums">{record.best}점</b> · 지난번{" "}
          <span className="tabular-nums">{record.last}점</span>
        </p>
      )}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={start}
          disabled={!loaded || count === 0}
          className="flex h-12 items-center gap-2 rounded-xl bg-brand px-6 font-semibold text-surface shadow-card transition hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-50"
        >
          {loaded ? (record ? "다시 풀어 보기" : "평가 시작하기") : "문제를 가져오는 중…"}
          <ArrowRightIcon />
        </button>
        <Link href="/review/test" className="flex h-12 items-center rounded-xl px-3 text-sm font-medium text-ink-soft hover:bg-sunken">
          다른 단원 고르기
        </Link>
      </div>
      {loaded && count === 0 && <p className="mt-3 text-sm text-bad">문제를 가져오지 못했어요. 인터넷 연결을 확인하고 새로 고쳐 주세요.</p>}
    </section>
  );
}

function RunTest({ unit, items, onAgain }: { unit: Unit; items: TestItem[]; onAgain: () => void }) {
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<Record<string, Result>>({});
  const [shown, setShown] = useState<Record<string, boolean>>({});
  // 틀린 뒤 다시 푸는 중인 문제(점수는 이미 정해졌다) — "넘어가기"를 보여 준다
  const [missed, setMissed] = useState<Record<string, boolean>>({});
  const topRef = useRef<HTMLDivElement>(null);
  const item = items[idx];

  const set = (it: TestItem, r: Result) => setResults((m) => (m[itemId(it)] ? m : { ...m, [itemId(it)]: r }));

  const onAttempt = (it: TestItem) => (ev: AttemptEvent) => {
    useProgress.getState().recordAttempt(it.conceptId, it.key, ev, { xp: XP.review });
    if (ev.t === "miss" || ev.t === "hint") setMissed((m) => ({ ...m, [itemId(it)]: true }));
    if (ev.t === "solved") set(it, { solved: true, right: ev.wrong === 0 && ev.hints === 0 });
    if (ev.t === "reveal") set(it, { solved: false, right: false });
  };

  const skip = (it: TestItem) => {
    useProgress.getState().recordAttempt(it.conceptId, it.key, { t: "skip" });
    set(it, { solved: false, right: false });
    setShown((m) => ({ ...m, [itemId(it)]: true }));
  };

  const go = () => {
    if (idx + 1 >= items.length) {
      const right = items.filter((it) => results[itemId(it)]?.right).length;
      useProgress.getState().finishTest(unit.id, testScore(right, items.length));
      sfx.reviewDone();
    }
    setIdx((i) => i + 1);
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  if (idx >= items.length) return <TestResult unit={unit} items={items} results={results} onAgain={onAgain} />;

  const r = results[itemId(item)];
  return (
    <div ref={topRef} className="scroll-mt-20">
      <LessonStyles />
      <p className="mb-2 text-sm font-semibold text-ink">{unit.title} · 단원 평가</p>
      <div className="flex items-center gap-3" aria-label={`${items.length}문제 중 ${idx + 1}번째`}>
        <div className="flex flex-1 gap-1">
          {items.map((it, i) => {
            const rr = results[itemId(it)];
            return (
              <span
                key={itemId(it)}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  rr ? (rr.right ? "bg-good" : "bg-gold") : i === idx ? "bg-brand-soft ring-1 ring-brand" : "bg-sunken"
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
        <ConceptTag id={item.conceptId} />
        <p className="mt-1 text-sm text-ink-soft">
          <MdInline>{item.source}</MdInline>
        </p>
        <div className="mt-3">
          <QuestionCard question={item.question} onAttempt={onAttempt(item)} revealed={!!shown[itemId(item)]} />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          {r ? (
            <p className="text-sm text-ink-soft" role="status">
              {r.right ? "한 번에 맞혔어요!" : r.solved ? "다시 풀어서 맞혔어요 · 점수에는 들어가지 않아요" : "풀이를 읽고 넘어가요"}
            </p>
          ) : (
            <button
              type="button"
              onClick={() => skip(item)}
              className="min-h-11 rounded-full px-3 text-sm text-ink-soft transition hover:bg-sunken focus-visible:outline-2 focus-visible:outline-brand"
            >
              {missed[itemId(item)] ? "풀이 보고 넘어갈게요" : "잘 모르겠어요, 풀이 볼게요"}
            </button>
          )}
          {r && (
            <button
              type="button"
              onClick={go}
              className="ml-auto flex min-h-11 items-center gap-2 rounded-full bg-brand px-6 font-semibold text-surface transition hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {idx + 1 < items.length ? "다음 문제" : "점수 보기"}
              <ArrowRightIcon />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ───────── 결과 ───────── */

function TestResult({ unit, items, results, onAgain }: { unit: Unit; items: TestItem[]; results: Record<string, Result>; onAgain: () => void }) {
  const router = useRouter();
  const record = useProgress((s) => s.tests?.[unit.id]);
  const right = items.filter((it) => results[itemId(it)]?.right).length;
  const score = testScore(right, items.length);
  const rows = useMemo(
    () =>
      unit.concepts
        .map((c) => {
          const mine = items.filter((it) => it.conceptId === c.id);
          return { id: c.id, total: mine.length, right: mine.filter((it) => results[itemId(it)]?.right).length };
        })
        .filter((r) => r.total > 0),
    [unit, items, results],
  );
  const weak = rows.filter((r) => r.right < r.total);
  const isBest = !!record && record.n > 1 && score >= record.best;
  return (
    <section aria-labelledby="result-h" className="mw-rise rounded-card border border-line bg-surface p-5 shadow-card sm:p-7" role="status">
      <p className="text-sm font-semibold text-brand">{unit.title} · 단원 평가를 마쳤어요</p>
      <h2 id="result-h" className="mt-1 flex flex-wrap items-baseline gap-x-3 text-ink">
        <span className="text-4xl font-bold tracking-tight tabular-nums">{score}점</span>
        <span className="text-base font-medium text-ink-soft">
          {items.length}문제 중 {right}문제를 한 번에 맞혔어요
        </span>
      </h2>
      <p className="mt-2 text-sm text-ink-soft">
        {testNote(score)}
        {isBest && score > 0 ? " 지금까지 가장 높은 점수예요." : ""}
      </p>

      <ul className="mt-5 grid gap-2">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-paper px-4 py-3">
            <ConceptTag id={r.id} className="flex-1" />
            <span className={`text-sm font-semibold tabular-nums ${r.right === r.total ? "text-good-deep" : "text-ink"}`}>
              {r.right}/{r.total}
            </span>
            {r.right < r.total && (
              <Link href={`/concept/${r.id}`} className="-my-2 flex min-h-11 items-center rounded-full px-2 text-sm font-semibold text-brand-deep hover:underline">
                다시 보기 →
              </Link>
            )}
          </li>
        ))}
      </ul>
      {weak.length > 0 && <p className="mt-3 text-xs text-ink-faint">놓친 문제는 규칙에 따라 오답 노트에 담겨요. 두 번 연달아 맞히면 빠져요.</p>}

      <div className="mt-6 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={onAgain}
          className="flex h-12 items-center gap-2 rounded-xl bg-brand px-5 font-semibold text-surface shadow-card hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          다른 문제로 다시 풀기
          <ArrowRightIcon />
        </button>
        {weak.length > 0 && (
          <Link href="/review/notes" className="flex h-12 items-center gap-2 rounded-xl border border-line bg-surface px-5 font-semibold text-ink hover:bg-sunken">
            <NoteIcon className="h-4 w-4" />
            오답 노트 보기
          </Link>
        )}
        <button type="button" onClick={() => router.push("/review/test")} className="h-12 rounded-xl px-4 text-sm font-medium text-ink-soft hover:bg-sunken">
          다른 단원 고르기
        </button>
      </div>
    </section>
  );
}
