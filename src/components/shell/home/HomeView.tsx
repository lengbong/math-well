"use client";
import Link from "next/link";
import { useMemo } from "react";
import { CONCEPTS } from "@/content/concepts";
import { GRADES, STRANDS, gradeOf, strandOf } from "@/content/curriculum";
import { READY_IDS } from "@/content/lessons/registry.gen";
import type { StrandId } from "@/content/types";
import { Md } from "@/components/common/Md";
import { HomeReviewCard } from "@/components/review/HomeReviewCard";
import { STRAND_CLASS, nodeClass } from "@/components/map/strandStyle";
import { contentGrade, currentGrade, useActiveProfile } from "@/lib/progress/profiles";
import { levelOf, streakOf, useProgress, useProgressReady } from "@/lib/progress/store";
import { NODE_STATE_LABEL, continueTarget, nodeStateOf, recommend, startingConcept } from "@/lib/recommend";
import { ArrowRightIcon, FlameIcon } from "../icons";
import { StrandGlyph } from "../StrandGlyph";
import { WellSection } from "./WellSection";

const READY = new Set(READY_IDS);

/** 갈래 소개(해요체) */
const BLURB: Record<StrandId, string> = {
  number: "수의 세계를 넓혀 가요",
  algebra: "모르는 것에 이름을 붙여 다뤄요",
  function: "변하는 것들 사이의 규칙을 봐요",
  geometry: "모양과 공간을 재요",
  data: "불확실한 세상을 숫자로 읽어요",
};

export function HomeView() {
  const ready = useProgressReady();
  const concepts = useProgress((s) => s.concepts);
  const xp = useProgress((s) => s.xp);
  const days = useProgress((s) => s.days);

  if (!ready) return <div className="min-h-[70vh]" aria-busy="true" />;
  const returning = Object.keys(concepts).length > 0 || xp > 0;
  return returning ? <Returning concepts={concepts} xp={xp} days={days} /> : <Welcome />;
}

/* ───────── 처음 온 아이 ───────── */

