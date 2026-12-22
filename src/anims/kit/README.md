# 움직이는 그림 kit (`@/anims/kit`)

레슨 본문에서 ▶로 재생하는 짧은 애니메이션(**움직이는 그림**)을 만드는 도구다.
장면 파일 `src/anims/<이름>.tsx` 하나가 그림 하나이고, 같은 장면이 세 곳에 쓰인다.

| 쓰는 곳 | 무엇으로 | 보이는 모습 |
|---|---|---|
| 레슨 본문 `{ type: "anim" }` 블록 | `AnimBlock` | 플레이어: 표지(t=0) → ▶ 보기 → 장면마다 자막 |
| 도입 만화의 소품 `{ anim, t? }` | `AnimStill` | 정지 그림 한 장(기본 `meta.still`) |
| 한 장 정리 카드 `picture: { anim, t? }` | `AnimStill` | 정지 그림 한 장(기본 `meta.still`) |

작가 안내(어디에 두나, 몇 개)는 `docs/VISUALS.md` 3장. 이 문서는 **장면을 짜는 법**이다.
본보기 장면 셋을 먼저 열어 보자(아래 9장에 무엇을 배울 수 있는지 적어 두었다).

- `src/anims/E6RatioSameTaste.tsx` — 초6 비율: 묶음을 2번·3번 부으면 색이 그대로, 같은 양을 더하면 진해진다
- `src/anims/M2PythagoreanSquares.tsx` — 중2 피타고라스: 정사각형 조각을 밀어 옮겨 꼭 채운다
- `src/anims/H2TrigWheel.tsx` — 고2 삼각함수: 관람차 칸의 높이를 펜이 옮겨 적어 사인 곡선이 된다

---

## 0. 빠른 시작

```bash
# 1) src/anims/M1IntegerAddition.tsx 를 만든다(아래 3장의 예시를 베껴 시작해도 된다)
# 2) 장면 한 장씩 그려 보기 — 레지스트리를 만들고, 장면마다 처음·가운데·멈춘 그림을 PNG로
npm run sheet -- M1IntegerAddition            # → /tmp/anim-sheet/M1IntegerAddition.png (.html도)
npm run sheet -- M1IntegerAddition --phone    # 휴대폰 폭(326px)으로 — 글자가 읽히는지
npm run sheet -- M1IntegerAddition --at 2.5,7  # 그 시각도 함께 찍는다 — 장면 사이 움직임을 볼 때
# 3) PNG를 열어 보고 고친다. ⚠ 줄이 나오면 반드시 고친다.
# 4) 레슨에 블록을 넣고 검사
npm run validate
```

이름은 **학년 접두어 + 무엇**(파스칼 표기): `E6…`(초6), `M1…`~`M3…`(중1~3), `H1…`~`H3…`(고1~3).

---

## 1. 꼭 지킬 것

✔ 표시는 검사(`npm test`·`npm run validate`·`npm run sheet`)가 잡는다. 나머지는 사람이 지킨다.

**장면 코드**
- ✔ **t만으로 그리는 순수 함수.** 같은 t면 늘 같은 그림. `useState`·`useEffect`·`useRef`·`Math.random`·`Date`·`window` 금지
  (검사가 같은 시각을 두 번 그려 비교한다. 서버에서도 그린다).
- `@/anims/kit`과 `@/content/types`만 import한다(입체는 `@/anims/kit/solid`도 — 6.7). **`className`(Tailwind)을 쓰지 않는다** — 색은 `style`과 팔레트 `C`로.
- SVG의 `id`·`<defs>`·`<filter>`·`<linearGradient>`·`<clipPath>`·`<mask>`·`<image>`·`<foreignObject>`·`<text>`를 쓰지 않는다.
  (같은 장면이 한 페이지에 두 번 나오면 id가 부딪친다. 글자는 `Label`·`MathLabel`로.)
- 장면은 1초에 60번 다시 그려진다. 고정된 좌표·모양은 **파일 맨 위 상수로** 한 번만 계산한다.

**모양과 수학**
- **실제 값으로 그린다.** 길이·넓이·각·그래프는 수학 좌표에서 계산하고 `coordWindow`로 옮긴다. 눈대중 좌표 금지.
  도형이면 `equal: true`(가로·세로 1의 길이가 같게). 맞는지 의심되면 `polygonArea` 같은 계산으로 확인한다.
- 학년이 아직 배우지 않은 기호·용어를 쓰지 않는다. 레슨 본문이 쓰는 말을 그대로 쓴다
  (예: 초6은 문자 $x$ 대신 □, 중2의 기울기는 "$x$의 값의 증가량", 제곱근 $\sqrt{\ }$는 중3부터).
- **그림이 먼저, 식은 나중.** 식은 마지막 장면에서 그림이 보여 준 것을 정리할 때만 나온다.

**시간**
- 8~20초, 장면(chapters) 3~6개. ✔ 첫 장면은 `at: 0`, 시각은 오름차순, 모두 `duration`보다 앞.
- ✔ **장면 i의 움직임은 다음 장면이 시작하기 0.25초 전에 끝낸다.** "동작 줄이기"를 켠 사람은 장면마다
  쉬는 그림(다음 장면 시작 0.05초 전, 마지막 장면은 `duration`)만 본다 — 그 그림이 자막이 말하는 것을 다 담고 있어야 한다.
  (`npm run sheet`가 쉬는 그림 직전 0.2초 안에 그림이 바뀌면 ⚠로 알려 준다.)
- **t=0 그림이 표지다.** ▶ 보기 단추 밑에 보이므로 빈 화면이 아니라 무대가 차려진 그림이어야 한다.
  처음부터 있어야 할 것은 `seg(t, -0.6, -0.1)`처럼 0보다 앞의 구간을 줘서 t=0에 이미 보이게 한다.
- `still`(정지 그림 시각) = 한 장 정리·만화에 쓰는 그림. 보통 마지막(`duration`). **그 한 장만 봐도 원리가 보여야 한다.**

