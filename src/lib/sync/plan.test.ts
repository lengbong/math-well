import { describe, expect, it } from "vitest";
import type { Profile } from "@/lib/progress/profiles";
import { parseProfile, planSync, type RemoteRow } from "./plan";

const profile = (id: string, over: Partial<Profile> = {}): Profile => ({
  id,
  name: id,
  grade: "m1",
  gradeYear: 2026,
  color: "brand",
  createdAt: "2026-01-01T00:00:00.000Z",
  editedAt: 1,
  ...over,
});
const row = (id: string, over: Partial<RemoteRow> & { edited?: number } = {}): RemoteRow => ({
  profile_id: id,
  profile: { name: id, grade: "m1", gradeYear: 2026, color: "brand", createdAt: "2026-01-01T00:00:00.000Z", editedAt: over.edited ?? 1 },
  data: {},
  replaced_at: 0,
  deleted: false,
  ...over,
});
const empty = { addLocal: [], updateLocal: [], removeLocal: [], tombstone: [], records: [], pushProfile: [] };

describe("기기 간 맞추기: 프로필 목록", () => {
  it("이 기기에만 있는 아이는 올린다", () => {
    expect(planSync([profile("a")], [], [])).toEqual({ ...empty, records: ["a"], pushProfile: ["a"] });
  });

  it("서버에만 있는 처음 보는 아이는 이 기기에 더한다", () => {
    const plan = planSync([], [row("a")], []);
    expect(plan.addLocal.map((p) => p.id)).toEqual(["a"]);
    expect(plan.records).toEqual(["a"]);
    expect(plan.tombstone).toEqual([]);
  });

  it("맞춘 적 있는 아이가 이 기기에서 사라졌으면 서버에 지움 표시를 한다(되살리지 않는다)", () => {
    expect(planSync([], [row("a")], ["a"])).toEqual({ ...empty, tombstone: ["a"] });
  });

  it("다른 기기에서 지운 아이는 이 기기에서도 지우고, 다시 올리지 않는다", () => {
    expect(planSync([profile("a")], [row("a", { deleted: true })], ["a"])).toEqual({ ...empty, removeLocal: ["a"] });
    expect(planSync([], [row("a", { deleted: true })], [])).toEqual(empty);
  });

  it("양쪽에 있으면 기록을 맞추고, 정보는 더 나중에 고친 쪽을 따른다", () => {
    expect(planSync([profile("a")], [row("a")], ["a"])).toEqual({ ...empty, records: ["a"] });
    expect(planSync([profile("a", { editedAt: 5 })], [row("a", { edited: 2 })], ["a"]).pushProfile).toEqual(["a"]);
    const newer = planSync([profile("a", { name: "옛", createdAt: "2025-05-05T00:00:00.000Z" })], [row("a", { edited: 9 })], ["a"]);
    expect(newer.updateLocal).toEqual([{ ...profile("a"), editedAt: 9, createdAt: "2025-05-05T00:00:00.000Z" }]);
    expect(newer.pushProfile).toEqual([]);
  });

  it("서버의 프로필 정보가 이상하면 받지 않는다(이 기기에 있으면 다시 올린다)", () => {
    expect(planSync([], [row("a", { profile: { name: "", grade: "m1" } })], []).addLocal).toEqual([]);
    expect(planSync([], [row("a", { profile: "x" })], [])).toEqual(empty);
    expect(planSync([profile("a")], [row("a", { profile: null })], []).pushProfile).toEqual(["a"]);
  });

  it("프로필 정보는 아는 값만 옮긴다", () => {
    const p = parseProfile("z", { name: "  가나다라마바사아자차카타  ", grade: "h3", gradeYear: "x", color: "pink", role: "admin" });
    expect(p).toMatchObject({ id: "z", name: "가나다라마바사아자차", grade: "h3", color: "brand", editedAt: 0 });
    expect(p).not.toHaveProperty("role");
    expect(parseProfile("z", { name: "a", grade: "k1" })).toBeNull();
  });
});
