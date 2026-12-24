/**
 * 중3 예각의 삼각비 — 도전 과제 "사다리를 옮기면"(ladder)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 왼쪽: 벽에 기댄 10 m 사다리가 땅과 72°. 오른쪽: 아래 끝을 벽에서 1 m 더 멀리 옮긴 뒤 — 땅과 이루는 각을 묻는다(물음표).
 * 두 그림은 같은 눈금. 아래 끝과 벽 사이의 거리는 학생이 구하므로 적지 않는다.
 */
import type { AnimMeta } from "@/content/types";
import { C, Dim, Dot, Label, Line, MathLabel, alpha, arcPath, mix, polar, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "벽에 기댄 10 m 사다리의 처음 모습(땅과 72도)과 아래 끝을 1 m 더 멀리 옮긴 뒤의 모습을 나란히 놓은 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 322],
};

const U = 24; // 1 m
const LEN = 10;
const GY = 272; // 땅
const D0 = LEN * Math.cos((72 * Math.PI) / 180); // 처음 거리(m)
const D1 = D0 + 1;
const WALL_L = 146;
const WALL_R = 328;
const GIVEN = C.geometry;
const ASK = C.brand;

/** 벽 하나와 사다리 하나. d = 아래 끝과 벽 사이의 거리(m) */
function Scene({ wall, d, title, ask }: { wall: number; d: number; title: string; ask?: boolean }) {
  const foot: Pt = [wall - d * U, GY];
  const top: Pt = [wall, GY - Math.sqrt(LEN * LEN - d * d) * U];
  const ang = Math.acos(d / LEN);
  const color = ask ? ASK : GIVEN;
  const label = polar(foot, ask ? 46 : 48, ang / 2);
  return (
    <g>
      <rect x={wall} y={34} width={16} height={GY - 34} style={{ fill: mix(C.surface, C.inkSoft, 0.25) }} />
      <Line from={[wall, 34]} to={[wall, GY]} color={C.inkSoft} width={2.2} />
      <Line from={[wall - 122, GY]} to={[wall + 16, GY]} color={C.inkSoft} width={2.2} />
      <path d={arcPath(foot, 26, 0, ang, true)} style={{ fill: alpha(color, 0.2), stroke: color, strokeWidth: 2 }} />
      <Line from={foot} to={top} color={C.ink} width={4} />
      <MathLabel tex={ask ? "?" : "72^\\circ"} x={label[0]} y={label[1]} size={ask ? 25 : 19} valign="middle" color={ask ? ASK : C.ink} />
      <Label x={(foot[0] + top[0]) / 2 - 12} y={(foot[1] + top[1]) / 2 - 6} size={19} anchor="end">
        10 m
      </Label>
      <Label x={wall - 53} y={17} size={19}>
        {title}
      </Label>
    </g>
  );
}

export default function M3FigTrigLadder() {
  const from: Pt = [WALL_R - D1 * U, GY];
  const to: Pt = [WALL_R - D0 * U, GY];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <Scene wall={WALL_L} d={D0} title="처음" />
      <Scene wall={WALL_R} d={D1} title="옮긴 뒤" ask />
      <Dot at={to} r={4.5} color={C.inkSoft} />
      <Dim from={from} to={to} offset={14} color={GIVEN} width={2.2} ends="tick" />
      <Label x={(from[0] + to[0]) / 2} y={GY + 33} size={19}>
        1 m
      </Label>
    </g>
  );
}
