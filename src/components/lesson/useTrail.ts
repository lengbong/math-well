"use client";
import { useLayoutEffect, useState } from "react";

const KEY = "mathwell:trail";

const read = (): string[] => {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
};

/**
 * 지나온 길(빵부스러기). 탭(세션)마다 sessionStorage에 쌓는다.
 * - 이미 길에 있는 개념으로 오면 그 자리까지 잘라 낸다(돌아가기).
 * - `?from=`과 함께 오면 from 뒤에 붙인다(파고들기).
 * - 그냥 오면 새 길을 시작한다.
 * 반환값은 지금 개념을 뺀, 앞서 지나온 개념 id들(가까운 것이 마지막).
 */
export function useTrail(id: string, from: string | null) {
  const [trail, setTrail] = useState<string[]>([]);
  // 길이 한 박자 늦게 나타나 아래 글을 밀지 않도록, 화면에 칠하기 전에 맞춘다
  useLayoutEffect(() => {
    const prev = read();
    let next: string[];
    const here = prev.indexOf(id);
    if (here >= 0) next = prev.slice(0, here + 1);
    else if (from && from !== id) {
      const at = prev.indexOf(from);
      next = at >= 0 ? [...prev.slice(0, at + 1), id] : [from, id];
    } else next = [id];
    next = next.slice(-8);
    try {
      sessionStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* 저장 못 해도 화면은 그린다 */
    }
    // sessionStorage는 브라우저에서만 읽을 수 있어 그리고 나서 맞춘다
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTrail(next.slice(0, -1));
  }, [id, from]);
  return trail;
}
