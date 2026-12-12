/**
 * 초6 층별로 나타낸 모양 — 층마다 떼어 위에서 보면 숨은 쌓기나무까지 칸으로 나온다(slice-layers 단계, 정의를 말하기 직전).
 * 모양은 도입·위젯(StackBlockBuilder)의 것: heights [[1,2,1],[0,3,1],[0,1,2]] — 1층 7개, 2층 3개, 3층 1개, 모두 11개.
 * 위젯이 처음 보여 주는 쪽(앞 오른쪽 위, yaw −32°, pitch 30°)에서는 9개만 보인다. 가운데 3층 탑의 1층과
 * 그 바로 뒤 2층 탑의 1층, 두 개가 가려진다(면 위의 점을 보는 쪽으로 쏘아 확인했다).
 * 색은 위젯의 colorByLayer와 같다: 1층 주황(number), 2층 파랑(function), 3층 초록(geometry). 진하기도 같다(윗면 0.3 · 앞뒤 0.55 · 옆 0.8).
 * 가려졌던 두 개는 이 그림의 주인공이라 brand 테두리.
 * 층을 높이는 그대로 두고 옆으로 4.4칸씩 떼어 놓으면(1층 왼쪽, 3층 오른쪽) 아래층 위가 비어 숨은 것이 보이고,
 * 바로 위에서 내려다보면 위젯의 층별 모양과 같은 차례(1층·2층·3층)로 놓인다. 위층 밑에는 층 판(3×3)을 깐다.
 * 그리는 차례: 아래층부터(위로 올라가는 시선은 아래층에 막히지 않는다), 층 안에서는 보는 쪽에서 먼 것부터.
 * 만화 소품으로 쓸 때는 params.closeup: 글 없이 쌓기나무만 크게(칸 안의 작은 그림에서도 보이게).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, MathLabel, alpha, lerp, mix, r2, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, apart: 3.0, top: 7.2, sum: 11.4, end: 15.0 };

export const meta: AnimMeta = {
  title: "쌓기나무를 층마다 떼어 위에서 보면 층별 모양이 되고, 칸을 모두 더하면 숨은 것까지 11개예요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "층마다 색을 칠한 쌓기나무예요. 1층 주황, 2층 파랑, 3층 초록이에요. 밖에서는 9개가 보여요." },
    { at: T.apart, caption: "층마다 떼어 옆으로 옮겨요. 3층 탑 밑과 그 바로 뒤에 숨어 있던 1층 쌓기나무 2개가 보여요." },
    { at: T.top, caption: "층마다 위에서 내려다보면 층별 모양이 돼요. 1층은 7칸, 2층은 3칸, 3층은 1칸이에요." },
    { at: T.sum, caption: "칸 하나가 쌓기나무 하나예요. 숨은 것까지 모두 $7 + 3 + 1 = 11$개예요." },
  ],
  still: T.end,
};

/* ───── 모양과 카메라 ───── */

type V3 = readonly [number, number, number];
const DEG = Math.PI / 180;

const SHAPE = [
  [1, 2, 1],
  [0, 3, 1],
  [0, 1, 2],
];
/** 처음 보는 쪽에서 가려지는 쌓기나무 [r, c, l] */
const HIDDEN: [number, number, number][] = [
  [1, 1, 0],
  [0, 1, 0],
];
const LAYER_COLOR = [C.number, C.function, C.geometry];
const LAYER_COUNT = [0, 1, 2].map((k) => SHAPE.flat().filter((h) => h > k).length);

/** 층별 모양 사이 거리(칸) */
const SPREAD = 4.4;
const SCREEN: Pt = [240, 130];

const apart = (t: number) => seg(t, 3.2, 5.6);
/** 떼어 놓은 1층의 숨어 있던 두 칸 위에 붙이는 이름 자리 */
const HINT: Pt = [124, 42];
const look = (t: number) => seg(t, 7.4, 9.8);

function camera(t: number, closeup: boolean) {
  const b = look(t);
  return {
    yaw: lerp(-32, 0, b) * DEG,
    pitch: lerp(30, 90, b) * DEG,
    /** 1칸: 처음 46, 떼어 놓으면 36(만화 소품은 1.45배) */
    s: lerp(46, 36, apart(t)) * (closeup ? 1.45 : 1),
    /** 화면에서 모양 가운데의 높이 */
    cy: closeup ? 124 : SCREEN[1],
  };
}
type Cam = ReturnType<typeof camera>;

const viewDir = (v: Cam): V3 => [-Math.sin(v.yaw) * Math.cos(v.pitch), Math.sin(v.pitch), Math.cos(v.yaw) * Math.cos(v.pitch)];

function project(p: V3, v: Cam): Pt {
  const x = p[0] - 1.5;
  const y = p[1] - 1.5;
  const z = p[2] - 1.5;
  const x1 = x * Math.cos(v.yaw) + z * Math.sin(v.yaw);
  const z1 = -x * Math.sin(v.yaw) + z * Math.cos(v.yaw);
  const y2 = y * Math.cos(v.pitch) - z1 * Math.sin(v.pitch);
  return [SCREEN[0] + x1 * v.s, v.cy - y2 * v.s];
}

/* ───── 층 하나 ───── */

interface Face {
  pts: V3[];
  n: V3;
  shade: number;
}
interface Cube {
  r: number;
  c: number;
  mid: V3;
  hidden: boolean;
  faces: Face[];
}

