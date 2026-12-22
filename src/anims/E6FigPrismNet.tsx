/**
 * 초6 각기둥의 전개도 — 확인 문제의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 밑면이 정n각형인 각기둥의 전개도 하나를 실제 비율로 그린다(단위 cm): 옆면 n개가 이어진 큰 직사각형, 위와 아래에 밑면 하나씩.
 * 잘린 모서리는 실선, 접히는 모서리는 점선(본문과 같다). 밑면의 한 변과 높이를 적고, 큰 직사각형의 가로는 물음표로 묻는다.
 * 옆면 하나의 가로는 적지 않는다 — 밑면의 변과 길이가 같다는 것은 학생이 찾는다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dim, Label, Line, mid, mix, pts, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "각기둥의 전개도. 밑면의 한 변과 높이가 주어지고, 옆면이 이어진 큰 직사각형의 가로를 묻는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 284],
};

interface Params {
  /** 밑면의 변의 수 */
  n?: number;
  /** 밑면의 한 변 */
  side?: number;
  height?: number;
}

const GIVEN = C.geometry; // 주어진 것
const ASK = C.brand; // 묻는 것
const BOX = { cx: 184, cy: 142, w: 250, h: 260 };
const FACE_SIDE = mix(C.functionSoft, C.surface, 0.15);
const FACE_BASE = mix(C.geometrySoft, C.geometry, 0.18);

const pos = (v: unknown, fallback: number, max = 30) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.min(v, max) : fallback);

/** a → b를 첫 변으로, 왼쪽으로 돌며 그린 정n각형(수학 좌표) */
function regular(a: Pt, b: Pt, n: number): Pt[] {
  const s = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let dir = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const out: Pt[] = [a];
  for (let i = 1; i < n; i++) {
    const p = out[i - 1];
    out.push([p[0] + s * Math.cos(dir), p[1] + s * Math.sin(dir)]);
    dir += (2 * Math.PI) / n;
  }
  return out;
}

export default function E6FigPrismNet({ params }: AnimProps<Params>) {
  const n = Math.round(Math.min(Math.max(pos(params?.n, 5), 3), 8));
  const s = pos(params?.side, 3);
  const h = pos(params?.height, 7);
  const W = n * s;
  // 위 밑면은 왼쪽에서 둘째, 아래 밑면은 오른쪽에서 둘째 옆면에 붙인다
  const iTop = 1;
  const iBot = n - 2;
  const topBase = regular([iTop * s, h], [(iTop + 1) * s, h], n);
  const botBase = regular([(iBot + 1) * s, 0], [iBot * s, 0], n);
  const yMax = Math.max(...topBase.map((p) => p[1]));
  const yMin = Math.min(...botBase.map((p) => p[1]));
  const S = Math.min(BOX.w / W, BOX.h / (yMax - yMin));
  const P = ([x, y]: Pt): Pt => [BOX.cx + (x - W / 2) * S, BOX.cy - (y - (yMax + yMin) / 2) * S];

  const cut = (key: string, a: Pt, b: Pt) => <Line key={key} from={P(a)} to={P(b)} color={C.ink} width={2.5} />;
  const fold = (key: string, a: Pt, b: Pt) => <Line key={key} from={P(a)} to={P(b)} color={C.inkSoft} width={1.8} dashed />;
  const cols = Array.from({ length: n }, (_, i) => i);
  // 밑면의 한 변(3 cm)은 옆면에 붙지 않은 오른쪽 아래 변에 적는다
  const e = mid(P(topBase[1]), P(topBase[2]));

  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <polygon points={pts([P([0, 0]), P([W, 0]), P([W, h]), P([0, h])])} style={{ fill: FACE_SIDE }} />
      {[topBase, botBase].map((b, i) => (
        <polygon key={i} points={pts(b.map(P))} style={{ fill: FACE_BASE }} />
      ))}

      {cols.slice(1).map((i) => fold(`v${i}`, [i * s, 0], [i * s, h]))}
      {cut("left", [0, 0], [0, h])}
      {cut("right", [W, 0], [W, h])}
      {cols.map((i) => (i === iTop ? fold : cut)(`t${i}`, [i * s, h], [(i + 1) * s, h]))}
      {cols.map((i) => (i === iBot ? fold : cut)(`b${i}`, [i * s, 0], [(i + 1) * s, 0]))}
      {[topBase, botBase].map((b, k) => b.map((p, i) => i > 0 && cut(`p${k}${i}`, p, b[(i + 1) % n])))}

      <Line from={P(topBase[1])} to={P(topBase[2])} color={GIVEN} width={4} />
      <Label x={e[0] + 12} y={e[1] - 1} size={20} anchor="start" color={GIVEN}>
        {`${s} cm`}
      </Label>
      <Line from={P([0, 0])} to={P([0, h])} color={GIVEN} width={4} />
      <Label x={P([0, 0])[0] - 9} y={P([0, h / 2])[1]} size={20} anchor="end" color={GIVEN}>
        {`${h} cm`}
      </Label>

      <Dim from={P([0, h / 2])} to={P([W, h / 2])} label="?" size={26} color={ASK} width={2.6} />
    </g>
  );
}
