import { describe, expect, it } from "vitest";
import { GRADES } from "@/content/curriculum";
import type { Concept, GradeId, StrandId } from "@/content/types";
import type { ConceptProgress } from "@/lib/progress/store";
import {
  BOTTOM_Y,
  FOCUS_H,
  GROUND_Y,
  LAYERS,
  SHAFT,
  depthToY,
  layerEdges,
  layerOf,
  placeGems,
  wellDepth,
  wellModel,
} from "./well";

/* 학년마다 개념 몇 개씩 있는 가짜 목록(실제 콘텐츠는 계속 바뀌므로 쓰지 않는다) */
const STRAND_IDS: StrandId[] = ["number", "algebra", "function", "geometry", "data"];
const ALL: Concept[] = GRADES.flatMap((g, gi) =>
  Array.from({ length: 20 + gi * 3 }, (_, i) => ({
    id: `${g.id}-c${i}`,
    title: `${g.short} ${i}`,
    grade: g.id as GradeId,
    strand: STRAND_IDS[i % STRAND_IDS.length],
    unit: "단원",
    summary: "",
    prereqs: [],
  })),
);

const done = (): ConceptProgress => ({
  stepsDone: [],
  checksDone: [],
  challengesDone: [],
  whysOpened: [],
  mastered: true,
  firstVisited: "2026-01-01T00:00:00.000Z",
  lastVisited: "2026-01-01T00:00:00.000Z",
});
const masteredAll = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, done()]));
const of = (grade: GradeId) => ALL.filter((c) => c.grade === grade).map((c) => c.id);

describe("wellDepth", () => {
  it("처음에는 아이 학년 층의 가운데까지 파 두었다", () => {
    expect(wellDepth(ALL, {}, "e6")).toBe(0.5);
    expect(wellDepth(ALL, {}, "h1")).toBe(4.5);
    expect(wellDepth(ALL, {})).toBe(0.5);
  });

  it("한 학년을 다 익히면 그 층의 바닥까지", () => {
    expect(wellDepth(ALL, masteredAll(of("e6")), "e6")).toBe(1);
  });

  it("더 깊은 학년의 개념을 익히면 그 층으로 내려간다", () => {
    const d = wellDepth(ALL, masteredAll([...of("e6"), of("m2")[0]]), "e6");
    expect(d).toBeGreaterThan(2.5);
    expect(d).toBeLessThan(3);
  });

  it("개념을 하나씩 더 익혀도 얕아지지 않는다(어떤 순서든)", () => {
    // 고정된 순서로 섞는다
    const ids = ALL.map((c) => c.id);
    for (let seed = 1; seed <= 3; seed++) {
      const order = [...ids].sort((a, b) => ((a.length * 31 + a.charCodeAt(a.length - 1) * seed) % 17) - ((b.length * 31 + b.charCodeAt(b.length - 1) * seed) % 17));
      let prev = -1;
      const got: Record<string, ConceptProgress> = {};
      for (const id of order) {
        got[id] = done();
        const d = wellDepth(ALL, got, "m1");
        expect(d).toBeGreaterThanOrEqual(prev);
        prev = d;
      }
      expect(prev).toBe(LAYERS);
    }
  });
});

describe("layerEdges · depthToY", () => {
  it("지금 파는 층만 크고, 경계는 땅에서 바닥까지 차례로 내려간다", () => {
    for (let focus = 0; focus < LAYERS; focus++) {
      const e = layerEdges(focus);
      expect(e).toHaveLength(LAYERS + 1);
      expect(e[0]).toBe(GROUND_Y);
      expect(e[LAYERS]).toBe(BOTTOM_Y);
      for (let i = 0; i < LAYERS; i++) {
        const h = e[i + 1] - e[i];
        if (i === focus) expect(h).toBeCloseTo(FOCUS_H);
        else expect(h).toBeLessThan(FOCUS_H / 2);
        expect(h).toBeGreaterThan(20); // 학년 이름이 들어갈 만큼
      }
    }
  });

  it("깊이를 y로: 땅 0 · 층 사이는 비례 · 바닥 LAYERS", () => {
    const e = layerEdges(2);
    expect(depthToY(0, e)).toBe(GROUND_Y);
    expect(depthToY(LAYERS, e)).toBe(BOTTOM_Y);
    expect(depthToY(2.5, e)).toBeCloseTo(e[2] + FOCUS_H / 2);
    expect(depthToY(3, e)).toBeCloseTo(e[3]);
    expect(layerOf(2.5)).toBe(2);
    expect(layerOf(3)).toBe(2); // 층 바닥에 닿은 깊이는 그 층
    expect(layerOf(0)).toBe(0);
    expect(layerOf(LAYERS)).toBe(LAYERS - 1);
  });
});

