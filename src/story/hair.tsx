/**
 * 머리 모양과 머리에 쓰는 것. 모두 "머리 공간"(반지름 27인 원, 가운데가 0,0)에 그리고,
 * 그리는 쪽에서 머리 크기에 맞춰 줄인다. 오른쪽(+x)을 보는 모습이다.
 *  - back: 머리(얼굴)보다 뒤에(뒷머리·꽁지머리)
 *  - front: 얼굴 위에(앞머리·모자)
 */
import type { ReactNode } from "react";
import type { HairId } from "./cast";
import { CLOTH, GLINT, HAIR, shade } from "./palette";

export interface HairParts {
  back?: ReactNode;
  front?: ReactNode;
}

const soft = (c: string) => ({ fill: c, stroke: c, strokeWidth: 1.6, strokeLinejoin: "round" as const });

/** 민서의 앞머리(가르마, 귀를 덮는 옆머리) */
const MINSEO_FRONT =
  "M-28.4 10 C-31.4 -12 -24.5 -30.5 -4 -32 C16 -33 30.5 -22 29.2 2 C29 6 28.4 9 27.6 11 C26 0 23 -9 16.5 -13.5 C10 -17 2 -17.5 -4 -15.2 C-9 -13.2 -14 -13 -19.5 -11 C-24.5 -8 -27 1 -28.4 10 Z";

/** 하린의 단발(일자 앞머리). bottom = 옆머리 끝의 높이 */
const harinFront = (bottom: number) =>
  `M-21.5 -10.6 C-14 -11.3 14 -11.3 21.5 -10.6 C22.6 -2 23.3 ${bottom * 0.4} 22.4 ${bottom - 1.5} L28.8 ${bottom} C31.6 ${bottom * 0.45} 32 -4 30.5 -13 C28.5 -27 17 -33.5 0 -33.5 C-17 -33.5 -28.5 -27 -30.5 -13 C-32 -4 -31.6 ${bottom * 0.45} -28.8 ${bottom} L-22.4 ${bottom - 1.5} C-23.3 ${bottom * 0.4} -22.6 -2 -21.5 -10.6 Z`;

const DOYUN_SPIKES =
  "M-28.5 3 L-30.5 -8 L-35 -13.5 L-28.6 -18.6 L-31 -27.5 L-21 -27.8 L-18 -37 L-9 -31.2 L-2.5 -40.5 L4.5 -32 L13 -38.5 L15.5 -29.5 L25.5 -31.5 L24.5 -22.5 L32.5 -18.5 L29 -11 L29.6 3 C28 -3.5 25.5 -8.5 21 -10.5 L15 -9.8 L10.5 -14 L5 -10.2 L0 -14.6 L-5 -10.2 L-10.5 -14 L-16 -10.2 C-22 -9.5 -26.5 -4 -28.5 3 Z";

