/**
 * 초6 백분율 — 학생 수가 다른 두 반의 찬성을 견주기(도입: 1반 20명 중 13명, 2반 25명 중 16명).
 * ① 찬성한 사람 수만 보면 2반이 많지만, 두 반의 학생 수가 다르다.
 * ② 1반 20명이 100칸을 똑같이 나누면 한 명에 5칸 → 찬성 13명은 65칸.
 * ③ 2반 25명이 100칸을 똑같이 나누면 한 명에 4칸 → 찬성 16명은 64칸.
 * ④ 두 모눈은 크기가 같아서 칠한 칸만 견주면 된다 — 65번째 칸 하나 차이.
 * ⑤ 반 전체를 똑같이 100칸으로 맞추면 바로 견줄 수 있다: 65% > 64%.
 * 색과 칠하는 차례는 백분율 모눈(PercentGrid)과 같다: 찬성은 분홍, 왼쪽 위부터 한 줄씩.
 * 여기서는 반대한 학생도 회색으로 칠해 반 전체가 모눈 100칸을 꼭 채우는 것을 보이고, 학생 사이에 흰 경계를 그어 한 명의 몫을 한 덩어리로 보인다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Dot, Fade, Label, MathLabel, ease, lerpPoint, measureTex, mix, pulse, seg, type Color, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, fill1: 3.4, fill2: 7.8, compare: 12.2, insight: 15.2, end: 18.6 };

export const meta: AnimMeta = {
  title: "학생 수가 달라도 100칸으로 맞추면 견줄 수 있어요",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "1반은 20명 중 13명, 2반은 25명 중 16명이 찬성했어요. 두 반의 학생 수가 달라요." },
    { at: T.fill1, caption: "1반 20명이 100칸을 똑같이 나누면 한 명에 5칸이에요. 찬성 13명은 65칸이에요." },
    { at: T.fill2, caption: "2반 25명이 100칸을 똑같이 나누면 한 명에 4칸이에요. 찬성 16명은 64칸이에요." },
    { at: T.compare, caption: "두 모눈은 크기가 같아서 칠한 칸만 견주면 돼요. 1반이 1칸 더 많아요." },
    { at: T.insight, caption: "반 전체를 똑같이 100칸으로 맞추면 바로 견줄 수 있어요. 1반 65%, 2반 64%예요." },
  ],
  still: T.end,
};

/* ───── 두 반 ───── */

type Klass = {
  name: string;
  total: number;
  yes: number;
  /** 가운데 x */
  x: number;
  /** "한 명에 ○칸"이 나타나는 시각 */
  note: number;
  /** 학생이 모눈으로 가기 시작하는 시각과 사이 */
  fly: number;
  gap: number;
  /** 곱셈식이 나타나는 시각 */
  sum: number;
};
const CLASSES: Klass[] = [
  { name: "1반", total: 20, yes: 13, x: 122, note: 3.9, fly: 4.4, gap: 0.1, sum: 7.0 },
  { name: "2반", total: 25, yes: 16, x: 358, note: 8.0, fly: 8.5, gap: 0.09, sum: 11.45 },
];

/* ───── 자리 ───── */

const TITLE_Y = 21;
const DOT = { y0: 45, dx: 14, dy: 14, r: 5.5 };
const CS = 11; // 모눈 한 칸
const GW = CS * 10;
const GY = 91; // 모눈 위
const NOTE_Y = GY + GW + 20;
const SUM_Y = NOTE_Y + 26;
const PCT_Y = SUM_Y + 29;
const PCT_SIZE = 28;
const MID = 240;
const EXTRA = 64; // 65번째 칸(0부터 세어 64) — 1반은 찬성, 2반은 반대

const YES = C.data;
const NO = mix(C.line, C.inkFaint, 0.45);
const colorOf = (k: Klass, i: number) => (i < k.yes ? YES : NO);

/** 제목은 두 조각(검정 · 분홍)이라 너비를 어림해 가운데에 맞춘다 */
const TITLE_SIZE = 19;
const TITLE_GAP = 6;
const titleSplit = (k: Klass) => {
  const wl = measureTex(`\\text{${k.name} ${k.total}명 중}`, TITLE_SIZE).width;
  const wr = measureTex(`\\text{찬성 ${k.yes}명}`, TITLE_SIZE).width;
  return wl - (wl + TITLE_GAP + wr) / 2;
};

const seat = (k: Klass, i: number): Pt => [k.x + ((i % 10) - 4.5) * DOT.dx, DOT.y0 + Math.floor(i / 10) * DOT.dy];
const gx0 = (k: Klass) => k.x - GW / 2;
const cellCenter = (k: Klass, c: number): Pt => [gx0(k) + ((c % 10) + 0.5) * CS, GY + (Math.floor(c / 10) + 0.5) * CS];

