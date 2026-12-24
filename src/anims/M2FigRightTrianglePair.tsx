/**
 * 중2 직각삼각형의 합동 — 도전 과제 "합동을 써서 각 구하기"(rhs-angle)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 직각삼각형 ABC(각 C = 90°)와, 그것을 돌려 놓은 직각삼각형 DEF(각 F = 90°)를 나란히 그린다.
 * 문제가 준 것만 표시한다: 두 직각, AB = DE(금 하나), BC = EF(금 둘), 각 A = 25°. 각 E에 물음표.
 * 모양은 각 A = 25°에서 계산한다(BC = AB sin 25°, AC = AB cos 25°). 풀이에서 거치는 각 B는 표시하지 않는다.
 */
import type { AnimMeta } from "@/content/types";
import { C, Dot, Line, MathLabel, RightAngle, alpha, arcPath, dist, mid, polar, pts, rotate, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "빗변과 다른 한 변의 길이가 같은 두 직각삼각형 ABC와 DEF. 각 A는 25°이고 각 E를 묻는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 244],
};

const RAD = Math.PI / 180;
const AB = 188; // 빗변의 화면 길이
const GIVEN = C.geometry; // 주어진 것
const ASK = C.brand; // 묻는 각
type Tri = [Pt, Pt, Pt];

/** 각 A = 25°, 각 C = 90°인 삼각형을 turn°(반시계) 돌려, 둘레 상자의 가운데가 at에 오게 놓는다 */
function place(turn: number, at: Pt): Tri {
  const raw: Pt[] = [
    [0, 0],
    [AB * Math.cos(25 * RAD), -AB * Math.sin(25 * RAD)],
    [AB * Math.cos(25 * RAD), 0],
  ];
  const q = raw.map((p) => rotate(p, [0, 0], turn * RAD));
  const xs = q.map((p) => p[0]);
  const ys = q.map((p) => p[1]);
  const dx = at[0] - (Math.min(...xs) + Math.max(...xs)) / 2;
  const dy = at[1] - (Math.min(...ys) + Math.max(...ys)) / 2;
  return q.map((p): Pt => [p[0] + dx, p[1] + dy]) as Tri;
}

/** 같은 길이 표시: 선분 한가운데의 짧은 금 n개 */
function Ticks({ p, q, n }: { p: Pt; q: Pt; n: number }) {
  const m = mid(p, q);
  const d = dist(p, q);
  const u: Pt = [(q[0] - p[0]) / d, (q[1] - p[1]) / d];
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const s = (i - (n - 1) / 2) * 7;
        const c: Pt = [m[0] + u[0] * s, m[1] + u[1] * s];
        return <Line key={i} from={[c[0] - u[1] * 7, c[1] + u[0] * 7]} to={[c[0] + u[1] * 7, c[1] - u[0] * 7]} color={GIVEN} width={2.8} />;
      })}
    </g>
  );
}

/** 삼각형 하나: 첫 꼭짓점 – 둘째 꼭짓점이 빗변, 셋째 꼭짓점이 직각 */
function Body({ t, names }: { t: Tri; names: string[] }) {
  const g: Pt = [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3];
  return (
    <g>
      <RightAngle at={t[2]} u={t[0]} v={t[1]} size={11} />
      <polygon points={pts(t)} fill="none" style={{ stroke: C.ink, strokeWidth: 2.5 }} />
      <Ticks p={t[0]} q={t[1]} n={1} />
      <Ticks p={t[1]} q={t[2]} n={2} />
      {t.map((p, i) => {
        const l = Math.hypot(p[0] - g[0], p[1] - g[1]);
        return (
          <g key={i}>
            <Dot at={p} r={4} />
            <MathLabel tex={names[i]} x={p[0] + ((p[0] - g[0]) / l) * 17} y={p[1] + ((p[1] - g[1]) / l) * 17} size={21} valign="middle" />
          </g>
        );
      })}
    </g>
  );
}

const TURN = -118; // 삼각형 DEF를 돌린 각
const L = place(0, [111, 122]);
const R = place(TURN, [293, 122]);

export default function M2FigRightTrianglePair() {
  const a = polar(L[0], 66, 12.5 * RAD);
  // E에서 D 쪽 방향은 (25° + 180° + 돌린 각), F 쪽 방향은 (270° + 돌린 각)
  const e0 = (205 + TURN) * RAD;
  const e1 = (270 + TURN) * RAD;
  const e = polar(R[1], 43, (e0 + e1) / 2);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={arcPath(L[0], 42, 0, 25 * RAD, true)} style={{ fill: alpha(GIVEN, 0.2), stroke: GIVEN, strokeWidth: 2 }} />
      <MathLabel tex="25^\circ" x={a[0]} y={a[1]} size={19} valign="middle" />
      <path d={arcPath(R[1], 21, e0, e1, true)} style={{ fill: alpha(ASK, 0.2), stroke: ASK, strokeWidth: 2 }} />
      <MathLabel tex="?" x={e[0]} y={e[1]} size={24} valign="middle" color={ASK} />
      <Body t={L} names={["A", "B", "C"]} />
      <Body t={R} names={["D", "E", "F"]} />
    </g>
  );
}
