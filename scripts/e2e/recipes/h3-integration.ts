// 고3 적분법 묶음(여러 가지 함수의 적분, 치환적분법, 부분적분법)의 퍼즐 조작.
// 키 = "<레슨 id> <c:도전 id | s:단계id.블록번호>". 조작은 실제 마우스·키보드로만 한다.
import type { Recipe } from "../recipes";

const R: Record<string, Recipe> = {
  /* ── 여러 가지 함수의 적분: 기울기 지도 ── */
  "h3-integration-techniques c:pass-ring": (c) => c.setSlider(c.slider("C"), 2),
  "h3-integration-techniques c:sin-path": async (c) => {
    await c.card.getByRole("radiogroup", { name: "길 후보" }).getByRole("radio", { name: "-cos x" }).click();
    await c.setSlider(c.slider("C"), 1.5);
  },

  /* ── 치환적분법: 조각 고르기 ── */
  "h3-substitution s:find-inner.0": (c) => c.card.getByRole("button", { name: "t로 놓기: 괄호 속 x²+1" }).click(),
  "h3-substitution c:pick-cos": (c) => c.card.getByRole("button", { name: "t로 놓기: cos 속 x²" }).click(),

  /* ── 부분적분법: 사각형 나누기 ── */
  "h3-by-parts c:green-one": (c) => c.setSlider(c.slider("b"), 1),
};

export default R;
