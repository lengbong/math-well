"use client";
/**
 * 실험실: 모든 위젯을 목적 없이 만져 보는 곳.
 * widgetLoaders의 위젯을 모두 불러 meta.lab !== false 인 것만 보여 준다.
 * 내 학년 묶음을 먼저 펼치고 다른 학년은 접어 둔다. 찾는 말을 적으면 학년에 상관없이 맞는 것을 모두 보여 준다.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { gradeOf, strandOf } from "@/content/curriculum";
import { widgetLoaders } from "@/widgets/registry.gen";
import { WIDGET_GRADE } from "@/widgets/grades.gen";
import { FAIL_TEXT, FailNote } from "@/components/common/Fail";
import { WidgetHost } from "@/components/common/WidgetHost";
// 위젯들이 함께 쓰는 것(글·수식 그리기, 움직임 훅)을 이 화면에도 실어 둔다. 레슨과 실험실이 모두 갖고 있어야
// 위젯 조각에서 빠진다 — 한 곳이라도 없으면 빌드 도구가 위젯 조각 280여 개에 하나씩 넣는다.
import "@/components/common/Md";
import "@/widgets/kit/hooks";
import { contentGrade, currentGrade, useActiveProfile } from "@/lib/progress/profiles";
import { useProgress, useProgressReady } from "@/lib/progress/store";
import { STRAND_STYLE } from "@/components/lesson/strand";
import { bucketsOf, defaultOpenBucket, orderBuckets, queryTerms, searchLab, strandGroups, type BucketId, type LabBucket, type LabItem } from "./labModel";

/** 휴대폰에서는 갈래마다 이만큼만 먼저 보여 주고 나머지는 "더 보기" 뒤에 둔다(넓은 화면은 모두 보여 준다) */
const PREVIEW = 3;

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

/** 실험실에 놓을 위젯을 모두 받는다. 받지 못한 것은 몇 개인지 센다(다시 부르면 그것만 새로 받는다) */
async function loadAll() {
  let lost = 0;
  const all = await Promise.all(
    Object.entries(widgetLoaders).map(([name, load]) =>
      load().then(
        (m): LabItem | null => (m.meta && m.meta.lab !== false ? { name, meta: m.meta, grade: WIDGET_GRADE[name] } : null),
        () => (lost++, null),
      ),
    ),
  );
  return { list: all.filter((x): x is LabItem => !!x), lost };
}