**글자**
- ✔ 글자는 논리 크기 **18 이상**(`MIN_TEXT`). 휴대폰에서 12px 안팎이 된다. 기본은 `Label` 20, `MathLabel` 24.
- ✔ 자막은 **70자 이내**(`$…$` 하나는 1자, `**`는 세지 않음), 해요체. 지금 화면에서 일어나는 일을 말하고, 마지막 장면이 깨달음을 말한다.
  자막의 수·식은 `$…$`로(`$4 : 6$`, `$\\frac{2}{3}$` — TS 문자열 안이므로 `\\`). 굵게는 `**주기**`.
- ✔ `Label`에는 보통 글만(`$`·`\명령` 금지 — 개발 중 오류). 문자·식·분수·π는 `MathLabel`.
  수 하나(변의 길이 3, 넓이 9)는 `Label`이나 `MathLabel` 중 **장면 안에서 하나로** 통일한다.
- `meta.title`은 화면 낭독기가 읽는 그림 설명이다 — 그림이 보여 주는 사실을 한 문장으로.

**색**
- 팔레트 `C`만(디자인 토큰). `#색코드`·`rgb()` 금지. 진하기는 `mix`, 비치는 칠은 `alpha`.
- 레슨 갈래 색이 주인공: 수와 연산 `number`(주황) · 변화와 관계 `algebra`(보라) · 함수 `function`(파랑) ·
  도형과 측정 `geometry`(초록) · 자료와 가능성 `data`(분홍). 칠은 `…Soft`, 선은 진한 색.
- `good`·`bad`는 **맞음/틀림, 같음/다름을 견줄 때만**. `gold`는 "지금 볼 것"(움직이는 조각, 잠깐 강조).
  축·눈금·보조선은 `inkSoft`·`inkFaint`·`line`. 장면 바탕은 투명(플레이어가 `paper`를 깐다) — 큰 바탕 네모를 깔지 않는다.

---

## 2. 장면을 짜는 순서

1. **이야기판.** 레슨에서 규칙을 말로 정리하는 곳을 찾고, 그 규칙을 *보여 주는* 그림 하나를 정한다.
   장면 3~6개의 자막부터 쓴다. 한 장면 = 한 동작. 마지막 장면이 "그래서 …예요".
2. **시간표.** 파일 위에 `const T = { … }`로 장면 시각을 모으고, 움직임은 그 사이에 둔다.
   ```
   장면 시작 at ── 0.2~0.5초 쉼 ── 움직임(0.4~1.5초씩, 여럿이면 차례로) ── 1초 이상 멈춤 ── (다음 at − 0.25) │ 다음 장면
   ```
   한 번에 하나가 움직이게 한다(여럿이면 `stagger`). 읽을 글자는 움직이지 않게.
3. **좌표.** 논리 크기 480×300(`meta.size`로 바꿀 수 있다). 가장자리 12 안쪽에는 글자를 두지 않는다.
   수학이 있는 그림은 수학 좌표로 적고 `coordWindow`로 옮긴다. 점·조각·이동량은 전부 상수로 계산한다.
4. **그리는 순서.** 나중에 그린 것이 위에 온다: 보조선 → 도형 → 움직이는 것 → 이름표 → 식.
5. **확인.** `npm run sheet -- 이름`과 `--phone`. 겹치는 글자, 너무 작은 글자, 빈 표지, ⚠를 고친다.

---

## 3. 예시 1 — 도형을 잘라 옮기기

평행사변형의 한쪽을 잘라 옮겨 직사각형을 만든다. (실제로 그려 확인한 코드다.)

```tsx
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Fade, Line, MathLabel, Panel, RightAngle, coordWindow, lerp, mix, pts, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) — 자막의 at과 움직임 시각을 한곳에서 정한다 */
const T = { shape: 0, cut: 3, move: 6, rect: 10, end: 13 };

export const meta: AnimMeta = {
  title: "평행사변형의 한쪽을 잘라 옮기면 넓이가 같은 직사각형",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.shape, caption: "밑변이 $6$, 높이가 $4$인 평행사변형이에요." },
    { at: T.cut, caption: "왼쪽 끝에서 높이를 따라 직각삼각형을 잘라 내요." },
    { at: T.move, caption: "잘라 낸 삼각형을 오른쪽으로 $6$만큼 밀어서 붙여요." },
    { at: T.rect, caption: "가로 $6$, 세로 $4$인 직사각형이 됐어요. 넓이는 $6 \\times 4 = 24$예요." },
  ],
  still: T.end,
};

// 수학 좌표(칸) → 장면 좌표. equal: true라서 가로·세로 1칸이 같은 길이다(모양이 찌그러지지 않는다)
const W = coordWindow({ x: [-0.5, 8.5], y: [-1.6, 4.6], box: [16, 10, 448, 280], equal: true });
// 평행사변형 ABCD — 밑변 6, 높이 4, 윗변이 오른쪽으로 2 밀려 있다. H는 D에서 밑변에 내린 수선의 발
const A = W.P(0, 0), B = W.P(6, 0), C2 = W.P(8, 4), D = W.P(2, 4), H = W.P(2, 0);
const SHIFT = 6 * W.ux; // 삼각형을 옮기는 거리 = 밑변 6칸

export default function ExParallelogram({ t }: AnimProps) {
  const height = seg(t, 0.5, 1.3); // 높이 선이 자란다
  const cut = seg(t, 3.3, 4.3); // 자르는 선이 지나간다
  const lift = seg(t, 4.4, 4.9); // 잘라 낸 조각에 색이 든다
  const lines = 1 - seg(t, 6.0, 6.3); // 옮기기 전에 높이·자른 선을 치운다
  const dx = lerp(0, SHIFT, seg(t, 6.4, 8.9)); // 오른쪽으로 민다
  const piece: Pt[] = [A, H, D].map(([x, y]) => [x + dx, y]);

  return (
    <g>
      {cut < 1 ? (
        // 다 자르기 전에는 한 덩어리
        <polygon points={pts([A, B, C2, D])} strokeLinejoin="round" style={{ fill: C.geometrySoft, stroke: C.geometry, strokeWidth: 2.5 }} />
      ) : (
        <>
          <polygon points={pts([H, B, C2, D])} strokeLinejoin="round" style={{ fill: C.geometrySoft, stroke: C.geometry, strokeWidth: 2.5 }} />
          <polygon
            points={pts(piece)}
            strokeLinejoin="round"
            style={{ fill: mix(C.geometrySoft, C.goldSoft, lift), stroke: mix(C.geometry, C.gold, lift), strokeWidth: 2.5 }}
          />
        </>
      )}

      {/* 높이(점선) 위로 자르는 선(실선)이 지나간다 */}
      <Line from={D} to={H} color={C.inkSoft} width={2} dashed progress={height} opacity={lines} />
      <Line from={D} to={H} color={C.ink} width={2.5} progress={cut} opacity={lines} />
      <Fade show={seg(t, 1.0, 1.4)}>
        <RightAngle at={H} u={B} v={D} size={14} color={C.inkSoft} />
        <MathLabel tex="4" x={D[0] - 12} y={(D[1] + H[1]) / 2} size={22} anchor="end" />
      </Fade>

      {/* 밑변 6 → 옮긴 뒤에는 가로 6 */}
      <Brace from={A} to={B} depth={14} label="6" labelSize={22} opacity={1 - seg(t, 6.0, 6.3)} />
      <Fade show={seg(t, 10.2, 10.6)}>
        <Brace from={H} to={W.P(8, 0)} depth={14} label="6" labelSize={22} />
      </Fade>

      {/* 넓이 */}
      <Fade show={seg(t, 10.8, 11.3)}>
        <Panel x={W.X(4.4) - 72} y={W.Y(2) - 24} w={144} h={48} />
        <MathLabel tex="6 \times 4 = 24" x={W.X(4.4)} y={W.Y(2)} size={24} />
      </Fade>
    </g>
  );
}
```

