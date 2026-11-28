/** 수학우물 로고: 돌로 쌓은 우물과, 그 안의 물결(아래로 파고드는 동심원) */
export function WellMark({ className = "h-7 w-7", title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      {/* 우물 몸통 */}
      <path d="M4 12.5v10c0 2.6 5.4 4.5 12 4.5s12-1.9 12-4.5v-10z" fill="var(--color-brand)" />
      {/* 돌 줄눈 */}
      <g stroke="var(--color-brand-deep)" strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.55">
        <path d="M4 17.5c0 2.6 5.4 4.5 12 4.5s12-1.9 12-4.5" />
        <path d="M10 15.6v4.9M22 15.6v4.9M16 21.9v4.8M8.5 21.4v4.1M23.5 21.4v4.1" />
      </g>
      {/* 우물 입구 */}
      <ellipse cx="16" cy="12.5" rx="12" ry="4.5" fill="var(--color-brand-deep)" />
      <ellipse cx="16" cy="12.6" rx="9.4" ry="3.1" fill="var(--color-brand-soft)" />
      {/* 물결 */}
      <ellipse cx="16" cy="12.7" rx="5.6" ry="1.8" fill="none" stroke="var(--color-brand)" strokeWidth="1" />
      <ellipse cx="16" cy="12.75" rx="2.2" ry="0.75" fill="var(--color-brand)" />
      {/* 떨어지는 물방울 */}
      <path d="M16 2.2c1.4 1.9 2.2 3.1 2.2 4.1a2.2 2.2 0 0 1-4.4 0c0-1 .8-2.2 2.2-4.1z" fill="var(--color-brand)" />
    </svg>
  );
}
