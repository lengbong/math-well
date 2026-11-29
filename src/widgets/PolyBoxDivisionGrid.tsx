"use client";
/**
 * 다항식 곱셈·나눗셈 표(고1 다항식의 연산).
 * 넓이 타일을 그리기 힘든 큰 식은 "칸만 남긴 직사각형", 곧 표로 곱한다. 칸의 색 = 차수(1 주황, x 파랑, x² 보라, x³ 분홍, x⁴ 초록).
 * - multiply: 두 식의 항을 가로·세로에 놓고 칸마다 곱한다. 같은 색 칸(대각선)을 모으면 곱이 된다
 * - divide: 세로에 나누는 식, 가로에 몫. 몫의 계수를 정하면 표가 채워지고 "남은 것 = 나눌 식 − 표의 합"이 보인다.
 *   남은 것의 차수가 나누는 식보다 낮아지면 나눗셈 끝. "세로셈으로 보기"로 같은 과정을 세로셈으로 본다
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Segmented, Stepper, Tex, Toggle, WidgetFrame, tone, useReportState, withDefaults, type Tone } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "다항식 곱셈·나눗셈 표",
  description: "항을 가로·세로에 놓고 칸마다 곱해 같은 색 칸끼리 모으고, 몫을 한 자리씩 정해 남은 것을 줄여 가며 나눗셈을 해요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - mode: "multiply"(기본) | "divide"
 * - a: 첫째 식(곱셈) 또는 나눌 식(나눗셈)의 계수, 오름차순. 기본 곱셈 [−1, 2, 1](x²+2x−1), 나눗셈 [3, −1, 2, 1]
 * - b: 둘째 식 또는 나누는 식의 계수, 오름차순. 기본 [−3, 1](x−3) / 나눗셈 [−1, 1](x−1)
 * - q: 나눗셈의 처음 몫 계수(오름차순). 기본 모두 0
 * - long: 세로셈 보기 처음 상태(나눗셈). 기본 false
 *
 * onState
 *   multiply: { mode, product(오름차순), focus: 고른 차수 | null }
 *   divide:   { mode, q(오름차순), remainder(오름차순, 끝의 0 없앰), remDeg, done }
 */
type Params = { mode?: string; a?: number[]; b?: number[]; q?: number[]; long?: boolean };

export type PolyBoxDivisionGridState =
  | { mode: "multiply"; product: number[]; focus: number | null }
  | { mode: "divide"; q: number[]; remainder: number[]; remDeg: number; done: boolean };

const DEG_TONE: Tone[] = ["gold", "function", "algebra", "data", "geometry", "brand", "brand"];
const toneOf = (d: number) => tone(DEG_TONE[d] ?? "ink");
const DEG_NAME = ["1", "x", "x²", "x³", "x⁴", "x⁵", "x⁶"];

const isNums = (v: unknown): v is number[] => Array.isArray(v) && v.length > 0 && v.every((n) => typeof n === "number" && Number.isFinite(n));
const trim = (c: number[]) => {
  const o = [...c];
  while (o.length > 1 && Math.abs(o[o.length - 1]) < 1e-12) o.pop();
  return o;
};
const degOf = (c: number[]) => {
  const t = trim(c);
  return t.length === 1 && t[0] === 0 ? -1 : t.length - 1;
};
const mul = (p: number[], q: number[]) => {
  const out = Array(p.length + q.length - 1).fill(0);
  p.forEach((a, i) => q.forEach((b, j) => (out[i + j] += a * b)));
  return out;
};
const sub = (p: number[], q: number[]) => Array.from({ length: Math.max(p.length, q.length) }, (_, i) => (p[i] ?? 0) - (q[i] ?? 0));

/** 항 하나의 TeX: (3, 2) → "3x^{2}", (−1, 1) → "-x" */
function termTex(c: number, d: number, plus = false) {
  const mag = Math.abs(c);
  const v = d === 0 ? "" : d === 1 ? "x" : `x^{${d}}`;
  const body = d === 0 ? `${mag}` : mag === 1 ? v : `${mag}${v}`;
  return `${c < 0 ? "-" : plus ? "+" : ""}${body}`;
}

