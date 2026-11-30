"use client";
/**
 * viewBox로 그린 SVG가 좁은 화면에서 줄어들 때 글자가 너무 작아지지 않게 하는 도우미(중1 위젯 공용).
 * 그림이 화면에서 k배(k < 1)로 줄면, viewBox 단위 글자 크기를 min ÷ k 이상으로 키워 화면에서 min px 아래로 내려가지 않게 한다.
 * 넓은 화면(k ≥ 1)에서는 원래 크기 그대로다.
 *
 *   const { ref, fs } = useSvgFit(VW);
 *   <svg ref={ref} viewBox={`0 0 ${VW} ${VH}`}> <text fontSize={fs(12)}>…</text> </svg>
 */
import { useCallback, useEffect, useRef, useState } from "react";

export function useSvgFit(viewBoxWidth: number, min = 11.5) {
  const ref = useRef<SVGSVGElement>(null);
  const [k, setK] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setK(Math.round((w / viewBoxWidth) * 50) / 50);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [viewBoxWidth]);
  /** 화면에서 min px보다 작아지지 않는 글자 크기(viewBox 단위) */
  const fs = useCallback((size: number) => (k < 1 ? Math.max(size, Math.ceil((min / k) * 2) / 2) : size), [k, min]);
  return { ref, fs, k };
}
