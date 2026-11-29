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
  "e6-fraction-division c:cup-size": (c) => stepTo(c, "나누는 수 분모", (s) => s.d, 8),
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

/* ───────── 고1: 함수, 유리함수와 무리함수 ───────── */

/** 화살표 대응: X의 원소를 고른 뒤 Y의 원소를 눌러 화살표를 잇거나 지운다(keyboard면 Enter로) */
async function tapArrow(c: Ctx, x: string | number, ys: (string | number)[], keyboard = false) {
  const from = c.btn(`X의 원소 ${x}`);
  if (keyboard) await c.press(from, "Enter");
  else await from.click();
  for (const y of ys) {
    const to = c.card.getByRole("button", { name: new RegExp(`^Y의 원소 ${y},`) }).first();
    if (keyboard) await c.press(to, "Enter");
    else await to.click();
    await c.wait(40);
  }
}

Object.assign(RECIPES, {
  // 함수와 일대일대응: 화살표 잇기
  "h1-function c:injective-not-bijective": async (c) => {
    await tapArrow(c, 1, ["b"]);
    await tapArrow(c, 2, ["c"]);
    await tapArrow(c, 3, ["d"]);
  },
  "h1-function c:bijection-with-conditions": async (c) => {
    // 처음 화살표 1→1, 2→2를 지우고 다시 잇는다(키보드)
    await tapArrow(c, 1, [1, 3], true);
    await tapArrow(c, 2, [2, 4], true);
    await tapArrow(c, 3, [1], true);
    await tapArrow(c, 4, [2], true);
  },

  // 합성함수: 순서를 바꾸고 x 맞추기, 뒤 기계의 계수 맞추기
  "h1-composite-function c:make-eleven": async (c) => {
    await c.card.getByRole("radiogroup", { name: "기계의 순서" }).getByRole("radio", { name: "g 먼저, 그다음 f" }).click();
    await stepTo(c, "넣는 수 x", (s) => s.x, 4);
  },
  "h1-composite-function c:find-g": async (c) => {
    await stepTo(c, "g의 x의 계수", (s) => s.g[1], 3);
    await stepTo(c, "g의 상수항", (s) => s.g[0], -2);
  },

  // 역함수: 일대일대응으로 고치기, 역함수의 그래프가 두 점을 지나게
  "h1-inverse-function c:make-invertible": async (c) => {
    await tapArrow(c, 1, ["a", "d"]);
    await tapArrow(c, 2, ["a", "b"]);
    await tapArrow(c, 3, ["c", "a"]);
    await tapArrow(c, 4, ["c"]);
  },
  "h1-inverse-function c:inverse-through-points": async (c) => {
    await c.setSlider(c.slider("a"), 2);
    await c.setSlider(c.slider("b"), 1);
  },

  // 유리함수: 점근선의 교점을 키보드로 옮기고 k 맞추기
  "h1-rational-function c:place-asymptotes": async (c) => {
    const cross = c.slider("두 점근선이 만나는 점");
    await c.press(cross, "ArrowRight", 2);
    await c.press(cross, "ArrowDown", 1);
    await c.setSlider(c.slider("k"), 3);
  },
  "h1-rational-function c:three-points": async (c) => {
    await c.setSlider(c.slider("k"), -2);
    await c.setSlider(c.slider("p"), -1);
    await c.setSlider(c.slider("q"), 1);
  },

  // 무리함수: 시작하는 점을 옮기고 a와 부호 맞추기
  "h1-irrational-function c:start-and-points": async (c) => {
    const start = c.slider("그래프가 시작하는 점");
    await c.press(start, "ArrowLeft", 2);
    await c.press(start, "ArrowUp", 1);
    await c.setSlider(c.slider("a"), 2);
  },
  "h1-irrational-function c:three-points-hidden": async (c) => {
    await c.card.getByRole("radiogroup", { name: "근호 앞의 부호" }).getByRole("radio", { name: "근호 앞 부호 음" }).click();
    await c.setSlider(c.slider("a"), -1);
    await c.setSlider(c.slider("p"), 3);
    await c.setSlider(c.slider("q"), 2);
  },
} satisfies Record<string, Recipe>);

/* ───────── 고1: 복소수와 이차방정식, 이차방정식과 이차함수 ───────── */

