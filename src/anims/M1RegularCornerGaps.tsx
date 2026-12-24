/**
 * 중1 다면체와 정다면체 — 정다면체는 왜 다섯 가지뿐일까(only-five, 퍼즐 다음·"가능한 조합은 다섯 가지" 바로 앞).
 * 같은 정다각형을 한 점에 3장부터 한 장씩 부채처럼 펼쳐 모은다. 모인 각의 합이 360°보다 작으면 초록 틈이 남아
 * 접어 올릴 수 있고, 딱 360°이면 평평하게 깔리고, 넘으면 빨갛게 겹친다 — 위젯(RegularPolyhedronVertex)의 '틈'·'겹침'과 같은 색.
 * 정삼각형 3·4·5장, 정사각형 3장, 정오각형 3장만 틈이 남는다 → 오른쪽 표의 초록 칸 다섯 개 = 정다면체 다섯 가지.
 * 다각형은 위젯처럼 초록(geometry)·파랑(function)을 번갈아 칠한다. 모양마다 그림 크기만 다르다(각이 중요하다).
 * 틈·겹침 부채꼴은 반지름을 변의 0.8배로 잡아 정확히 그 자리에만 놓인다: 볼록다각형은 꼭짓점의 두 변 사이에만 있고,
 * 꼭짓점에서 변의 길이보다 가까운 점은 두 변 사이라면 모두 다각형 안이다.
 * 펼칠 때마다 틈(또는 겹침)의 가운데가 늘 아래를 향하도록 전체가 함께 돈다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Label, MathLabel, alpha, arcPath, pathOf, polar, r2, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { tri: 0, six: 4, sq: 7, pent: 10.5, hex: 14, five: 17, end: 20 };

export const meta: AnimMeta = {
  title: "같은 정다각형을 한 점에 모아 각의 합을 재 보면, 360°보다 작아 틈이 남는 조합은 다섯 가지뿐이에요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.tri, caption: "정삼각형을 한 점에 3장, 4장, 5장 모아요. 각의 합이 $360^\\circ$보다 작아 초록 틈이 남아요." },
    { at: T.six, caption: "6장이면 딱 $360^\\circ$라 틈이 없어요. 평평하게 깔려서 꼭짓점이 솟을 수 없어요." },
    { at: T.sq, caption: "정사각형은 3장이면 $270^\\circ$로 틈이 남고, 4장이면 $360^\\circ$라 평평해요." },
    { at: T.pent, caption: "정오각형은 3장이면 $324^\\circ$로 틈이 남아요. 4장이면 $432^\\circ$라 겹쳐요." },
    { at: T.hex, caption: "정육각형은 3장만 모아도 $360^\\circ$예요. 정칠각형부터는 3장만으로도 넘쳐요." },
    { at: T.five, caption: "틈이 남는 초록 칸은 다섯 개뿐이에요. 그래서 정다면체도 다섯 가지예요." },
  ],
  still: T.end,
};

/* ───── 그림 자리 ───── */

const DEG = Math.PI / 180;
/** 다각형을 모으는 점 */
const O: Pt = [140, 150];
/** 아래 글(틈·평평·겹침)의 높이 */
const NOTE_Y = 280;

/**
 * 모양마다: 변의 수, 한 내각(°), 그림의 변 길이(모은 모양이 반지름 100 안팎에 들게),
 * 4장째부터 한 장씩 펼치는 시각, 나타나는 시각, 사라지기 시작하는 시각
 */
interface Kind {
  n: number;
  a: number;
  s: number;
  fans: readonly (readonly [number, number])[];
  show: readonly [number, number];
  hide: number;
}
const KINDS: readonly Kind[] = [
  { n: 3, a: 60, s: 100, fans: [[0.6, 1.4], [2.0, 2.8], [4.3, 5.1]], show: [-0.6, -0.1], hide: 7.0 },
  { n: 4, a: 90, s: 70, fans: [[8.6, 9.4]], show: [7.3, 7.8], hide: 10.5 },
  { n: 5, a: 108, s: 62, fans: [[12.1, 12.9]], show: [10.8, 11.3], hide: 14.0 },
  { n: 6, a: 120, s: 50, fans: [], show: [14.3, 14.8], hide: 17.0 },
];

/** 오른쪽 표: 줄(정삼각형·정사각형·정오각형·정육각형·정칠각형)과 칸(3장·4장·5장·6장) */
const ROW_Y = [86, 122, 158, 194, 230];
const COL_X = [336, 376, 416, 456];
const ICON_X = 292;
const CELL_W = 36;
const CELL_H = 28;
/** 정칠각형 줄의 '> 360' 칸이 나타나는 시각 */
const HEPT_AT = 15.6;

