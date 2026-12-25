"use client";
import Link from "@/components/common/Link";
import { useMemo } from "react";
import { CONCEPTS } from "@/content/concepts";
import { GRADES, STRANDS, gradeOf, strandOf } from "@/content/curriculum";
import { READY_IDS } from "@/content/lessons/registry.gen";
import type { GradeId } from "@/content/types";
import { Bone } from "@/components/common/Bones";
import { Md } from "@/components/common/Md";
import { HomeReviewCard } from "@/components/review/HomeReviewCard";
import { pagoPick, type PagoPick } from "@/components/map/pagoPick";
import { STRAND_CLASS } from "@/components/map/strandStyle";
import { contentGrade, currentGrade, useActiveProfile } from "@/lib/progress/profiles";
import { streakOf, useProgress, useProgressReady, type ConceptProgress } from "@/lib/progress/store";
import { recommend } from "@/lib/recommend";
import { todayKey } from "@/lib/review/dates";
import { josa } from "@/widgets/kit/format";
import { ArrowRightIcon } from "../icons";
import { StrandGlyph } from "../StrandGlyph";
import { PagoHero } from "./PagoBubble";
import { RecentCards } from "./RecentCards";
import { wellModel, type WellModel } from "./well";
import { useTutorConnected } from "@/lib/tutor/settings";

const READY = new Set(READY_IDS);
/** 낱말 잇기표(U+2060): 닫는 따옴표와 조사 사이에서 줄이 바뀌지 않게 */
const WJ = "\u2060";

export function HomeView() {
  const ready = useProgressReady();
  const concepts = useProgress((s) => s.concepts);
  const xp = useProgress((s) => s.xp);
  const days = useProgress((s) => s.days);
  const profile = useActiveProfile();
  const grade = profile ? contentGrade(currentGrade(profile)) : undefined;

  if (!ready) return <Opening />;
  const returning = Object.keys(concepts).length > 0 || xp > 0;
  return returning ? (
    <Returning concepts={concepts} days={days} name={profile?.name} grade={grade} />
  ) : (
    <Welcome grade={grade} />
  );
}

/** 기록을 읽기 전. 처음 온 학생인지 다시 온 학생인지 아직 몰라서, 어느 쪽이든 맞는 틀(파고·말풍선·우물 자리)만 그린다 */
function Opening() {
  return (
    <div className="min-h-[70vh]" role="status" aria-busy="true">
      <PagoHero model={null} caption={"\u00a0"}>
        <p className="text-sm text-ink-soft">우물 뚜껑을 여는 중이에요…</p>
        <div className="mt-3 space-y-3" aria-hidden>
          <Bone className="h-8 w-11/12" />
          <Bone className="h-8 w-3/5" />
          <Bone className="h-5 w-4/5" />
        </div>
        <div className="mt-14 flex gap-2" aria-hidden>
          <Bone className="h-12 w-36 rounded-full" />
          <Bone className="h-12 w-28 rounded-full" />
        </div>
      </PagoHero>
    </div>
  );
}

/** 우물 그림 아래 한 줄 */
function wellCaption(m: WellModel, fresh: boolean) {
  const g = GRADES[m.layer].short;
  if (m.bottom) return `바닥까지 다 팠어요 · 익힌 개념 ${m.mastered}개`;
  if (fresh) return `${g} 층부터 파 내려가요`;
  return `${g} 층을 파고 있어요 · 익힌 개념 ${m.mastered}개`;
}

const primaryBtn =
  "inline-flex h-12 items-center gap-2 rounded-full bg-brand px-5 font-semibold text-surface shadow-card hover:bg-brand-deep sm:px-6";
const secondaryBtn =
  "inline-flex h-12 items-center rounded-full border border-line bg-surface px-4 font-semibold text-ink hover:bg-sunken sm:px-5";

/* ───────── 처음 온 아이 ───────── */

