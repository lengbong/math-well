/**
 * 중1 정수와 유리수 — 눕히면 수직선, 그 위의 정수(integers).
 * 기온(℃)·바다(m)·용돈(원) 세 눈금은 모두 기준 0이 있고, 위(+, 주황)와 아래(−, 파랑)가 반대 방향이다.
 * 점이 +2에서 −2로 내려가며 0을 지나면 파랗게 바뀐다(영상 2 ℃ → 영하 2 ℃, 해발 200 m → 해저 200 m, 2000원 가짐 → 2000원 빚짐).
 * 눈금을 칸 수로 읽으면(1칸 = 1 ℃, 100 m, 1000원) 세 눈금은 똑같다 — 하나로 겹친다.
 * 하나가 된 눈금을 시계 방향으로 90° 눕히면 수직선: 위 → 오른쪽, 아래 → 왼쪽.
 * 오른쪽 +1, +2, +3, …은 양의 정수, 왼쪽 −1, −2, −3, …은 음의 정수, 0까지 통틀어 정수.
 * 마지막: +2와 −2는 0에서 똑같이 2칸, 방향만 반대(만화의 '둘 다 2'와 이어진다).
 * 색은 위젯(M1IntOppositeScene)과 같게: + 쪽 주황(number), − 쪽 파랑(function), 0은 먹색.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Appear, Arrow, Brace, C, Dot, Fade, Label, Line, clamp01, lerp, lerpPoint, mix, pathOf, pulse, r2, seg, type Color, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, same: 3, lay: 7, names: 10.5, mirror: 14.5, end: 19 };

export const meta: AnimMeta = {
  title: "기온·바다·용돈 눈금을 겹쳐 눕히면 정수가 놓인 수직선이 돼요",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "기온, 바다 높이, 용돈 눈금이에요. 점이 0을 지나 내려가면 −가 붙어요." },
    { at: T.same, caption: "칸 수로 읽으면 세 눈금은 똑같아요. 그래서 하나로 겹쳐 쓸 수 있어요." },
    { at: T.lay, caption: "하나로 겹친 눈금을 옆으로 눕혀요. 위(+)는 오른쪽, 아래(−)는 왼쪽으로 가요." },
    { at: T.names, caption: "+1, +2, +3, …은 양의 정수, −1, −2, −3, …은 음의 정수예요. 0까지 통틀어 정수예요." },
    { at: T.mirror, caption: "+2와 −2는 0에서 똑같이 2칸 떨어져 있어요. 방향만 서로 반대예요." },
  ],
  still: T.end,
};

/* ───── 눈금의 모양 ───── */

const MINUS = "−";
const signed = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `${MINUS}${-v}` : "0");

const KS = [-3, -2, -1, 0, 1, 2, 3];
const U0 = 28; // 세로 눈금 한 칸
const U1 = 56; // 누운 수직선 한 칸
const AXIS = 3.8; // 축은 0에서 ±3.8칸(화살촉까지)
const HALF = 3.6; // 칠한 두 쪽은 0에서 ±3.6칸
const GY = 156; // 세로 눈금의 0 높이
const LINE_O: Pt = [240, 118]; // 누운 수직선의 0
const B_LEFT = 34; // 세로일 때 축 왼쪽 폭
const B_H = 38; // 누웠을 때 위·아래 폭
const GAP = 14; // 세로일 때 축 → 눈금 글자 왼쪽 끝
const PAD = 12; // 눈금 글자 오른쪽 여백
const D_H = 22; // 누웠을 때 축 → 눈금 글자 가운데
/** 크기 20 눈금 글(+, −, 숫자)의 너비 어림 */
const textW = (s: string) => s.length * 12.6;
/** 세로일 때 축 오른쪽(글자 쪽) 폭 — 가장 긴 눈금 글에 맞춘다 */
const bRight = (scale: number) => GAP + textW(signed(-3 * scale)) + PAD;
const EDGE_PLUS = mix(C.numberSoft, C.number, 0.4);
const EDGE_MINUS = mix(C.functionSoft, C.function, 0.35);

