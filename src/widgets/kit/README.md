# 위젯 kit

`src/widgets/<이름>.tsx` 위젯을 만들 때 쓰는 공용 도구. 모든 것은 한 곳에서 가져온다.

```tsx
import { Stage, DragPoint, Slider, WidgetFrame, Readout, useReportState } from "@/widgets/kit";
```

살아 있는 예: 개발 서버(`npm run dev`)에서만 열리는 **`/kit-demo`** (`src/app/kit-demo/KitDemo.tsx`, 화면 파일은 `page.dev.tsx`라 배포본에는 없다). 본보기 위젯: `NumberLineExplorer`, `BalanceScale`, `GraphPlotter`.

## 0. 위젯 파일의 뼈대

```tsx
"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Stage, DragPoint, FunctionPlot, Slider, WidgetFrame, Readout, Tex,
         useReportState, withDefaults, isLocked, texLinear } from "@/widgets/kit";

export const meta: WidgetMeta = { title: "직선 만들기", description: "…", strand: "function", lab: true };

type Params = { a?: number; b?: number; lock?: boolean | string[] };
type State = { a: number; b: number };

export default function LineMaker({ params, onState }: WidgetProps<Params, State>) {
  const p = withDefaults(params, { a: 1, b: 0, lock: false as boolean | string[] });
  const [a, setA] = useState(p.a);
  const [b, setB] = useState(p.b);
  useReportState(onState, { a, b });            // ← onState는 이것으로만 부른다

  return (
    <WidgetFrame
      hint="점을 끌어 보세요"
      readout={<Readout tone="function"><Tex>{texLinear(a, b)}</Tex></Readout>}
      controls={!isLocked(p.lock, "a") && <Slider label="기울기" value={a} onChange={setA} min={-3} max={3} step={0.5} />}
    >
      <Stage xMin={-5} xMax={5} yMin={-5} yMax={5} grid axes label="좌표평면">
        <FunctionPlot f={(x) => a * x + b} />
        <DragPoint x={0} y={b} label="y절편" snap={1} onChange={([, y]) => setB(y)} />
      </Stage>
    </WidgetFrame>
  );
}
```

규칙(DESIGN.md 5장)을 kit이 대부분 대신 지킨다: 터치 타깃 44px, 키보드, 폭 320px, 토큰 색.
작가가 지킬 것: **상태는 부모 위젯이 `useState`로 갖고**, kit 요소는 제어 컴포넌트(value + onChange)로 쓴다. `onState`는 `useReportState`로만 부른다.

---

## 1. 좌표 무대 `Stage`

```tsx
<Stage xMin={-6} xMax={6} yMin={-4} yMax={4} grid axes label="화면 낭독기 설명">
  {/* 그리는 순서 = 쌓이는 순서. 끌 수 있는 점은 맨 마지막에 */}
</Stage>
```

| prop | 뜻 |
|---|---|
| `xMin xMax yMin yMax` | 수학 좌표 범위(기본 −5..5) |
| (기본) equalScale | x·y 1 단위가 같은 길이. 원이 원으로 보인다. 높이는 폭에서 계산 |
| `height` / `aspect` | 높이 px 고정 / 높이 = 폭 × aspect (눈금이 달라도 될 때: 함수 그래프, 통계) |
| `maxHeight` | equalScale일 때 높이 상한(기본 520). 넘으면 폭을 줄여 가운데 정렬 |
| `padding` | 그림 영역 바깥 여백 px(기본 10) |
| `grid` | `true` 또는 `{ step?: number \| [sx, sy], subdivisions?: number }` |
| `axes` | `true` 또는 `{ xLabel?, yLabel?, step?, labels?, format?(v, axis), origin?, show?: "both"\|"x"\|"y", zero? }` |
| `onBackgroundPointerDown` | 빈 바탕을 누르면 `(p: Vec2, e)` (점 찍기 등) |

`axes.zero`: 0 눈금에도 숫자를 쓴다(`true` = 두 축, `"x"`/`"y"` = 그 축만). 두 축이 원점에서 만나면 원점 자리에 "0" 하나만 쓰고(origin이 true면 그 자리는 O), 축 선과 겹치면 옆으로 비켜 쓴다. 통계 그래프·한 축만 보이는 무대에서 `{ origin: false, zero: true }`로 쓴다.

Stage는 실제 폭을 재서 viewBox를 맞춘다. 그래서 **SVG 1 단위 = 화면 1px** — 글자 크기·잡는 영역·선 굵기를 px로 생각하면 된다. 눈금 숫자는 화면 밀도에 맞게 자동으로 성기게 찍힌다.

