"use client";
import { useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { useStage } from "./Stage";
import type { Vec2 } from "./math";

export interface DragInfo {
  clientX: number;
  clientY: number;
  /** 누른 곳(client px) */
  startX: number;
  startY: number;
  /** 누른 곳부터 움직인 거리(client px) */
  dx: number;
  dy: number;
  pointerType: string;
  shiftKey: boolean;
}

export interface UseDragOptions {
  /** 눌렀을 때. false를 돌려주면 끌기를 시작하지 않는다. */
  onStart?: (info: DragInfo) => void | boolean;
  onMove?: (info: DragInfo) => void;
  /** cancelled: 포인터 취소(전화 수신, 스크롤 전환 등) 또는 cancel() */
  onEnd?: (info: DragInfo, cancelled: boolean) => void;
  disabled?: boolean;
}

/**
 * 범용 끌기 훅(pointer events + pointer capture). 마우스·터치·펜이 같은 코드로 동작한다.
 * 돌려받은 bind를 요소에 펼치면 된다: <rect {...drag.bind} />
 * 터치 스크롤과 안 부딪히려면 그 요소에 touch-action을 줘야 한다(2차원 끌기는 className="mw-draggable" = none,
 * 가로 슬라이더는 touch-pan-y).
 * 두 번째 손가락은 무시한다(첫 포인터만 따라간다).
 */
export function useDrag<E extends Element = Element>(opts: UseDragOptions) {
  const st = useRef<{ id: number; startX: number; startY: number; last: DragInfo } | null>(null);
  const [dragging, setDragging] = useState(false);

  const info = (e: RPointerEvent<E>, sx: number, sy: number): DragInfo => ({
    clientX: e.clientX,
    clientY: e.clientY,
    startX: sx,
    startY: sy,
    dx: e.clientX - sx,
    dy: e.clientY - sy,
    pointerType: e.pointerType,
    shiftKey: e.shiftKey,
  });

  const finish = (cancelled: boolean, last?: DragInfo) => {
    const cur = st.current;
    if (!cur) return;
    st.current = null;
    setDragging(false);
    opts.onEnd?.(last ?? cur.last, cancelled);
  };

  const bind = {
    onPointerDown: (e: RPointerEvent<E>) => {
      if (opts.disabled || st.current) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const i = info(e, e.clientX, e.clientY);
      if (opts.onStart?.(i) === false) return;
      e.preventDefault(); // 글자 선택·이미지 끌기 방지
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        /* 합성 이벤트 등 */
      }
      st.current = { id: e.pointerId, startX: e.clientX, startY: e.clientY, last: i };
      setDragging(true);
    },
    onPointerMove: (e: RPointerEvent<E>) => {
      const cur = st.current;
      if (!cur || e.pointerId !== cur.id) return;
      const i = info(e, cur.startX, cur.startY);
      cur.last = i;
      opts.onMove?.(i);
    },
    onPointerUp: (e: RPointerEvent<E>) => {
      const cur = st.current;
      if (!cur || e.pointerId !== cur.id) return;
      finish(false, info(e, cur.startX, cur.startY));
    },
    onPointerCancel: (e: RPointerEvent<E>) => {
      if (st.current?.id === e.pointerId) finish(true);
    },
    onLostPointerCapture: (e: RPointerEvent<E>) => {
      if (st.current?.id === e.pointerId) finish(false);
    },
  };

  return {
    bind,
    dragging,
    /** 끌기를 강제로 끝낸다(Esc 처리 등). onEnd(cancelled=true)가 불린다. */
    cancel: () => finish(true),
  };
}

export interface StageDragInfo {
  /** 지금 포인터의 수학 좌표 */
  point: Vec2;
  /** 누른 곳의 수학 좌표 */
  start: Vec2;
  /** start부터의 변화량(수학 단위) */
  delta: Vec2;
  raw: DragInfo;
}

/**
 * Stage 안에서 수학 좌표로 끌기. 선분 전체 옮기기, 막대 높이 끌기, 넓이 경계 끌기 등에.
 * (점 하나를 끄는 거라면 <DragPoint>가 snap·제약·키보드까지 다 해 준다.)
 */
export function useStageDrag<E extends Element = Element>(opts: {
  onStart?: (d: StageDragInfo) => void | boolean;
  onMove?: (d: StageDragInfo) => void;
  onEnd?: (d: StageDragInfo, cancelled: boolean) => void;
  disabled?: boolean;
}) {
  const s = useStage();
  const conv = (i: DragInfo): StageDragInfo => {
    const point = s.clientToMath(i.clientX, i.clientY);
    const start = s.clientToMath(i.startX, i.startY);
    return { point, start, delta: [point[0] - start[0], point[1] - start[1]], raw: i };
  };
  return useDrag<E>({
    disabled: opts.disabled,
    onStart: opts.onStart && ((i) => opts.onStart!(conv(i))),
    onMove: opts.onMove && ((i) => opts.onMove!(conv(i))),
    onEnd: opts.onEnd && ((i, c) => opts.onEnd!(conv(i), c)),
  });
}
