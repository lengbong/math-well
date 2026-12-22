// 퍼즐마다 "학생이 할 조작"을 적은 목록. 키 = "<레슨 id> <c:도전 id | s:단계id.블록번호>".
// 조작은 실제 마우스·키보드로 한다(상태를 직접 바꾸지 않는다). 상태는 읽기만 한다.

/* eslint-disable @typescript-eslint/no-explicit-any */
// Playwright는 전역 설치라 타입이 저장소에 없다. 쓰는 만큼만 느슨하게 둔다.
export type Page = any;
export type Locator = any;

export interface Ctx {
  page: Page;
  /** 퍼즐 카드 */
  card: Locator;
  /** 위젯이 마지막으로 보고한 상태 */
  state: () => Promise<any>;
  waitState: (pred: (s: any) => boolean, timeout?: number) => Promise<any>;
  /** pred가 참이 될 때까지 act를 되풀이(최대 max번) */
  until: (pred: (s: any) => boolean, act: (i: number) => Promise<unknown>, max?: number) => Promise<any>;
  sliders: () => Locator;
  slider: (name: string | RegExp) => Locator;
  btn: (name: string | RegExp) => Locator;
  click: (name: string | RegExp, times?: number) => Promise<void>;
  press: (target: Locator, key: string, times?: number) => Promise<void>;
  /** 키보드로 role=slider의 aria-valuenow를 value로 */
  setSlider: (target: Locator, value: number, opts?: { vertical?: boolean; max?: number }) => Promise<void>;
  dragBy: (target: Locator, dx: number, dy: number, steps?: number) => Promise<void>;
  /** 대상 상자 안의 (비율 fx, fy) 지점을 마우스로 누르기 */
  clickAt: (target: Locator, fx: number, fy: number) => Promise<void>;
  wait: (ms: number) => Promise<void>;
}

export type Recipe = (c: Ctx) => Promise<unknown>;

export const RECIPES: Record<string, Recipe> = {};

/* ───────── 도우미 ───────── */

/** 이름(접두)으로 찾은 Stepper 그룹 */
const stepper = (c: Ctx, name: string | RegExp) => c.card.getByRole("group", { name, exact: typeof name === "string" }).first();
/** Stepper의 −/+를 마우스로 눌러 read(state)가 value가 되게 */
async function stepTo(c: Ctx, name: string | RegExp, read: (s: any) => number, value: number) {
  const g = stepper(c, name);
  await c.until(
    (s) => read(s) === value,
    async () => {
      const now = read(await c.state());
      await g.getByRole("button", { name: now < value ? "늘리기" : "줄이기" }).click();
    },
    80,
  );
}
/** 마우스로: 대상의 폭 cols배만큼 옆으로 끌기 */
async function dragColumns(c: Ctx, target: Locator, cols: number) {
  const box = await target.boundingBox();
  await c.dragBy(target, (box?.width ?? 40) * cols, 0);
}

/* ───────── 초6 ───────── */

