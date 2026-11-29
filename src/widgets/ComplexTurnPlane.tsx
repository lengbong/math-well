"use client";
/**
 * 복소평면 돌리기판(고1 복소수). 한 가지 그림을 레슨 내내 쓴다:
 *   복소수 a + bi = 평면 위의 점. 실수부분 a = 주황 가로 막대, 허수부분 b = 보라 세로 막대.
 *   × (−1) = 반 바퀴(180°) 뒤집기, × i = 왼쪽으로 90° 돌리기. 그래서 i × i = −1.
 *
 * mode
 * - "turn": 출발점에서 [× i], [× (−1)] 버튼을 눌러 화살표를 돌린다. 지나온 자리와 돌린 각을 남긴다.
 * - "point": 실수부분·허수부분을 정해(또는 점을 끌어) 복소수를 평면에 놓는다. 실수/순허수/허수 판정.
 * - "add": z₁ 화살표 끝에 z₂ 화살표를 이어 붙인다(빼기는 z₂를 뒤집어 붙인다). 실수부분끼리, 허수부분끼리.
 * - "multiply": (a + bi)(c + di)를 2×2 칸으로 펼친다. i × i 칸만 −1로 뒤집혀 실수 칸으로 간다.
 * - "conjugate": x축(실수축)을 거울로 비친 켤레복소수. 더하면 2a, 곱하면 a² + b²로 실수만 남는다.
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Arc,
  DragPoint,
  KitButton,
  Label,
  Point,
  Readout,
  Segment,
  Segmented,
  Stage,
  Stepper,
  Tex,
  Vector,
  WidgetFrame,
  clamp,
  fmtNum,
  isLocked,
  useReportState,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "복소평면 돌리기판",
  description: "× i는 90° 돌리기, × (−1)은 반 바퀴 뒤집기예요. 복소수를 평면 위의 점으로 놓고 더하고 곱해 봐요.",
  strand: "number",
  lab: true,
};

type Mode = "turn" | "point" | "add" | "multiply" | "conjugate";

export type ComplexTurnPlaneParams = {
  mode?: Mode;
  /** 첫 복소수 a + bi */
  a?: number;
  b?: number;
  /** 둘째 복소수 c + di (add, multiply) */
  c?: number;
  d?: number;
  /** add 모드에서 처음 연산. 기본 "+" */
  op?: string;
  /** 연산 바꾸기 숨기기 */
  lockOp?: boolean;
  /** 각 부분의 범위(절댓값). 기본 4 */
  limit?: number;
  /** 무대 반폭. 기본: turn 3, 나머지 5 (곱이 밖으로 나가면 넓힌다) */
  range?: number;
  /** 목표 점(퍼즐) [실수부분, 허수부분] */
  target?: number[];
  /** turn 모드에서 누를 수 있는 버튼. 기본 ["i", "-1"] */
  buttons?: string[];
  /** true | ["a","b","c","d"] */
  lock?: boolean | string[];
};

export interface ComplexTurnPlaneState {
  mode: Mode;
  a: number;
  b: number;
  c: number;
  d: number;
  op: "+" | "-";
  /** 결과 복소수(turn: 지금 자리, point·conjugate: z, add: 합·차, multiply: 곱) */
  re: number;
  im: number;
  /** turn: × i를 누른 횟수, × (−1)을 누른 횟수 */
  iPresses: number;
  flips: number;
  /** point: "real" | "pure" | "imaginary" */
  kind: "real" | "pure" | "imaginary";
}

/* ───────── 표기 ───────── */

const num = (v: number) => (v < 0 ? `-${fmtNum(-v)}` : fmtNum(v));
/** a + bi 를 KaTeX로: 3 - 2i, i, -i, 0, 2i */
export function texComplex(a: number, b: number): string {
  const im = (v: number) => (v === 1 ? "i" : v === -1 ? "-i" : `${num(v)}i`);
  if (b === 0) return num(a);
  if (a === 0) return im(b);
  const absB = Math.abs(b);
  return `${num(a)} ${b < 0 ? "-" : "+"} ${absB === 1 ? "" : fmtNum(absB)}i`;
}
/** 화면 글(진짜 빼기 기호) */
function txtComplex(a: number, b: number): string {
  return texComplex(a, b).replace(/-/g, "−");
}
const par = (a: number, b: number) => (b !== 0 && a !== 0 ? `(${texComplex(a, b)})` : b === 0 && a < 0 ? `(${num(a)})` : b !== 0 && b < 0 && a === 0 ? `(${texComplex(a, b)})` : texComplex(a, b));
const z0 = (v: number) => (Object.is(v, -0) ? 0 : v);

