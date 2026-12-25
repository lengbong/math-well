"use client";
/**
 * 새 아이 등록. 이름표를 잃어버린 기록(프로필 목록이 깨졌거나 사라짐)이 남아 있으면 먼저 "이어 하기"를 권하고,
 * 고르면 이름과 학년만 다시 정해 그 기록을 그대로 쓴다.
 */
import { useState } from "react";
import { useProfiles, type Leftover, type Profile } from "@/lib/progress/profiles";
import { levelOf } from "@/lib/progress/store";
import { dayLabel } from "@/lib/review/dates";
import { ProfileForm } from "./ProfileForm";

const summary = (l: Leftover) =>
  `Lv.${levelOf(l.xp).level} · 익힌 개념 ${l.mastered}개${l.lastDay ? ` · 마지막으로 공부한 날 ${dayLabel(l.lastDay)}` : ""}`;

export function NewChild({
  title,
  submitLabel,
  onCancel,
  onDone,
}: {
  title?: string;
  submitLabel: string;
  onCancel?: () => void;
  onDone: (p: Profile) => void;
}) {
  const profiles = useProfiles((s) => s.profiles);
  const leftovers = useProfiles((s) => s.leftovers);
  /** 무엇으로 시작할지: 아직 안 정함 | 새로 | 이어 할 기록 */
  const [start, setStart] = useState<"new" | Leftover | null>(null);
  const h2 = "mb-4 text-lg font-bold text-ink";
  const btn =
    "min-h-11 shrink-0 rounded-xl border px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

  if (leftovers.length && !start) {
    return (
      <section aria-labelledby="leftover-title">
        <h2 id="leftover-title" className="text-lg font-bold text-ink">
          전에 하던 기록이 있어요
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-ink-soft">누구 것인지 적힌 이름표만 사라졌어요. 내 것이면 그대로 이어서 할 수 있어요.</p>
        <ul className="mt-4 flex flex-col gap-2">
          {leftovers.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line p-3">
              <p id={`left-${l.id}`} className="min-w-0 flex-1 basis-48 text-sm text-ink">
                {summary(l)}
              </p>
              <button
                type="button"
                aria-describedby={`left-${l.id}`}
                onClick={() => setStart(l)}
                className={`${btn} border-brand bg-brand text-surface hover:bg-brand-deep`}
              >
                이어 하기
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => setStart("new")} className={`${btn} border-line bg-surface text-ink hover:bg-sunken`}>
            새로 시작하기
          </button>
          {onCancel && (
            <button type="button" onClick={onCancel} className={`${btn} border-line bg-surface text-ink hover:bg-sunken`}>
              취소
            </button>
          )}
        </div>
      </section>
    );
  }

  const from = start && start !== "new" ? start : null;
  return (
    <>
      {from ? (
        <div className="mb-4">
          <h2 className="text-lg font-bold text-ink">이 기록을 이어 할 사람은 누구예요?</h2>
          <p className="mt-1 text-sm text-ink-soft">{summary(from)}</p>
        </div>
      ) : (
        title && <h2 className={h2}>{title}</h2>
      )}
      <ProfileForm
        submitLabel={from ? "이어 하기" : submitLabel}
        usedColors={profiles.map((p) => p.color)}
        cancelLabel={leftovers.length ? "뒤로" : undefined}
        onCancel={leftovers.length ? () => setStart(null) : onCancel}
        onSubmit={async (v) => onDone(await useProfiles.getState().add({ ...v, recordId: from?.id }))}
      />
    </>
  );
}
