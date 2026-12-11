/**
 * 중1 반비례 — 넓이가 12로 정해진 직사각형에서 가로가 2배·3배가 되면 왜 세로는 ½배·⅓배일까.
 * 1 m² 칸 12개로 만든 가로 2, 세로 6의 텃밭을 자르고 옆에 붙여 모양만 바꾼다.
 * 세로를 반으로 잘라 위 도막을 옆에 붙이면 4 × 3, 처음 모양을 세 도막으로 잘라 늘어놓으면 6 × 2.
 * 칸 수(넓이)는 그대로라서 가로가 몇 배가 되면 세로는 그만큼 나눠진다.
 * 가로(x)는 주황, 세로(y)는 파랑 — 레슨·넓이 위젯(ConstantAreaRect)과 같은 약속이다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, Line, MathLabel, alpha, pulse, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { build: 0, half: 3.5, third: 8.5, sum: 13.5, end: 17.5 };

export const meta: AnimMeta = {
  title: "칸 12개로 모양만 바꾸면",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.build, caption: "넓이 12 m²인 텃밭을 1 m² 칸 12개로 나타냈어요. 가로 2 m, 세로 6 m예요." },
    { at: T.half, caption: "세로를 반으로 잘라 위 도막을 옆에 붙여요. 가로는 2배인 4 m, 세로는 $\\frac{1}{2}$배인 3 m예요." },
    { at: T.third, caption: "처음 모양으로 되돌려 세 도막으로 잘라 늘어놓아요. 가로는 3배인 6 m, 세로는 $\\frac{1}{3}$배인 2 m예요." },
    { at: T.sum, caption: "칸 12개로 모양만 바꿨어요. 가로가 2배, 3배가 되면 세로는 $\\frac{1}{2}$배, $\\frac{1}{3}$배가 돼요." },
  ],
  still: T.end,
};

/** 텃밭: 왼쪽 아래 꼭짓점과 1 m의 길이 */
const OX = 44;
const OY = 248;
const U = 28;
const px = (col: number) => OX + col * U;
const py = (row: number) => OY - row * U;

/** 오른쪽 표: 가로·세로 칸의 가운데, 줄 높이 */
const XC = 330;
const YC = 404;
const ROWS = [96, 146, 196];
const DIMS: [number, number][] = [
  [2, 6],
  [4, 3],
  [6, 2],
];
/** 처음 모양과 견준 배수: [가로, 세로] */
const TAGS: [string, string][] = [
  ["\\times 2", "\\times \\frac{1}{2}"],
  ["\\times 3", "\\times \\frac{1}{3}"],
];

/** 처음 모양(가로 2, 세로 6)의 칸 12개: [열, 행], 행 0이 맨 아래. 번호는 아래 줄부터 1, 2, 3, … */
const CELLS: [number, number][] = Array.from({ length: 12 }, (_, i) => [i % 2, Math.floor(i / 2)]);

/** 가로 w, 세로 h인 텃밭의 가로(주황, 아래 변)·세로(파랑, 오른쪽 변)와 그 길이. 이어 붙인 자리에는 눈금 */
function Edges({ w, h, show, draw = 1 }: { w: number; h: number; show: number; draw?: number }) {
  if (show <= 0) return null;
  const joints = Array.from({ length: w / 2 - 1 }, (_, k) => 2 * (k + 1));
  return (
    <g opacity={show}>
      <Line from={[px(0), OY]} to={[px(w), OY]} color={C.gold} width={4} progress={draw} />
      <Line from={[px(w), OY]} to={[px(w), py(h)]} color={C.function} width={4} progress={draw} />
      {joints.map((c) => (
        <Line key={c} from={[px(c), OY - 7]} to={[px(c), OY + 7]} color={C.gold} width={2.5} />
      ))}
      <Fade show={draw}>
        <Label x={px(w / 2)} y={OY + 17} size={18} color={C.gold} weight="bold">
          {`${w} m`}
        </Label>
        <Label x={px(w) + 9} y={py(h / 2)} size={18} anchor="start" color={C.function} weight="bold">
          {`${h} m`}
        </Label>
      </Fade>
    </g>
  );
}

/** 지나간 모양의 테두리(점선) */
function Ghost({ w, h, show }: { w: number; h: number; show: number }) {
  if (show <= 0) return null;
  return (
    <rect
      x={px(0)}
      y={py(h)}
      width={w * U}
      height={h * U}
      opacity={show}
      style={{ fill: "none", stroke: alpha(C.inkSoft, 0.75), strokeWidth: 1.5, strokeDasharray: "5 4" }}
    />
  );
}

/** 자르는 선(처음 모양을 가로지르는 점선) */
function Cut({ row, show }: { row: number; show: number }) {
  if (show <= 0) return null;
  return (
    <g opacity={show}>
      <Line from={[px(0) - 10, py(row)]} to={[px(2) + 10, py(row)]} color={C.ink} width={2} dashed />
    </g>
  );
}

