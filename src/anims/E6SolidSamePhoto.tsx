/**
 * 초6 쌓기나무와 위·앞·옆 모양 — 사진 한 장으로는 개수를 알 수 없다(hidden 단계, 규칙을 말로 정리하기 직전).
 * 모양 나는 도입·위젯(StackBlockBuilder)의 모양(8개), 모양 가는 나에서 3층 탑 바로 뒤의 1개를 뺀 모양(7개).
 * 위젯의 처음 보기와 거의 같은 앞 오른쪽 위(yaw −32°, pitch 35°)에서 찍으면 그 1개는 3층 탑과 2층 탑에 완전히 가려져
 * 두 사진이 똑같다. 함께 돌려 왼쪽 옆에서 보면 다르고, 위에서 내려다보며 자리마다 쌓은 개수를 쓰면 7개와 8개.
 * 쌓기나무 색·진하기는 위젯과 같다(주황, 윗면 0.3 · 앞뒤 면 0.55 · 옆면 0.8). 숨은 쌓기나무와 가의 빈자리는
 * 이 그림의 주인공이라 brand. 칸 좌표도 위젯과 같다: heights[r][c], r=0 뒤 · r=2 앞, c=0 왼쪽.
 * 정사영이라 같은 크기 정육면체는 보는 쪽 방향의 깊이(먼 것부터) 순서로 그리면 겹침이 맞다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, alpha, lerp, mix, r2, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, turn: 3.4, top: 7.6, back: 12.2, end: 15.6 };

export const meta: AnimMeta = {
  title: "같은 쪽에서 찍은 사진이 똑같은 쌓기나무 모양 두 개를 돌려 보고 위에서 세면 7개와 8개로 달라요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "모양 가와 나를 같은 쪽에서 찍은 사진이에요. 보이는 쌓기나무는 둘 다 7개예요." },
    { at: T.turn, caption: "두 모양을 돌려 왼쪽 옆에서 봐요. 3층 탑 뒤에 가는 빈자리, 나는 숨은 쌓기나무가 있어요." },
    { at: T.top, caption: "위에서 내려다보며 자리마다 쌓은 개수를 써요. 가는 모두 7개, 나는 모두 8개예요." },
    { at: T.back, caption: "처음 쪽으로 돌아오면 두 사진은 또 똑같아요. 사진 한 장으로는 개수를 알 수 없어요." },
  ],
  still: T.end,
};

/* ───── 두 모양과 카메라 ───── */

type V3 = readonly [number, number, number];
const DEG = Math.PI / 180;
interface View {
  yaw: number;
  pitch: number;
}
/** 사진: 앞 오른쪽 위(위젯의 처음 보기보다 조금 더 내려다봐서 뒷줄 두 개가 보인다) */
const PHOTO: View = { yaw: -32 * DEG, pitch: 35 * DEG };
/** 왼쪽 옆 위 */
const SIDE: View = { yaw: 70 * DEG, pitch: 35 * DEG };
/** 바로 위(앞이 아래) */
const TOP: View = { yaw: 0, pitch: 90 * DEG };

const SHAPE_A = [
  [1, 1, 0],
  [0, 0, 0],
  [3, 2, 0],
];
const SHAPE_B = [
  [1, 1, 0],
  [1, 0, 0],
  [3, 2, 0],
];
/** 3층 탑 바로 뒤 */
const HID = { r: 1, c: 0 };

/** 1칸 = 42 */
const S = 42;
const CENTER: V3 = [1.5, 1, 1.5];
/** 두 사진의 가운데 */
const PANEL_X = [123, 357];
const PANEL_Y = 122;
const FRAME = { w: 222, h: 218, top: 22 };

function viewAt(t: number): View {
  if (t < 7.8) return { yaw: lerp(PHOTO.yaw, SIDE.yaw, seg(t, 3.7, 6.2)), pitch: PHOTO.pitch };
  if (t < 12.5) {
    const p = seg(t, 7.8, 10.0);
    return { yaw: lerp(SIDE.yaw, TOP.yaw, p), pitch: lerp(SIDE.pitch, TOP.pitch, p) };
  }
  const p = seg(t, 12.5, 14.7);
  return { yaw: lerp(TOP.yaw, PHOTO.yaw, p), pitch: lerp(TOP.pitch, PHOTO.pitch, p) };
}

