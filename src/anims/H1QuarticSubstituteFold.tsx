/**
 * 고1 여러 가지 방정식 — 치환 t = x²로 사차방정식을 이차방정식으로.
 * 레슨의 위젯과 같은 식 x⁴ − 10x² + 9 = 0.
 * 1) t에 대한 포물선 y = t² − 10t + 9(근 t = 1, 9)를 그린다.
 * 2) 가로를 t → x = √t 자리로 옮기면(높이는 그대로) 포물선이 사차함수의 오른쪽 절반이 된다: (√t)⁴ − 10(√t)² + 9 = t² − 10t + 9.
 * 3) −x도 제곱하면 t라 높이가 같다 → 왼쪽 절반이 거울처럼(책장을 넘기듯) 생긴다.
 * 근: t = 1 → x = ±1(주황), t = 9 → x = ±3(보라). 곡선은 파랑(위젯의 그래프 색).
 * 두 창(t, x)은 같은 상자·같은 세로 눈금이고 가로만 다르다 — 옮기는 동안 높이는 한 번도 바뀌지 않는다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Dot, Fade, MathLabel, Panel, coordWindow, ease, lerp, measureTex, pulse, r2, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { chunk: 0, roots: 3.5, squeeze: 7, mirror: 11.5, pairs: 15, end: 18.5 };

export const meta: AnimMeta = {
  title: "x²을 t로 바꾼 포물선의 가로를 x 자리로 옮기고 거울처럼 펼치면 사차함수가 되어 t 하나에서 근이 둘씩 나와요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.chunk, caption: "$x^2$을 한 덩어리 $t$로 보면 $x^4 - 10x^2 + 9$는 $t^2 - 10t + 9$, $t$의 이차식이에요." },
    { at: T.roots, caption: "$(t - 1)(t - 9) = 0$이라 포물선은 $t = 1$, $t = 9$에서 높이가 0이에요." },
    { at: T.squeeze, caption: "높이는 그대로 두고 $t$를 $x^2 = t$인 양수 $x$ 자리로 옮겨요. $9$는 $3$으로 가요." },
    { at: T.mirror, caption: "$-x$도 제곱하면 같은 $t$라 높이가 같아요. 거울처럼 왼쪽 절반이 생겨요." },
    { at: T.pairs, caption: "$t$ 하나에서 $x$가 둘씩 나와요. 근은 $\\pm 1$, $\\pm 3$, 모두 4개예요." },
  ],
  still: T.end,
};

/* ───── 창: 같은 상자, 같은 세로 눈금, 가로만 다르다 ───── */

const BOX: [number, number, number, number] = [24, 46, 432, 244];
const Y_RANGE: [number, number] = [-17.5, 13];
const WT = coordWindow({ x: [-0.8, 10.8], y: Y_RANGE, box: BOX });
const WX = coordWindow({ x: [-3.7, 3.7], y: Y_RANGE, box: BOX });
const AXIS_Y = WT.Y(0);

const g = (s: number) => s * s - 10 * s + 9;
/** 그리는 끝: 높이 11 언저리(위쪽 식 자리를 비운다) */
const U_MAX = Math.sqrt(10.2);
/** u = √t를 고르게 — x 쪽에서 점이 고르게 놓인다 */
const SAMPLES = Array.from({ length: 241 }, (_, i) => (U_MAX * i) / 240);

/** 옮기는 정도 p(0 = t 자리, 1 = x 자리)에서 곡선 위 점들(오른쪽 절반) */
function rightHalf(p: number): [number, number][] {
  return SAMPLES.map((u) => {
    const s = u * u;
    return [lerp(WT.X(s), WX.X(u), p), WT.Y(g(s))];
  });
}
const pathOfPts = (list: [number, number][]) => list.map(([x, y], i) => `${i ? "L" : "M"}${r2(x)} ${r2(y)}`).join("");

/** 근 두 개의 색: t = 1에서 온 것은 주황, t = 9에서 온 것은 보라 */
const ROOTS = [
  { t: 1, x: 1, color: C.gold },
  { t: 9, x: 3, color: C.algebra },
];

/* ───── 위쪽 식 ───── */

const EQ_X = 74;
const LEGEND_W = measureTex("t = 9 \\to x = \\pm 3", 20).width + 14;
const EQ_Y = 22;

