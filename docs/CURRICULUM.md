# 수학우물 교육과정 대응표

개념 그래프(`src/content/concepts/*.ts`)가 어떤 교과서 단원을 담고 있는지, 그리고 그래프를 만들며 내린 판단을 적은 문서다.
기준은 **2022 개정 수학과 교육과정**(교육부 고시 제2022-33호 [별책 8])이다. 처음에는 작성자가 알고 있는 지식으로 썼고, 확신이 없는 곳을 **불확실**이라고 표시해 두었다. 그 항목들을 고시 원문의 성취기준과 대조한 결과가 6장이다. 단원 이름은 고시의 내용 요소 이름을 따랐다(초6은 교과서 단원 이름). 검정 교과서마다 단원 이름과 순서가 조금씩 다를 수 있다.

## 1. 한눈에 보기

- 개념 212개, 학년당 24~35개.
- 학년 × 갈래(수=number, 식=algebra, 함=function, 도=geometry, 자=data)

| 학년 | 수 | 식 | 함 | 도 | 자 | 합 |
|---|---|---|---|---|---|---|
| e6 | 9 | 0 | 6 | 12 | 4 | 31 |
| m1 | 7 | 5 | 4 | 11 | 4 | 31 |
| m2 | 2 | 8 | 6 | 10 | 3 | 29 |
| m3 | 4 | 7 | 3 | 7 | 3 | 24 |
| h1 | 1 | 15 | 7 | 8 | 3 | 34 |
| h2 | 3 | 4 | 16 | 2 | 10 | 35 |
| h3 | 0 | 0 | 15 | 13 | 0 | 28 |
| 합 | 26 | 39 | 57 | 63 | 27 | 212 |

고3에 수·식·자료 갈래가 비어 있는 것은 고3에 둔 과목(미적분Ⅱ, 기하)에 해당 내용이 없기 때문이다.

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
- `m2-counting`(경우의 수): 합의 법칙·곱의 법칙의 뿌리는 "빠짐없이 세기"와 곱셈의 뜻이다. 이것은 초5 이하 핵심 개념(8개 이내)보다 더 아래에 있어 넣지 않았다. `e6-possibility`는 확률의 뿌리일 뿐 경우의 수의 선수 개념은 아니라고 판단했다. 그래서 `m2-probability`가 두 개념을 함께 선수로 갖는다. 고1의 `h1-sum-product-rule`(합의 법칙과 곱의 법칙)이 이 개념을 이어받는다.

## 4. 막다른 길 (고3이 아닌데 아무도 선수로 가리키지 않는 노드, 12개)

하나씩 다시 보았다. 아래는 다음 개념이 정말로 이어지지 않거나, 성격상 적용 단계라서 남긴 것이다.

| id | 남긴 이유 |
|---|---|
| `e6-layer-views` | 공간 감각을 기르는 단원이다. 중학교에 직접 이어지는 단원이 없다(고3 정사영과 생각은 닮았지만 "바로 아래 단계"는 아니라고 보았다). |
| `m2-simultaneous-application` | 활용 단계다. 다음 개념들은 풀이 자체(`m2-simultaneous-equations`)를 선수로 갖는다. |
| `m3-quadratic-application` | 활용 단계다. |
| `m3-box-plot` | 2022 개정 중학교 성취기준 `[9수04-08]`에 있다(6장 참조). 고등 공통·일반선택 과목에서 이어 쓰지 않는다. |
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

## 6. 불확실했던 판단의 확인 결과

처음에 "불확실"로 적어 둔 항목을 1차 자료와 대조했다(2026-11-28). 판정은 세 가지다.

- **확인됨**: 그래프의 판단이 자료와 일치한다.
- **틀렸음 → 고침**: 자료와 달라 그래프를 고쳤다.
- **미확인**: 성취기준 원문만으로는 판단할 수 없고, 교과서를 확인하지 못했다. 그래프는 그대로 두었다.

**근거 자료**

