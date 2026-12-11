import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FRIEND_IDS, GUEST_IDS, MOODS, POSES, PROP_IDS, SCENE_IDS, type ActorId } from "@/content/types";
import { Actor, ActorFigure } from "./Actor";
import { LOOKS } from "./cast";
import { Pago } from "./Pago";
import { Prop } from "./props";
import { SceneBackdrop } from "./scenes";

/** 그림에 계산이 잘못된 값이 섞이지 않았는가 */
const clean = (svg: string) => {
  expect(svg).not.toMatch(/NaN|undefined|Infinity|null/);
};

const svg = (child: ReturnType<typeof createElement>) => renderToStaticMarkup(createElement("svg", { viewBox: "0 0 400 300" }, child));

describe("그림 부품", () => {
  it("모든 사람 × 모습 × 기분 × 자세", () => {
    const all: ActorId[] = [...FRIEND_IDS, ...GUEST_IDS, "pago"];
    for (const who of all)
      for (const look of LOOKS)
        for (const mood of MOODS)
          for (const pose of POSES) {
            const out = svg(createElement(ActorFigure, { who, look, x: 200, y: 300, scale: 1, dir: 1, mood, pose }));
            clean(out);
            expect(out).toContain("<path");
          }
  });

  it("왼쪽을 볼 때도", () => {
    for (const who of [...FRIEND_IDS, ...GUEST_IDS, "pago" as const]) clean(svg(createElement(ActorFigure, { who, look: "high", x: 120, y: 300, scale: 0.86, dir: -1, mood: "happy", pose: "point" })));
  });

  it("파고 단독: 크기만큼의 정사각형, 이름이 있을 때만 그림으로 읽힌다", () => {
    for (const size of [20, 24, 32, 48, 96, 160]) {
      const out = renderToStaticMarkup(createElement(Pago, { size, mood: "happy", pose: "cheer" }));
      clean(out);
      expect(out).toContain(`width="${size}"`);
      expect(out).toContain(`height="${size}"`);
      expect(out).toContain('aria-hidden="true"');
    }
    const named = renderToStaticMarkup(createElement(Pago, { size: 64, label: "파고" }));
    expect(named).toContain('role="img"');
    expect(named).toContain('aria-label="파고"');
  });

  it("사람 단독 그림", () => {
    const out = renderToStaticMarkup(createElement(Actor, { who: "harin", look: "middle", mood: "thinking", pose: "think" }));
    clean(out);
    expect(out).toContain('aria-label="하린"');
  });

  it("모든 소품 × 개수", () => {
    for (const item of PROP_IDS)
      for (const count of [1, 2, 5, 12]) {
        const out = renderToStaticMarkup(createElement(Prop, { item, count }));
        clean(out);
        expect(out).toContain('role="img"');
      }
  });

  it("모든 배경", () => {
    for (const scene of SCENE_IDS) clean(svg(createElement(SceneBackdrop, { scene })));
  });
});