const kindOf = (a: number, b: number): ComplexTurnPlaneState["kind"] => (b === 0 ? "real" : a === 0 ? "pure" : "imaginary");
const KIND_TEXT = { real: "실수 (허수부분이 0)", pure: "순허수 (실수부분이 0)", imaginary: "허수 (허수부분이 0이 아님)" };

const signed = (v: number) => (v > 0 ? `+${fmtNum(v)}` : v < 0 ? `−${fmtNum(-v)}` : "0");

export default function ComplexTurnPlane({ params, onState }: WidgetProps<ComplexTurnPlaneParams, ComplexTurnPlaneState>) {
  const p = withDefaults(params, {
    mode: "turn" as string,
    a: undefined as number | undefined,
    b: 0,
    c: 1,
    d: 1,
    op: "+" as string,
    lockOp: false,
    limit: 4,
    range: undefined as number | undefined,
    target: undefined as number[] | undefined,
    buttons: ["i", "-1"] as string[],
    lock: false as boolean | string[],
  });
  const mode: Mode = (["turn", "point", "add", "multiply", "conjugate"] as const).includes(p.mode as Mode) ? (p.mode as Mode) : "turn";
  const L = Math.max(1, Math.round(p.limit));
  const q = (v: number) => clamp(Math.round(v), -L, L);
  const startA = q(p.a ?? (mode === "turn" ? 1 : 2));
  const startB = q(p.b);

  const [a, setA] = useState(startA);
  const [b, setB] = useState(startB);
  const [c, setC] = useState(() => q(p.c));
  const [d, setD] = useState(() => q(p.d));
  const [op, setOp] = useState<"+" | "-">(p.op === "-" ? "-" : "+");
  // turn 모드: 지금 자리와 지나온 자리
  const [trail, setTrail] = useState<{ re: number; im: number; by: "i" | "-1" | null }[]>([{ re: startA, im: startB, by: null }]);
  const cur = trail[trail.length - 1];
  const iPresses = trail.filter((t) => t.by === "i").length;
  const flips = trail.filter((t) => t.by === "-1").length;

  let re: number, im: number;
  if (mode === "turn") [re, im] = [cur.re, cur.im];
  else if (mode === "add") [re, im] = op === "+" ? [a + c, b + d] : [a - c, b - d];
  else if (mode === "multiply") [re, im] = [a * c - b * d, a * d + b * c];
  else [re, im] = [a, b];
  re = z0(re);
  im = z0(im);
  const kind = kindOf(a, b);

  useReportState(onState, { mode, a, b, c, d, op, re, im, iPresses, flips, kind });

  const lk = (k: string) => isLocked(p.lock, k);
  const target = Array.isArray(p.target) && p.target.length === 2 ? (p.target as Vec2) : null;
  const onTarget = !!target && re === target[0] && im === target[1];

  /* 무대 크기: 보이는 모든 점이 들어가게 */
  const pts: Vec2[] = [[re, im], [a, b]];
  if (mode === "add" || mode === "multiply") pts.push([c, d]);
  if (mode === "conjugate") pts.push([a, -b]);
  if (target) pts.push(target);
  const need = Math.max(...pts.map(([x, y]) => Math.max(Math.abs(x), Math.abs(y)))) + 1;
  const R = Math.max(p.range ?? (mode === "turn" ? 3 : 5), Math.ceil(need));

  const press = (by: "i" | "-1") => {
    const [x, y] = [cur.re, cur.im];
    const next = by === "i" ? { re: z0(-y), im: z0(x) } : { re: z0(-x), im: z0(-y) };
    setTrail([...trail, { ...next, by }]);
  };
  const reset = () => setTrail([{ re: startA, im: startB, by: null }]);

  /* ───────── 값 표시줄 ───────── */
  let readout: ReactNode;
  if (mode === "turn") {
    const chain = trail.map((t, i) => (i === 0 ? texComplex(t.re, t.im) : `\\xrightarrow{\\times ${t.by === "i" ? "i" : "(-1)"}} ${texComplex(t.re, t.im)}`));
    const shown = chain.length > 5 ? ["\\cdots", ...chain.slice(-4)] : chain;
    readout = (
      <>
        <Readout label="지금 자리" tone="brand" emphasis>
          <Tex>{texComplex(re, im)}</Tex>
        </Readout>
        <Readout label="× i">{iPresses}번</Readout>
        {p.buttons.includes("-1") && <Readout label="× (−1)">{flips}번</Readout>}
        {onTarget && (
          <Readout tone="good" emphasis>
            목표에 닿았어요!
          </Readout>
        )}
        {trail.length > 1 && (
          <div className="w-full min-w-0 overflow-x-auto text-sm">
            <Tex>{shown.join(" ")}</Tex>
          </div>
        )}
      </>
    );
  } else if (mode === "add") {
    const sym = op === "+" ? "+" : "-";
    readout = (
      <>
        <Readout label={op === "+" ? "합" : "차"} tone="good" emphasis>
          <Tex>{`${par(a, b)} ${sym} ${par(c, d)} = ${texComplex(re, im)}`}</Tex>
        </Readout>
        <Readout label="실수부분끼리">
          <span className="font-semibold text-strand-number">
            {fmtSigned(a)} {op === "+" ? "+" : "−"} {fmtParenTxt(c)} = {fmtSigned(re)}
          </span>
        </Readout>
        <Readout label="허수부분끼리">
          <span className="font-semibold text-strand-algebra">
            {fmtSigned(b)} {op === "+" ? "+" : "−"} {fmtParenTxt(d)} = {fmtSigned(im)}
          </span>
        </Readout>
        {onTarget && (
          <Readout tone="good" emphasis>
            목표에 닿았어요!
          </Readout>
        )}
      </>
    );
  } else if (mode === "multiply") {
    readout = (
      <>
        <Readout label="곱" tone="good" emphasis>
          <Tex>{`${par(a, b)}${par(c, d)} = ${texComplex(re, im)}`}</Tex>
        </Readout>
        {onTarget && (
          <Readout tone="good" emphasis>
            목표에 닿았어요!
          </Readout>
        )}
      </>
    );
  } else if (mode === "conjugate") {
    readout = (
      <>
        <Readout label="z">
          <Tex>{texComplex(a, b)}</Tex>
        </Readout>
        <Readout label="거울에 비친 수(켤레)" tone="data">
          <Tex>{`\\overline{z} = ${texComplex(a, z0(-b))}`}</Tex>
        </Readout>
        <Readout label="더하면">
          <Tex>{`z + \\overline{z} = ${num(2 * a)}`}</Tex>
        </Readout>
        <Readout label="곱하면" tone="good" emphasis>
          <Tex>{`z\\overline{z} = ${par(a, 0)}^{2} + ${par(b, 0)}^{2} = ${num(a * a + b * b)}`}</Tex>
        </Readout>
      </>
    );
  } else {
    readout = (
      <>
        <Readout label="z" tone="brand" emphasis>
          <Tex>{texComplex(a, b)}</Tex>
        </Readout>
        <Readout label="실수부분">
          <span className="font-semibold text-strand-number">{signed(a)}</span>
        </Readout>
        <Readout label="허수부분">
          <span className="font-semibold text-strand-algebra">{signed(b)}</span>
        </Readout>
        <Readout label="종류">{KIND_TEXT[kind]}</Readout>
        {onTarget && (
          <Readout tone="good" emphasis>
            목표에 닿았어요!
          </Readout>
        )}
      </>
    );
  }

  /* ───────── 컨트롤 ───────── */
  const step = (label: string, key: string, v: number, set: (n: number) => void, t: "number" | "algebra") =>
    !lk(key) && <Stepper key={key} label={label} value={v} onChange={set} min={-L} max={L} format={signed} tone={t} />;

  let controls: ReactNode;
  if (mode === "turn") {
    controls = (
      <div className="flex flex-wrap gap-2">
        {p.buttons.includes("i") && (
          <KitButton variant="primary" tone="algebra" aria-label="× i" onClick={() => press("i")}>
            × i (왼쪽으로 90° 돌리기)
          </KitButton>
        )}
        {p.buttons.includes("-1") && (
          <KitButton variant="primary" tone="number" aria-label="× (−1)" onClick={() => press("-1")}>
            × (−1) (반 바퀴 뒤집기)
          </KitButton>
        )}
        <KitButton onClick={reset} disabled={trail.length === 1}>
          처음으로
        </KitButton>
      </div>
    );
  } else {
    controls = (
      <>
        {mode === "add" && !p.lockOp && (
          <Segmented
            label="연산"
            value={op}
            onChange={(v) => setOp(v)}
            options={[
              { value: "+", label: "더하기" },
              { value: "-", label: "빼기" },
            ]}
          />
        )}
        {step(mode === "add" || mode === "multiply" ? "첫째 수의 실수부분 a" : "실수부분 a", "a", a, setA, "number")}
        {step(mode === "add" || mode === "multiply" ? "첫째 수의 허수부분 b" : "허수부분 b", "b", b, setB, "algebra")}
        {(mode === "add" || mode === "multiply") && (
          <>
            {step("둘째 수의 실수부분 c", "c", c, setC, "number")}
            {step("둘째 수의 허수부분 d", "d", d, setD, "algebra")}
          </>
        )}
      </>
    );
  }

  /* ───────── 곱 펼침표 ───────── */
  const footer =
    mode === "multiply" ? (
      <MultiplyGrid a={a} b={b} c={c} d={d} />
    ) : mode === "turn" ? (
      <p className="text-xs text-ink-faint">
        {p.buttons.includes("i") && (
          <>
            <span className="font-semibold text-strand-algebra">× i</span>는 원점을 중심으로 왼쪽(시계 반대 방향)으로 90° 돌리기
            {p.buttons.includes("-1") ? ", " : "예요."}
          </>
        )}
        {p.buttons.includes("-1") && (
          <>
            <span className="font-semibold text-strand-number">× (−1)</span>은 원점을 중심으로 반 바퀴(180°) 돌리기예요.
          </>
        )}
      </p>
    ) : undefined;

  const hint =
    mode === "turn"
      ? "버튼을 눌러 화살표를 돌려 보세요"
      : mode === "point"
        ? "점을 끌거나 + − 를 눌러 보세요"
        : mode === "add"
          ? "둘째 화살표를 첫째 화살표 끝에 이어 붙여요"
          : mode === "multiply"
            ? "i × i 칸을 눈여겨보세요"
            : "실수축이 거울이에요";

  return (
    <WidgetFrame hint={hint} readout={readout} controls={controls} footer={footer}>
      <Stage
        xMin={-R}
        xMax={R}
        yMin={-R}
        yMax={R}
        maxHeight={400}
        grid
        axes={{ xLabel: "실수축", yLabel: "허수축", step: R > 6 ? 2 : 1, format: (v, axis) => (axis === "y" ? (v === 1 ? "i" : v === -1 ? "−i" : `${fmtNum(v)}i`) : fmtNum(v)) }}
        label={`복소평면. 가로는 실수축, 세로는 허수축. 지금 수는 ${txtComplex(re, im)}`}
      >
        {target && <TargetRing at={target} />}
        {mode === "turn" && <TurnLayer trail={trail} />}
        {mode === "point" && <PartsLayer a={a} b={b} />}
        {mode === "conjugate" && <ConjugateLayer a={a} b={b} R={R} />}
        {mode === "add" && <AddLayer a={a} b={b} c={op === "+" ? c : -c} d={op === "+" ? d : -d} re={re} im={im} minus={op === "-"} />}
        {mode === "multiply" && <MultiplyLayer a={a} b={b} c={c} d={d} re={re} im={im} />}
        {mode === "point" && !lk("a") && !lk("b") && (
          <DragPoint
            x={a}
            y={b}
            label="점 z"
            tone="brand"
            snap={1}
            constrain={(pt) => [clamp(pt[0], -L, L), clamp(pt[1], -L, L)]}
            valueText={() => txtComplex(a, b)}
            bubble={() => txtComplex(a, b)}
            onChange={([x, y]) => {
              setA(z0(x));
              setB(z0(y));
            }}
          />
        )}
      </Stage>
    </WidgetFrame>
  );
}

