import { describe, expect, it } from "vitest";
import { CONCEPTS } from "@/content/concepts";
import { TERMS } from "@/content/terms";
import type { Concept } from "@/content/types";
import { buildIndex, linkify } from "./conceptLinks";

const c = (id: string, title: string, grade: Concept["grade"] = "h2"): Concept => ({
  id, title, grade, strand: "function", unit: "", summary: "", prereqs: [],
});
const index = buildIndex(
  [c("fn", "함수와 함숫값", "m2"), c("avg", "평균", "e6"), c("rate", "평균변화율"), c("dc", "미분계수"), c("d", "도함수와 미분법"), c("vec", "벡터", "h3")],
  { fn: ["함수"], d: ["도함수"] },
);
const run = (text: string, from = "d", ready: (id: string) => boolean = () => true) => linkify(text, from, new Set(), ready, index);

describe("linkify", () => {
  it("제목과 핵심 용어를 찾아 링크 조각으로 나눈다", () => {
    expect(run("미분계수를 모은 함수예요")).toEqual([{ id: "dc", text: "미분계수" }, "를 모은 ", { id: "fn", text: "함수" }, "예요"]);
  });
  it("겹치면 긴 낱말이 이긴다", () => {
    expect(run("평균변화율과 평균")).toEqual([{ id: "rate", text: "평균변화율" }, "과 ", { id: "avg", text: "평균" }]);
  });
  it("앞이 한글인 낱말 속은 건너뛴다", () => {
    expect(run("합성함수와 표본평균")).toEqual(["합성함수와 표본평균"]);
  });
  it("자기 자신·높은 학년·레슨 없는 개념은 걸지 않는다", () => {
    expect(run("도함수와 벡터")).toEqual(["도함수와 벡터"]);
    expect(run("미분계수", "d", () => false)).toEqual(["미분계수"]);
  });
  it("같은 개념은 처음 한 번만 건다", () => {
    expect(run("함수, 또 함수")).toEqual([{ id: "fn", text: "함수" }, ", 또 함수"]);
  });
});

describe("핵심 용어 사전", () => {
  const ids = new Set(CONCEPTS.map((x) => x.id));
  it("있는 개념 id만 쓴다", () => {
    expect(Object.keys(TERMS).filter((id) => !ids.has(id))).toEqual([]);
  });
  it("한 낱말은 한 개념에만, 두 글자 이상", () => {
    const owner = new Map<string, string>();
    const bad: string[] = [];
    for (const x of CONCEPTS)
      for (const t of [x.title, ...(TERMS[x.id] ?? [])]) {
        if (t.length < 2 || (owner.has(t) && owner.get(t) !== x.id)) bad.push(`${x.id}:${t}`);
        owner.set(t, x.id);
      }
    expect(bad).toEqual([]);
  });
});
