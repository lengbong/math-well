/**
 * 사람(친구 넷 × 학년 모습 셋, 손님 열하나). 허리 위만 그린다.
 * 기준점은 허리 가운데(칸 아래 가장자리), 위쪽이 −y. 기본은 오른쪽(+x)을 보고,
 * 가리키기·생각하기 팔은 보는 쪽 팔이다. dir = −1이면 좌우를 뒤집는다.
 */
import type { ReactNode } from "react";
import type { Mood, Pose } from "@/content/types";
import { type ArmPose, type Build, type Outfit, type PersonSpec, type Pt, BUILDS, HAIR_FIT, armsFor } from "./cast";
import { Face } from "./face";
import { hairParts } from "./hair";
import { CLOTH, T, shade } from "./palette";

/* ───────── 팔 ───────── */

interface Sleeve {
  color: string;
  /** 반소매 */
  short?: boolean;
  /** 넓은 소매(도포) */
  wide?: boolean;
  cuff?: string;
  /** 밝은 옷은 가는 테두리로 배경과 몸통에서 떼어 낸다 */
  edge?: string;
}

function Arm({ a, sleeve, skin, B, band }: { a: ArmPose; sleeve: Sleeve; skin: string; B: Build; band?: boolean }) {
  const d = `M${a.j[0]} ${a.j[1]} L${a.e[0]} ${a.e[1]} L${a.h[0]} ${a.h[1]}`;
  const fx = a.h[0] - a.e[0];
  const fy = a.h[1] - a.e[1];
  const fl = Math.hypot(fx, fy) || 1;
  const ux = fx / fl;
  const uy = fy / fl;
  const at = (k: number): Pt => [a.h[0] - ux * B.hand * k, a.h[1] - uy * B.hand * k];
  const w = B.arm;
  let body;
  if (sleeve.short) {
    const s: Pt = [a.j[0] + (a.e[0] - a.j[0]) * 0.46, a.j[1] + (a.e[1] - a.j[1]) * 0.46];
    body = (
      <g>
        <path d={d} stroke={skin} strokeWidth={w * 0.82} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {sleeve.edge && <path d={`M${a.j[0]} ${a.j[1]} L${s[0]} ${s[1]}`} stroke={sleeve.edge} strokeWidth={w * 1.12 + 2.6} fill="none" strokeLinecap="butt" />}
        <path d={`M${a.j[0]} ${a.j[1]} L${s[0]} ${s[1]}`} stroke={sleeve.color} strokeWidth={w * 1.12} fill="none" strokeLinecap="butt" />
        <circle cx={a.j[0]} cy={a.j[1]} r={w * 0.56} fill={sleeve.color} />
      </g>
    );
  } else {
    const ww = sleeve.wide ? w * 1.55 : w;
    const c1 = at(1.25);
    const c2 = at(0.45);
    body = (
      <g>
        {sleeve.edge && <path d={d} stroke={sleeve.edge} strokeWidth={ww + 2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
        <path d={d} stroke={sleeve.color} strokeWidth={ww} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {sleeve.cuff && <path d={`M${c1[0]} ${c1[1]} L${c2[0]} ${c2[1]}`} stroke={sleeve.cuff} strokeWidth={w * 0.92} strokeLinecap="butt" />}
      </g>
    );
  }
  const b1 = at(1.15);
  const b2 = at(0.4);
  return (
    <g>
      {body}
      {band && <path d={`M${b1[0]} ${b1[1]} L${b2[0]} ${b2[1]}`} stroke={CLOTH.wristband} strokeWidth={w * 0.95} strokeLinecap="butt" />}
      <Hand a={a} skin={skin} r={B.hand} ux={ux} uy={uy} />
    </g>
  );
}

function Hand({ a, skin, r, ux, uy }: { a: ArmPose; skin: string; r: number; ux: number; uy: number }) {
  const [x, y] = a.h;
  const edge = shade(skin, -0.16);
  switch (a.hand) {
    case "point":
      return (
        <g>
          <path d={`M${x + ux * r * 0.3} ${y + uy * r * 0.3} L${x + ux * r * 1.75} ${y + uy * r * 1.75}`} stroke={skin} strokeWidth={r * 0.74} strokeLinecap="round" />
          <circle cx={x} cy={y} r={r} fill={skin} />
          <path d={`M${x - uy * r * 0.15 + ux * r * 0.2} ${y + ux * r * 0.15 + uy * r * 0.2} l${-uy * r * 0.55} ${ux * r * 0.55}`} stroke={edge} strokeWidth={1.2} strokeLinecap="round" />
        </g>
      );
    case "fist":
      return (
        <g>
          <circle cx={x} cy={y} r={r * 1.06} fill={skin} />
          <path d={`M${x - r * 0.55} ${y - r * 0.15} Q${x} ${y + r * 0.2} ${x + r * 0.55} ${y - r * 0.15}`} stroke={edge} strokeWidth={1.2} fill="none" strokeLinecap="round" />
        </g>
      );
    case "chin":
      return (
        <g>
          <path d={`M${x + r * 0.1} ${y - r * 0.2} L${x + r * 0.45} ${y - r * 1.55}`} stroke={skin} strokeWidth={r * 0.7} strokeLinecap="round" />
          <circle cx={x} cy={y} r={r} fill={skin} />
          <path d={`M${x + r * 0.15} ${y - r * 0.45} L${x + r * 0.32} ${y - r * 1.2}`} stroke={edge} strokeWidth={1} strokeLinecap="round" opacity={0.7} />
        </g>
      );
    default:
      return <circle cx={x} cy={y} r={r} fill={skin} />;
  }
}

/* ───────── 몸통 ───────── */

/** 어깨가 둥근 몸통. dip = 둥근 목 파임 깊이 */
function torsoPath(B: Build, dip: number) {
  const { shY, sw, ww } = B;
  const nw = B.neck + 3.5;
  return [
    `M${-ww} 4`,
    `C${-ww - 1} ${shY * 0.5} ${-sw} ${shY + 34} ${-sw} ${shY + 17}`,
    `Q${-sw} ${shY + 2.5} ${-sw + 14} ${shY + 0.5}`,
    `L${-nw} ${shY - 2}`,
    `Q0 ${shY - 2 + dip * 2} ${nw} ${shY - 2}`,
    `L${sw - 14} ${shY + 0.5}`,
    `Q${sw} ${shY + 2.5} ${sw} ${shY + 17}`,
    `C${sw} ${shY + 34} ${ww + 1} ${shY * 0.5} ${ww} 4`,
    "Z",
  ].join(" ");
}

/** 목에서 가운데로 파인 V (깃 안쪽) */
const vPath = (B: Build, depth: number, extra = 4) => {
  const nw = B.neck + extra;
  return `M${-nw} ${B.shY - 2} L0 ${B.shY + depth} L${nw} ${B.shY - 2} Z`;
};

function ShirtCollar({ B, color = CLOTH.shirt }: { B: Build; color?: string }) {
  const nw = B.neck + 3;
  const y = B.shY;
  const edge = shade(color, -0.14);
  return (
    <g fill={color} stroke={edge} strokeWidth={1} strokeLinejoin="round">
      <path d={`M${-nw - 1.5} ${y - 3} L${-1} ${y + 8} L${-nw + 3} ${y + 14} Z`} />
      <path d={`M${nw + 1.5} ${y - 3} L${1} ${y + 8} L${nw - 3} ${y + 14} Z`} />
    </g>
  );
}

function Tie({ B, color, depth }: { B: Build; color: string; depth: number }) {
  const y = B.shY;
  return (
    <g fill={color}>
      <path d={`M-3.4 ${y + 7.5} L3.4 ${y + 7.5} L2.5 ${y + 13.5} L-2.5 ${y + 13.5} Z`} />
      <path d={`M-2.5 ${y + 13.5} L2.5 ${y + 13.5} L5 ${y + depth - 7} L0 ${y + depth} L-5 ${y + depth - 7} Z`} />
      <path d={`M-3.6 ${y + 22} L3.8 ${y + 17} M-4.4 ${y + 31} L4.6 ${y + 25}`} stroke={shade(color, 0.28)} strokeWidth={1.6} />
    </g>
  );
}

function Ribbon({ B, color }: { B: Build; color: string }) {
  const y = B.shY + 12;
  return (
    <g fill={color}>
      <path d={`M-1.5 ${y + 1} L-5.5 ${y + 13} L-2 ${y + 12} Z M1.5 ${y + 1} L5.5 ${y + 13} L2 ${y + 12} Z`} fill={shade(color, -0.12)} />
      <path d={`M0 ${y} L-10 ${y - 5.5} L-9.5 ${y + 5.5} Z M0 ${y} L10 ${y - 5.5} L9.5 ${y + 5.5} Z`} />
      <circle cx={0} cy={y} r={2.8} fill={shade(color, -0.1)} />
    </g>
  );
}

function Seven({ x, y, flip }: { x: number; y: number; flip: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <path d="M-6.5 -9.5 H6.5 L-1.5 10" stroke={CLOTH.white} strokeWidth={3.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

/** 몸통과 옷. 팔의 소매도 함께 정한다 */
function dress(B: Build, o: Outfit, skin: string, flip: boolean): { torso: ReactNode; sleeve: Sleeve; farSleeve?: Sleeve } {
  const { shY, sw } = B;
  switch (o.kind) {
    case "tee": {
      const c = o.color;
      const trim = shade(c, -0.16);
      const raglan = o.detail === "raglan";
      return {
        sleeve: { color: raglan ? CLOTH.white : shade(c, -0.08), short: true },
        torso: (
          <g>
            <path d={torsoPath(B, 6)} fill={c} />
            {o.detail === "stripe" && <rect x={-sw + 1} y={shY + 31} width={(sw - 1) * 2} height={8} fill={CLOTH.stripe} opacity={0.9} />}
            {o.detail === "pocket" && <rect x={-sw * 0.62} y={shY + 24} width={12} height={11} rx={2} fill={shade(c, 0.2)} />}
            {raglan && (
              <path d={`M${-B.neck - 3} ${shY - 1} L${-sw + 3} ${shY + 20} M${B.neck + 3} ${shY - 1} L${sw - 3} ${shY + 20}`} stroke={CLOTH.white} strokeWidth={5} strokeLinecap="round" />
            )}
            <path d={`M${-B.neck - 3.5} ${shY - 2} Q0 ${shY + 10} ${B.neck + 3.5} ${shY - 2}`} stroke={o.detail === "collar" ? CLOTH.white : trim} strokeWidth={o.detail === "collar" ? 0 : 2.2} fill="none" />
            {o.detail === "collar" && (
              <g fill={CLOTH.white}>
                <path d={`M${-B.neck - 4} ${shY - 3} C${-B.neck - 7} ${shY + 7} ${-4} ${shY + 12} ${-0.5} ${shY + 5} Q${-B.neck * 0.5} ${shY + 3.5} ${-B.neck - 1} ${shY - 2} Z`} />
                <path d={`M${B.neck + 4} ${shY - 3} C${B.neck + 7} ${shY + 7} ${4} ${shY + 12} ${0.5} ${shY + 5} Q${B.neck * 0.5} ${shY + 3.5} ${B.neck + 1} ${shY - 2} Z`} />
              </g>
            )}
          </g>
        ),
      };
    }
    case "blazer": {
      const high = o.school === "high";
      const coat = high ? CLOTH.highBlazer : CLOTH.middleBlazer;
      const tie = high ? CLOTH.highTie : CLOTH.middleTie;
      const depth = high ? 50 : 46;
      const lapel = shade(coat, -0.16);
      const nw = B.neck + 4;
      return {
        sleeve: { color: shade(coat, -0.1), cuff: CLOTH.shirt },
        torso: (
          <g>
            <path d={torsoPath(B, 6)} fill={coat} />
            <path d={`M${-nw} ${shY - 2} Q0 ${shY + 7} ${nw} ${shY - 2} L0 ${shY + depth} Z`} fill={CLOTH.shirt} />
            {o.ribbon ? <Ribbon B={B} color={tie} /> : <Tie B={B} color={tie} depth={depth - 6} />}
            <ShirtCollar B={B} />
            {/* 옷깃 */}
            <path d={`M${-nw - 0.5} ${shY - 2.5} L${-nw - 11} ${shY + 16} L${-2} ${shY + depth + 2} L0 ${shY + depth} Z`} fill={lapel} />
            <path d={`M${nw + 0.5} ${shY - 2.5} L${nw + 11} ${shY + 16} L${2} ${shY + depth + 2} L0 ${shY + depth} Z`} fill={lapel} />
            <path d={`M0 ${shY + depth} L0 4`} stroke={shade(coat, -0.3)} strokeWidth={1.4} />
            <circle cx={-3.2} cy={shY + depth + 10} r={2.1} fill={shade(coat, -0.32)} />
            <circle cx={-3.2} cy={shY + depth + 27} r={2.1} fill={shade(coat, -0.32)} />
            {/* 가슴 주머니 + 학교 표시 */}
            <path d={`M${sw * 0.3} ${shY + 38} h${sw * 0.42}`} stroke={shade(coat, -0.3)} strokeWidth={1.4} strokeLinecap="round" />
            {high ? (
              <rect x={sw * 0.32} y={shY + 27} width={sw * 0.38} height={4.6} rx={1} fill={CLOTH.white} opacity={0.95} />
            ) : (
              <path d={`M${sw * 0.51 - 3.6} ${shY + 27} h7.2 v4.6 q0 3.4 -3.6 4.8 q-3.6 -1.4 -3.6 -4.8 Z`} fill={CLOTH.hairPin} />
            )}
          </g>
        ),
      };
    }
    case "cardigan": {
      const c = CLOTH.cardigan;
      const band = shade(c, -0.12);
      return {
        sleeve: { color: shade(c, -0.08), cuff: band },
        torso: (
          <g>
            <path d={torsoPath(B, 6)} fill={c} />
            <path d={`M${-B.neck - 4} ${shY - 2} Q0 ${shY + 8} ${B.neck + 4} ${shY - 2} L9 ${shY + 44} L7 4 L-7 4 L-9 ${shY + 44} Z`} fill={CLOTH.shirt} />
            <path d={`M${-B.neck - 4.5} ${shY - 2} L-9.5 ${shY + 44} L-7.5 4 M${B.neck + 4.5} ${shY - 2} L9.5 ${shY + 44} L7.5 4`} stroke={band} strokeWidth={4.4} fill="none" strokeLinejoin="round" />
            {[shY + 52, shY + 72, shY + 92].filter((yy) => yy < -4).map((yy) => (
              <circle key={yy} cx={9.6} cy={yy} r={1.9} fill={shade(c, -0.4)} />
            ))}
            <path d={`M${-B.neck - 1} ${shY - 1} Q-4 ${shY + 9} 0 ${shY + 5} Q4 ${shY + 9} ${B.neck + 1} ${shY - 1}`} stroke={shade(CLOTH.shirt, -0.12)} strokeWidth={1.2} fill="none" />
          </g>
        ),
      };
    }
    case "sweater": {
      const c = CLOTH.sweater;
      return {
        sleeve: { color: shade(c, -0.08), cuff: shade(c, -0.16) },
        torso: (
          <g>
            <path d={torsoPath(B, 8)} fill={c} />
            <ShirtCollar B={B} color={CLOTH.stripe} />
            <path d={`M${-B.neck - 4.5} ${shY - 1.5} Q0 ${shY + 15} ${B.neck + 4.5} ${shY - 1.5}`} stroke={shade(c, -0.14)} strokeWidth={4} fill="none" />
            <path d={`M${-sw * 0.45} ${shY + 40} v30 M${-sw * 0.15} ${shY + 44} v30 M${sw * 0.15} ${shY + 44} v30 M${sw * 0.45} ${shY + 40} v30`} stroke={shade(c, -0.06)} strokeWidth={2} />
          </g>
        ),
      };
    }
    case "vest": {
      const blouse = shade(CLOTH.vest, 0.62);
      return {
        sleeve: { color: shade(blouse, -0.06), cuff: shade(blouse, -0.12) },
        torso: (
          <g>
            <path d={torsoPath(B, 6)} fill={blouse} />
            <path d={torsoPath({ ...B, sw: B.sw - 5 }, 6)} fill={CLOTH.vest} />
            <path d={vPath(B, 40, 3)} fill={blouse} />
            <path d={`M${-B.neck - 3} ${shY - 2} L0 ${shY + 40} L${B.neck + 3} ${shY - 2}`} stroke={shade(CLOTH.vest, -0.15)} strokeWidth={3} fill="none" strokeLinejoin="round" />
            <path d={`M${-B.neck - 1} ${shY - 2} Q-3 ${shY + 10} 0 ${shY + 5} Q3 ${shY + 10} ${B.neck + 1} ${shY - 2}`} fill={CLOTH.white} />
            {[shY + 50, shY + 68, shY + 86].filter((yy) => yy < -4).map((yy) => (
              <circle key={yy} cx={0} cy={yy} r={2} fill={shade(CLOTH.vest, -0.35)} />
            ))}
          </g>
        ),
      };
    }
    case "apron": {
      const shirt = CLOTH.stripe;
      const a = CLOTH.apron;
      return {
        sleeve: { color: shade(shirt, -0.05), short: true },
        torso: (
          <g>
            <path d={torsoPath(B, 7)} fill={shirt} />
            <path d={`M${-sw * 0.62} ${shY + 6} v80 M${-sw * 0.3} ${shY + 4} v90 M${sw * 0.3} ${shY + 4} v90 M${sw * 0.62} ${shY + 6} v80`} stroke={shade(CLOTH.workShirt, 0.35)} strokeWidth={2.2} />
            <ShirtCollar B={B} color={shirt} />
            <path d={`M${-B.neck - 2} ${shY + 1} L${-sw * 0.5} ${shY + 26} M${B.neck + 2} ${shY + 1} L${sw * 0.5} ${shY + 26}`} stroke={a} strokeWidth={4.4} strokeLinecap="round" />
            <path d={`M${-sw * 0.54} ${shY + 24} L${sw * 0.54} ${shY + 24} L${sw * 0.7} 4 L${-sw * 0.7} 4 Z`} fill={a} />
            <path d={`M${-sw * 0.3} ${shY + 58} h${sw * 0.6} v18 h${-sw * 0.6} Z`} fill="none" stroke={shade(a, 0.25)} strokeWidth={1.4} strokeDasharray="3 2.4" />
          </g>
        ),
      };
    }
    case "chef": {
      const w = CLOTH.chefWhite;
      const line = shade(w, -0.24);
      return {
        sleeve: { color: shade(w, -0.06), edge: line },
        torso: (
          <g>
            <path d={torsoPath(B, 5)} fill={w} stroke={line} strokeWidth={1.3} />
            <path d={`M${-B.neck - 4} ${shY - 2} Q0 ${shY + 6} ${B.neck + 4} ${shY - 2}`} stroke={shade(w, -0.12)} strokeWidth={4} fill="none" />
            <path d={`M${-B.neck - 3} ${shY + 1} L0 ${shY + 16} L${B.neck + 3} ${shY + 1} Z`} fill={CLOTH.scarf} />
            <circle cx={0} cy={shY + 12} r={3.6} fill={shade(CLOTH.scarf, -0.12)} />
            <path d={`M${-sw * 0.62} ${shY + 18} Q0 ${shY + 30} ${sw * 0.62} ${shY + 18}`} stroke={shade(w, -0.1)} strokeWidth={1.4} fill="none" />
            {[0, 1, 2].flatMap((i) =>
              [-1, 1].map((s) => <circle key={`${i}${s}`} cx={s * 9} cy={shY + 34 + i * 20} r={2.3} fill={shade(w, -0.3)} />),
            )}
          </g>
        ),
      };
    }
    case "hiviz": {
      const shirt = CLOTH.workShirt;
      const v = CLOTH.safetyVest;
      return {
        sleeve: { color: shade(shirt, -0.06), cuff: shade(shirt, -0.16) },
        torso: (
          <g>
            <path d={torsoPath(B, 6)} fill={shirt} />
            <path d={torsoPath({ ...B, sw: B.sw - 6 }, 6)} fill={v} />
            <path d={vPath(B, 34, 3)} fill={shirt} />
            <ShirtCollar B={B} color={shade(shirt, 0.08)} />
            <rect x={-sw + 6} y={shY + 44} width={(sw - 6) * 2} height={7} fill={CLOTH.reflect} />
            <rect x={-sw + 7} y={shY + 66} width={(sw - 7) * 2} height={7} fill={CLOTH.reflect} />
            <path d={`M0 ${shY + 34} L0 4`} stroke={shade(v, -0.22)} strokeWidth={1.4} />
          </g>
        ),
      };
    }
    case "jersey": {
      const c = CLOTH.jersey;
      return {
        sleeve: { color: shade(c, -0.08), short: true },
        torso: (
          <g>
            <path d={torsoPath(B, 6)} fill={c} />
            <path d={`M${-B.neck - 4} ${shY - 2} L0 ${shY + 14} L${B.neck + 4} ${shY - 2}`} fill={shade(c, -0.25)} />
            <path d={`M${-B.neck - 4} ${shY - 2} L0 ${shY + 14} L${B.neck + 4} ${shY - 2}`} stroke={CLOTH.white} strokeWidth={3} fill="none" strokeLinejoin="round" />
            <path d={`M${-sw + 3} ${shY + 18} Q${-sw * 0.7} ${shY + 6} ${-B.neck - 6} ${shY}`} stroke={CLOTH.white} strokeWidth={2.4} fill="none" opacity={0.7} />
            <Seven x={-2} y={shY + 52} flip={flip} />
          </g>
        ),
      };
    }
    case "labcoat": {
      const w = CLOTH.labCoat;
      const edge = shade(w, -0.1);
      const line = shade(w, -0.24);
      return {
        sleeve: { color: shade(w, -0.05), edge: line },
        torso: (
          <g>
            <path d={torsoPath(B, 6)} fill={w} stroke={line} strokeWidth={1.3} />
            <path d={`M${-B.neck - 4} ${shY - 2} Q0 ${shY + 7} ${B.neck + 4} ${shY - 2} L7 ${shY + 54} L6 4 L-6 4 L-7 ${shY + 54} Z`} fill={CLOTH.labShirt} />
            <ShirtCollar B={B} color={shade(CLOTH.labShirt, 0.12)} />
            <path d={`M${-B.neck - 4.5} ${shY - 2.5} L${-B.neck - 14} ${shY + 18} L-7 ${shY + 56} L-7 4 M${B.neck + 4.5} ${shY - 2.5} L${B.neck + 14} ${shY + 18} L7 ${shY + 56} L7 4`} stroke={edge} strokeWidth={1.6} fill="none" strokeLinejoin="round" />
            <path d={`M${sw * 0.3} ${shY + 40} h${sw * 0.42} v14 h${-sw * 0.42} Z`} fill="none" stroke={edge} strokeWidth={1.4} />
            <path d={`M${sw * 0.38} ${shY + 41} v-8 M${sw * 0.5} ${shY + 41} v-6`} stroke={T.brand} strokeWidth={2.4} strokeLinecap="round" />
          </g>
        ),
      };
    }
    case "toga": {
      const tunic = CLOTH.tunic;
      const drape = CLOTH.himation;
      const fold = shade(drape, -0.1);
      const line = shade(tunic, -0.24);
      return {
        sleeve: { color: shade(tunic, -0.05), short: true, edge: line },
        farSleeve: { color: shade(drape, -0.06), edge: line },
        torso: (
          <g>
            <path d={torsoPath(B, 6)} fill={tunic} stroke={line} strokeWidth={1.3} />
            <path
              d={`M${-sw} ${shY + 17} Q${-sw} ${shY + 1} ${-sw + 14} ${shY + 0.5} L${-B.neck - 3} ${shY - 1.5} C${-2} ${shY + 18} ${sw * 0.5} ${shY + 50} ${B.ww + 1} ${shY * 0.32} L${B.ww} 4 L${-B.ww} 4 C${-B.ww - 1} ${shY * 0.5} ${-sw} ${shY + 34} ${-sw} ${shY + 17} Z`}
              fill={drape}
              stroke={line}
              strokeWidth={1.3}
              strokeLinejoin="round"
            />
            <path d={`M${-sw * 0.6} ${shY + 22} C${-sw * 0.1} ${shY + 40} ${sw * 0.3} ${shY + 62} ${sw * 0.58} ${shY + 88} M${-sw * 0.75} ${shY + 50} C${-sw * 0.3} ${shY + 62} 0 ${shY + 80} ${sw * 0.2} ${shY + 104}`} stroke={fold} strokeWidth={2} fill="none" strokeLinecap="round" />
          </g>
        ),
      };
    }
    case "dopo": {
      const c = CLOTH.dopo;
      const collar = shade(c, -0.2);
      const line = shade(c, -0.26);
      return {
        sleeve: { color: shade(c, -0.05), wide: true, edge: line },
        torso: (
          <g>
            <path d={torsoPath(B, 6)} fill={c} stroke={line} strokeWidth={1.3} />
            <path d={`M${-B.neck - 3} ${shY - 2} L${-3} ${shY + 18}`} stroke={collar} strokeWidth={6} strokeLinecap="round" />
            <path d={`M${B.neck + 4} ${shY - 3} L${-sw * 0.62} ${shY + 56}`} stroke={collar} strokeWidth={8} strokeLinecap="round" />
            <path d={`M${B.neck + 4} ${shY - 3} L${B.neck * 0.2 - 2} ${shY + 15}`} stroke={CLOTH.white} strokeWidth={8} strokeLinecap="round" />
            <path d={`M${-sw + 2} ${shY + 66} Q0 ${shY + 70} ${sw - 2} ${shY + 64}`} stroke={T.ink} strokeWidth={1.8} fill="none" opacity={0.75} />
          </g>
        ),
      };
    }
  }
}

/* ───────── 사람 하나 ───────── */

export interface PersonFigureProps {
  spec: PersonSpec;
  x?: number;
  y?: number;
  scale?: number;
  /** 1 = 오른쪽을 본다, −1 = 왼쪽 */
  dir?: 1 | -1;
  mood?: Mood;
  pose?: Pose;
}

export function PersonFigure({ spec, x = 0, y = 0, scale = 1, dir = 1, mood = "neutral", pose = "stand" }: PersonFigureProps) {
  const B = BUILDS[spec.build];
  const p = pose === "peek" ? "stand" : pose;
  const hair = hairParts(spec.hair, spec.hairColor);
  const ears = HAIR_FIT[spec.hair].ears;
  const { torso, sleeve, farSleeve } = dress(B, spec.outfit, spec.skin, dir === -1);
  const arms = armsFor(B, p);
  const k = B.R / 27;
  const skinShade = shade(spec.skin, -0.08);
  return (
    <g transform={`translate(${x} ${y}) scale(${dir * scale} ${scale})`}>
      {/* 뒷머리 */}
      {hair.back && <g transform={`translate(0 ${B.headY}) scale(${k})`}>{hair.back}</g>}
      {/* 목 */}
      <rect x={-B.neck} y={B.headY + B.R * 0.5} width={B.neck * 2} height={B.shY + 12 - (B.headY + B.R * 0.5)} fill={spec.skin} />
      <ellipse cx={0} cy={B.headY + B.R * 0.9} rx={B.neck + 1} ry={5} fill={skinShade} />
      {torso}
      {/* 반대쪽 팔은 생각할 때 배 앞으로 온다 */}
      {p === "think" && <Arm a={arms.far} sleeve={farSleeve ?? sleeve} skin={spec.skin} B={B} />}
      {/* 머리 */}
      <g transform={`translate(0 ${B.headY}) scale(${k})`}>
        {ears && [-1, 1].map((s) => <circle key={s} cx={s * 26} cy={3} r={4.8} fill={skinShade} />)}
        <circle cx={0} cy={0} r={27} fill={spec.skin} />
        <Face mood={mood} skin={spec.skin} glasses={spec.glasses} brow={spec.brow} beard={spec.beard} />
        {hair.front}
      </g>
      {p !== "think" && <Arm a={arms.far} sleeve={farSleeve ?? sleeve} skin={spec.skin} B={B} band={spec.wristband && p === "cheer"} />}
      <Arm a={arms.near} sleeve={sleeve} skin={spec.skin} B={B} band={spec.wristband} />
    </g>
  );
}
