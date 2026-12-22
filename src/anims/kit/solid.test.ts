import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Prism, { PRISM } from "./solid.example";
import { DEG, backToFront, camera, convexSolid, type V3 } from "./solid";

const { sin, cos } = Math;

describe("camera", () => {
  /* 이미 있는 그림들이 저마다 적어 둔 투영식(값도 그대로) — 새 카메라로 옮겨도 같은 자리여야 한다 */
  const E6Pyramid = (p: V3) => {
    const [Y, P, S] = [28 * DEG, 18 * DEG, 80];
    return [140 + (p[0] * cos(Y) + p[1] * sin(Y)) * S, 212 - ((-p[0] * sin(Y) + p[1] * cos(Y)) * sin(P) + p[2] * cos(P)) * S];
  };
  const E6Box = (p: V3) => {
    const [Y, P, S] = [40 * DEG, 30 * DEG, 32];
    const [x, y] = [p[0] - 2, p[1] - 1.5];
    return [160 + (x * cos(Y) + y * sin(Y)) * S, 210 - ((-x * sin(Y) + y * cos(Y)) * sin(P) + p[2] * cos(P)) * S];
  };
  const H2BoxFold = ([X, Y, Z]: V3) => {
    const [TURN, TILT, K] = [18 * DEG, 38 * DEG, 14.5];
    const yr = X * sin(TURN) + Y * cos(TURN);
    return [124 + K * (X * cos(TURN) - Y * sin(TURN)), 156 - K * (Z * cos(TILT) + yr * sin(TILT))];
  };
  /** z가 위, x가 보는 사람 쪽인 그림 — yaw를 90° − YAW로 */
  const H3Plane = (v: V3) => {
    const [Y, P, S] = [-22 * DEG, 25 * DEG, 27];
    const z1 = -v[1] * sin(Y) + v[0] * cos(Y);
    return [210 + S * (v[1] * cos(Y) + v[0] * sin(Y)), 125 - S * (v[2] * cos(P) - z1 * sin(P))];
  };
  /** y가 위인 쌓기나무 그림 — 점 [x, y, z]를 [x, −z, y]로, yaw의 부호를 바꿔서 */
  const E6Layers = (p: V3) => {
    const [Y, P, S] = [-32 * DEG, 30 * DEG, 46];
    const [x, y, z] = [p[0] - 1.5, p[1] - 1.5, p[2] - 1.5];
    const z1 = -x * sin(Y) + z * cos(Y);
    return [240 + (x * cos(Y) + z * sin(Y)) * S, 130 - (y * cos(P) - z1 * sin(P)) * S];
  };
  const same = (p: V3) => p;
  it.each([
    ["E6PyramidHeightSlant", E6Pyramid, camera({ yaw: 28 * DEG, pitch: 18 * DEG, scale: 80, at: [140, 212] }), same],
    ["E6BoxCutUnfold", E6Box, camera({ yaw: 40 * DEG, pitch: 30 * DEG, scale: 32, at: [160, 210], center: [2, 1.5, 0] }), same],
    ["H2DerivAppBoxFold", H2BoxFold, camera({ yaw: -18 * DEG, pitch: 38 * DEG, scale: 14.5, at: [124, 156] }), same],
    ["H3FigPerpToPlane", H3Plane, camera({ yaw: 112 * DEG, pitch: 25 * DEG, scale: 27, at: [210, 125] }), same],
    ["E6LayerSlices", E6Layers, camera({ yaw: 32 * DEG, pitch: 30 * DEG, scale: 46, at: [240, 130], center: [1.5, -1.5, 1.5] }), (p: V3): V3 => [p[0], -p[2], p[1]]],
  ] as const)("%s의 투영식과 같은 값", (_, old, cam, to) => {
    for (const p of [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [-1.3, 2.4, 0.7], [3, 3, 3]] as V3[]) {
      const [x, y] = cam.project(to(p));
      const [ox, oy] = old(p);
      expect(x).toBeCloseTo(ox, 9);
      expect(y).toBeCloseTo(oy, 9);
    }
  });

  const cam = camera({ yaw: 30 * DEG, pitch: 25 * DEG, scale: 40, at: [100, 100], center: [1, 2, 3] });
  it("center는 at에, z는 화면 위로", () => {
    expect(cam.project([1, 2, 3])).toEqual([100, 100]);
    expect(cam.project([1, 2, 4])[0]).toBeCloseTo(100, 9);
    expect(cam.project([1, 2, 4])[1]).toBeCloseTo(100 - 40 * cos(25 * DEG), 9);
  });
  it("보는 쪽은 길이 1이고, 그쪽으로 옮긴 점은 화면에서 제자리·더 가깝다", () => {
    expect(Math.hypot(...cam.view)).toBeCloseTo(1, 9);
    const p: V3 = [1 + cam.view[0], 2 + cam.view[1], 3 + cam.view[2]];
    expect(cam.project(p)[0]).toBeCloseTo(100, 9);
    expect(cam.project(p)[1]).toBeCloseTo(100, 9);
    expect(cam.depth(p)).toBeGreaterThan(cam.depth([1, 2, 3]));
  });
  it("yaw가 +면 앞·오른쪽·위가 보이고, −면 왼쪽이 보인다", () => {
    expect([[0, -1, 0], [1, 0, 0], [0, 0, 1]].map((n) => cam.sees(n as unknown as V3))).toEqual([true, true, true]);
    expect([[0, 1, 0], [-1, 0, 0], [0, 0, -1]].map((n) => cam.sees(n as unknown as V3))).toEqual([false, false, false]);
    expect(camera({ yaw: -30 * DEG, pitch: 25 * DEG, scale: 1, at: [0, 0] }).sees([-1, 0, 0])).toBe(true);
    // 정면·바로 위에서는 옆으로 선 면이 안 보인다
    expect(camera({ yaw: 0, pitch: 90 * DEG, scale: 1, at: [0, 0] }).sees([1, 0, 0])).toBe(false);
  });
});

