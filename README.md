# 수학우물

만지고, 보고, 끝까지 파고드는 수학. 초등 6학년부터 고등학교 3학년까지 쓰는 수학 학습 웹 서비스입니다.

- **개념 지도**: 초6~고3 개념 212개가 선수 관계로 이어져 있습니다.
- **레슨**: 도입 이야기 → 직접 만지는 위젯으로 단계별 탐구 → "왜?" 파고들기 → 도전 과제. 초6~고3 212개 전 과정(고등은 공통수학1·2, 대수, 미적분I·II, 확률과 통계, 기하).
- **실험실**: 모든 위젯을 자유롭게 만져 봅니다.
- **AI 튜터**: 준비된 설명으로 풀리지 않는 질문을 Claude에게 묻습니다(API 키 필요).
- **선생님과 함께**: 3D 선생님이 레슨을 말로 진행합니다. 그림을 하나씩 꺼내 설명하고, 직접 만지고 풀 때까지 기다렸다가 반응합니다(브라우저 한국어 음성 · 지금은 비와 비율).
- **내 기록**: 레벨, 연속 학습일, 배지. 기록은 브라우저에만 저장됩니다.

## 실행

```bash
npm install
npm run dev
```

AI 튜터: 사이트의 **내 기록 → AI 튜터 설정**에 Anthropic API 키를 넣으면 그 컴퓨터에서 바로 쓸 수 있습니다(키는 그 브라우저에만 저장). 연결하지 않아도 나머지는 모두 동작합니다(`docs/TUTOR.md`).

## 배포 (GitHub Pages)

주소: **https://lengbong.github.io/math-well/** (예: `.../math-well/map/`, `.../math-well/concept/e6-ratio/`)

`main` 브랜치 하나만 씁니다. `main`에 올리면 `.github/workflows/deploy.yml`(원본: `docs/deploy-workflow.yml`)이 검사(타입·린트·콘텐츠·테스트)를 통과한 뒤 정적 사이트(`out/`)를 만들어 GitHub Pages에 바로 배포합니다. 빌드 결과를 담는 브랜치(`gh-pages`)는 쓰지 않습니다.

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

## 문서

- `docs/DESIGN.md` — 설계 원칙, 화면 구조, 콘텐츠 모델, 코드 규칙
- `docs/AUTHORING.md` — 레슨과 위젯을 쓰는 방법
- `docs/CURRICULUM.md` — 학년별 단원과 개념 대응, 불확실한 판단
- `docs/TUTOR.md` — AI 튜터 설정과 한계
- `docs/TEACHER.md` — 3D 선생님 수업(선생님과 함께)과 대본 쓰는 법

3D 선생님의 인물은 Microsoft Rocketbox 아바타(MIT, `public/teacher3d/avatars/LICENSE-Microsoft-Rocketbox.md`), 교실의 질감·화분·조명은 Poly Haven(CC0)입니다.
