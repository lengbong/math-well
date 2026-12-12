/**
 * 중3 산포도 — 편차를 제곱한 정사각형을 고르게 나누면 분산, 그 한 변이 표준편차(squares).
 * 도입의 나 선수: 8, 10, 2, 8점, 평균 7점. 편차는 1, 3, −5, 1이고 합은 0이다.
 * 편차를 한 변(1점 = 한 칸)으로 하는 정사각형을 그리면 넓이가 1, 9, 25, 1 — 음수 편차도 넓이는 양수다.
 * 넓이 36칸을 네 정사각형에 고르게 나누면 한 개에 9칸(3 × 3): 편차의 제곱의 평균, 곧 분산 9(점²).
 * 넓이 9인 정사각형의 한 변 3점이 표준편차 — 단위가 다시 '점'이고, 평균 7 ± 3의 띠로 흩어진 정도를 본다.
 * 색은 도입 위젯 DispersionDeviationBoard와 같다(평균 분홍 점선, 양의 편차 파랑, 음의 편차 보라, 제곱 파랑, 표준편차 금색 띠).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, Brace, C, Dot, Fade, Label, MathLabel, alpha, ease, lerp, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { dots: 0, deviation: 3.5, square: 7.5, even: 11.5, side: 16, end: 20 };

export const meta: AnimMeta = {
  title: "나 선수의 편차를 한 변으로 하는 정사각형을 고르게 나누면 넓이 9(분산), 한 변 3점(표준편차)이에요",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.dots, caption: "나 선수의 네 발은 8, 10, 2, 8점이에요. 점선은 평균 7점이에요." },
    { at: T.deviation, caption: "평균에서 떨어진 만큼이 편차예요. $1, 3, -5, 1$을 모두 더하면 0이에요." },
    { at: T.square, caption: "편차를 한 변으로 하는 정사각형을 그려요. 넓이 1, 9, 25, 1을 더하면 36이에요." },
    { at: T.even, caption: "36칸을 네 정사각형에 고르게 나누면 한 개에 9칸. 이 평균 넓이가 분산 9, 단위는 '점²'이에요." },
    { at: T.side, caption: "넓이 9인 정사각형의 한 변 3점이 표준편차예요. 단위가 다시 '점'이고, 띠는 평균에서 양쪽으로 3점씩이에요." },
  ],
  still: T.end,
};

/* ───── 자료 ───── */

const SCORES = [8, 10, 2, 8];
const MEAN = 7;
const DEV = SCORES.map((v) => v - MEAN); // 1, 3, −5, 1

/* ───── 자리 ───── */

const U = 22; // 1점의 길이 = 한 칸
const X0 = 60; // 0점의 자리
const xOf = (v: number) => X0 + U * v;
const ROW_Y = [40, 63, 86, 109];
const AXIS_Y = 126;
const BASE = 288; // 정사각형의 바닥
const SQ_X = [30, 68, 150, 276]; // 편차 정사각형의 왼쪽
const EVEN_X = [30, 106, 182, 258]; // 고르게 나눈 3 × 3 정사각형의 왼쪽
const RX = 408; // 오른쪽 글 자리

const devColor = (d: number) => (d >= 0 ? C.function : C.algebra);

/** 칸 하나: 출발(편차 정사각형)과 도착(3 × 3 정사각형) */
type Cell = { from: Pt; to: Pt; sq: number };
const CELLS: Cell[] = (() => {
  const src: { at: Pt; sq: number }[] = [];
  DEV.forEach((d, i) => {
    const n = Math.abs(d);
    for (let c = 0; c < n; c++) for (let r = 0; r < n; r++) src.push({ at: [SQ_X[i] + U * c, BASE - U * (r + 1)], sq: i });
  });
  const dst: Pt[] = [];
  EVEN_X.forEach((x) => {
    for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) dst.push([x + U * c, BASE - U * (r + 1)]);
  });
  const byPlace = (a: Pt, b: Pt) => a[0] - b[0] || b[1] - a[1];
  src.sort((a, b) => byPlace(a.at, b.at));
  dst.sort(byPlace);
  return src.map((s, j) => ({ from: s.at, to: dst[j], sq: s.sq }));
})();

