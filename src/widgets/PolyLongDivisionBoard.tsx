"use client";
/**
 * 다항식 세로셈 나눗셈 판: 수의 세로 나눗셈처럼 다항식을 한 자리씩 나눈다.
 * - 학생은 몫에 쓸 항의 계수만 고른다. 고르는 즉시 (그 항) × (나누는 식)이 아래에 쓰이고, 뺀 결과가 바뀐다.
 * - 맨 앞 항(최고차항)이 사라져야 다음 자리로 내려갈 수 있다. "최고차항을 없앤다"가 세로셈의 전부임을 알아채게 한다.
 * - 남은 식의 차수가 나누는 식보다 낮아지면 끝. A = BQ + R로 검산해 보여 준다.
 * - "계수만 보기"를 켜면 문자를 지우고 계수만 남긴다(자리만 맞추면 된다 → 조립제법으로 가는 다리).
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Stepper, Tex, Toggle, WidgetFrame, isLocked, texPoly, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "다항식 세로셈 나눗셈",
  description: "몫에 쓸 항을 골라 최고차항을 하나씩 없애면서 다항식을 나누어 몫과 나머지를 구해요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - dividend: 나누어지는 식의 계수. **높은 차수부터**, 빈 자리는 0. 기본 [2, 3, -4, 5] (2x³ + 3x² − 4x + 5). 5차까지
 * - divisor: 나누는 식의 계수(높은 차수부터). 기본 [1, -2] (x − 2). 몫의 계수가 정수가 되게 준다
 * - coefOnly: 처음부터 계수만 보일지. 기본 false
 * - lock: true | ["coefOnly"] — 계수만 보기 스위치를 감춘다
 *
 * onState: 계수 배열은 모두 높은 차수부터
 */
type Params = { dividend?: number[]; divisor?: number[]; coefOnly?: boolean; lock?: boolean | string[] };

export interface PolyLongDivisionState {
  /** 지금까지 내려 쓴 횟수, 전체 횟수 */
  step: number;
  steps: number;
  /** 확정한 몫의 계수 */
  quotient: number[];
  /** 지금 고르고 있는 계수 */
  trial: number;
  /** 지금 뺀 결과에 남아 있는 최고차항의 계수(0이면 내려 쓸 수 있다) */
  lead: number;
  /** 지금 나누고 있는 식(지난 자리까지 빼고 남은 식) */
  current: number[];
  divisor: number[];
  done: boolean;
  /** 끝났을 때의 나머지 */
  remainder: number[] | null;
  coefOnly: boolean;
}

const DEF_A = [2, 3, -4, 5];
const DEF_B = [1, -2];

/** 오름차순 계수 배열끼리 나누기 */
function divide(A: number[], B: number[]) {
  const r = [...A];
  const M = B.length - 1;
  const q: number[] = new Array(Math.max(0, A.length - M)).fill(0);
  for (let d = A.length - 1 - M; d >= 0; d--) {
    const k = r[d + M] / B[M];
    q[d] = k;
    for (let i = 0; i <= M; i++) r[d + i] -= k * B[i];
  }
  return { q, r: r.slice(0, M) };
}
const isInts = (v: unknown): v is number[] => Array.isArray(v) && v.length > 0 && v.every((n) => Number.isInteger(n));
function valid(A: unknown, B: unknown) {
  if (!isInts(A) || !isInts(B)) return false;
  if (A[0] === 0 || B[0] === 0 || B.length < 2 || A.length < B.length || A.length > 6) return false;
  const { q } = divide([...A].reverse(), [...B].reverse());
  return q.every((k) => Number.isInteger(k) && Math.abs(k) <= 9);
}

