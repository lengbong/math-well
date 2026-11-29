"use client";
/**
 * 정사각형 완성하기: x² + bx = c 를 넓이 조각으로 놓고 완전제곱식을 만든다.
 * - x² 정사각형 하나와 x × 1 막대 b개. 막대를 오른쪽과 아래로 나눠 붙이면 귀퉁이에 빈칸이 생긴다.
 * - 빈칸이 정사각형이 되는 것은 막대를 똑같이 반씩 나눌 때뿐이다(오른쪽 k개, 아래 b − k개 → k = b/2).
 * - 빈칸을 1 × 1 조각으로 채우면 전체가 한 변이 x + b/2인 정사각형. 채운 만큼 우변에도 더한다.
 *   → (x + b/2)² = c + (b/2)²  → 제곱근을 구해 x를 찾는다. 우변이 음수면 해가 없다.
 * - b가 홀수면 막대를 반으로 잘라 옮기고, 귀퉁이는 ½ × ½ 조각(넓이 ¼)으로 채운다.
 */
import { useState, type KeyboardEvent } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Label,
  Readout,
  Rect,
  Stage,
  Stepper,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  gcd,
  isLocked,
  texFrac,
  texPoly,
  toFraction,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "정사각형 완성하기",
  description: "x²과 x 막대를 맞붙이고 귀퉁이를 채워 완전제곱식을 만든 뒤, 제곱근으로 이차방정식을 풀어요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - b: x의 계수(막대 수). 1~10의 자연수. 기본 6
 * - c: 우변의 수(정수). 기본 7 → x² + 6x = 7
 * - k: 처음에 오른쪽에 붙은 막대 수. 기본 b(모두 오른쪽)
 * - n: 처음에 귀퉁이에 채운 넓이. 기본 0
 * - lock: ["k", "n"]
 */
type Params = { b?: number; c?: number; k?: number; n?: number; lock?: boolean | string[] };

export interface QuadraticSquareCompleterState {
  b: number;
  c: number;
  /** 오른쪽 막대 수(아래는 b − k) */
  k: number;
  /** 귀퉁이에 채운 넓이 */
  n: number;
  /** 막대를 반씩 나눴는지 */
  even: boolean;
  /** 귀퉁이가 꽉 찼는지 */
  full: boolean;
  /** 정사각형이 완성됐는지(even && full) */
  square: boolean;
  /** 우변 = c + n */
  rhs: number;
  /** 정사각형이 완성됐을 때 해(작은 것부터). 해가 없으면 [] */
  roots: number[] | null;
}

/* ───────── 근호 도우미(근의 공식 위젯도 쓴다) ───────── */

/** 자연수 N = k² × m (m은 제곱인수가 없음) → [k, m] */
export function sqrtParts(N: number): [number, number] {
  let k = 1;
  let m = Math.round(N);
  for (let f = 2; f * f <= m; f++) {
    while (m % (f * f) === 0) {
      m /= f * f;
      k *= f;
    }
  }
  return [k, m];
}

/** k√m 의 KaTeX (k = 1이면 √m) */
const texRad = (k: number, m: number) => (m === 1 ? `${k}` : `${k === 1 ? "" : k}\\sqrt{${m}}`);

/**
 * (P ± K√M) / D 를 약분해 KaTeX로. P, K, D는 정수(K > 0, D ≠ 0), M은 제곱인수가 없는 2 이상의 자연수.
 * 예: (-4, 2, 7, 2) → "-2 \pm \sqrt{7}"
 */
export function texPlusMinusRadical(P: number, K: number, M: number, D: number): string {
  let p = P;
  let d = D;
  if (d < 0) {
    p = -p;
    d = -d;
  }
  const g = gcd(gcd(Math.abs(p), K), d) || 1;
  p /= g;
  const k = K / g;
  d /= g;
  const num = `${p === 0 ? "" : `${p} `}\\pm ${texRad(k, M)}`;
  return d === 1 ? num : `\\frac{${num}}{${d}}`;
}