볼 점: 모든 점이 수학 좌표에서 나온다 · 장면마다 움직임이 다음 장면 0.25초 전에 끝난다(2장 4.9초 → 3장 6초) ·
자르기 전에는 한 덩어리로 그려 "자른 선"이 미리 보이지 않는다 · 색 바꾸기는 `mix`로 부드럽게 · t=0 표지에 도형과 밑변이 이미 있다.

---

## 4. 예시 2 — 좌표평면과 그래프

```tsx
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, Axes, C, Dot, Fade, Grid, MathLabel, Panel, Plot, coordWindow, ease, seg, stagger } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "x의 값이 1 증가할 때마다 y의 값이 2씩 증가하는 직선",
  strand: "function",
  duration: 12,
  chapters: [
    { at: 0, caption: "점 $(0, 1)$에서 출발해요." },
    { at: 2.5, caption: "$x$의 값이 $1$ 증가할 때마다 $y$의 값은 $2$씩 증가해요." },
    { at: 8, caption: "점들을 이으면 직선 $y = 2x + 1$이에요. 기울기는 $\\frac{2}{1} = 2$예요." },
  ],
  still: 12,
};

// 가로·세로 1칸을 같게(equal) — 기울기가 보이는 그대로여야 한다
const W = coordWindow({ x: [-0.8, 3], y: [-0.7, 5.6], box: [70, 12, 240, 276], equal: true });
const f = (x: number) => 2 * x + 1;
/** i번째 계단: 가로(오른쪽 1)·세로(위로 2)가 차례로 자란다 */
const run = (t: number, i: number) => stagger(t, 2.8, 2.2, 0.8, i);
const rise = (t: number, i: number) => stagger(t, 3.7, 2.2, 0.8, i);

export default function ExSlope({ t }: AnimProps) {
  const line = seg(t, 8.3, 10.3, ease.linear); // 펜은 일정한 빠르기로
  return (
    <g>
      <Grid win={W} />
      <Axes win={W} xLabel="x" yLabel="y" origin xTicks={[1, 2]} yTicks={[1, 3, 5]} />

      {[0, 1].map((i) => {
        const p0 = W.P(i, f(i));
        const p1 = W.P(i + 1, f(i));
        const p2 = W.P(i + 1, f(i + 1));
        return (
          <g key={i}>
            <Arrow from={p0} to={p1} color={C.inkSoft} width={2.5} progress={run(t, i)} />
            <Fade show={run(t, i)}>
              <MathLabel tex="1" x={(p0[0] + p1[0]) / 2} y={p1[1] + 6} size={20} valign="top" color={C.inkSoft} />
            </Fade>
            <Arrow from={p1} to={p2} color={C.algebra} width={2.5} progress={rise(t, i)} />
            <Fade show={rise(t, i)}>
              <MathLabel tex="2" x={p1[0] + 10} y={(p1[1] + p2[1]) / 2} size={20} anchor="start" color={C.algebra} />
            </Fade>
          </g>
        );
      })}

      <Plot win={W} f={f} from={-0.5} to={2.25} progress={line} />
      {[0, 1, 2].map((x) => (
        <Fade key={x} show={x === 0 ? 1 : seg(t, 3.7 + 2.2 * (x - 1) + 0.6, 3.7 + 2.2 * (x - 1) + 0.8)}>
          <Dot at={W.P(x, f(x))} r={5.5} color={C.function} />
        </Fade>
      ))}

      <Fade show={seg(t, 10.3, 10.7)}>
        <MathLabel tex="y = 2x + 1" x={W.X(2.3)} y={W.Y(5.3)} size={22} anchor="start" color={C.function} />
      </Fade>
      <Fade show={seg(t, 10.6, 11.1)}>
        <Panel x={298} y={150} w={168} h={64} />
        <MathLabel tex="\text{기울기} = \frac{2}{1} = 2" x={382} y={182} size={22} />
      </Fade>
    </g>
  );
}
```

볼 점: 그래프는 `equal: true` · 눈금은 꼭 필요한 것만 · 이름표는 화살표 *바깥쪽*(아래·오른쪽)에 둬서 직선이 지나가지 않는다 ·
펜으로 그리는 선은 `ease.linear` · 식은 마지막 장면에만.

