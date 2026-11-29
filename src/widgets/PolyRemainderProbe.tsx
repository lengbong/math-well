"use client";
/**
 * 나머지 탐침: 다항식 f(x)를 x − a로 나눌 때, a를 움직이며 세 가지를 나란히 본다.
 * - 그래프 위의 점 (a, f(a)): 점의 높이가 곧 f(a).
 * - 조립제법 표: 계수만 써서 x − a로 나눈 몫과 나머지.
 * - 대입한 값 f(a).
 * a를 어디에 두어도 "나눗셈의 나머지 = f(a)"가 되는 것을 알아채게 한다(나머지정리).
 * 점이 x축에 닿으면 나머지가 0, 곧 나누어떨어진다(인수정리).
 * free를 주면 계수 하나를 k로 두고 학생이 바꾼다(미정계수 정하기).
 * fill을 켜면 조립제법 표를 한 칸씩 채우며 계산 순서를 따라간다.
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FunctionPlot,
  KitButton,
  Label,
  Readout,
  Segment,
  Stage,
  Stepper,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  isLocked,
  josa,
  roundTo,
  texFrac,
  texPoly,
  useReportState,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "나머지 탐침",
  description: "x − a로 나눈 나머지와 f(a)를 나란히 놓고 a를 움직여, 둘이 늘 같다는 것을 확인해요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - coefs: f(x)의 계수. **높은 차수부터**. 기본 [1, -2, -1, 5] (x³ − 2x² − x + 5). 2~5차
 * - a: 처음 a. 기본 1.  aRange: [최소, 최대]. 기본 [-3, 3].  aStep: 1 또는 0.5. 기본 1
 * - free: k로 둘 계수의 자리(coefs에서 0부터 센 번호). 주면 k 스테퍼가 생긴다.  kRange: 기본 [-6, 6]
 * - graph, table: 그래프·조립제법 표를 보일지. 기본 true
 * - fill: true면 조립제법 표를 '다음 칸' 버튼으로 한 칸씩 채운다. 기본 false
 * - lock: true | ["a", "k"]
 *
 * onState의 계수 배열도 높은 차수부터
 */
type Params = {
  coefs?: number[];
  a?: number;
  aRange?: number[];
  aStep?: number;
  free?: number;
  kRange?: number[];
  graph?: boolean;
  table?: boolean;
  fill?: boolean;
  lock?: boolean | string[];
};

export interface PolyRemainderProbeState {
  a: number;
  /** free가 있을 때 k의 값 */
  k: number | null;
  coefs: number[];
  /** x − a로 나눈 나머지 = f(a) */
  remainder: number;
  quotient: number[];
  divisible: boolean;
  /** fill 모드에서 표를 끝까지 채웠는지(아니면 늘 true) */
  filled: boolean;
}

/** 조립제법: 높은 차수부터의 계수 → 아래 줄(몫의 계수 + 나머지), 가운데 줄 */
export function synthetic(coefs: number[], a: number) {
  const bottom: number[] = [];
  const mid: number[] = [0];
  coefs.forEach((c, i) => {
    if (i > 0) mid.push(cleanFloat(a * bottom[i - 1]));
    bottom.push(cleanFloat(c + (i > 0 ? mid[i] : 0)));
  });
  return { bottom, mid, quotient: bottom.slice(0, -1), remainder: bottom[bottom.length - 1] };
}
export const texDesc = (desc: number[], opts?: { frac?: boolean }) => texPoly([...desc].reverse(), opts);
/** x − a */
export function texMinus(a: number) {
  if (a === 0) return "x";
  return `x ${a < 0 ? "+" : "-"} ${texFrac(Math.abs(a))}`;
}
const num = (v: number) => texFrac(v);

/**
 * 조립제법 표. shown: 채워 보일 칸 수(아래 첫 칸 → 가운데·아래를 번갈아). 생략하면 모두.
 */
