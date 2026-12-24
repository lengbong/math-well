/**
 * 고3 삼수선 정리 — 도전 과제 "줄의 길이"(warmup-13)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 평면 α 밖의 점 P, 수선의 발 O(PO ⊥ α), α 위의 직선 l, O에서 l에 내린 수선의 발 H(OH ⊥ l). PO와 OH의 길이를 적는다.
 * 묻는 것은 P와 l 사이의 거리다. PH는 풀이에서 긋는 선이라 그리지 않는다.
 * params: { po, oh } — 두 길이(그림도 이 비율로 그린다). 없거나 이상하면 12, 5.
 * 투영: 평행 투영(kit/solid의 camera). x 오른쪽, y 뒤쪽, z 위.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Line, MathLabel, mix, pts, type Pt } from "@/anims/kit";
import { DEG, camera, type V3 } from "@/anims/kit/solid";

export const meta: AnimMeta = {
  title: "평면 알파 밖의 점 P에서 평면에 내린 수선의 발 O와, O에서 평면 위의 직선 l에 내린 수선의 발 H. PO와 OH의 길이가 적힌 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 236],
};

const ok = (v: unknown, fallback: number) => (typeof v === "number" && v > 0 && v <= 100 ? v : fallback);
const TALL = 2.6; // 긴 쪽 길이(그림 단위)

export default function H3FigFootLine({ params }: AnimProps<{ po?: number; oh?: number }>) {
  const po = ok(params?.po, 12);
  const oh = ok(params?.oh, 5);
  const k = TALL / Math.max(po, oh);
  const cam = camera({ yaw: 24 * DEG, pitch: 28 * DEG, scale: 58, at: [152, 172] });
  const at = (x: number, y: number, z = 0): Pt => cam.project([x, y, z] satisfies V3);
  const [h, d] = [po * k, oh * k];
  // O는 원점, l은 오른쪽(x = d)에서 앞뒤로(y축과 나란히) 지난다
  const O = at(0, 0);
  const P = at(0, 0, h);
  const H = at(d, 0);
  const ends: [Pt, Pt] = [at(d, -1.15), at(d, 1.85)];
  const m = 0.22; // 직각 표시 한 변
  const plane = [at(-1.75, -1.35), at(d + 1.25, -1.35), at(d + 1.25, 2.05), at(-1.75, 2.05)];
  const paper = mix(C.surface, C.geometry, 0.08);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <polygon points={pts(plane)} style={{ fill: paper, stroke: C.inkFaint, strokeWidth: 1.5 }} />
      <Line from={ends[0]} to={ends[1]} color={C.ink} width={3} />
      <Line from={O} to={H} color={C.geometry} width={3} />
      <Line from={P} to={O} color={C.geometry} width={3} />
      {/* 문제가 준 두 직각 */}
      <polyline points={pts([at(0, 0, m), at(m, 0, m), at(m, 0)])} style={{ fill: "none", stroke: C.ink, strokeWidth: 1.8 }} />
      <polyline points={pts([at(d, m), at(d - m, m), at(d - m, 0)])} style={{ fill: "none", stroke: C.ink, strokeWidth: 1.8 }} />
      {[P, O, H].map((p, i) => (
        <Dot key={i} at={p} r={4.5} />
      ))}
      <MathLabel tex={String(po)} x={P[0] + 18} y={(P[1] + O[1]) / 2 - 14} size={21} valign="middle" color={C.geometry} />
      <MathLabel tex={String(oh)} x={(O[0] + H[0]) / 2 - 3} y={(O[1] + H[1]) / 2 + 17} size={21} valign="middle" color={C.geometry} halo={paper} />
      <MathLabel tex="P" x={P[0] + 17} y={P[1] - 2} size={21} valign="middle" />
      <MathLabel tex="O" x={O[0] - 17} y={O[1] + 4} size={21} valign="middle" halo={paper} />
      <MathLabel tex="H" x={H[0] + 18} y={H[1] + 7} size={21} valign="middle" halo={paper} />
      <MathLabel tex="l" x={ends[1][0] + 13} y={ends[1][1] + 7} size={22} valign="middle" halo={paper} />
      <MathLabel tex="\alpha" x={plane[0][0] + 34} y={plane[0][1] - 7} size={22} valign="middle" color={C.inkSoft} halo={paper} />
    </g>
  );
}
