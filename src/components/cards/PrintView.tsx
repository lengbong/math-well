"use client";
/**
 * 한 장 정리 인쇄(/cards/print): 한 학년의 한 장 정리를 단원마다 모아 A4에 맞춰 늘어놓는다.
 * 브라우저의 인쇄(종이 또는 PDF로 저장)를 쓴다 — 고르는 단추는 화면에만 보이고 종이에는 정리만 나온다.
 * 종이는 늘 밝은 화면 색으로 찍힌다(globals.css의 어두운 화면은 @media screen 안에 있다).
 */
import Link from "@/components/common/Link";
import { PageBones } from "@/components/common/Bones";
import { useMemo, useState } from "react";
import { AnimStill } from "@/anims/kit";
import { Md, Tex } from "@/components/common/Md";
import { PrintIcon } from "@/components/shell/icons";
import { CONCEPTS } from "@/content/concepts";
import { GRADES, gradeOf } from "@/content/curriculum";
import { READY_IDS } from "@/content/lessons/registry.gen";
import type { Concept, GradeId } from "@/content/types";
import { cardLabel } from "@/lib/cards";
import { contentGrade, currentGrade, useActiveProfile } from "@/lib/progress/profiles";
import { useProgress, useProgressReady } from "@/lib/progress/store";
import { buildUnits } from "@/lib/review/units";
import { CARD_STRAND } from "./cardStyle";
import { useLessonSummary } from "./useLessonSummary";

const UNITS = buildUnits(CONCEPTS, new Set(READY_IDS));

export function PrintView() {
  const ready = useProgressReady();
  const profile = useActiveProfile();
  const concepts = useProgress((s) => s.concepts);
  const mine = profile ? contentGrade(currentGrade(profile)) : undefined;
  const [picked, setPicked] = useState<GradeId | null>(null);
  const [onlyMine, setOnlyMine] = useState(false);
  const grade = picked ?? mine ?? "e6";

  const units = useMemo(
    () =>
      UNITS.filter((u) => u.grade === grade)
        .map((u) => ({ ...u, concepts: onlyMine ? u.concepts.filter((c) => concepts[c.id]?.mastered) : u.concepts }))
        .filter((u) => u.concepts.length),
    [grade, onlyMine, concepts],
  );
  const count = units.reduce((n, u) => n + u.concepts.length, 0);

  if (!ready) return <PageBones label="한 장 정리를 모으는 중" />;

  const chip = (on: boolean) =>
    `flex h-11 shrink-0 items-center rounded-full border px-4 text-sm font-semibold transition-colors ${
      on ? "border-brand bg-brand text-surface" : "border-line bg-surface text-ink-soft hover:border-ink-mute"
    }`;
  return (
    <div>
      <div className="print:hidden">
        <p className="max-w-xl text-sm leading-relaxed text-ink-soft">
          시험 전에 종이로 훑어볼 수 있게 한 장 정리를 단원마다 모았어요. 인쇄 창에서 프린터 대신 <b className="font-semibold text-ink">PDF로 저장</b>을 고르면 파일로
          남길 수 있어요.
        </p>
        <div role="group" aria-label="학년" className="mw-scroll -mx-4 mt-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {GRADES.map((g) => (
            <button key={g.id} type="button" aria-pressed={g.id === grade} onClick={() => setPicked(g.id)} className={chip(g.id === grade)}>
              {g.short}
            </button>
          ))}
        </div>
        <div role="group" aria-label="담을 정리" className="mt-2 flex flex-wrap gap-1.5">
          <button type="button" aria-pressed={!onlyMine} onClick={() => setOnlyMine(false)} className={chip(!onlyMine)}>
            이 학년 모두
          </button>
          <button type="button" aria-pressed={onlyMine} onClick={() => setOnlyMine(true)} className={chip(onlyMine)}>
            내가 익힌 것만
          </button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            disabled={count === 0}
            className="flex h-12 items-center gap-2 rounded-xl bg-brand px-6 font-semibold text-surface shadow-card transition hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-50"
          >
            <PrintIcon />
            인쇄하기
          </button>
          <span className="text-sm text-ink-soft">
            정리 {count}장 · A4 {Math.max(1, Math.ceil(count / 10))}쪽쯤
          </span>
          <Link href="/cards" className="flex h-12 items-center rounded-xl px-3 text-sm font-medium text-ink-soft hover:bg-sunken">
            도감으로
          </Link>
        </div>
      </div>

      {count === 0 ? (
        <p className="mt-8 rounded-card border border-line bg-surface p-6 text-center text-sm text-ink-soft print:hidden">
          {gradeOf(grade).short}에서 아직 익힌 개념이 없어요. &ldquo;이 학년 모두&rdquo;를 고르면 모든 정리를 볼 수 있어요.
        </p>
      ) : (
        <div className="mt-8 print:mt-0" data-print-sheet>
          <p className="hidden text-sm font-semibold text-ink print:block">
            수학우물 한 장 정리 · {gradeOf(grade).label}
            {profile ? ` · ${profile.name}` : ""}
          </p>
          {units.map((u) => (
            <section key={u.id} aria-labelledby={`pu-${u.id}`} className="mt-6 first:mt-0 print:mt-4">
              <h2 id={`pu-${u.id}`} className="break-after-avoid border-b border-line pb-1.5 text-base font-bold text-ink">
                {u.course ? `${u.course} · ` : ""}
                {u.title}
              </h2>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2 print:grid-cols-2 print:gap-2.5">
                {u.concepts.map((c) => (
                  <li key={c.id} className="break-inside-avoid">
                    <PrintCard concept={c} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function PrintCard({ concept }: { concept: Concept }) {
  const summary = useLessonSummary(concept.id);
  const s = CARD_STRAND[concept.strand];
  return (
    <article data-print-card={concept.id} className="flex h-full gap-3 rounded-xl border border-line bg-surface p-3 print:rounded-lg print:p-2.5">
      <div className={`w-[38%] shrink-0 self-start overflow-hidden rounded-lg [print-color-adjust:exact] ${s.soft} p-1.5`}>
        {summary ? (
          <AnimStill anim={summary.picture.anim} t={summary.picture.t} params={summary.picture.params} className="block h-auto w-full rounded-md" />
        ) : (
          <div className={`aspect-[16/10] rounded-md bg-surface/55 ${summary === undefined ? "motion-safe:animate-pulse" : ""}`} />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] text-ink-faint tabular-nums">{cardLabel(concept.id)}</p>
        <h3 className="text-[0.95rem] leading-snug font-bold text-ink">{concept.title}</h3>
        {summary?.tex && (
          <p className="mt-1.5 overflow-x-auto text-[0.9rem] text-ink print:overflow-visible">
            <Tex>{summary.tex}</Tex>
          </p>
        )}
        <Md className="mt-1.5 text-[0.82rem] leading-snug text-ink-soft">{summary ? summary.line : concept.summary}</Md>
      </div>
    </article>
  );
}