export default function H1QuarticSubstituteFold({ t }: AnimProps) {
  // 2. 근
  const rootIn = [seg(t, 3.8, 4.2, ease.out), seg(t, 4.5, 4.9, ease.out)];
  const tLabels = seg(t, 4.0, 4.5) * (1 - seg(t, 7.1, 7.4));
  // 3. 옮기기
  const p = seg(t, 7.6, 10.4);
  const xLabels = seg(t, 10.5, 10.9);
  const eqSwap = seg(t, 10.4, 10.9);
  // 4. 거울: 책장 넘기듯 cos(π f)
  const f = seg(t, 11.8, 13.8);
  const leftOn = seg(t, 11.8, 11.9);
  const leftLabels = seg(t, 13.8, 14.2);
  // 5. 짝
  const legend = [seg(t, 15.9, 16.3, ease.out), seg(t, 16.7, 17.1, ease.out)];
  const glow = [pulse(t, 15.4, 0.9), pulse(t, 16.2, 0.9)];

  const cx = lerp(WT.X(0), WX.X(0), p);
  const right = rightHalf(p);
  const k = Math.cos(Math.PI * f);
  const left = right.map(([x, y]): [number, number] => [cx + (x - cx) * k, y]);

  return (
    <g>
      {/* 축 */}
      <Arrow from={[BOX[0], AXIS_Y]} to={[BOX[0] + BOX[2] + 4, AXIS_Y]} color={C.inkSoft} width={2} headSize={10} />
      <line x1={r2(cx)} x2={r2(cx)} y1={BOX[1] + BOX[3]} y2={BOX[1] + 8} style={{ stroke: C.inkFaint, strokeWidth: 1.6 }} />
      <MathLabel tex="t" x={BOX[0] + BOX[2]} y={AXIS_Y - 10} size={22} color={C.inkSoft} anchor="end" valign="bottom" opacity={1 - eqSwap} />
      <MathLabel tex="x" x={BOX[0] + BOX[2]} y={AXIS_Y - 10} size={22} color={C.inkSoft} anchor="end" valign="bottom" opacity={eqSwap} />

      {/* 위쪽 식: t의 이차식 → x의 사차식 */}
      <MathLabel tex="y = t^2 - 10t + 9" x={EQ_X} y={EQ_Y} size={22} anchor="start" color={C.function} opacity={1 - eqSwap} />
      <MathLabel tex="y = x^4 - 10x^2 + 9" x={EQ_X} y={EQ_Y} size={22} anchor="start" color={C.function} opacity={eqSwap} />
      <MathLabel tex="t = x^2" x={456} y={EQ_Y} size={22 + 3 * pulse(t, 0.5, 1)} anchor="end" color={C.inkSoft} />

      {/* 왼쪽 절반(거울) — 오른쪽 아래에 깔린다 */}
      {leftOn > 0.001 && (
        <path d={pathOfPts(left)} fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={r2(leftOn)} style={{ stroke: C.function, strokeWidth: 3 }} />
      )}
      {/* 오른쪽 절반(처음에는 t의 포물선) */}
      <path d={pathOfPts(right)} fill="none" strokeLinejoin="round" strokeLinecap="round" style={{ stroke: C.function, strokeWidth: 3 }} />

      {/* 근 */}
      {ROOTS.map((r, i) => {
        const X = lerp(WT.X(r.t), WX.X(r.x), p);
        const XL = cx + (X - cx) * k;
        const outward = r.x === 3;
        const rad = 6 + 2.5 * glow[i];
        return (
          <g key={r.t}>
            <Fade show={rootIn[i]}>
              {leftOn > 0.001 && <Dot at={[XL, AXIS_Y]} r={rad} color={r.color} />}
              <Dot at={[X, AXIS_Y]} r={rad} color={r.color} />
            </Fade>
            {/* t 자리 이름: 포물선 안쪽 위(곡선이 없는 쪽) — 1은 오른쪽 위, 9는 왼쪽 위 */}
            <MathLabel
              tex={`t = ${r.t}`}
              x={X + (outward ? -8 : 8)}
              y={AXIS_Y - 10}
              size={20}
              anchor={outward ? "end" : "start"}
              valign="bottom"
              color={r.color}
              opacity={tLabels * rootIn[i]}
            />
            {/* x 자리 이름: 바깥 근은 바깥쪽, 안쪽 근은 안쪽 아래 */}
            <MathLabel tex={`${r.x}`} x={X + (outward ? 8 : -8)} y={AXIS_Y + 12} size={22} anchor={outward ? "start" : "end"} valign="top" color={r.color} opacity={xLabels} />
            <MathLabel
              tex={`-${r.x}`}
              x={WX.X(-r.x) + (outward ? -8 : 8)}
              y={AXIS_Y + 12}
              size={22}
              anchor={outward ? "end" : "start"}
              valign="top"
              color={r.color}
              opacity={leftLabels}
            />
          </g>
        );
      })}

      {/* 짝: t 하나 → x 둘 (판이 y축을 가린다) */}
      <Fade show={legend[0]}>
        <Panel x={240 - LEGEND_W / 2} y={WT.Y(-6.7)} w={LEGEND_W} h={WT.Y(-12.7) - WT.Y(-6.7)} r={10} />
        <MathLabel tex="t = 1 \to x = \pm 1" x={240} y={WT.Y(-8.1)} size={20} color={C.gold} />
      </Fade>
      <Fade show={legend[1]}>
        <MathLabel tex="t = 9 \to x = \pm 3" x={240} y={WT.Y(-11.2)} size={20} color={C.algebra} />
      </Fade>
    </g>
  );
}
