import type { ActorId, PropId, SceneId } from "@/content/types";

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

/** 소품 이름(그림을 화면 낭독기로 읽을 때) */
export const PROP_NAMES: Record<PropId, string> = {
  cup: "컵",
  bottle: "병",
  pizza: "피자",
  cake: "케이크",
  apple: "사과",
  coin: "동전",
  bill: "지폐",
  phone: "휴대폰",
  calculator: "계산기",
  ruler: "자",
  protractor: "각도기",
  compass: "컴퍼스",
  map: "지도",
  clock: "시계",
  calendar: "달력",
  dice: "주사위",
  cards: "카드",
  ball: "공",
  bicycle: "자전거",
  car: "자동차",
  bus: "버스",
  building: "건물",
  tree: "나무",
  ladder: "사다리",
  box: "상자",
  book: "책",
  barChart: "막대그래프",
  pieChart: "원그래프",
  graph: "그래프",
  scale: "저울",
  thermometer: "온도계",
  trophy: "트로피",
  flag: "깃발",
  paper: "종이",
  pencil: "연필",
};

/** 배경 이름 */
export const SCENE_NAMES: Record<SceneId, string> = {
  plain: "빈 배경",
  home: "거실",
  kitchen: "부엌",
  classroom: "교실",
  street: "거리",
  shop: "가게",
  park: "공원",
  sports: "운동장",
  outdoors: "들판",
  night: "밤",
  lab: "실험실",
  workshop: "작업실",
};

/** "컵 5개"처럼 소품과 개수 */
export const propPhrase = (item: PropId, count = 1) => (count > 1 ? `${PROP_NAMES[item]} ${count}개` : PROP_NAMES[item]);
