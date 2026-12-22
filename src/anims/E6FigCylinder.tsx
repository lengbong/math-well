/**
 * 초6 원기둥(과 원뿔·구의 "꼭 맞는 통") — 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다). 길이는 모두 params의 수(cm)대로 그린다.
 *   view "net"   = 원기둥 → 전개도. 옆면의 가로는 실제 둘레(2 × 3.14159… × 반지름), 두 밑면은 옆면 위아래 변의 가운데에 붙는다.
 *   view "label" = 캔과 잘라 놓은 라벨. 라벨은 둘레 + 겹치는 곳(glue), 겹치는 곳은 금색 칸.
 *   view "ball"  = 통에 꼭 맞게 든 공.
 *   view "gap"   = 도입 만화의 소품: 지름 × 3으로 자른 라벨을 감은 캔. 남는 틈은 실제 비율(둘레 − 지름 × 3)이다.
 * 주어진 것은 초록 선과 검은 글, 묻는 것은 brand 색과 물음표. 옆면의 가로와 밑면의 둘레를 같은 색으로 잇지 않는다(학생이 찾을 것).
 * 쓰는 문제: e6-cylinder side-width.4 · width-r2 · r-from-width · can-label · side-area, e6-cone-sphere sphere-in-cylinder.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Dim, Dot, Label, Line, alpha, mix, pathOf, type Pt } from "@/anims/kit";
import { DEG, camera, type Camera } from "@/anims/kit/solid";

export const meta: AnimMeta = {
  title: "길이가 표시된 원기둥",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 226],
};

interface Params {
  view?: "net" | "label" | "ball" | "gap";
  /** 밑면의 반지름(cm) */
  r?: number;
  /** 높이(cm) */
  h?: number;
  /** 원기둥 윗면에 그을 선: 반지름 "r" · 지름 "d" */
  line?: "r" | "d";
  /** 적을 길이: 윗면의 선 · 높이 · 옆면의 가로 · 겹치는 곳 */
  lineLabel?: string;
  hLabel?: string;
  wLabel?: string;
  /** 묻는 것 */
  ask?: "width" | "line" | "area";
  /** 라벨에서 겹치는 곳의 길이(cm) */
  glue?: number;
}

const [W, H] = [360, 226];
const PITCH = 20 * DEG;
const PAD = 14;

const GIVEN = C.geometry;
const ASK = C.brand;
const SIDE = mix(C.surface, C.geometry, 0.26);
const BASE = mix(C.surface, C.function, 0.16);

/** 밑면 둘레의 a0 → a1(라디안, 앞쪽이 −π ~ 0) */
const rim = (cam: Camera, r: number, z: number, a0: number, a1: number): Pt[] =>
  Array.from({ length: 41 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / 40;
    return cam.project([r * Math.cos(a), r * Math.sin(a), z]);
  });
const FULL = [0, 2 * Math.PI] as const;
const FRONT = [-Math.PI, 0] as const;
const BACK = [0, Math.PI] as const;

/** 세운 원기둥: 아래 밑면의 뒤쪽 둘레만 가려져 점선 */
function Can({ cam, r, h, side = SIDE, top = BASE }: { cam: Camera; r: number; h: number; side?: string; top?: string }) {
  const body = pathOf([...rim(cam, r, 0, ...FRONT), ...rim(cam, r, h, ...FRONT).reverse()], true);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={body} style={{ fill: side, stroke: C.ink, strokeWidth: 2.5 }} />
      <path d={pathOf(rim(cam, r, 0, ...BACK))} fill="none" strokeDasharray="5 5" style={{ stroke: C.inkFaint, strokeWidth: 1.6 }} />
      <path d={pathOf(rim(cam, r, h, ...FULL), true)} style={{ fill: top, stroke: C.ink, strokeWidth: 2.5 }} />
    </g>
  );
}

