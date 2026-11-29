// 고3 여러 가지 미분법·도함수의 활용 묶음(몫·합성함수, 매개변수·음함수·역함수, 이계도함수, 그래프와 활용)의 퍼즐 조작.
// 키 = "<레슨 id> <c:도전 id | s:단계id.블록번호>". 조작은 실제 마우스·키보드로만 한다.
import type { Ctx, Recipe } from "../recipes";

/** H3DiffMethodShapeBuilder: i번째 구간의 조각을 누른다 */
async function pick(c: Ctx, i: number, name: string) {
  await c.card.getByRole("radiogroup", { name: `${i}번째 구간` }).getByRole("radio", { name }).click();
  await c.wait(40);
}

const R: Record<string, Recipe> = {
  /* ── 몫의 미분법과 합성함수의 미분법 ── */
  "h3-quotient-chain-rule c:find-32": (c) => c.setSlider(c.slider("x"), 2),
  "h3-quotient-chain-rule c:still-height": (c) => c.setSlider(c.slider("x"), 1),

  /* ── 매개변수·음함수·역함수의 미분법 ── */
  "h3-implicit-parametric c:find-three-quarters": async (c) => {
    const pt = c.slider("곡선 위의 점 P");
    await c.until(
      (s) => s.slope !== null && Math.abs(s.slope - 0.75) < 1e-9,
      () => c.press(pt, "ArrowRight"),
      80,
    );
  },
  "h3-implicit-parametric c:mirror-quarter": (c) => c.setSlider(c.slider("점 P의 x좌표"), 1),

  /* ── 이계도함수와 오목·볼록 ── */
  "h3-second-derivative c:find-inflection": (c) => c.setSlider(c.slider("점 P의 x좌표"), 2),

  /* ── 여러 가지 함수의 그래프와 활용 ── */
  "h3-graph-application c:build-lnx": async (c) => {
    await pick(c, 1, "증가하며 위로 볼록");
    await pick(c, 2, "감소하며 위로 볼록");
    await pick(c, 3, "감소하며 아래로 볼록");
  },
};

export default R;
