"use client";
import { useId, useState } from "react";
import {
  NAME_MAX,
  PROFILE_COLORS,
  PROFILE_GRADES,
  currentGrade,
  type Profile,
  type ProfileColor,
  type ProfileGrade,
} from "@/lib/progress/profiles";
import { ProfileAvatar, profileBg } from "./ProfileAvatar";

const COLOR_LABEL: Record<ProfileColor, string> = {
  brand: "물빛",
  function: "파랑",
  geometry: "초록",
  algebra: "보라",
  data: "분홍",
  number: "주황",
};

export interface ProfileInput {
  name: string;
  grade: ProfileGrade;
  color: ProfileColor;
}

/** 아이 등록·고치기 양식 */
export function ProfileForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
  cancelLabel = "취소",
  usedColors = [],
}: {
  initial?: Partial<Profile>;
  submitLabel: string;
  onSubmit: (v: ProfileInput) => void;
  onCancel?: () => void;
  cancelLabel?: string;
  usedColors?: ProfileColor[];
}) {
  const uid = useId();
  const [name, setName] = useState(initial?.name ?? "");
  const [grade, setGrade] = useState<ProfileGrade>(
    initial?.grade && initial.gradeYear !== undefined ? currentGrade(initial as Profile) : "e6",
  );
  const [color, setColor] = useState<ProfileColor>(
    initial?.color ?? PROFILE_COLORS.find((c) => !usedColors.includes(c)) ?? "brand",
  );
  const ok = name.trim().length > 0;

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (ok) onSubmit({ name: name.trim(), grade, color });
      }}
    >
      <div className="flex items-center gap-4">
        <ProfileAvatar profile={{ name: name || "?", color }} size="lg" />
        {/* min-w-0·w-full: 입력칸의 기본 폭이 좁은 휴대폰에서 카드 밖으로 밀고 나가지 않게 */}
        <label className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="text-sm font-semibold text-ink">이름</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, NAME_MAX))}
            maxLength={NAME_MAX}
            placeholder="예: 서준"
            autoFocus
            aria-describedby={ok ? undefined : `${uid}-need-name`}
            className="h-11 w-full min-w-0 rounded-xl border border-line bg-surface px-3 text-base text-ink outline-none focus:border-brand"
          />
        </label>
      </div>

      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold text-ink">지금 학년</legend>
        <div className="flex flex-wrap gap-1.5">
          {PROFILE_GRADES.map((g) => (
            <label key={g.id} className="cursor-pointer">
              <input
                type="radio"
                name={`${uid}-grade`}
                value={g.id}
                checked={grade === g.id}
                onChange={() => setGrade(g.id)}
                className="peer sr-only"
              />
              <span className="flex h-10 min-w-12 items-center justify-center rounded-xl border border-line bg-surface px-3 text-sm font-medium text-ink-soft peer-checked:border-brand peer-checked:bg-brand-soft peer-checked:text-brand-deep peer-focus-visible:outline-2 peer-focus-visible:outline-brand">
                {g.short}
              </span>
            </label>
          ))}
        </div>
        <p className="mt-1.5 text-xs text-ink-faint">매년 3월이 되면 저절로 한 학년 올라가요. 홈의 추천이 이 학년에 맞춰지고, 지도에서는 어느 학년이든 볼 수 있어요.</p>
      </fieldset>

      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold text-ink">색</legend>
        <div className="flex flex-wrap gap-2">
          {PROFILE_COLORS.map((c) => (
            <label key={c} className="cursor-pointer" title={COLOR_LABEL[c]}>
              <input
                type="radio"
                name={`${uid}-color`}
                value={c}
                checked={color === c}
                onChange={() => setColor(c)}
                className="peer sr-only"
                aria-label={COLOR_LABEL[c]}
              />
              <span
                className={`block h-9 w-9 rounded-full ring-offset-2 ring-offset-paper peer-checked:ring-2 peer-checked:ring-ink peer-focus-visible:ring-2 peer-focus-visible:ring-brand ${profileBg(c)}`}
              />
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={!ok}
          className="flex h-11 items-center rounded-xl bg-brand px-5 text-sm font-semibold text-surface hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-40"
        >
          {submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex h-11 items-center rounded-xl border border-line bg-surface px-5 text-sm font-semibold text-ink hover:bg-sunken"
          >
            {cancelLabel}
          </button>
        )}
        {!ok && (
          <p id={`${uid}-need-name`} className="text-sm text-ink-soft">
            이름을 쓰면 시작할 수 있어요.
          </p>
        )}
      </div>
    </form>
  );
}
