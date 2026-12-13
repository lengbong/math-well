# 만화 · 움직이는 그림 · 한 장 정리 (VISUALS)

레슨을 **흥미 있게, 쉽게** 만드는 세 가지 그림 장치의 규칙이다. 레슨을 쓰거나 고칠 때 이 문서를 따른다.
DESIGN.md의 원칙("먼저 만지고 그다음에 말한다", "재미는 내용에서", "6년 사용 — 초6에 어렵지 않고 고3에 유치하지 않게")이 그대로 적용된다.

| 장치 | 어디에 | 레슨 데이터 | 하는 일 |
| --- | --- | --- | --- |
| 도입 만화 | 도입 카드(위젯 위) | `hook.comic` (2~4컷) | 친구들이 상황을 연기하고, **마지막 컷은 질문**으로 끝난다 |
| 움직이는 그림 | 단계 본문 | `{ type: "anim", anim }` 블록 (레슨마다 1개 이상) | 공식보다 **먼저** 원리를 ▶ 재생으로 보여 준다 |
| 마무리 컷 | 단계를 모두 마친 뒤 "마무리" | `outro` (1~2컷) | 도입의 질문이 풀린다 |
| 한 장 정리 | 마무리 컷 아래 | `summary` | 핵심 그림 + 핵심 식 + 한 줄. 익히면 도감에 모인다 |

검사: `npm run validate`(형식·글자 수·그림 존재·여러 시각에 그려 보기·기록 키, 그리고 **모든 레슨에 네 장치가 다 있는지**). 새 레슨 초안을 쓰는 동안만 `npm run validate -- --loose`로 완비 검사를 끈다.

---

## 1. 등장인물

### 길잡이 두더지 ‘파고’ (`pago`)
헤드램프를 쓴 탐험가 두더지. 앱의 "왜? 파고들기"와 이어진다. 말투는 차분한 해요체, 짧게.
- **답을 말해 주지 않는다.** 질문을 던지거나("정말 그럴까요?"), 볼 곳을 짚거나("물이 원액의 몇 배인지 견주어 봐요"), 정리한다.
- 도입 만화의 마지막 컷에서 질문을 던지는 역할이 가장 잦다. 매 칸에 나올 필요는 없다.

### 친구 넷 (학년에 따라 자란다)
모습(초6 사복 → 중학생 교복 → 고등학생 교복)은 레슨 학년으로 자동으로 정해진다. **성격을 지켜서** 쓴다.

| id | 이름 | 성격 · 이야기 속 역할 |
| --- | --- | --- |
| `minseo` | 민서 | 차분하고 꼼꼼하다. 실제로 재 보고 따져 본다. 자주 맞는 쪽 |
| `junho` | 준호 | 성급하고 장난스럽다. **그럴듯한 틀린 생각**(학생들이 실제로 하는 오개념)을 자신 있게 말한다 — 틀려도 밉지 않게 |
| `harin` | 하린 | 호기심이 많아 "왜?"를 묻는다. 새 상황을 꺼낸다 |
| `doyun` | 도윤 | 운동·게임·요리처럼 생활 속에서 수학을 만난다 |

- 기존 도입 이야기에 이름 있는 아이(예: 민서)가 나오면 넷 중 가장 맞는 친구로 맡긴다.
- 역사 인물·어른은 **손님**(`teacher` `parent` `grandparent` `kid` `clerk` `chef` `worker` `athlete` `scientist` `scholar` `seonbi`)으로, 이름표 `name`을 붙인다(예: `{ who: "scholar", name: "아르키메데스" }`).

### 표정·몸짓
- `mood`: `neutral` `happy` `surprised` `thinking` `worried` `proud`
- `pose`: `stand` `point`(한 손으로 가리킴) `think`(턱에 손) `cheer`(두 손 번쩍) `peek`(파고만 — 칸 아래에서 빼꼼)

## 2. 만화 (`hook.comic`, `outro`)