/** k층(0부터)의 쌓기나무: 떼어 놓으면 위아래 이웃이 없으니 윗면은 늘 그린다 */
function layerCubes(k: number): Cube[] {
  const on = (r: number, c: number) => r >= 0 && r < 3 && c >= 0 && c < 3 && SHAPE[r][c] > k;
  const out: Cube[] = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++) {
      if (!on(r, c)) continue;
      const [x0, x1, y0, y1, z0, z1] = [c, c + 1, k, k + 1, r, r + 1];
      const faces: Face[] = [{ pts: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], n: [0, 1, 0], shade: 0.3 }];
      if (!on(r + 1, c)) faces.push({ pts: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], n: [0, 0, 1], shade: 0.55 });
      if (!on(r - 1, c)) faces.push({ pts: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], n: [0, 0, -1], shade: 0.55 });
      if (!on(r, c + 1)) faces.push({ pts: [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], n: [1, 0, 0], shade: 0.8 });
      if (!on(r, c - 1)) faces.push({ pts: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], n: [-1, 0, 0], shade: 0.8 });
      out.push({ r, c, mid: [c + 0.5, k + 0.5, r + 0.5], hidden: HIDDEN.some(([hr, hc, hl]) => hr === r && hc === c && hl === k), faces });
    }
  return out;
}
const LAYERS = [0, 1, 2].map(layerCubes);

const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const ptsAttr = (ps: Pt[]) => ps.map((p) => `${r2(p[0])},${r2(p[1])}`).join(" ");

function Layer({ t, k, v }: { t: number; k: number; v: Cam }) {
  const vd = viewDir(v);
  const dx = (k - 1) * SPREAD * apart(t);
  const P = (p: V3) => project([p[0] + dx, p[1], p[2]], v);
  /** 1층 판은 늘 바닥, 위층 판은 떼어 놓은 뒤에 나온다 */
  const plate = k === 0 ? 1 : seg(t, 5.0, 5.6);
  const ring = seg(t, 5.8, 6.3);
  const cubes = [...LAYERS[k]].sort((a, b) => dot(a.mid, vd) - dot(b.mid, vd));
  const cells: Pt[][] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cells.push([P([c, k, r]), P([c + 1, k, r]), P([c + 1, k, r + 1]), P([c, k, r + 1])]);
  return (
    <g>
      {plate > 0 && (
        <g opacity={plate}>
          {cells.map((q, i) => (
            <polygon key={i} points={ptsAttr(q)} style={{ fill: C.sunken, stroke: C.line, strokeWidth: 1.2 }} />
          ))}
        </g>
      )}
      {cubes.map((q) => (
        <g key={`${q.r}-${q.c}`}>
          {q.faces
            .filter((f) => dot(f.n, vd) > 1e-6)
            .map((f, i) => (
              <polygon
                key={i}
                points={ptsAttr(f.pts.map(P))}
                style={{ fill: mix(C.surface, LAYER_COLOR[k], f.shade), stroke: alpha(C.ink, 0.6), strokeWidth: 1.3, strokeLinejoin: "round" }}
              />
            ))}
        </g>
      ))}
      {/* 숨어 있던 것: 위층을 떼어 낸 뒤에는 윗면만 보이니 윗면 테두리를 맨 위에 그린다 */}
      {ring > 0 &&
        cubes
          .filter((q) => q.hidden)
          .map((q) => (
            <polygon
              key={`h${q.r}-${q.c}`}
              points={ptsAttr(q.faces[0].pts.map(P))}
              opacity={ring}
              style={{ fill: "none", stroke: C.brand, strokeWidth: 3.2, strokeLinejoin: "round" }}
            />
          ))}
    </g>
  );
}

export default function E6LayerSlices({ t, params }: AnimProps<{ closeup?: boolean }>) {
  const closeup = params?.closeup === true;
  const v = camera(t, closeup);
  const sum = seg(t, 11.6, 12.1);
  const layers = [0, 1, 2].map((k) => <Layer key={k} t={t} k={k} v={v} />);
  if (closeup) return <g>{layers}</g>;
  return (
    <g>
      {layers}
      {[0, 1, 2].map((k) => (
        <Fade key={k} show={stagger(t, 10.0, 0.35, 0.35, k)}>
          <Label x={SCREEN[0] + (k - 1) * SPREAD * 36} y={210} size={20} weight="bold" color={LAYER_COLOR[k]}>
            {`${k + 1}층 ${LAYER_COUNT[k]}칸`}
          </Label>
        </Fade>
      ))}
      <Fade show={seg(t, 5.9, 6.3) * (1 - seg(t, 7.3, 7.6))}>
        <Label x={HINT[0]} y={HINT[1]} size={18} weight="bold" color={C.brand}>
          숨어 있던 2개
        </Label>
      </Fade>
      <Fade show={seg(t, 0.5, 0.9) * (1 - sum)}>
        <Label x={SCREEN[0]} y={264} size={20} color={C.inkSoft}>
          밖에서 보이는 쌓기나무 9개
        </Label>
      </Fade>
      <Fade show={sum}>
        <MathLabel tex="\textcolor{number}{7} + \textcolor{function}{3} + \textcolor{geometry}{1} = 11" x={SCREEN[0]} y={262} size={26} />
      </Fade>
    </g>
  );
}
