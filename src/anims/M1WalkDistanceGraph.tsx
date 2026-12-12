/**
 * 중1 그래프의 해석 — 그래프가 올라가고 내려가는 것은 무엇이 변하기 때문일까.
 * 위: 민지가 걷는 평평한 길(집 → 200 m 떨어진 공원). 아래: 시간–거리 그래프.
 * 길과 그래프의 세로축은 같은 눈금(100 m = 50)이라, 길 위의 거리 막대와 그래프의 높이 막대가 늘 같은 길이다.
 * 2분 걸어 멀어지고(파랑, 올라감) → 1분 쉬고(주황, 평평) → 2분 걸어 돌아온다(보라, 내려감).
 * 색 약속은 레슨·이야기 그래프 위젯(StoryGraphBuilder)과 같다. 민지와 거리 막대는 brand.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Dot, Fade, Label, Line, alpha, lerp, num, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, away: 3.5, rest: 7.5, back: 10.5, sum: 14.5, end: 18.5 };

export const meta: AnimMeta = {
  title: "그래프의 높이는 집에서 떨어진 거리",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "위는 민지가 걷는 평평한 길, 아래는 그래프예요. 길 위의 100 m가 그래프에서는 세로 한 칸이에요." },
    { at: T.away, caption: "민지가 2분 동안 걸어 집에서 멀어져요. 거리 막대가 길어지고, 점은 오른쪽 위로 올라가요." },
    { at: T.rest, caption: "공원에서 1분 쉬는 동안 거리는 그대로예요. 점은 오른쪽으로만 가서 선이 평평해요." },
    { at: T.back, caption: "2분 동안 걸어서 집으로 돌아와요. 거리가 줄어드니 점은 오른쪽 아래로 내려가요." },
    { at: T.sum, caption: "길은 내내 평평했어요. 그래프의 높이는 언덕이 아니라 집에서 떨어진 거리예요." },
  ],
  still: T.end,
};

/** 100 m의 길이 — 길과 그래프 세로축이 같은 눈금 */
const S = 50;
/** 집 = 그래프 원점의 x */
const X0 = 78;
/** 길(땅)의 높이 */
const GROUND = 58;
/** 그래프 가로축의 높이 */
const Y0 = 262;
/** 1분의 가로 길이 */
const MIN = 56;
const dX = (m: number) => X0 + (m / 100) * S;
const gX = (minute: number) => X0 + minute * MIN;
const gY = (m: number) => Y0 - (m / 100) * S;

/** 이야기: 1분마다 집에서 떨어진 거리의 변화(m) — 걷기 2분, 쉬기 1분, 걸어서 돌아오기 2분 */
const STORY = [100, 100, 0, -100, -100];
const TONE = [C.function, C.function, C.gold, C.algebra, C.algebra];
const distAt = (minute: number) => STORY.reduce((d, r, i) => d + r * Math.min(1, Math.max(0, minute - i)), 0);
/** 거리 막대(길 위·그래프 위가 같은 모양) */
const BAR = alpha(C.brand, 0.45);

