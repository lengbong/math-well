/**
 * 고1 허수단위 i의 까닭 — 반 바퀴를 둘로 나눈 90° 돌리기.
 * 수직선에서 × (−1)은 0을 중심으로 반 바퀴(180°) 돌리기이고, 두 번 하면 한 바퀴라 제자리(1)로 온다.
 * 반 바퀴를 똑같이 둘로 나눠 90°만 돌리면 1은 수직선 밖, 위로 간다 → 그 자리가 i(새 세로줄 위).
 * 90°를 한 번 더 돌리면 −1이니 1 × i × i = −1, 곧 i² = −1.
 * 색은 레슨의 위젯과 같게: × (−1)은 주황(number), × i는 보라(algebra), 화살표는 brand.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Dot, Label, Line, MathLabel, arcPath, lerp, polar, pulse, seg } from "@/anims/kit";
import type { Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, again: 3.2, split: 6.6, twice: 10.4, see: 13.8, end: 17.5 };

export const meta: AnimMeta = {
  title: "1을 반 바퀴 돌리면 −1, 90°만 돌리면 수직선 밖의 i, 90°를 두 번 돌리면 반 바퀴라 i × i = −1이에요",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "화살표가 1을 가리켜요. $-1$을 곱하면 0을 중심으로 반 바퀴 돌아 $-1$로 가요." },
    { at: T.again, caption: "$-1$을 한 번 더 곱하면 반 바퀴를 또 돌아 1로 와요. 그래서 $(-1) \\times (-1) = 1$이에요." },
    { at: T.split, caption: "반 바퀴를 둘로 나눠 90°만 돌리면 화살표가 수직선 밖, 위를 가리켜요. 이 자리를 $i$라고 해요." },
    { at: T.twice, caption: "$i$에서 90°를 한 번 더 돌면 $-1$에 닿아요. 곧 $1 \\times i \\times i = -1$이에요." },
    { at: T.see, caption: "90° 돌리기를 두 번 하면 반 바퀴, 곧 $-1$을 곱한 것과 같아요. 그래서 $i^2 = -1$이에요." },
  ],
  still: T.end,
};

/* ───── 무대 ───── */

/** 원점(0)과 수 1의 길이(= 화살표 길이) */
const O: Pt = [240, 172];
const R = 78;
const X = (v: number) => O[0] + v * R;
/** 반 바퀴 자취는 90° 자취와 나란히 보이도록 세 번째 장면부터 조금 바깥으로 */
const R_OUT = R + 10;
const LABEL_Y = O[1] + 22;
/** 위에 쓰는 식 */
const ROW_Y = 30;

const HALF = Math.PI;
const QUARTER = Math.PI / 2;
/** 아래쪽 반 바퀴 자취에서 비우는 양 끝(라디안) — 그 자리에 −1, 1 눈금 수가 있다 */
const GAP = 0.5;

/** 화살표의 각(반시계 +). 앞 두 장면은 반 바퀴씩, 뒤 장면은 90°씩 */
function angleAt(t: number) {
  if (t < T.split) return HALF * (seg(t, 0.5, 2.3) + seg(t, T.again + 0.4, T.again + 2.2));
  return QUARTER * (seg(t, T.split + 0.7, T.split + 2.0) + seg(t, T.twice + 0.4, T.twice + 1.8));
}

/** 장면 위쪽 식(나타나는 때, 사라지는 때) */
const ROWS: { tex: string; on: number; off: number }[] = [
  { tex: "1 \\times \\textcolor{number}{(-1)} = -1", on: 2.3, off: T.again + 2.3 },
  { tex: "1 \\times \\textcolor{number}{(-1)} \\times \\textcolor{number}{(-1)} = 1", on: T.again + 2.3, off: T.split + 0.1 },
  { tex: "1 \\times \\textcolor{algebra}{i} = \\textcolor{algebra}{i}", on: T.split + 2.9, off: T.twice + 1.9 },
  { tex: "1 \\times \\textcolor{algebra}{i} \\times \\textcolor{algebra}{i} = -1", on: T.twice + 1.9, off: T.see + 2.0 },
  { tex: "\\textcolor{algebra}{i}^{2} = -1", on: T.see + 2.0, off: Infinity },
];

/** 원호 한 조각(p만큼 자란) */
function ArcStroke({ r, from, sweep, p, color, width, opacity = 1, dashed }: { r: number; from: number; sweep: number; p: number; color: string; width: number; opacity?: number; dashed?: boolean }) {
  if (p <= 0.001 || opacity <= 0.001) return null;
  return (
    <path
      d={arcPath(O, r, from, from + sweep * Math.min(1, p))}
      fill="none"
      strokeLinecap="round"
      style={{ stroke: color, strokeWidth: width, opacity, strokeDasharray: dashed ? "7 6" : undefined }}
    />
  );
}