function fmtSigned(v: number) {
  return v < 0 ? `−${fmtNum(-v)}` : fmtNum(v);
}
function fmtParenTxt(v: number) {
  return v < 0 ? `(−${fmtNum(-v)})` : fmtNum(v);
}

/* ───────── 그림 층 ───────── */

/** 실수부분(주황 가로)과 허수부분(보라 세로)으로 가는 길 + 화살표 */
function PartsLayer({ a, b, tone = "brand", name = "z" }: { a: number; b: number; tone?: "brand" | "good"; name?: string }) {
  return (
    <>
      {a !== 0 && <Segment from={[0, 0]} to={[a, 0]} tone="number" weight={6} opacity={0.75} />}
      {b !== 0 && <Segment from={[a, 0]} to={[a, b]} tone="algebra" weight={6} opacity={0.75} />}
      <Vector from={[0, 0]} to={[a, b]} tone={tone} weight={2.5} />
      <Point x={a} y={b} tone={tone} radius={6} />
      <Label x={a} y={b} place={b >= 0 ? (a >= 0 ? "ne" : "nw") : a >= 0 ? "se" : "sw"} tone={tone} weight="bold" tex={`${name === "z" ? "" : name + "="}${texComplex(a, b)}`} />
    </>
  );
}

function TurnLayer({ trail }: { trail: { re: number; im: number; by: "i" | "-1" | null }[] }) {
  const cur = trail[trail.length - 1];
  const prev = trail.length > 1 ? trail[trail.length - 2] : null;
  const r = Math.hypot(cur.re, cur.im);
  const ang = (t: { re: number; im: number }) => Math.atan2(t.im, t.re);
  // 지나온 자리(최근 4개)
  const past = trail.slice(0, -1).slice(-4);
  return (
    <>
      {r > 0 && <CircleGuide r={r} />}
      {past.map((t, i) => (
        <Point key={i} x={t.re} y={t.im} tone="faint" radius={4} hollow />
      ))}
      {prev && r > 0 && (
        <>
          <Vector from={[0, 0]} to={[prev.re, prev.im]} tone="faint" weight={2} dashed />
          <Arc
            center={[0, 0]}
            r={Math.min(0.9, r * 0.45)}
            from={ang(prev)}
            to={ang(prev) + (cur.by === "i" ? Math.PI / 2 : Math.PI)}
            tone={cur.by === "i" ? "algebra" : "number"}
            weight={3}
          />
        </>
      )}
      <PartsLayer a={cur.re} b={cur.im} />
    </>
  );
}