describe("backToFront", () => {
  it("먼 것부터, 원래 배열은 그대로", () => {
    const cam = camera({ yaw: 30 * DEG, pitch: 25 * DEG, scale: 40, at: [0, 0] });
    const blocks: V3[] = [[0, -1, 0], [0, 1, 0], [0, 0, 1], [0, 0, 0]];
    const copy = [...blocks];
    // 앞(y = −1)이 마지막, 뒤(y = 1)가 처음, 쌓인 것은 아래가 먼저
    expect(backToFront(cam, blocks, (b) => [b])).toEqual([[0, 1, 0], [0, 0, 0], [0, 0, 1], [0, -1, 0]]);
    expect(blocks).toEqual(copy);
  });
});

describe("convexSolid", () => {
  const cam = camera({ yaw: 30 * DEG, pitch: 25 * DEG, scale: 40, at: [0, 0] });
  const names = (es: { i: number; j: number }[]) => es.map((e) => `${e.i}-${e.j}`).sort();
  // 아래 앞왼 0 · 앞오른 1 · 뒤오른 2 · 뒤왼 3, 위 4~7
  const CUBE: V3[] = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
  const CUBE_FACES = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];

  it("정육면체: 보이는 모서리 9, 숨은 모서리 3은 뒤 왼쪽 아래 꼭짓점에 붙어 있다", () => {
    const s = convexSolid(cam, CUBE, CUBE_FACES);
    expect(s.edges).toHaveLength(12);
    expect(names(s.edges.filter((e) => e.hidden))).toEqual(["0-3", "2-3", "3-7"]);
    expect(s.faces.map((f) => f.seen)).toEqual([false, true, true, true, false, false]);
    expect(s.edges.slice(0, 3).every((e) => e.hidden)).toBe(true); // 숨은 것이 먼저
  });
  it("yaw가 −면 숨은 꼭짓점은 뒤 오른쪽 아래, 정면에서 조금 내려다보면 옆면도 숨는다", () => {
    const left = convexSolid(camera({ yaw: -30 * DEG, pitch: 25 * DEG, scale: 1, at: [0, 0] }), CUBE, CUBE_FACES);
    expect(names(left.edges.filter((e) => e.hidden))).toEqual(["1-2", "2-3", "2-6"]);
    const front = convexSolid(camera({ yaw: 0, pitch: 25 * DEG, scale: 1, at: [0, 0] }), CUBE, CUBE_FACES);
    expect(front.faces.filter((f) => f.seen)).toHaveLength(2);
  });
  it("면의 꼭짓점을 어느 쪽으로 돌며 적어도 같다", () => {
    const flip = convexSolid(cam, CUBE, CUBE_FACES.map((f, i) => (i % 2 ? [...f].reverse() : f)));
    expect(flip.edges).toEqual(expect.arrayContaining(convexSolid(cam, CUBE, CUBE_FACES).edges));
    expect(flip.faces.map((f) => f.seen)).toEqual([false, true, true, true, false, false]);
  });
  it("사각뿔(E6PyramidHeightSlant의 카메라): 숨은 모서리는 뒤 왼쪽 꼭짓점의 셋", () => {
    const v: V3[] = [[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0], [0, 0, 1.6]];
    const s = convexSolid(camera({ yaw: 28 * DEG, pitch: 18 * DEG, scale: 80, at: [140, 212] }), v, [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]]);
    expect(s.edges).toHaveLength(8);
    expect(names(s.edges.filter((e) => e.hidden))).toEqual(["0-3", "2-3", "3-4"]);
    // 납작한 뿔을 높은 곳에서 보면 옆면이 다 보여 숨은 모서리가 없다
    const flat = convexSolid(camera({ yaw: 28 * DEG, pitch: 60 * DEG, scale: 80, at: [0, 0] }), [...v.slice(0, 4), [0, 0, 0.5]], [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]]);
    expect(flat.edges.some((e) => e.hidden)).toBe(false);
  });
});

describe("README 예시(solid.example.tsx)", () => {
  const html = renderToStaticMarkup(createElement("svg", { viewBox: "0 0 480 300" }, createElement(Prism)));
  const hidden = PRISM.edges.filter((e) => e.hidden);
  it("보이는 면 셋을 칠하고, 숨은 모서리만 점선", () => {
    expect(html).not.toMatch(/NaN|Infinity/);
    expect(PRISM.edges).toHaveLength(12);
    expect(hidden.length).toBeGreaterThan(0);
    expect(html.match(/<polygon/g)).toHaveLength(PRISM.faces.filter((f) => f.seen).length);
    expect(html.match(/stroke-dasharray/g)).toHaveLength(hidden.length);
    expect(html).toContain("높");
  });
  it("화면(480×300) 안에 들어온다", () => {
    for (const [x, y] of PRISM.faces.flatMap((f) => f.points)) {
      expect(x).toBeGreaterThan(60);
      expect(x).toBeLessThan(440);
      expect(y).toBeGreaterThan(20);
      expect(y).toBeLessThan(280);
    }
  });
  it("README에 적힌 코드와 글자까지 같다", () => {
    const read = (f: string) => readFileSync(new URL(f, import.meta.url), "utf8");
    const code = read("./solid.example.tsx");
    expect(read("./README.md")).toContain(code.slice(code.indexOf("import")).trim());
  });
});
