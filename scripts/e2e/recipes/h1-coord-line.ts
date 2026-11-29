// 고1 평면좌표·직선의 방정식 묶음 퍼즐의 조작 목록(키 = "<레슨 id> <c:도전 id | s:단계id.블록번호>").
/* eslint-disable @typescript-eslint/no-explicit-any */
// 끌 수 있는 점은 키보드(화살표 한 번 = 격자 한 칸), 칸 수는 마우스로 Stepper 단추를 누른다.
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

const R: Record<string, Recipe> = {
  // 두 점 사이의 거리: x축 위의 P를 (0, 0) → (2, 0)
  "h1-distance-points s:equidistant.0": (c) => walkTo(c, c.slider("x축 위의 점 P"), (s) => s.P, 2, 0),
  // A(1, 1) 고정, B(6, 3) → (5, 4): 가로 4·세로 3
  "h1-distance-points c:make-five": (c) => walkTo(c, c.slider("점 B"), (s) => s.B, 5, 4),

  // 내분점: 무게중심이 (2, 1)이 되게 C(1, 4) → (4, 4)
  "h1-section-point s:centroid.3": (c) => walkTo(c, c.slider("꼭짓점 C"), (s) => s.C, 4, 4),
  // 별 (0, 2) = A(−2, 1), B(4, 4)의 1 : 2 내분점 → n을 마우스로 한 번 늘린다
  "h1-section-point c:hit-star": (c) => c.card.getByRole("group", { name: "B 쪽 칸 수 n" }).getByRole("button", { name: "늘리기" }).click(),

  // 직선의 방정식: A를 (0, 2)로, 기울기 −2 → y = −2x + 2가 두 별을 지난다
  "h1-line-equation c:two-stars": async (c) => {
    await walkTo(c, c.slider("점 A"), (s) => s.A, 0, 2);
    await c.setSlider(c.slider("기울기 m"), -2);
  },

  // 평행과 수직: l₂ 계단 (1, 2) → (−2, 3). 손잡이는 A2(3, −2) + d2 → (1, 1)
  "h1-parallel-perpendicular s:rotate.0": (c) => walkTo(c, c.slider("l₂의 계단 손잡이"), (s) => [s.A2[0] + s.d2[0], s.A2[1] + s.d2[1]], 1, 1),
  // l₂의 점을 별 (2, 3)으로 옮기고, 계단을 (1, 2)로(손잡이 (3, 5))
  "h1-parallel-perpendicular c:parallel-star": async (c) => {
    await walkTo(c, c.slider("직선 l₂가 지나는 점"), (s) => s.A2, 2, 3);
    await walkTo(c, c.slider("l₂의 계단 손잡이"), (s) => [s.A2[0] + s.d2[0], s.A2[1] + s.d2[1]], 3, 5);
  },

  // 점과 직선 사이의 거리: P(5, 4) → (2, 4) (값 10, 거리 2)
  "h1-point-line-distance s:bands.0": (c) => walkTo(c, c.slider("점 P"), (s) => s.P, 2, 4),
  // P(5, 4) → (−1, 0) (값 −15, 원점 쪽 거리 3)
  "h1-point-line-distance c:band-three": (c) => walkTo(c, c.slider("점 P"), (s) => s.P, -1, 0),
};

export default R;
