"use client";
import { FAIL_TEXT, FailMark, FailNote } from "@/components/common/Fail";
import { Guard } from "@/components/common/Guard";
import { animSize, retryAnim, stillTime, useAnim } from "./load";

type Props = {
  anim: string;
  t?: number;
  params?: Record<string, unknown>;
  className?: string;
  /** 화면 낭독기용(기본: meta.title) */
  label?: string;
  /**
   * 안 나올 때 [다시 시도] 단추를 둔다. 단추를 둘 수 있는 넓은 자리에서만 —
   * 만화 소품·작은 카드(링크·단추 안)는 단추 없는 빈 그림이 된다.
   */
  retry?: boolean;
};

/**
 * 움직이는 그림의 한 장면을 정지 그림으로(만화 소품·한 장 정리 카드). t가 없으면 meta.still(없으면 마지막 장면).
 * 미리 넣어 둔 모듈(primeAnim)이면 서버 렌더에서도 바로 그린다.
 */
export function AnimStill(props: Props) {
  const { anim, retry, className } = props;
  return (
    <Guard
      resetKey={anim}
      fallback={(again) =>
        retry ? <FailNote message={FAIL_TEXT.broken} name={anim} onRetry={again} className="aspect-[16/10] w-full" /> : <FailMark className={className} />
      }
    >
      <Still {...props} />
    </Guard>
  );
}

function Still({ anim, t, params, className, label, retry }: Props) {
  const { status, mod } = useAnim(anim);
  if (status === "missing" || status === "failed") {
    const message = status === "failed" ? FAIL_TEXT.offline : FAIL_TEXT.missing;
    if (!retry) return <FailMark label={message} className={className} />;
    return (
      <FailNote
        key={`${status}:${anim}`}
        message={message}
        hint={status === "failed" ? FAIL_TEXT.offlineHint : undefined}
        name={anim}
        onRetry={status === "failed" ? () => retryAnim(anim) : undefined}
        data={status === "missing" ? { "data-missing": anim } : undefined}
        className="aspect-[16/10] w-full"
      />
    );
  }
  if (!mod)
    return (
      <div
        role="img"
        aria-label="불러오는 중"
        aria-busy="true"
        className={["aspect-[16/10] animate-pulse rounded-card bg-sunken", className].filter(Boolean).join(" ")}
      />
    );
  const [w, h] = animSize(mod);
  const Scene = mod.default;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label ?? mod.meta.title} data-anim-still={anim} className={className ?? "block h-auto w-full"}>
      <Scene t={t ?? stillTime(mod)} params={params} />
    </svg>
  );
}