Object.assign(RECIPES, {
  // 복소수: 지수는 ± 버튼, 곱셈 표는 c·d를 맞추고 i² 칸을 누른다
  "h1-complex-number c:minus-i-puzzle": (c) => stepTo(c, "지수 n", (s) => s.n, 23),
  "h1-complex-number c:real-product-puzzle": async (c) => {
    await stepTo(c, "c", (s) => s.c, 2);
    await stepTo(c, "d", (s) => s.d, -3);
    await c.click(/^i 제곱 칸: 눌러서/);
  },

  // 판별식: 계수를 ± 버튼으로
  "h1-discriminant c:imaginary-puzzle": (c) => stepTo(c, "c", (s) => s.c, 3),
  "h1-discriminant c:negative-b-puzzle": (c) => stepTo(c, "b", (s) => s.b, -6),

  // 근과 계수의 관계: 수직선 위 두 근을 키보드로, 켤레근은 ± 버튼으로
  "h1-roots-coefficients c:make-equation-puzzle": async (c) => {
    await c.setSlider(c.slider("근 α"), -4);
    await c.setSlider(c.slider("근 β"), 2);
  },
  "h1-roots-coefficients c:conjugate-puzzle": async (c) => {
    await stepTo(c, "p", (s) => s.p, 2);
    await stepTo(c, "q", (s) => s.q, 3);
  },

  // 이차방정식과 이차함수: 꼭짓점을 키보드로 올리고, 직선은 슬라이더로
  "h1-quadratic-eq-function c:touch-x-axis-puzzle": (c) => c.setSlider(c.slider("포물선의 꼭짓점"), 4, { vertical: true }),
  "h1-quadratic-eq-function c:tangent-line-puzzle": (c) => c.setSlider(c.slider("직선이 y축과 만나는 점"), -1, { vertical: true }),
  "h1-quadratic-eq-function c:tangent-slope-puzzle": (c) => c.setSlider(c.slider("직선의 기울기"), -4),

  // 최대·최소: 범위의 양 끝을 키보드로
  "h1-quadratic-max-min c:range-puzzle": async (c) => {
    await c.setSlider(c.slider("범위의 오른쪽 끝"), 4);
    await c.setSlider(c.slider("범위의 왼쪽 끝"), 2);
  },
  "h1-quadratic-max-min c:right-end-puzzle": (c) => c.setSlider(c.slider("범위의 오른쪽 끝"), 5),
} satisfies Record<string, Recipe>);

/* ───────── 고1: 경우의 수·행렬 ───────── */

/** 주사위 표(SampleSpaceGrid)에서 조건에 맞는 칸을 마우스로 칠한다 */
async function paintDice(c: Ctx, pred: (x: number, y: number) => boolean) {
  for (let x = 1; x <= 6; x++)
    for (let y = 1; y <= 6; y++)
      if (pred(x, y)) await c.card.getByRole("button", { name: new RegExp(`^주사위 A ${x}, 주사위 B ${y}`) }).click();
}
/** 행렬 위젯(MatrixEntryBoard, PriceQuantityMatrix): 점선 칸에 초점을 두고 ↑/↓ 키로 성분을 want로 */
async function setEntry(c: Ctx, name: string, i: number, j: number, read: (s: any) => number[][], want: number) {
  const cell = c.card.getByRole("button", { name: new RegExp(`^${name}의 \\(${i + 1}, ${j + 1}\\) 성분`) }).first();
  await c.until(
    (s) => read(s)[i][j] === want,
    async () => c.press(cell, read(await c.state())[i][j] < want ? "ArrowUp" : "ArrowDown"),
    40,
  );
}
async function setMatrix(c: Ctx, name: string, read: (s: any) => number[][], want: number[][]) {
  for (let i = 0; i < want.length; i++) for (let j = 0; j < want[i].length; j++) await setEntry(c, name, i, j, read, want[i][j]);
}
/** OrderBundleGrouper: 남은 것의 첫 조각을 눌러 가며 모두 묶는다 */
async function bundleEvery(c: Ctx) {
  await c.until(
    (s) => s.allBundled,
    () => c.card.getByRole("button", { name: /순서만 다른 것끼리 묶기$/ }).first().click(),
    30,
  );
}

