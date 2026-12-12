/**
 * 중1 다각형의 내각과 외각 — 외각의 합은 왜 360°일까(exterior-sum, "외각의 크기의 합은 항상 360°" 바로 앞).
 * 도입의 물음(거북이 로봇은 몇 도씩 돌아야 오각형이 될까?)과 준호의 생각(내각 108°씩)을 그대로 견준다.
 * 1) 같은 길이를 걷고 왼쪽으로 돌기를 다섯 번 — 왼쪽은 108°씩, 오른쪽은 72°씩.
 * 2) 108°씩: 모두 540°를 돌고, 길이 엇갈리며 제자리로 못 돌아온다(다섯 걸음의 합이 0이 아니다).
 * 3) 72°씩(외각 = 180° − 108°): 정오각형이 닫히고 처음 방향을 본다.
 * 4) 꼭짓점마다 돈 각(외각)을 돌리지 않고 그대로 옮겨 한 점에 모으면 빈틈없이 한 바퀴(72° × 5 = 360°).
 *    옮기기만 해도 맞물리는 까닭: 외각 하나 = 거북이가 보는 방향이 바뀐 만큼이라, 모으면 처음 방향에서 다시 처음 방향까지.
 * 색은 위젯 PolygonAngleWalk와 같게: 걷는 화살표 청록(brand), 다각형 잉크, 변을 늘인 점선 옅은 회색,
 * 외각은 차례로 초록·금색·청록·보라·파랑. 닫히지 않는 108°의 길은 틀린 쪽이라 bad.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Label, Line, MathLabel, alpha, arcPath, lerp, pathOf, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, try108: 2.5, try72: 8, gather: 13.5, end: 18 };

export const meta: AnimMeta = {
  title:
    "거북이가 같은 길이를 걷고 108°씩 다섯 번 돌면 모두 540°를 돌아 제자리로 못 돌아오지만, 외각인 72°씩 돌면 정오각형이 닫히고, 다섯 외각을 한 점에 모으면 빈틈없이 360°가 돼요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "거북이가 같은 길이를 걷고 꼭짓점에서 왼쪽으로 돌기를 다섯 번 해요. 먼저 내각과 같은 $108^\\circ$씩 돌아 봐요." },
    { at: T.try108, caption: "$108^\\circ$씩 돌면 다섯 번에 모두 $540^\\circ$를 돌아요. 길이 엇갈리고 제자리로 돌아오지 못해요." },
    { at: T.try72, caption: "이번엔 변을 늘인 점선에서 다음 변까지, 곧 외각 $72^\\circ$씩 돌아요. 다섯 번 만에 제자리에서 처음 방향을 봐요." },
    { at: T.gather, caption: "꼭짓점마다 돈 외각을 한곳에 모으면 빈틈없이 꼭 한 바퀴예요. 그래서 외각의 합은 $360^\\circ$예요." },
  ],
  still: T.end,
};

/* ───── 그림 자리 ───── */

const DEG = Math.PI / 180;
/** 한 변의 길이 */
const L = 90;
const N = 5;
/** 출발점(둘 다 오른쪽을 보고 출발) */
const S108: Pt = [70, 214];
const S72: Pt = [280, 214];

/** 출발점에서 같은 길이를 걷고 turn°씩 왼쪽으로 돌기를 N번: 꼭짓점 N + 1개와 변마다 보는 방향(도) */
function walkOf(start: Pt, turn: number) {
  const P: Pt[] = [start];
  const heads: number[] = [];
  for (let i = 0; i < N; i++) {
    const h = turn * i;
    heads.push(h);
    const q = P[i];
    P.push([q[0] + L * Math.cos(h * DEG), q[1] - L * Math.sin(h * DEG)]);
  }
  return { P, heads };
}

const W108 = walkOf(S108, 108);
const W72 = walkOf(S72, 72);
/** 정오각형의 가운데: 외각을 모을 곳 */
const O72: Pt = [W72.P.slice(0, N).reduce((s, q) => s + q[0], 0) / N, W72.P.slice(0, N).reduce((s, q) => s + q[1], 0) / N];

/** 외각 부채꼴 색(위젯과 같은 차례) */
const EXT = [C.geometry, C.gold, C.brand, C.algebra, C.function];
const R_AT = 24; // 꼭짓점에 붙은 부채꼴
const R_MID = 34; // 한곳에 모은 부채꼴
const EXT_LEN = 34; // 변을 늘인 점선

/* ───── 움직임 ───── */

/** 한 변 걷기·한 번 돌기에 드는 시간 */
const MOVE = 0.55;
const TURN = 0.35;
const RUN108 = 2.8;
const RUN72 = 8.3;
const sum108 = (t: number) => seg(t, 7.3, 7.7);
const fadeExt = (t: number) => seg(t, 15.4, 15.9);
/** i번째 외각을 가운데로 옮기기 */
const gatherOf = (t: number, i: number) => seg(t, 13.8 + 0.25 * i, 14.6 + 0.25 * i);
const sum72 = (t: number) => seg(t, 15.8, 16.3);

