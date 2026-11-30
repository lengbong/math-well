// 고2 확률과 통계: 이산확률변수, 이항분포, 정규분포, 모평균·모비율의 추정 퍼즐의 조작 목록.
// 학생처럼 마우스·키보드로 누른다(상태를 직접 바꾸지 않는다).
import type { Ctx, Recipe } from "../recipes";

/** 결과 카드를 골라 값 칸에 놓기 */
async function sortCards(c: Ctx, cards: { label: string; x: number }[], slot: (x: number) => string = (x) => `X=${x}`) {
  for (const { label, x } of cards) {
    await c.click(new RegExp(`^${label} 고르기`));
    await c.click(`${slot(x)} 칸에 놓기`);
  }
}
const count = (label: string) => [...label].filter((ch) => ch === "앞").length;

/** Stepper 그룹(이름 = ariaLabel)의 +/−를 times번 */
async function step(c: Ctx, group: string, dir: "늘리기" | "줄이기", times = 1) {
  const g = c.card.getByRole("group", { name: group, exact: true }).first();
  for (let i = 0; i < times; i++) await g.getByRole("button", { name: dir, exact: true }).click();
}

/** O·X 줄을 line(예: "OXOX")로 맞추고 모으기 */
async function collectLine(c: Ctx, line: string) {
  const now: string = (await c.state()).line;
  for (let i = 0; i < line.length; i++) {
    if (now[i] !== line[i]) await c.click(new RegExp(`^${i + 1}번째:`));
  }
  await c.waitState((s) => s.line === line);
  await c.click("이 줄 모으기");
}

const R: Record<string, Recipe> = {
  /* 이산확률변수와 확률분포 */
  "h2-random-variable s:attach-number.1": (c) =>
    sortCards(c, ["앞앞", "앞뒤", "뒤앞", "뒤뒤"].map((label) => ({ label, x: count(label) })), (x) => `앞면 ${x}개`),
  "h2-random-variable s:sum-is-one.1": (c) => step(c, "X=2의 블록 수", "늘리기", 3),
  "h2-random-variable s:balance-point.1": (c) => c.setSlider(c.slider("받침점"), 3),
  "h2-random-variable c:three-coins": (c) =>
    sortCards(c, ["앞앞앞", "앞앞뒤", "앞뒤앞", "뒤앞앞", "앞뒤뒤", "뒤앞뒤", "뒤뒤앞", "뒤뒤뒤"].map((label) => ({ label, x: count(label) }))),
  "h2-random-variable c:fixed-fulcrum": async (c) => {
    // [4,2,2,1,1] → [1,2,4,2,1]
    await step(c, "X=2의 블록 수", "늘리기", 2);
    await step(c, "X=3의 블록 수", "늘리기", 1);
    await step(c, "X=0의 블록 수", "줄이기", 3);
  },

  /* 이항분포 */
  "h2-binomial-distribution s:collect-lines.1": async (c) => {
    for (const line of ["OOXX", "OXOX", "OXXO", "XOOX", "XOXO", "XXOO"]) await collectLine(c, line);
  },
  "h2-binomial-distribution s:mean-np.1": (c) => c.setSlider(c.slider("시행 횟수 n"), 20),
  "h2-binomial-distribution c:find-n-p": async (c) => {
    await c.setSlider(c.slider("시행 횟수 n"), 20);
    await c.setSlider(c.slider("성공 확률 p"), 0.3);
  },

  /* 정규분포 */
  "h2-normal-distribution s:m-and-sigma.1": async (c) => {
    await c.setSlider(c.slider("평균 m"), 65);
    await c.setSlider(c.slider("표준편차 σ"), 8);
  },
  "h2-normal-distribution s:sigma-steps.1": async (c) => {
    await c.setSlider(c.slider("구간의 왼쪽 끝"), 165);
    await c.setSlider(c.slider("구간의 오른쪽 끝"), 175);
  },
  "h2-normal-distribution c:find-left-end": (c) => c.setSlider(c.slider("구간의 왼쪽 끝"), 165),

  /* 모평균의 추정 */
  "h2-mean-estimation s:ring-length.1": (c) => c.setSlider(c.slider("표본의 크기 n"), 100),
  "h2-mean-estimation c:half-spread": async (c) => {
    await c.card.getByRole("radio", { name: "4개", exact: true }).click();
    await c.click("50번 뜨기");
  },

  /* 모비율의 추정 */
  "h2-proportion-estimation s:margin.1": async (c) => {
    await c.setSlider(c.slider("표본의 크기 n"), 196);
    await c.click("고리 20개 던지기");
  },
  "h2-proportion-estimation c:pick-scoop": async (c) => {
    await c.card.getByRole("radio", { name: "100개", exact: true }).click();
    await c.click("50번 뜨기");
  },
};

export default R;
