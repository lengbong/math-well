/**
 * 수학우물 위젯 kit. 위젯은 이것만 import한다:  import { Stage, DragPoint, Slider, … } from "@/widgets/kit";
 * 사용법은 src/widgets/kit/README.md, 살아 있는 예는 개발 서버의 /kit-demo.
 */

// 좌표 무대
export { Stage, useStage, Grid, Axes } from "./Stage";
export type { StageApi, StageProps, GridProps, AxesProps } from "./Stage";

// 끌기
export { DragPoint, Bubble } from "./DragPoint";
export type { DragPointProps } from "./DragPoint";
export { useDrag, useStageDrag } from "./useDrag";
export type { DragInfo, UseDragOptions, StageDragInfo } from "./useDrag";

// 그리기
export { Point, Segment, Line, Ray, Vector, Polygon, Rect, Circle, Arc, AngleMark, Label, SvgLabelAt, arrowHead } from "./draw";
export type { StrokeProps, FillProps, Place, LabelProps } from "./draw";
export { FunctionPlot, ParametricPlot, FillBetween, sampleFunctionPath } from "./plot";
export type { FunctionPlotProps } from "./plot";

// 수직선
export { NumberLine, NumberLinePoint, JumpArrow, NumberLineInterval, NumText } from "./NumberLine";
export type { NumberLineProps, NumberLinePointProps } from "./NumberLine";

// 컨트롤
export { Slider, Stepper, Toggle, Segmented, KitButton, PlaybackControls } from "./controls";
export type { SliderProps, StepperProps, SegmentOption } from "./controls";

// 틀
export { WidgetFrame, Readout } from "./Frame";

// 훅
export { useAnimation, useReducedMotion, useReportState, useWidgetState, withDefaults, isLocked } from "./hooks";
export type { AnimationOptions, AnimationControls } from "./hooks";

// 순수 도우미
export * from "./math";
export * from "./format";
export { TONES, tone } from "./tones";
export type { Tone, ToneClasses } from "./tones";

// 수식(KaTeX) — 컨트롤 레이블이나 Readout 안에서
export { Tex } from "@/components/common/Md";
