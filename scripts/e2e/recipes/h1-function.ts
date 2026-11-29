// 고1 함수 묶음(함수와 일대일대응, 합성함수, 역함수, 유리함수, 무리함수)의 퍼즐 조작.
// 키 = "<레슨 id> <c:도전 id | s:단계id.블록번호>". 조작은 실제 마우스·키보드로만 한다.
import type { Ctx, Recipe } from "../recipes";

/* eslint-disable @typescript-eslint/no-explicit-any */
const esc = (s: string | number) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** FuncArrowMapper: 첫째 집합의 원소를 누르고 둘째 집합의 원소를 눌러 화살표 잇기(또는 지우기) */
async function link(c: Ctx, x: string | number, y: string | number, xs = "X", ys = "Y") {
  await c.card.getByRole("button", { name: new RegExp(`^${esc(xs)}의 원소 ${esc(x)}(,|$)`) }).first().click();
  await c.wait(40);
  await c.card.getByRole("button", { name: new RegExp(`^${esc(ys)}의 원소 ${esc(y)},`) }).first().click();
  await c.wait(40);
}

/** Stepper의 −/+를 마우스로 눌러 read(state)가 value가 되게 */
async function stepTo(c: Ctx, name: string, read: (s: any) => number, value: number) {
  const g = c.card.getByRole("group", { name, exact: true }).first();
  await c.until(
    (s) => read(s) === value,
    async () => {
      const now = read(await c.state());
      await g.getByRole("button", { name: now < value ? "늘리기" : "줄이기" }).click();
    },
    40,
  );
}

const R: Record<string, Recipe> = {
  /* ── 함수와 일대일대응 ── */
  "h1-function s:bijection.4": async (c) => {
    await link(c, 1, "c");
    await link(c, 2, "a");
    await link(c, 3, "b");
  },
  "h1-function c:range-five-six": async (c) => {
    await link(c, 1, 5);
    await link(c, 2, 6);
    await link(c, 3, 5);
  },
  "h1-function c:fill-the-box": async (c) => {
    await c.setSlider(c.slider("a"), 2);
    await c.setSlider(c.slider("b"), 1);
  },

  /* ── 합성함수 ── */
  "h1-composite-function c:make-thirteen": async (c) => {
    await c.click("⇄ 순서 바꾸기");
    await stepTo(c, "넣는 수 x", (s) => s.x, 5);
  },

  /* ── 역함수 ── */
  "h1-inverse-function s:undo-machine.0": async (c) => {
    await c.card.getByRole("radiogroup", { name: "1번째 계산" }).getByRole("radio", { name: "빼기" }).click();
    await c.card.getByRole("radiogroup", { name: "2번째 계산" }).getByRole("radio", { name: "나누기" }).click();
    await stepTo(c, "2번째 수", (s) => s.built[1].n, 2);
  },
  "h1-inverse-function c:mirror-meet": (c) => c.setSlider(c.slider("그래프 위의 점 P"), 3),
  "h1-inverse-function c:fix-one-arrow": async (c) => {
    await link(c, 2, "a"); // 2 → a 지우기(2는 고른 채로 남는다)
    await c.card.getByRole("button", { name: /^Y의 원소 b,/ }).first().click(); // 2 → b 잇기
    await c.wait(40);
    await c.card.getByRole("switch", { name: "화살표 뒤집기" }).click();
  },

  /* ── 유리함수 ── */
  "h1-rational-function c:pass-the-ring": async (c) => {
    const h = c.slider("점근선 교점 손잡이");
    await c.setSlider(h, 1);
    await c.press(h, "ArrowUp");
    await c.setSlider(c.slider("k"), 3);
  },
  "h1-rational-function c:telescope": (c) => stepTo(c, "모은 조각 수", (s) => s.n, 9),

  /* ── 무리함수 ── */
  "h1-irrational-function c:move-start": async (c) => {
    const h = c.slider("시작점 손잡이");
    await c.setSlider(h, 2);
    await c.press(h, "ArrowUp");
  },
  "h1-irrational-function c:left-down": async (c) => {
    await c.card.getByRole("radiogroup", { name: "뻗는 방향" }).getByRole("radio", { name: "왼쪽 아래로" }).click();
    const h = c.slider("시작점 손잡이");
    await c.setSlider(h, -1);
    await c.press(h, "ArrowUp", 3);
  },
};

export default R;
