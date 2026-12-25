"use client";
/**
 * 한 장 정리 도감(/cards): 카드 212장을 교육과정 순서로 학년마다 늘어놓는다.
 * - 모은 카드(익힌 개념)는 작은 카드 — 누르면 크게 본다(CardDialog). 그림은 화면 가까이 있는 카드에만 그린다.
 * - 아직 못 모은 자리는 개념 이름이 적힌 빈 카드 — 누르면 그 레슨으로 간다.
 * - 갈래로 거를 수 있고, 학년 단추로 건너뛴다.
 * - 주소 끝 #<개념 id>로 오면(레슨 마무리의 "도감 보기") 그 카드를 화면 가운데로 가져와 잠깐 표시한다.
 * 모은 카드는 저장하지 않는다 — 기록의 익힘에서 다시 센다(docs/DESIGN.md 4장).
 */
import Link from "@/components/common/Link";
import { PageBones } from "@/components/common/Bones";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { GemCard } from "@/components/map/CardPreview";
import { STRAND_CLASS } from "@/components/map/strandStyle";
import { CONCEPTS } from "@/content/concepts";
import { gradeOf } from "@/content/curriculum";
import type { Concept, Mood, Pose } from "@/content/types";
import { cardLabel } from "@/lib/cards";
import { useActiveProfile, useProfiles } from "@/lib/progress/profiles";
import { useProgress, useProgressReady } from "@/lib/progress/store";
import { PrintIcon } from "@/components/shell/icons";
import { Pago } from "@/story";
import { CardDialog } from "./CardDialog";
import { CARD_STRAND } from "./cardStyle";
import { dexModel, dexNote, gradeAnchor, hashTarget, type DexFilter } from "./dex";
import { LockedCard, SummaryCard } from "./SummaryCard";
import { useLessonSummary } from "./useLessonSummary";
import { useNearViewport } from "./useNearViewport";

