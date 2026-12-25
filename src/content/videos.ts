import type { LessonVideo } from "./types";

/**
 * 개념마다 함께 볼 유튜브 영상 3개(개념 순서는 concepts/와 같다). 앞의 것부터 보여 준다 — 짧고 쉬운 것 먼저.
 * 이 파일은 서버(레슨 page.tsx)에서만 불러온다. 화면에는 그 개념의 것만 넘어간다.
 * 영상이 사라졌는지는 `npm run check:videos`로 본다. 고르는 기준은 docs/AUTHORING.md "함께 볼 영상".
 */
export const LESSON_VIDEOS: Record<string, LessonVideo[]> = {
  // 약수와 배수
  "e6-divisors-multiples": [
    { id: "OZ0jvrmSrWs", title: "[5분정리] 5학년 1학기 수학 2단원. 약수와 배수 - [진격의홍쌤] / 2020년", channel: "진격의홍쌤", seconds: 430 },
    { id: "IhVGF8S8dk0", title: "수학 5학년 1학기 2단원 약수와 배수", channel: "고슴쌤의 교실", seconds: 778 },
    { id: "hdT3wiFad4Q", title: "5학년 1학기 수학 2단원 내용 정리 (핵심 요약) - 약수와 배수", channel: "초기공tv [초등학생의 기초 공부법]", seconds: 982 },
  ],
  // 약분과 통분
  "e6-reduce-common-denominator": [
    { id: "REATRY2rtVY", title: "[5분정리] 5학년 1학기 수학 4단원. 약분과 통분 - [진격의홍쌤] / 2020년", channel: "진격의홍쌤", seconds: 412 },
    { id: "VTthzGLn_ls", title: "수학 5학년 1학기 4단원 약분과 통분", channel: "고슴쌤의 교실", seconds: 843 },
    { id: "pUNKvDGeD1c", title: "[5-1, 4단원] 약분과 통분은 형제자매인가요? / 수학 잘하는 방법", channel: "돼지쌤 수학정주행", seconds: 1577 },
  ],
  // 분수의 곱셈
  "e6-fraction-multiplication": [
    { id: "qsg8mYpzsm0", title: "[5분정리] 5학년 2학기 수학 2단원. 분수의 곱셈 - [진격의홍쌤] / 2020년", channel: "진격의홍쌤", seconds: 384 },
    { id: "HUn5_RWRiE4", title: "수학 5학년 2학기 2단원 분수의 곱셈", channel: "고슴쌤의 교실", seconds: 577 },
    { id: "ItAa7FMbyUI", title: "분수의 곱셈-그림으로 이해 (5-2, 2단원)", channel: "돼지쌤 수학정주행", seconds: 579 },
  ],
  // 평면도형의 넓이
  "e6-polygon-area": [
    { id: "K8_nqSv3Dvo", title: "초등 수학 개념잡기 - 34강 평면도형의 넓이", channel: "EBS Learning", seconds: 451 },
    { id: "63690joA_AA", title: "수학 5학년 1학기 6단원 다각형의 둘레와 넓이", channel: "고슴쌤의 교실", seconds: 851 },
    { id: "ZeVxVOqDxJk", title: "[백점맞는수학] 초등5학년_평행사변형의넓이", channel: "동아출판", seconds: 333 },
  ],
  // 직육면체와 전개도
  "e6-cuboid-net": [
    { id: "zdx3M85grIo", title: "초등수학 5학년 2학기 5단원_직육면체_⑥ 직육면체의 전개도를 알아보기", channel: "수학공장 Math Factory", seconds: 453 },
    { id: "A8zxSf5Gr2I", title: "5학년 2학기 수학 5단원 직육면체", channel: "고슴쌤의 교실", seconds: 623 },
    { id: "LqCGUP2BqBA", title: "초5-2 5단원 직육면체 전개도", channel: "강릉라인수학", seconds: 510 },
  ],
  // 평균
  "e6-average": [
    { id: "TvZZlxdGxEM", title: "초등수학 5학년 2학기 6단원_평균과 가능성_① 평균을 알아보기", channel: "수학공장 Math Factory", seconds: 393 },
    { id: "ki-urGZ6T6M", title: "5학년 2학기 수학 6단원 평균과 가능성", channel: "고슴쌤의 교실", seconds: 708 },
    { id: "bApbv-Sp17E", title: "[5분정리] 5학년 2학기 수학 6단원. 평균과 가능성 - [진격의홍쌤] / 2020년", channel: "진격의홍쌤", seconds: 278 },
  ],
  // 규칙과 대응
  "e6-correspondence": [
    { id: "aeJCuWYF08g", title: "[5분정리] 5학년 1학기 수학 3단원. 규칙과 대응 - [진격의홍쌤] / 2020년", channel: "진격의홍쌤", seconds: 314 },
    { id: "l59PRFyzdy4", title: "수학 5학년 1학기 3단원 규칙과 대응", channel: "고슴쌤의 교실", seconds: 596 },
    { id: "BQeyX4SspDI", title: "규칙과 대응 - 식만들기(5-1, 3단원)", channel: "돼지쌤 수학정주행", seconds: 922 },
  ],
  // 일이 일어날 가능성
  "e6-possibility": [
    { id: "jBf85CaH-Kk", title: "초등수학 5학년 2학기 6단원_평균과 가능성_④ 일이 일어날 가능성을 말로 표현해 보기", channel: "수학공장 Math Factory", seconds: 384 },
    { id: "M6j2HjkUEX0", title: "[초등수학] 5-2-6-6 일이 일어날 가능성을 말로 표현해보기", channel: "여기는스쿨존", seconds: 261 },
    { id: "WdByQUcPweQ", title: "(easy 교과서 수학) 5학년 2학기 6. 평균과 가능성 - 일이 일어날 가능성을 수로 표현해볼까요", channel: "easy수학", seconds: 299 },
  ],
  // (분수)÷(자연수)
  "e6-fraction-div-natural": [
    { id: "mfE8jFCicjs", title: "초등수학 6학년 1학기 1단원_분수의 나눗셈_③ (분수)÷(자연수)를 알아보기", channel: "수학공장 Math Factory", seconds: 527 },
    { id: "808bPy95mAQ", title: "[5분정리] 6학년 1학기 수학 1단원. 분수의 나눗셈 - [진격의홍쌤] / 2020년", channel: "진격의홍쌤", seconds: 343 },
    { id: "RPP_aqgldkY", title: "6학년 1학기 수학 1단원 분수의 나눗셈", channel: "고슴쌤의 교실", seconds: 501 },
  ],
  // (분수)÷(분수)
  "e6-fraction-division": [
    { id: "SW7HPpeOLNQ", title: "초등수학 6학년 2학기 1단원_분수의 나눗셈_③ 분모가 다른 (분수)÷(분수)를 알아보기", channel: "수학공장 Math Factory", seconds: 481 },
    { id: "0ThyMBTkqkQ", title: "분수의 나눗셈 총정리 (6학년 2학기 수학)", channel: "고쌤의 수업스케치", seconds: 609 },
    { id: "1uLxxRxhf_8", title: "6학년 2학기 수학 1단원 분수의 나눗셈", channel: "고슴쌤의 교실", seconds: 697 },
  ],
  // 역수를 곱하는 분수의 나눗셈
  "e6-reciprocal-division": [
    { id: "RTSMqIsu9oI", title: "분수 나눗셈 역수 원리 | 분수 이제 알고 뒤집자!! | 분수의 나눗셈에서 역수를 취해서 곱하는 원리를 알아봅시다.", channel: "에듀파인 EduFine", seconds: 166 },
    { id: "xSHMcq_1b1E", title: "[초등수학] 분수의 나눗셈은 왜 역수를 곱하는 걸까?", channel: "정쌤 tv - 수원산돌수학", seconds: 690 },
    { id: "00fWraef_EY", title: "분수의 나눗셈(역수를 곱하는 이유, 곱하기 역수 이해하기, 분수의 나눗셈 원리) Fraction", channel: "꾸배필승", seconds: 469 },
  ],
  // (소수)÷(자연수)
  "e6-decimal-div-natural": [
    { id: "ei-H7uQxkKM", title: "초등수학 6학년 1학기 3단원_소수의 나눗셈_① (소수)÷(자연수)를 알아보기(1)", channel: "수학공장 Math Factory", seconds: 605 },
    { id: "VOHEnfCZOBk", title: "[5분정리] 6학년 1학기 수학 3단원. 소수의 나눗셈 - [진격의홍쌤] / 2020년", channel: "진격의홍쌤", seconds: 350 },
    { id: "raw51tNlPso", title: "6학년 1학기 수학 3단원 소수의 나눗셈", channel: "고슴쌤의 교실", seconds: 667 },
  ],
  // (소수)÷(소수)
  "e6-decimal-division": [
    { id: "yeEJoWyOrms", title: "[초등 수학] (소수) ÷ (소수) 나눗셈 하는 방법 알아보기 | (소수) ÷ (소수)의 나눗셈 하는 방법을 알아봅시다.", channel: "에듀파인 EduFine", seconds: 259 },
    { id: "0l3dhsQS_0k", title: "[5분정리] 6학년 2학기 수학 2단원. 소수의 나눗셈 - [진격의홍쌤]", channel: "진격의홍쌤", seconds: 554 },
    { id: "Vud5T2a3or0", title: "6학년 2학기 수학 2단원 소수의 나눗셈", channel: "고슴쌤의 교실", seconds: 921 },
  ],
  // 나누어떨어지지 않는 나눗셈
  "e6-quotient-rounding": [
    { id: "ol4w-xFu9oc", title: "초등수학 6학년 2학기 2단원_소수의 나눗셈_⑤ 몫을 반올림하여 나타내기", channel: "수학공장 Math Factory", seconds: 497 },
    { id: "TB56-xIlEyM", title: "[6학년 2학기 2단원 수학익힘 7차시 28,29쪽] 몫을 반올림하여 나타내어 볼까요 (소수의 나눗셈 )", channel: "연두쌤", seconds: 537 },
    { id: "Ve7QzkEJRPU", title: "[초등6] 몫을 반올림하여 나타내기", channel: "누구나아는기초수학", seconds: 183 },
  ],
  // 각기둥과 전개도
  "e6-prism": [
    { id: "wijkHhGWRP8", title: "초등학교 6학년 수학_각기둥의 전개도", channel: "응용교육측정평가연구소", seconds: 345 },
    { id: "zBegi_z1q48", title: "6회 6학년 1학기 수학 - 각기둥의 전개도 (2단원 각기둥과 각뿔)", channel: "모찌 개념수학", seconds: 281 },
    { id: "Wya3LJrX-Ck", title: "각기둥, 전개도, 겨냥도 (6-1, 2단원)", channel: "돼지쌤 수학정주행", seconds: 1063 },
  ],
  // 각뿔
  "e6-pyramid": [
    { id: "GikRWDcwRO0", title: "[초등 수학 차시별 개념 짤강] 6학년 | 각뿔의 성질", channel: "Y클라우드 [YBM]", seconds: 172 },
    { id: "id4n2NdVvMc", title: "[초등6-1](2단원)각뿔 알아보기", channel: "누구나아는기초수학", seconds: 161 },
    { id: "aRYt8dxWWF4", title: "6학년 1학기 수학 2단원 각기둥과 각뿔", channel: "고슴쌤의 교실", seconds: 681 },
  ],
  // 비와 비율
  "e6-ratio": [
    { id: "aLQbxOiWUww", title: "[5분정리] 6학년 1학기 수학 4단원. 비와 비율 - [진격의홍쌤]", channel: "진격의홍쌤", seconds: 326 },
    { id: "5jMFcG5s50I", title: "6학년 1학기 수학 4단원 비와 비율", channel: "고슴쌤의 교실", seconds: 767 },
    { id: "cDnAU03UagQ", title: "비와 비율 총정리(6학년 1학기 수학)", channel: "고쌤의 수업스케치", seconds: 1059 },
  ],
  // 백분율
  "e6-percent": [
    { id: "rtHa0CuLRLk", title: "[동아출판] 큐브수학 개념응용 6학년 1학기 4. 백분율 개념꽉", channel: "동아출판", seconds: 279 },
    { id: "pTCD5rc9xYE", title: "조조쌤 수학 백분율 개념설명 New version!", channel: "조조쌤수학 JoJo Math", seconds: 497 },
    { id: "rBRpFmOL1Tk", title: "17회 6학년 1학기 수학 - 백분율 (4단원 비와 비율)", channel: "모찌 개념수학", seconds: 248 },
  ],
  // 띠그래프
  "e6-band-graph": [
    { id: "yoGt9W9eQFU", title: "초등수학 6학년 1학기 5단원_여러 가지 그래프_② 띠그래프를 알아보기", channel: "수학공장 Math Factory", seconds: 303 },
    { id: "nWgpJ5jJdEs", title: "[동아출판] 백점 시리즈 초등 6학년 백점 수학 - 5. 여러 가지 그래프 _띠그래프로 나타내어 볼까요", channel: "동아출판", seconds: 237 },
    { id: "hxMFzcvJ0IA", title: "20회 6학년 1학기 수학 - 띠그래프 (5단원 여러 가지 그래프)", channel: "모찌 개념수학", seconds: 285 },
  ],
  // 원그래프와 그래프 고르기
  "e6-pie-graph": [
    { id: "PgRs4UQJ1P8", title: "21회 6학년 1학기 수학 - 원그래프 (5단원 여러 가지 그래프)", channel: "모찌 개념수학", seconds: 288 },
    { id: "t1E_6N0KqLQ", title: "초등6 5.여러가지 그래프 개념3 원그래프를 알아볼까요", channel: "저절로수학", seconds: 559 },
    { id: "AY6IP6wyxyg", title: "6학년 1학기 수학 5단원 여러 가지 그래프", channel: "고슴쌤의 교실", seconds: 798 },
  ],
  // 직육면체의 부피
  "e6-cuboid-volume": [
    { id: "c2iJHtPQFHk", title: "[5분정리] 6학년 1학기 수학 6단원. 직육면체의 부피와 겉넓이 - [진격의홍쌤]", channel: "진격의홍쌤", seconds: 418 },
    { id: "3oDZjg51y8k", title: "6학년 1학기 수학 6단원 직육면체의 부피와 겉넓이", channel: "고슴쌤의 교실", seconds: 653 },
    { id: "NjVG_fxSPis", title: "25회 6학년 1학기 수학 - 직육면체의 부피 (6단원 직육면체의 겉넓이와 부피)", channel: "모찌 개념수학", seconds: 283 },
  ],
  // 직육면체의 겉넓이
  "e6-cuboid-surface-area": [
    { id: "1N3BvD0FjL8", title: "[신민철 쌤의 열정 뿜뿜 수학] 직육면체의 겉넓이 구하기(1)", channel: "스마트올TV", seconds: 228 },
    { id: "3oDZjg51y8k", title: "6학년 1학기 수학 6단원 직육면체의 부피와 겉넓이", channel: "고슴쌤의 교실", seconds: 653 },
    { id: "uYmT6qUAfIo", title: "직육면체의 부피와 겉넓이 총정리 (6학년 1학기 수학)", channel: "고쌤의 수업스케치", seconds: 594 },
  ],
  // 쌓기나무와 위·앞·옆 모양
  "e6-solid-views": [
    { id: "JRI6Aa5Z42w", title: "[오정렬 쌤의 행복 뿜뿜 수학] 쌓기나무로 쌓은 모양의 위, 앞, 옆에서 본 모양을 보고 쌓은 모양의 개수 구하기", channel: "스마트올TV", seconds: 247 },
    { id: "Nur0wcB0EMk", title: "초등학교 6학년 수학_위, 앞, 옆에서 본 모양 그리기", channel: "응용교육측정평가연구소", seconds: 458 },
    { id: "epRw6nSCWB4", title: "쌓기나무 위,앞,옆에서 본 모양 그리기(6-2, 3단원)", channel: "돼지쌤 수학정주행", seconds: 680 },
  ],
  // 층별로 나타낸 모양
  "e6-layer-views": [
    { id: "tsCC6RWKMfI", title: "6학년 2학기 공간과 입체 - 층별로 쌓은 개수 구하기", channel: "KIDS/MATH- 리안의 수학 모험 (리안의 수학 모험)", seconds: 216 },
    { id: "LoEZQoMNl3Y", title: "[5분정리] 6학년 2학기 수학 3단원. 공간과 입체 - [진격의홍쌤]", channel: "진격의홍쌤", seconds: 512 },
    { id: "Ytb-tARO8eI", title: "[써밋코스모스 특강] 6학년2학기 층별로 나타낸 모양을 보고 쌓은 모양과 쌓기나무의 개수 알아보기", channel: "써밋특강", seconds: 1024 },
  ],
  // 비의 성질과 간단한 자연수의 비
  "e6-ratio-properties": [
    { id: "fFKCZ9I7UqE", title: "초등학교 6학년 수학_비의 성질 알아보기", channel: "응용교육측정평가연구소", seconds: 333 },
    { id: "q5DHNVQYLtg", title: "[6학년 2학기 수학 4단원] 1~2차시 비의 성질을 알아볼까요 (비례식과 비례배분 수학책 70~73쪽)", channel: "연두쌤", seconds: 693 },
    { id: "fcFpSL18dgY", title: "간단한 자연수의 비 (6-2, 4단원)", channel: "돼지쌤 수학정주행", seconds: 555 },
  ],
  // 비례식
  "e6-proportion": [
    { id: "eqQ7sjFfmDg", title: "[5분정리] 6학년 2학기 수학 4단원. 비례식과 비례배분 - [진격의홍쌤]", channel: "진격의홍쌤", seconds: 516 },
    { id: "HUJFjYvJmcY", title: "6학년 2학기 수학 4단원 비례식과 비례배분", channel: "고슴쌤의 교실", seconds: 897 },
    { id: "vJKI2OOK2xI", title: "[초등총정리] 10. 비례식(개념, 성질, 활용)", channel: "SOOTAL TV", seconds: 471 },
  ],
  // 비례배분
  "e6-proportional-distribution": [
    { id: "-1kcbS9htKI", title: "초등학교 6학년 수학_비례배분", channel: "응용교육측정평가연구소", seconds: 380 },
    { id: "GG3YVOhiFp0", title: "[천재교육] 우등생 해법수학 6-2 개념 강의 (102쪽) 비례배분 알아보기", channel: "천재교육 우등생", seconds: 236 },
    { id: "Y2Gc4L0blvQ", title: "비례식과 비례배분 총정리 (6학년 2학기 수학)", channel: "고쌤의 수업스케치", seconds: 765 },
  ],
  // 원주와 원주율
  "e6-circumference": [
    { id: "LFuZDm5Kzo0", title: "초등 수학 개념잡기 - 35강 원주율과 원의 넓이", channel: "EBS Learning", seconds: 436 },
    { id: "2jqY047F2jQ", title: "원｜초등수학사전", channel: "EBSMath", seconds: 176 },
    { id: "_k-2sXrkaEg", title: "6학년 2학기 수학 5단원 원의 넓이", channel: "고슴쌤의 교실", seconds: 725 },
  ],
  // 원의 넓이
  "e6-circle-area": [
    { id: "xYxTzitqJ2g", title: "[5분정리] 6학년 2학기 수학 5단원. 원의 넓이 - [진격의홍쌤]", channel: "진격의홍쌤", seconds: 389 },
    { id: "_k-2sXrkaEg", title: "6학년 2학기 수학 5단원 원의 넓이", channel: "고슴쌤의 교실", seconds: 725 },
    { id: "8Wm5jos4OuA", title: "[6-2, 5단원] 원의 둘레의 길이와 넓이는 어떻게 구하나요?", channel: "돼지쌤 수학정주행", seconds: 1094 },
  ],
  // 원기둥과 전개도
  "e6-cylinder": [
    { id: "XH14LyyUjOE", title: "초등수학 6학년 2학기 6단원_원기둥, 원뿔, 구_② 원기둥의 전개도를 알아보기", channel: "수학공장 Math Factory", seconds: 345 },
    { id: "CRZCZTIlqXI", title: "[천재교육] 우등생 해법수학 6-2 개념 강의 (62쪽) 원기둥, 원기둥의 전개도", channel: "천재교육 우등생", seconds: 254 },
    { id: "nqqWZeCBG2s", title: "원기둥과 전개도(6-2, 6단원)", channel: "돼지쌤 수학정주행", seconds: 768 },
  ],
  // 원뿔과 구
  "e6-cone-sphere": [
    { id: "7nN6tFe4GtE", title: "[5분정리] 6학년 2학기 수학 6단원. 원기둥, 원뿔, 구 - [진격의홍쌤]", channel: "진격의홍쌤", seconds: 279 },
    { id: "nIrvG0sVkKg", title: "원뿔과 구 (6-2, 6단원)", channel: "돼지쌤 수학정주행", seconds: 382 },
    { id: "I5EWALcDD5s", title: "6학년 2학기 수학 6단원 원기둥, 원뿔, 구", channel: "고슴쌤의 교실", seconds: 739 },
  ],
  // 소수와 합성수
  "m1-prime-composite": [
    { id: "Ag7J3J-4_dk", title: "[EBS 수학의 답] 소인수분해 - 소수와 합성수", channel: "EBS Learning", seconds: 349 },
    { id: "7vPjhSLCh1U", title: "중1학년 1강: 소수와 합성수 (자연수의 분류)", channel: "진쌤수학", seconds: 404 },
    { id: "MxJ5C2LZYXM", title: "중1-1수학 [1강] 소수와 합성수, 거듭제곱", channel: "수학 맛집", seconds: 1015 },
  ],
  // 소인수분해
  "m1-prime-factorization": [
    { id: "_kpztovcWfU", title: "[EBS 수학의 답] 소인수분해 - 소인수분해", channel: "EBS Learning", seconds: 350 },
    { id: "XBh6sbqgCdo", title: "조조쌤 중1 수학 소인수분해 개념설명!", channel: "조조쌤수학 JoJo Math", seconds: 551 },
    { id: "naWO3b-Weg0", title: "[개념 정리] 중1 수학 (상) 1단원. 소인수분해 - [진격의홍쌤]", channel: "진격의홍쌤", seconds: 830 },
  ],
  // 최대공약수와 최소공배수
  "m1-gcd-lcm": [
    { id: "aPGSLFYPVIc", title: "[EBS 수학의 답] 최대공약수와 최소공배수 - 최대공약수 구하기", channel: "EBS Learning", seconds: 354 },
    { id: "9Y-U-9FqvuY", title: "[EBS 수학의 답] 최대공약수와 최소공배수 - 최소공배수 구하기", channel: "EBS Learning", seconds: 317 },
    { id: "bGj8413MjD8", title: "중1(상) 최대공약수와 최소공배수 개념 타파!!", channel: "쪄니쌤의 수학교실", seconds: 1145 },
  ],
  // 정수와 유리수
  "m1-integers": [
    { id: "kBu9bdxChGM", title: "[EBS 수학의 답] 정수와 유리수 - 정수란 무엇일까?", channel: "EBS Learning", seconds: 335 },
    { id: "7xRGTCY5ST0", title: "[EBS 수학의 답] 정수와 유리수 - 유리수란 무엇일까?", channel: "EBS Learning", seconds: 347 },
    { id: "-3pUTVDeqrM", title: "[개념 정리] 중1 수학 (상) 2단원. 정수와 유리수 - [진격의홍쌤]", channel: "진격의홍쌤", seconds: 736 },
  ],
  // 절댓값과 수의 대소
  "m1-absolute-value": [
    { id: "wCA9JFR8P9Y", title: "[EBS 수학의 답] 정수와 유리수 - 절댓값", channel: "EBS Learning", seconds: 303 },
    { id: "j4lH4RSdOGo", title: "[중1 수학 개념의 완성] 07강. 절댓값과 수의 대소 관계 | 강한 수학", channel: "강한 수학", seconds: 618 },
    { id: "pB-6MXUb8RU", title: "절댓값 완벽하게 이해되는 영상 I 중3 수학, 고1 수학 I", channel: "EBSi", seconds: 905 },
  ],
  // 정수와 유리수의 덧셈과 뺄셈
  "m1-integer-add-sub": [
    { id: "45b0BRhq5w4", title: "[EBS 수학의 답] 정수와 유리수의 덧셈/뺄셈 - 유리수의 덧셈", channel: "EBS Learning", seconds: 509 },
    { id: "0DiCUuVoArc", title: "[EBS 수학의 답] 정수와 유리수의 덧셈/뺄셈 - 유리수의 뺄셈", channel: "EBS Learning", seconds: 252 },
    { id: "MvoPNqwlVkM", title: "중1(상) 유리수의 덧셈, 뺄셈 간단하고 쉽게 끝내기!!", channel: "쪄니쌤의 수학교실", seconds: 1250 },
  ],
  // 정수와 유리수의 곱셈과 나눗셈
  "m1-integer-mul-div": [
    { id: "NVpIdz9ZLj8", title: "[EBS 수학의 답] 정수와 유리수의 곱셈/나눗셈 - 유리수의 곱셈", channel: "EBS Learning", seconds: 215 },
    { id: "UaAOqpFCpE4", title: "[EBS 수학의 답] 정수와 유리수의 곱셈/나눗셈 - 유리수의 나눗셈", channel: "EBS Learning", seconds: 266 },
    { id: "1pgzak71gcs", title: "정수와 유리수 사칙연산과 혼합계산 이렇게 하면 안 어려움 I 중3 수학, 고1 수학 I", channel: "EBSi", seconds: 764 },
  ],
  // 문자의 사용과 식의 값
  "m1-variables": [
    { id: "hXsX7qCaFJ4", title: "[EBS 수학의 답] 문자의 사용 - 대입과 식의 값", channel: "EBS Learning", seconds: 331 },
    { id: "izlf2NmOZzY", title: "중1-1 문자의 사용과 곱셈, 나눗셈 기호의 생략 개념학습", channel: "하우투매쓰 유니쌤", seconds: 289 },
    { id: "p8n3INPTvCM", title: "중학교 1학년 1학기 2.문자와 식-1)문자의 사용과 식의 계산", channel: "고슴쌤의 교실", seconds: 909 },
  ],
  // 일차식의 계산
  "m1-linear-expression": [
    { id: "6RER1_-9n0w", title: "[EBS 수학의 답] 일차식과 그 계산 - 일차식의 덧셈과 뺄셈(1)", channel: "EBS Learning", seconds: 336 },
    { id: "DUa6Mo_ah1c", title: "중1-1 일차식의 덧셈과 뺄셈 개념학습", channel: "하우투매쓰 유니쌤", seconds: 360 },
    { id: "H6treQu1_uY", title: "이거 보면 '다항식과 일차식'은 식은 죽 먹기 I 고등 수학 기초 I", channel: "EBSi", seconds: 905 },
  ],
  // 방정식과 등식의 성질
  "m1-equation-and-solution": [
    { id: "QKsVgnARexU", title: "[EBS 수학의 답] 방정식과 그 해 - 등식의 성질", channel: "EBS Learning", seconds: 280 },
    { id: "ARLVn-hHfIc", title: "중1-1 등식의 성질 개념학습", channel: "하우투매쓰 유니쌤", seconds: 322 },
    { id: "r-bIFWGmf9k", title: "재밌는 거 왔다! 방정식 개념 종결 I 일차방정식 풀이 I 중1 수학 I 수학 기초 I", channel: "EBSi", seconds: 770 },
  ],
  // 일차방정식의 풀이
  "m1-linear-equation": [
    { id: "gBl_c4MW_dI", title: "[EBS 수학의 답] 일차방정식 - 일차방정식의 풀이", channel: "EBS Learning", seconds: 347 },
    { id: "vNpmQInu29U", title: "일차방정식의 풀이 개념설명 / 중1-1 RPM", channel: "풀희수학", seconds: 314 },
    { id: "s14vnyFffCA", title: "일차방정식 우아하게 푸는 방법 알려준다 일차방정식의 풀이 끝내기 | 중1 수학 | 수포자", channel: "EBSi", seconds: 839 },
  ],
  // 일차방정식의 활용
  "m1-linear-equation-application": [
    { id: "3WrY5VPdtKY", title: "중1-1 일차방정식의 활용(연속하는 세 수에 관한 문제)", channel: "춘심이의 수학일기", seconds: 557 },
    { id: "RylJbqselis", title: "고민덩어리 방정식의 활용을 해결하는 방법입니다! | 대치동캐슬", channel: "대치동캐슬", seconds: 490 },
    { id: "h6IG9UZL_84", title: "중1-2-9. 일차방정식의 활용 (식 세우는 법)", channel: "방과후수학", seconds: 1103 },
  ],
  // 순서쌍과 좌표
  "m1-coordinate-plane": [
    { id: "zE5H4zRFN2E", title: "[EBS 수학의 답] 순서쌍과 좌표 - 좌표평면", channel: "EBS Learning", seconds: 489 },
    { id: "Xzvd-loWTqQ", title: "중1-1 순서쌍과 좌표", channel: "춘심이의 수학일기", seconds: 293 },
    { id: "bY0HdRgohbc", title: "중1-1 순서쌍과 좌표평면 개념학습", channel: "하우투매쓰 유니쌤", seconds: 326 },
  ],
  // 그래프의 해석
  "m1-graph-reading": [
    { id: "dmHKraYgSIU", title: "[EBS 수학의 답] 그래프 - 그래프 해석하기", channel: "EBS Learning", seconds: 265 },
    { id: "EPirWCruSUo", title: "중1-1 좌표 평면 그래프 해석하기", channel: "춘심이의 수학일기", seconds: 368 },
    { id: "111WM58EaRM", title: "중1-1 그래프와 그 해석", channel: "진쌤수학", seconds: 681 },
  ],
  // 정비례
  "m1-direct-proportion": [
    { id: "s-zb1d8g6Og", title: "[EBS 수학의 답] 정비례와 그 그래프 - 정비례의 뜻", channel: "EBS Learning", seconds: 311 },
    { id: "sWmSEePgV3s", title: "중1-1 정비례 관계란? (이걸로 종결)", channel: "춘심이의 수학일기", seconds: 427 },
    { id: "CjpbZOCKPAA", title: "[EBS 수학의 답] 정비례와 그 그래프 - 정비례 관계의 그래프", channel: "EBS Learning", seconds: 359 },
  ],
  // 반비례
  "m1-inverse-proportion": [
    { id: "sjxXaifl6lY", title: "[EBS 수학의 답] 반비례와 그 그래프 - 반비례의 뜻", channel: "EBS Learning", seconds: 275 },
    { id: "EAFWQSKEkzM", title: "[EBS 수학의 답] 반비례와 그 그래프 - 반비례 관계의 그래프", channel: "EBS Learning", seconds: 312 },
    { id: "V7EeaKAPXFQ", title: "중1-1 반비례 관계와 식 세우기", channel: "춘심이의 수학일기", seconds: 249 },
  ],
  // 점·선·면과 각
  "m1-points-lines-angles": [
    { id: "b64jUWlvdLs", title: "점, 선, 면 개념설명 / 중1-2 RPM", channel: "풀희수학", seconds: 292 },
    { id: "d6MtRnkyV-o", title: "[EBS 수학의 답] 점, 선, 면, 각 - 직선, 반직선, 선분", channel: "EBS Learning", seconds: 474 },
    { id: "Vs2scNsI78U", title: "중1-2수학 [1강] 점,선,면", channel: "수학 맛집", seconds: 415 },
  ],
  // 위치 관계
  "m1-positional-relations": [
    { id: "pyMq0FbzUpA", title: "평면에서 위치 관계 개념설명 / 중1-2 RPM", channel: "풀희수학", seconds: 244 },
    { id: "JzA-gtxD35s", title: "공간에서 위치 관계 개념설명 / 중1-2 RPM", channel: "풀희수학", seconds: 504 },
    { id: "yB_olwHSp0w", title: "[EBS 수학의 답] 위치 관계 - 직선과 평면, 평면과 평면의 위치 관계", channel: "EBS Learning", seconds: 325 },
  ],
  // 평행선의 성질
  "m1-parallel-lines": [
    { id: "weBwKi4c51M", title: "[EBS 수학의 답] 평행선의 성질 - 동위각과 엇각의 뜻", channel: "EBS Learning", seconds: 334 },
    { id: "DjhAGxjnNgM", title: "[EBS 수학의 답] 평행선의 성질 - 평행선에서의 동위각, 엇각의 성질", channel: "EBS Learning", seconds: 340 },
    { id: "_JNVe08oUCU", title: "중학교 1학년 수학_평행선의 성질", channel: "응용교육측정평가연구소", seconds: 655 },
  ],
  // 작도
  "m1-construction": [
    { id: "oUxb8B4KVrQ", title: "[EBS 수학의 답] 삼각형의 작도 - 작도의 뜻", channel: "EBS Learning", seconds: 359 },
    { id: "r8k3jNf8TzU", title: "1학년 삼각형작도, 선분작도, 각 작도 다알려줄게!!!!", channel: "춘심이의 수학일기", seconds: 610 },
    { id: "YfpGzRR0VE8", title: "[EBS 수학의 답] 삼각형의 작도 - 크기가 같은 각의 작도", channel: "EBS Learning", seconds: 305 },
  ],
  // 삼각형의 합동 조건
  "m1-triangle-congruence": [
    { id: "tk28NUu7A5g", title: "[EBS 수학의 답] 삼각형의 합동 조건 - 삼각형의 합동 조건 (SSS, SAS, ASA)", channel: "EBS Learning", seconds: 355 },
    { id: "_bWkbyUnIEs", title: "삼각형의 합동조건 SSS SAS ASA 이렇게만 공부하세요_그냥 암기했다면 꼭 보세요 | 생각루트", channel: "생각루트 Root Thinkers", seconds: 359 },
    { id: "1Q-DE7kQoWI", title: "[중등인강/중1수학] 삼각형의 합동 조건 - 수박씨닷컴 김영아선생님", channel: "비상교육 온리원 레슨", seconds: 321 },
  ],
  // 다각형의 내각과 외각
  "m1-polygon-angles": [
    { id: "E9X0cj5klxo", title: "[EBS 수학의 답] 다각형 - 다각형의 내각과 외각", channel: "EBS Learning", seconds: 197 },
    { id: "3BlZQNdGJfc", title: "중1 다각형의 내각의 크기 합, 외각의 크기 합", channel: "춘심이의 수학일기", seconds: 483 },
    { id: "q9kxyXpTOhw", title: "중등수학 1(하) 11-1 다각형의 내각과 외각 개념강의", channel: "The채움수학", seconds: 546 },
  ],
  // 부채꼴의 호의 길이와 넓이
  "m1-sector": [
    { id: "m92n_9xCS40", title: "[EBS 수학의 답] 원과 부채꼴 - 부채꼴의 호의 길이", channel: "EBS Learning", seconds: 300 },
    { id: "Wpwr4Qv30Ds", title: "[EBS 수학의 답] 원과 부채꼴 - 부채꼴의 넓이", channel: "EBS Learning", seconds: 256 },
    { id: "VZqW8rpP2mc", title: "아낌없이 가르쳐 주는 생선님의 '원과 부채꼴' 10분 요약 I 수학 기초 I 수포자 탈출 I", channel: "EBSi", seconds: 732 },
  ],
  // 다면체와 정다면체
  "m1-polyhedron": [
    { id: "ANR5DIi4Ttc", title: "[EBS 수학의 답] 다면체 - 다면체의 종류", channel: "EBS Learning", seconds: 443 },
    { id: "F44QBjvzwtA", title: "[EBS 수학의 답] 다면체 - 정다면체", channel: "EBS Learning", seconds: 483 },
    { id: "NMgMXo1ETLQ", title: "[개념] 중1 다면체와 정다면체 — 세지 말고, 어디서 나왔는지를 보라", channel: "연플래닝 수학", seconds: 639 },
  ],
  // 회전체
  "m1-solid-of-revolution": [
    { id: "ivGSd7CQ5yw", title: "[EBS 수학의 답] 회전체 - 회전체의 종류", channel: "EBS Learning", seconds: 368 },
    { id: "Dt2i8uOkFeM", title: "특쫑 개념완성 중1-2학기 09강 회전체 - (1) 회전체", channel: "플레이스터디", seconds: 528 },
    { id: "3GG2Z59UdE8", title: "중학교 1학년 수학_회전체", channel: "응용교육측정평가연구소", seconds: 738 },
  ],
  // 기둥의 겉넓이와 부피
  "m1-prism-cylinder-measure": [
    { id: "yEhRPzHq6rg", title: "기둥의 겉넓이와 부피 개념설명 / 중1-2 RPM", channel: "풀희수학", seconds: 241 },
    { id: "N0ILBIwF3Fs", title: "[EBS 수학의 답] 입체도형의 부피 - 기둥의 부피", channel: "EBS Learning", seconds: 269 },
    { id: "GVSklVk8AgY", title: "[EBS 수학의 답] 입체도형의 겉넓이 - 원기둥의 겉넓이", channel: "EBS Learning", seconds: 253 },
  ],
  // 뿔과 구의 겉넓이와 부피
  "m1-pyramid-cone-sphere-measure": [
    { id: "15OBB5L7hDY", title: "뿔의 겉넓이와 부피 개념설명 / 중1-2 RPM", channel: "풀희수학", seconds: 257 },
    { id: "eCfUsh7bxEE", title: "구의 겉넓이와 부피 개념설명 / 중1-2 RPM", channel: "풀희수학", seconds: 289 },
    { id: "by_yRU5u_8w", title: "중1 뿔, 구의 겉넓이와 부피", channel: "정석스터디", seconds: 551 },
  ],
  // 대푯값(평균·중앙값·최빈값)
  "m1-representative-values": [
    { id: "Rtf-Svfdqh4", title: "[EBS 수학의 답] 대푯값 - 대푯값-중앙값", channel: "EBS Learning", seconds: 223 },
    { id: "3zDb6OVAHqM", title: "[달음이 달자와 함께하는 10분 달달 수학] 평균, 중앙값, 최빈값 | 중학수학개념끝장내기 | 중학수학공부법 | 밀크티", channel: "밀크티타임", seconds: 721 },
    { id: "KWwGtlc9mX4", title: "[유형 103] 대푯값: 평균, 중앙값, 최빈값", channel: "수학친구, 지연쌤", seconds: 304 },
  ],
  // 줄기와 잎 그림, 도수분포표
  "m1-stem-leaf-frequency": [
    { id: "W-cjW_nE-do", title: "[EBS 수학의 답] 줄기와 잎 그림/도수분포표 - 줄기와 잎 그림", channel: "EBS Learning", seconds: 399 },
    { id: "48dJvl-nFwg", title: "[EBS 수학의 답] 줄기와 잎 그림/도수분포표 - 도수분포표", channel: "EBS Learning", seconds: 399 },
    { id: "g4FU1pxZ2mY", title: "new 바빠 중학도형 1학년 2학기 24단원 줄기와 잎 그림과 도수분포표", channel: "대치동 임쌤 수학", seconds: 510 },
  ],
  // 히스토그램과 도수분포다각형
  "m1-histogram": [
    { id: "m0ppFKCvQw0", title: "[EBS 수학의 답] 히스토그램/도수분포다각형 - 히스토그램", channel: "EBS Learning", seconds: 412 },
    { id: "8veHJ6KC8NE", title: "[EBS 수학의 답] 히스토그램/도수분포다각형 - 도수분포다각형", channel: "EBS Learning", seconds: 328 },
    { id: "dXmKKV1YHeU", title: "중학교 1학년 수학_히스토그램과 도수분포다각형", channel: "응용교육측정평가연구소", seconds: 623 },
  ],
  // 상대도수와 그 그래프
  "m1-relative-frequency": [
    { id: "1vmfSY0wBtQ", title: "[EBS 수학의 답] 상대도수 - 상대도수", channel: "EBS Learning", seconds: 370 },
    { id: "oJEP0OYvF40", title: "상대도수와 상대도수의 분포를 나타낸 그래프 개념설명 / 중1-2 RPM", channel: "풀희수학", seconds: 344 },
    { id: "6nByqxeThTk", title: "중등수학 1(하) 24-1 상대도수와 그 그래프 개념강의", channel: "The채움수학", seconds: 731 },
  ],
  // 유리수와 순환소수
  "m2-repeating-decimal": [
    { id: "vaG2WfZcG28", title: "[EBS 수학의 답] 순환소수의 분수 표현 - 유리수와 소수의 관계", channel: "EBS Learning", seconds: 309 },
    { id: "072F7rJnzGQ", title: "중2-1수학 [1강] 유리수와 순환소수", channel: "수학 맛집", seconds: 743 },
    { id: "Nh9uVu2w-V8", title: "중2-1 01 | 유리수와 순환소수 개념부터 시험 유형까지", channel: "감자수학", seconds: 661 },
  ],
  // 순환소수를 분수로 나타내기
  "m2-repeating-decimal-to-fraction": [
    { id: "OBVXpKEL0hE", title: "[EBS 수학의 답] 순환소수의 분수 표현 - 순환소수를 분수로 나타내기", channel: "EBS Learning", seconds: 458 },
    { id: "EAgqPDyeQUg", title: "[중등인강/중2 수학] 순환소수를 분수로 나타내기 - 수박씨닷컴 장계환 선생님", channel: "비상교육 온리원 레슨", seconds: 477 },
    { id: "C5fROKTwipA", title: "중2 형누나들 !!! 순환소수를 분수로 나타내기. 이 영상으로 끝내라구", channel: "춘심이의 수학일기", seconds: 266 },
  ],
  // 지수법칙
  "m2-exponent-laws": [
    { id: "I1xUUV3lVAQ", title: "'지수법칙'을 이해하는 법칙은 바로 정승제 I 고등 수학 기초 I", channel: "EBSi", seconds: 507 },
    { id: "xlLRwzcADpQ", title: "[EBS 수학의 답] 지수의 법칙 - 지수법칙(1)", channel: "EBS Learning", seconds: 221 },
    { id: "Ug8bJWe44Jg", title: "수학2-2-1. 지수법칙", channel: "수악중독중학수학", seconds: 787 },
  ],
  // 단항식의 곱셈과 나눗셈
  "m2-monomial-operations": [
    { id: "eDo4fn1OSNo", title: "[EBS 수학의 답] 단항식의 곱셈과 나눗셈 - 단항식의 곱셈과 나눗셈", channel: "EBS Learning", seconds: 211 },
    { id: "xwFSLsRSBWk", title: "중2 형누나들!!! 단항식의 곱셈 나눗셈 혼합계산 들으러와!", channel: "춘심이의 수학일기", seconds: 266 },
    { id: "qQB8CohMrEs", title: "중2(상) 단항식의 곱셈, 나눗셈- 숫자는 숫자끼리! 문자는 문자끼리!", channel: "쪄니쌤의 수학교실", seconds: 1402 },
  ],
  // 다항식의 계산
  "m2-polynomial-operations": [
    { id: "Ru9ctTt3e5Y", title: "[EBS 수학의 답] 다항식의 계산 - 다항식의 덧셈과 뺄셈", channel: "EBS Learning", seconds: 330 },
    { id: "c3sh2zM-Les", title: "다항식의 계산 개념설명 / 중2-1 RPM", channel: "풀희수학", seconds: 524 },
    { id: "Z1adRc5Xirg", title: "이렇게 쉽게 이해될 줄은 몰랐습니다.. 다항식의 덧셈과 곱셈 I 완포자를 위한 정승제의 수학개념", channel: "EBSi", seconds: 686 },
  ],
  // 부등식과 그 성질
  "m2-inequality": [
    { id: "DgHHG_E2vto", title: "[EBS 수학의 답] 부등식의 해와 그 성질 - 부등식의 성질", channel: "EBS Learning", seconds: 351 },
    { id: "rACSiZBw5WM", title: "중2 부등식의 성질 개념 5분만에 끝내주겠다구우!!!", channel: "춘심이의 수학일기", seconds: 356 },
    { id: "cdYZnfYbrI4", title: "[중2수학] 부등식의 성질 / 일차부등식을 풀기 위한 기본 개념 익히기", channel: "해바라기 중학수학", seconds: 503 },
  ],
  // 일차부등식의 풀이와 활용
  "m2-linear-inequality": [
    { id: "uIVgfb-YTvY", title: "[EBS 수학의 답] 일차부등식 - 일차부등식의 풀이(부등식의 성질 이용)", channel: "EBS Learning", seconds: 328 },
    { id: "y1KBJswy2Qw", title: "2-1 일차부등식의 활용 (기초 없이도 들을 수 있어!)", channel: "춘심이의 수학일기", seconds: 286 },
    { id: "2fxA2Q6Qw4s", title: "일차부등식 개념설명 / 중2-1 RPM", channel: "풀희수학", seconds: 350 },
  ],
  // 미지수가 2개인 일차방정식
  "m2-two-variable-equation": [
    { id: "gCK3ePJ3Erw", title: "[EBS 수학의 답] 미지수가 2개인 연립일차방정식 - 미지수가 2개인 일차방정식", channel: "EBS Learning", seconds: 270 },
    { id: "0nBqRXxzPiI", title: "미지수가 2개인 일차방정식 개념설명 / 중2-1 RPM", channel: "풀희수학", seconds: 386 },
    { id: "UAUT83ev2Ag", title: "조조쌤 중2 수학! 미지수가 2개인 일차방정식! 개념설명입니다. 천천히 보세요~", channel: "조조쌤수학 JoJo Math", seconds: 851 },
  ],
  // 연립일차방정식의 풀이
  "m2-simultaneous-equations": [
    { id: "ZTEWH1da05I", title: "[EBS 수학의 답] 미지수가 2개인 연립일차방정식 - 연립방정식의 풀이(가감법)", channel: "EBS Learning", seconds: 544 },
    { id: "08BzLUFtSnQ", title: "[EBS 수학의 답] 미지수가 2개인 연립일차방정식 - 연립방정식의 풀이(대입법)", channel: "EBS Learning", seconds: 241 },
    { id: "VrZnF99Np2w", title: "세상에서 제일 쉬운 연립방정식 수업 I 대입법과 가감법 I 연립방정식의 풀이 I 중2 수학 I 수학 기초 I", channel: "EBSi", seconds: 952 },
  ],
  // 연립일차방정식의 활용
  "m2-simultaneous-application": [
    { id: "XSAk9dyfLIU", title: "연립일차방정식의 활용 개념설명 / 중2-1 RPM", channel: "풀희수학", seconds: 192 },
    { id: "9XvY6S3_XRI", title: "중2-1 연립방정식의 활용", channel: "춘심이의 수학일기", seconds: 747 },
    { id: "XT3FEfs7FOY", title: "[EBS 수학의 답] 연립방정식의 활용 - 연립방정식의 활용(학생 수 증감량)", channel: "EBS Learning", seconds: 473 },
  ],
  // 함수와 함숫값
  "m2-function-concept": [
    { id: "dd616-NHI18", title: "[EBS 수학의 답] 함수의 뜻 - 함수의 뜻", channel: "EBS Learning", seconds: 435 },
    { id: "ZURjhLc1qi0", title: "[중2수학] 함수 개념 총정리 ( 함수 뜻, 일차함수 뜻, 함숫값 f(x) 뜻 ) /엑셀과 수학", channel: "해바라기 중학수학", seconds: 630 },
    { id: "SviqaybbAY8", title: "중2(상) 함수와 함숫값- 개념과 문제를 한번에 정리하자!", channel: "쪄니쌤의 수학교실", seconds: 799 },
  ],
  // 일차함수와 그 그래프
  "m2-linear-function-graph": [
    { id: "p9ekzIrxQ4A", title: "[EBS 수학의 답] 일차함수와 그 그래프 - 일차함수의 그래프", channel: "EBS Learning", seconds: 269 },
    { id: "5Yo8mkqnk_w", title: "머릿 속이 환해지는 일차함수 & 일차방정식 10분 만에 끝내기 I 수학 기초 I", channel: "EBSi", seconds: 672 },
    { id: "Z1N2dxI4mt4", title: "[수학공부 - 중2 일차함수] 모르면 중학교 못 다니는 일차함수 쌩기초 총정리 (한방에 이해)", channel: "공부왕찐천재 홍진경", seconds: 987 },
  ],
  // 일차함수의 기울기
  "m2-slope": [
    { id: "M2ZoPI_ChbM", title: "[EBS 수학의 답] 일차함수와 그 그래프 - 기울기", channel: "EBS Learning", seconds: 394 },
    { id: "aJ0RXUJh_-8", title: "이걸 알아야 미적분도 편해집니다. 일차함수를 정복하기 위한 필수 조건 '기울기' 끝내기 I 수학 기초 I", channel: "EBSi", seconds: 1380 },
    { id: "5zgcifF0_Xw", title: "일차함수의 그래프의 기울기 개념설명 / 중2-1 RPM", channel: "풀희수학", seconds: 737 },
  ],
  // 일차함수의 식 구하기와 활용
  "m2-linear-function-expression": [
    { id: "TjJ9BsdKnvI", title: "[EBS 수학의 답] 일차함수의 그래프의 성질과 식 - 일차함수의 식 구하기|(기울기와 y절편을 알 때)", channel: "EBS Learning", seconds: 274 },
    { id: "obvrByZAT_Y", title: "[EBS 수학의 답] 일차함수의 그래프의 성질과 식 - 일차함수의 식 구하기(서로 다른 두 점을 알 때)", channel: "EBS Learning", seconds: 299 },
    { id: "cRaBxmFhMpI", title: "중2(상) 일차함수의 활용- 유형별 문제를 풀면서 개념과 문제풀이 끝내기!!!", channel: "쪄니쌤의 수학교실", seconds: 1242 },
  ],
  // 일차함수와 일차방정식의 관계
  "m2-linear-function-equation": [
    { id: "LKsUN9UR7os", title: "[EBS 수학의 답] 일차함수와 일차방정식 - 일차함수와 일차방정식의 관계(직선의 방정식)", channel: "EBS Learning", seconds: 296 },
    { id: "XBmO7WnGPY8", title: "일차함수와 일차방정식의 관계 개념설명 / 중2-1 RPM", channel: "풀희수학", seconds: 404 },
    { id: "rbz1TqsGeWY", title: "중2(상) 일차함수와 일차방정식의 관계", channel: "쪄니쌤의 수학교실", seconds: 1216 },
  ],
  // 연립방정식의 해와 그래프
  "m2-graph-simultaneous": [
    { id: "9UJcAVmJzag", title: "[EBS 수학의 답] 연립일차방정식의 해와 그래프 - 일차함수의 그래프와 연립일차방정식의 해", channel: "EBS Learning", seconds: 235 },
    { id: "BxI3f8Pv0SQ", title: "중2-1 연립 방정식의 해와 그래프", channel: "춘심이의 수학일기", seconds: 647 },
    { id: "Ew8OEmUCHMk", title: "[EBS 수학의 답] 연립일차방정식의 해와 그래프 - 연립방정식의 해의 개수와 그래프", channel: "EBS Learning", seconds: 361 },
  ],
  // 이등변삼각형의 성질
  "m2-isosceles-triangle": [
    { id: "ywnb4ciTQao", title: "[EBS 수학의 답] 이등변삼각형과 직각삼각형 - 이등변삼각형의 성질(1)", channel: "EBS Learning", seconds: 301 },
    { id: "QRy8fhcETMI", title: "이등변삼각형 개념설명 / 중2-2 RPM", channel: "풀희수학", seconds: 300 },
    { id: "fiAri99f_N0", title: "중2-2수학 [1강] 이등변삼각형의 성질(1) 중2수학 중간고사 기말고사", channel: "수학 맛집", seconds: 773 },
  ],
  // 직각삼각형의 합동 조건
  "m2-right-triangle-congruence": [
    { id: "n1rEHadbMtw", title: "[EBS 수학의 답] 이등변삼각형과 직각삼각형 - 직각삼각형의 합동 조건", channel: "EBS Learning", seconds: 329 },
    { id: "g40v1sr2wiA", title: "직각삼각형의 합동 조건 개념설명 / 중2-2 RPM", channel: "풀희수학", seconds: 417 },
    { id: "xSm7ISrfnHU", title: "중2(하) 직각삼각형 합동조건: RHA합동, RHS합동 완벽하게!!", channel: "쪄니쌤의 수학교실", seconds: 970 },
  ],
  // 삼각형의 외심과 내심
  "m2-circumcenter-incenter": [
    { id: "EH5vje_Wvi0", title: "중2. 삼각형의 외심 내심", channel: "춘심이의 수학일기", seconds: 552 },
    { id: "NB4Vnf8ijfQ", title: "[EBS 수학의 답] 삼각형의 외심과 내심 - 삼각형의 외심과 내심", channel: "EBS Learning", seconds: 394 },
    { id: "heUtEqpeQv8", title: "이 영상 하나로 완벽하게 끝내자 잊을만 하면 나타나서 괴롭히는 삼각형의 외심과 내심 총정리 I 수학 기초 I 수포자 탈출 I", channel: "EBSi", seconds: 1410 },
  ],
  // 평행사변형의 성질
  "m2-parallelogram": [
    { id: "oI8tMLfNsVU", title: "[EBS 수학의 답] 평행사변형 - 평행사변형의 성질 설명(1)", channel: "EBS Learning", seconds: 287 },
    { id: "RXCnnB6wH8U", title: "[EBS 수학의 답] 평행사변형 - 평행사변형이 되기 위한 조건", channel: "EBS Learning", seconds: 297 },
    { id: "LZTVYHUIwP4", title: "이 영상 하나로 끝내 드릴게 ’평행사변형‘ 완벽 정리 I 수포자 탈출 I", channel: "EBSi", seconds: 850 },
  ],
  // 여러 가지 사각형
  "m2-special-quadrilaterals": [
    { id: "-ilZc6kmsm0", title: "중2. 여러 가지 사각형 사이의 관계", channel: "춘심이의 수학일기", seconds: 360 },
    { id: "LZHoAFL_53A", title: "중등수학 2(하) 7-1 여러가지 사각형(1) 개념강의", channel: "The채움수학", seconds: 822 },
    { id: "e-WzNxKoA1g", title: "중2(하) 사각형의 성질 -직사각형, 마름모, 정사각형 쉽고 빠르게 끝내기!!", channel: "쪄니쌤의 수학교실", seconds: 1482 },
  ],
  // 도형의 닮음
  "m2-similarity": [
    { id: "9hYXR7TiupY", title: "[중2수학] 도형의 닮음 개념 정리 ; 닮음의 뜻과 닮은 도형의 성질", channel: "해바라기 중학수학", seconds: 432 },
    { id: "LaBUv9wiLWs", title: "[중등인강/중2 수학] 도형의 닮음 - 수박씨닷컴 장계환 선생님", channel: "비상교육 온리원 레슨", seconds: 754 },
    { id: "-8eFrj_tSzo", title: "[윤인한수학] 윤인한원장특강 중2-2 도형의 닮음 이해 개념설명", channel: "윤인한", seconds: 748 },
  ],
  // 삼각형의 닮음 조건
  "m2-triangle-similarity": [
    { id: "U4e4ekF-wjU", title: "[EBS 수학의 답] 삼각형의 닮음조건 - 삼각형의 닮음 조건(1)", channel: "EBS Learning", seconds: 302 },
    { id: "H_6PYcDBuDk", title: "[EBS 수학의 답] 삼각형의 닮음조건 - 삼각형의 닮음 조건(2)", channel: "EBS Learning", seconds: 328 },
    { id: "knufbjO0dKk", title: "수학2-5-2 삼각형의 닮음 조건", channel: "수악중독중학수학", seconds: 685 },
  ],
  // 평행선과 선분의 길이의 비
  "m2-parallel-line-ratio": [
    { id: "MwucyVrHL6c", title: "[EBS 수학의 답] 평행선과 선분의 길이의 비 - 삼각형에서 평행선 사이의 선분의 길이의 비", channel: "EBS Learning", seconds: 350 },
    { id: "6tq8bG5T9Bg", title: "[EBS 수학의 답] 평행선과 선분의 길이의 비 - 평행선 사이의 선분의 길이의 비", channel: "EBS Learning", seconds: 275 },
    { id: "4dekrkqlyy0", title: "[중2수학] 삼각형에서 평행선과 선분의 길이의 비 / 개념 정리와 핵심 문제 유형 파악하기", channel: "해바라기 중학수학", seconds: 726 },
  ],
  // 삼각형의 중점연결정리와 무게중심
  "m2-midpoint-centroid": [
    { id: "Tdm3uVfN1lM", title: "[EBS 수학의 답] 삼각형의 무게중심 - 삼각형에서 두 변의 중점을 연결한 선분의 성질", channel: "EBS Learning", seconds: 314 },
    { id: "m_gJhx7XUhs", title: "[EBS 수학의 답] 삼각형의 무게중심 - 삼각형의 무게중심의 성질", channel: "EBS Learning", seconds: 281 },
    { id: "BMAABmCoZTY", title: "수학2-5-4. 삼각형의 중점연결 정리", channel: "수악중독중학수학", seconds: 784 },
  ],
  // 피타고라스 정리
  "m2-pythagorean": [
    { id: "MvF6HeuUbE0", title: "중2. 피타고라스 정리", channel: "춘심이의 수학일기", seconds: 367 },
    { id: "6JgRGuT4ItE", title: "\"중요하다는 말로도 부족하다 \" 반드시 알아야 하는 '피타고라스 정의' 10분 완벽 정리 I 수포자 I", channel: "EBSi", seconds: 669 },
    { id: "HZ8gPhuwLq8", title: "중2(하) 피타고라스 정리 개념 강의 part1", channel: "쪄니쌤의 수학교실", seconds: 911 },
  ],
  // 경우의 수
  "m2-counting": [
    { id: "KJwsWKocthk", title: "중2. 사건과 경우의 수 (거기 형아, 동시성 이해 안된다규? 그럼 들어와)", channel: "춘심이의 수학일기", seconds: 385 },
    { id: "uSgiXCuz-70", title: "이제는 힘들어하지 마! 합의 법칙, 곱의 법칙 개념 때려잡기 I 경우의 수 I 정승제의 확률과 통계", channel: "EBSi", seconds: 427 },
    { id: "KJbSnbM2CUA", title: "[중등인강/중2 수학] 경우의 수 - 수박씨닷컴 장계환 선생님", channel: "비상교육 온리원 레슨", seconds: 913 },
  ],
  // 확률의 뜻
  "m2-probability": [
    { id: "QRdH45pPqwQ", title: "중2. 무조건 이해되는 확률", channel: "춘심이의 수학일기", seconds: 236 },
    { id: "-HtsNI3Jd2A", title: "확률이 너무 어려웠던 사람들, 여기 모여라 I 확률 개념 때려잡기 I 정승제의 확률과 통계", channel: "EBSi", seconds: 776 },
    { id: "uypv-hnQ0xU", title: "마꼼수의 중2 내신대비: 경우의 수와 확률", channel: "마꼼수", seconds: 921 },
  ],
  // 확률의 성질과 계산
  "m2-probability-rules": [
    { id: "A7tm9ZtBfTo", title: "[EBS 수학의 답] 확률의 뜻과 그 성질 - 확률의 기본 성질", channel: "EBS Learning", seconds: 293 },
    { id: "dFLdof1VL_s", title: "[EBS 수학의 답] 확률의 계산 - 확률의 덧셈과 곱셈", channel: "EBS Learning", seconds: 243 },
    { id: "dnyZCf55g0g", title: "특쫑 개념완성 중2-2학기 12강 확률의 계산 - (3) 확률의 덧셈과 곱셈", channel: "플레이스터디", seconds: 495 },
  ],
  // 제곱근의 뜻과 성질
  "m3-square-root": [
    { id: "aQB2I_MhF08", title: "[EBS 수학의 답] 제곱근과 그 성질 - 제곱근의 뜻", channel: "EBS Learning", seconds: 301 },
    { id: "iMSBCbCgeWs", title: "[중3수학] 제곱근의 성질! 외우지 말고 이해하라!", channel: "즐거운 수학 수업", seconds: 500 },
    { id: "OZnOYtGIbMo", title: "중3-1수학 [1강] 제곱근의 뜻과 표현", channel: "수학 맛집", seconds: 714 },
  ],
  // 무리수와 실수
  "m3-irrational-real": [
    { id: "4SqJY-XFHio", title: "[EBS 수학의 답] 무리수와 실수 - 유리수와 무리수의 구별", channel: "EBS Learning", seconds: 361 },
    { id: "sCwE26XXlJU", title: "[EBS 수학의 답] 무리수와 실수 - 무리수의 수직선 표현(1)", channel: "EBS Learning", seconds: 418 },
    { id: "n-dmilxPb8M", title: "이걸 알아두면 수포자 탈출할 수 있습니다 I 수의 체계 완벽 정리 I 중3 수학, 고1 수학 I", channel: "EBSi", seconds: 1224 },
  ],
  // 근호를 포함한 식의 곱셈과 나눗셈
  "m3-radical-mul-div": [
    { id: "0r92Yb_NPsQ", title: "[EBS 수학의 답] 제곱근의 곱셈과 나눗셈 - 제곱근의 곱셈", channel: "EBS Learning", seconds: 300 },
    { id: "qQgxdkaKKU0", title: "중3-1 11강 근호 포함한 식의 곱셈 나눗셈 분모의 유리화", channel: "한판수학", seconds: 524 },
    { id: "NSSBhwqHDpA", title: "[중등수학 개념완끝] 3. 제곱근과 실수 - ⑥ 근호를 포함한 식의 계산 part1 (개념공부)", channel: "수학공장 Math Factory", seconds: 615 },
  ],
  // 근호를 포함한 식의 덧셈과 뺄셈
  "m3-radical-add-sub": [
    { id: "Xdu14VKop18", title: "[중3수학] 제곱근의 덧셈과 뺄셈 / 근호를 포함한 식의 덧셈과 뺄셈", channel: "해바라기 중학수학", seconds: 424 },
    { id: "jNNXphWy7yM", title: "중3-1-10. 근호를 포함한 식의 덧셈과 뺄셈", channel: "방과후수학", seconds: 475 },
    { id: "YTQDOt4WtMw", title: "[중3 수학 개념정리] 1-6 제곱근의 덧셈과 뺄셈", channel: "자세한 개념설명 준매쓰", seconds: 777 },
  ],
  // 곱셈 공식
  "m3-polynomial-multiplication": [
    { id: "q6nhtyiWADs", title: "[EBS 수학의 답] 다항식의 곱셈 - 다항식과 다항식의 곱셈", channel: "EBS Learning", seconds: 289 },
    { id: "J6Om417WyTA", title: "수포자 속출하는 ‘곱셈공식’ 절대 안 까 까먹는 확실한 방법 I 수학 기초 끝내기 I", channel: "EBSi", seconds: 771 },
    { id: "6DgfccHUIME", title: "[중3수학] 그림으로 설명하는 곱셈공식 원리/ 완전제곱식 전개하기", channel: "해바라기 중학수학", seconds: 150 },
  ],
  // 인수분해의 뜻
  "m3-factorization": [
    { id: "MOfaIwK9I4A", title: "[중3수학] 인수분해란 무엇이고, 인수란 무엇인가? / 인수와 인수분해 뜻", channel: "해바라기 중학수학", seconds: 362 },
    { id: "qnex40FTawA", title: "[중3수학] 인수분해 개념 - 온리원 강원경 선생님", channel: "비상교육 온리원 레슨", seconds: 295 },
    { id: "Fgm5umQsHxM", title: "※13분 순삭※ 인수분해의 세계에 오신 걸 환영합니다 I 완포자를 위한 정승제의 수학개념", channel: "EBSi", seconds: 817 },
  ],
  // 인수분해 공식
  "m3-factorization-formulas": [
    { id: "5eMOschLQZE", title: "[EBS 수학의 답] 인수분해 공식 - 인수분해공식(1) 완전제곱식", channel: "EBS Learning", seconds: 458 },
    { id: "Y2IR8FMQgHo", title: "[중등인강/중3 수학] 인수분해와 이차방정식_인수분해-수박씨닷컴 장계환 선생님", channel: "비상교육 온리원 레슨", seconds: 415 },
    { id: "FoJcTLfhSUQ", title: "※수포자 아니어도 필수시청※ 수학을 너무 사랑하는 대한민국 1타강사의 인수분해 총정리 I 수학 기초 I", channel: "EBSi", seconds: 1031 },
  ],
  // 완전제곱식
  "m3-perfect-square": [
    { id: "ahymi71P5BU", title: "[수학의 답] 인수분해 공식(1) - 완전제곱식ㅣ중학교3학년", channel: "EBS Learning", seconds: 455 },
    { id: "Iz4G_LXR1i4", title: "완전 제곱식 개념설명 중 3-1", channel: "논리적사고", seconds: 393 },
    { id: "8BIa7iU6KB0", title: "조조쌤 중3 수학 완전제곱식 개념", channel: "조조쌤수학 JoJo Math", seconds: 838 },
  ],
  // 이차방정식과 인수분해를 이용한 풀이
  "m3-quadratic-equation": [
    { id: "fAiubBuWXfI", title: "[EBS 수학의 답] 이차방정식의 풀이 - 인수분해를 이용한 이차방정식의 풀이(1)", channel: "EBS Learning", seconds: 316 },
    { id: "JDGUeUzs4Mk", title: "[중3수학] 14. 인수분해를 이용한 이차방정식의 풀이", channel: "성운쌤과 5분수학", seconds: 265 },
    { id: "zlnMXkar5fI", title: "중등수학3(상) 12-1 인수분해를 이용한 이차방정식의 풀이 개념강의", channel: "The채움수학", seconds: 657 },
  ],
  // 제곱근과 근의 공식
  "m3-quadratic-formula": [
    { id: "C6buQsgsDhY", title: "이차방정식 근의 공식 이걸로 끝내면 됩니다 I 수학 기초 I 중3 수학 I", channel: "EBSi", seconds: 625 },
    { id: "YNbuS7kU_Tc", title: "[중등인강/중3 수학] 에이급 수학 3-1 : 이차방정식의 근의 공식 - 수박씨닷컴 장계환 선생님", channel: "비상교육 온리원 레슨", seconds: 713 },
    { id: "KzXwe7DNp1o", title: "조조쌤 중3 수학 근의공식 증명! 근의공식 원리에 대해서 배워봅시다!", channel: "조조쌤수학 JoJo Math", seconds: 1190 },
  ],
  // 이차방정식의 활용
  "m3-quadratic-application": [
    { id: "OY2z0XJb5BA", title: "[EBS 수학의 답] 이차방정식의 활용 - 이차방정식의 활용(1)-수", channel: "EBS Learning", seconds: 274 },
    { id: "bTxl1mfy1j0", title: "[EBS 수학의 답] 이차방정식의 활용 - 이차방정식의 활용(2)-쏘아 올린 물체", channel: "EBS Learning", seconds: 314 },
    { id: "72LfdV34VwY", title: "중3-1수학 [30강] 이차방정식의 활용", channel: "수학 맛집", seconds: 771 },
  ],
  // 이차함수 y=ax²의 그래프
  "m3-quadratic-function": [
    { id: "Do-uYG45MqE", title: "[EBS 수학의 답] 이차함수의 뜻 - 이차함수 y=ax2의 그래프의 성질", channel: "EBS Learning", seconds: 359 },
    { id: "-kVatEWLC5c", title: "[중3-1] 개념유형 개념편 - 이차함수 y=ax² 의 그래프", channel: "수포자 수학쌤", seconds: 688 },
    { id: "LLWucAoYLRY", title: "이걸 진작 봤으면 수포자가 안 됐을텐데..? 이차함수 한 번에 이해되는 영상 I 정승제의 수학개념", channel: "EBSi", seconds: 629 },
  ],
  // 이차함수 y=a(x−p)²+q의 그래프
  "m3-quadratic-translation": [
    { id: "2xWUhvIUFFg", title: "[EBS 수학의 답] 이차함수 y=a(x-p)²+q 의 그래프 - 이차함수 y=a(x-p)²+q 의 그래프의 평행이동", channel: "EBS Learning", seconds: 211 },
    { id: "7hV571KCEag", title: "[중3-1 개념] 18강｜이차함수 y=a(x-p)²+q의 그래프와 증가·감소", channel: "섭수학과학/수학만영어도 (김창섭T&최수영T)", seconds: 724 },
    { id: "USj_2HVUaQM", title: "(개념) 55.이차함수 y=a(x-p)^2+q의 그래프", channel: "엠블럭스(Mblox)-M", seconds: 402 },
  ],
  // 이차함수 y=ax²+bx+c의 그래프
  "m3-quadratic-general-form": [
    { id: "3BWss6t6jgQ", title: "[EBS 수학의 답] 이차함수 y=ax²+bx+c 의 그래프 - 이차함수 y=a(x-p)²+q 의 그래프의 대칭이동(깊이 생각하기)", channel: "EBS Learning", seconds: 424 },
    { id: "gJaFd2Buk6o", title: "[중3-1]이차함수와 그 그래프중 이차함수 y=ax2+bx+c의 그래프에 대한 중학수학 개념이해 설명 영상", channel: "디딤돌교육", seconds: 475 },
    { id: "LRqy9b9e5zI", title: "[EBS 수학의 답] 이차함수 y=ax²+bx+c 의 그래프 - 이차함수 y=ax²+bx+c 의 그래프의 성질", channel: "EBS Learning", seconds: 335 },
  ],
  // 삼각비의 뜻
  "m3-trig-ratio": [
    { id: "fhcbXIkIksw", title: "[EBS 수학의 답] 삼각비 - 삼각비의 뜻", channel: "EBS Learning", seconds: 320 },
    { id: "4-76jesTq2I", title: "수많은 의미가 생략된 '삼각비' 10분 완벽 요약 I 수포자 명의 I", channel: "EBSi", seconds: 603 },
    { id: "wo0xp7tsZ0Y", title: "[중3수학] 삼각비 기초 개념 확실히 잡고, 수포자 탈출하자! / 사인, 코사인, 탄젠트 의미", channel: "해바라기 중학수학", seconds: 608 },
  ],
  // 특수한 각의 삼각비
  "m3-trig-special-angles": [
    { id: "wBela6QTpDg", title: "[EBS 수학의 답] 삼각비 - 30,45,60도의 삼각비의 값", channel: "EBS Learning", seconds: 316 },
    { id: "Gyl-7WSKWFQ", title: "[중3수학] 특수각의 삼각비 구하기 ( 30도, 45도, 60도 삼각비의 값 개념과 원리)", channel: "해바라기 중학수학", seconds: 339 },
    { id: "lOjrJnwPFr0", title: "[중3 수학 개념정리] 5-2 특수한 각의 삼각비", channel: "자세한 개념설명 준매쓰", seconds: 750 },
  ],
  // 예각의 삼각비와 삼각비의 표
  "m3-trig-table": [
    { id: "ub-Dp14t0lY", title: "[EBS 수학의 답] 삼각비 - 예각의 삼각비의 값", channel: "EBS Learning", seconds: 309 },
    { id: "IscJn6CEy7w", title: "[중3수학] 예각의 삼각비의 값, 사분원을 이용하는 이유와 원리 / 일반각의 삼각비 표", channel: "해바라기 중학수학", seconds: 426 },
    { id: "eefJOJ6N7Hk", title: "[중3 수학 개념정리] 5-3 예각의 삼각비의 값", channel: "자세한 개념설명 준매쓰", seconds: 772 },
  ],
  // 삼각비의 활용
  "m3-trig-application": [
    { id: "I-Y4W5JpEsA", title: "수학3-4-4. 삼각비의 활용 - 길이 구하기", channel: "수악중독중학수학", seconds: 562 },
    { id: "irMHQ9Dzl9U", title: "[EBS 수학의 답] 삼각비의 활용 - 일반삼각형의 높이", channel: "EBS Learning", seconds: 257 },
    { id: "6rCKfMBEZVo", title: "[중등인강/중3 수학] 삼각비의 활용_길이 구하기 - 수박씨닷컴 장계환 선생님", channel: "비상교육 온리원 레슨", seconds: 629 },
  ],
  // 원과 현
  "m3-chord-properties": [
    { id: "9TKS_1z32_8", title: "[EBS 수학의 답] 원과 직선 - 원의 중심과 현의 수직이등분선", channel: "EBS Learning", seconds: 251 },
    { id: "pYcEp4s9C9s", title: "[중3수학] 원의 중심과 현의 수직이등분선 사이의 관계 증명 / 원의 현에 관한 성질", channel: "해바라기 중학수학", seconds: 701 },
    { id: "LsqxvdEQeyE", title: "수학3-5-1. 원의 중심과 현의 수직이등분선 사이의 관계", channel: "수악중독중학수학", seconds: 758 },
  ],
  // 원의 접선
  "m3-tangent-line": [
    { id: "WptJzNM07Qs", title: "[EBS 수학의 답] 원과 직선 - 원의 접선의 성질", channel: "EBS Learning", seconds: 233 },
    { id: "0VELOiGEAxQ", title: "14. 원의 접선의 성질", channel: "엠블럭스-모의고사", seconds: 609 },
    { id: "blXSMMZ9Sak", title: "원의 성질 9분만에 총정리 | 중학교 도형 3탄", channel: "설레는 수학", seconds: 553 },
  ],
  // 원주각의 성질과 활용
  "m3-inscribed-angle": [
    { id: "swnkGgMJzxk", title: "[중3수학] 원주각과 중심각의 크기 사이의 관계 / 원주각의 성질 증명", channel: "해바라기 중학수학", seconds: 547 },
    { id: "blXSMMZ9Sak", title: "원의 성질 9분만에 총정리 | 중학교 도형 3탄", channel: "설레는 수학", seconds: 553 },
    { id: "CBJZY7ww4jE", title: "[원주각] 원주각, 원주각의 여러 성질, 원의 접선과 현이 이루는 각 개념 정리", channel: "진정성", seconds: 1087 },
  ],
  // 산포도와 표준편차
  "m3-dispersion": [
    { id: "tCz6g8yA_6U", title: "[EBS 수학의 답] 산포도 - 분산과 표준편차", channel: "EBS Learning", seconds: 402 },
    { id: "naJQNDMbViY", title: "별 걸 다 가르쳐주는 생선님의 친절한 설명! 분산, 표준편차 구하는 방법 I 산포도 개념 때려잡기 I 정승제의 확률과 통계", channel: "EBSi", seconds: 735 },
    { id: "ybixIbAJZ3g", title: "중등수학3(하) 13-1 산포도와 표준편차 개념강의", channel: "The채움수학", seconds: 753 },
  ],
  // 상자그림
  "m3-box-plot": [
    { id: "aBCC0lgPoy0", title: "상자그림 쉽게 이해하기 | 사분위수를 한눈에! 자료의 비교를 한번에!", channel: "매쓰캔버스", seconds: 193 },
    { id: "vCgL7KHOUhE", title: "22개정 중3에서 처음 배우는 '상자그림' 이해하기!", channel: "연떠", seconds: 667 },
    { id: "kFYcPGxUT8c", title: "중3-2수학 [신규] 상자그림", channel: "수학 맛집", seconds: 961 },
  ],
  // 산점도와 상관관계
  "m3-scatter-correlation": [
    { id: "FcWDuhb6hN4", title: "[이유있는수학] 중 3학년 2학기_개념1, 2 산점도, 상관관계", channel: "YBM쏠루션수학", seconds: 227 },
    { id: "D2Giw26bDOQ", title: "수학3-6-3. 상관관계", channel: "수악중독중학수학", seconds: 897 },
    { id: "gkmg7tvUxIw", title: "특쫑 개념완성 중3-2학기 12강 상관관계 - (1)_산점도", channel: "플레이스터디", seconds: 598 },
  ],
  // 다항식의 연산
  "h1-polynomial-operations": [
    { id: "0gSEOaoHMsY", title: "다항식의 덧셈과 곱셈 I 정승제의 고1 수학 개념 끝장내기 I 고1을 위한 개념강의", channel: "EBSi", seconds: 702 },
    { id: "-tw1ZqHNMwA", title: "2025 [고1 공통수학1] [ 개념원리 ] 1강 다항식의 덧셈, 뺄셈, 곱셈", channel: "최주현", seconds: 1611 },
    { id: "Sg6OPqE_vmo", title: "공통수학1 | 다항식의 연산 개념", channel: "수학 레코드룸", seconds: 2034 },
  ],
  // 항등식과 나머지정리
  "h1-remainder-theorem": [
    { id: "Ybly4nNFJk8", title: "나눗셈 나오면 항등식, 나눗셈 나오면 항등식, 나눗셈 나오면 항등식 I 항등식 활용 & 나머지정리 완벽 정리 I 중3 수학, 고1 수학 I", channel: "EBSi", seconds: 934 },
    { id: "2nzz2KPOhlA", title: "나머지정리와 인수정리", channel: "수악중독", seconds: 828 },
    { id: "I-VMF-A0EIo", title: "06강. 나머지정리와 인수정리", channel: "EBSi임재석쌤", seconds: 914 },
  ],
  // 인수정리와 고차식의 인수분해
  "h1-factor-higher": [
    { id: "2FK8cyjXvKU", title: "딱 15분만 투자하면 완벽하게 이해되는 인수정리와 조립제법 I 수학 기초 I", channel: "EBSi", seconds: 874 },
    { id: "IoFiQeehfXY", title: "17. 고차식의 인수분해 - 개념정리", channel: "수악중독", seconds: 1238 },
    { id: "8WBzNLPUBsQ", title: "[인수정리를 이용한 고차식의 인수분해/고1]개념원리 개정판", channel: "STEM_EDU", seconds: 928 },
  ],
  // 복소수와 그 연산
  "h1-complex-number": [
    { id: "LaBKMhhiLWE", title: "복소수를 가장 빨리 이해하는 지름길, 정승제 I 중3 수학, 고1 수학 I", channel: "EBSi", seconds: 814 },
    { id: "64na7eNDOis", title: "9강. 복소수의 뜻과 사칙연산", channel: "EBSi임재석쌤", seconds: 1325 },
    { id: "tho1_YOetM0", title: "(공통수학1) 복소수 [개념강의 part1] - 쉽고 빠르지만 빈틈없이 개념 완벽정리!!!", channel: "쪄니쌤의 수학교실", seconds: 1662 },
  ],
  // 이차방정식의 판별식
  "h1-discriminant": [
    { id: "lW_82q02ju0", title: "2022개정 고1 공통수학 이차방정식의 판별식", channel: "쟁쌤", seconds: 398 },
    { id: "S_vGEj5vfZs", title: "공통수학1 개념강의11/ 이차방정식의 판별식", channel: "친절한 변쌤", seconds: 689 },
    { id: "VzlQRnNpV_w", title: "11강. 이차방정식의 풀이와 판별식", channel: "EBSi임재석쌤", seconds: 886 },
  ],
  // 근과 계수의 관계
  "h1-roots-coefficients": [
    { id: "v8OTdbhKAB8", title: "[공통수학1][LV 1] 22강. 이차방정식_근과 계수의 관계", channel: "사오수학", seconds: 666 },
    { id: "-Pd0pXnr-ns", title: "12강. 이차방정식의 근과 계수의 관계", channel: "EBSi임재석쌤", seconds: 864 },
    { id: "r8QAEoKe2cs", title: "이차방정식 근과 계수와의 관계", channel: "수악중독", seconds: 972 },
  ],
  // 이차방정식과 이차함수
  "h1-quadratic-eq-function": [
    { id: "y19oSVx5H5Q", title: "[공통수학1] 24강 이차방정식과 이차함수", channel: "수학 맛집", seconds: 894 },
    { id: "O5QluO40pOE", title: "고1 수학 이차방정식과 이차함수 쌩기초부터 심화 개념까지 빠르게 끝내기!", channel: "설레는 수학", seconds: 1541 },
    { id: "mGRKdSdlnts", title: "2025 [고1 공통수학1] [ 개념원리 ] 16강 이차방정식과 이차함수의 관계", channel: "최주현", seconds: 1401 },
  ],
  // 이차함수의 최대·최소
  "h1-quadratic-max-min": [
    { id: "iNmgDEvOR6M", title: "이차함수의 최대와 최소", channel: "수악중독", seconds: 714 },
    { id: "zVOEk-8M8oI", title: "15강. 이차함수의 최대최소", channel: "EBSi임재석쌤", seconds: 827 },
    { id: "pbLkEr3XzoY", title: "[공통수학1] 25강 이차함수의 최대최소(1)", channel: "수학 맛집", seconds: 907 },
  ],
  // 여러 가지 방정식
  "h1-higher-degree-equation": [
    { id: "85ZOqivCASk", title: "[공통수학1][LV 1] 26강. 여러가지 방정식_삼차방정식과 사차방정식", channel: "사오수학", seconds: 338 },
    { id: "pokcCWzjXsc", title: "공통수학1 개념강의17/ 삼차방정식과 사차방정식", channel: "친절한 변쌤", seconds: 747 },
    { id: "d2ydr9Hwplo", title: "16강. 삼차, 사차방정식의 풀이", channel: "EBSi임재석쌤", seconds: 942 },
  ],
  // 연립일차부등식
  "h1-linear-inequality-system": [
    { id: "GoZ2P7KEDyw", title: "[2025] 공통수학1 28강_연립일차부등식", channel: "메이저수학학원", seconds: 302 },
    { id: "YUOpYHoNVlo", title: "20강. 연립일차부등식", channel: "EBSi임재석쌤", seconds: 1101 },
    { id: "7WraRnmAGD0", title: "고1(공통수학1) / 여러가지부등식- 연립 일차부등식 / 풍산자(183-187p.) / 개념설명", channel: "최강학원", seconds: 623 },
  ],
  // 이차부등식
  "h1-quadratic-inequality": [
    { id: "HDsiH-B5qEI", title: "[공통수학1][LV 1] 31강. 이차부등식_이차부등식(1)", channel: "사오수학", seconds: 523 },
    { id: "NpSMStUcInU", title: "70. 이차부등식의 풀이법 - 개념정리", channel: "수악중독", seconds: 1366 },
    { id: "pTYS-3BhmkE", title: "[공통수학1] 39강 이차부등식", channel: "수학 맛집", seconds: 1244 },
  ],
  // 합의 법칙과 곱의 법칙
  "h1-sum-product-rule": [
    { id: "FaraziuiIms", title: "경우의 수 : 합의 법칙과 곱의 법칙 (언제 더하고 언제 곱하나)", channel: "김재하수학", seconds: 368 },
    { id: "uSgiXCuz-70", title: "이제는 힘들어하지 마! 합의 법칙, 곱의 법칙 개념 때려잡기 I 경우의 수 I 정승제의 확률과 통계", channel: "EBSi", seconds: 427 },
    { id: "BKTVNLoSIzY", title: "[공통수학1][LV 1] 33강. 경우의 수_합의 법칙과 곱의 법칙(1)", channel: "사오수학", seconds: 585 },
  ],
  // 순열
  "h1-permutation": [
    { id: "pdCeQ4Kib1I", title: "이름 그대로 이해하면 됩니다! n개 중에서 r개를 뽑아 줄 세우기 I 순열(Permutation)의 뜻 I 정승제의 수학개념", channel: "EBSi", seconds: 388 },
    { id: "Pz6qaAAFkIY", title: "수능 끝나도 안 까먹는 순열 조합 개념", channel: "N린이 수리능력", seconds: 248 },
    { id: "823hW48Y_9U", title: "7. 순열 - 개념정리", channel: "수악중독", seconds: 1264 },
  ],
  // 조합
  "h1-combination": [
    { id: "GXGVGsZPt6o", title: "[공통수학1][LV 1] 38강. 조합_조합 기본", channel: "사오수학", seconds: 487 },
    { id: "8aJzzwzByLc", title: "조합 개념 쉽게 이해하기 /고등학교 / 확률과 통계", channel: "classlive", seconds: 454 },
    { id: "DZs5JR2DLgc", title: "피자 토핑을 선택하는 방법의 수! 파인애플 피자를 사랑하는 생선님이 알려주는 '조합'의 개념 I 정승제의 확률과 통계", channel: "EBSi", seconds: 1327 },
  ],
  // 행렬과 그 덧셈·뺄셈·실수배
  "h1-matrix": [
    { id: "40HPovECX_Q", title: "[공통수학1][LV 1] 43강. 행렬의 연산_덧셈, 뺄셈, 실수배", channel: "사오수학", seconds: 416 },
    { id: "li6osFdQdMo", title: "고1 행렬 전체 빠르게 끝내기", channel: "설레는 수학", seconds: 1075 },
    { id: "hOlBbEqXXFQ", title: "[공통수학1] 51강 행렬의 덧셈, 뺄셈, 실수배", channel: "수학 맛집", seconds: 730 },
  ],
  // 행렬의 곱셈
  "h1-matrix-multiplication": [
    { id: "d4-PeaVcy14", title: "[공통수학1][LV 1] 44강. 행렬의 연산_곱셈", channel: "사오수학", seconds: 735 },
    { id: "rwVpRGVdgZU", title: "[15-2강] 공통수학1 행렬 - 행렬의 곱셈 [개념 끝내기]", channel: "수행: 수학을 향한 긴 행진", seconds: 745 },
    { id: "RYRAheRiugI", title: "[공통수학1] 52강 행렬의 곱셈", channel: "수학 맛집", seconds: 1075 },
  ],
  // 두 점 사이의 거리
  "h1-distance-points": [
    { id: "KS-9kXVfTek", title: "1강. 두 점 사이의 거리", channel: "EBSi임재석쌤", seconds: 577 },
    { id: "W_ANpMQY6hI", title: "공통수학2 개념강의 두 점사이의 거리", channel: "친절한 변쌤", seconds: 497 },
    { id: "_K4YH6c0GRk", title: "문과? 너무 중요해! 이과? 너무 중요해!! 수능 수학을 위해 반드시 알아야 하는 것 | 두 점 사이의 거리 완벽 정리 | 고1수학 | 수포자", channel: "EBSi", seconds: 1072 },
  ],
  // 선분의 내분점
  "h1-section-point": [
    { id: "Dxc4mTe-CaQ", title: "2강. 선분의 내분점", channel: "EBSi임재석쌤", seconds: 1283 },
    { id: "mmcN7fOXOjA", title: "내분점과 외분점", channel: "수악중독", seconds: 883 },
    { id: "7TDzoPhltjM", title: "이래도 이해 안된다고? 실내! 실외! 간단하게 완벽하게 ‘내분점과 외분점’ 이해하기 I 정승제의 수학개념", channel: "EBSi", seconds: 513 },
  ],
  // 직선의 방정식
  "h1-line-equation": [
    { id: "CaVQZmn8-GI", title: "직선의 방정식(1) I 정승제의 고1 수학 개념 끝장내기 I 고1을 위한 개념강의", channel: "EBSi", seconds: 842 },
    { id: "JcYPJGEQYVE", title: "고1 직선의 방정식 기초부터 점과 직선의 거리까지 빠르게 끝내기!", channel: "설레는 수학", seconds: 655 },
    { id: "OaGiySk7x9Q", title: "87. 직선의 방정식 - 개념정리1", channel: "수악중독", seconds: 1254 },
  ],
  // 두 직선의 평행과 수직
  "h1-parallel-perpendicular": [
    { id: "FqT2L_NAdTk", title: "4강. 두 직선의 위치 관계", channel: "EBSi임재석쌤", seconds: 561 },
    { id: "FGeR51VYfdY", title: "고 3때까지 계속 나옵니다 두 직선이 수직일 조건 10분 정리 | 고1수학 | 수포자", channel: "EBSi", seconds: 749 },
    { id: "h4HGgI24Dxo", title: "[공통수학2] 개념유형 개념편 - 두 직선이 평행 또는 수직일 조건", channel: "수포자 수학쌤", seconds: 212 },
  ],
  // 점과 직선 사이의 거리
  "h1-point-line-distance": [
    { id: "q6VYfB4Ic5Q", title: "[공통수학2][LV 1] 5강. 점과 직선 사이의 거리_점과 직선 사이의 거리(1)", channel: "사오수학", seconds: 456 },
    { id: "p_QFWpLDdrM", title: "[고1 수학] 점과 직선 사이 거리, 10일까 2일까? 거리 공식은 어떻게 유도될까 | 이야기로 푸는 수학", channel: "DMerge 교육 콘텐츠 | 중·고등 수학", seconds: 287 },
    { id: "V8VM-9prMMs", title: "6강. 점과 직선사이의 거리", channel: "EBSi임재석쌤", seconds: 859 },
  ],
  // 원의 방정식
  "h1-circle-equation": [
    { id: "DL69uGuAGNo", title: "원의 방정식(1) I 정승제의 고1 수학 개념 끝장내기 I 고1을 위한 개념강의", channel: "EBSi", seconds: 701 },
    { id: "KBHODUOIjlg", title: "원의 방정식 13분 끝내기", channel: "설레는 수학", seconds: 795 },
    { id: "Hz3_Cqb0yr8", title: "원의 방정식", channel: "수악중독", seconds: 720 },
  ],
  // 원과 직선의 위치 관계
  "h1-circle-line": [
    { id: "Rf6yYOeSiF0", title: "9강. 원과 직선의 위치 관계", channel: "EBSi임재석쌤", seconds: 707 },
    { id: "job6igL9BEs", title: "원과 직선의 위치 관계", channel: "수악중독", seconds: 805 },
    { id: "pLYpDsYehx4", title: "공통수학2_12 원과 직선의 위치관계", channel: "수학생각 [MaThink]", seconds: 1055 },
  ],
  // 평행이동과 대칭이동
  "h1-figure-transform": [
    { id: "w0JGma8QHAI", title: "평행이동과 대칭이동 10분만에 완벽 정리", channel: "설레는 수학", seconds: 597 },
    { id: "Gx_Gj-2S0w4", title: "[고1-2 공통수학2] [기초개념] 4단원 도형의 이동(평행이동/대칭이동)", channel: "ssimjm(PerfectMath)", seconds: 628 },
    { id: "gj_akY8Vgh4", title: "평행이동 설명하다가 분필 내동댕이 친 생선님 | 평행이동 완벽 요약 | 고1수학 | 수포자", channel: "EBSi", seconds: 1158 },
  ],
  // 집합의 뜻과 포함 관계
  "h1-set": [
    { id: "ywqaILxYSlM", title: "집합 I 정승제의 고1 수학 개념 끝장내기 I 고1을 위한 개념강의", channel: "EBSi", seconds: 374 },
    { id: "panPPL6DA58", title: "14강. 집합의 뜻과 표현", channel: "EBSi임재석쌤", seconds: 799 },
    { id: "sYhz1xFl8t8", title: "공통수학2 5.집합의 뜻과 포함 관계", channel: "수학은 밥이다", seconds: 721 },
  ],
  // 집합의 연산
  "h1-set-operations": [
    { id: "jKU7Y7YEYpA", title: "집합의 연산", channel: "수악중독", seconds: 826 },
    { id: "p7HRkkinjqc", title: "집합의 연산법칙 I 정승제의 고1 수학 개념 끝장내기 I 고1을 위한 개념강의", channel: "EBSi", seconds: 679 },
    { id: "NUu4qR2uSg4", title: "17강. 집합의 연산", channel: "EBSi임재석쌤", seconds: 1184 },
  ],
  // 명제와 조건
  "h1-proposition": [
    { id: "CAELhaidiKk", title: "명제, 조건 p→q I 정승제의 고1 수학 개념 끝장내기 I 고1을 위한 개념강의", channel: "EBSi", seconds: 693 },
    { id: "Ia0f4FDidfg", title: "20강. 명제와 진리집합", channel: "EBSi임재석쌤", seconds: 898 },
    { id: "J6eqK-pakyI", title: "명제와 조건", channel: "수악중독", seconds: 1538 },
  ],
  // 명제의 역과 대우, 필요조건과 충분조건
  "h1-necessary-sufficient": [
    { id: "53OD_C7gKYg", title: "23강. 충분조건과 필요조건", channel: "EBSi임재석쌤", seconds: 705 },
    { id: "115M82-lxtg", title: "필요조건 충분조건 I 정승제의 고1 수학 개념 끝장내기 I 고1을 위한 개념강의", channel: "EBSi", seconds: 1165 },
    { id: "zjZCmBjwI70", title: "[명제] 명제의 역과 대우, 충분조건과 필요조건 개념 정리", channel: "진정성", seconds: 1230 },
  ],
  // 명제의 증명과 절대부등식
  "h1-proof": [
    { id: "tnmFGRZjKw4", title: "24강. 절대부등식", channel: "EBSi임재석쌤", seconds: 785 },
    { id: "_nbVCHWbR5M", title: "절대부등식│01.명제의 증명│마플교과서 공통수학2│공개강의", channel: "제트매쓰수학학원", seconds: 1279 },
    { id: "2dI6uMcH5l8", title: "고1 수학 명제 쌩기초부터 산술기하평균 부등식까지 끝내기!", channel: "설레는 수학", seconds: 1702 },
  ],
  // 함수와 일대일대응
  "h1-function": [
    { id: "g3nWV-VBsXc", title: "[고1 공통수학2] 함수 기본 완벽 정리 | 카이스트터치수학", channel: "카이스트터치수학", seconds: 388 },
    { id: "Nx8gQVrwVH4", title: "[함수개념] 일대일함수/일대일대응/상수함수/항등함수", channel: "classlive", seconds: 655 },
    { id: "-HcCNLQvLJ4", title: "'남자 하나에 여자 하나' 일대일함수는 아무리 깻잎을 잡아줘도 갈등이 없는 관계야 I 일대일함수의 조건 I 정승제의 수학개념", channel: "EBSi", seconds: 917 },
  ],
  // 합성함수
  "h1-composite-function": [
    { id: "3UntpE6POwM", title: "(핵중요 개념)\"합성함수\" 뜻 제대로 모르고 풀지 마세요~", channel: "서울대소자쌤", seconds: 301 },
    { id: "lGldIqSlyL4", title: "27강. 합성함수", channel: "EBSi임재석쌤", seconds: 1019 },
    { id: "5Y8nTLtnLrM", title: "합성함수", channel: "수악중독", seconds: 631 },
  ],
  // 역함수
  "h1-inverse-function": [
    { id: "PZFnPJ7sGKU", title: "역함수 성질 9개 6분만에 끝내기", channel: "설레는 수학", seconds: 381 },
    { id: "AfsTUdUfLKQ", title: "\"이거 너무 중요한거야\" 역함수의 뜻, 역함수의 전제조건, 역함수 구하는 방법 오늘 한 방에 다 이해하고 가자 I 역함수 I 정승제의 수학개념", channel: "EBSi", seconds: 939 },
    { id: "yUJRmCkqR3M", title: "역함수", channel: "수악중독", seconds: 815 },
  ],
  // 유리식과 유리함수
  "h1-rational-function": [
    { id: "2HHZ-b2hmFI", title: "잘 들어 두자 '유리함수'와 '무리함수'의 뜻 완벽하게 이해하기 I 정승제의 수학개념", channel: "EBSi", seconds: 542 },
    { id: "4wfD9WuApcE", title: "29강. 유리함수(1)", channel: "EBSi임재석쌤", seconds: 1116 },
    { id: "2aWHRLPyB2k", title: "유리식 기초", channel: "수악중독", seconds: 725 },
  ],
  // 무리식과 무리함수
  "h1-irrational-function": [
    { id: "4UOmhBPOJLA", title: "[함수개념] 무리함수란? 무리함수 그래프그리기", channel: "classlive", seconds: 433 },
    { id: "GUvGE1RNBxI", title: "31강. 무리함수(1)", channel: "EBSi임재석쌤", seconds: 768 },
    { id: "YXSnuh8MMvA", title: "무리함수와 무리함수의 그래프", channel: "수악중독", seconds: 1022 },
  ],
  // 거듭제곱근
  "h2-nth-root": [
    { id: "owFh9XQmvds", title: "거듭제곱근의 성질 / 원패턴으로 모두 풀어내는 방법 / 8분만에 이해시켜드리겠습니다", channel: "혜기쌤의 자기주도수학", seconds: 532 },
    { id: "Am8Gd5xwuDY", title: "거듭제곱근", channel: "수악중독", seconds: 1074 },
    { id: "EWJixceVI74", title: "대수(수1) 거듭제곱근 개념정리", channel: "양 수학", seconds: 1069 },
  ],
  // 지수의 확장
  "h2-rational-exponent": [
    { id: "ZblorHbGRhY", title: "[대수] 지수의 확장과 지수법칙 (0·음의 정수·유리수·실수 지수) | 지수함수와 로그함수 · 개념 04", channel: "유레카 윤중일", seconds: 802 },
    { id: "TnedJcStf0E", title: "[대수] 1강 지수 (4) 지수의 확장 [개념정리,필수예제4-5]", channel: "꽃게선생", seconds: 962 },
    { id: "bISrv4EMt-M", title: "[고2수학] 지수의 확장 증명 / 지수법칙 개념 총정리", channel: "해바라기 고등수학", seconds: 1750 },
  ],
  // 로그의 뜻과 성질
  "h2-logarithm": [
    { id: "qkL--ptqtoE", title: "EBS[수학] 수학I - 로그가 무엇인가요?", channel: "EBSi", seconds: 400 },
    { id: "rsru0d1eqHk", title: "로그개념 7가지 총정리", channel: "수학은 밥이다", seconds: 489 },
    { id: "3AqYJSxXN_Q", title: "고2 수학1(비상) - 05. 로그의 뜻과 성질", channel: "지혜로운수학생활", seconds: 606 },
  ],
  // 지수함수와 그 그래프
  "h2-exponential-function": [
    { id: "9WkuRqyTUHA", title: "지수함수 그래프 그리기 / ‘10초’ 안에 그려내는 원리, 방법", channel: "혜기쌤의 자기주도수학", seconds: 363 },
    { id: "FBAgxbQ931Y", title: "지수함수 & 지수함수의 그래프", channel: "수악중독", seconds: 825 },
    { id: "8tQKdCLu4wg", title: "[대수] 4강 지수함수와 로그함수 (1) 지수함수의 그래프의 이해 [개념 정리, 필수예제 1] (지수함수 개념정리, 점근선이란, a값의 변화에 따른 그래프의 변화 비교 분석)", channel: "꽃게선생", seconds: 885 },
  ],
  // 로그함수와 그 그래프
  "h2-log-function": [
    { id: "qhxx9PDlZkU", title: "EBS[수학] 수학I - 로그함수의 그래프의 특징은 무엇인가요?", channel: "EBSi", seconds: 485 },
    { id: "I_H04p9HHcI", title: "로그함수의 그래프", channel: "수악중독", seconds: 571 },
    { id: "KpqWihs8MAQ", title: "[수Ⅰ][LV 1] 10강. 로그함수_로그함수의 그래프", channel: "사오수학", seconds: 609 },
  ],
  // 지수·로그 방정식과 부등식
  "h2-exp-log-equation": [
    { id: "NGqJqlviwWw", title: "지수로그 방정식과 부등식 [개념요약]", channel: "셀프수학", seconds: 648 },
    { id: "qs0OT9EVK0E", title: "지수방정식", channel: "수악중독", seconds: 1007 },
    { id: "xCO5aJ4EE9U", title: "EBS [수학영역] 수학 I - 로그방정식과 부등식을 정리하면?", channel: "EBSi", seconds: 551 },
  ],
  // 일반각과 호도법
  "h2-radian": [
    { id: "VaCqPlCJ80w", title: "[대수] 일반각과 호도법 완벽 정리 | 카이스트터치수학", channel: "카이스트터치수학", seconds: 463 },
    { id: "EZRjxCTthpQ", title: "[수Ⅰ][LV 1] 12강. 삼각함수_일반각과 호도법", channel: "사오수학", seconds: 665 },
    { id: "rlxeos3OVE8", title: "대수 [개념] 일반각과 호도법", channel: "열음수학", seconds: 420 },
  ],
  // 삼각함수의 뜻과 관계
  "h2-trig-function": [
    { id: "isjtAfvyUrE", title: "이 영상만 보면 '삼각함수' 기본 이해함", channel: "수학하는 땅우", seconds: 485 },
    { id: "DTKyrAyLWb8", title: "삼각비부터 삼각함수까지 제대로 정리해드립니다 | sin(사인), cos(코사인), tan(탄젠트) | 호도법", channel: "매쓰의 본질", seconds: 979 },
    { id: "8rtkeAzvpYE", title: "삼각함수", channel: "수악중독", seconds: 1351 },
  ],
  // 삼각함수의 그래프
  "h2-trig-graph": [
    { id: "n8dsNx3GSI8", title: "삼각함수의 그래프", channel: "수악중독", seconds: 1100 },
    { id: "xByISMEy6sU", title: "[대수] 8강 삼각함수의 그래프 (2) y=cos x 그래프 개념 정리 (y=cos x 그래프 그리는 법) [개념 정리만]", channel: "꽃게선생", seconds: 468 },
    { id: "kAf7NoaZzL0", title: "개념원리 대수 p156 삼각함수의 그래프 개념설명(1)", channel: "김신수학 연구소", seconds: 1199 },
  ],
  // 사인법칙과 코사인법칙
  "h2-sine-cosine-law": [
    { id: "6fAXz6s1SUA", title: "[대수] 사인법칙과 코사인법칙 | 기본개념", channel: "메가스터디러셀 태인 taeinmath", seconds: 673 },
    { id: "_Cxa14J3_6o", title: "사인법칙", channel: "수악중독", seconds: 828 },
    { id: "c6H0redLtLg", title: "코사인법칙. 처음 배우는 학생들에게", channel: "김재하수학", seconds: 845 },
  ],
  // 수열과 등차수열
  "h2-arithmetic-sequence": [
    { id: "64VE56E5CYo", title: "EBS [수학영역] 수학 I - 등차수열이란?", channel: "EBSi", seconds: 847 },
    { id: "YTbA04_6l24", title: "수열이 이렇게 쉬운 거였어? 수1 등차수열 개념 (스듀 김소이T )", channel: "서울대소자쌤", seconds: 1231 },
    { id: "27tEls4Kdwk", title: "수열 바로 이해하기", channel: "김재하수학", seconds: 602 },
  ],
  // 등비수열
  "h2-geometric-sequence": [
    { id: "xfg0SLvzPtk", title: "EBS [수학영역] 수학 I - 등비수열이란?", channel: "EBSi", seconds: 401 },
    { id: "wFwQCYN9mcU", title: "등비수열, 이 영상 하나로 끝내세요.", channel: "사오수학", seconds: 324 },
    { id: "-x4DBQJXM94", title: "[깨봉직강 3편]초등학생도 이렇게 배우면 등비수열 공식없이 5초만에 끝!", channel: "인공지능수학 깨봉", seconds: 989 },
  ],
  // 합의 기호 Σ와 여러 가지 수열의 합
  "h2-sigma": [
    { id: "RhTUUQpkGJE", title: "EBS [수학영역] 수학 I - 합의 기호 시그마란?", channel: "EBSi", seconds: 538 },
    { id: "65SS6OvvzhU", title: "[수Ⅰ][LV 1] 33강. 수열의 합_수열의 합 기본", channel: "사오수학", seconds: 611 },
    { id: "4Em69YPgXfo", title: "90. 합의 기호 시그마 - 개념정리 & 기본문제", channel: "수악중독", seconds: 1042 },
  ],
  // 수열의 귀납적 정의와 수학적 귀납법
  "h2-induction": [
    { id: "-PgCr081_r0", title: "[수Ⅰ][LV 1] 36강. 수학적 귀납법_수열의 귀납적 정의", channel: "사오수학", seconds: 362 },
    { id: "fRiuMn6_fBA", title: "수학적 귀납법", channel: "수악중독", seconds: 831 },
    { id: "sBIF7TqU6AE", title: "[수Ⅰ][LV 1] 38강. 수학적 귀납법_수학적 귀납법", channel: "사오수학", seconds: 876 },
  ],
  // 함수의 극한과 그 성질
  "h2-function-limit": [
    { id: "hlRLsi5jseg", title: "함수의 극한(기본개념)", channel: "사오수학", seconds: 616 },
    { id: "SqsoqD4i3Mk", title: "[미적분1] 1강 함수의 극한 (1) 함수의 극한과 수렴 개념 정리 [개념정리]", channel: "꽃게선생", seconds: 887 },
    { id: "U9zVOt5TVwg", title: "수2 함수의 극한 23분 개념완성", channel: "매스디오 MATHDIO", seconds: 1421 },
  ],
  // 함수의 연속
  "h2-continuity": [
    { id: "tSSWWUDQmjA", title: "[미적분1] 함수의 연속의 정의 (기본 개념)", channel: "수학강사 유승완", seconds: 657 },
    { id: "rvXNRSyZVLQ", title: "함수의 연속기본개념", channel: "사오수학", seconds: 654 },
    { id: "opvaSn7fTXw", title: "고등 자이스토리/수학2/함수의 연속 개념강의", channel: "자이스토리", seconds: 1412 },
  ],
  // 평균변화율
  "h2-average-rate": [
    { id: "p440T-E3C1Q", title: "미적분1 0201 평균변화율 개념강의", channel: "지훈쌤의 가높수학", seconds: 406 },
    { id: "2Ne7Dcj9LrI", title: "EBS[수학] 미적분과 통계 기본 - 평균변화율이 무엇인가요?", channel: "EBSi", seconds: 334 },
    { id: "X-pED5e93Do", title: "[수2] 평균변화율과 미분계수", channel: "작은별", seconds: 1109 },
  ],
  // 미분계수
  "h2-derivative-coefficient": [
    { id: "Z5j2diUxzDI", title: "[수2] 미분계수 10분완성", channel: "사오수학", seconds: 633 },
    { id: "aAfVdtS-DBA", title: "제3-1강.미분계수의 정의(1)", channel: "EBSi임재석쌤", seconds: 1354 },
    { id: "hDUdtrPl35w", title: "미분 개념 35분만에 끝내기 | 미적분1 2강", channel: "설레는 수학", seconds: 2118 },
  ],
  // 도함수와 다항함수의 미분법
  "h2-derivative": [
    { id: "OC8wH5hixdM", title: "도함수 기본개념 정리", channel: "사오수학", seconds: 668 },
    { id: "e9KSkkJdbMI", title: "수2 미분계수와 도함수 19분 개념박살", channel: "매스디오 MATHDIO", seconds: 1152 },
    { id: "9ob3S-WXJHo", title: "도함수는 왜 배울까?(미분개념강의)", channel: "김재하수학", seconds: 955 },
  ],
  // 접선의 방정식과 평균값 정리
  "h2-tangent-line": [
    { id: "Cr3vQEj-Ips", title: "[수Ⅱ][LV 1] 15강. 접선의 방정식_접선의방정식(1)", channel: "사오수학", seconds: 567 },
    { id: "qrOqOp-j3HA", title: "수2 접선의 방정식 + 평균값 정리 = 22분", channel: "매스디오 MATHDIO", seconds: 1348 },
    { id: "KjUuqimXgiM", title: "[수Ⅱ][LV 1] 16강. 평균값정리_평균값정리(1)", channel: "사오수학", seconds: 625 },
  ],
  // 함수의 증가·감소와 극값
  "h2-monotonic-extrema": [
    { id: "kel_4Li8r0U", title: "도함수의 활용 / 함수의 증가와 감소", channel: "혜기쌤의 자기주도수학", seconds: 401 },
    { id: "Pu6BGPc8L6o", title: "[수Ⅱ][LV 1] 17강. 함수의 증가와 감소_함수의 증가/감소", channel: "사오수학", seconds: 555 },
    { id: "0-OKvjKeStY", title: "[수Ⅱ][LV 1] 18강. 함수의 증가와 감소_함수의 극대/극소", channel: "사오수학", seconds: 637 },
  ],
  // 도함수의 활용
  "h2-derivative-application": [
    { id: "1Jz3OfspRmA", title: "[수Ⅱ][LV 1] 22강. 방정식과 부등식에의 활용_실근의 개수", channel: "사오수학", seconds: 723 },
    { id: "FdSr7Ch9fDI", title: "속도, 가속도와 미분", channel: "수악중독", seconds: 515 },
    { id: "ByXsJmUfw9Y", title: "심슨 수학 고2 수학2 미분 도함수의 활용 실근의 개수", channel: "심슨 수학", seconds: 432 },
  ],
  // 부정적분
  "h2-antiderivative": [
    { id: "qpxzwW3TeE0", title: "[수학2] 부정적분 풀이 원리 / 적분상수만 기억하세요!", channel: "혜기쌤의 자기주도수학", seconds: 511 },
    { id: "aMQw9xUssqw", title: "부정적분", channel: "수악중독", seconds: 672 },
    { id: "Bbt1Zpbct3g", title: "[수Ⅱ][LV 1] 25강. 부정적분_부정적분의 기본", channel: "사오수학", seconds: 671 },
  ],
  // 정적분
  "h2-definite-integral": [
    { id: "uFLUy8iRhEg", title: "[깨봉수학] 초등학생도 이해하는 적분 _ 쭈욱 합하라! 정적분!", channel: "인공지능수학 깨봉", seconds: 446 },
    { id: "iDuLvI7vfTA", title: "[수Ⅱ][LV 1] 27강. 정적분_정적분의 계산", channel: "사오수학", seconds: 856 },
    { id: "dQjhFhBJKRQ", title: "제7-2강. 정적분", channel: "EBSi임재석쌤", seconds: 1025 },
  ],
  // 정적분의 활용
  "h2-integral-application": [
    { id: "vstPBg3ESxU", title: "정적분이 넓이인 이유", channel: "수학은 김태형T", seconds: 528 },
    { id: "otDH0vtCLik", title: "[수Ⅱ][LV 1] 31강. 속도와 거리_속도와 거리(1)", channel: "사오수학", seconds: 647 },
    { id: "FywQVhsX93w", title: "[수학2/미적분1] [기초개념] 9단원 정적분 활용", channel: "ssimjm(PerfectMath)", seconds: 1236 },
  ],
  // 중복순열과 같은 것이 있는 순열
  "h2-repeated-permutation": [
    { id: "IIIbAb_p1AI", title: "중복순열인지 어떻게 아는지 알려준다! 중복순열 개념 10분 안에 완벽 정복 I 정승제의 확률과 통계", channel: "EBSi", seconds: 631 },
    { id: "tDLNj33O5e8", title: "절대 헷갈리지 않는 '같은 것을 포함하는 순열' I 중복 순열과의 차이점 I 정승제의 확률과 통계", channel: "EBSi", seconds: 977 },
    { id: "YEU3xP5NweQ", title: "[확률과통계] 1강 여러 가지 순열 (1-0) 중복순열 개념 정리 (중복순열 쉽게 푸는 방법 TF권법 개념 정리)", channel: "꽃게선생", seconds: 498 },
  ],
  // 중복조합
  "h2-repeated-combination": [
    { id: "5rixZFygC0o", title: "[확률과 통계] 5분 개념 순삭: 중복조합, 왜 '칸막이'만 알면 끝나는지 보여드립니다", channel: "슥삭수학", seconds: 335 },
    { id: "e_bz8xePR1I", title: "“페퍼로니 피자 10판이랑 파인애플 피자 10판이요 ” 중복조합 개념 쉽게 이해하기 I 정승제의 확률과 통계", channel: "EBSi", seconds: 736 },
    { id: "QoSuWp3jp0M", title: "중복조합 개념", channel: "수악중독", seconds: 698 },
  ],
  // 이항정리
  "h2-binomial-theorem": [
    { id: "-z8gClRFzeQ", title: "[확률과 통계] 이항정리 8분완성(개념 + 문제적용)", channel: "사오수학", seconds: 494 },
    { id: "lWlLeLT9GN0", title: "그동안 이해 안됐던 ’이항정리‘ 개념 때려잡기 I 이항정리 I 정승제의 확률과 통계", channel: "EBSi", seconds: 854 },
    { id: "9nBCeRhwBzI", title: "이항정리 개념", channel: "수악중독", seconds: 762 },
  ],
  // 확률의 뜻과 덧셈정리
  "h2-probability-def": [
    { id: "qBpkFfnRkEw", title: "확률의 덧셈정리 10분으로 끝내자 확통개념 9강", channel: "설레는 수학", seconds: 653 },
    { id: "oOJdUHzFyms", title: "[확률과 통계][LV 1] 15강. 확률의 뜻과 활용_확률의 덧셈정리", channel: "사오수학", seconds: 484 },
    { id: "-PwSmJDVafg", title: "확률의 덧셈정리 & 여사건의 확률", channel: "수악중독", seconds: 533 },
  ],
  // 조건부확률과 사건의 독립
  "h2-conditional-probability": [
    { id: "dK1EaOnjAGs", title: "조건부 확률이란?", channel: "수악중독", seconds: 542 },
    { id: "xusWNHNOd30", title: "조건부확률 개념 10분만에 끝내기 확통개념 11강", channel: "설레는 수학", seconds: 596 },
    { id: "1VaQCGBuPaU", title: "[고등학교 확률과 통계] 조건부확률, 독립 완벽 정리 | 카이스트터치수학", channel: "카이스트터치수학", seconds: 498 },
  ],
  // 이산확률변수와 확률분포
  "h2-random-variable": [
    { id: "JjX4EPhfUps", title: "확률변수와 확률분포", channel: "수악중독", seconds: 566 },
    { id: "ghuey5RcApY", title: "확률변수와 확률분포 확통개념 15강", channel: "설레는 수학", seconds: 894 },
    { id: "YQu4Bxnut1k", title: "[확률과 통계][LV 1] 20강. 확률분포_확률분포표", channel: "사오수학", seconds: 634 },
  ],
  // 이항분포
  "h2-binomial-distribution": [
    { id: "QuQ2s_ZQ1H0", title: "이항분포란?", channel: "수악중독", seconds: 569 },
    { id: "RPPPQH9dEvY", title: "가슴으로 이해하면 틀릴 일이 없다! 이항분포 가슴으로 이해하는 방법 I 정승제의 확률과 통계", channel: "EBSi", seconds: 743 },
    { id: "27yRJGDc8Fg", title: "이항분포 확통개념 17강", channel: "설레는 수학", seconds: 841 },
  ],
  // 정규분포
  "h2-normal-distribution": [
    { id: "2U-WgTYR0BI", title: "정규분포란 무엇인가? I 10분 완성 I 정승제의 확률과 통계", channel: "EBSi", seconds: 688 },
    { id: "805-68x25ks", title: "[확률과 통계][LV 1] 25강. 확률분포_정규분포(1)", channel: "사오수학", seconds: 722 },
    { id: "3bzPi4JCgoM", title: "정규분포", channel: "수악중독", seconds: 1227 },
  ],
  // 표본평균의 분포와 모평균의 추정
  "h2-mean-estimation": [
    { id: "m0F8m6IhqIU", title: "제대로 알아두면 나중이 편해진다! 생선님이 설명해주는 모평균의 추정(1) I 표본평균 I 정승제의 확률과 통계", channel: "EBSi", seconds: 918 },
    { id: "RQskAuRYey4", title: "신뢰구간(모평균의 추정) 15분에 끝내기 확통개념 23강", channel: "설레는 수학", seconds: 960 },
    { id: "3LLtT7oC6dw", title: "[확률과 통계][LV 1] 27강. 통계적 추정_표본평균의 분포(1)", channel: "사오수학", seconds: 944 },
  ],
  // 표본비율의 분포와 모비율의 추정
  "h2-proportion-estimation": [
    { id: "4miTdib3RBM", title: "표본비율과 표본비율의 분포", channel: "수악중독", seconds: 586 },
    { id: "aKbnKpcmSvY", title: "모비율의 추정 / 확률과통계 / 통계9", channel: "classlive", seconds: 656 },
    { id: "04bPmpNhNd4", title: "여론조사의 비밀! 모비율의 추정 5분만에 완벽 정리! 확통 개념 24강", channel: "설레는 수학", seconds: 283 },
  ],
  // 수열의 극한
  "h3-sequence-limit": [
    { id: "ap4WszihVlA", title: "[미적분][LV 1] 1강. 수열의 극한_수열의 극한 계산(1)", channel: "사오수학", seconds: 357 },
    { id: "kpIZdPaR4Ko", title: "[미적분 - 개념강의] 수열의 극한(1)", channel: "올마이티수학과학센터", seconds: 648 },
    { id: "HIzVtYsc53o", title: "수열의 극한 전체 25분 끝내기! | 미적분2 1강", channel: "설레는 수학", seconds: 1601 },
  ],
  // 등비수열의 극한
  "h3-geometric-sequence-limit": [
    { id: "V-GEcDUJaDU", title: "[미적분][LV 1] 3강. 등비수열의 극한_등비수열 극한값 계산(1)", channel: "사오수학", seconds: 610 },
    { id: "uulrpDqGFXg", title: "등비수열의 극한", channel: "수악중독", seconds: 730 },
    { id: "4wlKrGvsoGA", title: "DEBUT 미적분 Part 1 | CH4 등비수열의 극한 (개념편)", channel: "경규수학", seconds: 912 },
  ],
  // 급수와 등비급수
  "h3-series": [
    { id: "e23K_XYcm8o", title: "[미적분][LV 1] 4강. 급수_급수의 수렴과 발산", channel: "사오수학", seconds: 476 },
    { id: "d2AghWxjxQ4", title: "DEBUT 미적분 Part 1 | CH6 등비급수 (개념편)", channel: "경규수학", seconds: 716 },
    { id: "5XXm521KeHU", title: "급수 쌩기초부터 심화까지 20분 끝내기! | 미적분2 2강", channel: "설레는 수학", seconds: 1174 },
  ],
  // 지수함수와 로그함수의 미분
  "h3-exp-log-derivative": [
    { id: "4Z9FWxSL0VA", title: "[미적분][LV 1] 14강. 지수, 로그함수의 미분_지수함수의 도함수", channel: "사오수학", seconds: 482 },
    { id: "ZcuZUeujJCs", title: "지수로그함수의 도함수 쌩기초부터 심화까지 10분 끝내기! | 미적분2 3강", channel: "설레는 수학", seconds: 635 },
    { id: "hPY_6NIEtSk", title: "36. 지수함수와 로그함수의 미분 - 개념정리", channel: "수악중독", seconds: 1009 },
  ],
  // 여러 가지 삼각함수와 덧셈정리
  "h3-trig-addition": [
    { id: "N_Hsf2RqcNw", title: "[미적분][LV 1] 17강. 삼각함수의 미분_삼각함수의 덧셈정리(1)", channel: "사오수학", seconds: 569 },
    { id: "6HkoM39M7e8", title: "삼각함수 덧셈정리", channel: "수악중독", seconds: 790 },
    { id: "apeTP4F2bc0", title: "DEBUT 미적분 Part 1 | CH10 삼각함수의 덧셈정리 (개념편)", channel: "경규수학", seconds: 1321 },
  ],
  // 삼각함수의 극한과 미분
  "h3-trig-derivative": [
    { id: "y2PC-BwQOm4", title: "미적분II 6차시 개념강의 - 삼각함수의 극한과 미분", channel: "MTM 포테토T", seconds: 483 },
    { id: "NnHNYvFp-nM", title: "삼각함수의 극한과 미분 쌩기초부터 심화까지 15분 끝내기! | 미적분(미적분2) 4강", channel: "설레는 수학", seconds: 931 },
    { id: "uwUcG88nrfc", title: "71. 삼각함수의 미분 - 개념정리", channel: "수악중독", seconds: 610 },
  ],
  // 몫의 미분법과 합성함수의 미분법
  "h3-quotient-chain-rule": [
    { id: "z8Bq5TI0GHM", title: "몫의 미분법", channel: "수악중독", seconds: 737 },
    { id: "LRPPwtMbcrc", title: "합성함수의 미분법", channel: "수악중독", seconds: 575 },
    { id: "GhrrDpcAN_4", title: "[미적분][LV 1] 20강. 함수의 몫의 미분_함수의 몫의 미분법", channel: "사오수학", seconds: 423 },
  ],
  // 매개변수·음함수·역함수의 미분법
  "h3-implicit-parametric": [
    { id: "_AdE6-HEHao", title: "[미적분 - 개념강의] 매개변수, 음함수 미분법", channel: "올마이티수학과학센터", seconds: 422 },
    { id: "ey0K9ZhN8Ok", title: "[미적분][LV 1] 25강. 음함수와 역함수의 미분_음함수의 미분(1)", channel: "사오수학", seconds: 570 },
    { id: "WVHeF29bIb4", title: "역함수 미분법의 자세한 개념", channel: "김재하수학", seconds: 775 },
  ],
  // 이계도함수와 오목·볼록
  "h3-second-derivative": [
    { id: "WX_2u_9Z-eY", title: "변곡점이란 이계도함수가 0인 점이다? 오목/볼록/변곡점에 대하여 | 미적분 [한석만의_수학의원리]", channel: "한석만TV", seconds: 456 },
    { id: "xvQ_vn7U__w", title: "곡선의 오목과 볼록, 변곡점", channel: "수악중독", seconds: 717 },
    { id: "U7uq9_liqjw", title: "개념원리 미적분 (30강) 이계도함수 개념설명 [현강]", channel: "동인수학", seconds: 970 },
  ],
  // 여러 가지 함수의 그래프와 활용
  "h3-graph-application": [
    { id: "TxMvI_m4mdo", title: "함수의 그래프 개형 그리기", channel: "수악중독", seconds: 1380 },
    { id: "e2bJZAN4G7Q", title: "미적분 그래프 그리기 22분만에 끝내기(예제 8개 포함) | 미적분(미적분2) 8강", channel: "설레는 수학", seconds: 1369 },
    { id: "aBBqgs0SL2A", title: "개념원리 미적분 함수의 그래프 p194~p197", channel: "박찬규", seconds: 1721 },
  ],
  // 여러 가지 함수의 적분
  "h3-integration-techniques": [
    { id: "AFfQSFTLmoM", title: "적분 공식 총정리 | 미적분(미적분2) 10강", channel: "설레는 수학", seconds: 445 },
    { id: "waAgRXNXGac", title: "99. 여러 가지 함수의 적분법 - 개념정리", channel: "수악중독", seconds: 1156 },
    { id: "3WiewuJdZcM", title: "[미적분] 수능과 내신에 나오는 적분 총정리 - 적분이 막힐때마다 보세요", channel: "Heony math 시헌쌤", seconds: 1343 },
  ],
  // 치환적분법
  "h3-substitution": [
    { id: "M8KCAqIh-Cc", title: "치환적분법 기본 개념", channel: "김재하수학", seconds: 773 },
    { id: "Q2iKxxiGA3Q", title: "치환적분 한 번에 끝내기 | 미적분(미적분2) 11강", channel: "설레는 수학", seconds: 769 },
    { id: "SLnYC7mvyhk", title: "치환적분", channel: "수악중독", seconds: 951 },
  ],
  // 부분적분법
  "h3-by-parts": [
    { id: "9NidecZy8o8", title: "부분적분법 한 방에 끝내기 | 미적분(미적분2) 12강", channel: "설레는 수학", seconds: 326 },
    { id: "0jpRoHTKwjM", title: "[미적분][LV 1] 38강. 부분적분_부분적분법(1)", channel: "사오수학", seconds: 569 },
    { id: "oVJm-1M3zH0", title: "부분적분", channel: "수악중독", seconds: 867 },
  ],
  // 정적분과 급수
  "h3-riemann-sum": [
    { id: "5td1KxbUbYs", title: "[미적분][LV 1] 42강. 정적분과 급수_정적분과 급수의 관계(1)", channel: "사오수학", seconds: 906 },
    { id: "Ol-AW6etV3I", title: "정적분과 급수", channel: "김재하수학", seconds: 939 },
    { id: "MCziwiQ4BV0", title: "112. 정적분과 급수 - 개념정리", channel: "수악중독", seconds: 1071 },
  ],
  // 넓이·부피·거리
  "h3-integral-application": [
    { id: "OP_rz8DIop0", title: "부피도 정적분으로 구할 수 있다고? | 미적분(미적분2) 15강", channel: "설레는 수학", seconds: 468 },
    { id: "ERjMuARcIjo", title: "부피와 적분 - 입체의 부피", channel: "수악중독", seconds: 664 },
    { id: "upDGq-ZpMxA", title: "[개념원리 미적분] 정적분 활용 (넓이,부피)", channel: "폴리아 수진쌤", seconds: 1817 },
  ],
  // 포물선
  "h3-parabola": [
    { id: "l8Hh_MV-AG0", title: "기하 포물선! 고차원 개념 깨봉으로 꿰뚫기!", channel: "인공지능수학 깨봉", seconds: 762 },
    { id: "XxbL_Cs9c5U", title: "기하 기본강의 - 포물선의 정의 (ver. 2025)", channel: "수학하는 미소쌤", seconds: 705 },
    { id: "thKalz-_dzM", title: "포물선 - 정의 & 방정식의 기본형", channel: "수악중독", seconds: 1072 },
  ],
  // 타원
  "h3-ellipse": [
    { id: "Z7TSK6NV7Yk", title: "타원을 식으로 나타내는 놀라운 방법 2가지!", channel: "인공지능수학 깨봉", seconds: 428 },
    { id: "7ByQsJTz7B8", title: "기하 기본강의 - 타원의 정의 (ver. 2025)", channel: "수학하는 미소쌤", seconds: 951 },
    { id: "iYAK3RBkFWM", title: "타원 - 정의 및 방정식의 표준형", channel: "수악중독", seconds: 1337 },
  ],
  // 쌍곡선
  "h3-hyperbola": [
    { id: "yxhhZTwEiNE", title: "[기하] [기초개념] 이차곡선 3차시 : 쌍곡선의 정의", channel: "ssimjm(PerfectMath)", seconds: 691 },
    { id: "N3ISDIAmZ20", title: "기하 기본강의 - 쌍곡선의 정의 (ver. 2025)", channel: "수학하는 미소쌤", seconds: 1112 },
    { id: "2MgHug5nY8Y", title: "쌍곡선의 정의 & 쌍곡선 방정식의 표준형", channel: "수악중독", seconds: 1362 },
  ],
  // 이차곡선의 접선
  "h3-conic-tangent": [
    { id: "Txkn3Mw3gYI", title: "기하 기본강의 - 이차곡선의 접선 (타원, 포물선) (ver. 2025)", channel: "수학하는 미소쌤", seconds: 1227 },
    { id: "4Jq8s3D1E08", title: "기하 1-3. 이차곡선 접선의 방정식", channel: "문주성수학전문학원", seconds: 1872 },
    { id: "_8ux9Us-H7Y", title: "[수학대왕] 기하 개념강의 : 이차곡선 - 쌍곡선의 접선의 방정식(7/25)", channel: "수학대왕", seconds: 957 },
  ],
  // 직선과 평면의 위치 관계
  "h3-space-lines-planes": [
    { id: "yB_olwHSp0w", title: "[EBS 수학의 답] 위치 관계 - 직선과 평면, 평면과 평면의 위치 관계", channel: "EBS Learning", seconds: 325 },
    { id: "GOqbkMqvFl4", title: "58. 직선과 평면의 위치관계 - 개념정리", channel: "수악중독", seconds: 926 },
    { id: "VMNfmbeH4vs", title: "[maxx] 직선과 평면의 위치 관계 p.162~166 / 개념원리 기허 개념(기하와벡터)", channel: "대구 MAXX수학", seconds: 875 },
  ],
  // 삼수선 정리
  "h3-three-perpendiculars": [
    { id: "-ia9Mkz7wps", title: "삼수선의 정리", channel: "수악중독", seconds: 549 },
    { id: "GNy3ST0UBNI", title: "[수학대왕] 기하 개념강의 : 공간도형과 공간좌표 - 삼수선의 정리(20/25)", channel: "수학대왕", seconds: 363 },
    { id: "WyWUXMT6-QE", title: "공간도형 완전 정복 | 위치 관계부터 삼수선의 정리 증명까지", channel: "클라우스 수학 연구소", seconds: 1071 },
  ],
  // 정사영
  "h3-orthogonal-projection": [
    { id: "YeDpq4oBxe0", title: "[기하] 정사영", channel: "수학귀신", seconds: 316 },
    { id: "ylVsDsIX5bM", title: "정사영", channel: "수악중독", seconds: 829 },
    { id: "trSJGA9T_r8", title: "개념원리 기하 [ 14. 정사영 ] [ 공간도형 ]", channel: "최주현", seconds: 1751 },
  ],
  // 좌표공간과 구의 방정식
  "h3-space-coordinates": [
    { id: "Hai0rA042qY", title: "[기하] 공간좌표 - 두 점 사이의 거리", channel: "수학귀신", seconds: 807 },
    { id: "UgbainbR9xI", title: "구의 방정식", channel: "수악중독", seconds: 1122 },
    { id: "6IYvxdw5xUE", title: "기하와벡터- 공간도형과 공간좌표- 구의 방정식 개념", channel: "Heritage of Mathㅡ김민식", seconds: 693 },
  ],
  // 벡터의 뜻과 연산
  "h3-vector": [
    { id: "lzZGW6hy8pU", title: "기하 기본강의 - 벡터의 개념 (ver. 2025)", channel: "수학하는 미소쌤", seconds: 613 },
    { id: "LsQoiETuBBc", title: "벡터의 정의", channel: "김재하수학", seconds: 1221 },
    { id: "4Srn8z4qhx4", title: "개념원리 기하 [ 06. 벡터의 뜻, 벡터의 덧셈과 뺄셈 ] [ 평면벡터 ]", channel: "최주현", seconds: 2070 },
  ],
  // 위치벡터와 벡터의 성분
  "h3-vector-components": [
    { id: "KQxVX45e6Io", title: "[기하] 16. 위치벡터와 벡터의 성분 - 벡터를 숫자 두 개로? | 개념", channel: "뿌리티 수학", seconds: 371 },
    { id: "e7OY6wfqPLk", title: "평면벡터의 성분 (1)", channel: "수악중독", seconds: 646 },
    { id: "WCyPXXxbt1Y", title: "개념원리 기하 [ 09. 평면벡터의 성분 ] [ 평면벡터 ]", channel: "최주현", seconds: 1815 },
  ],
  // 벡터의 내적
  "h3-dot-product": [
    { id: "2aNkZjGeonA", title: "벡터의 내적 8분만 투자하세요 | 내적을 구하는 3가지 방법 | 벡터의 곱셈??", channel: "설레는 수학", seconds: 487 },
    { id: "IOf1o72aKDc", title: "벡터의 내적", channel: "수악중독", seconds: 1006 },
    { id: "oHDgWfH4aGM", title: "기하 기본강의 - 벡터의 내적 (ver.2025)", channel: "수학하는 미소쌤", seconds: 831 },
  ],
  // 벡터를 이용한 직선의 방정식
  "h3-vector-line": [
    { id: "4zbXw-98hmc", title: "고등 수력충전 기하/평면벡터/방향벡터를 이용한 직선의 방정식 [37]", channel: "자이스토리", seconds: 368 },
    { id: "K_nay3p-bUA", title: "기하 기본강의 - 평면벡터의 직선의 방정식 (ver.2025)", channel: "수학하는 미소쌤", seconds: 1157 },
    { id: "_R8faSpZItE", title: "평면에서의 직선의 벡터 방정식 (1)", channel: "수악중독", seconds: 1057 },
  ],
  // 벡터를 이용한 평면과 구의 방정식
  "h3-vector-plane-sphere": [
    { id: "4XJRFooR5Gw", title: "공간에서 직선과 평면의 방정식 구하는 방법", channel: "설레는 수학", seconds: 936 },
    { id: "ap-mhfOqKdo", title: "구의 벡터 방정식", channel: "수악중독", seconds: 475 },
    { id: "loBqLpgK9c0", title: "평면의 방정식 (1)", channel: "수악중독", seconds: 695 },
  ],
};