/** 마지막 장면: 틈이 남는 다섯 조합(표의 줄·칸)과 그 정다면체 */
const SOLIDS = [
  { row: 0, k: 3, name: "정사면체" },
  { row: 0, k: 4, name: "정팔면체" },
  { row: 0, k: 5, name: "정이십면체" },
  { row: 1, k: 3, name: "정육면체" },
  { row: 2, k: 3, name: "정십이면체" },
] as const;
const nameIn = (t: number, i: number) => stagger(t, 17.5, 0.3, 0.45, i);

/* ───── 도형 ───── */

/** 꼭짓점 하나가 O에 있고 O에서 나가는 두 변이 start°, start + a° 쪽인 정n각형(변 s) */
function cornerPolygon(n: number, s: number, start: number): Pt[] {
  const a = 180 - 360 / n;
  const R = s / (2 * Math.sin(Math.PI / n));
  const c = polar(O, R, (start + a / 2) * DEG);
  return Array.from({ length: n }, (_, m) => polar(c, R, (start + a / 2 + 180 + (360 * m) / n) * DEG));
}

/** 표의 작은 아이콘: 가운데 c, 반지름 r, 꼭짓점 하나가 위로(정사각형만 변이 위로) */
function icon(c: Pt, r: number, n: number): Pt[] {
  const top = n === 4 ? 45 : 90;
  return Array.from({ length: n }, (_, m) => polar(c, r, (top + (360 * m) / n) * DEG));
}

/* ───── 움직임 ───── */

/** 모양 K가 보이는 정도 */
const kindOp = (K: Kind, t: number) => seg(t, K.show[0], K.show[1]) * (1 - seg(t, K.hide, K.hide + 0.4));
/** 지금 모은 장수(펼치는 동안은 소수) */
const countOf = (K: Kind, t: number) => 3 + K.fans.reduce((sum, [a, b]) => sum + seg(t, a, b), 0);
/** k장일 때의 글(합·틈)이 보이는 정도: 펼치기를 마칠 무렵 나타나 다음 장을 펼치기 시작하면 사라진다 */
function countWeight(K: Kind, k: number, t: number): number {
  const i = k - 3;
  const on = i === 0 ? 1 : seg(t, K.fans[i - 1][1] - 0.2, K.fans[i - 1][1] + 0.1);
  const next = K.fans[i];
  const off = next ? 1 - seg(t, next[0], next[0] + 0.2) : 1;
  return on * off;
}
/** 표의 칸(모양 K, k장)이 나타나는 정도 */
function cellIn(K: Kind, k: number, t: number): number {
  const at = k === 3 ? K.show[1] : K.fans[k - 4][1];
  return at < 0 ? 1 : seg(t, at, at + 0.4);
}

const op = (x: number) => (x < 0.99 ? r2(x) : undefined);
const FILLS = [C.geometry, C.function];

