"use client";
/**
 * 항등식 겹치기(고1 항등식과 나머지정리).
 * 등식의 왼쪽(파랑)과 오른쪽(분홍)을 각각 그래프로 그린다.
 * - 두 그래프가 몇 점에서만 만나면 그 x에서만 참 = 방정식
 * - 완전히 겹치면 어떤 x를 넣어도 참 = 항등식
 * 오른쪽 식의 미정계수를 바꿔 두 그래프를 완전히 겹치게 만들고, x 값 막대로 "몇 군데만 맞춰도 겹친다"를 확인한다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { FunctionPlot, Label, Point, Readout, Segment, Slider, Stage, Stepper, Tex, WidgetFrame, fmtNum, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "항등식 겹치기",
  description: "등식의 양쪽을 그래프로 그려, 몇 점에서만 만나면 방정식, 완전히 겹치면 항등식임을 보고 미정계수를 맞춰 겹쳐 봐요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - left: 왼쪽 식의 계수(오름차순). 기본 [2, 3, 1] (x²+3x+2)
 * - leftTex: 왼쪽 식을 보여 줄 TeX(주면 이것으로). 예 "(x+1)^2"
 * - form: "power"(기본, a x² + b x + c) | "shift"(a(x−h)² + b(x−h) + c)
 * - h: shift의 h. 기본 1
 * - deg: 오른쪽 식의 차수. 기본 왼쪽과 같게
 * - right: 오른쪽 미정계수의 처음 값(오름차순). 기본 모두 0
 * - rightTex: 오른쪽이 모두 잠겼을 때 보여 줄 TeX
 * - lock: true(오른쪽 고정) | 잠글 계수 이름 목록(예 ["a"])
 * - view: [xMin, xMax, yMin, yMax]. 기본 [−4, 4, −3, 9]
 * - probe: x 값 막대의 처음 위치. 기본 −3
 *
 * onState: { right(미정계수 오름차순), expanded(오른쪽을 전개한 계수), identical, meets(만나는 점 수, 겹치면 −1), probe, equalAtProbe }
 */
type Params = {
  left?: number[];
  leftTex?: string;
  form?: string;
  h?: number;
  deg?: number;
  right?: number[];
  rightTex?: string;
  lock?: boolean | string[];
  view?: number[];
  probe?: number;
};

export interface IdentityCurveMatcherState {
  right: number[];
  expanded: number[];
  identical: boolean;
  meets: number;
  probe: number;
  equalAtProbe: boolean;
}

const NAMES = ["a", "b", "c", "d", "e"];
const isNums = (v: unknown): v is number[] => Array.isArray(v) && v.length > 0 && v.every((n) => typeof n === "number" && Number.isFinite(n));
const evalPoly = (c: number[], x: number) => c.reduceRight((acc, k) => acc * x + k, 0);
const binom = (n: number, k: number) => {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return r;
};
/** Σ r_k (x − h)^k 를 전개 */
function expandShift(r: number[], h: number) {
  const out = Array(r.length).fill(0);
  r.forEach((rk, k) => {
    for (let j = 0; j <= k; j++) out[j] += rk * binom(k, j) * (-h) ** (k - j);
  });
  return out.map((v) => (Math.abs(v) < 1e-12 ? 0 : v));
}
function termTex(c: number, d: number, plus: boolean) {
  const mag = Math.abs(c);
  const v = d === 0 ? "" : d === 1 ? "x" : `x^{${d}}`;
  const body = d === 0 ? fmtNum(mag).replace("−", "-") : mag === 1 ? v : `${fmtNum(mag)}${v}`;
  return `${c < 0 ? "-" : plus ? "+" : ""}${body}`;
}
function polyTex(c: number[]) {
  let out = "";
  for (let d = c.length - 1; d >= 0; d--) if (c[d]) out += (out ? " " : "") + termTex(c[d], d, !!out);
  return out || "0";
}
/** 서로 다른 실근의 개수(차수 3 이하) */
function realRootCount(c: number[]) {
  const t = [...c];
  while (t.length > 1 && Math.abs(t[t.length - 1]) < 1e-12) t.pop();
  const d = t.length - 1;
  if (d <= 0) return t[0] === 0 ? -1 : 0;
  if (d === 1) return 1;
  if (d === 2) {
    const D = t[1] * t[1] - 4 * t[2] * t[0];
    return Math.abs(D) < 1e-9 ? 1 : D > 0 ? 2 : 0;
  }
  // 표본으로 부호 바뀜 + 0 근처
  let n = 0,
    prev = evalPoly(t, -60);
  for (let i = 1; i <= 12000; i++) {
    const x = -60 + i * 0.01;
    const v = evalPoly(t, x);
    if (Math.abs(v) < 1e-9 || (prev !== 0 && Math.sign(v) !== Math.sign(prev) && Math.abs(prev) > 1e-9)) n++;
    prev = v;
  }
  return n;
}