function ColorPoly({ coeffs }: { coeffs: number[] }) {
  const parts: ReactNode[] = [];
  for (let d = coeffs.length - 1; d >= 0; d--) {
    const c = coeffs[d];
    if (!c) continue;
    const first = !parts.length;
    parts.push(
      <span key={d} className={toneOf(d).text}>
        <Tex>{first ? termTex(c, d) : `${c < 0 ? "-" : "+"}\\,${termTex(Math.abs(c), d)}`}</Tex>
      </span>,
    );
  }
  if (!parts.length) return <Tex>0</Tex>;
  return <span className="inline-flex flex-wrap items-baseline gap-x-1">{parts}</span>;
}

function Cell({ c, d, dim = false, hi = false, head = false }: { c: number; d: number; dim?: boolean; hi?: boolean; head?: boolean }) {
  const t = toneOf(d);
  return (
    <div
      className={`flex min-h-11 min-w-0 items-center justify-center rounded-lg border-2 px-1 text-center text-sm transition-opacity ${
        c === 0 ? (head ? `border-dashed ${t.border} ${t.text}` : "border-dashed border-line text-ink-faint") : `${t.border} ${head ? "bg-surface" : t.bgSoft} ${t.text}`
      } ${dim ? "opacity-30" : ""} ${hi ? "ring-4 ring-offset-1 " + t.ring : ""}`}
    >
      <Tex>{c === 0 ? (head ? `\\square${d === 0 ? "" : d === 1 ? "\\,x" : `\\,x^{${d}}`}` : "0") : termTex(c, d)}</Tex>
    </div>
  );
}

export default function PolyBoxDivisionGrid({ params, onState }: WidgetProps<Params, PolyBoxDivisionGridState>) {
  const raw = withDefaults(params, { mode: "multiply", a: undefined as number[] | undefined, b: undefined as number[] | undefined, q: undefined as number[] | undefined, long: false });
  return raw.mode === "divide" ? <DivideGrid raw={raw} onState={onState} /> : <MultiplyGrid raw={raw} onState={onState} />;
}

type Raw = { a?: number[]; b?: number[]; q?: number[]; long: boolean };

function MultiplyGrid({ raw, onState }: { raw: Raw; onState?: (s: PolyBoxDivisionGridState) => void }) {
  const A = isNums(raw.a) ? trim(raw.a) : [-1, 2, 1];
  const B = isNums(raw.b) ? trim(raw.b) : [-3, 1];
  const product = mul(A, B);
  const [focus, setFocus] = useState<number>(-1);
  useReportState(onState, { mode: "multiply", product, focus: focus < 0 ? null : focus });
  const rows = A.map((c, d) => ({ c, d })).filter((t) => t.c !== 0).reverse();
  const cols = B.map((c, d) => ({ c, d })).filter((t) => t.c !== 0).reverse();
  const degs = product.map((_, d) => d).reverse();
  const inFocus = rows.flatMap((r) => cols.filter((cl) => r.d + cl.d === focus).map((cl) => r.c * cl.c));

  return (
    <WidgetFrame
      hint="색을 골라 같은 색 칸이 어디 있는지 보세요"
      readout={
        <>
          <Readout label="곱">
            <span className="inline-flex flex-wrap items-baseline gap-x-1">
              <Tex>{`(${texPolyPlain(A)})(${texPolyPlain(B)}) =`}</Tex>
              <ColorPoly coeffs={product} />
            </span>
          </Readout>
          {focus >= 0 && (
            <Readout label={`${DEG_NAME[focus]} 칸 모으기`} tone={DEG_TONE[focus]} emphasis>
              <Tex>{`${inFocus.map((c, i) => termTex(c, focus, i > 0)).join(" ")} = ${termTex(product[focus], focus)}`}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <Segmented
          label="모아 볼 칸"
          value={focus}
          onChange={setFocus}
          options={[{ value: -1, label: "모두" }, ...degs.map((d) => ({ value: d, label: <span className={toneOf(d).text}>{DEG_NAME[d]} 칸</span>, ariaLabel: `${DEG_NAME[d]} 칸` }))]}
        />
      }
    >
      <div className="mx-auto max-w-md overflow-x-auto py-2">
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `minmax(3rem, 0.8fr) repeat(${cols.length}, minmax(3.5rem, 1fr))` }}>
          <div className="flex items-center justify-center text-lg text-ink-faint">×</div>
          {cols.map((cl) => (
            <Cell key={`h${cl.d}`} c={cl.c} d={cl.d} head />
          ))}
          {rows.map((r) => (
            <RowCells key={r.d} head={<Cell c={r.c} d={r.d} head />}>
              {cols.map((cl) => {
                const d = r.d + cl.d;
                return <Cell key={cl.d} c={r.c * cl.c} d={d} dim={focus >= 0 && d !== focus} hi={focus === d} />;
              })}
            </RowCells>
          ))}
        </div>
      </div>
    </WidgetFrame>
  );
}

