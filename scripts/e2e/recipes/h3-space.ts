// 고3 기하 공간도형·공간좌표 묶음 퍼즐의 조작 목록(키 = "<레슨 id> <c:도전 id | s:단계id.블록번호>").
// 정육면체의 선은 Tab으로 들어가 Enter로 누르고, 슬라이더는 키보드, Stepper는 마우스로 단추를 누른다.
import type { Ctx, Recipe } from "../recipes";

/** 정육면체 위젯에서 이름으로 선 하나를 키보드로 누른다 */
const tapLine = (c: Ctx, name: string) => c.press(c.card.getByRole("button", { name }), "Enter");
/** Stepper 단추 */
const step = (c: Ctx, group: string, dir: "늘리기" | "줄이기") => c.card.getByRole("group", { name: group, exact: true }).getByRole("button", { name: dir }).click();

const R: Record<string, Recipe> = {
  // 직선과 평면: AB와 꼬인 위치인 모서리 CG
  "h3-space-lines-planes s:skew.1": (c) => tapLine(c, "모서리 CG"),
  // AB와 꼬인 위치이면서 45°인 면의 대각선 CH
  "h3-space-lines-planes c:skew-45": (c) => tapLine(c, "면의 대각선 CH"),

  // 삼수선 정리: H를 수선의 발(t = 0)로
  "h3-three-perpendiculars s:theorem.0": (c) => c.setSlider(c.slider("점 H 옮기기"), 0),
  "h3-three-perpendiculars c:find-foot": (c) => c.setSlider(c.slider("점 H 옮기기"), 0),
  // H를 t = 0, 높이 PO를 4로(PH = 5)
  "h3-three-perpendiculars c:rope-five": async (c) => {
    await c.setSlider(c.slider("점 H 옮기기"), 0);
    await c.setSlider(c.slider("높이 PO"), 4);
  },

  // 정사영: 판을 60°로(그림자 넓이 12 → 6)
  "h3-orthogonal-projection c:half-shadow": (c) => c.setSlider(c.slider("판 들어 올리기 θ"), 60),

  // 좌표공간: m : n = 1 : 1 → 2 : 1 이면 P(3, 2, 2)
  "h3-space-coordinates s:section.0": (c) => step(c, "m (A 쪽 칸 수)", "늘리기"),
  // 중심 (2, 2, 1) → (1, 1, 1), 반지름 1: 세 좌표평면에 닿고 Q(2, 1, 1)을 지난다
  "h3-space-coordinates c:three-walls": async (c) => {
    await step(c, "중심 C의 x좌표", "줄이기");
    await step(c, "중심 C의 y좌표", "줄이기");
  },
};

export default R;
