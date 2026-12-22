"use client";
/**
 * √n의 자릿수 사냥(중3 무리수와 실수).
 * 한 자리씩 숫자를 골라 제곱해 보며 √n이 들어 있는 칸을 찾는다. 칸을 찾을 때마다 그 칸을 10등분한 새 줄이 생긴다.
 * 아무리 내려가도 딱 맞아떨어지는 칸 끝이 나오지 않고, 숫자에 되풀이되는 마디도 보이지 않는다.
 * 계산은 모두 정수로 한다(c/10^L의 제곱을 c²과 n·10^(2L)으로 비교) — 부동소수 오차가 없다.
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Stepper, Tex, WidgetFrame, clamp, tone as toneOf, useReportState, withDefaults, josa } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "제곱근 자릿수 사냥",
  description: "한 자리씩 숫자를 골라 제곱해 보며 √2가 들어 있는 칸을 좁혀 가요. 끝이 날까요?",
  strand: "number",
  lab: true,
};

/**
 * params
 * - n: 제곱근을 찾을 자연수(제곱수가 아닌 2~99). 기본 2
 * - places: 소수 몇째 자리까지 찾을지(1~6). 기본 4
 *
 * onState: { n, places, digits, done }
 *   places = 확정한 소수 자리 수(정수 부분만 확정했으면 0, 아무것도 확정 안 했으면 -1),
 *   digits = 확정한 어림값 글(예 "1.41"), done = 목표 자리까지 다 찾았는지
 */
type Params = { n?: number; places?: number };
export type RootDigitHunterState = { n: number; places: number; digits: string; done: boolean };

/** 수 뒤 조사 '은/는' */
const eun = (n: number) => `${n}${[0, 1, 3, 6, 7, 8].includes(n % 10) ? "은" : "는"}`;

/** 정수 c를 소수 L자리 수로 읽은 글. 예 (141, 2) → "1.41" */
const dec = (c: number, L: number) => {
  if (L <= 0) return String(c);
  const t = String(c).padStart(L + 1, "0");
  return `${t.slice(0, -L)}.${t.slice(-L)}`;
};