```ts
hook: {
  title: "딱 좋은 맛을 똑같이",
  comic: [
    { scene: "kitchen", actors: [{ who: "minseo", mood: "happy" }], prop: { item: "cup", count: 5, label: "원액 2 · 물 3" },
      lines: [{ who: "minseo", text: "원액 2컵에 물 3컵! 딱 좋은 맛이야." }] },
    { scene: "kitchen", actors: [{ who: "harin" }, { who: "doyun" }], lines: [{ who: "harin", text: "우리도 마실래! 물은 6컵 쓰자." }] },
    { scene: "kitchen", actors: [{ who: "junho", pose: "point" }, { who: "pago", pose: "peek", mood: "surprised" }],
      lines: [{ who: "junho", text: "물을 3컵 더 넣었으니 원액도 3컵 더!" }, { who: "pago", text: "정말 그럴까요?" }] },
  ],
  md: "직접 섞어 보면서 맛을 비교해 봐요.",   // 만화 아래·위젯 위 안내 한두 문장(이야기를 되풀이하지 않는다)
  widget: { widget: "RatioMixer" },
},
```

규칙(검사가 잡는 것은 ✔):
- ✔ 도입 2~4컷, 마무리 1~2컷. ✔ 칸마다 사람 1~3명, 말풍선 0~2개(말하는 사람은 그 칸에 있어야 한다).
- ✔ 말풍선 50자, 해설 상자 24자 안. 한 칸에 한 생각. 수식은 `$…$`.
- ✔ 도입의 **마지막 컷은 질문(?)으로 끝난다.** 그 질문의 답이 레슨이고, 마무리 컷이 그 질문에 답한다.
- 첫 컷은 상황(누가·어디서·무엇을), 가운데 컷은 갈등·궁금증(준호의 그럴듯한 틀린 생각이 좋다), 마지막 컷은 질문.
- 숫자·상황은 **도입 위젯·단계 본문과 맞게.** 만화에서 "물 6컵"이면 위젯·본문도 그 수를 쓴다.
- 소품은 `{ item, count?, label? }`(목록은 `PROP_IDS`) 또는 레슨의 움직이는 그림의 한 장면 `{ anim, t? }`.
- 배경 `scene`: `plain` `home` `kitchen` `classroom` `street` `shop` `park` `sports` `outdoors` `night` `lab` `workshop`.
- 고등 레슨도 같은 친구들이 고등학생이 되어 나온다. 말투·소재를 학년에 맞춘다(고3에 "사탕 나누기"는 어색하다).

## 3. 움직이는 그림 (`src/anims/<이름>.tsx`)

본문 블록: `{ type: "anim", anim: "E6RatioSameTaste", caption?: "…" }`. 이름은 **학년 접두어 + 무엇**(파스칼 표기).
**공식이나 규칙을 말로 정리하기 직전**에 둔다(그림이 먼저, 말이 나중). 레슨마다 1개 이상, 보통 1~2개.

```tsx
import type { AnimMeta, AnimProps } from "@/content/types";
import { … } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "원을 잘게 잘라 붙이면 직사각형이 된다",
  strand: "geometry",
  duration: 14,
  chapters: [
    { at: 0, caption: "원을 똑같이 8조각으로 잘라요." },
    { at: 4, caption: "위아래로 번갈아 붙여요." },
    { at: 8, caption: "더 잘게 자를수록 직사각형에 가까워져요." },
    { at: 11.5, caption: "가로는 원주의 절반 $\\pi r$, 세로는 반지름 $r$이에요." },
  ],
  still: 14,
};

export default function E6CircleArea({ t }: AnimProps) {
  // t(초)만으로 그린다 — 상태·effect·무작위 금지. 같은 t는 늘 같은 그림.
  return <g>…</g>;
}
```