/** ax: 세로 축의 x(판 사이 틈이 같도록) */
type Gauge = { ax: number; name: string; per: string; scale: number; up: string; down: string };
const GAUGES: Gauge[] = [
  { ax: 54, name: "기온 (℃)", per: "1칸 = 1 ℃", scale: 1, up: "영상 2 ℃", down: "영하 2 ℃" },
  { ax: 200, name: "바다 (m)", per: "1칸 = 100 m", scale: 100, up: "해발 200 m", down: "해저 200 m" },
  { ax: 371, name: "용돈 (원)", per: "1칸 = 1000원", scale: 1000, up: "2000원 가짐", down: "2000원 빚짐" },
];
const MID = 1; // 겹친 뒤 남는 눈금
/** 처음 판의 가운데 x(이름표·말의 자리) */
const midX = (g: Gauge) => g.ax + (bRight(g.scale) - B_LEFT) / 2;

/* ───── 움직임 ───── */

const dropK = (t: number) => lerp(2, -2, seg(t, 0.6, 2.4)); // 점: +2 → −2
const wordUp = (t: number) => 1 - seg(t, 0.6, 0.9); // 영상 2 ℃ — 점이 떠나면 사라짐
const wordDown = (t: number) => seg(t, 2.2, 2.6); // 영하 2 ℃ — 점이 닿으면 나타남
const nameOut = (t: number) => 1 - seg(t, 3.1, 3.35); // 이름이 사라지고
const perIn = (t: number) => seg(t, 3.4, 3.7); // 1칸 = …이 나타남
const oldOut = (t: number) => 1 - seg(t, 3.6, 3.95); // +300이 사라지고
const newIn = (t: number) => seg(t, 4.0, 4.4); // +3이 나타남
const shrink = (t: number) => seg(t, 3.85, 4.3); // 글이 짧아진 만큼 판이 좁아짐
const tags = (t: number) => 1 - seg(t, 4.5, 4.9); // 이름표·말 사라짐
const slide = (t: number) => seg(t, 4.8, 6.3); // 양옆 눈금이 가운데로
const sideFade = (t: number) => 1 - seg(t, 5.7, 6.3);
const rot = (t: number) => seg(t, 7.3, 8.9); // 눕히기
const stretch = (t: number) => seg(t, 7.8, 9.5); // 칸 넓히기(눕는 동안 함께)

const X = (k: number) => LINE_O[0] + k * U1; // 누운 수직선 위 k의 x
const HOP = { h: 24, at: 14.9, dur: 0.7 }; // 0에서 ±2까지 두 번 뛰기

/* ───── 그리기 ───── */

/** O: 0의 자리, phi: 돌린 각(0 = 세로, 90 = 누움), u: 한 칸, b1·b2: 축 왼쪽(위)·오른쪽(아래) 폭 */
type Geo = { O: Pt; phi: number; u: number; b1: number; b2: number };

/** 축 위 s칸, 축에서 옆으로 h만큼 떨어진 점(phi = 0이면 위가 +, 90이면 오른쪽이 +) */
function at(g: Geo, s: number, h = 0): Pt {
  const a = (g.phi * Math.PI) / 180;
  const dir: Pt = [Math.sin(a), -Math.cos(a)];
  const n: Pt = [Math.cos(a), Math.sin(a)];
  return [g.O[0] + s * g.u * dir[0] + h * n[0], g.O[1] + s * g.u * dir[1] + h * n[1]];
}

type Tag = { text: string; o: number };