- [고시] 교육부 고시 제2022-33호 [별책 8] 수학과 교육과정(국가교육과정정보센터 원문 PDF, 263쪽). <https://ncic.re.kr/inv/org/download.do?year=2022&seq=10003559&orgType=ogi4>
  아래의 `[9수03-12]` 같은 번호는 이 문서의 성취기준 번호다.
- [경기] 경기도교육청, 「2026학년도 초등학교 5~6학년 1~2학기 수업-평가 계획 예시 자료」의 수학과 성취기준·단원 연결표. <https://www.goe.go.kr/resource/goe/na/bbs_2675/2026/02/116dc7a4-254a-44fe-9e77-3e908ecc5ff3.pdf>
- [출판사] 비상교육 「수학 5~6(방정숙)」 소개 <https://text.vivasam.com/detail/83>, 지학사 초등·중학교 교과서 목록 <https://www.jihak.co.kr/textbook/elementary-school>, <https://www.jihak.co.kr/textbook/middle-school>

**읽을 때 주의할 점**: 고시는 초등을 5~6학년군, 중학교를 1~3학년 한 묶음으로 정한다. 어느 학년에서 배우는지는 고시가 아니라 교과서가 정한다. 중학교는 내용 체계 표가 내용 요소를 세 칸으로 나누어 적고 있어 이것을 학년 배치로 읽었다. 또 이 확인은 2022 개정 원문만 본 것이다. "2015 개정에서 옮겨 왔다/빠졌다" 같은 비교는 2015 개정 원문과 대조하지 않았다.

### 초등

| 항목 | 판정 | 근거 |
|---|---|---|
| 3~6학년 수학이 검정 교과서다 | 확인됨 | [출판사] 5~6학년 수학 교과서를 여러 출판사가 2022 개정 교과서로 낸다. |
| e6 단원 이름과 순서 | 확인됨(이름 두 곳은 다름, 고치지 않음) | [경기] 6-1: 분수의 나눗셈, 각기둥과 각뿔, 소수의 나눗셈, 비와 비율, 여러 가지 그래프, 직육면체의 겉넓이와 부피. 6-2: 분수의 나눗셈, 공간과 입체, 소수의 나눗셈, 비례식과 비례배분, 원의 둘레와 넓이, 원기둥·원뿔·구. 그래프의 "직육면체의 부피와 겉넓이", "원의 넓이"와 이름이 다르다. 이 표가 어느 출판사 교과서를 따랐는지 적혀 있지 않고 검정 교과서마다 이름이 다를 수 있어 그대로 두었다. |
| `e6-average`(평균), `e6-possibility`(가능성)의 학년 | 확인됨: 5학년 2학기 | [고시] `[6수04-01]`, `[6수04-04]`~`[6수04-06]`은 5~6학년군. [경기] 네 성취기준 모두 5-2 "6. 평균과 가능성" 단원. 기초 다지기로 둔 것이 맞다. |
| 나머지 기초 다지기 개념이 5학년 내용이다 | 확인됨 | [경기] 약수와 배수·약분과 통분·대응 관계·다각형의 둘레와 넓이는 5-1, 분수의 곱셈·직육면체와 정육면체는 5-2. |
| 원기둥의 겉넓이·부피는 초등이 아니라 중1 | 확인됨 | [고시] 초등 `[6수03-17]`~`[6수03-19]`는 직육면체와 정육면체만 다룬다. 원기둥은 `[6수03-07]`, `[6수03-08]`(구성 요소와 전개도)까지다. 중학교 `[9수03-08]`이 입체도형의 겉넓이와 부피다. |
| `e6-layer-views`(층별로 나타낸 모양) | 미확인 | [고시] `[6수03-09]`, `[6수03-10]`은 쌓기나무의 개수와 위·앞·옆에서 본 모양만 말한다. 층별 표현은 성취기준에 없다. 교과서가 다루는지 확인하지 못했다. 레슨이 있는 개념이라 그대로 두었다. |

### 중학교

