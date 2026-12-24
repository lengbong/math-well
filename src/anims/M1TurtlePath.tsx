/**
 * 중1 다각형의 내각과 외각 — 만화 소품 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 거북이가 같은 길이를 걷고 왼쪽으로 turn°씩 돌기를 다섯 번 한 발자국. 움직이는 그림 M1TurtleTurns와 같은 길·같은 색이다.
 * - turn 108(도입): 길이 엇갈리고 출발점으로 못 돌아온다(빨강). - turn 72(마무리): 정오각형이 닫힌다(잉크).
 * 도입에서 답(72°)이나 돈 각의 합을 미리 보이지 않게 각은 적지 않는다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Label, pathOf, r2, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "거북이가 같은 길이를 걷고 같은 각만큼 돌기를 다섯 번 한 발자국",
  strand: "geometry",
  duration: 0,
  chapters: [],
};

const DEG = Math.PI / 180;
const N = 5;
/** 발자국이 들어가는 자리 */
const BOX = { x0: 116, x1: 440, y0: 30, y1: 246 };

export default function M1TurtlePath({ params }: AnimProps<{ turn?: number }>) {
  const raw = params?.turn;
  const turn = typeof raw === "number" && Number.isFinite(raw) && raw > 0 && raw < 180 ? raw : 108;
  const unit: Pt[] = [[0, 0]];
  for (let i = 0; i < N; i++) {
    const p = unit[i];
    unit.push([p[0] + Math.cos(turn * i * DEG), p[1] - Math.sin(turn * i * DEG)]);
  }
  const xs = unit.map((p) => p[0]);
  const ys = unit.map((p) => p[1]);
  const [lx, hx, ly, hy] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const S = Math.min((BOX.x1 - BOX.x0) / (hx - lx), (BOX.y1 - BOX.y0) / (hy - ly));
  const dx = (BOX.x0 + BOX.x1) / 2 - ((lx + hx) / 2) * S;
  const dy = (BOX.y0 + BOX.y1) / 2 - ((ly + hy) / 2) * S;
  const P = unit.map((p): Pt => [p[0] * S + dx, p[1] * S + dy]);
  const end = P[N];
  const closed = Math.hypot(end[0] - P[0][0], end[1] - P[0][1]) < 1;
  // 다섯 번째로 돌고 난 뒤 보는 방향
  const head = turn * N;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={pathOf(P)} fill="none" style={{ stroke: closed ? C.ink : C.bad, strokeWidth: 7 }} />
      <circle cx={r2(P[0][0])} cy={r2(P[0][1])} r={13} style={{ fill: C.paper, stroke: C.inkSoft, strokeWidth: 5 }} />
      <Label x={P[0][0] - 24} y={P[0][1] + 6} size={42} anchor="end" weight="bold" color={C.ink}>
        출발
      </Label>
      <g transform={`translate(${r2(end[0])} ${r2(end[1])}) rotate(${r2(-head)}) scale(2.1)`}>
        <path d="M17 0L-10 -11L-5 0L-10 11Z" style={{ fill: C.brand, stroke: C.paper, strokeWidth: 2 }} />
      </g>
    </g>
  );
}
