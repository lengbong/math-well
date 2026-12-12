/**
 * 초6 원주율 — 바퀴를 한 바퀴 굴려 원주를 바닥에 펴고, 지름 막대를 대어 본다(도입의 바퀴 달린 줄자).
 * ① 바퀴 둘레의 파란 선 = 원주, 가운데를 지나는 주황 막대 = 지름.
 * ② 미끄러지지 않고 한 바퀴 구르면 원주가 바닥에 펴진다(바퀴 가운데가 원주만큼 간다).
 * ③ 펴진 원주에 지름 막대를 대면 3개를 놓고도 조금 남는다.
 * ④ 지름이 2배인 바퀴도 같다 — 원주도 2배, 지름 3개와 조금 더.
 * ⑤ 크기가 달라도 원주 ÷ 지름은 약 3.14.
 * 색은 레슨 위젯(CircleRoller)과 같다: 원주 = 파랑, 지름 = 주황, 바퀴 = 연한 파랑. 초6이라 원주율 기호는 쓰지 않는다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, Line, Panel, ease, lerp, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { wheel: 0, roll: 2.8, rods: 6.6, big: 10.2, same: 15.4, end: 19.0 };

export const meta: AnimMeta = {
  title: "바퀴를 한 바퀴 굴려 펴 보면 원주는 지름의 3배보다 조금 더",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.wheel, caption: "바퀴 둘레의 파란 선이 원주, 가운데를 지나는 주황 막대가 지름이에요." },
    { at: T.roll, caption: "바퀴가 한 바퀴 구르면 원주가 바닥에 쭉 펴져요." },
    { at: T.rods, caption: "펴진 원주에 지름을 대어 보면 3개를 놓고도 조금 남아요." },
    { at: T.big, caption: "지름이 2배인 바퀴도 굴려 보면, 원주는 지름 3개와 조금 더예요." },
    { at: T.same, caption: "바퀴의 크기가 달라도 원주는 지름의 3배보다 조금 더, 약 3.14배예요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const X0 = 60; // 바퀴가 처음 닿는 곳
const PI = Math.PI;

/** 두 바퀴: 지름 · 바닥 높이 · 지름 막대 줄 · 번호 줄 */
const WHEELS = [
  { D: 52, ground: 112, rodY: 123, numY: 142 },
  { D: 104, ground: 250, rodY: 261, numY: 281 },
] as const;

/* ───── 시각 ───── */

const ROLL = [
  [T.roll + 0.2, T.roll + 2.8],
  [T.big + 0.8, T.big + 3.2],
] as const;
const ROD = [
  (k: number) => [T.rods + 0.2 + 0.6 * k, T.rods + 1.0 + 0.6 * k] as const,
  (k: number) => [T.big + 3.3 + 0.35 * k, T.big + 3.9 + 0.35 * k] as const,
];
const LEFT_LABEL = [
  [T.rods + 2.4, T.rods + 2.9],
  [T.big + 4.5, T.big + 4.9],
] as const;

