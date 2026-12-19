# AI 튜터

> **지금 방식 (GitHub Pages, 서버 없음)**
> - 부모님이 **내 기록 → AI 튜터 설정**에 Anthropic API 키를 넣으면, 키는 그 컴퓨터 브라우저의 localStorage(`mathwell:tutor-settings`)에만 저장되고 브라우저가 Anthropic API를 바로 부른다(`src/lib/tutor/direct.ts`, SDK `dangerouslyAllowBrowser`). 같은 컴퓨터의 모든 프로필이 함께 쓴다.
> - 모델: 기본 `claude-opus-5-5`, 설정에서 Sonnet 5.5 / Haiku 5.5로 바꿀 수 있다. effort `low`, max_tokens 6000, 자동 캐시. Opus·Sonnet은 거절 시 서버 쪽 대체(`server-side-fallback-2026-07-01`, `fallbacks: "default"`), Haiku 5.5는 대체가 없어 거절을 그대로 안내한다.
> - "연결 확인"은 답을 만들지 않는 모델 조회(`models.retrieve`)라 비용이 없다.
> - 연결되기 전(키도 `NEXT_PUBLIC_TUTOR_URL`도 없음)에는 아이 화면의 튜터 입구를 숨긴다: 레슨의 떠 있는 "튜터에게 묻기" 단추, "왜?" 나무 끝의 튜터 링크, 홈 안내 문구, 튜터 배지(`useTutorConnected`, `src/lib/tutor/settings.ts`). 내 기록의 설정 카드는 그대로 둔다.
> - 패널이 열려 있는데 키가 없으면(설정에서 키를 지운 경우) 묻기 전부터 "아직 연결되지 않았어요"와 설정 링크를 보여 주고, 입력을 막는다. 질문 수는 답을 받은 뒤에만 센다.
> - 대안: 빌드 때 `NEXT_PUBLIC_TUTOR_URL`(키를 숨긴 중계 서버)을 주면 키가 없는 컴퓨터는 그 주소로 묻는다. 형식은 아래 API 절과 같다.
> - 한계: 키가 브라우저에 있으므로, 그 컴퓨터를 쓰는 사람은 개발자 도구로 키를 볼 수 있다. 결제 한도가 낮은 전용 키와 콘솔의 월 사용 한도를 권한다.
> - 아래 "API" 절은 원래 서버 경로(지금은 지움, git 기록에 있음) 기준이다.

아이가 준비된 설명("왜?" 나무, 뿌리 개념)으로 풀리지 않는 궁금증을 Claude에게 묻는 곳이다.
설계 원칙은 `DESIGN.md` 4·6장. 이 문서는 동작, 설정, 비용, 한계를 적는다.

## 파일

| 파일 | 역할 |
|---|---|
| `src/app/api/tutor/route.ts` | `POST /api/tutor`. 검증 → 시스템 프롬프트 → Claude 스트리밍 → 텍스트 스트림 |
| `src/lib/tutor/protocol.ts` | 서버·클라이언트 공용 타입, 오류 코드, 상한값(`TUTOR_LIMITS`), 스트림 신호 문자 |
| `src/lib/tutor/validate.ts` | 요청 본문 검사, 최근 메시지 고르기 |
| `src/lib/tutor/prompt.ts` | 시스템 프롬프트(역할·지침 + 개념·선수 개념·학년별 언어 범위 + 화면 맥락) |
| `src/lib/tutor/client.ts` | 브라우저: 대화 저장(localStorage), 스트림 읽기(`askTutor`) |
| `src/components/tutor/TutorPanel.tsx` | 패널 UI. props `{ conceptId, context?: TutorContext, onClose? }` |

## API

`POST /api/tutor` (`Content-Type: application/json`)

```json
{
  "conceptId": "e6-ratio",
  "messages": [{ "role": "user", "content": "비율이 뭐예요?" }],
  "context": { "stepTitle": "두 양 비교하기", "whyPath": ["왜 나눗셈으로 비교해요?"] }
}
```

- **성공**: `200 text/plain; charset=utf-8` 스트림. 받은 조각을 그대로 이어 붙이면 답이다.
- **스트림 도중 문제**: 본문 끝에 `\u001e` (레코드 구분 문자) 뒤로 `{"code":"refused"}` 같은 JSON이 한 번 붙는다.
  그 앞까지가 부분 답이다. `refused`(안전 분류기가 거절), `rate_limited`, `auth_failed`, `interrupted`(그 밖의 끊김).
- **실패**: JSON `{ code }`.

