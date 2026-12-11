/**
 * 초6 기초 다지기 규칙과 대응 — 탁자를 이어 붙이면 의자는 왜 ○ = □ × 2 + 2인가(joined-tables).
 * 도입의 탁자: 네모난 탁자 하나에 의자 4개. 따로 놓으면 두 탁자에 8개지만, 붙이면 맞닿는 쪽 의자 2개를 빼야 해서 6개다.
 * 탁자를 하나 붙일 때마다 의자 4개가 오고 2개가 빠지니 2개씩만 는다(대응표 4, 6, 8, 10, 12).
 * 남은 의자를 보면 위아래 파란 의자가 탁자마다 2개, 양 끝 주황 의자가 늘 2개 — 탁자 9개면 9 × 2 + 2 = 20(도입의 20명).
 * 색은 위젯 CorrespondenceBuilder(joined)와 같다: 의자는 파랑, 양 끝 의자(식의 '+ 2')는 주황(gold), 탁자는 sunken.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, MathLabel, lerp, mix, r2, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, join: 3.2, grow: 7.2, color: 11.6, nine: 15.2, end: 19.5 };

export const meta: AnimMeta = {
  title: "탁자를 이어 붙이면 맞닿는 쪽 의자 2개가 빠져서, 의자는 탁자마다 위아래 2개에 양 끝 2개예요",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "탁자 하나에 의자가 4개예요. 탁자 두 개를 따로 놓으면 의자는 8개예요." },
    { at: T.join, caption: "두 탁자를 붙이면 맞닿는 쪽 의자 2개를 빼야 해요. 그래서 의자는 6개예요." },
    { at: T.grow, caption: "탁자를 하나씩 더 붙여요. 의자 4개가 오고 2개가 빠지니 2개씩만 늘어요." },
    { at: T.color, caption: "남은 의자를 보면 위아래 파란 의자는 탁자마다 2개, 양 끝 주황 의자는 늘 2개예요." },
    { at: T.nine, caption: "탁자 9개면 $9 \\times 2 + 2 = 20$, 20명이 모두 앉아요. 까닭을 알면 식이 보여요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const TS = 40; // 탁자 한 변
const X0 = 60; // 첫 탁자의 왼쪽
const TY = 100; // 탁자 위쪽
const CL = 24; // 의자 긴 변
const CW = 12; // 의자 짧은 변
const GAP = 5; // 탁자와 의자 사이
const CY = TY + TS / 2;

/** 탁자 k가 이어 붙은 자리(왼쪽) */
const placeX = (k: number) => X0 + TS * k;

/* 붙이는 차례: 탁자 1은 처음에 따로 놓였다가(x 150) 붙고, 탁자 2~4는 오른쪽에서 들어와 붙는다 */
const APART = 150;
const s3 = (k: number) => T.grow + 0.1 + 1.25 * (k - 2);
interface Join {
  /** 오른쪽 밖에서 들어온 자리 */
  arrive: number;
  /** 들어오는 시간 */
  inA: number;
  inB: number;
  /** 맞닿을 의자가 빨개지는 때 */
  redA: number;
  redB: number;
  /** 틈을 좁혀 붙는 때 */
  shutA: number;
  shutB: number;
  /** 빨간 의자를 치우는 때 */
  liftA: number;
  liftB: number;
  /** 대응표에 한 칸 */
  cell: number;
}
const JOINS: Join[] = [
  { arrive: APART, inA: 0.4, inB: 1.4, redA: 3.4, redB: 3.8, shutA: 3.9, shutB: 4.9, liftA: 4.2, liftB: 4.8, cell: 5.2 },
  ...[2, 3, 4].map((k) => ({
    arrive: placeX(k) + 40,
    inA: s3(k),
    inB: s3(k) + 0.5,
    redA: s3(k) + 0.45,
    redB: s3(k) + 0.6,
    shutA: s3(k) + 0.65,
    shutB: s3(k) + 1.0,
    liftA: s3(k) + 0.7,
    liftB: s3(k) + 1.0,
    cell: s3(k) + 1.0,
  })),
];
const joinOf = (k: number) => JOINS[k - 1];

/** 마지막 장면: 탁자 5~8이 차례로 놓인다(위아래 의자만) */
const popAt = (k: number) => T.nine + 0.35 + 0.35 * (k - 5);
const pop = (t: number, k: number) => seg(t, popAt(k), popAt(k) + 0.3);