Object.assign(RECIPES, {
  // 평균
  "e6-average s:work-backwards.1": (c) => c.setSlider(c.slider("넷째 날의 값"), 11),
  "e6-average c:level-puzzle": async (c) => {
    // 마우스로 나래 막대 맨 위 칸을 가온에게 세 번, 다솜에게 한 번
    const nare = c.card.getByRole("button", { name: /^나래/ });
    for (let i = 0; i < 3; i++) await dragColumns(c, nare, -1);
    await dragColumns(c, nare, 1);
  },
  "e6-average c:friday-game": (c) => c.setSlider(c.slider("금의 값"), 6),

  // 띠그래프·원그래프
  "e6-band-graph c:drag-to-target": async (c) => {
    await c.setSlider(c.sliders().nth(0), 7);
    await c.setSlider(c.sliders().nth(1), 12);
  },
  "e6-band-graph c:make-forty": async (c) => {
    await stepTo(c, /^떡볶이/, (s) => s.counts["떡볶이"], 10);
    await stepTo(c, /^카레/, (s) => s.counts["카레"], 6);
  },
  "e6-pie-graph c:pie-target": async (c) => {
    await c.setSlider(c.sliders().nth(1), 14);
    await c.setSlider(c.sliders().nth(0), 10);
  },
  "e6-pie-graph c:same-shape-40": async (c) => {
    await stepTo(c, /^축구/, (s) => s.counts["축구"], 16);
    await stepTo(c, /^피구/, (s) => s.counts["피구"], 12);
    await stepTo(c, /^줄넘기/, (s) => s.counts["줄넘기"], 8);
    await stepTo(c, /^배드민턴/, (s) => s.counts["배드민턴"], 4);
  },

  // 원·원기둥·원뿔: 크기를 맞추고 끝까지 펼치기/굴리기/돌리기
  "e6-circle-area c:make-rect-1256": async (c) => {
    await c.setSlider(c.slider("반지름"), 4);
    await c.press(c.slider("잘라 붙이기"), "End");
  },
  "e6-circumference c:find-wheel": async (c) => {
    await c.setSlider(c.slider("지름"), 2);
    // 바퀴를 마우스로 오른쪽으로 끌어 굴린다(한 바퀴 근처에서 자석처럼 붙는다)
    await c.until(
      (s) => s.oneTurn,
      () => c.press(c.slider("바퀴 굴리기"), "ArrowRight"),
      30,
    );
  },
  "e6-cone-sphere c:make-cone-5": async (c) => {
    await c.setSlider(c.slider("반지름"), 3);
    await c.click("한 바퀴 돌리기");
    await c.waitState((s) => s.complete, 5000);
  },
  "e6-cylinder c:make-1884": async (c) => {
    await c.setSlider(c.slider("반지름"), 3);
    await c.press(c.slider("펼치기"), "End");
  },

  // 대응 관계: 표를 채우고 식 만들기
  "e6-correspondence s:rule-as-formula.1": async (c) => {
    await c.click("□를 2(으)로");
    await c.click("□를 3(으)로");
    await c.card.getByRole("radiogroup", { name: "첫 번째 계산" }).getByRole("radio", { name: "곱하기" }).click();
    await stepTo(c, /^첫 번째 수$/, (s) => s.guess.k, 4);
  },
  "e6-correspondence s:rule-machine.1": async (c) => {
    // 키보드로: Stepper 버튼에 초점을 두고 Enter
    const inc = stepper(c, /^넣는 수$/).getByRole("button", { name: "늘리기" });
    await c.press(inc, "Enter", 2);
    await c.card.getByRole("radiogroup", { name: "첫 번째 계산" }).getByRole("radio", { name: "곱하기" }).click();
    await stepTo(c, /^첫 번째 수$/, (s) => s.guess.k, 3);
    await c.card.getByRole("switch", { name: "한 번 더 계산" }).click();
    await c.card.getByRole("radiogroup", { name: "두 번째 계산" }).getByRole("radio", { name: "빼기" }).click();
    await stepTo(c, /^두 번째 수$/, (s) => s.guess.c, 1);
  },
  "e6-correspondence c:stick-squares": async (c) => {
    await c.click("□를 2(으)로");
    await c.click("□를 4(으)로");
    await c.card.getByRole("radiogroup", { name: "첫 번째 계산" }).getByRole("radio", { name: "곱하기" }).click();
    await stepTo(c, /^첫 번째 수$/, (s) => s.guess.k, 3);
    await c.card.getByRole("switch", { name: "한 번 더 계산" }).click();
    await c.card.getByRole("radiogroup", { name: "두 번째 계산" }).getByRole("radio", { name: "더하기" }).click();
    await stepTo(c, /^두 번째 수$/, (s) => s.guess.c, 1);
  },

  // 직육면체 전개도
  "e6-cuboid-net c:find-opposite": async (c) => {
    // 정답을 고르기 전에, 위젯이 앞면(★)의 마주 보는 면을 뒷면으로 계산하는지 확인
    await c.card.getByRole("button", { name: "앞면", exact: true }).click();
    await c.press(c.slider("접기"), "End");
    const opp = await c.card.locator("span.text-xs", { hasText: /^마주 보는 면$/ }).locator("..").textContent();
    if (!opp?.includes("뒷면")) throw new Error(`앞면과 마주 보는 면이 뒷면이 아님: ${opp}`);
    await c.press(c.slider("접기"), "Home");
    await c.card.getByRole("button", { name: "뒷면", exact: true }).click();
  },
  "e6-cuboid-net c:build-no-four": async (c) => {
    // 2×3 덩어리 → 1-3-2 꼴: 3행 2열·3행 3열을 떼고 1행 2열·3행 5열을 붙인다
    await c.click("3행 2열 칸 떼기");
    await c.click("3행 3열 칸 떼기");
    await c.click("1행 2열 칸 붙이기");
    await c.click("3행 5열 칸 붙이기");
    await c.press(c.slider("접기"), "End");
  },

  // 직육면체 겉넓이: 면 칠하기는 키보드(Tab→Enter)와 마우스 돌리기를 함께
  "e6-cuboid-surface-area s:six-faces.2": async (c) => {
    const svg = c.card.locator("svg[role=group]");
    for (let turn = 0; turn < 8; turn++) {
      const faces = c.card.locator('[data-tap][aria-pressed="false"]');
      const n = await faces.count();
      for (let i = 0; i < n; i++) await c.press(faces.first(), "Enter");
      if ((await c.state()).painted === 6) return;
      // 돌려서 뒤쪽 면 보기: 위에서 보다가 아래에서, 오른쪽으로 반 바퀴
      await c.press(svg, turn % 2 ? "ArrowDown" : "ArrowRight", turn % 2 ? 12 : 9);
      if (turn === 3) await c.dragBy(svg, 0, -160);
    }
  },
  "e6-cuboid-surface-area c:make-62": async (c) => {
    await stepTo(c, "가로", (s) => s.a, 5);
    await stepTo(c, "세로", (s) => s.b, 3);
    await stepTo(c, "높이", (s) => s.c, 2);
  },
  "e6-cuboid-surface-area c:least-wrap": async (c) => {
    await stepTo(c, "가로", (s) => s.a, 2);
    await stepTo(c, "세로", (s) => s.b, 2);
    await stepTo(c, "높이", (s) => s.c, 3);
  },

  // 직육면체 부피
  "e6-cuboid-volume s:formula.3": async (c) => {
    await stepTo(c, "가로", (s) => s.a, 3);
    await stepTo(c, "세로", (s) => s.b, 4);
    await c.until((s) => s.full, () => c.click("한 층 넣기"), 5);
  },
  "e6-cuboid-volume c:fit-height": async (c) => {
    await stepTo(c, "높이", (s) => s.c, 3);
    await c.until((s) => s.full, () => c.click("한 줄 넣기"), 20);
  },

  // 소수의 나눗셈
  "e6-decimal-div-natural c:ribbon-people": async (c) => {
    await stepTo(c, "나눠 받는 사람 수", (s) => s.divisor, 7);
    await c.until(
      (s) => s.done,
      async () => {
        const give = c.btn("똑같이 나눠 주기");
        if (await give.isEnabled()) await give.click();
        else await c.click("남은 것 쪼개기");
      },
      20,
    );
  },
  "e6-decimal-division c:eight-cups": (c) => c.setSlider(c.slider("나누는 수"), 0.3),
  "e6-quotient-rounding c:rice-amount": (c) => c.setSlider(c.slider("나누어지는 수"), 18.4),
  "e6-quotient-rounding s:one-more-digit.1": (c) => c.until((s) => s.rounded !== null, () => c.click("한 자리 더 구하기"), 6),

  // 약수와 배수
  "e6-divisors-multiples c:all-36": (c) =>
    c.until((s) => s.allFound, () => stepper(c, "나누어 줄 사람 수").getByRole("button", { name: "늘리기" }).click(), 40),
  "e6-divisors-multiples c:bus-24": (c) => stepTo(c, "둘째 수", (s) => s.b, 8),

  // 분수의 나눗셈·곱셈
  "e6-fraction-div-natural c:four-fifths-three": (c) => stepTo(c, "한 조각을 몇 개로 자를까", (s) => s.k, 3),
  "e6-fraction-division c:pour-twelfths": (c) => stepTo(c, "덜어 낸 횟수", (s) => s.copies, 10),
  "e6-fraction-division c:cup-size": (c) => stepTo(c, "나누는 수 분모", (s) => s.d, 12),
  "e6-fraction-multiplication c:make-half": async (c) => {
    await stepTo(c, "세로 분모", (s) => s.d, 4);
    await stepTo(c, "세로 분자", (s) => s.c, 3);
  },
  "e6-reciprocal-division c:find-divisor": async (c) => {
    await stepTo(c, "통 칸 수", (s) => s.d, 5);
    await stepTo(c, "채운 칸 수", (s) => s.c, 2);
  },
  "e6-reduce-common-denominator c:simplest-12-18": (c) => stepTo(c, "1번 막대 조각 수", (s) => s.bars[0].den, 3),
  "e6-reduce-common-denominator c:lcd-4-6": async (c) => {
    await stepTo(c, "1번 막대 조각 수", (s) => s.bars[0].den, 12);
    await stepTo(c, "2번 막대 조각 수", (s) => s.bars[1].den, 12);
  },
  "e6-reduce-common-denominator c:lcd-6-9": async (c) => {
    await stepTo(c, "1번 막대 조각 수", (s) => s.bars[0].den, 18);
    await stepTo(c, "2번 막대 조각 수", (s) => s.bars[1].den, 18);
  },

  // 백분율
  "e6-percent s:find-rate.1": (c) => c.setSlider(c.slider("칠한 칸 수(%)"), 25),
  "e6-percent c:bike-percent": (c) => c.card.getByRole("button", { name: "학생 14까지 고르기" }).click(),

  // 비와 비율·비례식·비례배분 (RatioMixer는 ± 버튼, ShareSplitter는 칸막이를 키보드로)
  "e6-ratio s:same-ratio.2": (c) => c.until((s) => s.a === 6, () => c.click("원액 한 컵 더하기"), 10),
  "e6-ratio c:big-jug": async (c) => {
    await c.until((s) => s.a === 6, () => c.click("원액 한 컵 더하기"), 10);
    await c.until((s) => s.b === 10, () => c.click("물 한 컵 더하기"), 12);
  },
  "e6-proportion s:real-life.1": (c) => c.until((s) => s.a === 9, () => c.click("원액 한 컵 더하기"), 10),
  "e6-proportion c:balance-15": (c) => c.setSlider(c.slider("넷째 항"), 15),
  "e6-proportional-distribution s:share-money.1": (c) => c.setSlider(c.slider("칸막이"), 7500),
  "e6-proportional-distribution s:simplify-first.1": async (c) => {
    await c.until((s) => s.a === 3, () => c.click("원액 한 컵 빼기"), 6);
    await c.until((s) => s.b === 9, () => c.click("물 한 컵 더하기"), 6);
  },
  "e6-proportional-distribution c:split-42": async (c) => {
    // 마우스로 칸막이를 오른쪽으로 끌어 본 뒤 키보드로 마무리
    const bar = c.slider("칸막이");
    await c.dragBy(bar, 20, 0);
    await c.setSlider(bar, 24);
  },
  "e6-ratio-properties s:decimal-ratio.1": async (c) => {
    await c.card.getByRole("radiogroup", { name: "곱하거나 나눌 수" }).getByRole("radio", { name: "10" }).click();
    await c.click("두 항에 10 곱하기");
    await c.card.getByRole("radiogroup", { name: "곱하거나 나눌 수" }).getByRole("radio", { name: "4" }).click();
    await c.click(/^두 항을 4.*나누기$/);
  },
  "e6-ratio-properties c:fraction-puzzle": async (c) => {
    await c.card.getByRole("radiogroup", { name: "곱하거나 나눌 수" }).getByRole("radio", { name: "12" }).click();
    await c.click("두 항에 12 곱하기");
  },

  // 가능성
  "e6-possibility s:design.1": (c) => stepTo(c, /^파랑/, (s) => s.items.find((x: any) => x.name === "파랑").count, 0),
  "e6-possibility c:sure-blue": async (c) => {
    await stepTo(c, /^파랑/, (s) => s.items.find((x: any) => x.name === "파랑").count, 4);
    await stepTo(c, /^분홍/, (s) => s.items.find((x: any) => x.name === "분홍").count, 0);
  },
  "e6-possibility c:three-words": async (c) => {
    await stepTo(c, /^분홍/, (s) => s.items.find((x: any) => x.name === "분홍").count, 2);
    await stepTo(c, /^초록/, (s) => s.items.find((x: any) => x.name === "초록").count, 0);
  },

  // 평면도형의 넓이: 꼭짓점을 키보드로
  "e6-polygon-area c:make-triangle-15": (c) => c.until((s) => s.area === 15, () => c.press(c.slider("꼭짓점"), "ArrowUp"), 10),
  "e6-polygon-area c:make-trapezoid-20": (c) =>
    c.until(
      (s) => s.area === 20,
      async () => {
        const s = await c.state();
        await c.press(c.slider(s.base < 6 ? "아랫변 오른쪽 끝" : "윗변 오른쪽 끝"), "ArrowRight");
      },
      12,
    ),

  // 각기둥·각뿔: 모서리·꼭짓점을 키보드(Tab→Enter)로 표시
  "e6-prism c:mark-hexagon-edges": async (c) => {
    const edges = c.card.locator('[data-tap^="e:"]');
    const n = await edges.count();
    for (let i = 0; i < n; i++) await c.press(edges.nth(i), "Enter");
  },
  "e6-pyramid c:make-seven-vertices": async (c) => {
    await stepTo(c, "밑면 모양", (s) => s.n, 6);
    const vs = c.card.locator('[data-tap^="v:"]');
    const n = await vs.count();
    for (let i = 0; i < n; i++) await vs.nth(i).click();
  },

  // 쌓기나무
  "e6-layer-views s:build-from-layers.1": (c) => build(c, [[2, 1, 0], [1, 3, 0], [1, 0, 0]]),
  "e6-layer-views c:build-twelve": (c) => build(c, [[1, 1, 1], [2, 0, 1], [3, 2, 1]]),
  "e6-layer-views c:draw-layer2": (c) => sketch(c, (h) => h.map((row) => row.map((v) => (v >= 2 ? 1 : 0)))),
  "e6-layer-views c:views-and-layer2": (c) => build(c, [[0, 0, 0], [2, 2, 0], [2, 1, 0]]),
  "e6-solid-views s:draw-view.1": (c) => sketch(c, (h) => frontOf(h, 3)),
  "e6-solid-views s:build-from-views.1": (c) => build(c, [[1, 0, 0], [2, 1, 0], [3, 1, 1]]),
  "e6-solid-views c:match-front-top": (c) => build(c, [[0, 0, 0], [0, 0, 0], [1, 2, 1]]),
  "e6-solid-views c:draw-side": (c) => sketch(c, (h) => sideOf(h, 3)),
  "e6-solid-views c:fewest": (c) => build(c, [[0, 0, 0], [2, 1, 0], [1, 2, 0]]),
} satisfies Record<string, Recipe>);

