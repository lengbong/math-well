/**
 * 고3 공간도형 — 정육면체 ABCD-EFGH 속 평면·선분. 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * params (모두 문제가 이름으로 준 것만 적는다 — 보조선·각·답은 그리지 않는다)
 * - planes: 색칠할 평면의 꼭짓점 이름들(예: ["ABCD", "ABGH"]). 첫째는 초록, 둘째는 물빛
 * - lines: 굵게 그릴 선분들(예: ["AF", "BD"])  - dot: 점으로 표시할 꼭짓점(예: "G")
 * - mid: 중점 M을 찍을 모서리(예: "AE"). 그러면 planes·lines에서 M을 쓸 수 있다
 * - edge: 한 모서리의 길이(문제가 주었을 때만, 모서리 BC에 적는다)
 * 이름 자리는 위젯 H3SpaceCubeLines와 같다: 아랫면 ABCD(A가 앞 왼쪽, B가 앞 오른쪽), 바로 위 EFGH.
 * 보이는 면 위에 놓이지 않은 선은 점선이다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Label, Line, alpha, mix, pts, type Color, type Pt } from "@/anims/kit";
import { DEG, camera, convexSolid, type V3 } from "@/anims/kit/solid";

export const meta: AnimMeta = {
  title: "꼭짓점에 이름이 붙은 정육면체 ABCD-EFGH의 겨냥도. 문제가 말한 평면이나 선분이 색으로 표시돼 있다",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 236],
};

interface Params {
  planes?: string[];
  lines?: string[];
  dot?: string;
  mid?: string;
  edge?: number;
}

const NAMES = "ABCDEFGH";
const CUBE: V3[] = [-1, 1].flatMap((z): V3[] => [[-1, -1, z], [1, -1, z], [1, 1, z], [-1, 1, z]]);
const FACES = [[4, 5, 6, 7], [0, 1, 2, 3], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
/** 꼭짓점 이름을 놓는 쪽(화면에서 오른쪽·아래가 +) */
const OUT: Pt[] = [[-15, 6], [5, 18], [16, 6], [-12, 19], [-15, -5], [13, 13], [15, -6], [-4, -15]];
const cam = camera({ yaw: 36 * DEG, pitch: 22 * DEG, scale: 62, at: [180, 120] });
const SOLID = convexSolid(cam, CUBE, FACES);

/** 두 점이 보이는 면 하나 위에 함께 있나 */
const onSeenFace = (p: V3, q: V3) =>
  [0, 1, 2].some((k) => {
    if (p[k] !== q[k] || Math.abs(p[k]) !== 1) return false;
    const n: V3 = [k === 0 ? p[0] : 0, k === 1 ? p[1] : 0, k === 2 ? p[2] : 0];
    return cam.sees(n);
  });

const list = (v: unknown): string[] => (Array.isArray(v) ? v.filter((s): s is string => typeof s === "string") : []);

export default function H3FigCube({ params }: AnimProps<Params>) {
  const at = new Map<string, V3>([...NAMES].map((k, i) => [k, CUBE[i]]));
  const [m0, m1] = [...String(params?.mid ?? "")].map((k) => at.get(k));
  if (m0 && m1) at.set("M", [(m0[0] + m1[0]) / 2, (m0[1] + m1[1]) / 2, (m0[2] + m1[2]) / 2]);
  const named = (s: string) => [...s].map((k) => at.get(k)).filter((v): v is V3 => !!v);
  const planes = list(params?.planes).map(named).filter((p) => p.length >= 3);
  const lines = list(params?.lines).map(named).filter((p) => p.length === 2);
  const M = at.get("M");
  const G = params?.dot ? at.get(params.dot) : undefined;
  const edge = params?.edge;
  const midBC = cam.project([1, 0, -1]);
  const seg = (p: V3, q: V3, key: string, color: Color, width: number) => (
    <Line key={key} from={cam.project(p)} to={cam.project(q)} dashed={!onSeenFace(p, q)} color={color} width={width} />
  );

  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {SOLID.faces.map((f, i) => f.seen && <polygon key={i} points={pts(f.points)} style={{ fill: mix(C.surface, C.ink, i === 0 ? 0.02 : 0.045) }} />)}
      {planes.map((p, i) => (
        <polygon key={i} points={pts(p.map(cam.project))} style={{ fill: alpha(i === 0 ? C.geometry : C.brand, i === 0 ? 0.2 : 0.26) }} />
      ))}
      {SOLID.edges.map((e) => (
        <Line key={`${e.i}-${e.j}`} from={e.from} to={e.to} dashed={e.hidden} color={e.hidden ? C.inkSoft : C.ink} width={e.hidden ? 1.6 : 2.2} />
      ))}
      {planes.flatMap((p, i) => p.map((v, k) => seg(v, p[(k + 1) % p.length], `${i}-${k}`, i === 0 ? C.geometry : C.brand, 3)))}
      {lines.map((p, i) => seg(p[0], p[1], `l${i}`, C.geometry, 4))}
      {M && <Dot at={cam.project(M)} r={4.5} />}
      {G && <Dot at={cam.project(G)} r={5} color={C.geometry} />}
      {[...at].map(([k, v]) => {
        const [x, y] = cam.project(v);
        const o = k === "M" ? ([-17, 0] as Pt) : OUT[NAMES.indexOf(k)];
        return (
          <Label key={k} x={x + o[0]} y={y + o[1]} size={20} weight="bold" color={C.ink}>
            {k}
          </Label>
        );
      })}
      {typeof edge === "number" && (
        <Label x={midBC[0] + 14} y={midBC[1] + 12} size={20} weight="bold" color={C.geometry}>
          {edge}
        </Label>
      )}
    </g>
  );
}