/** 윗면의 반지름 · 지름과 그 길이(또는 물음표) */
function TopLine({ cam, r, h, line, label, ask }: { cam: Camera; r: number; h: number; line: "r" | "d"; label?: string; ask?: boolean }) {
  const o = cam.project([0, 0, h]);
  const a = line === "d" ? cam.project([-r, 0, h]) : o;
  const b = cam.project([r, 0, h]);
  const y = cam.project([0, r, h])[1] - 14; // 윗면 바로 위
  const x = (a[0] + b[0]) / 2;
  return (
    <g>
      <Line from={a} to={b} color={ask ? ASK : GIVEN} width={3.4} />
      <Dot at={o} r={3.6} ring={false} />
      {(ask || label) && (
        <Label x={x} y={y} size={ask ? 26 : 20} weight={ask ? "bold" : undefined} color={ask ? ASK : undefined}>
          {ask || !label ? "?" : label}
        </Label>
      )}
    </g>
  );
}

/** 직사각형 안에 가로 길이 재기 */
function Across({ x, y, w, label, ask }: { x: number; y: number; w: number; label?: string; ask?: boolean }) {
  return <Dim from={[x, y]} to={[x + w, y]} label={ask ? "?" : label} size={ask ? 26 : 20} color={ask ? ASK : GIVEN} width={2.2} />;
}

const pos = (v: number | undefined, or: number) => (typeof v === "number" && v > 0 ? v : or);

