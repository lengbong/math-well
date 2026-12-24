/**
 * 중1 부채꼴 — 도전 과제 "분침이 지나간 길"(clock-hand)의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 길이 9 cm인 분침이 12에서 20분 동안 움직인 모습: 처음 자리(점선)와 지금 자리(실선), 끝이 지나간 길(화살표 있는 호)에 물음표.
 * 분침이 돈 각이나 한 바퀴의 몇 분의 몇인지는 적지 않는다(학생이 시간으로 구하는 것). 눈금의 수도 12만 적는다 — 6은 답과 같은 수다.
 */
import type { AnimMeta } from "@/content/types";
import { C, Dot, Label, Line, MathLabel, arcPath, polar, pts, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "길이 9 cm인 분침이 12에서 시작해 20분 동안 움직이고, 분침의 끝이 지나간 길에 물음표가 있는 시계",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 268],
};

const RAD = Math.PI / 180;
const O: Pt = [180, 134];
const R = 122; // 시계 테두리
const HAND = 84; // 분침 9 cm
/** 분(0~60)이 가리키는 방향(라디안, 반시계 +) */
const dir = (min: number) => (90 - min * 6) * RAD;
const START = 0;
const END = 20;
/** 화살촉을 놓을 만큼 앞에서 멈춘 호의 끝(도) */
const HEAD = 7;

export default function M1FigClockHand() {
  const tip = polar(O, HAND, dir(END));
  const from = polar(O, HAND, dir(START));
  const back = dir(END) + HEAD * RAD;
  const ask = polar(O, HAND - 21, dir(10));
  // 분침 아래쪽 빈자리에 길이를 적는다
  const len = polar(O, 52, dir(END) - 0.56);
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <circle cx={O[0]} cy={O[1]} r={R} style={{ fill: C.paper, stroke: C.inkSoft, strokeWidth: 2.5 }} />
      {Array.from({ length: 12 }, (_, i) => (i ? <Line key={i} from={polar(O, R - 9, dir(i * 5))} to={polar(O, R - 2, dir(i * 5))} color={C.inkSoft} width={2} /> : null))}
      <Label x={O[0]} y={O[1] - R + 17} size={18} color={C.inkSoft}>
        12
      </Label>
      <Line from={O} to={from} color={C.inkSoft} width={2.6} dashed />
      <path d={arcPath(O, HAND, back, dir(START))} fill="none" style={{ stroke: C.brand, strokeWidth: 4.5 }} />
      <polygon points={pts([tip, polar(O, HAND + 7, back), polar(O, HAND - 7, back)])} style={{ fill: C.brand }} />
      <Line from={O} to={tip} color={C.geometry} width={5} />
      <Dot at={O} r={6} />
      <MathLabel tex="9\text{ cm}" x={len[0]} y={len[1]} size={20} valign="middle" color={C.geometry} />
      <MathLabel tex="?" x={ask[0]} y={ask[1]} size={26} valign="middle" color={C.brand} />
    </g>
  );
}
