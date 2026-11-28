# 수학우물 설계서

초등 6학년 아이가 고등학교를 졸업할 때까지 6년 동안 쓰는 수학 웹 서비스.
이름의 뜻: **우물을 파듯, 모르는 것을 바닥이 보일 때까지 파고든다.**

## 1. 원칙

1. **먼저 만지고, 그다음에 말한다.** 모든 개념은 정의보다 조작 가능한 그림이 먼저 나온다. 공식은 아이가 직접 알아챈 것을 정리하는 마지막 단계다.
2. **막히면 아래로 내려간다.** 모르는 것은 아이 탓이 아니라 아래 계단이 비어 있다는 신호다. 어느 화면에서든 "왜?"를 눌러 더 기초 개념으로 내려갈 수 있고, 바닥에는 AI 튜터가 있다.
3. **재미는 내용에서 나온다.** 점수·배지는 보조다. 재미의 중심은 "어, 이게 이렇게 되네?" 하는 발견, 풀리는 퍼즐, 실생활과의 연결이다.
4. **6년을 쓴다.** 초6이 보기에 어렵지 않고 고3이 보기에 유치하지 않게. 말투는 친근한 반말이 아닌 **부드러운 해요체**, 디자인은 차분하고 맑게.
5. **틀려도 안전하다.** 오답에 벌점이 없다. 힌트는 하나씩 열리고, 답을 바로 주지 않는다.

## 2. 화면 구조

| 경로 | 화면 | 역할 |
|---|---|---|
| `/` | 홈 | 이어서 하기, 오늘의 추천, 연속 학습일, 레벨 |
| `/map` | 개념 지도 | 초6~고3 전체 개념을 갈래(가로 5줄) × 학년(세로)으로. 익힌 개념이 밝아진다 |
| `/concept/[id]` | 레슨 | 도입 이야기 → 단계별 탐구 → 왜? 파고들기 → 도전 과제. 옆에 AI 튜터 |
| `/lab` | 실험실 | 모든 위젯을 목적 없이 자유롭게 만져 보는 곳 |
| `/me` | 내 기록 | 레벨, 배지, 학습 달력, 갈래별 성장, 기록 내보내기/가져오기 |

공통 셸: 위쪽 얇은 내비게이션(로고, 지도, 실험실, 내 기록, 레벨·연속일 칩). 모바일은 아래 탭바.

## 3. 콘텐츠 모델

타입의 단일 출처는 `src/content/types.ts`다.

- **개념(Concept)**: 그래프의 한 점. `prereqs`로 더 기초 개념을 가리킨다. `src/content/concepts/<학년>.ts`.
  전 학년(초6~고3) 개념을 모두 그래프에 넣고, 레슨 파일이 있는 개념만 "준비됨"으로 열린다. 나머지는 지도에 "준비 중"으로 보인다.
- **레슨(Lesson)**: `src/content/lessons/<conceptId>.ts`, `export default`. 파일을 만들면 자동 등록된다.
- **위젯(Widget)**: `src/widgets/<이름>.tsx`, default 컴포넌트 + `meta`. 파일을 만들면 자동 등록된다.
- 등록기: `npm run gen` (dev/build/typecheck/validate 앞에 자동 실행). `*.gen.ts`는 커밋하지 않는다.
- 검사: `npm run validate` — id 중복, 없는 선수 개념, 순환, 없는 위젯, 정답 범위 등.

### 레슨의 구조

1. **도입(hook)** — 실생활 장면이나 수학사 이야기 + (가능하면) 바로 만질 수 있는 위젯.
2. **단계(steps) 3~6개** — 각 단계는 *만져 보기(widget) → 알아채기(check/text) → 말로 정리(callout idea)*.
   한 단계에 글은 짧게(문단 3개 이내), 위젯이 주인공.
3. **왜? 나무(whys)** — 그 개념에서 아이들이 실제로 품는 "왜?" 3~5개. 각 답 밑에 또 "왜?"(children)가 1~2단계 더 있고, 바닥은 `leadsTo`(더 기초 개념)로 이어진다.
4. **도전 과제(challenges) 4~6개** — 레벨 1(몸풀기) 2개, 2(도전) 2개, 3(보스) 1개 이상. 최소 1개는 위젯을 조작해 푸는 `puzzle`.

익힘(mastered) 기준: 모든 단계 완료 + 도전 과제 절반 이상 해결.

## 4. 파고들기

레슨 화면 어디서나 세 가지 방법으로 내려간다.

1. **왜? 나무**: 준비된 질문을 눌러 답을 펼치고, 그 안에서 다시 더 깊은 질문으로.
2. **뿌리 개념**: 레슨 머리에 "이 개념의 뿌리" 칩(prereqs). 누르면 그 개념 레슨으로 내려가고, 지나온 길(빵부스러기)이 남아 돌아올 수 있다.
3. **AI 튜터**: 준비된 답에 없는 질문. 현재 개념·단계·열어 본 왜?를 맥락으로 받고, 답을 바로 주지 않고 되묻는 방식으로 이끈다.

## 5. 위젯 규칙

- SVG로 그린다. `src/widgets/kit/`의 도구(좌표 무대, 끌 수 있는 점, 슬라이더 등)를 쓴다.
- 마우스·터치·키보드로 모두 조작된다. 끌 수 있는 요소는 44px 이상의 잡는 영역.
- 폭 320px에서도 깨지지 않는다(`viewBox` + 가로 100%).
- 조작 즉시 결과가 바뀐다. "실행" 버튼을 두지 않는다.
- 상태가 바뀔 때 `onState`로 직렬화 가능한 상태를 알린다(퍼즐 판정, 튜터 맥락).
- `params`로 초기값·범위·잠금을 받아 한 위젯을 여러 레슨·퍼즐에서 재사용한다.
- 색은 `globals.css`의 토큰만 쓴다.

