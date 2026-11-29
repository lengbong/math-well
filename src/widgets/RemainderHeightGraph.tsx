"use client";
/**
 * 나머지 = 높이(고1 나머지정리·인수정리·고차방정식).
 * y = f(x)의 그래프 위에서 x축의 점 a를 끌면, x = a에서의 높이 f(a)가 주황 막대로 보인다.
 * 그 막대의 높이가 f(x)를 x − a로 나눈 나머지와 같다(나머지정리).
 * - overlay: (x − a)Q(x)의 그래프(점선)를 겹쳐, f(x)와의 간격이 어디서나 나머지 R로 같다는 것을 본다
 * - roots: 높이가 0인 곳(그래프가 x축과 만나는 곳)을 찾아 인수 x − a를 하나씩 떼어 낸다(인수정리, 고차방정식)
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FunctionPlot,
  KitButton,
  Label,
  Point,
  Readout,
  Segment,
  Stage,
  Tex,
  Toggle,
  WidgetFrame,
  clamp,
  fmtFrac,
  josa,
  onHorizontal,
  roundTo,
  texFrac,
  texPoly,
  useReportState,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "나머지는 높이",
  description: "그래프 위 x = a에서의 높이가 x − a로 나눈 나머지와 같다는 것을 보고, 높이가 0인 곳에서 인수를 떼어 내요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - f: 다항식 계수(오름차순, 4차까지). 기본 [1, −3, 0, 1] (x³ − 3x + 1)
 * - fTex: 식을 보여 줄 TeX(기본: 전개식)
 * - a: 처음 a. 기본 0
 * - aRange: [최소, 최대, 간격]. 기본 [−4, 4, 1]
 * - k: 나누는 식을 k(x − a) = kx − ka 꼴로 보여 줄 때의 k(remainder 모드). 기본 1
 * - view: [xMin, xMax, yMin, yMax]. 기본 [−4.5, 4.5, −8, 10]
 * - mode: "remainder"(기본) | "roots"
 * - overlay: (x − a)Q(x) 겹쳐 보기 스위치를 보일지(remainder). 기본 true. overlayOn: 처음에 켤지. 기본 false
 * - candidates: 정수·유리수 근의 후보(±상수항의 약수/최고차항 계수의 약수)를 x축에 표시. 기본 false
 *
 * onState: { a, value(= f(a) = 나머지), quotient(오름차순), roots(떼어 낸 근), rest(남은 몫, 오름차순), restDeg, canPeel, done, overlay }
 *   done(roots) = 남은 몫이 상수이거나, x축과 만나지 않는 이차식
 */
type Params = {
  f?: number[];
  fTex?: string;
  a?: number;
  aRange?: number[];
  k?: number;
  view?: number[];
  mode?: string;
  overlay?: boolean;
  overlayOn?: boolean;
  candidates?: boolean;
};

export interface RemainderHeightGraphState {
  a: number;
  value: number;
  quotient: number[];
  roots: number[];
  rest: number[];
  restDeg: number;
  canPeel: boolean;
  done: boolean;
  overlay: boolean;
}

const EPS = 1e-9;
const isNums = (v: unknown): v is number[] => Array.isArray(v) && v.length > 0 && v.every((n) => typeof n === "number" && Number.isFinite(n));
const evalPoly = (c: number[], x: number) => c.reduceRight((acc, k) => acc * x + k, 0);
const clean = (v: number) => (Math.abs(v) < EPS ? 0 : Math.round(v * 1e9) / 1e9);
/** 조립제법: c(x)를 x − a로 나눈 몫(오름차순)과 나머지 */
function synth(c: number[], a: number): { q: number[]; r: number } {
  const n = c.length - 1;
  const desc: number[] = [];
  let acc = 0;
  for (let i = n; i >= 0; i--) {
    acc = acc * a + c[i];
    desc.push(acc);
  }
  const r = desc.pop()!;
  return { q: desc.reverse().map(clean), r: clean(r) };
}
const trim = (c: number[]) => {
  const o = [...c];
  while (o.length > 1 && Math.abs(o[o.length - 1]) < EPS) o.pop();
  return o;
};
function divisorsOf(n: number) {
  n = Math.abs(Math.round(n));
  if (!n) return [];
  const out: number[] = [];
  for (let d = 1; d <= n; d++) if (n % d === 0) out.push(d);
  return out;
}
const factorTex = (r: number, pow = 1) => {
  const base = r === 0 ? "x" : `(x ${r > 0 ? "-" : "+"} ${texFrac(Math.abs(r))})`;
  return pow > 1 ? `${base}^{${pow}}` : base;
};
const xMinusA = (a: number) => (a === 0 ? "x" : `x ${a > 0 ? "-" : "+"} ${texFrac(Math.abs(a))}`);

