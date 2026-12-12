/**
 * 중3 제곱근과 근의 공식 — 제곱근을 이용한 풀이(square-root-solve).
 * x²은 수직선에서 0부터 x까지를 한 변으로 하는 정사각형의 넓이다. 넓이가 9인 자리는 3과 −3, 두 곳.
 * (x + 2)²은 −2부터 x까지가 한 변이라 그림이 왼쪽으로 2만큼 옮겨진다 → x + 2 = ±3, x = 1 또는 x = −5.
 * 넓이를 4, 0으로 줄이면 두 해가 −2로 모여 하나(중근)가 되고, 넓이는 0보다 작아질 수 없으니 (x + 2)² = −4는 해가 없다.
 * 정리: (x + p)² = q (q > 0)이면 x = −p ± √q.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dim, Dot, Line, MathLabel, NumberLine, lerp, numberLine, pulse, r2, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, shift: 3.8, shrink: 7.6, none: 12.2, rule: 15.8, end: 19.5 };

export const meta: AnimMeta = {
  title: "넓이가 q인 정사각형은 가운데의 양쪽에 하나씩 — 그래서 해가 ±로 두 개예요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "$x^2$은 $0$에서 $x$까지를 한 변으로 하는 정사각형의 넓이예요. 넓이가 $9$인 곳은 $3$과 $-3$이에요." },
    { at: T.shift, caption: "$(x + 2)^2$은 $-2$에서 $x$까지가 한 변이에요. 그림이 왼쪽으로 $2$만큼 옮겨져 $x = 1$, $x = -5$예요." },
    { at: T.shrink, caption: "넓이를 $4$, $0$으로 줄이면 두 해가 $-2$로 다가와요. 넓이가 $0$이면 두 해가 겹쳐 중근이에요." },
    { at: T.none, caption: "$x$를 어디로 옮겨도 정사각형의 넓이는 $0$보다 작아지지 않아요. $(x + 2)^2 = -4$는 해가 없어요." },
    { at: T.rule, caption: "넓이가 $q$이면 $-p$에서 양쪽으로 $\\sqrt{q}$만큼 간 두 곳이 해예요. $x = -p \\pm \\sqrt{q}$" },
  ],
  still: T.end,
};

/* ───── 수직선과 정사각형 ───── */

const NL = numberLine({ min: -6.5, max: 3.5, x0: 26, x1: 446, y: 236 });
const U = NL.unit;
const ROW1 = 30;
const ROW2 = 68;
const MID = 240;

/** 수직선 위 [a, b] 구간을 밑변으로 하는 정사각형(위로) */
function Square({ a, b, op = 1 }: { a: number; b: number; op?: number }) {
  const lo = Math.min(a, b);
  const side = Math.abs(b - a);
  if (side * U < 0.5) return null;
  return (
    <rect
      x={r2(NL.X(lo))}
      y={r2(NL.y - side * U)}
      width={r2(side * U)}
      height={r2(side * U)}
      opacity={op}
      style={{ fill: C.algebraSoft, stroke: C.algebra, strokeWidth: 2 }}
    />
  );
}

type Row = { at: number; tex: string | null };

/** 한 줄의 식이 차례로 바뀐다(앞의 것이 사라진 뒤 다음 것이 나타난다) */
function RowSeq({ items, t, y, size, color }: { items: Row[]; t: number; y: number; size: number; color: string }) {
  return (
    <g>
      {items.map((it, i) => {
        if (!it.tex) return null;
        const inP = it.at <= 0 ? 1 : seg(t, it.at + 0.15, it.at + 0.4);
        const next = items[i + 1];
        const op = inP * (next ? 1 - seg(t, next.at, next.at + 0.2) : 1);
        return op > 0.001 ? <MathLabel key={i} tex={it.tex} x={MID} y={y} size={size} color={color} opacity={op} /> : null;
      })}
    </g>
  );
}