## 6. AI 튜터

- 사이트는 GitHub Pages(정적 파일)라 서버가 없다. 튜터는 빌드 때 받은 `NEXT_PUBLIC_TUTOR_URL`에 `POST { conceptId, messages, context? }` → 텍스트 스트림으로 묻는다. 키를 어디에 둘지는 docs/TUTOR.md.
- 키가 없으면 503 `{ code: "no_key" }` → 화면은 "튜터가 아직 연결되지 않았어요"를 보여 주고 나머지 기능은 그대로 동작한다.
- 시스템 프롬프트: 개념 요약·선수 개념·현재 단계를 넣는다. 학년에 맞는 말, 해요체, 답을 먼저 주지 않기, 한 번에 한 걸음, 수식은 `$...$`, 수학 밖 주제는 정중히 되돌리기.
- 대화는 개념별로 브라우저에만 저장한다.

## 7. 성장 기록

`src/lib/progress/store.ts`(zustand + localStorage). 서버 없음.

**프로필(여러 아이)**: `src/lib/progress/profiles.ts`. 한 PC를 형제가 번갈아 쓴다.
- 프로필 목록 `mathwell:profiles`, 아이마다 기록 `mathwell:progress:<id>`, 튜터 대화 `mathwell:tutor:<id>:<개념 id>`.
- 앱을 열면 `ProfileGate`가 프로필을 읽는다. 프로필이 없거나, 둘 이상인데 이 탭에서 아직 안 골랐으면 "누가 공부하나요?"를 보여 준다(탭마다 sessionStorage).
- 쓰던 중 바꾸기는 새로 고침으로 처리한다(화면에 남은 상태가 섞이지 않게).
- 아이마다 학년을 정한다(초5~고3). 매년 3월 1일에 저절로 한 학년 올라간다(`currentGrade`, 정한 학년 + 지난 학년도 수). 초5는 초6 단원 앞의 "기초 다지기"부터 시작한다.
- 홈의 시작점과 추천은 그 학년부터(아래 학년 개념은 아는 것으로 본다. 파고들기로는 언제든 내려간다).
- 기록 의존 UI는 `useProgressReady()`(= 프로필을 골라 기록을 읽음)가 true일 때만 그린다. `exportData/importData`가 나중의 계정 동기화 경계.

- XP: 단계 5, 확인 문제 5, 왜? 열기 2, 도전 10/20/30, 익힘 50.
- 레벨, 연속 학습일은 기록에서 계산한다(`levelOf`, `streakOf`).
- 배지는 저장하지 않고 기록에서 계산한다(`src/lib/badges.ts`). 예: 첫 우물, 7일 연속, 깊이 파는 사람(왜? 30개), 갈래별 탐험가.
- 지도에서 익힌 개념은 갈래 색으로 채워지고, 배우는 중은 테두리, 준비 중은 흐리게.

## 8. 폴더

```
src/app/                  라우트(셸, 홈, 지도, 레슨, 실험실, 내 기록). 모두 정적으로 내보낸다
src/components/shell/     내비게이션 등 공통 틀
src/components/map/       개념 지도
src/components/lesson/    블록 렌더러, 문제 엔진, 왜? 나무, 도전 과제, 위젯 로더
src/components/tutor/     튜터 패널
src/content/              types, curriculum, graph, concepts/, lessons/
src/widgets/              위젯(파일 1개 = 위젯 1개), kit/ = 공용 도구
src/lib/                  progress/, badges 등
scripts/                  gen-registry, validate-content
```

## 9. 배포

GitHub Pages(https://lengbong.github.io/math-well/). `next.config.ts`의 `output: "export"`로 `out/`에 정적 파일을 만들고, `scripts/publish-pages.sh`가 그 결과만 `gh-pages` 브랜치에 올린다(Pages 설정: Deploy from a branch → gh-pages). 자동 배포 워크플로는 `docs/deploy-workflow.yml`(선택).

- 서버 기능을 쓰지 않는다: Route Handler, 서버에서 `searchParams` 읽기, cookies/headers, 이미지 최적화.
- 주소의 쿼리(`?from=`, `?c=`)는 클라이언트에서 `useSearchParams`로 읽고 `<Suspense>`로 감싼다.
- 동적 경로는 `generateStaticParams` + `dynamicParams = false`.
- 사이트는 `/<저장소>/` 아래에 놓인다(`NEXT_PUBLIC_BASE_PATH`). `next/link`는 알아서 붙지만, `public/` 파일이나 직접 쓰는 주소는 이 값을 앞에 붙인다.

## 10. 코드 규칙

- 이 Next.js는 최신판이라 기억과 다를 수 있다. 코드를 쓰기 전에 `node_modules/next/dist/docs/`의 해당 안내를 읽는다(AGENTS.md).
- 상호작용이 있는 컴포넌트는 `"use client"`. 기록에 의존하는 UI는 `useProgressReady()`가 true가 된 뒤 그린다.
- 색·그림자·모서리는 토큰으로만. 외부 글꼴·이미지·CDN을 불러오지 않는다.
- 의존성을 새로 추가하지 않는다(react, next, tailwind, zustand, katex, @anthropic-ai/sdk로 충분).
- 화면 글은 모두 한국어 해요체. 수학 용어는 한국 교과서(2022 개정 교육과정) 표기를 따른다.
- 끝내기 전에 `npm run typecheck`, `npm run lint`, `npm run validate`를 통과시킨다.
