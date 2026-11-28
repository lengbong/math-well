# 수학우물 교육과정 대응표

개념 그래프(`src/content/concepts/*.ts`)가 어떤 교과서 단원을 담고 있는지, 그리고 그래프를 만들며 내린 판단을 적은 문서다.
기준은 **2022 개정 수학과 교육과정**이다. 이 문서는 작성자가 알고 있는 지식을 바탕으로 썼고, 성취기준 원문과 한 줄씩 대조하지는 않았다. 그래서 확신이 없는 곳은 **불확실**이라고 표시했다. 교과서(특히 검정 교과서)마다 단원 이름과 순서가 조금씩 다를 수 있다.

## 1. 한눈에 보기

- 개념 210개, 학년당 24~35개.
- 학년 × 갈래(수=number, 식=algebra, 함=function, 도=geometry, 자=data)

| 학년 | 수 | 식 | 함 | 도 | 자 | 합 |
|---|---|---|---|---|---|---|
| e6 | 9 | 0 | 6 | 12 | 4 | 31 |
| m1 | 7 | 5 | 4 | 11 | 4 | 31 |
| m2 | 2 | 8 | 6 | 10 | 3 | 29 |
| m3 | 4 | 7 | 3 | 7 | 3 | 24 |
| h1 | 1 | 15 | 7 | 8 | 2 | 33 |
| h2 | 3 | 4 | 16 | 2 | 10 | 35 |
| h3 | 0 | 0 | 15 | 12 | 0 | 27 |
| 합 | 26 | 39 | 57 | 62 | 26 | 210 |

고3에 수·식·자료 갈래가 비어 있는 것은 2022 개정의 고3 과목(미적분Ⅱ, 기하)에 해당 내용이 없기 때문이다.

## 2. 그래프를 만든 규칙

1. **알갱이**: 레슨 하나(20~30분)로 다룰 수 있는 크기다. 교과서의 작은 단원 하나가 보통 1~4개 개념이 된다. "활용" 차시는 따로 떼어야 할 만큼 클 때만 독립 개념으로 두었다(예: `m1-linear-equation-application`). 나머지는 해당 개념에 합쳤다.
2. **prereqs는 바로 아래 단계만** 넣는다. A→B→C가 있으면 C에 A를 다시 넣지 않는다. 임시 점검 스크립트로 "전이적으로 중복된 선수 개념"을 찾아 0개로 만들었다.
   이 때문에 의미 있는 연결이 직접 화살표로 보이지 않는 곳이 있다. 그래도 경로로는 이어져 있다.
   - 일차함수 ← 일차방정식 + (좌표평면): 좌표평면은 `m2-function-concept → m1-inverse-proportion → m1-direct-proportion → m1-graph-reading → m1-coordinate-plane`을 거쳐 이미 아래에 있다. 그래서 `m2-linear-function-graph`의 직접 선수 개념은 `m2-function-concept`, `m1-linear-equation`이다.
   - 인수분해 ← 소인수분해: `m3-factorization → … → m2-exponent-laws → m1-prime-factorization`으로 이어진다.
   - 유리함수 ← 반비례: `h1-rational-function → h1-figure-transform → m3-quadratic-translation → … → m1-inverse-proportion`. 레슨의 왜? 나무에서는 `leadsTo: "m1-inverse-proportion"`으로 직접 내려가도 좋다.
3. **갈래를 가로지르는 연결**은 일부러 살렸다. 주요 연결은 다음과 같다.
   - 원주율 ← 비와 비율 (원주율은 "원주 ÷ 지름"이라는 비율)
   - 부채꼴 ← 원의 넓이 + 정비례 (호의 길이와 넓이는 중심각에 정비례)
   - 순환소수를 분수로 ← 일차방정식
   - 피타고라스 정리 ← 평면도형의 넓이 / 제곱근 ← 피타고라스 정리
   - 근의 공식 ← 이차방정식 + 완전제곱식 + 제곱근
   - 이차함수 일반형 ← 완전제곱식
   - 삼각비 ← 삼각형의 닮음 + 피타고라스 정리
   - 원의 방정식 ← 두 점 사이의 거리 + 완전제곱식
   - 집합 ← 최대공약수와 최소공배수 (공약수 = 약수 집합의 교집합)
   - 선분의 내분점 ← 비례배분 + 무게중심
   - 삼각함수 ← 호도법 + 삼각비(사분원) + 원의 방정식
   - 미분계수 ← 평균변화율 + 함수의 극한 / 평균변화율 ← 일차함수의 기울기
   - 정규분포 ← 상대도수 / 확률변수 ← 산포도
   - 벡터 ← 평행사변형 / 내적 ← 코사인법칙
   - 넓이·부피·거리(적분 활용) ← 뿔과 구의 부피
4. **갈래 판단 기준**: "아이가 그 개념을 무엇의 연장으로 느끼는가"
   - 비·비율·백분율·비례식·비례배분 → 함수(function). 씨앗 데이터의 판단을 따랐고, 정비례와 함수로 이어진다.
   - 띠그래프·원그래프 → 자료(data). 백분율을 쓰지만 목적은 자료를 나타내는 것이다.
   - 원주율, 호도법, 삼각비, 사인·코사인법칙 → 도형(geometry). 삼각함수와 그 그래프는 함수(function)다.
   - 지수법칙, 다항식, 방정식·부등식, 판별식, 근과 계수의 관계, 수열 → 식(algebra)
   - 거듭제곱근·지수의 확장·로그 → 수(number). 수의 세계를 넓히는 일로 보았다. 지수함수·로그함수는 함수(function)다.
   - 집합·명제·증명 → 식(algebra). 다섯 갈래 중 가장 가까운 "문자와 식, 논리"로 분류했다. 다른 갈래로 볼 여지가 있다.
   - 행렬 → 식(algebra). 연립방정식의 계수를 묶어 다루는 도구로 보았다.
   - 이차방정식과 이차함수의 관계, 이차함수의 최대·최소 → 함수(function)
   - 수열의 극한·급수와 미적분 전체 → 함수(function). 수열 자체는 식(algebra)이다.
   - 경우의 수·순열·조합·이항정리 → 자료(data). 확률로 이어지기 때문이다.
   - 좌표기하(직선·원의 방정식, 도형의 이동, 이차곡선, 공간좌표, 벡터) → 도형(geometry)
5. **고등 학년 배치**는 요청대로 했다. h1은 공통수학1·2, h2는 대수·미적분Ⅰ·확률과 통계, h3은 미적분Ⅱ·기하다. 실제 학교는 선택과목 편성에 따라 h2/h3 배치가 다를 수 있다. 개념의 `course` 필드가 기준이다.