export default function E6FigCylinder({ params }: AnimProps<Params>) {
  const { view = "net", line = "r", lineLabel, hLabel, wLabel, ask } = params ?? {};
  const r = pos(params?.r, 3);
  const h = pos(params?.h, 5);
  const topRoom = 28; // 윗면 위의 글 자리

  if (view === "gap") {
    const s = Math.min(200 / (2 * r), (H - 30) / (h * Math.cos(PITCH) + 2 * r * Math.sin(PITCH)));
    const cam = camera({ yaw: 0, pitch: PITCH, scale: s, at: [W / 2, H / 2], center: [0, 0, h / 2] });
    const half = (2 * Math.PI * r - 6 * r) / (2 * r); // 남는 틈의 반(라디안): 둘레 − 지름 × 3
    const lo = h * 0.1;
    const hi = h * 0.9;
    const mid = -Math.PI / 2;
    const band = (a0: number, a1: number, z0: number, z1: number) => pathOf([...rim(cam, r, z0, a0, a1), ...rim(cam, r, z1, a0, a1).reverse()], true);
    const parts = [
      [-Math.PI, mid - half],
      [mid + half, 0],
    ] as const;
    return (
      <g strokeLinejoin="round">
        <Can cam={cam} r={r} h={h} side={C.sunken} top={C.surface} />
        <path d={band(mid - half, mid + half, lo, hi)} style={{ fill: C.goldSoft }} />
        {parts.map(([a0, a1], i) => (
          <g key={i}>
            <path d={band(a0, a1, lo, hi)} style={{ fill: C.functionSoft, stroke: C.function, strokeWidth: 3 }} />
            <path d={band(a0, a1, h * 0.38, h * 0.62)} style={{ fill: mix(C.functionSoft, C.function, 0.45) }} />
          </g>
        ))}
      </g>
    );
  }

  if (view === "ball") {
    const s = Math.min(190 / (2 * r), (H - 24) / (h * Math.cos(PITCH) + 2 * r * Math.sin(PITCH)));
    const cam = camera({ yaw: 0, pitch: PITCH, scale: s, at: [W / 2 - 16, H / 2], center: [0, 0, h / 2] });
    const c = cam.project([0, 0, h / 2]);
    const right = cam.project([r, 0, 0])[0];
    return (
      <g strokeLinejoin="round" strokeLinecap="round">
        <path d={pathOf(rim(cam, r, 0, ...FULL), true)} style={{ fill: BASE }} />
        <circle cx={c[0]} cy={c[1]} r={r * s} style={{ fill: mix(C.surface, C.geometry, 0.3), stroke: C.geometry, strokeWidth: 2.5 }} />
        <path d={pathOf(rim(cam, r, 0, ...BACK))} fill="none" strokeDasharray="5 5" style={{ stroke: C.inkFaint, strokeWidth: 1.6 }} />
        <path d={pathOf(rim(cam, r, h, ...FULL), true)} style={{ fill: alpha(C.function, 0.12), stroke: C.ink, strokeWidth: 2.5 }} />
        <path d={pathOf([cam.project([-r, 0, h]), ...rim(cam, r, 0, ...FRONT), cam.project([r, 0, h])])} fill="none" style={{ stroke: C.ink, strokeWidth: 2.5 }} />
        <Line from={c} to={[c[0] + r * s, c[1]]} color={GIVEN} width={3.4} />
        <Dot at={c} r={4} ring={false} />
        {lineLabel && (
          <Label x={c[0] + (r * s) / 2} y={c[1] + 16} halo={false}>
            {lineLabel}
          </Label>
        )}
        <Dim from={[right, cam.project([0, 0, 0])[1]]} to={[right, cam.project([0, 0, h])[1]]} offset={24} label="?" size={26} color={ASK} width={2.2} />
      </g>
    );
  }

  const round = 2 * Math.PI * r; // 밑면의 둘레
  const glue = view === "label" ? Math.max(0, params?.glue ?? 0) : 0;
  const flat = round + glue;
  const between = 34; // 원기둥과 전개도(라벨) 사이
  const canH = h * Math.cos(PITCH) + 2 * r * Math.sin(PITCH);
  const s = Math.min(
    (W - 2 * PAD - between) / (2 * r + flat),
    (H - 2 * PAD - topRoom) / canH,
    view === "net" ? (H - 12) / (h + 4 * r) : (H - 2 * PAD - topRoom) / h,
  );
  const x0 = (W - (2 * r + flat) * s - between) / 2;
  const cy = view === "net" ? H / 2 : (H + topRoom) / 2;
  const cam = camera({ yaw: 0, pitch: PITCH, scale: s, at: [x0 + r * s, cy], center: [0, 0, h / 2] });
  const fx = x0 + 2 * r * s + between;
  const fw = flat * s;
  const fh = h * s;
  const fy = cy - fh / 2;
  const face = cam.project([0, -r, h / 2]); // 앞면의 가운데

  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <Can cam={cam} r={r} h={h} />
      <TopLine cam={cam} r={r} h={h} line={line} label={lineLabel} ask={ask === "line"} />
      {hLabel && <Dim from={[face[0], face[1] + (h * s * Math.cos(PITCH)) / 2 - 2]} to={[face[0], face[1] - (h * s * Math.cos(PITCH)) / 2 + 2]} label={hLabel} color={GIVEN} width={2.2} />}
      <Arrow from={[fx - between + 7, cy]} to={[fx - 7, cy]} color={C.inkFaint} width={2.5} />

      {/* 펼친 옆면(라벨) */}
      <rect x={fx} y={fy} width={fw} height={fh} style={{ fill: ask === "area" ? alpha(ASK, 0.18) : SIDE, stroke: ask === "area" ? ASK : C.ink, strokeWidth: 2.5 }} />
      {glue > 0 && (
        <g>
          <rect x={fx + round * s} y={fy} width={glue * s} height={fh} style={{ fill: C.goldSoft, stroke: C.ink, strokeWidth: 2 }} />
          <Label x={fx + fw + 2} y={fy - 14} size={18} anchor="end">
            {`겹치는 곳 ${glue} cm`}
          </Label>
        </g>
      )}
      {view === "net" &&
        [fy - r * s, fy + fh + r * s].map((y) => <circle key={y} cx={fx + fw / 2} cy={y} r={r * s} style={{ fill: BASE, stroke: C.ink, strokeWidth: 2.5 }} />)}

      {ask === "area" ? (
        <Label x={fx + fw / 2} y={cy} size={28} weight="bold" color={ASK} halo={false}>
          ?
        </Label>
      ) : (
        (ask === "width" || wLabel) && <Across x={fx} y={cy} w={fw} label={wLabel} ask={ask === "width"} />
      )}
    </g>
  );
}