export function LabView() {
  const [items, setItems] = useState<LabItem[] | null>(null);
  const [open, setOpen] = useState<LabItem | null>(null);
  /** 연결이 끊겨 받지 못한 위젯 수 */
  const [lost, setLost] = useState(0);
  const [query, setQuery] = useState("");
  /** 아이가 직접 펼치거나 접은 학년 묶음(없으면 기본값: 내 학년만 펼침) */
  const [toggled, setToggled] = useState<Partial<Record<BucketId, boolean>>>({});
  /** 휴대폰에서 "더 보기"로 펼친 갈래(`학년:갈래`) */
  const [more, setMore] = useState<Record<string, boolean>>({});
  const inputRef = useRef<HTMLInputElement>(null);
  const ready = useProgressReady();
  const tried = useProgress((s) => s.widgetsTried);
  const profile = useActiveProfile();
  const myGrade = profile ? contentGrade(currentGrade(profile)) : undefined;

  const take = useCallback(({ list, lost }: { list: LabItem[]; lost: number }) => {
    setItems(list);
    setLost(lost);
  }, []);

  useEffect(() => {
    let alive = true;
    loadAll().then((got) => {
      if (!alive) return;
      take(got);
      const hash = decodeURIComponent(location.hash.slice(1));
      const hit = got.list.find((x) => x.name === hash);
      if (hit) setOpen(hit);
    });
    return () => {
      alive = false;
    };
  }, [take]);

  useEffect(() => {
    if (!lost) return;
    const again = () => void loadAll().then(take);
    window.addEventListener("online", again);
    return () => window.removeEventListener("online", again);
  }, [lost, take]);

  // 주소의 #위젯이름이 바뀌면 그 위젯을 연다(접힌 학년의 위젯이어도)
  useEffect(() => {
    if (!items) return;
    const onHash = () => {
      const hit = items.find((x) => x.name === decodeURIComponent(location.hash.slice(1)));
      if (hit) setOpen(hit);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [items]);

  useEffect(() => {
    if (open && ready) useProgress.getState().tryWidget(open.name);
  }, [open, ready]);

  const buckets = useMemo(() => bucketsOf(items ?? []), [items]);
  const mine = defaultOpenBucket(buckets, myGrade);
  const ordered = orderBuckets(buckets, mine);
  const searching = queryTerms(query).length > 0;
  const found = useMemo(() => (items ? searchLab(items, query) : []), [items, query]);
  const triedSet = useMemo(() => new Set(ready ? tried : []), [ready, tried]);
  const shown = query.trim();

  const clear = () => {
    setQuery("");
    inputRef.current?.focus();
  };

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 sm:px-6 lg:pb-12">
      <header className="mb-5">
        <h1 className="text-3xl font-bold tracking-tight text-ink">실험실</h1>
        <p className="mt-2 text-ink-soft">정답도 점수도 없어요. 마음껏 만지고, 망가뜨리고, “어?” 하는 순간을 찾아보세요.</p>
        {ready && items && items.length > 0 && (
          <p className="mt-1 text-sm text-ink-faint">
            만져 본 위젯 {items.filter((i) => triedSet.has(i.name)).length}/{items.length}
          </p>
        )}
      </header>

      <form
        role="search"
        className="relative mb-6 max-w-xl"
        onSubmit={(e) => {
          e.preventDefault();
          inputRef.current?.blur(); // 휴대폰 자판을 내려 결과가 보이게
        }}
      >
        <label htmlFor="lab-q" className="sr-only">
          위젯 찾기
        </label>
        <svg viewBox="0 0 20 20" className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink-faint" aria-hidden>
          <circle cx="9" cy="9" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="m13.2 13.2 3.6 3.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <input
          ref={inputRef}
          id="lab-q"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="위젯 찾기 (예: 분수, 저울)"
          autoComplete="off"
          enterKeyHint="search"
          className={`h-12 w-full rounded-full border border-line bg-surface pr-12 pl-11 text-base text-ink placeholder:text-ink-faint [&::-webkit-search-cancel-button]:appearance-none ${focusRing}`}
        />
        {query !== "" && (
          <button
            type="button"
            onClick={clear}
            aria-label="찾는 말 지우기"
            className={`absolute top-1/2 right-0.5 grid size-11 -translate-y-1/2 place-items-center rounded-full text-ink-soft transition hover:bg-sunken ${focusRing}`}
          >
            <CrossIcon />
          </button>
        )}
      </form>

      {!items && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="위젯을 불러오는 중">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-card bg-sunken" />
          ))}
        </div>
      )}
      {lost > 0 && (
        <FailNote
          message={items?.length ? `위젯 ${lost}개를 불러오지 못했어요` : "위젯을 불러오지 못했어요"}
          hint={FAIL_TEXT.offlineHint}
          onRetry={() => loadAll().then(take)}
          className="mb-6"
        />
      )}
      {items && items.length === 0 && !lost && <p className="rounded-card bg-sunken p-6 text-center text-ink-soft">아직 실험실에 놓인 위젯이 없어요.</p>}

      {/* 찾는 중: 학년에 상관없이 맞는 것 모두 */}
      {items && items.length > 0 && searching && (
        <section aria-label="찾은 위젯">
          <p role="status" className="mb-3 text-sm text-ink-soft">
            {found.length > 0 ? `‘${shown}’ 위젯 ${found.length}개를 찾았어요.` : `‘${shown}’에 맞는 위젯을 찾지 못했어요.`}
          </p>
          {found.length > 0 ? (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {found.map((it) => (
                <li key={it.name}>
                  <Tile item={it} tried={triedSet.has(it.name)} showGrade onOpen={setOpen} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-card bg-sunken p-6 text-center">
              <p className="text-ink-soft">더 짧게 적거나 다른 낱말로 찾아보세요. 예: 넓이, 그래프, 주사위</p>
              <button
                type="button"
                onClick={clear}
                className={`mt-4 inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-5 font-semibold text-ink transition hover:border-brand ${focusRing}`}
              >
                모든 위젯 보기
              </button>
            </div>
          )}
        </section>
      )}

      {/* 둘러보기: 내 학년 먼저, 다른 학년은 접어 둔다 */}
      {items &&
        items.length > 0 &&
        !searching &&
        ordered.map((b, i) => (
          <div key={b.id}>
            {i === 1 && mine && <p className="mt-8 mb-2 text-sm font-semibold text-ink-soft">다른 학년 위젯도 만져 볼 수 있어요</p>}
            <GradeSection
              bucket={b}
              mine={b.id === mine && b.id === myGrade}
              open={toggled[b.id] ?? b.id === mine}
              onToggle={(next) => setToggled((t) => ({ ...t, [b.id]: next }))}
              more={more}
              onMore={(key, next) => setMore((m) => ({ ...m, [key]: next }))}
              tried={triedSet}
              onOpen={setOpen}
            />
          </div>
        ))}

      {open && <Stage item={open} onClose={() => setOpen(null)} />}
    </main>
  );
}

/** 학년 묶음: 누르면 펼쳐지는 제목 줄 + 갈래별 타일 */
function GradeSection({
  bucket,
  mine,
  open,
  onToggle,
  more,
  onMore,
  tried,
  onOpen,
}: {
  bucket: LabBucket;
  mine: boolean;
  open: boolean;
  onToggle: (next: boolean) => void;
  more: Record<string, boolean>;
  onMore: (key: string, next: boolean) => void;
  tried: Set<string>;
  onOpen: (it: LabItem) => void;
}) {
  const panel = `lab-grade-${bucket.id}`;
  return (
    <section className="mb-2">
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={open ? panel : undefined}
          onClick={() => onToggle(!open)}
          className={`flex min-h-14 w-full items-center gap-2 rounded-card border px-4 py-2 text-left transition ${
            open ? "border-transparent bg-sunken" : "border-line bg-surface shadow-card hover:border-brand"
          } ${focusRing}`}
        >
          <span className="text-lg font-bold text-ink">{bucket.label}</span>
          {mine && <span className="rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand-deep">내 학년</span>}
          <span className="ml-auto text-sm text-ink-soft">위젯 {bucket.items.length}개</span>
          <svg viewBox="0 0 20 20" className={`size-5 shrink-0 text-ink-soft transition-transform ${open ? "rotate-180" : ""}`} aria-hidden>
            <path d="m5 7.5 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </h2>
      {open && (
        <div id={panel} className="pt-4 pb-4">
          {bucket.id === "etc" && <p className="mb-3 text-sm text-ink-soft">아직 어느 레슨에도 나오지 않는 위젯이에요.</p>}
          {strandGroups(bucket.items).map((g) => {
            const s = strandOf(g.strand);
            const st = STRAND_STYLE[g.strand];
            const key = `${bucket.id}:${g.strand}`;
            // 한 개만 남기고 접으면 단추가 타일만큼 자리를 차지하니, 둘 이상 남을 때만 접는다
            const hidden = g.items.length > PREVIEW + 1 ? g.items.length - PREVIEW : 0;
            const all = !!more[key];
            return (
              <section key={g.strand} aria-labelledby={`${panel}-${g.strand}`} className="mb-6 last:mb-0">
                <h3 id={`${panel}-${g.strand}`} className="mb-3 flex flex-wrap items-center gap-x-2 font-bold text-ink">
                  <span className={`size-3 rounded-full ${st.bg}`} aria-hidden />
                  {s.label}
                  <span className="text-sm font-normal text-ink-faint">{s.blurb}</span>
                </h3>
                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {g.items.map((it, i) => (
                    <li key={it.name} className={hidden > 0 && !all && i >= PREVIEW ? "max-sm:hidden" : undefined}>
                      <Tile item={it} tried={tried.has(it.name)} onOpen={onOpen} />
                    </li>
                  ))}
                </ul>
                {hidden > 0 && (
                  <button
                    type="button"
                    aria-expanded={all}
                    onClick={() => onMore(key, !all)}
                    className={`mt-3 flex min-h-11 w-full items-center justify-center rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink-soft transition hover:border-brand sm:hidden ${focusRing}`}
                  >
                    {all ? `${s.label} 접기` : `${s.label} ${hidden}개 더 보기`}
                  </button>
                )}
              </section>
            );
          })}
        </div>
      )}
    </section>
  );
}

/** 위젯 타일. showGrade면 학년을 함께 적는다(찾은 결과는 학년이 섞여 있다) */
function Tile({ item, tried, showGrade, onOpen }: { item: LabItem; tried: boolean; showGrade?: boolean; onOpen: (it: LabItem) => void }) {
  const st = STRAND_STYLE[item.meta.strand];
  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      className={`flex h-full w-full items-start gap-3 rounded-card border border-line bg-surface p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:border-brand ${focusRing}`}
    >
      <span className={`grid size-12 shrink-0 place-items-center rounded-xl text-lg font-bold ${st.soft} ${st.text}`} aria-hidden>
        {item.meta.title.slice(0, 1)}
      </span>
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-x-2 font-semibold text-ink">
          {item.meta.title}
          {showGrade && item.grade && <span className="rounded-full bg-sunken px-2 py-0.5 text-xs font-normal text-ink-soft">{gradeOf(item.grade).short}</span>}
          {tried && <span className="text-xs font-normal text-ink-faint">만져 봄</span>}
        </span>
        <span className="mt-1 block text-sm text-ink-soft">{item.meta.description}</span>
      </span>
    </button>
  );
}