| 항목 | 판정 | 근거 |
|---|---|---|
| 대푯값(중앙값·최빈값)이 중1에 있다 | 확인됨 | [고시] `[9수04-01]`. 내용 체계 표의 첫째 칸에 "대푯값", "도수분포표와 상대도수"가 있다. |
| 중1 통계 안에서 대푯값이 줄기와 잎 그림보다 먼저다 | 확인됨 | [고시] 성취기준 순서가 대푯값 `[9수04-01]` → 줄기와 잎 그림·도수분포표 `[9수04-02]` → 상대도수 `[9수04-03]`. `m1-stem-leaf-frequency`의 선수 개념은 지금처럼 `e6-pie-graph`로 둔다(대푯값을 알아야 줄기와 잎 그림을 그릴 수 있는 것은 아니다). |
| 중3에 상자그림이 있다 | 확인됨 | [고시] `[9수04-08]` "공학 도구를 이용하여 자료를 상자그림으로 나타내고 분포를 비교할 수 있다". 용어에 사분위수, 상자그림. |
| 정비례·반비례는 중1 "좌표평면과 그래프" | 확인됨 | [고시] `[9수02-07]`. |
| 중1 작도와 삼각형의 합동이 남아 있다 | 확인됨 | [고시] `[9수03-03]`(삼각형의 작도), `[9수03-04]`(삼각형의 합동 조건). 내용 요소 이름이 "작도와 합동"이라 두 개념의 단원 이름을 "기본 도형"에서 "작도와 합동"으로 고쳤다. |
| 닮은 도형의 넓이의 비·부피의 비 | 미확인 | [고시] `[9수03-12]`는 "도형의 닮음의 뜻과 닮은 도형의 성질을 이해하고, 닮음비를 구할 수 있다"이고 넓이·부피의 비를 말하지 않는다. 다루지 말라는 문장도 없다. 2022 개정 중2 교과서 목차는 확인하지 못했다(지학사 사이트는 목차가 그림이고, 공개된 PDF는 2015 개정판이었다). 개념을 넣지 않은 상태 그대로다. |
| 피타고라스 정리는 중2 | 확인됨 | [고시] `[9수03-15]`. 내용 체계 표의 둘째 칸(삼각형과 사각형의 성질, 도형의 닮음, 피타고라스 정리)에 있다. |
| 원에 내접하는 사각형, 접선과 현이 이루는 각 | 미확인 | [고시] `[9수03-19]`는 "원주각의 성질을 이해하고 정당화할 수 있다"뿐이다. "원과 비례에 관한 성질은 다루지 않는다"는 문장은 있지만 이 두 내용에 대한 문장은 없다. 2022 개정 중3 교과서(2027학년도 적용)는 확인하지 못했다. `m3-inscribed-angle`에 합쳐 둔 상태 그대로다. |

### 고등