/** 유리수 r ≥ 0의 제곱근을 [분자 계수 K, 근호 안 M, 분모 E]로: √r = K√M / E */
export function sqrtRational(r: number): [number, number, number] {
  const f = toFraction(r, 1000);
  const [k1, m1] = sqrtParts(f.n * f.d);
  const g = gcd(k1, f.d) || 1;
  return [k1 / g, m1, f.d / g];
}

const lcm = (a: number, b: number) => (a / (gcd(a, b) || 1)) * b;

export default function QuadraticSquareCompleter({ params, onState }: WidgetProps<Params, QuadraticSquareCompleterState>) {
  const P = withDefaults(params, { b: 6, c: 7, k: undefined as number | undefined, n: 0, lock: false as boolean | string[] });
  const b = clamp(Math.round(P.b), 1, 10);
  const c = Math.round(P.c);
  const s = b % 2 === 0 ? 1 : 0.5; // 막대를 옮기는 단위, 귀퉁이 조각의 한 변
  const capOf = (k: number) => cleanFloat(k * (b - k));
  const [k, setKRaw] = useState(() => clamp(Math.round((typeof P.k === "number" ? P.k : b) / s) * s, 0, b));
  const [n, setNRaw] = useState(() => clamp(Math.round(P.n / (s * s)) * s * s, 0, capOf(k)));
  const cap = capOf(k);
  const h = b / 2;
  const even = k === h;
  const full = cap > 0 && n === cap;
  const square = even && full;
  const rhs = cleanFloat(c + n);
  const roots = square ? (rhs < 0 ? [] : rhs === 0 ? [-h] : [cleanFloat(-h - Math.sqrt(rhs)), cleanFloat(-h + Math.sqrt(rhs))]) : null;
  useReportState(onState, { b, c, k, n, even, full, square, rhs, roots });

  const setK = (v: number) => {
    const nk = clamp(cleanFloat(Math.round(v / s) * s), 0, b);
    setKRaw(nk);
    setNRaw((old) => Math.min(old, capOf(nk)));
  };
  const setN = (v: number) => setNRaw(clamp(cleanFloat(Math.round(v / (s * s)) * s * s), 0, cap));

  /* ───── 식 ───── */
  const lhs0 = texPoly([0, b, 1]);
  const lines: string[] = [];
  if (n > 0) lines.push(`${lhs0} + ${texFrac(n)} = ${texFrac(c)} + ${texFrac(n)}`);
  let note: string | null = null;
  let tone: "good" | "bad" | "ink" = "ink";
  if (square) {
    const hx = texFrac(h);
    const sq = `\\left(x + ${hx}\\right)^{2}`;
    lines.push(`${sq} = ${texFrac(rhs)}`);
    if (rhs < 0) {
      note = "제곱해서 음수가 되는 수는 없어요. 그래서 이 방정식은 해가 없어요.";
      tone = "bad";
    } else if (rhs === 0) {
      lines.push(`x + ${hx} = 0`, `x = ${texFrac(-h)}`);
      note = "우변이 0이라 해가 하나뿐이에요(중근).";
      tone = "good";
    } else {
      const [K, M, E] = sqrtRational(rhs);
      const sqTex = M === 1 ? texFrac(K / E) : E === 1 ? texRad(K, M) : `\\frac{${texRad(K, M)}}{${E}}`;
      lines.push(`x + ${hx} = \\pm ${sqTex}`);
      if (M === 1) {
        const q = K / E;
        lines.push(`x = ${texFrac(cleanFloat(-h + q))} \\;\\text{또는}\\; x = ${texFrac(cleanFloat(-h - q))}`);
      } else {
        const hf = toFraction(h, 10);
        const L = lcm(hf.d, E);
        lines.push(`x = ${texPlusMinusRadical((-hf.n * L) / hf.d, (K * L) / E, M, L)}`);
      }
      tone = "good";
    }
  } else if (full && k > 0 && k < b) {
    note = "꽉 찬 직사각형이지만 가로와 세로가 달라요. 정사각형이 되려면 막대를 어떻게 나눠야 할까요?";
  } else if (k === 0 || k === b) {
    note = "막대가 한쪽에만 붙어 있어요. 반대쪽으로도 옮겨 붙여 보세요.";
  } else if (!even) {
    note = "귀퉁이의 빈칸이 정사각형인가요? 가로와 세로의 막대 수를 견주어 보세요.";
  } else {
    note = `귀퉁이가 정사각형이에요. 빈칸을 조각으로 채워 보세요(지금 ${fmtFrac(n)} / ${fmtFrac(cap)}).`;
  }

  const lockK = isLocked(P.lock, "k");
  const lockN = isLocked(P.lock, "n");
  const X = 3.3;

  return (
    <WidgetFrame
      title={<Tex>{`${lhs0} = ${texFrac(c)}`}</Tex>}
      hint={s === 1 ? "막대를 누르면 반대쪽으로 옮겨져요. 빈 귀퉁이를 누르면 조각이 채워져요" : "막대를 누르면 반 개씩 옮겨져요. 빈 귀퉁이를 누르면 ¼ 조각이 채워져요"}
      readout={
        <>
          <Readout label="오른쪽 막대" tone="function">
            {fmtFrac(k)}개
          </Readout>
          <Readout label="아래 막대" tone="data">
            {fmtFrac(cleanFloat(b - k))}개
          </Readout>
          <Readout label="귀퉁이 조각" tone="gold" emphasis={full}>
            <Tex>{`${texFrac(n)} / ${texFrac(cap)}`}</Tex>
          </Readout>
          {square && (
            <Readout tone="good" emphasis>
              정사각형 완성!
            </Readout>
          )}
        </>
      }
      controls={
        (!lockK || !lockN) && (
          <>
            {!lockK && <Stepper label="오른쪽 막대 수" value={k} onChange={setK} min={0} max={b} step={s} format={(v) => fmtFrac(v)} tone="function" />}
            {!lockN && <Stepper label="귀퉁이에 채운 넓이" value={n} onChange={setN} min={0} max={cap} step={s * s} format={(v) => fmtFrac(v)} tone="gold" />}
          </>
        )
      }
      footer={
        <div>
          {lines.length > 0 && <Tex block>{`\\begin{gathered} ${lines.join(" \\\\ ")} \\end{gathered}`}</Tex>}
          {note && <p className={`text-center ${tone === "bad" ? "text-bad" : tone === "good" ? "text-good" : "text-ink-soft"}`}>{note}</p>}
        </div>
      }
    >
      <Stage
        xMin={-1.5}
        xMax={X + b + 0.5}
        yMin={-b - 0.5}
        yMax={X + 1.1}
        maxHeight={400}
        label={`넓이 조각판: x² 정사각형, 오른쪽 막대 ${fmtFrac(k)}개, 아래 막대 ${fmtFrac(b - k)}개, 귀퉁이 조각 넓이 ${fmtFrac(n)}`}
      >
        <Board X={X} b={b} k={k} n={n} s={s} square={square} even={even} lockK={lockK} lockN={lockN} onK={setK} onN={setN} />
      </Stage>
    </WidgetFrame>
  );
}

