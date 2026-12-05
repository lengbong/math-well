"use client";
/**
 * "선생님과 함께" 수업의 화상 패널.
 *   · 데스크톱(lg 이상): 튜터 자리(오른쪽)에 붙는 패널 — 화상 · 자막 · 단추 · 질문 칸
 *   · 휴대폰·태블릿: 아래 탭 바 위에 붙는 작은 화상 + 자막 + 단추(질문 칸은 눌러서 연다)
 * 3D 장면은 이 패널이 열릴 때만 내려받는다(next/dynamic). WebGL이 안 되는 기기는 그림 대신 이름표를 보인다.
 */
import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Md } from "@/components/common/Md";
import { useTeacherStage } from "@/components/teacher3d/store";
import { TUTOR_LIMITS } from "@/lib/tutor/protocol";
import { useTutorSettings } from "@/lib/tutor/settings";
import type { SessionSnapshot } from "./session";
import type { TeacherClass } from "./useTeacherClass";
import { setTeacherMuted, useTeacherMuted } from "./voice";

const TeacherScene = dynamic(() => import("@/components/teacher3d/TeacherScene"), {
  ssr: false,
  loading: () => <div className="size-full animate-pulse bg-sunken" />,
});

export interface TeacherPanelProps {
  teacher: TeacherClass;
  /** 레슨의 단계 수(마지막 단계 안내에 쓴다) */
  stepCount: number;
}

/* ───────── 지금 무엇을 하면 되는지 ───────── */

function statusOf(snap: SessionSnapshot, teacher: TeacherClass, stepCount: number): string {
  const { ai, cls } = snap;
  if (ai.status === "thinking") return "선생님이 생각하는 중…";
  if (ai.status === "answering") return "선생님이 답하는 중";
  if (ai.status === "done" || ai.status === "error") return "다 들었으면 '수업 이어 가기'를 눌러요.";
  const view = teacher.view;
  if (!view) return "";
  if (view.waitingFor === "done") return cls.phase === "speaking" ? "오늘 배운 것을 정리하는 중" : "도전 과제를 풀어 보세요. 궁금한 건 언제든 물어봐요.";
  if (cls.phase === "speaking") return "선생님이 설명하는 중";
  switch (view.waitingFor) {
    case "touch":
      return "노란 테두리 안의 그림을 직접 만져 보세요.";
    case "solve":
      return "문제를 풀어 보세요. 막히면 '막혔어요'를 눌러요.";
    case "next-step":
      return view.step === stepCount - 1 ? "준비되면 '단계 모두 마치기'를 눌러요." : "준비되면 '다음 단계'를 눌러요.";
    default:
      return "'계속'을 누르면 이어서 설명해요.";
  }
}

/** 앞으로 넘기는 단추의 글(없으면 단추를 숨긴다 — 단계 끝은 레슨의 '다음 단계'로만 넘어간다) */
function forwardLabel(snap: SessionSnapshot, teacher: TeacherClass): string | null {
  const view = teacher.view;
  if (!view || view.waitingFor === "done" || view.waitingFor === "next-step") return null;
  if (view.waitingFor === "touch" || view.waitingFor === "solve") return "건너뛰기";
  return snap.cls.phase === "speaking" ? "다음" : "계속";
}

const aiActive = (snap: SessionSnapshot) => snap.ai.status !== "idle";

/** 3D 선생님이 말하는 중인지(화상 위 표시) */
const useSpeaking = () => useTeacherStage((s) => s.speaking);

/* ───────── 화상 ───────── */

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function TeacherVideo({ board, speaking, className }: { board: string[]; speaking: boolean; className?: string }) {
  const fallback = (
    <div className="grid size-full place-items-center bg-brand-soft p-2 text-center text-xs text-brand-deep">
      이 기기에서는 3D 화면을 그릴 수 없어요. 자막으로 함께해요.
    </div>
  );
  return (
    <div className={`relative overflow-hidden bg-sunken ${className ?? ""}`}>
      <SceneBoundary fallback={fallback}>
        <TeacherScene board={board} />
      </SceneBoundary>
      {speaking && (
        <span className="pointer-events-none absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-ink/70 px-2 py-0.5 text-[0.7rem] text-surface">
          <span className="size-1.5 rounded-full bg-good" aria-hidden />
          말하는 중
        </span>
      )}
    </div>
  );
}