const ROW1_ITEMS: Row[] = [
  { at: 0, tex: "x^2 = 9" },
  { at: 3.95, tex: "(x + 2)^2 = 9" },
  { at: 8.7, tex: "(x + 2)^2 = 4" },
  { at: 10.8, tex: "(x + 2)^2 = 0" },
  { at: 12.3, tex: "(x + 2)^2 = -4" },
  { at: 16.0, tex: "(x + p)^2 = q \\;\\;(q > 0)" },
];

const ROW2_ITEMS: Row[] = [
  { at: 1.6, tex: "x = 3 \\;\\text{또는}\\; x = -3" },
  { at: 3.95, tex: null },
  { at: 5.6, tex: "x + 2 = \\pm 3 \\;\\Rightarrow\\; x = 1 \\;\\text{또는}\\; x = -5" },
  { at: 8.7, tex: "x + 2 = \\pm 2 \\;\\Rightarrow\\; x = 0 \\;\\text{또는}\\; x = -4" },
  { at: 10.8, tex: "x + 2 = 0 \\;\\Rightarrow\\; x = -2 \\;(\\text{중근})" },
  { at: 12.3, tex: null },
  { at: 15.1, tex: "\\text{해가 없어요}" },
  { at: 16.0, tex: null },
  { at: 16.9, tex: "x = -p \\pm \\sqrt{q}" },
];

