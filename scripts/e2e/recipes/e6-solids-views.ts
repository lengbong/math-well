import type { Ctx, Recipe } from "../recipes";

/** E6SolidSightLine: '위에서 본 자리' 칸을 마우스로 눌러 heights가 target이 되게('쌓기' 상태로 누르기만) */
async function sightBuild(c: Ctx, target: number[][]) {
  const cells = c.card.getByRole("group", { name: "위에서 본 자리" }).getByRole("button");
  const cols = target[0].length;
  for (let r = 0; r < target.length; r++)
    for (let col = 0; col < cols; col++)
      await c.until(
        (s) => s.heights[r][col] >= target[r][col],
        () => cells.nth(r * cols + col).click(),
        5,
      );
}

const R: Record<string, Recipe> = {
  "e6-solid-views s:tallest-hides.3": (c) =>
    sightBuild(c, [
      [3, 1, 2],
      [3, 1, 2],
      [3, 1, 2],
    ]),
};
export default R;