/* ───────── 자막 ───────── */

function Caption({ snap, conceptId, className }: { snap: SessionSnapshot; conceptId: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reading = useTeacherStage((s) => s.line);
  const { ai, cls } = snap;
  const showAi = aiActive(snap);
  const key = showAi ? `ai:${ai.question}` : cls.caption.map((l) => l.md).join("\n");

  // 자막 상자 안에서만 움직인다(페이지는 그대로). 새 말이면 맨 위부터
  useEffect(() => {
    ref.current?.scrollTo({ top: 0 });
  }, [key]);
  // 읽는 줄이 보이게 — 다 읽고 기다리면 마지막 줄(지금 할 일)까지
  useEffect(() => {
    const box = ref.current;
    if (!box || showAi) return;
    const target = reading >= 0 ? box.querySelector<HTMLElement>(`[data-line="${reading}"]`) : null;
    if (target) {
      const top = target.offsetTop;
      if (top < box.scrollTop || top + target.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTo({ top: Math.max(0, top - 4), behavior: "smooth" });
      return;
    }
    if (cls.phase !== "speaking") box.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
  }, [key, reading, showAi, cls.phase]);

  return (
    <div ref={ref} className={`relative overflow-y-auto overscroll-contain ${className ?? ""}`} aria-live="polite">
      {showAi ? (
        <div className="space-y-2">
          <p className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-md bg-brand-soft px-3 py-1.5 text-sm text-brand-deep">{ai.question}</p>
          {ai.status === "thinking" ? (
            <p className="text-sm text-ink-soft">생각하는 중…</p>
          ) : (
            <Md className={`text-[0.95rem] leading-relaxed ${ai.status === "error" ? "text-bad" : "text-ink"}`}>{ai.text || " "}</Md>
          )}
          {ai.status !== "thinking" && ai.status !== "error" && <p className="text-xs text-ink-faint">AI가 만든 답이에요. 틀릴 수 있으니 레슨 설명과 견주어 보세요.</p>}
        </div>
      ) : (
        <div className="space-y-1.5 text-[0.95rem] leading-relaxed">
          {cls.caption.map((l, i) => (
            <div key={i} data-line={i} className={`transition-colors ${reading < 0 || reading === i ? "text-ink" : "text-ink-faint"}`}>
              <Md linkFrom={conceptId}>{l.md}</Md>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ───────── 단추 ───────── */

const BTN_BASE =
  "inline-flex items-center justify-center gap-1 rounded-full text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-40";
const BTN = `${BTN_BASE} min-h-11 px-3`;
const BTN_SOFT = `${BTN} bg-sunken text-ink hover:bg-line`;
const BTN_MAIN = `${BTN} bg-brand text-surface hover:bg-brand-deep`;

function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className="size-5" aria-hidden>
      <path d="M3 8h3l4-3.5v11L6 12H3z" fill="currentColor" />
      {muted ? (
        <path d="M13 7.5l4 5m0-5l-4 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      ) : (
        <path d="M13 7a4 4 0 0 1 0 6m2-8.5a7 7 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      )}
    </svg>
  );
}

function MuteButton({ className, ghost }: { className?: string; ghost?: boolean }) {
  const muted = useTeacherMuted();
  return (
    <button
      type="button"
      className={`${BTN_BASE} px-2.5 text-ink ${ghost ? "min-h-9 hover:bg-sunken" : "min-h-11 bg-sunken hover:bg-line"} ${className ?? ""}`}
      onClick={() => setTeacherMuted(!muted)}
      aria-pressed={muted}
      aria-label={muted ? "선생님 소리 켜기" : "선생님 소리 끄기"}
      title={muted ? "소리 켜기" : "소리 끄기"}
    >
      <SpeakerIcon muted={muted} />
    </button>
  );
}

function Controls({ teacher, snap, onAsk, mute = true }: { teacher: TeacherClass; snap: SessionSnapshot; onAsk?: () => void; mute?: boolean }) {
  const session = teacher.session!;
  const forward = forwardLabel(snap, teacher);
  const busy = snap.ai.status === "thinking" || snap.ai.status === "answering";
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {aiActive(snap) ? (
        <button type="button" className={BTN_MAIN} onClick={() => session.backToClass()}>
          {busy ? "그만 듣고 수업으로" : "수업 이어 가기"}
        </button>
      ) : (
        <>
          {forward && (
            <button type="button" className={BTN_MAIN} onClick={() => teacher.send({ t: "continue" })}>
              {forward} ▶
            </button>
          )}
          <button type="button" className={BTN_SOFT} onClick={() => teacher.send({ t: "replay" })}>
            다시 듣기
          </button>
        </>
      )}
      <button type="button" className={BTN_SOFT} onClick={() => session.stuck()} disabled={busy}>
        막혔어요
      </button>
      {onAsk && (
        <button type="button" className={BTN_SOFT} onClick={onAsk}>
          질문
        </button>
      )}
      {mute && <MuteButton className="ml-auto" />}
    </div>
  );
}

/* ───────── 질문 칸 ───────── */

function AskBox({ teacher, autoFocus, onSent }: { teacher: TeacherClass; autoFocus?: boolean; onSent?: () => void }) {
  const settings = useTutorSettings();
  const canAsk = !!settings || !!process.env.NEXT_PUBLIC_TUTOR_URL;
  const [text, setText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  // 아래에 붙은 칸이라 초점을 줄 때 페이지를 움직이지 않는다
  useEffect(() => {
    if (autoFocus) inputRef.current?.focus({ preventScroll: true });
  }, [autoFocus]);
  if (!canAsk) {
    return <p className="text-xs text-ink-faint">선생님에게 질문하기는 부모님이 설정에서 AI 튜터를 켜면 쓸 수 있어요. &lsquo;막혔어요&rsquo;는 지금도 돼요.</p>;
  }
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = text.trim();
    if (!q) return;
    void teacher.session?.ask(q);
    setText("");
    onSent?.();
  };
  return (
    <form onSubmit={submit} className="flex items-center gap-1.5">
      <label className="sr-only" htmlFor="teacher-ask">
        선생님에게 질문하기
      </label>
      <input
        id="teacher-ask"
        ref={inputRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={TUTOR_LIMITS.userChars}
        autoComplete="off"
        placeholder="선생님에게 묻기"
        className="min-h-11 min-w-0 flex-1 rounded-full border border-line bg-surface px-4 text-[16px] text-ink placeholder:text-ink-faint focus:border-brand focus:outline-none"
      />
      <button type="submit" className={BTN_MAIN} disabled={!text.trim()}>
        묻기
      </button>
    </form>
  );
}

function VoiceNote({ teacher, compact }: { teacher: TeacherClass; compact?: boolean }) {
  const status = teacher.session?.voiceStatus;
  if (status !== "no-voice" && status !== "unsupported") return null;
  if (compact) return <p className="text-[0.7rem] text-ink-faint">한국어 목소리가 없는 기기라 자막으로 진행해요.</p>;
  return <p className="rounded-lg bg-gold-soft px-3 py-1.5 text-xs text-ink">이 기기에서는 한국어 목소리를 찾지 못했어요. 자막을 읽으며 따라와 주세요.</p>;
}

function Credits() {
  return (
    <p className="text-[0.7rem] leading-snug text-ink-faint">
      3D 인물: Microsoft Rocketbox(MIT) · 바닥·벽·화분·조명: Poly Haven(CC0) · 목소리: 이 기기의 음성
    </p>
  );
}

/* ───────── 데스크톱: 옆 패널 ───────── */

export function TeacherAside({ teacher, stepCount, conceptId }: TeacherPanelProps & { conceptId: string }) {
  const snap = teacher.snap;
  const speaking = useSpeaking();
  if (!snap) return null;
  return (
    <aside
      aria-label="선생님과 함께"
      data-teacher-panel
      className="sticky top-20 flex h-[calc(100dvh-6rem)] w-[min(400px,34vw)] shrink-0 flex-col overflow-hidden rounded-card border border-line bg-surface shadow-card"
    >
      <div className="flex items-center justify-between gap-2 px-4 py-2.5">
        <p className="text-sm font-semibold text-ink">선생님과 함께</p>
        <button type="button" onClick={teacher.end} className="min-h-11 rounded-full px-3 text-sm text-ink-soft hover:bg-sunken focus-visible:outline-2 focus-visible:outline-brand">
          수업 끝내기
        </button>
      </div>
      <TeacherVideo board={teacher.board} speaking={speaking} className="aspect-video w-full shrink-0" />
      <div className="flex min-h-0 flex-1 flex-col gap-3 px-4 pt-3 pb-4">
        <Caption snap={snap} conceptId={conceptId} className="min-h-0 flex-1" />
        <p className="text-xs font-medium text-brand-deep" role="status">
          {statusOf(snap, teacher, stepCount)}
        </p>
        <VoiceNote teacher={teacher} />
        <Controls teacher={teacher} snap={snap} />
        <AskBox teacher={teacher} />
        <Credits />
      </div>
    </aside>
  );
}

/* ───────── 휴대폰·태블릿: 아래에 붙는 화상 ───────── */

export function TeacherDock({ teacher, stepCount, conceptId }: TeacherPanelProps & { conceptId: string }) {
  const snap = teacher.snap;
  const speaking = useSpeaking();
  const [asking, setAsking] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  // 레슨이 맨 아래까지 가려지지 않게 높이를 알린다(--teacher-dock-h)
  const shown = !!snap;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    const ro = new ResizeObserver(() => root.style.setProperty("--teacher-dock-h", `${el.offsetHeight}px`));
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--teacher-dock-h");
    };
  }, [shown]);
  if (!snap) return null;
  return (
    <div
      ref={ref}
      role="region"
      aria-label="선생님과 함께"
      data-teacher-panel
      className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-40 border-t border-line bg-surface/97 px-3 pt-2.5 pb-2.5 shadow-[0_-4px_16px_rgb(31_42_55/0.08)] backdrop-blur sm:bottom-0 sm:pb-[max(0.625rem,env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto max-w-3xl">
        <div className="flex gap-3">
          <TeacherVideo board={teacher.board} speaking={speaking} className="aspect-[4/3] w-28 shrink-0 self-start rounded-xl sm:w-36" />
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex items-start justify-between gap-1">
              <p className="pt-0.5 text-xs font-medium text-brand-deep" role="status">
                {statusOf(snap, teacher, stepCount)}
              </p>
              <div className="-mt-1.5 -mr-1 flex shrink-0 items-center">
                <MuteButton ghost />
                <button type="button" onClick={teacher.end} className="min-h-9 rounded-full px-2 text-xs text-ink-soft hover:bg-sunken focus-visible:outline-2 focus-visible:outline-brand">
                  끝내기
                </button>
              </div>
            </div>
            <Caption snap={snap} conceptId={conceptId} className="max-h-24 sm:max-h-28" />
          </div>
        </div>
        <div className="mt-2 space-y-1.5">
          <Controls teacher={teacher} snap={snap} onAsk={() => setAsking((a) => !a)} mute={false} />
          {asking && <AskBox teacher={teacher} autoFocus onSent={() => setAsking(false)} />}
          <VoiceNote teacher={teacher} compact />
        </div>
      </div>
    </div>
  );
}