/** 지금 화살표 길이의 원(돌려도 길이가 같다는 것을 보이는 길잡이) */
function CircleGuide({ r }: { r: number }) {
  return <Arc center={[0, 0]} r={r} from={0} to={2 * Math.PI} tone="faint" weight={1} dashed />;
}

function ConjugateLayer({ a, b, R }: { a: number; b: number; R: number }) {
  return (
    <>
      <Segment from={[-R, 0]} to={[R, 0]} tone="data" weight={3} opacity={0.35} />
      {b !== 0 && <Segment from={[a, b]} to={[a, -b]} tone="data" weight={1.5} dashed />}
      <Vector from={[0, 0]} to={[a, -b]} tone="data" weight={2.5} />
      <Point x={a} y={-b} tone="data" radius={6} />
      <Label x={a} y={-b} place={-b >= 0 ? "ne" : "se"} tone="data" weight="bold" tex={`\\overline{z}=${texComplex(a, z0(-b))}`} />
      <PartsLayer a={a} b={b} />
    </>
  );
}

function AddLayer({ a, b, c, d, re, im, minus }: { a: number; b: number; c: number; d: number; re: number; im: number; minus: boolean }) {
  return (
    <>
      {/* 둘째 수를 원점에서 그린 것(흐리게) */}
      <Vector from={[0, 0]} to={[c, d]} tone="function" weight={1.5} dashed opacity={0.5} />
      <Vector from={[0, 0]} to={[a, b]} tone="brand" weight={3} />
      <Point x={a} y={b} tone="brand" radius={5} />
      {/* 끝에 이어 붙이기: 실수부분만큼 가로(주황), 허수부분만큼 세로(보라) */}
      {c !== 0 && <Segment from={[a, b]} to={[a + c, b]} tone="number" weight={6} opacity={0.6} />}
      {d !== 0 && <Segment from={[a + c, b]} to={[a + c, b + d]} tone="algebra" weight={6} opacity={0.6} />}
      <Vector from={[a, b]} to={[re, im]} tone="function" weight={3} />
      <Vector from={[0, 0]} to={[re, im]} tone="good" weight={2} dashed />
      <Point x={re} y={im} tone="good" radius={7} />
      <Label x={re} y={im} place={im >= b ? "ne" : "se"} tone="good" weight="bold" tex={texComplex(re, im)} />
      {minus && <Label x={c} y={d} place="sw" tone="function" size={12}>{"뒤집은 둘째 수"}</Label>}
    </>
  );
}

