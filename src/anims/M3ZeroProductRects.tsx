/**
 * 중3 이차방정식과 인수분해를 이용한 풀이 — 곱해서 0이 되려면(zero-product).
 * 넓이가 24인 직사각형(가로 × 세로 = 24)은 가로를 바꾸면 세로가 따라 바뀌어 끝없이 많다 — 넓이만 보고는 가로를 알 수 없다.
 * 넓이가 0이 되려면 직사각형이 납작해져야 하고, 그때 꼭짓점은 축 위에 있다(가로나 세로가 0).
 * 축에서 조금만 떠도 넓이가 생긴다. 그래서 곱이 0일 때만 "둘 중 하나는 0"이라고 말할 수 있다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Axes, C, Dot, Label, Line, MathLabel, Panel, Plot, alpha, clamp01, coordWindow, lerp, mix, pulse, r2, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, many: 3, flat: 8.5, axes: 12.5, sum: 16, end: 19.5 };

export const meta: AnimMeta = {
  title: "넓이가 24인 직사각형은 끝없이 많지만, 넓이가 0이면 가로나 세로가 꼭 0이에요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "넓이가 $24$인 직사각형이에요. 가로가 $4$, 세로가 $6$이에요." },
    { at: T.many, caption: "가로가 바뀌면 세로도 바뀌어요. 넓이가 $24$인 직사각형은 끝없이 많아요." },
    { at: T.flat, caption: "넓이가 $0$이 되게 해 봐요. 세로나 가로가 $0$이 되면 직사각형이 납작해져요." },
    { at: T.axes, caption: "꼭짓점이 축 위에 있으면 넓이는 $0$이에요. 축에서 조금만 떠도 넓이가 생겨요." },
    { at: T.sum, caption: "곱이 $24$이면 두 수를 정할 수 없어요. 곱이 $0$일 때만 둘 중 하나가 꼭 $0$이에요." },
  ],
  still: T.end,
};

/* ───── 좌표 ───── */

const W = coordWindow({ x: [-1.3, 11.4], y: [-1.4, 11.4], box: [14, 6, 254, 290], equal: true });
const [OX, OY] = W.P(0, 0);

/** 넓이가 24인 (가로, 세로) — 꼭짓점이 지나가며 하나씩 모인다 */
const PAIRS = [
  { a: 4, b: 6 },
  { a: 6, b: 4 },
  { a: 8, b: 3 },
  { a: 10, b: 2.4 },
  { a: 3, b: 8 },
  { a: 2.4, b: 10 },
] as const;

/* ───── 오른쪽 판 ───── */

const PX = 376;
const SLOT = (i: number): [number, number] => [i % 2 === 0 ? 330 : 424, 84 + Math.floor(i / 2) * 32];
const pairTex = (a: number | string, b: number | string) => `\\textcolor{algebra}{${a}} \\times \\textcolor{data}{${b}}`;
const HEAD = (v: number) => `\\textcolor{algebra}{\\text{가로}} \\times \\textcolor{data}{\\text{세로}} = ${v}`;

/** 직사각형: 칠 + 바닥(가로, 보라) + 왼쪽(세로, 분홍) — 왼쪽 아래 꼭짓점이 원점 */
function Rect({ A, B, sides = true }: { A: number; B: number; sides?: boolean }) {
  const [x1, y1] = W.P(A, B);
  return (
    <g>
      <rect
        x={r2(OX)}
        y={r2(y1)}
        width={r2(x1 - OX)}
        height={r2(OY - y1)}
        style={{ fill: C.algebraSoft, stroke: alpha(C.algebra, 0.6), strokeWidth: 1.5 }}
      />
      {sides && x1 - OX > 0.5 && <Line from={[OX, OY]} to={[x1, OY]} color={C.algebra} width={5} />}
      {sides && OY - y1 > 0.5 && <Line from={[OX, OY]} to={[OX, y1]} color={C.data} width={5} />}
    </g>
  );
}

