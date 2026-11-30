"use client";
/**
 * Σ 계단 블록 — 고2 대수 합의 기호 Σ.
 * k = m부터 n까지 칸마다 f(k)개의 블록을 쌓는다. Σ는 "이 블록을 모두 세어라"라는 뜻이다.
 * - 시작 번호 m은 초록, 끝 번호 n은 분홍, 더하는 식 f(k)는 파랑(일차식 pk + q는 pk 파랑, q 주황)으로 칠해
 *   Σ 기호의 각 부분과 그림을 잇는다.
 * - kind "k": '거꾸로 하나 더 쌓기'를 켜면 n × (n + 1) 직사각형 → Σk = n(n + 1)/2
 * - kind "odd": 'ㄱ자로 다시 놓기'를 켜면 2k − 1개 블록이 ㄱ자로 겹겹이 n × n 정사각형 → Σ(2k − 1) = n²
 * - kind "sq": '세 벌로 직사각형 만들기'를 켜면 정사각형 묶음 세 벌(왼쪽 탑 파랑, 오른쪽 탑 회색 점선, 가운데는 ㄱ자를 편 보라 띠)이
 *   가로 2n + 1, 세로 1 + 2 + … + n인 직사각형을 채운다 → 3Σk² = (2n + 1) × n(n + 1)/2
 * - kind "lin": 칸마다 파란 pk개 + 주황 q개 → Σ(pk + q) = pΣk + qn
 *
 * params
 * - kind: "k" | "odd" | "sq" | "lin" | "const" (기본 "k"), kinds: 고를 수 있는 것들(기본 [kind]만)
 * - m(시작, 기본 1), mControl(기본 false), n(끝, 기본 4), nMax(기본 8, "sq"는 6까지)
 * - p, q(lin, 기본 2, 1), pMax(3), qMax(4), c(const, 기본 3), lock: ["n","p","q"] 등
 * - pairControl: kind "k"에서 '거꾸로 하나 더 쌓기' 스위치(기본 false)
 * - reshapeControl: kind "odd"에서 'ㄱ자로 다시 놓기' 스위치(기본 false)
 * - tripleControl: kind "sq"에서 '세 벌로 직사각형 만들기' 스위치(기본 false)
 *
 * onState: { kind, m, n, p, q, c, values, sum, pair, reshape, triple }
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Segmented, Stepper, Tex, Toggle, WidgetFrame, isLocked, josa, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "Σ 계단 블록",
  description: "칸마다 블록을 쌓아 Σ가 무엇을 더하는지 보고, 블록을 다시 놓아 자연수의 합 공식을 찾아요.",
  strand: "algebra",
  lab: true,
};

export type SigmaKind = "k" | "odd" | "sq" | "lin" | "const";

export type H2SeqSigmaParams = {
  kind?: SigmaKind;
  kinds?: SigmaKind[];
  m?: number;
  mControl?: boolean;
  n?: number;
  nMax?: number;
  p?: number;
  q?: number;
  pMax?: number;
  qMax?: number;
  c?: number;
  lock?: boolean | string[];
  pairControl?: boolean;
  reshapeControl?: boolean;
};

export interface H2SeqSigmaState {
  kind: SigmaKind;
  m: number;
  n: number;
  p: number;
  q: number;
  c: number;
  values: number[];
  sum: number;
  pair: boolean;
  reshape: boolean;
  triple: boolean;
}

const M_TX = "text-strand-geometry"; // 시작: 초록
const N_TX = "text-strand-data"; // 끝: 분홍
const F_TX = "text-strand-function"; // 식: 파랑
const Q_TX = "text-gold"; // 상수 부분: 주황

const KIND_LABEL: Record<SigmaKind, string> = { k: "k", odd: "2k − 1", sq: "k²", lin: "pk + q", const: "상수" };

const clampInt = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v)));

export default function H2SeqSigmaStack({ params, onState }: WidgetProps<H2SeqSigmaParams, H2SeqSigmaState>) {
  const pr = withDefaults(params, {
    kind: "k" as SigmaKind,
    kinds: undefined as SigmaKind[] | undefined,
    m: 1,
    mControl: false,
    n: 4,
    nMax: 8,
    p: 2,
    q: 1,
    pMax: 3,
    qMax: 4,
    c: 3,
    lock: false as boolean | string[],
    pairControl: false,
    reshapeControl: false,
    tripleControl: false,
  });
  const kinds = (pr.kinds ?? [pr.kind]) as SigmaKind[];
  const [kind, setKind] = useState<SigmaKind>(pr.kind as SigmaKind);
  const nMax = kind === "sq" ? Math.min(pr.nMax, 6) : pr.nMax;
  const [mRaw, setM] = useState(() => clampInt(pr.m, 1, pr.nMax));
  const [nRaw, setN] = useState(() => clampInt(pr.n, 1, pr.nMax));
  const [p, setP] = useState(() => clampInt(pr.p, 0, pr.pMax));
  const [q, setQ] = useState(() => clampInt(pr.q, 0, pr.qMax));
  const [pairOn, setPair] = useState(false);
  const [reshapeOn, setReshape] = useState(false);
  const [tripleOn, setTriple] = useState(false);

  const n = Math.min(nRaw, nMax);
  const m = Math.min(mRaw, n);
  const c = pr.c;
  const fk = (k: number) => (kind === "k" ? k : kind === "odd" ? 2 * k - 1 : kind === "sq" ? k * k : kind === "lin" ? p * k + q : c);
  const ks = Array.from({ length: n - m + 1 }, (_, i) => m + i);
  const values = ks.map(fk);
  const sum = values.reduce((s, v) => s + v, 0);
  const pair = pairOn && kind === "k" && m === 1 && pr.pairControl;
  const reshape = reshapeOn && kind === "odd" && m === 1 && pr.reshapeControl;
  const triple = tripleOn && kind === "sq" && m === 1 && pr.tripleControl;
  useReportState(onState, { kind, m, n, p, q, c, values, sum, pair, reshape, triple });

  // f(k) 글. 일차식 pk + q는 1k, 0k, + 0을 쓰지 않는다
  const pk = p === 1 ? "k" : `${p}k`;
  const linTerms = p === 0 ? "q" : q === 0 ? "p" : "pq";
  const fTex = kind === "k" ? "k" : kind === "odd" ? "(2k-1)" : kind === "sq" ? "k^2" : kind === "lin" ? (linTerms === "q" ? `${q}` : linTerms === "p" ? pk : `(${pk}+${q})`) : `${c}`;
  const fWord =
    kind === "lin" ? (linTerms === "q" ? `${q}` : linTerms === "p" ? pk : `${pk} + ${q}`) : kind === "const" ? `${c}` : KIND_LABEL[kind];
  // 목적격 조사: k(케이)를, 2k − 1(일)을, k²(제곱)을, 수는 josa로
  const lastNum = kind === "lin" ? (linTerms === "p" ? null : q) : c;
  const obj =
    kind === "k" || (kind === "lin" && lastNum == null)
      ? "를"
      : kind === "odd" || kind === "sq"
        ? "을"
        : josa(lastNum as number, "을/를").slice(String(lastNum).length);
  // Σ 기호의 각 부분을 그림과 같은 색으로: 위(끝 번호) 분홍, 아래(시작 번호) 초록, 더할 것 파랑(상수 부분 주황)
  const fNode: ReactNode =
    kind === "lin" ? (
      linTerms === "q" ? (
        <span className={Q_TX}>
          <Tex>{`${q}`}</Tex>
        </span>
      ) : linTerms === "p" ? (
        <span className={F_TX}>
          <Tex>{pk}</Tex>
        </span>
      ) : (
        <span className="inline-flex items-baseline">
          <Tex>{"("}</Tex>
          <span className={F_TX}>
            <Tex>{pk}</Tex>
          </span>
          <Tex>{"+"}</Tex>
          <span className={Q_TX}>
            <Tex>{`${q}`}</Tex>
          </span>
          <Tex>{")"}</Tex>
        </span>
      )
    ) : (
      <span className={F_TX}>
        <Tex>{fTex}</Tex>
      </span>
    );
  const sigmaNode: ReactNode = (
    <span className="inline-flex items-center gap-x-1.5">
      <span className="inline-flex flex-col items-center leading-none" aria-hidden>
        <b className={`text-xs ${N_TX}`}>{n}</b>
        <span className="text-[26px] leading-[1.05] text-ink">Σ</span>
        <b className={`text-xs ${M_TX}`}>{`k=${m}`}</b>
      </span>
      {fNode}
      <Tex>{`= ${sum}`}</Tex>
      <span className="sr-only">{`k=${m}부터 ${n}까지 ${fWord}의 합은 ${sum}`}</span>
    </span>
  );

  // 그림 크기(viewBox 단위)
  // 칸이 9개 이상이면 칸을 좁혀, 390폭에서도 아래 번호 글자가 11px보다 작아지지 않게 한다
  const many = n - m + 1 > 8;
  const colW = many ? 17 : 22;
  const gap = many ? 6 : 10;
  const x0 = 8;
  const H = Math.max(...values, pair ? n + 1 : 0, 1);
  const cell = Math.min(22, 230 / H);
  // 세 벌 직사각형: 가로 2n + 1칸, 세로 1 + 2 + … + n칸
  const triW = 2 * n + 1;
  const triH = (n * (n + 1)) / 2;
  const triS = Math.min(18, 232 / triH);
  const plotH = reshape ? Math.min(22, 230 / n) * n : triple ? triH * triS : H * cell;
  const top = 18; // 맨 위 블록 위의 수 글자가 잘리지 않게
  const base = top + plotH;
  const cols = ks.length;
  const vbW = triple ? Math.max(x0 * 2 + triW * triS, 200) : Math.max(x0 * 2 + cols * (colW + gap), 140);
  const vbH = base + (triple ? 20 : 22);
  const colX = (i: number) => x0 + i * (colW + gap);

  const blocks: ReactNode[] = [];
  if (reshape) {
    const s = Math.min(22, 230 / n);
    for (let r = 0; r < n; r++)
      for (let cc = 0; cc < n; cc++) {
        const k = Math.max(r, cc) + 1;
        blocks.push(
          <rect
            key={`${r}-${cc}`}
            x={x0 + cc * s}
            y={base - (r + 1) * s}
            width={s}
            height={s}
            className={k % 2 ? "fill-strand-function-soft stroke-strand-function" : "fill-strand-algebra-soft stroke-strand-algebra"}
            strokeWidth={1}
          />,
        );
      }
    blocks.push(
      <text key="lab" x={x0 + n * s + 6} y={base - (n * s) / 2} className="fill-ink-soft text-[11px]" dominantBaseline="middle">
        {`${n} × ${n}`}
      </text>,
    );
  } else if (triple) {
    // 위에서부터 k = 1, 2, …, n. k번째 띠(세로 k칸): 왼쪽 k칸 = 첫째 벌의 k×k, 오른쪽 k칸 = 둘째 벌의 k×k,
    // 가운데 2(n − k) + 1칸짜리 가로줄 k개 = 셋째 벌의 정사각형들을 ㄱ자(홀수 개)로 풀어 편 것
    const s = triS;
    const tx0 = (vbW - triW * s) / 2;
    let row = 0;
    for (let k = 1; k <= n; k++) {
      const y = top + row * s;
      const midW = triW - 2 * k;
      for (let r = 0; r < k; r++) {
        for (let cc = 0; cc < k; cc++) {
          blocks.push(
            <rect key={`l${k}-${r}-${cc}`} x={tx0 + cc * s} y={y + r * s} width={s} height={s} className="fill-strand-function-soft stroke-strand-function" strokeWidth={0.5} strokeOpacity={0.5} />,
            <rect key={`r${k}-${r}-${cc}`} x={tx0 + (triW - k + cc) * s} y={y + r * s} width={s} height={s} className="fill-sunken stroke-ink-soft" strokeWidth={0.5} strokeOpacity={0.5} />,
          );
        }
        blocks.push(
          <rect key={`m${k}-${r}`} x={tx0 + k * s + 1} y={y + r * s + 1} width={midW * s - 2} height={s - 2} rx={2} className="fill-strand-algebra-soft stroke-strand-algebra" strokeWidth={1} />,
        );
        for (let cc = 1; cc < midW; cc++)
          blocks.push(<line key={`mt${k}-${r}-${cc}`} x1={tx0 + (k + cc) * s} x2={tx0 + (k + cc) * s} y1={y + r * s + 3} y2={y + (r + 1) * s - 3} className="stroke-strand-algebra" strokeWidth={0.5} strokeOpacity={0.5} />);
      }
      blocks.push(
        <rect key={`lo${k}`} x={tx0} y={y} width={k * s} height={k * s} fill="none" className="stroke-strand-function" strokeWidth={1.5} />,
        <rect key={`ro${k}`} x={tx0 + (triW - k) * s} y={y} width={k * s} height={k * s} fill="none" className="stroke-ink-soft" strokeWidth={1.25} strokeDasharray="3 2" />,
      );
      row += k;
    }
    blocks.push(
      <rect key="outline" x={tx0 - 2} y={top - 2} width={triW * s + 4} height={triH * s + 4} fill="none" className="stroke-brand" strokeWidth={2} />,
      <text key="wlab" x={vbW / 2} y={base + 15} textAnchor="middle" className="fill-brand text-[11px] font-semibold">
        {`가로 ${triW}칸 · 세로 ${triH}칸`}
      </text>,
    );
  } else {
    ks.forEach((k, i) => {
      const v = values[i];
      const x = colX(i);
      const blue = kind === "lin" ? p * k : v;
      for (let j = 0; j < v; j++) {
        const isQ = kind === "lin" && j >= blue;
        blocks.push(
          <rect
            key={`${k}-${j}`}
            x={x}
            y={base - (j + 1) * cell}
            width={colW}
            height={cell}
            className={isQ ? "fill-gold-soft stroke-gold" : "fill-strand-function-soft stroke-strand-function"}
            strokeWidth={1}
          />,
        );
      }
      if (pair) {
        const extra = n + 1 - k;
        for (let j = 0; j < extra; j++)
          blocks.push(
            <rect
              key={`p${k}-${j}`}
              x={x}
              y={base - (v + j + 1) * cell}
              width={colW}
              height={cell}
              className="fill-sunken stroke-ink-soft"
              strokeWidth={1}
              strokeDasharray="3 2"
            />,
          );
      }
      blocks.push(
        <text key={`v${k}`} x={x + colW / 2} y={base - (pair ? n + 1 : v) * cell - 3} textAnchor="middle" className="fill-ink text-[11px] font-semibold">
          {pair ? "" : v}
        </text>,
        <text
          key={`k${k}`}
          x={x + colW / 2}
          y={base + 15}
          textAnchor="middle"
          className={`text-[11px] ${i === 0 ? "fill-strand-geometry font-bold" : i === cols - 1 ? "fill-strand-data font-bold" : "fill-ink-soft"}`}
        >
          {many && i > 0 ? k : `k=${k}`}
        </text>,
      );
    });
    if (pair)
      blocks.push(
        <rect key="outline" x={colX(0) - 2} y={base - (n + 1) * cell - 2} width={cols * (colW + gap) - gap + 4} height={(n + 1) * cell + 4} fill="none" className="stroke-brand" strokeWidth={2} />,
      );
  }

  const expanded = values.length <= 7 ? values.join(" + ") : `${values.slice(0, 3).join(" + ")} + … + ${values[values.length - 1]}`;

  return (
    <WidgetFrame
      hint={triple ? "파랑, 회색 점선, 보라 띠가 저마다 정사각형 묶음 한 벌이에요" : reshape ? "같은 색 ㄱ자 하나가 한 칸의 블록이에요" : pair ? "회색 점선 블록은 같은 계단을 거꾸로 얹은 거예요" : "칸 하나에 쌓인 블록 수가 더하는 수예요"}
      readout={
        <>
          <Readout label="Σ로 쓰면" tone="brand" emphasis>
            {sigmaNode}
          </Readout>
          <Readout label="읽기">
            <span className="text-sm">
              k가 <b className={M_TX}>{m}</b>부터 <b className={N_TX}>{n}</b>까지일 때 <b className={F_TX}>{kind === "lin" && linTerms === "pq" ? <><span>{pk}</span> + <span className={Q_TX}>{q}</span></> : kind === "lin" && linTerms === "q" ? <span className={Q_TX}>{q}</span> : fWord}</b>
              {obj} 모두 더하기
            </span>
          </Readout>
          <Readout label="펼치면">
            <span className="text-sm" style={{ fontVariantNumeric: "tabular-nums" }}>
              {expanded} = <b>{sum}</b>
            </span>
          </Readout>
          {pair && (
            <Readout label="직사각형" tone="brand">
              <Tex>{`2S = ${n}\\times${n + 1} = ${n * (n + 1)},\\ S = ${sum}`}</Tex>
            </Readout>
          )}
          {reshape && (
            <Readout label="정사각형" tone="function">
              <Tex>{`S = ${n}\\times${n} = ${n * n}`}</Tex>
            </Readout>
          )}
          {triple && (
            <Readout label="직사각형" tone="brand">
              <Tex>{`3S = ${triW}\\times${triH} = ${triW * triH},\\ S = ${sum}`}</Tex>
            </Readout>
          )}
          {kind === "lin" && m === 1 && (
            <Readout label="나눠 세기">
              <span className="inline-flex flex-wrap items-baseline gap-x-1 text-sm">
                <span className={F_TX}>파랑 {p}×(1+…+{n}) = {(p * n * (n + 1)) / 2}</span>
                <span>+</span>
                <span className={Q_TX}>주황 {q}×{n} = {q * n}</span>
              </span>
            </Readout>
          )}
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          {kinds.length > 1 && (
            <div className="flex flex-col gap-1">
              <span className={`text-sm ${F_TX}`}>더할 것</span>
              <Segmented
                label="더할 것"
                value={kind}
                onChange={(v) => {
                  setKind(v);
                  setPair(false);
                  setReshape(false);
                  setTriple(false);
                }}
                options={kinds.map((k) => ({ value: k, label: KIND_LABEL[k] }))}
                tone="function"
              />
            </div>
          )}
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {pr.mControl && <Stepper label={<span className={M_TX}>시작 번호</span>} ariaLabel="시작 번호" value={m} onChange={setM} min={1} max={n} tone="geometry" />}
            {!isLocked(pr.lock, "n") && <Stepper label={<span className={N_TX}>끝 번호 n</span>} ariaLabel="끝 번호" value={n} onChange={setN} min={Math.max(1, m)} max={nMax} tone="data" />}
            {kind === "lin" && !isLocked(pr.lock, "p") && <Stepper label={<span className={F_TX}>k의 계수 p</span>} ariaLabel="k의 계수" value={p} onChange={setP} min={0} max={pr.pMax} tone="function" />}
            {kind === "lin" && !isLocked(pr.lock, "q") && <Stepper label={<span className={Q_TX}>더하는 수 q</span>} ariaLabel="더하는 수" value={q} onChange={setQ} min={0} max={pr.qMax} tone="gold" />}
          </div>
          {pr.pairControl && kind === "k" && m === 1 && <Toggle label="거꾸로 하나 더 쌓기" checked={pairOn} onChange={setPair} tone="brand" />}
          {pr.tripleControl && kind === "sq" && m === 1 && <Toggle label="세 벌로 직사각형 만들기" checked={tripleOn} onChange={setTriple} tone="brand" />}
          {pr.reshapeControl && kind === "odd" && m === 1 && <Toggle label="ㄱ자로 다시 놓기" checked={reshapeOn} onChange={setReshape} tone="function" />}
        </div>
      }
    >
      <div className="flex justify-center px-2 py-2">
        <svg viewBox={`0 0 ${vbW} ${vbH}`} width="100%" style={{ maxWidth: vbW * 1.7, maxHeight: 330 }} role="img" aria-label={triple ? `k² 블록 묶음 세 벌로 채운 가로 ${triW}칸, 세로 ${triH}칸 직사각형. 한 벌은 ${sum}개` : `k=${m}부터 ${n}까지 ${fWord}개씩 쌓은 블록, 모두 ${sum}개`}>
          {!triple && <line x1={0} x2={vbW} y1={base} y2={base} className="stroke-line" strokeWidth={1} />}
          {blocks}
        </svg>
      </div>
    </WidgetFrame>
  );
}