### `useStage()` — 자식에서 좌표 변환

```tsx
function MyShape() {
  const s = useStage();
  const [px, py] = s.toSvg([1, 2]);           // 수학 → SVG
  s.sx(x); s.sy(y); s.mx(px); s.my(py);       // 축별 변환
  s.unitX; s.unitY;                            // 1 단위의 px
  s.clientToMath(e.clientX, e.clientY);        // 포인터 → 수학
  s.plot;                                      // 그림 영역 {left, top, right, bottom, width, height}
  return <rect … clipPath={`url(#${s.clipId})`} />;  // 그림 영역 밖 자르기
}
```

`Grid`, `Axes`도 따로 쓸 수 있다(`<Grid step={0.5} />`).

## 2. 끌 수 있는 점 `DragPoint`

```tsx
const [P, setP] = useState<Vec2>([1, 2]);
<DragPoint x={P[0]} y={P[1]} onChange={setP} label="점 P" snap={0.5} bubble />
```

| prop | 뜻 |
|---|---|
| `x, y, onChange(p)` | 제어 컴포넌트. 위치가 실제로 바뀔 때만 onChange |
| `label` | 화면 낭독기 이름(필수) |
| `snap` | `0.5`(격자) · `[1, 0]`(축별, 0=자유) · `(p) => Vec2`(마음대로) · `snapToPoints(pts, r)` |
| `constrain` | 아래 제약 함수. snap 다음에 적용되므로 늘 지켜진다 |
| `clampToStage` | 무대 밖 금지(기본 true) |
| `keyStep` / `bigStepFactor` | 화살표 한 걸음(기본 snap 간격, 없으면 0.1) / Shift 배수(기본 5) |
| `bubble` | 끄는 중·키보드 포커스 중 좌표 말풍선. `true` 또는 `(p) => string` |
| `valueText(p)` / `aria` | 화면 낭독기 값 글 / 1차원이면 `{ now, min, max }` |
| `tone`, `radius`, `disabled`, `onDragStart`, `onDragEnd`, `children`(모양 바꾸기) | |

조작: 마우스·터치·펜(pointer capture, 두 번째 손가락 무시), 눌린 곳과 점의 차이를 유지(튀지 않음), Tab → 화살표, Shift/PageUp/PageDown = 큰 걸음, **Esc = 끌기 취소(원위치)**. 잡는 영역 지름 44px, `touch-action: none`(점 위에서만 스크롤이 막힌다).

### 제약 (`math.ts`)

```ts
inBox(xMin, xMax, yMin, yMax)
onHorizontal(y0, xMin?, xMax?)   onVertical(x0, yMin?, yMax?)
onLine(a, b)   onSegment(a, b)   onCircle(center, r)   onGraph(f, xMin?, xMax?)
combine(c1, c2, …)
```

원·그래프 위 점은 키보드 화살표가 길을 따라간다(→·↑ = 앞으로). 직접 만들 땐 `(p) => Vec2` 함수에 `along(p, dir, step)`을 붙이면 된다.

### 범용 끌기 훅

```tsx
// 화면 px 기준(슬라이더, HTML 요소)
const drag = useDrag<HTMLDivElement>({ onStart(i) {}, onMove(i) { i.dx; i.clientX }, onEnd(i, cancelled) {} });
<div {...drag.bind} className="touch-pan-y" />   // drag.dragging, drag.cancel()