function MultiplyLayer({ a, b, c, d, re, im }: { a: number; b: number; c: number; d: number; re: number; im: number }) {
  return (
    <>
      <Vector from={[0, 0]} to={[a, b]} tone="brand" weight={2} opacity={0.7} />
      <Label x={a} y={b} place="ne" tone="brand" size={12} tex={texComplex(a, b)} />
      <Vector from={[0, 0]} to={[c, d]} tone="function" weight={2} opacity={0.7} />
      <Label x={c} y={d} place="ne" tone="function" size={12} tex={texComplex(c, d)} />
      {re !== 0 && <Segment from={[0, 0]} to={[re, 0]} tone="number" weight={6} opacity={0.6} />}
      {im !== 0 && <Segment from={[re, 0]} to={[re, im]} tone="algebra" weight={6} opacity={0.6} />}
      <Vector from={[0, 0]} to={[re, im]} tone="good" weight={3} />
      <Point x={re} y={im} tone="good" radius={7} />
      <Label x={re} y={im} place={im >= 0 ? "ne" : "se"} tone="good" weight="bold" tex={texComplex(re, im)} />
    </>
  );
}

function TargetRing({ at }: { at: Vec2 }) {
  return (
    <>
      <Point x={at[0]} y={at[1]} tone="good" radius={12} hollow />
      <Label x={at[0]} y={at[1]} place="sw" tone="good" size={12}>
        목표
      </Label>
    </>
  );
}

