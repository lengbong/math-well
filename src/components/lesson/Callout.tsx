import type { ReactNode } from "react";
import { Md } from "@/components/common/Md";

type Tone = "idea" | "warn" | "story" | "history";

const TONE: Record<Tone, { label: string; box: string; tag: string; icon: ReactNode }> = {
  idea: {
    label: "핵심",
    box: "border-brand bg-brand-soft",
    tag: "text-brand-deep",
    icon: (
      <path d="M8 1.5a4.5 4.5 0 0 0-2.6 8.2V11h5.2V9.7A4.5 4.5 0 0 0 8 1.5ZM6 13h4M6.6 14.6h2.8" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    ),
  },
  warn: {
    label: "자주 하는 실수",
    box: "border-bad bg-bad-soft",
    tag: "text-bad",
    icon: (
      <path d="M8 2 14.5 13.5h-13L8 2Zm0 4.5v3.2m0 2v.1" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round" />
    ),
  },
  story: {
    label: "생활 속 이야기",
    box: "border-gold bg-gold-soft",
    tag: "text-gold",
    icon: <path d="M2 3.5h4.5A1.5 1.5 0 0 1 8 5v8a1.5 1.5 0 0 0-1.5-1.5H2v-8Zm12 0H9.5A1.5 1.5 0 0 0 8 5v8a1.5 1.5 0 0 1 1.5-1.5H14v-8Z" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />,
  },
  history: {
    label: "수학사",
    box: "border-ink-faint bg-sunken",
    tag: "text-ink-soft",
    icon: <path d="M3 13.5h10M4 13.5V7m8 6.5V7M6.7 13.5V7m2.6 6.5V7M2.5 7h11L8 2.5 2.5 7Z" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />,
  },
};

export function Callout({ tone, title, md, linkFrom }: { tone: Tone; title?: string; md: string; linkFrom?: string }) {
  const t = TONE[tone];
  return (
    <aside className={`my-4 rounded-r-card border-l-4 px-4 py-3 ${t.box}`}>
      <p className={`mb-1 flex items-center gap-1.5 text-xs font-semibold ${t.tag}`}>
        <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
          {t.icon}
        </svg>
        {t.label}
        {title && <span className="font-semibold text-ink">· {title}</span>}
      </p>
      <Md className="text-[0.95rem] text-ink" linkFrom={linkFrom}>{md}</Md>
    </aside>
  );
}
