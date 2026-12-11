/**
 * 한 장 정리 카드 전용 움직임: 방금 익힌 카드에 "도감에 모였어요" 도장이 찍히고 빛이 한 번 스친다.
 * 카드가 화면에 들어왔을 때 시작한다(data-fresh: wait → play). React 19가 <head>로 올리고 한 번만 넣는다.
 * 움직임 줄이기에서는 기다리지 않고 끝 모습(찍힌 도장)만 보이고, 빛은 그리지 않는다.
 */
const CSS = `
@keyframes mw-card-stamp {
  0% { transform: scale(1.6) rotate(-12deg); opacity: 0 }
  40% { opacity: 1 }
  62% { transform: scale(.95) rotate(-2deg); opacity: 1 }
  100% { transform: scale(1) rotate(-3deg); opacity: 1 }
}
@keyframes mw-card-glint {
  0% { transform: translateX(-120%) skewX(-18deg); opacity: 0 }
  20% { opacity: 1 }
  100% { transform: translateX(420%) skewX(-18deg); opacity: 0 }
}
.mw-card-stamp { transform: rotate(-3deg); transform-origin: 20% 55% }
[data-fresh="wait"] .mw-card-stamp { opacity: 0 }
[data-fresh="play"] .mw-card-stamp { animation: mw-card-stamp .7s cubic-bezier(.2,.8,.3,1) both }
.mw-card-glint {
  position: absolute; top: 0; bottom: 0; left: 0; width: 30%; pointer-events: none; opacity: 0;
  background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--color-surface) 75%, transparent), transparent);
}
[data-fresh="play"] .mw-card-glint { animation: mw-card-glint 1.3s ease-in-out .55s both }
@media (prefers-reduced-motion: reduce) {
  [data-fresh="wait"] .mw-card-stamp { opacity: 1 }
  .mw-card-glint { display: none }
}
`;

export function CardStyles() {
  return (
    <style href="mathwell-cards" precedence="default">
      {CSS}
    </style>
  );
}