/** 화살표 키로 read(state)를 target 쪽으로(→가 멀어지면 ←로 바꾼다) */
async function seek(c: Ctx, target: Locator, read: (s: any) => number, goal: number, max = 80) {
  let key = "ArrowRight";
  let flipped = false;
  for (let i = 0; i < max; i++) {
    const before = read(await c.state());
    if (Math.abs(before - goal) < 1e-9) return;
    await c.press(target, key);
    const after = read(await c.state());
    if (Math.abs(after - goal) > Math.abs(before - goal) - 1e-12) {
      if (flipped && after === before) throw new Error(`${goal}로 못 감(지금 ${after})`);
      key = key === "ArrowRight" ? "ArrowLeft" : "ArrowRight";
      flipped = true;
    }
  }
  throw new Error(`${goal}로 못 감`);
}
/** 끌 수 있는 점의 aria-valuetext 에서 수 두 개(x, y)를 읽는다. 예: "x 2, y −3", "P(2, −3)" */
async function xyOf(loc: Locator): Promise<[number, number]> {
  const t = String(await loc.getAttribute("aria-valuetext")).replace(/−/g, "-");
  const m = t.match(/-?\d+(\.\d+)?/g) ?? [];
  return [Number(m[0]), Number(m[1])];
}
/** 키보드로 2차원 점을 (tx, ty)로 */
async function moveXY(c: Ctx, loc: Locator, tx: number, ty: number, read: () => Promise<[number, number]> = () => xyOf(loc)) {
  for (let i = 0; i < 60; i++) {
    const [x, y] = await read();
    if (Math.abs(x - tx) < 1e-9 && Math.abs(y - ty) < 1e-9) return;
    const key = Math.abs(x - tx) > 1e-9 ? (x < tx ? "ArrowRight" : "ArrowLeft") : y < ty ? "ArrowUp" : "ArrowDown";
    await c.press(loc, key);
  }
  throw new Error(`점을 (${tx}, ${ty})로 못 옮김`);
}
const radio = (c: Ctx, group: string, name: string) => c.card.getByRole("radiogroup", { name: group }).getByRole("radio", { name, exact: true }).click();

/* ───────── 중1 ───────── */

Object.assign(RECIPES, {
  // 정수와 유리수
  "m1-integers s:number-line.1": (c) => c.setSlider(c.slider("점 P"), -4),
  "m1-integers c:plot-fraction": (c) => seek(c, c.slider("점 P"), (s) => s.value, -5 / 3),
  "m1-integers c:between-thirds": async (c) => {
    await radio(c, "한 칸을 몇으로 나눌지", "5등분");
    await seek(c, c.slider("점 P"), (s) => s.value, -0.4);
  },
  "m1-absolute-value c:mirror-six": (c) => c.setSlider(c.slider("점 A"), -3),
  "m1-integer-add-sub s:subtract-negative.1": async (c) => {
    await c.click("(+)와 (−) 한 쌍, 곧 0쌍 놓기", 3);
    await c.click("(−) 돌 하나 치우기", 3);
  },
  "m1-integer-add-sub c:take-four": async (c) => {
    await c.click("(+)와 (−) 한 쌍, 곧 0쌍 놓기", 4);
    await c.click("(+) 돌 하나 치우기", 4);
  },
  "m1-integer-add-sub c:reach-five": (c) => c.setSlider(c.slider("도착점"), 5),
  "m1-integer-mul-div s:division.1": (c) => stepTo(c, "곱해지는 수(한 번에 뛰는 크기)", (s) => s.x, -4),
  "m1-integer-mul-div c:make-twelve": (c) => stepTo(c, "곱하는 수(몇 번, 음수면 뒤집기)", (s) => s.n, -4),

  // 문자와 식
  "m1-variables s:substitute.3": (c) => c.setSlider(c.sliders().first(), -3),
  "m1-variables c:biggest-value": (c) => c.press(c.sliders().first(), "Home"),
  "m1-linear-expression s:like-terms.2": (c) => tidyTiles(c),
  "m1-linear-expression c:tiles-boss": (c) => tidyTiles(c),
  "m1-equation-and-solution s:solve-with-properties.1": async (c) => {
    await c.click("양쪽에서 x 상자 하나씩 빼기", 2);
    await c.click("양쪽에서 1 추 하나씩 빼기");
    await c.click(/^양쪽을 2.?로 나누기$/);
  },
  "m1-equation-and-solution c:balance-puzzle": async (c) => {
    await c.click("양쪽에서 x 상자 하나씩 빼기", 2);
    await c.click("양쪽에서 1 추 하나씩 빼기", 2);
    await c.click(/^양쪽을 3.?로 나누기$/);
  },
  "m1-linear-equation s:transpose-solve.2": (c) => transpose(c),
  "m1-linear-equation c:board-puzzle": (c) => transpose(c),
  "m1-linear-equation-application c:candy-puzzle": (c) => c.setSlider(c.sliders().first(), 7),

  // 좌표평면과 그래프
  "m1-coordinate-plane c:tricky-clue": (c) => moveXY(c, c.slider("탐험가 점 P"), -3, -4),
  "m1-coordinate-plane c:hidden-treasure": (c) => moveXY(c, c.slider("탐험가 점 P"), -4, -2),
  "m1-coordinate-plane c:draw-house": async (c) => {
    const pts = [[-4, -4], [4, -4], [4, 1], [0, 5], [-4, 1], [-1, -4], [-1, -1], [1, -1], [1, -4]];
    const pen = c.slider("연필");
    for (const [x, y] of pts) {
      await moveXY(c, pen, x, y);
      await c.click("점 찍기");
    }
  },
  "m1-direct-proportion s:sign-and-size-of-a.3": (c) => c.setSlider(c.slider("a"), 3),
  "m1-direct-proportion c:through-negative-point": (c) => c.setSlider(c.slider("a"), -1.5),
  "m1-inverse-proportion s:sign-and-size-of-a.3": (c) => c.setSlider(c.slider("a"), 6),
  "m1-inverse-proportion c:through-second-quadrant": (c) => c.setSlider(c.slider("a"), -6),
  "m1-inverse-proportion c:three-times-taller": (c) => c.setSlider(c.slider("가로"), 2),
  "m1-inverse-proportion c:sum-seven": async (c) => {
    // 마우스로 꼭짓점을 왼쪽으로 끌어 본 뒤 슬라이더로 맞춘다
    await c.dragBy(c.slider("직사각형의 오른쪽 위 꼭짓점"), -30, 10);
    await c.setSlider(c.slider("가로"), 4);
  },
  "m1-graph-reading s:steepness.3": async (c) => {
    for (const b of ["뛰기", "쉬기", "걸어서 돌아오기", "걸어서 돌아오기"]) await c.click(b);
  },
  "m1-graph-reading c:build-tank-story": async (c) => {
    for (const b of ["수도 세게", "수도 세게", "잠그기", "조금 빼기", "조금 빼기", "많이 빼기"]) await c.click(b);
  },
  "m1-graph-reading c:which-vessel": async (c) => {
    await radio(c, "그릇 고르기", "가운데가 볼록한 병");
    await c.press(c.slider("시간"), "End");
  },

  // 기본 도형
  "m1-points-lines-angles c:double-angle": (c) =>
    c.until(
      (s) => s.b === 2 * s.a,
      () => c.press(c.slider("직선 CD의 끝점"), "ArrowRight"),
      72,
    ),
  "m1-points-lines-angles c:ray-not-segment": (c) => moveXY(c, c.slider("점 P"), 2, 0),
  "m1-points-lines-angles c:find-foot": (c) =>
    c.until(
      (s) => s.isFoot,
      async () => {
        const s = await c.state();
        // H 쪽으로: Q와 H의 x를 비교해 방향을 정한다(직선 위 점은 →가 앞으로)
        await c.press(c.slider("직선 위의 점 Q"), s.Q[0] < s.H[0] ? "ArrowRight" : "ArrowLeft");
      },
      60,
    ),
  "m1-parallel-lines c:make-parallel": (c) => seek(c, c.slider("직선 m 돌리기"), (s) => s.m, 15),
  "m1-parallel-lines c:alt-fifty": async (c) => {
    await seek(c, c.slider("직선 m 돌리기"), (s) => s.m, 0);
    await seek(c, c.slider("직선 n 돌리기"), (s) => s.n, 50);
  },
  "m1-positional-relations c:make-coincide": async (c) => {
    await seek(c, c.slider("직선 m 돌리기"), (s) => s.m, 0);
    await c.press(c.slider("직선 m 옮기기"), "ArrowUp", 6);
  },
  "m1-positional-relations c:find-all-skew": async (c) => {
    const s = await c.state();
    for (const e of s.skewOfRef as string[]) await c.press(c.card.getByRole("button", { name: `모서리 ${e}`, exact: true }), "Enter");
  },
  "m1-polygon-angles c:turtle-forty": (c) => stepTo(c, "정다각형의 변의 수", (s) => s.n, 9),

  // 소인수분해
  "m1-prime-composite c:sieve-50": async (c) => {
    for (const n of [2, 3, 5, 7]) await c.card.getByRole("button", { name: new RegExp(`^${n}, `) }).click();
    await c.click("남은 수를 모두 소수로 동그라미 치기");
  },
  "m1-prime-composite c:square-three-ways": (c) => stepTo(c, "타일 개수", (s) => s.n, 16),
  "m1-prime-factorization c:tree-360": async (c) => {
    await c.card.getByRole("button", { name: /^360, / }).click();
    await c.click("360을 3 곱하기 120으로 쪼개기");
    await c.until(
      (s) => s.done,
      async () => {
        await c.card.getByRole("button", { name: /, 더 쪼갤 수 있음/ }).first().click();
        await c.card.getByRole("button", { name: /쪼개기$/ }).first().click();
      },
      12,
    );
  },
  "m1-prime-factorization c:twelve-divisors": async (c) => {
    await stepTo(c, "2의 지수", (s) => s.a, 3);
    await stepTo(c, "3의 지수", (s) => s.b, 2);
  },
  "m1-gcd-lcm c:biggest-tile": (c) => c.setSlider(c.slider("타일 한 변"), 12),
  "m1-gcd-lcm c:find-b": async (c) => {
    await stepTo(c, "B", (s) => s.B, 18);
    // 12 = 2·2·3, 18 = 2·3·3: 짝지을 수 있는 2와 3을 하나씩 가운데로
    for (const q of [2, 3]) await c.card.getByRole("button", { name: new RegExp(`의 소인수 ${q}, 눌러서 짝짓기$`) }).first().click();
  },
} satisfies Record<string, Recipe>);

