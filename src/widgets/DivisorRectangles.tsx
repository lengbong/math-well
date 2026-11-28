"use client";
import { useEffect, useRef, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Stepper, WidgetFrame, clamp, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "남김없이 나누기",
  description: "물건을 여러 사람에게 똑같이 나눠 주며, 남김없이 나누어떨어지는 사람 수(약수·공약수)를 찾아요.",
  strand: "number",
  lab: true,
};

/**
 * params
 * - n: 첫째 물건 수(1~60). 기본 12
 * - m: 둘째 물건 수(주면 두 물건을 같은 사람 수로 나눠 공약수를 찾는다). 기본 없음
 * - people: 처음 사람 수. 기본 1
 * - nameN, nameM: 물건 이름. 기본 "사탕", "초콜릿"
 * - lock: true | ["n", "m", "people"]
 *
 * onState: { n, m, people, quotient, remainder, divides, found, allFound,
 *            mQuotient, mRemainder, common, commonFound, allCommonFound }
 *   found = 지금 수 n에 대해 지금까지 찾은 약수(짝꿍 포함, 오름차순)
 *   commonFound = m이 있을 때 찾은 공약수(오름차순)
 */
type Params = {
  n?: number;
  m?: number;
  people?: number;
  nameN?: string;
  nameM?: string;
  lock?: boolean | string[];
};

export interface DivisorRectanglesState {
  n: number;
  m: number | null;
  people: number;
  quotient: number;
  remainder: number;
  divides: boolean;
  found: number[];
  allFound: boolean;
  mQuotient: number | null;
  mRemainder: number | null;
  common: boolean | null;
  commonFound: number[];
  allCommonFound: boolean;
}