/** 민지(widget의 사람 그림과 같은 모양) */
function Walker({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} ${GROUND - 6})`}>
      <circle cx={0} cy={-34} r={7} style={{ fill: C.brand }} />
      <path
        d="M0 -26 V-10 M0 -10 L-7 0 M0 -10 L7 0 M-8 -20 L8 -20"
        style={{ stroke: C.brand, strokeWidth: 3.5, strokeLinecap: "round", fill: "none" }}
      />
    </g>
  );
}

export default function M1WalkDistanceGraph({ t }: AnimProps) {
  // 1. 길과 그래프(처음부터 보인다), 100 m 한 칸
  const piece = seg(t, 0.9, 1.2) - seg(t, 3.5, 3.8);
  const swing = seg(t, 1.4, 2.7);
  const landed = seg(t, 2.7, 2.9) - seg(t, 3.5, 3.8);
  // 2~4. 이야기 시각(분): 걸어서 멀어지기 → 쉬기 → 돌아오기
  const minute = 2 * seg(t, 3.8, 6.9) + seg(t, 7.8, 9.9) + 2 * seg(t, 10.8, 13.9);
  const d = distAt(minute);
  const goRight = seg(t, 3.8, 4.1) - seg(t, 6.6, 6.9);
  const goLeft = seg(t, 10.8, 11.1) - seg(t, 13.6, 13.9);
  const resting = seg(t, 7.6, 7.9) - seg(t, 10.5, 10.8);
  const tagAway = seg(t, 6.6, 7.0);
  const tagRest = seg(t, 9.6, 10.0);
  const tagBack = seg(t, 13.6, 14.0);
  // 5. 높이 = 집에서 떨어진 거리
  const flat = seg(t, 14.7, 15.4);
  const under = seg(t, 15.6, 16.3);
  const motto = seg(t, 16.3, 16.9);

  // 날아가는 100 m 조각: 길 위(집 → 100 m)에서 세로축(0 → 100 m)으로 돌며 내려온다
  const pivot: [number, number] = [X0, lerp(GROUND, Y0, swing)];
  const ang = (-Math.PI / 2) * swing;
  const tip: [number, number] = [pivot[0] + S * Math.cos(ang), pivot[1] + S * Math.sin(ang)];

  return (
    <g>
      {/* ── 위: 평평한 길 ── */}
      <g>
        <rect x={X0} y={GROUND - 3} width={dX(285) - X0} height={6} rx={3} style={{ fill: C.sunken }} />
        <Line from={[X0, GROUND]} to={[dX(285), GROUND]} color={alpha(C.good, 0.5)} width={10} progress={flat} />
        {/* 집 */}
        <g transform={`translate(${X0 - 36} ${GROUND - 34})`}>
          <path d="M2 16 L16 3 L30 16 V32 H2 Z" style={{ fill: C.goldSoft, stroke: C.gold, strokeWidth: 2, strokeLinejoin: "round" }} />
          <rect x={12} y={21} width={8} height={11} style={{ fill: C.gold }} />
        </g>
        <Label x={X0 - 20} y={GROUND + 20} size={18} color={C.inkSoft} weight="bold">
          집
        </Label>
        {/* 공원 */}
        <g transform={`translate(${dX(250)} ${GROUND})`}>
          <rect x={-2.5} y={-24} width={5} height={24} style={{ fill: C.gold }} />
          <circle cx={0} cy={-32} r={13} style={{ fill: C.geometrySoft, stroke: C.geometry, strokeWidth: 2 }} />
        </g>
        <Label x={dX(250) + 20} y={GROUND - 30} size={18} color={C.inkSoft} weight="bold" anchor="start">
          공원
        </Label>
        {[100, 200].map((m) => (
          <g key={m}>
            <Line from={[dX(m), GROUND + 5]} to={[dX(m), GROUND + 11]} color={C.inkFaint} width={1.5} />
            <Label x={dX(m)} y={GROUND + 21} size={18} color={C.inkSoft}>
              {num(m)}
            </Label>
          </g>
        ))}
        {/* 길 눈금의 단위 — 그래프 축처럼 끝에 */}
        <Label x={dX(285) + 6} y={GROUND + 21} size={18} color={C.inkSoft} anchor="start">
          (m)
        </Label>
      </g>

      {/* ── 아래: 시간–거리 그래프 ── */}
      <g>
        {[1, 2, 3, 4, 5].map((k) => (
          <Line key={`v${k}`} from={[gX(k), Y0]} to={[gX(k), gY(270)]} color={C.line} width={1} />
        ))}
        {[100, 200].map((m) => (
          <Line key={`h${m}`} from={[X0, gY(m)]} to={[gX(5.4), gY(m)]} color={C.line} width={1} />
        ))}
        <Arrow from={[X0, Y0]} to={[gX(5.5), Y0]} color={C.inkSoft} width={2} headSize={10} />
        <Arrow from={[X0, Y0]} to={[X0, gY(280)]} color={C.inkSoft} width={2} headSize={10} />
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <Label key={`x${k}`} x={gX(k)} y={Y0 + 8} size={18} valign="top" color={C.inkSoft}>
            {num(k)}
          </Label>
        ))}
        {[100, 200].map((m) => (
          <Label key={`y${m}`} x={X0 - 8} y={gY(m)} size={18} anchor="end" color={C.inkSoft}>
            {num(m)}
          </Label>
        ))}
        <Label x={gX(5.5) + 6} y={Y0} size={18} anchor="start" color={C.inkSoft}>
          시간(분)
        </Label>
        <Label x={X0 + 12} y={gY(280) - 6} size={18} anchor="start" color={C.ink} weight="bold">
          집에서 떨어진 거리(m)
        </Label>
        <Line from={[X0 + 12, gY(280) + 7]} to={[X0 + 186, gY(280) + 7]} color={C.brand} width={3} progress={under} />
      </g>

      {/* 100 m 한 칸: 길 위의 조각이 세로축으로 */}
      <Line from={[X0, GROUND]} to={[dX(100), GROUND]} color={BAR} width={6} opacity={Math.max(0, piece)} />
      {swing > 0 && <Line from={pivot} to={tip} color={BAR} width={6} opacity={swing < 1 ? 1 : Math.max(0, landed)} />}

      {/* 지나온 발자국(그래프) */}
      {STORY.map((_, i) => {
        if (minute <= i) return null;
        const m1 = Math.min(minute, i + 1);
        return <Line key={`s${i}`} from={[gX(i), gY(distAt(i))]} to={[gX(m1), gY(distAt(m1))]} color={TONE[i]} width={4} />;
      })}

      {/* 거리 막대: 길 위(집 → 민지)와 그래프 위(가로축 → 점)가 같은 길이 */}
      {d > 0.5 && (
        <>
          <Line from={[X0, GROUND]} to={[dX(d), GROUND]} color={BAR} width={6} />
          <Line from={[gX(minute), Y0]} to={[gX(minute), gY(d)]} color={BAR} width={6} />
        </>
      )}
      <Dot at={[gX(minute), gY(d)]} r={7} color={C.brand} />

      {/* 민지 */}
      <Walker x={dX(d)} />
      <Fade show={Math.max(0, goRight)}>
        <Arrow from={[dX(d) + 14, GROUND - 30]} to={[dX(d) + 34, GROUND - 30]} color={C.inkSoft} width={2.5} headSize={8} />
      </Fade>
      <Fade show={Math.max(0, goLeft)}>
        <Arrow from={[dX(d) - 14, GROUND - 30]} to={[dX(d) - 34, GROUND - 30]} color={C.inkSoft} width={2.5} headSize={8} />
      </Fade>
      <Fade show={Math.max(0, resting)}>
        <Label x={dX(200) - 16} y={GROUND - 30} size={18} anchor="end" color={C.inkSoft}>
          쉬는 중
        </Label>
      </Fade>

      {/* 그래프 모양의 이름 */}
      <Fade show={tagAway}>
        <Label x={X0 + 10} y={gY(190)} size={20} anchor="start" color={C.function} weight="bold">
          멀어져요
        </Label>
      </Fade>
      <Fade show={tagRest}>
        <Label x={gX(2.35)} y={gY(200) - 17} size={20} color={C.gold} weight="bold">
          머물러요
        </Label>
      </Fade>
      <Fade show={tagBack}>
        <Label x={gX(4.1)} y={gY(150)} size={20} anchor="start" color={C.algebra} weight="bold">
          가까워져요
        </Label>
      </Fade>

      {/* 깨달음 */}
      <Fade show={motto}>
        <Label x={370} y={22} size={20} color={C.ink} weight="bold">
          그래프의 높이는
        </Label>
        <Label x={370} y={48} size={20} color={C.brand} weight="bold">
          집에서 떨어진 거리
        </Label>
      </Fade>
    </g>
  );
}