/* ── 작도(CompassStraightedge): 모두 키보드로. 점은 Tab→Enter, 빈 곳은 '연필 끝'을 화살표로 옮겨 Enter ── */

type V = [number, number];
const DEGR = Math.PI / 180;
/** 누를 수 있는 점들의 SVG 좌표를 수학 좌표로 바꿔 읽는다. ref 두 개(첫 두 점의 수학 좌표)로 눈금을 맞춘다 */
async function csPoints(c: Ctx, ref: [V, V] | "line") {
  const raw: { label: string; x: number; y: number }[] = await c.card.locator("g[role=button]").evaluateAll((els: Element[]) =>
    els.map((e) => {
      const ci = e.querySelector("circle")!;
      return { label: e.getAttribute("aria-label") ?? "", x: Number(ci.getAttribute("cx")), y: Number(ci.getAttribute("cy")) };
    }),
  );
  let u: number, ox: number, oy: number;
  if (ref === "line") {
    // 평행선 문제: 주어진 직선 l(x = −6..6으로 잘려 그려짐)과 점 P(0.4, 1.6)
    const ln = await c.card.locator("line.stroke-ink").first().evaluate((l: Element) => [Number(l.getAttribute("x1")), Number(l.getAttribute("x2"))]);
    u = (ln[1] - ln[0]) / 12;
    ox = ln[0] + 6 * u;
    oy = raw[0].y + 1.6 * u;
  } else {
    u = (raw[1].x - raw[0].x) / (ref[1][0] - ref[0][0]);
    ox = raw[0].x - u * ref[0][0];
    oy = raw[0].y + u * ref[0][1];
  }
  return raw.map((r) => ({ ...r, m: [(r.x - ox) / u, (oy - r.y) / u] as V }));
}
/** 수학 좌표 q에 있는 점을 키보드로 누른다 */
async function hit(c: Ctx, ref: [V, V] | "line", q: V) {
  const pts = await csPoints(c, ref);
  let best = -1,
    bd = 0.06;
  pts.forEach((p, i) => {
    const d = Math.hypot(p.m[0] - q[0], p.m[1] - q[1]);
    if (d < bd) {
      bd = d;
      best = i;
    }
  });
  if (best < 0) throw new Error(`(${q.map((v) => v.toFixed(2))}) 자리에 누를 점이 없음`);
  await c.press(c.card.locator("g[role=button]").nth(best), "Enter");
}
const tool = (c: Ctx, name: string) => radio(c, "도구", name);
/** 연필 끝을 (x, y)로 옮겨 Enter */
async function penAt(c: Ctx, x: number, y: number) {
  const pen = c.card.getByRole("slider", { name: /^연필 끝/ });
  await moveXY(c, pen, x, y);
  await c.press(pen, "Enter");
}

Object.assign(RECIPES, {
  "m1-construction c:puzzle-segment": async (c) => {
    const ref: [V, V] = [[-4.6, 2], [-1.3, 2.9]];
    await tool(c, "벌림 옮기기");
    await hit(c, ref, ref[0]);
    await hit(c, ref, ref[1]);
    await hit(c, ref, [-3.8, -1.5]); // P
  },
  "m1-construction c:puzzle-angle": async (c) => {
    const O: V = [-5, 0.6], X: V = [-2, 0.6], P: V = [-0.6, -2.4];
    const Y: V = [O[0] + 3 * Math.cos(52 * DEGR), O[1] + 3 * Math.sin(52 * DEGR)];
    const ref: [V, V] = [O, X];
    await tool(c, "컴퍼스");
    await hit(c, ref, O);
    await hit(c, ref, X); // 반지름 3인 원(Y도 지난다)
    await tool(c, "벌림 옮기기");
    await hit(c, ref, P); // 같은 벌림으로 P 중심
    await c.click("벌림 다시 재기");
    await hit(c, ref, X);
    await hit(c, ref, Y);
    await hit(c, ref, [P[0] + 3, P[1]]); // 반직선과 만난 점 중심, 벌림 XY
    await tool(c, "자");
    await hit(c, ref, P);
    await hit(c, ref, [P[0] + 3 * Math.cos(52 * DEGR), P[1] + 3 * Math.sin(52 * DEGR)]);
  },
  "m1-construction s:triangle-construction.1": async (c) => {
    const B: V = [-3.6, -2.9];
    const ref: [V, V] = [B, [-5.3, 3.1]];
    const angB = Math.acos((4.2 ** 2 + 2.8 ** 2 - 3.2 ** 2) / (2 * 4.2 * 2.8));
    const C: V = [B[0] + 4.2, B[1]];
    const A: V = [B[0] + 2.8 * Math.cos(angB), B[1] + 2.8 * Math.sin(angB)];
    await tool(c, "벌림 옮기기");
    await hit(c, ref, [-5.3, 3.1]);
    await hit(c, ref, [-1.1, 3.1]); // a
    await hit(c, ref, B);
    await c.click("벌림 다시 재기");
    await hit(c, ref, [-5.3, 2.1]);
    await hit(c, ref, [-2.1, 2.1]); // b
    await hit(c, ref, C);
    await c.click("벌림 다시 재기");
    await hit(c, ref, [-5.3, 1.1]);
    await hit(c, ref, [-2.5, 1.1]); // c
    await hit(c, ref, B);
    await tool(c, "자");
    await hit(c, ref, A);
    await hit(c, ref, B);
    await hit(c, ref, A);
    await hit(c, ref, C);
  },
  "m1-construction c:puzzle-parallel": async (c) => {
    // l 위에 임의의 두 점 A, B를 연필 끝으로 찍고(평행사변형 작도), P + (B − A)를 찾는다
    const yl = (x: number) => -2.6 + ((x + 6) / 12) * 1;
    const P: V = [0.4, 1.6];
    await tool(c, "벌림 옮기기");
    await penAt(c, -3, Math.round(yl(-3) * 10) / 10);
    await penAt(c, 1, Math.round(yl(1) * 10) / 10); // 벌림 AB를 재며 두 점이 생긴다
    const A: V = [-3, yl(-3)], B: V = [1, yl(1)];
    await hit(c, "line", P);
    await c.click("벌림 다시 재기");
    await hit(c, "line", A);
    await hit(c, "line", P);
    await hit(c, "line", B);
    await tool(c, "자");
    await hit(c, "line", P);
    await hit(c, "line", [P[0] + B[0] - A[0], P[1] + B[1] - A[1]]);
  },
} satisfies Record<string, Recipe>);

