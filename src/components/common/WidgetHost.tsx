"use client";
import type { ComponentType } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { lazyModules } from "@/lib/lazyModules";
import { widgetLoaders } from "@/widgets/registry.gen";
import { FAIL_TEXT, FailNote } from "./Fail";
import { Guard } from "./Guard";
import { useLazy } from "./useLazy";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyWidget = ComponentType<WidgetProps<any, any>>;
const widgets = lazyModules(widgetLoaders as Record<string, () => Promise<{ default: AnyWidget; meta: WidgetMeta }>>);

/** 이름으로 위젯을 불러와 그린다. 레슨·퍼즐·실험실이 모두 이것을 쓴다. */
export function WidgetHost({
  widget,
  params,
  onState,
  onFail,
}: {
  widget: string;
  params?: Record<string, unknown>;
  onState?: (state: unknown) => void;
  /** 위젯 대신 안내가 보이는 동안 true */
  onFail?: (failed: boolean) => void;
}) {
  const { status, mod } = useLazy(widgets, widget);

  if (status === "missing")
    return <FailNote key="missing" message={FAIL_TEXT.missing} name={widget} onShown={onFail} data={{ "data-missing": widget }} className="min-h-24" />;
  if (status === "failed")
    return (
      <FailNote
        key={`failed:${widget}`}
        message={FAIL_TEXT.offline}
        hint={FAIL_TEXT.offlineHint}
        name={widget}
        onRetry={() => widgets.fetch(widget)}
        onShown={onFail}
        className="min-h-56"
      />
    );
  if (!mod) return <div className="h-56 animate-pulse rounded-card bg-sunken" aria-label="불러오는 중" />;
  const Comp = mod.default;
  return (
    <Guard
      resetKey={widget}
      fallback={(retry) => <FailNote message={FAIL_TEXT.broken} name={widget} onRetry={retry} onShown={onFail} className="min-h-56" />}
    >
      <Comp params={params} onState={onState} />
    </Guard>
  );
}
