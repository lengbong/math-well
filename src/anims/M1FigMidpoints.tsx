/**
 * 중1 점·선·면과 각 — "두 점 사이의 거리와 중점"(distance-midpoint)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * AB = 10 cm, M은 AB의 중점, N은 AM의 중점. NB의 길이를 묻는다(치수선의 물음표 — 값은 적지 않는다).
 * 자리는 10 : 5 : 2.5를 그대로 옮겼다. 같은 길이 표시(금 둘)는 문제가 준 AN = NM에만 긋는다 — M이 AB의 한가운데인 것은 자리로 보인다.
 * 풀이의 중간값(AM, AN의 길이)은 적지 않는다.
 */
import type { AnimMeta } from "@/content/types";
import { C, Dim, Dot, Line, MathLabel, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "길이가 10 cm인 선분 AB의 중점 M과 선분 AM의 중점 N. NB의 길이를 묻는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 176],
};

const X0 = 30;
const UNIT = 30; // 1 cm
const Y = 92;
const at = (cm: number): Pt => [X0 + cm * UNIT, Y];
const A = at(0);
const N = at(2.5);
const M = at(5);
const B = at(10);

const GIVEN = C.geometry; // 주어진 것
const ASK = C.brand; // 묻는 것

/** 선분 한가운데의 같은 길이 표시: 금 n개 */
function Ticks({ x, n }: { x: number; n: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const cx = x + (i - (n - 1) / 2) * 6;
        return <Line key={i} from={[cx, Y - 8]} to={[cx, Y + 8]} color={GIVEN} width={2.6} />;
      })}
    </>
  );
}

export default function M1FigMidpoints() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <Dim from={A} to={B} offset={-52} label="10 cm" size={20} color={GIVEN} />
      <Dim from={N} to={B} offset={52} label="?" size={24} color={ASK} />
      <Line from={A} to={B} color={C.ink} width={2.6} />
      <Ticks x={(A[0] + N[0]) / 2} n={2} />
      <Ticks x={(N[0] + M[0]) / 2} n={2} />
      {[A, N, M, B].map((p, i) => (
        <Dot key={i} at={p} r={5} />
      ))}
      <MathLabel tex="A" x={A[0] - 17} y={Y} size={21} valign="middle" />
      <MathLabel tex="N" x={N[0]} y={Y - 22} size={21} valign="middle" />
      <MathLabel tex="M" x={M[0]} y={Y - 22} size={21} valign="middle" />
      <MathLabel tex="B" x={B[0] + 17} y={Y} size={21} valign="middle" />
    </g>
  );
}
