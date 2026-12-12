/**
 * 중1 부채꼴 — 호의 길이와 넓이는 왜 중심각에 정비례할까(proportional, "정비례" 알림 바로 앞).
 * 도입의 피자(반지름 12 cm, 똑같이 8조각)를 그대로 쓴다. 한 조각 = 중심각 45°.
 * 1) 8조각으로 나눈 피자의 한 조각. 오른쪽 세 막대(8칸): 중심각 ÷ 360°, 호 ÷ 원의 둘레, 넓이 ÷ 원의 넓이.
 * 2) 같은 조각을 하나 더 돌려 붙이면 90°: 반지름은 그대로이고 조각이 2개라 호도 넓이도 꼭 2배(준호의 "넓이 4배"가 아니다).
 * 3) 8개까지 붙이면 360° = 피자 한 판: 호를 이으면 원의 둘레, 조각을 모으면 원의 넓이.
 * 4) 조각을 다시 빼도(3개, 135°) 세 막대가 늘 같은 칸만큼 함께 움직인다 → 정비례.
 * 돌려 붙인 조각은 처음 조각과 꼭 포개어지므로(같은 원, 같은 중심각) 호와 넓이가 같다 — 그래서 조각 수만큼 늘어난다.
 * 색은 위젯 SectorArcExplorer와 같게: 부채꼴(넓이) 주황(number), 호 파랑(function), 중심각 초록(geometry).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Label, Line, MathLabel, alpha, arcPath, polar, r2, seg, type Color, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, double: 3, fill: 8.5, back: 13.5, end: 18 };

export const meta: AnimMeta = {
  title:
    "똑같이 8조각으로 나눈 피자의 한 조각을 하나씩 돌려 붙이면 중심각, 호의 길이, 넓이가 모두 조각 수만큼 늘어나요. 호의 길이와 넓이는 중심각에 정비례해요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "똑같이 8조각으로 나눈 피자의 한 조각, 중심각 $45^\\circ$예요. 오른쪽 막대는 이 조각이 한 판의 얼마인지 보여 줘요." },
    { at: T.double, caption: "같은 조각을 하나 더 돌려 붙이면 중심각 $90^\\circ$. 반지름은 그대로라 호도 넓이도 조각 두 개, 꼭 2배예요." },
    { at: T.fill, caption: "8개까지 붙이면 중심각 $360^\\circ$, 피자 한 판이에요. 호를 이으면 원의 둘레, 조각을 모으면 원의 넓이예요." },
    { at: T.back, caption: "조각을 다시 빼도 세 막대는 늘 같은 칸만큼 함께 움직여요. 호와 넓이는 중심각에 정비례해요." },
  ],
  still: T.end,
};

/* ───── 그림 자리 ───── */

const DEG = Math.PI / 180;
/** 피자의 중심과 반지름(12 cm) */
const O: Pt = [150, 156];
const R = 100;
/** 조각 수와 한 조각의 중심각 */
const N = 8;
const SLICE = 360 / N;

/** 오른쪽 막대: 왼쪽 끝, 너비(8칸), 높이 */
const BX = 300;
const BW = 144;
const BH = 16;
const ROWS = [
  { label: "중심각 ÷ 360°", y: 76, color: C.geometry },
  { label: "호 ÷ 원의 둘레", y: 144, color: C.function },
  { label: "넓이 ÷ 원의 넓이", y: 212, color: C.number },
];

/* ───── 움직임 ───── */

/**
 * 조각 k(1~8)의 시각. 1은 처음부터 있다.
 * show: 나타나기(처음 조각 위에 겹쳐), turn: 45° 돌아 제자리로, gone: (4~8) 다시 빼기
 */
function timesOf(k: number) {
  if (k === 1) return null;
  const a = k === 2 ? 3.3 : 8.8 + (k - 3) * 0.62;
  const showLen = k === 2 ? 0.3 : 0.12;
  const turn: [number, number] = k === 2 ? [3.8, 5.4] : [a + showLen, a + 0.57];
  const gone: [number, number] | null = k >= 4 ? [13.8 + (N - k) * 0.3, 13.8 + (N - k) * 0.3 + 0.25] : null;
  return { show: [a, a + showLen] as [number, number], turn, gone };
}

/** 조각 k의 지금 모습: 보이는 정도, 돈 정도(0~1), 강조(옮기는 중), 붙인 몫(0~1) */
function sliceAt(k: number, t: number) {
  const tm = timesOf(k);
  if (!tm) return { vis: 1, turn: 1, lift: 0, part: 1 };
  const show = seg(t, tm.show[0], tm.show[1]);
  const turn = seg(t, tm.turn[0], tm.turn[1]);
  const settle = seg(t, tm.turn[1], tm.turn[1] + 0.3);
  const gone = tm.gone ? seg(t, tm.gone[0], tm.gone[1]) : 0;
  return { vis: show * (1 - gone), turn, lift: show * (1 - settle) * (1 - gone), part: turn * (1 - gone) };
}

