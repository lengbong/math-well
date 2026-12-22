import type { ReactNode } from "react";
import { Md } from "@/components/common/Md";
import { Pago } from "@/story";

type Tone = "idea" | "warn" | "story" | "history";

/** 이름표 앞의 작은 표시(장식) */
const glyph = (d: ReactNode) => (
  <svg viewBox="0 0 16 16" className="size-4 shrink-0" aria-hidden>
    {d}
  </svg>
);

const TONE: Record<Tone, { label: string; box: string; tag: string; mark: ReactNode }> = {
  idea: {
    label: "핵심",
    box: "border-brand bg-brand-soft",
    tag: "text-brand-deep",
    // 핵심 정리에는 헤드램프를 켠 파고가 작게 붙는다
    mark: (
      <span className="-my-1 flex shrink-0" aria-hidden>
        <Pago size={24} mood="happy" />
      </span>
    ),
  },
  warn: {
    label: "자주 하는 실수",
    box: "border-bad bg-bad-soft",
    tag: "text-bad",
    mark: glyph(
      <path d="M8 2 14.5 13.5h-13L8 2Zm0 4.5v3.2m0 2v.1" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round" />,
    ),
  },
  story: {
    label: "생활 속 이야기",
    box: "border-gold bg-gold-soft",
    tag: "text-gold-deep",
    mark: glyph(
      <path d="M2 3.5h4.5A1.5 1.5 0 0 1 8 5v8a1.5 1.5 0 0 0-1.5-1.5H2v-8Zm12 0H9.5A1.5 1.5 0 0 0 8 5v8a1.5 1.5 0 0 1 1.5-1.5H14v-8Z" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />,
    ),
  },
  history: {
    label: "수학사",
    box: "border-ink-mute bg-sunken",
    tag: "text-ink-soft",
    mark: glyph(
      <path d="M3 13.5h10M4 13.5V7m8 6.5V7M6.7 13.5V7m2.6 6.5V7M2.5 7h11L8 2.5 2.5 7Z" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />,
    ),
  },
};

export function Callout({ tone, title, md, linkFrom }: { tone: Tone; title?: string; md: string; linkFrom?: string }) {
  const t = TONE[tone];
  return (
    <aside className={`my-4 rounded-r-card border-l-4 px-4 py-3 ${t.box}`}>
      <p className={`mb-1 flex items-center gap-1.5 text-xs font-semibold ${t.tag}`}>
        {t.mark}
        {t.label}
        {title && <span className="font-semibold text-ink">· {title}</span>}
      </p>
      <Md className="text-[0.95rem] text-ink" linkFrom={linkFrom}>{md}</Md>
    </aside>
  );
}
