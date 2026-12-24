/**
 * 중3 원의 접선 — 모든 변이 원에 접하는 삼각형·사각형의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * - sides 3: "내접원과 세 변"(incircle-piece). AB = 9, BC = 11, CA = 8, 접점 P·Q·R, 선분 BQ를 묻는다.
 * - sides 4: "원에 외접하는 사각형"(circumscribed-quad). AB = 8, BC = 11, CD = 10, 변 DA를 묻는다.
 * 꼭짓점에서 접점까지의 길이(아래 pieces)로 원의 반지름과 꼭짓점 자리를 계산해 그린다. 이 길이와,
 * 한 꼭짓점의 두 조각이 같다는 것은 학생이 찾는 것이라 표시하지 않는다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dim, Dot, Label, Line, MathLabel, coordWindow, mid, pts, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "모든 변이 원에 접하는 다각형. 몇 변의 길이가 주어지고 물음표로 표시한 선분의 길이를 묻는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 284],
};

type Vec = [number, number];
const NAMES = ["A", "B", "C", "D"];
const GIVEN = C.inkSoft;
const ASK = C.brand;

/** 접점까지의 길이(A, B, C(, D) 차례) → 꼭짓점과 접점. 중심이 원점이고 변 BC가 맨 아래 가로로 놓인다 */
function build(pieces: number[]) {
  const n = pieces.length;
  const area = (r: number) => pieces.reduce((s, p) => s + Math.atan(p / r), 0);
  // 중심에서 본 절반 각의 합이 180°가 되는 반지름(이분법)
  let lo = 0.1;
  let hi = 40;
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (area(m) > Math.PI) lo = m;
    else hi = m;
  }
  const r = (lo + hi) / 2;
  const half = pieces.map((p) => Math.atan(p / r));
  // touch[k]: k번째 변(꼭짓점 k와 k+1 사이)의 접점 방향. 변 BC가 −90°, 꼭짓점은 반시계 방향으로 A → B → C
  const touch: number[] = [];
  touch[1] = -Math.PI / 2;
  touch[0] = touch[1] - 2 * half[1];
  for (let k = 2; k < n; k++) touch[k] = touch[k - 1] + 2 * half[k];
  const verts = pieces.map((p, k): Vec => {
    const d = Math.hypot(r, p);
    const a = touch[k] - half[k];
    return [d * Math.cos(a), d * Math.sin(a)];
  });
  return { r, verts, touch: touch.map((a): Vec => [r * Math.cos(a), r * Math.sin(a)]) };
}

const TRI = build([3, 6, 5]); // AB = 3 + 6, BC = 6 + 5, CA = 5 + 3
const QUAD = build([3, 5, 6, 4]); // AB = 3 + 5, BC = 5 + 6, CD = 6 + 4

/** 도형이 상자 한가운데 오는 좌표 창 */
function windowOf(verts: Vec[], box: [number, number, number, number]) {
  const xs = verts.map((v) => v[0]);
  const ys = verts.map((v) => v[1]);
  return coordWindow({ x: [Math.min(...xs), Math.max(...xs)], y: [Math.min(...ys), Math.max(...ys)], box, equal: true });
}
const TRI_W = windowOf(TRI.verts, [38, 34, 284, 186]);
const QUAD_W = windowOf(QUAD.verts, [40, 34, 280, 212]);

export default function M3FigTangentialPolygon({ params }: AnimProps<{ sides?: 3 | 4 }>) {
  const quad = params?.sides === 4;
  const shape = quad ? QUAD : TRI;
  const W = quad ? QUAD_W : TRI_W;
  const v = shape.verts.map((p): Pt => W.P(p[0], p[1]));
  const n = v.length;
  const o = W.P(0, 0);
  const touch = shape.touch.map((p): Pt => W.P(p[0], p[1]));
  /** 이름 자리: 중심에서 꼭짓점 쪽으로 k만큼 더 */
  const away = (p: Pt, k: number): Pt => {
    const d = Math.hypot(p[0] - o[0], p[1] - o[1]);
    return [p[0] + ((p[0] - o[0]) / d) * k, p[1] + ((p[1] - o[1]) / d) * k];
  };
  const labels = quad ? ["8", "11", "10", "?"] : ["9", "11", "8"];
  const mBQ = mid(v[1], touch[1]);

  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <circle cx={o[0]} cy={o[1]} r={shape.r * W.ux} style={{ fill: "none", stroke: C.geometry, strokeWidth: 2.4 }} />
      <polygon points={pts(v)} style={{ fill: "none", stroke: C.ink, strokeWidth: 2.5 }} />

      {/* 묻는 선분 */}
      {quad ? <Line from={v[3]} to={v[0]} color={ASK} width={4} /> : <Line from={v[1]} to={touch[1]} color={ASK} width={4} />}
      {!quad && <MathLabel tex="?" x={mBQ[0] + 2} y={mBQ[1] - 17} size={24} valign="middle" color={ASK} />}

      {/* 변의 길이 — 접점 이름이 있는 삼각형은 변 전체를 재는 치수선으로, 사각형은 변 옆에 수만 */}
      {labels.map((t, k) => {
        if (!quad) return <Dim key={k} from={v[k]} to={v[(k + 1) % n]} offset={26} label={t} size={20} color={GIVEN} />;
        const m = mid(v[k], v[(k + 1) % n]);
        const d = Math.hypot(touch[k][0] - o[0], touch[k][1] - o[1]);
        return (
          <Label key={k} x={m[0] + ((touch[k][0] - o[0]) / d) * 18} y={m[1] + ((touch[k][1] - o[1]) / d) * 18} size={t === "?" ? 24 : 20} color={t === "?" ? ASK : C.ink}>
            {t}
          </Label>
        );
      })}

      {v.map((p, k) => (
        <g key={k}>
          <Dot at={p} r={4.5} />
          <MathLabel tex={NAMES[k]} x={away(p, quad || k ? 20 : 30)[0]} y={away(p, quad || k ? 20 : 30)[1]} size={21} valign="middle" />
        </g>
      ))}
      {quad ? (
        <>
          <Dot at={o} r={4} />
          <MathLabel tex="O" x={o[0] + 15} y={o[1] + 2} size={20} valign="middle" color={C.inkSoft} />
        </>
      ) : (
        touch.map((p, k) => (
          <g key={k}>
            <Dot at={p} r={4.5} />
            <MathLabel tex={["P", "Q", "R"][k]} x={away(p, -18)[0]} y={away(p, -18)[1]} size={20} valign="middle" />
          </g>
        ))
      )}
    </g>
  );
}
