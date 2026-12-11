/**
 * 중1 최대공약수와 최소공배수 — 공배수와 최소공배수(common-multiple).
 * 가 버스(6분마다)와 나 버스(8분마다)가 0분에 함께 떠난 뒤, 시간이 흐르며 저마다 6분·8분씩 뛰어 다음 출발 시각에 닿는다.
 * 24분에 처음 다시 함께 떠나고(가 버스는 4번 = 6 × 4, 나 버스는 3번 = 8 × 3), 48분(= 6 × 8)은 두 번째로 만나는 때다.
 * 함께 떠나는 때 0, 24, 48분은 24분 간격 — 공배수는 모두 최소공배수 24의 배수다.
 * 색은 위젯(LcmBusTimeline)과 같게: 가 버스 보라, 나 버스 파랑, 함께 떠나는 때는 연한 주황 띠.
 * 가로는 시각(분)에 비례한다: 0분 → x 40, 48분 → x 440(1분 = 8⅓).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Appear, Brace, C, Dot, Fade, Label, Line, MathLabel, clamp01, lerp, mix, pathOf, pulse, r2, seg, type Color, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, run: 2.5, meet: 7.5, again: 11.5, every: 15.5, end: 19.5 };

export const meta: AnimMeta = {
  title: "6분마다, 8분마다 떠나는 두 버스는 24분마다 함께 떠나요",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "0분에 두 버스가 함께 떠났어요. 가\u00a0버스는 6분마다, 나\u00a0버스는 8분마다 떠나요." },
    { at: T.run, caption: "시간이 흘러요. 가\u00a0버스는 6, 12, 18분에, 나\u00a0버스는 8, 16분에 떠나요." },
    { at: T.meet, caption: "24분에 다시 함께 떠나요. 가\u00a0버스는 4번, 나\u00a0버스는 3번 떠났어요." },
    { at: T.again, caption: "48분에 또 함께 떠나요. $6 \\times 8 = 48$은 두 번째로 만나는 때예요." },
    { at: T.every, caption: "함께 떠나는 때는 24분마다 와요. 24, 48, …은 모두 24의 배수예요." },
  ],
  still: T.end,
};

/* ───── 자리와 시각 ───── */

const X0 = 40; // 0분
const X1 = 440; // 48분
const SPAN = 48;
const xOf = (m: number) => X0 + ((X1 - X0) * m) / SPAN;

type Lane = { name: string; every: number; y: number; color: Color; titleY: number };
const LANES: Lane[] = [
  { name: "가 버스", every: 6, y: 102, color: C.algebra, titleY: 50 },
  { name: "나 버스", every: 8, y: 196, color: C.function, titleY: 150 },
];
const HOP_H = 26; // 한 번 뛸 때 올라가는 높이
const BAND = { top: 68, bottom: 228, w: 26 }; // 함께 떠나는 때의 띠
const MEETS = [
  { m: 0, at: -1 },
  { m: 24, at: 8.3 },
  { m: 48, at: 14.2 },
]; // 함께 떠나는 때(분)와 그 시각에 닿는 장면 시각(초)

/** 시간이 흐르는 구간: 0 → 23분(24분 바로 앞에서 멈춤) → 24분 → 48분 */
const RUNS = [
  { from: 0, to: 23, at: 2.8, end: 7.0 },
  { from: 23, to: 24, at: 7.8, end: 8.3 },
  { from: 24, to: 48, at: 11.8, end: 14.2 },
];
function minutesAt(t: number): number {
  let m = 0;
  for (const r of RUNS) if (t >= r.at) m = lerp(r.from, r.to, seg(t, r.at, r.end));
  return m;
}

/** 한 번 뛰는 호(start분 → start + every분)의 처음 p만큼 */
function hopPoints(lane: Lane, start: number, p: number): Pt[] {
  const n = 16;
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const u = (p * i) / n;
    out.push([lerp(xOf(start), xOf(start + lane.every), u), lane.y - HOP_H * 4 * u * (1 - u)]);
  }
  return out;
}

const isMeet = (m: number) => MEETS.some((q) => q.m === m);

