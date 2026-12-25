import type { Profile, ProfileColor } from "@/lib/progress/profiles";

const BG: Record<ProfileColor, string> = {
  brand: "bg-brand",
  number: "bg-strand-number",
  algebra: "bg-strand-algebra",
  function: "bg-strand-function",
  geometry: "bg-strand-geometry",
  data: "bg-strand-data",
};

export const profileBg = (c: ProfileColor) => BG[c] ?? BG.brand;

/** 이름 첫 글자를 담은 동그라미 */
export function ProfileAvatar({
  profile,
  size = "md",
}: {
  profile: Pick<Profile, "name" | "color">;
  size?: "sm" | "md" | "lg";
}) {
  const dim = size === "sm" ? "h-7 w-7 text-sm" : size === "lg" ? "h-16 w-16 text-2xl" : "h-10 w-10 text-base";
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-full font-bold text-surface ${dim} ${profileBg(profile.color)}`}
    >
      {Array.from(profile.name.trim())[0] ?? "?"}
    </span>
  );
}