Object.assign(RECIPES, {
  // 합의 법칙과 곱의 법칙
  "h1-sum-product-rule s:sum-rule.1": async (c) => {
    await paintDice(c, (x, y) => x + y === 5);
    await c.card.getByRole("radio", { name: "합이 10" }).click();
    await paintDice(c, (x, y) => x + y === 10);
  },
  "h1-sum-product-rule s:divisor-count.3": (c) => stepTo(c, "2의 지수", (s) => s.a, 4),
  "h1-sum-product-rule c:smallest-twelve": async (c) => {
    await stepTo(c, "2의 지수", (s) => s.a, 3);
    await stepTo(c, "3의 지수", (s) => s.b, 2);
  },
  "h1-sum-product-rule c:lunch-eighteen": async (c) => {
    await stepTo(c, "삼각김밥 가짓수", (s) => s.counts[0], 3);
    await stepTo(c, "컵라면 가짓수", (s) => s.counts[1], 3);
    await stepTo(c, "음료 가짓수", (s) => s.counts[2], 2);
  },

  // 순열: 전체 개수와 뽑는 개수
  "h1-permutation s:meaning.3": async (c) => {
    await stepTo(c, "전체 개수", (s) => s.poolSize, 5);
    await stepTo(c, /^뽑는 개수/, (s) => s.picks, 3);
  },
  "h1-permutation c:three-digit-48": async (c) => {
    await stepTo(c, "전체 개수", (s) => s.poolSize, 5);
    await stepTo(c, /^뽑는 개수/, (s) => s.picks, 3);
  },

  // 조합: 순서만 다른 것끼리 묶기
  "h1-combination s:bundle.1": (c) => bundleEvery(c),
  "h1-combination c:ten-bundles-of-six": async (c) => {
    await stepTo(c, "전체 개수", (s) => s.n, 5);
    await stepTo(c, /^뽑는 개수/, (s) => s.r, 3);
    // 하나는 직접 눌러 묶고, 나머지는 단추로
    await c.card.getByRole("button", { name: /순서만 다른 것끼리 묶기$/ }).first().click();
    await c.click("남은 것 모두 묶기");
  },

  // 행렬: 성분을 키보드(↑/↓)로
  "h1-matrix s:meaning.3": (c) => setMatrix(c, "A", (s) => s.a, [[1, 0], [3, 2]]),
  "h1-matrix c:find-x": (c) => setMatrix(c, "X", (s) => s.b, [[-2, 5], [4, -3]]),
  "h1-matrix c:rule-matrix": async (c) => {
    // 첫 성분은 마우스로: 칸을 누르고 '고른 성분' 단추로 줄인다
    await c.card.getByRole("button", { name: /^A의 \(1, 1\) 성분/ }).click();
    await stepTo(c, "고른 성분의 값", (s) => s.a[0][0], -1);
    await setMatrix(c, "A", (s) => s.a, [[-1, -3], [2, 0]]);
  },

  // 행렬의 곱셈: 행과 열 고르기, 성분 고치기
  "h1-matrix-multiplication s:whole-table.1": async (c) => {
    for (const who of ["민지", "준호"])
      for (const shop of ["가", "나"]) {
        const row = c.btn(`수량표의 ${who} 고르기`);
        if ((await row.getAttribute("aria-pressed")) !== "true") await row.click();
        const col = c.btn(`가격표의 ${shop} 고르기`);
        if ((await col.getAttribute("aria-pressed")) !== "true") await col.click();
      }
  },
  "h1-matrix-multiplication c:junho-order": async (c) => {
    await setEntry(c, "수량표", 1, 0, (s) => s.a, 2);
    await setEntry(c, "수량표", 1, 1, (s) => s.a, 3);
  },
  "h1-matrix-multiplication c:make-commute": async (c) => {
    await setEntry(c, "B", 1, 0, (s) => s.b, 0);
    await setEntry(c, "B", 0, 0, (s) => s.b, 1);
    await setEntry(c, "B", 1, 1, (s) => s.b, 1);
  },

} satisfies Record<string, Recipe>);

/* ───────── 고1: 여러 가지 방정식과 부등식 ───────── */