---

## 5. 시간 도우미

장면의 모든 움직임은 "지금 이 구간에서 얼마나 왔나(0~1)" 하나로 만든다.

| 함수 | 뜻 |
|---|---|
| `seg(t, start, end, easing = ease.inOut)` | `[start, end]`에서 0 → 1. 앞은 0, 뒤는 1. **가장 많이 쓴다** |
| `ease.linear` · `inOut`(기본) · `out` · `in` · `smooth` · `back` | 움직임의 결. `out`은 나타나기·떨어지기, `in`은 떠나기, `back`은 톡 튀어나오기(1을 조금 넘는다), 펜은 `linear` |
| `lerp(a, b, p)` · `lerpPoint(A, B, p)` · `lerpPoints(As, Bs, p)` | p만큼 옮기기(점 목록은 개수가 같아야 한다 — 도형 모양 바꾸기) |
| `stagger(t, start, gap, dur, i, easing?)` | i번째 물건은 `start + gap·i`초에 시작해 `dur`초 동안 |
| `pulse(t, at, dur = 0.8)` | 0 → 1 → 0 잠깐 반짝(강조 테두리 굵기·투명도에) |
| `clamp(x, lo, hi)` · `clamp01(x)` | |
| `chapterAt(chapters, t)` · `chapterEnd(meta, i)` · `restTime(meta, i)` · `REST_LEAD` | 플레이어가 쓰는 장면 계산(장면 i의 쉬는 그림 = `restTime`) |

자주 쓰는 모양:

```tsx
const show = seg(t, 2, 2.4) * (1 - seg(t, 6, 6.4)); // 2초에 나타나 6초에 사라짐
const x = lerp(40, 200, seg(t, 3, 4.5));             // 3~4.5초에 40 → 200
const angle = (Math.PI / 3) * seg(t, 0.8, 2.6) + (5 * Math.PI / 3) * seg(t, 3.3, 8.3); // 구간을 이어 붙이기
```

---

## 6. 그리기 부품

좌표는 SVG 그대로 — 왼쪽 위가 (0, 0), **y는 아래로** 커진다. 점은 `Pt = [x, y]`.

### 6.1 글자 — `Label`, `MathLabel`

둘 다 바탕색(`paper`) 테두리(halo)가 기본이라 선 위에 얹어도 읽힌다. 칠한 도형 위에 쓰면 `halo={C.geometrySoft}`처럼 그 칠 색을, 필요 없으면 `halo={false}`.

```tsx
<Label x={120} y={40} size={20} color={C.number} weight="bold">원액</Label>
<MathLabel tex="\frac{2}{3} = \frac{4}{6}" x={240} y={260} size={24} />
<MathLabel tex="한 주기 2\pi" x={300} y={24} size={20} color={C.algebra} />  {/* 한글 섞기 */}
```

| `Label` prop | 기본 | 뜻 |
|---|---|---|
| `x`, `y`, `children` | | 보통 글(한글·숫자). `$`·`\명령`을 쓰면 오류 |
| `size` | 20 | 18 이상 |
| `color` | `C.ink` | |
| `anchor` | `"middle"` | `"start"` · `"middle"` · `"end"` — x가 글의 처음·가운데·끝 |
| `valign` | `"middle"` | `"middle"` · `"top"` · `"bottom"` · `"baseline"` |
| `weight` | `"medium"` | `"normal"` · `"medium"` · `"bold"`(600) |
| `halo` | 바탕색 | 색 · `false` |
| `opacity` | | |

`MathLabel`: `tex`(달러 없이), `x`, `y`, `size`(기본 24, 18 이상 — 첨자는 0.75배), `color`, `anchor`, `valign`(기본 `"axis"` = 수식 축, `=`와 분수 막대 높이 · `"middle"` · `"top"` · `"bottom"` · `"baseline"`), `halo`, `opacity`.
쓸 수 있는 명령은 8장 **수식 글자**. 자리를 맞추려면 `measureTex(tex, size)` → `{ width, height, depth }`(분수는 height·depth가 크다 — 가운데 맞춘 절반 높이는 `(height + depth) / 2`).
보통 글 `Label`의 너비는 `labelWidth(text, size)`로 어림한다(한글 0.95·라틴 글자와 숫자 0.58·빈칸 0.28배 — 실제 글꼴과 조금 다르니 여유를 둔다). 두 색 글을 이어 놓을 때 쓴다.

### 6.2 선 — `Line`, `Arrow`, `Brace`, `Dim`

```tsx
<Line from={A} to={B} color={C.ink} width={2.5} dashed progress={seg(t, 1, 2)} />
<Arrow from={[40, 80]} to={[200, 80]} color={C.inkSoft} head="both" bend={0.2} progress={p} />
<Brace from={[20, 70]} to={[340, 70]} label="맛이 같아요" labelColor={C.good} />   {/* 끝이 아래를 향한다 */}
<Dim from={A} to={B} offset={-18} tex="5" />                                    {/* 치수선 */}
```

| 부품 | prop (기본값) |
|---|---|
| `Line` | `from`, `to`, `color`(ink), `width`(2.5), `dashed`, `progress`(1 — from에서 자란다), `opacity` |
| `Arrow` | `from`, `to`, `color`(ink), `width`(3), `head`(`"end"` · `"start"` · `"both"` · `"none"`), `headSize`(굵기×3.4+2), `bend`(0 — +면 from→to 방향의 **오른쪽**으로 볼록, 0.2 안팎), `dashed`, `progress`, `halo`, `opacity` |
| `Brace` | `from`, `to`, `depth`(12), `color`(inkSoft), `width`(2.5), `label` 또는 `tex`, `labelSize`(20), `labelColor`, `gap`(6), `opacity`. 뾰족한 끝은 from→to의 **오른쪽**: 왼→오 = 아래, 오→왼 = 위, 위→아래 = 왼쪽, 아래→위 = 오른쪽 |
| `Dim` | `from`, `to`, `offset`(0 — +면 오른쪽으로 띄우고 보조선), `label` 또는 `tex`, `size`(20), `color`(inkSoft), `width`(1.8), `ends`(`"arrow"` · `"tick"`), `opacity`. 글은 선 가운데에 두고 글 자리만큼 선을 비운다(선이 글보다 짧으면 글을 선 위에 얹는다) |

