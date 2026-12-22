/**
 * 초6 쌓기나무와 위·앞·옆 모양 — "한 줄에 늘어선 탑을 앞에서 보면"(tallest-hides)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * params: { heights }(앞에서부터 탑의 층수, 기본 [1, 3, 2]). 앞(왼쪽 아래)에서 뒤로 늘어선 한 줄을 오른쪽 옆 위에서 비스듬히 본 모습이다.
 * 왼쪽 화살표가 '앞에서 보는 방향'. 오른쪽은 앞에서 본 모양을 그릴 빈 줄(물음표) — 4칸으로 두어 몇 층까지인지 알려 주지 않는다.
 * 겹쳐 보이는 모습이나 가장 높은 탑의 표시(풀이)는 그리지 않는다. 쌓기나무 색은 위젯과 같다(주황, 윗면 0.3 · 앞면 0.55 · 옆면 0.8).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Label, alpha, mix, pts, r2 } from "@/anims/kit";
import { DEG, backToFront, camera, type V3 } from "@/anims/kit/solid";

export const meta: AnimMeta = {
  title: "앞에서부터 1층, 3층, 2층인 쌓기나무 탑이 한 줄로 늘어선 모습과, 앞에서 본 모양을 그릴 빈 줄",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 204],
};

/** 1칸 = 40 */
const S = 40;
/** 그릴 빈 줄의 칸 수(가장 높은 탑보다 넉넉히) */
const BLANK = 4;
const CELL = 30;

const read = (v: unknown) => (Array.isArray(v) ? v.slice(0, 4).map((n) => Math.min(3, Math.max(0, Math.round(Number(n)) || 0))) : []);

export default function E6FigTowerRow({ params }: AnimProps<{ heights?: number[] }>) {
  const given = read(params?.heights);
  const heights = given.length ? given : [1, 3, 2];
  const n = heights.length;
  const cam = camera({ yaw: 58 * DEG, pitch: 22 * DEG, scale: S, at: [150, 106], center: [0.5, n / 2, 1.5] });
  const face = (p: V3[], shade: number, key: string) => (
    <polygon key={key} points={pts(p.map(cam.project))} style={{ fill: mix(C.surface, C.number, shade), stroke: alpha(C.ink, 0.65), strokeWidth: 1.5 }} />
  );
  const cubes = heights.flatMap((h, y) => Array.from({ length: h }, (_, l) => ({ y, l, top: l === h - 1 })));
  const tail = cam.project([0.5, -1.7, 0.5]);
  const head = cam.project([0.5, -0.25, 0.5]);
  const bx = 288;
  const by = 52;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* 바닥 자리 */}
      {heights.map((_, y) => (
        <polygon key={y} points={pts(([[0, y, 0], [1, y, 0], [1, y + 1, 0], [0, y + 1, 0]] as V3[]).map(cam.project))} style={{ fill: C.sunken, stroke: C.line, strokeWidth: 1.2 }} />
      ))}
      {backToFront(cam, cubes, ({ y, l }) => [[0.5, y + 0.5, l + 0.5]]).map(({ y, l, top }) => (
        <g key={`${y}-${l}`}>
          {face([[0, y, l], [1, y, l], [1, y, l + 1], [0, y, l + 1]], 0.55, "f")}
          {face([[1, y, l], [1, y + 1, l], [1, y + 1, l + 1], [1, y, l + 1]], 0.8, "s")}
          {top && face([[0, y, l + 1], [1, y, l + 1], [1, y + 1, l + 1], [0, y + 1, l + 1]], 0.3, "t")}
        </g>
      ))}

      <Arrow from={tail} to={head} color={C.brand} width={3} />
      <Label x={r2(tail[0]) - 8} y={r2(tail[1]) + 1} size={20} weight="bold" color={C.brand} anchor="end">
        앞
      </Label>

      {/* 앞에서 본 모양을 그릴 빈 줄 */}
      <Label x={bx} y={26} size={18}>
        앞에서 본 모양
      </Label>
      {Array.from({ length: BLANK }, (_, i) => (
        <rect key={i} x={bx - CELL / 2} y={by + i * CELL} width={CELL} height={CELL} strokeDasharray="3 4" style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 1.4 }} />
      ))}
      <Label x={bx} y={by + (BLANK * CELL) / 2} size={28} weight="bold" color={C.brand}>
        ?
      </Label>
    </g>
  );
}
