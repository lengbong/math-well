// 고3 벡터 묶음 퍼즐의 조작 목록(키 = "<레슨 id> <c:도전 id | s:단계id.블록번호>").
/* eslint-disable @typescript-eslint/no-explicit-any */
// 끌 수 있는 점은 키보드(화살표 한 번 = 격자 한 칸), 성분 칸(Stepper)은 마우스로 −/+ 단추를 누른다.
import type { Ctx, Locator, Recipe } from "../recipes";

/** 위젯 상태에서 읽은 점을 화살표로 (tx, ty)까지 옮긴다(가로 먼저, 그다음 세로). */
async function walkTo(c: Ctx, loc: Locator, read: (s: any) => [number, number], tx: number, ty: number) {
  await c.until(
    (s) => {
      const [x, y] = read(s);
      return Math.abs(x - tx) < 1e-9 && Math.abs(y - ty) < 1e-9;
    },
    async () => {
      const [x, y] = read(await c.state());
      const key = Math.abs(x - tx) > 1e-9 ? (x < tx ? "ArrowRight" : "ArrowLeft") : y < ty ? "ArrowUp" : "ArrowDown";
      await c.press(loc, key);
    },
    40,
  );
}

/** 이름이 name인 Stepper의 −/+를 마우스로 눌러 read(state)가 value가 되게 */
async function stepTo(c: Ctx, name: string, read: (s: any) => number, value: number) {
  const g = c.card.getByRole("group", { name, exact: true }).first();
  await c.until(
    (s) => read(s) === value,
    async () => {
      const now = read(await c.state());
      await g.getByRole("button", { name: now < value ? "늘리기" : "줄이기" }).click();
    },
    20,
  );
}

const R: Record<string, Recipe> = {
  // 벡터의 뜻과 연산
  "h3-vector s:combo.2": (c) => stepTo(c, "파란 화살표 a를 몇 번(m)", (s) => s.m, 2),
  "h3-vector c:warmup-star": (c) => walkTo(c, c.slider("주황 화살표 b의 끝점"), (s) => s.end, 1, 4),
  "h3-vector c:combo-star": (c) => stepTo(c, "주황 화살표 b를 몇 번(n)", (s) => s.n, 3),

  // 위치벡터와 성분
  "h3-vector-components c:make-five": (c) => walkTo(c, c.slider("점 P"), (s) => s.P, 3, 4),
  "h3-vector-components c:boss-space-three": async (c) => {
    await stepTo(c, "x성분", (s) => s.P[0], 1);
    await stepTo(c, "y성분", (s) => s.P[1], 2);
  },

  // 내적
  "h3-dot-product s:perpendicular.2": (c) => walkTo(c, c.slider("주황 화살표 b의 끝점"), (s) => s.b, 1, -2),
  "h3-dot-product c:minus-six": (c) => walkTo(c, c.slider("주황 화살표 b의 끝점"), (s) => s.b, -2, 3),

  // 직선의 방정식
  "h3-vector-line s:normal.3": (c) => walkTo(c, c.slider("점 P"), (s) => s.P, 1, 0),
  "h3-vector-line c:warmup-walk": (c) => c.setSlider(c.slider("걸음 수 t"), 2),
  "h3-vector-line c:aim-star": (c) => walkTo(c, c.slider("방향벡터 u의 끝점"), (s) => [s.A[0] + s.u[0], s.A[1] + s.u[1]], 1, 3),
  "h3-vector-line c:boss-two-stars": (c) => walkTo(c, c.slider("법선벡터 n의 끝점"), (s) => [s.A[0] + s.n[0], s.A[1] + s.n[1]], 0, -1),

  // 평면과 구의 방정식
  "h3-vector-plane-sphere s:tangent.2": async (c) => {
    await stepTo(c, "n의 x성분", (s) => s.n[0], 1);
    await stepTo(c, "n의 y성분", (s) => s.n[1], 2);
    await stepTo(c, "n의 z성분", (s) => s.n[2], 2);
  },
  "h3-vector-plane-sphere c:tilt-plane": async (c) => {
    await stepTo(c, "n의 x성분", (s) => s.n[0], 1);
    await stepTo(c, "n의 y성분", (s) => s.n[1], 1);
    await stepTo(c, "n의 z성분", (s) => s.n[2], -1);
  },
  "h3-vector-plane-sphere c:sphere-star": (c) => c.setSlider(c.slider("반지름 r"), 3),
};

export default R;
