/**
 * 3D 선생님 화면의 자리 · 카메라 숫자(three.js 없이 계산만 — 테스트할 수 있다).
 * english_study의 화상 수업(`teacher-scene-layout.ts`)에서 옮겼다.
 *
 * 선생님은 원점에 서서 +z를 본다. 웹캠은 +z 쪽, 눈높이보다 조금 아래에 둔다.
 * 화면 틀은 머리 위 여백 ~ 가슴 가운데 — 화면 비율이 바뀌면 렌즈는 그대로 두고 거리만 바꾼다:
 *   · 가로 화면(16:9) — 세로 폭(머리 ~ 가슴)에 맞춘다
 *   · 세로 화면(4:5) — 어깨가 잘리지 않게 가로 폭에 맞춘다(그만큼 물러나 가슴 아래가 조금 더 보인다)
 * 머리 위 여백은 비율과 상관없이 같다 — 화면 위 끝을 머리 위에 고정하고 아래로 늘린다.
 */
export type Vec3 = [number, number, number];

/** 눈높이 ÷ 키(서 있는 동작에서 잰 값) */
const EYE_RATIO = 0.926;
/** 눈에서 머리 꼭대기(머리카락)까지 (m) */
const EYE_TO_TOP = 0.135;

/** 뒤 벽(선생님 뒤) — 선생님에서 이만큼 뒤 */
export const BACK_WALL_Z = -1.55;
/** 교실 — 폭 · 깊이 · 높이(앞 벽은 카메라 뒤라 그리지 않는다) */
export const ROOM = { width: 4.4, depth: 4.2, height: 2.8 } as const;

/** 렌즈 — 세로 화각(도). 웹캠보다 조금 좁게 잡아 얼굴이 퍼져 보이지 않게 한다 */
export const WEBCAM_FOV = 34;

export interface WebcamFraming {
  position: Vec3;
  target: Vec3;
  fov: number;
}

const RULE = {
  /** 머리 꼭대기 위 여백 (m) */
  headroom: 0.1,
  /** 머리 꼭대기에서 화면 아래 끝까지 (m) — 가슴 가운데 */
  toChest: 0.6,
  /** 피사체 자리에서 보여야 하는 가로 폭의 최소 (m) — 어깨 + 양옆 여백 */
  minWidth: 0.72,
  /** 세로 폭의 최대 (m) — 아주 긴 세로 화면에서도 허리 아래까지 물러나지 않는다 */
  maxSpan: 0.98,
  /** 카메라가 눈보다 낮은 만큼 (m) */
  camBelowEye: 0.04,
  /** 눈이 몸의 원점보다 앞에 나온 만큼 (m) — 카메라 거리를 얼굴에서 잰다 */
  headForward: 0.06,
} as const;

export const eyeHeightOf = (height: number) => height * EYE_RATIO;
export const headTopOf = (height: number) => eyeHeightOf(height) + EYE_TO_TOP;

/** 화면 비율(가로 ÷ 세로)에 맞춘 웹캠 자리 · 바라보는 곳 · 화각. 위 끝은 늘 머리 위 headroom */
export function webcamFraming(aspect: number, height: number): WebcamFraming {
  const safeAspect = Math.max(0.3, aspect || 1);
  const top = headTopOf(height) + RULE.headroom;
  const tan = Math.tan(((WEBCAM_FOV / 2) * Math.PI) / 180);
  const base = RULE.headroom + RULE.toChest;
  const span = Math.max(base, Math.min(RULE.maxSpan, RULE.minWidth / safeAspect));
  const distance = span / 2 / tan;
  return {
    position: [0, eyeHeightOf(height) - RULE.camBelowEye, RULE.headForward + distance],
    target: [0, top - span / 2, RULE.headForward],
    fov: WEBCAM_FOV,
  };
}