function RowCells({ head, children }: { head: ReactNode; children: ReactNode }) {
  return (
    <>
      {head}
      {children}
    </>
  );
}

function texPolyPlain(c: number[]) {
  let out = "";
  for (let d = c.length - 1; d >= 0; d--) {
    if (!c[d]) continue;
    out += out ? ` ${c[d] < 0 ? "-" : "+"} ${termTex(Math.abs(c[d]), d)}` : termTex(c[d], d);
  }
  return out || "0";
}

function DivideGrid({ raw, onState }: { raw: Raw; onState?: (s: PolyBoxDivisionGridState) => void }) {
  const A = isNums(raw.a) ? trim(raw.a) : [3, -1, 2, 1];
  const B = isNums(raw.b) && degOf(raw.b) >= 1 ? trim(raw.b) : [-1, 1];
  const n = A.length - 1,
    m = B.length - 1;
  const qLen = Math.max(1, n - m + 1);
  const [q, setQ] = useState<number[]>(() => Array.from({ length: qLen }, (_, i) => (isNums(raw.q) ? (raw.q[i] ?? 0) : 0)));
  const [long, setLong] = useState(raw.long);
  const product = mul(B, q);
  const rem = trim(sub(A, product));
  const remDeg = degOf(rem);
  const done = remDeg < m;
  useReportState(onState, { mode: "divide", q, remainder: rem, remDeg, done });

  const rows = B.map((c, d) => ({ c, d })).filter((t) => t.c !== 0).reverse();
  const cols = q.map((c, d) => d).reverse();
  const setAt = (d: number, v: number) => setQ((old) => old.map((x, i) => (i === d ? v : x)));

  // 다음에 맞출 자리
  const nextCol = !done ? remDeg - m : -1;

  return (
    <WidgetFrame
      hint="몫의 계수를 높은 자리부터 정해 남은 것을 줄여 보세요"
      readout={
        <>
          <Readout label="나눌 식">
            <ColorPoly coeffs={A} />
          </Readout>
          <Readout label="표의 합 = 나누는 식 × 몫">
            <ColorPoly coeffs={product} />
          </Readout>
          <Readout label="남은 것" tone={done ? "good" : undefined} emphasis={done}>
            <ColorPoly coeffs={rem} />
          </Readout>
          {done ? (
            <Readout tone="good" emphasis>
              나눗셈 끝! 남은 것의 차수가 나누는 식보다 낮아요. 몫 <Tex>{texPolyPlain(trim(q))}</Tex>, 나머지 <Tex>{texPolyPlain(rem)}</Tex>
            </Readout>
          ) : (
            <Readout tone="soft">
              남은 것의 맨 앞 <span className={toneOf(remDeg).text}>{DEG_NAME[remDeg]}</span> 칸이 아직 남았어요 → 몫의 <span className={toneOf(nextCol).text}>{DEG_NAME[nextCol]}</span> 자리를 바꿔 보세요
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {cols.map((d) => (
            <Stepper key={d} label={<>몫의 <span className={toneOf(d).text}>{DEG_NAME[d]}</span> 자리</>} ariaLabel={`몫의 ${DEG_NAME[d]} 자리`} value={q[d]} onChange={(v) => setAt(d, v)} min={-12} max={12} tone={DEG_TONE[d]} />
          ))}
          <Toggle label="세로셈으로 보기" checked={long} onChange={setLong} />
        </>
      }
      footer={long ? <LongDivision A={A} B={B} q={q} /> : undefined}
    >
      <div className="mx-auto max-w-md overflow-x-auto py-2">
        <div className="mb-1 text-center text-xs text-ink-faint">가로 = 몫, 세로 = 나누는 식, 칸 = 둘의 곱</div>
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `minmax(3rem, 0.8fr) repeat(${cols.length}, minmax(3.5rem, 1fr))` }}>
          <div className="flex items-center justify-center text-lg text-ink-faint">×</div>
          {cols.map((d) => (
            <Cell key={`h${d}`} c={q[d]} d={d} head hi={d === nextCol} />
          ))}
          {rows.map((r) => (
            <RowCells key={r.d} head={<Cell c={r.c} d={r.d} head />}>
              {cols.map((d) => (
                <Cell key={d} c={r.c * q[d]} d={r.d + d} />
              ))}
            </RowCells>
          ))}
        </div>
      </div>
    </WidgetFrame>
  );
}

