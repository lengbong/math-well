# 수학우물

만지고, 보고, 끝까지 파고드는 수학. 초등 6학년부터 고등학교 3학년까지 쓰는 수학 학습 웹 서비스입니다.

- **개념 지도**: 초6~고3 개념 210개가 선수 관계로 이어져 있습니다.
- **레슨**: 도입 이야기 → 직접 만지는 위젯으로 단계별 탐구 → "왜?" 파고들기 → 도전 과제. 현재 초6·중1 62개.
- **실험실**: 모든 위젯을 자유롭게 만져 봅니다.
- **AI 튜터**: 준비된 설명으로 풀리지 않는 질문을 Claude에게 묻습니다(API 키 필요).
- **내 기록**: 레벨, 연속 학습일, 배지. 기록은 브라우저에만 저장됩니다.

## 실행

```bash
npm install
npm run dev
```

AI 튜터를 쓰려면 `.env.example`을 `.env.local`로 복사하고 `ANTHROPIC_API_KEY`를 넣습니다. 키가 없어도 나머지는 동작합니다. 자세한 내용은 `docs/TUTOR.md`.

## 검사

```bash
npm run typecheck
npm run lint
npm run validate
npm run build
```

## 문서

- `docs/DESIGN.md` — 설계 원칙, 화면 구조, 콘텐츠 모델, 코드 규칙
- `docs/AUTHORING.md` — 레슨과 위젯을 쓰는 방법
- `docs/CURRICULUM.md` — 학년별 단원과 개념 대응, 불확실한 판단
- `docs/TUTOR.md` — AI 튜터 설정과 한계
