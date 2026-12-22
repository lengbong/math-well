"use client";
/**
 * 레슨 본문의 움직이는 그림 플레이어.
 *
 * - 처음에는 t=0 그림 위에 큰 [▶ 보기]. 재생·일시정지, 처음부터, 이전 장면, 다음 장면(모두 44px 이상).
 * - 진행 막대: 장면 점을 누르면 그 장면으로, 끌면 그 시각으로. 키보드: Space 재생/멈춤, ←/→ 1초(동작 줄이기면 장면),
 *   PageUp/PageDown 장면, Home/End 처음/끝.
 * - 화면 밖으로 나가거나 탭이 숨으면 잠시 멈췄다가 돌아오면 이어서 재생한다.
 * - 자막 읽을 시간: 장면이 자막을 읽는 데 필요한 시간(readSeconds)보다 짧으면, 장면 끝의 쉬는 그림에서 남은 만큼 기다렸다가 넘어간다.
 * - "장면마다 멈춤"(기기에 기억): 켜면 장면이 끝날 때마다 멈추고, [이어서 보기]를 눌러야 다음 장면으로 간다.
 * - "동작 줄이기": 움직임 없이 장면마다 '쉬는 그림'(그 장면이 끝난 모습, restTime)만 보여 준다.
 *   재생하면 쉬는 그림을 차례로 넘긴다.
 * - 뿌리 요소: data-anim-player={이름}, data-anim-chapter={지금 장면 번호(0부터)}.
 */