export function DexView() {
  const ready = useProgressReady();
  const profile = useActiveProfile();
  const concepts = useProgress((s) => s.concepts);
  const [filter, setFilter] = useState<DexFilter>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const collected = useMemo(() => new Set(Object.keys(concepts).filter((id) => concepts[id].mastered)), [concepts]);
  const model = useMemo(() => dexModel(CONCEPTS, collected, filter), [collected, filter]);
  // 크게 보기에서 넘겨 볼 차례: 지금 보이는(거른) 모은 카드
  const openIds = useMemo(
    () => model.sections.flatMap((s) => s.concepts.filter((c) => collected.has(c.id)).map((c) => c.id)),
    [model, collected],
  );

  // #<개념 id>로 오면 그 카드를 가운데로 가져와 잠깐 표시한다(그리기가 끝난 다음 프레임에)
  useEffect(() => {
    if (!ready) return;
    const show = () => {
      const id = hashTarget(location.hash, CONCEPTS);
      const el = id ? document.getElementById(id) : null;
      if (!el || !rootRef.current?.contains(el)) return;
      // 멀리(수천 px) 내려가므로 부드럽게 굴리지 않고 바로 옮긴다 — 도착해서 표시가 보이게
      el.scrollIntoView({ block: "center" });
      el.setAttribute("data-flash", "");
      window.setTimeout(() => el.removeAttribute("data-flash"), 2600);
    };
    const raf = requestAnimationFrame(show);
    window.addEventListener("hashchange", show);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", show);
    };
  }, [ready]);

  if (!ready) return <PageBones label="도감을 펼치는 중" />;

  if (!profile) {
    // 프로필 고르기 화면이 먼저 나오므로 보통은 오지 않는다
    return (
      <PagoSays mood="worried" pose="think" text="누가 모은 카드인지 아직 몰라요. 먼저 이름을 골라 주세요.">
        <button
          type="button"
          onClick={() => useProfiles.getState().requestPick()}
          className="-mx-1 mt-0.5 inline-flex min-h-11 items-center gap-1 rounded-full px-1 font-semibold text-brand-deep hover:underline"
        >
          이름 고르기 <span aria-hidden>→</span>
        </button>
      </PagoSays>
    );
  }

  const note = dexNote(model.all);
  const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);

  const close = (lastId: string) => {
    setOpenId(null);
    // 마지막으로 본 카드로 초점을 돌려준다(앞뒤로 넘겨 봤으면 그 카드)
    rootRef.current?.querySelector<HTMLElement>(`[data-dex-open="${lastId}"]`)?.focus();
  };

  return (
    <div ref={rootRef} className="flex flex-col gap-5">
      <DexStyles />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <PagoSays mood={note.mood} pose={note.pose} text={note.text}>
          {model.all.collected === 0 && (
            <Link href="/map" className="-mx-1 mt-0.5 inline-flex min-h-11 items-center gap-1 rounded-full px-1 font-semibold text-brand-deep hover:underline">
              개념 지도에서 고르기 <span aria-hidden>→</span>
            </Link>
          )}
        </PagoSays>
        <div className="flex items-center gap-4 rounded-card border border-line bg-surface px-4 py-3 sm:block sm:w-72 sm:shrink-0 sm:py-3.5">
          <div className="shrink-0">
            <p className="text-xs font-semibold text-ink-faint">모은 카드</p>
            <p className="mt-0.5 text-2xl font-bold text-ink tabular-nums sm:text-3xl">
              {model.all.collected}
              <span className="text-base font-medium text-ink-faint"> / {model.all.total}</span>
            </p>
          </div>
          <div
            className="h-2 flex-1 overflow-hidden rounded-full bg-sunken sm:mt-2"
            role="progressbar"
            aria-label="모은 카드"
            aria-valuemin={0}
            aria-valuemax={model.all.total}
            aria-valuenow={model.all.collected}
          >
            <div className="h-full rounded-full bg-good" style={{ width: `${pct(model.all.collected, model.all.total)}%` }} />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <nav aria-label="학년으로 건너뛰기" className="mw-scroll -mx-4 overflow-x-auto px-4 pb-0.5 sm:mx-0 sm:px-0">
          <ul className="flex items-center gap-1.5 sm:flex-wrap">
            <li className="shrink-0 pr-1 text-xs font-semibold text-ink-faint" aria-hidden>
              학년
            </li>
            {model.sections.map((s) => (
              <li key={s.grade} className="shrink-0">
                <a
                  href={`#${gradeAnchor(s.grade)}`}
                  className="flex h-8 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs font-medium text-ink-soft hover:border-ink-mute hover:text-ink pointer-coarse:h-11"
                >
                  {s.short}
                  <span className="text-ink-faint tabular-nums">
                    {s.collected}/{s.concepts.length}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div role="group" aria-label="갈래로 거르기" className="mw-scroll -mx-4 flex items-center gap-1.5 overflow-x-auto px-4 pb-0.5 sm:mx-0 sm:flex-wrap sm:px-0">
          <span className="shrink-0 pr-1 text-xs font-semibold text-ink-faint" aria-hidden>
            갈래
          </span>
          <FilterChip on={filter === "all"} onClick={() => setFilter("all")} label="전체" count={`${model.all.collected}/${model.all.total}`} />
          {model.strands.map((s) => (
            <FilterChip
              key={s.id}
              on={filter === s.id}
              onClick={() => setFilter(filter === s.id ? "all" : s.id)}
              label={s.label}
              count={`${s.collected}/${s.total}`}
              dot={STRAND_CLASS[s.id].dot}
            />
          ))}
        </div>
      </div>

      <p className="-mt-2">
        <Link href="/cards/print" className="-mx-1 inline-flex min-h-11 items-center gap-1.5 rounded-full px-1 text-sm font-semibold text-brand-deep hover:underline">
          <PrintIcon className="h-4 w-4" />
          한 장 정리 인쇄하기
        </Link>
      </p>

      {model.sections.map((s) => (
        <section key={s.grade} id={gradeAnchor(s.grade)} aria-labelledby={`${gradeAnchor(s.grade)}-h`} className="scroll-mt-16">
          <div className="sticky top-14 z-10 -mx-4 flex items-center justify-between gap-3 bg-paper/95 px-4 py-2.5 backdrop-blur supports-[backdrop-filter]:bg-paper/85 sm:-mx-6 sm:px-6">
            <h2 id={`${gradeAnchor(s.grade)}-h`} className="text-base font-bold text-ink sm:text-lg">
              {s.label}
            </h2>
            <p className="flex items-center gap-2 text-xs text-ink-soft">
              <span className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-sunken sm:block" aria-hidden>
                <span className="block h-full rounded-full bg-good" style={{ width: `${pct(s.collected, s.concepts.length)}%` }} />
              </span>
              <span>
                모은 카드 <b className="font-semibold text-ink tabular-nums">{s.collected}</b>
                <span className="tabular-nums"> / {s.concepts.length}</span>
              </span>
            </p>
          </div>
          <ul className="mt-1 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {s.concepts.map((c) => (
              <li key={c.id} id={c.id} data-dex-slot className="flex scroll-mt-32 rounded-xl">
                {collected.has(c.id) ? <CollectedSlot concept={c} onOpen={setOpenId} /> : <LockedSlot concept={c} />}
              </li>
            ))}
          </ul>
        </section>
      ))}

      {openId && <CardDialog ids={openIds} id={openId} onPick={setOpenId} onClose={close} />}
    </div>
  );
}

