import type { ComponentType } from "react";
import { ReviewNavIcon } from "@/components/review/ReviewNavIcon";
import { CardsIcon, FlaskIcon, HomeIcon, MapIcon, RecordIcon } from "./icons";

export interface NavItem {
  href: string;
  label: string;
  Icon: ComponentType<{ className?: string }>;
  /** 이 경로들 아래에 있으면 활성으로 본다 */
  match: string[];
}

export const NAV: NavItem[] = [
  { href: "/", label: "홈", Icon: HomeIcon, match: [] },
  // 레슨(/concept/…)은 지도에서 내려가는 곳이라 지도 탭을 켠다
  { href: "/map", label: "개념 지도", Icon: MapIcon, match: ["/map", "/concept"] },
  // 아이콘에 오늘 복습할 개념 수가 붙는다
  { href: "/review", label: "복습", Icon: ReviewNavIcon, match: ["/review"] },
  { href: "/lab", label: "실험실", Icon: FlaskIcon, match: ["/lab"] },
  // 도감(/cards)은 내 기록에서 들어가는 곳이라 좁은 화면에서는 내 기록을 켠다
  { href: "/me", label: "내 기록", Icon: RecordIcon, match: ["/me", "/cards"] },
];

/**
 * 위쪽 내비에만, 넓은 창(lg 이상)에서만 더 보이는 메뉴. 아래 탭바는 다섯 칸이 꽉 차서 넣지 않는다 —
 * 좁은 화면에서는 내 기록 안의 "한 장 정리 도감"으로 간다.
 */
export const WIDE_NAV: NavItem[] = [{ href: "/cards", label: "도감", Icon: CardsIcon, match: ["/cards"] }];

export function isActive(item: NavItem, pathname: string) {
  if (item.href === "/") return pathname === "/";
  return item.match.some((m) => pathname === m || pathname.startsWith(m + "/"));
}
