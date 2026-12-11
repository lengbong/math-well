/**
 * 초6 비와 비율 — 맛이 같은 짝(same-ratio).
 * 원액 2컵 + 물 3컵 한 묶음(견본)을 2번·3번 부으면 색(진하기)이 그대로이고,
 * 견본에 3컵씩 더 부으면(5 : 6) 진해진다.
 * - 잔은 곧은 벽: 물 높이 = 컵 수 × 9. 색은 원액 ÷ 물(비율)로만 정한다.
 * - 묶음 한 줄은 컵이 한꺼번에 비워지므로 붓는 동안에도 섞인 비율이 견본과 같다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Appear, Brace, C, Fade, Label, MathLabel, ease, mix, seg, type Color } from "@/anims/kit";

/** 장면 시각(초) */
const T = { base: 0, double: 3.6, triple: 7.2, add: 11.2, sum: 15.2, end: 18 };

export const meta: AnimMeta = {
  title: "같은 배로 늘리면 색이 그대로, 같은 양을 더하면 진해져요",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.base, caption: "주황 원액 2컵과 파란 물 3컵을 섞어요. 이 색이 견본의 맛이에요." },
    { at: T.double, caption: "같은 묶음을 두 번 부으면 $4 : 6$. 색이 견본과 똑같아요." },
    { at: T.triple, caption: "세 번 부어 $6 : 9$가 되어도 색이 똑같아요." },
    { at: T.add, caption: "견본에 원액과 물을 3컵씩 더 부으면 $5 : 6$. 색이 진해졌어요." },
    { at: T.sum, caption: "비율은 $\\frac{2}{3} = \\frac{4}{6} = \\frac{6}{9}$이고 $\\frac{5}{6}$은 더 커요. 맛은 '몇 배'가 정해요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const JUG_X = [60, 180, 300, 420];
const BOTTOM = 232; // 잔 안쪽 바닥
const CUP_H = 9; // 컵 하나 = 물 높이 9
const HALF = 32; // 잔 안쪽 반너비
const RIM = 84; // 잔 입구(16컵 남짓 들이)
const SQ = 14; // 컵 네모
const GAP = 3;
const TRAY_Y = 56; // 맨 아래 묶음 줄의 위
const ROW_STEP = 18;

/** 섞인 색: 비율(원액 ÷ 물)이 클수록 진한 주황(비율이 같으면 색도 같다) */
const juiceColor = (rate: number): Color => mix(C.brandSoft, C.number, Math.min(1, Math.max(0, 1.4 * rate - 0.4)));
/** 묶음 줄 n개를 쌓았을 때 가운데 높이 */
const trayMid = (n: number) => TRAY_Y + SQ / 2 - ((n - 1) * ROW_STEP) / 2;
const WATER = mix(C.surface, C.function, 0.55);

type Row = { juice: number; water: number; appear: number; pour: readonly [number, number]; extra?: boolean };

/** 잔마다 붓는 묶음 줄(아래 줄부터 붓는다) */
const ROWS: Row[][] = [
  [{ juice: 2, water: 3, appear: -0.6, pour: [0.9, 2.1] }], // 처음 그림(t=0)부터 보이게 — 표지가 빈 잔만이 아니게
  [
    { juice: 2, water: 3, appear: 3.7, pour: [4.4, 5.3] },
    { juice: 2, water: 3, appear: 3.85, pour: [5.4, 6.3] },
  ],
  [
    { juice: 2, water: 3, appear: 7.3, pour: [8.0, 8.7] },
    { juice: 2, water: 3, appear: 7.45, pour: [8.8, 9.5] },
    { juice: 2, water: 3, appear: 7.6, pour: [9.6, 10.3] },
  ],
  [
    { juice: 2, water: 3, appear: 11.3, pour: [12.0, 12.8] },
    { juice: 3, water: 3, appear: 11.6, pour: [13.1, 14.1], extra: true },
  ],
];

const FADE = 0.35; // 다 부은 줄이 사라지는 시간
/** 잔마다 다 부은 뒤 쓰는 비 */
const RATIO = ROWS.map((rows) => {
  const a = rows.reduce((s, r) => s + r.juice, 0);
  const b = rows.reduce((s, r) => s + r.water, 0);
  return { a, b, at: rows[rows.length - 1].pour[1] + 0.1 };
});

function Cup({ x, y, juice, left }: { x: number; y: number; juice: boolean; left: number }) {
  const h = SQ * left;
  return (
    <g>
      <rect x={x} y={y} width={SQ} height={SQ} rx={3} style={{ fill: C.surface, stroke: juice ? C.number : C.function, strokeWidth: 1.5 }} />
      {h > 0.3 && <rect x={x} y={y + SQ - h} width={SQ} height={h} rx={Math.min(3, h / 2)} style={{ fill: juice ? C.number : WATER }} />}
    </g>
  );
}

/** 묶음 한 줄: 원액 컵들 다음 물 컵들(비 a : b 를 쓰는 순서) */
function TrayRow({ cx, y, row, t }: { cx: number; y: number; row: Row; t: number }) {
  const show = seg(t, row.appear, row.appear + 0.5, ease.out);
  const left = 1 - seg(t, row.pour[0], row.pour[1]);
  const fade = 1 - seg(t, row.pour[1], row.pour[1] + FADE);
  if (show <= 0.001 || fade <= 0.001) return null;
  const n = row.juice + row.water;
  const w = n * SQ + (n - 1) * GAP;
  const x0 = cx - w / 2;
  return (
    <Fade show={fade}>
      <Appear p={show} dy={-8}>
        {row.extra && (
          <>
            <rect x={x0 - 5} y={y - 5} width={w + 10} height={SQ + 10} rx={6} strokeDasharray="4 3" style={{ fill: "none", stroke: C.bad, strokeWidth: 1.5 }} />
            <Label x={cx} y={y - 18} size={18} color={C.bad} weight="bold">
              3컵씩 더
            </Label>
          </>
        )}
        {Array.from({ length: n }, (_, k) => (
          <Cup key={k} x={x0 + k * (SQ + GAP)} y={y} juice={k < row.juice} left={left} />
        ))}
      </Appear>
    </Fade>
  );
}

/** 붓는 물줄기(묶음 색) — 머리가 내려가고 끝에 꼬리가 따라 내려간다 */
function Stream({ x, surface, row, t }: { x: number; surface: number; row: Row; t: number }) {
  const [p0, p1] = row.pour;
  const head = seg(t, p0, p0 + 0.25, ease.in);
  const tail = seg(t, p1 - 0.2, p1, ease.in);
  if (head <= 0.001 || tail >= 0.999) return null;
  const top = TRAY_Y + SQ;
  return (
    <line
      x1={x}
      x2={x}
      y1={top + (surface - top) * tail}
      y2={top + (surface - top) * head}
      strokeLinecap="round"
      style={{ stroke: juiceColor(row.juice / row.water), strokeWidth: 4 }}
    />
  );
}

const JUG_PATH = (cx: number) => {
  const a = cx - HALF - 2;
  const b = cx + HALF + 2;
  return `M${a} ${RIM}V${BOTTOM - 4}Q${a} ${BOTTOM + 2} ${a + 6} ${BOTTOM + 2}H${b - 6}Q${b} ${BOTTOM + 2} ${b} ${BOTTOM - 4}V${RIM}`;
};

function Jug({ cx, cups, rate }: { cx: number; cups: number; rate: number }) {
  const x0 = cx - HALF;
  const x1 = cx + HALF;
  const h = cups * CUP_H;
  const r = Math.min(4, h / 2);
  return (
    <g>
      <path d={JUG_PATH(cx)} style={{ fill: C.surface }} />
      {h > 0.3 && (
        <path
          d={`M${x0} ${BOTTOM - h}H${x1}V${BOTTOM - r}Q${x1} ${BOTTOM} ${x1 - r} ${BOTTOM}H${x0 + r}Q${x0} ${BOTTOM} ${x0} ${BOTTOM - r}Z`}
          style={{ fill: juiceColor(rate) }}
        />
      )}
      <path d={JUG_PATH(cx)} strokeLinejoin="round" style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 2.5 }} />
      <path d={`M${x1 + 2} ${RIM + 22}C${x1 + 22} ${RIM + 22} ${x1 + 22} ${RIM + 84} ${x1 + 2} ${RIM + 84}`} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 2.5 }} />
    </g>
  );
}

