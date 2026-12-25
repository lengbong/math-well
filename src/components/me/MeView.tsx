"use client";
import Link from "@/components/common/Link";
import { useMemo } from "react";
import { PageBones } from "@/components/common/Bones";
import { STRAND_CLASS } from "@/components/map/strandStyle";
import { StrandGlyph } from "@/components/shell/StrandGlyph";
import { FlameIcon, LevelIcon } from "@/components/shell/icons";
import { CONCEPTS } from "@/content/concepts";
import { STRANDS } from "@/content/curriculum";
import { computeBadges, longestStreak } from "@/lib/badges";
import { levelOf, streakOf, useProgress, useProgressReady } from "@/lib/progress/store";
import { DataTools } from "./DataTools";
import { DexShelf } from "./DexShelf";
import { ProfileManager } from "@/components/profile/ProfileManager";
import { TutorSettingsPanel } from "@/components/tutor/TutorSettings";
import { useActiveProfile } from "@/lib/progress/profiles";
import { Heatmap } from "./Heatmap";
import { Medal } from "./Medal";
import { SoundSettingsPanel } from "./SoundSettings";
import { AccountPanel } from "@/components/account/AccountPanel";
import { ThemeSettingsPanel } from "./ThemeSettings";
import { useTutorConnected } from "@/lib/tutor/settings";

const card = "rounded-card border border-line bg-surface p-5";

