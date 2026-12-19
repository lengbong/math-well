import { WELL_PALETTE } from "./wellPalette";

const glow = (ring: number, blur: number, spread: number) =>
  `0 0 0 ${ring}px ${WELL_PALETTE.lampRing}, 0 0 ${blur}px ${spread}px ${WELL_PALETTE.lamp}`;

/**
 * "내 자리로"를 눌렀을 때: 칩에 초점을 주고(이어서 Enter로 열 수 있게) 헤드램프 빛을 잠깐 키워 눈에 띄게 한다.
 * 움직임 줄이기를 켠 때는 깜빡이지 않고 키운 빛을 잠깐 그대로 둔다.
 */
export function spotlight(el: HTMLElement) {
  el.focus({ preventScroll: true });
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = glow(3, 18, 4);
  const big = glow(7, 30, 12);
  const frames = still ? [big, big] : [small, big, small, big, small];
  el.animate?.(
    frames.map((boxShadow) => ({ boxShadow })),
    { duration: 1800, easing: "ease-in-out" },
  );
}