Object.assign(RECIPES, {
  // 자료의 정리와 해석
  "m1-histogram s:draw-histogram.1": async (c) => {
    const f = [2, 6, 7, 4, 1];
    for (let i = 0; i < 5; i++) await c.setSlider(c.slider(`${50 + 10 * i} 이상 ${60 + 10 * i} 미만 계급의 도수`), f[i]);
  },
  "m1-histogram c:symmetric": async (c) => {
    const f = [2, 4, 8, 4, 2];
    for (let i = 0; i < 5; i++) await c.setSlider(c.slider(`${40 + 10 * i} 이상 ${50 + 10 * i} 미만 계급의 도수`), f[i]);
  },
  "m1-histogram c:find-valley": async (c) => {
    // 계급의 크기를 하나씩 바꿔 보며 조건에 맞는 것을 찾는다
    for (const w of ["2", "5", "10", "20"]) {
      await radio(c, "계급의 크기", w);
      const s = await c.state();
      if (s.classCount >= 5 && s.classCount <= 15 && s.emptyInside > 0) return;
    }
  },
  "m1-relative-frequency s:same-shape.1": (c) => setFreqs(c, [2, 5, 6, 4, 3]),
  "m1-relative-frequency c:match-school": (c) => setFreqs(c, [2, 5, 9, 6, 3]),
  "m1-representative-values s:extreme.3": (c) => c.setSlider(c.slider("자료 6"), 4),
  "m1-representative-values c:build-three": async (c) => {
    // 자료 1·2를 4로, 자료 4를 8로(1, 3, 5, 7, 9 → 4, 4, 5, 8, 9)
    await c.setSlider(c.slider("자료 4"), 8);
    await c.setSlider(c.slider("자료 2"), 4);
    await c.setSlider(c.slider("자료 1"), 4);
  },
  "m1-stem-leaf-frequency c:fill-table": async (c) => {
    const data = [15, 20, 8, 30, 25, 10, 19, 35, 22, 30, 5, 40];
    for (const v of data) {
      await c.card.getByRole("button", { name: `자료 ${v}분`, exact: true }).first().click();
      const from = Math.floor(v / 10) * 10;
      await c.card.locator("button", { hasText: `${from} 이상 ~ ${from + 10} 미만` }).click();
    }
  },

  // 평면도형·입체도형
  "m1-sector c:make-arc-5pi": (c) => c.setSlider(c.slider("중심각"), 150),
  "m1-sector c:arc-and-area": async (c) => {
    await c.setSlider(c.slider("반지름"), 6);
    await c.setSlider(c.slider("중심각"), 120);
  },
  "m1-triangle-congruence s:not-enough.1": async (c) => {
    // SSA 두 해: B(−3, 0)에서 40° 방향으로 t = a cos B ± √(b² − a² sin² B)
    const a = 6, b = 4, B = 40 * DEGR;
    const root = Math.sqrt(b * b - a * a * Math.sin(B) ** 2);
    for (const t of [a * Math.cos(B) + root, a * Math.cos(B) - root]) {
      const q: V = [-3 + t * Math.cos(B), t * Math.sin(B)];
      await c.until(
        (s) => Math.hypot(s.A[0] - q[0], s.A[1] - q[1]) < 1e-9,
        async () => {
          const s = await c.state();
          const dx = q[0] - s.A[0], dy = q[1] - s.A[1];
          await c.press(c.slider("꼭짓점 A"), Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "ArrowRight" : "ArrowLeft") : dy > 0 ? "ArrowUp" : "ArrowDown");
        },
        60,
      );
    }
  },
  "m1-triangle-congruence c:ssa-unique": (c) => c.setSlider(c.slider("b (CA)"), 6.5),
  "m1-polyhedron s:only-five.2": async (c) => {
    await stepTo(c, "한 꼭짓점에 모이는 면", (s) => s.count, 5);
    await c.press(c.slider("접기"), "End");
  },
  "m1-polyhedron c:find-all-five": async (c) => {
    for (const [shape, k] of [["정삼각형", 3], ["정삼각형", 4], ["정삼각형", 5], ["정사각형", 3], ["정오각형", 3]] as const) {
      await radio(c, "면의 모양", shape);
      await stepTo(c, "한 꼭짓점에 모이는 면", (s) => s.count, k);
      await c.press(c.slider("접기"), "End");
      await c.press(c.slider("접기"), "Home");
    }
  },
  "m1-polyhedron c:find-7-15": (c) => stepTo(c, "밑면의 변의 수", (s) => s.n, 5),
  "m1-prism-cylinder-measure c:surface-94": async (c) => {
    await c.setSlider(c.slider("세로"), 4);
    await c.setSlider(c.slider("높이"), 5);
  },
  "m1-prism-cylinder-measure c:cylinder-36pi": async (c) => {
    await c.setSlider(c.slider("밑면의 반지름"), 3);
    await c.press(c.slider("쌓은 높이"), "End");
  },
  "m1-pyramid-cone-sphere-measure s:pyramid-volume.2": async (c) => {
    for (let i = 0; i < 3; i++) {
      await c.click("원뿔 물 붓기");
      await c.waitState((s) => !s.pouring && s.pours === i + 1, 8000);
    }
  },
  "m1-pyramid-cone-sphere-measure c:one-pour": async (c) => {
    await c.setSlider(c.slider("원뿔의 높이"), 18);
    await c.click("원뿔 물 붓기");
    await c.waitState((s) => !s.pouring && s.pours === 1, 8000);
  },
  "m1-pyramid-cone-sphere-measure c:third-left": async (c) => {
    await c.press(c.slider("구 내리기"), "End");
    await c.press(c.slider("구 내리기"), "Home");
  },
  "m1-solid-of-revolution s:reshape.2": (c) => moveXY(c, c.slider("꼭짓점 3"), 1.5, 4.5),
  "m1-solid-of-revolution c:make-cylinder-2-3": async (c) => {
    await moveXY(c, c.slider("꼭짓점 2"), 2, 0.5);
    await moveXY(c, c.slider("꼭짓점 3"), 2, 3.5);
    await moveXY(c, c.slider("꼭짓점 4"), 0, 3.5);
  },
  "m1-solid-of-revolution c:make-frustum-1-3": async (c) => {
    await moveXY(c, c.slider("꼭짓점 2"), 3, 0.5);
    await moveXY(c, c.slider("꼭짓점 4"), 0, 4.5);
    await moveXY(c, c.slider("꼭짓점 3"), 1, 4.5);
  },
} satisfies Record<string, Recipe>);

/** 상대도수: 우리 반 도수를 ± 버튼(마우스)으로 */
async function setFreqs(c: Ctx, want: number[]) {
  for (let i = 0; i < want.length; i++)
    await c.until(
      (s) => s.a.freqs[i] === want[i],
      async () => {
        const s = await c.state();
        const name = s.a.freqs[i] < want[i] ? /도수 1 늘리기$/ : /도수 1 줄이기$/;
        await c.card.getByRole("button", { name }).nth(i).click();
      },
      20,
    );
}

/** 동류항 타일: 괄호 풀기 → 끼리끼리 모으기 → 반대 타일과 짝지어 없애기(키보드 Enter) */
async function tidyTiles(c: Ctx) {
  await c.until(
    (s) => s.simplest,
    async () => {
      const open = c.btn("괄호 풀기");
      if (await open.count()) return open.click();
      const s = await c.state();
      if (s.zeroPairs) {
        const negs = c.card.getByRole("button", { name: /^−(x|1) 타일/ });
        const n = await negs.count();
        for (let i = 0; i < n; i++) {
          await c.press(negs.nth(0), "Enter");
          if (!(await c.state()).zeroPairs) return;
        }
        return;
      }
      await c.click("끼리끼리 모으기");
    },
    20,
  );
}

/** 이항 판: x항은 좌변으로, 수는 우변으로 옮기고, 짝 지우기 → 동류항 정리 → x의 계수로 나누기 */
async function transpose(c: Ctx) {
  await c.until(
    (s) => s.solved,
    async () => {
      const s = await c.state();
      if (s.pending) return c.click("짝 지우기(0 만들기)");
      const xRight = c.card.getByRole("button", { name: /^우변의 항 [−+]?\d*x, 건너편으로 옮기기$/ });
      if (await xRight.count()) return xRight.first().click();
      const nLeft = c.card.getByRole("button", { name: /^좌변의 항 [−+]?\d+, 건너편으로 옮기기$/ });
      if (await nLeft.count()) return nLeft.first().click();
      const comb = c.btn("동류항 정리");
      if (await comb.isEnabled()) return comb.click();
      return c.click(/^양변을 .+ 나누기$/);
    },
    20,
  );
}

/** 쌓기나무: 위에서 본 칸 판을 눌러 heights대로 쌓는다(처음은 비어 있다고 본다) */
async function build(c: Ctx, heights: number[][]) {
  for (let r = 0; r < heights.length; r++)
    for (let col = 0; col < heights[r].length; col++)
      for (let k = 0; k < heights[r][col]; k++) await c.card.getByRole("button", { name: new RegExp(`^뒤에서 ${r + 1}번째 줄, 왼쪽에서 ${col + 1}번째 칸`) }).click();
}
const frontOf = (h: number[][], H: number) => {
  const col = h[0].map((_, j) => Math.max(0, ...h.map((row) => row[j])));
  return Array.from({ length: H }, (_, i) => col.map((v) => (v > H - 1 - i ? 1 : 0)));
};
const sideOf = (h: number[][], H: number) => {
  const line = h.map((_, j) => Math.max(0, ...h[h.length - 1 - j]));
  return Array.from({ length: H }, (_, i) => line.map((v) => (v > H - 1 - i ? 1 : 0)));
};
/** 그림판: 위젯이 알려 준 쌓기나무 모양(heights)에서 정답 그림을 계산해 그 칸들을 누른다 */
async function sketch(c: Ctx, truth: (h: number[][]) => number[][]) {
  const g = truth((await c.state()).heights);
  const pad = c.card.getByRole("group", { name: /그려 보세요$/ });
  for (let r = 0; r < g.length; r++)
    for (let col = 0; col < g[r].length; col++)
      if (g[r][col]) await c.press(pad.getByRole("button", { name: `${r + 1}번째 줄 ${col + 1}번째 칸` }), "Enter");
}

/* ───────── 중2 ───────── */

/** 풀이 판(부등식): x항 → 좌변, 상수항 → 우변, x의 계수로 나누며 음수면 부등호 방향 바꾸기 */
async function solveInequalityBoard(c: Ctx) {
  await c.until(
    (s) => s.solved,
    async () => {
      const s = await c.state();
      if (s.choosing) return c.click(s.a < 0 ? "부등호 방향 바꾸기" : "부등호 방향 그대로");
      if (s.c !== 0) return c.click("x항을 좌변으로 이항");
      if (s.b !== 0) return c.click("상수항을 우변으로 이항");
      return c.click("양변을 x의 계수로 나누기");
    },
    8,
  );
}

/** 해를 수직선에: 경계의 점은 키보드로, 방향과 ●/○는 마우스로 */
async function markRay(c: Ctx, boundary: number, dir: "left" | "right", closed: boolean) {
  await c.setSlider(c.slider("경계의 수"), boundary);
  await radio(c, "색칠할 방향", dir === "left" ? "경계보다 작은 쪽" : "경계보다 큰 쪽");
  if ((await c.state()).closed !== closed) await c.card.getByRole("switch", { name: /^경계의 수/ }).click();
}

/** 가감법 작업대: 곱할 수를 맞춰 한 미지수를 없앤 뒤 남은 식을 풀고 대입 */
async function eliminate(c: Ctx, m: number, n: number) {
  await stepTo(c, "①에 곱할 수", (s) => s.m, m);
  await stepTo(c, "②에 곱할 수", (s) => s.n, n);
  await c.click("남은 식 풀기");
  await c.click(/에 대입하기$/);
}

/** 대입법: ②에서 ①이 풀려 있는 문자 자리를 누르고 끝까지 */
async function substitute(c: Ctx, v: "x" | "y") {
  await c.click(`②의 ${v} 자리에 ①을 넣기`);
  for (const b of ["괄호 풀기", "정리해서 풀기", "①에 대입하기"]) await c.click(b);
}

/** 순서쌍 찾기: x, y를 ± 버튼으로 맞춰 해마다 한 번씩 들른다 */
async function visitPairs(c: Ctx, pairs: [number, number][]) {
  for (const [x, y] of pairs) {
    await stepTo(c, "x", (s) => s.x, x);
    await stepTo(c, "y", (s) => s.y, y);
  }
}

/** 탐색 점(2차원)을 키보드로 (x, y)에 */
const probeTo = (c: Ctx, x: number, y: number) => moveXY(c, c.slider("탐색 점"), x, y, async () => (await c.state()).probe);
/** 기울기 계단의 점 P/Q를 키보드로 (x, y)에 */
const pointTo = (c: Ctx, name: "P" | "Q", x: number, y: number) =>
  moveXY(c, c.slider(`점 ${name}`), x, y, async () => (await c.state())[name === "P" ? "p" : "q"]);