/** 허수 bi를 KaTeX로: 0 → 0, 1 → i, −1 → −i, 3 → 3i */
const iTex = (v: number) => (v === 0 ? "0" : v === 1 ? "i" : v === -1 ? "-i" : `${num(v)}i`);
const txtI = (v: number) => iTex(v).replace(/-/g, "−");

/** (a + bi)(c + di)를 2×2 칸으로. 실수 칸 = 주황, i 칸 = 보라, i×i 칸은 −1로 뒤집혀 주황이 된다. */
function MultiplyGrid({ a, b, c, d }: { a: number; b: number; c: number; d: number }) {
  const cell = (v: number, unit: "" | "i" | "ii") => {
    if (unit === "") return { tex: num(v), cls: "bg-strand-number-soft text-strand-number" };
    if (unit === "i") return { tex: iTex(v), cls: "bg-strand-algebra-soft text-strand-algebra" };
    const ii = v === 0 ? "0" : v === 1 ? "i^{2}" : v === -1 ? "-i^{2}" : `${num(v)}i^{2}`;
    return { tex: v === 0 ? "0" : `${ii} = ${num(z0(-v))}`, cls: "bg-strand-number-soft text-strand-number ring-2 ring-gold" };
  };
  const rows = [
    { head: num(a), headCls: "text-strand-number", cells: [cell(a * c, ""), cell(a * d, "i")] },
    { head: iTex(b), headCls: "text-strand-algebra", cells: [cell(b * c, "i"), cell(b * d, "ii")] },
  ];
  const re = z0(a * c - b * d);
  const im = z0(a * d + b * c);
  return (
    <div className="flex flex-col gap-2">
      <div className="overflow-x-auto">
        <table className="mx-auto border-separate border-spacing-1 text-center text-sm">
          <thead>
            <tr>
              <th className="px-2 text-ink-faint">×</th>
              <th className="px-3 font-semibold text-strand-number">
                <Tex>{num(c)}</Tex>
              </th>
              <th className="px-3 font-semibold text-strand-algebra">
                <Tex>{iTex(d)}</Tex>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <th className={`px-2 font-semibold ${r.headCls}`}>
                  <Tex>{r.head}</Tex>
                </th>
                {r.cells.map((cl, j) => (
                  <td key={j} className={`rounded-lg px-3 py-2 font-semibold ${cl.cls}`}>
                    <Tex>{cl.tex}</Tex>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs">
        <span className="font-semibold text-strand-number">주황 칸(실수)</span>끼리 더하면 {fmtSigned(re)},{" "}
        <span className="font-semibold text-strand-algebra">보라 칸(i가 붙은 것)</span>끼리 더하면 {txtI(im)}. 테두리 칸은{" "}
        <span className="font-semibold text-gold">i × i = −1</span>이라 뒤집혀서 실수 칸이 됐어요.
      </p>
    </div>
  );
}
