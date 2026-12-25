"use client";
import { useState } from "react";
import { MAX_PROFILES, currentGrade, gradeInfo, peekXp, useProfiles } from "@/lib/progress/profiles";
import { levelOf } from "@/lib/progress/store";
import { WellMark } from "@/components/shell/WellMark";
import { ProfileAvatar } from "./ProfileAvatar";
import { NewChild } from "./NewChild";
import { StorageProblemNote } from "./StorageNotice";
import { Pago } from "@/story/Pago";
import { AccountPanel } from "@/components/account/AccountPanel";
import { useSession } from "@/lib/sync/auth";

/** 다른 기기에서 쓰던 계정으로 로그인해 아이들을 불러오는 곳(고르기 화면 아래에 접혀 있다) */
function AccountEntry({ first }: { first: boolean }) {
  const session = useSession();
  const [open, setOpen] = useState(false);
  if (!open && !session) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-5 flex min-h-11 items-center rounded-full px-3 text-sm font-semibold text-brand-deep hover:underline focus-visible:outline-2 focus-visible:outline-brand"
      >
        {first ? "다른 기기에서 하던 기록이 있어요(로그인)" : "부모님 계정으로 로그인"}
      </button>
    );
  }
  return (
    <section aria-labelledby="pick-account-h" className="mt-6 w-full max-w-md rounded-card border border-line bg-surface p-5 shadow-card">
      <h2 id="pick-account-h" className="mb-2 font-bold text-ink">
        부모님 계정
      </h2>
      {!session && <p className="mb-3 text-sm text-ink-soft">로그인하면 다른 기기에서 하던 아이들이 위에 나타나요.</p>}
      <AccountPanel compact />
    </section>
  );
}

/** "누가 공부하나요?" — 처음 열 때, 그리고 아이가 둘 이상이면 새 탭을 열 때마다 나온다. */
export function ProfilePicker() {
  const profiles = useProfiles((s) => s.profiles);
  const lastId = useProfiles((s) => s.lastId);
  const choose = useProfiles((s) => s.choose);
  const guestWork = useProfiles((s) => s.guestWork);
  const removed = useProfiles((s) => s.removed);
  const first = profiles.length === 0;
  const [wantAdd, setAdding] = useState(false);
  const adding = first || (wantAdd && profiles.length < MAX_PROFILES);

  // 마지막으로 쓴 아이를 맨 앞에
  const ordered = [...profiles].sort((a, b) => (a.id === lastId ? -1 : b.id === lastId ? 1 : 0));

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center px-4 pt-10 pb-16 sm:pt-16">
      {first ? (
        // 맨 처음 화면: 파고가 아이에게 직접 인사한다(부모님 안내는 카드 아래 작은 글로)
        <>
          <Pago size={88} mood="happy" pose="cheer" />
          <h1 className="mt-3 text-center text-2xl font-bold tracking-tight text-ink sm:text-3xl">안녕하세요! 길잡이 두더지 파고예요</h1>
          <p className="mt-2 max-w-md text-center text-ink-soft">
            수학 우물을 한 칸씩 같이 파 내려가 봐요. 먼저 이름이랑 학년을 알려 줄래요?
            {guestWork && " 방금 레슨에서 한 것도 그대로 이어져요."}
          </p>
        </>
      ) : (
        <>
          <WellMark className="h-12 w-12" />
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl">누가 공부하나요?</h1>
          <p className="mt-2 text-center text-sm text-ink-soft">자기 이름을 눌러 시작하세요. 기록은 아이마다 따로 쌓여요.</p>
        </>
      )}

      {removed && (
        <p role="status" className="mt-6 w-full max-w-md rounded-xl bg-sunken px-4 py-3 text-sm leading-relaxed text-ink">
          <b className="font-semibold">{removed}</b>의 기록이 다른 창에서 지워졌어요. 누가 이어서 공부할지 다시 정해 주세요.
        </p>
      )}
      <StorageProblemNote />

      {!adding && (
        <ul className="mt-8 grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
          {ordered.map((p) => {
            const { level } = levelOf(peekXp(p.id));
            return (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => choose(p.id)}
                  className="flex w-full flex-col items-center gap-2 rounded-card border border-line bg-surface px-3 py-5 shadow-card transition hover:-translate-y-0.5 hover:border-brand focus-visible:outline-2 focus-visible:outline-brand"
                >
                  <ProfileAvatar profile={p} size="lg" />
                  <span className="text-lg font-bold text-ink">{p.name}</span>
                  <span className="text-xs text-ink-soft">
                    {gradeInfo(currentGrade(p)).short} · Lv.{level}
                  </span>
                </button>
              </li>
            );
          })}
          {profiles.length < MAX_PROFILES && (
            <li>
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="flex h-full min-h-40 w-full flex-col items-center justify-center gap-2 rounded-card border border-dashed border-line px-3 py-5 text-ink-soft transition hover:border-brand hover:text-brand-deep focus-visible:outline-2 focus-visible:outline-brand"
              >
                <span className="grid h-16 w-16 place-items-center rounded-full bg-sunken text-3xl" aria-hidden>
                  +
                </span>
                <span className="text-sm font-semibold">아이 추가</span>
              </button>
            </li>
          )}
        </ul>
      )}

      {adding && (
        <div className="mt-8 w-full max-w-md rounded-card border border-line bg-surface p-5 shadow-card sm:p-6">
          <NewChild
            title={first ? "내 이름과 학년" : "아이 추가"}
            submitLabel="시작하기"
            onCancel={first ? undefined : () => setAdding(false)}
            onDone={(p) => choose(p.id)}
          />
        </div>
      )}
      {adding && first && (
        <p className="mt-4 max-w-md text-center text-xs text-ink-soft">
          부모님께: 기록은 이 기기의 브라우저에 이름별로 따로 쌓여요. 형제자매도 나중에 각자 등록할 수 있어요.
        </p>
      )}
      <AccountEntry first={first} />
    </main>
  );
}
