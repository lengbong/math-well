/**
 * 중2 도형의 닮음 — 사진의 가로를 늘일 때 세로는 어떻게 해야 모양이 그대로일까.
 * 원래 사진: 가로 4칸, 세로 2칸, 얼굴은 가운데 (2, 1)의 반지름 0.75인 원.
 * 오른쪽 사진은 원래 사진의 점 (u, v)를 (5 + sx·u, sy·v)로 옮긴 것이다(가로 sx배, 세로 sy배).
 * 가로를 6칸으로(sx = 1.5) 늘인 뒤 세로를
 *   2칸 그대로(sy = 1) → 얼굴이 가로 1.125, 세로 0.75인 넓적한 타원
 *   2칸 더해 4칸(sy = 2) → 가로 1.125, 세로 1.5인 길쭉한 타원
 *   1.5배 해서 3칸(sy = 1.5) → 반지름 1.125인 원(모양 그대로).
 * 마지막에 원래 사진을 1.5배로 확대하며 옮기면 (0, 0) → (5, 0)이고 오른쪽 사진에 꼭 포개어진다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Fade, Label, alpha, coordWindow, lerp, mix, pts, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { photo: 0, wide: 3, add: 7, mult: 11, fit: 14.5, end: 18.5 };

export const meta: AnimMeta = {
  title: "가로와 세로에 같은 수를 곱해 늘여야 모양은 그대로이고 크기만 달라져요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.photo, caption: "가로 4칸, 세로 2칸인 사진이에요. 오른쪽 사진의 가로를 6칸으로 늘여 볼게요." },
    { at: T.wide, caption: "가로만 6칸으로 늘이면 세로는 2칸 그대로예요. 동그란 얼굴이 옆으로 넓적해져요." },
    { at: T.add, caption: "가로가 2칸 늘었으니 세로에도 2칸을 더하면 4칸이에요. 이번엔 얼굴이 길쭉해져요." },
    { at: T.mult, caption: "세로도 가로처럼 1.5배 해서 3칸으로 하면 얼굴이 동그란 그대로예요." },
    { at: T.fit, caption: "가로, 세로에 같은 수를 곱하면 원래 사진을 확대한 것과 꼭 포개어져요. 모양은 그대로예요." },
  ],
  still: T.end,
};

/* ───── 도형(수학 좌표, 한 칸 = 1) ───── */

const W = coordWindow({ x: [-0.45, 11.45], y: [-1.45, 4.55], box: [8, 8, 464, 284], equal: true });
const P = (p: Pt): [number, number] => [r2(W.X(p[0])), r2(W.Y(p[1]))];

/** 원래 사진의 크기와 오른쪽 사진의 왼쪽 아래 모서리 */
const PW = 4;
const PH = 2;
const COPY_X = 5;
/** 모눈: 가로 0~11, 세로 0~4 */
const GRID_W = 11;
const GRID_H = 4;

const RECT: Pt[] = [
  [0, 0],
  [PW, 0],
  [PW, PH],
  [0, PH],
];
const FACE: Pt[] = Array.from({ length: 48 }, (_, i) => {
  const a = (2 * Math.PI * i) / 48;
  return [2 + 0.75 * Math.cos(a), 1 + 0.75 * Math.sin(a)] as Pt;
});
const SMILE: Pt[] = Array.from({ length: 13 }, (_, i) => {
  const a = ((205 + (130 * i) / 12) * Math.PI) / 180;
  return [2 + 0.38 * Math.cos(a), 1.05 + 0.38 * Math.sin(a)] as Pt;
});
const EYES: Pt[] = [
  [1.72, 1.22],
  [2.28, 1.22],
];

const PHOTO_FILL = alpha(mix(C.surface, C.geometry, 0.3), 0.65);
const GOLD = C.gold;
const GOOD = C.good;
const BAD = C.bad;

/** 사진의 바탕(모눈 아래에 깐다) */
function PhotoFill({ ax, sx, sy }: { ax: number; sx: number; sy: number }) {
  const tf = (p: Pt): [number, number] => P([ax + sx * p[0], sy * p[1]]);
  return <polygon points={pts(RECT.map(tf))} style={{ fill: PHOTO_FILL }} />;
}

/** 사진 한 장의 테두리와 얼굴: 원래 사진의 점 (u, v)를 (ax + sx·u, sy·v)로 옮겨 그린다 */
function Photo({ ax, sx, sy, frame, face, ghost = false, width = 2.2 }: { ax: number; sx: number; sy: number; frame: string; face: string; ghost?: boolean; width?: number }) {
  const tf = (p: Pt): [number, number] => P([ax + sx * p[0], sy * p[1]]);
  const dash = ghost ? "7 5" : undefined;
  return (
    <g>
      <polygon points={pts(RECT.map(tf))} strokeDasharray={dash} style={{ fill: "none", stroke: frame, strokeWidth: width }} />
      <polygon points={pts(FACE.map(tf))} strokeDasharray={dash} style={{ fill: ghost ? "none" : C.surface, stroke: face, strokeWidth: width + 0.4 }} />
      {!ghost && (
        <>
          <polyline points={pts(SMILE.map(tf))} fill="none" strokeLinecap="round" style={{ stroke: C.ink, strokeWidth: 2 }} />
          {EYES.map((e, i) => {
            const [x, y] = tf(e);
            return <circle key={i} cx={x} cy={y} r={3.2} style={{ fill: C.ink }} />;
          })}
        </>
      )}
    </g>
  );
}