import { memo, useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import type { AnimModule } from "@/content/types";
import { FAIL_TEXT, FailNote } from "@/components/common/Fail";
import { Guard } from "@/components/common/Guard";
import { Md } from "@/components/common/Md";
import { useReducedMotion } from "@/widgets/kit/hooks";
import { animSize, retryAnim, useAnim } from "./load";
import { saveAnimStep, useAnimStep } from "./prefs";
import { chapterAt, chapterEnd, clamp, readSeconds, restTime } from "./time";

/** 동작 줄이기 재생에서 쉬는 그림 하나를 보여 주는 최소 시간(초) */
const HOLD_MIN = 4;
/** 이전 장면: 장면이 시작하고 이만큼(초) 지났으면 그 장면의 처음으로, 아니면 앞 장면으로 */
const PREV_GRACE = 1.5;

export function AnimBlock({ anim, params, caption }: { anim: string; params?: Record<string, unknown>; caption?: string }) {
  const { status, mod } = useAnim(anim);
  const data = { "data-anim-player": anim };
  // 그림 자리만큼 비워 두어 아래 내용이 덜 움직이게
  const box = "mx-auto my-4 aspect-[16/11] w-full max-w-[560px]";
  if (status === "missing")
    return <FailNote key="missing" message={FAIL_TEXT.missing} name={anim} data={{ ...data, "data-missing": anim }} className="my-4 min-h-24" />;
  if (status === "failed")
    return (
      <FailNote
        key={`failed:${anim}`}
        message={FAIL_TEXT.offline}
        hint={FAIL_TEXT.offlineHint}
        name={anim}
        onRetry={() => retryAnim(anim)}
        data={data}
        className={box}
      />
    );
  if (!mod)
    return <div className={`${box} animate-pulse rounded-card bg-sunken`} role="img" aria-label="불러오는 중" aria-busy="true" {...data} />;
  return (
    <Guard resetKey={anim} fallback={(retry) => <FailNote message={FAIL_TEXT.broken} name={anim} onRetry={retry} data={data} className={box} />}>
      <Player key={anim} name={anim} mod={mod} params={params} caption={caption} />
    </Guard>
  );
}

const subscribeVisibility = (cb: () => void) => {
  if (typeof document === "undefined") return () => {};
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
};
function usePageVisible() {
  return useSyncExternalStore(
    subscribeVisibility,
    () => document.visibilityState !== "hidden",
    () => true,
  );
}

const sec = (x: number) => (Math.round(x * 10) / 10).toString();

function Player({ name, mod, params, caption }: { name: string; mod: AnimModule; params?: Record<string, unknown>; caption?: string }) {
  const { meta } = mod;
  const Scene = mod.default;
  const [w, h] = animSize(mod);
  const D = meta.duration;
  const chapters = meta.chapters;
  const N = Math.max(1, chapters.length);
  const still = !(D > 0) || !chapters.length;

  const rm = useReducedMotion();
  const step = useAnimStep();
  const pageVisible = usePageVisible();
  const [t, setT] = useState(0);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [inView, setInView] = useState(true);
  const [scrubbing, setScrubbing] = useState(false);
  const tRef = useRef(0);
  // 지금 장면을 재생으로 본 시간(초) — 자막 읽을 시간을 채웠는지 본다
  const seenRef = useRef({ i: -1, s: 0 });
  const stepRef = useRef(step);
  useEffect(() => {
    stepRef.current = step;
  }, [step]);
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const playRef = useRef<HTMLButtonElement>(null);

  const running = playing && inView && pageVisible && !scrubbing && !still;
  const cur = still ? 0 : chapterAt(chapters, t);
  const ended = started && !playing && t >= D - 1e-6;
  /** 장면의 움직임이 끝난 자리(쉬는 그림)에 멈춰 있다 — "장면마다 멈춤"에서 다음 장면을 기다리는 곳 */
  const atSceneEnd = !still && started && !playing && cur < N - 1 && t >= restTime(meta, cur) - 1e-6;

  const go = (nt: number) => {
    const v = clamp(nt, 0, D);
    tRef.current = v;
    setT(v);
  };

  // 화면 밖이면 잠시 멈춘다
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // 보통 재생: requestAnimationFrame 시계(탭이 돌아와도 한 번에 0.1초까지만 간다)
  useEffect(() => {
    if (!running || rm) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      // now는 이 화면이 그려지기 시작한 시각이라 느린 기기에서는 last보다 앞설 수 있다. 음수로 두면 방금 넘어온 장면에서 되돌아가 다시 멈춘다
      const dt = clamp((now - last) / 1000, 0, 0.1);
      last = now;
      let nt = Math.min(D, tRef.current + dt);
      const i = chapterAt(chapters, tRef.current);
      const seen = seenRef.current;
      if (seen.i !== i) {
        seen.i = i;
        seen.s = 0;
      }
      seen.s += dt;
      if (i < N - 1 && nt >= chapters[i + 1].at) {
        // 장면이 끝났다: 쉬는 그림에서 멈추거나(장면마다 멈춤), 자막을 읽을 시간이 남았으면 기다린다
        const rest = Math.max(tRef.current, restTime(meta, i));
        if (stepRef.current) {
          tRef.current = rest;
          setT(rest);
          setPlaying(false);
          return;
        }
        if (seen.s < readSeconds(chapters[i].caption)) nt = rest;
      }
      tRef.current = nt;
      setT(nt);
      if (nt >= D) {
        setPlaying(false);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, rm, D, N, chapters, meta]);

  // 동작 줄이기 재생: 쉬는 그림을 차례로 넘긴다
  useEffect(() => {
    if (!running || !rm) return;
    const i = chapterAt(chapters, tRef.current);
    if (i >= N - 1) return;
    const hold = Math.max(HOLD_MIN, chapterEnd(meta, i) - chapters[i].at, readSeconds(chapters[i].caption)) * 1000;
    const id = window.setTimeout(() => {
      const next = restTime(meta, i + 1);
      tRef.current = next;
      setT(next);
      if (i + 1 >= N - 1) setPlaying(false);
    }, hold);
    return () => window.clearTimeout(id);
  }, [running, rm, t, chapters, meta, N]);

  /* ───── 조작 ───── */

  const play = () => {
    setStarted(true);
    if (rm) {
      const fresh = !started || t >= D - 1e-6;
      if (N <= 1) {
        go(D);
        setPlaying(false);
        return;
      }
      if (step) {
        // 장면마다 멈춤: 누를 때마다 쉬는 그림을 하나씩 넘긴다
        go(restTime(meta, fresh ? 0 : Math.min(N - 1, cur + 1)));
        setPlaying(false);
        return;
      }
      if (fresh) go(restTime(meta, 0));
    } else if (t >= D - 1e-6) {
      seenRef.current = { i: -1, s: 0 };
      go(0);
    } else if (atSceneEnd) go(chapters[cur + 1].at); // 멈춰 있던 장면 끝에서 다음 장면으로
    setPlaying(true);
  };
  const pause = () => setPlaying(false);
  const toggle = () => (playing ? pause() : play());

  /** k번째 장면으로: 보통은 그 장면 처음부터 재생, 동작 줄이기면 그 장면의 쉬는 그림 */
  const toChapter = (k: number) => {
    const i = clamp(k, 0, N - 1);
    setStarted(true);
    if (rm) {
      go(restTime(meta, i));
      setPlaying(false);
    } else {
      seenRef.current = { i: -1, s: 0 };
      go(chapters[i].at);
      setPlaying(true);
    }
  };
  const restart = () => {
    if (rm) toChapter(0);
    else {
      setStarted(true);
      seenRef.current = { i: -1, s: 0 };
      go(0);
      setPlaying(true);
    }
  };
  const canPrev = rm ? started && cur > 0 : t > 0.05;
  const canNext = rm ? !started || cur < N - 1 : cur < N - 1;
  const prev = () => {
    if (!canPrev) return;
    if (rm) return toChapter(cur - 1);
    if (t - chapters[cur].at > PREV_GRACE || cur === 0) toChapter(cur);
    else toChapter(cur - 1);
  };
  const next = () => {
    if (!canNext) return;
    if (rm && !started) return toChapter(0);
    toChapter(cur + 1);
  };

  /* ───── 진행 막대 ───── */

  const timeAt = (clientX: number) => {
    const r = trackRef.current!.getBoundingClientRect();
    return clamp((clientX - r.left) / Math.max(1, r.width), 0, 1) * D;
  };
  const seekTo = (tt: number) => {
    if (rm) {
      const i = chapterAt(chapters, tt);
      if (i !== cur || !started) toChapter(i);
      return;
    }
    setStarted(true);
    go(tt);
  };
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const r = trackRef.current!.getBoundingClientRect();
    // 장면 점 가까이(12px)를 누르면 그 장면으로
    for (let k = 1; k < chapters.length; k++) {
      if (Math.abs(e.clientX - (r.left + (chapters[k].at / D) * r.width)) <= 12) {
        e.preventDefault();
        toChapter(k);
        return;
      }
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    setScrubbing(true);
    seekTo(timeAt(e.clientX));
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!scrubbing) return;
    seekTo(timeAt(e.clientX));
  };
  const endScrub = (e: PointerEvent<HTMLDivElement>) => {
    if (!scrubbing) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    setScrubbing(false);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const k = e.key;
    if (k === " " || k === "Spacebar") toggle();
    else if (k === "ArrowLeft" || k === "ArrowDown") {
      if (rm) prev();
      else seekTo(t - 1);
    } else if (k === "ArrowRight" || k === "ArrowUp") {
      if (rm) next();
      else seekTo(t + 1);
    } else if (k === "PageUp") prev();
    else if (k === "PageDown") next();
    else if (k === "Home") {
      if (rm) toChapter(0);
      else seekTo(0);
    } else if (k === "End") {
      if (rm) toChapter(N - 1);
      else {
        seekTo(D);
        setPlaying(false);
      }
    } else return;
    e.preventDefault();
  };

  const startFromCover = () => {
    const hadFocus = typeof document !== "undefined" && document.activeElement?.hasAttribute("data-anim-cover");
    play();
    if (hadFocus) requestAnimationFrame(() => playRef.current?.focus());
  };

  if (still)
    return (
      <figure className="my-4" data-anim-player={name} data-anim-chapter={0}>
        <div className="mx-auto max-w-[560px] overflow-hidden rounded-card border border-line bg-paper">
          <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={meta.title} className="block h-auto w-full">
            <Scene t={0} params={params} />
          </svg>
        </div>
        {caption && <BlockCaption caption={caption} />}
      </figure>
    );

  const pct = D > 0 ? (t / D) * 100 : 0;
  const state = !started ? "cover" : playing ? "playing" : ended ? "ended" : "paused";
  // 장면마다 멈춤에서 장면 끝에 서 있으면 주 단추가 "이어서 보기"가 된다
  const waiting = step && atSceneEnd;
  const mainLabel = playing ? "일시정지" : ended ? "다시 보기" : waiting ? "이어서 보기" : "재생";

  return (
    <figure ref={rootRef} className="my-4" data-anim-player={name} data-anim-chapter={cur} data-anim-state={state}>
      <div className="mx-auto max-w-[560px] rounded-card border border-line bg-surface p-2.5 shadow-card sm:p-3">
        <div className="relative overflow-hidden rounded-xl bg-paper">
          <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={meta.title} className="block h-auto w-full">
            <Scene t={t} params={params} />
          </svg>
          {!started && (
            <button
              type="button"
              data-anim-cover=""
              onClick={startFromCover}
              className="group absolute inset-0 grid cursor-pointer place-items-center bg-paper/35 focus-visible:outline-none"
            >
              <span className="flex h-14 items-center gap-2 rounded-full bg-brand pr-6 pl-5 text-lg font-semibold text-surface shadow-card ring-brand/30 transition-transform group-hover:scale-105 group-focus-visible:ring-4 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                <PlayIcon className="size-6" />
                보기
              </span>
            </button>
          )}
        </div>

        <div className="mt-2 flex items-center gap-2 sm:gap-3">
          <button
            ref={playRef}
            type="button"
            onClick={toggle}
            aria-label={mainLabel}
            title={mainLabel}
            className={`flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-brand text-surface transition-colors hover:bg-brand-deep focus-visible:ring-4 focus-visible:ring-brand/30 focus-visible:outline-none ${ended || waiting ? "px-4 text-sm font-semibold" : "w-11"}`}
          >
            {playing ? <PauseIcon className="size-5" /> : ended ? <ReplayIcon className="size-5" /> : <PlayIcon className="size-5" />}
            {(ended || waiting) && <span>{mainLabel}</span>}
          </button>
          <div
            ref={trackRef}
            role="slider"
            tabIndex={0}
            aria-label="재생 위치"
            aria-valuemin={0}
            aria-valuemax={D}
            aria-valuenow={Math.round(t * 10) / 10}
            aria-valuetext={`${sec(t)}초 / ${sec(D)}초, ${N}개 장면 중 ${cur + 1}번째`}
            onKeyDown={onKeyDown}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endScrub}
            onPointerCancel={endScrub}
            className="relative h-11 min-w-0 flex-1 cursor-pointer touch-pan-y rounded-lg select-none"
          >
            <span aria-hidden className="absolute inset-x-1.5 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-sunken">
              <span className="absolute inset-y-0 left-0 rounded-full bg-brand" style={{ width: `${pct}%` }} />
              {chapters.slice(1).map((c) => (
                <span
                  key={c.at}
                  className={`absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-brand ${t >= c.at - 1e-6 ? "bg-brand" : "bg-surface"}`}
                  style={{ left: `${(c.at / D) * 100}%` }}
                />
              ))}
              <span className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand shadow ring-2 ring-surface" style={{ left: `${pct}%` }} />
            </span>
          </div>
        </div>

        <ChapterCaption index={cur} count={N} text={chapters[cur]?.caption ?? ""} />

        <div className="mt-1 flex items-center justify-end gap-1.5">
          <button
            type="button"
            aria-pressed={step}
            onClick={() => saveAnimStep(!step)}
            title="켜면 장면이 끝날 때마다 멈춰요"
            className={`mr-auto inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 text-sm transition-colors focus-visible:ring-4 focus-visible:ring-brand/30 focus-visible:outline-none ${
              step ? "border-brand bg-brand-soft font-semibold text-brand-deep" : "border-line bg-surface text-ink-soft hover:border-brand hover:text-brand"
            }`}
          >
            <span aria-hidden className={`size-2 rounded-full ${step ? "bg-brand" : "bg-line"}`} />
            장면마다 멈춤
          </button>
          <NavButton label="처음부터" onClick={restart}>
            <RestartIcon className="size-5" />
          </NavButton>
          <NavButton label="이전 장면" onClick={prev} disabled={!canPrev}>
            <PrevIcon className="size-5" />
          </NavButton>
          <NavButton label="다음 장면" onClick={next} disabled={!canNext}>
            <NextIcon className="size-5" />
          </NavButton>
        </div>
      </div>
      {caption && <BlockCaption caption={caption} />}
    </figure>
  );
}

