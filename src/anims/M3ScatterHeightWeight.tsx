/**
 * 중3 산점도와 상관관계 — 키와 몸무게 10명의 산점도(scatter of height and weight).
 * 도입 위젯 ScatterCorrelationBoard의 기본 자료와 같다: (148, 40), (151, 46), (154, 43), (157, 50), (160, 48),
 * (162, 55), (165, 52), (168, 60), (171, 57), (175, 64).
 * 한 학생의 (키, 몸무게)를 점 하나로 찍고, 거꾸로인 두 명(151cm 46kg, 154cm 43kg)을 짚은 뒤,
 * 키의 평균 161.1cm와 몸무게의 평균 51.5kg에 점선을 그으면 오른쪽 위 5명, 왼쪽 아래 5명, 나머지 두 칸 0명.
 * 끝에는 점들이 오른쪽 위로 향하는 띠(최소제곱 직선 둘레)에 모여 있음을 보인다 — 거꾸로인 두 명도 띠 안에 있다.
 * 색은 위젯과 같다(점·오른쪽 위/왼쪽 아래 칸 분홍, 왼쪽 위/오른쪽 아래 칸 파랑).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, Axes, C, Fade, Grid, Label, alpha, coordWindow, ease, lerp, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { plot: 0, pair: 4, mean: 8, trend: 12.5, end: 17 };

export const meta: AnimMeta = {
  title: "키와 몸무게 10명을 점으로 찍으면 거꾸로인 두 명이 있어도 점들은 대체로 오른쪽 위로 향해요",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.plot, caption: "학생 한 명의 키와 몸무게를 순서쌍으로 보고 점 하나로 찍어요. 10명이면 점 10개예요." },
    { at: T.pair, caption: "151cm인 친구는 46kg, 154cm인 친구는 43kg이에요. 이 두 명만 보면 키가 큰 쪽이 더 가벼워요." },
    { at: T.mean, caption: "키의 평균과 몸무게의 평균에 점선을 그으면, 10명 모두 오른쪽 위나 왼쪽 아래 칸에 있어요." },
    { at: T.trend, caption: "점들은 오른쪽 위로 향하는 띠에 모여 있어요. 거꾸로인 두 명이 있어도 전체는 대체로 오른쪽 위예요." },
  ],
  still: T.end,
};

/* ───── 자료 ───── */

const DATA: [number, number][] = [
  [148, 40],
  [151, 46],
  [154, 43],
  [157, 50],
  [160, 48],
  [162, 55],
  [165, 52],
  [168, 60],
  [171, 57],
  [175, 64],
];
const N = DATA.length;
const MX = DATA.reduce((a, p) => a + p[0], 0) / N; // 161.1
const MY = DATA.reduce((a, p) => a + p[1], 0) / N; // 51.5
/** 거꾸로인 두 명: 151cm 46kg, 154cm 43kg */
const PAIR = [1, 2];
/** 점들이 모인 방향(최소제곱 직선의 기울기) — 띠를 그릴 때만 쓴다 */
const SLOPE = DATA.reduce((a, [x, y]) => a + (x - MX) * (y - MY), 0) / DATA.reduce((a, [x]) => a + (x - MX) ** 2, 0);
const fit = (x: number) => MY + SLOPE * (x - MX);

/* ───── 자리 ───── */

const W = coordWindow({ x: [140, 180], y: [35, 70], box: [70, 44, 380, 200] });
const P = (p: readonly [number, number]): Pt => W.P(p[0], p[1]);
const R = 6.5;

