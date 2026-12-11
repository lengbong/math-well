import type { ActorId } from "@/content/types";

/** 등장인물 이름(말풍선의 화면 낭독기 표기 등) */
export const ACTOR_NAMES: Record<ActorId, string> = {
  pago: "파고",
  minseo: "민서",
  junho: "준호",
  harin: "하린",
  doyun: "도윤",
  teacher: "선생님",
  parent: "부모님",
  grandparent: "할머니",
  kid: "동생",
  clerk: "가게 주인",
  chef: "요리사",
  worker: "기술자",
  athlete: "선수",
  scientist: "과학자",
  scholar: "학자",
  seonbi: "선비",
};

/** 이름표가 있으면 이름표, 없으면 기본 이름 */
export const actorName = (who: ActorId, name?: string) => name ?? ACTOR_NAMES[who] ?? who;