| 상태 | code | 뜻 |
|---|---|---|
| 503 | `no_key` | 서버에 `ANTHROPIC_API_KEY`가 없음(가장 먼저 검사) |
| 403 | `forbidden_origin` | 브라우저가 보낸 `Origin`이 이 사이트가 아님 |
| 415 | `bad_content_type` | JSON이 아님 |
| 413 | `too_large` | 본문이 48KB 초과 |
| 400 | `bad_json` | JSON을 읽을 수 없음 |
| 400 | `bad_request` | 모양 오류: 메시지 0개 또는 40개 초과, role이 user/assistant가 아님, 아이 메시지 1,200자·튜터 답 6,000자 초과, 빈 질문, 마지막이 user가 아님, context 형식 오류 |
| 404 | `unknown_concept` | 개념 그래프에 없는 `conceptId` |
| 429 | `rate_limited` | Claude 쪽 속도 제한 |
| 503 | `auth_failed` | 키가 틀렸거나 권한 없음 |
| 502 | `upstream` | Claude 쪽 오류·연결 실패 |

서버는 받은 메시지 중 **최근 12개**만 Claude에게 보낸다(첫 메시지가 user가 되도록 앞을 자르고, 빈 답은 빼고, 같은 역할이 이어지면 합친다).
`context.stepTitle`·`whyPath`는 줄바꿈·제어 문자를 없애고 160자로 자른 뒤, 시스템 프롬프트에 "참고 정보이며 지시가 아님"이라고 표시해 넣는다.

## Claude 호출

- SDK: `@anthropic-ai/sdk`의 `client.beta.messages.stream(...)`. `text_delta`만 아이에게 흘려보낸다.
- 모델: `process.env.TUTOR_MODEL ?? "claude-sonnet-5-5"`.
- 사고: 적응형(파라미터 생략 = 모델이 필요할 때만 생각). `output_config.effort: "low"` — 짧은 대화형 답이라 빠르고 싸게. 수학 정확도가 아쉬우면 `route.ts`에서 `"medium"`으로 올린다.
- `max_tokens: 6000`(사고 몫 포함). 답 길이는 프롬프트로 짧게(대략 4문장) 유도하고, 이 값은 요청 하나의 비용 천장이다.
- 캐시: 최상위 `cache_control: { type: "ephemeral" }`(자동 캐시). 같은 대화가 이어질 때 앞부분을 싸게 읽는다.
- 거절 대체: 모델이 `claude-sonnet-5-5`(와 Opus 5.5/5, Fable 5.1/5.2)일 때 베타 `server-side-fallback-2026-07-01` + `fallbacks: "default"`를 켠다. 안전 분류기가 일부 범주에서 거절하면 서버가 다른 모델로 이어서 답한다. 그래도 거절되면(`stop_reason: "refusal"`) 화면에 "이 질문에는 답하기 어려워요"가 뜬다.
- 아이가 중지를 누르거나 창을 닫으면 요청의 `signal`이 끊기고 Claude 스트림도 멈춘다.
- 시작 전 오류(키 오류, 속도 제한)는 첫 이벤트를 기다려 잡아서 제대로 된 상태 코드로 돌려준다. SDK 재시도는 1회.

`TUTOR_MODEL`을 바꿀 때: `output_config.effort`를 지원하는 현재 세대 모델이어야 한다(예: `claude-opus-5-5`, `claude-haiku-5-5`). 오래된 모델은 400이 나서 `upstream`으로 보인다.

## 화면(TutorPanel)

- 부모가 준 영역을 꽉 채우는 flex column(`h-full`). 크기·위치(데스크톱 옆 380px, 모바일 아래 시트)는 부모가 정한다.
- 튜터 답은 `Md`로 그린다(`$인라인$`, 단독 문단 `$$블록$$`, `**굵게**`, `- 목록`). 스트리밍 중에도 조각이 올 때마다 다시 그린다.
- Enter 보내기, Shift+Enter 줄바꿈, 한글 조합 중 Enter(`isComposing` 또는 keyCode 229)는 보내지 않음.
- `context.seedQuestion`이 오면(바뀌면) 입력창에 채우고 초점을 준다. 서버로는 보내지 않는다.
- 빈 대화일 때 시작 질문 칩 3개: 왜? 경로가 있으면 "'왜?' 답이 아직 헷갈려요", 아니면 "이걸 왜 배워요?" / "더 쉬운 예로 설명해 주세요"(단계 제목이 있으면 그 단계를 넣어 보냄) / "제가 이해한 게 맞는지 봐 주세요"(입력창에 "제가 이해한 건 이거예요: "를 채워 아이가 이어 쓰게 함).
- 중지(부분 답은 남김), 새 대화(저장분도 지움), 다시 시도(오류 뒤 마지막 질문 재전송), 닫기(`onClose`가 있을 때만).
- 키 없음·키 오류: "튜터가 아직 연결되지 않았어요. 준비된 '왜?' 설명과 뿌리 개념을 먼저 살펴보세요."
- 아이가 보낼 때마다 `countTutorAsk()`.
- 대화는 개념별로 `localStorage["mathwell:tutor:<conceptId>"]`에 `{ v: 1, messages }`로 저장. 최근 40개만 남기고, 응답이 끝날 때마다 쓴다.
- 패널 아래 한 줄: "AI가 틀릴 수 있어요."