export default function IdentityCurveMatcher({ params, onState }: WidgetProps<Params, IdentityCurveMatcherState>) {
  const p = withDefaults(params, {
    left: [2, 3, 1] as number[],
    leftTex: undefined as string | undefined,
    form: "power",
    h: 1,
    deg: undefined as number | undefined,
    right: undefined as number[] | undefined,
    rightTex: undefined as string | undefined,
    lock: false as boolean | string[],
    view: [-4, 4, -3, 9] as number[],
    probe: -3,
  });
  const left = isNums(p.left) ? p.left : [2, 3, 1];
  const deg = typeof p.deg === "number" ? Math.max(1, Math.min(3, Math.round(p.deg))) : Math.max(1, left.length - 1);
  const shift = p.form === "shift";
  const h = p.h;
  const [xMin, xMax, yMin, yMax] = p.view.length === 4 ? p.view : [-4, 4, -3, 9];
  const names = Array.from({ length: deg + 1 }, (_, k) => NAMES[deg - k]); // 오름차순 자리의 이름(최고차 = a)
  const [r, setR] = useState<number[]>(() => Array.from({ length: deg + 1 }, (_, k) => (isNums(p.right) ? (p.right[k] ?? 0) : 0)));
  const [probe, setProbe] = useState(p.probe);
  const allLocked = p.lock === true;

  const expanded = shift ? expandShift(r, h) : r;
  const diff = Array.from({ length: Math.max(left.length, expanded.length) }, (_, i) => (left[i] ?? 0) - (expanded[i] ?? 0));
  const identical = diff.every((v) => Math.abs(v) < 1e-9);
  const meets = identical ? -1 : realRootCount(diff);
  const L = evalPoly(left, probe),
    R = evalPoly(expanded, probe);
  const equalAtProbe = Math.abs(L - R) < 1e-9;
  useReportState(onState, { right: r, expanded, identical, meets, probe, equalAtProbe });

  const hx = h === 0 ? "x" : `(x ${h > 0 ? "-" : "+"} ${Math.abs(h)})`;
  const templ = names
    .map((nm, k) => ({ nm, k }))
    .reverse()
    .map(({ nm, k }, i) => `${i ? " + " : ""}${nm}${k === 0 ? "" : k === 1 ? (shift ? hx : "x") : shift ? `${hx}^{${k}}` : `x^{${k}}`}`)
    .join("");
  const leftShown = p.leftTex ?? polyTex(left);
  const rightShown = allLocked ? (p.rightTex ?? polyTex(expanded)) : templ;
  const clampY = (y: number) => Math.max(yMin, Math.min(yMax, y));

  return (
    <WidgetFrame
      hint={allLocked ? "x 값 막대를 움직여 두 식의 값을 비교해 보세요" : "오른쪽 식의 계수를 바꿔 분홍 그래프를 파란 그래프에 겹쳐 보세요"}
      readout={
        <>
          <Readout label="등식">
            <span className="inline-flex flex-wrap items-baseline gap-x-1">
              <span className="text-strand-function">
                <Tex>{leftShown}</Tex>
              </span>
              <Tex>=</Tex>
              <span className="text-strand-data">
                <Tex>{rightShown}</Tex>
              </span>
            </span>
          </Readout>
          {!allLocked && (
            <Readout label="지금 오른쪽">
              <span className="text-strand-data">
                <Tex>{polyTex(expanded)}</Tex>
              </span>
            </Readout>
          )}
          <Readout label={`x = ${fmtNum(probe)}일 때`}>
            <span className="text-strand-function">{fmtNum(L)}</span> {equalAtProbe ? "=" : "≠"} <span className="text-strand-data">{fmtNum(R)}</span>
          </Readout>
          {identical ? (
            <Readout tone="good" emphasis>
              완전히 겹쳐요: 어떤 x를 넣어도 참 → 항등식
            </Readout>
          ) : meets > 0 ? (
            <Readout tone="soft">
              {meets}개의 점에서만 만나요: 그 x에서만 참 → 방정식
            </Readout>
          ) : (
            <Readout tone="soft">만나지 않아요: 참이 되는 x가 없어요</Readout>
          )}
        </>
      }
      controls={
        <>
          <Slider label="x 값 막대" value={probe} onChange={setProbe} min={xMin} max={xMax} step={0.5} tone="ink" />
          {!allLocked &&
            names
              .map((nm, k) => ({ nm, k }))
              .reverse()
              .filter(({ nm }) => !isLocked(p.lock, nm))
              .map(({ nm, k }) => <Stepper key={nm} label={nm} ariaLabel={nm} value={r[k]} onChange={(v) => setR((o) => o.map((x, i) => (i === k ? v : x)))} min={-9} max={9} tone="data" />)}
        </>
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} aspect={0.68} grid axes label={`파란 그래프 ${leftShown}, 분홍 그래프 ${polyTex(expanded)}. ${identical ? "완전히 겹침" : `${Math.max(meets, 0)}개의 점에서 만남`}`}>
        <Segment from={[probe, yMin]} to={[probe, yMax]} tone="faint" weight={1.5} dashed />
        <FunctionPlot f={(x) => evalPoly(left, x)} tone="function" weight={identical ? 7 : 3} opacity={identical ? 0.5 : 1} />
        <FunctionPlot f={(x) => evalPoly(expanded, x)} tone="data" weight={2.5} dashed={!identical} />
        {L >= yMin && L <= yMax && <Point x={probe} y={L} tone="function" />}
        {R >= yMin && R <= yMax && <Point x={probe} y={R} tone="data" hollow />}
        <Label x={probe} y={clampY(Math.max(L, R))} place="ne">
          {equalAtProbe ? "같아요" : "달라요"}
        </Label>
      </Stage>
    </WidgetFrame>
  );
}
