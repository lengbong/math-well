/* eslint-disable @typescript-eslint/no-explicit-any */
import { RECIPES, seek, moveXY, radio, type Ctx, type Recipe } from "../recipes";

/** 산점도·자료 점처럼 번호가 붙은 점들을 차례로 키보드로 옮긴다. to = [점 이름, x, y][] */
async function movePoints(c: Ctx, to: [string, number, number][]) {
  for (const [name, x, y] of to) await moveXY(c, c.slider(name), x, y);
}
/** 수직선 위 자료 점들을 키보드로 값에 맞춘다. to = [점 이름, 값][] */
async function setDots(c: Ctx, to: [string, number][]) {
  for (const [name, v] of to) await c.setSlider(c.slider(name), v);
}

Object.assign(RECIPES, {
  // 사분위수와 상자그림: 자료 점을 키보드(←/→)로
  // 18회·20회를 27회로 → 크기순 3번째가 25, 9번째는 33 그대로
  "m3-box-plot s:read.3": (c) => setDots(c, [["자료 7", 27], ["자료 4", 27]]),
  // 1, 3, 5, 7, 8, 10, 13 → 2, 4, 5, 6, 8, 9, 12
  "m3-box-plot c:build-box": (c) => setDots(c, [["자료 1", 2], ["자료 2", 4], ["자료 4", 6], ["자료 6", 9], ["자료 7", 12]]),

  // 원과 현
  "m3-chord-properties s:find-center.1": (c) =>
    // 두 현의 수직이등분선이 만나는 곳(조각 위 네 점에서 같은 거리)으로 P를: 먼저 위로, 그다음 왼쪽으로
    c.until(
      (s) => s.atCenter,
      async () => {
        const s = await c.state();
        const far = s.PA + s.PB + s.PC + s.PD;
        const P = c.slider("점 P");
        await c.press(P, "ArrowUp");
        if ((await c.state()).PA + (await c.state()).PB + (await c.state()).PC + (await c.state()).PD >= far) {
          await c.press(P, "ArrowDown");
          await c.press(P, "ArrowLeft");
        }
      },
      60,
    ),
  // AB의 중심각이 120°이니 D를 C에서 120° 떨어진 150°로
  "m3-chord-properties c:match-chords": (c) => seek(c, c.slider("원 위의 점 D"), (s) => s.d, 150),

  // 산포도: 양 끝 점을 평균 쪽으로 한 칸씩
  "m3-dispersion s:variance.5": (c) => setDots(c, [["월", 5], ["금", 9]]),
  "m3-dispersion c:build-sd": (c) => setDots(c, [["자료 1", 3], ["자료 5", 9]]),

  // 원주각: B를 원을 따라 옮기며 ∠APB를 본다
  "m3-inscribed-angle s:diameter.1": (c) => seek(c, c.slider("원 위의 점 B"), (s) => s.angP, 90),
  "m3-inscribed-angle c:make-30": (c) => seek(c, c.slider("원 위의 점 B"), (s) => s.angP, 30),

  // 산점도와 상관관계
  "m3-scatter-correlation s:make.1": async (c) => {
    // 이미 찍힌 점 1 (1, 55), 점 2 (2, 60)의 화면 자리로 눈금을 읽고, 빈 곳을 마우스로 누른다
    const center = async (name: string) => {
      const b = await c.slider(name).boundingBox();
      return [b.x + b.width / 2, b.y + b.height / 2];
    };
    await c.slider("점 1").scrollIntoViewIfNeeded();
    const [x1, y1] = await center("점 1");
    const [x2, y2] = await center("점 2");
    for (const [x, y] of [[3, 70], [4, 75], [5, 90]]) {
      const n = (await c.state()).n;
      await c.page.mouse.click(x1 + (x - 1) * (x2 - x1), y1 + ((y - 55) / 5) * (y2 - y1));
      await c.waitState((s) => s.n === n + 1);
    }
  },
  // 네 모서리 쪽에 하나씩, 가운데에 둘
  "m3-scatter-correlation s:none.2": (c) => movePoints(c, [["점 2", 1, 1], ["점 5", 6, 6], ["점 3", 3, 3], ["점 4", 4, 4]]),
  // 가로 자리는 그대로, 왼쪽 점은 위로 오른쪽 점은 아래로
  "m3-scatter-correlation c:flip": (c) => movePoints(c, [["점 1", 1, 7], ["점 6", 6, 2], ["점 2", 2, 6], ["점 5", 5, 3], ["점 3", 3, 5], ["점 4", 4, 3]]),

  // 원의 접선
  // 다른 교점 S가 T에 겹칠 때까지 손잡이를 돌린다
  "m3-tangent-line s:perpendicular.1": (c) => seek(c, c.slider("직선을 돌리는 손잡이"), (s) => s.TS, 0),
  // OP = 5인 격자점 (4, 3)으로
  "m3-tangent-line c:make-length-4": (c) => moveXY(c, c.slider("원 밖의 점 P"), 4, 3, async () => (await c.state()).P),

  // 삼각비의 활용
  "m3-trig-application s:elevation.1": (c) => aim(c),
  "m3-trig-application c:area-six": (c) => c.setSlider(c.slider("∠B"), 30),
  "m3-trig-application c:aim-from-20": async (c) => {
    await c.until((s) => s.d === 20, () => c.press(c.slider("관측자"), "ArrowRight"), 20);
    await aim(c);
  },

  // 삼각비: BC = 6, AB = 10이면 AC = 8이니 B를 (8, 6)으로
  "m3-trig-ratio c:make-sin": (c) => moveXY(c, c.slider("꼭짓점 B"), 8, 6, async () => (await c.state()).B),

  // 특수한 각의 삼각비: D를 BC의 중점으로 옮긴 뒤 60°를 고른다
  "m3-trig-special-angles c:show-tan60": async (c) => {
    await c.until((s) => s.special, () => c.press(c.slider("점 D"), "ArrowRight"), 8);
    await radio(c, "삼각비를 볼 각", "60° (∠ABD)");
  },

  // 삼각비의 표: tan x가 1.5를 넘을 때까지 P를 1°씩 올린다
  "m3-trig-table c:tan-over-1-5": (c) => c.until((s) => s.tan > 1.5, () => c.press(c.slider("점 P"), "ArrowUp"), 60),
} satisfies Record<string, Recipe>);

/** 올려본각 슬라이더: 시선이 꼭대기보다 아래면 키우고, 위로 지나가면 줄인다 */
async function aim(c: Ctx) {
  await c.until(
    (s) => s.aimed,
    async () => c.press(c.slider("올려본각"), (await c.state()).hit < (await c.state()).height ? "ArrowRight" : "ArrowLeft"),
    80,
  );
}
