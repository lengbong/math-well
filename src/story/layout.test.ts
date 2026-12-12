import { describe, expect, it } from "vitest";
import { FRIEND_IDS, GUEST_IDS, PROP_IDS, type ActorId, type ComicActor, type ComicLine, type ComicPanel } from "@/content/types";
import { LOOKS, figureMetrics, lookOf } from "./cast";
import { ANIM_PROP_ASPECT, ART_H, ART_W, bubbleChunks, layoutPanel, mathWidth, placeActors, planBubbles, textWidth } from "./layout";
import { arrangeItems } from "./props-data";

const overlap = (a: readonly [number, number], b: readonly [number, number]) => Math.min(a[1], b[1]) - Math.max(a[0], b[0]) > 0.01;

const PEOPLE: ActorId[] = [...FRIEND_IDS, ...GUEST_IDS];

/** 칸 여럿: 사람 1~3명, 파고 빼꼼, 소품 있고 없고, 말 0~2개 */
function samplePanels(): ComicPanel[] {
  const out: ComicPanel[] = [];
  const long = "물을 3컵 더 넣었으니 원액도 3컵 더 넣으면 되겠지?";
  const short = "정말요?";
  const casts: ComicActor[][] = [
    [{ who: "minseo" }],
    [{ who: "pago" }],
    [{ who: "junho", pose: "point" }, { who: "harin" }],
    [{ who: "doyun" }, { who: "pago", pose: "peek" }],
    [{ who: "pago", pose: "peek" }, { who: "worker", name: "목수" }],
    [{ who: "minseo" }, { who: "clerk", name: "가게 주인" }, { who: "junho", pose: "cheer" }],
    [{ who: "teacher" }, { who: "pago" }, { who: "kid", name: "동생" }],
    [{ who: "harin", pose: "think" }, { who: "doyun" }, { who: "pago", pose: "peek" }],
  ];
  for (const actors of casts) {
    for (const prop of [undefined, { item: "cup" as const, count: 5, label: "물 5컵" }, { item: "bus" as const }]) {
      const speakers = actors.map((a) => a.who);
      const linesets: ComicLine[][] = [
        [],
        [{ who: speakers[0], text: long }],
        [{ who: speakers[speakers.length - 1], text: short, kind: "think" }],
        [
          { who: speakers[0], text: long },
          { who: speakers[speakers.length - 1], text: short },
        ],
        [
          { who: speakers[0], text: short },
          { who: speakers[speakers.length - 1], text: "그럼 몇 배일까?" },
        ],
        [
          { who: speakers[speakers.length - 1], text: long, kind: "shout" },
          { who: speakers[0], text: long },
        ],
        [
          { who: speakers[0], text: short },
          { who: speakers[0], text: long },
        ],
      ];
      for (const lines of linesets) out.push({ scene: "kitchen", actors, lines, prop });
    }
  }
  return out;
}

describe("arrangeItems", () => {
  it("개수만큼 놓고, 주어진 자리 안에 들어간다", () => {
    const area = { cx: 200, bottom: 268, w: 140, h: 110 };
    for (const item of PROP_IDS) {
      for (let count = 1; count <= 12; count++) {
        const g = arrangeItems(item, count, area);
        expect(g.spots).toHaveLength(count);
        expect(Number.isFinite(g.k) && g.k > 0).toBe(true);
        expect(g.box.l).toBeGreaterThanOrEqual(area.cx - area.w / 2 - 0.5);
        expect(g.box.r).toBeLessThanOrEqual(area.cx + area.w / 2 + 0.5);
        expect(g.box.t).toBeGreaterThanOrEqual(area.bottom - area.h - 0.5);
        expect(g.box.b).toBeLessThanOrEqual(area.bottom + 0.5);
        for (const s of g.spots) expect(Number.isFinite(s.x) && Number.isFinite(s.y)).toBe(true);
      }
    }
  });

  it("1보다 작거나 12보다 큰 수는 1~12로 맞춘다", () => {
    const area = { cx: 200, bottom: 268, w: 140, h: 110 };
    expect(arrangeItems("coin", 0, area).spots).toHaveLength(1);
    expect(arrangeItems("coin", 40, area).spots).toHaveLength(12);
  });
});

