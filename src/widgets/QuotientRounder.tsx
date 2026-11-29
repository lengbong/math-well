"use client";
/**
 * 몫 반올림 돋보기: 나누어떨어지지 않는 나눗셈의 몫을 한 자리씩 더 구해 보고,
 * 원하는 자리까지 반올림한다. 반올림하려면 바로 아래 자리 숫자가 필요하다는 것,
 * 나머지가 되풀이되면 몫의 숫자도 되풀이된다는 것을 스스로 알아채게 한다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  KitButton,
  NumberLine,
  Point,
  Label,
  Readout,
  Segmented,
  Stepper,
  WidgetFrame,
  clamp,
  fmtNum,
  isLocked,
  useReportState,
  withDefaults,
  useStage,
  josa,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "몫 반올림 돋보기",
  description: "몫을 한 자리씩 더 구하고, 원하는 자리까지 반올림해 수직선 돋보기로 확인해요.",
  strand: "number",
  lab: true,
};

/**
 * params
 * - dividend: 나누어지는 수(소수 첫째 자리까지). 기본 10
 * - divisor: 나누는 수(소수 첫째 자리까지, 0보다 큼). 기본 3
 * - place: 처음 반올림 자리 0(일의 자리) | 1(소수 첫째) | 2(소수 둘째). 기본 1
 * - maxDigits: 소수 몇째 자리까지 구할 수 있는지. 기본 6
 * - editable: 나누어지는 수·나누는 수를 바꾸는 단추 보이기. 기본 false
 * - start: 처음에 이미 구해 둔 소수 자릿수(0~maxDigits). 기본 0
 * - round: 반올림(돋보기·반올림 자리 고르기·반올림 값) 보이기. false면 몫의 숫자와 남은 수만 보여 준다. 기본 true
 * - lock: true 또는 ["place"] — 반올림 자리 고정
 */
type Params = {
  dividend?: number;
  divisor?: number;
  place?: number;
  maxDigits?: number;
  editable?: boolean;
  start?: number;
  round?: boolean;
  lock?: boolean | string[];
};

export interface QuotientRounderState {
  dividend: number;
  divisor: number;
  /** 지금까지 구한 소수 자릿수 */
  digits: number;
  /** 반올림 자리(0=일의 자리, 1=소수 첫째, 2=소수 둘째) */
  place: number;
  /** 반올림한 값. 아직 아래 자리 숫자를 구하지 않았으면 null */
  rounded: number | null;
  /** 나누어떨어졌는지 */
  terminated: boolean;
  /** 나머지가 되풀이되는 것이 보였는지 */
  repeating: boolean;
}

const PLACE_NAME = ["일의 자리", "소수 첫째 자리", "소수 둘째 자리"];
const DIGIT_NAME = ["소수 첫째 자리", "소수 둘째 자리", "소수 셋째 자리", "소수 넷째 자리", "소수 다섯째 자리", "소수 여섯째 자리"];

/**
 * 세로셈 그대로: 나누어지는 수(소수 첫째 자리까지) D10 = 나누어지는 수 × 10, 나누는 자연수 M.
 * 일의 자리 몫을 먼저 구하고, 소수 첫째 자리에서는 나누어지는 수의 소수 첫째 숫자를, 그다음부터는 0을 내려 쓴다.
 */
function longDivide(D10: number, M: number, k: number) {
  const I = Math.floor(D10 / 10);
  const dec = D10 % 10;
  const intPart = Math.floor(I / M);
  let r = I - intPart * M;
  const digits: number[] = [];
  const brought: number[] = [];
  const rems: number[] = [r];
  for (let i = 0; i < k; i++) {
    if (r === 0 && (i > 0 || dec === 0)) break;
    const t = r * 10 + (i === 0 ? dec : 0);
    brought.push(t);
    digits.push(Math.floor(t / M));
    r = t - digits[i] * M;
    rems.push(r);
  }
  return { I, dec, intPart, digits, brought, rems };
}

/** 숫자 글 뒤 받침 여부(영·일·삼·육·칠·팔에 받침) */
const hasBatchim = (t: string) => "013678".includes(t.replace(/[^0-9]/g, "").slice(-1) || "0");
const iGa = (t: string) => t + (hasBatchim(t) ? "이" : "가");
const gwaWa = (t: string) => t + (hasBatchim(t) ? "과" : "와");