| 항목 | 판정 | 근거 |
|---|---|---|
| 공통수학1의 구성(다항식, 방정식과 부등식, 경우의 수, 행렬) | 확인됨 | [고시] `[10공수1-01-01]`~`[10공수1-04-02]`. |
| 행렬에 역행렬이 없다 | 확인됨 | [고시] `[10공수1-04-02]` 해설: "행렬의 덧셈, 뺄셈, 실수배 및 곱셈을 다루고, 행과 열의 수가 각각 2를 넘지 않는 범위에서". 용어에 역행렬이 없다. |
| 공통수학1의 합의 법칙·곱의 법칙을 따로 두지 않는다 | 틀렸음 → 고침 | [고시] `[10공수1-03-01]` "합의 법칙과 곱의 법칙을 이해하고…"가 독립된 성취기준이고 내용 요소에도 "합의 법칙과 곱의 법칙"이 있다(중학교와 연계하여 간단히 다룬다). `h1-sum-product-rule`을 추가하고 `h1-permutation`의 선수 개념을 `m2-counting`에서 이것으로 바꿨다. |
| 공통수학2에 외분점이 없다 | 확인됨 | [고시] `[10공수2-01-01]` "선분의 내분을 이해하고, 내분점의 좌표를 계산할 수 있다". 용어는 "내분"뿐이다. |
| 절대부등식이 공통수학2 명제에 있다 | 확인됨 | [고시] `[10공수2-02-08]` "절대부등식의 뜻을 알고, 간단한 절대부등식을 증명할 수 있다". |
| 사인법칙·코사인법칙이 대수에 있다 | 확인됨 | [고시] `[12대수02-03]`. 내용 요소 "사인법칙과 코사인법칙". |
| 대수의 틀(지수·로그, 삼각함수, 수열), 상용로그 | 확인됨 | [고시] `[12대수01-01]`~`[12대수03-07]`. 상용로그는 `[12대수01-05]`. |
| 구분구적법(정적분과 급수)은 미적분Ⅱ | 확인됨 | [고시] `[12미적Ⅱ-03-04]` "정적분과 급수의 합 사이의 관계를 탐구하고 이해한다". "구분구적법" 용어는 교수·학습 상황에서 쓸 수 있다고 되어 있다. |
| 미적분Ⅰ은 정적분을 부정적분으로 정의한다 | 틀렸음 → 고침 | [고시] `[12미적Ⅰ-03-03]` 해설: 함숫값이 음이 아닌 연속함수의 그래프와 x축으로 둘러싸인 도형의 **넓이**를 정적분이라 하고 일반적인 연속함수로 확장한다. 그 뒤 `[12미적Ⅰ-03-04]`에서 부정적분과 정적분의 관계를 다룬다. `h2-definite-integral`의 요약을 이 순서로 고쳤다. 선수 관계는 그대로다. |
| 확률과 통계에 원순열이 없다 | 확인됨 | [고시] `[12확통01-01]`은 중복순열과 같은 것이 있는 순열만 말하고, 용어에도 원순열이 없다. |
| 모비율의 추정이 있다 | 확인됨 | [고시] `[12확통03-06]`(표본비율과 모비율의 관계), `[12확통03-07]`(공학 도구로 모평균 및 모비율 추정). |
| 미적분Ⅱ의 틀, sec·csc·cot와 덧셈정리 | 확인됨 | [고시] 영역은 수열의 극한, 미분법, 적분법. `[12미적Ⅱ-02-02]` 삼각함수의 덧셈정리, 용어에 sec, csc, cot. |
| 기하에 공간벡터가 없다 | 틀렸음 → 고침 | [고시] "벡터는 평면벡터와 공간벡터를 다룬다." `[12기하03-04]`는 좌표평면과 좌표공간의 직선, `[12기하03-05]`는 "좌표공간에서 벡터를 이용하여 평면의 방정식과 구의 방정식을 구할 수 있다". 영역 이름도 "평면벡터"가 아니라 "벡터"다. 원의 벡터방정식은 성취기준에 없다. 고친 내용은 아래에 적었다. |
| 이차곡선의 접선이 성취기준에 있다 | 확인됨(제목과 요약은 고침) | [고시] `[12기하01-04]` "이차곡선의 접선의 방정식을 구할 수 있다". 판별식을 이용하고, "이차곡선과 직선과의 관계는 접하는 경우만 다룬다". 그래서 `h3-conic-tangent`의 제목을 "이차곡선과 직선"에서 "이차곡선의 접선"으로, 요약도 접선에 맞게 고쳤다. |
| 구의 방정식이 공간좌표에 있다 | 확인됨 | [고시] `[12기하02-05]` "구를 방정식으로 표현할 수 있다". |

### 확인하고 그래프에서 고친 것