규칙:
- **장면은 t만으로 그리는 순수 함수**(✔ 검사가 같은 시각을 두 번 그려 비교한다). 논리 크기 기본 480×300(`size`로 바꿈).
- 8~20초, 장면 3~6개. ✔ 자막 70자 안. 자막은 지금 화면에서 일어나는 일을 말하고, 마지막 장면이 깨달음을 말한다.
- 색은 토큰(갈래 색, 잉크, 브랜드, gold/good/bad)과 kit 팔레트만. 글자는 **논리 18 이상**(휴대폰에서 12px 안팎이 된다).
- 수학이 정확해야 한다: 길이·넓이·각·그래프는 실제 값으로 그린다(눈속임 비율 금지).
- 학년이 아직 배우지 않은 기호·용어를 쓰지 않는다(예: 초6에 $\pi r^2$ 전에 "반지름 × 반지름 × 원주율").
- 만화 소품·정리 카드 전용 정지 그림은 `duration: 0, chapters: []`.

## 4. 한 장 정리 (`summary`)

```ts
summary: {
  picture: { anim: "E6RatioSameTaste" },          // t가 없으면 meta.still
  tex: "\\text{비율} = \\dfrac{\\text{비교하는 양}}{\\text{기준량}}",
  line: "맛(진하기)을 정하는 건 ‘얼마나 더’가 아니라 ‘몇 배’예요.",
},
```
- ✔ 한 줄 60자 안. 핵심 식은 꼭 필요할 때만(식이 없는 개념은 빼도 된다).
- 그림은 그 레슨의 움직이는 그림 중 **원리가 한눈에 보이는 장면**을 고른다.

## 5. 기록 키 — 아이들 기록을 끊지 않는다

단계 id·왜? id·도전 id와 확인 문제의 자리(`<단계 id>.<블록 번호>`)에 아이들의 기록이 붙어 있다.
- 단계·왜?·도전 **id는 바꾸지 않는다.**
- 단계 안에 블록(예: 움직이는 그림)을 넣으면 **그 뒤의 확인 문제는 자리가 밀린다** → 그 확인 문제에 `key: "<옛 자리>"`를 적는다.
  예: `s2` 단계 3번 자리(`s2.3`)의 확인 문제 앞에 그림을 넣었다면 그 문제 블록에 `key: "s2.3"`. 이미 `key`가 있으면 그대로 둔다.
- 펼치기(`reveal`) 안의 확인 문제도 경로(`s2.4.1`)가 바깥 자리를 따른다 — 펼치기 블록이 밀리면 안쪽 문제에 `key`를 적는다.
- ✔ `npm run validate`가 `scripts/keys-baseline.json`과 비교해 사라진 id를 알려 준다.
- 선생님 대본(`src/content/teacher/*.ts`)은 블록 번호로 말을 짝짓는다 — 대본이 있는 레슨에 블록을 넣으면 대본 번호도 고친다.

## 6. 도구 · 본보기 · 점검

**본보기 레슨**(세 장치가 모두 들어간 레슨): `e6-ratio`(비와 비율) · `m2-pythagorean`(피타고라스 정리) · `h2-trig-graph`(삼각함수의 그래프).
새 레슨을 쓰기 전에 이 셋의 `hook.comic` · `outro` · `summary`와 그림 장면 파일을 먼저 읽는다.

**움직이는 그림 kit** `@/anims/kit` — 장면 짜는 법은 `src/anims/kit/README.md`(빠른 시작 · 꼭 지킬 것 · 시간 도구 · 그리기 부품 · 좌표 · 예시 둘).
- 플레이어 `AnimBlock`(본문 블록이 자동으로 쓴다), 정지 그림 `AnimStill { anim, t?, params? }`.
- 시간 `seg` `ease` `lerp` `stagger` `restTime` …, 색 `C` `mix` `alpha`, 기하 `polar` `rotate` `polygonArea` …,
  부품 `Label` `MathLabel` `Arrow` `Line` `Brace` `Dim` `Dot` `RightAngle` `Panel` `Fade` `Appear`, 좌표 `coordWindow` `Axes` `Plot` `NumberLine`.