/** HigherDegreeRootSplitter: x축 위의 점을 근으로 옮기고(키보드) 나누기 버튼을 누른다 */
async function h1SplitRoots(c: Ctx, roots: number[]) {
  for (const r of roots) {
    await c.setSlider(c.slider("x축 위의 점"), r);
    await c.click(/^남은 식을 .+ 나누기$/);
  }
}
/** InequalityOverlapLine(rays): n번째 줄의 경계(키보드)·방향·●/○(마우스)를 맞춘다 */
async function h1SetRay(c: Ctx, n: 1 | 2, boundary: number, dir: "left" | "right", closed: boolean) {
  const mark = n === 1 ? "①" : "②";
  await c.setSlider(c.slider(`${mark}의 경계`), boundary);
  await radio(c, `${mark}의 방향`, dir === "left" ? "경계보다 작은 쪽" : "경계보다 큰 쪽");
  if ((await c.state()).rows[n - 1].closed !== closed) await c.card.getByRole("switch", { name: new RegExp(`^${mark}`) }).click();
}
/** InequalityOverlapLine(common): 금색 구간의 두 끝(키보드)과 ●/○(마우스). 구간이 뒤집히지 않게 먼 쪽 끝부터 옮긴다 */
async function h1MarkCommon(c: Ctx, lo: number, hi: number, incLo: boolean, incHi: boolean) {
  const s = await c.state();
  if (hi > s.hi) {
    await c.setSlider(c.slider("오른쪽 끝"), hi);
    await c.setSlider(c.slider("왼쪽 끝"), lo);
  } else {
    await c.setSlider(c.slider("왼쪽 끝"), lo);
    await c.setSlider(c.slider("오른쪽 끝"), hi);
  }
  if (incLo !== s.includeLo) await c.card.getByRole("switch", { name: /^왼쪽 끝/ }).click();
  if (incHi !== s.includeHi) await c.card.getByRole("switch", { name: /^오른쪽 끝/ }).click();
}
/** AbsoluteInequalityBand: 중심과 오른쪽 끝(키보드), 부등호(마우스) */
async function h1SetBand(c: Ctx, center: number, r: number, relName: string) {
  await c.setSlider(c.slider("중심"), center);
  await c.setSlider(c.slider("오른쪽 끝(거리)"), center + r);
  await radio(c, "부등호", relName);
}
/** ParabolaSignReader(mark): 두 경계(키보드), 사이/바깥과 ●/○(마우스) */
async function h1MarkParabola(c: Ctx, lo: number, hi: number, region: "두 점 사이" | "두 점 바깥", closed: boolean) {
  const s = await c.state();
  if (hi > s.hi) {
    await c.setSlider(c.slider("오른쪽 경계"), hi);
    await c.setSlider(c.slider("왼쪽 경계"), lo);
  } else {
    await c.setSlider(c.slider("왼쪽 경계"), lo);
    await c.setSlider(c.slider("오른쪽 경계"), hi);
  }
  await radio(c, "칠할 곳", region);
  if (closed !== s.closed) await c.card.getByRole("switch", { name: /^경계의 수/ }).click();
}

Object.assign(RECIPES, {
  // 여러 가지 방정식
  "h1-higher-degree-equation s:cubic-factor.4": (c) => h1SplitRoots(c, [1]),
  "h1-higher-degree-equation s:linear-quadratic.5": async (c) => {
    // 직선 위의 점을 키보드로 x = 2, x = 3에 차례로 놓는다
    await c.setSlider(c.slider("직선 위의 점"), 2);
    await c.setSlider(c.slider("직선 위의 점"), 3);
  },
  "h1-higher-degree-equation c:quartic-split": (c) => h1SplitRoots(c, [-1, 2, 3]),

  // 연립일차부등식
  "h1-linear-inequality-system s:overlap.3": async (c) => {
    await h1SetRay(c, 1, 2, "right", false);
    await h1SetRay(c, 2, 5, "left", true);
  },
  "h1-linear-inequality-system s:absolute.4": (c) => h1SetBand(c, 2, 3, "보다 작거나 같다"),
  "h1-linear-inequality-system s:cases.3": (c) => h1MarkCommon(c, 2, 3, true, false),
  "h1-linear-inequality-system c:draw-both": async (c) => {
    await h1SetRay(c, 1, -2, "right", true);
    await h1SetRay(c, 2, 3, "left", false);
  },
  "h1-linear-inequality-system c:make-abs": (c) => h1SetBand(c, -2, 3, "보다 작거나 같다"),

  // 이차부등식
  "h1-quadratic-inequality s:two-roots.4": (c) => h1MarkParabola(c, -2, 3, "두 점 바깥", true),
  "h1-quadratic-inequality s:touch-or-miss.3": (c) => c.press(c.slider("꼭짓점"), "ArrowUp"),
  "h1-quadratic-inequality s:system.3": (c) => h1MarkCommon(c, 1, 3, true, false),
  "h1-quadratic-inequality c:mark-upside-down": (c) => h1MarkParabola(c, -1, 3, "두 점 사이", false),
  "h1-quadratic-inequality c:system-two-quadratics": (c) => h1MarkCommon(c, -2, 1, false, false),
} satisfies Record<string, Recipe>);

