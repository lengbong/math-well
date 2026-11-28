import type { GradeId, StrandId } from "./types";

export const GRADES: { id: GradeId; label: string; short: string; school: "초등" | "중등" | "고등" }[] = [
  { id: "e6", label: "초등 6학년", short: "초6", school: "초등" },
  { id: "m1", label: "중학 1학년", short: "중1", school: "중등" },
  { id: "m2", label: "중학 2학년", short: "중2", school: "중등" },
  { id: "m3", label: "중학 3학년", short: "중3", school: "중등" },
  { id: "h1", label: "고등 1학년", short: "고1", school: "고등" },
  { id: "h2", label: "고등 2학년", short: "고2", school: "고등" },
  { id: "h3", label: "고등 3학년", short: "고3", school: "고등" },
];

/** color는 globals.css의 --color-strand-* 토큰 이름과 짝을 이룬다. */
export const STRANDS: { id: StrandId; label: string; blurb: string }[] = [
  { id: "number", label: "수와 연산", blurb: "수의 세계를 넓혀 간다" },
  { id: "algebra", label: "문자와 식", blurb: "모르는 것에 이름을 붙여 다룬다" },
  { id: "function", label: "함수와 변화", blurb: "변하는 것들 사이의 규칙을 본다" },
  { id: "geometry", label: "도형과 측정", blurb: "모양과 공간을 잰다" },
  { id: "data", label: "자료와 가능성", blurb: "불확실한 세상을 숫자로 읽는다" },
];

export const gradeIndex = (g: GradeId) => GRADES.findIndex((x) => x.id === g);
export const gradeOf = (g: GradeId) => GRADES[gradeIndex(g)];
export const strandOf = (s: StrandId) => STRANDS.find((x) => x.id === s)!;
