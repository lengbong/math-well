/**
 * 중2 평행선과 선분의 길이의 비 — 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다). 가로 평행선이 두 선을 같은 비로 자르는 모양 셋.
 * - view "triangle": 삼각형 ABC와 변 BC에 평행한 선분. - "trapezoid": AD와 BC가 평행한 사다리꼴 ABCD와 BC에 평행한 선분.
 * - "lines": 평행한 세 직선과 두 직선. 두 직선 위의 길이를 한 자로 그린다(left · right 두 도막의 길이).
 * 자르는 자리는 left의 비로 정하고, 밑변은 base를 늘 같은 너비로 그린다. 적는 말은 *Label(물음표·x는 묻는 것).
 * 풀이가 쓰는 것(중선, 대각선 AC, 전체 길이 AB)은 그리지 않는다.
 * 쓰는 문제: m2-parallel-line-ratio why-similar.2 · three-lines-x · trapezoid, m2-midpoint-centroid parallel-through-g.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dim, Dot, Line, MathLabel, dist, lerpPoint, mid, pts, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "한 변에 평행한 선이 두 변을 자르는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 238],
};

type Pair<T> = readonly [T, T];

interface Params {
  view?: "triangle" | "trapezoid" | "lines";
  /** 왼쪽 선의 위 · 아래 도막(비 또는 길이), "lines"의 오른쪽 선의 두 도막 */
  left?: Pair<number>;
  right?: Pair<number>;
  /** 두 도막에 적을 말 */
  leftLabel?: Pair<string>;
  rightLabel?: Pair<string>;
  /** 사다리꼴의 윗변 ÷ 아랫변 */
  top?: number;
  topLabel?: string;
  baseLabel?: string;
  /** 자르는 선분에 적을 말과 두 끝 점의 이름 */
  cutLabel?: string;
  names?: Pair<string>;
  /** 삼각형의 무게중심 G를 찍는다 */
  g?: boolean;
}

const TOP = 34;
const FLOOR = 188;
const BASE: Pair<Pt> = [[46, FLOOR], [314, FLOOR]];
const GIVEN = C.geometry; // 주어진 것
const ASK = C.brand; // 묻는 것
const asked = (s?: string) => s === "?" || s === "x";
const pairOf = (v: unknown, or: Pair<number>): Pair<number> => (Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === "number" && n > 0 && n < 1000) ? [v[0], v[1]] : or);

/** 점 이름 */
function Name({ at, dx, dy, children }: { at: Pt; dx: number; dy: number; children: string }) {
  return <MathLabel tex={children} x={at[0] + dx} y={at[1] + dy} size={21} valign="middle" />;
}

/** 선분 pq 한가운데 옆에 적는 길이. side -1은 왼쪽, 1은 오른쪽 */
function Beside({ p, q, side, text }: { p: Pt; q: Pt; side: 1 | -1; text?: string }) {
  if (!text) return null;
  const m = mid(p, q);
  const d = dist(p, q);
  const n: Pt = [Math.abs(q[1] - p[1]) / d, (Math.sign(q[1] - p[1]) * (p[0] - q[0])) / d]; // 오른쪽을 보는 수직 방향
  const off = /[①②]/.test(text) ? 20 : 17;
  return <MathLabel tex={text} x={m[0] + side * n[0] * off} y={m[1] + side * n[1] * off} size={asked(text) ? 24 : 20} valign="middle" color={asked(text) ? ASK : GIVEN} />;
}

/** 자르는 선분: 묻는 길이면 brand 색과 물음표 치수선 */
function Cut({ d, e, label }: { d: Pt; e: Pt; label?: string }) {
  const color = asked(label) ? ASK : C.ink;
  return (
    <g>
      <Line from={d} to={e} color={color} width={3} />
      {label && <Dim from={d} to={e} offset={22} label={label} size={asked(label) ? 24 : 20} color={asked(label) ? ASK : GIVEN} />}
    </g>
  );
}

