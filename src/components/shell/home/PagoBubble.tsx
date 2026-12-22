import type { ReactNode } from "react";
import { Pago, pagoViewBox } from "@/story";
import type { Mood, Pose } from "@/content/types";
import { GROUND_Y, PAGO_X, WELL_VIEW, type WellModel } from "./well";
import { WellSection } from "./WellSection";
import { Bone } from "@/components/common/Bones";

/**
 * 홈 첫 화면: 길잡이 파고의 말풍선 + 우물 그림.
 * 파고는 우물 그림의 땅 위(우물 왼쪽)에 서 있고, 말풍선 꼬리가 파고를 가리킨다.
 * - 좁은 화면: 말풍선 → 우물(가운데, 최대 20rem). 꼬리는 말풍선 아래, 파고 머리 위.
 * - sm 이상: 말풍선 | 우물(sm 17rem, lg 22rem). 꼬리는 말풍선 오른쪽, 파고 얼굴 높이.
 * 꼬리 자리는 아래 그림 크기에서 계산했다(파고 x = 그림 폭의 PAGO_X/360).
 * `below`는 말풍선 아래(sm 이상) / 우물 아래(좁은 화면)에 둘 것(최근 모은 카드).
 */
export function PagoHero({
  children,
  model,
  caption,
  mood = "happy",
  pose = "stand",
  below,
}: {
  children: ReactNode;
  /** 아직 기록을 읽기 전이면 null — 우물 자리만 비워 둔다 */
  model: WellModel | null;
  caption: ReactNode;
  mood?: Mood;
  pose?: Pose;
  below?: ReactNode;
}) {
  const left = `${(PAGO_X / WELL_VIEW.w) * 100}%`;
  const top = `${(GROUND_Y / WELL_VIEW.h) * 100}%`;
  // 파고 그림의 기준점(발 아래 가운데)이 땅 위 (PAGO_X, GROUND_Y)에 오게 옮긴다.
  // svg 네모의 아래 가장자리는 발보다 조금 아래라서(그림자 자리) 그냥 -100%로 올리면 발이 떠 보인다.
  const [vx, vy, vs] = pagoViewBox(pose).split(" ").map(Number);
  const anchor = `translate(${((vx / vs) * 100).toFixed(2)}%, ${((vy / vs) * 100).toFixed(2)}%)`;
  return (
    <section className="grid items-start gap-x-6 gap-y-3 pt-1 sm:grid-cols-[minmax(0,1fr)_17rem] sm:pt-4 lg:grid-cols-[minmax(0,1fr)_22rem]" aria-label="길잡이 파고의 인사">
      <div className="relative rounded-card border border-line bg-surface p-5 shadow-card sm:p-7">
        {children}
        {/* 말풍선 꼬리 */}
        <span
          aria-hidden
          className="absolute -bottom-[9px] left-[calc(50%_-_113px)] h-4 w-4 rotate-45 border-r border-b border-line bg-surface sm:-right-[9px] sm:bottom-auto sm:left-auto sm:top-7 sm:border-t sm:border-b-0 lg:top-9"
        />
      </div>

      <figure className="mx-auto w-full max-w-[20rem] sm:col-start-2 sm:row-span-2 sm:row-start-1 sm:max-w-none">
        <div className="relative">
          {model ? (
            <WellSection model={model} />
          ) : (
            <div style={{ aspectRatio: `${WELL_VIEW.w} / ${WELL_VIEW.h}`, paddingTop: top }}>
              <Bone className="h-full" />
            </div>
          )}
          <div className="pointer-events-none absolute" style={{ left, top, transform: anchor }} aria-hidden>
            <Pago size={52} mood={mood} pose={pose} className="block sm:hidden" />
            <Pago size={46} mood={mood} pose={pose} className="hidden sm:block lg:hidden" />
            <Pago size={60} mood={mood} pose={pose} className="hidden lg:block" />
          </div>
        </div>
        <figcaption className="mt-1.5 text-center text-sm text-ink-soft">{caption}</figcaption>
      </figure>

      {below && <div className="min-w-0 pt-3 sm:col-start-1 sm:row-start-2 sm:pt-5">{below}</div>}
    </section>
  );
}
