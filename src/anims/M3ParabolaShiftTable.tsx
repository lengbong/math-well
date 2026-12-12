/**
 * 중3 이차함수 y = a(x − p)²의 그래프 — x축의 방향으로 옮기면 왜 x − p인가(shift-x).
 * y = x² 위의 다섯 점(x = −2 ~ 2)을 오른쪽으로 2만큼 옮기면 높이 4, 1, 0, 1, 4는 그대로이고 x좌표만 2씩 커진다.
 * 새 그래프의 x = 4에서의 높이는 원래 그래프의 x = 2에서의 높이다 — 원래 x는 새 x에서 2를 뺀 x − 2.
 * 그래서 새 그래프는 y = (x − 2)²이고, 괄호 안이 0이 되는 x = 2에서 가장 낮다(꼭짓점).
 * 좌표는 실제 값 그대로다(가로 1 ≈ 36.2, 세로 1 ≈ 46.4).
 * 색은 ParabolaShifter와 같다: 원래 그래프는 회색 점선, 옮긴 그래프는 파랑, 옮긴 양과 짝(Q)은 금색.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, Axes, C, Grid, Line, MathLabel, Panel, Plot, alpha, coordWindow, lerp, mix, pulse, r2, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, slide: 3.2, probe: 7.2, rule: 10.8, vertex: 14.6, end: 18.4 };

export const meta: AnimMeta = {
  title: "y = x²을 오른쪽으로 2만큼 옮기면 새 x에서의 높이가 원래 x − 2에서의 높이라서 y = (x − 2)²이 돼요",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "$y = x^2$ 위의 점 다섯 개예요. 표에 $x$좌표와 높이 $y$를 적었어요." },
    { at: T.slide, caption: "모든 점을 오른쪽으로 $2$만큼 옮겨요. 높이는 그대로, $x$좌표만 $2$씩 커져요." },
    { at: T.probe, caption: "새 그래프의 $x = 4$에서의 높이 $4$는 $2$만큼 왼쪽, 원래 그래프의 $x = 2$에서 왔어요." },
    { at: T.rule, caption: "원래 $x$는 새 $x$에서 $2$를 뺀 $x - 2$예요. 그래서 높이는 $(x - 2)^2$이에요." },
    { at: T.vertex, caption: "괄호 안 $x - 2$가 $0$이 되는 $x = 2$에서 가장 낮아요. 꼭짓점은 $(2, 0)$이에요." },
  ],
  still: T.end,
};

/* ───── 좌표 평면 ───── */

const W = coordWindow({ x: [-2.7, 4.7], y: [-0.9, 4.75], box: [12, 18, 268, 262] });
/** 원래 점의 x좌표와 그리는 범위(높이 4.62까지) */
const XS = [-2, -1, 0, 1, 2];
const REACH = 2.15;
const DOT = 6.5;

/* ───── 오른쪽 판: 새 x · 원래 x(→ x − 2) · 높이 y ───── */

const PANEL = { x: 292, y: 18, w: 182, h: 262 };
const CX = PANEL.x + PANEL.w / 2;
const TITLE = 48;
const HEAD = 90;
const RULE = 107;
const ROWS = [130, 159, 188, 217, 246];
const COL = { x: 320, m: 383, y: 446 };

/** at에 나타나서 다음 것의 at에 사라진다 */
type Item = { at: number; tex: string };

function Seq({ items, t, x, y, size, color }: { items: Item[]; t: number; x: number; y: number; size: number; color: string }) {
  return (
    <g>
      {items.map((it, i) => {
        const out = items[i + 1]?.at;
        const op = seg(t, it.at, it.at + 0.3) * (out != null ? 1 - seg(t, out - 0.25, out) : 1);
        return op > 0.001 ? <MathLabel key={i} tex={it.tex} x={x} y={y} size={size} color={color} opacity={op} /> : null;
      })}
    </g>
  );
}

const TITLES: Item[] = [
  { at: -1, tex: "y = x^2" },
  { at: 3.9, tex: "y = \\;?" },
  { at: 13.75, tex: "y = (x - 2)^2" },
];