function Welcome({ grade }: { grade?: GradeId }) {
  const tutorConnected = useTutorConnected();
  const model = useMemo(() => wellModel(CONCEPTS, {}, grade), [grade]);
  const pick = pagoPick(CONCEPTS, {}, READY, grade);
  const start = pick?.concept;
  const firstE6 = CONCEPTS.find((c) => c.grade === "e6");
  const startHref = start ? `/concept/${start.id}` : firstE6 ? `/map?c=${firstE6.id}` : "/map";
  return (
    <div className="flex flex-col gap-12 sm:gap-16">
      <PagoHero model={model} caption={wellCaption(model, true)} pose="cheer">
        <p className="text-sm font-semibold text-brand-deep">안녕하세요, 길잡이 파고예요.</p>
        <h1 className="mt-2 text-[1.85rem] leading-[1.25] font-bold tracking-tight text-ink sm:text-[2.3rem]">
          모르는 것을
          <br />
          바닥이 보일 때까지
          <br />
          <span className="text-brand-deep">파고들어요.</span>
        </h1>
        <p className="mt-4 max-w-md leading-relaxed text-ink-soft">
          초6부터 고3까지 6년 동안 함께 파 내려가요. 공식을 외우기 전에 먼저 그림을 만져 보고, 막히면 &ldquo;왜?&rdquo;를 눌러 한 층 아래로 내려가면 돼요.
        </p>
        <div className="mt-6 flex flex-wrap gap-2 sm:gap-2.5">
          <Link href={startHref} className={primaryBtn}>
            {start ? (
              <span>
                {start.title}부터
                {/* 좁은 폭에서는 긴 개념 이름이 두 줄이 되므로 뒷말은 화면 낭독에만 남긴다 */}
                <span className="max-[380px]:sr-only"> 시작하기</span>
              </span>
            ) : (
              "시작하기"
            )}
            <ArrowRightIcon />
          </Link>
          <Link href="/map" className={secondaryBtn}>
            개념 지도 둘러보기
          </Link>
        </div>
        {start ? (
          // 첫 개념 이름은 단추에 있으니, 여기서는 그걸 왜 배우는지 한 줄
          start.why && <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft">{start.why}</p>
        ) : (
          <p className="mt-3 text-xs text-ink-soft">첫 레슨을 준비하고 있어요. 그동안 지도에서 우물 속을 먼저 구경해 보세요.</p>
        )}
      </PagoHero>

      <section aria-labelledby="how-h">
        <h2 id="how-h" className="text-lg font-bold text-ink">
          이렇게 배워요
        </h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            ["먼저 만져 봐요", "점을 끌고, 막대를 밀고, 도형을 잘라 봐요. 정의는 그다음이에요."],
            [
              "막히면 아래로",
              tutorConnected
                ? "\"왜?\"를 누르면 더 기초가 되는 개념으로 내려가요. 바닥에는 AI 튜터가 기다려요."
                : "\"왜?\"를 누르면 더 기초가 되는 개념으로 내려가요. 힌트를 다 봐도 막히면 풀이를 같이 봐요.",
            ],
            ["틀려도 괜찮아요", "오답에 벌점은 없어요. 모르는 건 부끄러운 게 아니라, 아래 계단이 비어 있다는 신호예요."],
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
  days,
  name,
  grade,
}: {
  concepts: Record<string, ConceptProgress>;
  days: Record<string, number>;
  name?: string;
  grade?: GradeId;
}) {
  const pick = useMemo(() => pagoPick(CONCEPTS, concepts, READY, grade), [concepts, grade]);
  const recs = useMemo(
    () => recommend(CONCEPTS, concepts, READY, { limit: 3, exclude: pick ? [pick.concept.id] : [], grade }),
    [concepts, pick, grade],
  );
  const model = useMemo(() => wellModel(CONCEPTS, concepts, grade), [concepts, grade]);
  const streak = streakOf(days);
  const didToday = (days[todayKey()] ?? 0) > 0;
  const greeting = `${name ? `${name}, ` : ""}다시 만나서 반가워요.${
    didToday ? " 오늘도 한 층 내려갔어요." : streak > 0 ? ` ${streak}일째 이어 오고 있어요.` : ""
  }`;

  return (
    <div className="flex flex-col gap-10 sm:gap-12">
      <PagoHero
        model={model}
        caption={wellCaption(model, false)}
        mood={pick ? "happy" : "proud"}
        pose={pick ? "point" : "cheer"}
        below={<RecentCards concepts={concepts} />}
      >
        <p className="text-sm text-pretty text-ink-soft">{greeting}</p>
        {pick ? <PickSpeech pick={pick} /> : <AllDoneSpeech />}
      </PagoHero>

      <HomeReviewCard />

      {recs.length > 0 && (
        <section aria-labelledby="rec-h">
          <div className="flex items-center justify-between gap-2">
            <h2 id="rec-h" className="text-lg font-bold text-ink">
              {pick ? "이것도 파 볼 수 있어요" : "오늘의 추천"}
            </h2>
            <Link href="/map" className="-my-2 -mr-1 inline-flex min-h-11 items-center rounded-lg px-1 text-sm font-medium text-brand-deep hover:underline">
              지도에서 고르기
            </Link>
          </div>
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
                    <span className="mt-auto flex items-center justify-between pt-3 text-xs text-ink-soft">
                      {reason}
                      <ArrowRightIcon className="h-4 w-4 text-brand transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <StrandsSection concepts={concepts} />
    </div>
  );
}

/** 파고가 오늘 권하는 개념 */
function PickSpeech({ pick: { concept: c, kind, reason } }: { pick: PagoPick }) {
  const sc = STRAND_CLASS[c.strand];
  const quoted = `‘${c.title}’`;
  const name = quoted + WJ + josa(quoted, "을/를").slice(quoted.length);
  return (
    <>
      <h1 className="mt-2 text-[1.55rem] leading-snug font-bold tracking-tight text-balance text-ink sm:text-[1.85rem]">
        {kind === "continue" ? `${name} 이어서 파 볼까요?` : `오늘은 ${name} 파 볼까요?`}
      </h1>
      <p className="mt-2 leading-relaxed text-ink-soft">{reason}</p>
      <p className={`mt-3 flex flex-wrap items-center gap-x-1.5 text-xs font-semibold ${sc.text}`}>
        <StrandGlyph strand={c.strand} className="h-4 w-4" />
        {strandOf(c.strand).label} · {gradeOf(c.grade).short} · {c.unit}
      </p>
      <div className="mt-5 flex flex-wrap gap-2 sm:gap-2.5">
        <Link href={`/concept/${c.id}`} className={primaryBtn}>
          {kind === "continue" ? "이어서 배우기" : "배우러 가기"}
          <ArrowRightIcon />
        </Link>
        <Link href={`/map?c=${c.id}`} className={secondaryBtn}>
          지도에서 보기
        </Link>
      </div>
    </>
  );
}

/** 열린 레슨을 모두 익혔을 때(또는 아직 레슨이 하나도 없을 때) */
function AllDoneSpeech() {
  const none = READY.size === 0;
  return (
    <>
      <h1 className="mt-2 text-[1.55rem] leading-snug font-bold tracking-tight text-ink sm:text-[1.85rem]">
        {none ? "레슨을 준비하고 있어요." : "열린 레슨을 모두 익혔어요."}
      </h1>
      <p className="mt-2 leading-relaxed text-ink-soft">
        {none ? "곧 열려요. 그동안 지도에서 우물 속을 먼저 구경해 보세요." : "새 레슨이 곧 열려요. 그동안 복습하거나 실험실에서 자유롭게 놀아 봐요."}
      </p>
      <div className="mt-5 flex flex-wrap gap-2 sm:gap-2.5">
        {none ? (
          <Link href="/map" className={primaryBtn}>
            개념 지도 둘러보기
            <ArrowRightIcon />
          </Link>
        ) : (
          <>
            <Link href="/review" className={primaryBtn}>
              복습하러 가기
              <ArrowRightIcon />
            </Link>
            <Link href="/lab" className={secondaryBtn}>
              실험실 가기
            </Link>
          </>
        )}
      </div>
    </>
  );
}

/* ───────── 다섯 갈래 ───────── */

function StrandsSection({ concepts }: { concepts: Record<string, { mastered: boolean }> }) {
  return (
    <section aria-labelledby="strands-h">
      <h2 id="strands-h" className="text-lg font-bold text-ink">
        6년을 관통하는 다섯 갈래
      </h2>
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
              <p className="mt-0.5 text-sm text-ink-soft">{s.blurb}</p>
              <div className="mt-auto pt-3">
                <div className="h-1.5 overflow-hidden rounded-full bg-sunken" aria-hidden>
                  <div className={`h-full rounded-full ${sc.fill}`} style={{ width: `${list.length ? (done / list.length) * 100 : 0}%` }} />
                </div>
                <p className="mt-1 text-xs text-ink-soft">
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
