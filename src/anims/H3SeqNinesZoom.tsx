/**
 * 고3 수열의 극한 — 띠를 좁혀도 갇혀요(band).
 * 0.9, 0.99, 0.999, …를 수직선에 찍고 1 둘레를 10배씩 확대한다. 확대할 때마다 그림이 똑같다:
 * 1까지 남은 거리가 0.1 → 0.01 → 0.001로 줄 뿐 0이 되지 않는다(닿지 않는다).
 * 1 둘레에 띠(반폭 0.0005)를 깔면 넷째 항부터 모두 띠 안. 띠를 10배 좁혀도 한 번 더 확대하면 같은 그림 — 또 다 들어간다.
 * 색은 위젯(H3SeqLimitDots)과 같다: 항 = 파랑, 극한값·띠 = 주황, 띠 안 = 초록, 띠 밖 = 빨강.
 * 화면 위치: 1에서 d만큼 떨어진 수는 1의 자리에서 왼쪽으로 d × 10^z × 3000 (z = 확대 단계, 10^z배).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, Brace, C, Dot, Fade, Label, alpha, clamp01, mix, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, zoom1: 3.5, zoom2: 7.5, band: 11, narrow: 14.5, end: 19.5 };

export const meta: AnimMeta = {
  title: "0.9, 0.99, 0.999, …를 10배씩 확대해도 같은 그림이고, 1 둘레의 어떤 띠에도 결국 다 들어간다",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "$0.9$, $0.99$, $0.999$, …를 찍었어요. $0.9$에서 $1$까지는 $0.1$ 남았어요. $0.999$부터는 $1$에 붙어 안 보여요." },
    { at: T.zoom1, caption: "$1$ 둘레를 $10$배로 확대해요. $0.999$가 보이고, 그림이 똑같아요. 남은 거리는 $0.01$이에요." },
    { at: T.zoom2, caption: "한 번 더 확대해도 같은 그림이에요. 남은 거리는 $0.001$, 점은 $1$에 닿지 않아요." },
    { at: T.band, caption: "$1$ 둘레에 반폭 $0.0005$인 띠를 깔면, 넷째 항 $0.9999$부터는 모두 띠 안이에요." },
    { at: T.narrow, caption: "띠를 $10$배 좁혀도 한 번 더 확대하면 같은 그림, 또 다 들어가요. 그래서 극한값은 $1$이에요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const X1 = 380; // 1의 자리
const SCALE = 3000; // 확대 전: 1과의 거리 0.1 = 300
const LINE_Y = 182;
const BAND_TOP = 158;
const BAND_BOTTOM = 206;
const N = 12;

const nines = (n: number) => `0.${"9".repeat(n)}`;
/** n번째 항 0.99…9(9가 n개)가 1에서 떨어진 거리 = 10^(−n) */
const gapOf = (n: number) => Math.pow(10, -n);
const xOf = (d: number, z: number) => X1 - d * Math.pow(10, z) * SCALE;

/** 확대 단계 z(10^z배) */
const ZOOMS: [number, number][] = [
  [3.9, 5.4],
  [7.9, 9.4],
  [16.3, 17.8],
];
const zoomAt = (t: number) => ZOOMS.reduce((z, [a, b]) => z + seg(t, a, b), 0);
/** 띠의 반폭: 0.0005 → (좁히면) 0.00005 */
const bandAt = (t: number) => 0.0005 * Math.pow(10, -seg(t, 14.8, 15.9));

const ZOOM_LABELS = [
  { text: "10배로 확대", show: (t: number) => seg(t, 5.4, 5.7) * (1 - seg(t, 7.6, 7.9)) },
  { text: "100배로 확대", show: (t: number) => seg(t, 9.4, 9.7) * (1 - seg(t, 16.0, 16.3)) },
  { text: "1000배로 확대", show: (t: number) => seg(t, 17.8, 18.1) },
];

/** 남은 거리 괄호(확대가 멈춘 동안만): 단계 k에서 (k+1)번째 항 → 1 */
const REMAIN = [
  { k: 0, show: (t: number) => seg(t, 0.6, 1.1) * (1 - seg(t, 3.6, 3.9)) },
  { k: 1, show: (t: number) => seg(t, 5.6, 6.1) * (1 - seg(t, 7.6, 7.9)) },
  { k: 2, show: (t: number) => seg(t, 9.6, 10.1) * (1 - seg(t, 11.1, 11.4)) },
];