describe("placeActors", () => {
  it("사람은 칸 안에, 둘이면 서로 마주 본다", () => {
    const { actors } = placeActors({ actors: [{ who: "minseo" }, { who: "junho" }] }, "kid");
    expect(actors[0].x).toBeLessThan(actors[1].x);
    expect(actors[0].dir).toBe(1);
    expect(actors[1].dir).toBe(-1);
    for (const a of actors) {
      expect(a.x).toBeGreaterThan(0);
      expect(a.x).toBeLessThan(ART_W);
      expect(a.top).toBeGreaterThan(0);
    }
  });

  it("빼꼼한 파고는 적힌 쪽 가장자리에", () => {
    const right = placeActors({ actors: [{ who: "harin" }, { who: "pago", pose: "peek" }] }, "middle").actors;
    expect(right[1].x).toBeGreaterThan(300);
    const left = placeActors({ actors: [{ who: "pago", pose: "peek" }, { who: "harin" }] }, "middle").actors;
    expect(left[0].x).toBeLessThan(100);
    expect(left[1].x).toBeGreaterThan(left[0].x);
  });

  it("사람이 셋이면 소품은 사람들 앞(아래 가운데)에 놓인다", () => {
    const { prop } = placeActors({ actors: [{ who: "minseo" }, { who: "junho" }, { who: "harin" }], prop: { item: "coin", count: 6 } }, "kid");
    expect(prop?.front).toBe(true);
    expect(prop!.box.b).toBeLessThanOrEqual(ART_H);
  });

  it("말꼬리 끝은 말하는 사람의 머리 위", () => {
    for (const who of [...PEOPLE, "pago" as const]) {
      for (const look of LOOKS) {
        const { actors } = placeActors({ actors: [{ who }] }, look);
        const a = actors[0];
        const m = figureMetrics(who, look, a.pose);
        expect(a.top).toBeCloseTo(a.y + m.top * a.scale, 5);
        expect(a.tipY).toBeGreaterThanOrEqual(a.top - 6);
        expect(a.tipY).toBeLessThan(a.top + 20);
        expect(Math.abs(a.tipX - a.x)).toBeLessThan(40);
      }
    }
  });
});

describe("움직이는 그림 소품", () => {
  const casts: ComicActor[][] = [
    [],
    [{ who: "pago", pose: "peek" }],
    [{ who: "minseo" }],
    [{ who: "pago", pose: "point" }],
    [{ who: "junho", pose: "point" }],
    [{ who: "harin" }, { who: "doyun" }],
    [{ who: "junho", pose: "point" }, { who: "pago" }],
    [{ who: "harin" }, { who: "doyun" }, { who: "pago", pose: "peek" }],
  ];
  const panel = (actors: ComicActor[]): ComicPanel => ({ actors, prop: { anim: "E6TwoChocolates" }, lines: [] });

  it("상자는 그림과 같은 가로:세로로 칸 안에, 옆 사람(손 뻗은 폭)을 덮지 않는다", () => {
    for (const look of LOOKS)
      for (const actors of casts) {
        const { actors: slots, prop } = placeActors(panel(actors), look);
        const b = prop!.box;
        expect((b.r - b.l) / (b.b - b.t)).toBeCloseTo(ANIM_PROP_ASPECT, 6);
        expect(b.l).toBeGreaterThanOrEqual(0);
        expect(b.r).toBeLessThanOrEqual(ART_W);
        for (const s of slots) {
          const m = figureMetrics(s.who, look, s.pose);
          const span: [number, number] = [s.x - (s.dir === 1 ? m.far : m.near) * s.scale, s.x + (s.dir === 1 ? m.near : m.far) * s.scale];
          expect(overlap(span, [b.l, b.r]), `${look} ${actors.map((a) => a.who).join("+")} / ${s.who}`).toBe(false);
        }
      }
  });

  it("비어 있는 폭을 쓴다: 빈 칸·한 사람·두 사람이면 예전 상자(그림 약 130×80)보다 크다", () => {
    for (const look of LOOKS) {
      const w = (actors: ComicActor[]) => {
        const b = placeActors(panel(actors), look).prop!.box;
        return b.r - b.l;
      };
      expect(w([])).toBeGreaterThanOrEqual(230);
      expect(w([{ who: "minseo" }])).toBeGreaterThanOrEqual(180);
      expect(w([{ who: "harin" }, { who: "doyun" }])).toBeGreaterThanOrEqual(125);
    }
  });
});