/* ───────── 고1: 평면좌표와 직선의 방정식 ───────── */

/** 점과 직선(PointLineShortestPath): 키보드로 Q를 선분 PQ가 짧아지는 쪽으로 옮겨 수선의 발까지 */
async function h1LineToFoot(c: Ctx) {
  const q = c.slider("직선 위의 점 Q");
  let key = "ArrowRight";
  await c.until(
    (s) => s.isFoot,
    async () => {
      const before = (await c.state()).pq;
      await c.press(q, key);
      const after = (await c.state()).pq;
      if (after >= before) key = key === "ArrowRight" ? "ArrowLeft" : "ArrowRight";
    },
    80,
  );
}

Object.assign(RECIPES, {
  // 두 점 사이의 거리(CoordDistanceTriangle): 점을 키보드 화살표로
  "h1-distance-points s:equidistant.1": (c) => moveXY(c, c.slider("점 P"), 2, 0),
  "h1-distance-points c:make-five": (c) => moveXY(c, c.slider("점 B"), 0, 2),
  "h1-distance-points c:equidistant-y-axis": (c) => moveXY(c, c.slider("점 P"), 0, -1),

  // 선분의 내분점(SectionPointDivider): 끝점은 화살표로, 비는 +/− 단추로
  "h1-section-point s:midpoint.2": (c) => moveXY(c, c.slider("점 B"), 5, -2),
  "h1-section-point c:find-ratio": async (c) => {
    await stepTo(c, "m", (s) => s.m, 3);
    await stepTo(c, "n", (s) => s.n, 2);
  },
  "h1-section-point c:centroid-to-origin": (c) => moveXY(c, c.slider("점 C"), 5, -1),

  // 직선의 방정식(LineConditionProbe): 점 A는 화살표로, 기울기·계수는 슬라이더로
  "h1-line-equation s:two-points.4": async (c) => {
    await moveXY(c, c.slider("점 A"), 2, -2);
    await c.setSlider(c.slider("기울기 m"), -1.5);
  },
  "h1-line-equation c:through-two-marks": async (c) => {
    await c.setSlider(c.slider("기울기 m"), 0.5);
    await moveXY(c, c.slider("점 A"), 4, 3);
  },
  "h1-line-equation c:vertical-by-coefficients": async (c) => {
    await c.setSlider(c.slider("b"), 0);
    await c.setSlider(c.slider("c"), -3);
  },

  // 평행과 수직(PerpendicularSlopeTurner): 직선 m의 손잡이를 화살표로
  "h1-parallel-perpendicular s:rotate-triangle.1": (c) => moveXY(c, c.slider("직선 m의 손잡이"), -1, 4),
  "h1-parallel-perpendicular c:make-perpendicular": (c) => moveXY(c, c.slider("직선 m의 손잡이"), 3, 5),
  "h1-parallel-perpendicular c:make-parallel": (c) => moveXY(c, c.slider("직선 m의 손잡이"), 0, 4),

  // 점과 직선 사이의 거리(PointLineShortestPath): Q는 직선을 따라, P는 격자 위에서 화살표로
  "h1-point-line-distance s:shortest-is-perpendicular.1": h1LineToFoot,
  "h1-point-line-distance s:meaning.3": (c) => moveXY(c, c.slider("점 P"), 2, 1),
  "h1-point-line-distance c:find-foot": h1LineToFoot,
  "h1-point-line-distance c:distance-three": (c) => moveXY(c, c.slider("점 P"), 5, 0),
} satisfies Record<string, Recipe>);