export function SynthTable({ coefs, a, shown }: { coefs: number[]; a: number; shown?: number }) {
  const { bottom, mid } = synthetic(coefs, a);
  const n = coefs.length;
  const total = 2 * n - 1;
  const upTo = shown ?? total;
  const midOn = (i: number) => i > 0 && 2 * i - 1 < upTo;
  const botOn = (i: number) => 2 * i < upTo;
  const rem = bottom[n - 1];
  const cell = "h-9 min-w-9 whitespace-nowrap px-2 text-right align-middle";
  return (
    <div className="overflow-x-auto py-1">
      <table className="mx-auto border-separate border-spacing-0 text-base sm:text-lg" aria-label={`조립제법 표, a는 ${a}`}>
        <tbody>
          <tr>
            <td className={`${cell} border-r-2 border-ink font-semibold text-brand`}>
              <Tex>{num(a)}</Tex>
            </td>
            {coefs.map((c, i) => (
              <td key={i} className={`${cell} text-ink`}>
                <Tex>{num(c)}</Tex>
              </td>
            ))}
          </tr>
          <tr>
            <td className={`${cell} border-r-2 border-ink`} />
            {mid.map((m, i) => (
              <td key={i} className={`${cell} border-b-2 border-ink text-brand`}>
                {midOn(i) && <Tex>{num(m)}</Tex>}
              </td>
            ))}
          </tr>
          <tr>
            <td className={cell} />
            {bottom.map((b, i) => (
              <td key={i} className={`${cell} ${i === n - 1 ? `border-l-2 border-dashed border-ink-soft font-semibold ${rem === 0 ? "text-good" : "text-gold"}` : "font-semibold text-strand-algebra"}`}>
                {botOn(i) && <Tex>{num(b)}</Tex>}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

const DEF = [1, -2, -1, 5];
const okCoefs = (v: unknown): v is number[] => Array.isArray(v) && v.length >= 3 && v.length <= 6 && v.every((n) => Number.isInteger(n));

export default function PolyRemainderProbe({ params, onState }: WidgetProps<Params, PolyRemainderProbeState>) {
  const p = withDefaults(params, {
    coefs: DEF,
    a: 1,
    aRange: [-3, 3] as number[],
    aStep: 1,
    free: undefined as number | undefined,
    kRange: [-6, 6] as number[],
    graph: true,
    table: true,
    fill: false,
    lock: false as boolean | string[],
  });
  const base = okCoefs(p.coefs) ? p.coefs : DEF;
  const aStep = p.aStep === 0.5 ? 0.5 : 1;
  const aMin = Math.min(p.aRange[0] ?? -3, p.aRange[1] ?? 3);
  const aMax = Math.max(p.aRange[0] ?? -3, p.aRange[1] ?? 3);
  const kMin = Math.min(p.kRange[0] ?? -6, p.kRange[1] ?? 6);
  const kMax = Math.max(p.kRange[0] ?? -6, p.kRange[1] ?? 6);
  const free = typeof p.free === "number" && Number.isInteger(p.free) && p.free >= 0 && p.free < base.length ? p.free : null;
  const fitA = (v: number) => clamp(roundTo(v, aStep, 0), aMin, aMax);

  const [a, setA0] = useState(() => fitA(p.a));
  const [k, setK0] = useState(() => (free === null ? 0 : clamp(base[free], kMin, kMax)));
  const n = base.length;
  const total = 2 * n - 1;
  const [shown, setShown] = useState(p.fill ? 0 : total);
  const setA = (v: number) => {
    setA0(fitA(v));
    if (p.fill) setShown(0);
  };
  const setK = (v: number) => {
    setK0(v);
    if (p.fill) setShown(0);
  };

  const coefs = free === null ? base : base.map((c, i) => (i === free ? k : c));
  const f = (x: number) => coefs.reduce((s, c) => s * x + c, 0);
  const { bottom, mid, quotient, remainder } = synthetic(coefs, a);
  const filled = shown >= total;
  const divisible = remainder === 0;
  useReportState(onState, { a, k: free === null ? null : k, coefs, remainder, quotient, divisible, filled });

  // f(x) 글: k 자리는 문자 k로
  const fTex = (() => {
    if (free === null) return texDesc(coefs);
    let out = "";
    coefs.forEach((c, i) => {
      const deg = n - 1 - i;
      const v = deg === 0 ? "" : deg === 1 ? "x" : `x^{${deg}}`;
      if (i === free) out += `${out ? " + " : ""}k${v}`;
      else if (c !== 0) {
        const mag = Math.abs(c);
        const body = v && mag === 1 ? v : `${mag}${v}`;
        out += out ? ` ${c < 0 ? "-" : "+"} ${body}` : `${c < 0 ? "-" : ""}${body}`;
      }
    });
    return out;
  })();
  const aT = a < 0 || !Number.isInteger(a) ? `\\left(${num(a)}\\right)` : `${a}`;
  const subTex = coefs
    .map((c, i) => {
      if (c === 0) return null;
      const deg = n - 1 - i;
      const mag = Math.abs(c);
      const body = deg === 0 ? `${mag}` : `${mag === 1 ? "" : `${mag} \\cdot `}${aT}${deg > 1 ? `^{${deg}}` : ""}`;
      return [c < 0 ? "-" : "+", body] as const;
    })
    .filter((t): t is readonly ["-" | "+", string] => !!t)
    .map(([s, b], i) => (i === 0 ? `${s === "-" ? "-" : ""}${b}` : ` ${s} ${b}`))
    .join("");

  // 그래프 범위: 정수 a에서의 값들이 모두 보이게
  const vals: number[] = [0];
  for (let x = aMin; x <= aMax; x += aStep) vals.push(f(x));
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const pad = Math.max(1, (hi - lo) * 0.14);
  const fa = f(a);

  // fill 모드의 다음 칸 설명
  let fillNote: ReactNode = null;
  if (p.fill && !filled) {
    if (shown === 0) fillNote = `맨 앞 계수 ${josa(String(coefs[0]).replace("-", "−"), "을/를")} 그대로 아래로 내려요.`;
    else if (shown % 2 === 1) {
      const i = (shown + 1) / 2;
      fillNote = (
        <>
          방금 내려 쓴 수에 a를 곱해 대각선 위에 써요: <Tex>{`${num(bottom[i - 1])} \\times ${aT} = ${num(mid[i])}`}</Tex>
        </>
      );
    } else {
      const i = shown / 2;
      fillNote = (
        <>
          세로로 더해서 아래에 써요: <Tex>{`${num(coefs[i])} + ${mid[i] < 0 ? `\\left(${num(mid[i])}\\right)` : num(mid[i])} = ${num(bottom[i])}`}</Tex>
        </>
      );
    }
  }

  const lockedA = isLocked(p.lock, "a");
  // "x − 3으로", "x + 2로", "x로": 끝에 읽히는 수에 맞춘 조사
  const absA = Math.abs(a);
  const byJosa = a === 0 ? "로" : josa(Number.isInteger(absA) ? absA : `${absA * 2}/2`, "으로/로").replace(/^[\d/]+/, "");
  const qAsc = [...quotient].reverse();
  const idTex = `f(x) = (${texMinus(a)})${qAsc.filter((v) => v !== 0).length > 1 ? `(${texPoly(qAsc, { frac: true })})` : `\\cdot ${texPoly(qAsc, { frac: true })}`}${remainder === 0 ? "" : remainder < 0 ? ` - ${num(-remainder)}` : ` + ${num(remainder)}`}`;

  return (
    <WidgetFrame
      hint={lockedA ? (free !== null ? "k를 바꿔 보세요" : undefined) : p.graph ? "점을 끌거나 a를 바꿔 보세요" : "a를 바꿔 보세요"}
      readout={
        <>
          {p.fill && !filled ? (
            <Readout label="채운 칸" tone="ink">
              {`${shown} / ${total}`}
            </Readout>
          ) : (
            <Readout label="대입" tone="function" emphasis>
              <Tex>{`f(${num(a)}) = ${num(fa)}`}</Tex>
            </Readout>
          )}
          {(!p.fill || filled) && (
            <Readout label={<Tex>{`${texMinus(a)}\\text{${byJosa} 나눈 나머지}`}</Tex>} tone={divisible ? "good" : "gold"} emphasis>
              <Tex>{num(remainder)}</Tex>
            </Readout>
          )}
          {divisible && (!p.fill || filled) && (
            <Readout tone="good" emphasis>
              나누어떨어져요
            </Readout>
          )}
          {free !== null && (
            <Readout label="k" tone="ink">
              <Tex>{num(k)}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!lockedA && (
            <Stepper label={<Tex>{"a\\text{의 값}"}</Tex>} ariaLabel="a의 값" value={a} onChange={setA} min={aMin} max={aMax} step={aStep} tone="brand" format={(v) => <Tex>{num(v)}</Tex>} />
          )}
          {free !== null && !isLocked(p.lock, "k") && (
            <Stepper label={<Tex>{"k\\text{의 값}"}</Tex>} ariaLabel="k의 값" value={k} onChange={setK} min={kMin} max={kMax} tone="algebra" format={(v) => String(v).replace("-", "−")} />
          )}
          {p.fill && (
            <div className="flex flex-wrap gap-2">
              <KitButton variant="primary" tone="algebra" disabled={filled} onClick={() => setShown((s) => Math.min(total, s + 1))}>
                다음 칸
              </KitButton>
              <KitButton variant="ghost" disabled={shown === 0} onClick={() => setShown(0)}>
                표 지우기
              </KitButton>
            </div>
          )}
        </>
      }
      footer={
        <div className="text-ink">
          {fillNote ? (
            <p>{fillNote}</p>
          ) : (
            <>
              <p className="overflow-x-auto">
                <Tex>{`f(${num(a)}) = ${subTex} = ${num(fa)}`}</Tex>
              </p>
              {p.table && (
                <p className="mt-1 overflow-x-auto">
                  <Tex>{idTex}</Tex>
                </p>
              )}
            </>
          )}
        </div>
      }
    >
      <div className="flex flex-col gap-2 py-1">
        <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 px-2 text-base text-ink sm:text-lg">
          <span className="whitespace-nowrap">
            <Tex>{`f(x) = ${fTex}`}</Tex>
          </span>
          <span className="whitespace-nowrap">
            <span className="mr-2 text-ink-faint">÷</span>
            <span className="rounded-lg bg-brand-soft px-2 py-0.5">
              <Tex>{`(${texMinus(a)})`}</Tex>
            </span>
          </span>
        </p>
        {p.graph && (
          <div className="mx-auto w-full max-w-xl">
            <Stage
              xMin={aMin - 0.7}
              xMax={aMax + 0.7}
              yMin={lo - pad}
              yMax={hi + pad}
              aspect={0.56}
              grid
              axes={{ xLabel: "x", yLabel: "y" }}
              label={`y = f(x)의 그래프와 점 (${a}, ${fa})`}
            >
              <FunctionPlot f={f} />
              <Segment from={[a, 0]} to={[a, fa]} tone={divisible ? "good" : "gold"} weight={4} />
              <Label x={a} y={fa / 2} place="e" tone={divisible ? "good" : "gold"} weight="bold">
                {Math.abs(fa) < (hi - lo + 2 * pad) * 0.22 ? "" : `높이 ${String(cleanFloat(fa)).replace("-", "−")}`}
              </Label>
              <DragPoint
                x={a}
                y={fa}
                label="그래프 위의 점. 좌우 화살표로 a를 바꿔요"
                tone={divisible ? "good" : "brand"}
                disabled={lockedA}
                keyStep={aStep}
                snap={([x]) => {
                  const v = fitA(x);
                  return [v, f(v)];
                }}
                clampToStage={false}
                onChange={([x]) => setA(x)}
                bubble={([x]) => `a = ${String(cleanFloat(x)).replace("-", "−")}`}
              />
            </Stage>
          </div>
        )}
        {p.table && <SynthTable coefs={coefs} a={a} shown={p.fill ? shown : undefined} />}
      </div>
    </WidgetFrame>
  );
}