export default function M3ZeroProductRects({ t }: AnimProps) {
  /* 1. 처음: 4 × 6 */
  const glowA = pulse(t, 0.3, 1.0);
  const glowB = pulse(t, 0.9, 1.0);
  const glowArea = pulse(t, 1.5, 1.0);

  /* 2. 가로를 바꾸며 넓이 24를 지키기: 4 → 10 → 2.4 → 4 */
  const p1 = seg(t, 3.3, 4.8);
  const p2 = seg(t, 5.0, 7.2);
  const p3 = seg(t, 7.4, 8.1);
  const a1 = lerp(4, 10, p1);
  const a2 = lerp(10, 2.4, p2);
  const a = p3 > 0 ? lerp(2.4, 4, p3) : p2 > 0 ? a2 : a1;
  const hi = Math.max(4, a1);
  const lo = p2 > 0 ? Math.min(4, a2) : 4;
  /** 꼭짓점이 (v, 24/v)를 지나갔는지(지나가며 0 → 1) */
  const seen = (v: number) => {
    if (v === 4) return 1;
    const up = v > 4 ? clamp01((a1 - (v - 0.4)) / 0.4) : 0;
    const down = p2 > 0 && v < 4 ? clamp01((v + 0.4 - a2) / 0.4) : 0;
    return Math.max(up, down);
  };
  const more = seg(t, 7.7, 8.1);
  const curveOp = 1 - seg(t, 8.55, 8.85) + seg(t, 16.5, 16.9);

  /* 3. 납작하게: 세로를 0으로, 다시 가로를 0으로 */
  const squashB = seg(t, 8.9, 10.0);
  const rect2In = seg(t, 10.35, 10.6);
  const squashA = seg(t, 10.65, 11.8);
  const listOut = 1 - seg(t, 8.55, 8.8);
  const zeroHead = seg(t, 8.8, 9.1);
  const row1 = seg(t, 10.0, 10.3);
  const row2 = seg(t, 11.8, 12.1);

  /* 4. 축 위의 꼭짓점 */
  const band = seg(t, 12.6, 13.0);
  const slide = seg(t, 12.9, 13.9);
  // 조금 뜬 채로 장면 4의 쉬는 그림까지 남았다가, 장면 5가 시작하면 축으로 돌아간다
  const lift = seg(t, 14.1, 14.6) - seg(t, 16.05, 16.45);
  const liftLabel = seg(t, 14.35, 14.6) * (1 - seg(t, 16.05, 16.3));
  const generic = seg(t, 12.6, 12.9);

  /* 5. 정리 */
  const sum = seg(t, 16.5, 16.9);
  const sum2 = seg(t, 16.9, 17.3);
  const hit = pulse(t, 17.6, 1.2);

  // 첫 직사각형: 넓이 24 → 납작(세로 0) → 축 위를 미끄러지기
  const A = lerp(a, 9, slide);
  const B = (24 / a) * (1 - squashB) + 0.8 * lift;
  // 둘째 직사각형: 4 × 6 → 납작(가로 0) → 축 위를 미끄러지기
  const A2 = 4 * (1 - squashA);
  const B2 = lerp(6, 9, slide);

  const sideOp = t < 5 ? 1 - seg(t, 3.05, 3.3) : seg(t, 7.95, 8.2) * (1 - seg(t, 12.6, 12.85));
  const areaOp = 1 - seg(t, 8.9, 9.2);
  const head24 = 1 - 0.55 * seg(t, 8.55, 8.85) + 0.55 * sum;
  const [cx, cy] = W.P(A, B);
  const [c2x, c2y] = W.P(A2, B2);

  return (
    <g>
      {/* 축 위가 빛나기(넓이 0인 꼭짓점의 자리) */}
      {band > 0 && (
        <g opacity={band}>
          <Line from={[OX, OY]} to={[W.X(10.9), OY]} color={alpha(C.gold, 0.35)} width={14} />
          <Line from={[OX, OY]} to={[OX, W.Y(10.9)]} color={alpha(C.gold, 0.35)} width={14} />
        </g>
      )}

      <Axes win={W} />
      <Label x={W.X(11.2)} y={OY + 16} size={18} anchor="end" color={C.algebra}>
        가로
      </Label>
      <Label x={OX + 9} y={W.Y(11.1)} size={18} anchor="start" color={C.data}>
        세로
      </Label>

      {/* 넓이 24인 꼭짓점들이 지나간 자리 */}
      {curveOp > 0.001 && hi - lo > 0.01 && (
        <Plot win={W} f={(x) => 24 / x} from={lo} to={hi} color={C.inkSoft} width={2} dashed opacity={curveOp} />
      )}
      {curveOp > 0.001 &&
        PAIRS.map((p) => {
          const s = seen(p.a) * curveOp;
          return s > 0.001 ? <Dot key={p.a} at={W.P(p.a, p.b)} r={4.5} color={C.ink} opacity={s} /> : null;
        })}

      {/* 정리: 넓이 24인 직사각형 하나(옅게) */}
      {sum > 0 && (
        <g opacity={0.75 * sum}>
          <Rect A={4} B={6} sides={false} />
          <Label x={W.X(2)} y={W.Y(3)} size={20}>
            24
          </Label>
        </g>
      )}

      {/* 둘째 직사각형 */}
      {rect2In > 0 && (
        <g opacity={rect2In}>
          <Rect A={A2} B={B2} />
          <Label x={W.X(A2 / 2)} y={W.Y(3)} size={20} opacity={1 - seg(t, 10.65, 10.95)}>
            24
          </Label>
        </g>
      )}

      {/* 첫 직사각형 */}
      <Rect A={A} B={B} />
      {areaOp > 0 && (
        <Label x={(OX + cx) / 2} y={(OY + cy) / 2} size={20} opacity={areaOp} color={mix(C.ink, C.gold, glowArea)}>
          24
        </Label>
      )}
      {liftLabel > 0 && <MathLabel tex="9 \times 0.8 = 7.2" x={W.X(4.5)} y={cy - 16} size={18} opacity={liftLabel} />}

      {/* 변의 길이 */}
      {sideOp > 0 && (
        <g opacity={sideOp}>
          <MathLabel tex="4" x={W.X(2)} y={OY + 9} size={22} valign="top" color={C.algebra} />
          {t < 10 && <MathLabel tex="6" x={OX - 9} y={W.Y(B / 2)} size={22} anchor="end" color={C.data} opacity={1 - seg(t, 9.3, 9.7)} />}
          {rect2In > 0 && <MathLabel tex="6" x={OX - 9} y={W.Y(3)} size={22} anchor="end" color={C.data} opacity={rect2In} />}
        </g>
      )}
      {glowA > 0 && <Line from={[OX, OY]} to={[W.X(4), OY]} color={alpha(C.gold, 0.5 * glowA)} width={12} />}
      {glowB > 0 && <Line from={[OX, OY]} to={[OX, W.Y(6)]} color={alpha(C.gold, 0.5 * glowB)} width={12} />}

      {/* 꼭짓점 */}
      {rect2In > 0 && <Dot at={[c2x, c2y]} r={6} color={C.ink} opacity={rect2In} />}
      <Dot at={[cx, cy]} r={6} color={C.ink} />

      {/* 정리 글 */}
      {sum2 > 0 && (
        <g opacity={sum2}>
          <Label x={W.X(8.7)} y={W.Y(4.4)} size={18} color={C.inkSoft}>
            넓이 24
          </Label>
          <Label x={W.X(6.2)} y={W.Y(0.95)} size={18} color={C.gold} weight="bold">
            넓이 0
          </Label>
        </g>
      )}

      {/* ───── 오른쪽 판 ───── */}
      <MathLabel tex={HEAD(24)} x={PX} y={44} size={22} opacity={head24} />

      {listOut > 0 && (
        <g opacity={listOut}>
          {PAIRS.map((p, i) => {
            const s = seen(p.a);
            const [x, y] = SLOT(i);
            return s > 0.001 ? <MathLabel key={p.a} tex={pairTex(p.a, p.b)} x={x} y={y} size={22} opacity={s} /> : null;
          })}
          {more > 0 && <MathLabel tex="\cdots" x={SLOT(6)[0]} y={SLOT(6)[1]} size={22} opacity={more} />}
        </g>
      )}

      {zeroHead > 0 && <MathLabel tex={HEAD(0)} x={PX} y={132} size={22} opacity={zeroHead} />}
      {row1 > 0 && (
        <g opacity={row1 * (1 - sum)}>
          <MathLabel tex={`${pairTex(4, 0)} = 0`} x={PX} y={170} size={22} opacity={1 - generic} />
          <MathLabel tex={`${pairTex("\\square", 0)} = 0`} x={PX} y={170} size={22} opacity={generic} />
        </g>
      )}
      {row2 > 0 && (
        <g opacity={row2 * (1 - sum)}>
          <MathLabel tex={`${pairTex(0, 6)} = 0`} x={PX} y={204} size={22} opacity={1 - generic} />
          <MathLabel tex={`${pairTex(0, "\\square")} = 0`} x={PX} y={204} size={22} opacity={generic} />
        </g>
      )}

      {sum2 > 0 && (
        <g opacity={sum2}>
          <Label x={PX} y={78} size={20} color={C.inkSoft}>
            → 끝없이 많아요
          </Label>
          {hit > 0 && <Panel x={PX - 92} y={150} w={184} h={34} r={10} fill={C.goldSoft} stroke={C.goldSoft} opacity={hit} />}
          <Label x={PX} y={167} size={20} weight="bold">
            → 가로나 세로가 0
          </Label>
        </g>
      )}
    </g>
  );
}