export default function H3SeqNinesZoom({ t }: AnimProps) {
  const z = zoomAt(t);
  const band = seg(t, 11.4, 12.0); // 띠가 깔린다
  const judge = seg(t, 12.0, 12.5); // 점이 띠 안·밖 색으로
  const eps = bandAt(t);
  const edge = xOf(eps, z);
  const halfBrace = seg(t, 12.2, 12.7);
  const verdict = seg(t, 12.6, 13.0) * (1 - seg(t, 14.6, 14.8)) + seg(t, 17.9, 18.3);
  const oldHalf = 1 - seg(t, 14.7, 15.0); // 반폭 글: 좁히는 동안 바꿔 단다
  const newHalf = seg(t, 15.7, 16.0);

  return (
    <g>
      {/* 띠 */}
      <Fade show={band}>
        <rect
          x={edge}
          y={BAND_TOP}
          width={Math.max(0, 452 - edge)}
          height={BAND_BOTTOM - BAND_TOP}
          style={{ fill: alpha(C.gold, 0.18), stroke: alpha(C.gold, 0.7), strokeWidth: 1.2 }}
        />
      </Fade>

      {/* 확대할 곳: 다음 화면이 될 자리가 펼쳐진다 */}
      {ZOOMS.map(([a, b], k) => {
        const p = seg(t, a, b);
        const show = seg(t, a - 0.4, a - 0.05) * (1 - p);
        if (show <= 0.01) return null;
        const f = Math.pow(10, p - 1);
        return (
          <rect
            key={k}
            x={X1 - (X1 - 20) * f}
            y={LINE_Y - 30}
            width={(462 - 20) * f}
            height={60}
            rx={6}
            strokeDasharray="5 4"
            opacity={show}
            style={{ fill: "none", stroke: C.gold, strokeWidth: 2 }}
          />
        );
      })}

      {/* 수직선 */}
      <Arrow from={[20, LINE_Y]} to={[462, LINE_Y]} color={C.inkSoft} width={2} headSize={9} />

      {/* 극한값 1(주황 점선) */}
      <line x1={X1} x2={X1} y1={114} y2={212} strokeDasharray="6 5" style={{ stroke: C.gold, strokeWidth: 2.5 }} />
      <Label x={X1} y={100} size={22} color={C.gold} weight="bold">
        1
      </Label>

      {/* 항들 */}
      {Array.from({ length: N }, (_, i) => {
        const n = i + 1;
        const d = gapOf(n);
        const x = xOf(d, z);
        if (x < 14) return null;
        const inside = d < eps;
        const color = mix(C.function, inside ? C.good : C.bad, judge);
        // 이름표: 화면 왼쪽 끝과 1 바로 옆(점이 몰린 곳)에서는 지운다
        const lab = clamp01((x - 40) / 30) * clamp01((X1 - x - 14) / 10);
        // 1에서 6보다 가까운 점은 1과 겹쳐 '닿은 것'처럼 보이니 그리지 않는다(확대하면 나온다)
        const dot = clamp01((X1 - x - 6) / 5);
        if (dot <= 0.01) return null;
        return (
          <g key={n}>
            <Dot at={[x, LINE_Y]} r={6} color={color} opacity={dot} />
            {lab > 0.01 && (
              <Label x={x} y={214} size={20} valign="top" color={mix(C.ink, color, judge)} opacity={lab}>
                {nines(n)}
              </Label>
            )}
          </g>
        );
      })}

      {/* 남은 거리 */}
      {REMAIN.map(({ k, show }) => (
        <Fade key={k} show={show(t)}>
          <Brace from={[X1, 148]} to={[xOf(gapOf(k + 1), k), 148]} depth={12} label={`남은 거리 ${String(gapOf(k + 1))}`} labelSize={20} />
        </Fade>
      ))}

      {/* 띠의 반폭 */}
      <Fade show={halfBrace}>
        <Brace from={[edge, 240]} to={[X1, 240]} depth={12} color={C.gold} />
        <Label x={(edge + X1) / 2} y={262} size={20} valign="top" color={C.gold} weight="bold" opacity={oldHalf}>
          반폭 0.0005
        </Label>
        <Label x={(edge + X1) / 2} y={262} size={20} valign="top" color={C.gold} weight="bold" opacity={newHalf}>
          반폭 0.00005
        </Label>
      </Fade>

      {/* 띠 안·밖 */}
      <Fade show={verdict}>
        <Label x={xOf(gapOf(3), 2)} y={140} size={20} color={C.bad} weight="bold">
          띠 밖
        </Label>
        <Label x={292} y={140} size={20} color={C.good} weight="bold">
          띠 안
        </Label>
      </Fade>

      {/* 확대 배율 */}
      {ZOOM_LABELS.map((zl) => (
        <Fade key={zl.text} show={zl.show(t)}>
          <Label x={24} y={44} size={20} anchor="start" color={C.inkSoft} weight="bold">
            {zl.text}
          </Label>
        </Fade>
      ))}
    </g>
  );
}