Object.assign(RECIPES, {
  // 함수의 뜻
  "m2-function-concept c:find-input": (c) => stepTo(c, "넣는 수 x", (s) => s.x, 5),
  "m2-function-concept c:mystery-machine": (c) =>
    // 규칙을 모르니 수를 하나씩 올려 넣어 보다가 0이 나오면 멈춘다
    c.until((s) => s.value === 0, () => c.card.getByRole("group", { name: "넣는 수 x" }).getByRole("button", { name: "늘리기" }).click(), 10),

  // 연립방정식과 그래프
  "m2-graph-simultaneous s:move-the-line.2": (c) => seek(c, c.slider("② y절편 손잡이"), (s) => s.b2, 4), // y = −x + 4
  "m2-graph-simultaneous c:hunt-solution": (c) => probeTo(c, 3, 1),
  "m2-graph-simultaneous c:make-no-solution": (c) => c.setSlider(c.slider("② 기울기"), -0.5),

  // 부등식의 성질
  "m2-inequality s:multiply-divide.2": (c) => stepTo(c, "계산할 수", (s) => s.k, -3),
  "m2-inequality c:flip-puzzle": async (c) => {
    await radio(c, "양쪽에 똑같이 할 계산", "나누기");
    await stepTo(c, "계산할 수", (s) => s.k, -2);
  },

  // 일차함수와 일차방정식
  "m2-linear-function-equation s:graph-from-equation.1": async (c) => {
    await seek(c, c.slider("x축 위의 점"), (s) => s.xIntercept, 2);
    await seek(c, c.slider("y축 위의 점"), (s) => s.yIntercept, 3);
  },
  "m2-linear-function-equation c:find-four-solutions": async (c) => {
    for (const [x, y] of [[0, 3], [2, 2], [4, 1], [6, 0]]) await probeTo(c, x, y);
  },
  "m2-linear-function-equation c:draw-general-form": async (c) => {
    await c.setSlider(c.slider("a"), 0.5);
    await c.setSlider(c.slider("b"), -2);
  },

  // 일차함수의 식 구하기
  "m2-linear-function-expression c:walk-to-five": async (c) => {
    await c.setSlider(c.slider("기울기"), -2);
    await stepTo(c, "y축 쪽으로 걸음 수", (s) => s.steps, 2);
  },

  // 일차함수의 그래프
  "m2-linear-function-graph s:draw-with-intercepts.2": async (c) => {
    await seek(c, c.slider("x축 위의 점"), (s) => s.xIntercept, 2);
    await seek(c, c.slider("y축 위의 점"), (s) => s.yIntercept, 4);
  },
  "m2-linear-function-graph c:shift-through-point": async (c) => {
    // 마우스로 y절편 손잡이를 위로 끌어 본 뒤 키보드로 마무리
    const knob = c.slider("y절편 손잡이");
    await c.dragBy(knob, 0, -40);
    await seek(c, knob, (s) => s.b, 3);
  },

  // 일차부등식
  "m2-linear-inequality s:divide-negative.2": (c) => solveInequalityBoard(c),
  "m2-linear-inequality s:number-line.2": (c) => markRay(c, -2, "left", false),
  "m2-linear-inequality c:solver-puzzle": (c) => solveInequalityBoard(c),
  "m2-linear-inequality c:mark-puzzle": (c) => markRay(c, -3, "right", true),

  // 연립방정식의 활용
  "m2-simultaneous-application s:check-answer.2": (c) => c.setSlider(c.slider("토끼의 수"), 12),
  "m2-simultaneous-application c:bikes-puzzle": async (c) => {
    await stepTo(c, "두발자전거의 수 x", (s) => s.a, 5);
    await stepTo(c, "세발자전거의 수 y", (s) => s.b, 4);
  },

  // 연립방정식의 풀이
  "m2-simultaneous-equations s:elimination-scale.2": (c) => eliminate(c, 2, 3), // 4x + 6y, 9x − 6y → 더하면 y가 사라진다
  "m2-simultaneous-equations s:substitution.2": (c) => substitute(c, "x"),
  "m2-simultaneous-equations c:bench-puzzle": (c) => eliminate(c, 2, 3), // 6x + 8y, 6x − 9y → 빼면 x가 사라진다
  "m2-simultaneous-equations c:slot-puzzle": (c) => substitute(c, "y"),

  // 기울기
  "m2-slope s:parallel.3": (c) => pointTo(c, "Q", 0, 4),
  "m2-slope s:draw-with-slope.1": async (c) => {
    await pointTo(c, "P", 0, 2);
    await pointTo(c, "Q", 3, 0);
  },
  "m2-slope c:make-slope": async (c) => {
    // 마우스로 Q를 왼쪽 아래로 끌어 본 뒤 키보드로 원점에
    await c.dragBy(c.slider("점 Q"), -30, 30);
    await pointTo(c, "Q", 0, 0);
  },

  // 미지수가 2개인 일차방정식
  "m2-two-variable-equation s:solution-pair.2": (c) => visitPairs(c, [[1, 3], [3, 2], [5, 1]]),
  "m2-two-variable-equation c:all-pairs-puzzle": (c) => visitPairs(c, [[2, 9], [4, 6], [6, 3]]),
} satisfies Record<string, Recipe>);

type XY = [number, number];

/** 상태에 적힌 좌표(read)를 보며 키보드로 점을 (x, y)로 */
const keyTo = (c: Ctx, name: string, read: (s: any) => XY, x: number, y: number) => moveXY(c, c.slider(name), x, y, async () => read(await c.state()));

/** 상태가 더 바뀌지 않을 때까지 기다렸다가 읽는다 */
async function settledState(c: Ctx) {
  let prev = JSON.stringify(await c.state());
  for (let i = 0; i < 20; i++) {
    await c.wait(60);
    const now = JSON.stringify(await c.state());
    if (now === prev) break;
    prev = now;
  }
  return c.state();
}

/**
 * 마우스로 점을 잡고 수학 좌표 target 쪽으로 끈다. 자석처럼 붙는 점(화살표 걸음으로는 정확히 못 가는 자리)에 쓴다.
 * 화면 배율은 모르므로, 끈 만큼 좌표가 얼마나 바뀌었는지 보고 고쳐 가며 done이 될 때까지 다가간다.
 */
async function dragPointTo(c: Ctx, loc: Locator, read: (s: any) => XY, target: XY, done: (s: any) => boolean) {
  await loc.scrollIntoViewIfNeeded();
  const box = await loc.boundingBox();
  if (!box) throw new Error("끌 점이 화면에 없음");
  const m0: XY = [box.x + box.width / 2, box.y + box.height / 2];
  const p0 = read(await c.state());
  let m = m0;
  let scale = 40; // 1칸이 몇 px인지(어림값에서 시작)
  await c.page.mouse.move(m[0], m[1]);
  await c.page.mouse.down();
  try {
    for (let i = 0; i < 10; i++) {
      const s = await settledState(c);
      if (done(s)) return;
      const p = read(s);
      const moved = Math.hypot(p[0] - p0[0], p[1] - p0[1]);
      if (moved > 0.3) scale = Math.hypot(m[0] - m0[0], m[1] - m0[1]) / moved;
      m = [m[0] + (target[0] - p[0]) * scale, m[1] - (target[1] - p[1]) * scale];
      await c.page.mouse.move(m[0], m[1], { steps: 8 });
    }
    const s = await settledState(c);
    if (!done(s)) throw new Error(`점을 (${target})로 못 끎: ${JSON.stringify(read(s))}`);
  } finally {
    await c.page.mouse.up();
  }
}

/** 세 변이 a(밑변), b, c인 삼각형에서 밑변 왼쪽 끝을 원점으로 본 꼭짓점 */
const apexOf = (a: number, b: number, c: number): XY => {
  const x = (a * a + c * c - b * b) / (2 * a);
  return [x, Math.sqrt(c * c - x * x)];
};

