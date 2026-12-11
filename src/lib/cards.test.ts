import { describe, expect, it } from "vitest";
import { CONCEPTS } from "@/content/concepts";
import { cardLabel, cardNumber } from "./cards";

describe("한 장 정리 카드 번호", () => {
  it("개념마다 겹치지 않는 1부터의 번호", () => {
    const nums = CONCEPTS.map((c) => cardNumber(c.id));
    expect(new Set(nums).size).toBe(CONCEPTS.length);
    expect(Math.min(...nums)).toBe(1);
  });
  it("세 자리로 적는다", () => {
    expect(cardLabel(CONCEPTS[0].id)).toBe("No. 001");
    expect(cardNumber("없는-개념")).toBe(0);
  });
});
