/**
 * 고2 도함수 — xⁿ의 미분(power-rule). '지수가 왜 앞으로 내려오는가'를 자라는 조각으로 본다.
 * 한 변이 x인 정사각형이 h만큼 자라면 xh짜리 띠 2개(초록)와 귀퉁이 h²(주황)이 붙는다 — 늘어난 넓이 2xh + h².
 * h로 나누면 2x + h, h를 줄이면 귀퉁이는 사라지고 띠 2개, 곧 길이가 x인 변 2개(2x)만 남는다.
 * 정육면체는 x²h짜리 판 3장(초록), 가는 막대 3개(xh², 주황), 작은 귀퉁이(h³)가 붙는다 —
 * 3x²h + 3xh² + h³ → h로 나누면 3x² + 3xh + h² → h를 줄이면 3x²(판의 넓은 면 3장).
 * 붙는 조각의 수(2, 3)가 앞으로 나오고, 조각 하나(x, x²)는 지수가 1 작다.
 * 정육면체는 사선 투영(깊이 축은 30° 방향, 0.55배)으로 그리고, 조각 사이를 조금 띄워(분해도) 수를 셀 수 있게 한다.
 * h는 정사각형 한 변의 0.3배, 정육면체 한 변의 약 0.28배에서 시작해 거의 0까지 줄어든다(비율 그대로).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Label, Line, MathLabel, Panel, clamp01, lerp, measureTex, mix, pts, r2, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { square: 0, divide: 4, cube: 8.5, shrink: 12.8, count: 16.4, end: 19.5 };

export const meta: AnimMeta = {
  title: "정사각형이 h만큼 자라면 띠 2개, 정육면체가 자라면 판 3장이 붙고, h로 나눠 h를 줄이면 2x와 3x²만 남는다",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.square, caption: "한 변이 $x$인 정사각형이 $h$만큼 자라요. $xh$짜리 띠 2개와 귀퉁이 $h^2$이 붙어요." },
    { at: T.divide, caption: "늘어난 넓이를 $h$로 나누면 $2x + h$예요. $h$를 줄이면 귀퉁이는 사라지고 $2x$만 남아요." },
    { at: T.cube, caption: "정육면체가 자라면 $x^2h$짜리 판 3장과 가는 막대 3개, 작은 귀퉁이 하나가 붙어요." },
    { at: T.shrink, caption: "$h$로 나누고 $h$를 줄이면 막대와 귀퉁이는 사라지고, 판 3장의 $3x^2$만 남아요." },
    { at: T.count, caption: "붙는 조각 수가 지수라 앞으로 내려와요. 조각 하나는 $x$, $x^2$으로 지수가 1 작아요." },
  ],
  still: T.end,
};

/* ───── 정사각형 ───── */

const SQ_L = 70; // 왼쪽 변
const SQ_B = 236; // 아래 변
const SQ = 112; // 한 변 x
const SQ_T = SQ_B - SQ; // 위 변
const SQ_R = SQ_L + SQ; // 오른쪽 변
const SQ_H0 = 34; // 처음 h (x의 0.3배)
const SQ_HMIN = 3;

/** 정사각형이 자란 길이 h(화면 단위): 자라고(0.5~1.7초) 줄어든다(5~6.8초) */
const sqH = (t: number) => (t < T.divide ? SQ_H0 * seg(t, 0.5, 1.7) : lerp(SQ_H0, SQ_HMIN, seg(t, 5.0, 6.8)));

function Rect({ x, y, w, h, fill, stroke }: { x: number; y: number; w: number; h: number; fill: string; stroke: string }) {
  if (w <= 0.05 || h <= 0.05) return null;
  return <rect x={r2(x)} y={r2(y)} width={r2(w)} height={r2(h)} strokeLinejoin="round" style={{ fill, stroke, strokeWidth: 1.6 }} />;
}