/** 세로셈: 차수마다 한 칸. 몫의 높은 자리부터 (몫의 항 × 나누는 식)을 빼 내려간다 */
function LongDivision({ A, B, q }: { A: number[]; B: number[]; q: number[] }) {
  const n = A.length - 1;
  const degs = Array.from({ length: n + 1 }, (_, i) => n - i);
  type Row = { coeffs: number[]; minus?: boolean; note?: string };
  const rows: Row[] = [{ coeffs: A }];
  let r = A;
  for (let k = q.length - 1; k >= 0; k--) {
    if (!q[k]) continue;
    const mono = Array(k + 1).fill(0);
    mono[k] = q[k];
    const s = mul(B, mono);
    rows.push({ coeffs: s, minus: true, note: `${termTex(q[k], k)}` });
    r = sub(r, s);
    rows.push({ coeffs: r });
  }
  const cell = (c: number | undefined, d: number, first: boolean) =>
    c ? (
      <span className={toneOf(d).text}>
        <Tex>{first ? termTex(c, d) : `${c < 0 ? "-" : "+"}${termTex(Math.abs(c), d)}`}</Tex>
      </span>
    ) : null;
  return (
    <div className="overflow-x-auto">
      <div className="mb-2 text-xs text-ink-faint">
        몫: <ColorPoly coeffs={trim(q)} /> · 나누는 식: <Tex>{texPolyPlain(B)}</Tex>
      </div>
      <table className="mx-auto border-separate border-spacing-x-2 border-spacing-y-0.5 text-sm">
        <tbody>
          {rows.map((row, i) => {
            let first = true;
            return (
              <tr key={i} className={row.minus ? "" : i > 0 ? "[&>td]:border-t [&>td]:border-ink-soft" : ""}>
                <td className="pr-1 text-right text-xs whitespace-nowrap text-ink-faint">{row.minus ? <>−(<Tex>{row.note!}</Tex> × 나누는 식)</> : i === 0 ? "나눌 식" : "남은 것"}</td>
                {degs.map((d) => {
                  const c = Math.abs(row.coeffs[d] ?? 0) < 1e-12 ? 0 : row.coeffs[d];
                  const el = cell(c, d, first);
                  if (c) first = false;
                  return (
                    <td key={d} className="min-w-[2.6rem] text-right">
                      {el}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
