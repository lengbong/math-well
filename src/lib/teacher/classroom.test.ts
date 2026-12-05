import { describe, expect, it } from "vitest";
import lesson from "@/content/lessons/e6-ratio";
import script from "@/content/teacher/e6-ratio";
import { buildClassPlan } from "./plan";
import { classReducer, classView, initialClass, stuckTarget, type ClassEvent, type ClassState } from "./classroom";

const plan = buildClassPlan(lesson, script);

/** 사건을 차례로 보내고 마지막 결과와 지금까지 한 말을 돌려준다 */
function run(events: ClassEvent[], from: ClassState = initialClass) {
  let state = from;
  const said: string[] = [];
  let last: string[] | null = null;
  for (const ev of events) {
    const r = classReducer(plan, state, ev);
    state = r.state;
    last = r.say ? r.say.map((l) => l.md) : null;
    if (r.say) said.push(...r.say.map((l) => l.md));
  }
  return { state, said, last };
}

/** 말을 마칠 때까지 spoken을 보낸다(기다리는 박자에서 멈춘다) */
function speakThrough(state: ClassState, max = 50) {
  let s = state;
  const said: string[] = [];
  for (let i = 0; i < max && s.phase === "speaking"; i++) {
    const r = classReducer(plan, s, { t: "spoken" });
    s = r.state;
    if (r.say) said.push(...r.say.map((l) => l.md));
  }
  return { state: s, said };
}

describe("classReducer — 처음 수업", () => {
  it("인사 → 도입 이야기를 하고 위젯을 만질 때까지 기다린다", () => {
    const { state, said } = run([{ t: "start", step: 0, fresh: true }]);
    expect(said[0]).toBe(script.greeting[0]);
    expect(said).toContain(script.hook.say[0]);
    expect(state.phase).toBe("speaking");
    const done = speakThrough(state).state;
    expect(done.phase).toBe("waiting");
    expect(classView(plan, done)).toMatchObject({ step: null, pointAt: "hook", waitingFor: "touch" });
  });

  it("만지면 칭찬 → after → 첫 단계 소개로 넘어간다", () => {
    const waiting = speakThrough(run([{ t: "start", step: 0, fresh: true }]).state).state;
    const touched = run([{ t: "touch", at: "hook" }], waiting);
    expect(touched.last).toEqual(script.hook.onTouch);
    // 다시 만져도 되풀이하지 않고, 상태도 그대로(화면이 다시 그리지 않는다)
    const again = classReducer(plan, touched.state, { t: "touch", at: "hook" });
    expect(again.say).toBeNull();
    expect(again.state).toBe(touched.state);
    const after = classReducer(plan, touched.state, { t: "spoken" });
    expect(after.say?.map((l) => l.md)).toEqual(script.hook.after);
    const step1 = classReducer(plan, after.state, { t: "spoken" });
    expect(step1.state.seg).toBe(1);
    expect(step1.say?.[0].md).toBe(script.steps["compare-two-ways"].intro![0]);
    expect(classView(plan, step1.state)).toMatchObject({ step: 0, revealUpTo: -1, pointAt: "compare-two-ways.start" });
  });

  it("말 박자는 하나씩 칠판에 꺼내고, 위젯에서 멈춘다", () => {
    let s = speakThrough(run([{ t: "start", step: 0, fresh: true }]).state).state;
    s = speakThrough(classReducer(plan, s, { t: "touch", at: "hook" }).state).state;
    // 단계 1: intro → text0 → widget1(기다림)
    expect(classView(plan, s)).toMatchObject({ step: 0, revealUpTo: 1, pointAt: "compare-two-ways.1", waitingFor: "touch" });
  });
});