function Square({ t }: { t: number }) {
  const h = sqH(t);
  const named = seg(t, 1.7, 2.2); // 조각 이름·h 표시
  const thin = 1 - seg(t, 5.0, 5.5); // 띠가 얇아지면 조각 이름을 거둔다
  const corner = 1 - seg(t, 6.3, 6.8); // 귀퉁이가 사라진다
  const sides = seg(t, 6.9, 7.4); // 남은 띠 = 길이 x인 변
  return (
    <g>
      <Rect x={SQ_L} y={SQ_T} w={SQ} h={SQ} fill={C.sunken} stroke={C.inkSoft} />
      <Rect x={SQ_R} y={SQ_T} w={h} h={SQ} fill={C.geometrySoft} stroke={C.geometry} />
      <Rect x={SQ_L} y={SQ_T - h} w={SQ} h={h} fill={C.geometrySoft} stroke={C.geometry} />
      <g opacity={corner}>
        <Rect x={SQ_R} y={SQ_T - h} w={h} h={h} fill={C.numberSoft} stroke={C.number} />
      </g>
      <MathLabel tex="x^2" x={SQ_L + SQ / 2} y={SQ_T + SQ / 2} size={28} />
      <MathLabel tex="x" x={SQ_L + SQ / 2} y={SQ_B + 22} size={22} />
      <MathLabel tex="x" x={SQ_L - 17} y={SQ_T + SQ / 2} size={22} />
      <MathLabel tex="h" x={SQ_R + h / 2} y={SQ_B + 22} size={22} opacity={named} />
      <MathLabel tex="h" x={SQ_L - 17} y={SQ_T - h / 2} size={22} opacity={named} />
      <MathLabel tex="xh" x={SQ_R + h / 2} y={SQ_T + SQ / 2} size={20} color={C.geometry} opacity={named * thin} />
      <MathLabel tex="xh" x={SQ_L + SQ / 2} y={SQ_T - h / 2} size={20} color={C.geometry} opacity={named * thin} />
      <MathLabel tex="h^2" x={SQ_R + h / 2} y={SQ_T - h / 2} size={18} color={C.number} opacity={named * thin} />
      <MathLabel tex="x" x={SQ_R + h + 16} y={SQ_T + SQ / 2} size={22} color={C.geometry} opacity={sides} />
      <MathLabel tex="x" x={SQ_L + SQ / 2} y={SQ_T - h - 16} size={22} color={C.geometry} opacity={sides} />
    </g>
  );
}

/* ───── 정육면체(사선 투영) ───── */

const DX = 0.476; // 깊이 1 → 화면 오른쪽으로 (0.55 · cos 30°)
const DY = 0.275; // 깊이 1 → 화면 위로 (0.55 · sin 30°)
const CB: Pt = [62, 240]; // (0, 0, 0) — 처음 정육면체의 왼쪽 아래 앞 꼭짓점
const CX = 96; // 한 변 x
const CH0 = 27; // 처음 h
const CHMIN = 2;
const GAP = 10; // 조각 사이 틈(분해도)
const SLIDE = 30; // 판이 날아오는 거리
const AT = CX + GAP; // 오른쪽·위 조각이 시작하는 자리

type V3 = [number, number, number];
const P3 = ([X, Y, Z]: V3): Pt => [CB[0] + X + DX * Z, CB[1] - Y - DY * Z];

interface Skin {
  front: string;
  top: string;
  right: string;
  stroke: string;
}
const CUBE: Skin = { front: C.sunken, top: mix(C.sunken, C.paper, 0.55), right: mix(C.sunken, C.inkFaint, 0.35), stroke: C.inkSoft };
const SLAB: Skin = { front: C.geometrySoft, top: mix(C.geometrySoft, C.paper, 0.45), right: mix(C.geometrySoft, C.geometry, 0.3), stroke: C.geometry };
const BIT: Skin = { front: C.numberSoft, top: mix(C.numberSoft, C.paper, 0.45), right: mix(C.numberSoft, C.number, 0.3), stroke: C.number };

