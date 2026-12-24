/**
 * 중1 점·선·면과 각 — 도전 과제 "이웃한 각"(neighbor-angle)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 한 점에서 만나는 두 직선. 네 각 중 하나(52°)가 주어지고, 그 옆의 각을 묻는다(물음표 — 값은 적지 않는다).
 * params: { given(도) } — 없거나 이상하면 52. 두 직선이 이루는 각은 given 그대로 그린다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Line, MathLabel, alpha, arcPath, polar, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "한 점에서 만나는 두 직선. 네 각 중 하나의 크기가 주어지고 그 옆에 이웃한 각을 묻는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 210],
};

const RAD = Math.PI / 180;
const O: Pt = [180, 105];
const TILT = -14; // 첫 직선이 기울어진 각
const LEN = 118;

export default function M1FigCrossAngles({ params }: AnimProps<{ given?: number }>) {
  const g = params?.given;
  const given = typeof g === "number" && g >= 25 && g <= 155 ? g : 52;
  const p0 = TILT * RAD;
  const p1 = (TILT + given) * RAD;
  const p2 = (TILT + 180) * RAD;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={arcPath(O, 36, p0, p1, true)} style={{ fill: alpha(C.geometry, 0.2), stroke: C.geometry, strokeWidth: 2 }} />
      <path d={arcPath(O, 28, p1, p2, true)} style={{ fill: alpha(C.brand, 0.2), stroke: C.brand, strokeWidth: 2 }} />
      {[p0, p1].map((a, i) => (
        <Line key={i} from={polar(O, LEN, a)} to={polar(O, LEN, a + Math.PI)} color={C.ink} width={2.5} />
      ))}
      <Dot at={O} r={4.5} />
      <At p={polar(O, 62, (p0 + p1) / 2)} tex={`${given}^\\circ`} size={21} />
      <At p={polar(O, 48, (p1 + p2) / 2)} tex="?" size={25} color={C.brand} />
    </g>
  );
}

function At({ p, tex, size, color }: { p: Pt; tex: string; size: number; color?: string }) {
  return <MathLabel tex={tex} x={p[0]} y={p[1]} size={size} valign="middle" color={color} />;
}