describe("classReducer — 문제", () => {
  /** 단계 1의 문제(블록 2) 앞까지 */
  function atCheck() {
    let s = speakThrough(run([{ t: "start", step: 0, fresh: true }]).state).state;
    s = speakThrough(classReducer(plan, s, { t: "touch", at: "hook" }).state).state;
    s = speakThrough(classReducer(plan, s, { t: "touch", at: "compare-two-ways.1" }).state).state;
    return s;
  }

  it("문제 박자에서 기다리고, 맞히면 대본의 칭찬을 하고 다음으로", () => {
    const s = atCheck();
    expect(classView(plan, s)).toMatchObject({ pointAt: "compare-two-ways.2", waitingFor: "solve" });
    expect(s.focus).toBe("compare-two-ways.2");
    const r = classReducer(plan, s, { t: "solved", at: "compare-two-ways.2" });
    expect(r.say?.map((l) => l.md)).toEqual(script.steps["compare-two-ways"].blocks![2].onSolve);
    const next = speakThrough(r.state).state;
    expect(classView(plan, next)).toMatchObject({ pointAt: "compare-two-ways.end", waitingFor: "next-step" });
  });

  it("틀리면 대본의 격려, 기다림은 그대로", () => {
    const s = atCheck();
    const r = classReducer(plan, s, { t: "miss", at: "compare-two-ways.2" });
    expect(r.say?.map((l) => l.md)).toEqual(script.steps["compare-two-ways"].blocks![2].onMiss);
    const after = classReducer(plan, r.state, { t: "spoken" }).state;
    expect(after).toMatchObject({ seg: s.seg, beat: s.beat, phase: "waiting", misses: 1 });
  });

  it("대본에 격려가 없으면 기본 격려를 돌아가며", () => {
    const s = atCheck();
    const a = classReducer(plan, s, { t: "miss", at: "c:find-base" });
    const b = classReducer(plan, a.state, { t: "miss", at: "c:find-base" });
    expect(a.say?.[0].md).not.toBe(b.say?.[0].md);
  });

  it("막혔어요 → 아직 읽지 않은 힌트부터, 힌트가 떨어지면 왜?를 권한다", () => {
    let s = atCheck();
    const hints = plan.questions["compare-two-ways.2"].hints.map((h) => h.md);
    const r1 = classReducer(plan, s, { t: "stuck" });
    expect(r1.say?.[1].md).toBe(hints[0]);
    s = r1.state;
    // 아이가 힌트 2를 직접 열었다
    const r2 = classReducer(plan, s, { t: "hint", at: "compare-two-ways.2", n: 2 });
    expect(r2.say?.[1].md).toBe(hints[1]);
    s = r2.state;
    const r3 = classReducer(plan, s, { t: "stuck" });
    expect(r3.say?.[1].md).toContain(lesson.whys[0].question);
  });

  it("막혔어요의 대상은 맞히지 않은 문제만", () => {
    const s = atCheck();
    expect(stuckTarget(plan, s)).toBe("compare-two-ways.2");
    expect(stuckTarget(plan, { ...s, solved: ["compare-two-ways.2"] })).toBeNull();
    expect(stuckTarget(plan, { ...s, focus: "c:find-base" })).toBe("c:find-base");
    expect(stuckTarget(plan, { ...s, focus: "c:find-base", solved: ["c:find-base"] })).toBe("compare-two-ways.2");
  });

  it("이미 맞힌 문제 박자에 들어가면 넘어간다", () => {
    let s = atCheck();
    // 다른 단계의 문제를 먼저 맞혀 둔 기록
    s = { ...s, solved: ["ratio-notation.5"] };
    s = speakThrough(classReducer(plan, s, { t: "solved", at: "compare-two-ways.2" }).state).state;
    s = speakThrough(classReducer(plan, s, { t: "next-step", step: 1 }).state).state;
    // ratio-notation: intro, widget0(기다림)
    s = speakThrough(classReducer(plan, s, { t: "touch", at: "ratio-notation.0" }).state).state;
    expect(classView(plan, s)).toMatchObject({ step: 1, pointAt: "ratio-notation.end", waitingFor: "next-step" });
  });

  it("다른 곳의 문제를 맞히면 짧게 칭찬하고 하던 박자를 이어 간다", () => {
    const s = atCheck();
    const r = classReducer(plan, s, { t: "solved", at: "c:find-base" });
    expect(r.say?.[0].md).toBe("맞았어요!");
    const after = classReducer(plan, r.state, { t: "spoken" }).state;
    expect(after).toMatchObject({ seg: s.seg, beat: s.beat, phase: "waiting" });
    expect(after.solved).toContain("c:find-base");
  });
});