export default function QuotientRounder({ params, onState }: WidgetProps<Params, QuotientRounderState>) {
  const p = withDefaults(params, { dividend: 10, divisor: 3, place: 1, maxDigits: 6, editable: false, start: 0, round: true, lock: false as boolean | string[] });
  const [dividend, setDividend] = useState(() => clamp(Math.round(p.dividend * 10) / 10, 0.1, 99.9));
  const [divisor, setDivisor] = useState(() => clamp(Math.round(p.divisor), 2, 99));
  const maxDigits = clamp(Math.round(p.maxDigits), 3, 8);
  const [k, setK] = useState(() => clamp(Math.round(p.start), 0, maxDigits));
  const [place, setPlace] = useState(() => clamp(Math.round(p.place), 0, 2));

  const D10 = Math.round(dividend * 10);
  const M = divisor;
  const full = longDivide(D10, M, maxDigits);
  const ld = longDivide(D10, M, k);
  const shown = ld.digits;
  const lastRem = ld.rems[ld.rems.length - 1];
  // 더 내려 쓸 것이 없고 나머지가 0이면 끝
  const terminated = lastRem === 0 && (shown.length > 0 || ld.dec === 0);
  // 0만 내려 쓰는 구간에서 같은 나머지가 다시 나오면 되풀이
  const from = ld.dec === 0 ? 0 : 1;
  const repeatIdx = ld.rems.slice(from, -1).lastIndexOf(lastRem);
  const repeating = !terminated && shown.length >= 1 && ld.rems.length - 1 > from && repeatIdx >= 0;

  // 반올림: place 자리까지 → place+1 자리 숫자가 필요(나누어떨어져서 이미 끝났으면 0)
  const need = place + 1;
  const haveDigit = shown.length >= need || terminated;
  let rounded: number | null = null;
  if (haveDigit) {
    const ds = [...shown];
    while (ds.length < need) ds.push(0);
    const truncInt = full.intPart * 10 ** place + ds.slice(0, place).reduce((s, d) => s * 10 + d, 0);
    const up = ds[place] >= 5 ? 1 : 0;
    rounded = Math.round(truncInt + up) / 10 ** place;
  }
  const exact = D10 / 10 / M;

  useReportState(onState, { dividend, divisor, digits: shown.length, place, rounded, terminated, repeating });

  const qText = `${full.intPart}${shown.length ? "." + shown.join("") : ""}${terminated ? "" : "…"}`;
  const reset = (d: number, s: number) => {
    setDividend(d);
    setDivisor(s);
    setK(0);
  };

  const rows = shown.map((d, i) => ({ name: DIGIT_NAME[i], d, t: ld.brought[i], rem: ld.rems[i + 1] }));

  return (
    <WidgetFrame
      hint={terminated ? "나누어떨어졌어요" : "한 자리씩 더 구해 보세요"}
      readout={
        <>
          <Readout label="나눗셈">
            {fmtNum(dividend)} ÷ {fmtNum(divisor)}
          </Readout>
          <Readout label="몫" tone="number">
            {qText}
          </Readout>
          {!p.round ? null : rounded !== null ? (
            <Readout label={`반올림하여 ${PLACE_NAME[place]}까지`} tone="good" emphasis>
              {fmtNum(rounded, { digits: place, fixed: true })}
            </Readout>
          ) : (
            <Readout label="반올림" tone="bad">
              {DIGIT_NAME[place]} 숫자를 먼저 구해요
            </Readout>
          )}
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <KitButton variant="primary" tone="number" onClick={() => setK(Math.min(maxDigits, shown.length + 1))} disabled={terminated || shown.length >= maxDigits}>
              한 자리 더 구하기
            </KitButton>
            <KitButton variant="ghost" onClick={() => setK(0)} disabled={k === 0}>
              처음으로
            </KitButton>
          </div>
          {p.round && !isLocked(p.lock, "place") && (
            <div className="flex flex-col gap-1">
              <span className="text-sm text-ink-soft">반올림하여 어디까지 나타낼까요?</span>
              <Segmented
                label="반올림할 자리"
                value={place}
                onChange={setPlace}
                options={[
                  { value: 0, label: "일의 자리" },
                  { value: 1, label: "소수 첫째" },
                  { value: 2, label: "소수 둘째" },
                ]}
              />
            </div>
          )}
          {p.editable && (
            <div className="flex flex-wrap gap-x-6 gap-y-3">
              <Stepper label="나누어지는 수" value={dividend} onChange={(v) => reset(Math.round(v), divisor)} min={1} max={30} />
              <Stepper label="나누는 수" value={divisor} onChange={(v) => reset(dividend, v)} min={2} max={9} />
            </div>
          )}
        </div>
      }
      footer={
        <div className="space-y-1">
          <p>
            일의 자리: {ld.I} ÷ {M} → 몫 <b className="text-ink">{full.intPart}</b>, 남은 수 {ld.rems[0]}
          </p>
          {rows.map((r) => (
            <p key={r.name}>
              {r.name}: {r.t} ÷ {M} → 몫 <b className="text-ink">{r.d}</b>, 남은 수 {r.rem}
            </p>
          ))}
          {repeating && <p className="font-semibold text-strand-number">남은 수 {iGa(String(lastRem))} 앞에서도 나왔어요. 0을 내려 쓰면 같은 계산이 되풀이되니 몫의 숫자도 끝없이 되풀이돼요.</p>}
          {terminated && shown.length > 0 && <p className="font-semibold text-good">나머지가 0이 되어 나누어떨어졌어요.</p>}
        </div>
      }
    >
      {!p.round ? (
        <DigitStrip intPart={full.intPart} rows={rows} firstRem={ld.rems[0]} from={from} terminated={terminated} />
      ) : shown.length >= place || terminated ? (
        <Magnifier exact={exact} place={place} intPart={full.intPart} digits={full.digits} rounded={rounded} />
      ) : (
        <p className="px-2 py-10 text-center text-sm text-ink-faint">
          몫을 {PLACE_NAME[place]}까지 구하면 돋보기가 열려요.
        </p>
      )}
    </WidgetFrame>
  );
}

