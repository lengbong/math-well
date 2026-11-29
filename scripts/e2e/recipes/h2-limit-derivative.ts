// 고2 극한·미분 묶음(함수의 극한, 연속, 평균변화율, 미분계수, 도함수)의 퍼즐 조작.
// 키 = "<레슨 id> <c:도전 id | s:단계id.블록번호>". 조작은 실제 마우스·키보드로만 한다.
import type { Recipe } from "../recipes";

const R: Record<string, Recipe> = {
  /* ── 함수의 극한 ── */
  "h2-function-limit c:plug-the-hole": async (c) => {
    await c.setSlider(c.slider("다가가기"), 4);
    await c.setSlider(c.slider("메우기 점의 높이"), 5);
  },

  /* ── 함수의 연속 ── */
  "h2-continuity c:join-slope": async (c) => {
    await c.setSlider(c.slider("k"), 3);
    await c.setSlider(c.slider("펜으로 그리기"), 100);
  },
  "h2-continuity c:trap-root": async (c) => {
    // [0, 1] → f(0.5) < 0 이라 오른쪽 → f(0.75) > 0 이라 왼쪽 → f(0.625) < 0 이라 오른쪽
    await c.click("오른쪽 반 고르기");
    await c.click("왼쪽 반 고르기");
    await c.click("오른쪽 반 고르기");
  },

  /* ── 평균변화율 ── */
  "h2-average-rate c:move-b": (c) => c.setSlider(c.slider("점 B"), 4),
  "h2-average-rate c:one-second": (c) => c.setSlider(c.slider("점 A"), 2),

  /* ── 미분계수 ── */
  "h2-derivative-coefficient c:match-ruler": async (c) => {
    await c.card.getByRole("radiogroup", { name: "확대 배율" }).getByRole("radio", { name: "×16" }).click();
    await c.setSlider(c.slider("분홍 자의 기울기"), 3);
  },

  /* ── 도함수 ── */
  "h2-derivative c:fit-derivative": async (c) => {
    await c.setSlider(c.slider("곡선 위의 점 P"), 1);
    await c.setSlider(c.slider("c"), 3);
    await c.setSlider(c.slider("n"), 2);
    await c.setSlider(c.slider("d"), -3);
  },
};

export default R;
