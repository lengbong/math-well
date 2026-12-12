/**
 * 중3 상자그림 — 다섯 개의 수로 그리는 상자그림(five numbers).
 * 도입의 윗몸 일으키기 11명: 25, 12, 33, 20, 28, 45, 18, 30, 23, 36, 27(회).
 * 작은 값부터 한 칸씩 위로 옮겨 줄 세우면 12, 18, 20, 23, 25, [27], 28, 30, 33, 36, 45 — 가운데 27이 제2사분위수(중앙값),
 * 27을 빼고 나눈 아래쪽 절반의 가운데 20이 제1사분위수, 위쪽 절반의 가운데 33이 제3사분위수.
 * 최솟값 12, 20, 27, 33, 최댓값 45 다섯 수만 수직선으로 내려 상자그림을 그린다.
 * 기록을 모두 점으로 찍으면 사분위수 세 개를 경계로 네 부분에 2명씩 — 오른쪽 선(33 → 45)이 길어도
 * 사람 수는 같고, 36, 45가 넓게 흩어져 있을 뿐이다.
 * 색은 도입 위젯 QuartileBoxPlotBuilder와 같다(제1·제3사분위수 파랑, 중앙값 분홍, 상자 파랑).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, alpha, ease, lerp, mix, seg, stagger, type Color } from "@/anims/kit";

/** 장면 시각(초) */
const T = { sort: 0, quartile: 4.1, five: 7.8, box: 11.6, parts: 15.5, end: 20 };

export const meta: AnimMeta = {
  title: "윗몸 일으키기 11명의 기록을 다섯 개의 수로 줄여 상자그림을 그리면 사분위수 자리의 3명 말고 네 부분에 2명씩 들어 있어요",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.sort, caption: "11명의 윗몸 일으키기 기록(회)을 작은 값부터 크기순으로 줄 세워요." },
    { at: T.quartile, caption: "가운데 27이 중앙값(제2사분위수)이에요. 27을 뺀 두 절반의 가운데 20과 33이 제1, 제3사분위수예요." },
    { at: T.five, caption: "최솟값, 세 사분위수, 최댓값까지 다섯 개의 수만 수직선으로 내려보내요." },
    { at: T.box, caption: "제1사분위수부터 제3사분위수까지 상자, 중앙값에 세로선, 양 끝까지 선을 그어요." },
    { at: T.parts, caption: "사분위수 자리의 3명을 빼면 네 부분에 2명씩이에요. 오른쪽 선이 긴 것은 그 2명이 넓게 흩어져서예요." },
  ],
  still: T.end,
};

/* ───── 자료 ───── */

const DATA = [25, 12, 33, 20, 28, 45, 18, 30, 23, 36, 27];
const SORTED = [...DATA].sort((a, b) => a - b); // 12, 18, 20, 23, 25, 27, 28, 30, 33, 36, 45
const MIN = SORTED[0];
const Q1 = SORTED[2];
const Q2 = SORTED[5];
const Q3 = SORTED[8];
const MAX = SORTED[10];
const FIVE = [MIN, Q1, Q2, Q3, MAX];

/* ───── 자리 ───── */

const CHIP_W = 34;
const CHIP_H = 28;
const ROW_Y = 50; // 줄 세운 칸
const LOW_Y = 120; // 처음 기록이 놓인 줄
const LANE_Y = 86; // 옮겨 가는 길 — 두 줄 사이
const chipX = (i: number) => 50 + 38 * i;
const x = (v: number) => 40 + 10 * (v - 10); // 수직선 10~50회
const AXIS_Y = 266;
const LAND_Y = 232; // 다섯 수가 내려앉는 자리
const BOX_Y = 182; // 상자의 가운데
const BOX_H = 32;
const DOT_Y = 128; // 기록을 점으로 찍는 줄

/** 값마다 색: 제1·제3사분위수 파랑, 중앙값 분홍 */
const tone = (v: number): Color | null => (v === Q2 ? C.data : v === Q1 || v === Q3 ? C.function : null);

function Chip({ cx, cy, w = CHIP_W, h = CHIP_H, value, fill, stroke, strokeWidth = 1.5, text = 1, textColor = C.ink }: { cx: number; cy: number; w?: number; h?: number; value: number; fill: Color; stroke: Color; strokeWidth?: number; text?: number; textColor?: Color }) {
  return (
    <g>
      <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={Math.min(7, h / 2)} style={{ fill, stroke, strokeWidth }} />
      {text > 0.01 && (
        <Label x={cx} y={cy + 1} size={18} weight="bold" color={textColor} opacity={text} halo={false}>
          {String(value)}
        </Label>
      )}
    </g>
  );
}

