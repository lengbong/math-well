"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SearchIcon } from "@/components/shell/icons";
import { CONCEPTS } from "@/content/concepts";
import { GRADES, STRANDS } from "@/content/curriculum";
import { getConcept, nextOf, rootsOf } from "@/content/graph";
import { READY_IDS } from "@/content/lessons/registry.gen";
import type { GradeId, StrandId } from "@/content/types";
import { contentGrade, currentGrade, useActiveProfile } from "@/lib/progress/profiles";
import { useProgress, useProgressReady } from "@/lib/progress/store";
import { nodeStateOf, type NodeState } from "@/lib/recommend";
import { ConceptPanel } from "./ConceptPanel";
import { layoutMap } from "./layout";
import { MapCanvas } from "./MapCanvas";
import { MapLegend } from "./MapLegend";
import { MapList, type ScrollReq } from "./MapList";
import { pagoPick } from "./pagoPick";
import { STRAND_CLASS } from "./strandStyle";

const READY = new Set(READY_IDS);
const ALL_GRADES = GRADES.map((g) => g.id);
const ALL_STRANDS = STRANDS.map((s) => s.id);

/** 주소의 ?c=<개념 id>를 읽어 그 개념을 골라 둔 채로 지도를 연다. */
export function ConceptMapFromQuery() {
  return <ConceptMap initialId={useSearchParams().get("c") ?? undefined} />;
}

/** 개념 지도. 기록을 읽은 뒤에 그린다(SSR에는 같은 크기의 빈 틀만). */
export function ConceptMap({ initialId }: { initialId?: string }) {
  const ready = useProgressReady();
  if (!ready) return <MapSkeleton />;
  return <MapInner initialId={initialId && getConcept(initialId) ? initialId : undefined} />;
}

function MapSkeleton() {
  return (
    <div className="flex flex-1 flex-col gap-3" aria-busy="true" aria-label="지도를 불러오는 중">
      <div className="h-10 w-full max-w-xl rounded-xl bg-sunken" />
      <div className="h-[60vh] w-full rounded-card bg-sunken/70" />
    </div>
  );
}

