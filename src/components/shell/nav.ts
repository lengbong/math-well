import type { ComponentType } from "react";
import { ReviewNavIcon } from "@/components/review/ReviewNavIcon";
import { FlaskIcon, HomeIcon, MapIcon, RecordIcon } from "./icons";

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
  { href: "/me", label: "내 기록", Icon: RecordIcon, match: ["/me"] },
];

export function isActive(item: NavItem, pathname: string) {
  if (item.href === "/") return pathname === "/";
  return item.match.some((m) => pathname === m || pathname.startsWith(m + "/"));
}
