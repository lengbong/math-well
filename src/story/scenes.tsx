/**
 * 만화 배경 12가지. 옅고 대비가 낮게 — 사람과 말풍선이 먼저 보이도록.
 * 칸의 그림 좌표(400 × 300) 그대로 그리고, 칸이 말풍선 때문에 세로로 길어져도 비지 않게
 * 벽·하늘은 위로(y −400까지) 늘여 그린다.
 */
import type { JSX } from "react";
import type { SceneId } from "@/content/types";
import { SCENE } from "./palette";

const TOP = -400;
const W = 400;
const H = 300;

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

function Fill({ from = TOP, to = H, color }: { from?: number; to?: number; color: string }) {
  return <rect x={-2} y={from} width={W + 4} height={to - from} fill={color} />;
}

function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      d={`M${x - 26 * s} ${y} a${12 * s} ${12 * s} 0 0 1 ${14 * s} ${-12 * s} a${16 * s} ${16 * s} 0 0 1 ${28 * s} ${-4 * s} a${11 * s} ${11 * s} 0 0 1 ${12 * s} ${16 * s} Z`}
      fill={SCENE.cloud}
    />
  );
}

function Plain() {
  return (
    <g>
      <Fill color={SCENE.plainWall} />
      <Fill from={236} color={SCENE.plainFloor} />
    </g>
  );
}

function Home() {
  return (
    <g>
      <Fill color={SCENE.homeWall} />
      {/* 창과 커튼 */}
      <rect x={34} y={34} width={116} height={118} rx={4} fill={SCENE.windowFrame} />
      <rect x={42} y={42} width={46} height={102} rx={2} fill={SCENE.window} />
      <rect x={96} y={42} width={46} height={102} rx={2} fill={SCENE.window} />
      <path d="M20 26 H58 C52 70 54 120 46 166 H20 Z M164 26 H126 C132 70 130 120 138 166 H164 Z" fill={SCENE.curtain} />
      <rect x={14} y={22} width={156} height={6} rx={3} fill={SCENE.windowFrame} />
      {/* 액자 */}
      <rect x={272} y={50} width={74} height={56} rx={3} fill={SCENE.frame} />
      <rect x={279} y={57} width={60} height={42} fill={SCENE.frameArt} />
      <path d="M279 99 L298 78 L310 88 L322 74 L339 92 V99 Z" fill={SCENE.homeTrim} />
      {/* 소파 등받이 */}
      <path d="M226 236 V196 Q226 184 238 184 H372 Q384 184 384 196 V236 Z" fill={SCENE.sofa} />
      <rect x={216} y={206} width={20} height={30} rx={8} fill={SCENE.sofa} />
      <rect x={374} y={206} width={20} height={30} rx={8} fill={SCENE.sofa} />
      {/* 걸레받이와 마루 */}
      <Fill from={230} to={236} color={SCENE.homeTrim} />
      <Fill from={236} color={SCENE.homeFloor} />
      <path d="M0 256 H400 M0 278 H400 M60 236 V256 M190 236 V256 M320 236 V256 M120 256 V278 M260 256 V278 M40 278 V300 M200 278 V300 M350 278 V300" stroke={SCENE.homeTrim} strokeWidth={1.5} />
    </g>
  );
}

function Kitchen() {
  const tiles = [
    ...range(Math.ceil((222 + 200) / 22)).map((i) => `M0 ${222 - i * 22} H400`),
    ...range(Math.ceil(W / 22) + 1).map((i) => `M${i * 22} -200 V222`),
  ].join(" ");
  return (
    <g>
      <Fill color={SCENE.tile} />
      <path d={tiles} stroke={SCENE.tileLine} strokeWidth={1.2} />
      {/* 위 찬장 */}
      <rect x={-2} y={16} width={156} height={78} fill={SCENE.cabinet} />
      <rect x={250} y={16} width={152} height={78} fill={SCENE.cabinet} />
      <path d="M76 20 V90 M326 20 V90 M6 90 H148 M256 90 H396" stroke={SCENE.cabinetLine} strokeWidth={1.5} />
      <path d="M66 56 V68 M86 56 V68 M316 56 V68 M336 56 V68" stroke={SCENE.cabinetLine} strokeWidth={3} strokeLinecap="round" />
      {/* 창 */}
      <rect x={172} y={30} width={60} height={70} rx={3} fill={SCENE.cabinetLine} />
      <rect x={177} y={35} width={50} height={60} rx={2} fill={SCENE.window} />
      <path d="M202 35 V95 M177 65 H227" stroke={SCENE.cabinetLine} strokeWidth={2} />
      {/* 조리대 */}
      <Fill from={216} to={226} color={SCENE.counter} />
      <Fill from={226} color={SCENE.cabinet} />
      <path d="M100 232 V300 M200 232 V300 M300 232 V300 M88 250 V262 M112 250 V262 M188 250 V262 M212 250 V262 M288 250 V262 M312 250 V262" stroke={SCENE.cabinetLine} strokeWidth={2} strokeLinecap="round" />
    </g>
  );
}

