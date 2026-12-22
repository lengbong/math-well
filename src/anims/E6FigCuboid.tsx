/**
 * 초6 직육면체 문제 그림(전개도·겉넓이·부피) — 치수가 적힌 겨냥도. 문제 그림·만화 소품 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * params: { w, d, h(길이 — 가로·세로·높이), labels: { w, d, h }(모서리에 적을 글), note(아래에 적을 글) }
 *   적은 글이 "?"인 모서리는 묻는 길이(brand), 나머지는 주어진 길이(geometry). 안 적은 모서리는 그냥 모서리.
 *   만화 소품: { boxes: [{ w, d, h, name }, …] } — 상자를 같은 눈금으로 나란히.
 * 길이는 받은 수의 비 그대로. 같은 단원의 움직이는 그림(E6CuboidVolumeCount)과 같은 겨냥도: 앞면이 정면, 깊이(세로)는 0.7배로 38° 위로.
 * 답·중간값(면의 넓이, 한 층의 개수)·눈금은 그리지 않는다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Label, Line, labelWidth, mix, pts, r2, type Pt } from "@/anims/kit";
import { DEG, convexSolid, type Camera, type V3 } from "@/anims/kit/solid";

const W = 360;
const H = 190;

export const meta: AnimMeta = {
  title: "가로, 세로, 높이가 적힌 직육면체의 겨냥도",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [W, H],
};

interface Size {
  w: number;
  d: number;
  h: number;
}
type Side = keyof Size;
interface Params extends Partial<Size> {
  labels?: Partial<Record<Side, string>>;
  note?: string;
  boxes?: (Partial<Size> & { name?: string })[];
}

/** 깊이 1이 화면에서 오른쪽·위로 가는 만큼 */
const KX = 0.7 * Math.cos(38 * DEG);
const KY = 0.7 * Math.sin(38 * DEG);

/** 겨냥도 카메라: 앞면은 정면 그대로, 깊이만 비스듬히 */
const oblique = (at: Pt, s: number): Camera => {
  const view: V3 = [KX, -1, KY];
  const near = (p: V3) => p[0] * view[0] + p[1] * view[1] + p[2] * view[2];
  return { project: ([x, y, z]) => [at[0] + s * (x + KX * y), at[1] - s * (z + KY * y)], view, depth: near, sees: (n) => near(n) > 1e-6 };
};

const len = (v: unknown, or: number) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : or);
const sizeOf = (p: Partial<Size>): Size => ({ w: len(p.w, 4), d: len(p.d, 3), h: len(p.h, 2) });
/** 화면에서 차지하는 너비·높이(길이 1 = 1) */
const spanOf = (b: Size): Pt => [b.w + KX * b.d, b.h + KY * b.d];

const FACES = [
  [0, 1, 2, 3],
  [4, 5, 6, 7],
  [0, 1, 5, 4],
  [1, 2, 6, 5],
  [2, 3, 7, 6],
  [3, 0, 4, 7],
];
/** 면마다 진하기: 아래, 위, 앞, 오른쪽, 뒤, 왼쪽 */
const SHADE = [0, 0.08, 0.2, 0.34, 0, 0];
/** 치수를 적는 모서리(꼭짓점 번호): 가로 = 앞 아래, 세로 = 오른쪽 아래, 높이 = 앞 왼쪽 */
const SIDE_EDGE: Record<Side, string> = { w: "0-1", d: "1-2", h: "0-4" };

