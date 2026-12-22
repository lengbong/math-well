import { describe, expect, it } from "vitest";
import lesson from "@/content/lessons/e6-ratio";
import script from "@/content/teacher/e6-ratio";
import type { Lesson, TeacherScript } from "@/content/types";
import { buildClassPlan, checkTeacherScript } from "./plan";

describe("buildClassPlan (e6-ratio)", () => {
  const plan = buildClassPlan(lesson, script);

  it("도입 + 단계마다 마디 하나", () => {
    expect(plan.segments).toHaveLength(lesson.steps.length + 1);
    expect(plan.segments[0].kind).toBe("hook");
    expect(plan.segments.slice(1).map((s) => s.stepId)).toEqual(lesson.steps.map((s) => s.id));
  });

  it("도입은 위젯을 만질 때까지 기다리고, 뒤이어 after를 말한다", () => {
    const hook = plan.segments[0];
    expect(hook.beats[0]).toMatchObject({ at: "hook", wait: "touch" });
    expect(hook.beats[0].onTouch?.length).toBe(script.hook.onTouch!.length);
    expect(hook.beats[1]).toMatchObject({ at: null, wait: "speech" });
  });

  it("단계의 블록은 빠짐없이 차례로 박자가 되고, 끝에서 다음 단계를 기다린다", () => {
    lesson.steps.forEach((step, i) => {
      const beats = plan.segments[i + 1].beats;
      const blocks = beats.filter((b) => b.block !== null).map((b) => b.block);
      expect(blocks).toEqual(step.blocks.map((_, j) => j));
      expect(beats.at(-1)?.wait).toBe("next-step");
      beats.forEach((b) => {
        if (b.block === null) return;
        const type = step.blocks[b.block].type;
        expect(b.at).toBe(`${step.id}.${b.block}`);
        expect(b.wait).toBe(type === "widget" || type === "anim" ? "touch" : type === "check" ? "solve" : "speech");
        expect(b.lines.length).toBeGreaterThan(0);
      });
    });
  });

  it("대본의 말을 쓰고, 없는 블록은 블록 내용을 읽는다", () => {
    const notation = plan.segments.find((s) => s.stepId === "ratio-notation")!;
    expect(notation.beats[0].lines[0].md).toContain("이번에는 두 수를"); // intro
    const check = notation.beats.find((b) => b.at === "ratio-notation.5")!;
    // 대본에 say가 없는 문제 → "문제를 풀어 볼까요?" + 문제 글
    expect(check.lines[0].md).toBe("문제를 풀어 볼까요?");
    expect(check.lines[1].md).toContain("물 5컵에 대한 원액 2컵의 비");
    expect(check.onSolve?.[0].md).toContain("$2 : 5$");
    const same = plan.segments.find((s) => s.stepId === "same-ratio")!;
    const text = same.beats.find((b) => b.at === "same-ratio.1")!;
    expect(text.lines[0].md).toBe((lesson.steps[3].blocks[1] as { md: string }).md);
  });

  it("소리(say)에는 수식 기호가 남지 않는다", () => {
    const all = [
      ...plan.greeting,
      ...plan.closing,
      ...plan.segments.flatMap((s) => s.beats.flatMap((b) => [...b.lines, ...(b.onTouch ?? []), ...(b.onSolve ?? []), ...(b.onMiss ?? [])])),
      ...Object.values(plan.questions).flatMap((q) => [...q.hints, ...q.onSolve]),
    ];
    for (const l of all) expect(l.say, l.md).not.toMatch(/[$\\{}*]/);
  });

  it("본문 문제와 도전 과제는 자리로 찾는다", () => {
    expect(Object.keys(plan.questions).sort()).toEqual(
      [
        "compare-two-ways.2",
        "ratio-notation.5",
        "ratio-value.4",
        "same-ratio.2",
        "same-ratio.4",
        "percent.4",
        ...lesson.challenges.map((c) => `c:${c.id}`),
      ].sort(),
    );
    expect(plan.questions["ratio-value.4"].hints).toHaveLength(2);
    expect(plan.questions["c:which-stronger"].onSolve[0].md).toContain("보스");
    expect(plan.whys).toEqual(lesson.whys.map((w) => w.question));
  });

  it("단계 끝말을 쓰지 않으면 마지막 단계는 '단계 모두 마치기'를 안내한다", () => {
    const bare: TeacherScript = { conceptId: "e6-ratio", greeting: ["안녕"], hook: { say: ["봐요"] }, steps: {}, closing: ["끝"] };
    const p = buildClassPlan(lesson, bare);
    expect(p.segments[1].beats.at(-1)?.lines[0].md).toContain("'다음 단계'");
    expect(p.segments.at(-1)?.beats.at(-1)?.lines[0].md).toContain("'단계 모두 마치기'");
  });
});

describe("checkTeacherScript", () => {
  it("e6-ratio 대본은 문제가 없다", () => {
    expect(checkTeacherScript(lesson, script)).toEqual([]);
  });

  it("없는 단계·블록, 종류와 맞지 않는 칸, 닫히지 않은 수식을 찾는다", () => {
    const bad: TeacherScript = {
      conceptId: "e6-ratio",
      greeting: [],
      hook: { say: ["봐요"] },
      steps: {
        nope: {},
        "ratio-notation": { blocks: { 9: { say: ["?"] }, 1: { onTouch: ["?"] }, 0: { onSolve: ["?"] }, 5: { say: ["$2 : 3"] } } },
      },
      closing: ["끝"],
    };
    const errors = checkTeacherScript(lesson, bad);
    expect(errors).toEqual(
      expect.arrayContaining([
        "greeting이 비었어요",
        "없는 단계 id: nope",
        "ratio-notation: 없는 블록 번호 9",
        expect.stringContaining("ratio-notation.1: 위젯·움직이는 그림이 아닌데 onTouch"),
        expect.stringContaining("ratio-notation.0: 문제가 아닌데 onSolve"),
        expect.stringContaining("수식 $가 닫히지 않았어요"),
      ]),
    );
  });

  it("도입에 위젯이 없는 레슨에 hook.onTouch를 쓰면 알려 준다", () => {
    const noWidget: Lesson = { ...lesson, hook: { title: "t", md: "m" } };
    expect(checkTeacherScript(noWidget, script)).toContain("도입에 위젯이 없는데 hook.onTouch가 있어요");
  });
});
