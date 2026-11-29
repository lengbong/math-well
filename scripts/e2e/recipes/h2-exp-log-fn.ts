// 고2 지수함수·로그함수 묶음(지수함수와 그 그래프, 로그함수와 그 그래프, 지수·로그 방정식과 부등식)의 퍼즐 조작.
// 키 = "<레슨 id> <c:도전 id | s:단계id.블록번호>". 조작은 실제 마우스·키보드로만 한다.
import type { Ctx, Recipe } from "../recipes";

/** Segmented의 한 칸을 마우스로 누르기 */
const pick = (c: Ctx, group: string, name: string) =>
  c.card.getByRole("radiogroup", { name: group }).getByRole("radio", { name }).click();

const R: Record<string, Recipe> = {
  /* ── 지수함수와 그 그래프 ── */
  "h2-exponential-function c:hit-nine": (c) => pick(c, "밑 a", "밑 3"),
  "h2-exponential-function c:move-to-rings": async (c) => {
    await c.setSlider(c.slider("m"), 1);
    await c.setSlider(c.slider("n"), -1);
  },

  /* ── 로그함수와 그 그래프 ── */
  "h2-log-function c:mirror-eight": (c) => c.setSlider(c.slider("지수함수 위의 점 P"), 3),
  "h2-log-function c:shift-to-rings": async (c) => {
    await c.setSlider(c.slider("m"), -2);
    await c.setSlider(c.slider("n"), 1);
  },

  /* ── 지수·로그 방정식과 부등식 ── */
  "h2-exp-log-equation s:log-inequality.0": async (c) => {
    await c.setSlider(c.slider("해의 경계점"), 9);
    await pick(c, "칠할 쪽", "◆보다 왼쪽");
  },
  "h2-exp-log-equation c:paint-above-eight": (c) => c.setSlider(c.slider("해의 경계점"), 3),
  "h2-exp-log-equation c:paint-half-power": async (c) => {
    await c.setSlider(c.slider("해의 경계점"), -2);
    await pick(c, "칠할 쪽", "◆보다 오른쪽");
  },
};

export default R;