describe("layoutPanel", () => {
  const panels = samplePanels();

  it("말풍선 자리는 얼굴보다 위, 칸 안에", () => {
    for (const p of panels) {
      const L = layoutPanel(p, "middle");
      expect(L.zoneTop).toBeGreaterThanOrEqual(40);
      expect(L.zoneTop).toBeLessThanOrEqual(ART_H - 40);
      for (const a of L.actors) if (!(a.who === "pago" && a.pose === "peek")) expect(L.zoneTop).toBeLessThanOrEqual(Math.max(40, a.top));
    }
  });

  it("말풍선은 칸 안의 띠에 놓이고, 꼬리는 말하는 사람을 가리킨다", () => {
    for (const p of panels) {
      const L = layoutPanel(p, "high");
      expect(L.grid.bubbles).toHaveLength(Math.min(2, p.lines?.length ?? 0));
      for (const b of L.grid.bubbles) {
        expect(b.col[0]).toBeGreaterThanOrEqual(0);
        expect(b.col[1]).toBeLessThanOrEqual(ART_W);
        expect(b.col[1] - b.col[0]).toBeGreaterThan(100);
        expect(b.minW).toBeLessThanOrEqual(b.col[1] - b.col[0] + 0.01);
        if (!b.tail) continue;
        const speaker = L.actors.find((a) => a.who === b.line.who)!;
        expect(b.tail.tipX).toBeCloseTo(speaker.tipX, 5);
        expect(b.tail.baseX).toBeGreaterThanOrEqual(b.col[0]);
        expect(b.tail.baseX).toBeLessThanOrEqual(b.col[1]);
        expect(b.tail.col[0]).toBeLessThanOrEqual(Math.min(b.tail.baseX, b.tail.tipX));
        expect(b.tail.col[1]).toBeGreaterThanOrEqual(Math.max(b.tail.baseX, b.tail.tipX));
      }
    }
  });

  it("말풍선 둘은 서로, 그리고 다른 말풍선의 꼬리와 겹치지 않는다", () => {
    for (const p of panels) {
      const [a, b] = layoutPanel(p, "kid").grid.bubbles;
      if (!a || !b) continue;
      if (a.row === b.row) expect(overlap(a.col, b.col)).toBe(false);
      // 위 말풍선의 꼬리는 아래 줄을 지나간다 → 아래 말풍선은 그 띠를 비켜야 한다
      if (a.tail && b.row > a.row) expect(overlap(b.col, a.tail.col)).toBe(false);
    }
  });

  it("같은 사람이 두 번 말하면 위아래로 붙이고 꼬리는 아래 말풍선에만", () => {
    const L = layoutPanel({ actors: [{ who: "minseo" }, { who: "junho" }], lines: [{ who: "junho", text: "어?" }, { who: "junho", text: "알았다!" }] }, "kid");
    const [a, b] = L.grid.bubbles;
    expect(b.row).toBe(a.row + 1);
    expect(a.tail).toBeUndefined();
    expect(b.tail).toBeDefined();
  });

  it("짧은 말 둘은 나란히, 긴 말은 계단으로", () => {
    const actors: ComicActor[] = [{ who: "minseo" }, { who: "junho" }];
    const side = layoutPanel({ actors, lines: [{ who: "minseo", text: "몇 배야?" }, { who: "junho", text: "두 배!" }] }, "kid").grid.bubbles;
    expect(side[0].row).toBe(side[1].row);
    const stair = layoutPanel({ actors, lines: [{ who: "minseo", text: "물이 3컵에서 6컵이 됐으니 원액도 두 배가 돼야 해." }, { who: "junho", text: "두 배!" }] }, "kid").grid.bubbles;
    expect(stair[1].row).toBe(stair[0].row + 1);
  });

  it("학년에 따라 모습이 정해진다", () => {
    expect(lookOf("e6")).toBe("kid");
    expect(lookOf("m2")).toBe("middle");
    expect(lookOf("h3")).toBe("high");
  });
});

describe("planBubbles", () => {
  it("말이 없으면 말풍선도 없다", () => {
    const { actors } = placeActors({ actors: [{ who: "doyun" }] }, "kid");
    expect(planBubbles([], actors, 100).bubbles).toHaveLength(0);
  });
});

