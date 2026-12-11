/**
 * 중1 정수의 곱셈 — 음수 × 음수(neg-times-neg). 도입의 수조를 영상처럼 돌려 본다.
 * 물 높이는 1분에 −2 cm씩 변한다. 지금을 0으로, 뒤를 +, 전을 −로 하면 m분의 물 높이 변화는 (−2) × m.
 * 앞으로 재생: 1·2·3분 뒤 −2, −4, −6 cm. 거꾸로 돌리기: 1·2·3분 전 +2, +4, +6 cm — (−2) × (−3) = +6.
 * 마지막은 짝: 3분 뒤 6 cm 낮음 ↔ 3분 전 6 cm 높음(크기는 같고 부호만 반대).
 * 색: 지금보다 높아진 만큼(+) 주황 막대, 낮아진 만큼(−) 파랑 막대(물통 안 오른쪽 벽), 물은 청록(brand). 수의 색도 같은 약속.
 * 칸: 7개(−3분 … +3분), 칸 사이 64. 1 cm = 9px.
 * 마지막(정지 그림): 3분 전 칸과 (−2) × (−3) = +6 식에 주황 테두리가 남는다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Appear, C, Fade, Label, Line, MathLabel, ease, lerp, mix, pulse, r2, seg, type Color } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, rewind: 4.5, before: 9.5, pair: 13.5, end: 18.5 };

export const meta: AnimMeta = {
  title: "물 빠지는 영상을 거꾸로 돌리면",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "물이 1분에 2 cm씩 빠져요. 1분 뒤 −2, 2분 뒤 −4, 3분 뒤 −6 cm예요." },
    { at: T.rewind, caption: "영상을 거꾸로 돌려요. 지금을 지나 1분 전, 2분 전, 3분 전으로 가요." },
    { at: T.before, caption: "3분 전 물은 지금보다 6 cm 높았어요. (−2) × (−3) = +6이에요." },
    { at: T.pair, caption: "1분 뒤와 1분 전처럼 짝을 지으면 크기는 같고 부호만 반대예요. 음수 × 음수는 양수예요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const MINUTES = [-3, -2, -1, 0, 1, 2, 3];
const CX = (m: number) => 240 + 64 * m;
const HALF = 24;
const TOP = 76;
const BOT = 214;
const Y_NOW = 150;
const PX_CM = 9;
const RATE = -2; // 1분에 −2 cm
const levelY = (m: number) => Y_NOW - PX_CM * RATE * m; // m분의 물 높이(그림의 y)
const MINUS = "−";
const signed = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `${MINUS}${-v}` : "0");
const toneOf = (v: number): Color => (v > 0 ? C.number : v < 0 ? C.function : C.ink);
const WORDS: Record<number, string> = { [-3]: "3분 전", [-2]: "2분 전", [-1]: "1분 전", 0: "지금", 1: "1분 뒤", 2: "2분 뒤", 3: "3분 뒤" };

const WATER = C.brandSoft;
const SURFACE = C.brand;

/* ───── 움직임 ───── */

/** 재생 칸 위치(분) */
const FORWARD = [
  [0.8, 1.6],
  [1.8, 2.6],
  [2.8, 3.6],
] as const;
const BACK = [
  [6.0, 6.8],
  [7.0, 7.8],
  [8.0, 8.8],
] as const;
const REWIND = [4.9, 5.9] as const; // 3분 뒤 → 지금(빠르게 되감기)

function playhead(t: number): number {
  let m = 0;
  FORWARD.forEach(([a, b]) => (m += seg(t, a, b)));
  m -= 3 * seg(t, REWIND[0], REWIND[1]);
  BACK.forEach(([a, b]) => (m -= seg(t, a, b)));
  return m;
}

/** m분 칸을 처음 지나는 정도(0~1). 지금 칸은 처음부터 1 */
function visit(t: number, m: number): number {
  if (m === 0) return 1;
  const [a, b] = m > 0 ? FORWARD[m - 1] : BACK[-m - 1];
  return seg(t, a, b);
}

/* ───── 그리기 ───── */

function TankOutline({ cx }: { cx: number }) {
  const l = cx - HALF;
  const r = cx + HALF;
  const d = `M${l} ${TOP}V${BOT - 7}Q${l} ${BOT} ${l + 7} ${BOT}H${r - 7}Q${r} ${BOT} ${r} ${BOT - 7}V${TOP}`;
  return <path d={d} fill="none" strokeLinejoin="round" strokeLinecap="round" style={{ stroke: C.inkSoft, strokeWidth: 2.4 }} />;
}

function Water({ cx, y }: { cx: number; y: number }) {
  const l = cx - HALF + 1.5;
  const w = 2 * HALF - 3;
  const bx = cx + HALF - 7;
  return (
    <g>
      <rect x={r2(l)} y={r2(y)} width={r2(w)} height={r2(BOT - 1.5 - y)} rx={4} style={{ fill: WATER }} />
      <Line from={[l + 1, y]} to={[l + w - 1, y]} color={SURFACE} width={2.4} />
      {/* 지금보다 높아지거나 낮아진 만큼 */}
      {Math.abs(y - Y_NOW) > 1 && <Line from={[bx, Y_NOW]} to={[bx, y]} color={y < Y_NOW ? C.number : C.function} width={5} />}
    </g>
  );
}