export default function H1ComplexQuarterTurn({ t }: AnimProps) {
  const theta = angleAt(t);
  const tip = polar(O, R, theta);

  // 반 바퀴 자취(주황): 위쪽은 첫 장면, 아래쪽은 둘째 장면
  const half1 = seg(t, 0.5, 2.3);
  // 아래쪽 자취는 ±1 눈금 수를 가리지 않게 양 끝을 GAP만큼 비운다(화살표 끝을 따라 자란다)
  const lowerP = t < T.split ? (theta - HALF - GAP) / (HALF - 2 * GAP) : 1;
  const out = seg(t, T.split + 0.1, T.split + 0.6);
  const upperR = lerp(R, R_OUT, out);
  const upperOp = lerp(1, 0.4, out) + 0.6 * seg(t, T.see + 0.2, T.see + 0.8);
  const lowerOp = 1 - seg(t, T.split + 0.1, T.split + 0.5);
  const halfLabelsOp = 1 - seg(t, T.split + 0.1, T.split + 0.5);

  // 90° 자취(보라)
  const q1 = seg(t, T.split + 0.7, T.split + 2.0);
  const q2 = seg(t, T.twice + 0.4, T.twice + 1.8);
  const glow = pulse(t, T.see + 0.8, 0.8);
  const qWidth = 5 + 2.5 * glow;

  // 새 세로줄과 i
  const axisP = seg(t, T.split + 2.2, T.split + 2.9);
  const ask = seg(t, T.split + 2.0, T.split + 2.3) * (1 - seg(t, T.split + 2.8, T.split + 3.2));
  const nameI = seg(t, T.split + 2.8, T.split + 3.2);
  const iTop = polar(O, R, QUARTER);

  return (
    <g>
      {/* 새 세로줄(보라) — 0을 지나 위아래로 */}
      <Line from={O} to={[O[0], O[1] + 96]} color={C.algebra} width={2} progress={axisP} opacity={0.7} />
      <Arrow from={O} to={[O[0], 64]} color={C.algebra} width={2} headSize={10} progress={axisP} opacity={0.7} />

      {/* 수직선 */}
      <Arrow from={[X(-2.6), O[1]]} to={[X(2.6) + 16, O[1]]} color={C.inkSoft} width={2} headSize={10} />
      {[-2, -1, 0, 1, 2].map((v) => (
        <line key={v} x1={X(v)} x2={X(v)} y1={O[1] - 7} y2={O[1] + 7} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      ))}

      {/* 반 바퀴 자취(주황) */}
      <ArcStroke r={upperR} from={0} sweep={HALF} p={half1} color={C.number} width={4} opacity={Math.min(1, upperOp)} />
      <ArcStroke r={R} from={HALF + GAP} sweep={HALF - 2 * GAP} p={lowerP} color={C.number} width={4} opacity={lowerOp} dashed />

      {/* 90° 자취(보라) */}
      <ArcStroke r={R} from={0} sweep={QUARTER} p={q1} color={C.algebra} width={qWidth} />
      <ArcStroke r={R} from={QUARTER} sweep={QUARTER} p={q2} color={C.algebra} width={qWidth} />

      {/* 눈금 수 */}
      {[-2, -1, 1, 2].map((v) => (
        <MathLabel key={v} tex={String(v)} x={X(v)} y={LABEL_Y} size={20} color={C.inkSoft} valign="middle" />
      ))}
      <MathLabel tex="0" x={X(0) - 9} y={LABEL_Y} size={20} color={C.inkSoft} anchor="end" valign="middle" />

      {/* 돌린 만큼 */}
      <MathLabel tex="\times (-1)" x={O[0]} y={O[1] - R - 22} size={20} color={C.number} opacity={seg(t, 1.3, 1.7) * halfLabelsOp} />
      <MathLabel tex="\times (-1)" x={O[0]} y={O[1] + R + 22} size={20} color={C.number} opacity={seg(t, T.again + 1.2, T.again + 1.6) * halfLabelsOp} />
      <MathLabel tex="\times (-1)" x={130} y={103} size={20} color={C.number} opacity={seg(t, T.see + 0.4, T.see + 0.8)} />
      <MathLabel tex="\times i" x={polar(O, 50, Math.PI * 0.22)[0]} y={polar(O, 50, Math.PI * 0.22)[1]} size={20} color={C.algebra} opacity={seg(t, T.split + 1.9, T.split + 2.3)} />
      <MathLabel tex="\times i" x={polar(O, 50, Math.PI * 0.78)[0]} y={polar(O, 50, Math.PI * 0.78)[1]} size={20} color={C.algebra} opacity={seg(t, T.twice + 1.7, T.twice + 2.1)} />

      {/* i 자리 */}
      {nameI > 0 && <Dot at={iTop} r={5} color={C.algebra} />}
      <Label x={O[0] + 14} y={iTop[1] + 18} size={24} color={C.gold} anchor="start" weight="bold" opacity={ask}>
        ?
      </Label>
      <MathLabel tex="i" x={O[0] + 14} y={iTop[1] + 18} size={26} color={C.algebra} anchor="start" valign="middle" opacity={nameI} />

      {/* 화살표 */}
      <Arrow from={O} to={tip} color={C.brand} width={4} headSize={15} />
      <Dot at={O} r={4} color={C.ink} />

      {/* 위쪽 식 */}
      {ROWS.map((row, i) => {
        const op = seg(t, row.on, row.on + 0.4) * (1 - seg(t, row.off, row.off + 0.4));
        return op > 0.001 ? <MathLabel key={i} tex={row.tex} x={240} y={ROW_Y} size={24} opacity={op} /> : null;
      })}
    </g>
  );
}
