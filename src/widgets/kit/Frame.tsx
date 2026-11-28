import type { ReactNode } from "react";
import { tone as toneOf, type Tone } from "./tones";

/**
 * 위젯의 한결같은 틀: [제목] → 무대 → 값 표시줄(readout) → 컨트롤 → [footer].
 * 값 표시줄을 무대 바로 밑에 둬서 끄는 동안 손가락에 가리지 않고 결과가 보인다.
 */
export function WidgetFrame({
  title,
  hint,
  children,
  readout,
  controls,
  footer,
  live = true,
  className,
}: {
  /** 위젯 위 작은 제목(레슨 안에서는 보통 생략) */
  title?: ReactNode;
  /** 조작 안내 한 줄. 예: "점을 끌어 보세요" */
  hint?: ReactNode;
  /** 무대(Stage, NumberLine, 직접 만든 SVG) */
  children: ReactNode;
  /** 읽어 주는 값들(<Readout>) */
  readout?: ReactNode;
  /** 슬라이더·버튼 등 */
  controls?: ReactNode;
  footer?: ReactNode;
  /** 값 표시줄을 화면 낭독기가 읽어 줄지(aria-live=polite). 기본 true */
  live?: boolean;
  className?: string;
}) {
  return (
    <figure className={`overflow-hidden rounded-card border border-line bg-surface shadow-card ${className ?? ""}`}>
      {(title || hint) && (
        <figcaption className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 px-4 pt-3">
          {title && <span className="text-sm font-semibold text-ink">{title}</span>}
          {hint && <span className="text-xs text-ink-faint">{hint}</span>}
        </figcaption>
      )}
      <div className="px-2 pt-2 pb-1 sm:px-3">{children}</div>
      {readout && (
        <div aria-live={live ? "polite" : undefined} className="flex flex-wrap items-center gap-2 border-t border-line bg-sunken/50 px-3 py-2.5 sm:px-4">
          {readout}
        </div>
      )}
      {controls && <div className="flex flex-wrap items-end gap-x-6 gap-y-3 border-t border-line px-4 py-3">{controls}</div>}
      {footer && <div className="border-t border-line px-4 py-3 text-sm text-ink-soft">{footer}</div>}
    </figure>
  );
}

/** 값 읽기 칩: [이름 값]. value에 <Tex>를 넣어도 된다. */
export function Readout({
  label,
  children,
  tone,
  emphasis = false,
}: {
  label?: ReactNode;
  children: ReactNode;
  /** 값 글자색 */
  tone?: Tone;
  /** 강조(정답·결과 등): 옅은 색 바탕 */
  emphasis?: boolean;
}) {
  const t = tone ? toneOf(tone) : null;
  return (
    <span
      className={`inline-flex min-h-8 items-baseline gap-1.5 rounded-full border px-3 py-1 text-sm ${
        emphasis && t ? `${t.bgSoft} border-transparent` : "border-line bg-surface"
      }`}
    >
      {label && <span className="text-xs text-ink-faint">{label}</span>}
      <span className={`font-semibold ${t ? t.text : "text-ink"}`} style={{ fontVariantNumeric: "tabular-nums" }}>
        {children}
      </span>
    </span>
  );
}