/** 재생 ▶ / 거꾸로 ◀◀ 표시 */
function PlayIcon({ x, y, back }: { x: number; y: number; back: boolean }) {
  const tri = (ox: number, dir: number) => `M${ox} ${y - 8}L${ox + dir * 12} ${y}L${ox} ${y + 8}Z`;
  const d = back ? `${tri(x + 12, -1)}${tri(x + 24, -1)}` : tri(x, 1);
  return <path d={d} strokeLinejoin="round" style={{ fill: C.ink, stroke: C.ink, strokeWidth: 1.5 }} />;
}

export default function M1IntTankRewind({ t }: AnimProps) {
  const head = playhead(t);
  const headShow = seg(t, 0.3, 0.7) * (1 - seg(t, 9.6, 9.9));
  const statusFwd = seg(t, 0.3, 0.7) * (1 - seg(t, 4.5, 4.75));
  const statusBack = seg(t, 4.8, 5.05) * (1 - seg(t, 9.6, 9.9));
  const eqFwd = seg(t, 3.7, 4.1);
  const eqBack = seg(t, 9.9, 10.4);
  const spot = pulse(t, 10.6, 0.9);
  const pairs = [1, 2, 3].map((k) => pulse(t, 13.8 + 0.9 * (k - 1), 0.8));
  const finale = seg(t, 16.6, 17.0); // 끝까지 남는 강조

  return (
    <g>
      {/* 지금 물 높이 */}
      <Line from={[16, Y_NOW]} to={[464, Y_NOW]} color={C.inkFaint} width={1.6} dashed />

      {MINUTES.map((m) => {
        const cx = CX(m);
        const v = visit(t, m);
        const from = m === 0 ? 0 : m > 0 ? m - 1 : m + 1;
        const y = lerp(levelY(from), levelY(m), v);
        const change = RATE * m;
        const tagShow = m === 0 ? 1 : seg(v, 0.55, 1, ease.linear);
        const ring = m === -3 ? Math.max(spot, pairs[2], finale) : m !== 0 ? pairs[Math.abs(m) - 1] : 0;
        return (
          <g key={m}>
            {v > 0.001 && <Water cx={cx} y={y} />}
            <TankOutline cx={cx} />
            {ring > 0.01 && (
              <rect
                x={cx - HALF - 5}
                y={r2(Math.min(levelY(m), Y_NOW) - 5)}
                width={2 * HALF + 10}
                height={r2(Math.abs(levelY(m) - Y_NOW) + 10)}
                rx={6}
                opacity={ring < 0.99 ? r2(ring) : undefined}
                style={{ fill: "none", stroke: toneOf(change), strokeWidth: 2.5 }}
              />
            )}
            {tagShow > 0.01 && (
              <Label x={cx} y={56} size={20} weight="bold" color={toneOf(change)} opacity={tagShow < 0.99 ? tagShow : undefined}>
                {m === 0 ? "0" : `${signed(change)}`}
              </Label>
            )}
            <Label x={cx} y={236} size={18} color={m === 0 ? C.ink : C.inkSoft} weight={m === 0 ? "bold" : "medium"}>
              {WORDS[m]}
            </Label>
            <Label x={cx} y={262} size={18} color={toneOf(m)} weight="medium">
              {signed(m)}
            </Label>
          </g>
        );
      })}

      {/* 재생 칸 */}
      {headShow > 0.01 && (
        <rect
          x={r2(CX(head) - 31)}
          y={40}
          width={62}
          height={238}
          rx={10}
          opacity={headShow < 0.99 ? r2(headShow) : undefined}
          style={{ fill: "none", stroke: C.ink, strokeWidth: 1.8 }}
        />
      )}

      {/* 상태 표시 */}
      <Fade show={statusFwd}>
        <PlayIcon x={18} y={22} back={false} />
        <Label x={38} y={22} size={18} anchor="start" color={C.ink}>
          {`1분마다 ${MINUS}2 cm`}
        </Label>
      </Fade>
      <Fade show={statusBack}>
        <PlayIcon x={14} y={22} back />
        <Label x={46} y={22} size={18} anchor="start" color={C.ink}>
          거꾸로 돌리기
        </Label>
      </Fade>

      {/* 식 */}
      <Appear p={eqFwd} dy={6}>
        <MathLabel tex="(\textcolor{function}{-2}) \times (\textcolor{number}{+3}) = \textcolor{function}{-6}" x={340} y={22} size={22} />
      </Appear>
      <Appear p={eqBack} dy={6}>
        <MathLabel tex="(\textcolor{function}{-2}) \times (\textcolor{function}{-3}) = \textcolor{number}{+6}" x={140} y={22} size={22} />
      </Appear>
      {finale > 0.01 && (
        <rect x={44} y={6} width={192} height={32} rx={8} opacity={finale < 0.99 ? r2(finale) : undefined} style={{ fill: "none", stroke: mix(C.number, C.ink, 0.1), strokeWidth: 2.2 }} />
      )}
    </g>
  );
}
