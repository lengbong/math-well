import { afterEach, describe, expect, it, vi } from "vitest";
import {
  announceLevelUp,
  dismissLevelUp,
  isQuietJump,
  LEVEL_UP_LEAVE_MS,
  levelUpTo,
  MAX_GAIN,
  useCelebration,
} from "./celebrate";

describe("levelUpTo", () => {
  it("레벨 경계를 넘으면 새 레벨을 준다", () => {
    expect(levelUpTo(98, 103)).toBe(2); // Lv.2 = 100
    expect(levelUpTo(598, 600)).toBe(4); // Lv.4 = 600
    expect(levelUpTo(295, 300)).toBe(3);
  });

  it("레벨이 그대로면 null", () => {
    expect(levelUpTo(90, 95)).toBeNull();
    expect(levelUpTo(100, 150)).toBeNull();
    expect(levelUpTo(120, 120)).toBeNull();
  });

  it("한 번에 MAX_GAIN까지는 축하하고, 넘게 뛰면(기록 가져오기) 축하하지 않는다", () => {
    expect(levelUpTo(50, 50 + MAX_GAIN)).toBe(2);
    expect(levelUpTo(50, 51 + MAX_GAIN)).toBeNull();
    expect(levelUpTo(0, 5000)).toBeNull();
  });

  it("xp가 줄면(초기화) 축하하지 않는다", () => {
    expect(levelUpTo(300, 0)).toBeNull();
    expect(isQuietJump(300, 0)).toBe(true);
  });

  it("isQuietJump는 보통 풀이를 조용하게 보지 않는다", () => {
    expect(isQuietJump(10, 15)).toBe(false);
    expect(isQuietJump(10, 10)).toBe(false);
    expect(isQuietJump(10, 10 + MAX_GAIN + 1)).toBe(true);
  });
});

describe("레벨 업 알림", () => {
  afterEach(() => {
    vi.useRealTimers();
    useCelebration.setState({ levelUp: null });
  });

  it("알리면 보이고, 닫으면 사라지는 움직임 뒤에 비워진다", () => {
    vi.useFakeTimers();
    announceLevelUp(3);
    const note = useCelebration.getState().levelUp;
    expect(note).toMatchObject({ level: 3, leaving: false });

    dismissLevelUp(note!.seq);
    expect(useCelebration.getState().levelUp).toMatchObject({ level: 3, leaving: true });
    vi.advanceTimersByTime(LEVEL_UP_LEAVE_MS);
    expect(useCelebration.getState().levelUp).toBeNull();
  });

  it("다른 알림의 번호로는 닫지 않는다", () => {
    announceLevelUp(2);
    const first = useCelebration.getState().levelUp!.seq;
    announceLevelUp(3);
    dismissLevelUp(first);
    expect(useCelebration.getState().levelUp).toMatchObject({ level: 3, leaving: false });
  });

  it("사라지는 중에 새 알림이 오면 새 알림은 남는다", () => {
    vi.useFakeTimers();
    announceLevelUp(2);
    dismissLevelUp();
    announceLevelUp(3);
    vi.advanceTimersByTime(LEVEL_UP_LEAVE_MS * 2);
    expect(useCelebration.getState().levelUp).toMatchObject({ level: 3, leaving: false });
  });
});
