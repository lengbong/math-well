"use client";
import { useState } from "react";
import { gradeOf } from "@/content/curriculum";
import { MAX_PROFILES, peekXp, useProfiles } from "@/lib/progress/profiles";
import { levelOf } from "@/lib/progress/store";
import { WellMark } from "@/components/shell/WellMark";
import { ProfileAvatar } from "./ProfileAvatar";
import { ProfileForm } from "./ProfileForm";

/** "누가 공부하나요?" — 처음 열 때, 그리고 아이가 둘 이상이면 새 탭을 열 때마다 나온다. */
export function ProfilePicker() {
  const profiles = useProfiles((s) => s.profiles);
  const lastId = useProfiles((s) => s.lastId);
  const choose = useProfiles((s) => s.choose);
  const add = useProfiles((s) => s.add);
  const [adding, setAdding] = useState(profiles.length === 0);
  const first = profiles.length === 0;

  // 마지막으로 쓴 아이를 맨 앞에
  const ordered = [...profiles].sort((a, b) => (a.id === lastId ? -1 : b.id === lastId ? 1 : 0));

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center px-4 pt-10 pb-16 sm:pt-16">
      <WellMark className="h-12 w-12" />
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        {first ? "반가워요! 누가 공부할까요?" : "누가 공부하나요?"}
      </h1>
      <p className="mt-2 text-center text-sm text-ink-soft">
        {first
          ? "이름을 등록하면 기록이 따로 쌓여요. 형제자매도 각자 등록할 수 있어요."
          : "자기 이름을 눌러 시작하세요. 기록은 아이마다 따로 쌓여요."}
      </p>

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
                    {gradeOf(p.grade).short} · Lv.{level}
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
          <h2 className="mb-4 text-lg font-bold text-ink">{first ? "첫 번째 아이 등록" : "아이 추가"}</h2>
          <ProfileForm
            submitLabel="시작하기"
            usedColors={profiles.map((p) => p.color)}
            onCancel={first ? undefined : () => setAdding(false)}
            onSubmit={async (v) => {
              const p = await add(v);
              await choose(p.id);
            }}
          />
        </div>
      )}
    </main>
  );
}
