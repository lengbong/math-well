/**
 * 고3 벡터의 성분 — 두 점 사이의 벡터 = (끝점) − (시작점)(between, 규칙을 말로 쓰기 바로 앞).
 * 위젯 H3VecGridSteps와 같은 색: 화살표 파랑(function), 가로 계단 보라(algebra), 세로 계단 분홍(data).
 * 수는 위젯의 ab 예와 같은 A(−2, 1), B(3, 3).
 * 1) A에서 B로 가는 화살표.
 * 2) 가로 3 − (−2) = 5칸, 세로 3 − 1 = 2칸 계단.
 * 3) 화살표를 원점으로 옮기면 끝이 (5, 2) — 성분.
 * 4) 위치벡터: OA + AB = OB.
 * 5) 어디서 출발해도 성분 = (끝점) − (시작점).
 * kit의 MathLabel에는 \overrightarrow가 없어서 벡터 이름 위의 화살표는 직접 그린다(VecName).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import {
  Arrow,
  C,
  Dot,
  Fade,
  Label,
  MathLabel,
  lerp,
  measureTex,
  seg,
  type Pt,
} from "@/anims/kit";

/** 장면 시각(초) */
const T = { arrow: 0, steps: 3.5, slide: 7.5, pos: 11, rule: 15, end: 19 };

export const meta: AnimMeta = {
  title:
    "A(−2, 1)에서 B(3, 3)으로 가는 화살표는 가로 5칸, 세로 2칸 계단이라 원점으로 옮기면 끝이 (5, 2)이고, 성분은 끝점에서 시작점을 뺀 값이에요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    {
      at: T.arrow,
      caption:
        "A$(-2, 1)$에서 B$(3, 3)$으로 가는 파란 화살표 $\\overrightarrow{AB}$를 계단으로 바꿔 볼게요.",
    },
    {
      at: T.steps,
      caption:
        "가로로 $3 - (-2) = 5$칸(보라), 세로로 $3 - 1 = 2$칸(분홍) 가요. 끝점에서 시작점을 빼요.",
    },
    {
      at: T.slide,
      caption:
        "화살표를 그대로 원점으로 옮기면 끝이 $(5, 2)$에 닿아요. 그래서 $\\overrightarrow{AB} = (5, 2)$예요.",
    },
    {
      at: T.pos,
      caption:
        "회색은 위치벡터예요. O에서 A로 간 뒤 $\\overrightarrow{AB}$만큼 가면 B라서 $\\overrightarrow{OA} + \\overrightarrow{AB} = \\overrightarrow{OB}$예요.",
    },
    {
      at: T.rule,
      caption:
        "그래서 $\\overrightarrow{AB} = \\overrightarrow{OB} - \\overrightarrow{OA}$예요. 어디서 출발하든 성분은 (끝점) − (시작점)이에요.",
    },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const U = 44; // 한 칸
const OX = 176;
const OY = 236;
const G = (x: number, y: number): Pt => [OX + U * x, OY - U * y];
const pO = G(0, 0);
const pA = G(-2, 1);
const pB = G(3, 3);
const pK = G(3, 1); // 계단의 꺾이는 곳
const SHIFT: Pt = [pO[0] - pA[0], pO[1] - pA[1]]; // A → O

const X_RANGE = [-3.5, 6.5] as const;
const Y_RANGE = [-1, 3.6] as const;

/* ───── 벡터 이름 ───── */

