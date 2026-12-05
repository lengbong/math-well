import { describe, expect, it } from "vitest";
import { WEBCAM_FOV, headTopOf, webcamFraming } from "./layout";

const H = 1.736;
const tan = Math.tan(((WEBCAM_FOV / 2) * Math.PI) / 180);

/** 카메라에서 본 화면의 위 끝 · 아래 끝 높이(선생님 얼굴 자리에서) */
function frameEdges(aspect: number) {
  const f = webcamFraming(aspect, H);
  const dist = f.position[2] - f.target[2];
  const angle = Math.atan2(f.target[1] - f.position[1], dist);
  const top = f.position[1] + Math.tan(angle + (WEBCAM_FOV / 2) * (Math.PI / 180)) * dist;
  const bottom = f.position[1] + Math.tan(angle - (WEBCAM_FOV / 2) * (Math.PI / 180)) * dist;
  return { f, top, bottom, width: (top - bottom) * aspect };
}

describe("webcamFraming", () => {
  it("어느 비율에서도 머리가 잘리지 않는다", () => {
    for (const aspect of [16 / 9, 4 / 3, 1, 4 / 5, 9 / 16, 21 / 9]) {
      const { top } = frameEdges(aspect);
      expect(top, `aspect ${aspect}`).toBeGreaterThan(headTopOf(H));
    }
  });

  it("가로 화면은 가슴까지, 세로 화면은 물러나 어깨가 들어온다", () => {
    const wide = frameEdges(16 / 9);
    const tall = frameEdges(4 / 5);
    expect(tall.f.position[2]).toBeGreaterThan(wide.f.position[2]);
    expect(tall.width).toBeGreaterThanOrEqual(0.7);
    expect(wide.bottom).toBeGreaterThan(0.9);
  });

  it("아주 긴 세로 화면에서도 허리 아래까지 물러나지 않는다", () => {
    const a = webcamFraming(9 / 16, H);
    const b = webcamFraming(0.3, H);
    expect(a.position[2]).toBeCloseTo(b.position[2]);
    expect((a.position[2] - a.target[2]) * tan * 2).toBeLessThanOrEqual(1);
  });

  it("비율이 이상해도(0, NaN) 숫자를 돌려준다", () => {
    for (const aspect of [0, Number.NaN]) {
      const f = webcamFraming(aspect, H);
      expect(f.position.every(Number.isFinite)).toBe(true);
    }
  });
});