export default function M1TwelveTiles({ t }: AnimProps) {
  // 1. 가로 2 · 세로 6인 텃밭의 칸을 1부터 12까지 센다
  // 2. 세로를 반으로: 위 도막(행 3~5)이 오른쪽으로 2칸 → 아래로 3칸. 3장에서 거꾸로 되돌아온다
  const r1 = seg(t, 4.2, 5.1) - seg(t, 9.3, 9.9);
  const d1 = seg(t, 5.2, 6.0) - seg(t, 8.7, 9.3);
  const hl1 = seg(t, 4.0, 4.2) - seg(t, 6.0, 6.2) + seg(t, 8.6, 8.8) - seg(t, 9.9, 10.1);
  // 3. 세 도막으로: 도막 k(행 2k, 2k+1)가 오른쪽으로 2k칸 → 아래로 2k칸
  const r2 = seg(t, 10.4, 11.3);
  const d2 = seg(t, 11.3, 12.1);
  const hl2 = seg(t, 10.2, 10.4) - seg(t, 12.1, 12.3);
  // 테두리·점선·자르는 선
  const eA = 1 - seg(t, 3.6, 3.9);
  const eB = seg(t, 6.1, 6.6) - seg(t, 8.6, 8.9);
  const eBdraw = seg(t, 6.1, 6.6);
  const eCdraw = seg(t, 12.2, 12.7);
  const gA = seg(t, 4.3, 4.7) - seg(t, 9.6, 9.9) + seg(t, 10.5, 10.9);
  const gB = seg(t, 8.6, 9.0);
  const cutHalf = seg(t, 3.8, 4.1) - seg(t, 4.9, 5.2);
  const cutThird = seg(t, 10.0, 10.3) - seg(t, 11.1, 11.4);
  // 표와 깨달음
  const rows = [seg(t, 1.9, 2.4), seg(t, 6.7, 7.2), seg(t, 12.6, 13.1)];
  const motto = seg(t, 14.6, 15.1);
  const tagGlow = pulse(t, 15.2, 1.2);

  return (
    <g>
      {/* 지나간 모양 */}
      <Ghost w={2} h={6} show={gA} />
      <Ghost w={4} h={3} show={gB} />

      {/* 칸 12개: 옮기는 도막은 진하게 */}
      {CELLS.map(([c, r], i) => {
        const k = Math.floor(r / 2);
        const top = r >= 3;
        const col = c + (top ? 2 * r1 : 0) + 2 * k * r2;
        const row = r - (top ? 3 * d1 : 0) - 2 * k * d2;
        const hl = (top ? hl1 : 0) + (k > 0 ? hl2 : 0);
        const cx = px(col) + U / 2;
        const cy = py(row) - U / 2;
        const count = stagger(t, 0.3, 0.1, 0.25, i) - seg(t, 3.6, 3.9) + stagger(t, 13.7, 0.05, 0.3, i);
        return (
          <g key={i}>
            <rect
              x={cx - (U - 2) / 2}
              y={cy - (U - 2) / 2}
              width={U - 2}
              height={U - 2}
              rx={3}
              style={{ fill: alpha(C.brand, 0.2 + 0.25 * hl), stroke: alpha(C.brand, 0.5 + 0.4 * hl), strokeWidth: 1.2 + hl }}
            />
            {count > 0 && (
              <Label x={cx} y={cy} size={18} color={C.brandDeep} weight="bold" halo={false} opacity={count}>
                {String(i + 1)}
              </Label>
            )}
          </g>
        );
      })}
      <Label x={px(1)} y={py(6) - 18} size={18} color={C.inkSoft}>
        한 칸 = 1 m²
      </Label>

      {/* 자르는 선 */}
      <Cut row={3} show={cutHalf} />
      <Cut row={2} show={cutThird} />
      <Cut row={4} show={cutThird} />

      {/* 가로·세로 */}
      <Edges w={2} h={6} show={eA} />
      <Edges w={4} h={3} show={eB} draw={eBdraw} />
      <Edges w={6} h={2} show={eCdraw} draw={eCdraw} />

      {/* 오른쪽 표 */}
      <Fade show={rows[0]}>
        <Label x={XC} y={44} size={18} color={C.inkSoft}>
          가로(m)
        </Label>
        <Label x={YC} y={44} size={18} color={C.inkSoft}>
          세로(m)
        </Label>
        <Line from={[XC - 44, 62]} to={[YC + 44, 62]} color={C.line} width={1.5} />
      </Fade>
      {DIMS.map(([w, h], i) => (
        <Fade key={`r${i}`} show={rows[i]}>
          <Label x={XC} y={ROWS[i]} size={24} color={C.gold} weight="bold">
            {String(w)}
          </Label>
          <Label x={YC} y={ROWS[i]} size={24} color={C.function} weight="bold">
            {String(h)}
          </Label>
          {i > 0 && (
            <>
              <MathLabel tex={TAGS[i - 1][0]} x={XC - 24} y={ROWS[i]} size={20} anchor="end" color={C.gold} />
              <MathLabel tex={TAGS[i - 1][1]} x={YC + 24} y={ROWS[i]} size={20} anchor="start" color={C.function} />
            </>
          )}
        </Fade>
      ))}
      {tagGlow > 0 && (
        <rect
          x={XC - 62}
          y={ROWS[1] - 26}
          width={YC - XC + 124}
          height={ROWS[2] - ROWS[1] + 52}
          rx={10}
          opacity={tagGlow}
          style={{ fill: "none", stroke: C.brand, strokeWidth: 2.5 }}
        />
      )}
      <Fade show={motto}>
        <MathLabel tex="\textcolor{gold}{\text{가로}} \times \textcolor{function}{\text{세로}} = 12" x={(XC + YC) / 2} y={252} size={22} />
      </Fade>
    </g>
  );
}
