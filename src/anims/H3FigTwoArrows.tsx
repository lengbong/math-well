/**
 * 고3 벡터의 뜻과 연산 — 도전 과제 "60°로 벌어진 두 화살표"(boss-angle)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 한 점에서 출발하는 두 화살표 a(파랑), b(주황)와 벌어진 각 — 레슨의 화살표 색 그대로. 길이와 각은 params의 수로 실제 비율대로 그린다.
 * 묻는 것(두 벡터의 합)과 풀이의 수선은 그리지 않는다. 힌트가 "b를 가로로 놓고"라고 하니 그림은 비스듬히 둔다.
 * params: { a, b(크기), deg(벌어진 각, 도) } — 없거나 이상하면 2, 3, 60.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Dot, MathLabel, alpha, arcPath, mid, polar, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "한 점에서 출발하는 두 벡터 a, b의 크기와 두 벡터가 벌어진 각이 주어진 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 196],
};

interface Params {
  a?: number;
  b?: number;
  deg?: number;
}

const RAD = Math.PI / 180;
const TILT = -9; // b가 기울어진 각
const okLen = (v: unknown, fallback: number) => (typeof v === "number" && Number.isFinite(v) && v > 0 && v <= 20 ? v : fallback);

export default function H3FigTwoArrows({ params }: AnimProps<Params>) {
  let a = okLen(params?.a, 2);
  let b = okLen(params?.b, 3);
  if (Math.max(a, b) > 4 * Math.min(a, b)) [a, b] = [2, 3];
  const g = params?.deg;
  const deg = typeof g === "number" && g >= 30 && g <= 150 ? g : 60;
  const tb = TILT * RAD;
  const ta = (TILT + deg) * RAD;
  // 두 화살표가 들어가게 한 칸의 크기를 정하고 가운데에 놓는다
  const xs = [0, a * Math.cos(ta), b * Math.cos(tb)];
  const ys = [0, a * Math.sin(ta), b * Math.sin(tb)];
  const w = Math.max(...xs) - Math.min(...xs);
  const h = Math.max(...ys) - Math.min(...ys);
  const u = Math.min(220 / w, 140 / h);
  const O: Pt = [186 - (u * (Math.max(...xs) + Math.min(...xs))) / 2, 94 + (u * (Math.max(...ys) + Math.min(...ys))) / 2];
  const pA = polar(O, a * u, ta);
  const pB = polar(O, b * u, tb);
  // 이름표: a는 왼쪽 위, b는 아래쪽으로 띄운다
  const la = polar(mid(O, pA), 14, ta + Math.PI / 2);
  const lb = polar(mid(O, pB), 22, tb - Math.PI / 2);
  const lang = polar(O, 58, (ta + tb) / 2);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={arcPath(O, 32, tb, ta, true)} style={{ fill: alpha(C.geometry, 0.18), stroke: C.geometry, strokeWidth: 2 }} />
      <Arrow from={O} to={pB} color={C.number} width={3.5} />
      <Arrow from={O} to={pA} color={C.function} width={3.5} />
      <Dot at={O} r={4.5} />
      <MathLabel tex={`|\\vec{a}| = ${a}`} x={la[0]} y={la[1] - 4} size={21} anchor="end" valign="middle" color={C.function} />
      <MathLabel tex={`|\\vec{b}| = ${b}`} x={lb[0]} y={lb[1]} size={21} valign="middle" color={C.number} />
      <MathLabel tex={`${deg}^\\circ`} x={lang[0]} y={lang[1]} size={20} valign="middle" />
    </g>
  );
}