export default function M1RegularCornerGaps({ t }: AnimProps) {
  return (
    <g>
      {KINDS.map((K, ki) => (
        <Cluster key={`c${ki}`} K={K} t={t} />
      ))}

      {/* 표 */}
      <Label x={(COL_X[0] + COL_X[3]) / 2} y={20} size={18} color={C.inkSoft}>
        한 점에 모인 각의 합
      </Label>
      {COL_X.map((x, i) => (
        <Label key={`h${i}`} x={x} y={52} size={18} color={C.inkSoft}>
          {`${i + 3}장`}
        </Label>
      ))}
      <line x1={ICON_X - 16} y1={68} x2={COL_X[3] + 20} y2={68} style={{ stroke: C.line, strokeWidth: 1.5 }} />
      {ROW_Y.map((y, row) => (
        <path
          key={`i${row}`}
          d={pathOf(icon([ICON_X, y + 1], 13, row + 3), true)}
          strokeLinejoin="round"
          style={{ fill: alpha(C.geometry, 0.25), stroke: C.geometry, strokeWidth: 1.8 }}
        />
      ))}
      {KINDS.map((K, row) =>
        Array.from({ length: K.fans.length + 1 }, (_, i) => {
          const k = 3 + i;
          const sum = k * K.a;
          const good = sum < 360;
          const p = cellIn(K, k, t);
          if (!(p > 0.001)) return null;
          const x = COL_X[i];
          const y = ROW_Y[row];
          return (
            <g key={`v${row}-${k}`} opacity={op(p)}>
              <rect
                x={x - CELL_W / 2}
                y={y - CELL_H / 2}
                width={CELL_W}
                height={CELL_H}
                rx={6}
                style={{ fill: good ? C.goodSoft : C.badSoft, stroke: good ? C.good : C.bad, strokeWidth: 1.2 }}
              />
              <Label x={x} y={y} size={18} color={good ? C.good : C.bad} halo={false}>
                {sum}
              </Label>
            </g>
          );
        }),
      )}
      {/* 정칠각형: 한 각이 128° 남짓이라 3장만으로도 360°를 넘는다 */}
      <g opacity={op(seg(t, HEPT_AT, HEPT_AT + 0.4))}>
        <rect
          x={COL_X[0] - 22}
          y={ROW_Y[4] - CELL_H / 2}
          width={56}
          height={CELL_H}
          rx={6}
          style={{ fill: C.badSoft, stroke: C.bad, strokeWidth: 1.2 }}
        />
        <MathLabel tex=">360" x={COL_X[0] + 6} y={ROW_Y[4]} size={18} color={C.bad} valign="middle" halo={false} />
      </g>

      {/* 마지막: 틈이 남는 다섯 칸과 그 정다면체 */}
      {SOLIDS.map((s, i) => {
        const p = nameIn(t, i);
        if (!(p > 0.001)) return null;
        const x = COL_X[s.k - 3];
        const y = ROW_Y[s.row];
        const ny = 66 + 40 * i;
        return (
          <g key={`s${i}`} opacity={op(p)}>
            <rect
              x={x - CELL_W / 2 - 2}
              y={y - CELL_H / 2 - 3}
              width={CELL_W + 4}
              height={CELL_H + 6}
              rx={8}
              fill="none"
              style={{ stroke: C.good, strokeWidth: 2.5 }}
            />
            <path
              d={pathOf(icon([46, ny + 1], 13, s.row + 3), true)}
              strokeLinejoin="round"
              style={{ fill: alpha(C.geometry, 0.25), stroke: C.geometry, strokeWidth: 1.8 }}
            />
            <MathLabel tex={`\\times ${s.k}`} x={68} y={ny} size={20} color={C.inkSoft} anchor="start" valign="middle" />
            <Label x={112} y={ny} size={20} anchor="start">
              {s.name}
            </Label>
          </g>
        );
      })}
    </g>
  );
}

/** 한 점에 모은 정다각형들과 틈·겹침, 위의 각의 합과 아래 글 */
function Cluster({ K, t }: { K: Kind; t: number }) {
  const show = kindOp(K, t);
  if (!(show > 0.001)) return null;
  const kf = countOf(K, t);
  const total = kf * K.a;
  const theta0 = 90 - total / 2;
  const count = Math.ceil(kf - 1e-6);
  const rw = 0.8 * K.s;
  const polys = Array.from({ length: count }, (_, j) => cornerPolygon(K.n, K.s, theta0 + Math.min(j, kf - 1) * K.a));
  const counts = Array.from({ length: K.fans.length + 1 }, (_, i) => 3 + i);

  return (
    <g opacity={op(show)}>
      {polys.map((P, j) => (
        <path
          key={`p${j}`}
          d={pathOf(P, true)}
          strokeLinejoin="round"
          style={{ fill: alpha(FILLS[j % 2], 0.3), stroke: FILLS[j % 2], strokeWidth: 2 }}
        />
      ))}
      {total < 359.5 && (
        <path
          d={arcPath(O, rw, (theta0 + total) * DEG, (theta0 + 360) * DEG, true)}
          strokeLinejoin="round"
          style={{ fill: alpha(C.good, 0.25), stroke: C.good, strokeWidth: 1.5 }}
        />
      )}
      {total > 360.5 && (
        <path
          d={arcPath(O, rw, (theta0 + 360) * DEG, (theta0 + total) * DEG, true)}
          strokeLinejoin="round"
          style={{ fill: alpha(C.bad, 0.35), stroke: C.bad, strokeWidth: 1.5 }}
        />
      )}
      <circle cx={O[0]} cy={O[1]} r={4} style={{ fill: C.ink }} />

      {counts.map((k) => {
        const w = countWeight(K, k, t);
        if (!(w > 0.001)) return null;
        const d = 360 - k * K.a;
        return (
          <g key={`l${k}`} opacity={op(w)}>
            <MathLabel tex={`${K.a}^\\circ \\times ${k} = ${k * K.a}^\\circ`} x={O[0]} y={24} size={22} />
            {d > 0 && <MathLabel tex={`\\text{틈 }${d}^\\circ`} x={O[0]} y={NOTE_Y} size={20} color={C.good} valign="middle" />}
            {d === 0 && (
              <Label x={O[0]} y={NOTE_Y} size={20} color={C.bad}>
                평평해요
              </Label>
            )}
            {d < 0 && <MathLabel tex={`\\text{겹침 }${-d}^\\circ`} x={O[0]} y={NOTE_Y} size={20} color={C.bad} valign="middle" />}
          </g>
        );
      })}
    </g>
  );
}