/** 몫의 숫자를 한 칸씩, 그 아래에 그때 남은 수를 적는다. 앞에서 나온 남은 수가 다시 나오면 같은 색으로 묶어 보인다. */
function DigitStrip({ intPart, rows, firstRem, from, terminated }: { intPart: number; rows: { name: string; d: number; rem: number }[]; firstRem: number; from: number; terminated: boolean }) {
  const allRems = [firstRem, ...rows.map((r) => r.rem)];
  // 0만 내려 쓰는 구간(from 다음)에서 같은 남은 수가 다시 나오면 되풀이
  const seen = (i: number) => !terminated && i > from && allRems.slice(from, i).includes(allRems[i]);
  const cell = (key: string, digit: string, rem: number, again: boolean) => (
    <div key={key} className="flex min-w-0 flex-col items-center gap-1">
      <span className="flex h-10 w-9 items-center justify-center rounded-lg bg-sunken text-xl font-semibold text-strand-number" style={{ fontVariantNumeric: "tabular-nums" }}>
        {digit}
      </span>
      <span className={`rounded-full px-1.5 text-xs ${again ? "bg-strand-number/15 font-semibold text-strand-number" : "text-ink-faint"}`}>남은 {rem}</span>
    </div>
  );
  return (
    <div className="px-2 py-4">
      <p className="mb-3 text-center text-xs text-ink-faint">몫의 숫자(위)와 그때 남은 수(아래)</p>
      <div className="flex flex-wrap items-start justify-center gap-1.5">
        {cell("i", String(intPart), firstRem, false)}
        <span className="flex h-10 items-end pb-1 text-xl font-semibold text-ink">.</span>
        {rows.map((r, i) => cell(r.name, String(r.d), r.rem, seen(i + 1)))}
        {!terminated && <span className="flex h-10 items-center text-xl text-ink-faint">…</span>}
      </div>
    </div>
  );
}

/** 반올림 자리의 두 후보 사이를 확대한 수직선 */
function Magnifier({ exact, place, intPart, digits, rounded }: { exact: number; place: number; intPart: number; digits: number[]; rounded: number | null }) {
  const unit = 10 ** -place;
  const loInt = intPart * 10 ** place + digits.slice(0, place).reduce((s, d) => s * 10 + (d ?? 0), 0);
  const lo = loInt / 10 ** place;
  const hi = (loInt + 1) / 10 ** place;
  return (
    <div>
      <p className="px-2 pt-1 text-xs text-ink-faint">
        돋보기: 몫은 {gwaWa(fmtNum(lo, { digits: place, fixed: true }))} {fmtNum(hi, { digits: place, fixed: true })} 사이에 있어요
      </p>
      <NumberLine min={lo} max={hi} step={unit} subdivisions={10} labels={(v) => fmtNum(v, { digits: place, fixed: true })} above={56} label={`${josa(lo, "과/와")} ${hi} 사이를 확대한 수직선`}>
        <Midpoint x={(lo + hi) / 2} />
        <Point x={Math.min(Math.max(exact, lo), hi)} y={0} tone="number" />
        <Label x={Math.min(Math.max(exact, lo), hi)} y={12} place="n">
          몫
        </Label>
        {rounded !== null && <RoundArrow from={exact} to={rounded} />}
      </NumberLine>
    </div>
  );
}

function Midpoint({ x }: { x: number }) {
  const s = useStage();
  const px = s.sx(x);
  const y0 = s.sy(0);
  return (
    <g aria-hidden>
      <path d={`M${px} ${y0 - 30}V${y0 + 8}`} className="stroke-ink-soft" strokeWidth={1.5} strokeDasharray="3 3" />
      <text x={px} y={y0 - 34} textAnchor="middle" className="fill-ink-soft text-[11px]">
        한가운데
      </text>
    </g>
  );
}

function RoundArrow({ from, to }: { from: number; to: number }) {
  const s = useStage();
  const x1 = s.sx(from);
  const x2 = s.sx(to);
  // 몫 글자(점 위)와 겹치지 않게 수직선 가까이 긋는다.
  const y = s.sy(0) - 10;
  const dir = x2 >= x1 ? 1 : -1;
  return (
    <g aria-hidden>
      <path d={`M${x1} ${y}H${x2 - dir * 4}`} className="stroke-good" strokeWidth={2} />
      <path d={`M${x2} ${y}l${-dir * 7} -4v8z`} className="fill-good" />
      <circle cx={x2} cy={s.sy(0)} r={6} className="fill-good" />
    </g>
  );
}
