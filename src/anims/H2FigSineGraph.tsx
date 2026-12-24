/**
 * 고2 삼각함수의 그래프 — 도전 과제 "그래프에서 a, b, d 찾기"(find-abd)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 최댓값 5, 최솟값 1, 주기 π인 y = a sin bx + d (a > 0, b > 0)의 그래프. 곡선은 이 조건에서 계산해 그린다.
 * 문제가 준 것(5, 1, 주기 π)만 적는다. 풀이가 찾는 가운데 높이와 곡선이 y축과 만나는 점은 표시하지 않는다.
 */
import type { AnimMeta } from "@/content/types";
import { Arrow, C, Label, Line, MathLabel, Plot, coordWindow } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "최댓값이 5, 최솟값이 1, 주기가 π인 사인 곡선이 좌표평면에 그려진 그림",
  strand: "function",
  duration: 0,
  chapters: [],
  size: [360, 232],
};

const MAX = 5;
const MIN = 1;
const PERIOD = Math.PI;
const amp = (MAX - MIN) / 2;
const midY = (MAX + MIN) / 2;
const f = (x: number) => amp * Math.sin((2 * Math.PI * x) / PERIOD) + midY;

const X0 = -0.75;
const X1 = 4.7;
const W = coordWindow({ x: [X0, X1], y: [-0.7, 6.9], box: [18, 12, 316, 212] });
const PEAK = PERIOD / 4; // 첫 꼭대기

export default function H2FigSineGraph() {
  const ay = W.Y(6.05);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* 최댓값·최솟값 선 */}
      {[MAX, MIN].map((v) => (
        <Line key={v} from={W.P(0, v)} to={W.P(X1, v)} color={C.geometry} width={1.8} dashed />
      ))}
      {/* 축 */}
      <Arrow from={W.P(X0, 0)} to={[W.right + 10, W.Y(0)]} color={C.inkSoft} width={2} headSize={9} />
      <Arrow from={[W.X(0), W.bottom]} to={[W.X(0), W.top - 4]} color={C.inkSoft} width={2} headSize={9} />
      <MathLabel tex="x" x={W.right + 2} y={W.Y(0) + 10} size={20} anchor="end" valign="top" color={C.inkSoft} />
      <MathLabel tex="y" x={W.X(0) + 10} y={W.top + 4} size={20} anchor="start" valign="middle" color={C.inkSoft} />
      <Label x={W.X(0) - 8} y={W.Y(0) + 6} size={18} anchor="end" valign="top" color={C.inkSoft}>
        O
      </Label>
      {[MAX, MIN].map((v) => (
        <MathLabel key={v} tex={String(v)} x={W.X(0) - 9} y={W.Y(v)} size={20} anchor="end" valign="middle" color={C.geometry} />
      ))}

      <Plot win={W} f={f} from={X0 + 0.15} to={X1 - 0.1} color={C.function} width={3} />

      {/* 한 주기: 꼭대기에서 다음 꼭대기까지 */}
      {[PEAK, PEAK + PERIOD].map((x) => (
        <Line key={x} from={W.P(x, MAX)} to={[W.X(x), ay - 5]} color={C.geometry} width={1.4} />
      ))}
      <Arrow from={[W.X(PEAK), ay]} to={[W.X(PEAK + PERIOD), ay]} head="both" color={C.geometry} width={2} headSize={9} />
      <MathLabel tex="\text{주기 }\pi" x={W.X(PEAK + PERIOD / 2)} y={ay - 15} size={20} valign="middle" color={C.geometry} />
    </g>
  );
}
