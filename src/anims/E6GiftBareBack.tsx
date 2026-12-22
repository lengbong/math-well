/**
 * 초6 직육면체의 겉넓이 — 도입 만화 3컷의 소품(정지 그림, 본문 블록에는 쓰지 않는다).
 * 보이는 세 면(위·앞·오른쪽)만 싼 선물 상자(가로 4·세로 3·높이 2)를 뒤집어 뒤 왼쪽에서 본 모습: 윗면만 포장지이고 뒷면과 왼쪽 면은 맨 상자다.
 * 뒤에서 보므로 왼쪽 면이 화면의 오른쪽에 온다. 길이는 실제 비율(겨냥도: 정면 그대로, 깊이는 0.7배로 38° 위로).
 */
import type { AnimMeta } from "@/content/types";
import { C, alpha, mix, pts, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "위쪽만 포장지로 덮이고 뒷면과 옆면은 맨 상자가 그대로 보이는 선물 상자",
  strand: "geometry",
  duration: 0,
  chapters: [],
};

const DEG = Math.PI / 180;
const S = 72;
const KX = 0.7 * Math.cos(38 * DEG);
const KY = 0.7 * Math.sin(38 * DEG);
const O: Pt = [36, 262];
const P = (x: number, y: number, z: number): Pt => [O[0] + S * (x + KX * y), O[1] - S * (z + KY * y)];

const [NW, ND, NH] = [4, 3, 2];
const BACK = [P(0, 0, 0), P(NW, 0, 0), P(NW, 0, NH), P(0, 0, NH)];
const LEFT = [P(NW, 0, 0), P(NW, ND, 0), P(NW, ND, NH), P(NW, 0, NH)];
const TOP = [P(0, 0, NH), P(NW, 0, NH), P(NW, ND, NH), P(0, ND, NH)];
/** 포장지 무늬: 윗면의 물방울(1칸마다 하나) */
const DOTS = Array.from({ length: NW * ND }, (_, i) => P((i % NW) + 0.5, Math.floor(i / NW) + 0.5, NH));
/** 상자의 테이프(뒷면 가운데) */
const TAPE = [P(NW / 2 - 0.22, 0, NH - 0.75), P(NW / 2 + 0.22, 0, NH - 0.75), P(NW / 2 + 0.22, 0, NH), P(NW / 2 - 0.22, 0, NH)];

const INK = { stroke: C.ink, strokeWidth: 4.5 };

export default function E6GiftBareBack() {
  return (
    <g strokeLinejoin="round">
      <polygon points={pts(BACK)} style={{ fill: mix(C.goldSoft, C.gold, 0.35), ...INK }} />
      <polygon points={pts(LEFT)} style={{ fill: mix(C.goldSoft, C.gold, 0.6), ...INK }} />
      <polygon points={pts(TAPE)} style={{ fill: C.goldSoft, stroke: alpha(C.ink, 0.35), strokeWidth: 2 }} />
      <polygon points={pts(TOP)} style={{ fill: C.data, ...INK }} />
      {DOTS.map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={11} ry={6} style={{ fill: C.dataSoft }} />
      ))}
    </g>
  );
}
