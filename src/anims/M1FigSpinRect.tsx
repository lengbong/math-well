/**
 * 중1 회전체 — 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다). 돌리기 전의 직사각형과 회전축(초6 E6FigSpinPaper와 같은 모습).
 * 가로·세로는 받은 수의 비 그대로, gap은 회전축에서 떨어진 거리. 길이 글은 labels를 켰을 때만 적는다.
 * 돌린 뒤의 입체와 단면은 그리지 않는다(학생이 떠올릴 것).
 * 쓰는 문제: m1-solid-of-revolution axial-section.see(떨어진 직사각형) · axial-area(가로 3, 세로 5).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Label, Line, alpha, mix } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "회전축과, 그 오른쪽에 놓인 직사각형",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 226],
};

interface Params {
  width?: number;
  height?: number;
  /** 회전축에서 떨어진 거리 */
  gap?: number;
  labels?: boolean;
}

const pos = (v: unknown, or: number) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : or);
const TOP = 58;

export default function M1FigSpinRect({ params }: AnimProps<Params>) {
  const w = pos(params?.width, 3);
  const h = pos(params?.height, 5);
  const gap = pos(params?.gap, 0);
  const labels = params?.labels === true;
  const k = Math.min(128 / h, 180 / (w + gap));
  const axis = 180 - ((w + gap) * k) / 2;
  const x = axis + gap * k;
  const bottom = TOP + h * k;
  const side = labels ? C.geometry : C.ink;
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <Line from={[axis, bottom + 16]} to={[axis, 24]} color={mix(C.inkFaint, C.inkSoft, 0.5)} width={6} />
      <Arrow from={[axis + 24, 40]} to={[axis - 24, 40]} bend={-0.32} width={2.6} color={C.inkSoft} />
      <Label x={axis + 34} y={26} size={18} anchor="start" color={C.inkSoft}>
        회전축
      </Label>
      <rect x={x} y={TOP} width={w * k} height={h * k} style={{ fill: alpha(C.gold, 0.32), stroke: C.ink, strokeWidth: 2.5 }} />
      {labels && (
        <g>
          <Line from={[x + w * k, TOP]} to={[x + w * k, bottom]} color={side} width={3.4} />
          <Line from={[x, bottom]} to={[x + w * k, bottom]} color={side} width={3.4} />
          <Label x={x + w * k + 13} y={(TOP + bottom) / 2} anchor="start">{`${h} cm`}</Label>
          <Label x={x + (w * k) / 2 + 4} y={bottom + 20}>{`${w} cm`}</Label>
        </g>
      )}
    </g>
  );
}