const CrossIcon = () => (
  <svg viewBox="0 0 20 20" className="size-5" aria-hidden>
    <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

/** 위젯 상태를 받기만 하고 버린다(받는 쪽이 있어야 점검 도구의 상태 엿보기가 돈다) */
const ignore = () => {};

/** 위젯을 크게 여는 무대(모달 dialog: Esc로 닫히고 초점이 안에 머문다) */
function Stage({ item, onClose }: { item: LabItem; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [round, setRound] = useState(0);
  const [state, setState] = useState<unknown>(null);
  // 위젯이 기억하는 값(JSON)은 만드는 사람만 본다: 주소에 ?debug 가 있을 때
  const [debug] = useState(() => new URLSearchParams(location.search).has("debug"));
  const st = STRAND_STYLE[item.meta.strand];
  const grade = item.grade ? gradeOf(item.grade) : undefined;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (!d.open) d.showModal();
    history.replaceState(null, "", `#${item.name}`);
    return () => {
      history.replaceState(null, "", location.pathname + location.search);
    };
  }, [item.name]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      aria-labelledby="stage-title"
      className="m-auto h-dvh max-h-none w-full max-w-none bg-paper p-0 backdrop:bg-ink/40 sm:h-auto sm:max-h-[92dvh] sm:max-w-3xl sm:rounded-card sm:shadow-card"
    >
      <div className="flex items-center gap-3 border-b border-line bg-surface px-4 py-2">
        <span className={`size-3 shrink-0 rounded-full ${st.bg}`} aria-hidden />
        <h2 id="stage-title" className="flex-1 font-bold text-ink">
          {item.meta.title}
        </h2>
        <button
          type="button"
          onClick={() => setRound((r) => r + 1)}
          className="min-h-11 shrink-0 rounded-full px-3 text-sm text-ink-soft transition hover:bg-sunken focus-visible:outline-2 focus-visible:outline-brand"
        >
          처음으로
        </button>
        <button
          type="button"
          onClick={() => ref.current?.close()}
          aria-label="닫기"
          className="grid size-11 shrink-0 place-items-center rounded-full text-ink-soft transition hover:bg-sunken focus-visible:outline-2 focus-visible:outline-brand"
        >
          <CrossIcon />
        </button>
      </div>
      <div className="p-4 sm:p-6">
        <p className="mb-4 text-sm text-ink-soft">
          {grade && <span className="mr-2 rounded-full bg-sunken px-2 py-0.5 text-xs text-ink-soft">{grade.short}</span>}
          {item.meta.description}
        </p>
        <WidgetHost key={round} widget={item.name} onState={debug ? setState : ignore} />
        {debug && (
          <details className="mt-4 text-sm text-ink-soft">
            <summary className="cursor-pointer rounded px-1 py-2 text-ink-faint hover:text-ink">위젯이 기억하는 값 보기</summary>
            <pre className="mt-1 overflow-x-auto rounded-xl bg-sunken p-3 text-xs text-ink">{JSON.stringify(state, null, 2)}</pre>
          </details>
        )}
      </div>
    </dialog>
  );
}