function Classroom() {
  return (
    <g>
      <Fill color={SCENE.classWall} />
      {/* 칠판 */}
      <rect x={40} y={24} width={320} height={146} rx={6} fill={SCENE.boardFrame} />
      <rect x={48} y={32} width={304} height={130} rx={3} fill={SCENE.board} />
      <g stroke={SCENE.chalk} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M70 120 L110 120 L70 72 Z" />
        <path d="M70 110 H80 V120" strokeWidth={1.6} />
        <path d="M150 128 C170 70 200 60 226 92 C240 110 252 122 270 100" />
        <path d="M150 52 H186 M150 62 H176 M290 50 H332 M290 60 H320 M298 128 H338" />
      </g>
      <rect x={48} y={162} width={304} height={6} rx={2} fill={SCENE.boardFrame} />
      {/* 시계 */}
      <circle cx={378} cy={44} r={14} fill={SCENE.chalk} stroke={SCENE.boardFrame} strokeWidth={3} />
      <path d="M378 44 V35 M378 44 L384 47" stroke={SCENE.boardFrame} strokeWidth={2} strokeLinecap="round" />
      <Fill from={236} color={SCENE.classFloor} />
    </g>
  );
}

function Street() {
  return (
    <g>
      <Fill color={SCENE.sky} />
      <Fill from={150} to={232} color={SCENE.skyLow} />
      <Cloud x={70} y={-10} s={1.2} />
      <Cloud x={300} y={-60} />
      <Cloud x={330} y={30} s={0.9} />
      {/* 건물들 */}
      <rect x={-2} y={70} width={92} height={166} fill={SCENE.buildingA} />
      <rect x={92} y={118} width={70} height={118} fill={SCENE.buildingB} />
      <rect x={238} y={96} width={84} height={140} fill={SCENE.buildingC} />
      <rect x={322} y={56} width={80} height={180} fill={SCENE.buildingA} />
      <g fill={SCENE.windowDim}>
        {range(10).map((i) => (
          <rect key={`a${i}`} x={12 + (i % 2) * 38} y={88 + Math.floor(i / 2) * 28} width={22} height={14} rx={2} />
        ))}
        {range(6).map((i) => (
          <rect key={`b${i}`} x={104 + (i % 2) * 30} y={134 + Math.floor(i / 2) * 28} width={18} height={14} rx={2} />
        ))}
        {range(8).map((i) => (
          <rect key={`c${i}`} x={252 + (i % 2) * 34} y={112 + Math.floor(i / 2) * 28} width={22} height={14} rx={2} />
        ))}
        {range(10).map((i) => (
          <rect key={`d${i}`} x={336 + (i % 2) * 32} y={72 + Math.floor(i / 2) * 30} width={20} height={16} rx={2} />
        ))}
      </g>
      {/* 가로등 */}
      <path d="M196 236 V96 Q196 84 208 84 H220" stroke={SCENE.lamp} strokeWidth={4} fill="none" strokeLinecap="round" />
      <ellipse cx={222} cy={88} rx={9} ry={5} fill={SCENE.lamp} />
      {/* 인도 */}
      <Fill from={228} to={236} color={SCENE.curb} />
      <Fill from={236} color={SCENE.sidewalk} />
      <path d="M0 268 H400 M50 236 V268 M150 236 V268 M250 236 V268 M350 236 V268 M100 268 V300 M200 268 V300 M300 268 V300" stroke={SCENE.curb} strokeWidth={1.5} />
    </g>
  );
}