## 3. 선수 개념이 없는 노드 (7개)

- 기초 다지기 6개: `e6-divisors-multiples`, `e6-polygon-area`, `e6-cuboid-net`, `e6-average`, `e6-correspondence`, `e6-possibility`. 그래프의 바닥이다. (`e6-reduce-common-denominator`, `e6-fraction-multiplication`도 기초 다지기지만 선수 개념이 있다.)
- `m2-counting`(경우의 수): 합의 법칙·곱의 법칙의 뿌리는 "빠짐없이 세기"와 곱셈의 뜻이다. 이것은 초5 이하 핵심 개념(8개 이내)보다 더 아래에 있어 넣지 않았다. `e6-possibility`는 확률의 뿌리일 뿐 경우의 수의 선수 개념은 아니라고 판단했다. 그래서 `m2-probability`가 두 개념을 함께 선수로 갖는다.

## 4. 막다른 길 (고3이 아닌데 아무도 선수로 가리키지 않는 노드, 12개)

하나씩 다시 보았다. 아래는 다음 개념이 정말로 이어지지 않거나, 성격상 적용 단계라서 남긴 것이다.

| id | 남긴 이유 |
|---|---|
| `e6-layer-views` | 공간 감각을 기르는 단원이다. 중학교에 직접 이어지는 단원이 없다(고3 정사영과 생각은 닮았지만 "바로 아래 단계"는 아니라고 보았다). |
| `m2-simultaneous-application` | 활용 단계다. 다음 개념들은 풀이 자체(`m2-simultaneous-equations`)를 선수로 갖는다. |
| `m3-quadratic-application` | 활용 단계다. |
| `m3-box-plot` | 2022 개정에서 새로 들어왔다(불확실, 아래 참조). 고등 공통·일반선택 과목에서 이어 쓰지 않는다. |
| `m3-scatter-correlation` | 고등 확률과 통계에 상관계수·회귀가 없다. |
| `h1-higher-degree-equation` | 이후 개념이 직접 쓰지 않는다(미분의 방정식 활용은 이차함수·부등식 경로로 이어진다). |
| `h1-matrix-multiplication` | 2022 개정 행렬은 공통수학1에서 끝난다. 대수·미적분·기하에 행렬이 없다. |
| `h1-irrational-function` | 미적분Ⅱ에서 무리함수를 미분하지만, 직접 선수는 합성함수·몫의 미분법으로 두었다. |
| `h2-exp-log-equation` | 활용 단계다. |
| `h2-induction` | 고3 과목에서 직접 쓰지 않는다. |
| `h2-repeated-combination` | 확률과 통계 안에서 끝난다. |
| `h2-proportion-estimation` | 확률과 통계의 마지막 개념이다. |

다시 보고 고친 것: `m2-repeating-decimal-to-fraction`이 막다른 길이었다. "순환소수는 모두 분수(유리수)다"는 무리수를 정의하는 바로 아래 단계라서, `m3-irrational-real`의 선수 개념으로 연결했다. `h2-trig-graph`도 막다른 길이었다. sin 그래프의 기울기가 cos 그래프가 된다는 생각을 살려 `h3-trig-derivative`의 선수 개념으로 연결했다.

## 5. 선수 개념이 4개인 노드

- `m1-prism-cylinder-measure`(기둥의 겉넓이와 부피) ← 다면체, 직육면체의 부피, 직육면체의 겉넓이, 원기둥과 전개도. 각기둥과 원기둥의 겉넓이와 부피를 한 레슨에서 다루기 때문에 4개가 모두 직접 필요하다.
- `h1-circle-line`(원과 직선의 위치 관계) ← 원의 방정식, 점과 직선 사이의 거리, 판별식, 원의 접선. 교과서가 판별식 방법과 거리 방법을 모두 가르치기 때문이다.

## 6. 불확실한 판단

추측을 사실처럼 쓰지 않기 위해, 확인이 필요한 것을 따로 모았다.
2026년 11월에 다시 보았다(레슨 품질 점검 때). 고시문·교과서 원문과 대조하지는 못했고, 검토자의 지식으로 판단했다. 그래서 아래를 세 갈래로 나눴다.
- **정리함**: 검토자가 확신하는 것. 본문 판단을 그대로 둔다.
- **꽤 확신**: 큰 줄기는 맞다고 보지만 세부(차시 순서, 범위 끝)는 원문으로 확인할 것.
- **불확실**: 그대로 남긴다.

**초등**
- 정리함: 초등 3~6학년 수학 교과서는 2015 개정 적용 중(3·4학년 2022년, 5·6학년 2023년)에 이미 **검정**으로 바뀌었고, 2022 개정(5·6학년은 2026학년도부터)도 검정이다. 그래서 단원 이름과 차례가 출판사마다 다를 수 있다.
- 불확실: e6의 단원 이름은 요청서의 목록(2015 개정 국정 교과서와 같은 틀)을 따랐다. 2022 개정 검정 교과서들의 실제 단원 이름·차례와는 다를 수 있다.
- 꽤 확신: `e6-possibility`(가능성)와 `e6-average`(평균)는 2015 개정에서 5학년(5-2) 내용이었다. 2022 개정에서도 5~6학년군 '자료와 가능성' 영역에 있다고 보지만 몇 학년에 놓이는지는 교과서마다 다를 수 있다. 어느 쪽이든 기초 다지기로 두는 데는 문제가 없다.
- 정리함: 원기둥의 겉넓이·부피는 2015 개정에서 초6에서 빠지고 중1(입체도형의 겉넓이와 부피)로 옮겨 갔다. 그래서 `m1-prism-cylinder-measure`에 넣었다. 초6 `e6-cylinder`는 원기둥의 구성 요소와 전개도까지만 다룬다(레슨도 그렇게 되어 있다).
- 불확실: 2022 개정 초6에서 비례식(내항·외항의 곱)과 비례배분이 그대로인지 원문으로 확인하지 못했다. 레슨은 2015 개정 6-2 틀로 썼다.