export default function RemainderHeightGraph({ params, onState }: WidgetProps<Params, RemainderHeightGraphState>) {
  const p = withDefaults(params, {
    f: [1, -3, 0, 1] as number[],
    fTex: undefined as string | undefined,
    a: 0,
    aRange: [-4, 4, 1] as number[],
    k: 1,
    view: [-4.5, 4.5, -8, 10] as number[],
    mode: "remainder",
    overlay: true,
    overlayOn: false,
    candidates: false,
  });
  const f = isNums(p.f) ? trim(p.f) : [1, -3, 0, 1];
  const [aMin, aMax, aStep] = p.aRange.length === 3 && p.aRange[1] > p.aRange[0] && p.aRange[2] > 0 ? p.aRange : [-4, 4, 1];
  const [xMin, xMax, yMin, yMax] = p.view.length === 4 ? p.view : [-4.5, 4.5, -8, 10];
  const roots = p.mode === "roots";
  const snapA = (v: number) => clamp(roundTo(v, aStep, aMin), aMin, aMax);

  const [a, setA] = useState(() => snapA(p.a));
  const [overlay, setOverlay] = useState(p.overlayOn);
  const [found, setFound] = useState<number[]>([]);

  const value = clean(evalPoly(f, a));
  const { q: quotient } = synth(f, a);
  // 지금까지 떼어 낸 뒤 남은 몫
  let rest = f;
  for (const r of found) rest = synth(rest, r).q;
  rest = trim(rest);
  const restDeg = rest.length - 1;
  const restVal = clean(evalPoly(rest, a));
  const canPeel = roots && restDeg >= 1 && restVal === 0;
  const disc = restDeg === 2 ? rest[1] * rest[1] - 4 * rest[2] * rest[0] : 0;
  const done = roots && (restDeg === 0 || (restDeg === 2 && disc < -EPS));
  useReportState(onState, { a, value, quotient, roots: [...found].sort((x, y) => x - y), rest, restDeg, canPeel, done, overlay });

  const fTex = p.fTex ?? texPoly(f, { frac: true });
  const k = p.k || 1;
  const divTex = k === 1 ? xMinusA(a) : texPoly([-k * a, k], { frac: true });
  const qShown = quotient.map((v) => v / k);
  const clampY = (y: number) => clamp(y, yMin, yMax);
  const barTop = clampY(value);

  // 인수분해 꼴
  const groups = new Map<number, number>();
  for (const r of found) groups.set(r, (groups.get(r) ?? 0) + 1);
  // 남은 몫이 상수(최고차항 계수)이면 앞에 쓴다: 2(x − 1)(x + 1), −(x − 1)
  const lead = restDeg === 0 ? (rest[0] === 1 ? "" : rest[0] === -1 ? "-" : texFrac(rest[0])) : "";
  const restTex = restDeg === 0 ? "" : `(${texPoly(rest, { frac: true })})`;
  const factored = found.length ? lead + [...groups.entries()].map(([r, n]) => factorTex(r, n)).join("") + restTex : texPoly(f, { frac: true });

  // 후보
  const cands: number[] = [];
  if (p.candidates) {
    const c0 = f[0],
      cn = f[f.length - 1];
    const set = new Set<number>();
    if (c0 === 0) set.add(0);
    for (const d of divisorsOf(c0)) for (const e of divisorsOf(cn)) [d / e, -d / e].forEach((v) => set.add(v));
    for (const v of [...set].sort((x, y) => x - y)) if (v >= aMin && v <= aMax) cands.push(v);
  }

  const gapXs = [a - 2, a + 2].filter((x) => x > xMin + 0.3 && x < xMax - 0.3);

  return (
    <WidgetFrame
      hint={roots ? "x축의 점 a를 끌어 높이가 0인 곳을 찾아보세요" : "x축의 점 a를 끌어 막대의 높이를 보세요"}
      readout={
        <>
          <Readout label="식">
            <span className="text-strand-function">
              <Tex>{`f(x) = ${fTex}`}</Tex>
            </span>
          </Readout>
          {!roots && (
            <>
              <Readout label="나누는 식">
                <Tex>{divTex}</Tex>
              </Readout>
              <Readout label="높이 = 나머지" tone="gold" emphasis>
                <Tex>{`f(${texFrac(a)}) = ${texFrac(value)}`}</Tex>
              </Readout>
              <Readout label="나눗셈">
                <span className="inline-flex flex-wrap items-baseline gap-x-1">
                  <Tex>{`f(x) = (${divTex})(${texPoly(qShown, { frac: true })})`}</Tex>
                  <span className="text-gold">
                    <Tex>{value < 0 ? `-\\,${texFrac(-value)}` : `+\\,${texFrac(value)}`}</Tex>
                  </span>
                </span>
              </Readout>
            </>
          )}
          {roots && (
            <>
              <Readout label="x = a에서의 높이" tone={value === 0 ? "good" : "gold"} emphasis>
                <Tex>{`f(${texFrac(a)}) = ${texFrac(value)}`}</Tex>
              </Readout>
              <Readout label="지금까지">
                <Tex>{`f(x) = ${factored || "1"}`}</Tex>
              </Readout>
              {canPeel ? (
                <Readout tone="good" emphasis>
                  높이가 0이에요! <Tex>{xMinusA(a)}</Tex>{josa(xMinusA(a), "은/는").slice(xMinusA(a).length)} 인수예요
                </Readout>
              ) : value === 0 && found.includes(a) ? (
                <Readout tone="soft">이미 떼어 낸 인수예요</Readout>
              ) : null}
              {done && (
                <Readout tone="good" emphasis>
                  {restDeg === 0 ? "일차식의 곱으로 모두 쪼갰어요" : "남은 이차식은 x축과 만나지 않아요(실근 없음)"}
                </Readout>
              )}
            </>
          )}
          {cands.length > 0 && <Readout label="넣어 볼 후보">{cands.map((c) => fmtFrac(c)).join(", ")}</Readout>}
        </>
      }
      controls={
        roots || p.overlay ? (
        <>
          {roots && (
            <>
              <KitButton variant="primary" tone="good" disabled={!canPeel} onClick={() => setFound((o) => [...o, a])}>
                인수 떼어 내기
              </KitButton>
              <KitButton variant="ghost" disabled={!found.length} onClick={() => setFound([])}>
                처음으로
              </KitButton>
            </>
          )}
          {!roots && p.overlay && <Toggle label="(x − a)Q(x) 겹쳐 보기" checked={overlay} onChange={setOverlay} />}
        </>
        ) : undefined
      }
    >
      <Stage
        xMin={xMin}
        xMax={xMax}
        yMin={yMin}
        yMax={yMax}
        aspect={0.72}
        grid
        axes
        label={`y = f(x)의 그래프. x = ${fmtFrac(a)}에서 높이 ${fmtFrac(value)}`}
      >
        {cands.map((c) => (
          <Point key={c} x={c} y={0} tone="gold" radius={4} hollow />
        ))}
        {!roots && overlay && (
          <>
            <FunctionPlot f={(x) => evalPoly(f, x) - value} tone="soft" weight={2} dashed />
            {gapXs.map((x) => {
              const top = evalPoly(f, x),
                bot = top - value;
              if (Math.max(top, bot) < yMin || Math.min(top, bot) > yMax || value === 0) return null;
              return <Segment key={x} from={[x, clampY(bot)]} to={[x, clampY(top)]} tone="gold" weight={4} opacity={0.7} />;
            })}
          </>
        )}
        {roots && restDeg >= 1 && found.length > 0 && <FunctionPlot f={(x) => evalPoly(rest, x)} tone="soft" weight={1.8} dashed />}
        <FunctionPlot f={(x) => evalPoly(f, x)} tone="function" />
        {value !== 0 && <Segment from={[a, 0]} to={[a, barTop]} tone="gold" weight={7} />}
        {value !== 0 && (
          <Label x={a} y={barTop} place={value > 0 ? "n" : "s"} tone="gold" weight="bold">
            {`높이 ${fmtFrac(value)}`}
          </Label>
        )}
        {found.map((r) => (
          <Point key={`f${r}`} x={r} y={0} tone="good" radius={7} />
        ))}
        {value === 0 && <Point x={a} y={0} tone="good" radius={9} hollow />}
        <DragPoint
          x={a}
          y={0}
          label="나누는 식의 a"
          tone="brand"
          constrain={onHorizontal(0, aMin, aMax)}
          snap={(pt) => [snapA(pt[0]), 0]}
          keyStep={aStep}
          aria={{ now: a, min: aMin, max: aMax }}
          valueText={() => `a = ${fmtFrac(a)}, 높이 ${fmtFrac(value)}`}
          bubble={() => `a = ${fmtFrac(a)}`}
          onChange={(pt) => setA(snapA(pt[0]))}
        />
      </Stage>
    </WidgetFrame>
  );
}