- **추가** `h1-sum-product-rule`(합의 법칙과 곱의 법칙). `h1-permutation`의 선수 개념이 `m2-counting` → `h1-sum-product-rule`.
- **기하의 벡터** 네 개를 다섯 개로 고쳤다.
  - 단원 이름 "평면벡터" → 내용 요소 이름인 "벡터의 연산", "벡터의 성분과 내적", "도형의 방정식".
  - `h3-vector`, `h3-vector-components`의 요약에 공간벡터를 넣었다. `h3-vector-components`의 선수 개념을 `h3-vector`, `h3-space-coordinates`로 바꿨다(내분점과 두 점 사이의 거리는 좌표공간을 거쳐 이어진다).
  - `h3-line-circle-vector`(벡터를 이용한 직선과 원의 방정식) → **id 변경** `h3-vector-line`(벡터를 이용한 직선의 방정식).
  - **추가** `h3-vector-plane-sphere`(벡터를 이용한 평면과 구의 방정식) ← `h3-vector-line`.
- `h3-conic-tangent` 제목·요약, `h3-three-perpendiculars` 제목("삼수선의 정리" → 고시의 용어 "삼수선 정리"), `h2-definite-integral` 요약.
- **단원 이름**을 고시의 내용 요소 이름에 맞췄다(id, 제목, 선수 관계는 그대로).
  - m1: "문자의 사용과 식의 계산" → "문자의 사용과 식", 작도·합동 → "작도와 합동", "자료의 정리와 해석" → "대푯값" / "도수분포표와 상대도수"
  - m2: "일차함수와 그래프" → "일차함수와 그 그래프" / "일차함수와 일차방정식의 관계", "확률" → "경우의 수와 확률"
  - m3: "근호를 포함한 식의 계산" → "제곱근과 실수", "이차함수와 그래프" → "이차함수와 그 그래프", "통계" → "산포도" / "상자그림과 산점도"
  - h3: "여러 가지 적분법" → "여러 가지 함수의 적분법"

### 원문을 읽다가 알게 된 것(그래프는 고치지 않음)

- `m1-gcd-lcm`: `[9수01-02]` 해설에 "최대공약수와 최소공배수의 활용 문제는 다루지 않는다"가 있다. 그래서 레슨의 버스 시간표와 타일은 뜻을 끌어내는 도입 소재로만 쓰고, 확인 문제와 도전 과제는 활용 문제가 아닌 개념 확인형으로 낸다(2026-11 고침).
- `m2-repeating-decimal-to-fraction`: `[9수01-06]` 해설은 순환소수를 분수로 고치는 것을 "순환소수가 유리수임을 이해할 수 있는 정도로" 다루라고 한다.
- `m2-right-triangle-congruence`(직각삼각형의 합동 조건), `m2-midpoint-centroid`의 중점연결정리: 성취기준 문장에는 없다. "삼각형의 중점연결정리"는 교수·학습 상황에서 쓸 수 있는 용어로 적혀 있고, 무게중심은 용어 목록에 있다.
- 중학교 삼각비: "삼각비 사이의 관계는 다루지 않는다", 값은 0°~90°만.
- `h1-matrix-multiplication`: "행렬의 연산에 관한 대수적 구조의 성질을 일반화하여 법칙으로 다루지 않으며"가 있다. 요약의 "교환법칙이 성립하지 않음을 확인"은 예로 확인하는 수준이어야 한다.
- `h2-exp-log-equation`: 성취기준은 `[12대수01-08]` "지수함수, 로그함수를 활용하여 문제를 해결할 수 있다"이고 방정식·부등식이라는 말은 없다.
- `h2-induction`: "귀납적으로 정의된 수열의 일반항을 구하는 문제는 다루지 않는다".
- `h3-integral-application`: 요약에 있는 "곡선의 길이"는 2022 고시에 나오지 않는다(`[12미적Ⅱ-03-05]`~`[12미적Ⅱ-03-07]`은 넓이, 부피, 속도와 거리). 교과서가 다루는지 확인하지 못했다.
- 기하: "이차곡선과 직선과의 관계는 접하는 경우만", "평행이동한 이차곡선의 접선의 방정식은 다루지 않는다".

### 씨앗 개념을 바꾼 점(id는 모두 그대로 두었다)

