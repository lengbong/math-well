import type { Metadata } from "next";
import { LabView } from "@/components/lab/LabView";

export const metadata: Metadata = {
  title: "실험실",
  description: "모든 수학 위젯을 목적 없이 자유롭게 만져 보는 곳이에요.",
};

export default function LabPage() {
  return <LabView />;
}
