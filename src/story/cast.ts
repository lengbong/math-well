/**
 * 등장인물의 생김새 표와 치수(그림 없이 계산만). 그리는 쪽(people.tsx, Pago.tsx)과
 * 칸 배치(layout.ts)가 함께 쓴다.
 *
 * 사람 그림의 기준점은 허리 가운데(칸 아래 가장자리), 위쪽이 −y, 기본은 오른쪽(+x)을 본다.
 */
import type { ActorId, FriendId, GradeId, GuestId, Pose } from "@/content/types";
import { CLOTH, HAIR, SKIN } from "./palette";

/* ───────── 학년 → 모습 ───────── */

/** 초6 = 사복, 중1~중3 = 중학교 교복, 고1~고3 = 고등학교 교복(조금 더 자란 몸) */
export type Look = "kid" | "middle" | "high";
export const LOOKS = ["kid", "middle", "high"] as const satisfies readonly Look[];
export const lookOf = (grade: GradeId): Look => (grade === "e6" ? "kid" : grade.startsWith("m") ? "middle" : "high");

/* ───────── 체격 ───────── */

export type BuildId = "child" | "kid" | "teen" | "older" | "adult";

export interface Build {
  /** 머리 가운데 높이와 반지름 */
  headY: number;
  R: number;
  /** 목 반폭 */
  neck: number;
  /** 어깨선 높이, 어깨 반폭, 허리 반폭 */
  shY: number;
  sw: number;
  ww: number;
  /** 팔 굵기, 손 반지름, 윗팔·아래팔 길이 */
  arm: number;
  hand: number;
  up: number;
  fore: number;
}

export const BUILDS: Record<BuildId, Build> = {
  child: { headY: -128, R: 29, neck: 6.5, shY: -90, sw: 30, ww: 27, arm: 12, hand: 7, up: 32, fore: 29 },
  kid: { headY: -150, R: 27.5, neck: 7, shY: -111, sw: 36, ww: 31, arm: 13, hand: 7.4, up: 40, fore: 36 },
  teen: { headY: -160, R: 26.5, neck: 7.5, shY: -119, sw: 39, ww: 32, arm: 13.6, hand: 7.6, up: 44, fore: 40 },
  older: { headY: -170, R: 25.5, neck: 8, shY: -127, sw: 42, ww: 34, arm: 14.2, hand: 7.8, up: 47, fore: 43 },
  adult: { headY: -176, R: 25.5, neck: 8.5, shY: -134, sw: 45, ww: 37, arm: 15, hand: 8.2, up: 49, fore: 45 },
};

/* ───────── 머리 모양 ───────── */

export type HairId =
  | "minseoKid"
  | "minseoMiddle"
  | "minseoHigh"
  | "junho"
  | "harinKid"
  | "harinMiddle"
  | "harinHigh"
  | "doyunCap"
  | "doyun"
  | "teacher"
  | "parent"
  | "grandma"
  | "kid"
  | "clerk"
  | "chef"
  | "worker"
  | "athlete"
  | "scientist"
  | "scholar"
  | "seonbi";

/**
 * 머리 공간(반지름 27)에서 머리 꼭대기(y = −27)보다 더 올라가는 높이와, 귀가 보이는지.
 * hat = 모자처럼 머리 위에 따로 얹힌 것(말꼬리는 그 아래 머리를 가리킨다)
 */
export const HAIR_FIT: Record<HairId, { top: number; ears: boolean; hat?: boolean }> = {
  minseoKid: { top: 6, ears: false },
  minseoMiddle: { top: 6, ears: false },
  minseoHigh: { top: 6, ears: false },
  junho: { top: 14, ears: true },
  harinKid: { top: 7, ears: false },
  harinMiddle: { top: 7, ears: false },
  harinHigh: { top: 7, ears: false },
  doyunCap: { top: 14, ears: true },
  doyun: { top: 14, ears: true },
  teacher: { top: 6, ears: true },
  parent: { top: 6, ears: true },
  grandma: { top: 18, ears: true },
  kid: { top: 17, ears: true },
  clerk: { top: 5, ears: true },
  chef: { top: 37, ears: true, hat: true },
  worker: { top: 15, ears: true },
  athlete: { top: 10, ears: true },
  scientist: { top: 12, ears: true },
  scholar: { top: 0, ears: false },
  seonbi: { top: 27, ears: true, hat: true },
};

/* ───────── 옷 ───────── */

export type TeeDetail = "pocket" | "stripe" | "collar" | "raglan" | "plain";

export type Outfit =
  | { kind: "tee"; color: string; detail: TeeDetail }
  | { kind: "blazer"; school: "middle" | "high"; ribbon: boolean }
  | { kind: "cardigan" }
  | { kind: "sweater" }
  | { kind: "vest" }
  | { kind: "apron" }
  | { kind: "chef" }
  | { kind: "hiviz" }
  | { kind: "jersey" }
  | { kind: "labcoat" }
  | { kind: "toga" }
  | { kind: "dopo" };

