"use client";
/**
 * 레벨이 오르면 화면 위쪽에 잠깐 뜨는 축하 — 파고가 기뻐하며 새 레벨을 보여 준다.
 * 같은 자리에 개념을 익힌 순간의 알림도 뜬다(익힘 구역은 페이지 맨 아래라 그 순간 화면 밖이다).
 * 익힘 알림에는 도감 보기·다음 개념 단추가 있고(그 단추만 누를 수 있다), 함께 오른 레벨을 같이 적는다.
 * - 알아채는 것은 SoundBridge(기록을 지켜보는 곳은 거기 하나)이고, 여기는 useCelebration을 그리기만 한다.
 * - 입력을 막지 않는다: 알림 위를 눌러도 아래 화면이 눌리고, 닫기 단추만 누를 수 있다. 초점도 옮기지 않는다.
 * - 몇 초 뒤 저절로 사라진다(닫기 단추에 마우스나 초점이 있으면 기다린다). Esc로도 닫힌다.
 * - 화면 읽기 프로그램에는 늘 있는 aria-live="polite" 칸으로 한 번 읽힌다.
 * - 움직임 줄이기를 켜 두면 뛰거나 반짝이지 않고 그냥 나타난다.
 */
import { useEffect, useRef, useState } from "react";
import Link from "@/components/common/Link";
import { usePathname } from "next/navigation";
import {
  dismissLevelUp,
  dismissMastery,
  LEVEL_UP_SHOW_MS,
  MASTERY_SHOW_MS,
  useCelebration,
  type LevelUpNote,
  type MasteryNote,
} from "@/lib/celebrate";
import { XP } from "@/lib/progress/store";
import { Pago } from "@/story/Pago";
import { josa } from "@/widgets/kit/format";
import { CloseIcon } from "./icons";

/** 파고의 한마디(가르치지 않고 기뻐하기만) — 레벨마다 돌아가며 */
const CHEERS = ["한 삽 한 삽이 모였어요!", "꾸준히 파 온 덕분이에요!", "오늘도 힘차게 팠어요!"] as const;

export function LevelUpCelebration() {
  const note = useCelebration((s) => s.levelUp);
  const mastery = useCelebration((s) => s.mastery);
  return (
    <>
      <CelebrationStyles />
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {mastery && !mastery.leaving
          ? `개념을 익혔어요: ${mastery.title}.${mastery.hasCard ? " 한 장 정리 카드가 도감에 모였어요." : ""}${
              mastery.level ? ` 레벨도 올라 이제 레벨 ${josa(mastery.level, "이에요/예요")}.` : ""
            }`
          : note && !note.leaving
            ? `레벨이 올랐어요. 이제 레벨 ${josa(note.level, "이에요/예요")}.`
            : ""}
      </div>
      {mastery ? <MasteryToast key={mastery.seq} note={mastery} /> : note && <Toast key={note.seq} note={note} />}
    </>
  );
}

