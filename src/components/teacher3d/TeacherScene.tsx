"use client";
/**
 * 선생님의 "화상 화면" — 교실에 선 3D 선생님을 고정된 웹캠으로 비춘다(둘러보기 없음).
 * english_study의 화상 수업 장면(`teacher-scene.tsx`)을 옮겨 수학 교실로 바꿨다.
 *   · 인물: AvatarTeacher(Rocketbox · MIT) — 서 있기 · 말하기 손짓 · 입 모양 · 눈 깜빡임 · 끄덕임
 *   · 방: 칠판(이 개념의 제목 · 대본의 판서) · 책장(책등에 글자 없음) · 화분. 바닥·벽 질감과 화분은 Poly Haven(CC0)
 *   · 카메라: 눈높이보다 조금 아래, 머리 위 여백 ~ 가슴 가운데. 화면 비율이 바뀌면 거리만 바꾼다(layout.ts)
 *   · 눈 맞춤: 동작이 가끔 고개를 옆으로 돌린다 — FaceTheCamera가 그 뒤에 고개·눈을 카메라 쪽으로 되돌린다.
 *     그래서 이 장면은 우선순위 1의 프레임 함수가 직접 그린다(R3F의 자동 그리기가 꺼진다).
 * 휴대폰을 생각해 책은 도형 하나로 합치고, 그림자는 빛 하나 · 1024 지도만, DPR은 1.75까지.
 * 에셋은 public/teacher3d에서 basePath를 붙여 받는다. 외부 CDN 없음(Draco 디코더를 쓰지 않는다).
 */
import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, useGLTF, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { AvatarTeacher } from "./AvatarTeacher";
import { asset, avatarFile, teacherHeight, TEACHER_AVATAR, type TeacherAvatarId } from "./cast";
import { BACK_WALL_Z, ROOM, webcamFraming, type Vec3 } from "./layout";
import { useTeacherStage } from "./store";

export interface TeacherSceneProps {
  /** 칠판에 쓸 줄(첫 줄은 제목). 글자만 — 수식 기호는 그대로 쓴다(2 : 3, ÷, ⅔) */
  board: string[];
  avatar?: TeacherAvatarId;
}

/* ───────── 웹캠 ───────── */

function WebcamRig({ height }: { height: number }) {
  const lastRef = useRef("");
  useFrame((state) => {
    const { width, height: h } = state.size;
    const aspect = width / Math.max(1, h);
    const key = `${aspect.toFixed(4)}:${height}`;
    if (key === lastRef.current) return;
    lastRef.current = key;
    const framing = webcamFraming(aspect, height);
    const camera = state.camera as THREE.PerspectiveCamera;
    camera.fov = framing.fov;
    camera.position.set(...framing.position);
    camera.lookAt(...framing.target);
    camera.updateProjectionMatrix();
  });
  return null;
}

/* ───────── 눈 맞춤 · 미소 ───────── */

const GAZE_LOCK_YAW = 0.85;
const GAZE_LOCK_PITCH = 0.75;
const GAZE_MAX_YAW = 0.75;
const GAZE_MAX_PITCH = 0.3;
const EYE_MAX = 0.3;
const GAZE_NECK_SHARE = 0.35;
/** 공용 인물의 옅은 미소보다 조금 더 웃는 선생님 */
const SMILE = { listening: 0.42, speaking: 0.34 } as const;
const SMILE_MORPHS = ["AK_44_MouthSmileLeft", "AK_45_MouthSmileRight"];

interface FaceRig {
  head: THREE.Object3D;
  neck: THREE.Object3D | null;
  leftEye: THREE.Object3D;
  rightEye: THREE.Object3D;
  faces: THREE.Mesh[];
}

const UP = new THREE.Vector3(0, 1, 0);
const tmpLeft = new THREE.Vector3();
const tmpRight = new THREE.Vector3();
const tmpMid = new THREE.Vector3();
const tmpSide = new THREE.Vector3();
const tmpForward = new THREE.Vector3();
const tmpParentQ = new THREE.Quaternion();
const tmpInverseQ = new THREE.Quaternion();
const tmpDeltaQ = new THREE.Quaternion();