export default function E6RatioSameTaste({ t }: AnimProps) {
  const jugs = ROWS.map((rows, i) => {
    let juice = 0;
    let water = 0;
    let gone = 0;
    const trays = rows.map((row, k) => {
      const y = TRAY_Y - (k - gone) * ROW_STEP; // 아래 줄이 사라지면 위 줄이 내려온다
      gone += seg(t, row.pour[1], row.pour[1] + FADE);
      const d = seg(t, row.pour[0], row.pour[1]);
      juice += row.juice * d;
      water += row.water * d;
      return { row, y };
    });
    return { cx: JUG_X[i], juice, water, trays };
  });

  const ratioOut = seg(t, T.sum + 0.1, T.sum + 0.5);
  const fracIn = seg(t, T.sum + 0.3, T.sum + 0.8, ease.out);

  return (
    <g>
      {jugs.map((j, i) => (
        <Jug key={i} cx={j.cx} cups={j.juice + j.water} rate={j.water > 0 ? j.juice / j.water : 0} />
      ))}
      {jugs.map((j, i) =>
        j.trays.map(({ row }, k) => <Stream key={`${i}-${k}`} x={j.cx} surface={BOTTOM - (j.juice + j.water) * CUP_H} row={row} t={t} />),
      )}
      {jugs.map((j, i) => j.trays.map(({ row, y }, k) => <TrayRow key={`${i}-${k}`} cx={j.cx} y={y} row={row} t={t} />))}

      {/* 원액·물 이름표(처음 묶음) */}
      <Fade show={1 - seg(t, 2.1, 2.45)}>
        <Label x={JUG_X[0] - 24.5} y={TRAY_Y - 14} size={18} color={C.number} weight="bold">
          원액
        </Label>
        <Label x={JUG_X[0] + 17} y={TRAY_Y - 14} size={18} color={C.function} weight="bold">
          물
        </Label>
      </Fade>

      {/* 몇 번 붓나 */}
      <Fade show={seg(t, 3.8, 4.2) * (1 - seg(t, 6.3, 6.65))}>
        <MathLabel tex="\times 2" x={JUG_X[1] - 50} y={trayMid(2)} size={22} anchor="end" color={C.inkSoft} />
      </Fade>
      <Fade show={seg(t, 7.4, 7.8) * (1 - seg(t, 10.3, 10.65))}>
        <MathLabel tex="\times 3" x={JUG_X[2] - 50} y={trayMid(3)} size={22} anchor="end" color={C.inkSoft} />
      </Fade>

      {/* 견본 */}
      <Fade show={seg(t, 2.4, 2.8) * (1 - seg(t, T.sum + 0.1, T.sum + 0.5))}>
        <Label x={JUG_X[0]} y={RIM - 12} size={18} color={C.inkSoft}>
          견본
        </Label>
      </Fade>

      {/* 원액 : 물 → 비율 */}
      {RATIO.map((d, i) => {
        const color = i === 3 ? C.bad : C.ink;
        return (
          <g key={i}>
            <Fade show={seg(t, d.at, d.at + 0.5) * (1 - ratioOut)}>
              <MathLabel tex={`${d.a} : ${d.b}`} x={JUG_X[i]} y={258} size={22} color={color} />
            </Fade>
            <Fade show={fracIn}>
              <MathLabel tex={`\\frac{${d.a}}{${d.b}}`} x={JUG_X[i]} y={266} size={22} color={color} />
            </Fade>
          </g>
        );
      })}
      <Fade show={seg(t, 15.9, 16.3)}>
        <MathLabel tex="=" x={120} y={266} size={22} />
        <MathLabel tex="=" x={240} y={266} size={22} />
      </Fade>
      <Fade show={seg(t, 16.3, 16.7)}>
        <MathLabel tex="<" x={360} y={266} size={22} color={C.bad} />
      </Fade>

      {/* 같은 맛 / 더 진해요 */}
      <Fade show={seg(t, 16.6, 17.2)}>
        <Brace from={[336, RIM - 6]} to={[24, RIM - 6]} depth={11} color={C.good} label="맛이 같아요" labelColor={C.good} />
      </Fade>
      <Fade show={seg(t, 14.45, 14.95)}>
        <Brace from={[456, RIM - 6]} to={[384, RIM - 6]} depth={11} color={C.bad} label="더 진해요" labelColor={C.bad} />
      </Fade>
    </g>
  );
}
