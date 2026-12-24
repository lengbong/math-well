/**
 * 중1 평행선의 성질 — 두 직선 l(위), m(아래)과 직선 n이 만나 생긴 여덟 각. 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 각 이름은 위젯 ParallelTransversal과 같다: 위 교점 a(왼쪽 위) b(오른쪽 위) c(왼쪽 아래) d(오른쪽 아래), 아래 교점 e f g h(같은 순서).
 * params:
 *   { names: true } — 여덟 각에 이름만 적는다(도전 "이름 붙이기"). 어느 각도 강조하지 않는다.
 *   { marks: { d: "125^\\circ", e: "?" } } — 적은 각에만 호와 글. "?"는 묻는 각(brand), 나머지는 주어진 각(geometry).
 *   n(n이 오른쪽 수평에서 올라간 각, 도), tilt(m이 기울어진 각, 도 — 평행하다고 하지 않은 문제에서 쓴다)
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Line, MathLabel, alpha, arcPath, polar, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "위아래로 놓인 두 직선 l, m과 비스듬히 가로지르는 직선 n이 만나 생긴 각",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 260],
};

const RAD = Math.PI / 180;
const X0 = 26;
const X1 = 322;
const Y_L = 82;
const Y_M = 178;
const KEYS = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
type Key = (typeof KEYS)[number];
interface Params {
  names?: boolean;
  marks?: Partial<Record<Key, string>>;
  n?: number;
  tilt?: number;
}

const num = (v: unknown, lo: number, hi: number, or: number) => (typeof v === "number" && v >= lo && v <= hi ? v : or);

export default function M1FigTransversal({ params }: AnimProps<Params>) {
  const p = params ?? {};
  const n = num(p.n, 40, 140, 65);
  const tilt = num(p.tilt, -15, 15, 0);
  const marks = p.marks ?? {};
  const run = (Y_M - Y_L) / 2 / Math.tan(n * RAD); // 두 교점은 그림 가운데를 사이에 두고 n 위에
  const mid = (X0 + X1) / 2;
  const up: Pt = [mid + run, Y_L];
  const down: Pt = [mid - run, Y_M];
  const nEnd = (at: Pt, y: number): Pt => [at[0] + (at[1] - y) / Math.tan(n * RAD), y];
  const top = nEnd(up, 16);
  const bottom = nEnd(down, 244);
  const onM = (x: number): Pt => [x, down[1] - (x - down[0]) * Math.tan(tilt * RAD)];
  /** 각이 차지하는 방향(도, 반시계가 +) */
  const range = (k: Key): [number, number] => {
    const i = KEYS.indexOf(k);
    const base = i < 4 ? 0 : tilt;
    return ([[n, base + 180], [base, n], [base + 180, n + 180], [n + 180, base + 360]] as [number, number][])[i % 4];
  };
  const m1 = onM(X1);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {KEYS.filter((k) => marks[k]).map((k) => {
        const [s, e] = range(k);
        const tone = marks[k] === "?" ? C.brand : C.geometry;
        return <path key={k} d={arcPath(KEYS.indexOf(k) < 4 ? up : down, 24, s * RAD, e * RAD, true)} style={{ fill: alpha(tone, 0.2), stroke: tone, strokeWidth: 2 }} />;
      })}
      <Line from={[X0, Y_L]} to={[X1, Y_L]} color={C.ink} width={2.3} />
      <Line from={onM(X0)} to={m1} color={C.ink} width={2.3} />
      <Line from={top} to={bottom} color={C.ink} width={2.3} />
      <Dot at={up} r={4.5} />
      <Dot at={down} r={4.5} />
      {KEYS.map((k) => {
        const text = marks[k] ?? (p.names ? k : undefined);
        if (!text) return null;
        const [s, e] = range(k);
        const ask = text === "?";
        const [x, y] = polar(KEYS.indexOf(k) < 4 ? up : down, marks[k] ? (ask ? 42 : 48) : 27, ((s + e) / 2) * RAD);
        return <MathLabel key={k} tex={text} x={x} y={y} size={ask ? 25 : marks[k] ? 20 : 22} valign="middle" color={ask ? C.brand : C.ink} />;
      })}
      <MathLabel tex="l" x={X1 + 15} y={Y_L} size={21} valign="middle" />
      <MathLabel tex="m" x={X1 + 17} y={m1[1]} size={21} valign="middle" />
      <MathLabel tex="n" x={top[0] + 15} y={top[1] + 6} size={21} valign="middle" />
    </g>
  );
}
