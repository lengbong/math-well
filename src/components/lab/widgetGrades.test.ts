// 위젯 → 학년 표를 만드는 셈(scripts/gen-registry.mjs)의 검사. 파일을 읽거나 쓰지 않는 순수 함수만 본다.
import { describe, expect, it } from "vitest";
import { GRADES } from "@/content/curriculum";
import { GRADE_ORDER, gradeOfLessonId, lowestWidgetGrades, widgetNamesIn } from "../../../scripts/gen-registry.mjs";

describe("gradeOfLessonId", () => {
  it("개념 id의 앞머리가 학년", () => {
    expect(gradeOfLessonId("e6-ratio")).toBe("e6");
    expect(gradeOfLessonId("h2-exp-log-function")).toBe("h2");
    expect(gradeOfLessonId("x9-unknown")).toBeNull();
    expect(gradeOfLessonId("registry")).toBeNull();
  });

  it("학년 순서가 교육과정(GRADES)과 같다", () => {
    expect(GRADE_ORDER).toEqual(GRADES.map((g) => g.id));
  });
});

describe("widgetNamesIn", () => {
  const lesson = `
    const lesson: Lesson = {
      hook: { title: "t", md: "m", widget: { widget: "RatioMixer", params: { a: 1 } } },
      steps: [{ id: "s", title: "s", blocks: [
        { type: "widget", widget: "BalanceScale", caption: "c" },
        { type: "check", question: { kind: "puzzle", prompt: "p", explain: "e", widget: 'CircleRoller', goal: (s) => !!s } },
        // { type: "widget", widget: "CommentedOut" },
        { type: "text", md: "위젯 이야기" },
      ] }],
      whys: [{ id: "w", question: "q", answer: [{ type: "widget", widget: "BalanceScale" }] }],
      challenges: [{ id: "c", title: "t", level: 1, question: { kind: "puzzle", widget:"H2ExpLogTiles", prompt: "p", explain: "e", goal: () => true } }],
    };`;

  it("도입·단계·퍼즐·왜?·도전 과제의 위젯 이름을 겹침 없이 이름순으로 모은다", () => {
    expect(widgetNamesIn(lesson)).toEqual(["BalanceScale", "CircleRoller", "H2ExpLogTiles", "RatioMixer"]);
  });

  it("블록 종류(type: \"widget\")나 타입 선언은 이름이 아니다", () => {
    expect(widgetNamesIn(`{ type: "widget" } widget: string; widget?: { widget: string }`)).toEqual([]);
  });
});

describe("lowestWidgetGrades", () => {
  const src = (...names: string[]) => names.map((n) => `{ type: "widget", widget: "${n}" }`).join("\n");

  it("위젯을 쓰는 레슨 가운데 가장 낮은 학년(읽는 순서와 상관없이)", () => {
    const table = lowestWidgetGrades([
      { id: "h1-quadratic", source: src("Parabola", "BalanceScale") },
      { id: "m1-linear-equation", source: src("BalanceScale") },
      { id: "m3-quadratic-function", source: src("Parabola") },
      { id: "e6-ratio", source: src("RatioMixer") },
    ]);
    expect(table).toEqual({ BalanceScale: "m1", Parabola: "m3", RatioMixer: "e6" });
    expect(Object.keys(table)).toEqual(["BalanceScale", "Parabola", "RatioMixer"]);
  });

  it("학년을 모르는 파일은 건너뛰고, 아무도 쓰지 않는 위젯은 표에 없다", () => {
    expect(lowestWidgetGrades([{ id: "draft-notes", source: src("Lonely") }])).toEqual({});
  });
});