/** 탁자 k의 왼쪽 위치 */
function tableX(t: number, k: number) {
  if (k === 0 || k >= 5) return placeX(k);
  const j = joinOf(k);
  const far = 500;
  const came = lerp(far, j.arrive, seg(t, j.inA, j.inB));
  return lerp(came, placeX(k), seg(t, j.shutA, j.shutB));
}

/** 대응표: 탁자 수 → 의자 수 */
const COLS = [
  { n: "1", m: "4" },
  { n: "2", m: "6" },
  { n: "3", m: "8" },
  { n: "4", m: "10" },
  { n: "5", m: "12" },
  { n: "…", m: "…" },
  { n: "9", m: "20" },
];
const TX = 44; // 표 왼쪽
const HEAD = 100; // 이름 칸 너비
const CWID = 42; // 수 칸 너비
const RY = 180; // 표 위쪽
const RH = 30; // 줄 높이
const colX = (c: number) => TX + HEAD + CWID * c;
function colShow(t: number, c: number) {
  if (c === 0) return 1;
  if (c <= 4) return seg(t, joinOf(c).cell, joinOf(c).cell + 0.3);
  return seg(t, popAt(8) + 0.4, popAt(8) + 0.7);
}

/* ───── 그리기 ───── */

function Chair({ x, y, w, h, fill, opacity = 1 }: { x: number; y: number; w: number; h: number; fill: string; opacity?: number }) {
  if (opacity <= 0.001) return null;
  return <rect x={r2(x)} y={r2(y)} width={w} height={h} rx={3} opacity={opacity} style={{ fill, stroke: C.surface, strokeWidth: 1.5 }} />;
}

function Ring({ x, y, w, h, show }: { x: number; y: number; w: number; h: number; show: number }) {
  if (show <= 0.001) return null;
  return (
    <rect x={r2(x - 3.5)} y={r2(y - 3.5)} width={w + 7} height={h + 7} rx={5} opacity={show} style={{ fill: "none", stroke: C.gold, strokeWidth: 3 }} />
  );
}

