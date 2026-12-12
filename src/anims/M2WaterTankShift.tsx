/**
 * 중2 일차함수와 그 그래프 — y = ax를 통째로 밀면(shift-up-down).
 * 빈 물통(y = x)과 처음부터 물이 2 L 든 물통(y = x + 2)에 1분에 1 L씩 똑같이 물을 받는다.
 * 같은 때(같은 x)에 오른쪽 물통은 늘 2 L 더 많다 → 그래프의 점도 모두 2만큼 위에 있다.
 * 그래서 y = x의 그래프를 위로 2만큼 옮기면 y = x + 2의 그래프와 겹친다(평행이동이라는 말은 장면 다음 글에서).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, Axes, Brace, C, Dot, Label, Line, MathLabel, Plot, coordWindow, ease, mix, pulse, r2, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, fill: 3.5, gap: 10.5, slide: 14.5, end: 19 };

export const meta: AnimMeta = {
  title: "언제나 2 L 더 많은 물통의 그래프는 빈 물통의 그래프를 위로 2만큼 옮긴 직선이에요",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "왼쪽 물통은 비어 있고, 오른쪽 물통에는 처음부터 물이 $2$ L 있어요." },
    { at: T.fill, caption: "두 물통에 $1$분에 $1$ L씩 똑같이 받아요. 물의 양을 그래프로 그리면 두 직선이 생겨요." },
    { at: T.gap, caption: "어느 때든 오른쪽 물통이 $2$ L 더 많아요. 그래프에서도 같은 $x$에서 늘 $2$만큼 위예요." },
    { at: T.slide, caption: "$y = x$의 그래프를 통째로 위로 $2$만큼 옮기면 $y = x + 2$의 그래프와 꼭 겹쳐요." },
  ],
  still: T.end,
};

/* ───── 물통 ───── */

const PER_L = 24; // 1 L의 높이
const BOTTOM = 246;
const TOP = 46;
const TANK_W = 52;
const TANK_A = 16; // 왼쪽 물통의 왼쪽 끝
const TANK_B = 86;
const levelY = (L: number) => BOTTOM - PER_L * L;

/* ───── 그래프 ───── */

const W = coordWindow({ x: [-0.6, 6.6], y: [-0.6, 8.8], box: [200, 20, 272, 258] });
const GAPS = [1, 3, 5];

function Tank({ left, water, glow }: { left: number; water: number; glow: number }) {
  const right = left + TANK_W;
  const y = levelY(water);
  return (
    <g>
      {water > 0.001 && (
        <rect x={left} y={r2(y)} width={TANK_W} height={r2(BOTTOM - y)} style={{ fill: mix(C.functionSoft, C.goldSoft, glow) }} />
      )}
      {water > 0.001 && <Line from={[left, y]} to={[right, y]} color={C.function} width={2} />}
      {Array.from({ length: 8 }, (_, i) => (
        <Line key={i} from={[left, levelY(i + 1)]} to={[left + 8, levelY(i + 1)]} color={C.inkFaint} width={1.5} />
      ))}
      <path d={`M${left} ${TOP}V${BOTTOM}H${right}V${TOP}`} fill="none" strokeLinejoin="round" style={{ stroke: C.inkSoft, strokeWidth: 2.5 }} />
    </g>
  );
}

export default function M2WaterTankShift({ t }: AnimProps) {
  // 1. 처음: 오른쪽 물통의 2 L
  const startGlow = pulse(t, 0.6, 1.4);
  const braceIn = seg(t, 1.0, 1.4);
  // 2. 물 받기: 0분 → 6분(1초에 1분)
  const m = 6 * seg(t, 4.0, 10.0, ease.linear);
  const pouring = seg(t, 3.7, 4.0) * (1 - seg(t, 10.0, 10.2));
  const amountsStart = 1 - seg(t, 3.6, 3.9);
  const amountsEnd = seg(t, 9.9, 10.2);
  // 3. 같은 x에서 2만큼
  const gap = (i: number) => stagger(t, 10.8, 0.5, 0.45, i);
  // 4. 통째로 옮기기
  const lift = 2 * seg(t, 14.8, 16.8, ease.inOut);
  const ghost = seg(t, 14.6, 14.8) * (1 - seg(t, 17.6, 18.0));
  const landed = pulse(t, 16.8, 0.9);

  const yA = levelY(m);
  const yB = levelY(m + 2);
  const right = TANK_B + TANK_W;

  return (
    <g>
      {/* 물줄기 */}
      {pouring > 0 && (
        <g opacity={pouring}>
          <Line from={[TANK_A + TANK_W / 2, 0]} to={[TANK_A + TANK_W / 2, yA]} color={C.function} width={3} />
          <Line from={[TANK_B + TANK_W / 2, 0]} to={[TANK_B + TANK_W / 2, yB]} color={C.function} width={3} />
        </g>
      )}

      <Tank left={TANK_A} water={m} glow={0} />
      <Tank left={TANK_B} water={m + 2} glow={startGlow} />

      {/* 같은 높이 비교: 왼쪽 물의 높이를 오른쪽 물통까지 */}
      <g opacity={braceIn}>
        <Line from={[TANK_A + TANK_W, yA]} to={[right, yA]} color={C.gold} width={2} dashed />
        <Brace from={[right + 4, yA]} to={[right + 4, yB]} depth={7} color={C.gold} label="2 L" labelColor={C.gold} labelSize={18} />
      </g>

      {/* 물의 양 */}
      <g opacity={amountsStart}>
        <Label x={TANK_A + TANK_W / 2} y={30} size={18} color={C.inkSoft}>
          0 L
        </Label>
        <Label x={TANK_B + TANK_W / 2} y={30} size={18} color={C.function}>
          2 L
        </Label>
      </g>
      <g opacity={amountsEnd}>
        <Label x={TANK_A + TANK_W / 2} y={30} size={18} color={C.inkSoft}>
          6 L
        </Label>
        <Label x={TANK_B + TANK_W / 2} y={30} size={18} color={C.function}>
          8 L
        </Label>
      </g>
      <MathLabel tex="y = x" x={TANK_A + TANK_W / 2} y={268} size={18} color={C.inkSoft} />
      <MathLabel tex="y = x + 2" x={TANK_B + TANK_W / 2} y={268} size={18} color={C.function} />

      {/* 그래프 */}
      <Axes
        win={W}
        xLabel="x\text{(분)}"
        yLabel="y\text{(L)}"
        xTicks={[1, 2, 3, 4, 5, 6]}
        yTicks={[2, 4, 6, 8]}
        origin
      />
      <Plot win={W} f={(x) => x} from={0} to={6} progress={m / 6} color={C.inkSoft} width={2.5} dashed />
      <Plot win={W} f={(x) => x + 2} from={0} to={6} progress={m / 6} color={C.function} width={3 + 1.5 * landed} />

      {/* 같은 x에서 2만큼 위 */}
      {GAPS.map((x, i) => (
        <g key={x} opacity={gap(i)}>
          <Arrow from={W.P(x, x)} to={W.P(x, x + 2)} color={C.gold} width={2.5} />
          <Label x={W.X(x) + 12} y={W.Y(x + 1)} size={18} color={C.gold} anchor="start" weight="bold">
            2
          </Label>
        </g>
      ))}

      {/* y = x를 통째로 위로 */}
      {ghost > 0 && <Plot win={W} f={(x) => x + lift} from={0} to={6} color={C.gold} width={3} opacity={0.85 * ghost} />}

      <Dot at={W.P(m, m)} r={5} color={C.inkSoft} />
      <Dot at={W.P(m, m + 2)} r={5.5} color={C.function} />
    </g>
  );
}
