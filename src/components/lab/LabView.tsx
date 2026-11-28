"use client";
/**
 * 실험실: 모든 위젯을 목적 없이 만져 보는 곳.
 * widgetLoaders의 위젯을 모두 불러 meta.lab !== false 인 것만 갈래별로 보여 준다.
 */
import { useEffect, useRef, useState } from "react";
import type { StrandId, WidgetMeta } from "@/content/types";
import { STRANDS } from "@/content/curriculum";
import { widgetLoaders } from "@/widgets/registry.gen";
import { WidgetHost } from "@/components/common/WidgetHost";
import { useProgress, useProgressReady } from "@/lib/progress/store";
import { STRAND_STYLE } from "@/components/lesson/strand";

type Item = { name: string; meta: WidgetMeta };

export function LabView() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [open, setOpen] = useState<Item | null>(null);
  const ready = useProgressReady();
  const tried = useProgress((s) => s.widgetsTried);

  useEffect(() => {
    let alive = true;
    Promise.all(
      Object.entries(widgetLoaders).map(([name, load]) =>
        load()
          .then((m): Item | null => (m.meta ? { name, meta: m.meta } : null))
          .catch(() => null),
      ),
    ).then((all) => {
      if (!alive) return;
      const list = all.filter((x): x is Item => !!x && x.meta.lab !== false);
      setItems(list);
      const hash = decodeURIComponent(location.hash.slice(1));
      const hit = list.find((x) => x.name === hash);
      if (hit) setOpen(hit);
    });
    return () => {
      alive = false;
    };
  }, []);

  // 주소의 #위젯이름이 바뀌면 그 위젯을 연다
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

  const byStrand = (s: StrandId) => (items ?? []).filter((x) => x.meta.strand === s).sort((a, b) => a.meta.title.localeCompare(b.meta.title, "ko"));

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 sm:px-6 lg:pb-12">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-ink">실험실</h1>
        <p className="mt-2 text-ink-soft">정답도 점수도 없어요. 마음껏 만지고, 망가뜨리고, “어?” 하는 순간을 찾아보세요.</p>
        {ready && items && items.length > 0 && (
          <p className="mt-1 text-sm text-ink-faint">
            만져 본 위젯 {items.filter((i) => tried.includes(i.name)).length}/{items.length}
          </p>
        )}
      </header>

      {!items && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="위젯을 불러오는 중">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-card bg-sunken" />
          ))}
        </div>
      )}
      {items && items.length === 0 && <p className="rounded-card bg-sunken p-6 text-center text-ink-soft">아직 실험실에 놓인 위젯이 없어요.</p>}

      {items &&
        STRANDS.map((s) => {
          const list = byStrand(s.id);
          if (list.length === 0) return null;
          const st = STRAND_STYLE[s.id];
          return (
            <section key={s.id} aria-labelledby={`lab-${s.id}`} className="mb-8">
              <h2 id={`lab-${s.id}`} className="mb-3 flex items-center gap-2 text-lg font-bold text-ink">
                <span className={`size-3 rounded-full ${st.bg}`} aria-hidden />
                {s.label}
                <span className="text-sm font-normal text-ink-faint">{s.blurb}</span>
              </h2>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((it) => (
                  <li key={it.name}>
                    <button
                      type="button"
                      onClick={() => setOpen(it)}
                      className="flex h-full w-full items-start gap-3 rounded-card border border-line bg-surface p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                      <span className={`grid size-12 shrink-0 place-items-center rounded-xl text-lg font-bold ${st.soft} ${st.text}`} aria-hidden>
                        {it.meta.title.slice(0, 1)}
                      </span>
                      <span className="min-w-0">
                        <span className="flex items-center gap-2 font-semibold text-ink">
                          {it.meta.title}
                          {ready && tried.includes(it.name) && <span className="text-xs font-normal text-ink-faint">만져 봄</span>}
                        </span>
                        <span className="mt-1 block text-sm text-ink-soft">{it.meta.description}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}

      {open && <Stage item={open} onClose={() => setOpen(null)} />}
    </main>
  );
}

/** 위젯을 크게 여는 무대(모달 dialog: Esc로 닫히고 초점이 안에 머문다) */
function Stage({ item, onClose }: { item: Item; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [round, setRound] = useState(0);
  const [state, setState] = useState<unknown>(null);
  const st = STRAND_STYLE[item.meta.strand];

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
        <span className={`size-3 rounded-full ${st.bg}`} aria-hidden />
        <h2 id="stage-title" className="flex-1 font-bold text-ink">
          {item.meta.title}
        </h2>
        <button
          type="button"
          onClick={() => setRound((r) => r + 1)}
          className="min-h-11 rounded-full px-3 text-sm text-ink-soft transition hover:bg-sunken focus-visible:outline-2 focus-visible:outline-brand"
        >
          처음으로
        </button>
        <button
          type="button"
          onClick={() => ref.current?.close()}
          aria-label="닫기"
          className="grid size-11 place-items-center rounded-full text-ink-soft transition hover:bg-sunken focus-visible:outline-2 focus-visible:outline-brand"
        >
          <svg viewBox="0 0 20 20" className="size-5" aria-hidden>
            <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div className="p-4 sm:p-6">
        <p className="mb-4 text-sm text-ink-soft">{item.meta.description}</p>
        <WidgetHost key={round} widget={item.name} onState={setState} />
        <details className="mt-4 text-sm text-ink-soft">
          <summary className="cursor-pointer rounded px-1 py-2 text-ink-faint hover:text-ink">위젯이 기억하는 값 보기</summary>
          <pre className="mt-1 overflow-x-auto rounded-xl bg-sunken p-3 text-xs text-ink">{JSON.stringify(state, null, 2)}</pre>
        </details>
      </div>
    </dialog>
  );
}