export default function E6JoinedTables({ t }: AnimProps) {
  const ends = seg(t, 13.5, 13.9); // 양 끝 의자 → 주황
  const tableCount = 5 + [5, 6, 7, 8].reduce((a, k) => a + pop(t, k), 0);
  const rightEnd = X0 + TS * tableCount + GAP; // 오른쪽 끝 의자(탁자 4의 오른쪽 의자가 끝을 따라간다)

  const tables = [];
  const chairs = [];
  const rings = [];
  for (let k = 0; k <= 8; k++) {
    const x = tableX(t, k);
    const show = k >= 5 ? pop(t, k) : 1;
    if (show <= 0.001) continue;
    if (k >= 1 && k <= 4 && t < joinOf(k).inA) continue; // 아직 오른쪽 밖
    tables.push(
      <rect key={`t${k}`} x={r2(x)} y={TY} width={TS} height={TS} opacity={show} style={{ fill: C.sunken, stroke: C.inkFaint, strokeWidth: 1.5 }} />,
    );
    // 위·아래 의자(늘 남는다)
    const cx = x + (TS - CL) / 2;
    chairs.push(<Chair key={`u${k}`} x={cx} y={TY - GAP - CW} w={CL} h={CW} fill={C.function} opacity={show} />);
    chairs.push(<Chair key={`d${k}`} x={cx} y={TY + TS + GAP} w={CL} h={CW} fill={C.function} opacity={show} />);
    if (k <= 4) {
      // 탁자마다 위아래 2개 — 차례로 짚는다
      const hl = Math.min(1, 2.2 * seg(t, 11.8 + 0.3 * k, 12.05 + 0.3 * k)) * (1 - seg(t, 14.3, 14.7));
      rings.push(<Ring key={`ru${k}`} x={cx} y={TY - GAP - CW} w={CL} h={CW} show={hl} />);
      rings.push(<Ring key={`rd${k}`} x={cx} y={TY + TS + GAP} w={CL} h={CW} show={hl} />);
    }
    // 왼쪽 의자: 탁자 0은 왼쪽 끝으로 남고, 나머지는 붙을 때 빠진다
    if (k <= 4) {
      const ly = CY - CL / 2;
      if (k === 0) {
        chairs.push(<Chair key="l0" x={x - GAP - CW} y={ly} w={CW} h={CL} fill={mix(C.function, C.gold, ends)} />);
      } else {
        const j = joinOf(k);
        const red = seg(t, j.redA, j.redB);
        const lift = seg(t, j.liftA, j.liftB);
        chairs.push(<Chair key={`l${k}`} x={x - GAP - CW} y={ly - 28 * lift} w={CW} h={CL} fill={mix(C.function, C.bad, red)} opacity={1 - lift} />);
      }
      // 오른쪽 의자: 다음 탁자가 붙을 때 빠진다. 탁자 4의 것은 오른쪽 끝 의자로 남는다
      if (k < 4) {
        const j = joinOf(k + 1);
        const red = seg(t, j.redA, j.redB);
        const lift = seg(t, j.liftA, j.liftB);
        chairs.push(<Chair key={`r${k}`} x={x + TS + GAP} y={ly - 28 * lift} w={CW} h={CL} fill={mix(C.function, C.bad, red)} opacity={1 - lift} />);
      } else {
        chairs.push(<Chair key="r4" x={Math.max(x + TS + GAP, rightEnd)} y={ly} w={CW} h={CL} fill={mix(C.function, C.gold, ends)} />);
      }
    }
  }

  // 마지막 장면의 식
  const law = seg(t, popAt(8) + 0.8, popAt(8) + 1.2);
  const nine = seg(t, popAt(8) + 1.2, popAt(8) + 1.6);
  // 넷째 장면의 이름표
  const names = seg(t, 13.0, 13.3) * (1 - seg(t, T.nine, T.nine + 0.25));
  const endName = seg(t, 13.9, 14.2) * (1 - seg(t, T.nine, T.nine + 0.25));

  return (
    <g>
      {/* 대응표 */}
      <rect x={TX} y={RY} width={HEAD} height={RH * 2} style={{ fill: C.sunken, stroke: C.line, strokeWidth: 1.5 }} />
      <line x1={TX} x2={TX + HEAD} y1={RY + RH} y2={RY + RH} style={{ stroke: C.line, strokeWidth: 1.5 }} />
      <Label x={TX + HEAD / 2} y={RY + RH / 2} size={18} color={C.inkSoft}>
        탁자 수 □
      </Label>
      <Label x={TX + HEAD / 2} y={RY + RH * 1.5} size={18} color={C.inkSoft}>
        의자 수 ○
      </Label>
      {COLS.map((col, c) => {
        const show = colShow(t, c);
        if (show <= 0.001) return null;
        const x = colX(c);
        return (
          <g key={c} opacity={show}>
            <rect x={x} y={RY} width={CWID} height={RH * 2} style={{ fill: C.surface, stroke: C.line, strokeWidth: 1.5 }} />
            <line x1={x} x2={x + CWID} y1={RY + RH} y2={RY + RH} style={{ stroke: C.line, strokeWidth: 1.5 }} />
            <Label x={x + CWID / 2} y={RY + RH / 2} size={20}>
              {col.n}
            </Label>
            <Label x={x + CWID / 2} y={RY + RH * 1.5} size={20} weight="bold" color={C.function}>
              {col.m}
            </Label>
          </g>
        );
      })}
      {/* 2씩 늘어남 */}
      {[0, 1, 2, 3].map((c) => {
        const at = joinOf(c + 1).cell + 0.1;
        const show = seg(t, at, at + 0.3);
        if (show <= 0.001) return null;
        const a = colX(c) + CWID / 2;
        const b = colX(c + 1) + CWID / 2;
        const y = RY + RH * 2 + 3;
        return (
          <g key={`p${c}`} opacity={show}>
            <path d={`M ${r2(a + 4)} ${y} Q ${r2((a + b) / 2)} ${y + 18} ${r2(b - 4)} ${y}`} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 1.8 }} />
            <Label x={(a + b) / 2} y={y + 24} size={18} color={C.inkSoft}>
              +2
            </Label>
          </g>
        );
      })}

      {/* 탁자와 의자 */}
      {tables}
      {chairs}
      {rings}

      {/* 넷째 장면: 무엇이 남았나 */}
      <Fade show={names}>
        <Label x={X0 + TS * 2.5} y={TY - GAP - CW - 18} size={18} weight="bold" color={C.function}>
          탁자마다 위아래 2개
        </Label>
      </Fade>
      <Fade show={endName}>
        <Label x={X0 + TS * 5 + GAP + CW + 12} y={CY} anchor="start" size={18} weight="bold" color={C.gold}>
          양 끝 2개
        </Label>
      </Fade>

      {/* 마지막 장면: 식 */}
      <Fade show={law}>
        <MathLabel x={240} y={30} size={24} tex="\text{○} \; = \textcolor{function}{\text{□} \; \times 2} + \textcolor{gold}{2}" />
      </Fade>
      <Fade show={nine}>
        <MathLabel x={240} y={62} size={24} tex="\textcolor{function}{9 \times 2} + \textcolor{gold}{2} = 20" />
      </Fade>
    </g>
  );
}