function Shop() {
  const goods = [SCENE.goodsA, SCENE.goodsB, SCENE.goodsC, SCENE.goodsD];
  const shelfY = [62, 122, 182];
  return (
    <g>
      <Fill color={SCENE.shopWall} />
      <rect x={14} y={0} width={372} height={236} fill={SCENE.shelf} opacity={0.45} />
      {shelfY.map((y, r) => (
        <g key={y}>
          {range(9).map((i) => {
            const h = 22 + ((i * 7 + r * 5) % 4) * 5;
            const w = 26 + ((i + r) % 3) * 6;
            const x = 22 + i * 40 + ((r * 13) % 9);
            return i % 4 === (r + 1) % 4 ? (
              <ellipse key={i} cx={x + w / 2} cy={y - h / 2 + 1} rx={w / 2} ry={h / 2} fill={goods[(i + r) % 4]} />
            ) : (
              <rect key={i} x={x} y={y - h} width={w} height={h} rx={3} fill={goods[(i + r) % 4]} />
            );
          })}
          <rect x={14} y={y} width={372} height={6} rx={2} fill={SCENE.shelf} />
        </g>
      ))}
      {/* 계산대 */}
      <Fill from={220} to={228} color={SCENE.shelf} />
      <Fill from={228} color={SCENE.shopCounter} />
      <path d="M0 262 H400" stroke={SCENE.shelf} strokeWidth={1.5} />
    </g>
  );
}

function Tree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g>
      <rect x={x - 4 * s} y={y - 40 * s} width={8 * s} height={40 * s} rx={3 * s} fill={SCENE.trunk} />
      <circle cx={x} cy={y - 62 * s} r={30 * s} fill={SCENE.treeTop} />
      <circle cx={x - 18 * s} cy={y - 48 * s} r={20 * s} fill={SCENE.treeTop2} />
      <circle cx={x + 18 * s} cy={y - 50 * s} r={21 * s} fill={SCENE.treeTop2} />
    </g>
  );
}

function Park() {
  return (
    <g>
      <Fill color={SCENE.sky} />
      <Cloud x={90} y={20} />
      <Cloud x={310} y={-30} s={1.2} />
      <path d="M-2 180 C80 140 160 150 230 172 C300 150 360 146 402 160 V300 H-2 Z" fill={SCENE.hillFar} />
      <Tree x={44} y={220} s={1.1} />
      <Tree x={356} y={216} />
      <Tree x={292} y={206} s={0.7} />
      <path d="M-2 214 C120 200 280 204 402 216 V300 H-2 Z" fill={SCENE.hillNear} />
      <path d="M150 300 C170 262 230 240 330 224 L356 226 C262 246 222 268 214 300 Z" fill={SCENE.path} />
      {/* 벤치 */}
      <g fill={SCENE.bench}>
        <rect x={60} y={222} width={70} height={7} rx={2} />
        <rect x={60} y={234} width={70} height={6} rx={2} />
        <rect x={66} y={240} width={5} height={14} />
        <rect x={119} y={240} width={5} height={14} />
      </g>
    </g>
  );
}

function Sports() {
  return (
    <g>
      <Fill color={SCENE.sky} />
      {/* 관중석 */}
      <path d="M-2 48 L402 76 V168 H-2 Z" fill={SCENE.stand} />
      <path d={range(6).map((i) => `M-2 ${64 + i * 18} L402 ${90 + i * 13}`).join(" ")} stroke={SCENE.standLine} strokeWidth={2} />
      {/* 트랙과 운동장 */}
      <Fill from={166} to={186} color={SCENE.track} />
      <path d="M-2 176 H402" stroke={SCENE.fieldLine} strokeWidth={1.5} strokeDasharray="10 8" />
      <Fill from={186} color={SCENE.field} />
      <path d="M-2 196 H402 M200 196 V300" stroke={SCENE.fieldLine} strokeWidth={2.5} />
      <ellipse cx={200} cy={250} rx={60} ry={22} fill="none" stroke={SCENE.fieldLine} strokeWidth={2.5} />
    </g>
  );
}