### 6.3 점·표시·판 — `Dot`, `RightAngle`, `Panel`

| 부품 | prop (기본값) |
|---|---|
| `Dot` | `at`, `r`(5), `color`(ink), `ring`(true — 바탕색 테두리), `opacity` |
| `RightAngle` | `at`(꼭짓점), `u`, `v`(두 변 위의 점), `size`(12), `color`(ink), `width`(1.8) |
| `Panel` | `x`, `y`, `w`, `h`, `r`(12), `fill`(surface), `stroke`(line), `opacity` — 식을 올려 두는 판. 장면 전체 바탕으로 쓰지 않는다 |

### 6.4 나타나기 — `Fade`, `Appear`

```tsx
<Fade show={seg(t, 2, 2.4)}>…</Fade>                       {/* 0이면 아예 그리지 않는다 */}
<Appear p={seg(t, 2, 2.5, ease.out)} dy={-8}>…</Appear>     {/* 위에서 미끄러져 내려오며 */}
<Appear p={seg(t, 2, 2.5, ease.back)} scale={0.6} origin={[240, 150]}>…</Appear>  {/* scale은 origin과 함께 */}
```

### 6.5 좌표·점 계산

| 함수 | 뜻 |
|---|---|
| `r2(n)` | 소수 둘째 자리로(직접 쓰는 SVG 속성 값에) |
| `add` · `sub` · `scale(p, k)` · `dist` · `mid` | 점 계산 |
| `polar(c, r, angle)` | 중심 c, 반지름 r, 각 angle(라디안)의 점. **수학처럼** 0 = 오른쪽, 반시계가 + |
| `rotate(p, c, angle)` | c 둘레로 돌리기(반시계 +) |
| `pts(points)` | `<polygon points>`·`<polyline points>` 문자열 |
| `pathOf(points, closed?)` | `<path d>` 문자열 |
| `arcPath(c, r, a0, a1, sector?)` | 원호(부채꼴이면 `sector`) |
| `polygonArea(points)` | 넓이 — 조각 맞추기를 검산할 때 |
| `num(n, digits = 2)` | 화면에 쓸 수: 음수는 진짜 빼기 기호(−), 끝의 0은 지운다 |

### 6.6 색 — `C`, `mix`, `alpha`

SVG에서는 **`style`로** 칠한다: `<rect style={{ fill: C.numberSoft, stroke: C.number, strokeWidth: 2 }} />`.

| 이름 | 쓰임 |
|---|---|
| `ink` · `inkSoft` · `inkFaint` | 글자·축·보조선 |
| `paper` · `surface` · `sunken` · `line` | 바탕(글자 테두리) · 판 · 오목한 칸 · 옅은 선·모눈 |
| `brand` · `brandDeep` · `brandSoft` | 장면의 "주인공 물건" 하나에만 드물게 |
| `good` · `goodSoft` · `bad` · `badSoft` | 맞음/틀림, 같음/다름 견주기 |
| `gold` · `goldSoft` | 지금 볼 것(움직이는 조각, 강조) |
| `number` · `algebra` · `function` · `geometry` · `data` (+ `…Soft`) | 다섯 갈래 색 |

- `mix(a, b, p)`: p=0이면 a, 1이면 b(oklab에서 섞어 탁해지지 않는다). 진하기·변화를 색으로 보일 때.
- `alpha(c, a)`: 투명도를 준 색. 겹친 도형이 비쳐야 할 때.
- `\textcolor{geometry}{9}`처럼 수식 안에서는 팔레트 **이름**을 쓴다.

선 굵기: 주인공 도형 2.5~3, 그래프 3, 보조선 1.2~1.8. 1.2보다 가늘면 휴대폰에서 사라진다.

### 6.7 입체 — `@/anims/kit/solid`

공간의 점을 화면으로 옮기고 가려진 것을 골라 준다. 그리는 것은 장면이 한다(`<polygon>`·`Line`).
**`@/anims/kit`에는 없다** — 입체 그림만 내려받게 `@/anims/kit/solid`에서 따로 가져온다.
공간 좌표 `V3 = [x, y, z]`는 x 오른쪽, y 뒤쪽, **z 위**. 원근 없는 평행 투영이라 나란한 모서리는 화면에서도 나란하다.

| 이름 | 뜻 |
|---|---|
| `camera({ yaw, pitch, scale, at, center })` | 카메라. `yaw`(옆으로 돌아간 각: + 오른쪽 옆면, − 왼쪽 옆면이 보인다), `pitch`(내려다보는 각: 0 정면, 90° 바로 위) — 라디안이라 `25 * DEG`처럼. `scale`은 길이 1의 화면 크기, `at`은 `center`(기본 원점)가 놓이는 화면의 점. 움직이는 카메라는 t마다 새로 만든다 |
| `cam.project(p)` | 공간의 점 → 화면의 점 `[x, y]` |
| `cam.sees(n)` | 바깥쪽 법선이 `n`인 면이 보이나 |
| `cam.depth(p)` · `cam.view` | 가까운 정도(클수록 가깝다) · 보는 사람 쪽 단위벡터 |
| `backToFront(cam, items, pointsOf)` | 먼 것부터 늘어놓기. 쌓기나무·떨어진 조각·펼친 면처럼 서로 가릴 때 이 차례로 그린다 |
| `convexSolid(cam, 꼭짓점들, 면들)` | **볼록한** 입체(각기둥·각뿔·상자)의 `faces: { points, seen }[]`(적은 차례)와 `edges: { i, j, from, to, hidden }[]`(숨은 것이 먼저). 면은 꼭짓점 번호를 둘레를 따라 적는다. `hidden`이면 점선 |

각기둥 하나 — 숨은 모서리는 점선, 높이 치수 하나:

```tsx
import { C, Dim, Line, mix, pts } from "@/anims/kit";
import { DEG, camera, convexSolid, type V3 } from "@/anims/kit/solid";

const H = 2.8; // 높이
const BASE = [[0, 0], [3.6, 0], [4.4, 2.2], [0.8, 2.6]]; // 밑면을 위에서 본 꼭짓점 [x, y]
const cam = camera({ yaw: 25 * DEG, pitch: 22 * DEG, scale: 52, at: [240, 150], center: [2.2, 1.2, H / 2] });
export const PRISM = convexSolid(
  cam,
  [...BASE.map(([x, y]): V3 => [x, y, 0]), ...BASE.map(([x, y]): V3 => [x, y, H])], // 꼭짓점 0~3 아래, 4~7 위
  [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], // 두 밑면, 옆면 넷
);

export default function Prism() {
  return (
    <g>
      {PRISM.faces.map((f, i) => f.seen && <polygon key={i} points={pts(f.points)} style={{ fill: mix(C.geometrySoft, C.geometry, i < 2 ? 0 : 0.15) }} />)}
      {PRISM.edges.map((e) => (
        <Line key={`${e.i}-${e.j}`} from={e.from} to={e.to} dashed={e.hidden} color={e.hidden ? C.inkFaint : C.ink} width={e.hidden ? 1.6 : 2.5} />
      ))}
      <Dim from={cam.project([0, 0, 0])} to={cam.project([0, 0, H])} offset={-30} label="높이" />
    </g>
  );
}
```

특정 모서리에만 색을 줄 때는 꼭짓점 번호 `i`, `j`(i < j)로 고른다. 직각 표시는 `RightAngle` 대신 공간에서 잰 점으로 그린다(비스듬히 보면 정사각형이 아니다).
각뿔대처럼 볼록하면 다 되고, 오목한 입체는 `convexSolid` 대신 면마다 `cam.sees`와 `backToFront`로 그린다. 겨냥도식 비스듬한 그림(앞면이 직사각형 그대로)은 이 카메라로 나오지 않는다.

---

## 7. 좌표 창·그래프·수직선

```tsx
const W = coordWindow({ x: [-4, 7], y: [-3, 7], box: [20, 28, 286, 260], equal: true });
W.X(3); W.Y(4); W.P(3, 4);   // 수학 좌표 → 장면 좌표(y는 위가 +)
W.ux; W.uy;                  // 수학 1의 장면 길이
W.left; W.top; W.right; W.bottom;
```

- `coordWindow({ x, y, box: [왼쪽, 위, 너비, 높이], equal? })` — `equal: true`면 가로·세로 1의 길이를 같게 하고 네모 가운데에 둔다.
  **도형·원·기울기·각이 나오면 반드시 `equal`.**
- 두 그림을 같은 단위로 맞출 때(관람차 반지름 = 그래프 세로 1): 한쪽 길이로 다른 쪽 `box`를 정한다 — `H2TrigWheel` 참고.
- `Grid({ win, step = 1 | [가로, 세로], color = C.line, width = 1 })`
- `Axes({ win, xLabel?, yLabel?, xTicks?, yTicks?, origin?, arrows = true, color = C.inkSoft, width = 2, tickSize = 18 })`
  — 눈금 `Tick`은 수(그 수를 쓴다) 또는 `{ at, label?, tex? }`(`{ at }`만 주면 눈금만). 원점이 창 밖이면 가장자리에.
- `Plot({ win, f, from?, to?, progress = 1, color = C.function, width = 3, dashed?, opacity? })` — `progress`로 펜이 그려 나간다.
  NaN·무한·창 밖으로 크게 튀는 곳에서는 선을 끊는다(`y = 1/x`도 된다). 경로 문자열만 필요하면 `plotPath(win, f, from, to, samples = 240)`.
- `numberLine({ min, max, x0, x1, y })` → `{ X(v), unit, … }` · `NumberLine({ line, step = 1, labelStep?, labels?, color?, size = 18, arrow = true })`

```tsx
const L = numberLine({ min: -5, max: 5, x0: 40, x1: 440, y: 200 });
<NumberLine line={L} />
<Arrow from={[L.X(0), 170]} to={[L.X(3), 170]} bend={-0.3} color={C.number} progress={seg(t, 1, 2)} />
```

---

## 8. 수식 글자

`MathLabel`의 `tex`는 KaTeX 글꼴로 **SVG 글자와 선만으로** 짠다(서버 렌더·정지 그림·모든 브라우저에서 같은 모양).
모르는 명령은 개발 중에 오류가 난다 — `npm run sheet`·`npm run validate`가 잡는다.