/** 동작이 정한 자세 위에, 세계의 축으로 뼈를 더 돌린다: local' = parent⁻¹ · Δ · parent · local */
function turnAboutWorldAxis(bone: THREE.Object3D, axis: THREE.Vector3, angle: number) {
  if (!bone.parent || angle === 0) return;
  bone.parent.getWorldQuaternion(tmpParentQ);
  tmpInverseQ.copy(tmpParentQ).invert();
  tmpDeltaQ.setFromAxisAngle(axis, angle);
  bone.quaternion.premultiply(tmpParentQ).premultiply(tmpDeltaQ).premultiply(tmpInverseQ);
}

function attachedTo(obj: THREE.Object3D, root: THREE.Object3D): boolean {
  for (let o: THREE.Object3D | null = obj; o; o = o.parent) if (o === root) return true;
  return false;
}

function findFaceRig(scene: THREE.Scene): FaceRig | null {
  const head = scene.getObjectByName("Bip01_Head");
  const leftEye = head?.getObjectByName("Bip01_LEye");
  const rightEye = head?.getObjectByName("Bip01_REye");
  if (!head || !leftEye || !rightEye) return null;
  let root: THREE.Object3D = head;
  while (root.parent && root.parent !== scene && !(root.parent as THREE.Group).isGroup) root = root.parent;
  const faces: THREE.Mesh[] = [];
  root.parent?.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh && mesh.morphTargetDictionary?.[SMILE_MORPHS[0]] !== undefined) faces.push(mesh);
  });
  return { head, neck: head.parent?.name === "Bip01_Neck" ? head.parent : null, leftEye, rightEye, faces };
}

/**
 * 고개·눈을 카메라 쪽으로, 그리고 미소 — AvatarTeacher가 동작·표정을 정한 **뒤에** 고쳐야 해서 우선순위 1로 맨 뒤에 돈다.
 * R3F는 우선순위가 양수인 프레임 함수가 있으면 스스로 그리지 않는다 — 여기서 장면을 그린다.
 */
function FaceTheCamera({ avatar }: { avatar: TeacherAvatarId }) {
  // 모델 원본(복제하지 않은 장면)은 동작이 걸리지 않는다 — 눈의 쉬는 자세를 여기서 읽는다
  const { scene: source } = useGLTF(avatarFile(avatar), false);
  const rest = useMemo(() => {
    const left = source.getObjectByName("Bip01_LEye");
    const right = source.getObjectByName("Bip01_REye");
    return left && right ? { left: left.quaternion.clone(), right: right.quaternion.clone() } : null;
  }, [source]);
  const rigRef = useRef<FaceRig | null>(null);
  const smileRef = useRef<number>(SMILE.listening);
  useFrame((state, delta) => {
    let rig = rigRef.current;
    if (!rig || !attachedTo(rig.head, state.scene)) {
      rig = findFaceRig(state.scene);
      rigRef.current = rig;
    }
    if (rig) {
      rig.head.updateWorldMatrix(true, true);
      tmpLeft.setFromMatrixPosition(rig.leftEye.matrixWorld);
      tmpRight.setFromMatrixPosition(rig.rightEye.matrixWorld);
      tmpMid.addVectors(tmpLeft, tmpRight).multiplyScalar(0.5);
      tmpSide.subVectors(tmpRight, tmpLeft);
      tmpForward.crossVectors(UP, tmpSide).normalize();
      const cam = state.camera.position;
      const yawFace = Math.atan2(tmpForward.x, tmpForward.z);
      const yawCam = Math.atan2(cam.x - tmpMid.x, cam.z - tmpMid.z);
      const yawLeft = Math.atan2(Math.sin(yawCam - yawFace), Math.cos(yawCam - yawFace));
      const dYaw = THREE.MathUtils.clamp(yawLeft, -GAZE_MAX_YAW, GAZE_MAX_YAW) * GAZE_LOCK_YAW;
      const pitchFace = Math.asin(THREE.MathUtils.clamp(tmpForward.y, -1, 1));
      const pitchCam = Math.atan2(cam.y - tmpMid.y, Math.hypot(cam.x - tmpMid.x, cam.z - tmpMid.z));
      const pitchLeft = pitchCam - pitchFace;
      const dPitch = THREE.MathUtils.clamp(pitchLeft, -GAZE_MAX_PITCH, GAZE_MAX_PITCH) * GAZE_LOCK_PITCH;
      if (rig.neck) turnAboutWorldAxis(rig.neck, UP, dYaw * GAZE_NECK_SHARE);
      turnAboutWorldAxis(rig.head, UP, dYaw * (rig.neck ? 1 - GAZE_NECK_SHARE : 1));
      tmpSide.y = 0;
      const nod = tmpSide.lengthSq() > 1e-8;
      if (nod) {
        tmpSide.normalize();
        turnAboutWorldAxis(rig.head, tmpSide, dPitch);
      }
      if (rest) {
        const eyeYaw = THREE.MathUtils.clamp(yawLeft - dYaw, -EYE_MAX, EYE_MAX);
        const eyePitch = THREE.MathUtils.clamp(pitchLeft - dPitch, -EYE_MAX, EYE_MAX);
        for (const [eye, q] of [
          [rig.leftEye, rest.left],
          [rig.rightEye, rest.right],
        ] as const) {
          eye.quaternion.copy(q);
          turnAboutWorldAxis(eye, UP, eyeYaw);
          if (nod) turnAboutWorldAxis(eye, tmpSide, eyePitch);
        }
      }
      const target = useTeacherStage.getState().speaking ? SMILE.speaking : SMILE.listening;
      smileRef.current += (target - smileRef.current) * Math.min(1, delta * 3);
      for (const mesh of rig.faces) {
        const weights = mesh.morphTargetInfluences;
        if (!weights) continue;
        for (const name of SMILE_MORPHS) {
          const index = mesh.morphTargetDictionary?.[name];
          if (index !== undefined) weights[index] = smileRef.current;
        }
      }
    }
    state.gl.render(state.scene, state.camera);
  }, 1);
  return null;
}

