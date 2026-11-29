"use client";
/**
 * 소수 나눠 주기 판: (소수)÷(자연수)를 자릿값 막대로 직접 나눠 준다.
 * 1(큰 정사각형), 0.1(긴 막대), 0.01(작은 정사각형), 0.001(점)을 사람 수만큼 똑같이 나눠 주고,
 * 남아서 더 나눌 수 없으면 한 자리 아래 단위 10개로 쪼갠다. 세로셈의 "내려 쓰기"와 같은 과정이다.
 * 자리마다 색이 정해져 있다: 1 = 주황, 0.1 = 파랑, 0.01 = 초록, 0.001 = 분홍. 레슨 글도 이 색 이름으로 가리킨다.
 * 0.001까지 쪼개도 남고, 쪼갤 때마다 남는 개수가 같으면 "되풀이"를 알려 준다(나누어떨어지지 않는 나눗셈).
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Slider, Stepper, WidgetFrame, clamp, fmtNum, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "소수 나눠 주기 판",
  description: "1, 0.1, 0.01 막대를 똑같이 나눠 주고, 남으면 쪼개서 (소수)÷(자연수)의 몫을 찾아요.",
  strand: "number",
  lab: true,
};

/**
 * params
 * - dividend: 나누어지는 수(소수 둘째 자리까지, 0.01~9.99). 기본 2.4
 * - divisor: 나누는 자연수(2~9). 기본 3
 * - unit: 양의 단위(예: "m", "L"). 기본 ""
 * - who: 받는 쪽 이름(예: "명", "모둠"). 기본 "명"
 * - step: 나누어지는 수 슬라이더 간격(0.1 또는 0.01). 기본 0.1
 * - lock: true 또는 ["dividend", "divisor"] — 그 값은 바꿀 수 없다
 */
type Params = {
  dividend?: number;
  divisor?: number;
  unit?: string;
  who?: string;
  step?: number;
  lock?: boolean | string[];
};

export interface DecimalShareBoardState {
  dividend: number;
  divisor: number;
  /** 지금까지 한 사람이 받은 양 */
  share: number;
  /** 아직 나눠 주지 못한 양 */
  leftover: number;
  /** 남김없이 다 나눴는지 */
  done: boolean;
  /** 0.001까지 쪼개도 남아서 더 못 나누는지 */
  stuck: boolean;
  /** 지금 나누고 있는 자리(0=일, 1=소수 첫째, 2=소수 둘째, 3=소수 셋째) */
  place: number;
  /** 누른 횟수 */
  moves: number;
  /** 0.001까지 쪼개도 남고, 나눠 줄 때마다 남는 개수가 똑같이 되풀이되는지 */
  repeating?: boolean;
}

const PLACES = 4; // 1, 0.1, 0.01, 0.001
const UNIT_NAME = ["1", "0.1", "0.01", "0.001"];
const PLACE_VALUE = [1, 0.1, 0.01, 0.001];
const COLOR_NAME = ["주황", "파란", "초록", "분홍"];
const SHAPE_NAME = ["큰 정사각형", "막대", "작은 칸", "점"];
// Tailwind가 찾을 수 있게 클래스 이름을 글자 그대로 둔다.
const FILL = ["fill-strand-number", "fill-strand-function", "fill-strand-geometry", "fill-strand-data"];
const FILL_DIM = ["fill-strand-number/45", "fill-strand-function/45", "fill-strand-geometry/45", "fill-strand-data/45"];
const TEXT = ["text-strand-number", "text-strand-function", "text-strand-geometry", "text-strand-data"];

interface Board {
  pool: number[];
  share: number[];
  /** 지금 다루는 자리 */
  cur: number;
  log: string[];
  /** 나눠 줄 때마다 남은 개수 */
  rems: number[];
}

function digitsOf(d: number): number[] {
  const k = Math.round(d * 1000);
  return [Math.floor(k / 1000), Math.floor(k / 100) % 10, Math.floor(k / 10) % 10, k % 10];
}

/** 비어 있는 자리는 건너뛴다(쪼갤 것도 나눌 것도 없으면 다음 자리로). */
function settle(b: Board): Board {
  let { cur } = b;
  while (cur < PLACES - 1 && b.pool[cur] === 0 && b.pool.slice(cur + 1).some((v) => v > 0)) cur++;
  return { ...b, cur };
}