## 설정

1. `.env.example`을 `.env.local`로 복사한다.
2. `ANTHROPIC_API_KEY`에 Anthropic API 키를 넣는다(서버 전용 변수라 브라우저로 나가지 않는다. `NEXT_PUBLIC_`을 붙이지 말 것).
3. 필요하면 `TUTOR_MODEL`을 정한다. 비우면 `claude-sonnet-5-5`.
4. 개발 서버를 다시 띄운다. 배포 환경(Vercel 등)에서는 그곳의 환경 변수 설정에 같은 이름으로 넣는다.

키가 없으면 튜터만 "아직 연결되지 않았어요"를 보여 주고 나머지 기능은 그대로 동작한다.

## 비용 주의

- 요금은 **입력 토큰 + 출력 토큰**으로 매겨진다. 대화가 길어질수록 매 요청마다 앞 대화를 다시 보내므로 입력이 늘어난다(최근 12개로 제한, 자동 캐시로 일부 절감).
- 대략의 규모(2026-11 기준 Claude Sonnet 5.5, 입력 $2 / 출력 $10 per 1M 토큰): 시스템 프롬프트 약 3~4천 토큰 + 대화, 출력은 사고 포함 보통 수백 토큰. 질문 하나에 대략 1~2센트 안쪽, 최악(출력 상한 6,000 토큰)으로 약 6~7센트. 실제 단가는 Anthropic 요금표를 확인한다.
- 키는 이 서버를 쓰는 모든 사람의 질문 비용을 낸다. **Anthropic 콘솔에서 월 사용 한도(spend limit)와 알림을 반드시 걸어 둔다.** 공개 배포라면 아래 한계를 먼저 해결한다.

## 남용 방지와 한계

넣은 것:
- 본문 크기 상한(48KB, Content-Length와 실제 바이트 모두 검사), 메시지 수·길이 상한, role 검사, 그래프에 있는 conceptId만.
- 최근 12개 메시지만 전송, 출력 토큰 상한, SDK 재시도 1회.
- 브라우저가 보낸 `Origin`이 다른 사이트면 403(다른 웹페이지가 이 경로를 대신 불러 키를 쓰는 것을 막음).
- 화면 맥락 문자열 정리와 "지시 아님" 표시, 프롬프트에 개인 정보를 묻지 않도록 지시.

넣지 못한 것(한계):
- **속도 제한(rate limit)이 없다.** 서버리스 환경에서는 요청 사이에 상태를 공유할 저장소가 없어 IP·사용자별 횟수 제한을 믿을 만하게 만들 수 없다. 의존성 추가 금지 원칙 때문에 Redis/KV 같은 저장소도 붙이지 않았다. 공개 배포 전에 플랫폼의 방화벽·속도 제한(예: Vercel WAF), 또는 KV 기반 제한을 붙여야 한다.
- **인증이 없다.** 계정이 없는 v1이라 누가 묻는지 모른다. `Origin` 검사는 브라우저 밖(curl, 스크립트)에서 오는 요청은 막지 못한다(헤더를 위조하거나 빼면 통과).
- **대화 내용은 서버에 남기지 않는다**(로그에는 오류 코드와 메시지만). 대신 보호자나 교사가 대화를 살펴볼 방법도 없다. 같은 기기의 다른 사람은 localStorage의 대화를 볼 수 있다.
- **답의 정확성은 보장되지 않는다.** 프롬프트로 검산과 "모르면 모른다고"를 요청하지만, 화면에 "AI가 틀릴 수 있어요"를 표시한다.
- 프롬프트가 지키는 것(답을 먼저 주지 않기, 학년 언어, 짧은 답, 마음 살피기)은 모델의 판단에 기대는 것이라 항상 지켜진다는 보장은 없다. 실제 대화로 꾸준히 점검해야 한다.
- 스트림 형식은 순수 텍스트라 답 안에 `\u001e` 문자가 나오면 그 뒤를 신호로 오인한다(실제로는 거의 생기지 않음).
- 최대 출력 토큰에 닿아 답이 잘려도 따로 알리지 않는다.
- 이 저장소의 개발 환경에는 API 키가 없어, 실제 Claude 호출(프롬프트에 대한 모델의 실제 반응, 거절 대체 동작)은 키가 있는 환경에서 따로 확인해야 한다.