export default function M3DispersionSquares({ t }: AnimProps) {
  // 1. 점수
  const axis = seg(t, -0.6, -0.1);
  const dots = (i: number) => stagger(t, 0.3, 0.3, 0.35, i);
  const meanLine = seg(t, 1.8, 2.3);
  // 2. 편차
  const arrows = (i: number) => stagger(t, 3.7, 0.4, 0.5, i);
  const devTags = (i: number) => stagger(t, 3.9, 0.4, 0.4, i);
  const sumZero = seg(t, 6.0, 6.5);
  // 3. 정사각형
  const drop = (i: number) => seg(t, 7.7 + 0.5 * i, 8.2 + 0.5 * i, ease.inOut);
  const grow = (i: number) => seg(t, 8.2 + 0.5 * i, 8.7 + 0.5 * i, ease.out);
  const grid = seg(t, 10.2, 10.5);
  const areaTags = seg(t, 10.3, 10.7) * (1 - seg(t, 11.6, 11.9));
  const total = seg(t, 10.7, 11.1);
  // 4. 고르게 나누기
  const oldFrame = 1 - seg(t, 11.6, 12.0);
  const move = (j: number) => stagger(t, 11.8, 0.03, 0.8, j, ease.inOut);
  const newFrame = seg(t, 13.8, 14.2);
  const share = seg(t, 14.0, 14.4, ease.out);
  const variance = seg(t, 14.5, 14.9);
  // 5. 한 변
  const side = seg(t, 16.2, 16.7);
  const band = seg(t, 16.8, 17.4);
  const sdTag = seg(t, 17.4, 17.8);

  return (
    <g>
      {/* 표준편차 띠: 평균 7 ± 3 */}
      <rect
        x={xOf(MEAN - 3)}
        y={26}
        width={U * 6}
        height={AXIS_Y - 26}
        style={{ fill: alpha(C.gold, 0.16 * band), stroke: alpha(C.gold, 0.8 * band), strokeWidth: 1.5 }}
      />

      {/* 수직선 */}
      <g opacity={axis}>
        <line x1={xOf(0)} x2={xOf(10)} y1={AXIS_Y} y2={AXIS_Y} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
        {Array.from({ length: 11 }, (_, v) => (
          <line key={v} x1={xOf(v)} x2={xOf(v)} y1={AXIS_Y - 4} y2={AXIS_Y + 4} style={{ stroke: C.inkSoft, strokeWidth: 1.5 }} />
        ))}
        {[0, 2, 4, 6, 8, 10].map((v) => (
          <Label key={v} x={xOf(v)} y={AXIS_Y + 18} size={18} color={C.inkSoft}>
            {String(v)}
          </Label>
        ))}
        <Label x={xOf(10) + 24} y={AXIS_Y + 18} size={18} color={C.inkSoft}>
          (점)
        </Label>
        {ROW_Y.map((y, i) => (
          <Label key={y} x={24} y={y} size={18} color={C.inkSoft}>
            {`${i + 1}발`}
          </Label>
        ))}
      </g>

      {/* 평균 */}
      <Fade show={meanLine}>
        <line x1={xOf(MEAN)} x2={xOf(MEAN)} y1={26} y2={AXIS_Y} strokeDasharray="6 5" style={{ stroke: C.data, strokeWidth: 2.5 }} />
        <Label x={xOf(MEAN)} y={13} size={18} weight="bold" color={C.data}>
          평균 7점
        </Label>
      </Fade>

      {/* 편차 화살표와 점 */}
      {SCORES.map((v, i) => {
        const y = ROW_Y[i];
        const d = DEV[i];
        const right = d >= 0;
        return (
          <g key={i}>
            <Arrow from={[xOf(MEAN), y]} to={[xOf(v) - Math.sign(d) * 7, y]} color={devColor(d)} width={3} headSize={9} progress={arrows(i)} />
            <Dot at={[xOf(v), y]} r={6} color={C.ink} opacity={dots(i)} />
            <MathLabel tex={String(d)} x={xOf(v) + (right ? 12 : -12)} y={y} size={20} anchor={right ? "start" : "end"} color={devColor(d)} opacity={devTags(i)} />
          </g>
        );
      })}
      <Fade show={sumZero}>
        <Label x={RX} y={52} size={19} color={C.inkSoft}>
          편차의 합
        </Label>
        <MathLabel tex="0" x={RX} y={84} size={26} />
      </Fade>

      {/* 3. 편차가 내려와 정사각형의 밑변이 된다 */}
      {DEV.map((d, i) => {
        const n = Math.abs(d);
        const p = drop(i);
        const g = grow(i);
        if (p <= 0) return null;
        const a = Math.min(xOf(MEAN), xOf(SCORES[i]));
        const y = lerp(ROW_Y[i], BASE, p);
        const x = lerp(a, SQ_X[i], p);
        return (
          <g key={i}>
            {g < 1 && (
              <>
                {g > 0 && <rect x={SQ_X[i]} y={BASE - n * U * g} width={n * U} height={n * U * g} style={{ fill: alpha(C.function, 0.18), stroke: C.function, strokeWidth: 2 }} />}
                <line x1={x} x2={x + n * U} y1={y} y2={y} strokeLinecap="round" style={{ stroke: p < 1 ? devColor(d) : C.function, strokeWidth: 3 }} />
              </>
            )}
          </g>
        );
      })}

      {/* 칸(다 자란 정사각형 → 고르게 나누기) */}
      {CELLS.map(({ from, to, sq }, j) => {
        if (grow(sq) < 1) return null;
        const m = move(j);
        return (
          <rect
            key={j}
            x={lerp(from[0], to[0], m)}
            y={lerp(from[1], to[1], m)}
            width={U}
            height={U}
            style={{ fill: alpha(C.function, 0.18), stroke: alpha(C.function, 0.25 + 0.35 * grid), strokeWidth: 1.2 }}
          />
        );
      })}
      {DEV.map((d, i) => {
        const n = Math.abs(d);
        return grow(i) >= 1 && oldFrame > 0 ? (
          <rect key={i} x={SQ_X[i]} y={BASE - n * U} width={n * U} height={n * U} style={{ fill: "none", stroke: C.function, strokeWidth: 2, opacity: oldFrame }} />
        ) : null;
      })}
      <Fade show={areaTags}>
        {DEV.map((d, i) => {
          const n = Math.abs(d);
          return (
            <Label key={i} x={SQ_X[i] + (n * U) / 2} y={BASE - n * U - 13} size={19} weight="bold" color={C.function}>
              {String(n * n)}
            </Label>
          );
        })}
      </Fade>
      <Fade show={total}>
        <Label x={RX} y={190} size={19} color={C.ink}>
          넓이의 합 36
        </Label>
      </Fade>

      {/* 4. 고르게 나눈 네 정사각형 */}
      {EVEN_X.map((x) => (
        <rect key={x} x={x} y={BASE - 3 * U} width={3 * U} height={3 * U} style={{ fill: "none", stroke: C.function, strokeWidth: 2.5, opacity: newFrame }} />
      ))}
      <Fade show={share}>
        <MathLabel tex="36 \div 4 = 9" x={RX} y={222} size={22} />
      </Fade>
      <Fade show={variance}>
        <Label x={RX} y={252} size={19} weight="bold" color={C.function}>
          분산 9
        </Label>
      </Fade>

      {/* 5. 한 변 = 표준편차 */}
      <Brace from={[EVEN_X[0] + 3 * U, BASE - 3 * U - 6]} to={[EVEN_X[0], BASE - 3 * U - 6]} color={C.gold} label="3점" labelSize={19} opacity={side} />
      <Fade show={sdTag}>
        <Label x={RX} y={282} size={19} weight="bold" color={C.gold}>
          표준편차 3점
        </Label>
      </Fade>
    </g>
  );
}