/** 칸에 쓰는 항 하나. first면 + 부호를 뺀다 */
function termTex(coef: number, deg: number, first: boolean, bare: boolean) {
  const mag = Math.abs(coef);
  if (bare) return `${coef < 0 ? "-" : ""}${mag}`;
  const v = deg === 0 ? "" : deg === 1 ? "x" : `x^{${deg}}`;
  const body = v && mag === 1 ? v : `${mag}${v}`;
  if (first) return coef < 0 ? `-${body}` : body;
  return coef < 0 ? `-\\,${body}` : `+\\,${body}`;
}
const degTex = (d: number) => (d === 0 ? "\\text{상수항}" : d === 1 ? "x\\text{의 계수}" : `x^{${d}}\\text{의 계수}`);
const degName = (d: number) => (d === 0 ? "상수항" : d === 1 ? "x항" : `x의 ${d}제곱 항`);

type Cell = { coef: number; cls?: string; zero?: boolean; box?: boolean };

export default function PolyLongDivisionBoard({ params, onState }: WidgetProps<Params, PolyLongDivisionState>) {
  const p = withDefaults(params, { dividend: DEF_A, divisor: DEF_B, coefOnly: false, lock: false as boolean | string[] });
  const ok = valid(p.dividend, p.divisor);
  const Ad = ok ? p.dividend : DEF_A;
  const Bd = ok ? p.divisor : DEF_B;
  const A = [...Ad].reverse();
  const B = [...Bd].reverse();
  const N = A.length - 1;
  const M = B.length - 1;
  const K = N - M + 1;

  const [qs, setQs] = useState<number[]>([]);
  const [trial, setTrial] = useState(0);
  const [bare, setBare] = useState(p.coefOnly);

  const step = qs.length;
  const done = step >= K;
  const product = (k: number, d: number) => {
    const s: number[] = new Array(N + 1).fill(0);
    for (let i = 0; i <= M; i++) s[d + i] = k * B[i];
    return s;
  };
  // 자리마다: 뺄 식(subs[j])과 빼고 남은 식(curs[j + 1])
  const curs: number[][] = [A];
  const subs: number[][] = [];
  qs.forEach((k, j) => {
    const s = product(k, N - M - j);
    subs.push(s);
    curs.push(curs[j].map((v, i) => v - s[i]));
  });
  const cur = curs[step];
  const d = N - M - step; // 지금 고르는 몫의 항의 차수
  const top = N - step; // 지금 없앨 항의 차수
  const liveSub = done ? null : product(trial, d);
  const liveRes = liveSub ? cur.map((v, i) => v - liveSub[i]) : cur;
  const lead = done ? 0 : liveRes[top];
  const canDrop = !done && lead === 0;
  const need = done ? 0 : cur[top] / B[M];
  const desc = (a: number[]) => [...a].reverse();
  const remAsc = cur.slice(0, M);

  useReportState(onState, {
    step,
    steps: K,
    quotient: qs,
    trial,
    lead,
    current: desc(cur.slice(0, top + 1)),
    divisor: Bd,
    done,
    remainder: done ? desc(remAsc) : null,
    coefOnly: bare,
  });

  /* ── 표 그리기: 열 = 차수 N … 0 ── */
  const row = (key: string, cells: (Cell | null)[], opts: { rule?: [number, number]; left?: ReactNode; bracket?: boolean } = {}) => {
    let first = true;
    return (
      <tr key={key}>
        <td className="whitespace-nowrap pr-1.5 text-right align-middle text-ink">{opts.left}</td>
        {cells.map((c, i) => {
          const deg = N - i;
          const inRule = opts.rule && deg <= opts.rule[0] && deg >= opts.rule[1];
          let body: ReactNode = null;
          if (c && (c.coef !== 0 || c.zero || bare)) {
            body = <Tex>{c.coef === 0 ? "0" : termTex(c.coef, deg, first, bare)}</Tex>;
            first = false;
          } else if (c?.box) body = "?";
          return (
            <td
              key={i}
              className={`h-9 min-w-6 whitespace-nowrap px-1 text-right align-middle sm:min-w-9 sm:px-1.5 ${opts.bracket ? "border-t-2 border-ink" : ""} ${opts.bracket && i === 0 ? "rounded-tl-lg border-l-2" : ""} ${inRule ? "border-b-2 border-ink-soft" : ""}`}
            >
              {c?.box ? (
                <span className={`inline-block min-w-8 rounded-lg border-2 border-dashed px-1 text-center font-semibold ${c.cls ?? ""}`}>{body}</span>
              ) : (
                <span className={c?.cls ?? ""}>{body}</span>
              )}
            </td>
          );
        })}
      </tr>
    );
  };
  const cellsOf = (coefs: number[], hi: number, lo: number, cls: string, extra?: (deg: number) => Partial<Cell>): (Cell | null)[] =>
    Array.from({ length: N + 1 }, (_, i) => {
      const deg = N - i;
      if (deg > hi || deg < lo) return null;
      return { coef: coefs[deg], cls, ...extra?.(deg) };
    });
  /** 모두 0인 줄은 맨 끝 칸에 0을 쓴다 */
  const zeroAtEnd = (cells: (Cell | null)[], lo: number) => {
    if (cells.every((c) => !c || c.coef === 0)) {
      const i = N - lo;
      if (cells[i]) cells[i] = { ...cells[i]!, zero: true };
    }
    return cells;
  };

  const rows: ReactNode[] = [];
  // 몫
  rows.push(
    row(
      "q",
      Array.from({ length: N + 1 }, (_, i) => {
        const deg = N - i;
        const j = N - M - deg; // 몇 번째 몫의 항인지
        if (j < 0 || j >= K) return null;
        if (j < step) return { coef: qs[j], cls: "font-semibold text-strand-algebra" };
        if (j === step) return { coef: trial, box: true, cls: canDrop && trial !== 0 ? "border-good text-good" : "border-brand text-brand" };
        return null;
      }),
      { left: <span className="text-sm text-ink-faint">몫</span> },
    ),
  );
  // 나누는 식 ) 나누어지는 식
  rows.push(
    row("a", cellsOf(A, N, 0, "text-ink"), {
      bracket: true,
      left: <span className="font-semibold">{bare ? <Tex>{Bd.map((v) => termTex(v, 0, true, true)).join("\\quad ")}</Tex> : <Tex>{texPoly(B)}</Tex>}</span>,
    }),
  );
  for (let j = 0; j < step; j++) {
    const dj = N - M - j;
    const hi = N - j;
    const lo = Math.max(dj - 1, 0);
    rows.push(row(`s${j}`, cellsOf(subs[j], hi, dj, "text-ink-soft"), { rule: [hi, dj], left: <span className="text-ink-faint">−</span> }));
    const last = j === K - 1;
    rows.push(row(`r${j}`, zeroAtEnd(cellsOf(curs[j + 1], hi - 1, lo, last ? "font-semibold text-gold" : "text-ink-soft"), lo), {}));
  }
  if (!done && liveSub) {
    const lo = Math.max(d - 1, 0);
    rows.push(
      row(`ls`, trial === 0 ? cellsOf(liveSub, -1, 0, "") : cellsOf(liveSub, top, d, "text-brand"), {
        rule: [top, d],
        left: <span className="text-ink-faint">−</span>,
      }),
    );
    rows.push(
      row(
        `lr`,
        cellsOf(liveRes, top, lo, "text-ink", (deg) => (deg === top ? { cls: lead === 0 ? "font-semibold text-good" : "font-semibold text-bad", zero: true } : {})),
        {},
      ),
    );
  }

  const qAsc = [...qs].reverse(); // qs는 높은 차수부터 → 오름차순
  const identity = `${texPoly(A)} = (${texPoly(B)})${qAsc.filter((v) => v !== 0).length > 1 ? `(${texPoly(qAsc)})` : `\\cdot ${qAsc.every((v) => v === 0) ? "0" : texPoly(qAsc)}`}${remAsc.every((v) => v === 0) ? "" : ` + ${remAsc.filter((v) => v !== 0).length > 1 || remAsc.some((v) => v < 0) ? `(${texPoly(remAsc)})` : texPoly(remAsc)}`}`;

  let note: ReactNode;
  if (done) {
    const rDeg = remAsc.reduce((m, v, i) => (v !== 0 ? i : m), -1);
    note = (
      <>
        {rDeg < 0 ? "나머지가 0이에요. 나누어떨어졌어요." : `남은 식의 차수(${rDeg})가 나누는 식의 차수(${M})보다 낮아서 더 나눌 수 없어요. 이 식이 나머지예요.`}
        <span className="mt-1 block overflow-x-auto">
          검산: <Tex>{identity}</Tex>
        </span>
      </>
    );
  } else if (canDrop) {
    note = trial === 0 && need === 0 ? `${degName(top)}이 이미 없어요. 몫의 이 자리는 0이에요. 그대로 내려 쓰세요.` : `${degName(top)}이 사라졌어요. 남은 식을 아래로 내려 쓰세요.`;
  } else if (trial === 0) {
    note = (
      <>
        남은 식의 맨 앞 항 <Tex>{termTex(cur[top], top, true, false)}</Tex>을 없애려면, 나누는 식의 맨 앞 항 <Tex>{termTex(B[M], M, true, false)}</Tex>에 무엇을 곱해야 할까요?
      </>
    );
  } else {
    note = (
      <>
        아직 <Tex>{termTex(lead, top, true, false)}</Tex>이 남았어요. 맨 앞 항이 0이 되게 계수를 바꿔 보세요.
      </>
    );
  }

  return (
    <WidgetFrame
      hint={done ? undefined : "몫에 쓸 계수를 골라 맨 앞 항을 없애 보세요"}
      readout={
        done ? (
          <>
            <Readout label="몫" tone="algebra" emphasis>
              <Tex>{texPoly(qAsc)}</Tex>
            </Readout>
            <Readout label="나머지" tone="gold" emphasis>
              <Tex>{texPoly(remAsc)}</Tex>
            </Readout>
          </>
        ) : (
          <Readout label={`${step + 1}번째 자리 / ${K}`} tone={canDrop ? "good" : "ink"}>
            {canDrop ? "맨 앞 항이 사라졌어요" : "맨 앞 항 없애기"}
          </Readout>
        )
      }
      controls={
        <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
          {!done && (
            <Stepper
              label={<Tex>{`\\text{몫의 }${degTex(d)}`}</Tex>}
              ariaLabel="몫에 쓸 계수"
              value={trial}
              onChange={setTrial}
              min={-9}
              max={9}
              tone="algebra"
              format={(v) => String(v).replace("-", "−")}
            />
          )}
          <div className="flex flex-wrap gap-2">
            {!done && (
              <KitButton
                variant="primary"
                tone="algebra"
                disabled={!canDrop}
                onClick={() => {
                  setQs([...qs, trial]);
                  setTrial(0);
                }}
              >
                내려 쓰기
              </KitButton>
            )}
            <KitButton
              variant="ghost"
              disabled={step === 0}
              onClick={() => {
                setTrial(qs[step - 1] ?? 0);
                setQs(qs.slice(0, -1));
              }}
            >
              되돌리기
            </KitButton>
            <KitButton
              variant="ghost"
              disabled={step === 0 && trial === 0}
              onClick={() => {
                setQs([]);
                setTrial(0);
              }}
            >
              처음으로
            </KitButton>
          </div>
          {!isLocked(p.lock, "coefOnly") && <Toggle label="계수만 보기" checked={bare} onChange={setBare} />}
        </div>
      }
      footer={<p className="text-ink">{note}</p>}
    >
      <div className="overflow-x-auto px-1 py-3">
        <table className="mx-auto border-separate border-spacing-0 text-sm sm:text-lg" aria-label="다항식의 세로셈 나눗셈">
          <tbody>{rows}</tbody>
        </table>
      </div>
    </WidgetFrame>
  );
}