**이야기 kit** `@/story` — 레슨 데이터만 쓰면 `ComicStrip`이 그린다. 다른 화면에서 쓸 때:
- `ComicStrip { panels, grade, label? }` · `Pago { mood?, pose?, size?, label? }` · `Actor { who, look?, mood?, pose?, name? }` · `Prop { item, count? }`.
- 말풍선은 머리 위에만 놓이고, 짧은 두 말풍선만 나란히 선다. 말풍선 속 수식은 짧게(6~7글자 넘는 식은 +, = 에서 줄이 바뀔 수 있다).
- 소품에는 색 구분이 없다 — 두 가지를 구별해야 하면 `label`로 적는다(예: "원액 2 · 물 3").
- 만화 소품으로 넣은 그림 `{ anim }`은 그림과 같은 가로:세로(16:10) 상자에 사람들 사이 빈 폭을 다 써서 그려진다(칸 너비 400 기준) — 사람 없는 칸 약 240×150, 한 사람 옆 약 185×115, 두 사람 사이 약 140×88(둘이 양 끝으로 비켜 선다), 셋이면 앞에 96×60. 마무리 컷에서 깨달음 장면을 다시 보여 주기 좋다. 그래도 그림 속 작은 글자는 읽기 어렵다 — 식을 보여 줄 때는 `{ item: "paper", label: "$…$" }`가 낫다.
- 말풍선은 숫자+단위, 짧은 따옴표, 식+붙은 낱말만 자동으로 붙여 둔다. "두 변의", "작은 밭"처럼 갈라지면 어색한 말은 사이에 줄바꿈 없는 빈칸(U+00A0)을 넣는다.
- 글(설명·한 장 정리 줄·질문)에서도 짧은 식과 빈칸 없이 붙은 말("$a$의", "$2\pi$마다")은 `Md`가 한 덩어리로 묶는다 — 따로 손대지 않아도 된다. 긴 식(한글 8글자 너비 넘게)에 붙은 말은 묶지 않으니, 긴 식은 문장 끝보다 `$$…$$` 블록이나 앞쪽에 둔다.

**한 장 정리 카드** `@/components/cards/SummaryCard` — `{ concept, summary, collected, variant?: "full" | "mini" }`, 못 모은 카드 `LockedCard { concept, showTitle? }`(도감은 개념 이름을 보여 준다).
도감 `/cards`(`DexView`)는 모은 카드를 미니 카드로, 누르면 `CardDialog`(전체 카드 · ← → 로 넘기기 · Esc로 닫기)로 보여 준다. 레슨의 익힘 화면은 `/cards/#<개념 id>`로 그 카드에 바로 간다.

**점검 명령**
```bash
npm run validate                                # 모든 레슨에 만화·마무리·그림·정리가 다 있어야(기본)
npm run validate -- --strict=e6-ratio,m2-*     # 적은 레슨만 엄격하게(맡은 묶음만 볼 때)
npm test                                        # 모든 그림 장면을 장면마다 그려 본다(scenes.test.ts)
npm run sheet -- E6RatioSameTaste [--phone] [--at 2.5,7]   # 그림 하나: 장면마다 처음·가운데·멈춘 그림(+ 지정 시각)
npm run sheet:lesson -- e6-ratio [--phone] [--out <폴더>]
#   레슨 하나: 도입 만화(.hook.png) · 그림마다 표지와 장면별 멈춘 그림(.anim-N.png) · 마무리 컷과 카드(.wrap.png)
#   실제 앱 부품과 앱 CSS로 그린다. 가로 넘침·그려지지 않은 $·없는 그림을 ⚠로 알려 준다.
npm run e2e -- --only=e6-ratio                 # (빌드 뒤) 레슨을 끝까지 넘기며 그림의 모든 장면도 눌러 본다
```
