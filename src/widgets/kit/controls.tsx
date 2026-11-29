"use client";
import { useEffect, useId, useRef, type ButtonHTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { useDrag } from "./useDrag";
import { clamp, decimalsOf, roundTo } from "./math";
import { fmtNum } from "./format";
import { tone as toneOf, type Tone } from "./tones";
import type { AnimationControls } from "./hooks";
import { sfx } from "@/lib/sound";

/* ───────── Slider ───────── */

export interface SliderProps {
  /** 보이는 이름. 글자가 아니면(수식 등) ariaLabel도 줄 것 */
  label: ReactNode;
  ariaLabel?: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  /** 기본 1 */
  step?: number;
  /** Shift·PageUp/Down 한 걸음. 기본 step×5 (범위의 1/10보다 크지 않게) */
  bigStep?: number;
  /** 값 뒤에 붙는 단위(예: "cm", "°") */
  unit?: string;
  /** 값 표시 모양(ReactNode 가능: <Tex>…</Tex>). 기본: step 자릿수에 맞춘 숫자 */
  format?: (v: number) => ReactNode;
  /** 화면 낭독기용 값 글. 기본: 숫자+단위 */
  valueText?: (v: number) => string;
  /** 트랙 아래 눈금 표시: true = step마다(너무 많으면 생략), 배열 = 그 값들 */
  marks?: boolean | number[];
  tone?: Tone;
  disabled?: boolean;
  className?: string;
}

/**
 * 가로 슬라이더. 트랙 아무 데나 눌러 바로 옮기고 끌 수 있다. 썸에 포커스 후 화살표/Home/End/PageUp/PageDown.
 * 세로 스크롤은 막지 않는다(touch-action: pan-y). 전체 높이 44px 이상.
 */
export function Slider({
  label,
  ariaLabel,
  value,
  onChange,
  min,
  max,
  step = 1,
  bigStep,
  unit = "",
  format,
  valueText,
  marks,
  tone = "brand",
  disabled,
  className,
}: SliderProps) {
  const t = toneOf(tone);
  const id = useId();
  const railRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const digits = decimalsOf(step);
  const big = bigStep ?? Math.max(step, Math.min(step * 5, roundTo((max - min) / 10, step) || step));
  const norm = (v: number) => clamp(roundTo(v, step, min), min, max);
  const set = (v: number) => {
    const n = norm(v);
    if (n === value) return;
    sfx.tone(max > min ? (n - min) / (max - min) : 0); // 값의 위치가 배음이 된다
    onChange(n);
  };
  const fromClient = (cx: number) => {
    const r = railRef.current?.getBoundingClientRect();
    if (!r || r.width === 0) return value;
    return min + ((cx - r.left) / r.width) * (max - min);
  };
  const drag = useDrag<HTMLDivElement>({
    disabled,
    onStart: (i) => {
      thumbRef.current?.focus({ preventScroll: true });
      set(fromClient(i.clientX));
    },
    onMove: (i) => set(fromClient(i.clientX)),
  });
  const onKey = (e: KeyboardEvent) => {
    if (disabled) return;
    const k = e.key;
    let v: number | null = null;
    const s = e.shiftKey ? big : step;
    if (k === "ArrowRight" || k === "ArrowUp") v = value + s;
    else if (k === "ArrowLeft" || k === "ArrowDown") v = value - s;
    else if (k === "PageUp") v = value + big;
    else if (k === "PageDown") v = value - big;
    else if (k === "Home") v = min;
    else if (k === "End") v = max;
    if (v == null) return;
    e.preventDefault();
    set(v);
  };
  const pct = max > min ? ((clamp(value, min, max) - min) / (max - min)) * 100 : 0;
  const zeroPct = min < 0 && max > 0 ? ((0 - min) / (max - min)) * 100 : null; // 음수 범위면 0에서부터 채운다
  const fillFrom = zeroPct ?? 0;
  const shown = format ? format(value) : `${fmtNum(value, { digits })}`;
  const vt = valueText ? valueText(value) : `${fmtNum(value, { digits })}${unit}`;
  const markVals = Array.isArray(marks)
    ? marks
    : marks && (max - min) / step <= 24
      ? Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => min + i * step)
      : [];

  return (
    <div className={`min-w-[10rem] flex-1 ${disabled ? "opacity-50" : ""} ${className ?? ""}`}>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span id={`${id}-l`} className="text-ink-soft">
          {label}
        </span>
        <output htmlFor={`${id}-t`} className="font-semibold text-ink" style={{ fontVariantNumeric: "tabular-nums" }}>
          {shown}
          {unit && <span className="ml-0.5 font-normal text-ink-soft">{unit}</span>}
        </output>
      </div>
      <div
        className={`relative h-11 touch-pan-y ${disabled ? "" : "cursor-pointer"}`}
        {...drag.bind}
      >
        <div ref={railRef} className="absolute inset-x-3 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-sunken">
          <div
            className={`absolute inset-y-0 rounded-full ${t.bg}`}
            style={{ left: `${Math.min(fillFrom, pct)}%`, width: `${Math.abs(pct - fillFrom)}%` }}
          />
          {zeroPct != null && <div className="absolute top-1/2 h-3 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded bg-ink-faint" style={{ left: `${zeroPct}%` }} />}
          {markVals.map((m) => (
            <div
              key={m}
              className="absolute top-full mt-1.5 h-1 w-1 -translate-x-1/2 rounded-full bg-line"
              style={{ left: `${((m - min) / (max - min)) * 100}%` }}
            />
          ))}
          <div
            ref={thumbRef}
            id={`${id}-t`}
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-labelledby={ariaLabel ? undefined : `${id}-l`}
            aria-label={ariaLabel}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={value}
            aria-valuetext={vt}
            aria-disabled={disabled || undefined}
            onKeyDown={onKey}
            className={`absolute top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.5px] ${t.border} bg-surface shadow-card outline-none transition-transform duration-100 focus-visible:ring-4 ${t.ring} ${drag.dragging ? "scale-115" : ""}`}
            style={{ left: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}

/* ───────── Stepper ───────── */

export interface StepperProps {
  label: ReactNode;
  ariaLabel?: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  format?: (v: number) => ReactNode;
  disabled?: boolean;
  tone?: Tone;
}

/** − 값 + 버튼. 누르고 있으면 계속 바뀐다. */
export function Stepper({ label, ariaLabel, value, onChange, min = -Infinity, max = Infinity, step = 1, unit = "", format, disabled, tone = "brand" }: StepperProps) {
  const id = useId();
  const digits = decimalsOf(step);
  const timer = useRef<{ to?: ReturnType<typeof setTimeout>; iv?: ReturnType<typeof setInterval>; cur: number } | null>(null);
  const stop = () => {
    const tm = timer.current;
    if (tm) {
      clearTimeout(tm.to);
      clearInterval(tm.iv);
    }
    timer.current = null;
  };
  useEffect(() => stop, []);
  const next = (v: number, dir: number) => clamp(roundTo(v + dir * step, step, Number.isFinite(min) ? min : 0), min, max);
  // 범위가 있으면 그 안의 위치가, 없으면 칸 수가 배음이 된다
  const change = (n: number) => {
    if (Number.isFinite(min) && Number.isFinite(max) && max > min) sfx.tone((n - min) / (max - min));
    else sfx.count(n / step);
    onChange(n);
  };
  const startHold = (dir: number) => {
    stop();
    const first = next(value, dir);
    if (first !== value) change(first);
    const tm: { to?: ReturnType<typeof setTimeout>; iv?: ReturnType<typeof setInterval>; cur: number } = { cur: first };
    tm.to = setTimeout(() => {
      tm.iv = setInterval(() => {
        const n = next(tm.cur, dir);
        if (n === tm.cur) return stop();
        tm.cur = n;
        change(n);
      }, 90);
    }, 420);
    timer.current = tm;
  };
  const btn = (dir: number, sym: string, name: string) => {
    const off = disabled || (dir < 0 ? value <= min : value >= max);
    return (
      <button
        type="button"
        aria-label={name}
        disabled={off}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse" && e.button !== 0) return;
          e.preventDefault();
          startHold(dir);
        }}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        onContextMenu={(e) => e.preventDefault()}
        onClick={(e) => {
          if (e.detail === 0) {
            const n = next(value, dir); // 키보드(Enter/Space)
            if (n !== value) change(n);
          }
        }}
        className={`grid size-11 shrink-0 touch-manipulation place-items-center rounded-full border border-line bg-surface text-xl leading-none text-ink outline-none transition-colors hover:bg-sunken focus-visible:ring-4 ${toneOf(tone).ring} disabled:opacity-35 disabled:hover:bg-surface`}
      >
        {sym}
      </button>
    );
  };
  return (
    <div role="group" aria-labelledby={ariaLabel ? undefined : `${id}-l`} aria-label={ariaLabel} className={`flex flex-col gap-1 ${disabled ? "opacity-50" : ""}`}>
      <span id={`${id}-l`} className="text-sm text-ink-soft">
        {label}
      </span>
      <div className="flex items-center gap-1.5">
        {btn(-1, "−", "줄이기")}
        <output aria-live="polite" className="min-w-[3.5rem] text-center text-lg font-semibold text-ink" style={{ fontVariantNumeric: "tabular-nums" }}>
          {format ? format(value) : fmtNum(value, { digits })}
          {unit && <span className="ml-0.5 text-sm font-normal text-ink-soft">{unit}</span>}
        </output>
        {btn(1, "+", "늘리기")}
      </div>
    </div>
  );
}

/* ───────── Toggle ───────── */

export function Toggle({
  label,
  checked,
  onChange,
  disabled,
  tone = "brand",
}: {
  label: ReactNode;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  tone?: Tone;
}) {
  const t = toneOf(tone);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => {
        sfx.toggle(!checked);
        onChange(!checked);
      }}
      className={`group inline-flex min-h-11 items-center gap-2.5 rounded-full pr-2 text-sm text-ink outline-none disabled:opacity-50`}
    >
      <span
        className={`relative h-6 w-10 shrink-0 rounded-full transition-colors group-focus-visible:ring-4 ${t.ring} ${checked ? t.bg : "bg-line"}`}
      >
        <span className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-surface shadow-card transition-transform ${checked ? "translate-x-4" : ""}`} />
      </span>
      <span>{label}</span>
    </button>
  );
}

/* ───────── Segmented ───────── */

export interface SegmentOption<V extends string | number> {
  value: V;
  label: ReactNode;
  /** label이 글자가 아닐 때 */
  ariaLabel?: string;
  disabled?: boolean;
}

/** 여러 개 중 하나 고르기(라디오 그룹). ←/→로 옮긴다. */
export function Segmented<V extends string | number>({
  label,
  options,
  value,
  onChange,
  disabled,
  tone = "brand",
}: {
  /** 그룹 이름(화면 낭독기). 보이지는 않는다. */
  label: string;
  options: SegmentOption<V>[];
  value: V;
  onChange: (v: V) => void;
  disabled?: boolean;
  tone?: Tone;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const t = toneOf(tone);
  const pick = (j: number) => {
    if (options[j].value !== value) sfx.harmonic(4 + (j % 13), { force: true }); // j번째 칸 = (4+j)배음
    onChange(options[j].value);
  };
  const onKey = (e: KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    for (let k = 1; k <= options.length; k++) {
      const j = (i + d * k + options.length) % options.length;
      if (!options[j].disabled) {
        pick(j);
        refs.current[j]?.focus();
        break;
      }
    }
  };
  return (
    // 좁은 칸(그리드·flex)에서 칸을 밀어 넓히지 않도록: min-w-0 + 줄바꿈(숨은 가로 스크롤 대신 다음 줄로 내려간다).
    // 한 줄이면 알약 모양, 두 줄이 되면 둥근 사각형이 된다(rounded-3xl = 버튼 높이의 절반).
    <div role="radiogroup" aria-label={label} className={`inline-flex min-w-0 max-w-full flex-wrap gap-0.5 rounded-3xl bg-sunken p-0.5 ${disabled ? "opacity-50" : ""}`}>
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={String(o.value)}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={o.ariaLabel}
            tabIndex={on ? 0 : -1}
            disabled={disabled || o.disabled}
            onClick={() => pick(i)}
            onKeyDown={(e) => onKey(e, i)}
            className={`min-h-11 min-w-11 shrink-0 whitespace-nowrap rounded-full px-3 text-sm outline-none transition-colors focus-visible:ring-4 ${t.ring} disabled:opacity-40 ${
              on ? `bg-surface font-semibold shadow-card ${t.text}` : "text-ink-soft hover:text-ink"
            }`}
            style={{ touchAction: "manipulation" }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ───────── 버튼 ───────── */

export function KitButton({
  variant = "secondary",
  tone = "brand",
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost"; tone?: Tone }) {
  const t = toneOf(tone);
  const look =
    variant === "primary"
      ? `${t.bg} text-surface hover:opacity-90`
      : variant === "ghost"
        ? "text-ink-soft hover:bg-sunken hover:text-ink"
        : "border border-line bg-surface text-ink hover:bg-sunken";
  return (
    <button
      type="button"
      {...rest}
      className={`inline-flex min-h-11 touch-manipulation items-center justify-center gap-1.5 rounded-full px-4 text-sm font-medium outline-none transition focus-visible:ring-4 ${t.ring} active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40 ${look} ${className ?? ""}`}
    >
      {children}
    </button>
  );
}

/* ───────── 재생 ───────── */

const PlayIcon = () => (
  <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
    <path d="M6 4.2v11.6a.8.8 0 0 0 1.2.7l9.3-5.8a.8.8 0 0 0 0-1.4L7.2 3.5A.8.8 0 0 0 6 4.2z" fill="currentColor" />
  </svg>
);
const PauseIcon = () => (
  <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
    <rect x="5" y="4" width="3.5" height="12" rx="1" fill="currentColor" />
    <rect x="11.5" y="4" width="3.5" height="12" rx="1" fill="currentColor" />
  </svg>
);
const ResetIcon = () => (
  <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 10a6 6 0 1 0 1.8-4.3" />
    <path d="M4 3.5v3.2h3.2" />
  </svg>
);

/**
 * 재생/일시정지 + 처음으로 (+ 속도). useAnimation의 결과를 anim으로 넘기면 끝.
 * <PlaybackControls anim={anim} speeds={[0.5, 1, 2]} />
 */
export function PlaybackControls({
  anim,
  playing,
  onToggle,
  onReset,
  speed,
  onSpeed,
  speeds,
  tone = "brand",
}: {
  anim?: AnimationControls;
  playing?: boolean;
  onToggle?: () => void;
  onReset?: () => void;
  speed?: number;
  onSpeed?: (s: number) => void;
  /** 주면 속도 고르기가 나온다 */
  speeds?: number[];
  tone?: Tone;
}) {
  const t = toneOf(tone);
  const isPlaying = anim ? anim.playing : !!playing;
  const toggle = anim ? anim.toggle : onToggle;
  const reset = anim ? anim.reset : onReset;
  const sp = anim ? anim.speed : speed;
  const setSp = anim ? anim.setSpeed : onSpeed;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={toggle}
        aria-label={isPlaying ? "일시정지" : "재생"}
        className={`grid size-11 touch-manipulation place-items-center rounded-full ${t.bg} text-surface outline-none transition hover:opacity-90 focus-visible:ring-4 ${t.ring} active:scale-95`}
      >
        {isPlaying ? <PauseIcon /> : <PlayIcon />}
      </button>
      {reset && (
        <button
          type="button"
          onClick={reset}
          aria-label="처음으로"
          className={`grid size-11 touch-manipulation place-items-center rounded-full border border-line bg-surface text-ink-soft outline-none transition hover:bg-sunken hover:text-ink focus-visible:ring-4 ${t.ring} active:scale-95`}
        >
          <ResetIcon />
        </button>
      )}
      {speeds && sp != null && setSp && (
        <Segmented
          label="속도"
          value={sp}
          onChange={setSp}
          tone={tone}
          options={speeds.map((v) => ({ value: v, label: `${fmtNum(v)}×`, ariaLabel: `${fmtNum(v)}배 속도` }))}
        />
      )}
    </div>
  );
}
