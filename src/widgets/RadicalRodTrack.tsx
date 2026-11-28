"use client";
/**
 * 근호 막대 잇기(중3 근호를 포함한 식의 덧셈과 뺄셈).
 * 길이가 √2, √3, √8 … 인 막대를 이어 붙인다. √8 막대는 √2 막대 두 개와 길이가 꼭 같고(√8 = 2√2),
 * √2 + √3 막대는 √5 막대보다 길다. 합 막대는 같은 근호끼리 모아 그려서 "√2를 문자처럼 묶어 센다"는 것을 보여 준다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Label, Readout, Rect, Stage, Tex, WidgetFrame, fmtNum, useReportState, withDefaults, type Tone } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "근호 막대 잇기",
  description: "√2, √3, √8 길이의 막대를 이어 붙여요. 어떤 막대끼리 하나로 묶어 셀 수 있을까요?",
  strand: "number",
  lab: true,
};

/**
 * params
 * - rods: 고를 수 있는 막대(근호 안의 수, 1이면 길이 1인 막대). 기본 [2, 8, 3]
 * - start: 처음에 놓인 막대(음수는 뺀 막대). 기본 []
 * - subtract: 빼기 버튼도 보일지. 기본 false
 * - target: 목표 길이 [[계수, 근호 안의 수], …]. 예 [[1, 50]] = √50. 기본 없음
 * - compare: 비교용 막대 하나(근호 안의 수). 예 5 → √5 막대. 기본 0(없음)
 * - maxRods: 놓을 수 있는 막대 수. 기본 6
 * - maxLength: 그림의 오른쪽 끝(길이). 기본 8
 *
 * onState: { rods, coeffs, total, count, matches }
 *   coeffs = 간단히 한 결과 { "근호 안의 수": 계수 } (1은 유리수 부분), total = 전체 길이(뺀 막대는 빼고),
 *   count = 놓은 막대 수, matches = target이 있고 coeffs가 target과 같은지
 */
type Params = { rods?: number[]; start?: number[]; subtract?: boolean; target?: number[][]; compare?: number; maxRods?: number; maxLength?: number };
export type RadicalRodTrackState = { rods: number[]; coeffs: Record<string, number>; total: number; count: number; matches: boolean };

const simp = (n: number): [number, number] => {
  let o = 1, i = n;
  for (let p = 2; p * p <= i; p++) {
    while (i % (p * p) === 0) {
      i /= p * p;
      o *= p;
    }
  }
  return [o, i];
};
const rodTex = (r: number) => (r === 1 ? "1" : `\\sqrt{${r}}`);
const rodText = (r: number) => (r === 1 ? "1" : `√${r}`);
const toneOf = (base: number): Tone => (base === 1 ? "soft" : base === 2 ? "number" : base === 3 ? "algebra" : base === 5 ? "function" : "geometry");

/** 계수 표 → {근호 안의 수: 계수} (0은 지운다) */
function collect(pairs: [number, number][]) {
  const m: Record<string, number> = {};
  for (const [coef, r] of pairs) {
    const [o, i] = simp(r);
    m[i] = (m[i] ?? 0) + coef * o;
  }
  for (const key of Object.keys(m)) if (m[key] === 0) delete m[key];
  return m;
}
const order = (m: Record<string, number>) => Object.keys(m).map(Number).sort((x, y) => (x === 1 ? 1 : y === 1 ? -1 : x - y));
function coeffTex(m: Record<string, number>) {
  const bases = order(m);
  if (!bases.length) return "0";
  return bases
    .map((base, i) => {
      const c = m[base];
      const sign = c < 0 ? "-" : i === 0 ? "" : "+";
      const mag = Math.abs(c);
      const body = base === 1 ? `${mag}` : `${mag === 1 ? "" : mag}\\sqrt{${base}}`;
      return `${sign} ${body}`;
    })
    .join(" ");
}

