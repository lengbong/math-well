import { describe, expect, it } from "vitest";
import { BEFORE_PAINT } from "./beforePaint";

type Items = Record<string, unknown>;

/** 저장소 흉내. Object.keys로 훑어도 넣은 이름만 나온다 */
function storage(items: Items) {
  const box = Object.create({
    getItem(this: Record<string, string>, k: string) {
      return Object.hasOwn(this, k) ? this[k] : null;
    },
  }) as Record<string, string>;
  for (const [k, v] of Object.entries(items)) box[k] = typeof v === "string" ? v : JSON.stringify(v);
  return box;
}

/** 스크립트를 돌리고 <html>에 붙은 표시를 돌려준다 */
function marks(path: string, local: Items | null = {}, session: Items = {}) {
  const url = new URL(path, "https://x.test");
  const out: Record<string, string> = {};
  const document = { documentElement: { setAttribute: (k: string, v: string) => (out[k] = v) } };
  const blocked = new Proxy({}, { get: () => { throw new Error("막힘"); }, ownKeys: () => { throw new Error("막힘"); } });
  new Function("location", "document", "localStorage", "sessionStorage", BEFORE_PAINT)(
    { pathname: url.pathname, search: url.search },
    document,
    local ? storage(local) : blocked,
    local ? storage(session) : blocked,
  );
  return out;
}

const family = (...ids: string[]) => ({ v: 1, profiles: ids.map((id) => ({ id, name: id })), lastId: null });
const record = (concept: string, stepsDone: string[]) => ({ state: { concepts: { [concept]: { stepsDone } } }, version: 1 });
const LESSON = "/math-well/concept/e6-ratio/";
const closed = { "data-mw-hook": "closed" };
const trail = { "data-mw-trail": "" };

describe("첫 그림 전 표시(BEFORE_PAINT)", () => {
  it("처음 온 학생과 레슨이 아닌 화면에는 아무 표시도 하지 않는다", () => {
    expect(marks(LESSON)).toEqual({});
    expect(marks("/math-well/", { "mathwell:profiles": family("a"), "mathwell:progress:a": record("e6-ratio", ["s"]) })).toEqual({});
  });

  it("이 레슨의 단계를 마친 학생에게만 도입을 접는다", () => {
    const of = (r: unknown) => marks(LESSON, { "mathwell:profiles": family("a"), "mathwell:progress:a": r });
    expect(of(record("e6-ratio", ["s"]))).toEqual(closed);
    expect(of(record("e6-ratio", []))).toEqual({});
    expect(of(record("e6-proportion", ["s"]))).toEqual({});
  });

  it("아이가 둘이면 이 탭에서 고른 아이의 기록을 본다", () => {
    const local = { "mathwell:profiles": family("a", "b"), "mathwell:progress:a": record("e6-ratio", ["s"]) };
    expect(marks(LESSON, local, { "mathwell:picked": "a" })).toEqual(closed);
    expect(marks(LESSON, local, { "mathwell:picked": "b" })).toEqual({});
  });

  it("프로필이 없는 학생이 이어서 하던 레슨도 접는다", () => {
    expect(marks(LESSON, { "mathwell:progress": record("e6-ratio", ["s"]) })).toEqual(closed);
  });

  it("지나온 길이 나올 주소면 그 자리를 비워 둔다", () => {
    expect(marks(`${LESSON}?from=e6-proportion`)).toEqual(trail);
    expect(marks(`${LESSON}?from=e6-ratio`)).toEqual({});
    expect(marks(LESSON, {}, { "mathwell:trail": ["e6-proportion", "e6-ratio"] })).toEqual(trail);
    // 되짚어 처음 레슨으로 돌아왔으면 길이 없다
    expect(marks(`${LESSON}?from=e6-proportion`, {}, { "mathwell:trail": ["e6-ratio", "e6-proportion"] })).toEqual({});
  });

  it("저장된 값이 깨졌거나 저장소가 막혀도 멈추지 않는다", () => {
    expect(marks(LESSON, { "mathwell:profiles": "{", "mathwell:progress": "null" })).toEqual({});
    expect(marks(LESSON, { "mathwell:profiles": { profiles: 3 }, "mathwell:progress:a": 1 })).toEqual({});
    expect(marks(`${LESSON}?from=e6-proportion`, null)).toEqual(trail);
  });
});
