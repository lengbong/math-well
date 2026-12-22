/**
 * 기록을 읽기 전에 보이는 뼈대. 빈 종이 대신 곧 무엇이 어디에 올지 보여 준다.
 * 학생마다 다른 값(레벨·연속일·모은 카드)은 0으로도 적지 않는다 — 기록이 사라진 줄 안다.
 */
export function Bone({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-card bg-sunken ${className}`} />;
}

/** 기록에 매인 화면(내 기록·도감)의 뼈대: 위에 요약 칸, 아래에 큰 칸들 */
export function PageBones({ label }: { label: string }) {
  return (
    <div className="min-h-[70vh] space-y-4" role="status" aria-busy="true" aria-label={label}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1.4fr_1fr_1fr]">
        <Bone className="col-span-2 h-32 sm:col-span-1" />
        <Bone className="h-32" />
        <Bone className="h-32" />
      </div>
      <Bone className="h-56" />
      <Bone className="h-56" />
    </div>
  );
}