function MapInner({ initialId }: { initialId?: string }) {
  const progress = useProgress((s) => s.concepts);
  const profile = useActiveProfile();
  const profileGrade = profile ? contentGrade(currentGrade(profile)) : undefined;
  // 파고가 서 있는 곳 = 홈의 말풍선이 권하는 개념
  const pago = useMemo(() => pagoPick(CONCEPTS, progress, READY, profileGrade), [progress, profileGrade]);
  const pagoId = pago?.concept.id ?? null;
  // 이 컴포넌트는 브라우저에서만 그려지므로 window를 바로 읽어도 된다
  const [view, setView] = useState<"map" | "list">(() =>
    window.matchMedia("(max-width: 639px)").matches ? "list" : "map",
  );
  const [selected, setSelected] = useState<string | null>(initialId ?? null);
  const [grade, setGrade] = useState<GradeId | "all">("all");
  const [strands, setStrands] = useState<StrandId[]>(ALL_STRANDS);
  const [query, setQuery] = useState("");
  const [edgeMode, setEdgeMode] = useState<"all" | "focus">(() => (CONCEPTS.length > 90 ? "focus" : "all"));

  const states = useMemo(() => {
    const m = new Map<string, NodeState>();
    for (const c of CONCEPTS) m.set(c.id, nodeStateOf(c.id, progress, READY));
    return m;
  }, [progress]);

  const grades = grade === "all" ? ALL_GRADES : [grade];
  const visible = useMemo(
    () => CONCEPTS.filter((c) => (grade === "all" || c.grade === grade) && strands.includes(c.strand)),
    [grade, strands],
  );

  const q = query.trim().toLowerCase();
  const matchIds = useMemo(() => {
    if (!q) return null;
    return new Set(
      visible.filter((c) => `${c.title} ${c.unit} ${c.course ?? ""}`.toLowerCase().includes(q)).map((c) => c.id),
    );
  }, [q, visible]);

  const rootIds = useMemo(() => new Set(selected ? rootsOf(selected).map((c) => c.id) : []), [selected]);
  const nextIds = useMemo(() => new Set(selected ? nextOf(selected).map((c) => c.id) : []), [selected]);

  // 처음 열 때: 주소로 고른 개념, 없으면 파고가 있는 곳을 지도 상자 안에서 보여 준다(목록은 그대로 둔다)
  const [scrollReq, setScrollReq] = useState<ScrollReq | null>(() =>
    initialId ? { id: initialId, n: 0, center: true } : pagoId ? { id: pagoId, n: 0, center: true, passive: true } : null,
  );
  const select = useCallback((id: string | null, center = false) => {
    setSelected(id);
    if (id) setScrollReq((r) => ({ id, n: (r?.n ?? 0) + 1, center }));
    // 지금 경로(배포 하위 경로 /math-well/map/ 포함)를 그대로 두고 ?c=만 바꾼다 — "/map"으로 쓰면 사이트 밖 주소가 되어 새로 고칠 때 404
    const { pathname } = window.location;
    window.history.replaceState(null, "", id ? `${pathname}?c=${encodeURIComponent(id)}` : pathname);
  }, []);

  // 넓은 화면(lg 이상)에서는 패널이 오른쪽에 떠 있다
  const [wide, setWide] = useState(() => window.matchMedia("(min-width: 1024px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setWide(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // 지도 상자 재기(폭, 그리고 떠 있는 패널이 상자를 얼마나 덮는지)
  const boxRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ width: 0, right: 0, vw: 0 });
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setBox({ width: Math.floor(el.clientWidth), right: r.right, vw: window.innerWidth });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [view]);
  const width = box.width;
  const compact = width > 0 && width < 640;
  const shownStrands = ALL_STRANDS.filter((s) => strands.includes(s));
  const layout = useMemo(
    () => (width ? layoutMap(visible, grades, shownStrands, width, compact) : null),
    // grades·shownStrands는 grade·strands에서 나온다
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [visible, grade, strands, width, compact],
  );
  const sel = selected ? getConcept(selected) : undefined;
  const occludeRight =
    wide && sel && view === "map" ? Math.max(0, Math.round(box.right - (box.vw - 16 - PANEL_W) + 12)) : 0;

  // Esc로 선택 해제(입력 칸 밖에서)
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape" && !(e.target instanceof HTMLInputElement)) select(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [select]);

  const toggleStrand = (s: StrandId) =>
    setStrands((cur) => {
      if (cur.length === ALL_STRANDS.length) return [s]; // 전체일 때 누르면 그 갈래만
      const next = cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s];
      return next.length ? next : ALL_STRANDS;
    });

  const total = CONCEPTS.length;
  const masteredCount = CONCEPTS.filter((c) => states.get(c.id) === "mastered").length;
  const readyCount = CONCEPTS.filter((c) => READY.has(c.id)).length;

  const panel = sel ? (
    <ConceptPanel
      concept={sel}
      states={states}
      progress={progress[sel.id]}
      pagoReason={pago && sel.id === pago.concept.id ? pago.reason : undefined}
      onSelect={(id) => {
        // 걸러져 안 보이는 개념을 고르면 필터를 풀어 준다
        const c = getConcept(id);
        if (c && (!strands.includes(c.strand) || (grade !== "all" && grade !== c.grade))) {
          setGrade("all");
          setStrands(ALL_STRANDS);
        }
        select(id, true);
      }}
      onClose={() => select(null)}
    />
  ) : null;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {/* 도구 막대 */}
      <div className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-0 flex-1 sm:max-w-xs">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-faint" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && matchIds?.size) select([...matchIds][0], true);
                if (e.key === "Escape") setQuery("");
              }}
              placeholder="개념 찾기 (예: 방정식)"
              aria-label="개념 찾기"
              className="h-10 w-full rounded-xl border border-line bg-surface pr-3 pl-9 text-sm text-ink placeholder:text-ink-faint focus:border-brand pointer-coarse:h-11"
            />
          </div>
          {matchIds && (
            <span className="text-xs text-ink-soft" role="status">
              {matchIds.size ? `${matchIds.size}개 찾았어요 · Enter로 첫 개념 보기` : "맞는 개념이 없어요"}
            </span>
          )}
          <div className="ml-auto flex rounded-xl border border-line bg-surface p-0.5 text-sm" role="group" aria-label="보기 방식">
            {(["map", "list"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={`h-8 rounded-lg px-3 font-medium pointer-coarse:h-10 ${view === v ? "bg-brand-soft text-brand-deep" : "text-ink-soft hover:text-ink"}`}
              >
                {v === "map" ? "지도" : "목록"}
              </button>
            ))}
          </div>
        </div>

        <div className="mw-scroll -mx-4 flex items-center gap-1.5 overflow-x-auto px-4 pb-0.5 sm:mx-0 sm:flex-wrap sm:px-0">
          <span className="shrink-0 text-xs font-semibold text-ink-faint">학년</span>
          {([{ id: "all", short: "전체" }, ...GRADES] as { id: GradeId | "all"; short: string }[]).map((g) => (
            <button
              key={g.id}
              type="button"
              aria-pressed={grade === g.id}
              onClick={() => setGrade(g.id)}
              className={`h-8 shrink-0 rounded-full border px-3 text-xs font-medium pointer-coarse:h-11 ${
                grade === g.id ? "border-brand bg-brand text-white" : "border-line bg-surface text-ink-soft hover:border-ink-faint"
              }`}
            >
              {g.short}
            </button>
          ))}
          <span className="ml-2 shrink-0 text-xs font-semibold text-ink-faint">갈래</span>
          {STRANDS.map((s) => {
            const on = strands.includes(s.id);
            const all = strands.length === ALL_STRANDS.length;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={on && !all}
                onClick={() => toggleStrand(s.id)}
                className={`flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-medium pointer-coarse:h-11 ${
                  on && !all ? "border-ink-soft bg-surface text-ink" : on ? "border-line bg-surface text-ink-soft" : "border-line bg-paper text-ink-faint"
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${on ? STRAND_CLASS[s.id].dot : "bg-line"}`} aria-hidden />
                {s.label}
              </button>
            );
          })}
          {(grade !== "all" || strands.length !== ALL_STRANDS.length) && (
            <button
              type="button"
              onClick={() => {
                setGrade("all");
                setStrands(ALL_STRANDS);
              }}
              className="h-8 shrink-0 rounded-full px-2 text-xs font-medium text-brand-deep hover:underline pointer-coarse:h-11"
            >
              모두 보기
            </button>
          )}
        </div>
      </div>

      <div className={`flex min-w-0 flex-1 flex-col gap-2 ${sel && wide && view === "list" ? "lg:pr-[23.5rem]" : ""}`}>
        {view === "map" ? (
          <div
            ref={boxRef}
            className="mw-scroll relative h-[calc(100dvh-14.5rem)] min-h-[26rem] overflow-auto rounded-card border border-line bg-paper sm:h-[calc(100dvh-17rem)]"
          >
            {layout && (
              <MapCanvas
                layout={layout}
                concepts={visible}
                states={states}
                selected={selected}
                rootIds={rootIds}
                nextIds={nextIds}
                matchIds={matchIds}
                edgeMode={edgeMode}
                compact={compact}
                onSelect={(id) => select(id === selected ? null : id)}
                onClear={() => select(null)}
                scrollReq={scrollReq}
                occludeRight={occludeRight}
                pagoId={pagoId}
              />
            )}
          </div>
        ) : (
          <MapList
            concepts={visible}
            grades={grades}
            strands={shownStrands}
            states={states}
            selected={selected}
            rootIds={rootIds}
            nextIds={nextIds}
            matchIds={matchIds}
            onSelect={(id) => select(id === selected ? null : id)}
            scrollReq={scrollReq}
            pagoId={pagoId}
          />
        )}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <MapLegend />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-soft">
            <span>
              개념 {total}개 · 열린 레슨 {readyCount}개 · 익힘 {masteredCount}개
            </span>
            {view === "map" && (
              <label className="flex items-center gap-1.5 pointer-coarse:min-h-11">
                <input
                  type="checkbox"
                  checked={edgeMode === "all"}
                  onChange={(e) => setEdgeMode(e.target.checked ? "all" : "focus")}
                  className="h-4 w-4 accent-brand"
                />
                모든 연결선 보기
              </label>
            )}
          </div>
        </div>
        {view === "map" && (
          <p className="hidden text-xs text-ink-faint sm:block">
            키보드: Tab으로 지도에 들어가 방향키로 옮기고, Enter로 고르고, Esc로 닫아요.
          </p>
        )}
      </div>

      {/* 개념 정보 패널: 넓은 화면은 오른쪽에 떠 있고, 좁은 화면은 아래에서 올라온다 */}
      {panel && (
        <div
          role="dialog"
          aria-labelledby="concept-panel-title"
          className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-30 max-h-[62dvh] overflow-y-auto rounded-t-card border-t border-line bg-surface p-5 shadow-card sm:bottom-0 lg:top-[4.5rem] lg:right-4 lg:bottom-4 lg:left-auto lg:max-h-none lg:w-[22rem] lg:rounded-card lg:border"
        >
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line lg:hidden" aria-hidden />
          {panel}
        </div>
      )}
    </div>
  );
}

const PANEL_W = 352; // lg:w-[22rem]