/* ───────── 재질 · 방 껍데기 ───────── */

type PbrName = "wood_floor" | "plastered_wall";

/** Poly Haven 질감 한 벌(색·굴곡·거칠기). Suspense 안에서 쓴다 */
function PbrMaterial({
  name,
  repeat,
  color = "#ffffff",
  roughness = 1,
  normalScale = 1,
  flat = false,
  matte = false,
}: {
  name: PbrName;
  repeat: [number, number];
  color?: string;
  roughness?: number;
  normalScale?: number;
  /** 색 지도를 쓰지 않는다 — 칠한 벽처럼 color 한 색에 굴곡·거칠기만 */
  flat?: boolean;
  /** 거칠기 지도를 쓰지 않는다 — 마루가 조명 아래에서 하얗게 뜨지 않게 */
  matte?: boolean;
}) {
  const base = useTexture({
    map: asset(`textures/${name}/diff.jpg`),
    normalMap: asset(`textures/${name}/nor.jpg`),
    roughnessMap: asset(`textures/${name}/rough.jpg`),
  });
  const maps = useMemo(() => {
    const out = {} as { map: THREE.Texture; normalMap: THREE.Texture; roughnessMap: THREE.Texture };
    for (const key of ["map", "normalMap", "roughnessMap"] as const) {
      const t = base[key].clone();
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeat[0], repeat[1]);
      t.anisotropy = 8;
      if (key === "map") t.colorSpace = THREE.SRGBColorSpace;
      t.needsUpdate = true;
      out[key] = t;
    }
    return out;
  }, [base, repeat]);
  const normal = useMemo(() => new THREE.Vector2(normalScale, normalScale), [normalScale]);
  return (
    <meshStandardMaterial
      normalMap={maps.normalMap}
      map={flat ? null : maps.map}
      roughnessMap={matte ? null : maps.roughnessMap}
      color={color}
      roughness={roughness}
      normalScale={normal}
    />
  );
}

function Baseboard({ from, to }: { from: [number, number]; to: [number, number] }) {
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  return (
    <mesh position={[(from[0] + to[0]) / 2, 0.06, (from[1] + to[1]) / 2]} rotation={[0, -Math.atan2(dz, dx), 0]} receiveShadow>
      <boxGeometry args={[Math.hypot(dx, dz), 0.12, 0.03]} />
      <meshStandardMaterial color="#f4efe6" roughness={0.6} />
    </mesh>
  );
}

const FLOOR_REPEAT: [number, number] = [2.2, 2.2];
const WALL_REPEAT: [number, number] = [1.3, 1];