/** 모눈(칸 세기) */
function Grid() {
  const out = [];
  for (let i = 0; i <= GRID_W; i++) {
    const [x, y1] = P([i, 0]);
    const [, y2] = P([i, GRID_H]);
    out.push(<line key={`v${i}`} x1={x} y1={y1} x2={x} y2={y2} style={{ stroke: C.line, strokeWidth: 1 }} />);
  }
  for (let j = 0; j <= GRID_H; j++) {
    const [x1, y] = P([0, j]);
    const [x2] = P([GRID_W, j]);
    out.push(<line key={`h${j}`} x1={x1} y1={y} x2={x2} y2={y} style={{ stroke: C.line, strokeWidth: 1 }} />);
  }
  return <g>{out}</g>;
}

/** 오른쪽 사진 아래의 크기와 어떻게 바꿨는지 */
function Info({ cx, size, how, show }: { cx: number; size: string; how?: string; show: number }) {
  const [x, y1] = P([cx, -0.45]);
  const [, y2] = P([cx, -1.05]);
  return (
    <Fade show={show}>
      <Label x={x} y={y1} size={19}>
        {size}
      </Label>
      {how && (
        <Label x={x} y={y2} size={19} color={GOLD}>
          {how}
        </Label>
      )}
    </Fade>
  );
}

export default function M2SimilarPhoto({ t }: AnimProps) {
  // 1. 늘일 곳을 가리키는 화살표
  const arrow = seg(t, 0.5, 1.5) * (1 - seg(t, 3.1, 3.4));
  // 2~4. 가로 ×1.5, 세로 1 → 2 → 1.5
  const sx = 1 + 0.5 * seg(t, 3.3, 5.0);
  const sy = 1 + seg(t, 7.3, 8.8) - 0.5 * seg(t, 11.3, 12.6);
  const bad = seg(t, 4.6, 5.0) * (1 - seg(t, 12.2, 12.6));
  const good = seg(t, 12.2, 12.6);
  // 크기 글: 움직이는 동안은 지운다
  const i1 = 1 - seg(t, 3.1, 3.3);
  const i2 = seg(t, 5.1, 5.6) * (1 - seg(t, 7.1, 7.3));
  const i3 = seg(t, 8.9, 9.4) * (1 - seg(t, 11.1, 11.3));
  const i4 = seg(t, 12.7, 13.2);
  // 5. 원래 사진을 1.5배로 확대하며 옮긴다
  const gIn = seg(t, 14.6, 14.9) * (1 - seg(t, 17.2, 17.6));
  const m = seg(t, 15.0, 16.6);
  const fit = pulse(t, 16.6, 0.8);
  const same = seg(t, 16.6, 17.0);

  const faceColor = good > 0 ? mix(C.ink, GOOD, good) : mix(C.ink, BAD, bad);
  const frameColor = mix(C.ink, GOOD, same);
  const copyCx = COPY_X + (PW * sx) / 2;

  return (
    <g strokeLinejoin="round">
      {/* 원래 사진과 오른쪽 사진(바탕 → 모눈 → 테두리와 얼굴) */}
      <PhotoFill ax={0} sx={1} sy={1} />
      <PhotoFill ax={COPY_X} sx={sx} sy={sy} />
      <Grid />
      <Photo ax={0} sx={1} sy={1} frame={frameColor} face={mix(C.ink, GOOD, same)} />
      <Photo ax={COPY_X} sx={sx} sy={sy} frame={frameColor} face={faceColor} />

      {/* 1. 가로를 6칸까지 */}
      <Arrow from={P([COPY_X + PW + 0.1, PH / 2])} to={P([COPY_X + 6, PH / 2])} color={GOLD} width={3} progress={arrow} />

      {/* 5. 1.5배로 확대해 옮기는 원래 사진 */}
      <Fade show={gIn}>
        <Photo ax={lerp(0, COPY_X, m)} sx={lerp(1, 1.5, m)} sy={lerp(1, 1.5, m)} frame={GOOD} face={GOOD} ghost width={2.4 + 2 * fit} />
      </Fade>

      {/* 크기 */}
      <Label x={P([PW / 2, -0.45])[0]} y={P([PW / 2, -0.45])[1]} size={19}>
        가로 4칸, 세로 2칸
      </Label>
      <Info cx={copyCx} size="가로 4칸, 세로 2칸" show={i1} />
      <Info cx={copyCx} size="가로 6칸, 세로 2칸" how="가로 ×1.5, 세로 ×1" show={i2} />
      <Info cx={copyCx} size="가로 6칸, 세로 4칸" how="가로 +2, 세로 +2" show={i3} />
      <Info cx={copyCx} size="가로 6칸, 세로 3칸" how="가로 ×1.5, 세로 ×1.5" show={i4} />
    </g>
  );
}
