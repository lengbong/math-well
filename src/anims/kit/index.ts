/**
 * 움직이는 그림(anim) kit. 장면 모듈(src/anims/<이름>.tsx)은 이것만 import한다.
 * 입체 도우미만 따로다(./solid) — 여기서 내보내면 그림이 있는 모든 레슨이 내려받는다.
 * 쓰는 법·예시·규칙은 src/anims/kit/README.md, 작가 안내는 docs/VISUALS.md 3장.
 */

// 플레이어·정지 그림·불러오기(레슨·카드 화면이 쓴다)
export { AnimBlock } from "./AnimBlock";
export { AnimStill } from "./AnimStill";
export { useAnimModule, useAnim, retryAnim, animSize, stillTime, primeAnim, primeAnims, primeAnimsFromRegistry, loadAnim, cachedAnim } from "./load";

// 시간
export { seg, ease, lerp, lerpPoint, lerpPoints, stagger, pulse, clamp, clamp01, chapterAt, chapterEnd, restTime, REST_LEAD } from "./time";
export type { Easing } from "./time";

// 색
export { C, mix, alpha } from "./palette";
export type { Color, PaletteKey } from "./palette";

// 좌표
export { r2, add, sub, scale, dist, mid, polar, rotate, pts, pathOf, arcPath, polygonArea, num } from "./geom";
export type { Pt } from "./geom";

// 그리기 부품
export { Label, MathLabel, Arrow, Line, Brace, Dim, Dot, RightAngle, Panel, Fade, Appear, MIN_TEXT, labelWidth } from "./svg";
export type { LabelProps, MathLabelProps, ArrowProps, LineProps, BraceProps, DimProps, Anchor } from "./svg";
export { coordWindow, Grid, Axes, Plot, plotPath, numberLine, NumberLine } from "./coord";
export type { CoordWindow, Tick, AxesProps, PlotProps, NumberLineScale } from "./coord";

// 수식 크기 재기
export { measureTex } from "./tex";
