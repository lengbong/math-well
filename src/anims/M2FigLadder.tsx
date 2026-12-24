/**
 * 중2 피타고라스 정리 — 도전 과제 "벽에 기댄 사다리"(ladder)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 사다리의 길이 len과 아래 끝에서 벽까지의 거리 foot(m)대로 그린다. 높이는 √(len² − foot²)로 계산해 그리고 물음표만 둔다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dim, Label, Line, RightAngle, mid, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "벽에 비스듬히 기댄 사다리. 사다리의 길이와 벽에서 아래 끝까지의 거리가 적혀 있고 높이를 묻는 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 262],
};

interface Params {
  /** 사다리의 길이, 벽에서 아래 끝까지의 거리(m) */
  len?: number;
  foot?: number;
}

const FLOOR = 212;
const WALL = 158; // 벽면의 x
const GIVEN = C.geometry;
const ASK = C.brand;

export default function M2FigLadder({ params }: AnimProps<Params>) {
  let [len, foot] = [Number(params?.len ?? 2.5), Number(params?.foot ?? 0.7)];
  if (!(foot > len * 0.15 && foot < len * 0.75)) [len, foot] = [2.5, 0.7];
  const h = Math.sqrt(len * len - foot * foot);
  const s = 180 / h;
  const O: Pt = [WALL, FLOOR];
  const top: Pt = [WALL, FLOOR - h * s];
  const low: Pt = [WALL + foot * s, FLOOR];
  const m = mid(top, low);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* 사다리: 한가운데 선이 문제의 빗변(벽과 바닥에 닿는 두 점을 잇는다). 안쪽 빈칸 사이가 발판 */}
      <Line from={top} to={low} color={GIVEN} width={11} />
      <line x1={top[0]} y1={top[1]} x2={low[0]} y2={low[1]} strokeLinecap="butt" strokeDasharray="15 3" style={{ stroke: C.paper, strokeWidth: 5.6 }} />
      <rect x={WALL - 26} y={14} width={26} height={FLOOR - 14} style={{ fill: C.sunken }} />
      <Line from={[WALL, 14]} to={O} color={C.ink} width={2.5} />
      <rect x={70} y={FLOOR} width={250} height={9} style={{ fill: C.sunken }} />
      <Line from={[70, FLOOR]} to={[320, FLOOR]} color={C.ink} width={2.5} />
      <RightAngle at={O} u={top} v={low} size={12} />

      <Line from={O} to={top} color={ASK} width={3.6} />

      <Dim from={O} to={top} offset={-48} label="?" size={26} color={ASK} />
      <Dim from={O} to={low} offset={20} color={GIVEN} ends="tick" />
      <Label x={(O[0] + low[0]) / 2} y={FLOOR + 38} color={GIVEN}>
        {`${foot} m`}
      </Label>
      <Label x={m[0] + 22} y={m[1]} anchor="start" color={GIVEN}>
        {`${len} m`}
      </Label>
    </g>
  );
}