/** 바닥 · 천장 · 뒤 벽 · 양옆 벽(앞 벽은 카메라 뒤라 열어 둔다) */
function RoomShell() {
  const { width, depth, height } = ROOM;
  const z0 = BACK_WALL_Z + depth / 2;
  const hw = width / 2;
  const hd = depth / 2;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, z0]} receiveShadow>
        <planeGeometry args={[width, depth]} />
        <PbrMaterial name="wood_floor" repeat={FLOOR_REPEAT} color="#cbb193" roughness={0.8} matte />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, height, z0]}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color="#f6f3ee" roughness={0.95} />
      </mesh>
      <mesh position={[0, height / 2, z0 - hd]} receiveShadow>
        <planeGeometry args={[width, height]} />
        <PbrMaterial name="plastered_wall" repeat={WALL_REPEAT} color="#e3dccf" normalScale={0.5} flat />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * hw, height / 2, z0]} rotation={[0, (-side * Math.PI) / 2, 0]} receiveShadow>
          <planeGeometry args={[depth, height]} />
          <PbrMaterial name="plastered_wall" repeat={WALL_REPEAT} color="#e3dccf" normalScale={0.5} flat />
        </mesh>
      ))}
      <Baseboard from={[-hw, z0 - hd + 0.015]} to={[hw, z0 - hd + 0.015]} />
      <Baseboard from={[-hw + 0.015, z0 - hd]} to={[-hw + 0.015, z0 + hd]} />
      <Baseboard from={[hw - 0.015, z0 - hd]} to={[hw - 0.015, z0 + hd]} />
    </group>
  );
}

/* ───────── 칠판 ───────── */

/** 자리마다 늘 같은 0~1 — 렌더 중에 난수를 쓰지 않는다 */
function rnd(n: number): number {
  const v = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return v - Math.floor(v);
}

const BOARD = { x: 1.02, y: 1.56, width: 1.06, height: 0.8 } as const;
const CHALK_FONT = `"Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif`;

/** 칠판 그림 — 지운 자국 위에 분필 글씨(첫 줄은 제목 · 밑줄) */
function useChalkTexture(lines: string[]) {
  const key = lines.join("\n");
  return useMemo(() => {
    const W = 1024;
    const H = Math.round((W * BOARD.height) / BOARD.width);
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#2f4a3d";
    ctx.fillRect(0, 0, W, H);
    // 지운 자국 — 흐린 분필 가루
    for (let i = 0; i < 26; i++) {
      ctx.fillStyle = `rgba(230, 236, 228, ${0.015 + rnd(i) * 0.02})`;
      ctx.beginPath();
      ctx.ellipse(rnd(i + 1) * W, rnd(i + 2) * H, 60 + rnd(i + 3) * 160, 18 + rnd(i + 4) * 40, rnd(i + 5) * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    const [title, ...rest] = key.split("\n").filter(Boolean);
    const pad = 64;
    let y = 120;
    ctx.textBaseline = "alphabetic";
    if (title) {
      ctx.fillStyle = "rgba(250, 247, 235, 0.94)";
      ctx.font = `600 92px ${CHALK_FONT}`;
      ctx.fillText(title, pad, y, W - pad * 2);
      const w = Math.min(ctx.measureText(title).width, W - pad * 2);
      ctx.strokeStyle = "rgba(244, 214, 120, 0.85)";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(pad - 6, y + 24);
      ctx.quadraticCurveTo(pad + w / 2, y + 34, pad + w + 10, y + 20);
      ctx.stroke();
      y += 70;
    }
    ctx.font = `500 78px ${CHALK_FONT}`;
    rest.slice(0, 4).forEach((text, i) => {
      y += 104;
      ctx.fillStyle = i % 2 ? "rgba(214, 233, 246, 0.9)" : "rgba(250, 247, 235, 0.9)";
      ctx.fillText(text, pad, y, W - pad * 2);
    });
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [key]);
}

function Chalkboard({ lines }: { lines: string[] }) {
  const tex = useChalkTexture(lines);
  const { x, y, width: w, height: h } = BOARD;
  const z = BACK_WALL_Z + 0.03;
  const frame = "#8a6a4a";
  return (
    <group position={[x, y, z]}>
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={tex} roughness={0.95} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.08} />
      </mesh>
      {/* 나무 틀 */}
      {(
        [
          [0, h / 2 + 0.025, w + 0.1, 0.05],
          [0, -h / 2 - 0.025, w + 0.1, 0.05],
          [-w / 2 - 0.025, 0, 0.05, h],
          [w / 2 + 0.025, 0, 0.05, h],
        ] as const
      ).map(([fx, fy, fw, fh], i) => (
        <mesh key={i} position={[fx, fy, 0.01]} castShadow>
          <boxGeometry args={[fw, fh, 0.04]} />
          <meshStandardMaterial color={frame} roughness={0.7} />
        </mesh>
      ))}
      {/* 분필 받침 · 분필 · 지우개 */}
      <mesh position={[0, -h / 2 - 0.06, 0.04]} castShadow>
        <boxGeometry args={[w + 0.1, 0.025, 0.07]} />
        <meshStandardMaterial color={frame} roughness={0.7} />
      </mesh>
      <mesh position={[-0.2, -h / 2 - 0.04, 0.05]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.006, 0.006, 0.06, 8]} />
        <meshStandardMaterial color="#f7f4ea" roughness={1} />
      </mesh>
      <mesh position={[-0.12, -h / 2 - 0.04, 0.05]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.006, 0.006, 0.04, 8]} />
        <meshStandardMaterial color="#f2c95f" roughness={1} />
      </mesh>
      <mesh position={[0.3, -h / 2 - 0.03, 0.05]} castShadow>
        <boxGeometry args={[0.12, 0.03, 0.05]} />
        <meshStandardMaterial color="#3a3f4a" roughness={0.9} />
      </mesh>
    </group>
  );
}