/** 상자 하나. at은 앞 왼쪽 아래 꼭짓점의 화면 자리 */
function Box({ b, at, s, labels = {} }: { b: Size; at: Pt; s: number; labels?: Params["labels"] }) {
  const base: Pt[] = [[0, 0], [b.w, 0], [b.w, b.d], [0, b.d]];
  const solid = convexSolid(oblique(at, s), [...base.map(([x, y]): V3 => [x, y, 0]), ...base.map(([x, y]): V3 => [x, y, b.h])], FACES);
  const mark = (id: string) => {
    const side = (Object.keys(SIDE_EDGE) as Side[]).find((k) => SIDE_EDGE[k] === id && labels[k]);
    return side ? (labels[side] === "?" ? C.brand : C.geometry) : undefined;
  };
  return (
    <g>
      {solid.faces.map((f, i) => f.seen && <polygon key={i} points={pts(f.points)} style={{ fill: mix(C.surface, C.geometry, SHADE[i]) }} />)}
      {solid.edges
        .map((e) => ({ e, tone: e.hidden ? undefined : mark(`${e.i}-${e.j}`) }))
        .sort((a, b) => Number(!!a.tone) - Number(!!b.tone))
        .map(({ e, tone }) => (
          <Line key={`${e.i}-${e.j}`} from={e.from} to={e.to} dashed={e.hidden} color={tone ?? (e.hidden ? C.inkSoft : C.ink)} width={tone ? 3.6 : e.hidden ? 1.6 : 2.2} />
        ))}
    </g>
  );
}

const TEXT = 20;
/** 치수 글: "?"는 크게, 묻는 색으로 */
function Size({ text, x, y, anchor }: { text?: string; x: number; y: number; anchor: "start" | "middle" | "end" }) {
  if (!text) return null;
  const ask = text === "?";
  return (
    <Label x={r2(x)} y={r2(y)} anchor={anchor} size={ask ? 26 : TEXT} weight={ask ? "bold" : "medium"} color={ask ? C.brand : C.ink}>
      {text}
    </Label>
  );
}

export default function E6FigCuboid({ params }: AnimProps<Params>) {
  const p = params ?? {};
  if (Array.isArray(p.boxes) && p.boxes.length > 0) {
    const boxes = p.boxes.map((b) => ({ size: sizeOf(b), name: b.name }));
    const gap = 26;
    const wide = boxes.reduce((s, b) => s + spanOf(b.size)[0], 0);
    const high = Math.max(...boxes.map((b) => spanOf(b.size)[1]));
    const s = Math.min((W - 24 - gap * (boxes.length - 1)) / wide, (H - 60) / high);
    const x0 = (W - wide * s - gap * (boxes.length - 1)) / 2;
    /** i번째 상자의 왼쪽 끝 */
    const leftOf = (i: number) => boxes.slice(0, i).reduce((x, b) => x + spanOf(b.size)[0] * s + gap, x0);
    return (
      <g strokeLinejoin="round" strokeLinecap="round">
        {boxes.map((b, i) => {
          const at: Pt = [leftOf(i), H - 48];
          return (
            <g key={i}>
              <Box b={b.size} at={at} s={s} />
              {b.name && (
                <Label x={r2(at[0] + (b.size.w * s) / 2)} y={H - 24} size={34} weight="bold">
                  {b.name}
                </Label>
              )}
            </g>
          );
        })}
      </g>
    );
  }

  const b = sizeOf(p);
  const labels = p.labels ?? {};
  const [uw, uh] = spanOf(b);
  const noteH = p.note ? 36 : 0;
  const left = labels.h ? labelWidth(labels.h, TEXT) + 18 : 14;
  const right = labels.d ? Math.max(14, labelWidth(labels.d, TEXT) + 16 - (KX * b.d * 20) / 2) : 14;
  const top = 12;
  const bottom = (labels.w ? 34 : 12) + noteH;
  const s = Math.min((W - left - right) / uw, (H - top - bottom) / uh);
  // 상자와 치수 글을 합친 폭을 가운데에 둔다
  const at: Pt = [(W - left - right - uw * s) / 2 + left, H - bottom - (H - top - bottom - uh * s) / 2];
  const onDepth: Pt = [at[0] + s * (b.w + (KX * b.d) / 2), at[1] - (s * KY * b.d) / 2];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <Box b={b} at={at} s={s} labels={labels} />
      <Size text={labels.w} x={at[0] + (b.w * s) / 2} y={at[1] + 19} anchor="middle" />
      <Size text={labels.h} x={at[0] - 10} y={at[1] - (b.h * s) / 2} anchor="end" />
      <Size text={labels.d} x={onDepth[0] + 9} y={onDepth[1] + 13} anchor="start" />
      {p.note && (
        <Label x={W / 2} y={H - 18} size={TEXT} weight="bold" color={C.geometry}>
          {p.note}
        </Label>
      )}
    </g>
  );
}