- `m1-integers`: 선수 개념을 `e6-fraction-division`에서 `e6-reduce-common-denominator`로 바꿨다. 유리수의 크기를 비교하고 수직선에 놓으려면 분수의 크기 비교(통분)가 바로 필요하기 때문이다. 분수의 나눗셈은 `m1-integer-mul-div`로 이어진다.
- `m1-linear-equation`: 선수 개념을 `m1-integers` + `e6-proportion`에서 `m1-equation-and-solution` + `m1-linear-expression`으로 바꿨다. 비례식은 `m1-direct-proportion`으로 이어진다.
- `e6-ratio`: 선수 개념을 `e6-fraction-division`에서 `e6-fraction-div-natural`로 바꿨다. 교과서에서 비와 비율(6-1)이 (분수)÷(분수)(6-2)보다 먼저 나오고, 비율에 필요한 것은 "몫을 분수로 나타내기"이기 때문이다. 단원 순서는 [경기] 자료로 확인했다.
- `e6-circle-area`: 선수 개념이 없던 것을 `e6-circumference`, `e6-polygon-area`로 채웠다.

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
| 문자의 사용과 식 | `m1-variables` | 문자의 사용과 식의 값 | 식 | `m1-integer-mul-div` |
| 문자의 사용과 식 | `m1-linear-expression` | 일차식의 계산 | 식 | `m1-variables` |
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
| 작도와 합동 | `m1-construction` | 작도 | 도 | `m1-points-lines-angles` |
| 작도와 합동 | `m1-triangle-congruence` | 삼각형의 합동 조건 | 도 | `m1-construction` |
| 평면도형의 성질 | `m1-polygon-angles` | 다각형의 내각과 외각 | 도 | `m1-parallel-lines` |
| 평면도형의 성질 | `m1-sector` | 부채꼴의 호의 길이와 넓이 | 도 | `e6-circle-area`, `m1-direct-proportion` |
| 입체도형의 성질 | `m1-polyhedron` | 다면체와 정다면체 | 도 | `e6-pyramid`, `m1-polygon-angles` |
| 입체도형의 성질 | `m1-solid-of-revolution` | 회전체 | 도 | `e6-cone-sphere` |
| 입체도형의 성질 | `m1-prism-cylinder-measure` | 기둥의 겉넓이와 부피 | 도 | `m1-polyhedron`, `e6-cuboid-volume`, `e6-cuboid-surface-area`, `e6-cylinder` |
| 입체도형의 성질 | `m1-pyramid-cone-sphere-measure` | 뿔과 구의 겉넓이와 부피 | 도 | `m1-prism-cylinder-measure`, `m1-sector`, `m1-solid-of-revolution` |
| 대푯값 | `m1-representative-values` | 대푯값(평균·중앙값·최빈값) | 자 | `e6-average` |
| 도수분포표와 상대도수 | `m1-stem-leaf-frequency` | 줄기와 잎 그림, 도수분포표 | 자 | `e6-pie-graph` |
| 도수분포표와 상대도수 | `m1-histogram` | 히스토그램과 도수분포다각형 | 자 | `m1-stem-leaf-frequency` |
| 도수분포표와 상대도수 | `m1-relative-frequency` | 상대도수와 그 그래프 | 자 | `m1-histogram` |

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
| 일차함수와 그 그래프 | `m2-function-concept` | 함수와 함숫값 | 함 | `m1-inverse-proportion` |
| 일차함수와 그 그래프 | `m2-linear-function-graph` | 일차함수와 그 그래프 | 함 | `m2-function-concept`, `m1-linear-equation` |
| 일차함수와 그 그래프 | `m2-slope` | 일차함수의 기울기 | 함 | `m2-linear-function-graph` |
| 일차함수와 그 그래프 | `m2-linear-function-expression` | 일차함수의 식 구하기와 활용 | 함 | `m2-slope` |
| 일차함수와 일차방정식의 관계 | `m2-linear-function-equation` | 일차함수와 일차방정식의 관계 | 함 | `m2-slope`, `m2-two-variable-equation` |
| 일차함수와 일차방정식의 관계 | `m2-graph-simultaneous` | 연립방정식의 해와 그래프 | 함 | `m2-linear-function-equation`, `m2-simultaneous-equations` |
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
| 경우의 수와 확률 | `m2-counting` | 경우의 수 | 자 | — |
| 경우의 수와 확률 | `m2-probability` | 확률의 뜻 | 자 | `m2-counting`, `e6-possibility` |
| 경우의 수와 확률 | `m2-probability-rules` | 확률의 성질과 계산 | 자 | `m2-probability`, `e6-fraction-multiplication` |