export default function M3ParabolaShiftTable({ t }: AnimProps) {
  /* 1. y = x²의 점과 표의 줄을 차례로 짚기 */
  const sweep1 = XS.map((_, i) => pulse(t, 0.4 + 0.45 * i, 0.7));

  /* 2. 모든 점을 오른쪽으로 2만큼 — 원래 그래프는 점선으로 남는다 */
  const ghost = seg(t, 3.35, 3.65);
  const sh = 2 * seg(t, 3.8, 5.6);
  const keep = pulse(t, 5.7, 0.8); // 높이는 그대로
  const mv = seg(t, 6.0, 6.7); // 원래 x 칸이 가운데로
  const nx = seg(t, 6.5, 6.9); // 새 x 칸

  /* 3. 새 x = 4의 높이는 원래 x = 2에서 */
  // 장면 3의 쉬는 그림까지 짚은 채로 두고, 장면 4가 시작하면 치운다
  const probe = seg(t, 7.4, 7.7) * (1 - seg(t, 10.85, 11.1));
  const two = seg(t, 7.9, 8.2) * (1 - seg(t, 10.85, 11.1));

  /* 4. 원래 x = x − 2, 그리고 줄마다 짝 짚기 */
  const goldCol = seg(t, 11.0, 11.5);
  const sweep4 = XS.map((_, i) => pulse(t, 11.7 + 0.42 * i, 0.6));

  /* 5. 괄호 안이 0 → 꼭짓점과 축 */
  const vtx = seg(t, 14.8, 15.1);
  const zero = pulse(t, 15.2, 0.9);
  const axisOn = seg(t, 15.3, 16.0);
  const axisLabel = seg(t, 15.9, 16.2);
  const vHalo = pulse(t, 16.3, 1.0);

  /** 짝 i(원래 점 → 새 점)를 금색으로 짚는 정도 */
  const pair = (i: number) => Math.max(i === 4 ? probe : 0, sweep4[i]);

  const oldColor = mix(mix(C.ink, C.inkSoft, mv), C.gold, goldCol);
  const oldX = lerp(COL.x, COL.m, mv);

  return (
    <g>
      {/* 좌표 평면 */}
      <Grid win={W} step={1} />
      <Axes win={W} xLabel="x" yLabel="y" xTicks={[-2, -1, 1, 2, 3, 4]} />

      {/* 원래 그래프 y = x²(회색 점선) */}
      {ghost > 0.001 && (
        <g opacity={ghost}>
          <Plot win={W} f={(x) => x * x} from={-REACH} to={REACH} color={C.inkFaint} width={2} dashed />
        </g>
      )}

      {/* 축 x = 2 */}
      {axisOn > 0.001 && <Line from={W.P(2, 0)} to={W.P(2, 4.62)} color={C.function} width={2} dashed progress={axisOn} opacity={0.75} />}

      {/* 옮겨 가는 그래프(파랑) */}
      <Plot win={W} f={(x) => (x - sh) * (x - sh)} from={sh - REACH} to={sh + REACH} color={C.function} width={3} />

      {/* 옮긴 양: 원래 점 → 새 점(금색) */}
      {XS.map((x0, i) => {
        const a = W.X(x0) + DOT + 1.5;
        const b = W.X(x0 + sh) - DOT - 2;
        if (b - a < 12) return null;
        const g = pair(i);
        return <Arrow key={`a${i}`} from={[a, W.Y(x0 * x0)]} to={[b, W.Y(x0 * x0)]} color={C.gold} width={2.4 + 1.4 * g} opacity={0.9} />;
      })}

      {/* 원래 점이 남긴 고리 */}
      {ghost > 0.001 &&
        XS.map((x0, i) => (
          <circle key={`r${i}`} cx={r2(W.X(x0))} cy={r2(W.Y(x0 * x0))} r={DOT} opacity={ghost} style={{ fill: C.paper, stroke: C.inkSoft, strokeWidth: 2.2 }} />
        ))}

      {/* 옮겨 가는 점(파랑) — 짚을 때는 금색(Q) */}
      {XS.map((x0, i) => {
        const cx = W.X(x0 + sh);
        const cy = W.Y(x0 * x0);
        const blueHalo = Math.max(sweep1[i], i === 2 ? vHalo : 0);
        const g = pair(i);
        return (
          <g key={`d${i}`}>
            {blueHalo > 0.001 && <circle cx={r2(cx)} cy={r2(cy)} r={r2(DOT + 8 * blueHalo)} style={{ fill: alpha(C.function, 0.25) }} />}
            <circle cx={r2(cx)} cy={r2(cy)} r={DOT} style={{ fill: C.function }} />
            {g > 0.001 && <circle cx={r2(cx)} cy={r2(cy)} r={DOT + 0.5} opacity={g} style={{ fill: C.gold }} />}
          </g>
        );
      })}

      {/* 짚은 짝의 원래 자리: 금색 고리 */}
      {XS.map((x0, i) => {
        const g = pair(i);
        return g > 0.001 ? (
          <circle key={`q${i}`} cx={r2(W.X(x0))} cy={r2(W.Y(x0 * x0))} r={DOT + 3} opacity={g} style={{ fill: "none", stroke: C.gold, strokeWidth: 3 }} />
        ) : null;
      })}

      {/* 옮긴 거리 2 */}
      {two > 0.001 && <MathLabel tex="2" x={W.X(3)} y={W.Y(4) - 17} size={20} color={C.gold} opacity={two} />}

      {/* 축의 이름 */}
      {axisLabel > 0.001 && <MathLabel tex="x = 2" x={W.X(2) + 7} y={W.Y(3)} size={20} color={C.function} anchor="start" opacity={axisLabel} />}

      {/* 오른쪽 판 */}
      <Panel x={PANEL.x} y={PANEL.y} w={PANEL.w} h={PANEL.h} />
      <Seq items={TITLES} t={t} x={CX} y={TITLE} size={24} color={C.function} />

      {/* 줄 짚기: 파랑(점과 표), 금색(짝) */}
      {ROWS.map((y, i) => {
        const blue = Math.max(sweep1[i], i === 2 ? vtx : 0);
        const g = pair(i);
        return (
          <g key={`band${i}`}>
            {blue > 0.001 && <rect x={PANEL.x + 8} y={y - 13} width={PANEL.w - 16} height={26} rx={8} style={{ fill: alpha(C.function, 0.16 * blue) }} />}
            {g > 0.001 && <rect x={PANEL.x + 8} y={y - 13} width={PANEL.w - 16} height={26} rx={8} style={{ fill: alpha(C.gold, 0.2 * g) }} />}
          </g>
        );
      })}
      {keep > 0.001 && (
        <rect x={COL.y - 24} y={ROWS[0] - 15} width={48} height={ROWS[4] - ROWS[0] + 30} rx={8} style={{ fill: alpha(C.function, 0.18 * keep) }} />
      )}

      {/* 머리줄 */}
      <Line from={[PANEL.x + 12, RULE]} to={[PANEL.x + PANEL.w - 12, RULE]} color={C.line} width={1.5} />
      <MathLabel tex="x" x={oldX} y={HEAD} size={20} color={C.ink} opacity={1 - seg(t, 6.0, 6.25)} />
      <MathLabel tex="\text{원래 } x" x={COL.m} y={HEAD} size={20} color={C.inkSoft} opacity={seg(t, 6.45, 6.7) * (1 - seg(t, 11.0, 11.25))} />
      <MathLabel tex="x - 2" x={COL.m} y={HEAD} size={20} color={C.gold} opacity={seg(t, 11.25, 11.55)} />
      <MathLabel tex="x" x={COL.x} y={HEAD} size={20} color={C.ink} opacity={nx} />
      <MathLabel tex="y" x={COL.y} y={HEAD} size={20} color={C.function} />

      {/* 값 */}
      {XS.map((x0, i) => (
        <g key={`v${i}`}>
          <MathLabel tex={String(x0)} x={oldX} y={ROWS[i]} size={i === 2 ? 22 + 5 * zero : 22} color={oldColor} />
          {nx > 0.001 && <MathLabel tex={String(x0 + 2)} x={COL.x} y={ROWS[i]} size={22} color={C.ink} opacity={nx} />}
          <MathLabel tex={String(x0 * x0)} x={COL.y} y={ROWS[i]} size={22} color={C.function} />
        </g>
      ))}
    </g>
  );
}
