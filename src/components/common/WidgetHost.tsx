"use client";
import { useEffect, useState, type ComponentType } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { widgetLoaders } from "@/widgets/registry.gen";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyWidget = ComponentType<WidgetProps<any, any>>;
const cache = new Map<string, { Comp: AnyWidget; meta: WidgetMeta }>();

/** 이름으로 위젯을 불러와 그린다. 레슨·퍼즐·실험실이 모두 이것을 쓴다. */
export function WidgetHost({
  widget,
  params,
  onState,
}: {
  widget: string;
  params?: Record<string, unknown>;
  onState?: (state: unknown) => void;
}) {
  const [, bump] = useState(0);
  const loaded = cache.get(widget);
  const missing = !widgetLoaders[widget];

  useEffect(() => {
    if (cache.has(widget) || !widgetLoaders[widget]) return;
    let alive = true;
    widgetLoaders[widget]().then((m) => {
      cache.set(widget, { Comp: m.default, meta: m.meta });
      if (alive) bump((n) => n + 1);
    });
    return () => {
      alive = false;
    };
  }, [widget]);

  if (missing)
    return <div className="rounded-card border border-dashed border-line p-6 text-sm text-ink-faint">위젯 “{widget}”을 찾지 못했어요.</div>;
  if (!loaded) return <div className="h-56 animate-pulse rounded-card bg-sunken" aria-label="불러오는 중" />;
  const { Comp } = loaded;
  return <Comp params={params} onState={onState} />;
}
