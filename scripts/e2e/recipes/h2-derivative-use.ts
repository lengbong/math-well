// 고2 도함수의 활용(접선·평균값 정리, 증가·감소와 극값, 도함수의 활용) 퍼즐의 조작 목록.
// 키 = "<레슨 id> <c:도전 id | s:단계id.블록번호>".
import type { Ctx, Recipe } from "../recipes";

/** 증감표 칸: 이름(앞부분)으로 찾은 단추를 times번 누른다 */
async function tap(c: Ctx, prefix: string, times: number) {
  const esc = prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  for (let i = 0; i < times; i++) {
    await c.card.getByRole("button", { name: new RegExp(`^${esc}`) }).first().click();
    await c.wait(40);
  }
}

/** 증감표 채우기. signs: "+"(1번) / "-"(2번), arrows: up(1번) / down(2번), kinds: max(1) / min(2) / none(3) */
async function fillTable(c: Ctx, intervals: string[], points: string[], signs: string[], kinds: string[]) {
  for (let i = 0; i < intervals.length; i++) {
    await tap(c, `${intervals[i]}에서 f′(x)의 부호`, signs[i] === "+" ? 1 : 2);
    await tap(c, `${intervals[i]}에서 f(x)`, signs[i] === "+" ? 1 : 2);
  }
  for (let j = 0; j < points.length; j++) {
    await tap(c, `x = ${points[j]}에서`, kinds[j] === "max" ? 1 : kinds[j] === "min" ? 2 : 3);
  }
}

const R: Record<string, Recipe> = {
  // 접선: y = x² − 2x에서 기울기 2 → 접점 x = 2 (처음 0). 마우스로 조금 끈 뒤 키보드로 맞춘다
  "h2-tangent-line s:given-slope.1": async (c) => {
    await c.dragBy(c.slider("접점"), 30, 0);
    await c.setSlider(c.slider("접점"), 2);
  },
  // 평균값 정리: y = x³, [−1, 2] → c = 1
  "h2-tangent-line s:mean-value.1": (c) => c.setSlider(c.slider("점 c"), 1),
  // 점 P(1, −3)를 지나는 접선 → 접점 x = 3 (또는 −1)
  "h2-tangent-line c:through-p": (c) => c.setSlider(c.slider("접점"), 3),

  // 증감표: f = 2x³ − 3x² − 12x, f′ = 6(x + 1)(x − 2)
  "h2-monotonic-extrema s:sign-table.1": (c) =>
    fillTable(c, ["x < −1", "−1 < x < 2", "x > 2"], ["−1", "2"], ["+", "-", "+"], ["max", "min"]),
  // 골짜기: x³ − 3x의 극소 x = 1 (처음 −2)
  "h2-monotonic-extrema c:stand-in-valley": (c) => c.setSlider(c.slider("걷는 사람"), 1),
  // 증감표: f = −x³ + 3x², f′ = −3x(x − 2)
  "h2-monotonic-extrema c:table-negative-cubic": (c) =>
    fillTable(c, ["x < 0", "0 < x < 2", "x > 2"], ["0", "2"], ["-", "+", "-"], ["min", "max"]),

  // 실근 2개: 가로선 k = 2 (처음 0)
  "h2-derivative-application c:two-roots": (c) => c.setSlider(c.slider("가로선의 높이"), 2, { vertical: true }),
  // 두 번째로 방향을 바꾸는 순간 t = 3
  "h2-derivative-application c:second-turn": (c) => c.setSlider(c.slider("시각 t"), 3),
};

export default R;