function Board({
  X,
  b,
  k,
  n,
  s,
  square,
  even,
  lockK,
  lockN,
  onK,
  onN,
}: {
  X: number;
  b: number;
  k: number;
  n: number;
  s: number;
  square: boolean;
  even: boolean;
  lockK: boolean;
  lockN: boolean;
  onK: (v: number) => void;
  onN: (v: number) => void;
}) {
  const st = useStage();
  const down = cleanFloat(b - k);
  const small = st.unitX < 16;

  // 막대 하나하나(마지막은 반 개일 수 있다)
  const pieces = (len: number) => {
    const out: { at: number; w: number }[] = [];
    for (let at = 0; at < len - 1e-9; at += 1) out.push({ at, w: Math.min(1, cleanFloat(len - at)) });
    return out;
  };
  const right = pieces(k);
  const below = pieces(down);

  // 귀퉁이 조각: 위 왼쪽부터 줄마다 채운다
  const cols = Math.round(k / s);
  const tiles = Math.round(n / (s * s));
  const tileRects = Array.from({ length: tiles }, (_, t) => ({ col: t % Math.max(cols, 1), row: Math.floor(t / Math.max(cols, 1)) }));

  const press = (fn: () => void) => ({
    onClick: fn,
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        fn();
      }
    },
  });
  const hit = (x0: number, y0: number, x1: number, y1: number) => {
    const [ax, ay] = st.toSvg([x0, y1]);
    const [bx, by] = st.toSvg([x1, y0]);
    return { x: ax, y: ay, width: Math.max(bx - ax, 0), height: Math.max(by - ay, 0) };
  };
  const cls = "cursor-pointer outline-none [&:focus-visible>.ring]:opacity-100";

  return (
    <>
      {/* x² */}
      <Rect x={0} y={0} width={X} height={X} tone="algebra" fillOpacity={0.2} weight={1.5} />
      <Label x={X / 2} y={X / 2} place="c" tex="x^2" tone="algebra" size={18} />

      {/* 오른쪽 막대 */}
      {right.map(({ at, w }) => (
        <g key={`r${at}`}>
          <Rect x={X + at} y={0} width={w} height={X} tone="function" fillOpacity={0.22} weight={1.25} />
          {!small && w === 1 && <Label x={X + at + 0.5} y={X / 2} place="c" tone="function" size={12}>x</Label>}
        </g>
      ))}
      {/* 아래 막대 */}
      {below.map(({ at, w }) => (
        <g key={`d${at}`}>
          <Rect x={0} y={-at - w} width={X} height={w} tone="data" fillOpacity={0.22} weight={1.25} />
          {!small && w === 1 && <Label x={X / 2} y={-at - 0.5} place="c" tone="data" size={12}>x</Label>}
        </g>
      ))}

      {/* 귀퉁이 빈칸 */}
      {k > 0 && down > 0 && <Rect x={X} y={-down} width={k} height={down} tone={even ? "gold" : "faint"} fillOpacity={0} weight={1.5} dashed />}
      {tileRects.map(({ col, row }, t) => (
        <Rect key={`t${t}`} x={X + col * s} y={-(row + 1) * s} width={s} height={s} tone="gold" fillOpacity={0.45} weight={1} />
      ))}

      {/* 완성된 정사각형 테두리 */}
      {square && <Rect x={0} y={-down} width={X + k} height={X + down} tone="good" fillOpacity={0} weight={3} />}

      {/* 변의 길이 */}
      <Label x={X / 2} y={X} place="n" gap={6} tex="x" tone="ink" />
      {k > 0 && <Label x={X + k / 2} y={X} place="n" gap={6} tex={texFrac(k)} tone="function" />}
      <Label x={0} y={X / 2} place="w" gap={6} tex="x" tone="ink" />
      {down > 0 && <Label x={0} y={-down / 2} place="w" gap={6} tex={texFrac(down)} tone="data" />}

      {/* 누르는 곳 */}
      {!lockK && k > 0 && (
        <g role="button" tabIndex={0} aria-label="오른쪽 막대를 아래로 옮기기" className={cls} style={{ touchAction: "manipulation" }} {...press(() => onK(k - s))}>
          <rect {...hit(X, 0, X + k, X)} className="fill-transparent" />
          <rect {...hit(X, 0, X + k, X)} className="ring fill-none stroke-strand-function opacity-0" strokeWidth={3} rx={4} />
        </g>
      )}
      {!lockK && down > 0 && (
        <g role="button" tabIndex={0} aria-label="아래 막대를 오른쪽으로 옮기기" className={cls} style={{ touchAction: "manipulation" }} {...press(() => onK(k + s))}>
          <rect {...hit(0, -down, X, 0)} className="fill-transparent" />
          <rect {...hit(0, -down, X, 0)} className="ring fill-none stroke-strand-data opacity-0" strokeWidth={3} rx={4} />
        </g>
      )}
      {!lockN && k > 0 && down > 0 && (
        <g
          role="button"
          tabIndex={0}
          aria-label={`귀퉁이에 조각 하나 채우기 (지금 넓이 ${fmtFrac(n)})`}
          className={cls}
          style={{ touchAction: "manipulation" }}
          {...press(() => onN(n + s * s))}
        >
          <rect {...hit(X, -down, X + k, 0)} className="fill-transparent" />
          <rect {...hit(X, -down, X + k, 0)} className="ring fill-none stroke-gold opacity-0" strokeWidth={3} rx={4} />
        </g>
      )}
    </>
  );
}