/** 화면 각 a0 → a1(시계 방향으로 늘어나는 각) 사이의 원호 */
function arc(cx: number, cy: number, r: number, a0: number, a1: number) {
  const n = Math.max(2, Math.ceil(((a1 - a0) / (2 * PI)) * 72));
  let d = "";
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    d += `${i ? "L" : "M"}${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
  }
  return d;
}

/** 굴러가는 바퀴 하나와 바닥에 펴진 원주, 지름 막대 */
function Wheel({ t, w, show }: { t: number; w: 0 | 1; show: number }) {
  const { D, ground, rodY, numY } = WHEELS[w];
  const R = D / 2;
  const circ = PI * D; // 원주
  const theta = 2 * PI * seg(t, ROLL[w][0], ROLL[w][1], ease.inOut);
  const cx = X0 + R * theta;
  const cy = ground - R;
  const bottom = PI / 2; // 바닥에 닿는 점(화면 각)
  const mark = bottom + theta; // 처음 닿아 있던 점
  return (
    <Fade show={show}>
      {/* 바닥 */}
      <line x1={X0 - R - 6} x2={460} y1={ground} y2={ground} style={{ stroke: C.inkSoft, strokeWidth: 1.5 }} />
      {/* 바닥에 펴진 원주 */}
      {theta > 0.001 && <line x1={X0} x2={X0 + R * theta} y1={ground} y2={ground} strokeLinecap="round" style={{ stroke: C.function, strokeWidth: 5 }} />}
      <line x1={X0} x2={X0} y1={ground - 6} y2={ground + 6} style={{ stroke: C.ink, strokeWidth: 1.5 }} />
      {/* 지름 막대를 대어 보기 */}
      {[0, 1, 2].map((k) => {
        const p = seg(t, ROD[w](k)[0], ROD[w](k)[1], ease.inOut);
        if (p <= 0) return null;
        const x = lerp(X0 + circ - R, X0 + k * D, p);
        const y = lerp(cy, rodY, p);
        return (
          <g key={k}>
            <line x1={x + 1} x2={x + D - 1} y1={y} y2={y} strokeLinecap="butt" style={{ stroke: C.number, strokeWidth: 7 }} />
            <Fade show={seg(t, ROD[w](k)[1] - 0.15, ROD[w](k)[1] + 0.15)}>
              <Label x={X0 + k * D + R} y={numY} size={18} color={C.number}>
                {String(k + 1)}
              </Label>
            </Fade>
          </g>
        );
      })}
      <Fade show={seg(t, LEFT_LABEL[w][0], LEFT_LABEL[w][1])}>
        <Line from={[X0 + 3 * D, rodY - 7]} to={[X0 + 3 * D, rodY + 7]} color={C.ink} width={1.5} />
        <Label x={X0 + 3 * D + 3} y={numY} size={18} color={C.ink} anchor="start">
          조금 더
        </Label>
      </Fade>
      {/* 바퀴 */}
      <circle cx={cx} cy={cy} r={R} style={{ fill: C.functionSoft, stroke: C.inkFaint, strokeWidth: 2 }} />
      {theta > 0.001 && <path d={arc(cx, cy, R, bottom, mark)} fill="none" strokeDasharray="3 3" style={{ stroke: C.inkFaint, strokeWidth: 2 }} />}
      {theta < 2 * PI - 0.001 && <path d={arc(cx, cy, R, mark, bottom + 2 * PI)} fill="none" strokeLinecap="round" style={{ stroke: C.function, strokeWidth: 5 }} />}
      <line
        x1={cx - R * Math.cos(theta)}
        y1={cy - R * Math.sin(theta)}
        x2={cx + R * Math.cos(theta)}
        y2={cy + R * Math.sin(theta)}
        strokeLinecap="round"
        style={{ stroke: C.number, strokeWidth: 3 }}
      />
      <circle cx={cx} cy={cy} r={3} style={{ fill: C.ink }} />
      <circle cx={cx + R * Math.cos(mark)} cy={cy + R * Math.sin(mark)} r={4.5} style={{ fill: C.ink, stroke: C.surface, strokeWidth: 1.5 }} />
    </Fade>
  );
}

export default function E6WheelUnroll({ t }: AnimProps) {
  const names = seg(t, 0.3, 0.8) * (1 - seg(t, T.roll, T.roll + 0.3));
  const R0 = WHEELS[0].D / 2;
  const cy0 = WHEELS[0].ground - R0;
  return (
    <g>
      <Wheel t={t} w={0} show={seg(t, -0.6, -0.1)} />
      <Wheel t={t} w={1} show={seg(t, T.big + 0.1, T.big + 0.6)} />

      {/* ① 이름 */}
      <Fade show={names}>
        <Line from={[X0 + R0 * 0.75, cy0 - R0 * 0.66]} to={[X0 + 46, cy0 - 30]} color={C.function} width={1.5} />
        <Label x={X0 + 50} y={cy0 - 30} size={18} color={C.function} anchor="start">
          원주
        </Label>
        <Line from={[X0 + R0 - 4, cy0]} to={[X0 + 46, cy0 + 6]} color={C.number} width={1.5} />
        <Label x={X0 + 50} y={cy0 + 8} size={18} color={C.number} anchor="start">
          지름
        </Label>
      </Fade>

      {/* ⑤ 원주 ÷ 지름 */}
      <Fade show={seg(t, T.same + 0.2, T.same + 0.8)}>
        <Panel x={262} y={22} w={196} h={40} r={10} />
        <Label x={360} y={42} size={20} color={C.ink} weight="medium">
          원주 ÷ 지름 = 약 3.14
        </Label>
      </Fade>
    </g>
  );
}