/** 찬성한 학생이 칠한 칸(왼쪽 위부터 한 줄씩) 전체의 테두리 */
const yesOutline = (k: Klass) => {
  const n = (k.yes * 100) / k.total;
  const full = Math.floor(n / 10);
  const rest = n - full * 10;
  const x0 = gx0(k);
  const x1 = x0 + GW;
  const xr = x0 + rest * CS;
  const y1 = GY + full * CS;
  const y2 = y1 + CS;
  return rest > 0 ? `M${x0} ${GY}H${x1}V${y1}H${xr}V${y2}H${x0}Z` : `M${x0} ${GY}H${x1}V${y1}H${x0}Z`;
};

/** 학생 i가 날아가기 시작하는 시각 */
const leave = (k: Klass, i: number) => k.fly + k.gap * i;

/** 칸 [a, b)를 한 줄씩 칠한다 */
function Strip({ k, a, b, color }: { k: Klass; a: number; b: number; color: Color }) {
  if (!(b > a)) return null;
  const rows: { x: number; y: number; w: number }[] = [];
  for (let r = Math.floor(a / 10); r * 10 < b - 1e-9; r++) {
    const lo = Math.max(a, r * 10);
    const hi = Math.min(b, r * 10 + 10);
    if (hi > lo) rows.push({ x: gx0(k) + (lo - r * 10) * CS, y: GY + r * CS, w: (hi - lo) * CS });
  }
  return (
    <g>
      {rows.map((p, j) => (
        <rect key={j} x={p.x} y={p.y} width={p.w} height={CS} style={{ fill: color }} />
      ))}
    </g>
  );
}

function Board({ k, t }: { k: Klass; t: number }) {
  const share = 100 / k.total;
  const x0 = gx0(k);
  const lines = Array.from({ length: 9 }, (_, j) => j + 1);
  return (
    <g>
      <rect x={x0} y={GY} width={GW} height={GW} style={{ fill: C.surface }} />
      {Array.from({ length: k.total }, (_, i) => {
        const q = seg(t, leave(k, i) + 0.35, leave(k, i) + 0.7, ease.linear);
        return <Strip key={i} k={k} a={i * share} b={i * share + q * share} color={colorOf(k, i)} />;
      })}
      {lines.map((j) => (
        <g key={j}>
          <line x1={x0 + j * CS} y1={GY} x2={x0 + j * CS} y2={GY + GW} style={{ stroke: C.line, strokeWidth: 0.8 }} />
          <line x1={x0} y1={GY + j * CS} x2={x0 + GW} y2={GY + j * CS} style={{ stroke: C.line, strokeWidth: 0.8 }} />
        </g>
      ))}
      {/* 학생 사이 경계: 한 명의 몫이 한 덩어리로 보이게 */}
      {Array.from({ length: k.total }, (_, i) => {
        const c = i * share;
        if (i === 0 || c % 10 === 0 || !(t > leave(k, i) + 0.35)) return null;
        const x = x0 + (c % 10) * CS;
        const y = GY + Math.floor(c / 10) * CS;
        return <line key={i} x1={x} y1={y} x2={x} y2={y + CS} style={{ stroke: C.surface, strokeWidth: 2.4 }} />;
      })}
      <rect x={x0} y={GY} width={GW} height={GW} fill="none" style={{ stroke: C.inkSoft, strokeWidth: 1.4 }} />
    </g>
  );
}

