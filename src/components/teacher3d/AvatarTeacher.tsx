"use client";
/**
 * 3D 선생님 — 뼈대가 있는 사람 모델(Microsoft Rocketbox · MIT).
 * english_study의 3D 무대 인물(`avatar-npc.tsx`)에서 선생님에게 필요한 것만 옮겼다(걷기·구역·일하는 손 없음).
 *   · 몸: 서 있기 ↔ 말하기 손짓(세 가지 중 하나)을 천천히 섞는다
 *   · 얼굴: 말하는 동안 입 모양(viseme) 15개를 음절 속도로 잇는다 — 브라우저 음성은 소리 크기를 잴 수 없어 크기는 고정
 *   · 눈 깜빡임 · 옅은 미소 · 말할 때 눈썹
 *   · 칭찬할 때 한 번 끄덕인다(store의 nods가 바뀔 때)
 * 고개·눈을 카메라(아이) 쪽으로 맞추는 것은 장면의 FaceTheCamera가 이 뒤에 한다.
 */
import { Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { ANIMATION_FILE, avatarFile, type TeacherAvatarId } from "./cast";
import { useTeacherStage } from "./store";

const IDLE_CLIP = "idle_neutral_01";
const TALK_CLIPS = ["gestic_talk_neutral_01", "gestic_talk_neutral_02", "gestic_talk_relaxed_01"];
const FADE_SECONDS = 0.45;
/** 말이 끊긴 틈(문장 사이)에 손짓을 거두지 않게 — 이만큼 조용해야 서 있는 동작으로 돌아간다 */
const TALK_HOLD_SECONDS = 0.6;

const VOWELS = ["AA_VI_10_aa", "AA_VI_11_E", "AA_VI_12_I", "AA_VI_13_O", "AA_VI_14_U"];
const CONSONANTS = ["AA_VI_01_PP", "AA_VI_02_FF", "AA_VI_04_DD", "AA_VI_05_KK", "AA_VI_07_SS", "AA_VI_08_nn", "AA_VI_09_RR"];
const MOUTH = [...VOWELS, ...CONSONANTS];
const BLINKS = ["AK_09_EyeBlinkLeft", "AK_10_EyeBlinkRight"];
const SMILES = ["AK_44_MouthSmileLeft", "AK_45_MouthSmileRight"];
const BROWS = ["AK_03_BrowInnerUp"];
/** 한 번 끄덕이는 데 걸리는 시간(초)과 깊이(라디안) */
const NOD_SECONDS = 0.7;
const NOD_DEPTH = 0.16;

interface Rig {
  root: THREE.Object3D;
  mixer: THREE.AnimationMixer;
  idle: THREE.AnimationAction | null;
  talks: THREE.AnimationAction[];
  current: THREE.AnimationAction | null;
  talking: boolean;
  lastVoice: number;
  head: THREE.Object3D | null;
  faces: THREE.Mesh[];
  viseme: string | null;
  visemeStrength: number;
  visemeUntil: number;
  open: number;
  nextBlink: number;
  nodSeen: number;
  nodStart: number;
}

const X_AXIS = new THREE.Vector3(1, 0, 0);

function setMorph(faces: THREE.Mesh[], name: string, target: number, rate: number) {
  for (const mesh of faces) {
    const index = mesh.morphTargetDictionary?.[name];
    const weights = mesh.morphTargetInfluences;
    if (index === undefined || !weights) continue;
    weights[index] += (target - weights[index]) * rate;
  }
}

const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

function LoadedTeacher({ avatar }: { avatar: TeacherAvatarId }) {
  const rigRef = useRef<Rig | null>(null);
  const { scene } = useGLTF(avatarFile(avatar), false);
  const { animations: clips } = useGLTF(ANIMATION_FILE, false);

  const root = useMemo(() => {
    const copy = cloneSkinned(scene);
    // 동작이 걸리기 전의 첫 프레임은 팔을 벌린 기준 자세다 — 뼈대가 준비될 때까지 숨긴다
    copy.visible = false;
    copy.traverse((obj) => {
      const mesh = obj as THREE.SkinnedMesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      // 뼈가 움직이면 처음 자세의 경계 상자를 벗어난다 — 화면 밖으로 잘못 걸러지지 않게
      mesh.frustumCulled = false;
      const material = (mesh.material as THREE.MeshStandardMaterial).clone();
      if (material.transparent) {
        // 머리카락·속눈썹의 투명 결 — 섞지 않고 잘라 그린다(그리는 순서 문제가 없다)
        material.transparent = false;
        material.alphaTest = 0.42;
        material.side = THREE.DoubleSide;
      }
      mesh.material = material;
    });
    return copy;
  }, [scene]);

  useEffect(() => {
    const mixer = new THREE.AnimationMixer(root);
    const actionOf = (name: string) => {
      const clip = clips.find((c) => c.name === name);
      return clip ? mixer.clipAction(clip) : null;
    };
    const idle = actionOf(IDLE_CLIP);
    const talks = TALK_CLIPS.map(actionOf).filter((a): a is THREE.AnimationAction => a !== null);
    const faces: THREE.Mesh[] = [];
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh && mesh.morphTargetDictionary) faces.push(mesh);
    });
    idle?.play();
    rigRef.current = {
      root,
      mixer,
      idle,
      talks,
      current: idle,
      talking: false,
      lastVoice: -Infinity,
      head: root.getObjectByName("Bip01_Head") ?? null,
      faces,
      viseme: null,
      visemeStrength: 0,
      visemeUntil: 0,
      open: 0,
      nextBlink: 2,
      nodSeen: useTeacherStage.getState().nods,
      nodStart: -Infinity,
    };
    return () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(root);
      rigRef.current = null;
    };
  }, [root, clips]);

  useFrame(({ clock }, delta) => {
    const rig = rigRef.current;
    if (!rig) return;
    const t = clock.getElapsedTime();
    const step = Math.min(delta, 0.1);
    const { speaking, nods } = useTeacherStage.getState();
    if (speaking) rig.lastVoice = t;

    // 말을 시작하면 손짓, 잠깐 조용해도 이어 가다가 끝나면 서 있는 동작으로
    const talking = rig.talks.length > 0 && t - rig.lastVoice < TALK_HOLD_SECONDS;
    if (talking !== rig.talking) {
      rig.talking = talking;
      const next = talking ? pick(rig.talks) : rig.idle;
      if (next && next !== rig.current) {
        next.reset().fadeIn(FADE_SECONDS).play();
        rig.current?.fadeOut(FADE_SECONDS);
        rig.current = next;
      }
    }
    rig.mixer.update(step);
    rig.root.visible = true;

    // 끄덕임 — 머리를 앞으로 한 번(사인 반 주기)
    if (nods !== rig.nodSeen) {
      rig.nodSeen = nods;
      rig.nodStart = t;
    }
    const nodT = (t - rig.nodStart) / NOD_SECONDS;
    if (rig.head && nodT >= 0 && nodT <= 1) rig.head.rotateOnAxis(X_AXIS, Math.sin(nodT * Math.PI) * NOD_DEPTH);

    // 입 모양 — 말하는 동안 음절 속도로 다음 모양을 고른다
    if (speaking && t >= rig.visemeUntil) {
      const vowel = Math.random() < 0.62;
      rig.viseme = vowel ? pick(VOWELS) : pick(CONSONANTS);
      rig.visemeStrength = vowel ? 0.3 + Math.random() * 0.3 : 0.5;
      rig.visemeUntil = t + (vowel ? 0.11 + Math.random() * 0.1 : 0.07);
    }
    const wantedOpen = speaking ? 1 : 0;
    rig.open += (wantedOpen - rig.open) * Math.min(1, step * (wantedOpen > rig.open ? 40 : 14));
    const mouthRate = Math.min(1, step * 22);
    for (const name of MOUTH) setMorph(rig.faces, name, name === rig.viseme ? rig.visemeStrength * rig.open : 0, mouthRate);

    // 눈 깜빡임 — 3~6초마다. 평소에도 눈꺼풀을 조금 내린다(다 뜨면 부릅뜬 눈이 된다)
    if (t >= rig.nextBlink + 0.14) rig.nextBlink = t + 3 + Math.random() * 3;
    const blinking = t >= rig.nextBlink;
    for (const name of BLINKS) setMorph(rig.faces, name, blinking ? 1 : 0.14, Math.min(1, step * 40));
    for (const name of SMILES) setMorph(rig.faces, name, speaking ? 0.3 : 0.2, Math.min(1, step * 3));
    for (const name of BROWS) setMorph(rig.faces, name, speaking ? 0.08 : 0, Math.min(1, step * 3));
  });

  return <primitive object={root} />;
}

/** 모델을 받는 동안 교실이 먼저 보이게 — 선생님만 따로 기다린다 */
export function AvatarTeacher({ avatar }: { avatar: TeacherAvatarId }) {
  return (
    <Suspense fallback={null}>
      <LoadedTeacher avatar={avatar} />
    </Suspense>
  );
}
