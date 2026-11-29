// 고1 집합과 명제 묶음 퍼즐의 조작 목록(키 = "<레슨 id> <c:도전 id | s:단계id.블록번호>").
/* eslint-disable @typescript-eslint/no-explicit-any */
// 구슬·칸은 마우스로 누르고, 조건은 라디오 단추를 누르고, 막대 끝점은 키보드(←/→ 한 번 = 한 칸)로 옮긴다.
import type { Ctx, Recipe } from "../recipes";

/** 집합 주머니의 구슬(이름 앞부분 "구슬 x,")을 차례로 누른다 */
async function tapBeads(c: Ctx, xs: (number | string)[]) {
  for (const x of xs) {
    await c.card.getByRole("button", { name: new RegExp(`^구슬 ${x}, `) }).click();
    await c.wait(60);
  }
}
/** 벤 다이어그램 칠하기: 아래 HTML 단추(글자)로 칸을 누른다(그림 속 같은 이름의 칸과 겹치지 않게) */
async function paint(c: Ctx, labels: string[]) {
  for (const l of labels) {
    await c.card.locator("button", { hasText: l }).first().click();
    await c.wait(60);
  }
}
/** 조건 고르기(라디오 그룹 이름 → 보기) */
const pick = (c: Ctx, group: string, option: string) => c.card.getByRole("radiogroup", { name: group }).getByRole("radio", { name: option }).click();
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
  // 집합: 12 이하의 소수 2, 3, 5, 7, 11을 주머니에
  "h1-set c:prime-bag": (c) => tapBeads(c, [2, 3, 5, 7, 11]),
  // 집합: A = 4의 배수 ⊂ B = 2의 배수(진부분집합)
  "h1-set c:proper-subset": (c) => pick(c, "집합 B의 조건", "2의 배수"),

  // 집합의 연산: Aᶜ ∪ Bᶜ = 겹친 칸만 빼고 모두
  "h1-set-operations s:difference.6": (c) => paint(c, ["A에만 있는 칸", "B에만 있는 칸", "두 원 바깥 칸"]),
  // A ∩ B = 겹친 칸
  "h1-set-operations c:paint-intersection": (c) => paint(c, ["A와 B가 겹친 칸"]),
  // (A ∪ B) ∩ Bᶜ = A − B
  "h1-set-operations c:paint-expression": (c) => paint(c, ["A에만 있는 칸"]),

  // 명제: p = 6의 배수 → q = 3의 배수
  "h1-proposition c:make-true": (c) => pick(c, "조건 q", "3의 배수"),
  // p: a ≤ x ≤ b 를 [0, 5] → [2, 3] (q: 1 < x < 4)
  "h1-proposition c:fit-bar": async (c) => {
    await c.setSlider(c.slider("p의 왼쪽 끝"), 2);
    await c.setSlider(c.slider("p의 오른쪽 끝"), 3);
  },

  // 필요충분조건: q를 [0, 4] → [−1, 2] (p: −1 ≤ x ≤ 2)
  "h1-necessary-sufficient s:iff.2": async (c) => {
    await c.setSlider(c.slider("q의 왼쪽 끝"), -1);
    await c.setSlider(c.slider("q의 오른쪽 끝"), 2);
  },
  // 필요조건이지만 충분조건 아님: p를 [0, 2] → [−2, 5] (q: −1 ≤ x ≤ 4)
  "h1-necessary-sufficient c:make-necessary": async (c) => {
    await c.setSlider(c.slider("p의 오른쪽 끝"), 5);
    await c.setSlider(c.slider("p의 왼쪽 끝"), -2);
  },

  // 귀류법 실험: a = 7, b = 5 (49와 50)
  "h1-proof s:contradiction.5": async (c) => {
    await stepTo(c, "b", (s) => s.b, 5);
    await stepTo(c, "a", (s) => s.a, 7);
  },
  // 바람개비: a = 3, b = 1 → ab = 3, 구멍 4
  "h1-proof c:hole-four": async (c) => {
    await c.setSlider(c.slider("a"), 3);
    await c.setSlider(c.slider("b"), 1);
  },
};
export default R;