// Stage 안 수학 좌표 기준(선분 통째로 옮기기, 막대 높이 끌기)
const drag = useStageDrag<SVGRectElement>({ onMove({ point, start, delta }) {} });
<rect {...drag.bind} className="mw-draggable" />
```

`useDrag`를 쓰는 요소에는 touch-action을 꼭 줄 것: 2차원 끌기는 `mw-draggable`(none), 가로로만 끄는 것은 `touch-pan-y`(세로 스크롤 유지). 잡는 영역은 투명 도형으로 44px 이상.

## 3. 그리기 요소 (Stage 안)

모두 수학 좌표. 선 공통 props: `tone`, `weight`(px), `dashed`, `opacity`. 면 공통: `fillTone`, `fillOpacity`.

```tsx
<Point x={1} y={2} tone="ink" hollow />                     // hollow: 열린 점(불연속, 구간 끝)
<Segment from={[0, 0]} to={[3, 1]} />
<Line from={A} to={B} />                                    // 무대 끝까지
<Ray from={A} to={B} />
<Vector from={[0, 0]} to={[2, 1]} tone="brand" />
<Polygon points={[A, B, C]} tone="geometry" />              // closed={false}면 꺾은선, fill={false}
<Rect x={0} y={0} width={0.5} height={f(0)} tone="gold" />  // (x,y) = 왼쪽 아래
<Circle center={[0, 0]} r={3} fill />
<Arc center={[0, 0]} r={1} from={0} to={Math.PI / 3} sector />   // 라디안, 반시계
<AngleMark vertex={B} a={A} b={C} label="60°" />            // 90°면 자동 직각 표시. 180°(평각)는 a→b 반시계 쪽 반원. tex="\theta"도 가능
<Label x={1} y={2} place="ne">A</Label>                     // place: c n s e w ne nw se sw
<Label x={1} y={2} tex="\frac{1}{2}" />                     // KaTeX
```

- **레이블**: 글자는 SVG `<text>`(가볍다, 흰 테두리로 격자 위에서도 읽힘). `tex`를 주면 Stage 위에 겹친 HTML 층에 KaTeX로 그린다 — 사파리에서 문제가 많은 `foreignObject`를 피했다. 무대 가장자리에 닿으면 반대쪽으로 자동으로 뒤집힌다.
- `SvgLabelAt({ px, py, text | tex, place })`: SVG 좌표에 직접.
- `arrowHead(tip, ux, uy, size)`: 화살촉 path 문자열(직접 그릴 때).

### 함수 그래프 · 영역

```tsx
<FunctionPlot f={(x) => 1 / x} />                       // 기본 tone="function", 굵기 2.5
<FunctionPlot f={Math.sqrt} domain={[0, 4]} dashed />
<ParametricPlot xy={(t) => [Math.cos(t), Math.sin(t)]} t={[0, 2 * Math.PI]} />
<FillBetween f={f} from={a} to={b} />                   // f와 x축 사이 = 정적분 넓이
<FillBetween f={f} g={g} />                             // 두 곡선 사이
<FillBetween f={(x) => m * x + c} g={5 /* = yMax */} /> // 부등식 y > mx + c 의 영역
```

FunctionPlot은 화면 2px 간격으로 표본을 뜨고, 이웃 표본이 벌어지면 반씩 나눠 다시 잰다. 그래서
- 정의되지 않는 곳(`NaN`/`±Infinity`, 예외)은 끊고, 정의역 경계(√x의 0)는 이분법으로 찾아 끝까지 그린다.
- 1/x, tan x의 점근선, [x]의 계단에 **세로 헛선이 생기지 않는다**. 가파르지만 이어진 곳은 매끄럽다.
- sin(1/x)처럼 끝없이 흔들리는 함수도 계산량 상한(약 3만 번)에서 멈춘다.
- 정의되지 않는 점을 일부러 비우려면 그 점에서 `NaN`을 돌려주고 `<Point hollow />`를 얹는다.

## 4. 수직선

`NumberLine`은 내부가 Stage라서 그 안에서 `Point`, `Label`, `useStage`도 쓸 수 있다. 단 y 좌표는 **선에서 위로 몇 px**이다(y=0이 선).

```tsx
<NumberLine min={-3} max={3} subdivisions={4} labels="fraction" minorLabels above={70}>
  <NumberLineInterval from={-2} to={Infinity} includeFrom={false} lift={14} />
  <JumpArrow from={-2} to={1} label="+3" tone="function" />          // level={1}: 위로 한 층
  <NumberLinePoint value={v} onChange={setV} label="점 P" step={0.25} showValue="fraction" />
  <NumberLinePoint value={1} label="고정점" name="A" />                // onChange 없으면 고정
</NumberLine>
```

| `NumberLine` | `min max step(큰 눈금, 1) subdivisions(작은 눈금) labels("number"\|"fraction"\|"none"\|fn) minorLabels above(64) below highlightZero label` |
|---|---|
| `NumberLinePoint` | `value onChange? label step min max tone showValue(true\|"fraction"\|fn\|false) name hollow disabled` — ←/→ 키, role=slider에 진짜 aria-valuenow |
| `JumpArrow` | `from to label? tex? level tone side("above"\|"below")` |
| `NumberLineInterval` | `from to(±Infinity 가능) includeFrom includeTo tone lift` |
| `NumText` | SVG 숫자/쌓은 분수 글자 `{ x, y, v, frac }` |

## 5. 컨트롤 (HTML, 무대 밖 `controls` 자리에)

```tsx
<Slider label="기울기" value={a} onChange={setA} min={-3} max={3} step={0.25} unit="cm" marks />
<Slider label={<Tex>a</Tex>} ariaLabel="a" … format={(v) => fmtFrac(v)} />   // 글자가 아닌 label엔 ariaLabel
<Stepper label="개수" value={n} onChange={setN} min={0} max={10} />           // 누르고 있으면 계속
<Toggle label="격자 보이기" checked={on} onChange={setOn} />
<Segmented label="모드(낭독용)" value={m} onChange={setM}
  options={[{ value: "a", label: "가" }, { value: "b", label: "나", disabled: true }]} />