/* ───────── 고1: 다항식(h1-polynomial-operations, h1-remainder-theorem, h1-factor-higher) ───────── */

/** 세로셈 판: 남은 식의 맨 앞 계수 ÷ 나누는 식의 맨 앞 계수를 몫에 쓰고 내려 쓰기를 끝까지 */
async function polyLongDivide(c: Ctx) {
  await c.until(
    (s) => s.done,
    async () => {
      const s = await c.state();
      const need = s.current[0] / s.divisor[0];
      if (s.trial !== need) await stepTo(c, "몫에 쓸 계수", (st) => st.trial, need);
      await c.waitState((st) => st.lead === 0);
      await c.click("내려 쓰기");
    },
    8,
  );
}
/** 인수 벗겨 내기: 작은 수부터 넣어 보다가 값이 0이 되면 묶어 내기를 끝까지 */
async function polyPeel(c: Ctx) {
  await c.until(
    (s) => s.done,
    async () => {
      for (const x of [1, -1, 2, -2, 3, -3, 4, -4, 6, -6]) {
        await c.card.getByRole("button", { name: new RegExp(`^x에 ${String(x).replace("-", "−")} 넣기`) }).click();
        const s = await c.waitState((st) => st.a === x);
        if (s.value === 0) break;
      }
      await c.click(/묶어 내기/);
    },
    6,
  );
}

Object.assign(RECIPES, {
  "h1-polynomial-operations c:divide-linear": polyLongDivide,
  "h1-polynomial-operations c:divide-quadratic": polyLongDivide,
  "h1-remainder-theorem c:make-identity": async (c) => {
    await stepTo(c, "a의 값", (s) => s.values[0], 3);
    await stepTo(c, "b의 값", (s) => s.values[1], 2);
  },
  "h1-remainder-theorem c:find-k": (c) => stepTo(c, "k의 값", (s) => s.k, 2),
  "h1-factor-higher c:peel-cubic": polyPeel,
  "h1-factor-higher c:k-for-factor": (c) => stepTo(c, "k의 값", (s) => s.k, -1),
  "h1-factor-higher c:peel-quartic": polyPeel,
} satisfies Record<string, Recipe>);

/* ───────── 고1 공통수학2: 원의 방정식 · 도형의 이동 ───────── */

Object.assign(RECIPES, {
  // 원의 방정식: 점 P를 키보드로 옮겨 거리가 5인 격자점을 찾고, 중심을 끌고 반지름을 맞춘다
  "h1-circle-equation s:locus.1": async (c) => {
    for (const [x, y] of [[5, 0], [4, 3], [3, 4], [0, 5], [-3, 4], [-4, 3], [-5, 0], [-4, -3]]) await moveXY(c, c.slider("점 P"), x, y);
  },
  "h1-circle-equation s:general.5": async (c) => {
    await moveXY(c, c.slider("원의 중심"), 1, -2);
    await c.setSlider(c.slider("반지름"), 3);
  },
  "h1-circle-equation c:diameter-ends": async (c) => {
    // 마우스로 중심을 조금 끌어 본 뒤 키보드로 맞춘다
    await c.dragBy(c.slider("원의 중심"), 30, 20);
    await moveXY(c, c.slider("원의 중심"), 2, -2);
    await c.setSlider(c.slider("반지름"), 5);
  },

  // 원과 직선: y절편 점을 위아래로, 기울기 슬라이더, 접점을 원을 따라
  "h1-circle-line s:distance.3": (c) => c.setSlider(c.slider("직선의 y절편"), 5, { vertical: true }),
  "h1-circle-line c:tangent-slope-half": async (c) => {
    await c.setSlider(c.slider("기울기"), -0.5);
    await c.setSlider(c.slider("직선의 y절편"), 4.5, { vertical: true });
  },
  "h1-circle-line c:tangent-from-outside": (c) => c.until((s) => s.passes, () => c.press(c.slider("접점 T"), "ArrowLeft"), 14),

  // 도형의 이동: 옮긴 양 슬라이더, 점·중심 끌기, 대칭의 기준 고르기
  "h1-figure-transform s:figure-shift.4": async (c) => {
    await c.setSlider(c.slider("x축 방향으로"), -2);
    await c.setSlider(c.slider("y축 방향으로"), 3);
  },
  "h1-figure-transform s:mirror-point.3": (c) => moveXY(c, c.slider("점 P"), 4, -2),
  "h1-figure-transform c:slide-line": async (c) => {
    // 마우스로 손잡이를 오른쪽으로 끌어 본 뒤 슬라이더로 맞춘다
    await c.dragBy(c.slider("도형을 옮기는 손잡이"), 40, 0);
    await c.setSlider(c.slider("x축 방향으로"), 3);
  },
  "h1-figure-transform c:mirror-circle": async (c) => {
    await radio(c, "대칭의 기준", "직선 y = x");
    await moveXY(c, c.slider("원의 중심"), 3, -2);
  },
} satisfies Record<string, Recipe>);