### 중학교 3학년 (m3) — 24개

| 단원 | id | 제목 | 갈래 | 선수 개념 |
|---|---|---|---|---|
| 제곱근과 실수 | `m3-square-root` | 제곱근의 뜻과 성질 | 수 | `m2-pythagorean`, `m1-prime-factorization` |
| 제곱근과 실수 | `m3-irrational-real` | 무리수와 실수 | 수 | `m3-square-root`, `m2-repeating-decimal-to-fraction` |
| 제곱근과 실수 | `m3-radical-mul-div` | 근호를 포함한 식의 곱셈과 나눗셈 | 수 | `m3-irrational-real` |
| 제곱근과 실수 | `m3-radical-add-sub` | 근호를 포함한 식의 덧셈과 뺄셈 | 수 | `m3-radical-mul-div` |
| 다항식의 곱셈과 인수분해 | `m3-polynomial-multiplication` | 곱셈 공식 | 식 | `m2-polynomial-operations` |
| 다항식의 곱셈과 인수분해 | `m3-factorization` | 인수분해의 뜻 | 식 | `m3-polynomial-multiplication` |
| 다항식의 곱셈과 인수분해 | `m3-factorization-formulas` | 인수분해 공식 | 식 | `m3-factorization` |
| 다항식의 곱셈과 인수분해 | `m3-perfect-square` | 완전제곱식 | 식 | `m3-factorization-formulas` |
| 이차방정식 | `m3-quadratic-equation` | 이차방정식과 인수분해를 이용한 풀이 | 식 | `m3-factorization-formulas`, `m1-equation-and-solution` |
| 이차방정식 | `m3-quadratic-formula` | 제곱근과 근의 공식 | 식 | `m3-quadratic-equation`, `m3-perfect-square`, `m3-square-root` |
| 이차방정식 | `m3-quadratic-application` | 이차방정식의 활용 | 식 | `m3-quadratic-formula` |
| 이차함수와 그 그래프 | `m3-quadratic-function` | 이차함수 y=ax²의 그래프 | 함 | `m2-linear-function-graph` |
| 이차함수와 그 그래프 | `m3-quadratic-translation` | 이차함수 y=a(x−p)²+q의 그래프 | 함 | `m3-quadratic-function` |
| 이차함수와 그 그래프 | `m3-quadratic-general-form` | 이차함수 y=ax²+bx+c의 그래프 | 함 | `m3-quadratic-translation`, `m3-perfect-square` |
| 삼각비 | `m3-trig-ratio` | 삼각비의 뜻 | 도 | `m2-triangle-similarity`, `m2-pythagorean` |
| 삼각비 | `m3-trig-special-angles` | 특수한 각의 삼각비 | 도 | `m3-trig-ratio`, `m3-radical-mul-div` |
| 삼각비 | `m3-trig-table` | 예각의 삼각비와 삼각비의 표 | 도 | `m3-trig-ratio` |
| 삼각비 | `m3-trig-application` | 삼각비의 활용 | 도 | `m3-trig-special-angles`, `m3-trig-table` |
| 원의 성질 | `m3-chord-properties` | 원과 현 | 도 | `m2-right-triangle-congruence`, `m1-sector` |
| 원의 성질 | `m3-tangent-line` | 원의 접선 | 도 | `m3-chord-properties`, `m2-circumcenter-incenter` |
| 원의 성질 | `m3-inscribed-angle` | 원주각의 성질과 활용 | 도 | `m2-isosceles-triangle`, `m1-sector`, `m1-polygon-angles` |
| 산포도 | `m3-dispersion` | 산포도와 표준편차 | 자 | `m1-representative-values` |
| 상자그림과 산점도 | `m3-box-plot` | 상자그림 | 자 | `m1-representative-values` |
| 상자그림과 산점도 | `m3-scatter-correlation` | 산점도와 상관관계 | 자 | `m1-coordinate-plane`, `m1-histogram` |

