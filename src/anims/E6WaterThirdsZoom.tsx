/**
 * 초6 나누어떨어지지 않는 나눗셈 — 물 1 L를 세 컵에(1 ÷ 3).
 * ① 1 L를 0.1 L 10개로 잘라 3개씩 나눠 주면 1개가 남는다(10 ÷ 3 = 3 ⋯ 1).
 * ② 남은 0.1 L를 10배로 크게 보면 처음 1 L와 똑같은 모양 → 0.01 L 10개로 잘라 또 3개씩, 1개 남음.
 * ③ 또 크게 보아도 같다 → ④ 남는 것이 늘 1개라 같은 계산이 끝없이 되풀이되고 1 ÷ 3 = 0.333⋯.
 * 자리마다 색은 나눠 주기 판(DecimalShareBoard)과 같다: 1 = 주황, 0.1 = 파랑, 0.01 = 초록, 0.001 = 분홍.
 * 컵 속 높이는 실제 양 그대로: 0.1 L = 26, 0.01 L = 2.6, 0.001 L = 0.26.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, Line, MathLabel, lerp, measureTex, seg, stagger, type Color } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, deal: 3.0, zoom: 7.0, again: 11.8, insight: 15.4, end: 19.0 };

export const meta: AnimMeta = {
  title: "남는 것이 늘 같으면 몫이 끝나지 않아요",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "물 1 L를 세 컵에 똑같이 나눠요. 먼저 1 L를 0.1 L 10개로 잘라요." },
    { at: T.deal, caption: "0.1 L를 한 컵에 3개씩 주면 1개가 남아요. 한 컵에 0.3 L예요." },
    { at: T.zoom, caption: "남은 0.1 L를 10배로 크게 보면 처음과 똑같아요. 또 3개씩 주고 1개가 남아요." },
    { at: T.again, caption: "또 크게 보아도 같은 모양이에요. 3개씩 주고 또 1개가 남아요." },
    { at: T.insight, caption: "남는 것이 늘 1개라 같은 계산이 끝없이 되풀이돼요. $1 \\div 3 = 0.333\\cdots$" },
  ],
  still: T.end,
};

/* ───── 자리(단계)마다 ───── */

const WHOLE_COLOR: Color[] = [C.number, C.function, C.geometry];
const PIECE_COLOR: Color[] = [C.function, C.geometry, C.data];
const WHOLE_TEX = ["1\\text{ L}", "0.1\\text{ L}", "0.01\\text{ L}"];
const PIECE_TEX = ["0.1\\text{ L}", "0.01\\text{ L}", "0.001\\text{ L}"];
const BADGE = ["", "10배로 크게 보기", "100배로 크게 보기"];
const BADGE_W = [0, 148, 158];

/** 단계마다 시각: 크게 보기, 자르기, 나눠 주기 */
const STEP = [
  { zoom: [0, 0], cut: 0.6, split: 1.4, label: 1.9, deal: 3.3, gap: 0.3, dur: 0.55 },
  { zoom: [7.2, 8.1], cut: 8.2, split: 8.8, label: 9.1, deal: 9.4, gap: 0.17, dur: 0.5 },
  { zoom: [12.0, 12.7], cut: 12.8, split: 13.2, label: 13.45, deal: 13.6, gap: 0.1, dur: 0.4 },
];
const dealEnd = (s: (typeof STEP)[number]) => s.deal + s.gap * 8 + s.dur;

/* ───── 무대(크게 보는 띠) ───── */

const SX0 = 20;
const PW = 22; // 조각 하나
const TW = PW * 10;
const SY = 44;
const SH = 28;
const G = 1.5; // 조각 사이 틈의 반

/* ───── 컵 ───── */

const CX = [56, 146, 236];
const CW = 50;
const CB = 262;
const CT = 166;
const LAYER = [26, 2.6, 0.26]; // 0.1 L, 0.01 L, 0.001 L의 높이
const base = (lv: number) => LAYER.slice(0, lv).reduce((a, h) => a + 3 * h, 0);

/* ───── 기록 ───── */

const REC_X = 262; // 색 칩 왼쪽
const REC_FX = 288; // 식 왼쪽
const REC_Y = [44, 90, 136];
const REC_SIZE = 22;
const W_HEAD = measureTex("10 \\div 3 = 3", REC_SIZE).width;
const W_DOTS = measureTex("\\cdots", REC_SIZE).width;
const W_ONE = measureTex("1", REC_SIZE).width;
const X_DOTS = REC_FX + W_HEAD + 7;
const X_ONE = X_DOTS + W_DOTS + 14;

