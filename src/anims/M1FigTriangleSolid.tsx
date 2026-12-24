/**
 * 중1 다면체 — 문제 그림·만화 소품 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 합동인 정삼각형 2n개로만 둘러싸인 입체: 가운데 정n각형의 변마다 위아래로 정삼각형을 하나씩 붙인 모양(n = 3, 4, 5).
 * 자리: 모서리 길이를 1로 두면 가운데 정n각형의 반지름 R = 1 ÷ 2sin(180° ÷ n), 위·아래 꼭짓점의 높이는 √(1 − R²) — 모든 면이 꼭 정삼각형이 된다.
 * 한 꼭짓점에 모인 면의 수는 적지 않는다(학생이 볼 것).
 * 쓰는 곳: m1-polyhedron regular 단계의 문제(n = 3, 면 6개), 마무리 만화의 소품(n = 5, 면 10개).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Line, mix, pts } from "@/anims/kit";
import { DEG, camera, convexSolid, type V3 } from "@/anims/kit/solid";

const W = 360;
const H = 210;

export const meta: AnimMeta = {
  title: "합동인 정삼각형으로만 둘러싸인 입체",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [W, H],
};

interface Params {
  /** 가운데 정다각형의 변의 수(3~5). 면은 2n개 */
  n?: number;
}

/** 모서리가 서로 겹쳐 보이지 않는 방향 */
const YAW: Record<number, number> = { 3: 16, 4: 24, 5: 10 };

export default function M1FigTriangleSolid({ params }: AnimProps<Params>) {
  const n = params?.n === 4 || params?.n === 5 ? params.n : 3;
  const R = 1 / (2 * Math.sin(Math.PI / n));
  const top = Math.sqrt(1 - R * R);
  const ring = Array.from({ length: n }, (_, i): V3 => {
    const a = (-90 + (360 * i) / n) * DEG;
    return [R * Math.cos(a), R * Math.sin(a), 0];
  });
  const vertices: V3[] = [...ring, [0, 0, top], [0, 0, -top]];
  const faces = ring.flatMap((_, i) => [
    [i, (i + 1) % n, n],
    [i, (i + 1) % n, n + 1],
  ]);
  const cam0 = camera({ yaw: YAW[n] * DEG, pitch: 16 * DEG, scale: 1, at: [0, 0] });
  const flat = vertices.map(cam0.project);
  const xs = flat.map((p) => p[0]);
  const ys = flat.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const s = Math.min((W - 40) / (x1 - x0), (H - 28) / (y1 - y0));
  const cam = camera({ yaw: YAW[n] * DEG, pitch: 16 * DEG, scale: s, at: [W / 2 - ((x0 + x1) / 2) * s, H / 2 - ((y0 + y1) / 2) * s] });
  const solid = convexSolid(cam, vertices, faces);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {solid.faces.map((f, i) => f.seen && <polygon key={i} points={pts(f.points)} style={{ fill: mix(C.surface, C.geometry, i % 2 === 0 ? 0.16 : 0.3) }} />)}
      {solid.edges.map((e) => (
        <Line key={`${e.i}-${e.j}`} from={e.from} to={e.to} dashed={e.hidden} color={e.hidden ? C.inkSoft : C.ink} width={e.hidden ? 1.8 : 2.6} />
      ))}
      {vertices.map((v, i) => (
        <Dot key={i} at={cam.project(v)} r={4.5} />
      ))}
    </g>
  );
}