/** 보는 사람 쪽을 가리키는 방향(바깥 법선과 내적이 양수인 면이 보인다) */
const viewDir = (v: View): V3 => [-Math.sin(v.yaw) * Math.cos(v.pitch), Math.sin(v.pitch), Math.cos(v.yaw) * Math.cos(v.pitch)];

function project(p: V3, v: View, o: Pt): Pt {
  const x = p[0] - CENTER[0];
  const y = p[1] - CENTER[1];
  const z = p[2] - CENTER[2];
  const x1 = x * Math.cos(v.yaw) + z * Math.sin(v.yaw);
  const z1 = -x * Math.sin(v.yaw) + z * Math.cos(v.yaw);
  const y2 = y * Math.cos(v.pitch) - z1 * Math.sin(v.pitch);
  return [o[0] + x1 * S, o[1] - y2 * S];
}

/* ───── 쌓기나무 하나의 면 ───── */

interface Face {
  pts: V3[];
  n: V3;
  shade: number;
}
interface Cube {
  r: number;
  c: number;
  l: number;
  mid: V3;
  faces: Face[];
}

function cubesOf(h: number[][]): Cube[] {
  const at = (r: number, c: number) => (r >= 0 && r < 3 && c >= 0 && c < 3 ? h[r][c] : 0);
  const out: Cube[] = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++)
      for (let l = 0; l < h[r][c]; l++) {
        const [x0, x1, y0, y1, z0, z1] = [c, c + 1, l, l + 1, r, r + 1];
        const faces: Face[] = [];
        if (l === h[r][c] - 1)
          faces.push({ pts: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], n: [0, 1, 0], shade: 0.3 });
        if (at(r + 1, c) <= l) faces.push({ pts: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], n: [0, 0, 1], shade: 0.55 });
        if (at(r - 1, c) <= l) faces.push({ pts: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], n: [0, 0, -1], shade: 0.55 });
        if (at(r, c + 1) <= l) faces.push({ pts: [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], n: [1, 0, 0], shade: 0.8 });
        if (at(r, c - 1) <= l) faces.push({ pts: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], n: [-1, 0, 0], shade: 0.8 });
        out.push({ r, c, l, mid: [c + 0.5, l + 0.5, r + 0.5], faces });
      }
  return out;
}
const CUBES = [cubesOf(SHAPE_A), cubesOf(SHAPE_B)];
const isHidden = (q: Cube) => q.r === HID.r && q.c === HID.c;

const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const ptsAttr = (ps: Pt[]) => ps.map((p) => `${r2(p[0])},${r2(p[1])}`).join(" ");

/** 사진에 보이는 7개(두 모양이 같다)와 숫자를 붙일 자리: 앞의 3층 탑, 2층 탑, 뒤의 두 개 */
const SEEN: V3[] = [
  [0.5, 0.5, 3],
  [0.5, 1.5, 3],
  [0.5, 2.5, 3],
  [1.5, 0.5, 3],
  [1.5, 1.5, 3],
  [2, 0.55, 0.45],
  [0.5, 1, 0.3],
];
const seenAt = (t: number, i: number) => stagger(t, 0.6, 0.3, 0.3, i);

/* ───── 사진 한 장 ───── */