describe("wellModel", () => {
  it("같은 학년에서 더 익히면 더 깊이 판다(물낯도 내려간다)", () => {
    const a = wellModel(ALL, masteredAll(of("e6").slice(0, 3)), "e6");
    const b = wellModel(ALL, masteredAll(of("e6").slice(0, 12)), "e6");
    expect(a.layer).toBe(0);
    expect(b.layer).toBe(0);
    expect(b.floorY).toBeGreaterThan(a.floorY + 10);
    expect(b.waterY).toBeGreaterThan(a.waterY);
  });

  it("고1 아이는 처음부터 고1 층까지 파 두었다", () => {
    const m = wellModel(ALL, {}, "h1");
    expect(m.layer).toBe(4);
    expect(m.floorY).toBeGreaterThan(m.edges[4]);
    expect(m.floorY).toBeLessThan(m.edges[5]);
  });

  it("모두 익히면 바닥까지, 물은 우물 안에", () => {
    const m = wellModel(ALL, masteredAll(ALL.map((c) => c.id)), "e6");
    expect(m.bottom).toBe(true);
    expect(m.floorY).toBe(BOTTOM_Y);
    expect(m.layer).toBe(LAYERS - 1);
    expect(m.mastered).toBe(ALL.length);
    expect(m.waterY).toBeLessThan(m.floorY);
    expect(m.waterY).toBeGreaterThan(GROUND_Y);
  });

  it("처음 온 아이: 얕지만 물낯이 보인다", () => {
    const m = wellModel(ALL, {}, "e6");
    expect(m.bottom).toBe(false);
    expect(m.layer).toBe(0);
    expect(m.floorY - m.waterY).toBeGreaterThanOrEqual(7);
    expect(m.waterY).toBeGreaterThan(GROUND_Y);
  });
});

describe("placeGems", () => {
  it("개념마다 보석 자리가 하나, 그 학년 층 안·우물 몸통 밖에 있다", () => {
    for (const focus of [0, 2, LAYERS - 1]) {
      const edges = layerEdges(focus);
      const gems = placeGems(ALL, {}, edges, focus);
      expect(gems).toHaveLength(ALL.length);
      expect(new Set(gems.map((g) => g.id)).size).toBe(ALL.length);
      const byId = new Map(ALL.map((c) => [c.id, c]));
      for (const g of gems) {
        const li = GRADES.findIndex((x) => x.id === byId.get(g.id)!.grade);
        expect(g.y).toBeGreaterThan(edges[li] + 3);
        expect(g.y).toBeLessThan(edges[li + 1] - 3);
        expect(g.x < SHAFT.outerL - 4 || g.x > SHAFT.outerR + 4).toBe(true);
        expect(g.focus).toBe(li === focus);
      }
    }
  });

  it("익힘·배우는 중·아직을 기록대로", () => {
    const gems = placeGems(ALL, { [ALL[0].id]: done(), [ALL[1].id]: { ...done(), mastered: false } });
    expect(gems.find((g) => g.id === ALL[0].id)?.state).toBe("mastered");
    expect(gems.find((g) => g.id === ALL[1].id)?.state).toBe("learning");
    expect(gems.find((g) => g.id === ALL[2].id)?.state).toBe("none");
  });

  it("같은 기록이면 늘 같은 자리", () => {
    expect(placeGems(ALL, {})).toEqual(placeGems(ALL, {}));
  });
});