Object.assign(RECIPES, {
  // 삼각형의 외심과 내심
  // B(−3, −1), C(3, −1)은 고정. A를 B 바로 위로 옮기면 ∠B가 직각
  "m2-circumcenter-incenter s:circumcenter-position.1": (c) => keyTo(c, "꼭짓점 A", (s) => s.A, -3, 3),
  // 이등변삼각형(5, 5, 6)의 내심은 (0, 0.5). 가까이 가면 붙는다
  "m2-circumcenter-incenter s:incenter.1": (c) => dragPointTo(c, c.slider("점 P"), (s) => s.P, [0, 0.5], (s) => s.atCenter),
  // A를 C보다 오른쪽으로 넘기면 ∠C가 둔각
  "m2-circumcenter-incenter c:circumcenter-outside": (c) => c.until((s) => s.where === "outside", () => c.press(c.slider("꼭짓점 A"), "ArrowRight"), 12),

  // 이등변삼각형
  "m2-isosceles-triangle s:base-angles.0": (c) => keyTo(c, "꼭짓점 A", (s) => s.A, 0, 2.5),
  "m2-isosceles-triangle s:converse.1": (c) => c.setSlider(c.slider("∠C"), 50),
  "m2-isosceles-triangle c:make-base-55": (c) => c.setSlider(c.slider("꼭지각 ∠A"), 70),
  // 밑변이 6이므로 높이가 3일 때 꼭지각이 직각
  "m2-isosceles-triangle c:right-isosceles": (c) => keyTo(c, "꼭짓점 A", (s) => s.A, 0, 3),

  // 삼각형의 두 변의 중점, 무게중심
  "m2-midpoint-centroid s:why-half.1": async (c) => seek(c, c.slider("변 AC 위의 점 E"), (s) => s.ns, (await c.state()).nt),
  "m2-midpoint-centroid c:find-balance": async (c) => {
    // 받침점은 (6.5, 1.8)에서 시작하고 무게중심은 (6, 3.17)쯤. 왼쪽으로 조금, 그다음 위로 올리다 보면 붙는다
    const P = c.slider("받침점 P");
    await c.press(P, "ArrowLeft", 2);
    await c.until((s) => s.balanced, () => c.press(P, "ArrowUp"), 8);
  },
  // MN = BC ÷ 2이므로 BC를 7로
  "m2-midpoint-centroid c:make-mn": (c) => keyTo(c, "꼭짓점 C", (s) => s.C, 8, 1),

  // 평행선 사이의 선분의 길이의 비
  "m2-parallel-line-ratio s:converse.1": async (c) => seek(c, c.slider("변 AC 위의 점 E"), (s) => s.ns, (await c.state()).nt),
  "m2-parallel-line-ratio c:set-one-to-three": (c) => seek(c, c.slider("가운데 직선 m"), (s) => s.nt, 3),

  // 평행사변형: D = A + C − B
  "m2-parallelogram s:conditions.1": (c) => keyTo(c, "꼭짓점 D", (s) => s.D, 4, 2),
  // D를 안쪽으로 당겨 등변사다리꼴로(AD ∥ BC, AB = DC)
  "m2-parallelogram s:not-enough.1": (c) => keyTo(c, "꼭짓점 D", (s) => s.D, 0, 2),
  "m2-parallelogram c:fourth-vertex": (c) => keyTo(c, "꼭짓점 D", (s) => s.D, 4, 2),

  // 피타고라스 정리
  "m2-pythagorean s:proof.1": async (c) => {
    // 하나는 마우스로 끝까지 끌고(오른쪽 아래 삼각형은 위로 b칸), 나머지는 키보드로
    await c.dragBy(c.slider("오른쪽 아래 삼각형"), 0, -400, 16);
    await c.waitState((s) => s.moved === 1);
    await c.press(c.slider("오른쪽 위 삼각형"), "Enter");
    await c.press(c.slider("왼쪽 위 삼각형"), "Enter");
  },
  // 9 + 4 = 13
  "m2-pythagorean c:make-thirteen": (c) => c.setSlider(c.slider("점 A (변 b의 길이)"), 2, { vertical: true }),
  "m2-pythagorean c:right-angle-hinge": (c) => seek(c, c.slider("꼭짓점 A"), (s) => s.angle, 90),

  // 직각삼각형의 합동 조건
  // B(−3, 0)에서 35° 방향으로 5만큼 간 자리 하나뿐
  "m2-right-triangle-congruence s:rha.0": (c) => {
    const t = (35 * Math.PI) / 180;
    return dragPointTo(c, c.slider("꼭짓점 A"), (s) => s.A, [-3 + 5 * Math.cos(t), 5 * Math.sin(t)], (s) => s.complete);
  },
  "m2-right-triangle-congruence s:angle-bisector.1": async (c) => {
    // 변 OY가 3 : 4로 기울어 있어 거리가 같은 점은 x = 2y 위에 있다
    for (const [x, y] of [[2, 1], [4, 2], [6, 3]]) await keyTo(c, "점 P", (s) => s.P, x, y);
  },
  // 다른 한 변이 빗변만큼 길어지면 삼각형이 안 된다
  "m2-right-triangle-congruence c:no-triangle": (c) => c.setSlider(c.slider("변 BC"), 4),
  "m2-right-triangle-congruence c:distance-three": (c) => keyTo(c, "점 P", (s) => s.P, 6, 3),

  // 닮음
  "m2-similarity c:make-similar": async (c) => {
    await c.setSlider(c.slider("가로 배율"), 1.5);
    await c.setSlider(c.slider("세로 배율"), 1.5);
  },

  // 여러 가지 사각형(평행사변형 모드: D는 따라온다)
  "m2-special-quadrilaterals s:rectangle.1": (c) => keyTo(c, "꼭짓점 A", (s) => s.A, -4, 2),
  // AB가 (1, 3)이므로 BC를 (3, 1)로 하면 길이가 같다
  "m2-special-quadrilaterals s:rhombus.1": (c) => keyTo(c, "꼭짓점 C", (s) => s.C, 1, 0),
  "m2-special-quadrilaterals s:isosceles-trapezoid.1": (c) => keyTo(c, "꼭짓점 D", (s) => s.D, 2, 2),
  "m2-special-quadrilaterals c:make-rhombus": (c) => keyTo(c, "꼭짓점 C", (s) => s.C, 1, 0),
  // AB가 (1, 3)이므로 BC를 (3, −1)로 하면 수직이고 길이가 같다
  "m2-special-quadrilaterals c:tilted-square": (c) => keyTo(c, "꼭짓점 C", (s) => s.C, 1, -2),

  // 삼각형의 닮음 조건(△ABC의 세 변 4, 3.5, 2.5, E는 (5.6, 0.6))
  "m2-triangle-similarity s:one-angle.1": (c) => {
    // ∠E = ∠B인 반직선 위, 닮음이 되는 자리(E에서 3.75)보다 가까운 2만큼 떨어진 곳
    const [x, y] = apexOf(4, 3.5, 2.5);
    return dragPointTo(c, c.slider("꼭짓점 D"), (s) => s.D, [5.6 + (2 * x) / 2.5, 0.6 + (2 * y) / 2.5], (s) => s.complete && !s.similar);
  },
  "m2-triangle-similarity c:shrink-sss": (c) => {
    const [x, y] = apexOf(4, 3.5, 2.5);
    return dragPointTo(c, c.slider("꼭짓점 D"), (s) => s.D, [5.6 + x / 2, 0.6 + y / 2], (s) => s.similar);
  },
} satisfies Record<string, Recipe>);

/** 주사위 표: 주사위 A의 눈 x, 주사위 B의 눈 y가 조건에 맞는 칸을 눌러 칠한다(지금 고른 사건으로) */
async function paintDice(c: Ctx, pred: (x: number, y: number) => boolean) {
  for (let x = 1; x <= 6; x++)
    for (let y = 1; y <= 6; y++)
      if (pred(x, y)) await c.card.getByRole("button", { name: new RegExp(`^주사위 A ${x}, 주사위 B ${y}(,|$)`) }).click();
}
/** 주사위 표(사건 두 개): 분홍(첫째 사건)을 칠하고, '칠할 사건'을 둘째로 바꿔 파랑을 칠한다 */
async function paintTwoEvents(c: Ctx, second: string, predA: (x: number, y: number) => boolean, predB: (x: number, y: number) => boolean) {
  await paintDice(c, predA);
  await radio(c, "칠할 사건", second);
  await paintDice(c, predB);
}
/** 동류항 카드에 적힌 식에서 문자 부분(x^{2}, x, 상수항은 "")만 */
const termKey = (tex: string) => tex.replace(/\s/g, "").replace(/^[+-]?\d*/, "");

Object.assign(RECIPES, {
  // 경우의 수
  "m2-counting s:event.2": (c) => paintDice(c, (x, y) => Math.abs(x - y) === 2),
  "m2-counting s:sum-rule.1": (c) =>
    paintTwoEvents(
      c,
      "합이 9",
      (x, y) => x + y === 4,
      (x, y) => x + y === 9,
    ),
  "m2-counting c:icecream-24": async (c) => {
    // 4 × 2 × 3 = 24
    await stepTo(c, "맛 가짓수", (s) => s.counts[0], 4);
    await stepTo(c, "그릇 가짓수", (s) => s.counts[2], 3);
  },
  "m2-counting c:odd-product": (c) => paintDice(c, (x, y) => (x * y) % 2 === 1),

  // 확률
  "m2-probability s:use.2": (c) => paintDice(c, (x, y) => x === y),
  "m2-probability c:product-twelve": (c) => paintDice(c, (x, y) => x * y === 12),
  "m2-probability c:sum-multiple-of-four": (c) => paintDice(c, (x, y) => (x + y) % 4 === 0),

  // 확률의 계산
  "m2-probability-rules s:addition.1": (c) =>
    paintTwoEvents(
      c,
      "합이 10",
      (x, y) => x + y === 3,
      (x, y) => x + y === 10,
    ),
  "m2-probability-rules c:design-quarter": async (c) => {
    // 2/4 × 3/6 = 1/4
    await stepTo(c, "A 칸 수", (s) => s.a, 2);
    await stepTo(c, "B 칸 수", (s) => s.b, 3);
  },
  "m2-probability-rules c:design-at-least": async (c) => {
    // 둘 다 안 일어나는 칸이 3 × 2 = 6칸이면 적어도 하나는 18/24
    await stepTo(c, "A 칸 수", (s) => s.a, 1);
    await stepTo(c, "B 칸 수", (s) => s.b, 4);
  },

  // 지수법칙
  "m2-exponent-laws c:rows-twelve": async (c) => {
    await stepTo(c, "안쪽 지수", (s) => s.m, 3);
    await stepTo(c, "바깥 지수", (s) => s.n, 4);
  },
  "m2-exponent-laws c:leftover-below": async (c) => {
    await stepTo(c, "나누는 쪽 지수", (s) => s.n, 7);
    await c.until(
      (s) => s.done,
      () => c.click("한 쌍 약분하기"),
      10,
    );
  },

  // 단항식의 곱셈과 나눗셈
  "m2-monomial-operations c:area-twelve": async (c) => {
    await stepTo(c, "가로 a의 계수", (s) => s.w, 4);
    await stepTo(c, "세로 b의 계수", (s) => s.coefs[0], 3);
  },
  "m2-monomial-operations c:cancel-all": async (c) => {
    // 계수 → x 두 쌍 → y 세 쌍. 지워진 글자 버튼은 꺼지므로 아직 남은 첫 글자를 누른다
    await c.card.getByRole("button", { name: /^분자의 계수 .*눌러서 약분$/ }).click();
    for (const v of ["x", "y"])
      await c.until(
        (s) => s.coefDone && (v === "x" ? s.cancelledX === 2 : s.cancelledY === 3),
        () => c.card.getByRole("button", { name: `분자의 ${v}, 눌러서 약분` }).first().click(),
        6,
      );
  },

  // 다항식의 계산
  "m2-polynomial-operations c:vanishing-x": async (c) => {
    await c.until(
      (s) => s.groups === 0,
      () => c.click("괄호 풀기"),
      4,
    );
    // 문자 부분이 같은 카드 둘을 차례로 눌러 합친다
    const cards = c.card.locator("button[aria-pressed]");
    await c.until(
      (s) => s.simplest,
      async () => {
        const keys = (await cards.locator("annotation").allTextContents()).map(termKey);
        const j = keys.findIndex((k: string, i: number) => keys.indexOf(k) < i);
        const i = keys.indexOf(keys[j]);
        const merges = (await c.state()).merges;
        // 첫 클릭은 고르기만 하므로 둘째를 누를 때까지 카드 순서가 그대로다
        await cards.nth(i).click();
        await cards.nth(j).click();
        await c.waitState((s) => s.merges === merges + 1);
      },
      8,
    );
  },
  "m2-polynomial-operations c:find-monomial": async (c) => {
    await stepTo(c, "단항식의 계수", (s) => s.monoCoef, -3);
    for (let i = 1; i <= 3; i++) await c.card.getByRole("button", { name: `${i}번째 항에 단항식 곱하기` }).click();
  },
  "m2-polynomial-operations c:area-height": async (c) => {
    await stepTo(c, "세로 x의 계수", (s) => s.coefs[0], 4);
    await stepTo(c, "세로 상수항", (s) => s.coefs[1], 2);
  },

  // 유한소수와 순환소수
  "m2-repeating-decimal c:period-six": async (c) => {
    // 1/7 = 0.142857…
    await stepTo(c, "분모", (s) => s.den, 7);
    await c.until(
      (s) => s.repeating,
      () => c.click("한 자리 더"),
      12,
    );
  },
  "m2-repeating-decimal c:make-thousand": async (c) => {
    // 21/56 = 3/8로 약분해야 7이 사라진다. 8 = 2³이니 5를 세 번
    await c.click("약분하기");
    await c.waitState((s) => s.reduced);
    await c.until(
      (s) => s.den === 1000,
      () => c.click("분자·분모에 ×5"),
      5,
    );
  },

  // 순환소수를 분수로
  "m2-repeating-decimal-to-fraction c:align-416": async (c) => {
    // 아래 식의 배수는 위 식보다 작아야 하니 위 식부터
    await stepTo(c, "위 식의 배수", (s) => s.m, 3);
    await stepTo(c, "아래 식의 배수", (s) => s.n, 2);
  },
} satisfies Record<string, Recipe>);