**되는 것**
- 글자: 영문자는 기울인 변수, 수·`.`·연산은 바로 선 글자. 한글은 그대로(한글 옆 공백은 남는다).
- 기호 그대로: `+ - = < > : , ; ( ) [ ] ! ? | / ' ~`, 유니코드 `× ÷ · ± ≤ ≥ ≠ ≈ → ∞ ∠ △ ° π θ α β` 등. `-`는 빼기 기호(−)로 그린다.
- 첨자: `x^2`, `a_{n+1}`, `f'(x)`, `x^{2}_{1}`
- 분수 `\frac{a}{b}`(`\dfrac`·`\tfrac`도 같은 크기) · 제곱근 `\sqrt{2}` · 거듭제곱근 `\sqrt[3]{64}`(지수는 근호 왼쪽 위에 작게) · 윗줄 `\overline{AB}`(`\bar`) · 벡터 `\vec{a}`(글자 위 작은 화살표) `\overrightarrow{AB}`(글자 전체를 덮는 화살표) · 괄호 늘이기 `\left( … \right)`(`( ) [ ] | \{ \} \|`, 빈 쪽은 `.`)
- 연산·관계: `\times \div \cdot \pm \circ \cup \cap \land \lor \le \leq \ge \geq \ne \neq \approx \equiv \sim \propto \to \rightarrow \leftarrow \leftrightarrow \Rightarrow \Leftrightarrow \implies \iff \in \subset \subseteq \supset \supseteq \perp \parallel \mid`
- 기타: `\infty \emptyset \varnothing(∅) \angle \triangle \degree \prime \partial \nabla \forall \exists \vert \| \cdots \ldots \dots \int \colon \{ \} \lbrace \rbrace \% \& \# \_`
- 빈칸·도형·비스듬한 화살표: `\square`(□, `\Box`도) `\bigcirc`(○) `\nearrow \searrow \nwarrow \swarrow` — 한글만큼 넓게 잰다(`\;`로 띄우지 않아도 된다)
- 그리스 문자: `\alpha`~`\omega`(`\varepsilon \vartheta \varpi \varrho \varsigma \varphi` 포함), `\Gamma \Delta \Theta \Lambda \Xi \Pi \Sigma \Upsilon \Phi \Psi \Omega`
- 함수 이름: `\sin \cos \tan \cot \sec \csc \log \ln \exp \lim \max \min \det \arcsin \arccos \arctan`, 그 밖은 `\operatorname{이름}`
- 보통 글: `\text{…}`(`\textrm`·`\mathrm`·`\textup`) — 안에 한글 가능, **명령은 못 쓴다**(수식 부분은 `\text` 밖에)
- 벡터 이름의 색은 화살표까지 함께: `\textcolor{function}{\vec{a}}`(`\vec{\textcolor{…}{a}}`는 글자만). 높이가 커지니 바로 위의 선과는 `measureTex`로 재서 띄운다
- 색: `\textcolor{팔레트 이름}{…}`, `\color{팔레트 이름}`(그 묶음의 나머지). 팔레트 이름은 6.6의 `C` 이름(`geometry`, `bad`, `gold` …)
- 띄우기: `\,` `\:` `\>` `\;` `\!` `\ ` `~` `\quad` `\qquad` `\enspace`
- 무시하는 명령: `\displaystyle \textstyle \limits \nolimits \mathit \mathnormal`

**안 되는 것**(쓰면 오류): `$`, `\sum`·`\prod`, `\hat`·`\dot`, `\underline`, `\binom`, `\begin{…}`(행렬·여러 줄), 그 밖의 모르는 명령.
필요하면 그림으로 그린다(예: 여러 줄은 `MathLabel` 여러 개).

---

## 9. 본보기 장면에서 배울 것

| 장면 | 볼 기법 |
|---|---|
| `E6RatioSameTaste` | 장면마다 줄(묶음)을 차례로 붓기(`ROWS` 표 + `Stream`) · 비율로 색 정하기(`mix`, 비율이 같으면 같은 색이 **계산으로** 나온다) · `a : b` → 분수로 교차 전환 · 여러 잔을 덮는 `Brace` · t=0 표지에 첫 묶음 |
| `M2PythagoreanSquares` | 수학 좌표로 정사각형·조각을 정의하고 `coordWindow(equal)`로 옮기기 · 조각은 평행이동만(정확한 꼭짓점) · 움직이는 동안만 위로 그리기 · 비어 가는 자리의 점선 유령 · `\textcolor`로 그림 색과 식 색 맞추기 |
| `H2TrigWheel` | 두 그림을 같은 단위로(반지름 64 = 그래프 세로 1) · 각을 구간마다 이어 붙이기 · `Plot`의 끝을 펜이 따라감 · 앞으로 그릴 곡선의 유령(점선) · 이름표를 선 위·아래로 비켜 두기 · 다 그린 뒤 펜 치우기 |

---

## 10. 자주 하는 실수

| 증상 | 고치기 |
|---|---|
| 각이 반대로 돈다 | 화면 y는 아래로 커진다. 각은 `polar`·`rotate`(수학 방향)로, 수학 y는 `W.Y()`로 |
| 동작 줄이기에서 반쯤 움직인 그림이 보인다(⚠) | 그 장면의 움직임을 다음 `at`보다 0.25초 먼저 끝낸다 |
| 표지(t=0)가 텅 비었다 | 처음부터 있을 것은 음수 구간으로 미리 보이게(`seg(t, -0.6, -0.1)`) |
| 이름표가 선·도형과 겹친다 | 도형 바깥, 선의 위·아래로 비켜 둔다. halo는 겹침을 가릴 뿐이다. `--phone`으로도 본다 |
| 점선이 `−1`의 빼기 기호처럼 이어 보인다 | 이름표를 선 바로 위(`valign="bottom"`)·아래(`valign="top"`)에 둔다 |
| `NaN`·`Infinity`(✔) | 0으로 나누기·빈 구간(`seg`의 start = end는 괜찮다)·`Math.sqrt(음수)`를 막는다 |
| 같은 t인데 그림이 다르다(✔) | 무작위·현재 시각·바깥 변수를 쓰지 않는다 |
| 글자가 너무 작다(✔) | 18 이상. 첨자가 작아 보이면 `MathLabel`의 `size`를 키운다 |
| 비율·길이가 실제와 다르다 | 눈대중 좌표 대신 수학 좌표 + `coordWindow({ …, equal: true })` |
| 움직임이 정신없다 | 한 번에 하나, 움직인 뒤 1초 이상 멈춤. 글자는 움직이지 않게 |
| 식이 너무 일찍 나온다 | 식은 마지막 장면에. 그 전 장면은 그림과 수로 |

---

## 11. 레슨에 넣기

```ts
{ type: "anim", anim: "E6RatioSameTaste", caption: "같은 수를 곱한 짝과 더한 짝, 색을 견주어 보세요." },
```

- **규칙을 말로 정리하는 블록 바로 앞**에 둔다(그림이 먼저). 블록 `caption`(선택)은 플레이어 아래 한 줄 — 무엇을 볼지 알려 준다.
- 이미 있는 단계의 **문제(check) 앞에 블록을 넣으면** 그 뒤 문제의 기록 키가 바뀐다. 옮기기 전 자리를 `key: "<단계 id>.<옛 번호>"`로 적어 둔다(`src/content/types.ts`의 check 설명).
  선생님 대본(`src/content/teacher/<레슨>.ts`)이 있는 레슨은 블록 번호로 대사를 붙이므로 번호를 함께 고친다.
