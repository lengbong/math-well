/**
 * 초6 기초 다지기 평면도형의 넓이 — 평행사변형은 직사각형의 줄을 옆으로 민 모양이다(parallelogram).
 * 도입의 꽃밭: 직사각형 꽃밭(가로 6 m, 세로 4 m)을 1 m씩 4줄로 보고 줄마다 옆으로 민다(맨 아래 줄은 그대로, 위로 갈수록 더).
 * 줄을 반으로, 또 반으로 나눠 밀면 계단이 사라지고 밑변 6 m, 높이 4 m, 옆변 5 m인 평행사변형 꽃밭이 된다(도입 위젯과 같은 모양).
 * 어느 높이에서 가로로 재도 6 m(파란 선), 쌓인 높이는 4 m(빨간 치수) — 그래서 넓이는 6 × 4 = 24 m² 그대로다.
 * 마지막 장면: 더 비스듬히 밀어도 가로 6 m와 높이 4 m는 그대로라 넓이도 그대로다.
 * 길이는 실제 비율이다: 1 m = 32. 민 거리는 높이 1 m마다 0.75 m(4 m에 3 m)라 옆변 = √(3² + 4²) = 5 m.
 * 계단의 띠는 아래 끝 높이만큼 민다(띠 m의 민 거리 = 0.75 × 아래 끝 높이) — 띠마다 길이 6 m, 두께 합 4 m.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, MathLabel, lerp, measureTex, mix, r2, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, slide: 3.0, thin: 6.6, measure: 10.4, more: 14.4, end: 18.5 };

export const meta: AnimMeta = {
  title: "직사각형 꽃밭의 줄을 옆으로 밀면 평행사변형 꽃밭이 돼요. 가로로 잰 길이와 높이가 그대로라 넓이도 그대로예요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "직사각형 꽃밭이에요. 1\u00a0m² 칸이 한 줄에 6칸씩 4줄, 모두 24칸이에요." },
    { at: T.slide, caption: "줄마다 옆으로 밀어요. 위로 갈수록 더 많이 밀어도 한 줄은 그대로 6칸이에요." },
    { at: T.thin, caption: "줄을 반으로, 또 반으로 나눠 밀면 계단이 사라지고 평행사변형 꽃밭이 돼요." },
    { at: T.measure, caption: "어느 높이에서 가로로 재도 6\u00a0m, 높이는 4\u00a0m예요. 옆변 5\u00a0m는 넓이에 쓰지 않아요." },
    { at: T.more, caption: "더 비스듬히 밀어도 가로 6\u00a0m, 높이 4\u00a0m는 그대로예요. 넓이는 늘 24\u00a0m²예요." },
  ],
  still: T.more - 0.05,
};

/* ───── 자리 ───── */

const U = 32; // 1 m
const X0 = 88; // 밑변 왼쪽 끝
const Y0 = 214; // 밑변(바닥)
const BASE = 6; // m
const HEIGHT = 4; // m
/** 높이 1 m 올라갈 때 옆으로 민 거리(m): 4 m에 3 m, 마지막 장면은 4 m에 5 m */
const SLOPE = 3 / 4;
const SLOPE_MORE = 5 / 4;

const px = (m: number) => X0 + m * U;
const py = (m: number) => Y0 - m * U;

const FILL = mix(C.geometrySoft, C.geometry, 0.35);
const EDGE = C.geometry;
/** 높이 치수(왼쪽 바깥) */
const DIM_X = X0 - 22;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const FORMULA = "\\textcolor{function}{6} \\times \\textcolor{bad}{4} = 24\\,\\text{m}^2";
const FORMULA_W = measureTex(FORMULA, 24).width;

/** 띠 16개(두께 0.25 m) 각각의 민 거리(m). 줄 → 반 줄 → 4분의 1 줄 순서로 나눠 민다 */
function shiftOf(m: number, push: number, half: number, quarter: number) {
  const row = Math.floor(m / 4);
  const upperHalf = m % 4 >= 2 ? 1 : 0;
  const upperQuarter = m % 2;
  return SLOPE * (row * push + 0.5 * upperHalf * half + 0.25 * upperQuarter * quarter);
}