/* ───────── 책장 ───────── */

interface Piece {
  at: Vec3;
  size: Vec3;
  color: string;
  rotZ?: number;
}

/** 조각들을 꼭짓점 색을 가진 도형 하나로 — 책 수십 권이 그리기 한 번 */
function mergePieces(pieces: readonly Piece[]): THREE.BufferGeometry {
  const color = new THREE.Color();
  const parts = pieces.map((p) => {
    const [w, h, d] = p.size;
    const g = new THREE.BoxGeometry(w, h, d);
    g.translate(0, h / 2, 0);
    if (p.rotZ) g.rotateZ(p.rotZ);
    g.translate(p.at[0], p.at[1], p.at[2]);
    color.set(p.color);
    const n = g.attributes.position.count;
    const colors = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) colors.set([color.r, color.g, color.b], i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return g;
  });
  const merged = parts.length > 0 ? mergeGeometries(parts) : null;
  parts.forEach((g) => g.dispose());
  return merged ?? new THREE.BufferGeometry();
}

function mergeBoxes(boxes: readonly { at: Vec3; size: Vec3 }[]): THREE.BufferGeometry {
  const parts = boxes.map(({ at, size }) => new THREE.BoxGeometry(...size).translate(...at));
  const merged = mergeGeometries(parts);
  parts.forEach((g) => g.dispose());
  return merged ?? new THREE.BufferGeometry();
}

const SHELF = { width: 1.1, height: 1.84, depth: 0.32, board: 0.026 } as const;
const SHELF_LEVELS = [0.08, 0.5, 0.92, 1.34] as const;
const SPINES = ["#2f4858", "#7a3b2e", "#3d5a40", "#c49a45", "#e6dfcf", "#55606b", "#a85b3b", "#33302c", "#8c7b6b", "#4a5d7a", "#b8a88a", "#6b2f3a", "#d4c8ae", "#5e6b4e"];
const LIGHT_SPINES = new Set(["#e6dfcf", "#d4c8ae", "#b8a88a", "#c49a45"]);

type ShelfSegment = { books: number; lean?: boolean } | { stack: number } | { gap: number } | { bins: number };

const SHELF_PLAN: readonly (readonly ShelfSegment[])[] = [
  [{ bins: 2 }, { gap: 0.03 }, { books: 6 }],
  [{ books: 9 }, { books: 3, lean: true }, { gap: 0.2 }],
  [{ stack: 4 }, { books: 10 }, { gap: 0.12 }],
  [{ gap: 0.24 }, { books: 8 }, { books: 4, lean: true }],
];