function Welcome() {
  const profile = useActiveProfile();
  const start = startingConcept(CONCEPTS, READY, profile ? contentGrade(currentGrade(profile)) : undefined);
  const firstE6 = CONCEPTS.find((c) => c.grade === "e6");
  const startHref = start ? `/concept/${start.id}` : firstE6 ? `/map?c=${firstE6.id}` : "/map";
  return (
    <div className="flex flex-col gap-12 sm:gap-16">
      <section className="grid items-center gap-8 pt-4 sm:grid-cols-[1.15fr_1fr] sm:pt-10">
        <div>
          <p className="text-sm font-semibold text-brand">초6부터 고3까지, 6년 동안 함께 쓰는 수학</p>
          <h1 className="mt-3 text-[1.9rem] leading-[1.25] font-bold tracking-tight text-ink sm:text-[2.6rem]">
            모르는 것을
            <br />
            바닥이 보일 때까지
            <br />
            <span className="text-brand-deep">파고들어요.</span>
          </h1>
          <p className="mt-4 max-w-md leading-relaxed text-ink-soft">
            수학우물에서는 공식을 외우기 전에 먼저 그림을 만져 봐요. 막히면 &ldquo;왜?&rdquo;를 눌러 한 층 아래로 내려가면 돼요.
            모르는 건 부끄러운 게 아니라, 아래 계단이 비어 있다는 신호예요.
          </p>
          <div className="mt-7 flex flex-wrap gap-2.5">
            <Link
              href={startHref}
              className="flex h-12 items-center gap-2 rounded-xl bg-brand px-6 font-semibold text-white shadow-card hover:bg-brand-deep"
            >
              {start ? `${start.unit === "기초 다지기" ? "기초 다지기" : gradeOf(start.grade).short}부터 시작하기` : "시작하기"}
              <ArrowRightIcon />
            </Link>
            <Link
              href="/map"
              className="flex h-12 items-center rounded-xl border border-line bg-surface px-5 font-semibold text-ink hover:bg-sunken"
            >
              개념 지도 둘러보기
            </Link>
          </div>
          {!start && <p className="mt-3 text-xs text-ink-faint">첫 레슨을 준비하고 있어요. 그동안 지도에서 우물 속을 먼저 구경해 보세요.</p>}
        </div>
        <WellSection className="mx-auto w-full max-w-[18rem] sm:max-w-[20rem]" />
      </section>

      <section aria-labelledby="how-h">
        <h2 id="how-h" className="text-lg font-bold text-ink">이렇게 배워요</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            ["먼저 만져 봐요", "점을 끌고, 막대를 밀고, 도형을 잘라 봐요. 정의는 그다음이에요."],
            ["막히면 아래로", "\"왜?\"를 누르면 더 기초가 되는 개념으로 내려가요. 바닥에는 AI 튜터가 기다려요."],
            ["틀려도 괜찮아요", "오답에 벌점은 없어요. 힌트는 하나씩 열리고, 답은 스스로 찾아요."],
          ].map(([t, d], i) => (
            <li key={t} className="rounded-card border border-line bg-surface p-5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand-deep">{i + 1}</span>
              <h3 className="mt-3 font-semibold text-ink">{t}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <StrandsSection concepts={{}} />
    </div>
  );
}

/* ───────── 다시 온 아이 ───────── */

function Returning({
  concepts,
  xp,
  days,
}: {
  concepts: ReturnType<typeof useProgress.getState>["concepts"];
  xp: number;
  days: Record<string, number>;
}) {
  const profile = useActiveProfile();
  const name = profile?.name;
  const grade = profile ? contentGrade(currentGrade(profile)) : undefined;
  const cont = continueTarget(CONCEPTS, concepts);
  const recs = useMemo(
    () => recommend(CONCEPTS, concepts, READY, { limit: 3, exclude: cont ? [cont.concept.id] : [], grade }),
    [concepts, cont, grade],
  );
  const { level, into, span } = levelOf(xp);
  const streak = streakOf(days);
  const todayKey = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  })();
  const didToday = (days[todayKey] ?? 0) > 0;
  const mastered = Object.values(concepts).filter((c) => c.mastered).length;

  return (
    <div className="flex flex-col gap-10 pt-2 sm:pt-6">
      <section className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="flex flex-col gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink">{name ? `${name}, 다시 만나서 반가워요` : "다시 만나서 반가워요"}</h1>
            <p className="mt-1 text-sm text-ink-soft">
              {didToday
                ? "오늘도 한 걸음 내려갔어요. 조금 더 파 볼까요?"
                : streak > 0
                  ? `${streak}일째 이어 오고 있어요. 오늘 한 단계만 해도 이어져요.`
                  : "오늘 한 단계부터 다시 시작해 봐요."}
            </p>
          </div>
          {cont ? <ContinueCard {...cont} /> : null}
          <HomeReviewCard />
        </div>

        <div className="grid grid-cols-2 gap-3 self-end lg:grid-cols-1">
          <div className="rounded-card border border-line bg-surface p-4">
            <p className="text-xs font-semibold text-ink-faint">레벨</p>
            <p className="mt-1 text-2xl font-bold text-brand-deep">Lv.{level}</p>
            <div
              className="mt-2 h-2 overflow-hidden rounded-full bg-sunken"
              role="progressbar"
              aria-label="다음 레벨까지"
              aria-valuemin={0}
              aria-valuemax={span}
              aria-valuenow={into}
            >
              <div className="h-full rounded-full bg-brand" style={{ width: `${(into / span) * 100}%` }} />
            </div>
            <p className="mt-1.5 text-xs text-ink-soft">
              다음 레벨까지 {span - into} XP · 모은 XP {xp}
            </p>
          </div>
          <div className="rounded-card border border-line bg-surface p-4">
            <p className="text-xs font-semibold text-ink-faint">연속 학습</p>
            <p className={`mt-1 flex items-center gap-1 text-2xl font-bold ${streak ? "text-gold" : "text-ink-faint"}`}>
              <FlameIcon className="h-5 w-5" />
              {streak}일
            </p>
            <p className="mt-1.5 text-xs text-ink-soft">익힌 개념 {mastered}개</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="rec-h">
        <div className="flex items-baseline justify-between gap-2">
          <h2 id="rec-h" className="text-lg font-bold text-ink">오늘의 추천</h2>
          <Link href="/map" className="text-sm font-medium text-brand-deep hover:underline">
            지도에서 고르기
          </Link>
        </div>
        {recs.length ? (
          <ul className="mt-3 grid gap-3 sm:grid-cols-3">
            {recs.map(({ concept: c, reason }) => {
              const sc = STRAND_CLASS[c.strand];
              return (
                <li key={c.id}>
                  <Link
                    href={`/concept/${c.id}`}
                    className="group flex h-full flex-col rounded-card border border-line bg-surface p-4 transition-shadow hover:shadow-card"
                  >
                    <span className={`flex items-center gap-1.5 text-xs font-semibold ${sc.text}`}>
                      <StrandGlyph strand={c.strand} className="h-4 w-4" />
                      {strandOf(c.strand).label} · {gradeOf(c.grade).short}
                    </span>
                    <span className="mt-2 font-semibold text-ink">{c.title}</span>
                    <Md className="mt-1 line-clamp-2 text-sm text-ink-soft">{c.summary}</Md>
                    <span className="mt-auto flex items-center justify-between pt-3 text-xs text-ink-faint">
                      {reason}
                      <ArrowRightIcon className="h-4 w-4 text-brand transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-3 rounded-card border border-dashed border-line px-4 py-6 text-center text-sm text-ink-soft">
            {READY.size ? "지금 열린 레슨은 모두 익혔어요. 새 레슨이 곧 열려요." : "레슨을 준비하고 있어요. 곧 열려요."} 그동안{" "}
            <Link href="/lab" className="font-medium text-brand-deep underline">
              실험실
            </Link>
            에서 자유롭게 놀아 보세요.
          </p>
        )}
      </section>

      <StrandsSection concepts={concepts} />
    </div>
  );
}

function ContinueCard({
  concept: c,
  progress,
}: NonNullable<ReturnType<typeof continueTarget>>) {
  const state = nodeStateOf(c.id, { [c.id]: progress }, READY);
  const sc = STRAND_CLASS[c.strand];
  const href = state === "soon" ? `/map?c=${c.id}` : `/concept/${c.id}`;
  return (
    <Link
      href={href}
      className={`group relative flex items-center gap-4 overflow-hidden rounded-card border border-line bg-surface p-5 shadow-card transition-shadow hover:shadow-card`}
    >
      <span className={`absolute inset-y-0 left-0 w-1.5 ${sc.fill}`} aria-hidden />
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${sc.soft} ${sc.text}`}>
        <StrandGlyph strand={c.strand} className="h-6 w-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-semibold text-ink-faint">
          {progress.mastered ? "최근에 익힌 개념" : "이어서 하기"} · {gradeOf(c.grade).short} {strandOf(c.strand).label}
        </span>
        <span className="mt-0.5 block truncate text-lg font-bold text-ink">{c.title}</span>
        <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-soft">
          <span className={`rounded-full px-2 py-0.5 ${nodeClass(c.strand, state)}`}>{NODE_STATE_LABEL[state]}</span>
          {progress.stepsDone.length > 0 && <span>단계 {progress.stepsDone.length}개</span>}
          {progress.challengesDone.length > 0 && <span>도전 {progress.challengesDone.length}개</span>}
        </span>
      </span>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-white transition-transform group-hover:translate-x-0.5">
        <ArrowRightIcon className="h-5 w-5" />
      </span>
    </Link>
  );
}

/* ───────── 다섯 갈래 ───────── */

function StrandsSection({ concepts }: { concepts: Record<string, { mastered: boolean }> }) {
  return (
    <section aria-labelledby="strands-h">
      <h2 id="strands-h" className="text-lg font-bold text-ink">6년을 관통하는 다섯 갈래</h2>
      <p className="mt-1 text-sm text-ink-soft">
        초6의 분수가 고3의 적분까지 이어져요. 지도에서는 갈래마다 한 줄로, {GRADES[0].short}부터 {GRADES[GRADES.length - 1].short}
        까지 깊어져요.
      </p>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {STRANDS.map((s) => {
          const list = CONCEPTS.filter((c) => c.strand === s.id);
          const done = list.filter((c) => concepts[c.id]?.mastered).length;
          const sc = STRAND_CLASS[s.id];
          return (
            <li key={s.id} className="flex flex-col rounded-card border border-line bg-surface p-4">
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${sc.soft} ${sc.text}`}>
                <StrandGlyph strand={s.id} />
              </span>
              <h3 className="mt-3 font-semibold text-ink">{s.label}</h3>
              <p className="mt-0.5 text-sm text-ink-soft">{BLURB[s.id]}</p>
              <div className="mt-auto pt-3">
                <div className="h-1.5 overflow-hidden rounded-full bg-sunken" aria-hidden>
                  <div className={`h-full rounded-full ${sc.fill}`} style={{ width: `${list.length ? (done / list.length) * 100 : 0}%` }} />
                </div>
                <p className="mt-1 text-xs text-ink-faint">
                  개념 {list.length}개{done ? ` 중 ${done}개 익힘` : ""}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