function LaneView({ lane, m, fade }: { lane: Lane; m: number; fade: number }) {
  const hops = SPAN / lane.every;
  const stops = Array.from({ length: hops + 1 }, (_, k) => k * lane.every);
  return (
    <g>
      {/* 시각 줄 */}
      <Line from={[X0, lane.y]} to={[X1, lane.y]} color={C.line} width={2} />
      {/* 뛰는 호(지금 시각까지) */}
      {Array.from({ length: hops }, (_, j) => {
        const p = clamp01((m - j * lane.every) / lane.every);
        if (p <= 0.001) return null;
        const pts = hopPoints(lane, j * lane.every, p);
        const front = pts[pts.length - 1];
        return (
          <g key={j}>
            <path d={pathOf(pts)} fill="none" strokeLinecap="round" style={{ stroke: lane.color, strokeWidth: 2.5 }} />
            {p < 0.999 && fade > 0.001 && <Dot at={front} r={5} color={lane.color} />}
          </g>
        );
      })}
      {/* 떠나는 시각 */}
      {stops.map((s) =>
        m >= s - 1e-6 ? (
          <g key={s}>
            <Dot at={[xOf(s), lane.y]} r={6} color={lane.color} />
            <Label x={xOf(s)} y={lane.y + 20} size={18} color={isMeet(s) ? C.gold : C.inkSoft} weight={isMeet(s) ? "bold" : "medium"}>
              {s}
            </Label>
          </g>
        ) : null,
      )}
      {/* 이름 */}
      <Label x={X0 + 20} y={lane.titleY} anchor="start" color={lane.color} weight="bold">
        {`${lane.name} · ${lane.every}분마다`}
      </Label>
    </g>
  );
}

export default function M1LcmBusDepartures({ t }: AnimProps) {
  const m = minutesAt(t);
  const head = 1 - seg(t, T.every + 0.1, T.every + 0.5); // 시각 막대는 마지막 장면에서 물러난다
  const f1 = seg(t, 9.0, 9.5) * (1 - seg(t, T.again + 0.1, T.again + 0.4));
  const f2 = seg(t, 14.5, 15.0) * (1 - seg(t, T.every + 0.1, T.every + 0.4));
  return (
    <g>
      {/* 함께 떠나는 때의 띠 */}
      {MEETS.map((q) => {
        const show = q.at < 0 ? 1 : seg(t, q.at - 0.05, q.at + 0.3);
        if (show <= 0.001) return null;
        const glow = pulse(t, q.at, 0.8);
        return (
          <g key={q.m} opacity={r2(show)}>
            <rect
              x={r2(xOf(q.m) - BAND.w / 2)}
              y={BAND.top}
              width={BAND.w}
              height={BAND.bottom - BAND.top}
              rx={BAND.w / 2}
              style={{ fill: C.goldSoft, stroke: mix(mix(C.goldSoft, C.gold, 0.5), C.gold, glow), strokeWidth: r2(1.5 + glow) }}
            />
          </g>
        );
      })}

      {/* 지금 시각(막대는 버스 줄 아래에, 글은 위에) */}
      <Fade show={head}>
        <Line from={[xOf(m), 36]} to={[xOf(m), BAND.bottom + 4]} color={C.inkFaint} width={1.5} dashed />
      </Fade>
      {LANES.map((lane) => (
        <LaneView key={lane.name} lane={lane} m={m} fade={head} />
      ))}
      <Fade show={head}>
        <Label x={xOf(m)} y={24} weight="bold">{`${Math.floor(m + 1e-6)}분`}</Label>
      </Fade>

      {/* 24분: 가 버스 4번, 나 버스 3번 */}
      <Appear p={f1} dy={6}>
        <MathLabel tex="\textcolor{algebra}{6 \times 4} = 24 = \textcolor{function}{8 \times 3}" x={240} y={262} />
      </Appear>
      {/* 48분: 6 × 8은 24의 두 배 */}
      <Appear p={f2} dy={6}>
        <MathLabel tex="\textcolor{algebra}{6} \times \textcolor{function}{8} = 48 = 24 \times 2" x={240} y={262} />
      </Appear>
      {/* 24분 간격 */}
      {[0, 1].map((k) => (
        <Fade key={k} show={seg(t, T.every + 0.4 + 0.3 * k, T.every + 0.9 + 0.3 * k)}>
          <Brace from={[xOf(24 * k) + 4, 240]} to={[xOf(24 * k + 24) - 4, 240]} label="24분" color={C.gold} labelColor={C.ink} />
        </Fade>
      ))}
    </g>
  );
}
