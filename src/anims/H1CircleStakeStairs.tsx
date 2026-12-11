/**
 * 고1 원의 방정식 — 말뚝을 옮기면(move-stake): 계단은 말뚝에서 시작하니 가로는 x − 2, 세로는 y − 1.
 * 말뚝 C(2, 1)에 줄 5. 줄이 한 바퀴 돌며 원을 그리고, P(5, 5)까지의 계단은 가로 3, 세로 4.
 * P의 좌표 5는 원점에서 잰 길이라 x축에서 0 → 2(말뚝까지) + 2 → 5(계단 3), y축에서 0 → 1 + 1 → 5(계단 4).
 * P가 반대편 (−1, −3)으로 돌아가도 가로 x − 2 = −3, 세로 y − 1 = −4이고 제곱하면 같아서 (x − 2)² + (y − 1)² = 5².
 * 색은 레슨의 위젯 CircleEqTether와 같다: 주황 가로, 보라 세로, 초록 줄(반지름).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Axes, C, Dim, Dot, Fade, Grid, Label, Line, MathLabel, Panel, RightAngle, alpha, arcPath, coordWindow, lerp, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { tie: 0, stairs: 3.5, split: 7.5, around: 12, rule: 16, end: 20 };

export const meta: AnimMeta = {
  title: "원 위의 점까지 그린 계단은 말뚝에서 시작해서 가로 x − 2, 세로 y − 1이라 원은 (x − 2)² + (y − 1)² = 5²이에요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.tie, caption: "말뚝 C$(2, 1)$에 줄 $5$를 묶었어요. 줄이 팽팽한 자리를 모으면 원이 돼요." },
    { at: T.stairs, caption: "계단은 말뚝에서 시작해요. P$(5, 5)$까지는 가로 $3$, 세로 $4$라 줄이 팽팽해요." },
    { at: T.split, caption: "P의 좌표 $5$는 원점에서 잰 길이예요. 말뚝의 좌표만큼 빼야 계단이 남아요." },
    { at: T.around, caption: "P가 반대편으로 가도 가로는 $x - 2$, 세로는 $y - 1$이에요. 음수도 제곱하면 같아요." },
    { at: T.rule, caption: "점의 좌표에서 말뚝의 좌표를 빼면 계단이에요. 그래서 원은 ${(x - 2)^2} + {(y - 1)^2} = 5^2$이에요." },
  ],
  still: T.end,
};

const W = coordWindow({ x: [-3.3, 7.3], y: [-4.3, 6.3], box: [6, 8, 270, 284], equal: true });
const R = 5;
const CEN = W.P(2, 1);
const RPX = R * W.ux;
/** 줄이 처음 가리키는 곳 P(5, 5)의 각과 반대편 (−1, −3)의 각 */
const A0 = Math.atan2(4, 3);
const A1 = A0 + Math.PI;
const onCircle = (a: number): [number, number] => [2 + R * Math.cos(a), 1 + R * Math.sin(a)];

const ORANGE = C.number;
const PURPLE = C.algebra;
const GREEN = C.geometry;

/* ───── 오른쪽 칸 ───── */

const COL = { left: 290, right: 466, mid: 378 };
const ROW = { check: 44, w: 100, h: 138, box: 176, eqName: 198, eq1: 234, eq2: 266 };

/** 숫자 → 기호로 바뀌는 식 한 줄 */
function Swap({ from, to, x, y, p, size = 22, anchor = "end" }: { from: string; to: string; x: number; y: number; p: number; size?: number; anchor?: "end" | "middle" }) {
  return (
    <>
      <Fade show={1 - p}>
        <MathLabel tex={from} x={x} y={y} size={size} anchor={anchor} />
      </Fade>
      <Fade show={p}>
        <MathLabel tex={to} x={x} y={y} size={size} anchor={anchor} />
      </Fade>
    </>
  );
}

