/**
 * 우물 그림(홈의 우물 단면, 지도의 지층·돌벽)에만 쓰는 색. 새 색을 들이지 않고 토큰을 섞어 만든다.
 * 지층은 아래(고학년)로 갈수록 우물물 빛(brand)이 짙어진다.
 */
const mix = (a: string, pct: number, b: string) => `color-mix(in oklab, ${a} ${pct}%, ${b})`;

export const WELL_PALETTE = {
  /** 돌벽 */
  stone: mix("var(--color-line)", 62, "var(--color-ink-faint)"),
  /** 돌 사이 줄눈 */
  mortar: mix("var(--color-line)", 55, "var(--color-surface)"),
  /** 우물 안의 빈 곳(빛이 덜 드는 아래쪽) */
  shaftTop: mix("var(--color-sunken)", 70, "var(--color-surface)"),
  shaftBottom: mix("var(--color-brand)", 14, "var(--color-sunken)"),
  /** 물: 물낯은 밝고 깊을수록 짙다 */
  waterTop: mix("var(--color-brand)", 62, "var(--color-surface)"),
  waterDeep: mix("var(--color-brand-deep)", 82, "var(--color-brand)"),
  waterLine: mix("var(--color-brand-soft)", 70, "var(--color-surface)"),
  /** 바닥(고3 아래의 단단한 바위) */
  bedrock: mix("var(--color-brand-deep)", 55, "var(--color-ink-faint)"),
  /** 파고 헤드램프의 빛 */
  lamp: mix("var(--color-gold)", 55, "var(--color-surface)"),
  lampRing: mix("var(--color-gold)", 38, "var(--color-surface)"),
} as const;

/** 파고가 고른 개념 칸을 헤드램프가 비추는 빛(box-shadow) */
export const LAMP_GLOW = `0 0 0 3px ${WELL_PALETTE.lampRing}, 0 0 18px 4px ${WELL_PALETTE.lamp}`;

/** 지층(학년) i의 바탕색. 0 = 초6(가장 얕음) … n-1 = 고3 */
export function stratumColor(i: number, n = 7): string {
  const t = n > 1 ? Math.min(1, Math.max(0, i / (n - 1))) : 0;
  return mix("var(--color-brand)", Math.round(5 + t * 31), "var(--color-paper)");
}