type Rect = { x: number; y: number; w: number; h: number };
const lerpRect = (a: Rect, b: Rect, p: number): Rect => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), w: lerp(a.w, b.w, p), h: lerp(a.h, b.h, p) });
const stageRect = (i: number, gap: number): Rect => ({ x: SX0 + i * PW + gap, y: SY, w: PW - 2 * gap, h: SH });
const cupRect = (lv: number, i: number): Rect => {
  const c = i % 3;
  const k = Math.floor(i / 3);
  const h = LAYER[lv];
  return { x: CX[c] - CW / 2, y: CB - base(lv) - (k + 1) * h, w: CW, h };
};

function Box({ r, color, opacity }: { r: Rect; color: Color; opacity?: number }) {
  return <rect x={r.x} y={r.y} width={Math.max(r.w, 0)} height={Math.max(r.h, 0)} opacity={opacity} style={{ fill: color }} />;
}

export default function E6WaterThirdsZoom({ t }: AnimProps) {
  // 지금 무대에 있는 단계
  const lv = t < STEP[1].zoom[0] ? 0 : t < STEP[2].zoom[0] ? 1 : 2;
  const s = STEP[lv];
  const zoom = lv === 0 ? 1 : seg(t, s.zoom[0], s.zoom[1]);
  const split = seg(t, s.split, s.split + 0.4);
  const fly = (i: number) => stagger(t, s.deal, s.gap, s.dur, i);
  const done = (l: number) => seg(t, dealEnd(STEP[l]), dealEnd(STEP[l]) + 0.25);
  const stageOut = seg(t, T.insight + 0.2, T.insight + 0.6);
  const leftShow = (l: number) => done(l) * (l < 2 ? 1 - seg(t, STEP[l + 1].zoom[0], STEP[l + 1].zoom[0] + 0.2) : 1);
  const leftNote = Math.max(leftShow(0), leftShow(1), leftShow(2));

  // 단계 글자(무대 위): 크게 볼 때 바뀐다
  const wholeShow = (l: number) => (l === 0 ? 1 - seg(t, STEP[1].zoom[0], STEP[1].zoom[0] + 0.4) : l === 1 ? seg(t, STEP[1].zoom[0], STEP[1].zoom[0] + 0.4) * (1 - seg(t, STEP[2].zoom[0], STEP[2].zoom[0] + 0.4)) : seg(t, STEP[2].zoom[0], STEP[2].zoom[0] + 0.4));
  const badgeShow = (l: number) => (l === 1 ? seg(t, STEP[1].zoom[0] + 0.4, STEP[1].zoom[0] + 0.8) * (1 - seg(t, STEP[2].zoom[0], STEP[2].zoom[0] + 0.3)) : l === 2 ? seg(t, STEP[2].zoom[0] + 0.3, STEP[2].zoom[0] + 0.7) : 0);
  const pieceLabel = (l: number) => seg(t, STEP[l].label, STEP[l].label + 0.3) * (l < 2 ? 1 - seg(t, STEP[l + 1].zoom[0], STEP[l + 1].zoom[0] + 0.3) : 1);

  // 컵 아래 글자: 0.3 L → 0.33 L → 0.333 L → 0.333⋯ L
  const final = seg(t, T.insight + 1.2, T.insight + 1.6);
  const cupTex = ["0.3\\text{ L}", "0.33\\text{ L}", "0.333\\text{ L}", "0.333\\cdots\\text{L}"].map((v) => `\\text{한 컵에 }${v}`);
  const cupShow = [done(0) * (1 - done(1)), done(1) * (1 - done(2)), done(2) * (1 - final), final];

  const formula = seg(t, T.insight + 0.6, T.insight + 1.0);
  const dots = seg(t, T.insight + 0.8, T.insight + 1.1);
  const box = seg(t, T.insight + 1.2, T.insight + 1.6);

  return (
    <g>
      {/* ── 무대: 크게 보는 띠 ── */}
      <g opacity={1 - stageOut}>
        {[0, 1, 2].map((l) => (
          <MathLabel key={l} tex={WHOLE_TEX[l]} x={SX0} y={22} size={20} color={WHOLE_COLOR[l]} anchor="start" valign="middle" opacity={wholeShow(l)} />
        ))}
        {[1, 2].map((l) => (
          <Fade key={l} show={badgeShow(l)}>
            <rect x={SX0 + 70} y={9} width={BADGE_W[l]} height={26} rx={13} style={{ fill: C.goldSoft }} />
            <Label x={SX0 + 70 + BADGE_W[l] / 2} y={22} size={18} color={C.ink}>
              {BADGE[l]}
            </Label>
          </Fade>
        ))}

        {zoom < 1 ? (
          // 남은 조각 하나가 띠 전체로 커진다
          <Box r={lerpRect(stageRect(9, G), { x: SX0, y: SY, w: TW, h: SH }, zoom)} color={WHOLE_COLOR[lv]} />
        ) : (
          <g>
            {split <= 0 && <Box r={{ x: SX0, y: SY, w: TW, h: SH }} color={WHOLE_COLOR[lv]} />}
            {Array.from({ length: 10 }, (_, i) => {
              if (split <= 0 || (i < 9 && fly(i) > 0)) return null;
              const r = stageRect(i, G * split);
              return (
                <g key={i}>
                  <Box r={r} color={WHOLE_COLOR[lv]} />
                  <Box r={r} color={PIECE_COLOR[lv]} opacity={split} />
                </g>
              );
            })}
            {/* 자르는 선 */}
            {split < 1 &&
              Array.from({ length: 9 }, (_, j) => (
                <Line
                  key={j}
                  from={[SX0 + (j + 1) * PW, SY - 4]}
                  to={[SX0 + (j + 1) * PW, SY + SH + 4]}
                  color={C.paper}
                  width={2.5}
                  progress={stagger(t, s.cut, 0.05, 0.25, j)}
                  opacity={1 - split}
                />
              ))}
          </g>
        )}
        {/* 조각 하나의 양 */}
        {[0, 1, 2].map((l) => (
          <MathLabel key={l} tex={PIECE_TEX[l]} x={SX0} y={SY + SH + 18} size={18} color={PIECE_COLOR[l]} anchor="start" valign="middle" opacity={pieceLabel(l)} />
        ))}
        <Fade show={leftNote}>
          <Label x={SX0 + TW} y={SY + SH + 18} size={18} color={C.ink} anchor="end">
            1개 남음
          </Label>
        </Fade>
      </g>

      {/* ── 마지막: 몫 ── */}
      <Fade show={formula}>
        <MathLabel tex="1 \div 3 = 0.333\cdots" x={SX0 + TW / 2} y={SY + 12} size={28} />
      </Fade>

      {/* ── 컵 ── */}
      {CX.map((cx, c) => (
        <g key={c}>
          {/* 받은 조각(단계마다 3개) */}
          {[0, 1, 2].map((l) =>
            Array.from({ length: 9 }, (_, i) =>
              i % 3 === c && stagger(t, STEP[l].deal, STEP[l].gap, STEP[l].dur, i) >= 1 ? <Box key={`${l}-${i}`} r={cupRect(l, i)} color={PIECE_COLOR[l]} /> : null,
            ),
          )}
          <path
            d={`M${cx - CW / 2 - 2} ${CT}V${CB - 4}Q${cx - CW / 2 - 2} ${CB + 2} ${cx - CW / 2 + 4} ${CB + 2}H${cx + CW / 2 - 4}Q${cx + CW / 2 + 2} ${CB + 2} ${cx + CW / 2 + 2} ${CB - 4}V${CT}`}
            fill="none"
            strokeLinejoin="round"
            style={{ stroke: C.inkSoft, strokeWidth: 2.5 }}
          />
        </g>
      ))}

      {cupTex.map((tex, k) => (
        <MathLabel key={k} tex={tex} x={CX[1]} y={CB + 22} size={18} valign="middle" opacity={cupShow[k]} />
      ))}

      {/* 날아가는 조각 */}
      {zoom >= 1 &&
        Array.from({ length: 9 }, (_, i) => {
          const p = fly(i);
          if (p <= 0 || p >= 1) return null;
          const r = lerpRect(stageRect(i, G), cupRect(lv, i), p);
          return <Box key={i} r={{ ...r, y: r.y - 34 * Math.sin(Math.PI * p) }} color={PIECE_COLOR[lv]} />;
        })}

      {/* ── 기록: 같은 계산이 되풀이 ── */}
      {[0, 1, 2].map((l) => {
        const y = REC_Y[l];
        return (
          <Fade key={l} show={done(l)}>
            <rect x={REC_X} y={y - 9} width={18} height={18} rx={3} style={{ fill: PIECE_COLOR[l] }} />
            <MathLabel tex="10 \div 3 = 3" x={REC_FX} y={y} size={REC_SIZE} anchor="start" />
            <MathLabel tex="\cdots" x={X_DOTS} y={y} size={REC_SIZE} anchor="start" />
            <MathLabel tex="1" x={X_ONE} y={y} size={REC_SIZE} anchor="start" />
          </Fade>
        );
      })}
      <Fade show={dots}>
        {[0, 1, 2].map((k) => (
          <circle key={k} cx={REC_FX + W_HEAD / 2} cy={REC_Y[2] + 28 + 8 * k} r={2.2} style={{ fill: C.inkSoft }} />
        ))}
      </Fade>
      <Fade show={box}>
        <rect x={X_ONE - 6} y={REC_Y[0] - 20} width={W_ONE + 12} height={REC_Y[2] - REC_Y[0] + 40} rx={8} style={{ fill: "none", stroke: C.gold, strokeWidth: 2.5 }} />
      </Fade>
    </g>
  );
}
