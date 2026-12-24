/**
 * 중2 삼각형의 외심과 내심 — 각을 구하는 도전 과제의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * A는 위, B는 왼쪽 아래, C는 오른쪽 아래. 세 내각의 실제 크기로 그리고, 외심·내심의 자리도 좌표로 계산한다.
 * - center "circum"(xyz-ninety): 외심 O와 세 꼭짓점을 잇고 각 OBC 30°, 각 OCA 25°, 각 OAB에 물음표. 세 내각은 60°, 65°, 55°.
 * - center "in"(incenter-angle): 내심 I와 B, C를 잇고 각 BIC 125°, 각 A에 물음표. 세 내각은 70°, 60°, 50°.
 * 풀이에서 거치는 것(OA = OB = OC, 각의 이등분, 나머지 각)은 표시하지 않는다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Line, MathLabel, alpha, arcPath, polar, pts, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "삼각형 ABC와 그 외심 O(또는 내심 I). 주어진 각과 묻는 각이 표시된 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 262],
};

const RAD = Math.PI / 180;
const FLOOR = 222;
const GIVEN = C.geometry; // 주어진 각
const ASK = C.brand; // 묻는 각

/** 꼭짓점 v에서 p 쪽과 q 쪽 사이(180°보다 작은 쪽)의 각 표시 */
function Wedge({ v, p, q, r, at, text }: { v: Pt; p: Pt; q: Pt; r: number; at: number; text: string }) {
  const dir = (e: Pt) => Math.atan2(v[1] - e[1], e[0] - v[0]);
  let a0 = dir(p);
  let w = (((dir(q) - a0) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  if (w > Math.PI) {
    a0 = dir(q);
    w = 2 * Math.PI - w;
  }
  const color = text === "?" ? ASK : GIVEN;
  const l = polar(v, at, a0 + w / 2);
  return (
    <g>
      <path d={arcPath(v, r, a0, a0 + w, true)} style={{ fill: alpha(color, 0.2), stroke: color, strokeWidth: 2 }} />
      <MathLabel tex={text} x={l[0]} y={l[1]} size={text === "?" ? 24 : 19} valign="middle" color={text === "?" ? color : C.ink} />
    </g>
  );
}

/** 밑변 BC의 길이와 각 B, C(도)로 삼각형을 놓는다 */
function triangle(base: number, b: number, c: number): [Pt, Pt, Pt] {
  const h = base / (1 / Math.tan(b * RAD) + 1 / Math.tan(c * RAD));
  const x0 = 180 - base / 2;
  return [
    [x0 + h / Math.tan(b * RAD), FLOOR - h],
    [x0, FLOOR],
    [x0 + base, FLOOR],
  ];
}

export default function M2FigCenterAngles({ params }: AnimProps<{ center?: "circum" | "in" }>) {
  const inner = params?.center === "in";
  const [A, B, PC] = inner ? triangle(248, 60, 50) : triangle(216, 65, 55);
  const base = PC[0] - B[0];
  // 외심: BC의 수직이등분선 위, 각 OBC = 90° − A(60°) = 30° / 내심: 두 반각 30°, 25°가 만나는 점
  const [hb, hc] = inner ? [30, 25] : [30, 30];
  const y = base / (1 / Math.tan(hb * RAD) + 1 / Math.tan(hc * RAD));
  const O: Pt = [B[0] + y / Math.tan(hb * RAD), FLOOR - y];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {inner ? (
        <>
          <Wedge v={O} p={B} q={PC} r={21} at={40} text="125^\circ" />
          <Wedge v={A} p={B} q={PC} r={28} at={48} text="?" />
        </>
      ) : (
        <>
          <Wedge v={B} p={PC} q={O} r={44} at={66} text="30^\circ" />
          <Wedge v={PC} p={O} q={A} r={58} at={86} text="25^\circ" />
          <Wedge v={A} p={B} q={O} r={36} at={54} text="?" />
        </>
      )}
      <polygon points={pts([A, B, PC])} fill="none" style={{ stroke: C.ink, strokeWidth: 2.5 }} />
      {!inner && <Line from={O} to={A} color={C.ink} width={2.2} />}
      <Line from={O} to={B} color={C.ink} width={2.2} />
      <Line from={O} to={PC} color={C.ink} width={2.2} />
      {[A, B, PC, O].map((p, i) => (
        <Dot key={i} at={p} r={4.5} />
      ))}
      <MathLabel tex="A" x={A[0]} y={A[1] - 17} size={21} valign="middle" />
      <MathLabel tex="B" x={B[0] - 14} y={FLOOR + 16} size={21} valign="middle" />
      <MathLabel tex="C" x={PC[0] + 14} y={FLOOR + 16} size={21} valign="middle" />
      <MathLabel tex={inner ? "I" : "O"} x={O[0]} y={inner ? O[1] - 18 : O[1] + 20} size={21} valign="middle" />
    </g>
  );
}
