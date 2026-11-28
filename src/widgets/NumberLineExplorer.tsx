"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  JumpArrow,
  NumberLine,
  NumberLinePoint,
  Readout,
  Segmented,
  Stepper,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  fmtNum,
  isLocked,
  roundTo,
  texFrac,
  useStage,
  texParen,
  useReportState,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "수직선 탐험",
  description: "수직선 위 점을 끌어 정수·유리수의 위치를 찾고, 덧셈·뺄셈을 점프 화살표로 봐요.",
  strand: "number",
  lab: true,
};

/**
 * params
 * - mode: "point"(점 하나의 위치) | "add"(덧셈·뺄셈 점프). 기본 "point"
 * - min, max: 수직선 범위. 기본 -10, 10
 * - denominator: 한 칸을 몇으로 나눌지(1=정수, 2=½ 간격 …). 기본 1
 * - value: point 모드 처음 위치. 기본 0
 * - start, change, op: add 모드의 start op change. 기본 -3, 5, "+"
 * - target: 목표 위치 표시(퍼즐용, 깃발 모양)
 * - lock: true(전부) | ["value","start","change","op","denominator"]
 *
 * onState
 * - point: { mode:"point", value, denominator }
 * - add:   { mode:"add", start, change, op, result }
 */
type Params = {
  mode?: "point" | "add";
  min?: number;
  max?: number;
  denominator?: number;
  value?: number;
  start?: number;
  change?: number;
  op?: "+" | "-";
  target?: number;
  lock?: boolean | string[];
};

type State =
  | { mode: "point"; value: number; denominator: number }
  | { mode: "add"; start: number; change: number; op: "+" | "-"; result: number };

const DENOMS = [1, 2, 3, 4, 5, 10];

