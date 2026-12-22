/** 레슨 화면 전용 움직임. React 19가 <head>로 올리고 한 번만 넣는다. */
const CSS = `
@keyframes mw-fade-in { from { opacity: 0 } to { opacity: 1 } }
@keyframes mw-sheet-up { from { transform: translateY(100%) } to { transform: translateY(0) } }
@keyframes mw-ripple { from { transform: scale(.2); opacity: .7 } to { transform: scale(1.6); opacity: 0 } }
@keyframes mw-rise { from { transform: translateY(8px); opacity: 0 } to { transform: none; opacity: 1 } }
@keyframes mw-hop { 0%, 100% { transform: none } 30% { transform: translateY(-9px) } 52% { transform: none } 68% { transform: translateY(-3px) } 82% { transform: none } }
.mw-fade { animation: mw-fade-in .2s ease-out both }
.mw-sheet { animation: mw-sheet-up .28s cubic-bezier(.2,.8,.2,1) both }
.mw-rise { animation: mw-rise .45s ease-out both }
.mw-ripple { animation: mw-ripple 1.8s ease-out 3 both }
/* 파고가 기뻐서 두 번 뛴다(익힘 축하) */
.mw-hop { animation: mw-hop 1.1s ease-out .25s 2 both }
/* 파고의 말풍선이 살짝 떠오른다(힌트·격려) */
.mw-say { animation: mw-rise .3s ease-out both }
/* 선생님과 함께: 칠판에 새로 꺼낸 블록, 선생님이 가리키는 블록 */
.mw-reveal { animation: mw-rise .45s ease-out both }
/* 기록을 읽기 전: 이 레슨을 하던 학생에게는 접은 도입을 보인다(<html data-mw-hook>은 BeforePaint가 적는다) */
.mw-hook-closed { display: none }
[data-mw-hook="closed"] .mw-hook-closed { display: flex }
[data-mw-hook="closed"] .mw-hook-open { display: none }
/* 지나온 길이 나올 주소면 그 자리(좁은 화면은 두 줄, 손가락으로 쓰는 화면은 줄이 더 높다)를 미리 비워 둔다. 높이는 LessonHeader의 Trail과 같다 */
[data-mw-trail] .mw-trail-room { height: 5.25rem }
@media (pointer: coarse) { [data-mw-trail] .mw-trail-room { height: 6.75rem } }
@media (min-width: 40rem) { [data-mw-trail] .mw-trail-room { height: 3.75rem } }
.mw-teacher-point { outline: 3px solid var(--color-gold); outline-offset: 6px; border-radius: 0.75rem }
`;

export function LessonStyles() {
  return (
    <style href="mathwell-lesson" precedence="default">
      {CSS}
    </style>
  );
}