**씨앗 개념을 바꾼 점**(id는 모두 그대로 두었다)
- `m1-integers`: 선수 개념을 `e6-fraction-division`에서 `e6-reduce-common-denominator`로 바꿨다. 유리수의 크기를 비교하고 수직선에 놓으려면 분수의 크기 비교(통분)가 바로 필요하기 때문이다. 분수의 나눗셈은 `m1-integer-mul-div`로 이어진다.
- `m1-linear-equation`: 선수 개념을 `m1-integers` + `e6-proportion`에서 `m1-equation-and-solution` + `m1-linear-expression`으로 바꿨다. 비례식은 `m1-direct-proportion`으로 이어진다.
- `e6-ratio`: 선수 개념을 `e6-fraction-division`에서 `e6-fraction-div-natural`로 바꿨다. 교과서에서 비와 비율(6-1)이 (분수)÷(분수)(6-2)보다 먼저 나오고, 비율에 필요한 것은 "몫을 분수로 나타내기"이기 때문이다.
- `e6-circle-area`: 선수 개념이 없던 것을 `e6-circumference`, `e6-polygon-area`로 채웠다.

**중학교**
- 꽤 확신: 2022 개정에서 **대푯값(평균·중앙값·최빈값)이 중3에서 중1로** 옮겨 갔고, **중3에 상자그림이 새로 들어왔다**. 이렇게 반영했다(`m1-representative-values`, `m3-box-plot`). 중1 통계 단원 안의 차시 순서(대푯값이 줄기와 잎 그림보다 먼저인지)는 **불확실**하다. 그래서 `m1-stem-leaf-frequency`의 선수 개념은 대푯값이 아니라 초6 그래프(`e6-pie-graph`)로 두었다.
- 정비례·반비례는 2015 개정과 같이 중1 "좌표평면과 그래프"에 두었다. 중1 레슨에서는 '함수', '기울기', 'y절편'을 쓰지 않는다(함수는 중2). 점검 때 남아 있던 '기울기' 두 곳을 고쳤다.
- 약간 불확실: 중1 작도와 삼각형의 합동은 2022 개정에도 남아 있다고 판단했다.
- 불확실: **닮은 도형의 넓이와 부피의 비**(2015 중2)가 2022 개정에서 빠졌는지 확인하지 못해 개념으로 넣지 않았다. 남아 있다면 `m2-similarity`를 선수로 하는 개념 하나를 더하면 된다.
- 정리함: 피타고라스 정리는 2015 개정부터 중2(도형의 닮음과 피타고라스 정리)에 있다. m2에 넣었다.
- 불확실: 중3 원의 성질에서 "원에 내접하는 사각형"과 "접선과 현이 이루는 각"이 2022에도 남아 있는지. 그래서 두 내용을 따로 떼지 않고 `m3-inscribed-angle`(원주각의 성질과 활용)에 합쳤다.
- 정리함: 무리수(제곱근과 실수)는 중3이다. `m1-integers`의 왜? 답에서 원주율을 "중학교 3학년에서 무리수라는 이름으로 만나요"라고 소개한 것은 맞다.

**고등**
- 정리함: 2022 개정 **공통수학1**은 다항식의 연산, 나머지정리, 인수분해, 복소수와 이차방정식, 이차방정식과 이차함수, 여러 가지 방정식과 부등식, **경우의 수(순열·조합)**, **행렬**이다.
- 꽤 확신: 행렬은 덧셈·뺄셈·실수배·곱셈까지만 넣었다. 역행렬은 들어 있지 않다고 보았다.
- 공통수학1의 합의 법칙·곱의 법칙은 중2 `m2-counting`과 겹친다고 보아 따로 두지 않았다. 그래서 `h1-permutation`이 `m2-counting`을 바로 가리킨다.
- 정리함: **공통수학2**는 도형의 방정식(평면좌표, 직선, 원, 도형의 이동), 집합과 명제, 함수와 그래프(함수, 합성·역함수, 유리·무리함수)다.
- 불확실: 선분의 **외분점은 빠졌다고 보고 내분점만** 넣었다.
- 약간 불확실: 절대부등식(산술·기하평균)은 공통수학2 명제에 남아 있다고 보고 `h1-proof`에 합쳤다.
- 꽤 확신: **대수**는 2015 수학Ⅰ과 같은 틀(지수·로그, 삼각함수, 수열)이다. **사인법칙·코사인법칙이 대수(삼각함수)에 남아 있다**는 판단은 원문으로 확인할 것. 상용로그는 `h2-logarithm`에 합쳤다.
- 꽤 확신: **미적분Ⅰ**은 2015 수학Ⅱ와 같은 틀(극한과 연속, 다항함수의 미분, 적분)이다. 정적분은 부정적분으로 정의하고, 구분구적법은 미적분Ⅱ(`h3-riemann-sum`)에 두었다. 이 경계는 **불확실**하다.
- 불확실: **확률과 통계**에서 원순열이 2022에서 빠졌다고 알고 있어 넣지 않았다. **모비율의 추정이 2022에서 다시 들어왔다**고 보고 `h2-proportion-estimation`을 넣었다. 둘 다 원문 확인이 필요하다.
- 꽤 확신: **미적분Ⅱ**는 2015 미적분과 같은 틀(수열의 극한, 여러 가지 미분법, 여러 가지 적분법)이다. sec·csc·cot와 덧셈정리를 미적분Ⅱ에 두었다.
- 정리함: **기하**는 이차곡선, 공간도형과 공간좌표, 평면벡터이고 공간벡터는 없다(2015 기하도 없었다).
- 불확실: "이차곡선의 접선"(`h3-conic-tangent`)이 2022 성취기준에 명시되어 있는지. 구의 방정식은 `h3-space-coordinates`에 합쳤다.

## 7. 학년별 단원 ↔ 개념 대응표

갈래 약어: 수=number, 식=algebra, 함=function, 도=geometry, 자=data. 이 표는 그래프 데이터에서 그대로 뽑았다. 개념을 고치면 표도 같이 고친다.

### 초등 6학년 (e6) — 31개

