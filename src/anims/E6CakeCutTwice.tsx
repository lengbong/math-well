/**
 * 초6 기초 다지기 분수의 곱셈 — '남은 것의 몇 분의 몇'은 가로 선을 판 전체로 늘려 세면 분자끼리·분모끼리 곱한 값이다(frac-times-frac).
 * 도입의 케이크: 한 판(정사각형)을 세로로 4조각 낸 것 중 3조각(주황)이 남았다. 남은 주황만 가로로 3층으로 잘라 2층(보라)을 먹는다.
 * 가로 선을 판 전체로 늘리면 한 판은 4 × 3 = 12칸, 보라는 3 × 2 = 6칸 → 6/12 = 1/2.
 * '한 판의 2/3'(아래 2층 전체 8칸, 금색 점선)과 견주면 보라는 2칸 적다 — 남은 것의 일부라서 작아진다.
 * 색은 위젯 E6BasicNumCakeCutter와 같다: 이미 없는 부분 = sunken, 남은 케이크 = 주황, 먹은 부분 = 보라(algebra).
 * 크기는 실제 비율: 한 변 204 = 4 × 51 = 3 × 68.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Appear, Brace, C, Fade, Label, MathLabel, alpha, measureTex, mix, r2, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, cut: 2.6, grid: 6.0, compare: 10.6, rule: 13.6, end: 17 };

export const meta: AnimMeta = {
  title: "남은 케이크의 3분의 2를 먹으면, 가로 선을 판 전체로 늘려 셀 때 한 판 12칸 중 6칸이라 분모끼리·분자끼리 곱한 값이에요",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "케이크 한 판을 4조각으로 나눈 것 중 3조각, $\\frac{3}{4}$이 남았어요." },
    { at: T.cut, caption: "남은 주황 부분만 가로로 3층으로 잘라 그중 2층(보라)을 먹어요." },
    { at: T.grid, caption: "가로 선을 판 전체로 늘리면 한 판은 $4 \\times 3 = 12$칸, 보라는 $3 \\times 2 = 6$칸이에요." },
    { at: T.compare, caption: "한 판의 $\\frac{2}{3}$는 아래 2층 8칸이에요. 보라는 그보다 2칸 적어요." },
    { at: T.rule, caption: "분모끼리 곱하면 한 판의 칸 수, 분자끼리 곱하면 먹은 칸 수예요. 먹은 것은 $\\frac{1}{2}$이에요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const X0 = 72;
const Y0 = 40;
const S = 204;
const COL = S / 4; // 세로로 4조각
const ROW = S / 3; // 가로로 3층
const KEEP = COL * 3; // 남은 3조각

/** 오른쪽 식(가운데 x). 첫 줄은 처음 분수 자리를 그대로 두고 '의 2/3'이 뒤에 붙는다 */
const FX = 384;
const LINE_A = "\\frac{3}{4}\\text{의}\\ \\frac{2}{3}";
const AX = FX - measureTex(LINE_A, 24).width / 2;

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