<KitButton variant="primary" | "secondary" | "ghost" tone="brand" onClick={…}>빼기</KitButton>
<PlaybackControls anim={anim} speeds={[0.5, 1, 2]} />
```

- Segmented: 칸이 좁으면 숨은 가로 스크롤 대신 **다음 줄로** 내려간다(`min-w-0` + 줄바꿈). 그래서 좁은 그리드·flex 칸을 밀어 넓히지 않는다.
- Slider: 트랙 아무 데나 눌러 바로 옮기고 끈다. 썸에서 ←→↑↓ / Shift·PageUp·PageDown(큰 걸음) / Home / End. 범위가 음수~양수면 0에서부터 채워지고 0 표시가 생긴다. 세로로 쓸면 페이지가 스크롤된다.
- 모두 높이 44px 이상, 토큰 색, `focus-visible` 링.

## 6. 틀

```tsx
<WidgetFrame title? hint="점을 끌어 보세요" readout={…} controls={…} footer={…} live>
  <Stage …/>
</WidgetFrame>
<Readout label="넓이" tone="function" emphasis>{fmtNum(area)}</Readout>
```

순서: 제목/안내 → 무대 → **값 표시줄** → 컨트롤 → footer(표 등). 값 표시줄을 무대 바로 밑에 둬서 끄는 동안 손가락에 가리지 않는다. 값 표시줄은 `aria-live="polite"`(끄려면 `live={false}`).

## 7. 훅

### `useReportState(onState, state)` / `useWidgetState(initial, onState)`

```tsx
useReportState(onState, { a, b, solved });                       // 렌더 뒤(effect)에, 값이 바뀔 때만
const [st, setSt, patch] = useWidgetState({ a: 1, b: 0 }, onState); // useState + 보고. patch({ a: 2 })
```

- 처음 그려질 때 한 번, 그다음엔 **JSON 값이 바뀔 때만** 부른다. 부모가 onState 안에서 setState를 하고 매번 새 함수를 내려도 루프가 생기지 않는다.
- 넘기는 값은 JSON 왕복 복사본(직렬화 가능 보장). 함수·Map·undefined는 넣지 말 것.
- 개발 모드에서는 React StrictMode 때문에 처음에 두 번 불릴 수 있다(정상).

### `useAnimation(opts)`

```tsx
const anim = useAnimation({ autoPlay: false, speed: 1, duration: 2 * Math.PI, loop: true, onFrame(dt, t) {} });
anim.t; anim.playing; anim.play(); anim.pause(); anim.toggle(); anim.reset(); anim.seek(1.5);
anim.speed; anim.setSpeed(2); anim.reducedMotion; anim.done;
```

requestAnimationFrame 시계(dt ≤ 0.1초로 잘라 탭 복귀 때 튀지 않음). "동작 줄이기"가 켜져 있으면 `autoPlay`를 무시하고 사용자가 ▶를 누를 때만 움직인다. `useReducedMotion()`도 따로 쓸 수 있다.

### params

```ts
const p = withDefaults(params, { min: -5, max: 5, mode: "point" as string, target: undefined as number | undefined, lock: false as boolean | string[] });
isLocked(p.lock, "a");   // lock이 true거나 ["a", …]에 있으면 true
```

타입이 기본값과 다른 항목은 개발 콘솔에 경고하고 기본값을 쓴다(레슨 작가의 오타를 잡는다). 기본값이 `undefined`인 키는 검사하지 않는다. `lock`은 boolean 또는 문자열 배열.

## 8. 포맷 · 수학 도우미

화면 글(`fmt*`)은 진짜 빼기 기호 "−"를, KaTeX 문자열(`tex*`)은 "-"를 쓴다.

| 함수 | 예 |
|---|---|
| `fmtNum(x, { digits=2, fixed })` | −2.50 → "−2.5", 0.1+0.2 → "0.3" |
| `fmtSigned(x)` | 3 → "+3", −2 → "−2" |
| `fmtFrac(x, { maxDen=100, mixed })` | −0.75 → "−3/4", 1.5 → "3/2" / "1 1/2", π → "3.142" |
| `fmtParen(x)` / `texParen(x, {frac})` | −3 → "(−3)" (식 안에서) |
| `fmtCoord([x, y])` / `texCoord` | "(2, −1)" |
| `josa(word, "으로/로" \| "을/를" \| "이/가" \| "은/는" \| "과/와" \| "이에요/예요")` | `josa(3, "으로/로")` → "3으로", `josa("3/4", "을/를")` → "3/4을"(4분의 3), `josa("5 kg", "을/를")` → "5 kg을" |
| `josaTail(word, pair)` | 조사만. `<Tex>`나 따옴표 뒤에 따로 붙일 때: `josaTail("x^{2}", "과/와")` → "과" |
| `finalSound(word)` | 끝소리 `"none" \| "rieul" \| "other"` (수는 한자어로, 분수는 분자, 거듭제곱은 "제곱", 단위는 읽는 소리로) |
| `texNum`, `texFrac(x)` | "\frac{3}{4}" |
| `texPoly(coeffs, { variable, frac })` | `[-3, 2]` → "2x - 3", `[0,0,-1]` → "-x^{2}" |
| `texLinear(a, b, { frac, lhs })` | "y = \frac{1}{2}x - 1" |
| `fracParts(x)` | `{ neg, whole, num, den }` 또는 null |

수학: `Vec2`, `clamp`, `lerp`, `dist`, `cleanFloat`, `roundTo(v, step, origin)`, `decimalsOf`, `gcd`, `toFraction(x, maxDen)`, `niceStep`, `autoStep`, `ticks(min, max, step)`, `applySnap`, `snapToPoints`, `angleDeg(v, a, b)`.

## 9. 색 `Tone`

`"ink" | "soft" | "faint" | "brand" | "good" | "bad" | "gold" | "number" | "algebra" | "function" | "geometry" | "data"`
(갈래 이름 = 갈래 색). 직접 그릴 때는 `tone("algebra").fill / .stroke / .text / .bg / .bgSoft / .fillSoft / .ring / .css`를 className으로 쓴다. 클래스 이름을 문자열로 조립하지 말 것(`fill-${x}`는 Tailwind가 만들지 않는다).

## 10. 알아 둘 것

- **화면 글에서 수·이름 뒤의 조사는 `josa()`로** 붙인다. `${d}로`처럼 쓰면 "3로 나누기"가 된다(바르게는 "3으로").
- 위젯 안에서 `stopPropagation()`을 쓰지 말 것: 퍼즐 엔진은 위젯 바깥에서 pointerdown/keydown을 듣고 '학생이 만졌다'를 판정한다. 막으면 목표를 만들어도 "맞았어요"가 뜨지 않는다.
- 3D 장면(`useOrbit`)의 누를 수 있는 조각은 `{...orbit.tap(key, "이름", 눌림여부)}`를 붙인다. 마우스 누르기와 같은 일을 Tab → Enter/Space로도 하게 된다. 초점 표시는 조각 안에 `className="mw-tap-ring … opacity-0"` 도형을 하나 두고 `<style href="mw-tap-ring" precedence="default">{TAP_RING_CSS}</style>`를 넣는다(예: `CuboidSurfacePainter`, `PrismPyramidViewer`). 이때 svg의 role은 `img`가 아니라 `group`.
- `useReportState`는 점검 스크립트가 `window.__mwProbe`를 심었을 때만 상태를 그쪽에도 건넨다(`scripts/e2e/puzzles.ts`). `onState`를 직접 부르지 말고 늘 `useReportState`/`useWidgetState`를 쓰면 자동 점검에 잡힌다.

- SVG `fill`/`stroke` *속성*(attribute)에 `var(--color-…)`를 넣지 말 것(속성은 CSS가 아니라 변수가 풀리지 않는다) — className(`fill-brand`) 또는 `style`로.
- 눈금이 다른 무대(`height`/`aspect`)에서는 `Circle`이 타원으로, `AngleMark`가 화면상의 각으로 그려진다. 기하는 equalScale로.
- 무대 밖으로 아주 긴 요소를 그리지 말 것(SVG가 overflow:visible이라 모바일에서 가로 스크롤이 생길 수 있다). `Line`/`Ray`는 그림 영역에 맞춰 직접 잘라 그린다.
