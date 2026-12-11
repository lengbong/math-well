/**
 * 만화 소품 35가지. 하나하나 아래 가운데가 기준점이고(위가 −y), 크기는 props-data.ts의 PROP_SIZES.
 * 가는 잉크 선은 크기를 바꿔도 같은 굵기로 보이게 축척으로 나눠 그린다.
 */
import type { PropId } from "@/content/types";
import { propPhrase } from "./names";
import { GLINT, PROP, T, shade } from "./palette";
import { PROP_SIZES, arrangeItems, type ItemSpot } from "./props-data";

type Ink = { stroke: string; strokeWidth: number; strokeLinejoin: "round"; strokeLinecap: "round" };

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** 원그래프 조각 */
function slice(cx: number, cy: number, r: number, a0: number, a1: number) {
  const p = (a: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)].map((v) => Math.round(v * 100) / 100);
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return `M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1} Z`;
}

/** 축척 1의 소품 하나 */
export function PropShape({ item, lw = 1.5 }: { item: PropId; lw?: number }) {
  const o: Ink = { stroke: T.ink, strokeWidth: lw, strokeLinejoin: "round", strokeLinecap: "round" };
  const thin = { ...o, strokeWidth: lw * 0.75 };
  switch (item) {
    case "cup":
      return (
        <g>
          <path d="M10 -24 C17.5 -24 18 -11 9 -10" fill="none" {...o} strokeWidth={lw * 1.6} />
          <path d="M-10 -29 H10 L8.4 -2 Q8.2 0 6.2 0 H-6.2 Q-8.2 0 -8.4 -2 Z" fill={PROP.glass} {...o} />
          <path d="M-8.2 -8 h4 M-8.5 -14 h4 M-8.8 -20 h4" stroke={PROP.steelDark} strokeWidth={lw * 0.8} strokeLinecap="round" />
          <path d="M4 -25 L3 -6" stroke={GLINT} strokeWidth={2.2} strokeLinecap="round" opacity={0.9} />
        </g>
      );
    case "bottle":
      return (
        <g>
          <path d="M-3.6 -43 V-38 C-3.6 -34 -9 -32 -9 -26 V-3 Q-9 0 -6 0 H6 Q9 0 9 -3 V-26 C9 -32 3.6 -34 3.6 -38 V-43 Z" fill={PROP.bottle} {...o} />
          <rect x={-9} y={-22} width={18} height={11} fill={PROP.label} {...thin} />
          <rect x={-4.6} y={-48} width={9.2} height={5.4} rx={1.4} fill={PROP.device} {...o} />
          <path d="M-5 -29 V-24 M-5 -9 V-5" stroke={GLINT} strokeWidth={2} strokeLinecap="round" opacity={0.6} />
        </g>
      );
    case "pizza": {
      const cy = -17.5;
      return (
        <g>
          <ellipse cx={0} cy={-13} rx={28} ry={13} fill={shade(PROP.crust, -0.14)} {...o} />
          <ellipse cx={0} cy={cy} rx={28} ry={13} fill={PROP.crust} {...o} />
          <ellipse cx={0} cy={cy} rx={23.5} ry={10.4} fill={PROP.sauce} />
          <ellipse cx={0} cy={cy - 0.3} rx={22} ry={9.6} fill={PROP.cheese} />
          {[
            [-12, -19.5],
            [3, -24.5],
            [13, -17],
            [-4, -13.5],
            [-1, -19],
            [10, -23.4],
            [-14, -15],
          ].map(([x, y]) => (
            <ellipse key={`${x}${y}`} cx={x} cy={y} rx={3.1} ry={2.2} fill={PROP.pepperoni} />
          ))}
          {[0, 45, 90, 135].map((a) => {
            const r = (a * Math.PI) / 180;
            const dx = Math.round(23 * Math.cos(r) * 100) / 100;
            const dy = Math.round(10.2 * Math.sin(r) * 100) / 100;
            return <path key={a} d={`M${-dx} ${cy - dy} L${dx} ${cy + dy}`} stroke={shade(PROP.crust, -0.2)} strokeWidth={lw * 0.8} />;
          })}
        </g>
      );
    }
    case "cake":
      return (
        <g>
          <ellipse cx={0} cy={-3} rx={26} ry={3.6} fill={PROP.steel} {...o} />
          <path d="M-21 -30 V-7 Q-21 -3 0 -3 Q21 -3 21 -7 V-30 Z" fill={PROP.sponge} {...o} />
          <path d="M-21 -18 Q0 -14 21 -18 V-14.5 Q0 -10.5 -21 -14.5 Z" fill={PROP.cream} />
          <path d="M-21 -30 Q-21 -24 -18 -24 Q-15 -24 -15 -27 Q-14 -21 -10.5 -21.5 Q-7 -22 -7 -26 Q-5 -23 -2 -23.5 Q2 -24 3 -27 Q4 -21 8 -21.5 Q11.5 -22 12 -26 Q13.5 -23 16.5 -23.5 Q21 -24 21 -30 Z" fill={PROP.cream} />
          <ellipse cx={0} cy={-30} rx={21} ry={6} fill={PROP.cream} {...o} />
          <path d="M-21 -30 V-26 M21 -30 V-24" stroke={T.ink} strokeWidth={lw} strokeLinecap="round" />
          {[-11, 0, 11].map((x) => (
            <circle key={x} cx={x} cy={x === 0 ? -32.5 : -30.5} r={3} fill={PROP.berry} {...thin} />
          ))}
          <rect x={-1.6} y={-46} width={3.2} height={13} rx={1} fill={PROP.candle} {...thin} />
          <path d="M0 -52 C3 -48.5 2.4 -46.5 0 -46 C-2.4 -46.5 -3 -48.5 0 -52 Z" fill={PROP.flame} />
        </g>
      );
    case "apple":
      return (
        <g>
          <path d="M0 -22 C0 -26 1 -28 2.6 -30" stroke={PROP.stem} strokeWidth={lw * 1.5} fill="none" strokeLinecap="round" />
          <path d="M0 -22 C5 -27 13 -26 12.4 -14 C12 -5 6 0 2.6 -1 C1.4 -1.4 -1.4 -1.4 -2.6 -1 C-6 0 -12 -5 -12.4 -14 C-13 -26 -5 -27 0 -22 Z" fill={PROP.apple} {...o} />
          <path d="M1.8 -25.6 C6 -31 11 -29.5 12 -27 C8 -24.5 4 -24.2 1.8 -25.6 Z" fill={PROP.leaf} {...thin} />
          <path d="M-7.4 -18 C-8.2 -14 -7.6 -11 -6 -8.6" stroke={GLINT} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.55} />
        </g>
      );
    case "coin":
      return (
        <g>
          <circle cx={0} cy={-11} r={10.5} fill={PROP.coin} {...o} />
          <circle cx={0} cy={-11} r={7.4} fill="none" stroke={PROP.coinRim} strokeWidth={lw * 0.9} />
          <path d="M-3 -11 h6 M0 -14 v6" stroke={PROP.coinRim} strokeWidth={lw * 1.1} strokeLinecap="round" />
          <path d="M-6.6 -14.4 A7.6 7.6 0 0 1 -2.4 -17.8" stroke={GLINT} strokeWidth={1.6} fill="none" strokeLinecap="round" opacity={0.7} />
        </g>
      );
    case "bill":
      return (
        <g>
          <rect x={-24} y={-25} width={48} height={24} rx={2.5} fill={PROP.bill} {...o} />
          <rect x={-20.5} y={-21.5} width={41} height={17} rx={1.5} fill="none" stroke={PROP.billInk} strokeWidth={lw * 0.8} />
          <circle cx={-10} cy={-13} r={5.2} fill="none" stroke={PROP.billInk} strokeWidth={lw * 0.9} />
          <path d="M2 -16 h12 M2 -11 h8" stroke={PROP.billInk} strokeWidth={lw} strokeLinecap="round" />
        </g>
      );
    case "phone":
      return (
        <g>
          <rect x={-10.5} y={-40} width={21} height={40} rx={4} fill={PROP.device} {...o} />
          <rect x={-8} y={-35.5} width={16} height={29} rx={1.5} fill={PROP.screen} />
          <rect x={-5.6} y={-31} width={4.6} height={4.6} rx={1} fill={PROP.candle} />
          <rect x={1} y={-31} width={4.6} height={4.6} rx={1} fill={PROP.flame} />
          <rect x={-5.6} y={-24.6} width={4.6} height={4.6} rx={1} fill={PROP.leaf} />
          <rect x={1} y={-24.6} width={4.6} height={4.6} rx={1} fill={PROP.berry} />
          <path d="M-2.4 -38 h4.8" stroke={PROP.steelDark} strokeWidth={1} strokeLinecap="round" />
          <circle cx={0} cy={-3.2} r={1.5} fill={PROP.steelDark} />
        </g>
      );
    case "calculator":
      return (
        <g>
          <rect x={-15} y={-42} width={30} height={42} rx={4} fill={PROP.device} {...o} />
          <rect x={-11} y={-38} width={22} height={9} rx={1.5} fill={PROP.screen} />
          <rect x={1} y={-35.6} width={8} height={4.2} rx={0.6} fill={PROP.device} opacity={0.45} />
          {range(16).map((i) => {
            const c = i % 4;
            const r = Math.floor(i / 4);
            return <rect key={i} x={-11 + c * 5.8} y={-25.5 + r * 6.2} width={4.4} height={4.4} rx={1} fill={c === 3 ? PROP.keyHot : PROP.key} />;
          })}
        </g>
      );
    case "ruler":
      return (
        <g>
          <rect x={-36} y={-12} width={72} height={12} rx={1.5} fill={PROP.wood} {...o} />
          <path d={range(15).map((i) => `M${-33 + i * 4.7} -12 v${i % 2 ? 3 : 5.4}`).join(" ")} stroke={PROP.woodDark} strokeWidth={lw * 0.8} strokeLinecap="round" />
        </g>
      );
    case "protractor":
      return (
        <g>
          <path d="M-30 0 A30 30 0 0 1 30 0 Z" fill={PROP.steel} fillOpacity={0.6} {...o} />
          <path d="M-14 0 A14 14 0 0 1 14 0" fill={PROP.glass} {...thin} />
          <path
            d={range(13)
              .map((i) => {
                const a = Math.PI - (i * Math.PI) / 12;
                const r0 = i % 3 === 0 ? 22 : 25.5;
                const c = Math.cos(a);
                const s = Math.sin(a);
                return `M${(r0 * c).toFixed(2)} ${(-r0 * s).toFixed(2)} L${(29 * c).toFixed(2)} ${(-29 * s).toFixed(2)}`;
              })
              .join(" ")}
            stroke={T.ink}
            strokeWidth={lw * 0.7}
            strokeLinecap="round"
          />
          <path d="M0 0 v-3.4" stroke={T.ink} strokeWidth={lw} />
        </g>
      );
    case "compass":
      return (
        <g>
          <path d="M-1.6 -38 L-11.6 -4 M1.6 -38 L11 -6" stroke={T.ink} strokeWidth={4.6} strokeLinecap="round" />
          <path d="M-1.6 -38 L-11.6 -4 M1.6 -38 L11 -6" stroke={PROP.steel} strokeWidth={2.4} strokeLinecap="round" />
          <path d="M-11.6 -4 L-12.4 0" stroke={T.ink} strokeWidth={1.4} strokeLinecap="round" />
          <path d="M11 -6 L11.8 -1.6" stroke={PROP.pencil} strokeWidth={2.6} strokeLinecap="round" />
          <path d="M11.8 -1.6 L12.1 0" stroke={T.ink} strokeWidth={1.4} strokeLinecap="round" />
          <circle cx={0} cy={-39} r={4.2} fill={PROP.steel} {...o} />
          <rect x={-2.2} y={-48} width={4.4} height={6} rx={1.6} fill={PROP.device} {...thin} />
        </g>
      );
    case "map":
      return (
        <g>
          <path d="M-28 -38 L-9 -42 L-9 -4 L-28 0 Z" fill={PROP.mapLand} {...o} />
          <path d="M-9 -42 L10 -38 L10 0 L-9 -4 Z" fill={shade(PROP.mapLand, -0.07)} {...o} />
          <path d="M10 -38 L29 -42 L29 -4 L10 0 Z" fill={PROP.mapLand} {...o} />
          <path d="M-27 -24 C-20 -27 -14 -19 -9.6 -21 L-9.6 -4.6 L-27 -0.9 Z" fill={PROP.mapWater} />
          <path d="M-24 -10 C-12 -16 0 -31 22 -31" stroke={PROP.mapRoad} strokeWidth={2.2} fill="none" strokeDasharray="3.4 2.4" strokeLinecap="round" />
          <path d="M19 -19.5 C15 -25.5 15 -30.5 19 -31.5 C23 -30.5 23 -25.5 19 -19.5 Z" fill={PROP.pin} {...thin} />
          <circle cx={19} cy={-28} r={1.5} fill={GLINT} />
        </g>
      );
    case "clock":
      return (
        <g>
          <circle cx={0} cy={-20} r={19} fill={PROP.clockFace} {...o} strokeWidth={lw * 1.6} />
          <path
            d={range(12)
              .map((i) => {
                const a = (i * Math.PI) / 6;
                const r0 = i % 3 === 0 ? 13.5 : 15;
                return `M${(r0 * Math.sin(a)).toFixed(2)} ${(-20 - r0 * Math.cos(a)).toFixed(2)} L${(16.6 * Math.sin(a)).toFixed(2)} ${(-20 - 16.6 * Math.cos(a)).toFixed(2)}`;
              })
              .join(" ")}
            stroke={T.ink}
            strokeWidth={lw * 0.8}
            strokeLinecap="round"
          />
          <path d="M0 -20 L-6.9 -24 M0 -20 L11 -26.4" stroke={T.ink} strokeWidth={lw * 1.4} strokeLinecap="round" />
          <circle cx={0} cy={-20} r={1.7} fill={PROP.calRed} />
        </g>
      );
    case "calendar":
      return (
        <g>
          <rect x={-19} y={-42} width={38} height={42} rx={3} fill={PROP.paperC} {...o} />
          <path d="M-19 -32 V-39 Q-19 -42 -16 -42 H16 Q19 -42 19 -39 V-32 Z" fill={PROP.calRed} {...o} />
          {range(20).map((i) => {
            const c = i % 5;
            const r = Math.floor(i / 5);
            return <rect key={i} x={-15.4 + c * 6.4} y={-27 + r * 6.2} width={4.2} height={4.2} rx={0.8} fill={PROP.paperLine} />;
          })}
          <circle cx={-15.4 + 2 * 6.4 + 2.1} cy={-27 + 6.2 + 2.1} r={3.6} fill="none" stroke={PROP.calRed} strokeWidth={lw} />
          <rect x={-11} y={-46} width={3} height={7} rx={1.5} fill={PROP.steelDark} />
          <rect x={8} y={-46} width={3} height={7} rx={1.5} fill={PROP.steelDark} />
        </g>
      );
    case "dice":
      return (
        <g>
          <path d="M-12 -20 L-6 -26 L12 -26 L6 -20 Z" fill={shade(PROP.dice, -0.05)} {...o} />
          <path d="M6 -20 L12 -26 L12 -6 L6 0 Z" fill={shade(PROP.dice, -0.12)} {...o} />
          <rect x={-12} y={-20} width={18} height={20} rx={1.5} fill={PROP.dice} {...o} />
          {[
            [-8, -16],
            [2, -16],
            [-3, -10],
            [-8, -4],
            [2, -4],
          ].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r={1.9} fill={T.ink} />
          ))}
          <ellipse cx={0.6} cy={-23} rx={2} ry={1.1} fill={PROP.calRed} />
          <circle cx={8.4} cy={-18} r={1.3} fill={T.ink} />
          <circle cx={9.6} cy={-8} r={1.3} fill={T.ink} />
        </g>
      );
    case "cards":
      return (
        <g>
          <g transform="rotate(-12 -4 -2)">
            <rect x={-15} y={-38} width={24} height={34} rx={3} fill={PROP.cardBack} {...o} />
            <rect x={-12} y={-35} width={18} height={28} rx={2} fill="none" stroke={GLINT} strokeWidth={1.2} opacity={0.6} />
            <path d="M-3 -29 L1 -21 L-3 -13 L-7 -21 Z" fill={GLINT} opacity={0.45} />
          </g>
          <g transform="rotate(9 4 -2)">
            <rect x={-7} y={-40} width={24} height={34} rx={3} fill={PROP.paperC} {...o} />
            <path d="M5 -19 C0 -22.6 -0.6 -27.2 2.4 -27.2 C3.8 -27.2 5 -26 5 -25 C5 -26 6.2 -27.2 7.6 -27.2 C10.6 -27.2 10 -22.6 5 -19 Z" fill={PROP.cardRed} />
            <path d="M-3.4 -36 v4 M13.4 -10 v-4" stroke={PROP.cardRed} strokeWidth={1.6} strokeLinecap="round" />
          </g>
        </g>
      );
    case "ball":
      return (
        <g>
          <circle cx={0} cy={-15} r={14} fill={PROP.ballA} {...o} />
          <path d="M-14 -15 H14 M0 -29 V-1 M-9.6 -25.4 C-4 -20 -4 -10 -9.6 -4.6 M9.6 -25.4 C4 -20 4 -10 9.6 -4.6" stroke={PROP.ballLine} strokeWidth={lw * 0.9} fill="none" />
        </g>
      );
    case "bicycle":
      return (
        <g>
          {[-24, 24].map((x) => (
            <g key={x}>
              <circle cx={x} cy={-14.5} r={14} fill="none" stroke={PROP.tire} strokeWidth={3.4} />
              <circle cx={x} cy={-14.5} r={2} fill={PROP.steelDark} />
            </g>
          ))}
          <path d="M-24 -14.5 L-4 -14.5 L-11 -35 Z M-11 -35 L16 -35 M-4 -14.5 L14.5 -30 M17 -38 L24 -14.5" stroke={PROP.frame} strokeWidth={3} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <path d="M-16 -38.6 H-5.4 Q-4.6 -36 -7.4 -36 H-14.6 Z" fill={PROP.device} />
          <path d="M17 -38 L15.4 -43 L21.6 -44" stroke={PROP.device} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M-7.6 -10.4 L-0.4 -18.6" stroke={PROP.device} strokeWidth={2} strokeLinecap="round" />
        </g>
      );
    case "car":
      return (
        <g>
          <path d="M-40 -13 C-40 -19 -36 -21 -28 -22 L-18 -22 L-10 -33 C-8 -35.5 -5 -36 0 -36 L14 -36 C18 -36 20 -35 22 -32 L28 -22 L34 -21 C38 -20 41 -17 41 -13 L41 -10 C41 -8 39 -7 37 -7 L-37 -7 C-39 -7 -40 -8 -40 -10 Z" fill={PROP.car} {...o} />
          <path d="M-8 -31.5 C-7 -33 -5.5 -33.4 -3 -33.4 L5 -33.4 L5 -23 L-15 -23 Z" fill={PROP.carGlass} {...thin} />
          <path d="M8 -33.4 L13 -33.4 C16.4 -33.4 18 -32.6 19.6 -30 L24.6 -23 L8 -23 Z" fill={PROP.carGlass} {...thin} />
          <path d="M6.5 -22 V-9" stroke={shade(PROP.car, -0.28)} strokeWidth={lw * 0.8} />
          {[-23, 24].map((x) => (
            <g key={x}>
              <circle cx={x} cy={-7.6} r={7.6} fill={PROP.tire} {...thin} />
              <circle cx={x} cy={-7.6} r={3.3} fill={PROP.steel} />
            </g>
          ))}
          <ellipse cx={38} cy={-15} rx={2} ry={2.6} fill={PROP.flame} />
        </g>
      );
    case "bus":
      return (
        <g>
          <rect x={-55} y={-56} width={110} height={48} rx={7} fill={PROP.bus} {...o} />
          <rect x={-55} y={-27} width={79} height={4} fill={shade(PROP.bus, -0.2)} />
          {range(5).map((i) => (
            <rect key={i} x={-48 + i * 14.6} y={-50} width={11} height={16} rx={2} fill={PROP.carGlass} {...thin} />
          ))}
          <rect x={26} y={-50} width={11} height={36} rx={1.6} fill={shade(PROP.bus, -0.12)} {...thin} />
          <rect x={41} y={-50} width={11} height={22} rx={2} fill={PROP.carGlass} {...thin} />
          <rect x={51} y={-20} width={3} height={5} rx={1} fill={PROP.flame} />
          {[-34, 32].map((x) => (
            <g key={x}>
              <circle cx={x} cy={-8.5} r={8.5} fill={PROP.tire} {...thin} />
              <circle cx={x} cy={-8.5} r={3.6} fill={PROP.steel} />
            </g>
          ))}
        </g>
      );
    case "building":
      return (
        <g>
          <rect x={-26} y={-106} width={52} height={106} rx={2} fill={PROP.building} {...o} />
          <rect x={-28} y={-110} width={56} height={6} rx={1.5} fill={shade(PROP.building, -0.16)} {...o} />
          {range(18).map((i) => {
            const c = i % 3;
            const r = Math.floor(i / 3);
            return <rect key={i} x={-19.5 + c * 13.5} y={-97 + r * 13} width={8.4} height={7.6} rx={1} fill={PROP.buildingWin} />;
          })}
          <rect x={-6} y={-15} width={12} height={15} rx={1.5} fill={shade(PROP.building, -0.28)} {...thin} />
        </g>
      );
    case "tree": {
      const blobs: [number, number, number, string][] = [
        [-14, -54, 16, PROP.treeLeafDark],
        [13, -56, 16, PROP.treeLeafDark],
        [0, -70, 19, PROP.treeLeaf],
        [-12, -62, 13, PROP.treeLeaf],
        [12, -64, 13, PROP.treeLeaf],
      ];
      return (
        <g>
          <path d="M-4.5 0 L-3.6 -36 L3.6 -36 L4.5 0 Z" fill={PROP.trunk} {...o} />
          {blobs.map(([x, y, r]) => (
            <circle key={`o${x}${y}`} cx={x} cy={y} r={r} fill={T.ink} stroke={T.ink} strokeWidth={lw * 2} />
          ))}
          {blobs.map(([x, y, r, c]) => (
            <circle key={`f${x}${y}`} cx={x} cy={y} r={r} fill={c} />
          ))}
          <path d="M-6 -76 C-2 -82 4 -84 9 -82" stroke={GLINT} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.35} />
        </g>
      );
    }
    case "ladder":
      return (
        <g>
          <path d="M-12 0 L-9 -98 M12 0 L9 -98" stroke={T.ink} strokeWidth={4.8} strokeLinecap="round" />
          <path
            d={range(7)
              .map((i) => {
                const y = -11 - i * 13.4;
                const half = 12 - (3 * -y) / 98;
                return `M${(-half).toFixed(2)} ${y} H${half.toFixed(2)}`;
              })
              .join(" ")}
            stroke={T.ink}
            strokeWidth={3.8}
          />
          <path
            d={range(7)
              .map((i) => {
                const y = -11 - i * 13.4;
                const half = 12 - (3 * -y) / 98;
                return `M${(-half).toFixed(2)} ${y} H${half.toFixed(2)}`;
              })
              .join(" ")}
            stroke={PROP.woodDark}
            strokeWidth={2.2}
          />
          <path d="M-12 0 L-9 -98 M12 0 L9 -98" stroke={PROP.wood} strokeWidth={3} strokeLinecap="round" />
        </g>
      );
    case "box":
      return (
        <g>
          <path d="M-19 -26 L-11 -32 L19 -32 L11 -26 Z" fill={shade(PROP.box, 0.12)} {...o} />
          <path d="M11 -26 L19 -32 L19 -6 L11 0 Z" fill={PROP.boxDark} {...o} />
          <rect x={-19} y={-26} width={30} height={26} fill={PROP.box} {...o} />
          <path d="M-6 -26 L2 -32 L7 -32 L-1 -26 Z" fill={PROP.tape} />
          <rect x={-6} y={-26} width={5} height={8} fill={PROP.tape} />
        </g>
      );
    case "book":
      return (
        <g>
          <path d="M10 -42 L15 -39.6 L15 -1.6 L10 0 Z" fill={PROP.pages} {...o} />
          <rect x={-15} y={-44} width={26} height={44} rx={2} fill={PROP.bookA} {...o} />
          <rect x={-15} y={-44} width={5.4} height={44} rx={2} fill={shade(PROP.bookA, -0.22)} {...thin} />
          <rect x={-5} y={-36} width={12} height={3.2} rx={1} fill={GLINT} opacity={0.75} />
          <rect x={-3} y={-30.6} width={8} height={2.2} rx={1} fill={GLINT} opacity={0.5} />
        </g>
      );
    case "barChart":
      return (
        <g>
          <rect x={-29} y={-46} width={58} height={46} rx={3} fill={PROP.paperC} {...o} />
          <path d="M-22 -16 H23 M-22 -26 H23 M-22 -36 H23" stroke={PROP.paperLine} strokeWidth={1} />
          {[
            [-18, 14, PROP.barA],
            [-7, 26, PROP.barB],
            [4, 19, PROP.barC],
            [15, 33, PROP.barA],
          ].map(([x, h, c]) => (
            <rect key={x as number} x={x as number} y={-6 - (h as number)} width={7.6} height={h as number} fill={c as string} {...thin} />
          ))}
          <path d="M-22 -41 V-6 H24" fill="none" {...o} />
        </g>
      );
    case "pieChart": {
      const parts = [0.4, 0.25, 0.2, 0.15];
      const colors = [PROP.pieA, PROP.pieB, PROP.pieC, PROP.pieD];
      let a = -Math.PI / 2;
      return (
        <g>
          <rect x={-22} y={-44} width={44} height={44} rx={3} fill={PROP.paperC} {...o} />
          {parts.map((f, i) => {
            const a0 = a;
            a += f * Math.PI * 2;
            return <path key={i} d={slice(0, -22, 16, a0, a)} fill={colors[i]} stroke={GLINT} strokeWidth={1} strokeLinejoin="round" />;
          })}
          <circle cx={0} cy={-22} r={16} fill="none" {...thin} />
        </g>
      );
    }
    case "graph":
      return (
        <g>
          <rect x={-29} y={-46} width={58} height={46} rx={3} fill={PROP.paperC} {...o} />
          <path d="M-12 -40 V-7 M0 -40 V-7 M12 -40 V-7 M-22 -18 H23 M-22 -29 H23" stroke={PROP.paperLine} strokeWidth={1} />
          <path d="M-22 -41 V-7 H24" fill="none" {...o} />
          <path d="M-20 -11 L-10 -17 L0 -15 L10 -27 L20 -35" stroke={PROP.graphLine} strokeWidth={2.2} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          {[
            [-20, -11],
            [-10, -17],
            [0, -15],
            [10, -27],
            [20, -35],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r={1.9} fill={PROP.graphLine} />
          ))}
        </g>
      );
    case "scale":
      return (
        <g>
          <path d="M-25 -40 L-31 -24 M-25 -40 L-19 -24 M25 -40 L19 -24 M25 -40 L31 -24" stroke={PROP.steelDark} strokeWidth={0.9} />
          <path d="M-14 0 L14 0 L10 -5 L-10 -5 Z" fill={PROP.steelDark} {...o} />
          <rect x={-2.2} y={-42} width={4.4} height={37} fill={PROP.steel} {...o} />
          <rect x={-28} y={-44} width={56} height={4} rx={2} fill={PROP.steelDark} {...o} />
          <circle cx={0} cy={-44} r={3.4} fill={PROP.trophy} {...thin} />
          <path d="M-33 -24 H-17 Q-18 -17 -25 -17 Q-32 -17 -33 -24 Z M17 -24 H33 Q32 -17 25 -17 Q18 -17 17 -24 Z" fill={PROP.scalePan} {...o} />
        </g>
      );
    case "thermometer":
      return (
        <g>
          <rect x={-4.6} y={-52} width={9.2} height={42} rx={4.6} fill={PROP.paperC} {...o} />
          <rect x={-1.8} y={-36} width={3.6} height={28} fill={PROP.mercury} />
          <circle cx={0} cy={-8} r={7.6} fill={PROP.mercury} {...o} />
          <path d={range(7).map((i) => `M5.6 ${-46 + i * 5} h${i % 2 ? 2 : 3.4}`).join(" ")} stroke={T.ink} strokeWidth={0.9} strokeLinecap="round" />
          <path d="M-3 -10 C-3.6 -8 -3 -6 -1.6 -5" stroke={GLINT} strokeWidth={1.4} fill="none" strokeLinecap="round" opacity={0.7} />
        </g>
      );
    case "trophy":
      return (
        <g>
          <path d="M-12 -40 C-20 -40 -20 -28 -9 -26 M12 -40 C20 -40 20 -28 9 -26" stroke={T.ink} strokeWidth={4.6} fill="none" strokeLinecap="round" />
          <path d="M-12 -40 C-20 -40 -20 -28 -9 -26 M12 -40 C20 -40 20 -28 9 -26" stroke={PROP.trophyDark} strokeWidth={2.4} fill="none" strokeLinecap="round" />
          <path d="M-12 -44 H12 V-34 C12 -24 6 -20 0 -20 C-6 -20 -12 -24 -12 -34 Z" fill={PROP.trophy} {...o} />
          <path d="M-3 -20 L3 -20 L4.5 -10 L-4.5 -10 Z" fill={PROP.trophyDark} {...o} />
          <rect x={-13.5} y={-10} width={27} height={10} rx={1.5} fill={PROP.device} {...o} />
          <rect x={-7} y={-6.6} width={14} height={3.2} rx={0.8} fill={PROP.trophy} />
          <path d="M0 -38.4 L1.6 -35.2 L5 -34.8 L2.5 -32.4 L3.1 -29 L0 -30.6 L-3.1 -29 L-2.5 -32.4 L-5 -34.8 L-1.6 -35.2 Z" fill={GLINT} opacity={0.8} />
        </g>
      );
    case "flag":
      return (
        <g>
          <path d="M-12.5 -54 C-4 -58 4 -50 17 -54 L17 -34 C4 -30 -4 -38 -12.5 -34 Z" fill={PROP.flagA} {...o} />
          <rect x={-15.5} y={-56} width={3} height={56} rx={1.5} fill={PROP.flagPole} {...o} />
          <circle cx={-14} cy={-57.4} r={2.6} fill={PROP.trophy} {...thin} />
        </g>
      );
    case "paper":
      return (
        <g>
          <path d="M-15 -44 H8 L15 -37 V0 H-15 Z" fill={PROP.paperC} {...o} />
          <path d="M8 -44 V-37 H15 Z" fill={shade(PROP.paperC, -0.08)} {...o} />
          <path d="M-10 -32 H10 M-10 -26 H10 M-10 -20 H10 M-10 -14 H10 M-10 -8 H4" stroke={PROP.paperLine} strokeWidth={1.6} strokeLinecap="round" />
        </g>
      );
    case "pencil":
      return (
        <g>
          <path d="M22 -9 L31 -5 L22 -1 Z" fill={PROP.pencilTip} {...o} />
          <path d="M28.6 -6.1 L33 -5 L28.6 -3.9 Z" fill={T.ink} />
          <rect x={-22} y={-9} width={44} height={8} fill={PROP.pencil} {...o} />
          <path d="M-21 -5 H21" stroke={shade(PROP.pencil, -0.16)} strokeWidth={1} />
          <rect x={-26.5} y={-9} width={5} height={8} fill={PROP.ferrule} {...o} />
          <rect x={-32} y={-9} width={6} height={8} rx={1.5} fill={PROP.eraser} {...o} />
        </g>
      );
  }
}