/** 글자 위에 화살표를 얹은 벡터 이름과 수식을 한 줄로. vec이 참인 조각에만 화살표 */
function VecLine({
  parts,
  x,
  y,
  size = 22,
  color = C.ink,
  anchor = "start",
  opacity,
}: {
  parts: { tex: string; vec?: boolean; color?: string }[];
  x: number;
  y: number;
  size?: number;
  color?: string;
  anchor?: "start" | "middle";
  opacity?: number;
}) {
  const gap = size * 0.24;
  const widths = parts.map((p) => measureTex(p.tex, size).width);
  const total =
    widths.reduce((s, w) => s + w, 0) + gap * 2 * (parts.length - 1);
  const start = anchor === "middle" ? x - total / 2 : x;
  const top = y + 0.25 * size - 0.7 * size; // 대문자 윗선
  return (
    <g opacity={opacity}>
      {parts.map((p, i) => {
        const left =
          start + widths.slice(0, i).reduce((s, w) => s + w, 0) + gap * 2 * i;
        const c = p.color ?? color;
        return (
          <g key={i}>
            <MathLabel
              tex={p.tex}
              x={left}
              y={y}
              size={size}
              anchor="start"
              color={c}
              halo
            />
            {p.vec && (
              <Arrow
                from={[left + size * 0.08, top - 4]}
                to={[left + widths[i] + size * 0.08 + 2, top - 4]}
                color={c}
                width={1.6}
                headSize={6}
                halo
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

const move = (p: Pt, k: number): Pt => [
  p[0] + SHIFT[0] * k,
  p[1] + SHIFT[1] * k,
];

export default function H3ArrowComponents({ t }: AnimProps) {
  // 1장
  const grow = seg(t, 0.4, 2.4);
  const abName = seg(t, 2.4, 2.9);
  // 2장
  const purple = seg(t, 3.8, 5.0);
  const purpleLab = seg(t, 4.8, 5.2);
  const pink = seg(t, 5.4, 6.4);
  const pinkLab = seg(t, 6.3, 6.7);
  // 3장
  const ghost = seg(t, 7.6, 7.9);
  const slide = seg(t, 7.9, 9.8);
  const tipLab = seg(t, 9.8, 10.3);
  // 4장
  const back = seg(t, 11.1, 11.5);
  const oa = seg(t, 11.6, 12.6);
  const ob = seg(t, 12.8, 13.8);
  const chain = seg(t, 13.8, 14.4);
  // 5장
  const chainOut = seg(t, 15.0, 15.3);
  const rule1 = seg(t, 15.4, 16.0);
  const rule2 = seg(t, 16.3, 16.9);

  // 옮겨 가는 화살표와 계단(4장부터는 흐리게)
  const groupOpacity = 1 - 0.7 * back;
  const mA = move(pA, slide);
  const mK = move(pK, slide);
  const mB = move(pB, slide);
  const abMid: Pt = [lerp(mA[0], mB[0], 0.5), lerp(mA[1], mB[1], 0.5)];

  return (
    <g>
      {/* 모눈과 축 */}
      <g style={{ stroke: C.line, strokeWidth: 1 }}>
        {[-3, -2, -1, 1, 2, 3, 4, 5, 6].map((k) => (
          <line
            key={`v${k}`}
            x1={G(k, 0)[0]}
            x2={G(k, 0)[0]}
            y1={G(0, Y_RANGE[1])[1]}
            y2={G(0, Y_RANGE[0])[1]}
          />
        ))}
        {[1, 2, 3].map((k) => (
          <line
            key={`h${k}`}
            x1={G(X_RANGE[0], 0)[0]}
            x2={G(X_RANGE[1], 0)[0]}
            y1={G(0, k)[1]}
            y2={G(0, k)[1]}
          />
        ))}
      </g>
      <Arrow
        from={G(X_RANGE[0], 0)}
        to={G(X_RANGE[1], 0)}
        color={C.inkFaint}
        width={1.8}
        headSize={8}
      />
      <Arrow
        from={G(0, Y_RANGE[0])}
        to={G(0, Y_RANGE[1])}
        color={C.inkFaint}
        width={1.8}
        headSize={8}
      />
      <Label
        x={pO[0] - 8}
        y={pO[1] + 14}
        anchor="end"
        size={18}
        color={C.inkSoft}
      >
        O
      </Label>

      {/* 4장: 위치벡터(회색) */}
      <Arrow from={pO} to={pA} color={C.inkSoft} width={3} progress={oa} />
      <Arrow from={pO} to={pB} color={C.inkSoft} width={3} progress={ob} />

      {/* 3장: 제자리에 남는 화살표 — 점선이었다가 4장에서 다시 실선 */}
      <Arrow
        from={pA}
        to={pB}
        color={C.function}
        width={3}
        dashed
        opacity={ghost * (1 - back)}
      />
      <Arrow from={pA} to={pB} color={C.function} width={3.5} opacity={back} />

      {/* 옮겨 가는 계단과 화살표 */}
      <g opacity={groupOpacity}>
        <Arrow
          from={mA}
          to={mK}
          color={C.algebra}
          width={3.5}
          head="none"
          progress={purple}
        />
        <Arrow
          from={mK}
          to={mB}
          color={C.data}
          width={3.5}
          head="none"
          progress={pink}
        />
        <Arrow
          from={mA}
          to={mB}
          color={C.function}
          width={3.5}
          progress={grow}
        />
        <Fade show={purpleLab}>
          <MathLabel
            tex="3 - (-2) = 5"
            x={(mA[0] + mK[0]) / 2 + 42}
            y={mA[1] + 20}
            size={20}
            color={C.algebra}
            halo
          />
        </Fade>
        <Fade show={pinkLab}>
          <MathLabel
            tex="3 - 1 = 2"
            x={mK[0] - 10}
            y={(mK[1] + mB[1]) / 2 + 12}
            size={20}
            anchor="end"
            color={C.data}
            halo
          />
        </Fade>
        <VecLine
          parts={[{ tex: "AB", vec: true }]}
          x={abMid[0] - 10}
          y={abMid[1] - 22}
          anchor="middle"
          color={C.function}
          opacity={abName}
        />
        <Fade show={tipLab}>
          <MathLabel
            tex="(5, 2)"
            x={mB[0] + 8}
            y={mB[1] - 14}
            size={22}
            anchor="start"
            color={C.function}
            halo
          />
        </Fade>
      </g>

      {/* 점 */}
      <Dot at={pO} r={4} color={C.ink} />
      <Dot at={pA} r={5} color={C.ink} />
      <Dot at={pB} r={5} color={C.ink} />
      <MathLabel
        tex="A(-2, 1)"
        x={pA[0] - 6}
        y={pA[1] - 18}
        size={20}
        anchor="end"
        color={C.ink}
        halo
      />
      <MathLabel
        tex="B(3, 3)"
        x={pB[0] + 10}
        y={pB[1] - 6}
        size={20}
        anchor="start"
        color={C.ink}
        halo
      />

      {/* 4장: OA + AB = OB */}
      <VecLine
        parts={[
          { tex: "OA", vec: true, color: C.inkSoft },
          { tex: "+" },
          { tex: "AB", vec: true, color: C.function },
          { tex: "=" },
          { tex: "OB", vec: true, color: C.inkSoft },
        ]}
        x={20}
        y={28}
        opacity={chain * (1 - chainOut)}
      />
      {/* 5장: 끝점 − 시작점 */}
      <VecLine
        parts={[
          { tex: "AB", vec: true, color: C.function },
          { tex: "=" },
          { tex: "OB", vec: true, color: C.inkSoft },
          { tex: "-" },
          { tex: "OA", vec: true, color: C.inkSoft },
        ]}
        x={20}
        y={28}
        opacity={rule1}
      />
      <Fade show={rule2}>
        <MathLabel
          tex="= (3 - (-2),\ 3 - 1) = (5, 2)"
          x={20}
          y={62}
          size={22}
          anchor="start"
          color={C.ink}
          halo
        />
      </Fade>
    </g>
  );
}
