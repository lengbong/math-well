"use client";
import { useMapView } from "./mapView";

/**
 * 지도 머리말. 보기 방식에 맞춰 말한다: 선은 지도 보기에만 있으니 목록 보기에서는 선 이야기를 하지 않는다.
 * 보기 방식을 아직 모를 때(서버에서 그릴 때 · 기록을 읽기 전)는 폭으로 가른다 — 처음 보기도 같은 폭(640px)에서 갈린다.
 */
export function MapIntro() {
  const view = useMapView((s) => s.view);
  return (
    <p className="text-sm text-ink-soft">
      위는 초6, 아래로 내려갈수록 고3이에요.{" "}
      {view !== "list" && <span className={view ? undefined : "max-sm:hidden"}>선은 &ldquo;먼저 알아야 하는&rdquo; 관계예요.</span>}
      {view !== "map" && <span className={view ? undefined : "sm:hidden"}>개념을 누르면 먼저 알아야 하는 개념을 알려 줘요.</span>}
    </p>
  );
}
