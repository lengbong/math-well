# 레슨 작가 안내

수학우물의 레슨과 위젯을 쓰는 사람(또는 에이전트)을 위한 작업 지시서. 먼저 `docs/DESIGN.md`를 읽는다.

## 읽을 것
- `docs/DESIGN.md` — 원칙(1장), 레슨의 구조(3장), 위젯 규칙(5장), 코드 규칙(9장)
- `src/content/types.ts` — 콘텐츠 계약(수정 금지)
- `src/components/lesson/README.md` — 블록·문제·퍼즐 쓰는 법과 흔한 실수
- `src/widgets/kit/README.md` — 위젯 공용 도구. 살아 있는 예는 `src/app/kit-demo/KitDemo.tsx`(개발 서버의 `/kit-demo`, 배포본에서는 안내만 나온다)
- 본보기: `src/content/lessons/e6-ratio.ts`, `src/widgets/RatioMixer.tsx`, 그리고 kit으로 만든 `NumberLineExplorer`, `BalanceScale`, `GraphPlotter`
- 맡은 개념의 정의: `src/content/concepts/<학년>.ts` (title, summary, why, prereqs)

## 만드는 것
개념마다 `src/content/lessons/<conceptId>.ts` 하나(`export default`), 그리고 그 레슨에 필요한 위젯 `src/widgets/<이름>.tsx`.

- 레슨마다 **그 개념의 핵심 생각을 손으로 만질 수 있는 위젯이 적어도 하나** 있어야 한다. 기존 위젯이 꼭 맞으면 params로 재사용하고, 아니면 새로 만든다. 여러 레슨이 한 위젯을 모드·params로 나눠 써도 좋지만, 억지로 끼워 맞추지 않는다.
- 위젯은 "설명 그림에 슬라이더를 붙인 것"이 아니라 **아이가 조작하다가 스스로 규칙을 알아채게 되는 것**이어야 한다. 예: 원을 잘게 자를수록 직사각형에 가까워진다, 저울 양쪽에서 같은 것을 빼도 균형이 유지된다.
- 위젯 이름은 내용이 드러나게 구체적으로(예: `CircleSlicer`, `PrimeSieve`). 다른 작가와 겹치지 않도록 맡은 단원에 고유한 이름을 쓴다.
- 레슨의 구조는 DESIGN 3장을 꽉 채운다: 도입(실생활·이야기), 3~6단계, 왜? 나무 3~5개(깊이 2~3, 바닥은 `leadsTo`로 실제 선수 개념 id), 도전 4~6개(레벨 1 둘, 2 둘, 3 하나 이상, puzzle 하나 이상).
- 왜? 나무는 그 단원에서 아이들이 **실제로** 품는 의문으로 채운다. 예: "왜 분수의 나눗셈은 뒤집어서 곱해요?", "왜 음수 곱하기 음수는 양수예요?", "왜 0으로 나누면 안 돼요?"
- callout은 종류별로 쓴다: `idea`(단계의 결론), `warn`(자주 하는 실수와 왜 틀렸는지), `story`(실생활), `history`(수학사 — 확실히 아는 사실만. 지어내지 않는다).

## 정확성
- 수학 내용이 틀리면 안 된다. 모든 문제의 정답과 풀이를 직접 다시 계산해 확인한다.
- 용어와 표기는 한국 교과서(2022 개정)를 따른다. 그 학년이 아직 배우지 않은 것(초6에게 문자식·음수 등)을 쓰지 않는다.
- 퍼즐은 처음 상태가 목표를 만족하지 않아야 하고, 위젯 조작만으로 실제로 풀 수 있어야 한다.
- 글은 해요체. 한 단계에 문단 3개 이내, 문장은 짧게.

## 흔한 함정
합친 뒤 점검에서 실제로 나왔거나 나오기 쉬운 것들이다.