function initBoard(d: number): Board {
  return settle({ pool: digitsOf(d), share: [0, 0, 0, 0], cur: 0, log: [], rems: [] });
}

const valueOf = (counts: number[]) => counts.reduce((s, c, i) => s + c * PLACE_VALUE[i], 0);
const clean = (v: number) => Math.round(v * 1000) / 1000;

export default function DecimalShareBoard({ params, onState }: WidgetProps<Params, DecimalShareBoardState>) {
  const p = withDefaults(params, { dividend: 2.4, divisor: 3, unit: "", who: "명", step: 0.1, lock: false as boolean | string[] });
  const step = p.step === 0.01 ? 0.01 : 0.1;
  const [dividend, setDividendRaw] = useState(() => clamp(Math.round(p.dividend * 100) / 100, 0.01, 9.99));
  const [n, setNRaw] = useState(() => clamp(Math.round(p.divisor), 2, 9));
  const [board, setBoard] = useState<Board>(() => initBoard(dividend));
  const [moves, setMoves] = useState(0);

  const setDividend = (v: number) => {
    const d = clamp(Math.round(v * 100) / 100, 0.01, 9.99);
    setDividendRaw(d);
    setBoard(initBoard(d));
  };
  const setN = (v: number) => {
    setNRaw(v);
    setBoard(initBoard(dividend));
  };

  const { pool, share, cur } = board;
  const poolLeft = clean(valueOf(pool));
  const shareVal = clean(valueOf(share));
  const done = pool.every((v) => v === 0);
  const canGive = pool[cur] >= n;
  const canBreak = !canGive && pool[cur] > 0 && cur < PLACES - 1;
  const stuck = !done && !canGive && !canBreak;
  const rems = board.rems;
  const repeating = stuck && rems.length >= 2 && rems[rems.length - 1] === rems[rems.length - 2];

  const give = () => {
    if (!canGive) return;
    const each = Math.floor(pool[cur] / n);
    const left = pool[cur] - each * n;
    const nextPool = [...pool];
    nextPool[cur] = left;
    const nextShare = [...share];
    nextShare[cur] += each;
    const line = `${UNIT_NAME[cur]}이 ${pool[cur]}개 → ${n}${p.who}에게 ${each}개씩, ${left}개 남아요.`;
    setBoard(settle({ pool: nextPool, share: nextShare, cur, log: [...board.log, line], rems: [...board.rems, left] }));
    setMoves((m) => m + 1);
  };
  const breakDown = () => {
    if (!canBreak) return;
    const c = pool[cur];
    const nextPool = [...pool];
    nextPool[cur] = 0;
    nextPool[cur + 1] += c * 10;
    const line = `남은 ${COLOR_NAME[cur]} ${UNIT_NAME[cur]} ${c}개를 쪼개면 ${COLOR_NAME[cur + 1]} ${UNIT_NAME[cur + 1]}이 ${c * 10}개예요. 원래 있던 것과 합하면 ${UNIT_NAME[cur + 1]}이 모두 ${nextPool[cur + 1]}개예요.`;
    setBoard({ pool: nextPool, share, cur: cur + 1, log: [...board.log, line], rems: board.rems });
    setMoves((m) => m + 1);
  };
  const reset = () => {
    setBoard(initBoard(dividend));
    setMoves(0);
  };

  useReportState(onState, { dividend, divisor: n, share: shareVal, leftover: poolLeft, done, stuck, place: cur, moves, repeating });

  const u = p.unit;
  /** 수 뒤에 단위를 한 칸 띄어 붙인다(레슨 글의 "2.4 m"와 같게). */
  const withUnit = (v: number) => `${fmtNum(v, { digits: 3 })}${u ? ` ${u}` : ""}`;
  // 0.001까지 쪼갰으면 분홍 점도 범례에 넣는다.
  const usedThousandths = cur === 3 || pool[3] > 0 || share[3] > 0;
  const hint = done
    ? `다 나눴어요! 한 ${p.who === "명" ? "사람" : p.who}이 ${withUnit(shareVal)}씩이에요.`
    : canGive
      ? `${UNIT_NAME[cur]}이 ${pool[cur]}개 있어요. ${n}${p.who}에게 똑같이 나눠 주세요.`
      : canBreak
        ? `${UNIT_NAME[cur]}이 ${pool[cur]}개뿐이라 ${n}${p.who}에게 하나씩 줄 수 없어요. 쪼개 보세요.`
        : repeating
          ? `나눠 줄 때마다 ${rems[rems.length - 1]}개씩 남아요. 더 쪼개도 똑같은 일이 끝없이 되풀이돼요.`
          : `0.001보다 작게는 쪼개지 않을게요. 이 나눗셈은 끝나지 않을지도 몰라요.`;

  const lockDividend = isLocked(p.lock, "dividend");
  const lockDivisor = isLocked(p.lock, "divisor");

  return (
    <WidgetFrame
      hint={hint}
      readout={
        <>
          <Readout label="나눗셈">
            {withUnit(dividend)} ÷ {n}
          </Readout>
          <Readout label={`한 ${p.who === "명" ? "사람" : p.who} 몫`} tone={done ? "good" : "number"} emphasis={done}>
            {withUnit(shareVal)}
          </Readout>
          {!done && <Readout label="아직 남은 양">{withUnit(poolLeft)}</Readout>}
          {pool[cur] > 0 && (
            <Readout label="지금 나눌 것">
              <span className={TEXT[cur]}>
                {UNIT_NAME[cur]}이 {pool[cur]}개
              </span>
            </Readout>
          )}
          {shareVal > 0 && (
            <Readout label={`한 ${p.who === "명" ? "사람" : p.who}이 받은 것`}>
              {share.map((c, i) =>
                c > 0 ? (
                  <span key={i} className={`${TEXT[i]} mr-1.5 last:mr-0`}>
                    {UNIT_NAME[i]}×{c}
                  </span>
                ) : null,
              )}
            </Readout>
          )}
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            <KitButton variant="primary" tone="number" onClick={give} disabled={!canGive}>
              똑같이 나눠 주기
            </KitButton>
            <KitButton onClick={breakDown} disabled={!canBreak}>
              남은 것 쪼개기
            </KitButton>
            <KitButton variant="ghost" onClick={reset} disabled={moves === 0 && board.log.length === 0}>
              처음으로
            </KitButton>
          </div>
          {(!lockDividend || !lockDivisor) && (
            <div className="flex w-full flex-wrap items-end gap-x-6 gap-y-3">
              {!lockDividend && (
                <Slider label="나눌 양" value={dividend} onChange={setDividend} min={step} max={9.9} step={step} unit={u} tone="number" />
              )}
              {!lockDivisor && <Stepper label={`나눠 받는 ${p.who === "명" ? "사람" : p.who} 수`} value={n} onChange={setN} min={2} max={9} unit={p.who} />}
            </div>
          )}
        </div>
      }
      footer={
        <div className="space-y-1.5">
          <p className="flex flex-wrap gap-x-3 gap-y-0.5">
            {(usedThousandths ? [0, 1, 2, 3] : [0, 1, 2]).map((i) => (
              <span key={i} className={TEXT[i]}>
                {COLOR_NAME[i]} {SHAPE_NAME[i]} = {UNIT_NAME[i]}
              </span>
            ))}
            <span className="text-ink-faint">(10개가 모이면 한 자리 위 1개)</span>
          </p>
          {board.log.length > 0 && (
            <ol className="list-decimal space-y-0.5 pl-5">
              {board.log.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ol>
          )}
        </div>
      }
    >
      <BoardDrawing pool={pool} share={share} n={n} cur={cur} who={p.who} />
    </WidgetFrame>
  );
}

/* ───────── 그림 ───────── */

const W = 360;
const SQ = 26; // 1 블록 한 변
const BAR_W = SQ / 10 + 0.6; // 0.1 막대 폭(약간 굵게)
const SMALL = 4; // 0.01 칸
const DOT = 2.6; // 0.001

interface Piece {
  place: number;
  x: number;
  y: number;
}

/** 자리별 블록을 왼쪽부터 줄지어 놓는다. 폭을 넘으면 다음 줄로. */
function layoutRow(counts: number[], x0: number, maxX: number, yTop: number): { pieces: Piece[]; height: number } {
  const pieces: Piece[] = [];
  let x = x0;
  let y = yTop;
  let rowH = 0;
  const size = (pl: number) => (pl === 0 ? [SQ, SQ] : pl === 1 ? [BAR_W, SQ] : pl === 2 ? [SMALL, SMALL] : [DOT, DOT]);
  const gap = (pl: number) => (pl === 0 ? 3 : pl === 1 ? 1.4 : pl === 2 ? 1.2 : 1);
  for (let pl = 0; pl < PLACES; pl++) {
    const c = counts[pl];
    if (!c) continue;
    const [w, h] = size(pl);
    for (let i = 0; i < c; i++) {
      const extra = i > 0 && i % 10 === 0 ? 3 : 0;
      if (x + extra + w > maxX) {
        x = x0;
        y += rowH + 4;
        rowH = 0;
      }
      x += extra;
      pieces.push({ place: pl, x, y: y + (SQ - h) });
      x += w + gap(pl);
      rowH = Math.max(rowH, SQ);
    }
    x += 6;
  }
  return { pieces, height: Math.max(rowH, SQ) + (y - yTop) };
}

function PieceShape({ pc, hot }: { pc: Piece; hot?: boolean }) {
  const cls = hot ? FILL[pc.place] : FILL_DIM[pc.place];
  if (pc.place === 0)
    return (
      <g>
        <rect x={pc.x} y={pc.y} width={SQ} height={SQ} rx={2} className={cls} />
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M${pc.x + ((i + 1) * SQ) / 10} ${pc.y + 1}V${pc.y + SQ - 1}`} className="stroke-surface/60" strokeWidth={0.5} />
        ))}
      </g>
    );
  if (pc.place === 1) return <rect x={pc.x} y={pc.y} width={BAR_W} height={SQ} rx={0.8} className={cls} />;
  if (pc.place === 2) return <rect x={pc.x} y={pc.y} width={SMALL} height={SMALL} rx={0.6} className={cls} />;
  return <circle cx={pc.x + DOT / 2} cy={pc.y + DOT / 2} r={DOT / 2} className={cls} />;
}

function BoardDrawing({ pool, share, n, cur, who }: { pool: number[]; share: number[]; n: number; cur: number; who: string }) {
  const poolLay = layoutRow(pool, 10, W - 10, 26);
  const poolH = poolLay.height;
  const top = 26 + poolH + 26;
  const rowLay = layoutRow(share, 54, W - 8, 0);
  const rowH = Math.max(SQ, rowLay.height) + 8;
  const H = top + n * rowH + 6;
  const empty = pool.every((v) => v === 0);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block h-auto w-full max-w-[32rem]" role="img" aria-label={`가운데에 남은 막대 ${pool.map((c, i) => `${UNIT_NAME[i]} ${c}개`).join(", ")}. 한 ${who}이 받은 막대 ${share.map((c, i) => `${UNIT_NAME[i]} ${c}개`).join(", ")}.`}>
      <rect x={2} y={4} width={W - 4} height={poolH + 34} rx={10} className="fill-sunken" />
      <text x={12} y={19} className="fill-ink-soft text-[11px]">
        나눌 것
      </text>
      {empty && (
        <text x={W / 2} y={26 + SQ / 2 + 4} textAnchor="middle" className="fill-ink-faint text-[12px]">
          모두 나눠 줬어요
        </text>
      )}
      {poolLay.pieces.map((pc, i) => (
        <PieceShape key={`p${i}`} pc={pc} hot={pc.place === cur} />
      ))}
      {Array.from({ length: n }, (_, r) => {
        const y = top + r * rowH;
        return (
          <g key={r} transform={`translate(0 ${y})`}>
            <rect x={2} y={-3} width={W - 4} height={rowH - 2} rx={8} className={r % 2 ? "fill-surface" : "fill-sunken/50"} />
            <text x={10} y={SQ / 2 + 5} className="fill-ink-soft text-[12px]">
              {r + 1}번
            </text>
            {rowLay.pieces.map((pc, i) => (
              <PieceShape key={i} pc={pc} hot />
            ))}
          </g>
        );
      })}
    </svg>
  );
}