### 고등 1학년 (h1) — 34개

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
| 공통수학1 | 경우의 수 | `h1-sum-product-rule` | 합의 법칙과 곱의 법칙 | 자 | `m2-counting` |
| 공통수학1 | 경우의 수 | `h1-permutation` | 순열 | 자 | `h1-sum-product-rule` |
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

### 고등 3학년 (h3) — 28개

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
| 미적분Ⅱ | 여러 가지 함수의 적분법 | `h3-integration-techniques` | 여러 가지 함수의 적분 | 함 | `h2-antiderivative`, `h3-exp-log-derivative`, `h3-trig-derivative` |
| 미적분Ⅱ | 여러 가지 함수의 적분법 | `h3-substitution` | 치환적분법 | 함 | `h3-integration-techniques`, `h3-quotient-chain-rule` |
| 미적분Ⅱ | 여러 가지 함수의 적분법 | `h3-by-parts` | 부분적분법 | 함 | `h3-integration-techniques` |
| 미적분Ⅱ | 정적분의 활용 | `h3-riemann-sum` | 정적분과 급수 | 함 | `h2-definite-integral`, `h3-sequence-limit`, `h2-sigma` |
| 미적분Ⅱ | 정적분의 활용 | `h3-integral-application` | 넓이·부피·거리 | 함 | `h3-riemann-sum`, `h2-integral-application`, `m1-pyramid-cone-sphere-measure` |
| 기하 | 이차곡선 | `h3-parabola` | 포물선 | 도 | `h1-point-line-distance`, `m3-quadratic-function` |
| 기하 | 이차곡선 | `h3-ellipse` | 타원 | 도 | `h1-circle-equation` |
| 기하 | 이차곡선 | `h3-hyperbola` | 쌍곡선 | 도 | `h3-ellipse` |
| 기하 | 이차곡선 | `h3-conic-tangent` | 이차곡선의 접선 | 도 | `h3-parabola`, `h3-hyperbola`, `h1-circle-line` |
| 기하 | 공간도형 | `h3-space-lines-planes` | 직선과 평면의 위치 관계 | 도 | `m1-positional-relations` |
| 기하 | 공간도형 | `h3-three-perpendiculars` | 삼수선 정리 | 도 | `h3-space-lines-planes`, `m2-pythagorean` |
| 기하 | 공간도형 | `h3-orthogonal-projection` | 정사영 | 도 | `h3-three-perpendiculars`, `m3-trig-ratio` |
| 기하 | 공간좌표 | `h3-space-coordinates` | 좌표공간과 구의 방정식 | 도 | `h3-space-lines-planes`, `h1-section-point`, `h1-circle-equation` |
| 기하 | 벡터의 연산 | `h3-vector` | 벡터의 뜻과 연산 | 도 | `m2-parallelogram` |
| 기하 | 벡터의 성분과 내적 | `h3-vector-components` | 위치벡터와 벡터의 성분 | 도 | `h3-vector`, `h3-space-coordinates` |
| 기하 | 벡터의 성분과 내적 | `h3-dot-product` | 벡터의 내적 | 도 | `h3-vector-components`, `h2-sine-cosine-law` |
| 기하 | 도형의 방정식 | `h3-vector-line` | 벡터를 이용한 직선의 방정식 | 도 | `h3-dot-product`, `h1-line-equation` |
| 기하 | 도형의 방정식 | `h3-vector-plane-sphere` | 벡터를 이용한 평면과 구의 방정식 | 도 | `h3-vector-line` |