describe("글 너비 어림", () => {
  it("한글은 1, 라틴 글자·빈칸은 좁게", () => {
    expect(textWidth("가나다")).toBe(3);
    expect(textWidth("abc")).toBeLessThan(2);
    expect(textWidth("가 나")).toBeLessThan(3);
    expect(textWidth("**굵게**")).toBe(2);
  });

  it("수식은 그려질 너비로: 분수는 위아래 중 긴 쪽, 첨자는 작게", () => {
    expect(mathWidth("\\frac{16}{3}")).toBeLessThan(mathWidth("16/3"));
    expect(mathWidth("x^2")).toBeLessThan(mathWidth("x2"));
    expect(mathWidth("a + b")).toBeGreaterThan(mathWidth("ab") + 1);
    expect(mathWidth("-1")).toBeLessThan(mathWidth("0 - 1"));
    expect(textWidth("$2\\pi$마다")).toBeCloseTo(mathWidth("2\\pi") + 2, 5);
  });
});

describe("bubbleChunks", () => {
  const join = (t: string) => bubbleChunks(t).map((c) => c.text).join("");
  const count = (s: string, ch: string) => s.split(ch).length - 1;

  it("md 토큰을 쪼개지 않는다", () => {
    for (const t of ["뾰족한 삼각형이 아니라 **사인 곡선**이야.", "**$x$값**이 **두 배**가 돼요.", "주기는 $2\\pi$예요.", "`x` 와 *기울임* 그리고 $a + b = c$"]) {
      for (const c of bubbleChunks(t)) {
        expect(count(c.text.replace(/\$[^$]*\$/g, ""), "**") % 2).toBe(0);
        expect(count(c.text, "$") % 2).toBe(0);
      }
    }
  });

  it("수식이 든 짧은 낱말은 한 묶음, 긴 수식은 그대로", () => {
    const chunks = bubbleChunks("높이는 $-1$과 $1$ 사이, 주기는 $2\\pi$예요.");
    expect(chunks.filter((c) => c.keep === "always").map((c) => c.text)).toEqual(["${-1}$과", "${1}$", "${2\\pi}$예요."]);
    const long = bubbleChunks("$\\sin^2\\theta + \\cos^2\\theta = 1$이에요");
    expect(long.every((c) => !c.keep)).toBe(true);
    expect(join("$\\sin^2\\theta + \\cos^2\\theta = 1$이에요")).toBe("$\\sin^2\\theta + \\cos^2\\theta = 1$이에요");
  });

  it("언제나 묶이지는 않는 식 뒤의 쉼표·마침표는 식 안으로", () => {
    expect(join("겉넓이는 $12 + 8 + 6 + 10 = 36$, 두 배")).toBe("겉넓이는 $12 + 8 + 6 + 10 = 36,$ 두 배");
    // 쉼표까지 재면 넘치는 짧은 식은 {…}로 감싼 채 옮긴다 → 식 속 + = 뒤에서도, 식과 쉼표 사이에서도 줄이 바뀌지 않는다
    expect(join("직선 $y = -2x + 3$, 그래서")).toBe("직선 ${y = -2x + 3},$ 그래서");
    expect(join("$\\sin^2\\theta + \\cos^2\\theta = 1$, 그래서")).toBe("$\\sin^2\\theta + \\cos^2\\theta = 1,$ 그래서");
    // 짧은 식은 쉼표째 한 묶음이라 그대로, 물음표 뒤에 말이 이어지면 그대로
    expect(bubbleChunks("$x = 3$, 맞지?").find((c) => c.keep === "always")?.text).toBe("${x = 3}$,");
    expect(join("$\\sin^2\\theta + \\cos^2\\theta = 1$?인가")).toBe("$\\sin^2\\theta + \\cos^2\\theta = 1$?인가");
  });

  it("수와 단위, 짧은 따옴표 말은 빈칸에서 갈라지지 않는다", () => {
    expect(join("딱 5 m면 직각")).toBe("딱 5\u00a0m면 직각");
    expect(join("'얼마나 더'가 아니라")).toBe("'얼마나\u00a0더'가 아니라");
    expect(join("3컵 더")).toBe("3컵 더");
  });
});