/* ───────── 중3 ───────── */

/** 이차식 타일 직사각형: 변 ax + p, cx + q를 스테퍼로 맞춘다(x의 계수 스테퍼는 maxX > 1일 때만 있다) */
async function tileSides(c: Ctx, p: number, q: number, a?: number) {
  if (a !== undefined) await stepTo(c, "가로 x의 계수", (s) => s.a, a);
  await stepTo(c, "가로 상수항", (s) => s.p, p);
  await stepTo(c, "세로 상수항", (s) => s.q, q);
}
/** 포물선 옮기기: a는 슬라이더로, 꼭짓점은 손잡이를 키보드로 (p, q)까지 */
async function parabola(c: Ctx, a: number | null, p: number, q: number) {
  if (a !== null) await c.setSlider(c.slider("a"), a);
  await moveXY(c, c.slider("꼭짓점 손잡이"), p, q);
}

Object.assign(RECIPES, {
  // 인수분해: 공통인수, 타일 직사각형
  "m3-factorization c:area-common": async (c) => {
    // 4x(2x + 3)
    await stepTo(c, "가로 x의 계수", (s) => s.w, 4);
    await stepTo(c, "세로 x의 계수", (s) => s.coefs[0], 2);
    await stepTo(c, "세로 상수항", (s) => s.coefs[1], 3);
  },
  "m3-factorization c:tile-common": (c) => tileSides(c, 0, 4),
  "m3-factorization-formulas c:tile-signs": (c) => tileSides(c, 5, -3),
  "m3-factorization-formulas c:tile-ac": (c) => tileSides(c, 2, -2, 3), // (3x + 2)(x − 2)

  // 무리수와 실수
  "m3-irrational-real c:plot-two-minus-root5": async (c) => {
    // 중심이나 직사각형을 바꾸면 대각선이 처음 자리로 돌아가므로, 돌리기는 맨 나중에
    await c.setSlider(c.slider("컴퍼스 중심(직사각형의 꼭짓점)"), 2);
    await stepTo(c, "가로", (s) => s.a, 2);
    const tip = c.slider("대각선 끝(원을 따라 돌리기)");
    await c.until((s) => s.side === "left", () => c.press(tip, "ArrowUp"), 80);
  },
  "m3-irrational-real c:root7-digits": async (c) => {
    // 자리마다 "이 칸으로 확대"가 켜질 때까지 숫자를 올린다: 2 → 2.6 → 2.64 → 2.645
    const zoom = c.btn("이 칸으로 확대");
    for (let level = 0; level <= 3; level++) {
      const inc = stepper(c, /^(정수 부분|소수 \d째 자리)$/).getByRole("button", { name: "늘리기" });
      for (let d = 0; d < 9 && (await zoom.isDisabled()); d++) await inc.click();
      await zoom.click();
      await c.waitState((s) => s.places === level);
    }
  },

  // 완전제곱식
  "m3-perfect-square c:complete-25": async (c) => {
    await stepTo(c, "x 막대 수", (s) => s.b, 10);
    await stepTo(c, "오른쪽에 붙인 막대", (s) => s.k, 5);
  },

  // 곱셈 공식: 합과 차의 곱
  "m3-polynomial-multiplication c:vanishing-bars": (c) => tileSides(c, 4, -4),

  // 이차방정식의 활용
  "m3-quadratic-application s:two-moments.5": async (c) => {
    // 올라갈 때(1초)와 내려올 때(5초) 두 순간에 모두 멈춘다
    await c.setSlider(c.slider("시간 t"), 1);
    await c.waitState((s) => s.hits.length === 1);
    await c.setSlider(c.slider("시간 t"), 5);
  },
  "m3-quadratic-application c:garden-puzzle": (c) => c.setSlider(c.slider("길의 폭 x"), 2), // (16 − x)(12 − x) = 140

  // 이차방정식의 해
  "m3-quadratic-equation c:find-both-puzzle": async (c) => {
    // (2x − 3)(x + 2) = 0
    await c.setSlider(c.slider("x의 값"), 1.5);
    await c.waitState((s) => s.found.length === 1);
    await c.setSlider(c.slider("x의 값"), -2);
  },

  // 완전제곱식으로 풀기, 근의 공식
  "m3-quadratic-formula c:complete-puzzle": async (c) => {
    // 막대 8개를 반씩 나누고 귀퉁이 4 × 4를 채운다
    await stepTo(c, "오른쪽 막대 수", (s) => s.k, 4);
    await stepTo(c, "귀퉁이에 채운 넓이", (s) => s.n, 16);
  },
  "m3-quadratic-formula c:one-root-puzzle": (c) => stepTo(c, "c", (s) => s.c, 2), // 16 − 8c = 0

  // 이차함수 y = ax²
  "m3-quadratic-function c:puzzle-through-point": (c) => c.setSlider(c.slider("a"), -0.5),

  // 이차함수 y = ax² + bx + c
  "m3-quadratic-general-form s:draw.1": (c) => parabola(c, -1, -1, 4), // −(x + 1)² + 4
  "m3-quadratic-general-form c:puzzle-vertex-1-2": async (c) => {
    // −(x − 1)² + 2 = −x² + 2x + 1
    await c.setSlider(c.slider("a"), -1);
    await c.setSlider(c.slider("b"), 2);
    await c.setSlider(c.slider("c"), 1);
  },

  // 이차함수 그래프의 평행이동
  "m3-quadratic-translation s:shape-stays.2": (c) => parabola(c, -1, 2, 3),
  "m3-quadratic-translation c:puzzle-two-marks": (c) => parabola(c, null, 2, -1), // 축은 두 점의 한가운데 x = 2

  // 제곱근의 덧셈·뺄셈, 곱셈·나눗셈
  "m3-radical-add-sub c:three-rods-50": async (c) => {
    // √2 + 2√2 + 2√2 = 5√2
    await c.click("√2 막대 더하기");
    await c.click("√8 막대 더하기", 2);
  },
  "m3-radical-mul-div c:simplify-180": async (c) => {
    // 180 = 2² × 3² × 5: 짝이 있는 2와 3을 꺼낸다
    await c.click("근호 안의 2");
    await c.waitState((s) => s.coef === 2);
    await c.click("근호 안의 3");
  },
  "m3-radical-mul-div c:smallest-multiplier": (c) => stepTo(c, "곱할 수", (s) => s.k, 3),

  // 제곱근: 기울어진 정사각형
  "m3-square-root c:area-ten": (c) => c.setSlider(c.slider("아래쪽 꼭짓점"), 3), // 3² + 1² = 10
} satisfies Record<string, Recipe>);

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
    // 원래 중심은 (0, −1.5)(두 현의 수직이등분선이 만나는 곳). P를 먼저 위로, 그다음 옆으로. 가까이 가면 중심에 붙는다
    c.until(
      (s) => s.atCenter,
      async () => {
        const [x, y] = (await c.state()).P;
        const key = Math.abs(y + 1.5) > 0.15 ? (y < -1.5 ? "ArrowUp" : "ArrowDown") : x > 0 ? "ArrowLeft" : "ArrowRight";
        await c.press(c.slider("점 P"), key);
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
