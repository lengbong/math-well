/**
 * 중1 삼각형의 합동 — 도전 과제의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 삼각형 ABC와, 그것을 돌려 놓은 삼각형 DEF를 나란히 그린다(각은 문제의 수에서 계산해 꼭 맞다).
 * - mode "angle": 대응각 문제. 각 A = 50°, 각 E = 70°를 적고 각 F에 물음표(풀이에서 거치는 각 B·C·D는 표시하지 않는다).
 * - mode "aas": 한 변과 두 각이 같은 문제. 문제가 준 BC = EF(눈금 하나), 각 A = 각 D(호 하나), 각 B = 각 E(호 둘)만 표시한다.
 *   각 C와 각 F는 학생이 찾는 것이라 표시하지 않는다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Line, MathLabel, alpha, arcPath, mid, polar, pts, rotate, type Color, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "삼각형 ABC와 돌려 놓은 삼각형 DEF. 문제가 준 각과 변이 표시된 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 220],
};

const RAD = Math.PI / 180;
const GIVEN = C.geometry; // 주어진 것
const ASK = C.brand; // 묻는 것
type Tri = [Pt, Pt, Pt];

/** 바닥이 BC(길이 a)이고 각 A, 각 B가 주어진 삼각형을 turn°(반시계) 돌려, 둘레 상자의 가운데가 at에 오게 놓는다 */
function place(angA: number, angB: number, a: number, turn: number, at: Pt): Tri {
  const c = (a * Math.sin((angA + angB) * RAD)) / Math.sin(angA * RAD); // 사인: sin C = sin(A + B)
  const raw: Pt[] = [[c * Math.cos(angB * RAD), -c * Math.sin(angB * RAD)], [0, 0], [a, 0]];
  const q = raw.map((p) => rotate(p, [0, 0], turn * RAD));
  const xs = q.map((p) => p[0]);
  const ys = q.map((p) => p[1]);
  const dx = at[0] - (Math.min(...xs) + Math.max(...xs)) / 2;
  const dy = at[1] - (Math.min(...ys) + Math.max(...ys)) / 2;
  return q.map((p): Pt => [p[0] + dx, p[1] + dy]) as Tri;
}

/** 꼭짓점 i의 각: 시작 방향과 크기(라디안, 180° 아래쪽) */
function angleAt(t: Tri, i: number) {
  const v = t[i];
  const dir = (p: Pt) => Math.atan2(v[1] - p[1], p[0] - v[0]);
  const d0 = dir(t[(i + 1) % 3]);
  const d1 = dir(t[(i + 2) % 3]);
  const w = (((d1 - d0) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  return w < Math.PI ? { a0: d0, w } : { a0: d1, w: 2 * Math.PI - w };
}

/** 각 표시(부채꼴)와 글자 */
function Wedge({ t, i, tex, color, r = 25 }: { t: Tri; i: number; tex: string; color: Color; r?: number }) {
  const { a0, w } = angleAt(t, i);
  const at = polar(t[i], r + 19, a0 + w / 2);
  return (
    <g>
      <path d={arcPath(t[i], r, a0, a0 + w, true)} style={{ fill: alpha(color, 0.2), stroke: color, strokeWidth: 2 }} />
      <MathLabel tex={tex} x={at[0]} y={at[1]} size={tex === "?" ? 24 : 19} valign="middle" color={tex === "?" ? color : C.ink} />
    </g>
  );
}

/** 같은 각 표시: 호 n개 */
function Arcs({ t, i, n }: { t: Tri; i: number; n: number }) {
  const { a0, w } = angleAt(t, i);
  return (
    <g>
      {Array.from({ length: n }, (_, k) => (
        <path key={k} d={arcPath(t[i], 22 + 6 * k, a0, a0 + w)} fill="none" style={{ stroke: GIVEN, strokeWidth: 2.4 }} />
      ))}
    </g>
  );
}

/** 같은 길이 표시: 변 한가운데의 짧은 눈금 */
function Tick({ p, q }: { p: Pt; q: Pt }) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const n: Pt = [-(q[1] - p[1]) / L, (q[0] - p[0]) / L];
  const m = mid(p, q);
  return <Line from={[m[0] - n[0] * 8, m[1] - n[1] * 8]} to={[m[0] + n[0] * 8, m[1] + n[1] * 8]} color={GIVEN} width={3} />;
}

function Body({ t, names }: { t: Tri; names: string[] }) {
  const g: Pt = [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3];
  return (
    <g>
      <polygon points={pts(t)} fill="none" style={{ stroke: C.ink, strokeWidth: 2.5 }} />
      {t.map((p, i) => {
        const L = Math.hypot(p[0] - g[0], p[1] - g[1]);
        return (
          <g key={i}>
            <Dot at={p} r={4} />
            <MathLabel tex={names[i]} x={p[0] + ((p[0] - g[0]) / L) * 18} y={p[1] + ((p[1] - g[1]) / L) * 18} size={21} valign="middle" />
          </g>
        );
      })}
    </g>
  );
}

const ABC = ["A", "B", "C"];
const DEF = ["D", "E", "F"];

export default function M1FigTwoTriangles({ params }: AnimProps<{ mode?: "angle" | "aas" }>) {
  if (params?.mode === "aas") {
    const l = place(70, 50, 134, 0, [92, 112]);
    const r = place(70, 50, 134, 62, [266, 112]);
    return (
      <g strokeLinejoin="round" strokeLinecap="round">
        {[l, r].map((t, k) => (
          <g key={k}>
            <Arcs t={t} i={0} n={1} />
            <Arcs t={t} i={1} n={2} />
            <Body t={t} names={k ? DEF : ABC} />
            <Tick p={t[1]} q={t[2]} />
          </g>
        ))}
      </g>
    );
  }
  const l = place(50, 70, 126, 0, [90, 112]);
  const r = place(50, 70, 126, -76, [262, 112]);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <Wedge t={l} i={0} tex="50^\circ" color={GIVEN} r={30} />
      <Wedge t={r} i={1} tex="70^\circ" color={GIVEN} />
      <Wedge t={r} i={2} tex="?" color={ASK} />
      <Body t={l} names={ABC} />
      <Body t={r} names={DEF} />
    </g>
  );
}