/** 지금 장면의 자막(바뀔 때만 다시 그린다 — 재생 중 매 프레임 Md를 다시 짜지 않게) */
const ChapterCaption = memo(function ChapterCaption({ index, count, text }: { index: number; count: number; text: string }) {
  return (
    // 자막 줄 수가 장면마다 달라도 아래 단추가 오르내리지 않게 세 줄(넓은 화면은 두 줄) 자리를 잡아 둔다
    <div aria-live="polite" className="mt-2 flex min-h-[4.6rem] items-start gap-2 px-1 sm:min-h-[3.1rem]">
      <span aria-hidden className="mt-0.5 shrink-0 rounded-full bg-sunken px-2 py-0.5 text-xs font-semibold text-ink-soft tabular-nums">
        {index + 1}/{count}
      </span>
      <span className="sr-only">
        {count}개 장면 중 {index + 1}번째:
      </span>
      <Md className="min-w-0 flex-1 text-[15px] text-ink">{text}</Md>
    </div>
  );
});

function BlockCaption({ caption }: { caption: string }) {
  return (
    <figcaption className="mt-2 text-center text-sm text-ink-soft">
      <Md>{caption}</Md>
    </figcaption>
  );
}

/** 장면 이동 단추 — 쓸 수 없을 때도 초점을 잃지 않게 aria-disabled로 둔다 */
function NavButton({ label, onClick, disabled = false, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-disabled={disabled || undefined}
      onClick={disabled ? undefined : onClick}
      className="grid size-11 place-items-center rounded-full border border-line bg-surface text-ink-soft transition-colors hover:border-brand hover:text-brand focus-visible:ring-4 focus-visible:ring-brand/30 focus-visible:outline-none aria-disabled:cursor-not-allowed aria-disabled:opacity-35 aria-disabled:hover:border-line aria-disabled:hover:text-ink-soft"
    >
      {children}
    </button>
  );
}