/** 책장 안의 책 · 빈 자리 — 칸마다 왼쪽부터 채운다. 책등 띠(글자 대신)를 몇 권에 */
function shelfLayout(): { pieces: Piece[]; gaps: { row: number; x: number }[] } {
  const pieces: Piece[] = [];
  const gaps: { row: number; x: number }[] = [];
  const inner = SHELF.width - SHELF.board * 2;
  const back = -SHELF.depth / 2 + 0.03;
  SHELF_PLAN.forEach((plan, row) => {
    const y = SHELF_LEVELS[row] + SHELF.board / 2;
    let x = -inner / 2 + 0.015;
    let k = row * 97;
    for (const seg of plan) {
      if ("gap" in seg) {
        gaps.push({ row, x: x + seg.gap / 2 });
        x += seg.gap;
      } else if ("bins" in seg) {
        for (let i = 0; i < seg.bins; i++) {
          pieces.push({ at: [x + 0.15, y, back + 0.13], size: [0.29, 0.25, 0.26], color: i % 2 ? "#b7a68b" : "#c3b59c" });
          pieces.push({ at: [x + 0.15, y + 0.17, back + 0.262], size: [0.08, 0.025, 0.004], color: "#6b5d4a" });
          x += 0.31;
        }
      } else if ("stack" in seg) {
        let sy = y;
        for (let i = 0; i < seg.stack; i++) {
          k += 1;
          const h = 0.032 + rnd(k + 1) * 0.02;
          pieces.push({ at: [x + 0.125, sy, back + 0.11], size: [0.23 - i * 0.015 - rnd(k) * 0.02, h, 0.17 - i * 0.008], color: SPINES[Math.floor(rnd(k + 2) * SPINES.length)] });
          sy += h;
        }
        x += 0.26;
      } else {
        for (let i = 0; i < seg.books; i++) {
          k += 1;
          const t = 0.022 + rnd(k) * 0.022;
          const h = 0.21 + rnd(k + 1) * 0.085;
          const d = 0.15 + rnd(k + 2) * 0.06;
          const color = SPINES[Math.floor(rnd(k + 3) * SPINES.length)];
          const lean = seg.lean && i === seg.books - 1 ? -0.3 : 0;
          const cx = x + t / 2 + (lean ? 0.04 : 0);
          pieces.push({ at: [cx, y, back + d / 2], size: [t, h, d], color, rotZ: lean });
          if (!lean && rnd(k + 4) < 0.6) {
            const band = LIGHT_SPINES.has(color) ? "#4a3f35" : "#d8c79a";
            pieces.push({ at: [cx, y + h * (0.62 + rnd(k + 5) * 0.12), back + d + 0.001], size: [t * 0.8, 0.016, 0.003], color: band });
          }
          x += t + (lean ? 0.12 : 0.0015);
        }
        x += 0.012;
      }
    }
  });
  return { pieces, gaps };
}

function shelfFrame() {
  const { width: w, height: h, depth: d, board: b } = SHELF;
  const boxes: { at: Vec3; size: Vec3 }[] = [
    { at: [-w / 2 + b / 2, h / 2, 0], size: [b, h, d] },
    { at: [w / 2 - b / 2, h / 2, 0], size: [b, h, d] },
    { at: [0, h - b / 2, 0], size: [w, b, d] },
    { at: [0, 0.04, 0.01], size: [w - b * 2, 0.08, d - 0.02] },
  ];
  for (const y of SHELF_LEVELS.slice(1)) boxes.push({ at: [0, y, 0], size: [w - b * 2, b, d - 0.01] });
  return { frame: mergeBoxes(boxes), backPanel: new THREE.PlaneGeometry(w - b * 2, h - b) };
}

const PLANT = asset("models/potted_plant_04/potted_plant_04.gltf");

function Plant({ position, scale = 1, rotation = 0 }: { position: Vec3; scale?: number; rotation?: number }) {
  const { scene } = useGLTF(PLANT, false);
  const copy = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.castShadow = true;
    });
    return c;
  }, [scene]);
  return <primitive object={copy} position={position} scale={scale} rotation={[0, rotation, 0]} />;
}

