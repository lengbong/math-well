"use client";
import { useEffect } from "react";
import { watchTheme } from "@/lib/theme";

/** 화면 밝기 설정을 <html>에 이어 준다(그리는 것은 없다) */
export function ThemeBridge() {
  useEffect(() => watchTheme(), []);
  return null;
}