function Stack({ t, k, v, o }: { t: number; k: number; v: View; o: Pt }) {
  const h = k === 0 ? SHAPE_A : SHAPE_B;
  const vd = viewDir(v);
  const P = (p: V3) => project(p, v, o);
  const tint = seg(t, 3.7, 4.2);
  const cubes = [...CUBES[k]].sort((a, b) => dot(a.mid, vd) - dot(b.mid, vd));
  const floor: Pt[][] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) floor.push([P([c, 0, r]), P([c + 1, 0, r]), P([c + 1, 0, r + 1]), P([c, 0, r + 1])]);
  const empty = [P([HID.c + 0.08, 0, HID.r + 0.08]), P([HID.c + 0.92, 0, HID.r + 0.08]), P([HID.c + 0.92, 0, HID.r + 0.92]), P([HID.c + 0.08, 0, HID.r + 0.92])];
  const tail = P([1.5, 0, 3.6]);
  const head = P([1.5, 0, 3.15]);
  const word = P([1.5, 0, 3.95]);
  const ang = Math.atan2(head[1] - tail[1], head[0] - tail[0]);
  const wing = (s: number): Pt => [head[0] - 9 * Math.cos(ang + s), head[1] - 9 * Math.sin(ang + s)];
  const numbers = seg(t, 10.1, 10.5) * (1 - seg(t, 12.2, 12.45));
  return (
    <g>
      {floor.map((q, i) => (
        <polygon key={i} points={ptsAttr(q)} style={{ fill: C.sunken, stroke: C.line, strokeWidth: 1.2 }} />
      ))}
      {k === 0 && tint > 0 && (
        <polygon points={ptsAttr(empty)} style={{ fill: alpha(C.brandSoft, 0.9 * tint), stroke: C.brand, strokeWidth: 2.2, strokeDasharray: "5 4", strokeOpacity: tint }} />
      )}
      <g style={{ stroke: C.brand, strokeWidth: 2.2 }}>
        <line x1={r2(tail[0])} y1={r2(tail[1])} x2={r2(head[0])} y2={r2(head[1])} />
        <polygon points={ptsAttr([head, wing(0.5), wing(-0.5)])} style={{ fill: C.brand, strokeLinejoin: "round" }} />
      </g>
      <Label x={word[0]} y={word[1]} size={18} color={C.brand} weight="bold">
        앞
      </Label>
      {cubes.map((q) => {
        const hid = k === 1 && isHidden(q) ? tint : 0;
        return (
          <g key={`${q.r}-${q.c}-${q.l}`}>
            {q.faces
              .filter((f) => dot(f.n, vd) > 1e-6)
              .map((f, i) => (
                <polygon
                  key={i}
                  points={ptsAttr(f.pts.map(P))}
                  style={{
                    fill: mix(mix(C.surface, C.number, f.shade), mix(C.surface, C.brand, f.shade), hid),
                    stroke: alpha(C.ink, 0.6),
                    strokeWidth: 1.3,
                    strokeLinejoin: "round",
                  }}
                />
              ))}
          </g>
        );
      })}
      {numbers > 0 &&
        h.flatMap((row, r) =>
          row.map((n, c) => {
            if (!n) return null;
            const p = P([c + 0.5, n, r + 0.5]);
            return (
              <Label key={`n${r}-${c}`} x={p[0]} y={p[1]} size={22} weight="bold" opacity={numbers} halo={false}>
                {String(n)}
              </Label>
            );
          }),
        )}
      {SEEN.map((s, i) => {
        const p = seenAt(t, i) * (1 - seg(t, 3.4, 3.7));
        if (p <= 0) return null;
        const at = P(s);
        return (
          <g key={`s${i}`} opacity={p}>
            <circle cx={r2(at[0])} cy={r2(at[1])} r={12} style={{ fill: C.goldSoft, stroke: C.gold, strokeWidth: 2 }} />
            <Label x={at[0]} y={at[1] + 0.5} size={18} weight="bold" halo={false}>
              {String(i + 1)}
            </Label>
          </g>
        );
      })}
    </g>
  );
}

export default function E6SolidSamePhoto({ t }: AnimProps) {
  const v = viewAt(t);
  const seen = SEEN.filter((_, i) => seenAt(t, i) > 0.95).length;
  const total = seg(t, 11.2, 11.6);
  return (
    <g>
      {PANEL_X.map((x, k) => (
        <g key={k}>
          <rect x={x - FRAME.w / 2} y={FRAME.top} width={FRAME.w} height={FRAME.h} rx={14} style={{ fill: C.surface, stroke: C.line, strokeWidth: 1.5 }} />
          <Label x={x - FRAME.w / 2 + 20} y={FRAME.top + 20} size={22} weight="bold">
            {k === 0 ? "가" : "나"}
          </Label>
          <Stack t={t} k={k} v={v} o={[x, PANEL_Y]} />
          <Fade show={seg(t, 0.4, 0.7)}>
            <Label x={x} y={256} size={18} color={C.inkSoft}>
              {`사진에 보이는 것 ${seen}개`}
            </Label>
          </Fade>
          <Fade show={total}>
            <Label x={x} y={278} size={20} weight="bold" color={k === 1 ? C.brand : C.ink}>
              {k === 0 ? "모두 7개" : "모두 8개"}
            </Label>
          </Fade>
        </g>
      ))}
    </g>
  );
}