export default function H1CircleStakeStairs({ t }: AnimProps) {
  // 1. 줄이 한 바퀴 돌며 원을 그린다
  const sweep = seg(t, 0.4, 3.0);
  const pLabel = seg(t, 3.0, 3.25) * (1 - seg(t, 12.1, 12.3));
  // 2. 말뚝에서 P(5, 5)까지 계단
  const legX = seg(t, 3.8, 4.5);
  const legY = seg(t, 4.8, 5.5);
  const corner = seg(t, 5.5, 5.8);
  const check = seg(t, 6.2, 6.7);
  // 3. 좌표 5 = 말뚝까지 + 계단
  const guides = seg(t, 7.8, 8.3);
  const splitX = seg(t, 8.4, 9.0);
  const dimX = seg(t, 9.0, 9.4);
  const rowW = seg(t, 9.5, 9.9);
  const splitY = seg(t, 10.1, 10.7);
  const dimY = seg(t, 10.7, 11.1);
  const rowH = seg(t, 11.1, 11.5);
  // 4. 반대편으로 돌아가기
  const clear = 1 - seg(t, 12.1, 12.4);
  const general = seg(t, 12.2, 12.6);
  const go = seg(t, 12.6, 15.0);
  const there = seg(t, 15.0, 15.3);
  const checkThere = seg(t, 15.1, 15.5);
  // 5. 원의 방정식
  const box = seg(t, 16.3, 16.8);

  const ang = sweep < 1 ? A0 + 2 * Math.PI * sweep : lerp(A0, A1, go);
  const [px, py] = onCircle(ang);
  const P = W.P(px, py);
  const K = W.P(px, 1); // 계단의 꺾이는 곳
  const moving = go > 0 && go < 1;
  const legLabels = 1 - seg(t, 12.1, 12.3);

  return (
    <g>
      <Grid win={W} />
      <Axes win={W} origin />

      {/* 원: 처음엔 흐린 점선, 줄이 돌며 진하게 */}
      <path d={arcPath(CEN, RPX, 0, 2 * Math.PI)} fill="none" strokeDasharray="5 6" style={{ stroke: alpha(GREEN, 0.4), strokeWidth: 2 }} />
      {sweep > 0 && <path d={arcPath(CEN, RPX, A0, A0 + 2 * Math.PI * sweep)} fill="none" strokeLinecap="round" style={{ stroke: GREEN, strokeWidth: 3 }} />}

      {/* 3. 좌표를 축에서 읽기 */}
      <Fade show={guides * clear}>
        <Line from={W.P(5, 1)} to={W.P(5, 0)} color={C.inkSoft} width={1.6} dashed />
        <Line from={CEN} to={W.P(2, 0)} color={C.inkSoft} width={1.6} dashed />
      </Fade>
      <Fade show={seg(t, 9.9, 10.2) * clear}>
        <Line from={W.P(5, 5)} to={W.P(0, 5)} color={C.inkSoft} width={1.6} dashed />
        <Line from={CEN} to={W.P(0, 1)} color={C.inkSoft} width={1.6} dashed />
      </Fade>
      <Fade show={clear}>
        <Line from={W.P(0, 0)} to={W.P(2, 0)} color={C.inkSoft} width={5} progress={seg(t, 8.4, 8.7)} />
        <Line from={W.P(2, 0)} to={W.P(5, 0)} color={ORANGE} width={5} progress={seg(t, 8.7, 9.0)} />
        <Fade show={splitX}>
          <Label x={W.X(1)} y={W.Y(0) + 15} size={18} color={C.inkSoft} weight="bold" halo>
            2
          </Label>
          <Label x={W.X(3.5)} y={W.Y(0) + 15} size={18} color={ORANGE} weight="bold" halo>
            3
          </Label>
        </Fade>
        <Fade show={dimX}>
          <Dim from={[W.X(0), W.Y(0) + 38]} to={[W.X(5), W.Y(0) + 38]} label="5" size={18} color={C.ink} />
        </Fade>
        <Line from={W.P(0, 0)} to={W.P(0, 1)} color={C.inkSoft} width={5} progress={seg(t, 10.1, 10.3)} />
        <Line from={W.P(0, 1)} to={W.P(0, 5)} color={PURPLE} width={5} progress={seg(t, 10.3, 10.7)} />
        <Fade show={splitY}>
          <Label x={W.X(0) - 10} y={W.Y(0.5)} size={18} anchor="end" color={C.inkSoft} weight="bold" halo>
            1
          </Label>
          <Label x={W.X(0) - 10} y={W.Y(3)} size={18} anchor="end" color={PURPLE} weight="bold" halo>
            4
          </Label>
        </Fade>
        <Fade show={dimY}>
          <Dim from={[W.X(0) - 38, W.Y(0)]} to={[W.X(0) - 38, W.Y(5)]} label="5" size={18} color={C.ink} />
        </Fade>
      </Fade>

      {/* 계단과 줄 */}
      <Line from={CEN} to={K} color={ORANGE} width={4} progress={legX} />
      <Line from={K} to={P} color={PURPLE} width={4} progress={legY} />
      <Fade show={corner * (moving ? 0 : 1) * (go === 0 ? clear : there)}>
        {Math.abs(px - 2) > 0.3 && Math.abs(py - 1) > 0.3 && <RightAngle at={K} u={CEN} v={P} size={11} color={C.inkSoft} width={1.6} />}
      </Fade>
      <Line from={CEN} to={P} color={GREEN} width={3.5} />

      {/* 계단의 칸 수 */}
      <Fade show={seg(t, 4.5, 4.8) * legLabels}>
        <Label x={W.X(3.5)} y={W.Y(1) - 13} size={18} color={ORANGE} weight="bold" halo>
          3
        </Label>
      </Fade>
      <Fade show={seg(t, 5.5, 5.8) * legLabels}>
        <Label x={W.X(5) + 10} y={W.Y(3)} size={18} anchor="start" color={PURPLE} weight="bold" halo>
          4
        </Label>
      </Fade>
      <Fade show={there}>
        <MathLabel tex="-3" x={W.X(-0.45)} y={W.Y(1) - 14} size={20} color={ORANGE} halo />
        <MathLabel tex="-4" x={W.X(-1) - 10} y={W.Y(-1)} size={20} anchor="end" color={PURPLE} halo />
      </Fade>

      {/* 점 */}
      <Dot at={CEN} r={6} color={C.ink} />
      <Label x={CEN[0] - 8} y={CEN[1] - 13} size={18} anchor="end" weight="bold" halo>
        C
      </Label>
      <Dot at={P} r={6} color={C.brand} />
      <Fade show={pLabel}>
        <Label x={W.X(5) + 6} y={W.Y(5) - 18} size={18} anchor="start" weight="bold" halo>
          P(5, 5)
        </Label>
      </Fade>
      <Fade show={there}>
        <Label x={W.X(1.3)} y={W.Y(-2.6)} size={18} weight="bold" halo>
          P(−1, −3)
        </Label>
      </Fade>

      {/* 오른쪽 칸 */}
      <Fade show={check}>
        <Swap
          from="\textcolor{number}{3}^2 + \textcolor{algebra}{4}^2 = \textcolor{geometry}{5}^2"
          to="(\textcolor{number}{-3})^2 + (\textcolor{algebra}{-4})^2 = \textcolor{geometry}{5}^2"
          x={COL.mid}
          y={ROW.check}
          p={checkThere}
          size={20}
          anchor="middle"
        />
      </Fade>
      <Fade show={rowW}>
        <Label x={COL.left} y={ROW.w} size={18} anchor="start" color={ORANGE} weight="bold">
          가로
        </Label>
        <Swap from="5 - 2 = \textcolor{number}{3}" to="\textcolor{number}{x - 2}" x={COL.right} y={ROW.w} p={general} />
      </Fade>
      <Fade show={rowH}>
        <Label x={COL.left} y={ROW.h} size={18} anchor="start" color={PURPLE} weight="bold">
          세로
        </Label>
        <Swap from="5 - 1 = \textcolor{algebra}{4}" to="\textcolor{algebra}{y - 1}" x={COL.right} y={ROW.h} p={general} />
      </Fade>
      <Fade show={box}>
        <Panel x={COL.left - 6} y={ROW.box} w={COL.right - COL.left + 12} h={108} />
        <Label x={COL.mid} y={ROW.eqName} size={18} color={C.inkSoft}>
          원의 방정식
        </Label>
        <MathLabel tex="(\textcolor{number}{x - 2})^2 + (\textcolor{algebra}{y - 1})^2" x={COL.mid} y={ROW.eq1} size={20} anchor="middle" />
        <MathLabel tex="= \textcolor{geometry}{5}^2" x={COL.mid + 76} y={ROW.eq2} size={22} anchor="end" />
      </Fade>
    </g>
  );
}
