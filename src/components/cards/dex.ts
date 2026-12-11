/**
 * 한 장 정리 도감(/cards)의 모델(순수 함수): 카드를 교육과정 순서로 학년마다 묶고, 갈래로 거르고, 모은 수를 센다.
 * 카드 = 개념 하나(212장). 익힌 개념의 카드가 "모은 카드"다 — 따로 저장하지 않고 기록에서 다시 센다.
 */
import { GRADES, STRANDS } from "@/content/curriculum";
import type { Concept, GradeId, Mood, Pose, StrandId } from "@/content/types";

export type DexFilter = StrandId | "all";

export interface DexSection {
  grade: GradeId;
  /** "초등 6학년" */
  label: string;
  /** "초6" */
  short: string;
  /** 거른 뒤 이 학년의 카드(교육과정 순서) */
  concepts: Concept[];
  /** 거른 뒤 이 학년에서 모은 수 */
  collected: number;
}

export interface DexCount {
  collected: number;
  total: number;
}

export interface DexModel {
  /** 카드가 하나라도 남은 학년만 */
  sections: DexSection[];
  /** 모든 카드(거르기와 상관없이) */
  all: DexCount;
  /** 거른 뒤 보이는 카드 */
  shown: DexCount;
  /** 갈래마다(거르기 단추에 적는다) */
  strands: ({ id: StrandId; label: string } & DexCount)[];
}

/** all은 교육과정 순서여야 한다(CONCEPTS). collected = 익힌 개념 id */
export function dexModel(all: readonly Concept[], collected: ReadonlySet<string>, filter: DexFilter = "all"): DexModel {
  const has = (c: Concept) => collected.has(c.id);
  const count = (list: readonly Concept[]): DexCount => ({ collected: list.filter(has).length, total: list.length });
  const shownList = filter === "all" ? all : all.filter((c) => c.strand === filter);
  const sections: DexSection[] = [];
  for (const g of GRADES) {
    const concepts = shownList.filter((c) => c.grade === g.id);
    if (!concepts.length) continue;
    sections.push({ grade: g.id, label: g.label, short: g.short, concepts, collected: concepts.filter(has).length });
  }
  return {
    sections,
    all: count(all),
    shown: count(shownList),
    strands: STRANDS.map((s) => ({ id: s.id, label: s.label, ...count(all.filter((c) => c.strand === s.id)) })),
  };
}

/** 도감 위에서 파고가 하는 짧은 말(가르치지 않는다) */
export function dexNote({ collected, total }: DexCount): { mood: Mood; pose: Pose; text: string } {
  if (collected === 0) return { mood: "happy", pose: "point", text: "개념 하나를 끝까지 익히면 첫 카드가 여기 모여요." };
  if (collected >= total) return { mood: "proud", pose: "cheer", text: `${total}장을 모두 모았어요. 우물 바닥까지 팠네요!` };
  return { mood: "happy", pose: "stand", text: "모은 카드는 눌러서 크게 보고, 빈자리는 눌러서 배우러 가요." };
}

/** 주소 끝 #<개념 id>(레슨 마무리의 "도감 보기")가 가리키는 카드. 개념이 아니면 null */
export function hashTarget(hash: string, all: readonly Concept[]): string | null {
  let id = hash.replace(/^#/, "");
  try {
    id = decodeURIComponent(id);
  } catch {
    return null;
  }
  return id && all.some((c) => c.id === id) ? id : null;
}

/** 학년 건너뛰기 단추·제목의 앵커 id */
export const gradeAnchor = (g: GradeId) => `grade-${g}`;