/* ───── 아이콘 ───── */

function PlayIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <path d="M6.5 4.2v11.6a.8.8 0 0 0 1.2.7l9.1-5.8a.8.8 0 0 0 0-1.4L7.7 3.5a.8.8 0 0 0-1.2.7Z" fill="currentColor" />
    </svg>
  );
}
function PauseIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <rect x="5" y="4" width="3.4" height="12" rx="1" fill="currentColor" />
      <rect x="11.6" y="4" width="3.4" height="12" rx="1" fill="currentColor" />
    </svg>
  );
}
const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
function ReplayIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <path d="M4.2 10a5.8 5.8 0 1 0 1.7-4.1" {...stroke} />
      <path d="M5.6 2.8v3.4H9" {...stroke} />
    </svg>
  );
}
function RestartIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <path d="M4.5 4.5v11" {...stroke} />
      <path d="M15.5 5.2v9.6a.6.6 0 0 1-.9.5L8 10.5a.6.6 0 0 1 0-1l6.6-4.8a.6.6 0 0 1 .9.5Z" fill="currentColor" />
    </svg>
  );
}
function PrevIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <path d="M12.5 4.5 7 10l5.5 5.5" {...stroke} strokeWidth={2.2} />
    </svg>
  );
}
function NextIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <path d="M7.5 4.5 13 10l-5.5 5.5" {...stroke} strokeWidth={2.2} />
    </svg>
  );
}
