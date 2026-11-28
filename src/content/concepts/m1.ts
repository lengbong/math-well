import type { Concept } from "../types";

// 씨앗 데이터(개념 그래프 작업에서 전체로 교체된다). 아래 id는 유지한다.
export const concepts: Concept[] = [
  { id: "m1-integers", title: "정수와 유리수", grade: "m1", strand: "number", unit: "정수와 유리수", summary: "0보다 작은 수까지 수직선을 넓혀요.", prereqs: ["e6-fraction-division"] },
  { id: "m1-linear-equation", title: "일차방정식", grade: "m1", strand: "algebra", unit: "일차방정식", summary: "양쪽이 같다는 저울을 유지하면서 모르는 수를 찾아요.", prereqs: ["m1-integers", "e6-proportion"] },
  { id: "m1-coordinate-plane", title: "좌표평면과 그래프", grade: "m1", strand: "function", unit: "좌표평면과 그래프", summary: "두 수의 짝으로 평면 위의 위치를 나타내요.", prereqs: ["m1-integers"] },
];