export function hairParts(id: HairId, color: string): HairParts {
  const dark = shade(color, -0.22);
  const light = shade(color, 0.16);
  switch (id) {
    case "minseoKid":
      return {
        back: (
          <g>
            <ellipse cx={30} cy={-7} rx={9.5} ry={17.5} fill={color} transform="rotate(18 30 -7)" />
          </g>
        ),
        front: (
          <g>
            <path d={MINSEO_FRONT} {...soft(color)} />
            <path d="M-4 -15.2 C-2 -22 4 -27 12 -29" stroke={light} strokeWidth={1.6} fill="none" strokeLinecap="round" opacity={0.7} />
            <circle cx={23.5} cy={-21} r={4.3} fill={CLOTH.hairTie} />
          </g>
        ),
      };
    case "minseoMiddle":
      return {
        back: <path d="M-15 -27 C-30 -34 -42 -22 -42 -6 C-42 7 -38.5 16 -33 23 C-33.5 12 -32 1 -26 -9 C-23 -14 -19.5 -18.5 -15 -21 Z" {...soft(color)} />,
        front: (
          <g>
            <path d={MINSEO_FRONT} {...soft(color)} />
            <path d="M-4 -15.2 C-2 -22 4 -27 12 -29" stroke={light} strokeWidth={1.6} fill="none" strokeLinecap="round" opacity={0.7} />
            <rect x={-24} y={-29} width={8} height={10} rx={3} fill={CLOTH.hairTie} transform="rotate(-30 -20 -24)" />
          </g>
        ),
      };
    case "minseoHigh":
      return {
        back: (
          <g>
            <path d="M-26 -4 C-31 8 -31 20 -27 28 L-18 26 C-21 18 -21 8 -19 0 Z" fill={dark} />
            <path d="M-13 10 C-24 13 -31 26 -31 41 C-31 52 -28 60 -22 67 C-21 55 -19 43 -14 33 C-11 26 -10 19 -10 13 Z" {...soft(color)} />
          </g>
        ),
        front: (
          <g>
            <path d={`${MINSEO_FRONT} M27.6 10 C28.6 17 27.6 23 25 28 C24 21 23.4 15 22.4 11 Z`} {...soft(color)} />
            <path d="M-4 -15.2 C-2 -22 4 -27 12 -29" stroke={light} strokeWidth={1.6} fill="none" strokeLinecap="round" opacity={0.7} />
            <circle cx={-12.5} cy={13} r={3.8} fill={CLOTH.hairTie} />
          </g>
        ),
      };
    case "junho":
      return {
        front: (
          <g {...soft(color)}>
            <path d="M-28.5 4 C-31 -14 -24 -30 -6 -32 C12 -34 28 -26 29 -8 C29.4 -3 29 1 28.5 4 C27 -2 25.5 -7 22 -10 L15 -12.8 L11 -17.5 L4 -12.8 L-1 -18 L-7 -12.8 L-12 -17 L-18 -12.4 C-23 -9.5 -26.5 -3 -28.5 4 Z" />
            <path d="M3 -31 C4 -38 9 -41.5 14 -40.5 C10.5 -38.5 8.5 -35.5 8.5 -31.5 Z" />
          </g>
        ),
      };
    case "harinKid":
    case "harinMiddle":
    case "harinHigh": {
      const bottom = id === "harinKid" ? 23 : id === "harinMiddle" ? 26 : 33;
      return {
        back: <path d={`M-25 4 L25 4 L25.5 ${bottom} L-25.5 ${bottom} Z`} fill={dark} />,
        front: (
          <g>
            <path d={harinFront(bottom)} {...soft(color)} />
            <path d="M-9 -11 L-8 -17 M3 -11 L4 -18 M14 -11 L15 -16" stroke={dark} strokeWidth={1.3} strokeLinecap="round" opacity={0.55} />
            <rect x={7} y={-18.5} width={10} height={3.6} rx={1.8} fill={CLOTH.hairPin} transform="rotate(-18 12 -16.7)" />
          </g>
        ),
      };
    }
    case "doyun":
      return { front: <path d={DOYUN_SPIKES} {...soft(color)} strokeWidth={2.2} /> };
    case "doyunCap":
      return {
        front: (
          <g>
            <path
              d="M-28.5 3 L-30.5 -6 L-35.5 -9 L-30 -12.5 L-28 -15 L27 -15 L29 -10 L29.6 3 C28 -3.5 25.5 -8.5 21 -10.5 L-16 -10.5 C-22 -9.5 -26.5 -4 -28.5 3 Z"
              {...soft(color)}
            />
            <path d="M-30 -12 C-31 -35 -15 -41 0 -41 C15 -41 31 -35 30 -12 C20 -14.5 -20 -14.5 -30 -12 Z" fill={CLOTH.cap} />
            <path d="M0 -41 C-2.5 -31 -3 -22 -2 -13.6" stroke={shade(CLOTH.cap, -0.18)} strokeWidth={1.4} fill="none" />
            <path d="M8 -16.4 C20 -19 34 -18 43 -13 C44.6 -11.8 43.6 -9.6 41 -9.8 C31 -12 19 -12.6 8 -12 Z" fill={CLOTH.capBrim} />
            <circle cx={0} cy={-41} r={2.4} fill={CLOTH.capBrim} />
          </g>
        ),
      };
    case "teacher":
      return {
        back: <circle cx={-26} cy={-12} r={9} fill={color} />,
        front: (
          <g>
            <path
              d="M-27.6 2 C-30 -16 -22 -31 -3 -32.6 C15 -33.6 29 -24 28.3 -2 C27.8 0.6 27 2 26.2 3 C25 -6 21 -12 14 -14.6 C6 -17.2 -4 -16.6 -12 -13.6 C-18 -11 -23.5 -6 -27.6 2 Z"
              {...soft(color)}
            />
            <path d="M-12 -13.6 C-6 -21 4 -27 14 -28.6" stroke={light} strokeWidth={1.5} fill="none" strokeLinecap="round" opacity={0.6} />
          </g>
        ),
      };
    case "parent":
      return {
        front: (
          <path
            d="M-28 1 C-30.5 -16 -23 -30.5 -4 -32 C15 -33 29.5 -23 28.6 -3 C28.4 0 27.8 2 27 4 C25.5 -6 22 -11.5 15.5 -14 C10 -11.6 2 -11.2 -6 -14.6 C-13 -12.2 -20 -10.2 -24.5 -6 C-26.5 -3.5 -27.6 -1 -28 1 Z"
            {...soft(color)}
          />
        ),
      };
    case "grandma":
      return {
        front: (
          <g>
            <circle cx={-2} cy={-35} r={10} fill={color} />
            <path d="M-8 -38 C-4 -42 2 -42 6 -39" stroke={dark} strokeWidth={1.3} fill="none" strokeLinecap="round" opacity={0.6} />
            <path
              d="M-28.5 6 C-32 -10 -27 -28 -8 -31.5 C10 -34.5 29 -27 29.6 -6 C30 0 29.4 4 28.5 7 C27 -1 24.5 -7 19 -10 C15 -7 11 -12 6 -10.6 C2 -13.6 -3 -12 -6 -11 C-10 -13.6 -15 -11 -18 -9.6 C-23 -8 -26.5 -2 -28.5 6 Z"
              {...soft(color)}
            />
            <path d="M-20 -22 C-14 -26 -6 -27 2 -25 M6 -27 C12 -27 18 -24 22 -19" stroke={dark} strokeWidth={1.3} fill="none" strokeLinecap="round" opacity={0.45} />
          </g>
        ),
      };
    case "kid":
      return {
        front: (
          <g {...soft(color)}>
            <path d="M-28 2 C-30.5 -15 -23 -30 -5 -32 C14 -33.5 29 -24 28.4 -2 C28.2 0.5 27.6 2 27 3 C25 -5 21 -10 15 -12 C10 -10 4 -11 0 -14 C-5 -11 -12 -10 -17 -11 C-22 -9 -26 -4 -28 2 Z" />
            <path d="M-2 -31 C-4 -38 -1 -43 4 -43.5 C2 -40 2 -36 3.5 -31.5 Z" />
          </g>
        ),
      };
    case "clerk":
      return {
        front: (
          <path
            d="M-28 0 C-29.5 -17 -23 -29 -6 -31 C13 -32.5 28.5 -25 28.5 -4 C28.4 -1 28 1 27.4 2.5 C26 -5 23.5 -10 19 -12.6 C8 -11 -8 -11 -19 -12.6 C-23.5 -10 -26.8 -5.5 -28 0 Z"
            {...soft(color)}
          />
        ),
      };
    case "chef":
      return {
        front: (
          <g>
            <path d="M-28 2 C-29 -6 -27 -12 -24 -15 L24 -15 C27 -12 29 -6 28.4 2 C27 -4 25 -8 21 -10.5 L-21 -10.5 C-25 -8 -27 -4 -28 2 Z" {...soft(color)} />
            <path d="M-24 -20 C-35 -23 -37 -42 -25 -47 C-25 -59 -8 -64 0 -56 C8 -64 25 -59 25 -47 C37 -42 35 -23 24 -20 Z" fill={CLOTH.chefWhite} stroke={shade(CLOTH.chefWhite, -0.1)} strokeWidth={1.2} />
            <path d="M-26 -12 L26 -12 L25 -22.5 L-25 -22.5 Z" fill={CLOTH.chefWhite} stroke={shade(CLOTH.chefWhite, -0.1)} strokeWidth={1.2} strokeLinejoin="round" />
            <path d="M-9 -24 C-10 -32 -9 -40 -6 -47 M9 -24 C10 -32 9 -40 6 -47" stroke={shade(CLOTH.chefWhite, -0.09)} strokeWidth={1.3} fill="none" strokeLinecap="round" />
          </g>
        ),
      };
    case "worker":
      return {
        front: (
          <g>
            <path d="M-27.6 2 C-28.6 -5 -27.2 -10 -25 -13 L25 -13 C27.2 -10 28.6 -5 28 2 C26.6 -4 24.6 -8 21 -10.4 L-21 -10.4 C-24.6 -8 -26.6 -4 -27.6 2 Z" {...soft(color)} />
            <path d="M-27 -15 C-28 -35 -15 -42 0 -42 C15 -42 28 -35 27 -15 Z" fill={CLOTH.hardHat} />
            <path d="M-4 -41.5 C-5 -32 -5 -23 -4 -16 L4 -16 C5 -23 5 -32 4 -41.5 Z" fill={shade(CLOTH.hardHat, 0.18)} />
            <path d="M-34 -15.5 C-34 -19.5 34 -19.5 34 -15.5 C34 -11.8 -34 -11.8 -34 -15.5 Z" fill={shade(CLOTH.hardHat, -0.1)} />
          </g>
        ),
      };
    case "athlete":
      return {
        front: (
          <g>
            <path
              d="M-28.5 3 L-30.5 -9 L-33 -15 L-27 -20 L-27.5 -28 L-17 -29.5 L-11 -36 L-3 -31.5 L5 -36.5 L11 -30.6 L21 -32 L22.5 -24 L30 -20 L28.6 -12 L29.4 3 C28 -4 25 -9 20 -11 L-20 -11 C-25 -9 -27.6 -4 -28.5 3 Z"
              {...soft(color)}
              strokeWidth={2}
            />
            <path d="M-28.6 -16.6 C-20 -20.4 20 -20.4 28.6 -16.6 L29 -10.4 C20 -14 -20 -14 -29 -10.4 Z" fill={CLOTH.headband} />
          </g>
        ),
      };
    case "scientist":
      return {
        front: (
          <g>
            <path
              d="M-28.5 4 L-33 -2 L-30 -7 L-35 -13 L-28.5 -16 C-28 -28 -16 -34 -2 -34 L2 -39 L6 -33.5 C18 -33 28 -25 28.8 -14 L34 -12 L30 -6 L33 1 L28.6 4 C27 -4 24 -9 18 -12 C8 -9.4 -8 -9.4 -18 -12 C-23 -9 -26.5 -4 -28.5 4 Z"
              {...soft(color)}
            />
            <path d="M-28 -19 C-18 -22 18 -22 28 -19" stroke={shade(CLOTH.goggles, -0.45)} strokeWidth={3} fill="none" />
            {[-9.5, 9.5].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy={-21} r={7} fill={CLOTH.goggles} stroke={shade(CLOTH.goggles, -0.45)} strokeWidth={2.2} />
                <path d={`M${cx - 3.4} -23 Q${cx - 1} -26 ${cx + 2.4} -25.4`} stroke={GLINT} strokeWidth={1.4} fill="none" strokeLinecap="round" opacity={0.75} />
              </g>
            ))}
          </g>
        ),
      };
    case "scholar":
      return {
        back: (
          <g fill={color}>
            {[
              [-27, -8, 6.4],
              [-30, 1, 7],
              [-27, 10, 6.4],
              [-22, -16, 5.4],
              [27.4, -4, 5.6],
              [28.6, 4.6, 6],
              [25.6, 11.6, 5.2],
            ].map(([cx, cy, r]) => (
              <circle key={`${cx},${cy}`} cx={cx} cy={cy} r={r} />
            ))}
          </g>
        ),
        front: (
          <g>
            <path d="M-12 -27 C-6 -31 6 -31 12 -27" stroke={shade(color, 0.3)} strokeWidth={0} fill="none" />
            <path
              d="M-22 6 C-25.5 20 -20.5 38 -10.5 48 C-6.5 53 -2.5 56 0 57.4 C2.5 56 6.5 53 10.5 48 C20.5 38 25.5 20 22 6 C18.5 15.6 12.5 20.4 6 19.4 C3 21.4 -3 21.4 -6 19.4 C-12.5 20.4 -18.5 15.6 -22 6 Z"
              fill={color}
            />
            <path d="M-12 30 q4 -4 8 0 q4 -4 8 0 M-8 42 q4 -4 8 0 q4 -4 8 0 M-14 20 q3 -3 6 0" stroke={dark} strokeWidth={1.3} fill="none" strokeLinecap="round" opacity={0.5} />
            <path d="M-9.4 11.8 C-6.2 8.6 -2 9 0 10.6 C2 9 6.2 8.6 9.4 11.8 C6.2 13.6 2.6 13.4 0 12.4 C-2.6 13.4 -6.2 13.6 -9.4 11.8 Z" fill={color} />
          </g>
        ),
      };
    case "seonbi":
      return {
        front: (
          <g>
            <path d="M-27.6 4 C-28.6 -4 -27.4 -11 -24.5 -15 L24.5 -15 C27.4 -11 28.6 -4 28 4 C26.6 -3 24.6 -7.6 21 -10.4 L-21 -10.4 C-24.6 -7.6 -26.6 -3 -27.6 4 Z" {...soft(HAIR.black)} />
            {/* 갓: 넓은 양태(챙)와 높은 대우(모자집) */}
            <ellipse cx={0} cy={-21} rx={46} ry={6.6} fill={CLOTH.gat} opacity={0.82} />
            <path d="M-14.5 -21 L-13 -50 C-7 -53.5 7 -53.5 13 -50 L14.5 -21 C8 -18.6 -8 -18.6 -14.5 -21 Z" fill={CLOTH.gat} />
            <path d="M-14.6 -25.5 C-8 -23 8 -23 14.6 -25.5" stroke={shade(CLOTH.gat, 0.35)} strokeWidth={2} fill="none" />
            {/* 갓끈 */}
            <path d="M-17 -18 C-23 -2 -21 14 -8 26 M17 -18 C23 -2 21 14 8 26" stroke={CLOTH.gat} strokeWidth={1.4} fill="none" strokeLinecap="round" />
            {/* 수염 */}
            <path d="M-8.6 10.4 C-5.4 8.8 -2 9 0 10.6 C2 9 5.4 8.8 8.6 10.4" stroke={HAIR.black} strokeWidth={1.8} fill="none" strokeLinecap="round" />
            <path d="M-3.6 25 C-3 30 -1.4 34 0 36.6 C1.4 34 3 30 3.6 25 Z" fill={HAIR.black} />
          </g>
        ),
      };
  }
}
