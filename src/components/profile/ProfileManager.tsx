"use client";
import { useState } from "react";
import { MAX_PROFILES, currentGrade, gradeInfo, peekXp, useProfiles } from "@/lib/progress/profiles";
import { levelOf } from "@/lib/progress/store";
import { ProfileAvatar } from "./ProfileAvatar";
import { ProfileForm } from "./ProfileForm";

/** 내 기록 화면의 "프로필" 칸: 이름·학년·색 고치기, 추가, 지우기 */
export function ProfileManager() {
  const profiles = useProfiles((s) => s.profiles);
  const activeId = useProfiles((s) => s.activeId);
  const update = useProfiles((s) => s.update);
  const remove = useProfiles((s) => s.remove);
  const add = useProfiles((s) => s.add);
  const switchTo = useProfiles((s) => s.switchTo);
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const btn = "flex h-9 items-center rounded-lg pointer-coarse:h-11 border border-line bg-surface px-3 text-sm font-medium text-ink hover:bg-sunken";

  return (
    <section id="profiles" className="scroll-mt-20 rounded-card border border-line bg-surface p-4 shadow-card sm:p-5">
      <h2 className="text-base font-bold text-ink">프로필</h2>
      <p className="mt-1 text-sm text-ink-soft">한 컴퓨터에서 여러 아이가 각자 기록을 쌓아요. 최대 {MAX_PROFILES}명.</p>
      <ul className="mt-4 flex flex-col gap-3">
        {profiles.map((p) => (
          <li key={p.id} className="rounded-xl border border-line p-3">
            {editing === p.id ? (
              <ProfileForm
                initial={p}
                submitLabel="저장"
                onCancel={() => setEditing(null)}
                onSubmit={(v) => {
                  update(p.id, v);
                  setEditing(null);
                }}
              />
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <ProfileAvatar profile={p} />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-ink">
                    {p.name}
                    {p.id === activeId && (
                      <span className="ml-2 rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand-deep">
                        지금
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-ink-soft">
                    {gradeInfo(currentGrade(p)).label} · Lv.{levelOf(peekXp(p.id)).level}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {p.id !== activeId && (
                    <button type="button" className={btn} onClick={() => switchTo(p.id)}>
                      이 아이로 바꾸기
                    </button>
                  )}
                  <button type="button" className={btn} onClick={() => setEditing(p.id)}>
                    고치기
                  </button>
                  <button
                    type="button"
                    className={`${btn} text-bad`}
                    onClick={() => setConfirmDel(confirmDel === p.id ? null : p.id)}
                  >
                    지우기
                  </button>
                </div>
                {confirmDel === p.id && (
                  <div className="w-full rounded-lg bg-bad-soft p-3 text-sm text-ink">
                    <p>
                      <b>{p.name}</b>의 기록과 튜터 대화가 모두 지워지고 되돌릴 수 없어요. 필요하면 먼저 아래
                      &ldquo;기록 내보내기&rdquo;로 저장해 두세요.
                    </p>
                    <div className="mt-2 flex gap-1.5">
                      <button
                        type="button"
                        className="flex h-9 items-center rounded-lg pointer-coarse:h-11 bg-bad px-3 text-sm font-semibold text-white"
                        onClick={() => {
                          setConfirmDel(null);
                          remove(p.id);
                        }}
                      >
                        지울게요
                      </button>
                      <button type="button" className={btn} onClick={() => setConfirmDel(null)}>
                        그만두기
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
      {profiles.length < MAX_PROFILES &&
        (adding ? (
          <div className="mt-3 rounded-xl border border-line p-3">
            <ProfileForm
              submitLabel="추가"
              usedColors={profiles.map((p) => p.color)}
              onCancel={() => setAdding(false)}
              onSubmit={async (v) => {
                await add(v);
                setAdding(false);
              }}
            />
          </div>
        ) : (
          <button type="button" className={`${btn} mt-3`} onClick={() => setAdding(true)}>
            + 아이 추가
          </button>
        ))}
    </section>
  );
}
