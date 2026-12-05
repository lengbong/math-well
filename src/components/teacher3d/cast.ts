/**
 * 3D 선생님의 모습 — Microsoft Rocketbox 아바타(MIT · public/teacher3d/avatars/LICENSE-Microsoft-Rocketbox.md).
 * GLB는 english_study 저장소의 `scripts/stage-avatars/build_avatar.py`가 FBX를 줄여 만든 것을 그대로 옮겼다.
 * 애니메이션(서 있기 · 말하기 손짓)은 뼈 이름이 같은 아바타가 함께 쓰는 파일 하나(anim-female.glb)다.
 * 키는 그 스크립트가 잰 값(m)이다.
 */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const TEACHER_AVATARS = {
  "female-adult-05": { height: 1.736 },
} as const;

export type TeacherAvatarId = keyof typeof TEACHER_AVATARS;

/** 수업에 나오는 선생님 */
export const TEACHER_AVATAR: TeacherAvatarId = "female-adult-05";

export const avatarFile = (id: TeacherAvatarId) => `${BASE}/teacher3d/avatars/${id}.glb`;
export const ANIMATION_FILE = `${BASE}/teacher3d/avatars/anim-female.glb`;
export const asset = (path: string) => `${BASE}/teacher3d/${path}`;

/** 선생님 키(m) */
export const teacherHeight = (id: TeacherAvatarId) => TEACHER_AVATARS[id].height;