export type Glasses = "round" | "rect";

export interface PersonSpec {
  build: BuildId;
  skin: string;
  hair: HairId;
  hairColor: string;
  outfit: Outfit;
  glasses?: Glasses;
  /** 눈썹 굵기 */
  brow?: number;
  /** 입 둘레에 수염 */
  beard?: boolean;
  /** 보는 쪽 손목의 밴드(도윤) */
  wristband?: boolean;
}

/* ───────── 등장인물 표 ───────── */

const uniform = (look: Exclude<Look, "kid">, ribbon: boolean): Outfit => ({ kind: "blazer", school: look, ribbon });
const grown = (look: Exclude<Look, "kid">): BuildId => (look === "middle" ? "teen" : "older");

/**
 * 친구 넷. 학년이 바뀌어도 알아보게 하는 표지:
 * 민서 = 꽁지머리와 살구색 머리끈, 준호 = 동그란 안경과 삐친 머리, 하린 = 일자 앞머리 단발과 노란 핀,
 * 도윤 = 까무잡잡한 피부와 삐죽 머리(초6은 주황 모자, 중·고는 주황 손목 밴드)
 */
export function friendSpec(id: FriendId, look: Look): PersonSpec {
  switch (id) {
    case "minseo":
      return look === "kid"
        ? { build: "kid", skin: SKIN.light, hair: "minseoKid", hairColor: HAIR.darkBrown, outfit: { kind: "tee", color: CLOTH.minseo, detail: "pocket" } }
        : { build: grown(look), skin: SKIN.light, hair: look === "middle" ? "minseoMiddle" : "minseoHigh", hairColor: HAIR.darkBrown, outfit: uniform(look, true) };
    case "junho":
      return look === "kid"
        ? { build: "kid", skin: SKIN.warm, hair: "junho", hairColor: HAIR.black, glasses: "round", outfit: { kind: "tee", color: CLOTH.junho, detail: "stripe" } }
        : { build: grown(look), skin: SKIN.warm, hair: "junho", hairColor: HAIR.black, glasses: "round", outfit: uniform(look, false) };
    case "harin":
      return look === "kid"
        ? { build: "kid", skin: SKIN.fair, hair: "harinKid", hairColor: HAIR.brown, outfit: { kind: "tee", color: CLOTH.harin, detail: "collar" } }
        : { build: grown(look), skin: SKIN.fair, hair: look === "middle" ? "harinMiddle" : "harinHigh", hairColor: HAIR.brown, outfit: uniform(look, true) };
    case "doyun":
      return look === "kid"
        ? { build: "kid", skin: SKIN.tan, hair: "doyunCap", hairColor: HAIR.espresso, brow: 3, outfit: { kind: "tee", color: CLOTH.doyun, detail: "raglan" } }
        : { build: grown(look), skin: SKIN.tan, hair: "doyun", hairColor: HAIR.espresso, brow: 3, wristband: true, outfit: uniform(look, false) };
  }
}

/** 손님(학년과 상관없이 한 모습) */
export const GUEST_SPECS: Record<GuestId, PersonSpec> = {
  teacher: { build: "adult", skin: SKIN.fair, hair: "teacher", hairColor: HAIR.chestnut, glasses: "rect", outfit: { kind: "cardigan" } },
  parent: { build: "adult", skin: SKIN.warm, hair: "parent", hairColor: HAIR.black, outfit: { kind: "sweater" } },
  grandparent: { build: "adult", skin: SKIN.light, hair: "grandma", hairColor: HAIR.silver, glasses: "round", outfit: { kind: "vest" } },
  kid: { build: "child", skin: SKIN.fair, hair: "kid", hairColor: HAIR.darkBrown, outfit: { kind: "tee", color: CLOTH.kidTee, detail: "plain" } },
  clerk: { build: "adult", skin: SKIN.tan, hair: "clerk", hairColor: HAIR.black, outfit: { kind: "apron" } },
  chef: { build: "adult", skin: SKIN.warm, hair: "chef", hairColor: HAIR.black, outfit: { kind: "chef" } },
  worker: { build: "adult", skin: SKIN.deep, hair: "worker", hairColor: HAIR.black, outfit: { kind: "hiviz" } },
  athlete: { build: "adult", skin: SKIN.olive, hair: "athlete", hairColor: HAIR.black, brow: 2.8, outfit: { kind: "jersey" } },
  scientist: { build: "adult", skin: SKIN.light, hair: "scientist", hairColor: HAIR.chestnut, outfit: { kind: "labcoat" } },
  scholar: { build: "adult", skin: SKIN.olive, hair: "scholar", hairColor: HAIR.white, beard: true, brow: 2.6, outfit: { kind: "toga" } },
  seonbi: { build: "adult", skin: SKIN.warm, hair: "seonbi", hairColor: HAIR.black, beard: true, outfit: { kind: "dopo" } },
};

