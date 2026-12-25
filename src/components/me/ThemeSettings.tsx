"use client";
import { saveTheme, useTheme, type ThemeChoice } from "@/lib/theme";

const CHOICES: { v: ThemeChoice; label: string }[] = [
  { v: "system", label: "기기 설정 따르기" },
  { v: "light", label: "밝게" },
  { v: "dark", label: "어둡게" },
];

/** 내 기록 화면의 "화면 밝기" — 밤에 공부할 때 눈이 편한 어두운 화면 */
export function ThemeSettingsPanel() {
  const theme = useTheme();
  return (
    <section className="rounded-card border border-line bg-surface p-5" aria-labelledby="theme-h">
      <h2 id="theme-h" className="font-bold text-ink">화면 밝기</h2>
      <p className="mt-1 text-sm text-ink-soft">밤에는 어두운 화면이 눈에 편해요. 이 기기를 쓰는 모두에게 같이 적용돼요.</p>
      <div role="radiogroup" aria-labelledby="theme-h" className="mt-3 flex flex-wrap gap-2">
        {CHOICES.map((c) => (
          <button
            key={c.v}
            type="button"
            role="radio"
            aria-checked={theme === c.v}
            onClick={() => saveTheme(c.v)}
            className={`flex h-11 items-center rounded-xl border px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-brand ${
              theme === c.v ? "border-brand bg-brand-soft text-brand-deep" : "border-line bg-surface text-ink hover:bg-sunken"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>
    </section>
  );
}
