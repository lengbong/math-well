"use client";
/**
 * 손님(공유받은 레슨 링크로 처음 온 학생)에게 이름과 학년을 묻는 창.
 * 레슨을 먼저 보여 주고, 첫 단계를 마쳐 기록이 생겼을 때 묻는다. [나중에]를 누르면 개념을 익혔을 때 한 번 더 묻는다.
 * 정하면 새로 고침 없이 그 자리에서 이어진다(phase는 그대로라 레슨이 다시 그려지지 않는다).
 */
import { useEffect, useRef } from "react";
import { useIsGuest, useProfiles, type AskReason } from "@/lib/progress/profiles";
import { isFromElsewhere, useProgress } from "@/lib/progress/store";
import { tabStore, useStorageProblem } from "@/lib/progress/storage";
import { Pago } from "@/story/Pago";
import { ProfileForm, type ProfileInput } from "./ProfileForm";

/** 이 탭에서 첫 단계 뒤에 물어봤는지 */
const ASKED_KEY = "mathwell:asked-name";
/** 다음 단계로 넘어가는 움직임(개념을 익혔을 때는 축하 알림)을 먼저 보여 주고 묻는다 */
const WAIT_MS: Record<AskReason, number> = { step: 900, master: 2500, self: 0 };

const TITLE: Record<AskReason, string> = {
  step: "첫 단계를 마쳤어요! 이름을 알려 줄래요?",
  master: "개념 하나를 익혔어요! 이름을 알려 줄래요?",
  self: "이름과 학년을 알려 주세요",
};

export function GuestRegister() {
  const asking = useProfiles((s) => s.asking);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsub = useProgress.subscribe((s, prev) => {
      // 저장이 안 되는 브라우저에서는 이름을 정해도 남지 않으니 먼저 묻지 않는다(머리줄 단추로는 정할 수 있다)
      if (isFromElsewhere() || useStorageProblem.getState().problem) return;
      let why: AskReason | null = null;
      for (const [id, c] of Object.entries(s.concepts)) {
        const was = prev.concepts[id];
        if (c === was) continue;
        if (c.mastered && !was?.mastered) why = "master";
        else if (c.stepsDone.length > (was?.stepsDone.length ?? 0) && !tabStore.get(ASKED_KEY)) why ??= "step";
      }
      if (!why) return;
      const reason = why;
      clearTimeout(timer);
      timer = setTimeout(() => {
        // 다른 창을 보고 있거나 선생님이 설명하는 중이면 끼어들지 않는다
        if (document.querySelector("dialog[open], [data-teacher-panel]")) return;
        tabStore.set(ASKED_KEY, "1");
        useProfiles.getState().setAsking(reason);
      }, WAIT_MS[reason]);
    });
    return () => {
      unsub();
      clearTimeout(timer);
    };
  }, []);

  return asking && <AskDialog why={asking} />;
}

function AskDialog({ why }: { why: AskReason }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d || d.open) return;
    d.showModal();
    // 이름 칸에 바로 초점을 주면 휴대폰에서 자판이 갑자기 올라온다. 먼저 무엇을 묻는지 읽게 한다.
    titleRef.current?.focus();
  }, []);

  const register = async (v: ProfileInput) => {
    // 창을 먼저 닫아야 초점이 보던 자리(다음 단계 제목)로 돌아간다
    ref.current?.close();
    const { add, choose } = useProfiles.getState();
    await choose((await add(v)).id);
    if (document.activeElement === document.body) document.getElementById("main")?.focus({ preventScroll: true });
  };

  return (
    <dialog
      ref={ref}
      onClose={() => useProfiles.getState().setAsking(null)}
      aria-labelledby="ask-name-title"
      className="m-auto max-h-[calc(100dvh-1.5rem)] w-[min(28rem,calc(100vw-1.5rem))] max-w-none overflow-y-auto overscroll-contain rounded-card border border-line bg-surface p-5 shadow-card backdrop:bg-ink/40 sm:p-6"
    >
      <div className="mb-5 flex items-center gap-3">
        <Pago size={56} mood="happy" pose="cheer" className="shrink-0" />
        <div className="min-w-0">
          <h2 id="ask-name-title" ref={titleRef} tabIndex={-1} className="text-lg leading-snug font-bold text-ink outline-none">
            {TITLE[why]}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">지금까지 한 것이 내 기록으로 그대로 이어져요.</p>
        </div>
      </div>
      <ProfileForm submitLabel="이 이름으로 계속하기" cancelLabel="나중에" onCancel={() => ref.current?.close()} onSubmit={register} />
    </dialog>
  );
}

/** 머리줄의 프로필 자리: 손님이면 이름을 정하는 단추, 아직 누구인지 모르면 같은 크기의 빈 자리 */
export function GuestButton() {
  const guest = useIsGuest();
  if (!guest) return <div className="h-8 w-8" aria-hidden />;
  return (
    <button
      type="button"
      onClick={() => useProfiles.getState().setAsking("self")}
      aria-label="이름과 학년 정하기"
      title="이름과 학년 정하기"
      className="relative flex h-9 min-w-9 items-center justify-center rounded-full border border-dashed border-brand bg-surface px-2 text-sm font-semibold text-brand-deep after:absolute after:-inset-[5px] hover:bg-brand-soft md:px-3"
    >
      <svg viewBox="0 0 20 20" className="size-4 md:hidden" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
        <circle cx="10" cy="6.5" r="3" />
        <path d="M4 16.5c.8-3 3.1-4.5 6-4.5s5.2 1.5 6 4.5" />
      </svg>
      <span className="hidden md:inline">이름 정하기</span>
    </button>
  );
}