| 단원 | id | 제목 | 갈래 | 선수 개념 |
|---|---|---|---|---|
| 기초 다지기 | `e6-divisors-multiples` | 약수와 배수 | 수 | — |
| 기초 다지기 | `e6-reduce-common-denominator` | 약분과 통분 | 수 | `e6-divisors-multiples` |
| 기초 다지기 | `e6-fraction-multiplication` | 분수의 곱셈 | 수 | `e6-reduce-common-denominator` |
| 기초 다지기 | `e6-polygon-area` | 평면도형의 넓이 | 도 | — |
| 기초 다지기 | `e6-cuboid-net` | 직육면체와 전개도 | 도 | — |
| 기초 다지기 | `e6-average` | 평균 | 자 | — |
| 기초 다지기 | `e6-correspondence` | 규칙과 대응 | 함 | — |
| 기초 다지기 | `e6-possibility` | 일이 일어날 가능성 | 자 | — |
| 분수의 나눗셈 | `e6-fraction-div-natural` | (분수)÷(자연수) | 수 | `e6-fraction-multiplication` |
| 분수의 나눗셈 | `e6-fraction-division` | (분수)÷(분수) | 수 | `e6-fraction-div-natural` |
| 분수의 나눗셈 | `e6-reciprocal-division` | 역수를 곱하는 분수의 나눗셈 | 수 | `e6-fraction-division` |
| 소수의 나눗셈 | `e6-decimal-div-natural` | (소수)÷(자연수) | 수 | `e6-fraction-div-natural` |
| 소수의 나눗셈 | `e6-decimal-division` | (소수)÷(소수) | 수 | `e6-decimal-div-natural` |
| 소수의 나눗셈 | `e6-quotient-rounding` | 나누어떨어지지 않는 나눗셈 | 수 | `e6-decimal-division` |
| 각기둥과 각뿔 | `e6-prism` | 각기둥과 전개도 | 도 | `e6-cuboid-net` |
| 각기둥과 각뿔 | `e6-pyramid` | 각뿔 | 도 | `e6-prism` |
| 비와 비율 | `e6-ratio` | 비와 비율 | 함 | `e6-fraction-div-natural` |
| 비와 비율 | `e6-percent` | 백분율 | 함 | `e6-ratio` |
| 여러 가지 그래프 | `e6-band-graph` | 띠그래프 | 자 | `e6-percent` |
| 여러 가지 그래프 | `e6-pie-graph` | 원그래프와 그래프 고르기 | 자 | `e6-band-graph` |
| 직육면체의 부피와 겉넓이 | `e6-cuboid-volume` | 직육면체의 부피 | 도 | `e6-cuboid-net`, `e6-polygon-area` |
| 직육면체의 부피와 겉넓이 | `e6-cuboid-surface-area` | 직육면체의 겉넓이 | 도 | `e6-cuboid-net`, `e6-polygon-area` |
| 공간과 입체 | `e6-solid-views` | 쌓기나무와 위·앞·옆 모양 | 도 | `e6-cuboid-net` |
| 공간과 입체 | `e6-layer-views` | 층별로 나타낸 모양 | 도 | `e6-solid-views` |
| 비례식과 비례배분 | `e6-ratio-properties` | 비의 성질과 간단한 자연수의 비 | 함 | `e6-ratio` |
| 비례식과 비례배분 | `e6-proportion` | 비례식 | 함 | `e6-ratio-properties` |
| 비례식과 비례배분 | `e6-proportional-distribution` | 비례배분 | 함 | `e6-proportion` |
| 원의 넓이 | `e6-circumference` | 원주와 원주율 | 도 | `e6-ratio` |
| 원의 넓이 | `e6-circle-area` | 원의 넓이 | 도 | `e6-circumference`, `e6-polygon-area` |
| 원기둥, 원뿔, 구 | `e6-cylinder` | 원기둥과 전개도 | 도 | `e6-prism`, `e6-circle-area` |
| 원기둥, 원뿔, 구 | `e6-cone-sphere` | 원뿔과 구 | 도 | `e6-cylinder`, `e6-pyramid` |

### 중학교 1학년 (m1) — 31개

| 단원 | id | 제목 | 갈래 | 선수 개념 |
|---|---|---|---|---|
| 소인수분해 | `m1-prime-composite` | 소수와 합성수 | 수 | `e6-divisors-multiples` |
| 소인수분해 | `m1-prime-factorization` | 소인수분해 | 수 | `m1-prime-composite` |
| 소인수분해 | `m1-gcd-lcm` | 최대공약수와 최소공배수 | 수 | `m1-prime-factorization` |
| 정수와 유리수 | `m1-integers` | 정수와 유리수 | 수 | `e6-reduce-common-denominator` |
| 정수와 유리수 | `m1-absolute-value` | 절댓값과 수의 대소 | 수 | `m1-integers` |
| 정수와 유리수 | `m1-integer-add-sub` | 정수와 유리수의 덧셈과 뺄셈 | 수 | `m1-absolute-value` |
| 정수와 유리수 | `m1-integer-mul-div` | 정수와 유리수의 곱셈과 나눗셈 | 수 | `m1-integer-add-sub`, `e6-reciprocal-division` |
| 문자의 사용과 식의 계산 | `m1-variables` | 문자의 사용과 식의 값 | 식 | `m1-integer-mul-div` |
| 문자의 사용과 식의 계산 | `m1-linear-expression` | 일차식의 계산 | 식 | `m1-variables` |
| 일차방정식 | `m1-equation-and-solution` | 방정식과 등식의 성질 | 식 | `m1-variables` |
| 일차방정식 | `m1-linear-equation` | 일차방정식의 풀이 | 식 | `m1-equation-and-solution`, `m1-linear-expression` |
| 일차방정식 | `m1-linear-equation-application` | 일차방정식의 활용 | 식 | `m1-linear-equation` |
| 좌표평면과 그래프 | `m1-coordinate-plane` | 순서쌍과 좌표 | 함 | `m1-integers` |
| 좌표평면과 그래프 | `m1-graph-reading` | 그래프의 해석 | 함 | `m1-coordinate-plane`, `e6-correspondence` |
| 좌표평면과 그래프 | `m1-direct-proportion` | 정비례 | 함 | `m1-graph-reading`, `e6-proportion`, `m1-variables` |
| 좌표평면과 그래프 | `m1-inverse-proportion` | 반비례 | 함 | `m1-direct-proportion` |
| 기본 도형 | `m1-points-lines-angles` | 점·선·면과 각 | 도 | `e6-prism` |
| 기본 도형 | `m1-positional-relations` | 위치 관계 | 도 | `m1-points-lines-angles` |
| 기본 도형 | `m1-parallel-lines` | 평행선의 성질 | 도 | `m1-points-lines-angles` |
| 기본 도형 | `m1-construction` | 작도 | 도 | `m1-points-lines-angles` |
| 기본 도형 | `m1-triangle-congruence` | 삼각형의 합동 조건 | 도 | `m1-construction` |
| 평면도형의 성질 | `m1-polygon-angles` | 다각형의 내각과 외각 | 도 | `m1-parallel-lines` |
| 평면도형의 성질 | `m1-sector` | 부채꼴의 호의 길이와 넓이 | 도 | `e6-circle-area`, `m1-direct-proportion` |
| 입체도형의 성질 | `m1-polyhedron` | 다면체와 정다면체 | 도 | `e6-pyramid`, `m1-polygon-angles` |
| 입체도형의 성질 | `m1-solid-of-revolution` | 회전체 | 도 | `e6-cone-sphere` |
| 입체도형의 성질 | `m1-prism-cylinder-measure` | 기둥의 겉넓이와 부피 | 도 | `m1-polyhedron`, `e6-cuboid-volume`, `e6-cuboid-surface-area`, `e6-cylinder` |
| 입체도형의 성질 | `m1-pyramid-cone-sphere-measure` | 뿔과 구의 겉넓이와 부피 | 도 | `m1-prism-cylinder-measure`, `m1-sector`, `m1-solid-of-revolution` |
| 자료의 정리와 해석 | `m1-representative-values` | 대푯값(평균·중앙값·최빈값) | 자 | `e6-average` |
| 자료의 정리와 해석 | `m1-stem-leaf-frequency` | 줄기와 잎 그림, 도수분포표 | 자 | `e6-pie-graph` |
| 자료의 정리와 해석 | `m1-histogram` | 히스토그램과 도수분포다각형 | 자 | `m1-stem-leaf-frequency` |
| 자료의 정리와 해석 | `m1-relative-frequency` | 상대도수와 그 그래프 | 자 | `m1-histogram` |