export default function NumberLineExplorer({ params, onState }: WidgetProps<Params, State>) {
  const p = withDefaults(params, {
    mode: "point" as string,
    min: -10,
    max: 10,
    denominator: 1,
    value: 0,
    start: -3,
    change: 5,
    op: "+" as string,
    target: undefined as number | undefined,
    lock: false as boolean | string[],
  });
  const min = Math.min(p.min, p.max - 1);
  const max = Math.max(p.max, p.min + 1);
  const span = max - min;
  const mode = p.mode === "add" ? "add" : "point";

  const [den, setDen] = useState(() => Math.max(1, Math.round(p.denominator)));
  const step = 1 / den;
  const snap = (v: number) => clamp(roundTo(v, step), min, max);
  const [value, setValue] = useState(() => snap(p.value));
  const [start, setStart] = useState(() => snap(p.start));
  const [change, setChange] = useState(() => cleanFloat(clamp(roundTo(p.change, step), -span, span)));
  const [op, setOp] = useState<"+" | "-">(p.op === "-" ? "-" : "+");

  const result = cleanFloat(op === "+" ? start + change : start - change);
  const locked = (k: string) => isLocked(p.lock, k);

  useReportState(
    onState,
    mode === "point" ? { mode, value, denominator: den } : { mode, start, change, op, result },
  );

  // 눈금 간격: 넓은 범위에서 1/10 같은 작은 눈금은 생략(NumberLine이 알아서 5px 미만은 안 그린다)
  const majorStep = span > 30 ? 5 : 1;
  const fracLabels = den > 1;
  const frac = (v: number) => (den > 1 ? fmtFrac(v) : fmtNum(v));

  const changeDen = (d: number) => {
    setDen(d);
    const r = (v: number) => clamp(roundTo(v, 1 / d), min, max);
    setValue(r(value));
    setStart(r(start));
    setChange(cleanFloat(roundTo(change, 1 / d)));
  };

  const denControl = !locked("denominator") && (
    <div className="flex flex-col gap-1">
      <span className="text-sm text-ink-soft">한 칸 나누기</span>
      <Segmented
        label="한 칸을 몇으로 나눌지"
        value={den}
        onChange={changeDen}
        options={DENOMS.map((d) => ({ value: d, label: d === 1 ? "정수" : `1/${d}`, ariaLabel: d === 1 ? "정수만" : `${d}등분` }))}
      />
    </div>
  );

  if (mode === "point") {
    const dist = Math.abs(value);
    return (
      <WidgetFrame
        hint="점을 끌거나, 점을 고른 뒤 ←/→ 키로 옮겨 보세요"
        readout={
          <>
            <Readout label="위치" tone="number">
              <Tex>{texFrac(value)}</Tex>
            </Readout>
            {den > 1 && !Number.isInteger(value) && <Readout label="소수로">{fmtNum(value, { digits: 3 })}</Readout>}
            <Readout label="0에서 거리">
              <Tex>{texFrac(dist)}</Tex>
            </Readout>
            <Readout label="부호">{value > 0 ? "양수" : value < 0 ? "음수" : "0 (양수도 음수도 아님)"}</Readout>
            {p.target != null && Math.abs(value - p.target) < 1e-9 && (
              <Readout tone="good" emphasis>
                목표에 닿았어요!
              </Readout>
            )}
          </>
        }
        controls={denControl || undefined}
      >
        <NumberLine
          min={min}
          max={max}
          step={majorStep}
          subdivisions={majorStep === 1 ? den : 5}
          labels={fracLabels ? "fraction" : "number"}
          above={70}
          label={`${fmtNum(min)}부터 ${fmtNum(max)}까지의 수직선`}
        >
          {p.target != null && <TargetFlag value={p.target} />}
          <NumberLinePoint
            value={value}
            onChange={locked("value") ? undefined : setValue}
            label="점 P"
            step={step}
            tone="number"
            showValue={den > 1 ? "fraction" : true}
          />
        </NumberLine>
      </WidgetFrame>
    );
  }

  /* ── 덧셈·뺄셈 ── */
  const head = result;
  const onHead = (h: number) => setChange(cleanFloat(op === "+" ? h - start : start - h));
  const jumpLabel =
    op === "+" ? (change >= 0 ? `+${frac(change)}` : `+(${frac(change)})`) : change >= 0 ? `−${frac(change)}` : `−(${frac(change)})`;
  const goesRight = result > start;
  const eq = `${texParen(start, { frac: true })} ${op === "+" ? "+" : "-"} ${texParen(change, { frac: true })} = ${texFrac(result)}`;
  const outOfRange = result < min || result > max;
  const tagDy = fracLabels ? 60 : 44;

  return (
    <WidgetFrame
      hint="시작점(●)과 도착점을 끌어 보세요"
      readout={
        <>
          <Readout tone="number">
            <Tex>{eq}</Tex>
          </Readout>
          {change !== 0 && (
            <Readout label="움직임">
              {goesRight ? "오른쪽" : "왼쪽"}으로 {frac(Math.abs(change))}칸
            </Readout>
          )}
          {op === "-" && change < 0 && (
            <Readout tone="algebra" emphasis>
              음수를 빼면 오른쪽으로 가요
            </Readout>
          )}
          {outOfRange && <Readout tone="bad">수직선 밖이에요</Readout>}
        </>
      }
      controls={
        <>
          {!locked("op") && (
            <div className="flex flex-col gap-1">
              <span className="text-sm text-ink-soft">계산</span>
              <Segmented
                label="덧셈 또는 뺄셈"
                value={op}
                onChange={(o) => {
                  // 도착점은 그대로 두고 식만 바꾸면 헷갈리니, 바꾸는 수(change)를 유지하고 화살표 방향이 뒤집히게 한다
                  setOp(o);
                }}
                options={[
                  { value: "+", label: "더하기 +", ariaLabel: "더하기" },
                  { value: "-", label: "빼기 −", ariaLabel: "빼기" },
                ]}
              />
            </div>
          )}
          {!locked("start") && (
            <Stepper label="시작 수" value={start} onChange={(v) => setStart(snap(v))} min={min} max={max} step={step} format={frac} />
          )}
          {!locked("change") && (
            <Stepper
              label={op === "+" ? "더하는 수" : "빼는 수"}
              value={change}
              onChange={(v) => setChange(cleanFloat(v))}
              min={-span}
              max={span}
              step={step}
              format={frac}
            />
          )}
          {denControl}
        </>
      }
    >
      <NumberLine
        min={min}
        max={max}
        step={majorStep}
        subdivisions={majorStep === 1 ? den : 5}
        labels={fracLabels ? "fraction" : "number"}
        above={78}
        below={tagDy + 8}
        label={`${fmtNum(min)}부터 ${fmtNum(max)}까지의 수직선`}
      >
        {p.target != null && <TargetFlag value={p.target} />}
        <JumpArrow from={start} to={clamp(head, min, max)} label={jumpLabel} tone={op === "+" ? "function" : "algebra"} />
        <NumberLinePoint
          value={clamp(head, min, max)}
          onChange={locked("change") ? undefined : onHead}
          label="도착점"
          step={step}
          tone={op === "+" ? "function" : "algebra"}
          showValue={false}
        />
        <NumberLinePoint
          value={start}
          onChange={locked("start") ? undefined : setStart}
          label="시작점"
          step={step}
          tone="number"
          showValue={false}
        />
        <PointTag v={start} text="시작" dy={tagDy} toneClass="fill-strand-number" />
        {clamp(head, min, max) !== start && (
          <PointTag v={clamp(head, min, max)} text="도착" dy={tagDy} toneClass={op === "+" ? "fill-strand-function" : "fill-strand-algebra"} />
        )}
      </NumberLine>
    </WidgetFrame>
  );
}

/** 점 아래(눈금 숫자 밑)의 작은 이름표: 위쪽은 점프 화살표 자리라서 아래에 둔다. */
function PointTag({ v, text, dy, toneClass }: { v: number; text: string; dy: number; toneClass: string }) {
  const s = useStage();
  return (
    <text
      x={s.sx(v)}
      y={s.sy(0) + dy}
      textAnchor="middle"
      fontSize={11}
      fontWeight={600}
      className={`${toneClass} stroke-surface`}
      strokeWidth={3}
      paintOrder="stroke"
      pointerEvents="none"
      aria-hidden="true"
    >
      {text}
    </text>
  );
}

/** 목표 위치 깃발 */
function TargetFlag({ value }: { value: number }) {
  const s = useStage();
  const x = s.sx(value);
  const y = s.sy(0);
  return (
    <g pointerEvents="none" aria-hidden="true">
      <path d={`M${x} ${y}V${y - 30}`} className="stroke-good" strokeWidth={2} />
      <path d={`M${x} ${y - 30}l12 5l-12 5z`} className="fill-good" />
    </g>
  );
}