describe("classReducer — 단계 넘기기와 마무리", () => {
  it("단계 끝에서는 '계속'으로 넘어가지 않고 '다음 단계'를 기다린다", () => {
    let s = run([{ t: "start", step: 1, fresh: false }]).state;
    s = speakThrough(s).state;
    s = speakThrough(classReducer(plan, s, { t: "touch", at: "ratio-notation.0" }).state).state;
    s = speakThrough(classReducer(plan, s, { t: "solved", at: "ratio-notation.5" }).state).state;
    expect(classView(plan, s).waitingFor).toBe("next-step");
    expect(classReducer(plan, s, { t: "continue" }).say).toBeNull();
    const n = classReducer(plan, s, { t: "next-step", step: 2 });
    expect(n.state.seg).toBe(3);
  });

  it("이어 하기는 인사 + 이어 하기 말 + 그 단계부터", () => {
    const { said, state } = run([{ t: "start", step: 2, fresh: false }]);
    expect(said.slice(0, 3)).toEqual([...script.greeting, ...script.resume!]);
    expect(state.seg).toBe(3);
  });

  it("단계를 다 마친 뒤 시작하면 마무리 말을 하고 끝난다", () => {
    const r = run([{ t: "start", step: lesson.steps.length, fresh: false }]);
    expect(r.said.slice(-script.closing.length)).toEqual(script.closing);
    const done = classReducer(plan, r.state, { t: "spoken" }).state;
    expect(done.phase).toBe("done");
    expect(classView(plan, done)).toMatchObject({ step: null, waitingFor: "done" });
    // 마무리 뒤에도 도전 과제에는 반응한다
    const praise = classReducer(plan, done, { t: "solved", at: "c:which-stronger" });
    expect(praise.say?.[0].md).toContain("보스");
  });

  it("마지막 단계에서 '단계 모두 마치기'를 누르면 마무리로", () => {
    const last = lesson.steps.length - 1;
    const s = run([{ t: "start", step: last, fresh: false }]).state;
    const r = classReducer(plan, s, { t: "next-step", step: lesson.steps.length });
    expect(r.say?.map((l) => l.md)).toEqual(script.closing);
  });

  it("'계속'은 말을 끊고 다음 박자로, '다시 듣기'는 지금 박자를 다시", () => {
    const s = run([{ t: "start", step: 0, fresh: true }]).state;
    const replay = classReducer(plan, s, { t: "replay" });
    expect(replay.say?.map((l) => l.md)).toEqual(script.hook.say);
    // 도입은 위젯을 기다리는 박자라 '계속'을 누르면 다음 박자로 넘어간다(만지지 않아도 된다)
    const c = classReducer(plan, s, { t: "continue" });
    expect(c.say?.map((l) => l.md)).toEqual(script.hook.after);
  });

  it("만진 뒤의 칭찬이 끊겼으면 '다시 듣기'는 칭찬을 다시 하고 넘어간다", () => {
    let s = speakThrough(run([{ t: "start", step: 0, fresh: true }]).state).state;
    s = classReducer(plan, s, { t: "touch", at: "hook" }).state;
    s = classReducer(plan, s, { t: "paused" }).state;
    const r = classReducer(plan, s, { t: "replay" });
    expect(r.say?.map((l) => l.md)).toEqual(script.hook.onTouch);
    expect(classReducer(plan, r.state, { t: "spoken" }).say?.map((l) => l.md)).toEqual(script.hook.after);
  });

  it("말이 끊기면(AI 답) 그 자리에서 기다린다", () => {
    const s = run([{ t: "start", step: 0, fresh: true }]).state;
    const p = classReducer(plan, s, { t: "paused" }).state;
    expect(p).toMatchObject({ phase: "waiting", seg: 0, beat: 0 });
    expect(classReducer(plan, p, { t: "spoken" }).say).toBeNull();
  });
});