**위젯**
- **위젯 안에서 `stopPropagation()`을 쓰지 않는다.** 퍼즐 엔진은 위젯을 감싼 바깥에서 `pointerdown`/`keydown`/`change`를 듣고 "학생이 직접 만졌다"를 판정한다. 이벤트를 막으면 목표를 만들어도 "맞았어요"가 뜨지 않는다. 끌기 중 스크롤을 막고 싶으면 `touch-action`(kit의 `mw-draggable`, `touch-pan-y`)을 쓴다.
- `onState`는 직접 부르지 말고 `useReportState`/`useWidgetState`로만. 값이 바뀔 때만 알리고, 자동 점검(`npm run e2e:puzzles`)이 상태를 엿볼 수 있다.
- **svg에 px 폭을 고정하지 않는다**(`<svg width={480}>` 금지). `viewBox` + `width="100%"`(또는 kit `Stage`). 고정 폭은 390폭 화면에서 가로 넘침이나 잘림을 만든다. 표처럼 꼭 넓어야 하는 것은 `overflow-x-auto` 상자에 넣는다.
- 좁은 그리드·flex 칸 안의 요소에는 `min-w-0`을 준다. 안 그러면 내용의 최소 폭이 칸을 밀어 넓힌다. kit `Segmented`는 이미 줄바꿈으로 처리한다.
- 키보드만으로 풀 수 있어야 한다(PC 사용자가 많다). 누르는 SVG 조각에는 `role="button"`, `tabIndex={0}`, `aria-label`, Enter/Space 처리. 3D 장면은 `useOrbit`의 `orbit.tap(key, 이름, 눌림)`을 쓴다. 빈 곳에 점을 찍는 위젯은 화살표로 옮기는 커서 + Enter 같은 대안을 둔다(예: `CompassStraightedge`의 연필 끝).
- **수·이름 뒤 조사는 kit `josa()`로.** `${d}로 나누기`는 d가 3이면 "3로"가 된다. `josa(d, "으로/로")` → "3으로". 분수 "3/4"는 "4분의 3"으로 읽혀 "3/4을", 단위 "kg"은 "킬로그램"이라 "kg을".
- 학년에 없는 용어를 위젯 글자에도 쓰지 않는다. 예: 중1 정비례 그래프에 "기울기", "y절편" 표시 금지(`GraphPlotter`는 b를 잠그면 "a의 값"으로 바꿔 보여 준다).

**레슨 글**
- **블록 수식(`math`)은 짧게.** 한 줄에 등호 2~3개, 대략 30자 이내. 길면 390폭에서 KaTeX가 가로로 넘친다. 길어지면 여러 `math` 블록이나 문장으로 나눈다.
- md 안의 `$`는 수식 시작이다. 돈은 "원"으로 쓴다(점검 스크립트가 렌더링 안 된 `$`를 잡는다).
- 초6 글에서는 쓰는 말도 조심한다: 문자식·음수·π 기호, "기울기"(꺾은선그래프는 "선이 기울어진 정도"), "함수"는 앞으로 배울 것이라고 밝힐 때만.
- 퍼즐의 처음 상태가 목표를 만족하지 않는지 `goal(처음 상태)`로 확인한다(점검 스크립트가 자동으로 본다). 위젯의 기본값이 우연히 목표와 같을 수 있다.

## 검증
- `npm run typecheck`, `npm run lint`, `npm run validate` 통과.
- 배포 빌드 후 자동 점검:
  ```sh
  NEXT_PUBLIC_BASE_PATH=/math-well npm run build
  npm run e2e                      # 모든 레슨: 단계 끝까지, 왜? 모두 펼치기, 도전 과제 모두 열기 (1280폭)
  npm run e2e -- --width=390       # 모바일 폭
  npm run e2e -- --only=e6-ratio,m1-*   # 일부만
  npm run e2e:puzzles              # 모든 퍼즐을 실제 조작으로 풀어 "맞았어요" 확인(+ 처음 상태 검사)
  npm run e2e:puzzles -- --only=e6-ratio --key=c:big-jug --shots --out=shots
  ```
  `scripts/e2e/`가 `out/`을 `/math-well/` 하위 경로로 직접 띄운다(포트 3141~3149 중 빈 곳, `--port`로 지정 가능). Playwright는 전역 설치본을 쓴다. 프로필 화면은 프로필을 미리 심어 건너뛴다.
- 새 퍼즐을 만들면 학생이 할 조작(마우스·키보드)을 적는다. 여럿이 동시에 작업할 때는 `scripts/e2e/recipes/<단원>.ts`에 파일을 나눠 쓴다(같은 폴더 README). 조작이 없으면 `e2e:puzzles`가 실패로 알린다.
- 그래도 새 위젯은 개발 서버에서 직접 만져 보고 1280·390폭 스크린샷을 눈으로 확인한다. 자동 점검은 "열리고 풀리는지"까지만 본다.
- 확인하지 못한 것은 보고에 그대로 적는다.
