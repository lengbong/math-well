/**
 * 움직이는 그림(anim) kit. 장면 모듈(src/anims/<이름>.tsx)은 이것만 import한다.
 * 쓰는 법은 docs/VISUALS.md.
 */
export { AnimBlock } from "./AnimBlock";
export { AnimStill } from "./AnimStill";
export { useAnimModule, animSize, stillTime } from "./load";