/** 걷기의 지금 모습: 위치, 보는 방향, 지금까지 그린 길, 돌기 진행(꼭짓점마다 0~1) */
function walkerAt(w: { P: Pt[]; heads: number[] }, turn: number, t: number, start: number) {
  const turned: number[] = [];
  let pos: Pt = w.P[0];
  let head = 0;
  const path: Pt[] = [w.P[0]];
  for (let i = 0; i < N; i++) {
    const t0 = start + i * (MOVE + TURN);
    const f = seg(t, t0, t0 + MOVE);
    const g = seg(t, t0 + MOVE, t0 + MOVE + TURN);
    turned.push(g);
    if (f <= 0) break;
    const a = w.P[i];
    const b = w.P[i + 1];
    pos = [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
    path.push(pos);
    head = w.heads[i] + turn * g;
    if (f < 1) break;
  }
  return { pos, head, path, turned };
}

const op = (x: number) => (x < 0.99 ? r2(x) : undefined);

export default function M1TurtleTurns({ t }: AnimProps) {
  const a = walkerAt(W108, 108, t, RUN108);
  const b = walkerAt(W72, 72, t, RUN72);
  const extFade = 1 - 0.65 * fadeExt(t);

  return (
    <g>
      {/* 제목 */}
      <MathLabel tex="108^\circ\text{씩 돌기}" x={115} y={40} size={22} />
      <MathLabel tex="72^\circ\text{씩 돌기}" x={O72[0]} y={40} size={22} />

      {/* 출발점 */}
      <Start p={S108} />
      <Start p={S72} />

      {/* 108°씩: 닫히지 않는 길 */}
      {a.path.length > 1 && <path d={pathOf(a.path)} fill="none" strokeLinejoin="round" strokeLinecap="round" style={{ stroke: C.bad, strokeWidth: 3 }} />}

      {/* 72°씩: 변을 늘인 점선과 외각 부채꼴 */}
      {b.turned.map((g, i) => {
        const v = W72.P[i + 1];
        const h = W72.heads[i];
        const arrived = seg(t, RUN72 + i * (MOVE + TURN) + MOVE - 0.15, RUN72 + i * (MOVE + TURN) + MOVE);
        if (arrived <= 0.001) return null;
        const e: Pt = [v[0] + EXT_LEN * Math.cos(h * DEG), v[1] - EXT_LEN * Math.sin(h * DEG)];
        return <Line key={`x${i}`} from={v} to={e} color={C.inkSoft} width={2} dashed opacity={op(arrived * extFade)} />;
      })}
      {b.path.length > 1 && <path d={pathOf(b.path)} fill="none" strokeLinejoin="round" strokeLinecap="round" style={{ stroke: C.ink, strokeWidth: 3 }} />}
      {b.turned.map((g, i) => {
        if (g <= 0.003) return null;
        const k = gatherOf(t, i);
        const v = W72.P[i + 1];
        const c: Pt = [lerp(v[0], O72[0], k), lerp(v[1], O72[1], k)];
        const r = lerp(R_AT, R_MID, k);
        const h = W72.heads[i];
        return (
          <path
            key={`w${i}`}
            d={arcPath(c, r, h * DEG, (h + 72 * g) * DEG, true)}
            strokeLinejoin="round"
            style={{ fill: alpha(EXT[i], 0.8), stroke: C.paper, strokeWidth: 1.5 }}
          />
        );
      })}

      {/* 거북이 */}
      <Turtle p={a.pos} head={a.head} />
      <Turtle p={b.pos} head={b.head} />

      {/* 모두 돈 각 */}
      <MathLabel tex="108^\circ \times 5 = 540^\circ" x={115} y={272} size={22} color={C.bad} opacity={sum108(t)} />
      <MathLabel tex="72^\circ \times 5 = 360^\circ" x={O72[0]} y={272} size={22} opacity={sum72(t)} />
    </g>
  );
}

/* ───── 그리기 ───── */

/** 출발점 표시 */
function Start({ p }: { p: Pt }) {
  return (
    <g>
      <circle cx={r2(p[0])} cy={r2(p[1])} r={7} fill="none" style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      <Label x={p[0] - 34} y={p[1]} size={18} color={C.inkSoft}>
        출발
      </Label>
    </g>
  );
}

/** 걷는 거북이(위젯처럼 화살촉 모양) — head는 보는 방향(도, 반시계 +) */
function Turtle({ p, head }: { p: Pt; head: number }) {
  return (
    <g transform={`translate(${r2(p[0])} ${r2(p[1])}) rotate(${r2(-head)})`}>
      <path d="M17 0L-10 -11L-5 0L-10 11Z" strokeLinejoin="round" style={{ fill: C.brand, stroke: C.paper, strokeWidth: 2 }} />
    </g>
  );
}