- 만화 소품·한 장 정리 카드에는 `{ anim: "이름", t?: 초 }`로 정지 그림을 쓴다(기본 `meta.still`).
  그 용도만의 그림은 `duration: 0, chapters: []`(정지 그림 — t를 보지 않는다).

---

## 12. 플레이어와 정지 그림(화면을 만드는 쪽)

```tsx
import { AnimBlock, AnimStill } from "@/anims/kit";

<AnimBlock anim="H2TrigWheel" caption="칸의 높이가 그래프의 높이가 돼요." />
<AnimStill anim="H2TrigWheel" />                 {/* meta.still */}
<AnimStill anim="H2TrigWheel" t={8.55} className="w-40" label="한 바퀴를 돈 사인 곡선" />
```

**`AnimBlock`** `{ anim, params?, caption? }`
- 처음에는 t=0 그림 위에 큰 [▶ 보기]. 단추(44px 이상, `aria-label`): 재생 · 일시정지(끝나면 다시 보기) · 처음부터 · 이전 장면 · 다음 장면.
  쓸 수 없는 단추는 `aria-disabled="true"`(포커스는 남는다).
- 진행 막대(`role="slider"`, `aria-label="재생 위치"`): 장면 점을 누르면 그 장면으로, 끌면 그 시각으로.
  키보드: Space 재생/멈춤 · ←/→ 1초(동작 줄이기면 장면) · PageUp/PageDown 장면 · Home/End.
- 자막은 그림 아래 `aria-live="polite"`, `n/N` 표시. 블록 `caption`은 그 아래 figcaption.
- 화면 밖으로 나가거나 탭이 숨으면 멈췄다가 돌아오면 잇는다. 끝나면 [다시 보기].
- 동작 줄이기(`prefers-reduced-motion`): 움직임 없이 장면마다 쉬는 그림. 재생하면 쉬는 그림을 차례로(장면마다 4초 이상) 넘긴다.
- 뿌리 요소 `figure[data-anim-player=이름]`, `data-anim-chapter`(지금 장면, 0부터), `data-anim-state`(`cover` · `playing` · `paused` · `ended`).

**`AnimStill`** `{ anim, t?, params?, className?, label? }` — `<svg data-anim-still role="img" aria-label={label ?? meta.title}>`. 기본 너비 100%.

**불러오기** — 장면 모듈은 처음 쓸 때 레지스트리(`src/anims/registry.gen.ts`, `npm run gen`이 만든다)에서 불러와 기억해 둔다.

| 함수 | 뜻 |
|---|---|
| `useAnimModule(name)` | 모듈 · `undefined`(불러오는 중) · `null`(없는 이름·실패). **기억해 둔 모듈은 렌더 중에 바로** 돌려준다 |
| `primeAnim(name, module)` · `primeAnims({ 이름: module, … })` | 모듈을 미리 넣어 둔다 |
| `primeAnimsFromRegistry(names)` | 레지스트리에서 불러와 미리 넣는다. 없는 이름 목록을 돌려준다 |
| `loadAnim(name)` · `cachedAnim(name)` | 하나 불러오기(Promise) · 이미 넣어 둔 것 |
| `animSize(module)` · `stillTime(module)` | 논리 크기 `[w, h]` · 정지 그림 시각 |

**브라우저 없이 그리는 정적 페이지**(react-dom/server)는 미리 넣어 두면 effect 없이 바로 그림이 나온다.

```tsx
import { renderToStaticMarkup } from "react-dom/server";
import { AnimStill, primeAnim, primeAnimsFromRegistry } from "@/anims/kit";
import * as Wheel from "@/anims/H2TrigWheel";

const missing = await primeAnimsFromRegistry(["E6RatioSameTaste", "M2PythagoreanSquares"]);
if (missing.length) throw new Error(`없는 그림: ${missing.join(", ")}`);
primeAnim("H2TrigWheel", Wheel); // 직접 import한 모듈도 된다

const html = renderToStaticMarkup(<AnimStill anim="E6RatioSameTaste" />); // <svg …>…</svg>
```

미리 넣지 않았으면 서버 렌더에는 "불러오는 중" 자리만 나온다. 그림의 색은 CSS 변수라 페이지에 `globals.css`의 `:root` 변수(그리고 KaTeX 글꼴)가 있어야 한다.
서버에서 미리 넣어 그린 HTML을 브라우저 React가 이어받는(hydrate) 페이지라면, 브라우저에서도 hydrate 전에 같은 모듈을 넣어 둔다(아니면 "불러오는 중" 자리와 그림이 어긋난다).

---

## 13. 확인 도구

- **`npm run sheet -- 이름 [이름…] [--phone] [--out 폴더]`** — 장면마다 시작·가운데·쉬는 그림과 정지 그림을 한 장(PNG + HTML)에 늘어놓는다.
  기본 폴더는 `/tmp/anim-sheet`(운영체제 임시 폴더). 이름을 빼면 모든 장면. 자막과 글자 수(70자 넘으면 빨강)도 보인다.
  ⚠: 그리기 오류 · `NaN`·`Infinity` · 같은 t인데 다른 그림 · 쉬는 그림 직전에도 움직임. ⚠가 있으면 종료 코드 1.
- **`npm test`** — `src/anims/kit/scenes.test.ts`가 모든 장면을 장면마다 시작·가운데·쉬는 그림 시각에 두 번씩 그려 본다:
  그리기 오류(작은 글자·모르는 수식 명령) · `NaN` · 같은 t인데 다른 그림 · 쉬는 그림 직전의 움직임 · `id`·`class`·`defs`·그라디언트·필터·바깥 그림·색 코드.
- **`npm run validate`** — 모든 장면의 `meta`(제목, 장면 시각, 자막 길이, still 범위)와, 레슨이 쓰는 장면을 여러 시각에 두 번씩 그려 본다.
- **e2e**(`scripts/e2e/lessons.mjs`) — 레슨을 끝까지 넘기며 단계마다 플레이어의 [다음 장면]을 끝까지 눌러 본다.