/** 책장 — 책 · 바구니 · 화분 · 입체 도형 교구 */
function Bookshelf({ position }: { position: Vec3 }) {
  const { books, gaps } = useMemo(() => {
    const layout = shelfLayout();
    return { books: mergePieces(layout.pieces), gaps: layout.gaps };
  }, []);
  const { frame, backPanel } = useMemo(() => shelfFrame(), []);
  const back = -SHELF.depth / 2;
  const gap = (row: number) => gaps.find((s) => s.row === row) ?? { row, x: 0 };
  const floorOf = (row: number) => SHELF_LEVELS[row] + SHELF.board / 2;
  return (
    <group position={position}>
      <mesh geometry={frame} castShadow receiveShadow>
        <PbrMaterial name="wood_floor" repeat={[0.6, 1.2]} color="#a8998a" roughness={0.72} />
      </mesh>
      <mesh geometry={backPanel} position={[0, (SHELF.height - SHELF.board) / 2, back + 0.006]} receiveShadow>
        <meshStandardMaterial color="#e2d8c8" roughness={0.9} />
      </mesh>
      <mesh geometry={books} castShadow receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.82} />
      </mesh>
      {/* 둘째 칸 — 작은 화분 */}
      <Plant position={[gap(1).x, floorOf(1), back + 0.16]} scale={1.15} />
      {/* 셋째 칸 — 정육면체 교구 */}
      <mesh position={[gap(2).x - 0.02, floorOf(2) + 0.04, back + 0.15]} rotation={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[0.08, 0.08, 0.08]} />
        <meshStandardMaterial color="#d9a441" roughness={0.6} />
      </mesh>
      {/* 넷째 칸 — 원뿔 · 구 교구 */}
      <mesh position={[gap(3).x - 0.05, floorOf(3) + 0.06, back + 0.15]} castShadow>
        <coneGeometry args={[0.05, 0.12, 24]} />
        <meshStandardMaterial color="#4f7cac" roughness={0.55} />
      </mesh>
      <mesh position={[gap(3).x + 0.06, floorOf(3) + 0.045, back + 0.16]} castShadow>
        <sphereGeometry args={[0.045, 24, 16]} />
        <meshStandardMaterial color="#c0504d" roughness={0.5} />
      </mesh>
      {/* 책장 위 — 화분 */}
      <Plant position={[-0.25, SHELF.height, 0]} rotation={1.2} scale={1.4} />
    </group>
  );
}

/* ───────── 조명 · 장면 ───────── */

function Lights() {
  return (
    <>
      <ambientLight intensity={0.2} color="#fff8ef" />
      <hemisphereLight args={["#fff7ea", "#8f7d69", 0.45]} />
      {/* 주광 — 카메라 쪽 왼쪽 위(교실 앞 창). 그림자는 이 빛 하나 · 지도 1024 */}
      <directionalLight
        position={[-3.0, 2.9, 5.2]}
        intensity={1.55}
        color="#fff4e4"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={6}
        shadow-camera-left={-2.6}
        shadow-camera-right={2.6}
        shadow-camera-top={2.6}
        shadow-camera-bottom={-2.6}
        shadow-camera-near={1}
        shadow-camera-far={12}
      />
      {/* 뒤 오른쪽의 빛 — 머리 · 어깨의 테두리(그림자 없음) */}
      <directionalLight position={[2.6, 2.2, -2.2]} intensity={0.75} color="#eaf1ff" />
    </>
  );
}

function Classroom({ board }: { board: string[] }) {
  return (
    <>
      <RoomShell />
      <Bookshelf position={[-1.2, 0, BACK_WALL_Z + SHELF.depth / 2 + 0.01]} />
      <Chalkboard lines={board} />
    </>
  );
}

export default function TeacherScene({ board, avatar = TEACHER_AVATAR }: TeacherSceneProps) {
  const height = teacherHeight(avatar);
  const initial = webcamFraming(16 / 9, height);
  return (
    <Canvas
      shadows="soft"
      dpr={[1, 1.75]}
      camera={{ position: initial.position, fov: initial.fov, near: 0.05, far: 30 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 }}
    >
      <color attach="background" args={["#ece5da"]} />
      <WebcamRig height={height} />
      <Lights />
      <Suspense fallback={null}>
        <Environment files={asset("hdri/aft_lounge_1k.hdr")} environmentIntensity={0.45} />
      </Suspense>
      <Suspense fallback={null}>
        <Classroom board={board} />
      </Suspense>
      <AvatarTeacher avatar={avatar} />
      <Suspense fallback={null}>
        <FaceTheCamera avatar={avatar} />
      </Suspense>
    </Canvas>
  );
}
