"use client";
/**
 * 판별식 = 포물선이 x축과 만나는 점의 개수(고1 판별식).
 * y = ax² + bx + c 를 위아래·좌우로 움직이면 x축과 만나는 점(초록)이 2개 → 1개 → 0개로 바뀐다.
 * 두 점은 대칭축(파랑 점선)에서 양쪽으로 같은 거리(금색) √D / 2|a| 만큼 떨어져 있다.
 * 그 거리 속 √ 안의 수 D = b² − 4ac 가 0보다 크면 두 점, 0이면 한 점(중근), 0보다 작으면 x축 위에 점이 없다(허근).
 * 아래 D 바늘판이 세 구역(빨강·금색·초록) 중 어디를 가리키는지 같이 본다.
 */
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  FunctionPlot,
  Label,
  Point,
  Readout,
  Segment,
  Slider,
  Stage,
  Stepper,
  Tex,
  WidgetFrame,
  clamp,
  fmtFrac,
  fmtNum,
  gcd,
  isLocked,
  texFrac,
  texPoly,
  useWidgetState,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "판별식과 만나는 점",
  description: "포물선을 움직이며 x축과 만나는 점이 몇 개인지 세고, b² − 4ac의 부호와 맞춰 봐요.",
  strand: "algebra",
  lab: true,
};

export type DiscriminantCrossingCounterParams = {
  a?: number;
  b?: number;
  c?: number;
  aRange?: number[];
  bRange?: number[];
  cRange?: number[];
  /** 슬라이더에 보일 문자 이름. 예: cName "k" → "k (상수항)" */
  bName?: string;
  cName?: string;
  /** [xMin, xMax, yMin, yMax] */
  view?: number[];
  /** 판별식 D 계산과 바늘판 보이기. 기본 true */
  showD?: boolean;
  /** 대칭축과 양쪽 거리 보이기. 기본 true */
  showGap?: boolean;
  /** 근을 식으로 보이기. 기본 true */
  showRoots?: boolean;
  lock?: boolean | string[];
};

export type RootKind = "two-real" | "double" | "imaginary";

export interface DiscriminantCrossingCounterState {
  a: number;
  b: number;
  c: number;
  D: number;
  /** x축과 만나는 점의 개수 */
  count: number;
  kind: RootKind;
}

const KIND_TEXT: Record<RootKind, string> = {
  "two-real": "서로 다른 두 실근",
  double: "중근 (같은 두 실근)",
  imaginary: "서로 다른 두 허근",
};

/** √n = k√m (m은 제곱 인수 없음) */
function simplifySqrt(n: number): [number, number] {
  let k = 1;
  let m = n;
  for (let f = 2; f * f <= m; f++) {
    while (m % (f * f) === 0) {
      m /= f * f;
      k *= f;
    }
  }
  return [k, m];
}

/** 정수 계수 이차방정식의 근을 KaTeX로. 정수가 아니면 소수로 어림. */
export function rootsTex(a: number, b: number, c: number): string {
  const D = b * b - 4 * a * c;
  const ints = [a, b, c].every(Number.isInteger);
  const den = 2 * a;
  const p = -b / den;
  if (D === 0) return `x = ${texFrac(p)}`;
  if (!ints) {
    if (D > 0) {
      const s = Math.sqrt(D);
      const r = [(-b - s) / den, (-b + s) / den].sort((u, v) => u - v);
      return `x \\approx ${fmtNum(r[0]).replace("−", "-")},\\ ${fmtNum(r[1]).replace("−", "-")}`;
    }
    const q = Math.sqrt(-D) / Math.abs(den);
    return `x \\approx ${fmtNum(p).replace("−", "-")} \\pm ${fmtNum(q)}i`;
  }
  const [k, m] = simplifySqrt(Math.abs(D));
  const imag = D < 0 ? "i" : "";
  if (m === 1 && D > 0) {
    const r = [(-b - k) / den, (-b + k) / den].sort((u, v) => u - v);
    return `x = ${texFrac(r[0])},\\ ${texFrac(r[1])}`;
  }
  // p ± (k/|den|)·√m·i
  const g = gcd(k, Math.abs(den));
  const kn = k / g;
  const kd = Math.abs(den) / g;
  const rad = m === 1 ? "" : `\\sqrt{${m}}`;
  const core = `${kn === 1 && (rad || imag) ? "" : kn}${rad}${imag}`;
  const q = kd === 1 ? core : `\\frac{${core}}{${kd}}`;
  return `x = ${p === 0 ? "" : texFrac(p) + " "}\\pm ${q}`;
}

const range2 = (v: unknown, d: [number, number]): [number, number] =>
  Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === "number") && v[1] > v[0] ? (v as [number, number]) : d;

