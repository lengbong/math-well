# 수학우물

만지고, 보고, 끝까지 파고드는 수학. 초등 6학년부터 고등학교 3학년까지 쓰는 수학 학습 웹 서비스입니다.

- **개념 지도**: 초6~고3 개념 212개가 선수 관계로 이어져 있습니다.
- **레슨**: 도입 이야기 → 직접 만지는 위젯으로 단계별 탐구 → "왜?" 파고들기 → 도전 과제. 초6~고3 212개 전 과정(고등은 공통수학1·2, 대수, 미적분I·II, 확률과 통계, 기하).
- **영상으로 보기**: 개념마다 고른 유튜브 영상 3개를 레슨 안에서 바로 재생합니다.
- **단원 평가**: 단원의 문제를 섞어 시험처럼 풀고, 점수와 다시 볼 개념을 확인합니다(복습 → 단원 평가).
- **한 장 정리 인쇄**: 한 학년의 한 장 정리를 단원마다 모아 A4 종이나 PDF로 뽑습니다(도감 → 한 장 정리 인쇄하기).
- **어두운 화면**: 기기 설정을 따르고, 내 기록에서 직접 고를 수도 있습니다.
- **실험실**: 모든 위젯을 자유롭게 만져 봅니다.
- **AI 튜터**: 준비된 설명으로 풀리지 않는 질문을 Claude에게 묻습니다(API 키 필요).
- **선생님과 함께**: 3D 선생님이 레슨을 말로 진행합니다. 그림을 하나씩 꺼내 설명하고, 직접 만지고 풀 때까지 기다렸다가 반응합니다(브라우저 한국어 음성 · 지금은 비와 비율).
- **내 기록**: 레벨, 연속 학습일, 배지. 기록은 브라우저에 저장됩니다.
- **계정(필수)**: 부모님 계정(이메일·비밀번호)으로 로그인해야 쓸 수 있습니다. 로그인하지 않으면 어느 주소로 와도 로그인 화면만 나옵니다. 로그인하면 아이들의 기록을 다른 기기와도 맞춥니다(내 기록 → 계정).

## 실행

```bash
npm install
npm run dev
```

AI 튜터: 사이트의 **내 기록 → AI 튜터 설정**에 Anthropic API 키를 넣으면 그 컴퓨터에서 바로 쓸 수 있습니다(키는 그 브라우저에만 저장). 연결하지 않아도 나머지는 모두 동작합니다(`docs/TUTOR.md`).

## 배포 (GitHub Pages)

주소: **https://lengbong.github.io/math-well/** (예: `.../math-well/map/`, `.../math-well/concept/e6-ratio/`)

`main` 브랜치 하나만 씁니다. `main`에 올리면 `.github/workflows/deploy.yml`(원본: `docs/deploy-workflow.yml`)이 검사(타입·린트·콘텐츠·테스트)를 통과한 뒤 정적 사이트(`out/`)를 만들고, 그 사이트를 브라우저로 걸어 본 다음(`npm run e2e:flows`) GitHub Pages에 바로 배포합니다. 빌드 결과를 담는 브랜치(`gh-pages`)는 쓰지 않습니다.

브라우저로 걸어 보는 단계는 `.github/workflows/deploy.yml`의 내용이 `docs/deploy-workflow.yml`과 같을 때 돕니다(다르면 GitHub 웹에서 붙여 넣습니다).

하나라도 실패하면 배포하지 않고, 사이트는 앞서 배포한 그대로 남습니다. 브라우저 점검이 실패하면 **Actions**의 그 실행 화면에 이유가 적히고, 실패한 순간의 화면은 맨 아래 Artifacts의 `flows-shots-*`에 있습니다. "다시 해서 통과"라는 경고는 처음에 실패했다가 한 번 더 해서 통과했다는 뜻입니다(자주 나오면 고칠 것). 실패가 우연 같으면 **Re-run failed jobs**로 그 묶음만 다시 돌립니다.

처음 한 번만:

1. 저장소 **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. `docs/deploy-workflow.yml`의 내용을 `.github/workflows/deploy.yml`로 넣습니다(GitHub 웹: Add file → Create new file).

손으로 다시 배포하려면 저장소 **Actions → Deploy to GitHub Pages → Run workflow**.

## 검사

```bash
npm run typecheck
npm run lint
npm run validate
npm test          # 단위 테스트(Vitest). 테스트 파일은 대상 옆의 *.test.ts
npm run build
```

브라우저 점검(전역에 Playwright가 있어야 합니다: `npm i -g playwright && playwright install chromium`):

```bash
NEXT_PUBLIC_BASE_PATH=/math-well npm run build
npm run e2e:flows                    # 화면 흐름과 좁은 폭(3분쯤). 배포 전에 GitHub에서도 돕니다
npm run e2e:flows -- --only=narrow   # 폭 320px에서 모든 레슨의 첫 화면만(1분쯤)
npm run e2e -- --width=320           # 레슨마다 단계·왜?·도전 과제를 모두 펼쳐 봅니다(20분쯤)
```

나머지(퍼즐·수 입력)와 옵션은 `docs/AUTHORING.md`의 "검증"에 있습니다.

## 문서

- `docs/DESIGN.md` — 설계 원칙, 화면 구조, 콘텐츠 모델, 코드 규칙
- `docs/AUTHORING.md` — 레슨과 위젯을 쓰는 방법
- `docs/CURRICULUM.md` — 학년별 단원과 개념 대응, 불확실한 판단
- `docs/TUTOR.md` — AI 튜터 설정과 한계
- `docs/TEACHER.md` — 3D 선생님 수업(선생님과 함께)과 대본 쓰는 법

3D 선생님의 인물은 Microsoft Rocketbox 아바타(MIT, `public/teacher3d/avatars/LICENSE-Microsoft-Rocketbox.md`), 교실의 질감·화분·조명은 Poly Haven(CC0)입니다.