/** 상자 [lo, hi] — 보이는 세 면(앞 Z = lo, 위 Y = hi, 오른쪽 X = hi)만 그린다 */
function Box({ lo, hi, skin, opacity }: { lo: V3; hi: V3; skin: Skin; opacity?: number }) {
  if (opacity !== undefined && opacity <= 0) return null;
  const [x0, y0, z0] = lo;
  const [x1, y1, z1] = hi;
  const face = (corners: V3[], fill: string) => (
    <polygon points={pts(corners.map(P3))} strokeLinejoin="round" style={{ fill, stroke: skin.stroke, strokeWidth: 1.5 }} />
  );
  return (
    <g opacity={opacity}>
      {face(
        [
          [x0, y0, z0],
          [x1, y0, z0],
          [x1, y1, z0],
          [x0, y1, z0],
        ],
        skin.front,
      )}
      {face(
        [
          [x0, y1, z0],
          [x1, y1, z0],
          [x1, y1, z1],
          [x0, y1, z1],
        ],
        skin.top,
      )}
      {face(
        [
          [x1, y0, z0],
          [x1, y0, z1],
          [x1, y1, z1],
          [x1, y1, z0],
        ],
        skin.right,
      )}
    </g>
  );
}

/** 정육면체가 자란 길이 h: 줄어드는 때는 13.7~15.4초 */
const cubeH = (t: number) => lerp(CH0, CHMIN, seg(t, 13.7, 15.4));
/** 판 i(0 앞 · 1 오른쪽 · 2 위)가 날아와 붙는 정도 */
const slabIn = (t: number, i: number) => stagger(t, 9.5, 0.35, 0.7, i);
/** 막대·귀퉁이가 날아와 붙는 정도 */
const bitIn = (t: number) => seg(t, 10.9, 11.6);

/** 판 이름표·번호의 자리(앞 판의 앞면 · 오른쪽 판의 오른쪽 면 · 위 판의 윗면 가운데) */
function slabCenters(t: number): Pt[] {
  const h = cubeH(t);
  const d = [0, 1, 2].map((i) => SLIDE * (1 - slabIn(t, i)));
  return [P3([CX / 2, CX / 2, -GAP - h - d[0]]), P3([AT + h + d[1], CX / 2, CX / 2]), P3([CX / 2, AT + h + d[2], CX / 2])];
}
/** 번호 동그라미를 이름표에서 비켜 놓는 거리 */
const BADGE_OFF: Pt[] = [
  [-30, -30],
  [0, -40],
  [-46, 0],
];

function Cube({ t }: { t: number }) {
  const shown = seg(t, 8.9, 9.4);
  if (shown <= 0) return null;
  const h = cubeH(t);
  const d = [0, 1, 2].map((i) => SLIDE * (1 - slabIn(t, i)));
  const op = [0, 1, 2].map((i) => clamp01(slabIn(t, i) * 2.5));
  const b = bitIn(t);
  const db = 24 * (1 - b);
  const bitOp = clamp01(b * 2.5) * (1 - seg(t, 14.6, 15.4)); // h가 작아지면 막대·귀퉁이는 사라진다
  const xr: [number, number] = [AT + db, AT + h + db]; // 막대·귀퉁이의 오른쪽 칸
  const zf: [number, number] = [-GAP - h - db, -GAP - db]; // 막대·귀퉁이의 앞 칸
  const centers = slabCenters(t);
  const zFront = lerp(0, -GAP - h, slabIn(t, 0)); // 맨 앞 면(처음엔 정육면체, 판이 붙으면 앞 판)
  const nameIn = seg(t, 11.0, 11.5) * (1 - seg(t, 13.7, 14.2));
  const faceIn = seg(t, 15.0, 15.4);
  return (
    <g opacity={shown}>
      <Box lo={[0, 0, 0]} hi={[CX, CX, CX]} skin={CUBE} />
      <Box lo={[AT + d[1], 0, 0]} hi={[AT + h + d[1], CX, CX]} skin={SLAB} opacity={op[1]} />
      <Box lo={[0, AT + d[2], 0]} hi={[CX, AT + h + d[2], CX]} skin={SLAB} opacity={op[2]} />
      <Box lo={[xr[0], xr[0], 0]} hi={[xr[1], xr[1], CX]} skin={BIT} opacity={bitOp} />
      <Box lo={[0, 0, -GAP - h - d[0]]} hi={[CX, CX, -GAP - d[0]]} skin={SLAB} opacity={op[0]} />
      <Box lo={[xr[0], 0, zf[0]]} hi={[xr[1], CX, zf[1]]} skin={BIT} opacity={bitOp} />
      <Box lo={[0, xr[0], zf[0]]} hi={[CX, xr[1], zf[1]]} skin={BIT} opacity={bitOp} />
      <Box lo={[xr[0], xr[0], zf[0]]} hi={[xr[1], xr[1], zf[1]]} skin={BIT} opacity={bitOp} />

      {/* 변의 길이: 맨 앞 면의 아래·왼쪽 변은 x, 막대의 두께는 h */}
      <MathLabel tex="x" x={P3([CX / 2, 0, zFront])[0]} y={P3([CX / 2, 0, zFront])[1] + 22} size={22} />
      <MathLabel tex="x" x={P3([0, CX / 2, zFront])[0] - 17} y={P3([0, CX / 2, zFront])[1]} size={22} />
      <MathLabel tex="h" x={P3([(xr[0] + xr[1]) / 2, 0, zf[0]])[0]} y={P3([(xr[0] + xr[1]) / 2, 0, zf[0]])[1] + 22} size={22} opacity={bitOp} />
      <MathLabel tex="h" x={P3([0, (xr[0] + xr[1]) / 2, zf[0]])[0] - 17} y={P3([0, (xr[0] + xr[1]) / 2, zf[0]])[1]} size={22} opacity={bitOp} />

      {centers.map((c, i) => (
        <g key={i}>
          <MathLabel tex="x^2h" x={c[0]} y={c[1]} size={20} color={C.geometry} halo opacity={nameIn} />
          <MathLabel tex="x^2" x={c[0]} y={c[1]} size={20} color={C.geometry} halo opacity={faceIn} />
        </g>
      ))}
    </g>
  );
}

