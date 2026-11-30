// 중1 다듬기에서 조작이 바뀐 퍼즐(같은 키로 recipes.ts의 것을 덮어쓴다).
import type { Recipe } from "../recipes";

const R: Record<string, Recipe> = {
  // 소인수 벤 다이어그램: 조절 이름이 "A"/"B"에서 "왼쪽 수"/"오른쪽 수"로 바뀌었다
  "m1-gcd-lcm c:find-b": async (c) => {
    const g = c.card.getByRole("group", { name: "오른쪽 수", exact: true }).first();
    await c.until(
      (s) => s.B === 18,
      async () => {
        const now = (await c.state()).B;
        await g.getByRole("button", { name: now < 18 ? "늘리기" : "줄이기" }).click();
      },
      80,
    );
    // 12 = 2·2·3, 18 = 2·3·3: 짝지을 수 있는 2와 3을 하나씩 가운데로
    for (const q of [2, 3]) await c.card.getByRole("button", { name: new RegExp(`의 소인수 ${q}, 눌러서 짝짓기$`) }).first().click();
  },
};
export default R;
