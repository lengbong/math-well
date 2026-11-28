import type { Concept } from "../types";

// 씨앗 데이터(개념 그래프 작업에서 전체로 교체된다). 아래 id는 유지한다.
export const concepts: Concept[] = [
  { id: "e6-fraction-division", title: "분수의 나눗셈", grade: "e6", strand: "number", unit: "분수의 나눗셈", summary: "분수로 나눈다는 것은 그 분수가 몇 번 들어가는지 세는 일이에요.", prereqs: [], why: "반 컵씩 나누면 몇 명이 마실 수 있을까요?" },
  { id: "e6-ratio", title: "비와 비율", grade: "e6", strand: "function", unit: "비와 비율", summary: "두 양을 나눗셈으로 비교해 '몇 배인지'를 나타내요.", prereqs: ["e6-fraction-division"], why: "레시피를 2배로 늘려도 맛이 같은 이유예요." },
  { id: "e6-proportion", title: "비례식과 비례배분", grade: "e6", strand: "function", unit: "비례식과 비례배분", summary: "비율이 같은 두 비를 등식으로 놓고 모르는 값을 찾아요.", prereqs: ["e6-ratio"] },
  { id: "e6-circle-area", title: "원의 넓이", grade: "e6", strand: "geometry", unit: "원의 넓이", summary: "원을 잘게 잘라 이어 붙이면 직사각형이 되고, 넓이는 반지름×반지름×원주율이에요.", prereqs: [] },
];