export default function M3RootSquaresOnLine({ t }: AnimProps) {
  /* 1. x² = 9: 오른쪽 정사각형을 왼쪽으로 뒤집기 */
  const flip = seg(t, 0.3, 1.6);
  const k = lerp(1, -1, flip);
  const leftArea = seg(t, 1.3, 1.6);
  const leftRoot = seg(t, 1.5, 1.8);
  const dims = seg(t, 1.9, 2.3) * (1 - seg(t, 7.7, 7.95));

  /* 2. (x + 2)² = 9: 왼쪽으로 2만큼 */
  const c = lerp(0, -2, seg(t, 4.2, 5.6));
  const centerLabel = seg(t, 5.5, 5.8);

  /* 3. 넓이 줄이기: 9 → 4 → 0 */
  const s3 = lerp(3, 2, seg(t, 7.9, 8.7));
  const s2 = lerp(s3, 0, seg(t, 9.9, 10.8));
  const double = seg(t, 11.0, 11.3) * (1 - seg(t, 12.3, 12.5));

  /* 4. 넓이가 음수인 정사각형은 없다: x를 움직여 보기 */
  // x가 −2의 오른쪽 → 왼쪽으로 갔다가 x = −3.5에 멈춘다 — 왼쪽에서도 넓이는 (−1.5)² = 2.25로 양수
  const probeOn = seg(t, 12.6, 12.8) * (1 - seg(t, 15.85, 16.05));
  const d = 3.2 * seg(t, 12.8, 13.6) - 6.4 * seg(t, 13.7, 14.9) + 1.7 * seg(t, 14.95, 15.3);
  const probeArea = seg(t, 15.25, 15.5);

  /* 5. 다시 넓이 9, 그리고 문자로 */
  const regrow = seg(t, 16.0, 16.8);
  const general = seg(t, 16.9, 17.3);
  const hit = pulse(t, 17.6, 1.1);

  // 정사각형의 한 변(가운데에서 해까지)
  const s = t < T.rule ? s2 : 3 * regrow;
  const squaresOn = t < T.none || t >= T.rule;
  const rootsOn = t < T.rule ? 1 - seg(t, 12.3, 12.5) : seg(t, 16.0, 16.25);

  const area9 = 1 - seg(t, 8.7, 8.9);
  const area4 = seg(t, 8.7, 8.9) * (1 - seg(t, 9.9, 10.1));
  const areaQ = t >= T.rule ? seg(t, 16.8, 17.1) : 0;
  const areaLabel = (v: string, p: number) =>
    p > 0.001 && s > 0.8 ? (
      <g key={v} opacity={p}>
        <MathLabel tex={v} x={NL.X(c + s / 2)} y={NL.y - (s * U) / 2 - 6} size={22} color={C.algebra} />
        {leftArea > 0 && <MathLabel tex={v} x={NL.X(c - s / 2)} y={NL.y - (s * U) / 2 - 6} size={22} color={C.algebra} opacity={leftArea} />}
      </g>
    ) : null;

  const yDim = NL.y - 18;

  return (
    <g>
      <RowSeq items={ROW1_ITEMS} t={t} y={ROW1} size={24} color={C.ink} />
      <RowSeq items={ROW2_ITEMS} t={t} y={ROW2} size={22} color={C.inkSoft} />
      {hit > 0 && <MathLabel tex="x = -p \pm \sqrt{q}" x={MID} y={ROW2} size={22} color={C.gold} opacity={hit} />}

      {/* 정사각형: 오른쪽, 그리고 뒤집혀 생긴 왼쪽 */}
      {squaresOn && (
        <g>
          <Square a={c} b={c + s} />
          {flip > 0 && <Square a={c} b={c + k * s} op={flip < 1 ? 0.85 : 1} />}
          {areaLabel("9", area9)}
          {areaLabel("4", area4)}
          {areaLabel("q", areaQ)}
        </g>
      )}

      {/* 넓이가 음수가 될 수 있을까: x를 움직이면 정사각형도 따라 바뀐다 */}
      {probeOn > 0 && (
        <g opacity={probeOn}>
          <Square a={-2} b={-2 + d} />
          {probeArea > 0 && (
            <MathLabel tex="2.25" x={NL.X(-2.75)} y={NL.y - 0.75 * U} size={20} color={C.algebra} halo={C.algebraSoft} opacity={probeArea} />
          )}
        </g>
      )}

      <NumberLine line={NL} />

      {/* 가운데: 괄호 안이 0인 곳 */}
      <Line from={[NL.X(c), NL.y - 13]} to={[NL.X(c), NL.y + 7]} color={C.gold} width={3.5} />
      {centerLabel > 0 && (
        <g>
          <MathLabel tex="x + 2 = 0" x={NL.X(c)} y={NL.y + 46} size={20} color={C.gold} opacity={centerLabel * (1 - general)} />
          {general > 0 && <MathLabel tex="-p" x={NL.X(c)} y={NL.y + 46} size={20} color={C.gold} opacity={general} />}
        </g>
      )}

      {/* 가운데에서 해까지의 거리 */}
      {dims > 0.001 && (
        <g opacity={dims}>
          <Dim from={[NL.X(c), yDim]} to={[NL.X(c + s), yDim]} tex="3" size={20} color={C.inkSoft} />
          <Dim from={[NL.X(c - s), yDim]} to={[NL.X(c), yDim]} tex="3" size={20} color={C.inkSoft} />
        </g>
      )}
      {general > 0.001 && (
        <g opacity={general}>
          <Dim from={[NL.X(c), yDim]} to={[NL.X(c + s), yDim]} tex="\sqrt{q}" size={20} color={C.inkSoft} />
          <Dim from={[NL.X(c - s), yDim]} to={[NL.X(c), yDim]} tex="\sqrt{q}" size={20} color={C.inkSoft} />
        </g>
      )}

      {/* 해 */}
      {rootsOn > 0.001 && (
        <g opacity={rootsOn}>
          <Dot at={[NL.X(c + s), NL.y]} r={6.5} color={C.ink} />
          {leftRoot > 0 && <Dot at={[NL.X(c - s), NL.y]} r={6.5} color={C.ink} opacity={leftRoot} />}
        </g>
      )}
      {double > 0 && <MathLabel tex="\text{중근}" x={NL.X(-2)} y={NL.y - 28} size={20} color={C.gold} opacity={double} />}

      {/* 움직이는 x */}
      {probeOn > 0 && (
        <g opacity={probeOn}>
          <Dot at={[NL.X(-2 + d), NL.y]} r={6.5} color={C.function} />
          <MathLabel tex="x" x={NL.X(-2 + d) + (d >= 0 ? 12 : -12)} y={NL.y - 18} size={20} anchor={d >= 0 ? "start" : "end"} color={C.function} />
        </g>
      )}
    </g>
  );
}
