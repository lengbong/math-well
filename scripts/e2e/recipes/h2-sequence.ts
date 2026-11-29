// 고2 수열 묶음(등차수열, 등비수열, Σ, 수학적 귀납법)의 퍼즐 조작.
// 키 = "<레슨 id> <c:도전 id | s:단계id.블록번호>". 조작은 실제 마우스·키보드로만 한다.
import type { Ctx, Recipe } from "../recipes";

/* eslint-disable @typescript-eslint/no-explicit-any */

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

/** Segmented(라디오)에서 하나 고르기 */
const pick = (c: Ctx, group: string, option: string) => c.card.getByRole("radiogroup", { name: group }).getByRole("radio", { name: option, exact: true }).click();

/** 도미노 사이 칸(k와 k+1 사이)을 눌러 간격 바꾸기 */
const gap = (c: Ctx, k: number) => c.card.getByRole("button", { name: new RegExp(`^(P\\()?${k}\\)?[과와] (P\\()?${k + 1}\\)? 사이`) }).first().click();

const R: Record<string, Recipe> = {
  /* ── 등차수열 ── */
  "h2-arithmetic-sequence s:common-difference.0": (c) => stepTo(c, "공차", (s) => s.d, 3),
  "h2-arithmetic-sequence c:sum-hundred": async (c) => {
    await stepTo(c, "첫째항", (s) => s.a, 2);
    await stepTo(c, "공차", (s) => s.d, 3);
  },

  /* ── 등비수열 ── */
  "h2-geometric-sequence s:general-term.0": (c) => pick(c, "공비", "2"),
  "h2-geometric-sequence c:third-and-fifth": async (c) => {
    await pick(c, "공비", "3");
    await stepTo(c, "첫째항", (s) => s.a, 2);
  },

  /* ── Σ ── */
  "h2-sigma s:sum-k.0": (c) => stepTo(c, "끝 번호", (s) => s.n, 10),
  "h2-sigma s:telescope.0": (c) => stepTo(c, "붙인 조각 수", (s) => s.n, 9),
  "h2-sigma c:make-forty": async (c) => {
    await stepTo(c, "k의 계수", (s) => s.p, 2);
    await stepTo(c, "더하는 수", (s) => s.q, 2);
  },

  /* ── 귀납적 정의와 수학적 귀납법 ── */
  "h2-induction s:domino.0": async (c) => {
    await gap(c, 4);
    await c.click("첫 도미노 밀기");
  },
  "h2-induction s:start-elsewhere.0": (c) => c.card.getByRole("button", { name: /^P\(5\) 도미노/ }).first().click(),
  "h2-induction c:find-first": async (c) => {
    await stepTo(c, "첫째항", (s) => s.a1, 3);
    await c.until((s) => s.count >= 5, () => c.click("다음 항 만들기"), 8);
  },
  "h2-induction c:stop-at-five": async (c) => {
    await gap(c, 5);
    await c.click(/첫 도미노 P\(1\) 밀기/);
  },
};

export default R;