/** 마지막 장면: 판에 1, 2, 3 번호 */
function Badges({ t }: { t: number }) {
  const centers = slabCenters(t);
  return (
    <g>
      {centers.map((c, i) => {
        const o = stagger(t, 16.6, 0.4, 0.4, i);
        if (o <= 0) return null;
        const at: Pt = [c[0] + BADGE_OFF[i][0], c[1] + BADGE_OFF[i][1]];
        return (
          <g key={i} opacity={o}>
            <Dot at={at} r={12} color={C.gold} />
            <Label x={at[0]} y={at[1]} size={18} color={C.ink} weight="bold">
              {String(i + 1)}
            </Label>
          </g>
        );
      })}
    </g>
  );
}

/* ───── 오른쪽: 식 ───── */

const COL = 268;
const Y = { l1: 36, m1: 66, l2: 106, m2: 136, l3: 176, m3: 204 };
/** 사라지는 항의 자리 [시작 x, 끝 x] — 식 전체의 너비에서 그 항부터 끝까지(꼬리)의 너비를 빼서 잰다 */
const spanOf = (all: string, tail: string, term: string): [number, number] => {
  const start = COL + measureTex(all, 24).width - measureTex(tail, 24).width;
  return [start, start + measureTex(term, 24).width];
};
const SQ_CANCEL = [spanOf("2x + h", "h", "h")];
const CB_CANCEL = [spanOf("3x^2 + 3xh + h^2", "3xh + h^2", "3xh"), spanOf("3x^2 + 3xh + h^2", "h^2", "h^2")];

/** 사라지는 항에 빗금을 긋는다(h를 줄이는 동안) */
function Cancels({ spans, y, t, start, end }: { spans: [number, number][]; y: number; t: number; start: number; end: number }) {
  const step = (end - start) / spans.length;
  return (
    <g>
      {spans.map(([a, b], i) => (
        <Line key={i} from={[a - 2, y + 11]} to={[b + 2, y - 11]} color={C.ink} width={2} progress={seg(t, start + step * i, start + step * (i + 1))} />
      ))}
    </g>
  );
}