const FRIENDS = new Set<string>(["minseo", "junho", "harin", "doyun"]);

/** 사람이면 생김새, 파고면 null */
export function actorSpec(who: ActorId, look: Look): PersonSpec | null {
  if (who === "pago") return null;
  return FRIENDS.has(who) ? friendSpec(who as FriendId, look) : GUEST_SPECS[who as GuestId];
}

/* ───────── 팔 ───────── */

export type Pt = readonly [number, number];
export type HandShape = "open" | "point" | "fist" | "chin" | "rest";
export interface ArmPose {
  /** 어깨 관절, 팔꿈치, 손 */
  j: Pt;
  e: Pt;
  h: Pt;
  hand: HandShape;
}

/** 보는 쪽(+x) 팔(near)과 반대쪽 팔(far) */
export function armsFor(B: Build, pose: Pose): { near: ArmPose; far: ArmPose } {
  const jx = B.sw - B.arm * 0.5;
  const jy = B.shY + B.arm * 0.62;
  const down = (s: 1 | -1): ArmPose => ({
    j: [s * jx, jy],
    e: [s * (B.sw + 3), B.shY + B.up * 0.98],
    h: [s * (B.sw - 3), B.shY + B.up + B.fore * 0.95],
    hand: "open",
  });
  switch (pose) {
    case "point": {
      const e: Pt = [jx + B.up * 0.78, jy - B.up * 0.5];
      return { near: { j: [jx, jy], e, h: [e[0] + B.fore * 0.88, e[1] - B.fore * 0.42], hand: "point" }, far: down(-1) };
    }
    case "think":
      return {
        near: { j: [jx, jy], e: [B.sw + 6, B.shY + B.up * 0.9], h: [B.R * 0.42, B.headY + B.R * 0.98], hand: "chin" },
        far: { j: [-jx, jy], e: [-(B.sw + 2), B.shY + B.up * 0.92], h: [B.sw * 0.84, B.shY + B.up * 0.93], hand: "rest" },
      };
    case "cheer": {
      const up = (s: 1 | -1): ArmPose => {
        const e: Pt = [s * (jx + B.up * 0.5), jy - B.up * 0.78];
        return { j: [s * jx, jy], e, h: [e[0] + s * B.fore * 0.32, e[1] - B.fore * 0.9], hand: "fist" };
      };
      return { near: up(1), far: up(-1) };
    }
    default:
      return { near: down(1), far: down(-1) };
  }
}

/* ───────── 치수 ───────── */

/** 칸에 놓을 때 쓰는 치수(기준점 기준, 축척 1, 오른쪽을 볼 때) */
export interface FigureMetrics {
  /** 맨 윗점(머리·모자·쳐든 손 포함) */
  top: number;
  /** 말꼬리가 가리킬 머리 위 점 */
  tipX: number;
  tipY: number;
  /** 보는 쪽/반대쪽으로 차지하는 폭 */
  near: number;
  far: number;
}

function personMetrics(spec: PersonSpec, pose: Pose): FigureMetrics {
  const B = BUILDS[spec.build];
  const fit = HAIR_FIT[spec.hair];
  const k = B.R / 27;
  const p = pose === "peek" ? "stand" : pose;
  const a = armsFor(B, p);
  let top = B.headY - (27 + fit.top) * k;
  if (p === "cheer") top = Math.min(top, a.near.h[1] - B.hand * 1.1);
  const reach = (q: ArmPose) => Math.max(Math.abs(q.e[0]), Math.abs(q.h[0])) + B.arm * 0.5 + (q.hand === "point" ? B.hand * 1.8 : B.hand);
  // 모자를 쓴 사람은 모자 위, 아니면 머리카락 위를 가리킨다
  const tipY = B.headY - (27 + (fit.hat ? fit.top : Math.min(fit.top, 8))) * k;
  return { top, tipX: 0, tipY, near: Math.max(B.sw, reach(a.near)), far: Math.max(B.sw, reach(a.far)) };
}

/** 파고(기본은 왼쪽을 본다 — 아래 값은 오른쪽을 보도록 뒤집은 뒤의 값) */
export const PAGO_METRICS: Record<Pose, FigureMetrics> = {
  stand: { top: -146, tipX: 0, tipY: -150, near: 68, far: 74 },
  think: { top: -146, tipX: 0, tipY: -150, near: 68, far: 74 },
  point: { top: -146, tipX: 0, tipY: -150, near: 102, far: 74 },
  cheer: { top: -178, tipX: 0, tipY: -150, near: 82, far: 82 },
  peek: { top: -90, tipX: 0, tipY: -94, near: 56, far: 56 },
};

export function figureMetrics(who: ActorId, look: Look, pose: Pose): FigureMetrics {
  const spec = actorSpec(who, look);
  if (!spec) return PAGO_METRICS[pose];
  return personMetrics(spec, pose);
}
