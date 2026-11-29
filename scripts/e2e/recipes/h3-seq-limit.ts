// 고3 수열의 극한 묶음(수열의 극한, 등비수열의 극한, 급수와 등비급수)의 퍼즐 조작.
// 키 = "<레슨 id> <c:도전 id | s:단계id.블록번호>". 조작은 실제 마우스·키보드로만 한다.
import type { Ctx, Recipe } from "../recipes";

/* eslint-disable @typescript-eslint/no-explicit-any */

/** 슬라이더에 초점을 두고 pred가 참이 될 때까지 한 방향키를 누른다 */
async function pressUntil(c: Ctx, name: string, key: string, pred: (s: any) => boolean, max = 80) {
  const sl = c.slider(name);
  await sl.focus();
  await c.until(pred, () => c.press(sl, key), max);
}

const R: Record<string, Recipe> = {
  /* ── 수열의 극한: 문지기 N을 화살표로 옮긴다 ── */
  "h3-sequence-limit s:band.2": (c) => c.setSlider(c.slider("문지기 N"), 34),
  "h3-sequence-limit c:gate-ratio": async (c) => {
    // 마우스로 문지기를 오른쪽으로 조금 끈 뒤, 키보드로 맞춘다
    const gate = c.slider("문지기 N");
    await c.dragBy(gate, 60, 0);
    await c.setSlider(gate, 15);
  },

  /* ── 등비수열의 극한 ── */
  "h3-geometric-sequence-limit c:zigzag-zero": (c) => pressUntil(c, "공비 r", "ArrowLeft", (s) => s.kind === "zero" && s.r < 0),
  "h3-geometric-sequence-limit c:largest-x": (c) => c.setSlider(c.slider("x"), 3),

  /* ── 급수 ── */
  "h3-series c:cup-099": (c) => c.setSlider(c.slider("더한 항의 개수 n"), 7),
  "h3-series c:sum-three": (c) => pressUntil(c, "공비 r", "ArrowRight", (s) => Math.abs(s.r - 2 / 3) < 1e-9, 10),
};

export default R;