/** 소품 여러 개(같은 것) — arrangeItems가 정한 자리에. 선 굵기는 축척과 상관없이 같게 */
export function PropGroup({ item, spots, shadow = true }: { item: PropId; spots: readonly ItemSpot[]; shadow?: boolean }) {
  const [w] = PROP_SIZES[item];
  return (
    <g>
      {spots.map((s, i) => (
        <g key={i} transform={`translate(${s.x} ${s.y}) scale(${s.k})`}>
          {shadow && <ellipse cx={0} cy={0.5} rx={w * 0.44} ry={2.4} fill={T.ink} opacity={0.08} />}
          <PropShape item={item} lw={1.5 / s.k} />
        </g>
      ))}
    </g>
  );
}

export interface PropProps {
  item: PropId;
  count?: number;
  className?: string;
  /** 주면 role="img"(없으면 "컵 5개"처럼 이름을 붙인다). 꾸밈으로 숨기려면 decorative */
  label?: string;
  decorative?: boolean;
}

/** 소품 하나(또는 여러 개)를 혼자 쓰는 <svg>로. 가로 폭에 맞춰 늘어난다 */
export function Prop({ item, count = 1, className, label, decorative = false }: PropProps) {
  const [w, h] = PROP_SIZES[item];
  const n = Math.max(1, Math.min(12, count));
  const cols = Math.min(n, 4);
  const rows = Math.ceil(n / cols);
  const g = arrangeItems(item, n, { cx: 0, bottom: 0, w: cols * w * 1.3, h: rows * h * 1.3 });
  const pad = 4;
  const { l, t, r, b } = g.box;
  return (
    <svg
      viewBox={`${l - pad} ${t - pad} ${r - l + pad * 2} ${b - t + pad * 2}`}
      className={className ?? "block h-auto w-full"}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : (label ?? propPhrase(item, n))}
      aria-hidden={decorative ? true : undefined}
      focusable="false"
    >
      <PropGroup item={item} spots={g.spots} shadow={false} />
    </svg>
  );
}
