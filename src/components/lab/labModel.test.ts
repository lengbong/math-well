import { describe, expect, it } from "vitest";
import type { GradeId, StrandId } from "@/content/types";
import { bucketsOf, defaultOpenBucket, fold, orderBuckets, queryTerms, searchLab, strandGroups, termPattern, type LabItem } from "./labModel";

const item = (name: string, title: string, grade: GradeId | undefined, strand: StrandId, description: string): LabItem => ({
  name,
  grade,
  meta: { title, description, strand },
});

const ITEMS: LabItem[] = [
  item("FractionAreaGrid", "분수 곱셈 넓이판", "e6", "number", "가로와 세로를 분수만큼 칠해 겹친 칸을 세요."),
  item("BalanceScale", "양팔 저울", "m1", "algebra", "x 상자와 1 추로 일차방정식을 만들어요."),
  item("InequalityRay", "부등식 수직선", "m2", "algebra", "부등식의 해를 수직선에 그려요."),
  item("ComplexTurnPlane", "복소평면 돌리기판", "h1", "number", "× i는 90° 돌리기예요."),
  item("CircleRoller", "원 굴리기", "e6", "geometry", "바퀴를 굴려 원주를 바닥에 펴 봐요."),
  item("AngleSpinner", "각 돌림판", "m1", "geometry", "원을 분수로 나눠 각을 재요."),
  item("Orphan", "아무도 안 쓰는 판", undefined, "data", "레슨에 없는 위젯."),
];

describe("bucketsOf", () => {
  it("낮은 학년부터 묶고, 레슨에 없는 위젯은 맨 뒤 '그 밖'에 둔다", () => {
    const b = bucketsOf(ITEMS);
    expect(b.map((x) => [x.id, x.items.length])).toEqual([
      ["e6", 2],
      ["m1", 2],
      ["m2", 1],
      ["h1", 1],
      ["etc", 1],
    ]);
    expect(b[0].label).toBe("초등 6학년");
    expect(b[b.length - 1].label).toBe("그 밖");
  });

  it("묶음 안은 제목 가나다순", () => {
    expect(bucketsOf(ITEMS)[1].items.map((x) => x.meta.title)).toEqual(["각 돌림판", "양팔 저울"]);
  });

  it("위젯이 없으면 묶음도 없다", () => {
    expect(bucketsOf([])).toEqual([]);
  });
});

describe("defaultOpenBucket · orderBuckets", () => {
  const b = bucketsOf(ITEMS);

  it("내 학년을 펼친다", () => {
    expect(defaultOpenBucket(b, "m1")).toBe("m1");
    expect(defaultOpenBucket(b, "e6")).toBe("e6");
  });

  it("내 학년 위젯이 없으면 가장 가까운 학년(같은 거리면 아래 학년)", () => {
    expect(defaultOpenBucket(b, "m3")).toBe("m2"); // m2와 h1이 같은 거리
    expect(defaultOpenBucket(b, "h3")).toBe("h1");
  });

  it("학년을 모르면 아무것도 펼치지 않는다", () => {
    expect(defaultOpenBucket(b, undefined)).toBeUndefined();
  });

  it("'그 밖'뿐이면 그것을 펼친다", () => {
    expect(defaultOpenBucket(bucketsOf([ITEMS[6]]), "e6")).toBe("etc");
  });

  it("펼칠 묶음을 맨 앞으로, 나머지는 낮은 학년부터", () => {
    expect(orderBuckets(b, "m2").map((x) => x.id)).toEqual(["m2", "e6", "m1", "h1", "etc"]);
    expect(orderBuckets(b, undefined).map((x) => x.id)).toEqual(["e6", "m1", "m2", "h1", "etc"]);
  });
});

describe("strandGroups", () => {
  it("갈래 순서대로 나누고 빈 갈래는 뺀다", () => {
    const g = strandGroups(ITEMS);
    expect(g.map((x) => x.strand)).toEqual(["number", "algebra", "geometry", "data"]);
    expect(g[1].items.map((x) => x.name)).toEqual(["BalanceScale", "InequalityRay"]);
  });
});

describe("찾기", () => {
  const names = (q: string) => searchLab(ITEMS, q).map((x) => x.name);

  it("fold: 소문자로, 빈칸 없이", () => {
    expect(fold(" 분수  곱셈 X ")).toBe("분수곱셈x");
  });

  it("제목에서 찾는다(빈칸은 무시)", () => {
    expect(names("저울")).toEqual(["BalanceScale"]);
    expect(names("분수곱셈")).toEqual(["FractionAreaGrid"]);
    expect(names("  곱셈   넓이 ")).toEqual(["FractionAreaGrid"]);
    expect(names("판")).toEqual(["AngleSpinner", "ComplexTurnPlane", "FractionAreaGrid", "Orphan"]); // 제목 가나다순
  });

  it("설명에서도 찾고, 제목에 맞는 것이 먼저 온다", () => {
    expect(names("바퀴")).toEqual(["CircleRoller"]);
    expect(names("X")).toEqual(["BalanceScale"]);
    // "각 돌림판"이 가나다순으로는 앞이지만 설명에만 맞는다
    expect(names("분수")).toEqual(["FractionAreaGrid", "AngleSpinner"]);
  });

  it("토막이 모두 들어 있어야 맞는다", () => {
    expect(names("분수 저울")).toEqual([]);
    expect(names("없는말")).toEqual([]);
  });

  it("학년에 상관없이 찾는다(레슨에 없는 위젯도)", () => {
    expect(names("돌리기")).toEqual(["ComplexTurnPlane"]);
    expect(names("안 쓰는")).toEqual(["Orphan"]);
  });

  it("한글을 치는 도중의 꼴도 받아 준다", () => {
    expect(names("붇")).toEqual(["InequalityRay"]); // 부 + ㄷ → 부등식
    expect(names("부등ㅅ")).toEqual(["InequalityRay"]); // 끝 낱자 = 다음 글자의 첫소리
    expect(names("저ㅇ")).toEqual(["BalanceScale"]);
    expect(names("젓")).toEqual([]); // 저 + ㅅ 으로 시작하는 말은 없다
    expect(names("분ㅅ")).toEqual(["FractionAreaGrid", "AngleSpinner"]);
  });

  it("낱자 하나뿐이면 아직 찾는 말이 아니다", () => {
    expect(queryTerms("ㅂ")).toEqual([]);
    expect(queryTerms("  ")).toEqual([]);
    expect(queryTerms("분수 ㅈ")).toEqual(["분수"]);
    expect(names("ㅂ")).toEqual([]);
  });

  it("termPattern: 겹받침은 뒤 낱자만 다음 글자로 넘기고, 정규식 글자는 글자 그대로 본다", () => {
    const p = termPattern("닭")!;
    expect(p.test("닭")).toBe(true);
    expect(p.test("달걀")).toBe(true);
    expect(p.test("다람쥐")).toBe(false);
    expect(termPattern("a.b")!.test("axb")).toBe(false);
    expect(termPattern("(x+1)")!.test("y=(x+1)")).toBe(true);
  });
});