### 중학교 2학년 (m2) — 29개

| 단원 | id | 제목 | 갈래 | 선수 개념 |
|---|---|---|---|---|
| 유리수와 순환소수 | `m2-repeating-decimal` | 유리수와 순환소수 | 수 | `m1-integers`, `e6-quotient-rounding` |
| 유리수와 순환소수 | `m2-repeating-decimal-to-fraction` | 순환소수를 분수로 나타내기 | 수 | `m2-repeating-decimal`, `m1-linear-equation` |
| 식의 계산 | `m2-exponent-laws` | 지수법칙 | 식 | `m1-prime-factorization`, `m1-variables` |
| 식의 계산 | `m2-monomial-operations` | 단항식의 곱셈과 나눗셈 | 식 | `m2-exponent-laws` |
| 식의 계산 | `m2-polynomial-operations` | 다항식의 계산 | 식 | `m2-monomial-operations`, `m1-linear-expression` |
| 일차부등식 | `m2-inequality` | 부등식과 그 성질 | 식 | `m1-equation-and-solution` |
| 일차부등식 | `m2-linear-inequality` | 일차부등식의 풀이와 활용 | 식 | `m2-inequality`, `m1-linear-equation` |
| 연립일차방정식 | `m2-two-variable-equation` | 미지수가 2개인 일차방정식 | 식 | `m1-linear-equation` |
| 연립일차방정식 | `m2-simultaneous-equations` | 연립일차방정식의 풀이 | 식 | `m2-two-variable-equation` |
| 연립일차방정식 | `m2-simultaneous-application` | 연립일차방정식의 활용 | 식 | `m2-simultaneous-equations`, `m1-linear-equation-application` |
| 일차함수와 그래프 | `m2-function-concept` | 함수와 함숫값 | 함 | `m1-inverse-proportion` |
| 일차함수와 그래프 | `m2-linear-function-graph` | 일차함수와 그 그래프 | 함 | `m2-function-concept`, `m1-linear-equation` |
| 일차함수와 그래프 | `m2-slope` | 일차함수의 기울기 | 함 | `m2-linear-function-graph` |
| 일차함수와 그래프 | `m2-linear-function-expression` | 일차함수의 식 구하기와 활용 | 함 | `m2-slope` |
| 일차함수와 그래프 | `m2-linear-function-equation` | 일차함수와 일차방정식의 관계 | 함 | `m2-slope`, `m2-two-variable-equation` |
| 일차함수와 그래프 | `m2-graph-simultaneous` | 연립방정식의 해와 그래프 | 함 | `m2-linear-function-equation`, `m2-simultaneous-equations` |
| 삼각형과 사각형의 성질 | `m2-isosceles-triangle` | 이등변삼각형의 성질 | 도 | `m1-triangle-congruence` |
| 삼각형과 사각형의 성질 | `m2-right-triangle-congruence` | 직각삼각형의 합동 조건 | 도 | `m2-isosceles-triangle` |
| 삼각형과 사각형의 성질 | `m2-circumcenter-incenter` | 삼각형의 외심과 내심 | 도 | `m2-right-triangle-congruence` |
| 삼각형과 사각형의 성질 | `m2-parallelogram` | 평행사변형의 성질 | 도 | `m1-triangle-congruence`, `m1-parallel-lines` |
| 삼각형과 사각형의 성질 | `m2-special-quadrilaterals` | 여러 가지 사각형 | 도 | `m2-parallelogram` |
| 도형의 닮음 | `m2-similarity` | 도형의 닮음 | 도 | `e6-proportion`, `m1-triangle-congruence` |
| 도형의 닮음 | `m2-triangle-similarity` | 삼각형의 닮음 조건 | 도 | `m2-similarity` |
| 도형의 닮음 | `m2-parallel-line-ratio` | 평행선과 선분의 길이의 비 | 도 | `m2-triangle-similarity`, `m1-parallel-lines` |
| 도형의 닮음 | `m2-midpoint-centroid` | 삼각형의 중점연결정리와 무게중심 | 도 | `m2-parallel-line-ratio` |
| 피타고라스 정리 | `m2-pythagorean` | 피타고라스 정리 | 도 | `m2-special-quadrilaterals`, `e6-polygon-area` |
| 확률 | `m2-counting` | 경우의 수 | 자 | — |
| 확률 | `m2-probability` | 확률의 뜻 | 자 | `m2-counting`, `e6-possibility` |
| 확률 | `m2-probability-rules` | 확률의 성질과 계산 | 자 | `m2-probability`, `e6-fraction-multiplication` |

### 중학교 3학년 (m3) — 24개

