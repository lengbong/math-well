/** 레슨 화면 전용 움직임. React 19가 <head>로 올리고 한 번만 넣는다. */
const CSS = `
@keyframes mw-fade-in { from { opacity: 0 } to { opacity: 1 } }
@keyframes mw-sheet-up { from { transform: translateY(100%) } to { transform: translateY(0) } }
@keyframes mw-ripple { from { transform: scale(.2); opacity: .7 } to { transform: scale(1.6); opacity: 0 } }
@keyframes mw-rise { from { transform: translateY(8px); opacity: 0 } to { transform: none; opacity: 1 } }
.mw-fade { animation: mw-fade-in .2s ease-out both }
.mw-sheet { animation: mw-sheet-up .28s cubic-bezier(.2,.8,.2,1) both }
.mw-rise { animation: mw-rise .45s ease-out both }
.mw-ripple { animation: mw-ripple 1.8s ease-out 3 both }
/* 선생님과 함께: 칠판에 새로 꺼낸 블록, 선생님이 가리키는 블록 */
.mw-reveal { animation: mw-rise .45s ease-out both }
.mw-teacher-point { outline: 3px solid var(--color-gold); outline-offset: 6px; border-radius: 0.75rem }
`;

export function LessonStyles() {
  return (
    <style href="mathwell-lesson" precedence="default">
      {CSS}
    </style>
  );
}