function Steps({ t }: { t: number }) {
  const sqGone = 1 - seg(t, 8.6, 9.0);
  const s1 = seg(t, 2.2, 2.8) * sqGone;
  const s2 = seg(t, 4.2, 4.7) * sqGone;
  const s3 = seg(t, 6.8, 7.3) * sqGone;
  const c1 = seg(t, 11.6, 12.2);
  const c2 = seg(t, 13.0, 13.5);
  const c3 = seg(t, 15.4, 15.9);
  return (
    <g>
      <g opacity={s1}>
        <Label x={COL} y={Y.l1} size={18} color={C.inkSoft} anchor="start">
          늘어난 넓이
        </Label>
        <MathLabel tex="\textcolor{geometry}{2xh} + \textcolor{number}{h^2}" x={COL} y={Y.m1} anchor="start" />
      </g>
      <g opacity={s2}>
        <MathLabel tex="h\text{로 나누면}" x={COL} y={Y.l2} size={20} color={C.inkSoft} anchor="start" />
        <MathLabel tex="\textcolor{geometry}{2x} + \textcolor{number}{h}" x={COL} y={Y.m2} anchor="start" />
        <Cancels spans={SQ_CANCEL} y={Y.m2} t={t} start={5.6} end={6.8} />
      </g>
      <g opacity={s3}>
        <MathLabel tex="h \to 0" x={COL} y={Y.l3} size={20} color={C.inkSoft} anchor="start" />
        <MathLabel tex="\textcolor{geometry}{2x}" x={COL} y={Y.m3} size={26} anchor="start" />
      </g>

      <g opacity={c1}>
        <Label x={COL} y={Y.l1} size={18} color={C.inkSoft} anchor="start">
          늘어난 부피
        </Label>
        <MathLabel tex="\textcolor{geometry}{3x^2h} + \textcolor{number}{3xh^2 + h^3}" x={COL} y={Y.m1} anchor="start" />
      </g>
      <g opacity={c2}>
        <MathLabel tex="h\text{로 나누면}" x={COL} y={Y.l2} size={20} color={C.inkSoft} anchor="start" />
        <MathLabel tex="\textcolor{geometry}{3x^2} + \textcolor{number}{3xh + h^2}" x={COL} y={Y.m2} anchor="start" />
        <Cancels spans={CB_CANCEL} y={Y.m2} t={t} start={14.4} end={15.4} />
      </g>
      <g opacity={c3}>
        <MathLabel tex="h \to 0" x={COL} y={Y.l3} size={20} color={C.inkSoft} anchor="start" />
        <MathLabel tex="\textcolor{geometry}{3x^2}" x={COL} y={Y.m3} size={26} anchor="start" />
      </g>
    </g>
  );
}

/* ───── 결과 상자 ───── */

const BOX = { x: 262, y: 224, w: 210, h: 68 };
const RES = ["(x^2)' = \\textcolor{geometry}{2}x", "(x^3)' = \\textcolor{geometry}{3}x^2"];
const RES_X = 276;
const RES_Y = [244, 274];
const ANN_X = RES_X + Math.max(...RES.map((s) => measureTex(s, 24).width)) + 18;
const ANN = ["띠 2개", "판 3장"];

function Results({ t }: { t: number }) {
  const box = seg(t, 7.4, 8.0);
  if (box <= 0) return null;
  const line = [box, seg(t, 15.5, 16.0)];
  const ann = [0, 1].map((i) => stagger(t, 17.8, 0.3, 0.4, i));
  return (
    <g>
      <Panel x={BOX.x} y={BOX.y} w={BOX.w} h={BOX.h} fill={C.goldSoft} stroke={C.gold} opacity={box} />
      {RES.map((tex, i) => (
        <g key={i}>
          <MathLabel tex={tex} x={RES_X} y={RES_Y[i]} anchor="start" opacity={line[i]} />
          <Label x={ANN_X} y={RES_Y[i]} size={18} color={C.geometry} anchor="start" opacity={ann[i]}>
            {ANN[i]}
          </Label>
        </g>
      ))}
    </g>
  );
}

export default function H2DerivPowerSlabs({ t }: AnimProps) {
  const sq = 1 - seg(t, 8.6, 9.0);
  return (
    <g>
      {sq > 0 && (
        <g opacity={sq}>
          <Square t={t} />
        </g>
      )}
      <Cube t={t} />
      <Badges t={t} />
      <Steps t={t} />
      <Results t={t} />
    </g>
  );
}