export default function RootDigitHunter({ params, onState }: WidgetProps<Params, RootDigitHunterState>) {
  const P = withDefaults(params, { n: 2, places: 4 });
  const n = clamp(Math.round(P.n), 2, 99);
  const maxL = clamp(Math.round(P.places), 1, 6);
  /** 확정한 앞자리(정수, 소수 (level−1)자리 수). level 0이면 아직 정수 부분을 고르는 중 */
  const [prefix, setPrefix] = useState(0);
  const [level, setLevel] = useState(0);
  const [d, setD] = useState(0);

  const c = prefix * 10 + d; // 지금 고른 수 = c / 10^level
  const scale = 10 ** (2 * level);
  const N = n * scale;
  const lo = c * c;
  const hi = (c + 1) * (c + 1);
  const inCell = lo <= N && N < hi;
  const tooSmall = hi <= N;
  const done = level > maxL;
  const confirmedPlaces = level - 1;
  useReportState(onState, { n, places: confirmedPlaces, digits: level === 0 ? "" : dec(prefix, level - 1), done });

  const confirm = () => {
    if (!inCell || done) return;
    setPrefix(c);
    setLevel(level + 1);
    setD(0);
  };
  const reset = () => {
    setPrefix(0);
    setLevel(0);
    setD(0);
  };

  /* ───── 그림: 확정한 줄들 + 지금 고르는 줄 ───── */
  const W = 360, padX = 22, rowH = 38, gapY = 34, top = 10;
  const cellW = (W - 2 * padX) / 10;
  const rows = done ? level : level + 1;
  const H = top + rows * (rowH + gapY) - gapY + 24;
  const rowItems: ReactNode[] = [];
  for (let L = 0; L < rows; L++) {
    // L번째 줄: 확정한 앞자리 p(소수 L−1자리) 칸을 10등분(L=0이면 0~10)
    const p = L === 0 ? 0 : Math.floor(prefixAt(prefix, level, L - 1));
    const chosen = L < level ? Math.floor(prefixAt(prefix, level, L)) % 10 : d;
    const y = top + L * (rowH + gapY);
    const t = toneOf(L < level ? "good" : inCell ? "good" : "number");
    const startText = L === 0 ? "0" : dec(p, L - 1);
    const endText = L === 0 ? "10" : dec(p + 1, L - 1);
    rowItems.push(
      <g key={L}>
        {Array.from({ length: 10 }, (_, i) => {
          const on = i === chosen;
          const clickable = L === level && !done;
          return (
            <rect
              key={i}
              x={padX + i * cellW}
              y={y}
              width={cellW}
              height={rowH}
              className={on ? `${t.fill} stroke-surface` : "fill-sunken stroke-surface"}
              fillOpacity={on ? (L < level ? 0.55 : 0.75) : 1}
              strokeWidth={1.5}
              onClick={clickable ? () => setD(i) : undefined}
              style={clickable ? { cursor: "pointer" } : undefined}
            />
          );
        })}
        {Array.from({ length: 10 }, (_, i) => (
          <text key={`t${i}`} x={padX + (i + 0.5) * cellW} y={y + rowH / 2 + 5} textAnchor="middle" fontSize={15} fontWeight={i === chosen ? 700 : 400} className={i === chosen ? "fill-surface" : "fill-ink-faint"} pointerEvents="none">
            {i}
          </text>
        ))}
        <text x={padX} y={y + rowH + 14} textAnchor="middle" fontSize={11} className="fill-ink-soft" style={{ fontVariantNumeric: "tabular-nums" }}>
          {startText}
        </text>
        <text x={W - padX} y={y + rowH + 14} textAnchor="middle" fontSize={11} className="fill-ink-soft" style={{ fontVariantNumeric: "tabular-nums" }}>
          {endText}
        </text>
        {L + 1 < rows && (
          <path
            d={`M${padX + chosen * cellW} ${y + rowH} L${padX} ${y + rowH + gapY} M${padX + (chosen + 1) * cellW} ${y + rowH} L${W - padX} ${y + rowH + gapY}`}
            className="stroke-ink-faint"
            strokeWidth={1}
            strokeDasharray="3 3"
            fill="none"
          />
        )}
      </g>,
    );
  }

  const cur = dec(c, level);
  const nxt = dec(c + 1, level);
  const status = done
    ? `${maxL}째 자리까지 찾았어요`
    : inCell
      ? `${cur}² ≤ ${n} < ${nxt}² 이니 √${eun(n)} 이 칸에 있어요`
      : tooSmall
        ? `${nxt}²도 ${n}보다 작아요. 더 큰 숫자로`
        : `${cur}²이 ${n}보다 커요. 더 작은 숫자로`;

  return (
    <WidgetFrame
      hint={done ? undefined : level === 0 ? `먼저 √${n}의 정수 부분을 골라요` : `소수 ${level}째 자리 숫자를 골라요`}
      readout={
        <>
          <Readout tone="number" emphasis>
            <Tex>{`\\sqrt{${n}} = ${level === 0 ? "\\;?" : `${dec(prefix, level - 1)}${done ? "" : "\\square"}\\cdots`}`}</Tex>
          </Readout>
          {!done && (
            <Readout label="제곱" tone="ink">
              {`${cur}² = ${dec(lo, 2 * level)}`}
            </Readout>
          )}
          <Readout tone={done || inCell ? "good" : "bad"}>{status}</Readout>
        </>
      }
      controls={
        <>
          {!done && (
            <Stepper label={level === 0 ? "정수 부분" : `소수 ${level}째 자리`} value={d} onChange={setD} min={0} max={9} tone="number" />
          )}
          {!done && (
            <KitButton variant="primary" tone="good" disabled={!inCell} onClick={confirm}>
              이 칸으로 확대
            </KitButton>
          )}
          <KitButton variant="ghost" onClick={reset} disabled={level === 0 && d === 0}>
            처음부터
          </KitButton>
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block h-auto w-full max-w-[520px]" role="img" aria-label={`제곱근 ${josa(n, "이/가")} 들어 있는 칸을 좁혀 가는 그림. 지금 어림값 ${level === 0 ? "없음" : dec(prefix, level - 1)}`}>
        {rowItems}
      </svg>
    </WidgetFrame>
  );
}

/** 확정한 앞자리 prefix(소수 level−1자리)에서 소수 k자리까지만 남긴 정수 */
function prefixAt(prefix: number, level: number, k: number) {
  return Math.floor(prefix / 10 ** (level - 1 - k));
}