export default function E6VoteHundredGrid({ t }: AnimProps) {
  const frame = seg(t, 2.0, 2.5);
  const hundred = seg(t, T.fill1 + 0.2, T.fill1 + 0.6);
  const hundredPulse = pulse(t, T.compare + 0.2, 0.9);
  const outline = seg(t, T.compare + 0.7, T.compare + 1.2);
  const mark = seg(t, T.compare + 1.3, T.compare + 1.7);
  const markPulse = pulse(t, T.compare + 1.8, 0.8);
  const pct = seg(t, T.insight + 0.2, T.insight + 0.7);
  const more = seg(t, T.insight + 0.9, T.insight + 1.3);

  return (
    <g>
      {CLASSES.map((k) => {
        const rows = Math.ceil(k.total / 10);
        const note = seg(t, k.note, k.note + 0.4);
        const sum = seg(t, k.sum, k.sum + 0.4);
        const per = 100 / k.total;
        return (
          <g key={k.name}>
            {/* 반 이름 · 학생 수 · 찬성 수 */}
            <Label x={k.x + titleSplit(k)} y={TITLE_Y} size={TITLE_SIZE} anchor="end">
              {`${k.name} ${k.total}명 중`}
            </Label>
            <Label x={k.x + titleSplit(k) + TITLE_GAP} y={TITLE_Y} size={TITLE_SIZE} color={C.data} anchor="start">
              {`찬성 ${k.yes}명`}
            </Label>

            {/* 반 전체(기준량) 테두리 */}
            <Fade show={frame}>
              <rect
                x={k.x - 4.5 * DOT.dx - DOT.r - 5}
                y={DOT.y0 - DOT.r - 4.5}
                width={9 * DOT.dx + 2 * (DOT.r + 5)}
                height={(rows - 1) * DOT.dy + 2 * (DOT.r + 4.5)}
                rx={8}
                fill="none"
                strokeDasharray="5 4"
                style={{ stroke: C.inkFaint, strokeWidth: 1.4 }}
              />
            </Fade>

            {/* 학생: 찬성은 분홍, 반대는 회색. 처음에 찬성한 학생을 하나씩 짚어 센다 */}
            {Array.from({ length: k.total }, (_, i) => {
              const count = i < k.yes ? pulse(t, 0.4 + 0.07 * i, 0.5) : 0;
              return <Dot key={i} at={seat(k, i)} r={DOT.r * (1 + 0.35 * count)} color={colorOf(k, i)} />;
            })}

            <Board k={k} t={t} />

            {/* 한 명에 ○칸 → 찬성 ○명은 ○칸 → ○% */}
            <Fade show={note}>
              <Label x={k.x} y={NOTE_Y} size={19}>
                {`한 명에 ${per}칸`}
              </Label>
            </Fade>
            <MathLabel
              tex={`${k.yes}\\text{명} \\times ${per}\\text{칸} = \\textcolor{data}{${k.yes * per}\\text{칸}}`}
              x={k.x}
              y={SUM_Y}
              size={20}
              valign="middle"
              opacity={sum}
            />
            <MathLabel tex={`${k.yes * per}\\%`} x={k.x} y={PCT_Y} size={PCT_SIZE} color={C.data} valign="middle" opacity={pct} />

            {/* 칠한 칸 전체의 테두리 */}
            <Fade show={outline}>
              <path d={yesOutline(k)} fill="none" strokeLinejoin="round" style={{ stroke: C.gold, strokeWidth: 2.4 }} />
            </Fade>

            {/* 65번째 칸: 1반은 찬성, 2반은 반대 */}
            <Fade show={mark}>
              <rect
                x={cellCenter(k, EXTRA)[0] - CS / 2 - 1.5}
                y={cellCenter(k, EXTRA)[1] - CS / 2 - 1.5}
                width={CS + 3}
                height={CS + 3}
                fill="none"
                style={{ stroke: C.gold, strokeWidth: 2.6 }}
              />
            </Fade>
          </g>
        );
      })}

      {/* 1반의 65번째 칸이 반짝 */}
      <rect
        x={cellCenter(CLASSES[0], EXTRA)[0] - CS / 2}
        y={cellCenter(CLASSES[0], EXTRA)[1] - CS / 2}
        width={CS}
        height={CS}
        opacity={0.6 * markPulse}
        style={{ fill: C.gold }}
      />

      {/* 두 모눈 모두 100칸 */}
      <Fade show={hundred}>
        <Label x={MID} y={GY + GW / 2} size={20} color={mix(C.ink, C.gold, hundredPulse)}>
          100칸
        </Label>
        <Arrow from={[MID - 30, GY + GW / 2]} to={[gx0(CLASSES[0]) + GW + 5, GY + GW / 2]} width={2} color={C.inkSoft} />
        <Arrow from={[MID + 30, GY + GW / 2]} to={[gx0(CLASSES[1]) - 5, GY + GW / 2]} width={2} color={C.inkSoft} />
      </Fade>

      {/* 65% > 64% */}
      <MathLabel tex=">" x={MID} y={PCT_Y} size={PCT_SIZE} color={C.gold} valign="middle" opacity={more} />

      {/* 학생이 자기 몫의 칸으로 간다 */}
      {CLASSES.map((k) =>
        Array.from({ length: k.total }, (_, i) => {
          const a = leave(k, i);
          if (t <= a || t >= a + 0.55) return null;
          const f = seg(t, a, a + 0.42);
          const at = lerpPoint(seat(k, i), cellCenter(k, i * (100 / k.total)), f);
          return <Dot key={`${k.name}-${i}`} at={at} r={DOT.r} color={colorOf(k, i)} opacity={1 - seg(t, a + 0.38, a + 0.52)} />;
        }),
      )}
    </g>
  );
}