/** 계단 꽃밭: 띠마다 칠하고, 1 m마다 칸 선, 지금 나뉜 조각마다 테두리 */
function Staircase({ t }: { t: number }) {
  const push = seg(t, 3.2, 4.7);
  const half = seg(t, 7.7, 8.2);
  const quarter = seg(t, 8.8, 9.2);
  const shifts = range(16).map((m) => shiftOf(m, push, half, quarter));
  /** 나뉜 조각의 크기(띠 개수): 줄 4 → 반 줄 2 → 4분의 1 줄 1 */
  const piece = t < 7.6 ? 4 : t < 8.7 ? 2 : 1;
  const cutHalf = seg(t, 7.2, 7.6);
  const cutQuarter = seg(t, 8.3, 8.7);
  return (
    <g>
      {range(16).map((m) => {
        const s = shifts[m];
        const y = py((m + 1) / 4);
        return (
          <g key={m}>
            <rect x={r2(px(s))} y={y} width={BASE * U} height={U / 4} style={{ fill: FILL }} />
            {range(BASE - 1).map((j) => (
              <line key={j} x1={r2(px(s + j + 1))} x2={r2(px(s + j + 1))} y1={y} y2={y + U / 4} style={{ stroke: C.surface, strokeWidth: 1.4 }} />
            ))}
          </g>
        );
      })}
      {/* 자르는 선: 줄 가운데(반 줄), 반 줄 가운데(4분의 1 줄) — 왼쪽에서 오른쪽으로 그어진다 */}
      {piece === 4 &&
        cutHalf > 0.001 &&
        range(4).map((k) => {
          const s = shifts[4 * k];
          const y = py(k + 0.5);
          return <line key={`h${k}`} x1={r2(px(s))} x2={r2(px(s) + BASE * U * cutHalf)} y1={y} y2={y} style={{ stroke: EDGE, strokeWidth: 1.5 }} />;
        })}
      {piece === 2 &&
        cutQuarter > 0.001 &&
        range(8).map((k) => {
          const s = shifts[2 * k];
          const y = py(k / 2 + 0.25);
          return <line key={`q${k}`} x1={r2(px(s))} x2={r2(px(s) + BASE * U * cutQuarter)} y1={y} y2={y} style={{ stroke: EDGE, strokeWidth: 1.5 }} />;
        })}
      {range(16 / piece).map((i) => {
        const s = shifts[i * piece];
        return (
          <rect
            key={`o${i}`}
            x={r2(px(s))}
            y={py(((i + 1) * piece) / 4)}
            width={BASE * U}
            height={(piece * U) / 4}
            style={{ fill: "none", stroke: EDGE, strokeWidth: 1.5 }}
          />
        );
      })}
    </g>
  );
}

/** 평행사변형 꽃밭(옆으로 민 거리 = slope × 높이): 칠하기, 1 m 칸 선(옆변과 나란한 선·가로선), 테두리 */
function SmoothBed({ slope }: { slope: number }) {
  const off = slope * HEIGHT;
  const pts = [
    [px(0), py(0)],
    [px(BASE), py(0)],
    [px(BASE + off), py(HEIGHT)],
    [px(off), py(HEIGHT)],
  ]
    .map(([x, y]) => `${r2(x)},${r2(y)}`)
    .join(" ");
  return (
    <g>
      <polygon points={pts} style={{ fill: FILL }} />
      {range(BASE - 1).map((j) => (
        <line key={`s${j}`} x1={px(j + 1)} y1={py(0)} x2={r2(px(j + 1 + off))} y2={py(HEIGHT)} style={{ stroke: C.surface, strokeWidth: 1.4 }} />
      ))}
      {range(HEIGHT - 1).map((k) => (
        <line key={`r${k}`} x1={r2(px(slope * (k + 1)))} x2={r2(px(slope * (k + 1) + BASE))} y1={py(k + 1)} y2={py(k + 1)} style={{ stroke: C.surface, strokeWidth: 1.4 }} />
      ))}
      <polygon points={pts} strokeLinejoin="round" style={{ fill: "none", stroke: EDGE, strokeWidth: 2 }} />
    </g>
  );
}