function ScaleView({ g, labels, dot, dash }: { g: Geo; labels: (k: number) => Tag[]; dot?: { k: number; color: Color }; dash: number }) {
  const { O, u, b1, b2 } = g;
  const lay = g.phi / 90;
  const [ox, oy] = O;
  const x0 = ox - b1;
  const x1 = ox + b2;
  const top = oy - HALF * u;
  const bot = oy + HALF * u;
  const rr = 12;
  // 세로로 서 있을 때의 모양 — 통째로 phi만큼 돌린다(바깥쪽 모서리만 둥글게)
  const plus = `M${r2(x0)} ${r2(oy)}L${r2(x0)} ${r2(top + rr)}Q${r2(x0)} ${r2(top)} ${r2(x0 + rr)} ${r2(top)}L${r2(x1 - rr)} ${r2(top)}Q${r2(x1)} ${r2(top)} ${r2(x1)} ${r2(top + rr)}L${r2(x1)} ${r2(oy)}Z`;
  const minus = `M${r2(x0)} ${r2(oy)}L${r2(x1)} ${r2(oy)}L${r2(x1)} ${r2(bot - rr)}Q${r2(x1)} ${r2(bot)} ${r2(x1 - rr)} ${r2(bot)}L${r2(x0 + rr)} ${r2(bot)}Q${r2(x0)} ${r2(bot)} ${r2(x0)} ${r2(bot - rr)}Z`;
  return (
    <g>
      <g transform={g.phi > 0.01 ? `rotate(${r2(g.phi)} ${r2(ox)} ${r2(oy)})` : undefined}>
        <path d={plus} style={{ fill: C.numberSoft, stroke: EDGE_PLUS, strokeWidth: 1.2 }} />
        <path d={minus} style={{ fill: C.functionSoft, stroke: EDGE_MINUS, strokeWidth: 1.2 }} />
        {dash > 0.01 && <Line from={[x0 + 6, oy]} to={[x1 - 6, oy]} color={C.inkSoft} width={1.5} dashed opacity={dash} />}
        <Arrow from={[ox, oy + AXIS * u]} to={[ox, oy - AXIS * u]} head="both" color={C.inkSoft} width={2} headSize={10} />
        {KS.map((k) => {
          const y = oy - k * u;
          const w = k === 0 ? 10 : 7;
          return <Line key={k} from={[ox - w, y]} to={[ox + w, y]} color={k === 0 ? C.ink : C.inkSoft} width={k === 0 ? 2.2 : 1.6} />;
        })}
      </g>
      {KS.map((k) =>
        labels(k).map((l, i) => {
          if (l.o <= 0.01) return null;
          // 세로: 축 오른쪽에 왼쪽 끝을 맞춤 → 누움: 축 아래 가운데
          const [x, y] = at(g, k, lerp(GAP + textW(l.text) / 2, D_H, lay));
          return (
            <Label
              key={`${k}-${i}`}
              x={x}
              y={y}
              color={k > 0 ? C.number : k < 0 ? C.function : C.ink}
              weight={k === 0 ? "bold" : "medium"}
              halo={k > 0 ? C.numberSoft : k < 0 ? C.functionSoft : undefined}
              opacity={l.o < 0.99 ? l.o : undefined}
            >
              {l.text}
            </Label>
          );
        }),
      )}
      {dot && <Dot at={at(g, dot.k)} r={8} color={dot.color} />}
    </g>
  );
}

/** 눈금 글: 처음엔 그 장면의 값(+300 등)이 사라지고, 칸 수(+3)가 나타난다 */
const labelsOf = (g: Gauge, t: number) => (k: number): Tag[] =>
  g.scale === 1 || k === 0 ? [{ text: signed(k), o: 1 }] : [{ text: signed(k * g.scale), o: oldOut(t) }, { text: signed(k), o: newIn(t) }];

/** 0에서 side쪽(+1 또는 −1)으로 j번째 칸을 뛰는 호의 처음 p만큼 */
function hopPath(side: number, j: number, p: number): string {
  const n = 14;
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const v = (p * i) / n;
    out.push([X(side * (j - 1 + v)), LINE_O[1] - HOP.h * 4 * v * (1 - v)]);
  }
  return pathOf(out);
}