| 단원 | id | 제목 | 갈래 | 선수 개념 |
|---|---|---|---|---|
| 제곱근과 실수 | `m3-square-root` | 제곱근의 뜻과 성질 | 수 | `m2-pythagorean`, `m1-prime-factorization` |
| 제곱근과 실수 | `m3-irrational-real` | 무리수와 실수 | 수 | `m3-square-root`, `m2-repeating-decimal-to-fraction` |
| 근호를 포함한 식의 계산 | `m3-radical-mul-div` | 근호를 포함한 식의 곱셈과 나눗셈 | 수 | `m3-irrational-real` |
| 근호를 포함한 식의 계산 | `m3-radical-add-sub` | 근호를 포함한 식의 덧셈과 뺄셈 | 수 | `m3-radical-mul-div` |
| 다항식의 곱셈과 인수분해 | `m3-polynomial-multiplication` | 곱셈 공식 | 식 | `m2-polynomial-operations` |
| 다항식의 곱셈과 인수분해 | `m3-factorization` | 인수분해의 뜻 | 식 | `m3-polynomial-multiplication` |
| 다항식의 곱셈과 인수분해 | `m3-factorization-formulas` | 인수분해 공식 | 식 | `m3-factorization` |
| 다항식의 곱셈과 인수분해 | `m3-perfect-square` | 완전제곱식 | 식 | `m3-factorization-formulas` |
| 이차방정식 | `m3-quadratic-equation` | 이차방정식과 인수분해를 이용한 풀이 | 식 | `m3-factorization-formulas`, `m1-equation-and-solution` |
| 이차방정식 | `m3-quadratic-formula` | 제곱근과 근의 공식 | 식 | `m3-quadratic-equation`, `m3-perfect-square`, `m3-square-root` |
| 이차방정식 | `m3-quadratic-application` | 이차방정식의 활용 | 식 | `m3-quadratic-formula` |
| 이차함수와 그래프 | `m3-quadratic-function` | 이차함수 y=ax²의 그래프 | 함 | `m2-linear-function-graph` |
| 이차함수와 그래프 | `m3-quadratic-translation` | 이차함수 y=a(x−p)²+q의 그래프 | 함 | `m3-quadratic-function` |
| 이차함수와 그래프 | `m3-quadratic-general-form` | 이차함수 y=ax²+bx+c의 그래프 | 함 | `m3-quadratic-translation`, `m3-perfect-square` |
| 삼각비 | `m3-trig-ratio` | 삼각비의 뜻 | 도 | `m2-triangle-similarity`, `m2-pythagorean` |
| 삼각비 | `m3-trig-special-angles` | 특수한 각의 삼각비 | 도 | `m3-trig-ratio`, `m3-radical-mul-div` |
| 삼각비 | `m3-trig-table` | 예각의 삼각비와 삼각비의 표 | 도 | `m3-trig-ratio` |
| 삼각비 | `m3-trig-application` | 삼각비의 활용 | 도 | `m3-trig-special-angles`, `m3-trig-table` |
| 원의 성질 | `m3-chord-properties` | 원과 현 | 도 | `m2-right-triangle-congruence`, `m1-sector` |
| 원의 성질 | `m3-tangent-line` | 원의 접선 | 도 | `m3-chord-properties`, `m2-circumcenter-incenter` |
| 원의 성질 | `m3-inscribed-angle` | 원주각의 성질과 활용 | 도 | `m2-isosceles-triangle`, `m1-sector`, `m1-polygon-angles` |
| 통계 | `m3-dispersion` | 산포도와 표준편차 | 자 | `m1-representative-values` |
| 통계 | `m3-box-plot` | 상자그림 | 자 | `m1-representative-values` |
| 통계 | `m3-scatter-correlation` | 산점도와 상관관계 | 자 | `m1-coordinate-plane`, `m1-histogram` |

### 고등 1학년 (h1) — 33개

| 과목 | 단원 | id | 제목 | 갈래 | 선수 개념 |
|---|---|---|---|---|---|
| 공통수학1 | 다항식의 연산 | `h1-polynomial-operations` | 다항식의 연산 | 식 | `m3-polynomial-multiplication` |
| 공통수학1 | 나머지정리 | `h1-remainder-theorem` | 항등식과 나머지정리 | 식 | `h1-polynomial-operations`, `m1-equation-and-solution` |
| 공통수학1 | 인수분해 | `h1-factor-higher` | 인수정리와 고차식의 인수분해 | 식 | `h1-remainder-theorem`, `m3-factorization-formulas` |
| 공통수학1 | 복소수와 이차방정식 | `h1-complex-number` | 복소수와 그 연산 | 수 | `m3-radical-add-sub` |
| 공통수학1 | 복소수와 이차방정식 | `h1-discriminant` | 이차방정식의 판별식 | 식 | `h1-complex-number`, `m3-quadratic-formula` |
| 공통수학1 | 복소수와 이차방정식 | `h1-roots-coefficients` | 근과 계수의 관계 | 식 | `h1-discriminant` |
| 공통수학1 | 이차방정식과 이차함수 | `h1-quadratic-eq-function` | 이차방정식과 이차함수 | 함 | `h1-discriminant`, `m3-quadratic-general-form`, `m2-graph-simultaneous` |
| 공통수학1 | 이차방정식과 이차함수 | `h1-quadratic-max-min` | 이차함수의 최대·최소 | 함 | `m3-quadratic-general-form` |
| 공통수학1 | 여러 가지 방정식과 부등식 | `h1-higher-degree-equation` | 여러 가지 방정식 | 식 | `h1-factor-higher`, `h1-roots-coefficients`, `m2-simultaneous-equations` |
| 공통수학1 | 여러 가지 방정식과 부등식 | `h1-linear-inequality-system` | 연립일차부등식 | 식 | `m2-linear-inequality` |
| 공통수학1 | 여러 가지 방정식과 부등식 | `h1-quadratic-inequality` | 이차부등식 | 식 | `h1-quadratic-eq-function`, `h1-linear-inequality-system` |
| 공통수학1 | 경우의 수 | `h1-permutation` | 순열 | 자 | `m2-counting` |
| 공통수학1 | 경우의 수 | `h1-combination` | 조합 | 자 | `h1-permutation` |
| 공통수학1 | 행렬 | `h1-matrix` | 행렬과 그 덧셈·뺄셈·실수배 | 식 | `m2-simultaneous-equations` |
| 공통수학1 | 행렬 | `h1-matrix-multiplication` | 행렬의 곱셈 | 식 | `h1-matrix` |
| 공통수학2 | 평면좌표 | `h1-distance-points` | 두 점 사이의 거리 | 도 | `m2-pythagorean`, `m1-coordinate-plane` |
| 공통수학2 | 평면좌표 | `h1-section-point` | 선분의 내분점 | 도 | `m1-coordinate-plane`, `m2-midpoint-centroid`, `e6-proportional-distribution` |
| 공통수학2 | 직선의 방정식 | `h1-line-equation` | 직선의 방정식 | 도 | `m2-linear-function-expression`, `m2-linear-function-equation` |
| 공통수학2 | 직선의 방정식 | `h1-parallel-perpendicular` | 두 직선의 평행과 수직 | 도 | `h1-line-equation` |
| 공통수학2 | 직선의 방정식 | `h1-point-line-distance` | 점과 직선 사이의 거리 | 도 | `h1-parallel-perpendicular`, `h1-distance-points` |
| 공통수학2 | 원의 방정식 | `h1-circle-equation` | 원의 방정식 | 도 | `h1-distance-points`, `m3-perfect-square` |
| 공통수학2 | 원의 방정식 | `h1-circle-line` | 원과 직선의 위치 관계 | 도 | `h1-circle-equation`, `h1-point-line-distance`, `h1-discriminant`, `m3-tangent-line` |
| 공통수학2 | 도형의 이동 | `h1-figure-transform` | 평행이동과 대칭이동 | 도 | `m3-quadratic-translation`, `h1-circle-equation` |
| 공통수학2 | 집합 | `h1-set` | 집합의 뜻과 포함 관계 | 식 | `m1-gcd-lcm` |
| 공통수학2 | 집합 | `h1-set-operations` | 집합의 연산 | 식 | `h1-set` |
| 공통수학2 | 명제 | `h1-proposition` | 명제와 조건 | 식 | `h1-set-operations` |
| 공통수학2 | 명제 | `h1-necessary-sufficient` | 명제의 역과 대우, 필요조건과 충분조건 | 식 | `h1-proposition` |
| 공통수학2 | 명제 | `h1-proof` | 명제의 증명과 절대부등식 | 식 | `h1-necessary-sufficient`, `m3-irrational-real` |
| 공통수학2 | 함수 | `h1-function` | 함수와 일대일대응 | 함 | `m2-function-concept`, `h1-set` |
| 공통수학2 | 함수 | `h1-composite-function` | 합성함수 | 함 | `h1-function` |
| 공통수학2 | 함수 | `h1-inverse-function` | 역함수 | 함 | `h1-composite-function`, `h1-figure-transform` |
| 공통수학2 | 유리함수와 무리함수 | `h1-rational-function` | 유리식과 유리함수 | 함 | `h1-figure-transform`, `h1-factor-higher` |
| 공통수학2 | 유리함수와 무리함수 | `h1-irrational-function` | 무리식과 무리함수 | 함 | `h1-inverse-function`, `m3-radical-add-sub` |

