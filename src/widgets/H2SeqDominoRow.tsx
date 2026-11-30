"use client";
/**
 * 도미노 줄 — 고2 대수 수학적 귀납법.
 * 도미노 k는 명제 P(k)다. 모든 도미노가 넘어지려면 두 가지가 필요하다.
 *  (1) 첫 도미노를 민다 = P(1)이 참임을 보인다.
 *  (2) 이웃한 두 도미노가 가깝다 = P(k)가 참이면 P(k+1)도 참이다(어느 k에서도).
 * 간격 하나라도 멀면(끊긴 고리) 그 뒤는 넘어지지 않는다. 사이를 눌러 간격을 좁히거나 벌리고,
 * 도미노를 눌러 민다. 넘어지는 도미노는 앞 것이 쓰러지면 한 박자 뒤에 다음 것으로 이어진다.
 *
 * params
 * - count(도미노 수, 기본 8), broken: 처음에 먼 간격들(k = k와 k+1 사이, 기본 [])
 * - fixable: 간격을 바꿀 수 있는지(기본 true), pushAny: 아무 도미노나 밀 수 있는지(기본 false = 첫째만)
 * - labelP: 도미노 아래에 P(k)로 쓸지(기본 true, false면 번호)
 *
 * onState: { count, broken, fallen, allFallen, settled, pushed }
 */
import { useEffect, useState, type KeyboardEvent } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, WidgetFrame, josa, useReducedMotion, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "도미노 줄",
  description: "첫 도미노와 이웃한 두 도미노의 간격만으로 모든 도미노가 넘어지는지 확인하며 수학적 귀납법을 봐요.",
  strand: "algebra",
  lab: true,
};

export type H2SeqDominoParams = { count?: number; broken?: number[]; fixable?: boolean; pushAny?: boolean; labelP?: boolean };

export interface H2SeqDominoState {
  count: number;
  broken: number[];
  fallen: number[];
  allFallen: boolean;
  settled: boolean;
  pushed: number[];
}

const NEAR = 30;
const FAR = 54;
const H = 54;
const W = 11;
const BASE = 86;

const press = (fn: () => void) => (e: KeyboardEvent) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    fn();
  }
};