const op = (x: number) => (x < 0.99 ? r2(x) : undefined);

export default function M1PizzaSliceCopies({ t }: AnimProps) {
  const slices = Array.from({ length: N }, (_, i) => ({ k: i + 1, ...sliceAt(i + 1, t) }));
  // 붙인 몫(조각 단위): 돌아 붙는 중인 조각은 돈 만큼, 빼는 중인 조각은 남은 만큼
  const filled = slices.reduce((s, q) => s + q.part, 0);
  const count = Math.floor(filled + 1e-6);
  const angleEnd = SLICE * filled;
  const headline = seg(t, 15.6, 16.1);

  return (
    <g>
      {/* 피자 한 판과 8조각 칼자국 */}
      <circle cx={O[0]} cy={O[1]} r={R} style={{ fill: alpha(C.number, 0.07), stroke: C.inkFaint, strokeWidth: 1.5 }} />
      {Array.from({ length: N }, (_, i) => (
        <Line key={`cut${i}`} from={O} to={polar(O, R, i * SLICE * DEG)} color={C.inkFaint} width={1.5} dashed />
      ))}

      {/* 조각들: 넓이(주황) */}
      {slices.map((q) => {
        if (q.vis <= 0.001) return null;
        const a0 = (q.k - 1 - (1 - q.turn)) * SLICE;
        return (
          <path
            key={`f${q.k}`}
            d={arcPath(O, R, a0 * DEG, (a0 + SLICE) * DEG, true)}
            strokeLinejoin="round"
            style={{ fill: alpha(C.number, 0.32 + 0.2 * q.lift), stroke: alpha(C.number, q.lift), strokeWidth: 2 }}
            opacity={op(q.vis)}
          />
        );
      })}
      {/* 조각들: 칼자국(반지름)과 호(파랑) */}
      {slices.map((q) => {
        if (q.vis <= 0.001) return null;
        const a0 = (q.k - 1 - (1 - q.turn)) * SLICE;
        return (
          <g key={`e${q.k}`} opacity={op(q.vis)}>
            <Line from={O} to={polar(O, R, a0 * DEG)} color={C.ink} width={2} />
            <Line from={O} to={polar(O, R, (a0 + SLICE) * DEG)} color={C.ink} width={2} />
            <path d={arcPath(O, R, a0 * DEG, (a0 + SLICE) * DEG)} fill="none" style={{ stroke: C.function, strokeWidth: 4.5 }} />
          </g>
        );
      })}

      {/* 중심각(초록) */}
      <path d={arcPath(O, 22, 0, angleEnd * DEG)} fill="none" style={{ stroke: C.geometry, strokeWidth: 2.5 }} />
      <circle cx={O[0]} cy={O[1]} r={3.5} style={{ fill: C.ink }} />
      <AngleText count={count} />
      <MathLabel tex="12\text{ cm}" x={200} y={173} size={20} halo />

      {/* 몇 조각인지 */}
      <Label x={O[0]} y={282} size={18} color={C.inkSoft}>
        {`조각 ${count}개`}
      </Label>

      {/* 오른쪽 막대 셋 */}
      {ROWS.map((row) => (
        <Bar key={row.label} label={row.label} y={row.y} color={row.color} f={filled / N} count={count} />
      ))}

      {/* 한마디 */}
      <Label x={240} y={28} size={20} weight="bold" opacity={op(headline)}>
        호와 넓이는 중심각에 정비례해요
      </Label>
    </g>
  );
}

/* ───── 그리기 ───── */

/** 중심각 크기: 붙인 조각들 가운데쯤 */
function AngleText({ count }: { count: number }) {
  const mid = (SLICE * count) / 2;
  const p = polar(O, 44, mid * DEG);
  return <MathLabel tex={`${SLICE * count}^\\circ`} x={p[0]} y={p[1]} size={20} color={C.geometry} halo />;
}

/** 8칸 막대 하나: 이름, 채운 몫 f, 분수 */
function Bar({ label, y, color, f, count }: { label: string; y: number; color: Color; f: number; count: number }) {
  const top = y + 14;
  return (
    <g>
      <Label x={BX} y={y} size={18} anchor="start">
        {label}
      </Label>
      <rect x={BX} y={top} width={BW} height={BH} style={{ fill: C.paper, stroke: C.inkFaint, strokeWidth: 1.5 }} />
      {f > 0.001 && <rect x={BX} y={top} width={r2(BW * Math.min(1, f))} height={BH} style={{ fill: color }} />}
      {Array.from({ length: N - 1 }, (_, i) => (
        <Line key={i} from={[BX + ((i + 1) * BW) / N, top]} to={[BX + ((i + 1) * BW) / N, top + BH]} color={alpha(C.ink, 0.3)} width={1} />
      ))}
      <MathLabel tex={`\\frac{${count}}{${N}}`} x={BX + BW + 18} y={top + BH / 2} size={20} />
    </g>
  );
}