### 고등 2학년 (h2) — 35개

| 과목 | 단원 | id | 제목 | 갈래 | 선수 개념 |
|---|---|---|---|---|---|
| 대수 | 지수와 로그 | `h2-nth-root` | 거듭제곱근 | 수 | `m3-square-root`, `m2-exponent-laws` |
| 대수 | 지수와 로그 | `h2-rational-exponent` | 지수의 확장 | 수 | `h2-nth-root` |
| 대수 | 지수와 로그 | `h2-logarithm` | 로그의 뜻과 성질 | 수 | `h2-rational-exponent` |
| 대수 | 지수함수와 로그함수 | `h2-exponential-function` | 지수함수와 그 그래프 | 함 | `h2-rational-exponent`, `h1-figure-transform` |
| 대수 | 지수함수와 로그함수 | `h2-log-function` | 로그함수와 그 그래프 | 함 | `h2-exponential-function`, `h2-logarithm`, `h1-inverse-function` |
| 대수 | 지수함수와 로그함수 | `h2-exp-log-equation` | 지수·로그 방정식과 부등식 | 함 | `h2-log-function` |
| 대수 | 삼각함수 | `h2-radian` | 일반각과 호도법 | 도 | `m1-sector` |
| 대수 | 삼각함수 | `h2-trig-function` | 삼각함수의 뜻과 관계 | 함 | `h2-radian`, `m3-trig-table`, `h1-circle-equation` |
| 대수 | 삼각함수 | `h2-trig-graph` | 삼각함수의 그래프 | 함 | `h2-trig-function`, `h1-figure-transform` |
| 대수 | 삼각함수 | `h2-sine-cosine-law` | 사인법칙과 코사인법칙 | 도 | `h2-trig-function`, `m3-inscribed-angle`, `m3-trig-application` |
| 대수 | 수열 | `h2-arithmetic-sequence` | 수열과 등차수열 | 식 | `h1-function`, `m2-linear-function-graph` |
| 대수 | 수열 | `h2-geometric-sequence` | 등비수열 | 식 | `h1-function`, `m2-exponent-laws` |
| 대수 | 수열 | `h2-sigma` | 합의 기호 Σ와 여러 가지 수열의 합 | 식 | `h2-arithmetic-sequence`, `h2-geometric-sequence` |
| 대수 | 수열 | `h2-induction` | 수열의 귀납적 정의와 수학적 귀납법 | 식 | `h2-sigma`, `h1-proof` |
| 미적분Ⅰ | 함수의 극한과 연속 | `h2-function-limit` | 함수의 극한과 그 성질 | 함 | `h1-rational-function`, `h1-function` |
| 미적분Ⅰ | 함수의 극한과 연속 | `h2-continuity` | 함수의 연속 | 함 | `h2-function-limit` |
| 미적분Ⅰ | 미분 | `h2-average-rate` | 평균변화율 | 함 | `m2-slope`, `h1-function` |
| 미적분Ⅰ | 미분 | `h2-derivative-coefficient` | 미분계수 | 함 | `h2-average-rate`, `h2-function-limit` |
| 미적분Ⅰ | 미분 | `h2-derivative` | 도함수와 다항함수의 미분법 | 함 | `h2-derivative-coefficient` |
| 미적분Ⅰ | 도함수의 활용 | `h2-tangent-line` | 접선의 방정식과 평균값 정리 | 함 | `h2-derivative`, `h1-line-equation`, `h2-continuity` |
| 미적분Ⅰ | 도함수의 활용 | `h2-monotonic-extrema` | 함수의 증가·감소와 극값 | 함 | `h2-tangent-line` |
| 미적분Ⅰ | 도함수의 활용 | `h2-derivative-application` | 도함수의 활용 | 함 | `h2-monotonic-extrema`, `h1-quadratic-max-min`, `h1-quadratic-inequality` |
| 미적분Ⅰ | 적분 | `h2-antiderivative` | 부정적분 | 함 | `h2-derivative` |
| 미적분Ⅰ | 적분 | `h2-definite-integral` | 정적분 | 함 | `h2-antiderivative` |
| 미적분Ⅰ | 적분 | `h2-integral-application` | 정적분의 활용 | 함 | `h2-definite-integral`, `h2-derivative-application` |
| 확률과 통계 | 경우의 수 | `h2-repeated-permutation` | 중복순열과 같은 것이 있는 순열 | 자 | `h1-permutation` |
| 확률과 통계 | 경우의 수 | `h2-repeated-combination` | 중복조합 | 자 | `h1-combination`, `h2-repeated-permutation` |
| 확률과 통계 | 경우의 수 | `h2-binomial-theorem` | 이항정리 | 자 | `h1-combination`, `h1-polynomial-operations` |
| 확률과 통계 | 확률 | `h2-probability-def` | 확률의 뜻과 덧셈정리 | 자 | `m2-probability-rules`, `h1-combination`, `h1-set-operations` |
| 확률과 통계 | 확률 | `h2-conditional-probability` | 조건부확률과 사건의 독립 | 자 | `h2-probability-def` |
| 확률과 통계 | 통계 | `h2-random-variable` | 이산확률변수와 확률분포 | 자 | `h2-probability-def`, `m3-dispersion` |
| 확률과 통계 | 통계 | `h2-binomial-distribution` | 이항분포 | 자 | `h2-random-variable`, `h2-conditional-probability`, `h2-binomial-theorem` |
| 확률과 통계 | 통계 | `h2-normal-distribution` | 정규분포 | 자 | `h2-random-variable`, `m1-relative-frequency` |
| 확률과 통계 | 통계 | `h2-mean-estimation` | 표본평균의 분포와 모평균의 추정 | 자 | `h2-normal-distribution` |
| 확률과 통계 | 통계 | `h2-proportion-estimation` | 표본비율의 분포와 모비율의 추정 | 자 | `h2-mean-estimation`, `h2-binomial-distribution` |