export function MeView() {
  const name = useActiveProfile()?.name;
  const ready = useProgressReady();
  const concepts = useProgress((s) => s.concepts);
  const xp = useProgress((s) => s.xp);
  const days = useProgress((s) => s.days);
  const widgetsTried = useProgress((s) => s.widgetsTried);
  const tutorAsks = useProgress((s) => s.tutorAsks);

  // 튜터가 연결되지 않았으면 얻을 수 없는 "묻는 용기"는 보이지 않는다(이미 얻었으면 그대로 둔다)
  const tutorConnected = useTutorConnected();
  const badges = useMemo(
    () =>
      computeBadges({ version: 1, concepts, xp, days, widgetsTried, tutorAsks }, CONCEPTS).filter(
        (b) => tutorConnected || b.id !== "tutor-10" || b.earned,
      ),
    [concepts, xp, days, widgetsTried, tutorAsks, tutorConnected],
  );

  if (!ready) return <PageBones label="기록을 읽는 중" />;

  const { level, into, span } = levelOf(xp);
  const streak = streakOf(days);
  const best = longestStreak(days);
  const entries = Object.values(concepts);
  const mastered = entries.filter((c) => c.mastered).length;
  const whys = entries.reduce((n, c) => n + c.whysOpened.length, 0);
  const earned = badges.filter((b) => b.earned).length;
  const studyDays = Object.values(days).filter((v) => v > 0).length;

  return (
    <div className="flex flex-col gap-4">
      {/* 요약 */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-[1.4fr_1fr_1fr]" aria-label="요약">
        <div className={`${card} col-span-2 sm:col-span-1`}>
          <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-faint">
            <LevelIcon className="h-3.5 w-3.5" /> 레벨
          </p>
          <p className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-brand-deep">Lv.{level}</span>
            <span className="text-sm text-ink-soft">{xp} XP</span>
          </p>
          <div
            className="mt-3 h-2.5 overflow-hidden rounded-full bg-sunken"
            role="progressbar"
            aria-label="다음 레벨까지"
            aria-valuemin={0}
            aria-valuemax={span}
            aria-valuenow={into}
          >
            <div className="h-full rounded-full bg-brand" style={{ width: `${(into / span) * 100}%` }} />
          </div>
          <p className="mt-1.5 text-xs text-ink-soft">
            Lv.{level + 1}까지 {span - into} XP 남았어요
          </p>
        </div>
        <div className={card}>
          <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-faint">
            <FlameIcon className="h-3.5 w-3.5" /> 연속 학습
          </p>
          <p className={`mt-1 text-3xl font-bold ${streak ? "text-gold" : "text-ink-faint"}`}>{streak}일</p>
          <p className="mt-2 text-xs text-ink-soft">
            가장 길게 {best}일 · 모두 {studyDays}일 공부했어요
          </p>
        </div>
        <div className={card}>
          <p className="text-xs font-semibold text-ink-faint">익힌 개념</p>
          <p className="mt-1 text-3xl font-bold text-ink">
            {mastered}
            <span className="text-base font-medium text-ink-faint"> / {CONCEPTS.length}</span>
          </p>
          <p className="mt-2 text-xs text-ink-soft">
            열어 본 &ldquo;왜?&rdquo; {whys}개 · 배지 {earned}개
          </p>
        </div>
      </section>

      <DexShelf concepts={concepts} className={card} />

      <div className="grid gap-4 lg:grid-cols-2">
        <section className={card} aria-labelledby="cal-h">
          <h2 id="cal-h" className="font-bold text-ink">학습 달력</h2>
          <p className="mt-0.5 mb-3 text-xs text-ink-faint">최근 12주 · 진할수록 그날 많이 공부했어요</p>
          <Heatmap days={days} />
        </section>

        <section className={card} aria-labelledby="strand-h">
          <h2 id="strand-h" className="font-bold text-ink">갈래별 성장</h2>
          <p className="mt-0.5 mb-3 text-xs text-ink-faint">갈래마다 익힌 개념 수</p>
          <ul className="flex flex-col gap-3">
            {STRANDS.map((s) => {
              const list = CONCEPTS.filter((c) => c.strand === s.id);
              const done = list.filter((c) => concepts[c.id]?.mastered).length;
              const learning = list.filter((c) => concepts[c.id] && !concepts[c.id].mastered).length;
              const sc = STRAND_CLASS[s.id];
              const pct = (n: number) => (list.length ? (n / list.length) * 100 : 0);
              return (
                <li key={s.id}>
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className={`flex items-center gap-1.5 font-medium ${sc.text}`}>
                      <StrandGlyph strand={s.id} className="h-4 w-4" />
                      <span className="text-ink">{s.label}</span>
                    </span>
                    <span className="text-xs text-ink-soft">
                      <b className="text-ink">{done}</b> / {list.length}
                      {learning > 0 && <span className="text-ink-faint"> · 배우는 중 {learning}</span>}
                    </span>
                  </div>
                  <div
                    className="mt-1.5 flex h-2.5 overflow-hidden rounded-full bg-sunken"
                    role="img"
                    aria-label={`${s.label}: ${list.length}개 중 ${done}개 익힘, ${learning}개 배우는 중`}
                  >
                    <div className={`h-full ${sc.fill}`} style={{ width: `${pct(done)}%` }} />
                    <div className={`h-full ${sc.soft}`} style={{ width: `${pct(learning)}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section className={card} aria-labelledby="badge-h">
        <div className="flex items-baseline justify-between gap-2">
          <h2 id="badge-h" className="font-bold text-ink">배지</h2>
          <span className="text-xs text-ink-faint">
            {badges.length}개 중 {earned}개 얻었어요
          </span>
        </div>
        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {badges.map((b) => (
            <li
              key={b.id}
              className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 lg:flex-col lg:items-stretch lg:gap-2 lg:px-3 lg:pt-3 lg:pb-3.5 lg:text-center ${
                b.earned ? "border-gold-soft bg-gold-soft/45" : "border-line bg-paper"
              }`}
            >
              <Medal icon={b.icon} earned={b.earned} progress={b.now / b.goal} className="h-16 w-[3.2rem] lg:mx-auto lg:h-20 lg:w-16" />
              <span className="min-w-0 flex-1">
                <span className={`block text-sm font-semibold ${b.earned ? "text-ink" : "text-ink-soft"}`}>
                  {b.title}
                  <span className="sr-only">{b.earned ? " (얻음)" : " (아직)"}</span>
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-ink-soft">{b.rule}</span>
                {b.earned ? (
                  <span className="mt-1.5 inline-flex items-center gap-1 text-[0.7rem] font-semibold text-[color-mix(in_oklab,var(--color-gold)_55%,var(--color-ink))]">
                    <svg viewBox="0 0 16 16" className="size-3" aria-hidden>
                      <path d="M3.5 8.4 6.6 11.4 12.5 4.8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    얻었어요
                  </span>
                ) : (
                  <span className="mt-1.5 block text-[0.7rem] font-medium text-ink-soft tabular-nums">
                    {b.id === "grade-complete" ? `${b.now}%` : `${b.now}/${b.goal}`}
                  </span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <ProfileManager />

      <section className={card} aria-labelledby="account-h" id="account">
        <h2 id="account-h" className="mb-2 font-bold text-ink">계정 · 다른 기기에서 이어 하기</h2>
        <AccountPanel />
      </section>

      <SoundSettingsPanel />

      <ThemeSettingsPanel />

      <TutorSettingsPanel />

      <section className={card} aria-labelledby="data-h">
        <h2 id="data-h" className="mb-2 font-bold text-ink">기록 관리{name ? ` · ${name}` : ""}</h2>
        <DataTools />
      </section>

      {entries.length === 0 && (
        <p className="text-center text-sm text-ink-soft">
          아직 기록이 없어요.{" "}
          <Link href="/map" className="font-medium text-brand-deep underline">
            개념 지도
          </Link>
          에서 첫 개념을 골라 보세요.
        </p>
      )}
    </div>
  );
}