export default function M3ScatterHeightWeight({ t }: AnimProps) {
  // 1. 점 찍기
  const show = seg(t, -0.6, -0.1);
  const guide = seg(t, 0.3, 0.8);
  const pop = (k: number) => (k === 0 ? seg(t, 0.8, 1.1, ease.back) : stagger(t, 1.6, 0.15, 0.3, k - 1, ease.back));
  const firstLabel = seg(t, 1.0, 1.3) * (1 - seg(t, 4.1, 4.4));
  // 2. 거꾸로인 두 명
  const rings = seg(t, 4.2, 4.5);
  const pairLabels = seg(t, 4.6, 5.0) * (1 - seg(t, 8.1, 8.4));
  const pairArrow = seg(t, 5.2, 5.9, ease.inOut);
  // 3. 평균선과 네 칸
  const meanOut = 1 - seg(t, 12.6, 12.9);
  const meanLine = seg(t, 8.4, 9.0, ease.out);
  const meanLabels = seg(t, 9.0, 9.3) * meanOut;
  const shade = seg(t, 9.5, 9.9) * meanOut;
  const count = (k: number) => stagger(t, 10.1, 0.3, 0.3, k) * meanOut;
  // 4. 오른쪽 위로 향하는 띠
  const band = seg(t, 13.0, 13.6);
  const trendArrow = seg(t, 13.6, 14.4, ease.inOut);
  const headline = seg(t, 14.6, 15.0);

  const mx = W.X(MX);
  const my = W.Y(MY);
  const [p1, p2] = PAIR.map((k) => P(DATA[k]));
  const d: Pt = [p2[0] - p1[0], p2[1] - p1[1]];
  const bandFrom = P([146, fit(146)]);
  const bandTo = P([177, fit(177)]);
  const arrowFrom = P([143.5, fit(143.5)]);
  const arrowTo = P([179, fit(179)]);

  return (
    <g opacity={show}>
      {/* 네 칸 색 */}
      <g opacity={shade * 0.6}>
        <rect x={mx} y={W.top} width={W.right - mx} height={my - W.top} style={{ fill: C.dataSoft }} />
        <rect x={W.left} y={my} width={mx - W.left} height={W.bottom - my} style={{ fill: C.dataSoft }} />
        <rect x={W.left} y={W.top} width={mx - W.left} height={my - W.top} style={{ fill: C.functionSoft }} />
        <rect x={mx} y={my} width={W.right - mx} height={W.bottom - my} style={{ fill: C.functionSoft }} />
      </g>

      <Grid win={W} step={[5, 5]} />
      <Axes win={W} xTicks={[140, 150, 160, 170, 180]} yTicks={[40, 50, 60, 70]} />
      <Label x={W.left + 8} y={22} size={18} anchor="start" color={C.inkSoft}>
        몸무게(kg)
      </Label>
      <Label x={W.right + 8} y={286} size={18} anchor="end" color={C.inkSoft}>
        키(cm)
      </Label>

      {/* 오른쪽 위로 향하는 띠 */}
      <line
        x1={bandFrom[0]}
        y1={bandFrom[1]}
        x2={bandTo[0]}
        y2={bandTo[1]}
        strokeLinecap="round"
        style={{ stroke: alpha(C.data, 0.14), strokeWidth: 52, opacity: band }}
      />

      {/* 평균선 */}
      {meanLine > 0 && (
        <g opacity={meanOut}>
          <line x1={mx} x2={mx} y1={W.bottom} y2={lerp(W.bottom, W.top, meanLine)} strokeDasharray="6 5" style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
          <line x1={W.left} x2={lerp(W.left, W.right, meanLine)} y1={my} y2={my} strokeDasharray="6 5" style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
        </g>
      )}
      <Fade show={meanLabels}>
        <Label x={mx} y={30} size={18} weight="bold" color={C.inkSoft}>
          키의 평균
        </Label>
        <Label x={W.right} y={my + 15} size={18} weight="bold" anchor="end" color={C.inkSoft}>
          몸무게의 평균
        </Label>
      </Fade>
      {(
        [
          [305, 70, "5명", C.data],
          [235, 226, "5명", C.data],
          [160, 92, "0명", C.function],
          [395, 210, "0명", C.function],
        ] as const
      ).map(([x, y, s, c], k) => (
        <Fade key={k} show={count(k)}>
          <Label x={x} y={y} size={21} weight="bold" color={c}>
            {s}
          </Label>
        </Fade>
      ))}

      {/* 첫 학생: 가로 148, 세로 40 */}
      <g opacity={guide * (1 - seg(t, 4.1, 4.4))}>
        <line x1={W.left} x2={P(DATA[0])[0]} y1={P(DATA[0])[1]} y2={P(DATA[0])[1]} strokeDasharray="4 4" style={{ stroke: C.data, strokeWidth: 2 }} />
        <line x1={P(DATA[0])[0]} x2={P(DATA[0])[0]} y1={W.bottom} y2={P(DATA[0])[1]} strokeDasharray="4 4" style={{ stroke: C.data, strokeWidth: 2 }} />
      </g>
      <Fade show={firstLabel}>
        <Label x={200} y={232} size={18} weight="bold" color={C.data}>
          (148, 40)
        </Label>
      </Fade>

      {/* 거꾸로인 두 명 */}
      <Arrow
        from={[p1[0] - 0.8 * d[0], p1[1] - 0.8 * d[1]]}
        to={[p2[0] + 0.8 * d[0], p2[1] + 0.8 * d[1]]}
        color={C.function}
        width={3}
        headSize={11}
        progress={pairArrow}
        opacity={1 - seg(t, 8.1, 8.4)}
      />
      <Fade show={pairLabels}>
        <Label x={130} y={148} size={18} weight="bold" color={C.function}>
          151cm, 46kg
        </Label>
        <Label x={275} y={228} size={18} weight="bold" color={C.function}>
          154cm, 43kg
        </Label>
      </Fade>

      <Arrow from={arrowFrom} to={arrowTo} color={C.data} width={3} headSize={13} progress={trendArrow} />

      {/* 학생 10명 */}
      {DATA.map((p, k) => {
        const s = pop(k);
        if (s <= 0) return null;
        const [cx, cy] = P(p);
        return <circle key={k} cx={cx} cy={cy} r={R * s} style={{ fill: C.data, stroke: C.surface, strokeWidth: 2 }} />;
      })}
      {[p1, p2].map(([cx, cy], k) => (
        <circle key={k} cx={cx} cy={cy} r={R + 5} opacity={rings} style={{ fill: "none", stroke: C.function, strokeWidth: 2.5 }} />
      ))}

      <Fade show={headline}>
        <Label x={180} y={88} size={21} weight="bold" color={C.data}>
          대체로 오른쪽 위로
        </Label>
      </Fade>
    </g>
  );
}