export default function E6CakeCutTwice({ t }: AnimProps) {
  const eat = seg(t, 3.7, 4.4);
  const ext = seg(t, 6.2, 6.8);
  const braces = seg(t, 6.9, 7.3);
  const compare = seg(t, 10.8, 11.2) * (1 - seg(t, 13.8, 14.2));
  const gap = seg(t, 11.2, 11.6) * (1 - seg(t, 13.8, 14.2));
  const lineD = seg(t, 11.7, 12.1) * (1 - seg(t, 13.8, 14.2));
  return (
    <g>
      {/* 한 판: 이미 없는 부분(회색) 위에 남은 주황, 그 아래쪽에 먹은 보라 */}
      <rect x={X0} y={Y0} width={S} height={S} rx={6} style={{ fill: C.sunken }} />
      <rect x={X0} y={Y0} width={KEEP} height={S} style={{ fill: mix(C.number, C.numberSoft, eat) }} />
      {eat > 0.001 && <rect x={X0} y={r2(Y0 + S - 2 * ROW * eat)} width={KEEP} height={r2(2 * ROW * eat)} style={{ fill: C.algebra }} />}

      {/* 한 판의 2/3 = 아래 2층 전체 — 이미 없는 2칸을 금색으로 */}
      <Fade show={gap}>
        <rect x={X0 + KEEP} y={Y0 + ROW} width={COL} height={2 * ROW} style={{ fill: alpha(C.gold, 0.35) }} />
      </Fade>

      {/* 세로로 자른 선 */}
      {range(3).map((k) => {
        const x = X0 + COL * (k + 1);
        return <line key={`v${k}`} x1={x} x2={x} y1={Y0} y2={Y0 + S} style={{ stroke: C.surface, strokeWidth: 2.5 }} />;
      })}
      {/* 남은 주황만 가로로 3층 */}
      {range(2).map((k) => {
        const p = stagger(t, 2.8, 0.2, 0.5, k);
        if (p <= 0.001) return null;
        const y = Y0 + ROW * (k + 1);
        return <line key={`h${k}`} x1={X0} x2={r2(X0 + KEEP * p)} y1={y} y2={y} style={{ stroke: C.surface, strokeWidth: 2.5 }} />;
      })}
      {/* 가로 선을 판 전체로 늘리기 */}
      {ext > 0.001 &&
        range(2).map((k) => {
          const y = Y0 + ROW * (k + 1);
          return <line key={`e${k}`} x1={X0 + KEEP} x2={r2(X0 + KEEP + COL * ext)} y1={y} y2={y} strokeDasharray="5 4" style={{ stroke: C.inkFaint, strokeWidth: 2 }} />;
        })}
      <rect x={X0} y={Y0} width={S} height={S} rx={6} style={{ fill: "none", stroke: C.ink, strokeWidth: 2 }} />

      {/* 보라 칸 세기 */}
      {range(6).map((i) => {
        const r = 1 + Math.floor(i / 3);
        const c = i % 3;
        return (
          <Fade key={`n${i}`} show={stagger(t, 7.4, 0.15, 0.3, i)}>
            <Label x={X0 + COL * (c + 0.5)} y={Y0 + ROW * (r + 0.5)} size={20} weight="bold" color={C.surface} halo={false}>
              {i + 1}
            </Label>
          </Fade>
        );
      })}

      <Fade show={braces}>
        <Brace from={[X0, Y0 + S + 6]} to={[X0 + S, Y0 + S + 6]} depth={9} label="4조각" labelSize={18} labelColor={C.ink} />
        <Brace from={[X0 - 6, Y0]} to={[X0 - 6, Y0 + S]} depth={9} label="3층" labelSize={18} labelColor={C.ink} />
      </Fade>

      <Fade show={compare}>
        <rect x={X0 + 2} y={Y0 + ROW + 2} width={S - 4} height={2 * ROW - 4} rx={4} strokeDasharray="7 5" style={{ fill: "none", stroke: C.gold, strokeWidth: 3.5 }} />
      </Fade>

      {/* 식 */}
      <Label x={FX} y={26} size={18} color={C.inkSoft}>
        남은 케이크
      </Label>
      <MathLabel tex="\frac{3}{4}" x={AX} y={70} size={24} anchor="start" opacity={1 - seg(t, 4.5, 4.9)} />
      <Fade show={seg(t, 4.5, 4.9)}>
        <MathLabel tex={LINE_A} x={AX} y={70} size={24} anchor="start" />
      </Fade>
      <Appear p={seg(t, 8.5, 8.9)} dx={-8} dy={0}>
        <MathLabel tex="= \frac{\textcolor{algebra}{3 \times 2}}{4 \times 3}" x={FX} y={140} size={24} />
      </Appear>
      <Appear p={seg(t, 9.0, 9.4)} dx={-8} dy={0}>
        <MathLabel tex="= \frac{\textcolor{algebra}{6}}{12}" x={FX - 30} y={210} size={24} />
      </Appear>
      <Appear p={seg(t, 14.3, 14.7)} dx={-8} dy={0}>
        <MathLabel tex="= \frac{1}{2}" x={FX + 30} y={210} size={24} />
      </Appear>
      <Fade show={lineD}>
        <MathLabel tex="\frac{\textcolor{algebra}{6}}{12} < \frac{\textcolor{gold}{8}}{12} = \frac{2}{3}" x={FX} y={272} size={22} />
      </Fade>
    </g>
  );
}