### 고등 3학년 (h3) — 27개

| 과목 | 단원 | id | 제목 | 갈래 | 선수 개념 |
|---|---|---|---|---|---|
| 미적분Ⅱ | 수열의 극한 | `h3-sequence-limit` | 수열의 극한 | 함 | `h2-function-limit`, `h2-arithmetic-sequence` |
| 미적분Ⅱ | 수열의 극한 | `h3-geometric-sequence-limit` | 등비수열의 극한 | 함 | `h3-sequence-limit`, `h2-geometric-sequence` |
| 미적분Ⅱ | 수열의 극한 | `h3-series` | 급수와 등비급수 | 함 | `h3-geometric-sequence-limit`, `h2-sigma` |
| 미적분Ⅱ | 여러 가지 함수의 미분 | `h3-exp-log-derivative` | 지수함수와 로그함수의 미분 | 함 | `h2-log-function`, `h2-derivative` |
| 미적분Ⅱ | 여러 가지 함수의 미분 | `h3-trig-addition` | 여러 가지 삼각함수와 덧셈정리 | 함 | `h2-trig-function` |
| 미적분Ⅱ | 여러 가지 함수의 미분 | `h3-trig-derivative` | 삼각함수의 극한과 미분 | 함 | `h3-trig-addition`, `h2-derivative`, `h2-trig-graph` |
| 미적분Ⅱ | 여러 가지 미분법 | `h3-quotient-chain-rule` | 몫의 미분법과 합성함수의 미분법 | 함 | `h2-derivative`, `h1-composite-function` |
| 미적분Ⅱ | 여러 가지 미분법 | `h3-implicit-parametric` | 매개변수·음함수·역함수의 미분법 | 함 | `h3-quotient-chain-rule`, `h1-inverse-function` |
| 미적분Ⅱ | 도함수의 활용 | `h3-second-derivative` | 이계도함수와 오목·볼록 | 함 | `h2-derivative-application` |
| 미적분Ⅱ | 도함수의 활용 | `h3-graph-application` | 여러 가지 함수의 그래프와 활용 | 함 | `h3-second-derivative`, `h3-exp-log-derivative`, `h3-trig-derivative` |
| 미적분Ⅱ | 여러 가지 적분법 | `h3-integration-techniques` | 여러 가지 함수의 적분 | 함 | `h2-antiderivative`, `h3-exp-log-derivative`, `h3-trig-derivative` |
| 미적분Ⅱ | 여러 가지 적분법 | `h3-substitution` | 치환적분법 | 함 | `h3-integration-techniques`, `h3-quotient-chain-rule` |
| 미적분Ⅱ | 여러 가지 적분법 | `h3-by-parts` | 부분적분법 | 함 | `h3-integration-techniques` |
| 미적분Ⅱ | 정적분의 활용 | `h3-riemann-sum` | 정적분과 급수 | 함 | `h2-definite-integral`, `h3-sequence-limit`, `h2-sigma` |
| 미적분Ⅱ | 정적분의 활용 | `h3-integral-application` | 넓이·부피·거리 | 함 | `h3-riemann-sum`, `h2-integral-application`, `m1-pyramid-cone-sphere-measure` |
| 기하 | 이차곡선 | `h3-parabola` | 포물선 | 도 | `h1-point-line-distance`, `m3-quadratic-function` |
| 기하 | 이차곡선 | `h3-ellipse` | 타원 | 도 | `h1-circle-equation` |
| 기하 | 이차곡선 | `h3-hyperbola` | 쌍곡선 | 도 | `h3-ellipse` |
| 기하 | 이차곡선 | `h3-conic-tangent` | 이차곡선과 직선 | 도 | `h3-parabola`, `h3-hyperbola`, `h1-circle-line` |
| 기하 | 공간도형 | `h3-space-lines-planes` | 직선과 평면의 위치 관계 | 도 | `m1-positional-relations` |
| 기하 | 공간도형 | `h3-three-perpendiculars` | 삼수선의 정리 | 도 | `h3-space-lines-planes`, `m2-pythagorean` |
| 기하 | 공간도형 | `h3-orthogonal-projection` | 정사영 | 도 | `h3-three-perpendiculars`, `m3-trig-ratio` |
| 기하 | 공간좌표 | `h3-space-coordinates` | 좌표공간과 구의 방정식 | 도 | `h3-space-lines-planes`, `h1-section-point`, `h1-circle-equation` |
| 기하 | 평면벡터 | `h3-vector` | 벡터의 뜻과 연산 | 도 | `m2-parallelogram` |
| 기하 | 평면벡터 | `h3-vector-components` | 위치벡터와 벡터의 성분 | 도 | `h3-vector`, `h1-section-point`, `h1-distance-points` |
| 기하 | 평면벡터 | `h3-dot-product` | 벡터의 내적 | 도 | `h3-vector-components`, `h2-sine-cosine-law` |
| 기하 | 평면벡터 | `h3-line-circle-vector` | 벡터를 이용한 직선과 원의 방정식 | 도 | `h3-dot-product`, `h1-line-equation` |