export default function H2SeqDominoRow({ params, onState }: WidgetProps<H2SeqDominoParams, H2SeqDominoState>) {
  const p = withDefaults(params, { count: 8, broken: [] as number[], fixable: true, pushAny: false, labelP: true });
  const count = Math.max(3, Math.min(12, Math.round(p.count)));
  const [broken, setBroken] = useState<number[]>(() => p.broken.filter((k) => k >= 1 && k < count));
  const [fallen, setFallen] = useState<number[]>([]);
  const [pushed, setPushed] = useState<number[]>([]);
  const reduced = useReducedMotion();

  const isFallen = (k: number) => fallen.includes(k);
  const linkOk = (k: number) => !broken.includes(k);
  // 다음 박자에 넘어질 도미노들
  const nextWave = fallen.filter((k) => k < count && linkOk(k) && !fallen.includes(k + 1)).map((k) => k + 1);
  const settled = nextWave.length === 0;

  useEffect(() => {
    if (settled) return;
    const t = setTimeout(
      () => {
        setFallen((f) => {
          let cur = [...f];
          // 동작 줄이기: 한 번에 끝까지
          for (;;) {
            const w = cur.filter((k) => k < count && !broken.includes(k) && !cur.includes(k + 1)).map((k) => k + 1);
            if (!w.length) break;
            cur = [...new Set([...cur, ...w])];
            if (!reduced) break;
          }
          return cur.sort((x, y) => x - y);
        });
      },
      reduced ? 0 : 170,
    );
    return () => clearTimeout(t);
  }, [fallen, broken, settled, count, reduced]);

  const sortedBroken = [...broken].sort((x, y) => x - y);
  const allFallen = fallen.length === count;
  useReportState(onState, { count, broken: sortedBroken, fallen, allFallen, settled, pushed });

  const push = (k: number) => {
    if (isFallen(k)) return;
    if (!p.pushAny && k !== 1) return;
    setPushed((s) => (s.includes(k) ? s : [...s, k].sort((x, y) => x - y)));
    setFallen((f) => [...f, k].sort((x, y) => x - y));
  };
  const toggleGap = (k: number) => {
    if (!p.fixable || isFallen(k + 1)) return;
    setBroken((b) => (b.includes(k) ? b.filter((x) => x !== k) : [...b, k]));
  };
  const reset = () => {
    setFallen([]);
    setPushed([]);
  };

  // 위치
  const xs: number[] = [];
  let x = 16;
  for (let k = 1; k <= count; k++) {
    xs.push(x);
    if (k < count) x += linkOk(k) ? NEAR : FAR;
  }
  const vbW = x + 30;
  const vbH = BASE + 64;
  const label = (k: number) => (p.labelP ? `P(${k})` : `${k}`);
  const firstStanding = !isFallen(1);

  return (
    <WidgetFrame
      hint={p.pushAny ? "도미노를 눌러 밀고, 사이를 눌러 간격을 바꿔요" : "첫 도미노를 눌러 밀고, 사이를 눌러 간격을 바꿔요"}
      readout={
        <>
          <Readout label="넘어진 도미노" tone={allFallen ? "good" : "brand"} emphasis={allFallen}>
            {fallen.length} / {count}
          </Readout>
          <Readout label="먼 간격">{sortedBroken.length ? sortedBroken.map((k) => `${label(k)}–${label(k + 1)}`).join(", ") : "없음"}</Readout>
          {settled && fallen.length > 0 && !allFallen && <span className="text-xs text-bad">멈췄어요. 어디서 왜 멈췄을까요?</span>}
          {allFallen && <span className="text-xs text-good">모두 넘어졌어요!</span>}
        </>
      }
      controls={
        <div className="flex flex-wrap gap-2">
          <KitButton variant="primary" onClick={() => push(1)} disabled={!firstStanding}>
            {p.labelP ? "첫 도미노 P(1) 밀기" : "첫 도미노 밀기"}
          </KitButton>
          <KitButton variant="ghost" onClick={reset} disabled={fallen.length === 0}>
            다시 세우기
          </KitButton>
        </div>
      }
      footer={
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
          <span>
            <b className="text-strand-function">밀기</b> = 첫째가 참임을 보이기
          </span>
          <span>
            <b className="text-strand-geometry">가까운 간격</b> = 앞이 참이면 다음도 참
          </span>
        </div>
      }
    >
      <div className="flex justify-center px-1 py-2">
        <svg viewBox={`0 0 ${vbW} ${vbH}`} width="100%" style={{ maxWidth: vbW * 1.7 }} role="group" aria-label={`도미노 ${count}개`}>
          <line x1={6} x2={vbW - 6} y1={BASE} y2={BASE} className="stroke-ink-faint" strokeWidth={1.5} />
          {/* 간격(고리) */}
          {xs.slice(0, -1).map((x0, i) => {
            const k = i + 1;
            const ok = linkOk(k);
            const x1 = xs[i + 1];
            const mid = (x0 + W + x1) / 2;
            const lock = !p.fixable || isFallen(k + 1);
            return (
              <g
                key={`g${k}`}
                role="button"
                tabIndex={lock ? -1 : 0}
                aria-label={`${label(k)}${josa(k, "과/와").slice(String(k).length)} ${label(k + 1)} 사이: ${ok ? "가까워요" : "멀어요"}${lock ? "" : ". 누르면 " + (ok ? "벌려요" : "좁혀요")}`}
                aria-disabled={lock}
                onClick={() => toggleGap(k)}
                onKeyDown={press(() => toggleGap(k))}
                className={`outline-none ${lock ? "" : "cursor-pointer"} [&:focus-visible>rect]:stroke-brand`}
              >
                <rect x={mid - 14} y={BASE + 20} width={28} height={42} rx={6} className={ok ? "fill-strand-geometry-soft" : "fill-bad-soft"} stroke="transparent" strokeWidth={2} />
                <text x={mid} y={BASE + 46} textAnchor="middle" className={`text-[13px] font-bold ${ok ? "fill-strand-geometry" : "fill-bad"}`}>
                  {ok ? "⇔" : "✕"}
                </text>
              </g>
            );
          })}
          {/* 도미노 */}
          {xs.map((x0, i) => {
            const k = i + 1;
            const down = isFallen(k);
            const canPush = !down && (p.pushAny || k === 1);
            return (
              <g
                key={`d${k}`}
                role={canPush ? "button" : undefined}
                tabIndex={canPush ? 0 : undefined}
                aria-label={`${label(k)} 도미노: ${down ? "넘어졌어요" : "서 있어요"}${canPush ? ". 누르면 밀어요" : ""}`}
                onClick={() => canPush && push(k)}
                onKeyDown={canPush ? press(() => push(k)) : undefined}
                className={`outline-none ${canPush ? "cursor-pointer" : ""} [&:focus-visible>rect.face]:stroke-brand`}
              >
                <rect x={x0 - 8} y={BASE - H - 8} width={W + 16} height={H + 8} fill="transparent" />
                <rect
                  className={`face ${down ? "fill-strand-function stroke-strand-function" : "fill-strand-function-soft stroke-strand-function"}`}
                  x={x0}
                  y={BASE - H}
                  width={W}
                  height={H}
                  rx={2}
                  strokeWidth={2}
                  style={{
                    transformBox: "fill-box",
                    transformOrigin: "100% 100%",
                    transform: down ? `rotate(${linkOk(k) && k < count ? 38 : 72}deg)` : "rotate(0deg)",
                    transition: reduced ? undefined : "transform 0.16s ease-in",
                  }}
                />
              </g>
            );
          })}
          {xs.map((x0, i) => (
            <text key={`t${i}`} x={x0 + W / 2} y={BASE + 14} textAnchor="middle" className={`${p.labelP ? "text-[11px]" : count > 8 ? "text-[13px]" : "text-[12px]"} ${isFallen(i + 1) ? "fill-strand-function font-bold" : "fill-ink-soft"}`}>
              {label(i + 1)}
            </text>
          ))}
        </svg>
      </div>
    </WidgetFrame>
  );
}