const MAX = 60;
const divisorsOf = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
const sortNum = (a: number[]) => [...new Set(a)].sort((x, y) => x - y);
/** 수 읽기의 받침에 맞춘 조사: 1·3·6·7·8·0(십·백·천)으로 끝나면 받침이 있다 */
const j = (n: number, withB: string, noB: string) => `${n}${[0, 1, 3, 6, 7, 8].includes(n % 10) ? withB : noB}`;

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(480);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((e) => {
      const x = Math.round(e[0].contentRect.width);
      if (x > 0) setW(x);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

export default function DivisorRectangles({ params, onState }: WidgetProps<Params, DivisorRectanglesState>) {
  const p = withDefaults(params, {
    n: 12,
    m: undefined as number | undefined,
    people: 1,
    nameN: "사탕",
    nameM: "초콜릿",
    lock: false as boolean | string[],
  });
  const hasM = typeof p.m === "number";
  const [n, setNRaw] = useState(() => clamp(Math.round(p.n), 1, MAX));
  const [m, setMRaw] = useState(() => (hasM ? clamp(Math.round(p.m as number), 1, MAX) : 0));
  const maxPeople = hasM ? Math.max(n, m) : n;
  const [people, setPeopleRaw] = useState(() => clamp(Math.round(p.people), 1, maxPeople));

  // 찾은 약수: 수가 바뀌면 처음부터 다시 찾는다
  const [found, setFound] = useState<number[]>(() => (n % people === 0 ? sortNum([people, n / people]) : []));
  const [commonFound, setCommonFound] = useState<number[]>(() =>
    hasM && n % people === 0 && m % people === 0 ? [people] : [],
  );

  const record = (nn: number, mm: number, r: number, fresh: boolean) => {
    const add = nn % r === 0 ? [r, nn / r] : [];
    setFound((f) => sortNum([...(fresh ? [] : f), ...add]));
    if (hasM) setCommonFound((f) => sortNum([...(fresh ? [] : f), ...(nn % r === 0 && mm % r === 0 ? [r] : [])]));
  };
  const setPeople = (r: number) => {
    setPeopleRaw(r);
    record(n, m, r, false);
  };
  const setN = (v: number) => {
    setNRaw(v);
    const r = Math.min(people, hasM ? Math.max(v, m) : v);
    setPeopleRaw(r);
    record(v, m, r, true);
  };
  const setM = (v: number) => {
    setMRaw(v);
    const r = Math.min(people, Math.max(n, v));
    setPeopleRaw(r);
    record(n, v, r, true);
  };

  const q = Math.floor(n / people);
  const rem = n % people;
  const mq = hasM ? Math.floor(m / people) : null;
  const mrem = hasM ? m % people : null;
  const divides = rem === 0;
  const common = hasM ? divides && mrem === 0 : null;
  const allDiv = divisorsOf(n);
  const allFound = allDiv.every((d) => found.includes(d));
  const allCommon = hasM ? allDiv.filter((d) => m % d === 0) : [];
  const allCommonFound = hasM && allCommon.every((d) => commonFound.includes(d));

  useReportState(onState, {
    n,
    m: hasM ? m : null,
    people,
    quotient: q,
    remainder: rem,
    divides,
    found,
    allFound,
    mQuotient: mq,
    mRemainder: mrem,
    common,
    commonFound,
    allCommonFound,
  });

  const [ref, W] = useWidth<HTMLDivElement>();
  const locked = (k: string) => isLocked(p.lock, k);

  return (
    <WidgetFrame
      hint={locked("people") ? undefined : "사람 수를 바꿔 보세요. 남는 것이 없을 때를 찾아요"}
      readout={
        <>
          <Readout label={p.nameN} tone={divides ? "good" : "bad"} emphasis>
            {n} ÷ {people} = {q}
            {rem > 0 ? ` … 나머지 ${rem}` : ""}
          </Readout>
          {hasM && (
            <Readout label={p.nameM} tone={mrem === 0 ? "good" : "bad"} emphasis>
              {m} ÷ {people} = {mq}
              {mrem! > 0 ? ` … 나머지 ${mrem}` : ""}
            </Readout>
          )}
          {!hasM &&
            (divides ? (
              <Readout tone="good">
                {people} × {q} = {n} → {people !== q ? `${j(people, "과", "와")} ${j(q, "은", "는")}` : j(people, "은", "는")} {n}의 약수
              </Readout>
            ) : (
              <Readout>{j(people, "은", "는")} {n}의 약수가 아니에요</Readout>
            ))}
          {hasM &&
            (common ? (
              <Readout tone="good">
                {j(people, "은", "는")} {j(n, "과", "와")} {m}의 공약수
              </Readout>
            ) : (
              <Readout>{people}명에게는 남김없이 나눌 수 없어요</Readout>
            ))}
        </>
      }
      controls={
        <>
          {!locked("people") && (
            <Stepper label="나누어 줄 사람 수" value={people} onChange={setPeople} min={1} max={maxPeople} unit="명" tone="number" />
          )}
          {!locked("n") && <Stepper label={`${p.nameN} 수`} value={n} onChange={setN} min={1} max={MAX} unit="개" />}
          {hasM && !locked("m") && <Stepper label={`${p.nameM} 수`} value={m} onChange={setM} min={1} max={MAX} unit="개" />}
        </>
      }
      footer={
        <div className="flex flex-col gap-2">
          {!hasM && (
            <FoundRow
              title={`찾은 ${n}의 약수`}
              all={allDiv}
              found={found}
              done={allFound ? `모두 찾았어요! ${n}의 약수는 ${allDiv.length}개예요.` : undefined}
            />
          )}
          {hasM && (
            <FoundRow
              title={`찾은 ${j(n, "과", "와")} ${m}의 공약수`}
              all={allCommon}
              found={commonFound}
              done={allCommonFound ? `모두 찾았어요! 가장 큰 공약수는 ${j(allCommon[allCommon.length - 1], "이에요", "예요")}.` : undefined}
            />
          )}
        </div>
      }
    >
      <div ref={ref} className="w-full min-w-0">
        <Groups W={W} n={n} people={people} name={p.nameN} tone="number" cell={hasM ? Math.min(cellFor(W, n, people), cellFor(W, m, people)) : cellFor(W, n, people)} />
        {hasM && <Groups W={W} n={m} people={people} name={p.nameM} tone="algebra" cell={Math.min(cellFor(W, n, people), cellFor(W, m, people))} />}
      </div>
    </WidgetFrame>
  );
}

function FoundRow({ title, all, found, done }: { title: string; all: number[]; found: number[]; done?: string }) {
  return (
    <div>
      <p className="text-xs text-ink-faint">{title}</p>
      <div className="mt-1 flex flex-wrap gap-1.5" aria-live="polite">
        {found.length === 0 && <span className="text-sm text-ink-faint">아직 없어요</span>}
        {found.map((d) => (
          <span key={d} className="rounded-full bg-good-soft px-2.5 py-0.5 text-sm font-semibold text-good tabular-nums">
            {d}
          </span>
        ))}
        {found.length > 0 && found.length < all.length && (
          <span className="rounded-full bg-sunken px-2.5 py-0.5 text-sm text-ink-faint">더 있을까요?</span>
        )}
      </div>
      {done && <p className="mt-1 text-sm font-medium text-good">{done}</p>}
    </div>
  );
}

const TONE_FILL = { number: "fill-strand-number", algebra: "fill-strand-algebra" } as const;

const LABEL_W = 44;
const REM_GAP = 18;
/** 한 줄에 몫 q개 + (남으면) 간격과 남은 것 1개가 들어가는 칸 크기 */
function cellFor(W: number, n: number, people: number) {
  const q = Math.floor(n / people);
  const rem = n % people;
  const cols = q + (rem > 0 ? 1 : 0);
  const availW = Math.max(60, W - LABEL_W - (rem > 0 ? REM_GAP : 0) - 8);
  return Math.max(4, Math.min(26, availW / Math.max(cols, 1), 240 / people));
}

/** 한 줄 = 한 사람. 똑같이 받은 몫은 직사각형으로, 남은 것은 오른쪽에 한 줄에 하나씩. */
function Groups({ W, n, people, name, tone, cell }: { W: number; n: number; people: number; name: string; tone: "number" | "algebra"; cell: number }) {
  const q = Math.floor(n / people);
  const rem = n % people; // 늘 people보다 작다
  const labelW = LABEL_W;
  const gap = rem > 0 ? REM_GAP : 0;
  const r = cell * 0.36;
  const H = people * cell + 26;
  const rowLabelEvery = people > 12 ? Math.ceil(people / 8) : 1;
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="block h-auto w-full select-none"
      role="img"
      aria-label={`${name} ${n}개를 ${people}명에게 ${q}개씩 나누고 ${rem}개 남음`}
    >
      <text x={4} y={14} className="fill-ink-soft text-[12px]">
        {name} {n}개
      </text>
      {Array.from({ length: people }, (_, i) => {
        const y = 22 + i * cell;
        return (
          <g key={i}>
            {i % rowLabelEvery === 0 && cell >= 9 && (
              <text x={labelW - 6} y={y + cell / 2 + 4} textAnchor="end" className="fill-ink-faint text-[11px]">
                {i + 1}번
              </text>
            )}
            {q > 0 && (
              <rect
                x={labelW - 2}
                y={y + 1}
                width={q * cell + 4 - 2}
                height={cell - 2}
                rx={Math.min(6, cell / 3)}
                className="fill-sunken"
              />
            )}
            {Array.from({ length: q }, (_, j) => (
              <circle key={j} cx={labelW + j * cell + cell / 2} cy={y + cell / 2} r={r} className={TONE_FILL[tone]} />
            ))}
          </g>
        );
      })}
      {rem > 0 &&
        Array.from({ length: rem }, (_, k) => {
          const cx = labelW + q * cell + gap + cell / 2;
          const cy = 22 + k * cell + cell / 2;
          return <circle key={k} cx={cx} cy={cy} r={r} className="fill-bad" opacity={0.85} />;
        })}
      {rem > 0 && (
        <text x={Math.min(W - 4, labelW + q * cell + gap)} y={14} className="fill-bad text-[12px]" textAnchor={labelW + q * cell + gap > W - 60 ? "end" : "start"}>
          남은 {rem}개
        </text>
      )}
    </svg>
  );
}