/** 익힘 알림. 몸통은 아래 화면을 막지 않고, 단추와 닫기만 누를 수 있다 */
function MasteryToast({ note }: { note: MasteryNote }) {
  const [held, setHeld] = useState(false);
  const { seq, leaving } = note;
  const pathname = usePathname();
  const startPath = useRef(pathname);

  useEffect(() => {
    if (leaving || held) return;
    const t = setTimeout(() => dismissMastery(seq), MASTERY_SHOW_MS);
    return () => clearTimeout(t);
  }, [seq, leaving, held]);

  // 다른 화면으로 가면 거둔다
  useEffect(() => {
    if (pathname !== startPath.current) dismissMastery(seq);
  }, [pathname, seq]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (document.querySelector("dialog[open], [aria-modal='true']")) return;
      dismissMastery(seq);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [seq]);

  const hold = {
    onPointerEnter: () => setHeld(true),
    onPointerLeave: () => setHeld(false),
    onFocus: () => setHeld(true),
    onBlur: () => setHeld(false),
  };
  const btn =
    "pointer-events-auto inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[4.25rem] z-50" data-mastery-toast>
      <div className="mx-auto flex max-w-6xl justify-center px-4 sm:justify-end sm:px-6">
        <div data-leaving={leaving || undefined} className="mw-lvl relative w-full max-w-sm rounded-card border border-good bg-surface py-3 pr-12 pl-3 shadow-card">
          <div className="flex items-center gap-3">
            <div aria-hidden className="relative size-16 shrink-0 rounded-full bg-good-soft">
              <Pago mood="proud" pose="cheer" size={64} className="mw-lvl-hop" />
              <Sparkles />
            </div>
            <div aria-hidden className="min-w-0">
              <p className="text-xs font-semibold text-good-deep">
                개념을 익혔어요 · +{XP.master} XP{note.level ? ` · Lv.${note.level}` : ""}
              </p>
              <p className="truncate text-xl leading-tight font-bold text-ink">{note.title}</p>
              <p className="mt-0.5 text-sm text-ink-soft">{note.hasCard ? "한 장 정리 카드가 도감에 모였어요." : "우물 하나를 바닥까지 팠어요."}</p>
            </div>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {note.hasCard && (
              <Link
                href={`/cards/#${note.conceptId}`}
                onClick={() => dismissMastery(seq)}
                {...hold}
                className={`${btn} border border-line bg-surface text-ink hover:border-brand hover:text-brand-deep`}
              >
                도감 보기
              </Link>
            )}
            {note.next ? (
              <Link
                href={`/concept/${note.next.id}`}
                onClick={() => dismissMastery(seq)}
                {...hold}
                className={`${btn} min-w-0 bg-brand text-surface hover:bg-brand-deep`}
              >
                <span className="truncate">다음: {note.next.title}</span>
                <span aria-hidden>→</span>
              </Link>
            ) : (
              <Link
                href={`/map?c=${encodeURIComponent(note.conceptId)}`}
                onClick={() => dismissMastery(seq)}
                {...hold}
                className={`${btn} bg-brand text-surface hover:bg-brand-deep`}
              >
                지도 보기
              </Link>
            )}
          </div>
          <button
            type="button"
            aria-label="익힘 알림 닫기"
            onClick={() => dismissMastery(seq)}
            {...hold}
            className="pointer-events-auto absolute top-1.5 right-1.5 inline-flex size-9 items-center justify-center rounded-lg text-ink-faint transition-colors hover:bg-sunken hover:text-ink pointer-coarse:size-11"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function Toast({ note }: { note: LevelUpNote }) {
  // 닫기 단추에 마우스가 있거나 초점이 있으면 저절로 닫히지 않는다
  const [held, setHeld] = useState(false);
  const { seq, leaving } = note;

  useEffect(() => {
    if (leaving || held) return;
    const t = setTimeout(() => dismissLevelUp(seq), LEVEL_UP_SHOW_MS);
    return () => clearTimeout(t);
  }, [seq, leaving, held]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      // 대화상자가 열려 있으면 Esc는 그쪽 몫
      if (document.querySelector("dialog[open], [aria-modal='true']")) return;
      dismissLevelUp(seq);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [seq]);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[4.25rem] z-50">
      <div className="mx-auto flex max-w-6xl justify-center px-4 sm:justify-end sm:px-6">
        <div
          data-leaving={leaving || undefined}
          className="mw-lvl relative flex w-full max-w-sm items-center gap-3 rounded-card border border-gold/40 bg-surface py-3 pr-12 pl-3 shadow-card"
        >
          <div aria-hidden className="relative size-16 shrink-0 rounded-full bg-gold-soft">
            <Pago mood="proud" pose="cheer" size={64} className="mw-lvl-hop" />
            <Sparkles />
          </div>
          <div aria-hidden className="min-w-0">
            <p className="text-xs font-semibold text-ink-soft">레벨이 올랐어요</p>
            <p className="text-3xl leading-tight font-bold text-brand-deep">Lv.{note.level}</p>
            <p className="mt-0.5 text-sm text-ink-soft">{CHEERS[note.level % CHEERS.length]}</p>
          </div>
          <button
            type="button"
            aria-label="레벨 업 알림 닫기"
            onClick={() => dismissLevelUp(seq)}
            onPointerEnter={() => setHeld(true)}
            onPointerLeave={() => setHeld(false)}
            onFocus={() => setHeld(true)}
            onBlur={() => setHeld(false)}
            className="pointer-events-auto absolute top-1.5 right-1.5 inline-flex size-9 items-center justify-center rounded-lg text-ink-faint transition-colors hover:bg-sunken hover:text-ink pointer-coarse:size-11"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

/** 파고 둘레에서 잠깐 반짝이는 별(움직임 줄이기면 그리지 않는다) */
function Sparkles() {
  const stars = [
    { x: 7, y: 15, r: 5, c: "text-gold", d: 0.1 },
    { x: 69, y: 9, r: 4, c: "text-brand", d: 0.35 },
    { x: 72, y: 50, r: 5.5, c: "text-gold", d: 0.55 },
    { x: 4, y: 56, r: 3.5, c: "text-brand", d: 0.75 },
  ];
  return (
    <svg viewBox="0 0 76 76" className="mw-lvl-sparks pointer-events-none absolute -inset-1.5 h-[76px] w-[76px]" focusable="false">
      {stars.map((s) => {
        const k = s.r * 0.32;
        return (
          <path
            key={`${s.x}-${s.y}`}
            className={`mw-lvl-spark ${s.c}`}
            style={{ animationDelay: `${s.d}s` }}
            fill="currentColor"
            d={`M${s.x} ${s.y - s.r}Q${s.x + k} ${s.y - k} ${s.x + s.r} ${s.y}Q${s.x + k} ${s.y + k} ${s.x} ${s.y + s.r}Q${s.x - k} ${s.y + k} ${s.x - s.r} ${s.y}Q${s.x - k} ${s.y - k} ${s.x} ${s.y - s.r}Z`}
          />
        );
      })}
    </svg>
  );
}

const CSS = `
@keyframes mw-lvl-in { from { opacity: 0; transform: translateY(-10px) scale(.96) } to { opacity: 1; transform: none } }
@keyframes mw-lvl-out { from { opacity: 1; transform: none } to { opacity: 0; transform: translateY(-8px) } }
@keyframes mw-lvl-hop { 0%, 100% { transform: none } 30% { transform: translateY(-8px) } 52% { transform: none } 68% { transform: translateY(-3px) } 82% { transform: none } }
@keyframes mw-lvl-spark { 0% { opacity: 0; transform: scale(.2) rotate(0deg) } 35% { opacity: 1; transform: scale(1) rotate(45deg) } 100% { opacity: 0; transform: scale(.5) rotate(90deg) } }
.mw-lvl { animation: mw-lvl-in .32s cubic-bezier(.2,.8,.2,1) both }
.mw-lvl[data-leaving] { animation: mw-lvl-out .22s ease-in both }
.mw-lvl-hop { animation: mw-lvl-hop 1.1s ease-out .2s 2 both }
.mw-lvl-spark { opacity: 0; transform-box: fill-box; transform-origin: center; animation: mw-lvl-spark 1.3s ease-out 2 both }
@media (prefers-reduced-motion: reduce) {
  .mw-lvl, .mw-lvl-hop { animation: none }
  .mw-lvl[data-leaving] { animation: none; opacity: 0 }
  .mw-lvl-sparks { display: none }
}
`;

function CelebrationStyles() {
  return (
    <style href="mathwell-level-up" precedence="default">
      {CSS}
    </style>
  );
}