/** 모은 카드: 누르면 크게 본다. 화면에서 멀어지면 이름 글만 남긴 같은 크기의 틀로 바꾼다(찾기·초점·스크롤 자리는 그대로) */
function CollectedSlot({ concept, onOpen }: { concept: Concept; onOpen: (id: string) => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const near = useNearViewport(ref);
  return (
    <button
      ref={ref}
      type="button"
      data-dex-open={concept.id}
      aria-haspopup="dialog"
      aria-label={`${cardLabel(concept.id)} ${concept.title} 카드 크게 보기`}
      onClick={() => onOpen(concept.id)}
      className="flex w-full rounded-xl text-left transition-transform duration-150 hover:-translate-y-0.5"
    >
      {near ? <NearCard concept={concept} /> : <CardFrame concept={concept} />}
    </button>
  );
}

/** 화면 가까이 있는 모은 카드: 정리를 읽어 작은 카드로(정리가 아직 없는 레슨이면 보석 카드) */
function NearCard({ concept }: { concept: Concept }) {
  const summary = useLessonSummary(concept.id);
  if (summary === undefined) return <CardFrame concept={concept} loading />;
  if (summary) return <SummaryCard concept={concept} summary={summary} collected variant="mini" />;
  return <GemCard concept={concept} />;
}

/** 그림이 없는 작은 카드 틀(화면에서 멀거나 정리를 불러오는 중)(이름·번호는 바로 보인다) */
function CardFrame({ concept, loading = false }: { concept: Concept; loading?: boolean }) {
  const s = CARD_STRAND[concept.strand];
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-card">
      <div aria-hidden className={`${s.soft} p-2`}>
        <div className={`aspect-[16/10] rounded-lg bg-surface/55 ${loading ? "motion-safe:animate-pulse" : ""}`} />
      </div>
      <div aria-hidden className={`h-1 ${s.line}`} />
      <div className="flex flex-1 flex-col px-2.5 pt-2 pb-2">
        <p className="line-clamp-2 flex-1 text-sm leading-snug font-semibold text-ink">{concept.title}</p>
        <p className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-ink-soft">
          <span className="tabular-nums">{cardLabel(concept.id)}</span>
          <span>{gradeOf(concept.grade).short}</span>
        </p>
      </div>
    </div>
  );
}

/** 아직 못 모은 자리: 개념 이름이 적힌 빈 카드 — 누르면 레슨으로 */
function LockedSlot({ concept }: { concept: Concept }) {
  return (
    <Link href={`/concept/${concept.id}`} className="flex w-full rounded-xl transition-transform duration-150 hover:-translate-y-0.5">
      <LockedCard concept={concept} showTitle />
    </Link>
  );
}

function FilterChip({ on, onClick, label, count, dot }: { on: boolean; onClick: () => void; label: string; count: string; dot?: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-medium pointer-coarse:h-11 ${
        on ? "border-brand bg-brand text-surface" : "border-line bg-surface text-ink-soft hover:border-ink-mute"
      }`}
    >
      {dot && <span className={`h-2 w-2 rounded-full ${dot} ${on ? "ring-2 ring-surface/80" : ""}`} aria-hidden />}
      {label}
      <span className={`tabular-nums ${on ? "text-surface" : "text-ink-faint"}`}>{count}</span>
    </button>
  );
}

/** 파고의 짧은 말(말풍선) */
function PagoSays({ mood, pose, text, children }: { mood: Mood; pose: Pose; text: string; children?: ReactNode }) {
  return (
    <div className="flex items-end gap-2">
      <span className="flex shrink-0" aria-hidden>
        {/* 말풍선 쪽(오른쪽)을 본다 */}
        <Pago size={64} mood={mood} pose={pose} flip />
      </span>
      <div className="mb-3 max-w-md rounded-2xl rounded-bl-md border border-line bg-surface px-3.5 py-2.5 text-sm leading-relaxed text-ink shadow-card">
        <p>{text}</p>
        {children}
      </div>
    </div>
  );
}

const CSS = `
@keyframes mw-dex-flash { 0%, 55% { box-shadow: 0 0 0 3px var(--color-paper), 0 0 0 6px var(--color-brand) } 100% { box-shadow: 0 0 0 3px var(--color-paper), 0 0 0 6px transparent } }
[data-dex-slot][data-flash] { animation: mw-dex-flash 2.4s ease-out both }
@media (prefers-reduced-motion: reduce) {
  [data-dex-slot][data-flash] { animation: none; outline: 3px solid var(--color-brand); outline-offset: 3px }
}
`;

function DexStyles() {
  return (
    <style href="mathwell-dex" precedence="default">
      {CSS}
    </style>
  );
}