export default function E6SlantedBed({ t }: AnimProps) {
  const push = seg(t, 3.2, 4.7);
  const half = seg(t, 7.7, 8.2);
  const quarter = seg(t, 8.8, 9.2);
  const more = seg(t, 14.7, 16.1);
  const smooth = seg(t, 9.35, 9.75);
  const stairs = 1 - seg(t, 9.75, 10.05);
  const slope = lerp(SLOPE, SLOPE_MORE, more);
  /** 지금 꽃밭의 위쪽 왼쪽 끝(m) — 계단일 때는 맨 위 띠 */
  const topLeft = lerp(shiftOf(15, push, half, quarter), slope * HEIGHT, smooth);
  const off = lerp(SLOPE * HEIGHT * push, slope * HEIGHT, smooth);
  const cx = px((BASE + off) / 2);

  // 가로로 재는 파란 선: 바닥에서 꼭대기까지 올라갔다가 가운데(2 m)에 머문다
  const up = seg(t, 10.6, 11.8);
  const down = seg(t, 11.9, 12.5);
  const sweepH = lerp(HEIGHT * up, HEIGHT / 2, down);
  const sweepShow = seg(t, 10.5, 10.7);
  const sweepX = px(slope * sweepH);

  const sideShow = seg(t, 12.7, 13.1) * (1 - seg(t, 14.5, 14.7));
  // 옆변 5 m: 왼쪽 옆변의 가운데에서 바깥(왼쪽 위)으로
  const sideMid: [number, number] = [px((SLOPE * HEIGHT) / 2), py(HEIGHT / 2)];

  return (
    <g>
      {/* 꽃밭 */}
      {stairs > 0.001 && (
        <g opacity={stairs < 0.999 ? r2(stairs) : undefined}>
          <Staircase t={t} />
        </g>
      )}
      <Fade show={smooth}>
        <SmoothBed slope={slope} />
      </Fade>

      {/* 다 밀었을 때 모양(점선) — 계단이 사라지면 꽃밭 테두리와 겹친다 */}
      <Fade show={seg(t, 6.85, 7.2) * (1 - seg(t, 9.35, 9.75))}>
        <polygon
          points={[
            [px(0), py(0)],
            [px(BASE), py(0)],
            [px(BASE + SLOPE * HEIGHT), py(HEIGHT)],
            [px(SLOPE * HEIGHT), py(HEIGHT)],
          ]
            .map(([x, y]) => `${r2(x)},${r2(y)}`)
            .join(" ")}
          strokeDasharray="6 4"
          style={{ fill: "none", stroke: C.geometry, strokeWidth: 2 }}
        />
      </Fade>

      {/* 줄마다 6칸 */}
      {range(4).map((k) => (
        <Fade key={`n${k}`} show={seg(t, 0.5 + 0.35 * k, 0.9 + 0.35 * k) * (1 - seg(t, 6.65, 6.85))}>
          <Label x={r2(px(SLOPE * k * push + BASE) + 10)} y={py(k + 0.5)} size={18} anchor="start" color={C.geometry} weight="bold">
            6칸
          </Label>
        </Fade>
      ))}

      {/* 높이 4 m(빨강): 왼쪽 바깥에서 밑변의 줄과 위쪽 줄 사이를 잰다 */}
      <line x1={DIM_X} x2={DIM_X} y1={py(HEIGHT)} y2={py(0)} style={{ stroke: C.bad, strokeWidth: 2 }} />
      <line x1={DIM_X - 6} x2={DIM_X + 6} y1={py(HEIGHT)} y2={py(HEIGHT)} strokeLinecap="round" style={{ stroke: C.bad, strokeWidth: 2 }} />
      <line x1={DIM_X - 6} x2={DIM_X + 6} y1={py(0)} y2={py(0)} strokeLinecap="round" style={{ stroke: C.bad, strokeWidth: 2 }} />
      <Label x={DIM_X - 22} y={py(HEIGHT / 2)} size={20} color={C.bad} weight="bold">
        4 m
      </Label>
      <line x1={DIM_X + 6} x2={X0} y1={py(0)} y2={py(0)} strokeDasharray="4 3" style={{ stroke: C.bad, strokeWidth: 1.4 }} />
      <line x1={DIM_X + 6} x2={r2(px(topLeft))} y1={py(HEIGHT)} y2={py(HEIGHT)} strokeDasharray="4 3" style={{ stroke: C.bad, strokeWidth: 1.4 }} />

      {/* 밑변 6 m(파랑) */}
      <line x1={px(0)} x2={px(BASE)} y1={Y0 + 16} y2={Y0 + 16} style={{ stroke: C.function, strokeWidth: 2 }} />
      <line x1={px(0)} x2={px(0)} y1={Y0 + 10} y2={Y0 + 22} strokeLinecap="round" style={{ stroke: C.function, strokeWidth: 2 }} />
      <line x1={px(BASE)} x2={px(BASE)} y1={Y0 + 10} y2={Y0 + 22} strokeLinecap="round" style={{ stroke: C.function, strokeWidth: 2 }} />
      <Label x={px(BASE / 2)} y={Y0 + 36} size={20} color={C.function} weight="bold">
        6 m
      </Label>

      {/* 어느 높이에서 가로로 재도 6 m */}
      <Fade show={sweepShow}>
        <line x1={r2(sweepX)} x2={r2(sweepX + BASE * U)} y1={r2(py(sweepH))} y2={r2(py(sweepH))} strokeLinecap="round" style={{ stroke: C.function, strokeWidth: 3.5 }} />
        <Label x={r2(sweepX + (BASE * U) / 2)} y={r2(py(sweepH) - 14)} size={18} color={C.function} weight="bold">
          6 m
        </Label>
      </Fade>

      {/* 옆변 5 m — 넓이에는 쓰지 않는다 */}
      <Fade show={sideShow}>
        <Label x={r2(sideMid[0] - 20)} y={r2(sideMid[1] - 15)} size={18} color={C.inkSoft}>
          5 m
        </Label>
      </Fade>

      {/* 넓이: 늘 6 × 4 = 24 */}
      <Fade show={seg(t, 16.3, 16.7)}>
        <rect x={r2(cx - FORMULA_W / 2 - 14)} y={25} width={r2(FORMULA_W + 28)} height={40} rx={10} style={{ fill: C.goldSoft }} />
      </Fade>
      <Fade show={seg(t, 2.1, 2.5)}>
        <MathLabel tex={FORMULA} x={r2(cx)} y={45} size={24} />
      </Fade>
    </g>
  );
}