function Outdoors() {
  return (
    <g>
      <Fill color={SCENE.sky} />
      <circle cx={334} cy={54} r={26} fill={SCENE.sun} />
      <Cloud x={90} y={-20} s={1.3} />
      <Cloud x={170} y={60} s={0.8} />
      <path d="M-2 196 L70 112 L118 150 L180 90 L262 176 L310 132 L402 200 V300 H-2 Z" fill={SCENE.mountainFar} />
      <path d="M-2 220 L90 168 L150 200 L230 150 L330 214 L402 186 V300 H-2 Z" fill={SCENE.mountainNear} />
      <Fill from={224} color={SCENE.grass} />
      <path d="M30 252 l4 -8 l4 8 M90 274 l4 -8 l4 8 M300 258 l4 -8 l4 8 M362 280 l4 -8 l4 8 M210 288 l4 -8 l4 8" stroke={SCENE.hillNear} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

function Night() {
  const stars: [number, number, number][] = [
    [30, -120, 1.6], [120, -60, 1.2], [210, -150, 1.8], [330, -90, 1.4], [380, -20, 1.2],
    [40, 30, 1.8], [100, 90, 1.2], [170, 20, 1.5], [250, 60, 1.2], [300, 12, 1.8], [380, 110, 1.4], [150, 140, 1.1], [60, 150, 1.3],
  ];
  const towers: [number, number, number][] = [
    [-2, 200, 46], [44, 172, 38], [82, 214, 40], [122, 186, 34], [156, 206, 46], [228, 178, 40], [268, 204, 36], [304, 164, 44], [348, 196, 54],
  ];
  return (
    <g>
      <Fill color={SCENE.nightTop} />
      <Fill from={170} to={262} color={SCENE.nightLow} />
      {stars.map(([x, y, r]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill={SCENE.star} />
      ))}
      <path d="M346 36 A24 24 0 1 0 370 74 A19 19 0 1 1 346 36 Z" fill={SCENE.moon} />
      {towers.map(([x, y, w]) => (
        <rect key={x} x={x} y={y} width={w} height={262 - y} fill={SCENE.city} />
      ))}
      <g fill={SCENE.cityLit} opacity={0.75}>
        {[
          [10, 214], [26, 232], [54, 186], [58, 214], [92, 228], [132, 200], [166, 222], [176, 240], [238, 192], [246, 222], [278, 216], [314, 178], [326, 206], [360, 210], [380, 236],
        ].map(([x, y]) => (
          <rect key={`${x}${y}`} x={x} y={y} width={6} height={7} rx={1} />
        ))}
      </g>
      <Fill from={262} color={SCENE.city} />
    </g>
  );
}

function Flask({ x, y, liquid }: { x: number; y: number; liquid: string }) {
  return (
    <g>
      <path d={`M${x - 5} ${y - 38} V${y - 26} L${x - 16} ${y - 4} Q${x - 18} ${y} ${x - 13} ${y} H${x + 13} Q${x + 18} ${y} ${x + 16} ${y - 4} L${x + 5} ${y - 26} V${y - 38} Z`} fill={SCENE.glass} />
      <path d={`M${x - 11} ${y - 13} H${x + 11} L${x + 15} ${y - 4} Q${x + 16} ${y - 2} ${x + 13} ${y - 2} H${x - 13} Q${x - 16} ${y - 2} ${x - 15} ${y - 4} Z`} fill={liquid} />
    </g>
  );
}

function Tube({ x, y, liquid }: { x: number; y: number; liquid: string }) {
  return (
    <g>
      <rect x={x - 6} y={y - 40} width={12} height={40} rx={6} fill={SCENE.glass} />
      <rect x={x - 4} y={y - 18} width={8} height={16} rx={4} fill={liquid} />
    </g>
  );
}

function Lab() {
  return (
    <g>
      <Fill color={SCENE.labWall} />
      {/* 선반 */}
      <rect x={10} y={86} width={140} height={6} rx={2} fill={SCENE.labShelf} />
      <rect x={10} y={156} width={140} height={6} rx={2} fill={SCENE.labShelf} />
      <Flask x={40} y={86} liquid={SCENE.liquidA} />
      <Tube x={76} y={86} liquid={SCENE.liquidB} />
      <Tube x={94} y={86} liquid={SCENE.liquidC} />
      <Flask x={126} y={86} liquid={SCENE.liquidC} />
      <Tube x={34} y={156} liquid={SCENE.liquidC} />
      <Flask x={74} y={156} liquid={SCENE.liquidB} />
      <Flask x={120} y={156} liquid={SCENE.liquidA} />
      {/* 벽 포스터: 원소 칸 */}
      <rect x={270} y={34} width={108} height={84} rx={4} fill={SCENE.poster} />
      <g fill={SCENE.labShelf}>
        {range(12).map((i) => (
          <rect key={i} x={280 + (i % 4) * 23} y={46 + Math.floor(i / 4) * 22} width={18} height={16} rx={2} />
        ))}
      </g>
      {/* 실험대 */}
      <Fill from={216} to={226} color={SCENE.labShelf} />
      <Fill from={226} color={SCENE.bench2} />
      <Flask x={350} y={216} liquid={SCENE.liquidB} />
      <Tube x={378} y={216} liquid={SCENE.liquidA} />
      <path d="M0 262 H400" stroke={SCENE.labShelf} strokeWidth={1.5} />
    </g>
  );
}

/** 톱날: 끝(왼쪽)으로 갈수록 좁아지고, 아랫변에 톱니 */
const SAW_BLADE = (() => {
  const teeth = range(10)
    .map((i) => {
      const x = 340 - i * 5.4;
      const y = 87 - i * 1.5;
      return `L${x} ${y} L${x - 2.7} ${y + 3.2}`;
    })
    .join(" ");
  return `M282 61 L342 54 L342 87 ${teeth} L286 72 Q280 69 282 61 Z`;
})();

function Workshop() {
  const holes = range(9 * 6)
    .map((i) => `M${30 + (i % 9) * 42} ${20 + Math.floor(i / 9) * 32} h0`)
    .join(" ");
  return (
    <g>
      <Fill color={SCENE.workFloor} />
      <rect x={10} y={-200} width={380} height={404} fill={SCENE.peg} />
      <path d={holes} stroke={SCENE.pegHole} strokeWidth={4.4} strokeLinecap="round" />
      <path d={range(9 * 6).map((i) => `M${30 + (i % 9) * 42} ${-172 + Math.floor(i / 9) * 32} h0`).join(" ")} stroke={SCENE.pegHole} strokeWidth={4.4} strokeLinecap="round" />
      <g fill={SCENE.tool}>
        {/* 망치 */}
        <rect x={50} y={60} width={7} height={66} rx={3} />
        <rect x={36} y={52} width={36} height={14} rx={3} />
        {/* 렌치 */}
        <path d="M118 52 a12 12 0 1 0 14 0 v10 h-14 Z" />
        <rect x={120} y={70} width={10} height={62} rx={5} />
        {/* 톱: 끝이 가늘어지는 날 + 아래 톱니 + 오른쪽 손잡이 */}
        <path d={SAW_BLADE} />
        <path d="M336 50 h20 q10 0 10 10 v26 q0 10 -10 10 h-20 Z" />
        {/* 자 */}
        <rect x={214} y={46} width={14} height={92} rx={2} />
      </g>
      <path d="M214 60 h6 M214 74 h6 M214 88 h6 M214 102 h6 M214 116 h6" stroke={SCENE.peg} strokeWidth={2} />
      <rect x={345} y={61} width={12} height={24} rx={6} fill={SCENE.peg} />
      {/* 작업대 */}
      <Fill from={214} to={226} color={SCENE.workbench} />
      <rect x={-2} y={226} width={404} height={74} fill={SCENE.workbench} opacity={0.6} />
      <path d="M40 226 V300 M360 226 V300" stroke={SCENE.workbench} strokeWidth={10} />
    </g>
  );
}

const SCENES: Record<SceneId, () => JSX.Element> = {
  plain: Plain,
  home: Home,
  kitchen: Kitchen,
  classroom: Classroom,
  street: Street,
  shop: Shop,
  park: Park,
  sports: Sports,
  outdoors: Outdoors,
  night: Night,
  lab: Lab,
  workshop: Workshop,
};

/** 배경 하나(그림 좌표 400 × 300 기준, 위로 넉넉히 늘여 그림) */
export function SceneBackdrop({ scene = "plain" }: { scene?: SceneId }) {
  const S = SCENES[scene] ?? Plain;
  return <S />;
}

/** 어두운 배경인가(이름표·소품 글의 색을 고를 때) */
export const isDarkScene = (scene?: SceneId) => scene === "night";