export default function M3BoxPlotFiveNumbers({ t }: AnimProps) {
  // 1. 줄 세우기
  const show = seg(t, -0.6, -0.1);
  // 작은 값부터 한 칸씩: 아래 줄에서 올라와 길을 따라 옆으로 가서 자기 자리로 올라간다
  const move = (i: number) => {
    const a = 0.3 + 0.3 * i;
    const r1 = seg(t, a, a + 0.14, ease.inOut);
    const h = seg(t, a + 0.14, a + 0.36, ease.inOut);
    const r2 = seg(t, a + 0.36, a + 0.5, ease.inOut);
    return { h, y: r2 > 0 ? lerp(LANE_Y, ROW_Y, r2) : lerp(LOW_Y, LANE_Y, r1) };
  };
  // 2. 사분위수
  const midMark = seg(t, 4.3, 4.7);
  const halves = seg(t, 5.1, 5.5);
  const quartMark = seg(t, 5.9, 6.3);
  const ends = seg(t, 6.8, 7.2);
  const topOut = 1 - seg(t, 15.6, 15.9);
  // 3. 다섯 수 내려보내기
  const axis = seg(t, 7.9, 8.3);
  const fall = (k: number) => stagger(t, 8.2, 0.35, 0.8, k, ease.inOut);
  // 4. 상자그림
  const box = seg(t, 11.8, 12.4, ease.out);
  const median = seg(t, 12.4, 12.7);
  const whisker = seg(t, 12.8, 13.4, ease.out);
  const caps = seg(t, 13.4, 13.6);
  // 5. 네 부분
  const toDot = (i: number) => stagger(t, 15.8, 0.08, 0.7, i, ease.inOut);
  const dividers = seg(t, 17.4, 17.8);
  const counts = (k: number) => stagger(t, 17.9, 0.15, 0.3, k);
  const headline = seg(t, 18.6, 19.0);

  const bx1 = x(Q1);
  const bx3 = x(Q3);
  const bxm = x(Q2);

  return (
    <g>
      {/* 두 절반의 테두리 */}
      <g opacity={halves * topOut}>
        <rect x={chipX(0) - 21} y={ROW_Y - 18} width={chipX(4) - chipX(0) + 42} height={36} rx={9} style={{ fill: "none", stroke: alpha(C.function, 0.55), strokeWidth: 2 }} />
        <rect x={chipX(6) - 21} y={ROW_Y - 18} width={chipX(10) - chipX(6) + 42} height={36} rx={9} style={{ fill: "none", stroke: alpha(C.function, 0.55), strokeWidth: 2 }} />
      </g>
      <g opacity={topOut}>
        <Fade show={midMark}>
          <Label x={chipX(5)} y={ROW_Y + 36} size={18} weight="bold" color={C.data}>
            제2사분위수
          </Label>
        </Fade>
        <Fade show={quartMark}>
          <Label x={chipX(2)} y={ROW_Y + 36} size={18} weight="bold" color={C.function}>
            제1사분위수
          </Label>
          <Label x={chipX(8)} y={ROW_Y + 36} size={18} weight="bold" color={C.function}>
            제3사분위수
          </Label>
        </Fade>
      </g>

      {/* 수직선 */}
      <g opacity={axis}>
        <line x1={x(10) - 10} x2={x(50) + 10} y1={AXIS_Y} y2={AXIS_Y} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
        {Array.from({ length: 9 }, (_, k) => 10 + 5 * k).map((v) => (
          <line key={v} x1={x(v)} x2={x(v)} y1={AXIS_Y - (v % 10 ? 3 : 5)} y2={AXIS_Y + (v % 10 ? 3 : 5)} style={{ stroke: C.inkSoft, strokeWidth: 1.5 }} />
        ))}
        {[10, 20, 30, 40, 50].map((v) => (
          <Label key={v} x={x(v)} y={AXIS_Y + 18} size={18} color={C.inkSoft}>
            {String(v)}
          </Label>
        ))}
      </g>

      {/* 상자그림 */}
      <g style={{ stroke: C.inkSoft, strokeWidth: 2.5 }} strokeLinecap="round">
        {whisker > 0 && (
          <>
            <line x1={bx1} x2={lerp(bx1, x(MIN), whisker)} y1={BOX_Y} y2={BOX_Y} />
            <line x1={bx3} x2={lerp(bx3, x(MAX), whisker)} y1={BOX_Y} y2={BOX_Y} />
          </>
        )}
        <g opacity={caps}>
          <line x1={x(MIN)} x2={x(MIN)} y1={BOX_Y - 11} y2={BOX_Y + 11} />
          <line x1={x(MAX)} x2={x(MAX)} y1={BOX_Y - 11} y2={BOX_Y + 11} />
        </g>
      </g>
      {box > 0 && (
        <rect
          x={lerp(bxm, bx1, box)}
          y={BOX_Y - BOX_H / 2}
          width={lerp(0, bx3 - bx1, box)}
          height={BOX_H}
          rx={3}
          style={{ fill: alpha(C.function, 0.16), stroke: C.function, strokeWidth: 2.5 }}
        />
      )}
      <line x1={bxm} x2={bxm} y1={BOX_Y - BOX_H / 2} y2={BOX_Y + BOX_H / 2} style={{ stroke: C.data, strokeWidth: 3.5, opacity: median }} />

      {/* 네 부분의 경계와 사람 수 */}
      <g opacity={dividers}>
        {[Q1, Q2, Q3].map((v) => (
          <line key={v} x1={x(v)} x2={x(v)} y1={DOT_Y - 26} y2={BOX_Y - BOX_H / 2} strokeDasharray="5 4" style={{ stroke: tone(v) ?? C.inkSoft, strokeWidth: 2 }} />
        ))}
      </g>
      {[
        [MIN, Q1],
        [Q1, Q2],
        [Q2, Q3],
        [Q3, MAX],
      ].map(([a, b], k) => (
        <Fade key={k} show={counts(k)}>
          <Label x={(x(a) + x(b)) / 2} y={DOT_Y - 26} size={19} weight="bold" color={C.ink}>
            2명
          </Label>
        </Fade>
      ))}
      <Fade show={headline}>
        <Label x={240} y={40} size={20} weight="bold" color={C.ink}>
          네 부분에 2명씩, 점선 위에 3명
        </Label>
      </Fade>

      {/* 다섯 수: 내려앉은 칸 */}
      {FIVE.map((v, k) => {
        const p = fall(k);
        if (p <= 0) return null;
        const i = SORTED.indexOf(v);
        const c = tone(v);
        return (
          <Chip
            key={v}
            cx={lerp(chipX(i), x(v), p)}
            cy={lerp(ROW_Y, LAND_Y, p) - 30 * Math.sin(Math.PI * p)}
            value={v}
            fill={c ? mix(C.surface, c, 0.2) : C.surface}
            stroke={c ?? C.inkSoft}
            strokeWidth={2}
            textColor={c ?? C.ink}
          />
        );
      })}

      {/* 줄 세울 빈자리 — 칸이 올라와 덮는다 */}
      <g opacity={show * topOut}>
        {SORTED.map((v, i) => (
          <rect key={v} x={chipX(i) - CHIP_W / 2} y={ROW_Y - CHIP_H / 2} width={CHIP_W} height={CHIP_H} rx={7} strokeDasharray="4 4" style={{ fill: "none", stroke: C.line, strokeWidth: 1.5 }} />
        ))}
      </g>

      {/* 11명의 기록: 처음 순서 → 크기순 → 점 */}
      {DATA.map((v, j) => {
        const i = SORTED.indexOf(v);
        const c = tone(v);
        const d = toDot(i);
        const m = move(i);
        const sx = lerp(chipX(j), chipX(i), m.h);
        const mark = v === Q2 ? midMark : c ? quartMark : 0;
        const isEnd = v === MIN || v === MAX;
        const dotColor = c ?? C.ink;
        const fill = mix(mix(C.surface, c ?? C.surface, 0.2 * mark), dotColor, d);
        const stroke = d > 0 ? mix(c ?? (isEnd ? mix(C.line, C.inkSoft, ends) : C.line), dotColor, d) : c ? mix(C.line, c, mark) : isEnd ? mix(C.line, C.inkSoft, ends) : C.line;
        return (
          <g key={j} opacity={show}>
            <Chip
              cx={lerp(sx, x(v), d)}
              cy={lerp(m.y, DOT_Y, d)}
              w={lerp(CHIP_W, 11, d)}
              h={lerp(CHIP_H, 11, d)}
              value={v}
              fill={fill}
              stroke={stroke}
              strokeWidth={isEnd && d === 0 ? 1.5 + ends : 1.5}
              text={1 - seg(d, 0, 0.4)}
              textColor={c && mark > 0.5 ? c : C.ink}
            />
          </g>
        );
      })}
    </g>
  );
}
