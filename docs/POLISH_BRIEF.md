# 남은 문제 다듬기 작업 지시서 (학년별 클라우드 세션 4개)

세션을 시작한 메시지에 **GRADE**(e6 / m1 / h2 / h3)가 적혀 있다. 아래에서 그 학년의 목록만 맡는다.

너는 수학 학습 웹 "수학우물"(Next.js 정적 사이트, 한국어)의 레슨·위젯을 다듬는다. 레슨 212개는 이미 공개되어 아이들이 쓰고 있다. 앞선 작업 세션들이 "고치지 못했다"고 남긴 문제를 학년별로 모았다. **목록의 항목을 하나씩 직접 재현해 보고(스크린샷), 실제 문제면 고친다.** 문제가 아니라고 판단하면 이유를 보고에 적는다.

## 시작
1. 체크아웃이 `claude/magical-keller-1y2vhb` 기준인지 확인하고(`git fetch origin claude/magical-keller-1y2vhb`), 작업 브랜치 **`claude/polish-{GRADE}`** 를 만든다.
2. `npm ci`
3. `AGENTS.md`, `docs/AUTHORING.md`(끝까지. "공개된 레슨을 고칠 때" 포함), `docs/DESIGN.md` 5장을 읽는다.
4. `NEXT_PUBLIC_BASE_PATH=/math-well npm run build` 뒤 `npm run e2e -- --only={GRADE}-* --shots --out=before` 와 `--width=390`으로 지금 모습을 찍어 둔다. 조작한 뒤의 모습은 자동 스크린샷에 안 나오므로, 필요한 곳은 Playwright 스크립트를 직접 써서(scripts/e2e/lib.mjs 참고, 전역 playwright) 조작한 상태를 찍는다.

## 고쳐도 되는 것
- 그 학년 레슨 `src/content/lessons/{GRADE}-*.ts`.
- 그 학년 레슨에서만 쓰는 위젯. 고치기 전에 `grep -rn "\"<위젯 이름>\"" src/content/lessons src/app` 로 쓰는 곳을 모두 확인한다. **다른 학년 레슨도 쓰는 위젯**(예: AverageLeveler, BandPieGraph, PrismPyramidViewer, GraphPlotter, NumberLineExplorer, BalanceScale)은 기존 동작·기본 모습을 바꾸지 않는 선택 params 추가만 한다. 실험실(/lab)에서 기본값으로 열었을 때도 깨지지 않게 한다.
- `scripts/e2e/recipes/{GRADE}-polish.ts`(퍼즐 조작이 바뀌면 같은 키로 여기에 쓴다. recipes.ts와 다른 recipes/ 파일은 고치지 않는다. 같은 폴더의 다른 파일에 이미 있는 키면 그 파일을 고친다).
- **고치지 않는다**: `src/widgets/kit/**`, `src/components/**`, `src/lib/**`, `src/app/**`, `src/content/types.ts`, `src/content/concepts/**`, `docs/**`, `scripts/e2e/*.ts`, `package.json`, `package-lock.json`, 다른 학년의 레슨·위젯. 꼭 필요하면 고치지 말고 보고에 적는다.

## 아이들 기록 호환 (꼭 지킨다)
- 단계 `id`, 도전 `id`, 왜? `id`를 바꾸지 않는다.
- 확인 문제(check 블록) 앞에 블록을 넣거나 순서를 바꿔 자리가 달라지면, 그 check 블록에 `key: "<옛 자리>"`(예: `key: "split.3"`)를 적어 기록 키를 그대로 둔다. 방법은 AUTHORING "공개된 레슨을 고칠 때"와 `src/content/types.ts`의 check 블록 주석.
- 끝에 스크립트로 확인한다: 고치기 전(`origin/claude/magical-keller-1y2vhb`)과 고친 뒤의 `lessonQuestions(lesson)`(src/lib/review/questions.ts) 키 집합을 레슨마다 비교해, **사라진 키가 없어야 한다**(새 키는 괜찮다). 문제 내용을 완전히 바꾼 경우만 예외이고 보고에 적는다.