export default function RadicalRodTrack({ params, onState }: WidgetProps<Params, RadicalRodTrackState>) {
  const P = withDefaults(params, { rods: [2, 8, 3] as number[], start: [] as number[], subtract: false, target: undefined as number[][] | undefined, compare: 0, maxRods: 6, maxLength: 8 });
  const choices = P.rods.map((r) => Math.max(1, Math.round(r)));
  const maxRods = Math.max(1, Math.round(P.maxRods));
  const [rods, setRods] = useState<number[]>(() => P.start.map((r) => Math.round(r)).filter((r) => r !== 0).slice(0, maxRods));

  const coeffs = collect(rods.map((r) => [Math.sign(r), Math.abs(r)] as [number, number]));
  const target = P.target ? collect(P.target.map((t) => [t[0] ?? 0, t[1] ?? 1] as [number, number])) : null;
  const total = rods.reduce((s, r) => s + Math.sign(r) * Math.sqrt(Math.abs(r)), 0);
  const matches = !!target && JSON.stringify(order(target).map((k) => [k, target[k]])) === JSON.stringify(order(coeffs).map((k) => [k, coeffs[k]]));
  useReportState(onState, { rods, coeffs, total, count: rods.length, matches });

  /* ───── 막대 배치 ───── */
  let pos = 0, minPos = 0, maxPos = 0;
  const plus: { x: number; len: number; r: number }[] = [];
  const minus: { x: number; len: number; r: number }[] = [];
  for (const r of rods) {
    const len = Math.sqrt(Math.abs(r));
    if (r > 0) {
      plus.push({ x: pos, len, r });
      pos += len;
    } else {
      pos -= len;
      minus.push({ x: pos, len, r: -r });
    }
    minPos = Math.min(minPos, pos);
    maxPos = Math.max(maxPos, pos);
  }
  const targetLen = target ? order(target).reduce((s, base) => s + target[base] * Math.sqrt(base), 0) : 0;
  const compareLen = P.compare > 0 ? Math.sqrt(P.compare) : 0;

  type Row = { key: string; title: string };
  const rows: Row[] = [];
  if (target) rows.push({ key: "target", title: "목표" });
  if (compareLen) rows.push({ key: "compare", title: "비교" });
  rows.push({ key: "plus", title: "더한 막대" });
  if (minus.length) rows.push({ key: "minus", title: "뺀 막대" });
  rows.push({ key: "total", title: "같은 근호끼리 모으면" });
  const yOf = (key: string) => -rows.findIndex((r) => r.key === key) * 1.25;
  const yBottom = -(rows.length - 1) * 1.25;
  const xMin = Math.min(0, minPos) - 0.3;
  const xMax = Math.max(P.maxLength, maxPos, targetLen, compareLen) + 0.3;
  const H = 0.62;

  // 합 막대: 계수가 모두 양수이면 같은 근호끼리 칸을 나눠 그린다
  const allPos = order(coeffs).every((base) => coeffs[base] > 0);
  const totalSegs: { x: number; len: number; base: number }[] = [];
  if (allPos) {
    let x = 0;
    for (const base of order(coeffs))
      for (let i = 0; i < coeffs[base]; i++) {
        totalSegs.push({ x, len: Math.sqrt(base), base });
        x += Math.sqrt(base);
      }
  }

  const bar = (key: string, x: number, len: number, base: number, text: string, y: number, opacity = 0.75) => (
    <g key={key}>
      <Rect x={x} y={y - H / 2} width={len} height={H} tone="ink" weight={1} fillTone={toneOf(base)} fillOpacity={opacity} />
      {len > 0.45 && (
        <Label x={x + len / 2} y={y} place="c" size={13} weight="bold" tone="ink">
          {text}
        </Label>
      )}
    </g>
  );

  const add = (r: number) => rods.length < maxRods && setRods([...rods, r]);
  const full = rods.length >= maxRods;

  return (
    <WidgetFrame
      hint="막대를 골라 이어 붙여 보세요"
      readout={
        <>
          <Readout label="식" tone="ink">
            <Tex>{rods.length ? rods.map((r, i) => `${r < 0 ? "-" : i === 0 ? "" : "+"} ${rodTex(Math.abs(r))}`).join(" ") : "0"}</Tex>
          </Readout>
          <Readout label="간단히" tone="number" emphasis>
            <Tex>{coeffTex(coeffs)}</Tex>
          </Readout>
          <Readout label="길이" tone="ink">
            {`약 ${fmtNum(total, { digits: 3 })}`}
          </Readout>
          {target && (
            <Readout tone={matches ? "good" : "soft"} emphasis={matches}>
              {matches ? "목표와 같아요" : "목표"} <Tex>{coeffTex(target)}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {choices.map((r) => (
            <KitButton key={`p${r}`} variant="secondary" tone={toneOf(simp(r)[1])} disabled={full} onClick={() => add(r)} aria-label={`${rodText(r)} 막대 더하기`}>
              + {rodText(r)}
            </KitButton>
          ))}
          {P.subtract &&
            choices.map((r) => (
              <KitButton key={`m${r}`} variant="secondary" tone={toneOf(simp(r)[1])} disabled={full} onClick={() => add(-r)} aria-label={`${rodText(r)} 막대 빼기`}>
                − {rodText(r)}
              </KitButton>
            ))}
          <KitButton variant="ghost" disabled={!rods.length} onClick={() => setRods(rods.slice(0, -1))}>
            하나 지우기
          </KitButton>
          <KitButton variant="ghost" disabled={!rods.length} onClick={() => setRods([])}>
            모두 지우기
          </KitButton>
        </>
      }
    >
      <Stage
        xMin={xMin}
        xMax={xMax}
        yMin={yBottom - 0.9}
        yMax={0.75}
        height={rows.length * 50 + 40}
        grid={{ step: [1, 100] }}
        label={`막대 그림. 전체 길이 약 ${fmtNum(total, { digits: 2 })}`}
      >
        {rows.map((row) => (
          <Label key={row.key} x={xMin} y={yOf(row.key) + H / 2} place="ne" size={11} tone="soft" gap={2}>
            {row.title}
          </Label>
        ))}
        {target && (
          <g>
            <Rect x={0} y={yOf("target") - H / 2} width={targetLen} height={H} tone="gold" weight={2} dashed fillTone="gold" fillOpacity={0.15} />
            <Label x={targetLen / 2} y={yOf("target")} place="c" size={13} weight="bold" tone="gold" tex={coeffTex(target)} />
          </g>
        )}
        {compareLen > 0 && bar("cmp", 0, compareLen, simp(P.compare)[1], rodText(P.compare), yOf("compare"), 0.35)}
        {plus.map((b, i) => bar(`p${i}`, b.x, b.len, simp(b.r)[1], rodText(b.r), yOf("plus")))}
        {minus.map((b, i) => bar(`m${i}`, b.x, b.len, simp(b.r)[1], `−${rodText(b.r)}`, yOf("minus"), 0.35))}
        {allPos
          ? totalSegs.map((sg, i) => bar(`t${i}`, sg.x, sg.len, sg.base, rodText(sg.base), yOf("total"), 0.55))
          : total !== 0 && <Rect x={Math.min(0, total)} y={yOf("total") - H / 2} width={Math.abs(total)} height={H} tone="ink" weight={1.5} fillTone="ink" fillOpacity={0.2} />}
        {Array.from({ length: Math.floor(xMax) - Math.ceil(xMin) + 1 }, (_, i) => Math.ceil(xMin) + i).map((v) => (
          <Label key={`n${v}`} x={v} y={yBottom - H / 2} place="s" size={11} tone="faint" gap={6}>
            {fmtNum(v)}
          </Label>
        ))}
      </Stage>
    </WidgetFrame>
  );
}