export default function DiscriminantCrossingCounter({ params, onState }: WidgetProps<DiscriminantCrossingCounterParams, DiscriminantCrossingCounterState>) {
  const p = withDefaults(params, {
    a: 1,
    b: -2,
    c: -3,
    aRange: [-3, 3] as number[],
    bRange: [-6, 6] as number[],
    cRange: [-6, 6] as number[],
    bName: "b",
    cName: "c",
    view: [-5, 5, -8, 8] as number[],
    showD: true,
    showGap: true,
    showRoots: true,
    lock: false as boolean | string[],
  });
  const aR = range2(p.aRange, [-3, 3]);
  const bR = range2(p.bRange, [-6, 6]);
  const cR = range2(p.cRange, [-6, 6]);
  const fixA = (v: number) => {
    const r = clamp(Math.round(v), aR[0], aR[1]);
    return r === 0 ? (aR[1] >= 1 ? 1 : -1) : r;
  };
  const [st, , patch] = useWidgetState<DiscriminantCrossingCounterState>(
    (() => {
      const a = fixA(p.a);
      const b = clamp(Math.round(p.b), bR[0], bR[1]);
      const c = clamp(Math.round(p.c), cR[0], cR[1]);
      const D = b * b - 4 * a * c;
      return { a, b, c, D, count: D > 0 ? 2 : D === 0 ? 1 : 0, kind: D > 0 ? "two-real" : D === 0 ? "double" : "imaginary" };
    })(),
    onState,
  );
  const { a, b, c } = st;
  const set = (na: number, nb: number, nc: number) => {
    const D = nb * nb - 4 * na * nc;
    patch({ a: na, b: nb, c: nc, D, count: D > 0 ? 2 : D === 0 ? 1 : 0, kind: D > 0 ? "two-real" : D === 0 ? "double" : "imaginary" });
  };
  const D = st.D;
  const kind = st.kind;
  const lk = (k: string) => isLocked(p.lock, k);

  const [xMin, xMax, yMin, yMax] = p.view.length === 4 && p.view[1] > p.view[0] && p.view[3] > p.view[2] ? p.view : [-5, 5, -8, 8];
  const f = (x: number) => a * x * x + b * x + c;
  const h = -b / (2 * a);
  const k = f(h);
  const gap = D >= 0 ? Math.sqrt(D) / (2 * Math.abs(a)) : 0;
  const roots = D > 0 ? [h - gap, h + gap] : D === 0 ? [h] : [];
  const exactish = Number.isInteger(Math.sqrt(Math.abs(D)));
  const rootText = (r: number) => (exactish ? fmtFrac(r) : `≈ ${fmtNum(r, { digits: 1 })}`);

  const eq = `${texPoly([c, b, a])} = 0`;
  const dCalc = `D = ${b < 0 ? `(${b})` : b}^{2} - 4 \\times ${a < 0 ? `(${a})` : a} \\times ${c < 0 ? `(${c})` : c} = ${D}`;

  const readout = (
    <>
      <Readout tone="function">
        <Tex>{eq}</Tex>
      </Readout>
      <Readout label="x축과 만나는 점" tone="good" emphasis>
        {st.count}개
      </Readout>
      {p.showD && (
        <Readout label="판별식" tone="gold">
          <Tex>{dCalc}</Tex>
        </Readout>
      )}
      {p.showD && <Readout label="근">{KIND_TEXT[kind]}</Readout>}
      {p.showGap && D > 0 && (
        <Readout label="가운데에서 양쪽 거리(금색)" tone="gold">
          <Tex>{`\\frac{\\sqrt{${p.showD ? "D" : "b^{2}-4ac"}}}{2|a|} = \\frac{\\sqrt{${D}}}{${2 * Math.abs(a)}} ${Number.isInteger(Math.sqrt(D)) ? "=" : "\\approx"} ${fmtNum(gap, { digits: 2 }).replace("−", "-")}`}</Tex>
        </Readout>
      )}
      {p.showRoots && (
        <Readout>
          <Tex>{rootsTex(a, b, c)}</Tex>
        </Readout>
      )}
    </>
  );

  const controls = (
    <>
      {!lk("a") && (
        <Stepper
          label="a (x²의 계수)"
          value={a}
          onChange={(v) => {
            // 0은 건너뛴다(이차방정식이 아니게 되므로)
            const nv = v === 0 ? (a > 0 ? -1 : 1) : v;
            set(fixA(nv), b, c);
          }}
          min={aR[0]}
          max={aR[1]}
          tone="function"
        />
      )}
      {!lk("b") && (
        <Slider label={`${p.bName} (x의 계수)`} value={b} onChange={(v) => set(a, Math.round(v), c)} min={bR[0]} max={bR[1]} step={1} tone="function" />
      )}
      {!lk("c") && (
        <Slider label={`${p.cName} (상수항)`} value={c} onChange={(v) => set(a, b, Math.round(v))} min={cR[0]} max={cR[1]} step={1} tone="function" />
      )}
    </>
  );

  return (
    <WidgetFrame
      hint={lk("a") && lk("b") ? "포물선을 위아래로 옮겨 보세요" : "계수를 바꿔 포물선을 움직여 보세요"}
      readout={readout}
      controls={controls}
      footer={p.showD ? <DGauge D={D} /> : undefined}
    >
      <Stage
        xMin={xMin}
        xMax={xMax}
        yMin={yMin}
        yMax={yMax}
        aspect={0.72}
        grid
        axes
        label={`포물선 y = ${texPoly([c, b, a]).replace(/\\/g, "")}. x축과 만나는 점 ${st.count}개`}
      >
        {/* x축을 조금 굵게: 우리가 보는 '땅' */}
        <Segment from={[xMin, 0]} to={[xMax, 0]} tone="ink" weight={2.5} opacity={0.55} />
        {p.showGap && (
          <>
            <Segment from={[h, yMin]} to={[h, yMax]} tone="function" weight={1.5} dashed opacity={0.7} />
            {D > 0 && (
              <>
                <Segment from={[h, 0]} to={[h - gap, 0]} tone="gold" weight={6} opacity={0.8} />
                <Segment from={[h, 0]} to={[h + gap, 0]} tone="gold" weight={6} opacity={0.8} />
              </>
            )}
          </>
        )}
        <FunctionPlot f={f} />
        <Point x={h} y={k} tone="function" radius={4} hollow />
        {roots.map((r, i) => (
          <g key={i}>
            <Point x={r} y={0} tone={D === 0 ? "gold" : "good"} radius={8} />
            <Label x={r} y={0} place="n" gap={14} tone={D === 0 ? "gold" : "good"} weight="bold" size={13}>
              {rootText(r)}
            </Label>
          </g>
        ))}
        {D < 0 && (
          <Label x={h} y={a > 0 ? Math.max(yMin + 1, Math.min(k, yMax) - 1.2) : Math.min(yMax - 1, Math.max(k, yMin) + 1.2)} place="c" tone="bad" size={13} weight="bold">
            x축과 만나지 않아요
          </Label>
        )}
      </Stage>
    </WidgetFrame>
  );
}