## 공통으로 볼 것 (모든 학년)
- **글로 시작하는 단계**: 이제 `key`로 기록을 지키면서 순서를 바꿀 수 있다. 아래 목록에 적힌 단계는 위젯(그림)이 먼저 오게 고친다. 단, 문제 상황을 읽어야 위젯이 뜻이 통하는 경우(짧은 상황 글 한두 문장)는 그대로 두어도 된다.
- **색 이름**: `gold` 토큰(#d97706)은 주황이다. 글에서 "노란/금색"이라 부르는 곳은 "주황"으로 맞춘다. 오류·넘침 색 `bad`는 이번에 #b91c1c(빨강)로 바뀌었다. 글의 "빨간"이 실제 `bad` 색을 가리키는지, 주황 요소 두 개가 한 그림에서 다른 뜻으로 쓰이는 곳은 없는지 본다.
- **390폭 글자 크기**: 위젯 SVG 안 글자가 화면에서 11px보다 작게 보이면 키우거나, 좁은 폭에서는 글자를 그림 밖(값 표시줄)으로 뺀다.
- **글자 겹침**: 이름표가 선·눈금 숫자·다른 이름표와 겹치는 곳.
- 고친 문제의 정답·풀이는 다시 계산해 확인한다.

## 학년별 목록

### e6
- `FractionSharer`: 자연수를 나눌 때도 조절 이름이 "분자"다(e6-fraction-div-natural 첫 단계). 선택 params로 이름을 바꿀 수 있게 하고 레슨에서 "피자 판 수"처럼 쓴다.
- `FractionMeasurer`: 덜어 낸 횟수가 0이면 컵이 하나도 안 보인다(e6-fraction-division 통분 단계). 0일 때도 "컵 하나"의 크기가 흐리게 보이게 한다.
- `ConeSphereSpinner`: 높이 선과 모선이 둘 다 주황 계열이라 구별이 어렵다(e6-cone-sphere). `many-generators` 단계는 돌린 자리마다 모선이 선으로 보이지 않는다.
- `CylinderUnroller`: 그림 글자 "높이 3"에 단위가 없다(e6-cylinder).
- e6-cone-sphere `compare` 단계의 확인 문제("원뿔과 각뿔의 같은 점")가 그 단계 그림(앞·위에서 보기)과 무관하다. 그림과 맞는 자리로 옮기거나(`key`로 기록 유지) 그림에 맞는 설명을 붙인다.
- `CorrespondenceBuilder` 이어 붙인 탁자: 탁자 테두리와 끝 의자가 같은 주황 계열. 나이(초) 장면에서 "3개 더"인 초를 강조하지 않는다.
- `AreaRearranger` 평행사변형: 빨간 높이 점선이 초록 조각 테두리 위에 겹쳐 번갈아 보인다.
- `DecimalMeasureBar` 390폭: "재는 단위 0.1 m를 1로" 문구가 짧게 끊긴다.
- `RatioTermScaler` 390폭: "섞으면" 띠 아래 설명이 약 7px. e6-proportional-distribution '비례배분하는 방법' 공식 상자가 빽빽하다.
- `E6RatioPerCup`, `E6RatioGridBandPie` 390폭: 글자 9~10px. `E6RatioGridBandPie`는 띠를 만 고리 단계에서 0% 끝이 원 아래쪽에 있다가 맨 위로 간다(처음부터 맨 위에서 시작하게).
- 원주 위젯: 지름 1 cm일 때 '출발점' 글자가 바퀴와 겹친다.
- e6-divisors-multiples: "빨간"이라고 쓴 요소가 새 `bad` 색과 맞는지.
- 글로 시작하는 단계: e6-correspondence `rule-as-formula`·`rule-machine`, e6-possibility `design`, e6-proportion 2단계, e6-ratio-properties '소수의 비', e6-proportional-distribution '돈을 비례배분하기', e6-band-graph `drag-boundary`·`total-changes`·`compare-bands`, e6-pie-graph `change-data`·`choose-graph`·`judge-graph`.
- 확인: '부채꼴'·'호'를 초6 레슨(e6-circle-area 등)에서 쓴다. 2022 개정 초6 교과서 용어인지 `docs/CURRICULUM.md`와 공개 자료로 확인하고, 불확실하면 풀어 쓴 말을 함께 둔다.

### m1
- `PrimeTileRectangles`: 타일은 주황인데 '합성수' 표시 글자는 파랑(m1-prime-composite `define`). 글과 그림의 색을 맞춘다(실험실에서도 쓰는 위젯: 기본 모습이 어색해지지 않게).
- `PrimeFactorVenn`: 이름표 "A", "B"가 `coprime` 단계와 `find-b` 도전에 남아 있다. 레슨의 수(예: "12", "18")로 보이게 한다.
- m1-prime-factorization `ladder` 본문 사다리(KaTeX array)의 세로줄이 마지막 몫 옆까지 이어진다. `biggest-tile` 문제 글에는 cm가 없는데 위젯은 cm로 표시한다.
- `M1ShapeFrustumCut`: "자르는 높이" 값이 "5/10"처럼 약분되지 않는다.
- `M1FigSlideAngle`: "∠b (위)"와 "옮긴 각" 표시가 늘 같은 값이라 하나는 중복. "아래 교점에 닿은" 상태를 실제로 조작해 눈으로 확인한다.
- m1-pyramid-cone-sphere-measure `cone-surface` 단계가 모선·부채꼴·옆넓이 식을 한 단계에서 다룬다. 새 단계 id로 나눈다(기존 확인 문제는 `key`로 기록 유지).
- 상대도수 위젯의 표: 390폭에서 1학년 전체 상대도수 열이 처음 화면에서 잘려 보인다. `M1AlgClearFractions` 결과 줄이 390폭에서 작다.
- 새 위젯 `M1IntOppositeScene`, `M1IntRangeLine`, `M1IntFlipChain`을 실험실(/lab)에서 기본 설정으로 열어 확인한다.
- 글로 시작하는 단계: m1-construction `triangle-construction`, m1-triangle-congruence `not-enough`, m1-variables·m1-linear-expression·m1-equation-and-solution·m1-linear-equation의 `rule-with-letters`·`omit-times`·`equality-and-equation`·`transpose-why`·`solve-with-properties`, m1-linear-equation-application의 단계들, m1-histogram `draw-histogram`, m1-relative-frequency `same-shape`.

### h2
- `H2LimitApproach`: `showLimit` 칸("두 점의 높이가 모이는 곳")이 극한값을 처음부터 보여 줘 h2-function-limit 1단계 질문의 답이 미리 나온다. 가까이 가기 전에는 가리게 한다. 그림 속 Δx, Q 글자가 곡선과 겹치는 곳.
- `H2ExpFnCrossing` 로그부등식 퍼즐: "만나는 점의 x좌표 x = 9"가 화면에 보여 칠할 쪽만 고르면 된다. 해 칠하기 퍼즐에서는 학생이 찾기 전까지 숨긴다.
- `H2StatsSampleScoop`: exact 막대가 n마다 가장 높은 막대에 맞춰 높이를 다시 잡아 n이 바뀔 때 비교할 수 없다. 세로축을 고정하거나 눈금을 보여 준다.
- h2-random-variable: 결과 카드 퍼즐 단추 "X = 0 칸에 놓기"가 확률변수 X 설명보다 먼저 나온다.
- `H2TrigWaveGraph` 390폭 transform 모드: "한 주기" 화살표가 y축 눈금과 겹친다. `H2TrigTriangleLaw`: "2R = 4" 글자가 변 AC와 겹친다. `H2TrigFerrisWheel`: 120°에서 "−0.5"가 O 근처와 겹친다.
- h2-trig-graph "늘이고, 좁히고, 올리기" 단계에 a·d와 b가 함께 나온다(한 단계 한 생각). 단계가 6개 상한이면 단계 안에서 순서를 나눠 a·d를 먼저, b를 나중에 조작하게 한다.
- `H2DerivUseSignTable` 390폭: 마지막 열이 잘린다. 도함수 그래프의 x=0 "0" 글자가 원점 O와 겹친다. 접선 위젯의 기울기 계단이 접점 왼쪽에 그려질 때 가로선이 x축과 겹치고 "1"이 눈금 숫자에 붙는다. `H2DerivUseLevelLine`의 무대 밖 최댓값 표시("최대 18 ↑")를 실제로 띄워 확인한다.
- `H2ExpLogCurve` 390폭: "목표" 이름표가 −2 눈금 숫자에 붙어 "목표-2"로 읽힌다. `H2ExpFnGrowthBars`: 막대 높이 숫자가 점·눈금 숫자에 붙는다.
- `H2ProbDiceBoard`: "첫째＼둘째" 머리글이 390폭에서 두 줄로 접힌다.
- 같은 '뒤집어 얹기' 그림인데 뒤집은 계단 색이 등차 레슨(`H2SeqStairPairer`)은 파랑, Σ 레슨(`H2SeqSigmaStack`)은 보라다. 하나로 맞춘다. h2-sigma Σk² 단계는 공식을 먼저 알려 준다. 그림(왜? 나무에 있는 그림 증명)을 먼저 보게 순서를 바꾼다.
- 글로 시작하는 단계: h2-antiderivative·h2-definite-integral의 `power`, `sum`, `signed`.
- 그래프 범위 밖 출발점·목표 점(h2-integral 위젯)이 어떻게 보이는지 확인한다.

### h3
- `H3SeqLimitDots`: 극한값이 0이면(1/n) 주황 점선이 x축과 겹쳐 안 보인다. h3-series 등비급수 단계의 r 슬라이더가 −5/6부터라 r = −1(진동)을 볼 수 없다.
- h3-series 아킬레스 문제(답 1000/9): 111.1을 넣으면 오답 처리된다. 소수 근삿값도 받도록 허용 오차를 두거나(문제의 answer 형식 확인) 문제 글을 분명히 한다.
- `H3FuncDerivSlopeTracer`: x·y축 단위 길이가 달라 기울기 1인 접선이 45°로 안 보인다. 눈금 비율을 1:1로 하거나, 다르다는 것을 그림에서 알 수 있게 한다. `H3FuncDerivTrigSegments` 390폭 '모두' 보기에서 cot θ와 P가 붙는다. h3-trig-addition 1단계가 sec, csc, cot 세 이름을 한 번에 소개한다(하나씩 켜 보게).
- `H3DiffMethodStretchChain`: 일부 x값에서 막대 눈금이 촘촘하다. `H3DiffMethodConcavity` quartic 기울기 그래프에서 점이 "−2" 눈금 글자를 가린다. h3-second-derivative "cup-and-lid" 단계: 볼록을 현으로 정의하는데 위젯·글은 접선을 쓴다(하나로 맞춘다).
- h3-by-parts x cos x 그림은 b가 1.5까지라 확인 문제의 π/2에 정확히 닿지 않는다.
- `H3IntegUseSliceStack` 구 단면: "|x| = 1" 글자가 단면 테두리와 겹친다.
- `H3VecSpace`: 3D 구와 평면이 깊이 순서 없이 겹쳐 그려진다. 390폭 2D 무대에서 벡터 이름표가 화살표와 겹친다(예: h3-dot-product 내적 성분 단계의 a(3,1)).
- h3-vector `combo`, h3-dot-product `perpendicular`: 같은 위젯이 단계 첫머리와 바로 아래 퍼즐에 두 번 나온다. 하나로 줄이거나 역할이 다르게 보이게 한다(`key`로 기록 유지).
- `H3SpaceCubeLines`의 빛 토글(그림자)을 켠 상태를 1280·390에서 실제로 확인한다. 390폭 3D 그림이 작다.
- `H3SeqLimitCup` 390폭: x축 끝 "12"와 축 이름 "n"이 붙는다.
- 도입(hook) 위젯은 자동 스크린샷에 안 찍힌다. h3 레슨의 도입 위젯을 직접 찍어 확인한다.

## 검증
- `npm run typecheck`, `npm run lint`, `npm run validate`, `npm test`, `NEXT_PUBLIC_BASE_PATH=/math-well npm run build`
- `npm run e2e -- --only={GRADE}-*` (1280폭과 `--width=390`), `npm run e2e:puzzles -- --only={GRADE}-*`, `npm run e2e:numeric -- --only={GRADE}-*`
- 다른 학년도 쓰는 위젯에 params를 더했다면 그 위젯을 쓰는 레슨 전부를 e2e로 돌린다.
- 고친 항목마다 before/after 스크린샷을 직접 본다.

## 독립 검토 (꼭 한다)
Agent 도구로 검토 서브에이전트 하나를 띄운다. 이 지시서 경로와 GRADE만 주고: "작가 보고를 믿지 말고, 이 브랜치의 변경(`git diff origin/claude/magical-keller-1y2vhb`)을 직접 검토하고 고쳐라. (1) 바뀐 문제·글의 수학 정확성과 정답 재계산 (2) 기록 키가 하나도 사라지지 않았는지 스크립트로 확인 (3) 고친 위젯을 1280·390 스크린샷으로 보고 겹침·잘림·색·조사, 키보드 조작 (4) 다른 학년 레슨·실험실에서 쓰는 위젯의 기본 모습이 바뀌지 않았는지 (5) 퍼즐 처음 상태가 목표를 만족하지 않는지. 고친 뒤 검증을 모두 다시 통과시키고 커밋하라."

## 끝낼 때
커밋 메시지는 한국어, 모델 이름을 커밋·코드·주석에 쓰지 않는다. `claude/polish-{GRADE}`에만 push한다(main·다른 브랜치 push 금지, PR 금지).
마지막 메시지 첫 줄은 `완료: claude/polish-{GRADE} <sha>`. 이어서: 목록 항목별 결과(고침 / 문제 아님과 이유 / 못 고침과 이유), 새로 쓴 `key` 목록, 점검 결과(숫자), 검토에서 고친 것, 확인하지 못한 것, 공용 수정이 필요한 것.