function ThreeLines({ left, right, leftLabel, rightLabel }: { left: Pair<number>; right: Pair<number>; leftLabel?: Pair<string>; rightLabel?: Pair<string> }) {
  const h = 128;
  const sum = [left[0] + left[1], right[0] + right[1]] as const;
  const s = (h * 1.06) / Math.min(...sum); // 1의 화면 길이 — 짧은 쪽도 조금은 기울게
  const run = sum.map((n) => Math.min(190, Math.sqrt((n * s) ** 2 - h ** 2)));
  const y0 = 54;
  const yOf = [y0, y0 + (h * left[0]) / sum[0], y0 + h];
  const gap = 66;
  const x0 = (360 - run[0] - gap - run[1]) / 2;
  const cross = (x: number, dx: number) => yOf.map((y): Pt => [x + (dx * (y - y0)) / h, y]);
  const L = cross(x0 + run[0], -run[0]);
  const R = cross(x0 + run[0] + gap, run[1]);
  const over = (P: Pt[]): Pair<Pt> => [lerpPoint(P[0], P[2], -20 / dist(P[0], P[2])), lerpPoint(P[0], P[2], 1 + 20 / dist(P[0], P[2]))];
  return (
    <g>
      {yOf.map((y) => (
        <Line key={y} from={[12, y]} to={[348, y]} color={C.ink} width={2.2} />
      ))}
      {[L, R].map((P, i) => (
        <g key={i}>
          <Line from={over(P)[0]} to={over(P)[1]} color={C.ink} width={2.2} />
          {[0, 1].map((k) => (
            <Line key={k} from={P[k]} to={P[k + 1]} color={asked((i ? rightLabel : leftLabel)?.[k]) ? ASK : GIVEN} width={3.4} />
          ))}
          {P.map((p, k) => (
            <Dot key={k} at={p} r={4.5} />
          ))}
        </g>
      ))}
      <Beside p={L[0]} q={L[1]} side={-1} text={leftLabel?.[0]} />
      <Beside p={L[1]} q={L[2]} side={-1} text={leftLabel?.[1]} />
      <Beside p={R[0]} q={R[1]} side={1} text={rightLabel?.[0]} />
      <Beside p={R[1]} q={R[2]} side={1} text={rightLabel?.[1]} />
    </g>
  );
}

export default function M2FigParallelCut({ params }: AnimProps<Params>) {
  const { view = "triangle", leftLabel, rightLabel, topLabel, baseLabel, cutLabel, names, g } = params ?? {};
  const left = pairOf(params?.left, [2, 1]);
  if (view === "lines") return <ThreeLines left={left} right={pairOf(params?.right, left)} leftLabel={leftLabel} rightLabel={rightLabel} />;

  const trapezoid = view === "trapezoid";
  const [B, PC] = BASE;
  const k = trapezoid ? (typeof params?.top === "number" && params.top > 0 && params.top < 1 ? params.top : 0.5) : 0;
  const A: Pt = trapezoid ? [98, TOP] : [146, TOP];
  const D2: Pt = [A[0] + k * (PC[0] - B[0]), TOP]; // 사다리꼴의 D(삼각형이면 A와 같은 점)
  const t = left[0] / (left[0] + left[1]);
  const P = lerpPoint(A, B, t);
  const Q = lerpPoint(D2, PC, t);
  const G: Pt = [(A[0] + B[0] + PC[0]) / 3, (A[1] + B[1] + PC[1]) / 3];
  const [nP, nQ] = names ?? (trapezoid ? ["E", "F"] : ["D", "E"]);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <polygon points={pts(trapezoid ? [A, B, PC, D2] : [A, B, PC])} fill="none" style={{ stroke: C.ink, strokeWidth: 2.5 }} />
      <Cut d={P} e={Q} label={cutLabel} />
      {baseLabel && <Dim from={B} to={PC} offset={26} label={baseLabel} color={GIVEN} />}
      {topLabel && <Dim from={A} to={D2} offset={-18} label={topLabel} color={GIVEN} />}
      <Beside p={A} q={P} side={-1} text={leftLabel?.[0]} />
      <Beside p={P} q={B} side={-1} text={leftLabel?.[1]} />
      <Beside p={D2} q={Q} side={1} text={rightLabel?.[0]} />
      <Beside p={Q} q={PC} side={1} text={rightLabel?.[1]} />

      {(trapezoid ? [A, B, PC, D2, P, Q] : [A, B, PC, P, Q]).map((p, i) => (
        <Dot key={i} at={p} r={4.5} />
      ))}
      {trapezoid ? (
        <>
          <Name at={A} dx={-21} dy={-12}>A</Name>
          <Name at={D2} dx={21} dy={-12}>D</Name>
        </>
      ) : (
        <Name at={A} dx={0} dy={-18}>A</Name>
      )}
      <Name at={B} dx={-18} dy={4}>B</Name>
      <Name at={PC} dx={18} dy={4}>C</Name>
      <Name at={P} dx={-18} dy={trapezoid ? 5 : -7}>{nP}</Name>
      <Name at={Q} dx={18} dy={-7}>{nQ}</Name>
      {g && (
        <>
          <Dot at={G} r={5} color={GIVEN} />
          <Name at={G} dx={0} dy={-18}>G</Name>
        </>
      )}
    </g>
  );
}
