import type { Ctx, Recipe } from "../recipes";

/* eslint-disable @typescript-eslint/no-explicit-any */
/** 키보드로 DragPoint를 state에서 읽은 (x, y)까지 옮긴다 */
async function moveTo(c: Ctx, name: string, read: (s: any) => [number, number], tx: number, ty: number) {
  const loc = c.slider(name);
  for (let i = 0; i < 80; i++) {
    const [x, y] = read(await c.state());
    if (Math.abs(x - tx) < 1e-9 && Math.abs(y - ty) < 1e-9) return;
    const key = Math.abs(x - tx) > 1e-9 ? (x < tx ? "ArrowRight" : "ArrowLeft") : y < ty ? "ArrowUp" : "ArrowDown";
    await c.press(loc, key);
  }
  throw new Error(`(${tx}, ${ty})로 못 옮김`);
}

const R: Record<string, Recipe> = {
  // 합동: 뒤집고 돌려서 포개기
  "m1-triangle-congruence s:congruence.6": async (c) => {
    await c.click("좌우로 뒤집기");
    await c.until(
      (s) => s.rot === 0,
      () => c.click("시계 방향으로 30도 돌리기"),
      12,
    );
    await moveTo(c, "움직이는 삼각형 DEF의 손잡이", (s) => s.at, -5, 1);
  },
};
export default R;