/**
 * D 바늘판: 가운데가 0. 왼쪽(빨강) D < 0, 가운데 금색 눈금 D = 0, 오른쪽(초록) D > 0.
 * 바늘 자리는 D / (|D| + 8)로 눌러 담아 큰 값도 판 안에 들어온다(0은 늘 정가운데).
 */
function DGauge({ D }: { D: number }) {
  const W = 320;
  const H = 74;
  const L = 16;
  const R = W - 16;
  const mid = (L + R) / 2;
  const t = D / (Math.abs(D) + 8);
  const x = mid + t * (R - mid);
  return (
    <div>
      <p className="mb-1 text-xs text-ink-faint">판별식 D가 어느 구역에 있나요?</p>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" className="max-w-md" role="img" aria-label={`판별식 D는 ${D}. ${D > 0 ? "0보다 커요" : D === 0 ? "0이에요" : "0보다 작아요"}`}>
        <rect x={L} y={16} width={mid - L - 3} height={12} rx={6} className="fill-bad-soft stroke-bad" strokeWidth={1} />
        <rect x={mid + 3} y={16} width={R - mid - 3} height={12} rx={6} className="fill-good-soft stroke-good" strokeWidth={1} />
        <rect x={mid - 2.5} y={11} width={5} height={22} rx={2} className="fill-gold" />
        <text x={(L + mid) / 2 - 10} y={46} textAnchor="middle" fontSize={13} className="fill-bad">
          D &lt; 0 · 0개(허근)
        </text>
        <text x={(mid + R) / 2 + 10} y={46} textAnchor="middle" fontSize={13} className="fill-good">
          D &gt; 0 · 2개
        </text>
        <text x={mid} y={68} textAnchor="middle" fontSize={13} className="fill-gold">
          D = 0 · 1개(중근)
        </text>
        <path d={`M${x} 14 L${x - 7} 2 L${x + 7} 2 Z`} className="fill-ink" />
        <line x1={x} y1={12} x2={x} y2={32} className="stroke-ink" strokeWidth={2.5} strokeLinecap="round" />
      </svg>
    </div>
  );
}