export default function M1IntGaugesToLine({ t }: AnimProps) {
  const kDot = dropK(t);
  const dotColor = mix(C.number, C.function, clamp01((0.25 - kDot) / 0.5));
  const sl = slide(t);
  const r = rot(t);
  const tagShow = tags(t);

  const mid = GAUGES[MID];
  const narrow = bRight(1); // 칸 수만 남은 판의 오른쪽 폭
  const right = (g: Gauge) => lerp(bRight(g.scale), narrow, shrink(t));
  const center: Geo = {
    O: lerpPoint([mid.ax, GY], LINE_O, r),
    phi: 90 * r,
    u: lerp(U0, U1, stretch(t)),
    b1: lerp(B_LEFT, B_H, r),
    b2: lerp(right(mid), B_H, r),
  };

  // 이름 붙이기
  const pPlus = seg(t, 10.8, 11.4);
  const pMinus = seg(t, 11.6, 12.2);
  const pAll = seg(t, 12.6, 13.4);
  const zeroGlow = pulse(t, 12.4, 0.9);

  // 0에서 ±2까지
  const hop1 = seg(t, HOP.at, HOP.at + HOP.dur);
  const hop2 = seg(t, HOP.at + HOP.dur, HOP.at + 2 * HOP.dur);
  const pTwin = seg(t, HOP.at + 2 * HOP.dur, HOP.at + 2 * HOP.dur + 0.4);
  const pTwo = seg(t, 16.4, 16.9);
  const twoGlow = pulse(t, 16.9, 0.8);

  const BY = 164; // 양·음의 정수 괄호
  const BY2 = 212; // 정수 괄호

  return (
    <g>
      {/* 양옆 눈금(가운데로 와서 겹친다) */}
      {GAUGES.map((g, i) =>
        i === MID ? null : (
          <Fade key={g.name} show={sideFade(t)}>
            <ScaleView
              g={{ O: [lerp(g.ax, mid.ax, sl), GY], phi: 0, u: U0, b1: B_LEFT, b2: right(g) }}
              labels={labelsOf(g, t)}
              dot={{ k: kDot, color: dotColor }}
              dash={1}
            />
          </Fade>
        ),
      )}

      {/* 가운데 눈금 → 수직선 */}
      <ScaleView g={center} labels={labelsOf(mid, t)} dot={{ k: kDot, color: dotColor }} dash={1 - seg(t, 7.3, 8.0)} />

      {/* 이름표(위)와 점의 말(아래) */}
      <Fade show={tagShow}>
        {GAUGES.map((g) => {
          const name = nameOut(t);
          const per = perIn(t);
          const up = wordUp(t);
          const down = wordDown(t);
          return (
            <g key={g.name}>
              {name > 0.01 && (
                <Label x={midX(g)} y={26} weight="bold" opacity={name < 0.99 ? name : undefined}>
                  {g.name}
                </Label>
              )}
              {per > 0.01 && (
                <Label x={midX(g)} y={26} size={18} color={C.inkSoft} opacity={per < 0.99 ? per : undefined}>
                  {g.per}
                </Label>
              )}
              {up > 0.01 && (
                <Label x={midX(g)} y={276} size={18} color={C.number} opacity={up < 0.99 ? up : undefined}>
                  {g.up}
                </Label>
              )}
              {down > 0.01 && (
                <Label x={midX(g)} y={276} size={18} color={C.function} opacity={down < 0.99 ? down : undefined}>
                  {g.down}
                </Label>
              )}
            </g>
          );
        })}
      </Fade>

      {/* 0에서 ±2까지 똑같이 두 칸 */}
      {[1, -1].map((side) => {
        const color = side > 0 ? C.number : C.function;
        return (
          <g key={side}>
            {hop1 > 0.001 && <path d={hopPath(side, 1, hop1)} fill="none" strokeLinecap="round" style={{ stroke: color, strokeWidth: 2.5 }} />}
            {hop2 > 0.001 && <path d={hopPath(side, 2, hop2)} fill="none" strokeLinecap="round" style={{ stroke: color, strokeWidth: 2.5 }} />}
            <Appear p={pTwo} dy={6}>
              <Label x={X(side)} y={LINE_O[1] - HOP.h - 26} size={20} weight="bold" color={color}>
                2칸
              </Label>
            </Appear>
          </g>
        );
      })}
      {/* 오른쪽 짝: +2 */}
      <Appear p={pTwin} dy={0} scale={0.3} origin={[X(2), LINE_O[1]]}>
        <Dot at={[X(2), LINE_O[1]]} r={8} color={C.number} />
      </Appear>
      {twoGlow > 0.01 && (
        <g opacity={r2(twoGlow)}>
          <circle cx={X(2)} cy={LINE_O[1]} r={14} style={{ fill: "none", stroke: C.number, strokeWidth: 2 }} />
          <circle cx={X(-2)} cy={LINE_O[1]} r={14} style={{ fill: "none", stroke: C.function, strokeWidth: 2 }} />
        </g>
      )}

      {/* 이름 붙이기 */}
      <Appear p={pPlus} dy={-8}>
        <Brace from={[X(1) - 14, BY]} to={[X(3) + 14, BY]} color={C.number} label="양의 정수" labelColor={C.number} />
      </Appear>
      <Appear p={pMinus} dy={-8}>
        <Brace from={[X(-3) - 14, BY]} to={[X(-1) + 14, BY]} color={C.function} label="음의 정수" labelColor={C.function} />
      </Appear>
      {zeroGlow > 0.01 && <circle cx={X(0)} cy={LINE_O[1] + D_H} r={15} opacity={r2(zeroGlow)} style={{ fill: "none", stroke: C.ink, strokeWidth: 2 }} />}
      <Appear p={pAll} dy={-8}>
        <Brace from={[X(-3) - 18, BY2]} to={[X(3) + 18, BY2]} color={C.ink} label="정수" labelColor={C.ink} />
      </Appear>
    </g>
  );
}