/* ───────── 고1: 집합과 명제 ───────── */

/** 조건 부호("div:6")에서 수만 */
const h1setNum = (code: string) => Number(String(code).split(":")[1]);
/** 벤 다이어그램 조각: 조각은 잘린 모양이라 마우스 한가운데가 다른 조각일 수 있어 키보드(Tab → Enter)로 칠한다 */
async function h1setPaint(c: Ctx, names: RegExp[]) {
  for (const name of names) await c.press(c.card.getByRole("button", { name }), "Enter");
}

Object.assign(RECIPES, {
  // 집합: 스위치를 맞춰 부분집합 8개를 모두 담기 / □ 안의 수를 Stepper로
  "h1-set c:collect-all-eight": async (c) => {
    const els = ["a", "b", "c"];
    for (let mask = 0; mask < 8; mask++) {
      for (let i = 0; i < 3; i++) {
        const want = !!(mask & (1 << i));
        const has = (await c.state()).current.includes(els[i]);
        if (want !== has) await c.card.getByRole("switch", { name: `원소 ${els[i]}`, exact: true }).click();
      }
      await c.click("바구니에 담기");
    }
  },
  "h1-set c:three-element-subset": (c) => stepTo(c, "A의 수", (s) => h1setNum(s.p), 4),
  "h1-set c:multiples-inside": (c) => stepTo(c, "A의 수", (s) => h1setNum(s.p), 6),

  // 집합의 연산: 조각 칠하기
  "h1-set-operations c:paint-difference": (c) => h1setPaint(c, [/^A에만 속하는 곳/]),
  "h1-set-operations c:paint-ac-union-b": (c) => h1setPaint(c, [/^어느 집합에도 속하지 않는 바깥/, /^B에만 속하는 곳/, /^A, B 모두에 속하는 곳/]),
  "h1-set-operations c:paint-three-sets": (c) => h1setPaint(c, [/^A에만 속하는 곳/, /^A, C에만 속하는 곳/, /^B, C에만 속하는 곳/, /^A, B, C 모두에 속하는 곳/]),

  // 명제: 반례 카드만 누르기 / □ 안의 수
  "h1-proposition c:find-counterexamples": async (c) => {
    await c.card.getByRole("button", { name: "수 카드 6, 눌러서 놓기", exact: true }).click();
    await c.press(c.card.getByRole("button", { name: "수 카드 12, 눌러서 놓기", exact: true }), "Enter");
  },
  "h1-proposition c:smallest-bound": (c) => stepTo(c, "q의 수", (s) => h1setNum(s.q), 9),
  "h1-proposition c:widest-true": (c) => stepTo(c, "p의 수", (s) => h1setNum(s.p), 2),

  // 필요조건과 충분조건
  "h1-necessary-sufficient c:sufficient-only": (c) => stepTo(c, "p의 수", (s) => h1setNum(s.p), 6),
  "h1-necessary-sufficient c:necessary-only": (c) => stepTo(c, "p의 수", (s) => h1setNum(s.p), 6),

  // 산술평균과 기하평균: 슬라이더 / 지름 위의 점을 키보드로
  "h1-proof c:fence-min": async (c) => {
    await c.setSlider(c.slider("a"), 6);
    await c.setSlider(c.slider("b"), 6);
  },
  "h1-proof c:geometric-mean-8": (c) =>
    c.until(
      (s) => s.a === 4,
      () => c.press(c.slider("지름을 나누는 점"), "ArrowLeft"),
      20,
    ),
} satisfies Record<string, Recipe>);
